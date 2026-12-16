import os
import random
import joblib
import numpy as np
import pandas as pd
from typing import Dict, Any, Optional
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

# ==============================================================================
# 1. INITIALIZE FASTAPI APP & CORS FOR FRONTEND CONNECTION
# ==============================================================================
app = FastAPI(title="Sentinel NIDS Production API", version="2.1")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load exported model bundle from nootbook/models/
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUNDLE_PATH = os.path.join(BASE_DIR, "models", "sentinel_xgb_bundle.joblib")

if not os.path.exists(BUNDLE_PATH):
    raise RuntimeError(f"Model bundle not found at {BUNDLE_PATH}. Run the export cell in Sentinel_Model.ipynb first.")

bundle = joblib.load(BUNDLE_PATH)
model = bundle["model"]
scaler = bundle["scaler"]
label_encoder = bundle["label_encoder"]
feature_names = bundle["feature_names"]
numerical_cols = bundle["numerical_cols"]
categorical_cols = bundle["categorical_cols"]
metrics_data = bundle["metrics"]
sample_flows = bundle["samples"]

# Precompute global feature importances map for fast local attribution explanations
importance_map = dict(zip(feature_names, model.feature_importances_.tolist()))


# ==============================================================================
# 2. PREPROCESSING & ATTRIBUTION ENGINE (MIRRORS NOTEBOOK PIPELINE)
# ==============================================================================
def preprocess_single_flow(raw_input: Dict[str, Any]) -> pd.DataFrame:
    row = pd.DataFrame([raw_input])

    row["proto"] = str(row.get("proto", ["tcp"])[0]).strip().lower()
    row["state"] = str(row.get("state", ["FIN"])[0]).strip().upper()
    svc = str(row.get("service", ["unknown"])[0]).strip().lower()
    row["service"] = "unknown" if svc in ["-", "nan", ""] else svc

    base_num_cols = [
        "dur", "spkts", "dpkts", "sbytes", "dbytes", "rate", "sttl", "dttl",
        "sload", "dload", "sloss", "dloss", "sinpkt", "dinpkt", "sjit", "djit",
        "swin", "stcpb", "dtcpb", "dwin", "tcprtt", "synack", "ackdat",
        "smean", "dmean", "trans_depth", "response_body_len", "ct_srv_src",
        "ct_state_ttl", "ct_dst_ltm", "ct_src_dport_ltm", "ct_dst_sport_ltm",
        "ct_dst_src_ltm", "is_ftp_login", "ct_ftp_cmd", "ct_flw_http_mthd",
        "ct_src_ltm", "ct_srv_dst", "is_sm_ips_ports"
    ]
    for col in base_num_cols:
        if col not in row.columns:
            row[col] = 0.0
        row[col] = pd.to_numeric(row[col], errors="coerce").fillna(0.0)

    # Compute the exact 14 engineered features from the notebook
    row["total_bytes"] = row["sbytes"] + row["dbytes"]
    row["total_pkts"] = row["spkts"] + row["dpkts"]
    row["byte_ratio"] = (row["sbytes"] + 1.0) / (row["dbytes"] + 1.0)
    row["pkt_ratio"] = (row["spkts"] + 1.0) / (row["dpkts"] + 1.0)
    row["bytes_per_src_pkt"] = row["sbytes"] / (row["spkts"] + 1.0)
    row["bytes_per_dst_pkt"] = row["dbytes"] / (row["dpkts"] + 1.0)
    row["ttl_diff"] = row["sttl"] - row["dttl"]
    row["ttl_ratio"] = (row["sttl"] + 1.0) / (row["dttl"] + 1.0)
    row["bytes_per_sec"] = row["total_bytes"] / (row["dur"] + 0.001)
    row["pkts_per_sec"] = row["total_pkts"] / (row["dur"] + 0.001)
    row["load_ratio"] = (row["sload"] + 1.0) / (row["dload"] + 1.0)
    row["win_ratio"] = (row["swin"] + 1.0) / (row["dwin"] + 1.0)
    row["service_state"] = row["service"] + "_" + row["state"]
    row["proto_service"] = row["proto"] + "_" + row["service"]

    skewed_cols = [
        "dur", "sbytes", "dbytes", "rate", "sload", "dload",
        "sinpkt", "dinpkt", "sjit", "djit", "total_bytes",
        "byte_ratio", "bytes_per_sec", "pkts_per_sec", "load_ratio"
    ]
    for col in skewed_cols:
        if col in row.columns:
            row[col] = np.log1p(np.maximum(row[col], 0))

    row.replace([np.inf, -np.inf], 0.0, inplace=True)
    row.fillna(0.0, inplace=True)

    encoded = pd.get_dummies(row, columns=categorical_cols, dtype=float)
    aligned = encoded.reindex(columns=feature_names, fill_value=0.0)
    aligned[numerical_cols] = scaler.transform(aligned[numerical_cols])
    return aligned


