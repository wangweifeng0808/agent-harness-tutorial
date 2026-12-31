import numpy as np

from openai import OpenAI

from config import (
    OPENAI_API_KEY,
    EMBEDDING_MODEL,
    EMBEDDING_DIM
)


class EmbeddingService:
    """文本向量化：把一段文本变成固定维度的浮点向量"""

    def __init__(self):
        self.client = OpenAI(
            api_key=OPENAI_API_KEY
        )

        self.model = EMBEDDING_MODEL
        self.dimension = EMBEDDING_DIM

    def embed(self, text):
        """单条文本向量化"""
        if not text or not text.strip():
            raise ValueError("不能对空文本生成向量")

        response = self.client.embeddings.create(
            model=self.model,
            input=text,
            dimensions=self.dimension,
            encoding_format="float"
        )

        vector = response.data[0].embedding

        return np.asarray(
            vector,
            dtype=np.float32
        )

    def embed_batch(self, texts):
        """批量文本向量化：一次请求处理多条，减少网络往返"""
        if not texts:
            return []

        response = self.client.embeddings.create(
            model=self.model,
            input=texts,
            dimensions=self.dimension,
            encoding_format="float"
        )

        return [
            np.asarray(item.embedding, dtype=np.float32)
            for item in response.data
        ]
