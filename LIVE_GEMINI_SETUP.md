# SahaayAI Live Gemini Demo Setup

This build makes the **Run AI plan** button call the backend endpoint:

`GET /cases/{case_id}/action-plan`

The backend then calls Gemini if a key is configured. If no key is configured, it shows a deterministic fallback plan so the prototype never crashes.

## 1. Start backend

```bash
cd backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# Mac/Linux
source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env   # Windows
# cp .env.example .env   # Mac/Linux
```

Open `backend/.env` and add:

```bash
GEMINI_API_KEY=your_google_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-flash
USE_VERTEX_GEMINI=false
```

Run:

```bash
uvicorn main:app --reload --port 8080
```

Check: http://localhost:8080/docs

## 2. Start frontend

In project root:

```bash
npm install
# Optional, because the code defaults to localhost:8080
# echo VITE_API_BASE_URL=http://localhost:8080 > .env
npm run dev
```

Open the app, go to any case page, and click **Run AI plan**.

## What happens in demo

- Button changes to **Generating...**
- Backend sends case evidence, schemes, and crisis context to Gemini
- Gemini returns JSON action plan
- UI updates the AI summary, decision, intervention steps, and explanation

## Google Cloud positioning

- Local demo can use `GEMINI_API_KEY` for speed.
- Cloud deployment can use Vertex AI by setting:

```bash
USE_VERTEX_GEMINI=true
GOOGLE_CLOUD_PROJECT=your-project-id
GOOGLE_CLOUD_LOCATION=us-central1
```

This keeps the prototype hackathon-friendly while still matching the intended Vertex AI / Cloud Run architecture.
