from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Float, Integer, String

from app.core.database import Base


class EnergyHistory(Base):
    __tablename__ = "energy_history"

    id = Column(Integer, primary_key=True, index=True)
    hour = Column(Integer, nullable=False)
    day_of_week = Column(Integer, nullable=False)
    temperature = Column(Float, nullable=False)
    voltage = Column(Float, nullable=False)
    current = Column(Float, nullable=False)
    occupancy = Column(Integer, nullable=False)
    power_consumption = Column(Float, nullable=False)
    prediction = Column(String(20), nullable=False)
    anomaly_probability = Column(Float, nullable=False)
    risk_level = Column(String(20), nullable=False)
    recommendation = Column(String(500), nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )
