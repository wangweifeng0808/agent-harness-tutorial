class AgentRegistry:
    """Agent 注册中心：以后加新智能体不用改 Harness，只需 register 一次。"""

    def __init__(self):
        self.agents = {}

    def register(self, agent):

        if agent.name in self.agents:
            raise ValueError(
                f"Agent 已存在：{agent.name}"
            )

        self.agents[agent.name] = agent

    def get(self, name):

        return self.agents.get(name)

    def list_agents(self):

        return [
            {
                "name": agent.name,
                "description": agent.description
            }
            for agent in self.agents.values()
        ]
