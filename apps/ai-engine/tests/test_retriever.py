import pytest
from app.services.retriever import retrieve

def test_retrieve_mock(monkeypatch):
    # Mock embedding service and vector store search to return mock doc
    monkeypatch.setattr("app.services.embedding_service.embedding_service.embed_texts", lambda x: [[0.1, 0.2]])
    
    mock_results = [{
        "text": "OSHA Section 1910.134Confined spaces requires pre-entry permits.",
        "metadata": {"source_filename": "osha_reg.txt"},
        "score": 0.05
    }]
    monkeypatch.setattr("app.services.vector_store.vector_store.search", lambda emb, k: mock_results)
    monkeypatch.setattr("app.services.retriever.retriever_service.ready", True)

    res = retrieve("confined spaces permit", top_k=5)
    assert len(res) == 1
    assert "OSHA Section 1910.134" in res[0]["text"]
