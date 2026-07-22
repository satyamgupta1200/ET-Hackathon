import os
import re
from pypdf import PdfReader

def clean_text(text: str) -> str:
  # Collapse multi-newlines/whitespaces
  text = re.sub(r'\s+', ' ', text)
  return text.strip()

def split_into_sentences(text: str) -> list[str]:
  # Split text preserving sentence boundaries
  sentences = re.split(r'(?<=[.!?])\s+', text)
  return [s.strip() for s in sentences if s.strip()]

def chunk_text(text: str, source_filename: str, doc_type: str) -> list[dict]:
  sentences = split_into_sentences(text)
  chunks = []
  
  current_chunk = []
  current_token_count = 0
  section_num = 1
  
  # Approximate token count: 1 word ~ 1.3 tokens
  def get_token_count(text_block: str) -> int:
    return int(len(text_block.split()) * 1.3)

  for sentence in sentences:
    sentence_tokens = get_token_count(sentence)
    
    if current_token_count + sentence_tokens > 500:
      # Save current chunk
      chunk_str = " ".join(current_chunk)
      chunks.append({
        "text": chunk_str,
        "metadata": {
          "source_filename": source_filename,
          "section": f"Section {section_num}",
          "page": 1,
          "doc_type": doc_type
        }
      })
      section_num += 1
      # Simple 50-token overlap: keep last sentence if it is under overlap limit
      if sentence_tokens <= 50:
        current_chunk = [sentence]
        current_token_count = sentence_tokens
      else:
        current_chunk = []
        current_token_count = 0
    else:
      current_chunk.append(sentence)
      current_token_count += sentence_tokens

  # Add final chunk if not empty
  if current_chunk:
    chunks.append({
      "text": " ".join(current_chunk),
      "metadata": {
        "source_filename": source_filename,
        "section": f"Section {section_num}",
        "page": 1,
        "doc_type": doc_type
      }
    })

  return chunks

def ingest_directory(dir_path: str) -> list[dict]:
  all_chunks = []
  
  if not os.path.exists(dir_path):
    print(f"⚠️ Regulations directory '{dir_path}' does not exist.")
    return []

  for filename in os.listdir(dir_path):
    filepath = os.path.join(dir_path, filename)
    doc_type = os.path.splitext(filename)[1].lower()

    if doc_type == ".txt":
      with open(filepath, "r", encoding="utf-8") as f:
        text = f.read()
      
      # Extract Citation ID: value if present
      citation_match = re.search(r"Citation ID:\s*([^\n\r]+)", text)
      citation_id = citation_match.group(1).strip() if citation_match else filename
      
      file_chunks = chunk_text(clean_text(text), filename, "text")
      for c in file_chunks:
        c["metadata"]["citation_id"] = citation_id
      all_chunks.extend(file_chunks)
    elif doc_type == ".pdf":
      reader = PdfReader(filepath)
      page_num = 1
      for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
          chunks = chunk_text(clean_text(page_text), filename, "pdf")
          # Update page metadata
          for c in chunks:
            c["metadata"]["page"] = page_num
          all_chunks.extend(chunks)
        page_num += 1

  return all_chunks
