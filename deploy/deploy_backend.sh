#!/usr/bin/env bash
set -euo pipefail
PROJECT_ID=${1:?Usage: ./deploy_backend.sh PROJECT_ID}
REGION=${2:-us-central1}

gcloud config set project "$PROJECT_ID"
gcloud services enable run.googleapis.com cloudbuild.googleapis.com aiplatform.googleapis.com bigquery.googleapis.com storage.googleapis.com

gcloud builds submit --config deploy/cloudbuild-backend.yaml .

echo "Backend URL:"
gcloud run services describe sahaay-ai-api --region "$REGION" --format='value(status.url)'
