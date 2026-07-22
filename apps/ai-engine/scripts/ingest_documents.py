import os
import sys

# Setup Python module paths
sys.path.append(os.path.join(os.path.dirname(__file__), ".."))

from app.services.document_ingestion import ingest_directory
from app.services.embedding_service import embedding_service
from app.services.vector_store import vector_store

REGULATIONS_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "data", "regulations"))
VECTOR_STORE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "data", "vector_store"))

def main():
  print("Starting Document Ingestion Pipeline...")
  print(f"Scanning regulations directory: {REGULATIONS_DIR}")
  
  # 1. Ingest files
  chunks = ingest_directory(REGULATIONS_DIR)
  if not chunks:
    print("No documents found or ingested. Exiting.")
    return

  print(f"Extracted {len(chunks)} chunks from text resources.")

  # 2. Embed chunks
  print("Embedding text chunks using all-MiniLM-L6-v2 (this might take a few moments)...")
  texts = [c["text"] for c in chunks]
  embeddings = embedding_service.embed_texts(texts)

  # 3. Build items structure
  chunks_with_embeddings = []
  for chunk, emb in zip(chunks, embeddings):
    chunks_with_embeddings.append({
      "text": chunk["text"],
      "embedding": emb,
      "metadata": chunk["metadata"]
    })

  # 4. Index and Save
  print("Constructing FAISS Index Flat L2...")
  vector_store.build_index(chunks_with_embeddings)
  
  print(f"Saving vector index database files to: {VECTOR_STORE_DIR}")
  vector_store.save_index(VECTOR_STORE_DIR)
  print("Ingestion Pipeline completed successfully!")

if __name__ == "__main__":
  main()
