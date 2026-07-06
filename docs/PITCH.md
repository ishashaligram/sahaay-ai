# Pitch: SahaayAI

## One-liner
AI caseworker console that helps NGOs decide who needs help first, why, and what action to take now.

## Problem
NGOs and local welfare teams manage hundreds of families through spreadsheets, WhatsApp, calls, and scattered scheme documents. When AQI, rain, eviction, malnutrition, or livelihood shocks happen, there is no real-time way to reprioritize.

## Solution
SahaayAI combines family case data + scheme rules + live alert context to generate:
- priority ranking
- urgency score
- eligible schemes
- missing document checklist
- explainable action plan

## Decision Intelligence angle
The decision is not “what does this document say?” The decision is: **which case should a caseworker act on first today?**

## Google Cloud stack
- Cloud Run: backend API
- Vertex AI Gemini: action plan and explanation
- BigQuery: case and scoring analytics
- Cloud Storage: scheme PDFs for future RAG
- Looker Studio: impact dashboard

## Demo wow moment
Change live alert context from normal to heavy rain/severe AQI. Watch the system reprioritize asthma, elderly, flood-zone, and shelter-risk families.
