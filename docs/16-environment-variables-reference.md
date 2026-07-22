# Environment Variables Reference

This master reference catalogs the configuration environment variables used across the SafeVision AI components.

## Master Variables Matrix

| Variable Name | Module | Purpose | Default / Example |
| :--- | :--- | :--- | :--- |
| `PORT` | API / AI | Network port number | `4000` / `8000` |
| `MONGO_URI` | API | Database connection URI | `mongodb://localhost:27017/safevision` |
| `JWT_ACCESS_SECRET` | API | Access token signing secret | `default_access_secret_12345` |
| `JWT_REFRESH_SECRET` | API | Refresh token signing secret | `default_refresh_secret_12345` |
| `INTERNAL_API_KEY` | API / AI | Key for Express ↔ FastAPI calls | `internal_api_key_secure_xyz` |
| `GEMINI_API_KEY` | AI | API key for Google Gemini model | `mock_gemini_api_key` |
| `FRONTEND_URL` | API | Allowed CORS origin domain | `http://localhost:5173` |
| `VITE_API_BASE_URL` | Web | Endpoint for HTTP REST requests | `http://localhost:4000/api/v1` |
| `VITE_SOCKET_URL` | Web | Endpoint for Socket.io server | `http://localhost:4000` |
