def search(query: str):
    """模拟搜索工具"""

    return {
        "query": query,
        "results": [
            f"搜索结果1: {query}相关资料",
            f"搜索结果2: {query}相关论文",
            f"搜索结果3: {query}相关技术"
        ]
    }
