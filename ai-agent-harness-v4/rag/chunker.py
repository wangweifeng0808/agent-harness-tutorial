class TextChunker:
    """按字符数切分文本，块与块之间保留 overlap 个字符的重叠"""

    def __init__(
        self,
        chunk_size=500,
        overlap=80
    ):
        if chunk_size <= 0:
            raise ValueError("chunk_size 必须大于 0")

        if overlap < 0 or overlap >= chunk_size:
            raise ValueError("overlap 必须小于 chunk_size")

        self.chunk_size = chunk_size
        self.overlap = overlap

    def split(self, text):
        text = text.strip()

        if not text:
            return []

        chunks = []

        start = 0

        while start < len(text):
            end = min(
                start + self.chunk_size,
                len(text)
            )

            chunk = text[start:end].strip()

            if chunk:
                chunks.append(chunk)

            if end >= len(text):
                break

            start = end - self.overlap

        return chunks
