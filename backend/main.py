import sys
from pathlib import Path
from fastapi.staticfiles import StaticFiles
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from backend.ml_models import (
    predict_power,
    detect_anomaly,
    get_metrics,
    appliance_control,
    df
)

app = FastAPI(
    title="SmartClass AI",
    description="AI-Based Smart Classroom Energy Management System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)

class ClassroomInput(BaseModel):
    hour: int = Field(ge=0, le=23)
    day_of_week: int = Field(ge=0, le=6)
    occupied: int = Field(ge=0, le=1)
    light_lux: float = Field(ge=0)
    temperature_c: float
    active_appliances: int = Field(ge=0)

class AnomalyInput(ClassroomInput):
    power_w: float = Field(ge=0)

@app.get("/api")
def home():
    return {
        "project": "SmartClass AI",
        "status": "Backend is running",
        "mode": "Simulation"
    }

@app.get("/api/health")
def health():
    return {"status": "online"}

@app.get("/api/metrics")
def metrics():
    return get_metrics()

@app.get("/api/dataset")
def dataset():
    return {
        "total_records": len(df),
        "data": df.to_dict(orient="records")
    }

@app.post("/api/predict")
def predict(reading: ClassroomInput):
    data = reading.model_dump()

    predictions = predict_power(data)

    appliances = appliance_control(
        reading.occupied,
        reading.light_lux,
        reading.temperature_c
    )

    return {
        "input": data,
        "predictions": predictions,
        "appliances": appliances,
        "mode": "Simulation"
    }

@app.post("/api/anomaly")
def anomaly(reading: AnomalyInput):
    data = reading.model_dump()
    power = data.pop("power_w")

    return detect_anomaly(data, power)
# Serve the React frontend
if getattr(sys, "frozen", False):
    FRONTEND_DIR = Path(sys._MEIPASS) / "frontend_dist"
else:
    FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend" / "dist"

if FRONTEND_DIR.is_dir():
    app.mount(
        "/",
        StaticFiles(directory=str(FRONTEND_DIR), html=True),
        name="ui"
    )