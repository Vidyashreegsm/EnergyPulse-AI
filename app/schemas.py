from pydantic import BaseModel, Field, ConfigDict


class EnergyReading(BaseModel):
    hour: int = Field(ge=0, le=23)
    day_of_week: int = Field(ge=0, le=6)
    temperature: float = Field(ge=-50, le=100)
    voltage: float = Field(gt=0, le=500)
    current: float = Field(ge=0, le=1000)
    occupancy: int = Field(ge=0, le=100)
    power_consumption: float = Field(gt=0, le=1000)


class EnergyHistoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    hour: int
    day_of_week: int
    temperature: float
    voltage: float
    current: float
    occupancy: int
    power_consumption: float
    prediction: str
    anomaly_probability: float
    risk_level: str
    recommendation: str
    created_at: object
