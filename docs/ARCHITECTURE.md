# Architecture

Frontend (Lovable/TanStack React)
  -> Cloud Run FastAPI backend
    -> scoring engine
    -> scheme matcher
    -> optional OpenWeather/AQI feeds
    -> optional Vertex AI Gemini
    -> BigQuery tables
    -> Cloud Storage documents

## Core APIs
- GET /cases
- GET /cases/{case_id}
- GET /cases/{case_id}/action-plan
- POST /cases/rerank
- GET /alerts

## MVP vs future
MVP uses transparent deterministic scoring and demo JSON data. Production version stores cases in BigQuery, indexes scheme PDFs in Vertex AI Search or embeddings, and uses human approval workflow before final action.
