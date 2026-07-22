from typing import Any

class GeminiClientMock:
    def __init__(self):
        self.model_name = "gemini-1.5-flash"

    def generate_text(self, prompt: str, system_instruction: str = None) -> str:
        return "Deterministic mock text response for SafeVision AI."

    def generate_structured(self, prompt: str, pydantic_model: Any) -> Any:
        # Generate mock dict based on fields of the model
        mock_data = {}
        # Support both Pydantic v1 and v2 field attributes
        fields = getattr(pydantic_model, "model_fields", None) or getattr(pydantic_model, "__fields__", {})
        
        for name, field in fields.items():
            # Get the field type
            field_type = getattr(field, "annotation", None) or getattr(field, "type_", None)
            
            # Populate based on types
            if field_type == str:
                if name == "recommendation":
                    mock_data[name] = "MONITOR"
                elif name == "rationale":
                    mock_data[name] = "Mocked normal parameters"
                elif name == "reply":
                    mock_data[name] = "Hello, I am SafeVision Copilot. All operations are safe."
                elif name == "summary":
                    mock_data[name] = "Mocked incident summary: minor sensor variance."
                elif name == "root_cause":
                    mock_data[name] = "Loose connector on gas pipe sensor feed."
                else:
                    mock_data[name] = "Mock normal status"
            elif field_type == list or getattr(field_type, "__origin__", None) == list:
                mock_data[name] = []
            elif field_type == bool:
                mock_data[name] = True
            elif field_type == float or field_type == int:
                mock_data[name] = 0.0
            else:
                mock_data[name] = None
        
        return pydantic_model(**mock_data)

gemini_client_mock = GeminiClientMock()
