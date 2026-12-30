def search(query):
    # 当前先使用模拟搜索结果，后续阶段接入真正的搜索 API
    return {
        "query": query,
        "results": [
            f"关于 {query} 的搜索结果 1",
            f"关于 {query} 的搜索结果 2"
        ]
    }
