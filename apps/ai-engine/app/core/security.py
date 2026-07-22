from fastapi import Header, HTTPException, status
from app.core.config import settings

async def verify_internal_api_key(x_internal_api_key: str = Header(..., alias="X-Internal-Api-Key")):
  if x_internal_api_key != settings.INTERNAL_API_KEY:
    raise HTTPException(
      status_code=status.HTTP_401_UNAUTHORIZED,
      detail="Invalid or missing X-Internal-Api-Key credential header."
    )
