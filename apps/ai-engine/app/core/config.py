import os
from dotenv import load_dotenv
from pydantic import BaseModel

load_dotenv(override=True)

class Settings(BaseModel):
    PORT: int = int(os.getenv("PORT", "8000"))
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "mock_gemini_api_key")
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
    INTERNAL_API_KEY: str = os.getenv("INTERNAL_API_KEY", "internal_api_key_secure_xyz")
    YOLO_WEIGHTS_PATH: str = os.getenv("YOLO_WEIGHTS_PATH", "yolov8n.pt")

settings = Settings()
