from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.core.database import Base, engine, get_db
from app.models.energy_history import EnergyHistory
from app.schemas import EnergyReading, EnergyHistoryResponse
from app.services.prediction_service import predict_energy_anomaly

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="EnergyPulse AI",
    description="AI-powered energy consumption anomaly detection platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
def root():
    return {
        "message": "Welcome to EnergyPulse AI",
        "status": "running",
        "version": "1.0.0"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "model": "loaded",
        "database": "connected"
    }


@app.post("/api/v1/predict")
def predict(
    reading: EnergyReading,
    db: Session = Depends(get_db)
):
    try:
        sensor_data = reading.model_dump()
        result = predict_energy_anomaly(sensor_data)

        record = EnergyHistory(
            **sensor_data,
            **result
        )

        db.add(record)
        db.commit()
        db.refresh(record)

        return {
            "id": record.id,
            "created_at": record.created_at,
            **result
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Prediction could not be completed"
        )


@app.get(
    "/api/v1/history",
    response_model=list[EnergyHistoryResponse]
)
def get_history(
    limit: int = 20,
    db: Session = Depends(get_db)
):
    if not 1 <= limit <= 100:
        raise HTTPException(
            status_code=400,
            detail="Limit must be between 1 and 100"
        )

    return (
        db.query(EnergyHistory)
        .order_by(EnergyHistory.id.desc())
        .limit(limit)
        .all()
    )
