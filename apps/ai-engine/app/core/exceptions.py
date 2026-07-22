class GeminiBaseError(Exception):
  """Base class for all Gemini-related client errors."""
  pass

class GeminiRateLimitError(GeminiBaseError):
  """Exception raised when Gemini rate limits are hit."""
  pass

class GeminiContentBlockedError(GeminiBaseError):
  """Exception raised when content safety settings block model generation."""
  pass

class GeminiTimeoutError(GeminiBaseError):
  """Exception raised when requests to Gemini API time out."""
  pass
