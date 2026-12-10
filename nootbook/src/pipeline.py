import numpy as np
import pandas as pd


def transform_raw_input(df: pd.DataFrame, artifacts: dict) -> pd.DataFrame:
    df = df.copy()
    if "service" in df.columns:
        df["service"] = df["service"].replace("-", "unknown").fillna("unknown")

    if {"sbytes", "dbytes", "spkts", "dpkts"}.issubset(df.columns):
        df["total_bytes"] = df["sbytes"] + df["dbytes"]
        df["total_pkts"] = df["spkts"] + df["dpkts"]
        df["byte_ratio"] = df["sbytes"] / (df["dbytes"] + 1.0)
        df["pkt_ratio"] = df["spkts"] / (df["dpkts"] + 1.0)
        df["bytes_per_src_pkt"] = df["sbytes"] / (df["spkts"] + 1.0)
        df["bytes_per_dst_pkt"] = df["dbytes"] / (df["dpkts"] + 1.0)
        df["ttl_diff"] = df["sttl"] - df["dttl"]
        df["ttl_ratio"] = df["sttl"] / (df["dttl"] + 1.0)

    for col in artifacts["skewed_cols"]:
        if col in df.columns:
            df[col] = np.log1p(np.maximum(df[col], 0))

    df = pd.get_dummies(df, columns=artifacts["categorical_cols"], dtype=float)
    df = df.reindex(columns=artifacts["feature_names"], fill_value=0.0)

    num_cols = artifacts["numerical_cols"]
    df[num_cols] = artifacts["scaler"].transform(df[num_cols])
    return df
