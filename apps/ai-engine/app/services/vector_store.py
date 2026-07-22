import os
import json
import faiss
import numpy as np

class VectorStore:
  def __init__(self):
    self.index = None
    self.metadata = []

  def build_index(self, chunks_with_embeddings: list[dict]):
    """
    chunks_with_embeddings: list of dicts like:
    {
      "text": "Confined space entry...",
      "embedding": [0.1, 0.2, ...],
      "metadata": { "source_filename": "...", "page": 1 }
    }
    """
    if not chunks_with_embeddings:
      return

    dimension = len(chunks_with_embeddings[0]["embedding"])
    self.index = faiss.IndexFlatL2(dimension)
    
    embeddings_list = []
    self.metadata = []

    for item in chunks_with_embeddings:
      embeddings_list.append(item["embedding"])
      self.metadata.append({
        "text": item["text"],
        "metadata": item["metadata"]
      })

    embeddings_np = np.array(embeddings_list, dtype=np.float32)
    self.index.add(embeddings_np)

  def save_index(self, path_dir: str):
    os.makedirs(path_dir, exist_ok=True)
    if self.index is not None:
      faiss.write_index(self.index, os.path.join(path_dir, "index.faiss"))
      with open(os.path.join(path_dir, "metadata.json"), "w", encoding="utf-8") as f:
        json.dump(self.metadata, f, ensure_ascii=False, indent=2)

  def load_index(self, path_dir: str) -> bool:
    index_file = os.path.join(path_dir, "index.faiss")
    metadata_file = os.path.join(path_dir, "metadata.json")

    if os.path.exists(index_file) and os.path.exists(metadata_file):
      self.index = faiss.read_index(index_file)
      with open(metadata_file, "r", encoding="utf-8") as f:
        self.metadata = json.load(f)
      return True
    return False

  def search(self, query_embedding: list[float], top_k=5) -> list[dict]:
    if self.index is None or not self.metadata:
      return []

    query_np = np.array([query_embedding], dtype=np.float32)
    distances, indices = self.index.search(query_np, top_k)

    results = []
    for dist, idx in zip(distances[0], indices[0]):
      if idx == -1 or idx >= len(self.metadata):
        continue
      item = self.metadata[idx]
      results.append({
        "text": item["text"],
        "metadata": item["metadata"],
        "score": float(dist)
      })
    return results

vector_store = VectorStore()
