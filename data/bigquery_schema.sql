CREATE SCHEMA IF NOT EXISTS `YOUR_PROJECT.sahaay_ai`;

CREATE OR REPLACE TABLE `YOUR_PROJECT.sahaay_ai.family_cases` (
  id STRING NOT NULL,
  family STRING,
  head STRING,
  location STRING,
  members INT64,
  monthly_income INT64,
  lat FLOAT64,
  lng FLOAT64,
  vulnerabilities ARRAY<STRING>,
  missing_docs ARRAY<STRING>,
  crisis STRING,
  summary STRING,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP()
);

CREATE OR REPLACE TABLE `YOUR_PROJECT.sahaay_ai.case_scores` (
  case_id STRING,
  priority INT64,
  urgency STRING,
  risk_factors ARRAY<STRING>,
  alert_context JSON,
  scored_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP()
);

CREATE OR REPLACE TABLE `YOUR_PROJECT.sahaay_ai.schemes` (
  name STRING,
  benefit STRING,
  keywords ARRAY<STRING>,
  income_max INT64,
  required_docs ARRAY<STRING>,
  source STRING
);
