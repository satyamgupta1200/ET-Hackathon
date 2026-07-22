import sys
import os
import pytest

# Add apps/ai-engine and tests directories to python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

# Apply monkeypatching or mock on import
@pytest.fixture(autouse=True)
def mock_gemini_client(monkeypatch):
    from mocks.gemini_client_mock import gemini_client_mock
    # Overwrite the gemini_client inside the services module
    monkeypatch.setattr("app.services.gemini_client.gemini_client", gemini_client_mock)
    # Also overwrite individual agent instances to make sure they use mock
    monkeypatch.setattr("app.services.compliance_checker.gemini_client", gemini_client_mock)
    monkeypatch.setattr("app.services.copilot_orchestrator.gemini_client", gemini_client_mock)
    monkeypatch.setattr("app.services.incident_summarizer.gemini_client", gemini_client_mock)
    monkeypatch.setattr("app.services.permit_intelligence_agent.gemini_client", gemini_client_mock)
    monkeypatch.setattr("app.services.recommendation_engine.gemini_client", gemini_client_mock)
    monkeypatch.setattr("app.services.root_cause_agent.gemini_client", gemini_client_mock)
    monkeypatch.setattr("app.services.risk_agent.gemini_client", gemini_client_mock)
