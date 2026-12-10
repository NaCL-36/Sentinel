# Sentinel Frontend

Static web interface for **Sentinel**, an Explainable AI Network Intrusion Detection System (NIDS) trained on the **UNSW-NB15** dataset using a single **Tuned XGBoost** classifier with **SHAP** explainability.

## Architecture

`Browser UI (sentinel/)` -> `FastAPI Backend (nootbook/app/api.py)` -> `Feature Pipeline (nootbook/src/pipeline.py)` -> `Tuned XGBoost + SHAP Explainer` -> `JSON Prediction & Explanations`

## Run the Full-Stack Application

From the repository root, launch the FastAPI server (which serves both `/api/*` endpoints and the `sentinel/` UI at `/`):

```bash
python -m uvicorn nootbook.app.api:app --reload --host 127.0.0.1 --port 8000
```

Then open `http://127.0.0.1:8000` in your browser.

## Key Features

- **Overview & Dataset Explorer**: UNSW-NB15 benchmark metrics (257,673 total records: 175,341 training + 82,332 testing; 42 core features expanded to 50 before One-Hot Encoding; 10 target classes).
- **Live Detection Demo**: Stream real UNSW-NB15 testing flows through `/api/simulate` with live XGBoost predictions and SHAP triggers, or step through local sample events.
- **Model Analysis**: Submit custom UNSW-NB15 flow parameters (`proto`, `service`, `state`, `dur`, `sbytes`, `dbytes`, `spkts`, `dpkts`, `sttl`, `dttl`, `rate`) to `POST /api/predict` and inspect predicted class, attack flag, confidence score, and top SHAP reasons.
- **Accessibility & Localization**: English/Arabic toggle with RTL layout support, dark/light/high-contrast themes, reduced-motion controls, and a local browser activity log.

## Configuration (`config.js`)

- `API_URL`: `''` (same-origin FastAPI serving both API and static frontend)
- `PREDICT_PATH`: `'/api/predict'`
- `SIMULATE_PATH`: `'/api/simulate'`
- `SHOW_CONFIDENCE`: `true`
- `FEATURES`: 11 core UNSW-NB15 input definitions (`proto`, `service`, `state`, `dur`, `sbytes`, `dbytes`, `spkts`, `dpkts`, `sttl`, `dttl`, `rate`)
