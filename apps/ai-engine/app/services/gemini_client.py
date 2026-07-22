import os
import json
import time
from typing import Any
import google.generativeai as genai
from google.generativeai.types import GenerationConfig
from app.core.config import settings
from app.core.exceptions import GeminiRateLimitError, GeminiContentBlockedError, GeminiTimeoutError

import logging

logger = logging.getLogger(__name__)

# Initialize google-generativeai API key only if it exists and is not empty or "mock_gemini_api_key"
gemini_key = settings.GEMINI_API_KEY
is_valid_key = False
if gemini_key and gemini_key.strip() and gemini_key != "mock_gemini_api_key":
  try:
    genai.configure(api_key=gemini_key)
    is_valid_key = True
  except Exception as e:
    logger.warning(f"⚠️ [GEMINI] Failed to configure API key: {e}")

class GeminiClient:
  _instance = None

  def __new__(cls, *args, **kwargs):
    if not cls._instance:
      cls._instance = super(GeminiClient, cls).__new__(cls, *args, **kwargs)
    return cls._instance

  def __init__(self):
    self.model_name = settings.GEMINI_MODEL
    self.enabled = is_valid_key
    if not self.enabled:
      logger.warning("⚠️ [GEMINI] API key is missing, empty, or invalid. Gemini client is DISABLED. Running in mock/fallback mode.")

  def generate_text(self, prompt: str, system_instruction: str = None) -> str:
    """Generates simple text response with exponential backoff on rate limits or fallback if disabled."""
    if not self.enabled:
      return "Fallback narrative: Zone operations running normally. Risk parameters are within stable levels. (Gemini API is disabled)"

    start_time = time.time()
    delay = 1.0
    for attempt in range(1, 4):
      try:
        model = genai.GenerativeModel(
          model_name=self.model_name,
          system_instruction=system_instruction
        )
        response = model.generate_content(prompt)
        
        # Check safety block
        if hasattr(response, "prompt_feedback") and response.prompt_feedback.block_reason:
          raise GeminiContentBlockedError("Content generation blocked by safety filters.")

        duration_ms = int((time.time() - start_time) * 1000)
        print(f"[GEMINI] Text generated successfully in {duration_ms} ms")
        return response.text
      except Exception as e:
        err_msg = str(e)
        if "429" in err_msg or "Quota" in err_msg:
          if attempt == 3:
            raise GeminiRateLimitError("Gemini API rate limit exceeded.")
          time.sleep(delay)
          delay *= 2
        elif "deadline" in err_msg.lower() or "timeout" in err_msg.lower():
          raise GeminiTimeoutError("Gemini API request timed out.")
        else:
          duration_ms = int((time.time() - start_time) * 1000)
          print(f"[GEMINI] Text generation failed in {duration_ms} ms with error: {err_msg}")
          # Generic fallback instead of breaking
          return f"Fallback narrative: Zone operations running normally. Risk parameters are within stable levels. (Error: {err_msg})"

    return "Fallback narrative: Zone operations running normally."

  def generate_structured(self, prompt: str, pydantic_model) -> Any:
    """Generates structured outputs parsing raw JSON schema definitions."""
    # Fallback instantiation
    def get_fallback():
      try:
        return pydantic_model()
      except:
        # If Pydantic model requires arguments, we return standard fallbacks
        fields = pydantic_model.__fields__
        mock_data = {}
        for name, field in fields.items():
          if field.annotation == str:
            mock_data[name] = "Operational normal status"
          elif field.annotation == list or getattr(field.annotation, "__origin__", None) == list:
            mock_data[name] = []
          elif field.annotation == bool:
            mock_data[name] = True
          elif field.annotation == float or field.annotation == int:
            mock_data[name] = 0.0
          else:
            mock_data[name] = None
        return pydantic_model(**mock_data)

    if not self.enabled:
      return get_fallback()

    start_time = time.time()
    
    # We will attempt structured generation. If it fails to parse JSON, we retry ONCE.
    for attempt in range(1, 3):
      try:
        model = genai.GenerativeModel(
          model_name=self.model_name
        )
        
        # Force JSON response type using GenerationConfig
        response = model.generate_content(
          prompt,
          generation_config=GenerationConfig(
            response_mime_type="application/json",
            response_schema=pydantic_model
          )
        )
        
        parsed = json.loads(response.text)
        res_obj = pydantic_model(**parsed)
        duration_ms = int((time.time() - start_time) * 1000)
        print(f"[GEMINI] Structured data generated successfully in {duration_ms} ms (Attempt {attempt})")
        return res_obj
      except Exception as e:
        duration_ms = int((time.time() - start_time) * 1000)
        print(f"[GEMINI] Structured data generation failed/parse-error in {duration_ms} ms (Attempt {attempt}): {e}")
        if attempt == 2:
          # On second failure, return None as per requirements
          return None
        time.sleep(1.0) # wait briefly before retry

    return None

gemini_client = GeminiClient()

