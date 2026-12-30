from rag.chunker import TextChunker


class RAGRetriever:
    """RAG 检索器：文档切块 → 向量化 → 入库；查询时只取 knowledge 类型的记忆"""

    def __init__(self, memory_manager):
        self.memory_manager = memory_manager

        self.chunker = TextChunker(
            chunk_size=500,
            overlap=80
        )

    def add_document(
        self,
        text,
        source="document"
    ):
        chunks = self.chunker.split(text)

        saved_ids = []

        for i, chunk in enumerate(chunks):
            content = (
                f"文档来源：{source}\n"
                f"文本块编号：{i}\n"
                f"正文：{chunk}"
            )

            memory_id = self.memory_manager.remember(
                content=content,
                memory_type="knowledge",
                source=source,
                importance=4
            )

            saved_ids.append(memory_id)

        return {
            "source": source,
            "chunk_count": len(chunks),
            "memory_ids": saved_ids
        }

    def retrieve(
        self,
        query,
        top_k=5
    ):
        results = self.memory_manager.recall(
            query,
            top_k=top_k
        )

        return [
            item
            for item in results
            if item["memory_type"] == "knowledge"
        ]

    def build_context(
        self,
        query,
        top_k=5
    ):
        results = self.retrieve(
            query,
            top_k=top_k
        )

        if not results:
            return "没有检索到相关知识。"

        context = []

        for item in results:
            context.append(
                f"""
                来源：{item['source']}
                相似度：{item['score']:.4f}
                内容：{item['content']}
                """
            )

        return "\n".join(context)
