"""按依赖关系自动分层并并行调度的工作流。

SupervisorAgent 是把流程写死的版本；这里把「谁依赖谁」抽成数据，
用拓扑分层决定每一层并行跑哪几个 Agent，层与层之间顺序执行。

原文的目录里列了 workflow.py 但没给实现。仓库补上这个版本，
用来对比「固定流程」和「声明式依赖」的差别。
"""

import asyncio

from agents.base import AgentTask
from orchestration.aggregator import ResultAggregator
from orchestration.dispatcher import AgentDispatcher


class Workflow:

    def __init__(self, registry):
        self.dispatcher = AgentDispatcher(registry)
        self.steps = []

    def add_step(
        self,
        step_id,
        agent_name,
        description,
        input_data=None,
        dependencies=None
    ):
        """input_data 可以是 dict，也可以是 callable(上游结果) -> dict。"""
        self.steps.append({
            "id": step_id,
            "agent_name": agent_name,
            "description": description,
            "input_data": input_data or {},
            "dependencies": dependencies or []
        })
        return self

    def _layers(self):
        """拓扑分层：每一层是互不依赖、可以并行的一批 step。"""
        remaining = {
            step["id"]: set(step["dependencies"])
            for step in self.steps
        }

        layers = []

        while remaining:
            ready = [
                step_id
                for step_id, deps in remaining.items()
                if not deps
            ]

            if not ready:
                raise ValueError(
                    "工作流存在循环依赖："
                    + "、".join(sorted(remaining))
                )

            layers.append(ready)

            for step_id in ready:
                del remaining[step_id]

            for deps in remaining.values():
                deps.difference_update(ready)

        return layers

    async def run(self):
        by_id = {step["id"]: step for step in self.steps}
        results = {}
        history = []

        for index, layer in enumerate(self._layers(), start=1):
            tasks = []

            for step_id in layer:
                step = by_id[step_id]

                data = step["input_data"]
                if callable(data):
                    data = data(results)

                tasks.append((
                    step["agent_name"],
                    AgentTask(
                        description=step["description"],
                        input_data=data
                    )
                ))

            layer_results = await self.dispatcher.dispatch_parallel(tasks)

            for step_id, result in zip(layer, layer_results):
                results[step_id] = result
                history.append(result)

            print(
                f"第 {index} 层（并行 {len(layer)} 个）："
                f"{ResultAggregator.summary(layer_results)}"
            )

        return results, history
