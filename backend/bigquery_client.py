"""Optional BigQuery helper for production mode.
The hackathon demo runs without BigQuery, but these helpers show the Google Cloud integration path.
"""
from __future__ import annotations

import os
from typing import Any

from google.cloud import bigquery


def client() -> bigquery.Client:
    return bigquery.Client(project=os.environ["GOOGLE_CLOUD_PROJECT"])


def insert_case_score(case_id: str, priority: int, urgency: str, risk_factors: list[str], alert_context: dict[str, Any]) -> None:
    dataset = os.getenv("BIGQUERY_DATASET", "sahaay_ai")
    table = os.getenv("BIGQUERY_SCORES_TABLE", "case_scores")
    project = os.environ["GOOGLE_CLOUD_PROJECT"]
    table_id = f"{project}.{dataset}.{table}"
    rows = [{
        "case_id": case_id,
        "priority": priority,
        "urgency": urgency,
        "risk_factors": risk_factors,
        "alert_context": alert_context,
    }]
    errors = client().insert_rows_json(table_id, rows)
    if errors:
        raise RuntimeError(errors)
