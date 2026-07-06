from __future__ import annotations

import json
import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Literal

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv()

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"

Urgency = Literal["critical", "high", "medium", "low"]

class Scheme(BaseModel):
    name: str
    match: int
    benefit: str
    reason: str
    required_docs: list[str] = []
    source: str = "Demo ruleset"

class ActionStep(BaseModel):
    step: str
    owner: str
    eta: str

class FamilyCase(BaseModel):
    id: str
    family: str
    head: str
    location: str
    members: int
    priority: int
    urgency: Urgency
    crisis: str | None = None
    summary: str
    income: str
    monthly_income: int = 0
    lat: float
    lng: float
    vulnerabilities: list[str] = []
    missingDocs: list[str] = []
    schemes: list[Scheme] = []
    actionPlan: list[ActionStep] = []
    timeline: list[dict[str, str]] = []

class AlertContext(BaseModel):
    location: str = "Patna"
    aqi: int = 168
    weather: str = "Heavy rain watch"
    rainfall_mm: float = 22.0
    heat_index_c: float = 34.0
    flood_risk: Literal["low", "medium", "high"] = "medium"
    source: str = "Demo + optional live API"
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class RankedCase(FamilyCase):
    computed_priority: int
    computed_urgency: Urgency
    ai_reason: str
    risk_factors: list[str]
    recommended_next_action: str

app = FastAPI(
    title="SahaayAI API",
    description="Crisis-aware welfare triage API for NGOs and community caseworkers.",
    version="1.0.0",
)

