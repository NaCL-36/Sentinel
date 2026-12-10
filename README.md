# Sentinel — Explainable AI Network Intrusion Detection System (NIDS)

**Sentinel** is an end-to-end, Explainable AI-powered Network Intrusion Detection System built with **Python**, **FastAPI**, **XGBoost**, and **SHAP**, trained on the **UNSW-NB15** network security benchmark. It pairs a single **Tuned XGBoost** multi-class classifier and **SHAP (`TreeExplainer`)** feature attributions with an interactive full-stack web dashboard (`sentinel/`).

---

## Key Highlights & Evaluation Results

- **Model Architecture:** Single Tuned `XGBClassifier` (`n_estimators=500`, `max_depth=14`, `learning_rate=0.06`, `subsample=0.85`, `colsample_bytree=0.80`, `tree_method="hist"`) with `RobustScaler` and `LabelEncoder`
- **Binary Attack Detection Accuracy:** **95.27%** (`Normal` vs. any attack category)
- **Multi-Class Accuracy:** **83.58%** (across all 10 traffic classes)
- **Weighted F1-Score:** **0.8246**
- **Explainability:** Real-time local feature attributions via **SHAP (`TreeExplainer`)**, returning the top contributing features for flagged attack flows

---

## Dataset: UNSW-NB15

Sentinel is trained and evaluated on the **UNSW-NB15** dataset created by the Australian Centre for Cyber Security (ACCS):

- **Total Records:** **257,673** (`175,341` training + `82,332` testing)
- **Features:** **42** core network features (`proto`, `service`, `state`, `dur`, `sbytes`, `dbytes`, `spkts`, `dpkts`, `sttl`, `dttl`, `rate`, etc.), expanded to **50** features via domain feature engineering (`total_bytes`, `total_pkts`, `byte_ratio`, `pkt_ratio`, `bytes_per_src_pkt`, `bytes_per_dst_pkt`, `ttl_diff`, `ttl_ratio`) and `log1p` skew stabilization, then **203** features after One-Hot Encoding and `RobustScaler` normalization
- **Target Classes (10 Total):** `Normal` plus **9 attack categories**:

| Class | Records | Share |
|---|---:|---:|
| `Normal` | 93,000 | 36.1% |
| `Generic` | 58,871 | 22.8% |
| `Exploits` | 44,525 | 17.3% |
| `Fuzzers` | 24,246 | 9.4% |
| `DoS` | 16,353 | 6.3% |
| `Reconnaissance` | 13,987 | 5.4% |
| `Analysis` | 2,677 | 1.0% |
| `Backdoor` | 2,329 | 0.9% |
| `Shellcode` | 1,511 | 0.6% |
| `Worms` | 174 | 0.1% |

---

## System Architecture

```text
sentinel/ (HTML, CSS, JS, 3D Traffic Canvas)
   │  Static frontend served at "/"
   ▼
nootbook/app/api.py (FastAPI + Uvicorn)
   │  /api/health, /api/predict, /api/simulate, /api/predict-csv
   ▼
nootbook/src/pipeline.py (transform_raw_input)
   │  Domain feature engineering (42 → 50), log1p, OHE (203), RobustScaler
   ▼
nootbook/models/
   ├── best_model.joblib       (Tuned XGBoost Classifier)
   ├── preprocessor.joblib     (Scaler, LabelEncoder, feature schema)
   └── metrics.json            (Saved evaluation summary)
```

---

## Repository Structure

```text
.
├── README.md
├── sentinel/                        # Static full-stack frontend (served at "/")
│   ├── index.html                   # Overview, Dataset, Live Demo, Model Analysis, Pipeline
│   ├── config.js                    # API endpoints & UNSW-NB15 feature schema
│   ├── script.js                    # UI logic, API integration, SHAP rendering, localization
│   ├── network3d.js                 # Interactive 3D traffic visualization
│   ├── style.css                    # Light/dark theme & responsive layout
│   └── README.md                    # Frontend notes
└── nootbook/                        # ML pipeline, data, models, and FastAPI backend
    ├── Sentinel_Model.ipynb         # End-to-end training, evaluation & artifact generation
    ├── app/
    │   └── api.py                   # FastAPI server mounting /api/* and sentinel/ at "/"
    ├── src/
    │   ├── __init__.py
    │   └── pipeline.py              # Feature engineering & preprocessing pipeline
    ├── models/
    │   ├── best_model.joblib        # Trained Tuned XGBoost model
    │   ├── preprocessor.joblib      # Fitted RobustScaler, LabelEncoder & column schema
    │   └── metrics.json             # Recorded model metrics
    └── data/
        ├── UNSW_NB15_training-set.csv
        └── UNSW_NB15_testing-set.csv
```

---

## Running the Full-Stack Application

### 1. Prerequisites

Ensure Python 3.10+ is installed along with the required backend dependencies:

```bash
pip install fastapi uvicorn joblib numpy pandas scikit-learn xgboost shap python-multipart
```

### 2. Start the Server

Run Uvicorn from the **repository root** so `nootbook.app.api` resolves both the model artifacts and the `sentinel/` static directory:

```bash
python -m uvicorn nootbook.app.api:app --reload --host 127.0.0.1 --port 8000
```

### 3. Open the Dashboard

- **Sentinel Web UI:** `http://127.0.0.1:8000`
- **Interactive API Docs (Swagger):** `http://127.0.0.1:8000/docs`

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Returns backend status (`online`), system name (`Sentinel NIDS`), and model accuracy summary. |
| `POST` | `/api/predict` | Accepts JSON `{ "features": { ... } }` with UNSW-NB15 flow fields (`proto`, `service`, `state`, `dur`, `sbytes`, `dbytes`, `spkts`, `dpkts`, `sttl`, `dttl`, `rate`) and returns `prediction`, `label`, `is_attack`, `confidence`, and `shap_reasons`. |
| `GET` | `/api/simulate?count=10` | Samples up to 50 real flows from `UNSW_NB15_testing-set.csv`, runs Tuned XGBoost + SHAP inference, and returns per-flow predictions and triggers. |
| `POST` | `/api/predict-csv` | Accepts a CSV file upload of UNSW-NB15 records and returns aggregate class counts plus up to 100 labeled flow records. |
| `GET` | `/` | Serves the `sentinel/` static frontend application. |
