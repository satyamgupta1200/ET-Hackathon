import os
from app.services.vector_store import vector_store
from app.services.embedding_service import embedding_service

VECTOR_STORE_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "data", "vector_store")

import logging

logger = logging.getLogger(__name__)

class Retriever:
  def __init__(self):
    self.ready = False

  def initialize(self):
    index_file = os.path.join(VECTOR_STORE_DIR, "index.faiss")
    metadata_file = os.path.join(VECTOR_STORE_DIR, "metadata.json")
    if os.path.exists(index_file) and os.path.exists(metadata_file):
      loaded = vector_store.load_index(VECTOR_STORE_DIR)
      if loaded:
        print("🎯 FAISS vector index loaded successfully from data/vector_store/")
        self.ready = True
      else:
        logger.warning("⚠️ FAISS vector store folder exists but files are missing/malformed.")
        self.ready = False
    else:
      logger.warning("⚠️ FAISS index not found. Run ingest_documents.py")
      self.ready = False

retriever_service = Retriever()

def initialize_retriever():
  retriever_service.initialize()

def retrieve(query: str, top_k=5) -> list[dict]:
  if not retriever_service.ready:
    return []
  # Embed query
  query_embeddings = embedding_service.embed_texts([query])
  if not query_embeddings:
    return []
  
  query_embedding = query_embeddings[0]
  return vector_store.search(query_embedding, top_k)
