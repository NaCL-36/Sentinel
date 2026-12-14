import joblib
import numpy as np
import pandas as pd
import shap
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from src.pipeline import transform_raw_input

app = FastAPI(title="Sentinel NIDS API", version="2.0")
model = joblib.load("models/best_model.joblib")
artifacts = joblib.load("models/preprocessor.joblib")
explainer = shap.TreeExplainer(model)


class NetworkFlow(BaseModel):
    features: dict


@app.get("/")
def health_check():
    return {"status": "online", "system": "Sentinel NIDS"}


@app.post("/predict")
def predict(flow: NetworkFlow):
    try:
        X_proc = transform_raw_input(pd.DataFrame([flow.features]), artifacts)
        probs = model.predict_proba(X_proc)[0]
        pred_idx = int(np.argmax(probs))
        label = artifacts["label_encoder"].inverse_transform([pred_idx])[0]

        shap_vals = explainer.shap_values(X_proc)
        c_shap = shap_vals[0, :, pred_idx] if shap_vals.ndim == 3 else shap_vals[pred_idx][0]
        top_idx = np.argsort(np.abs(c_shap))[::-1][:3]
        reasons = {artifacts["feature_names"][i]: round(float(c_shap[i]), 4) for i in top_idx}

        return {
            "prediction": label,
            "is_attack": label != "Normal",
            "confidence": round(float(probs[pred_idx]) * 100, 2),
            "shap_reasons": reasons,
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
