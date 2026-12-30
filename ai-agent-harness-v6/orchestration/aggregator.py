class ResultAggregator:
    """把多个 AgentResult 汇总成一份给下游用的结果。

    原文目录里列了 aggregator.py 但没给实现。Supervisor 里那段
    「all_results = {research: ..., analysis: ..., data: ...}」
    就是手工汇总；这里把它抽出来，顺便把失败信息也带上，
    免得下游只看到成功的那部分。
    """

    @staticmethod
    def collect(results):
        """results: AgentResult 列表 → {"<agent_name>": content}"""
        return {
            result.agent_name: result.content
            for result in results
            if result.status == "success"
        }

    @staticmethod
    def failures(results):
        return [
            {
                "agent": result.agent_name,
                "error": result.error
            }
            for result in results
            if result.status != "success"
        ]

    @staticmethod
    def all_succeeded(results):
        return all(
            result.status == "success"
            for result in results
        )

    @staticmethod
    def summary(results):
        """给日志用的一行摘要。"""
        ok = sum(1 for r in results if r.status == "success")
        return f"{ok}/{len(results)} 个 Agent 成功"
