from typing import Generic, TypeVar, Optional
from pydantic import BaseModel

T = TypeVar("T")

class ErrorDetail(BaseModel):
  code: int
  message: str

class ResponseEnvelope(BaseModel, Generic[T]):
  success: bool = True
  data: Optional[T] = None
  error: Optional[ErrorDetail] = None
