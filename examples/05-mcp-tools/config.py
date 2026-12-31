import os
from dotenv import load_dotenv

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

# 生成模型：必须是你实际有权限调用的模型名
OPENAI_MODEL = os.getenv("OPENAI_MODEL")

# Embedding 模型：与生成模型是两个不同的模型，不要混用
EMBEDDING_MODEL = os.getenv(
    "EMBEDDING_MODEL",
    "text-embedding-3-small"
)

# 向量维度：text-embedding-3-small 默认 1536
EMBEDDING_DIM = int(
    os.getenv("EMBEDDING_DIM", "1536")
)

# 结构化记忆库（SQLite）
MEMORY_DB = os.getenv(
    "MEMORY_DB",
    "data/memory.db"
)

# 向量索引文件（FAISS）
VECTOR_INDEX = os.getenv(
    "VECTOR_INDEX",
    "data/vector.index"
)

# RAG 检索条数
RETRIEVAL_TOP_K = int(
    os.getenv("RETRIEVAL_TOP_K", "5")
)

# 是否在启动时连接 MCP Server（设为 0 可退回纯本地工具）
MCP_ENABLED = os.getenv(
    "MCP_ENABLED",
    "1"
) not in ("0", "false", "False")

if not OPENAI_API_KEY:
    raise ValueError("请配置 OPENAI_API_KEY")

if not OPENAI_MODEL:
    raise ValueError("请配置实际可用的 OPENAI_MODEL")
