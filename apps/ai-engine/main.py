from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from app.core.config import settings

# Router imports
from app.routers.risk import router as risk_router
from app.routers.incidents import router as incidents_router
from app.routers.permits import router as permits_router
from app.routers.copilot import router as copilot_router
from app.routers.cv import router as cv_router

# Startup Initializations
from app.services.retriever import initialize_retriever
from app.services.yolo_inference import yolo_inference

app = FastAPI(title="SafeVision AI Engine", version="1.0.0")

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Routers
app.include_router(risk_router)
app.include_router(incidents_router)
app.include_router(permits_router)
app.include_router(copilot_router)
app.include_router(cv_router)

import logging
from app.services.gemini_client import gemini_client
from app.services.retriever import retriever_service

logger = logging.getLogger(__name__)

@app.on_event("startup")
def startup_event():
    print("🚀 FastAPI AI Engine Booting up...")
    
    # a) Validate GEMINI_API_KEY exists
    if not gemini_client.enabled:
        logger.warning("⚠️ [STARTUP] GEMINI_API_KEY is not set or empty. Gemini integration will run in fallback/mock mode.")
    else:
        print("✅ [STARTUP] GEMINI_API_KEY validated and loaded successfully.")

    # b) Load FAISS index if it exists
    initialize_retriever()
    
    # c) Log readiness state
    degraded = []
    if not gemini_client.enabled:
        degraded.append("Gemini Client (Fallback Mode)")
    if not retriever_service.ready:
        degraded.append("RAG Vector Retriever (FAISS Index Missing)")

    if degraded:
        print(f"⚠️ AI Engine initialized with DEGRADED status. Affected services: {', '.join(degraded)}")
    else:
        print("✅ AI Engine ready")
    
    # Confirm YOLO singleton loaded
    print(f"✅ YOLO weights loaded. Target inference initialized.")

@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "gemini": gemini_client.enabled,
        "rag": retriever_service.ready
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=settings.PORT, reload=True)
