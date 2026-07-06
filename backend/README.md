# SahaayAI Backend

Run locally:

```bash
pip install -r requirements.txt
uvicorn main:app --reload --port 8080
```

Key endpoints:

- `/cases` ranked cases
- `/cases/{case_id}` case detail
- `/cases/{case_id}/action-plan` scheme matches + AI plan
- `/cases/rerank` simulate live crisis re-ranking
- `/docs` Swagger UI

Gemini is optional. By default the API uses deterministic rules so your demo never fails. To enable Vertex AI Gemini:

```bash
USE_VERTEX_GEMINI=true
GOOGLE_CLOUD_PROJECT=your-project
GOOGLE_CLOUD_LOCATION=us-central1
GEMINI_MODEL=gemini-1.5-flash
```
