# SafeVision AI - FastAPI AI Engine

This python service performs Computer Vision frame analysis and runs RAG compliance audits.

## Technical Details
- **Core**: FastAPI
- **ML Models**: YOLOv8 (Ultralytics) for PPE & restricted area tracking
- **Vector search**: FAISS local indexes
- **LLM Context**: Gemini API via Google Generative AI Python SDK
- **Tests**: Pytest with gemini client mocks

## Run Commands
- Activate virtualenv: `venv\Scripts\activate` (Windows)
- Run in development: `python main.py`
- Run test suite: `python -m pytest tests/ -v`
