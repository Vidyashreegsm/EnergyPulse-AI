# ⚡ EnergyPulse AI

**AI-Powered Energy Consumption Monitoring and Anomaly Detection**

EnergyPulse AI is a full-stack machine learning application that analyzes energy sensor readings, detects unusual consumption patterns, classifies risk levels, and provides recommendations through an interactive dashboard.

## Features

- Random Forest-based energy anomaly detection
- FastAPI prediction backend
- Interactive React dashboard
- Risk classification: LOW, MODERATE, HIGH and CRITICAL
- SQLite prediction history
- Energy consumption visualization
- AI-generated recommendations

## Tech Stack

**Backend:** Python, FastAPI, Scikit-learn, Pandas, NumPy, SQLAlchemy, SQLite, Joblib

**Frontend:** React, Vite, Tailwind CSS, Axios, Recharts, Lucide React

## Machine Learning

- Dataset: 5,000 synthetic energy readings
- Normal readings: 4,850
- Anomalous readings: 150
- Input features: 7
- Algorithm: Random Forest Classifier

### Model Evaluation

| Metric | Score |
|---|---:|
| Accuracy | 99.10% |
| Precision | 95.65% |
| Recall | 73.33% |
| F1-score | 83.02% |

These results are from a held-out synthetic test set and do not establish real-world performance.

## Architecture

```text
Energy Sensor Readings
        |
        v
 React Dashboard
        |
        v
 FastAPI Backend
        |
        v
 Random Forest Model
        |
        v
 Prediction and Risk Analysis
        |
        v
 SQLite Database
        |
        v
 Dashboard and Charts
```

## Installation

### Prerequisites

- Python 3.14+
- uv
- Node.js and npm

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/EnergyPulse-AI.git
cd EnergyPulse-AI
```

### 2. Install backend dependencies

```bash
uv sync
```

### 3. Start backend

```bash
uv run uvicorn app.main:app --reload
```

Backend: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

### 4. Start frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Dashboard: http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API welcome message |
| GET | `/health` | Backend health check |
| POST | `/api/v1/predict` | Analyze energy readings |
| GET | `/api/v1/history` | Retrieve prediction history |

## Future Improvements

- Live IoT sensor integration
- Time-series energy forecasting
- Real-world dataset integration
- Automated model retraining
- Energy reports and exports
- Multi-building monitoring

## Disclaimer

This is an educational prototype using synthetic data. It is not validated for real-world or safety-critical decisions.

## Author

**Vidyashree G S**

- GitHub: https://github.com/Vidyashreegsm
- LinkedIn: https://linkedin.com/in/vidya-shree-g-s-3a2678307
