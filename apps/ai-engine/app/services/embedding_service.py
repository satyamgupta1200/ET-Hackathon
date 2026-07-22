from sentence_transformers import SentenceTransformer

class EmbeddingService:
  _instance = None

  def __new__(cls, *args, **kwargs):
    if not cls._instance:
      cls._instance = super(EmbeddingService, cls).__new__(cls, *args, **kwargs)
    return cls._instance

  def __init__(self):
    # Load all-MiniLM-L6-v2 once at startup
    self.model = SentenceTransformer("all-MiniLM-L6-v2")

  def embed_texts(self, texts: list[str]) -> list[list[float]]:
    embeddings = self.model.encode(texts, convert_to_numpy=True)
    return [e.tolist() for e in embeddings]

embedding_service = EmbeddingService()
