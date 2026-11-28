import json
import joblib
import pandas as pd

from pathlib import Path
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

DATA_PATH = Path("data/energy_data.csv")
MODEL_DIR = Path("app/models")
MODEL_DIR.mkdir(parents=True, exist_ok=True)

df = pd.read_csv(DATA_PATH)

features = [
    "hour",
    "day_of_week",
    "temperature",
    "voltage",
    "current",
    "occupancy",
    "power_consumption"
]

X = df[features]
y = df["energy_anomaly"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

model = RandomForestClassifier(
    n_estimators=200,
    max_depth=12,
    min_samples_split=5,
    class_weight="balanced",
    random_state=42,
    n_jobs=-1
)

print("Training EnergyPulse AI...")
model.fit(X_train, y_train)

predictions = model.predict(X_test)

accuracy = accuracy_score(y_test, predictions)
report = classification_report(
    y_test,
    predictions,
    output_dict=True,
    zero_division=0
)

matrix = confusion_matrix(y_test, predictions)

joblib.dump(
    {"model": model, "features": features},
    MODEL_DIR / "energy_model.joblib"
)

metrics = {
    "accuracy": round(float(accuracy), 4),
    "precision": round(float(report["1"]["precision"]), 4),
    "recall": round(float(report["1"]["recall"]), 4),
    "f1_score": round(float(report["1"]["f1-score"]), 4),
    "confusion_matrix": matrix.tolist(),
    "training_records": len(X_train),
    "testing_records": len(X_test),
    "features": features
}

with open(MODEL_DIR / "model_metrics.json", "w") as file:
    json.dump(metrics, file, indent=4)

print("\nMODEL EVALUATION")
print("-------------------------")
print(f"Accuracy:  {accuracy * 100:.2f}%")
print(f"Precision: {report['1']['precision'] * 100:.2f}%")
print(f"Recall:    {report['1']['recall'] * 100:.2f}%")
print(f"F1 Score:  {report['1']['f1-score'] * 100:.2f}%")

print("\nConfusion Matrix:")
print(matrix)

print("\nFeature Importance:")
for name, importance in sorted(
    zip(features, model.feature_importances_),
    key=lambda item: item[1],
    reverse=True
):
    print(f"{name}: {importance:.4f}")

print("\nModel saved successfully!")
