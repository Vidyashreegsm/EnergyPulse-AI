import numpy as np
import pandas as pd
from pathlib import Path

np.random.seed(42)
rows = 5000

timestamps = pd.date_range("2025-01-01", periods=rows, freq="h")
hour = timestamps.hour.to_numpy()
day = timestamps.day_of_week.to_numpy()

occupancy = np.where(
    (hour >= 8) & (hour <= 19) & (day < 5),
    np.random.randint(20, 100, rows),
    np.random.randint(0, 20, rows)
)

temperature = (
    24 + 9 * np.sin(2 * np.pi * (hour - 6) / 24)
    + np.random.normal(0, 2, rows)
)

voltage = np.random.normal(230, 5, rows)

base_load = 8 + occupancy * 0.12
daily_load = 5 * np.sin(2 * np.pi * (hour - 6) / 24)
temperature_load = np.maximum(temperature - 25, 0) * 0.35

power = np.maximum(
    base_load + daily_load + temperature_load
    + np.random.normal(0, 1.5, rows),
    1
)

anomaly = np.zeros(rows, dtype=int)
anomaly_indices = np.random.choice(rows, size=150, replace=False)

power[anomaly_indices] *= np.random.uniform(
    1.8, 2.8, len(anomaly_indices)
)
anomaly[anomaly_indices] = 1

current = (power * 1000) / (voltage * 0.95)

df = pd.DataFrame({
    "timestamp": timestamps,
    "hour": hour,
    "day_of_week": day,
    "temperature": temperature.round(2),
    "voltage": voltage.round(2),
    "current": current.round(2),
    "occupancy": occupancy,
    "power_consumption": power.round(2),
    "energy_anomaly": anomaly
})

Path("data").mkdir(exist_ok=True)
df.to_csv("data/energy_data.csv", index=False)

print("Dataset generated successfully!")
print("Total records:", len(df))
print("Anomaly records:", int(df["energy_anomaly"].sum()))
print("Saved to data/energy_data.csv")
