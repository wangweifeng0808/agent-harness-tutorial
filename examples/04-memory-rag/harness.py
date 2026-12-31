import json

from jsonschema import Draft202012Validator

from state import AgentState, PlanStep
from tools import ToolExecutor
from planning.planner import Planner
from reflection.reflector import Reflector
from execution.executor import PlanExecutor
from memory.writer import MemoryWriter


class AgentHarness:

    def __init__(
        self,
        agent,
        registry,
        memory_manager,
        max_steps=10,
        max_retries=2,
        max_replans=1
    ):
        self.agent = agent
        self.registry = registry

        self.tool_executor = ToolExecutor(registry)

        self.planner = Planner(
            agent.client,
            agent.model
        )

        self.reflector = Reflector(
            agent.client,
            agent.model
        )

        self.executor = PlanExecutor(
            self.tool_executor,
            registry
        )

        self.max_steps = max_steps
        self.max_retries = max_retries
        self.max_replans = max_replans

        self.memory_manager = memory_manager

        self.memory_writer = MemoryWriter(
            agent.client,
            agent.model,
            memory_manager
        )

    def build_plan(self, task, feedback="", memory_context=""):
        """让 LLM 制定执行计划，并校验计划合法性。"""
        plan_data = self.planner.create_plan(
            task,
            self.registry.list_tools(),
            feedback=feedback,
            memory_context=memory_context
        )

        steps = []

        for item in plan_data:
            tool_name = item["tool_name"]

            if self.registry.get_tool(tool_name) is None:
                raise ValueError(
                    f"计划包含不存在的工具：{tool_name}"
                )

            # 校验初始参数是否符合工具 Schema
            tool = self.registry.get_tool(tool_name)

            Draft202012Validator(
                tool["parameters"]
            ).validate(item["arguments"])

            steps.append(
                PlanStep(
                    id=item["id"],
                    description=item["description"],
                    tool_name=tool_name,
                    arguments=item["arguments"],
                    dependencies=item.get("dependencies", [])
                )
            )

        # 验证任务编号唯一
        ids = [step.id for step in steps]

        if len(ids) != len(set(ids)):
            raise ValueError("计划中存在重复任务 ID")

        # 验证依赖任务存在
        valid_ids = set(ids)

        for step in steps:
            for dependency in step.dependencies:
                if dependency not in valid_ids:
                    raise ValueError(
                        f"任务 {step.id} 依赖不存在的任务 {dependency}"
                    )

                if dependency == step.id:
                    raise ValueError("任务不能依赖自身")

        # 使用拓扑排序检查循环依赖
        remaining = {
            step.id: set(step.dependencies)
            for step in steps
        }

        while remaining:
            ready = [
                task_id
                for task_id, dependencies in remaining.items()
                if not dependencies
            ]

            if not ready:
                raise ValueError("任务计划存在循环依赖")

            for task_id in ready:
                del remaining[task_id]

            for dependencies in remaining.values():
                dependencies.difference_update(ready)

        return steps

    def run(self, task):
        state = AgentState(task=task)
        state.status = "planning"

        # 检索历史记忆，交给 Planner 和 Reflection 参考
        memory_context = self.memory_manager.build_context(
            task,
            top_k=5
        )

        print("\n========== 检索历史记忆 ==========")
        print(memory_context)

        # 如果还要检索文档知识库，可以把 RAG 的结果拼进来：
        #
        # knowledge_context = rag.build_context(task, top_k=5)
        # memory_context += "\n\n相关知识库内容：\n"
        # memory_context += knowledge_context

        print("\n========== 开始任务规划 ==========")

        try:
            state.plan = self.build_plan(
                task,
                memory_context=memory_context
            )
        except Exception as e:
            state.status = "failed"
            state.final_answer = f"任务规划失败：{e}"
            return state

        print("\n========== 生成执行计划 ==========")

        for step in state.plan:
            print(f"任务 {step.id}: {step.description}")

        state.status = "running"

        total_steps = 0
        replan_count = 0

        while total_steps < self.max_steps:

            # 找到当前可以执行的任务
            ready_steps = self.executor.get_ready_steps(state.plan)

            if not ready_steps:
                pending = [
                    s for s in state.plan
                    if s.status == "pending"
                ]

                if pending:
                    state.status = "failed"
                    state.final_answer = (
                        "计划存在循环依赖或无法满足的任务依赖。"
                    )
                    return state

                break

            # 本版本按顺序执行，不并行调用工具
            step = ready_steps[0]

            total_steps += 1
            state.step = total_steps

            print(f"\n========== 执行任务 {step.id} ==========")
            print("任务：", step.description)

            result = self.executor.execute_step(step)

            state.tool_results.append({
                "step_id": step.id,
                "tool": step.tool_name,
                "result": result
            })

            print("执行结果：", result)

            # Reflection：分析执行结果
            decision = self.reflector.reflect(
                task=task,
                step=step,
                result=result,
                history=state.reflection_history,
                memory_context=memory_context
            )

            action = decision["decision"]

            state.reflection_history.append({
                "step_id": step.id,
                "decision": action,
                "reason": decision["reason"]
            })

            print("\n========== Reflection ==========")
            print("决策：", action)
            print("原因：", decision["reason"])

            # 1. 任务成功
            if action == "continue":
                if not result["success"]:
                    step.status = "failed"
                    step.error = "Reflection 判断与执行结果不一致"
                continue

            # 2. 重试
            elif action == "retry":
                if step.attempts >= self.max_retries:
                    step.status = "failed"
                    step.error = "超过最大重试次数"
                    continue

                new_arguments = decision.get("new_arguments", {})

                if not new_arguments:
                    step.status = "failed"
                    step.error = "Reflection 没有提供有效重试参数"
                    continue

                # 校验新参数
                tool = self.registry.get_tool(step.tool_name)

                try:
                    Draft202012Validator(
                        tool["parameters"]
                    ).validate(new_arguments)
                except Exception as e:
                    step.status = "failed"
                    step.error = f"重试参数不合法：{e}"
                    continue

                step.arguments = new_arguments
                step.status = "pending"
                continue

            # 3. 重新规划
            elif action == "replan":
                if replan_count >= self.max_replans:
                    state.status = "failed"
                    state.final_answer = (
                        "超过最大重新规划次数，任务停止。"
                    )
                    return state

                replan_count += 1

                print("\n========== 重新规划 ==========")

                feedback = decision.get("reason", "")

                state.plan = self.build_plan(
                    task,
                    feedback=feedback,
                    memory_context=memory_context
                )
                continue

            # 4. 完成任务
            elif action == "finish":
                all_completed = all(
                    s.status == "completed"
                    for s in state.plan
                )

                if not all_completed:
                    state.status = "failed"
                    state.final_answer = (
                        "Reflection 提前判断任务完成，"
                        "但仍存在未完成的计划任务。"
                    )
                    return state

                break

            else:
                state.status = "failed"
                state.final_answer = (
                    f"未知 Reflection 决策：{action}"
                )
                return state

        # 检查执行上限
        if total_steps >= self.max_steps and any(
            s.status in ("pending", "running")
            for s in state.plan
        ):
            state.status = "stopped"
            state.final_answer = (
                "达到最大执行步数，任务未全部完成。"
            )
            return state

        # 检查所有计划任务是否成功
        if not all(
            s.status == "completed"
            for s in state.plan
        ):
            state.status = "failed"
            state.final_answer = (
                "部分子任务执行失败，无法确认整体任务完成。"
            )
            return state

        # 生成最终答案
        summary = [
            {
                "task": s.description,
                "result": s.result
            }
            for s in state.plan
        ]

        response = self.agent.client.responses.create(
            model=self.agent.model,
            instructions="""
            你是一个 AI Agent 报告生成器。

            根据真实任务执行结果生成完整报告。

            不要编造不存在的数据。

            如果结果不足以回答用户问题，
            必须明确指出信息缺口。
            """,
            input=[
                {
                    "role": "user",
                    "content": (
                        f"原始任务：{task}\n"
                        f"执行结果：{json.dumps(summary, ensure_ascii=False)}\n"
                        "请整理最终答案。"
                    )
                }
            ]
        )

        state.final_answer = response.output_text
        state.status = "completed"

        print("\n========== Agent 执行完成 ==========")
        print(state.final_answer)

        # 自动提取长期记忆
        # 只有任务成功完成才会走到这里；失败 / stopped 的任务在前面就 return 了，
        # 不会被当成成功经验保存。
        saved_memories = self.memory_writer.extract(
            task=task,
            result=state.final_answer
        )

        print("\n========== 长期记忆更新 ==========")

        for item in saved_memories:
            print("已保存：", item["content"])

        return state
