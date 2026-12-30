from memory.embedding import EmbeddingService
from memory.store import MemoryStore


class MemoryManager:
    """记忆系统统一入口：保存、检索、删除、整理成 LLM 可读上下文"""

    def __init__(self):
        self.embedding = EmbeddingService()
        self.store = MemoryStore()

    def remember(
        self,
        content,
        memory_type="general",
        source="agent",
        importance=3
    ):
        vector = self.embedding.embed(content)

        return self.store.add(
            content=content,
            memory_type=memory_type,
            embedding=vector,
            source=source,
            importance=importance
        )

    def recall(self, query, top_k=5):
        vector = self.embedding.embed(query)

        return self.store.search(
            query_vector=vector,
            top_k=top_k
        )

    def forget(self, memory_id):
        return self.store.delete(memory_id)

    def build_context(self, query, top_k=5):
        """把检索结果拼成一段可以直接塞进 prompt 的文本"""
        memories = self.recall(
            query,
            top_k=top_k
        )

        if not memories:
            return "没有检索到相关历史记忆。"

        context = []

        for item in memories:
            context.append(
                f"""
                记忆编号：{item['id']}
                记忆类型：{item['memory_type']}
                相似度：{item['score']:.4f}
                内容：{item['content']}
                """
            )

        return "\n".join(context)
