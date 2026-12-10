import io
import os
import sys
import time
import joblib
import numpy as np
import pandas as pd
import shap
from fastapi import FastAPI, File, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

# Resolve exact paths automatically regardless of working directory
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))      # .../nootbook/app
PYTHON_ROOT = os.path.dirname(CURRENT_DIR)                    # .../nootbook
REPO_ROOT = os.path.dirname(PYTHON_ROOT)                      # .../Sentinel

if PYTHON_ROOT not in sys.path:
    sys.path.insert(0, PYTHON_ROOT)

from src.pipeline import transform_raw_input

app = FastAPI(title="Sentinel NIDS Backend API", version="2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load trained model and preprocessing artifacts
model = joblib.load(os.path.join(PYTHON_ROOT, "models", "best_model.joblib"))
artifacts = joblib.load(os.path.join(PYTHON_ROOT, "models", "preprocessor.joblib"))
explainer = shap.TreeExplainer(model)


def get_shap_explanation(X_row: pd.DataFrame, pred_idx: int, top_k: int = 3) -> dict:
    shap_vals = explainer.shap_values(X_row)
    if isinstance(shap_vals, list):
        c_shap = shap_vals[pred_idx][0]
    elif shap_vals.ndim == 3:
        c_shap = shap_vals[0, :, pred_idx]
    else:
        c_shap = shap_vals[0]

    top_idx = np.argsort(np.abs(c_shap))[::-1][:top_k]
    return {
        artifacts["feature_names"][i]: round(float(c_shap[i]), 4)
        for i in top_idx
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "online",
        "system": "Sentinel NIDS",
        "model_accuracy": "83.58% Multi-Class | 95.27% Binary",
    }


@app.post("/api/predict")
async def predict_single(request: Request):
    try:
        payload = await request.json()
        raw_features = payload.get("features")
        if raw_features is None:
            raw_features = payload.get("record", payload)
        if not isinstance(raw_features, dict):
            raise ValueError("Request payload must be a JSON object of feature values.")

        default_flow = {col: 0.0 for col in artifacts["numerical_cols"]}
        default_flow.update({"proto": "tcp", "service": "unknown", "state": "FIN"})
        default_flow.update(raw_features)

        X_proc = transform_raw_input(pd.DataFrame([default_flow]), artifacts)
        probs = model.predict_proba(X_proc)[0]
        pred_idx = int(np.argmax(probs))
        label = artifacts["label_encoder"].inverse_transform([pred_idx])[0]
        reasons = get_shap_explanation(X_proc, pred_idx) if label != "Normal" else {}

        return {
            "prediction": label,
            "label": label,
            "is_attack": label != "Normal",
            "confidence": round(float(probs[pred_idx]), 4),
            "shap_reasons": reasons,
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/simulate")
def simulate_live_traffic(count: int = 10):
    try:
        csv_path = os.path.join(PYTHON_ROOT, "data", "UNSW_NB15_testing-set.csv")
        sample_count = max(1, min(count, 50))
        sample_df = pd.read_csv(csv_path).sample(sample_count, random_state=int(time.time()))
        X_proc = transform_raw_input(sample_df, artifacts)
        probs = model.predict_proba(X_proc)
        preds = np.argmax(probs, axis=1)
        labels = artifacts["label_encoder"].inverse_transform(preds)

        results = []
        for i in range(len(sample_df)):
            lbl = labels[i]
            conf = round(float(probs[i][preds[i]]) * 100, 2)
            reasons = get_shap_explanation(X_proc.iloc[[i]], int(preds[i])) if lbl != "Normal" else {}

            results.append({
                "id": i + 1,
                "protocol": str(sample_df.iloc[i].get("proto", "N/A")),
                "service": str(sample_df.iloc[i].get("service", "N/A")),
                "src_bytes": int(sample_df.iloc[i].get("sbytes", 0)),
                "dst_bytes": int(sample_df.iloc[i].get("dbytes", 0)),
                "prediction": lbl,
                "is_attack": lbl != "Normal",
                "confidence": conf,
                "shap_reasons": reasons,
            })

        return {"total_flows": len(results), "flows": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/predict-csv")
async def predict_csv(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        df_in = pd.read_csv(io.BytesIO(contents))
        X_proc = transform_raw_input(df_in, artifacts)
        preds = model.predict(X_proc)
        labels = artifacts["label_encoder"].inverse_transform(preds)

        df_in["prediction"] = labels
        summary = pd.Series(labels).value_counts().to_dict()

        return {
            "total_rows": len(df_in),
            "summary": summary,
            "records": df_in[["proto", "service", "state", "sbytes", "dbytes", "prediction"]].head(100).to_dict(orient="records"),
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# Serve the 'sentinel' frontend folder directly from the repository root
FRONTEND_DIR = os.path.join(REPO_ROOT, "sentinel")
app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")
if __name__ == "__main__":
    import threading
    import time
    import webbrowser
    import uvicorn

    def open_browser():
        time.sleep(2)
        webbrowser.open("http://127.0.0.1:8000")

    threading.Thread(target=open_browser, daemon=True).start()
    uvicorn.run(app, host="127.0.0.1", port=8000)
