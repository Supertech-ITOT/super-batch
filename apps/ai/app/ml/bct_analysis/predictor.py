
import joblib
import numpy as np
import pandas as pd

from functools import lru_cache
from pathlib import Path


MODEL_DIR = (
    Path(__file__).resolve().parents[3]
    / "artifacts"
    / "bct_analysis"
)

BATCH_MODEL_PATH = MODEL_DIR / "batch_model.joblib"
STEP_MODEL_PATH = MODEL_DIR / "step_model.joblib"


# Load both trained models once and reuse them for subsequent predictions.
@lru_cache(maxsize=1)
def load_bct_models() -> tuple[dict, dict]:

    if not BATCH_MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Batch model not found: {BATCH_MODEL_PATH}"
        )

    if not STEP_MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Step model not found: {STEP_MODEL_PATH}"
        )

    batch_models = joblib.load(BATCH_MODEL_PATH)
    step_models = joblib.load(STEP_MODEL_PATH)

    return batch_models, step_models


# Predict whether one record is normal or anomalous.
def predict_group_record(
    record: dict,
    models: dict,
    group_columns: list[str],
    feature_column: str
) -> dict:

    required_columns = group_columns + [feature_column]

    missing_columns = [
        column for column in required_columns
        if column not in record
    ]

    if missing_columns:
        raise ValueError(
            f"Missing required fields: {missing_columns}"
        )

    try:
        feature_value = float(record[feature_column])
    except (TypeError, ValueError):
        raise ValueError(
            f"{feature_column} must be a valid number."
        )

    if not np.isfinite(feature_value) or feature_value < 0:
        raise ValueError(
            f"{feature_column} must be a finite, non-negative number."
        )

    group_key = tuple(
        record[column] for column in group_columns
    )

    model = models.get(group_key)

    if model is None:
        return {
            "status": "INSUFFICIENT_HISTORY",
            "is_anomaly": None,
            "anomaly_score": None,
            "message": "No trained model available for this group."
        }

    input_df = pd.DataFrame({
        feature_column: [feature_value]
    })

    prediction = int(model.predict(input_df)[0])

    anomaly_score = float(
        model.decision_function(input_df)[0]
    )

    is_anomaly = prediction == -1

    return {
        "status": "ANOMALY" if is_anomaly else "NORMAL",
        "is_anomaly": is_anomaly,
        "anomaly_score": round(anomaly_score, 6),
        "message": (
            "Unusual duration detected."
            if is_anomaly
            else "Duration is within the learned normal pattern."
        )
    }


# Predict batch-level anomaly.
def predict_batch(record: dict) -> dict:

    batch_models, _ = load_bct_models()

    result = predict_group_record(
        record=record,
        models=batch_models,
        group_columns=["recipe_id", "unit_id"],
        feature_column="actual_duration"
    )

    return result


# Predict individual SOP step anomalies.
def predict_steps(records: list[dict]) -> list[dict]:

    _, step_models = load_bct_models()

    results = []

    for record in records:

        result = predict_group_record(
            record=record,
            models=step_models,
            group_columns=[
                "step_no",
                "recipe_id",
                "unit_id"
            ],
            feature_column="act_time"
        )

        results.append({
            "step_no": record.get("step_no"),
            **result
        })

    return results


# Predict both batch and SOP step anomalies.
def predict_bct(
    batch_record: dict,
    step_records: list[dict]
) -> dict:

    batch_result = predict_batch(batch_record)

    step_results = predict_steps(step_records)

    return {
        "batch_result": batch_result,
        "step_results": step_results
    }
