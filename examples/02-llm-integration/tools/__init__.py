from tools.calculator import calculator
from tools.search import search


class ToolRegistry:
    """工具注册中心：同时保存 Python 函数与 LLM 可读的参数描述"""

    def __init__(self):
        self.tools = {}

    def register(self, name, func, description, parameters):
        self.tools[name] = {
            "function": func,
            "description": description,
            "parameters": parameters
        }

    def get_tool(self, name):
        return self.tools.get(name)

    def list_tools(self):
        """生成 OpenAI Function Calling 工具列表"""
        schemas = []
        for name, tool in self.tools.items():
            schemas.append({
                "type": "function",
                "name": name,
                "description": tool["description"],
                "parameters": tool["parameters"],
                "strict": True
            })
        return schemas


class ToolExecutor:
    """工具执行器：工具不存在时返回失败结果，而不是抛异常"""

    def __init__(self, registry):
        self.registry = registry

    def execute(self, name, arguments):
        tool = self.registry.get_tool(name)

        if tool is None:
            return {"success": False, "error": f"工具不存在: {name}"}

        try:
            result = tool["function"](**arguments)
            return {"success": True, "result": result}
        except Exception as e:
            return {"success": False, "error": str(e)}


registry = ToolRegistry()

registry.register(
    name="calculator",
    func=calculator,
    description="执行数学运算，支持加减乘除",
    parameters={
        "type": "object",
        "properties": {
            "a": {"type": "number", "description": "第一个数字"},
            "b": {"type": "number", "description": "第二个数字"},
            "operation": {
                "type": "string",
                "enum": ["add", "subtract", "multiply", "divide"],
                "description": "运算类型"
            }
        },
        "required": ["a", "b", "operation"],
        "additionalProperties": False
    }
)

registry.register(
    name="search",
    func=search,
    description="搜索指定主题的信息",
    parameters={
        "type": "object",
        "properties": {
            "query": {"type": "string", "description": "需要搜索的主题"}
        },
        "required": ["query"],
        "additionalProperties": False
    }
)
