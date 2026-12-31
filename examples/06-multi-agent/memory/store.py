import os
import sqlite3
import numpy as np
import faiss

from datetime import datetime, timezone

from config import (
    MEMORY_DB,
    VECTOR_INDEX,
    EMBEDDING_DIM
)


class MemoryStore:
    """
    长期记忆存储：SQLite 存原文与向量，FAISS 负责相似度检索。

    SQLite 是唯一的主存储；FAISS 索引每次启动都能从 SQLite 重建，
    所以即使索引文件丢失，也不会丢记忆。
    """

    def __init__(self):
        os.makedirs(
            os.path.dirname(MEMORY_DB) or ".",
            exist_ok=True
        )

        os.makedirs(
            os.path.dirname(VECTOR_INDEX) or ".",
            exist_ok=True
        )

        self.db = sqlite3.connect(
            MEMORY_DB,
            check_same_thread=False
        )

        self.db.row_factory = sqlite3.Row

        self._create_table()

        # 建立 FAISS 索引：内积检索 + L2 归一化 = 余弦相似度
        base_index = faiss.IndexFlatIP(
            EMBEDDING_DIM
        )

        self.index = faiss.IndexIDMap2(
            base_index
        )

        # 从 SQLite 重建向量索引
        self._rebuild_index()

    def _create_table(self):
        self.db.execute("""
            CREATE TABLE IF NOT EXISTS memories (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                content TEXT NOT NULL,
                memory_type TEXT NOT NULL,
                source TEXT,
                importance INTEGER DEFAULT 3,
                embedding BLOB NOT NULL,
                created_at TEXT NOT NULL,
                is_active INTEGER DEFAULT 1
            )
        """)

        self.db.commit()

    def _rebuild_index(self):
        """从 SQLite 重建向量索引。

        必须先清空旧索引，否则删除记忆后重建会重复添加已有向量。
        """
        self.index = faiss.IndexIDMap2(
            faiss.IndexFlatIP(EMBEDDING_DIM)
        )

        rows = self.db.execute("""
            SELECT id, embedding
            FROM memories
            WHERE is_active = 1
            ORDER BY id
        """).fetchall()

        if not rows:
            return

        vectors = []
        ids = []

        for row in rows:
            vector = np.frombuffer(
                row["embedding"],
                dtype=np.float32
            )

            if vector.size != EMBEDDING_DIM:
                raise ValueError(
                    f"记忆 {row['id']} 的向量维度不匹配"
                )

            vectors.append(vector)
            ids.append(row["id"])

        matrix = np.vstack(vectors).astype(
            np.float32
        )

        faiss.normalize_L2(matrix)

        self.index.add_with_ids(
            matrix,
            np.asarray(ids, dtype=np.int64)
        )

    def add(
        self,
        content,
        memory_type,
        embedding,
        source="agent",
        importance=3
    ):
        vector = np.asarray(
            embedding,
            dtype=np.float32
        ).reshape(-1)

        if vector.size != EMBEDDING_DIM:
            raise ValueError("Embedding 维度错误")

        norm = np.linalg.norm(vector)

        if norm == 0:
            raise ValueError("不能保存零向量")

        # 归一化后再入库和入索引，内积才等价于余弦相似度
        vector = vector / norm

        now = datetime.now(
            timezone.utc
        ).isoformat()

        cursor = self.db.execute("""
            INSERT INTO memories (
                content,
                memory_type,
                source,
                importance,
                embedding,
                created_at
            )
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            content,
            memory_type,
            source,
            importance,
            vector.tobytes(),
            now
        ))

        memory_id = cursor.lastrowid

        self.db.commit()

        self.index.add_with_ids(
            vector.reshape(1, -1),
            np.asarray(
                [memory_id],
                dtype=np.int64
            )
        )

        return memory_id

    def search(self, query_vector, top_k=5):
        if self.index.ntotal == 0:
            return []

        vector = np.asarray(
            query_vector,
            dtype=np.float32
        ).reshape(1, -1)

        if vector.shape[1] != EMBEDDING_DIM:
            raise ValueError("查询向量维度错误")

        faiss.normalize_L2(vector)

        k = min(top_k, self.index.ntotal)

        scores, ids = self.index.search(
            vector,
            k
        )

        results = []

        for score, memory_id in zip(
            scores[0],
            ids[0]
        ):
            if memory_id == -1:
                continue

            row = self.db.execute("""
                SELECT *
                FROM memories
                WHERE id = ?
                AND is_active = 1
            """, (int(memory_id),)).fetchone()

            if row:
                results.append({
                    "id": row["id"],
                    "content": row["content"],
                    "memory_type": row["memory_type"],
                    "source": row["source"],
                    "importance": row["importance"],
                    "score": float(score),
                    "created_at": row["created_at"]
                })

        return results

    def delete(self, memory_id):
        """软删除：只把 is_active 置 0，然后重建索引"""
        row = self.db.execute(
            "SELECT id FROM memories WHERE id = ?",
            (memory_id,)
        ).fetchone()

        if not row:
            return False

        self.db.execute("""
            UPDATE memories
            SET is_active = 0
            WHERE id = ?
        """, (memory_id,))

        self.db.commit()

        self._rebuild_index()

        return True

    def close(self):
        # SQLite 是持久化主存储，
        # 向量索引可在下次启动时重建。
        self.db.close()