origins = [os.getenv("FRONTEND_ORIGIN", "http://localhost:5173"), "http://localhost:3000", "http://localhost:4173"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins + ["*"],  # hackathon demo friendly; restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def load_json(name: str) -> Any:
    with open(DATA_DIR / name, "r", encoding="utf-8") as f:
        return json.load(f)

def load_cases() -> list[FamilyCase]:
    return [FamilyCase(**row) for row in load_json("cases.json")]

def load_schemes() -> list[dict[str, Any]]:
    return load_json("schemes.json")

def income_number(income: str) -> int:
    digits = "".join(ch for ch in income if ch.isdigit())
    return int(digits) if digits else 0

def urgency_from_score(score: int) -> Urgency:
    if score >= 88:
        return "critical"
    if score >= 72:
        return "high"
    if score >= 50:
        return "medium"
    return "low"

def deterministic_rank(case: FamilyCase, alert: AlertContext) -> RankedCase:
    score = 20
    factors: list[str] = []

    income = case.monthly_income or income_number(case.income)
    if income <= 4000:
        score += 18; factors.append("very low monthly income")
    elif income <= 7000:
        score += 10; factors.append("low monthly income")

    if case.members >= 6:
        score += 8; factors.append("large household size")
    elif case.members >= 4:
        score += 4; factors.append("multiple dependents")

    vuln = {v.lower() for v in case.vulnerabilities}
    vulnerability_points = {
        "widow": 10, "eviction": 18, "sam_child": 22, "malnutrition": 18,
        "asthma": 10, "elderly": 8, "disability": 12, "pregnancy": 10,
        "school_dropout": 10, "job_loss": 9, "flood_zone": 12, "no_ration_card": 8,
    }
    for v, pts in vulnerability_points.items():
        if v in vuln:
            score += pts
            factors.append(v.replace("_", " "))

    if len(case.missingDocs) >= 3:
        score += 4; factors.append("several blocking documents missing")

    # Live/real-time context boost
    if alert.aqi >= 200 and ("asthma" in vuln or "elderly" in vuln or "sam_child" in vuln):
        score += 12; factors.append(f"AQI {alert.aqi} increases health risk")
    if alert.rainfall_mm >= 20 and ("flood_zone" in vuln or "eviction" in vuln):
        score += 10; factors.append("heavy rain raises shelter/relocation risk")
    if alert.flood_risk == "high" and "flood_zone" in vuln:
        score += 15; factors.append("high flood risk in case location")
    if alert.heat_index_c >= 38 and ("elderly" in vuln or "pregnancy" in vuln or "sam_child" in vuln):
        score += 8; factors.append("high heat index affects vulnerable family member")

    score = max(0, min(100, score))
    urgency = urgency_from_score(score)
    top_reason = ", ".join(factors[:4]) if factors else "stable case with routine follow-up needs"
    next_action = pick_next_action(case, factors, alert)

    return RankedCase(
        **case.model_dump(),
        computed_priority=score,
        computed_urgency=urgency,
        ai_reason=f"Priority {score}/100 because of {top_reason}.",
        risk_factors=factors,
        recommended_next_action=next_action,
    )

def pick_next_action(case: FamilyCase, factors: list[str], alert: AlertContext) -> str:
    joined = " ".join(factors).lower()
    if "sam child" in joined or "malnutrition" in joined:
        return "Arrange same-day NRC/health-centre referral and nutrition follow-up."
    if "eviction" in joined or "shelter" in joined:
        return "Call legal aid partner and prepare temporary shelter support today."
    if "aqi" in joined:
        return "Schedule health check and provide mask/medicine support within 24 hours."
    if "flood" in joined or "rain" in joined:
        return "Verify safe shelter and pre-position food/water kit before rainfall worsens."
    if case.actionPlan:
        return case.actionPlan[0].step
    return "Assign caseworker for document verification and welfare linkage."

async def optional_live_alert(location: str = "Patna") -> AlertContext:
    # Hackathon-safe: app works even without external keys.
    alert = AlertContext(location=location)
    key = os.getenv("OPENWEATHER_API_KEY")
    if not key:
        return alert
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            url = "https://api.openweathermap.org/data/2.5/weather"
            res = await client.get(url, params={"q": location, "appid": key, "units": "metric"})
            res.raise_for_status()
            data = res.json()
            rain = float(data.get("rain", {}).get("1h", 0) or 0)
            temp = float(data.get("main", {}).get("feels_like", 34))
            desc = data.get("weather", [{}])[0].get("description", "live weather")
            return AlertContext(location=location, rainfall_mm=rain, heat_index_c=temp, weather=desc, source="OpenWeather live API")
    except Exception:
        return alert

def match_schemes(case: FamilyCase) -> list[Scheme]:
    schemes = load_schemes()
    case_text = (case.summary + " " + " ".join(case.vulnerabilities) + " " + case.income).lower()
    results = []
    for s in schemes:
        score = 45
        reasons = []
        for kw in s.get("keywords", []):
            if kw.lower() in case_text:
                score += 12
                reasons.append(kw.replace("_", " "))
        if case.monthly_income and case.monthly_income <= s.get("income_max", 999999):
            score += 10
            reasons.append("income eligible")
        if score >= 58:
            results.append(Scheme(
                name=s["name"], match=min(score, 98), benefit=s["benefit"],
                reason="; ".join(reasons[:3]) or s.get("reason", "Profile matches eligibility rules"),
                required_docs=s.get("required_docs", []), source=s.get("source", "Demo scheme rules")
            ))
    return sorted(results, key=lambda x: x.match, reverse=True)[:4]

def _extract_json(text: str) -> dict[str, Any]:
    """Parse Gemini JSON even when the model wraps it in markdown."""
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.strip("`").strip()
    if cleaned.lower().startswith("json"):
        cleaned = cleaned[4:].strip()
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start != -1 and end != -1 and end > start:
        cleaned = cleaned[start:end + 1]
    return json.loads(cleaned)


def _build_gemini_prompt(case: RankedCase, schemes: list[Scheme], alert: AlertContext) -> str:
    return f"""
You are SahaayAI, an NGO casework decision assistant for frontline social workers.
Create a concise, safe, explainable intervention plan.

Rules:
- Return ONLY valid JSON, no markdown.
- Do not invent government benefits or documents not present in the data.
- Keep the plan practical for an NGO caseworker in India.
- The caseworker makes the final decision; your output is decision support.
- Include 4-5 concrete steps with owner and ETA.

Return this exact JSON shape:
{{
  "summary": "one sentence case summary",
  "decision": "one recommended priority decision",
  "steps": [{{"step": "...", "owner": "Caseworker/Family/Joint/Partner", "eta": "Today/48 hours/3 days/1 week"}}],
  "explanation": ["reason 1", "reason 2", "reason 3"],
  "model": "Gemini"
}}

Case evidence:
{case.model_dump_json()}

Matched support/schemes:
{json.dumps([s.model_dump() for s in schemes], ensure_ascii=False)}

Local/crisis context:
{alert.model_dump_json()}
"""


async def _call_gemini_api_key(prompt: str) -> dict[str, Any]:
    """Google Gemini API-key mode. Fastest for hackathon live demo."""
    api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY/GOOGLE_API_KEY not configured")
    model = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    payload = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.25,
            "responseMimeType": "application/json",
        },
    }
    async with httpx.AsyncClient(timeout=25) as client:
        response = await client.post(url, params={"key": api_key}, json=payload)
        response.raise_for_status()
        data = response.json()
    text = data["candidates"][0]["content"]["parts"][0]["text"]
    result = _extract_json(text)
    result["model"] = model
    return result


