import joblib
import numpy as np
import pandas as pd

from pathlib import Path

MODEL_PATH = Path("app/models/energy_model.joblib")

artifact = joblib.load(MODEL_PATH)
model = artifact["model"]
FEATURES = artifact["features"]


def predict_energy_anomaly(sensor_data: dict) -> dict:
    missing = [field for field in FEATURES if field not in sensor_data]

    if missing:
        raise ValueError(f"Missing sensor fields: {missing}")

    try:
        values = [float(sensor_data[field]) for field in FEATURES]
    except (TypeError, ValueError):
        raise ValueError("All sensor readings must be numeric")

    if not np.isfinite(values).all():
        raise ValueError("Sensor readings must be finite numbers")

    input_data = pd.DataFrame([values], columns=FEATURES)

    probability = float(model.predict_proba(input_data)[0][1])
    is_anomaly = probability >= 0.5

    if probability >= 0.70:
        risk_level = "CRITICAL"
        recommendation = "Investigate the unusually high energy consumption immediately."
    elif probability >= 0.40:
        risk_level = "HIGH"
        recommendation = "Inspect the equipment and monitor energy usage closely."
    elif probability >= 0.20:
        risk_level = "MODERATE"
        recommendation = "Continue monitoring for unusual energy consumption."
    else:
        risk_level = "LOW"
        recommendation = "Energy consumption appears normal."

    return {
        "prediction": "ANOMALY" if is_anomaly else "NORMAL",
        "anomaly_probability": round(probability * 100, 2),
        "risk_level": risk_level,
        "recommendation": recommendation
    }