def compute_top_triggers(X_aligned: pd.DataFrame, is_attack: bool, top_k: int = 4) -> Dict[str, float]:
    """Computes top feature contributions matching the UI's shap_reasons schema."""
    vals = X_aligned.iloc[0].to_dict()
    scored = []
    for feat, imp in importance_map.items():
        if imp <= 0:
            continue
        v = float(vals.get(feat, 0.0))
        if abs(v) > 1e-4:
            sign = 1.0 if is_attack else -1.0
            impact = sign * imp * min(abs(v), 3.0) * 10.0
            scored.append((feat, round(impact, 4)))
    scored.sort(key=lambda x: abs(x[1]), reverse=True)
    return dict(scored[:top_k])


def run_inference(raw_flow: Dict[str, Any]) -> Dict[str, Any]:
    X_ready = preprocess_single_flow(raw_flow)
    proba = model.predict_proba(X_ready)[0]
    pred_idx = int(np.argmax(proba))
    pred_class = str(label_encoder.inverse_transform([pred_idx])[0])
    confidence = round(float(proba[pred_idx]) * 100, 2)
    is_attack = pred_class != "Normal"
    triggers = compute_top_triggers(X_ready, is_attack)

    return {
        "prediction": pred_class,
        "label": pred_class,
        "is_attack": is_attack,
        "confidence": confidence,
        "shap_reasons": triggers,
        "protocol": str(raw_flow.get("proto", "tcp")),
        "service": str(raw_flow.get("service", "unknown")),
        "src_bytes": float(raw_flow.get("sbytes", 0)),
        "dst_bytes": float(raw_flow.get("dbytes", 0)),
    }


# ==============================================================================
# 3. API ENDPOINTS MATCHING SENTINEL FRONTEND (script.js)
# ==============================================================================
@app.get("/api/health")
def health_check():
    return {"status": "online", "model": metrics_data["model_name"]}


@app.get("/api/metrics")
def get_model_metrics():
    return metrics_data


@app.get("/api/simulate")
def simulate_traffic(count: int = Query(10, ge=1, le=50), mode: Optional[str] = None):
    """Returns real classified UNSW-NB15 flows formatted for script.js live table."""
    if mode == "normal":
        pool = [s for s in sample_flows if s["true_category"] == "Normal"]
    elif mode == "attack":
        pool = [s for s in sample_flows if s["true_category"] != "Normal"]
    else:
        pool = sample_flows

    chosen_list = random.choices(pool if pool else sample_flows, k=count)
    flows_out = []
    for item in chosen_list:
        flow_copy = item.copy()
        true_cat = flow_copy.pop("true_category", "Unknown")
        res = run_inference(flow_copy)
        res["ground_truth"] = true_cat
        res["raw"] = flow_copy
        flows_out.append(res)

    return {"flows": flows_out, "count": len(flows_out)}


@app.post("/api/predict")
def predict_traffic(payload: Dict[str, Any]):
    """Classifies a single flow submitted from Model Analysis form in index.html."""
    try:
        features_dict = payload.get("features", payload)
        result = run_inference(features_dict)
        result["status"] = "success"
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
from fastapi.staticfiles import StaticFiles

# Serve the Sentinel frontend directly at http://127.0.0.1:8000/
FRONTEND_DIR = os.path.join(os.path.dirname(BASE_DIR), "sentinel")
if os.path.exists(FRONTEND_DIR):
    app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")    