async def _call_vertex_gemini(prompt: str) -> dict[str, Any]:
    """Vertex AI mode for GCP deployment."""
    import vertexai
    from vertexai.generative_models import GenerationConfig, GenerativeModel

    project = os.environ["GOOGLE_CLOUD_PROJECT"]
    location = os.getenv("GOOGLE_CLOUD_LOCATION", "us-central1")
    model_name = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
    vertexai.init(project=project, location=location)
    model = GenerativeModel(model_name)
    response = model.generate_content(
        prompt,
        generation_config=GenerationConfig(temperature=0.25, response_mime_type="application/json"),
    )
    result = _extract_json(response.text)
    result["model"] = model_name
    return result


async def gemini_action_plan(case: RankedCase, schemes: list[Scheme], alert: AlertContext) -> dict[str, Any]:
    # Deterministic fallback: app still works even without a cloud key.
    fallback = {
        "summary": case.ai_reason,
        "decision": case.recommended_next_action,
        "steps": [s.model_dump() for s in case.actionPlan[:4]] or [
            {"step": case.recommended_next_action, "owner": "Caseworker", "eta": "Today"},
            {"step": "Verify missing documents and assign responsible person", "owner": "Caseworker", "eta": "48 hours"},
            {"step": "Start highest-match support application", "owner": "Joint", "eta": "3 days"},
        ],
        "explanation": case.risk_factors or ["Transparent ruleset fallback used because Gemini credentials were not configured."],
        "model": "SahaayAI deterministic fallback",
    }

    prompt = _build_gemini_prompt(case, schemes, alert)

    # Preferred quick live demo mode: GEMINI_API_KEY / GOOGLE_API_KEY.
    if os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY"):
        try:
            return await _call_gemini_api_key(prompt)
        except Exception as exc:
            fallback["model"] = f"Gemini unavailable; fallback used ({type(exc).__name__})"
            return fallback

    # GCP production mode: Vertex AI service account / gcloud auth.
    if os.getenv("USE_VERTEX_GEMINI", "false").lower() == "true":
        try:
            return await _call_vertex_gemini(prompt)
        except Exception as exc:
            fallback["model"] = f"Vertex Gemini unavailable; fallback used ({type(exc).__name__})"
            return fallback

    return fallback

@app.get("/")
def root() -> dict[str, str]:
    return {"app": "SahaayAI", "status": "ready", "docs": "/docs"}

@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "time": datetime.now(timezone.utc).isoformat()}

@app.get("/alerts", response_model=AlertContext)
async def alerts(location: str = "Patna") -> AlertContext:
    return await optional_live_alert(location)

@app.get("/cases", response_model=list[RankedCase])
async def cases(location: str = "Patna") -> list[RankedCase]:
    alert = await optional_live_alert(location)
    ranked = [deterministic_rank(c, alert) for c in load_cases()]
    return sorted(ranked, key=lambda c: c.computed_priority, reverse=True)

@app.get("/cases/{case_id}", response_model=RankedCase)
async def case_detail(case_id: str, location: str = "Patna") -> RankedCase:
    alert = await optional_live_alert(location)
    for c in load_cases():
        if c.id == case_id:
            c.schemes = match_schemes(c)
            return deterministic_rank(c, alert)
    raise HTTPException(status_code=404, detail="Case not found")

@app.get("/cases/{case_id}/action-plan")
async def action_plan(case_id: str, location: str = "Patna") -> dict[str, Any]:
    c = await case_detail(case_id, location)
    schemes = match_schemes(c)
    plan = await gemini_action_plan(c, schemes, await optional_live_alert(location))
    return {"case_id": case_id, "schemes": [s.model_dump() for s in schemes], "plan": plan}

@app.post("/cases/rerank", response_model=list[RankedCase])
async def rerank(alert: AlertContext) -> list[RankedCase]:
    ranked = [deterministic_rank(c, alert) for c in load_cases()]
    return sorted(ranked, key=lambda c: c.computed_priority, reverse=True)
