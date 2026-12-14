import time
import joblib
import numpy as np
import pandas as pd
import plotly.express as px
import shap
import streamlit as st
from src.pipeline import transform_raw_input

st.set_page_config(page_title="Sentinel SOC", page_icon="🛡️", layout="wide")


@st.cache_resource
def load_assets():
    model = joblib.load("models/best_model.joblib")
    artifacts = joblib.load("models/preprocessor.joblib")
    explainer = shap.TreeExplainer(model)
    return model, artifacts, explainer


st.title("🛡️ Sentinel — Network Intrusion Detection System")
model, artifacts, explainer = load_assets()

tab1, tab2 = st.tabs(["📡 Live Simulator", "📂 CSV Analyzer"])
with tab1:
    n = st.slider("Flows to simulate", 5, 40, 15)
    if st.button("▶️ Run Live Simulation", type="primary"):
        sample = pd.read_csv("data/UNSW_NB15_testing-set.csv").sample(n, random_state=int(time.time()))
        X_proc = transform_raw_input(sample, artifacts)
        probs = model.predict_proba(X_proc)
        preds = np.argmax(probs, axis=1)
        labels = artifacts["label_encoder"].inverse_transform(preds)

        for i in range(n):
            lbl, conf = labels[i], probs[i][preds[i]] * 100
            if lbl != "Normal":
                sv = explainer.shap_values(X_proc.iloc[[i]])
                cs = sv[0, :, preds[i]] if sv.ndim == 3 else sv[preds[i]][0]
                top3 = [f"{artifacts['feature_names'][j]} ({cs[j]:+.2f})" for j in np.argsort(np.abs(cs))[::-1][:3]]
                st.error(f"🚨 **ALERT [{lbl}]** ({conf:.1f}%) | Triggers: {', '.join(top3)}")
            else:
                st.success(f"✅ **NORMAL** ({conf:.1f}%)")
            time.sleep(0.1)

with tab2:
    up = st.file_uploader("Upload CSV", type=["csv"])
    if up:
        df_in = pd.read_csv(up)
        preds = model.predict(transform_raw_input(df_in, artifacts))
        df_in["Prediction"] = artifacts["label_encoder"].inverse_transform(preds)
        fig = px.pie(df_in, names="Prediction", title="Traffic Breakdown", hole=0.4)
        st.plotly_chart(fig, use_container_width=True)
        st.dataframe(df_in.head(100), use_container_width=True)
