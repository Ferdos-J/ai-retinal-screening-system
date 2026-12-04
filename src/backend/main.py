from datetime import datetime, timezone
import json
import os
import time
from typing import Any, Dict, List
import uuid

from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from model import RetinalInferenceEngine
from utils import calculate_surgical_risk, validate_image_upload

app = FastAPI(
    title="AI-Assisted Retinal Anomaly Detection API",
    description="Ophthalmic Pre-Surgical Screening Decision Support Backend (SWE497)",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

inference_engine = RetinalInferenceEngine()

# Local JSON mock database path (FR-05 / Week 2 Scope)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
RECORDS_FILE = os.path.join(DATA_DIR, "patient_records.json")
os.makedirs(DATA_DIR, exist_ok=True)


def _load_records() -> List[Dict[str, Any]]:
    if not os.path.exists(RECORDS_FILE):
        return []
    try:
        with open(RECORDS_FILE, "r", encoding="utf-8") as f:
            data = json.load(f)
            return data if isinstance(data, list) else []
    except (json.JSONDecodeError, OSError):
        return []


def _save_records(records: List[Dict[str, Any]]) -> None:
    with open(RECORDS_FILE, "w", encoding="utf-8") as f:
        json.dump(records, f, indent=2)


class PatientRecordCreate(BaseModel):
    patient_id: str = Field(..., min_length=1, max_length=64)
    patient_name: str = Field(..., min_length=1, max_length=120)
    patient_age: int = Field(..., ge=1, le=120)
    planned_procedure: str = Field(..., min_length=1, max_length=120)
    eye_side: str = Field(default="OD (Right Eye)", max_length=32)
    filename: str
    confidence_threshold: float
    processing_time_seconds: float
    risk_assessment: Dict[str, Any]
    detections: List[Dict[str, Any]]
    clinician_notes: str = Field(default="", max_length=1000)


@app.get("/health")
def health_check() -> Dict[str, Any]:
    return {
        "status": "ok",
        "weights": os.path.basename(inference_engine.model_path),
        "classes": inference_engine.model.names,
    }


@app.post("/predict/")
async def predict_anomaly(
    file: UploadFile = File(...),
    conf: float = Query(0.25, ge=0.05, le=0.95),
) -> JSONResponse:
    start_time = time.time()
    image_bytes = await file.read()

    # NFR-02: Strict MIME type and file size boundary validation
    validate_image_upload(file.content_type, len(image_bytes))

    try:
        inference_output = inference_engine.predict(
            image_bytes=image_bytes,
            confidence_threshold=conf,
        )
        detections = inference_output["detections"]

        # FR-04: Compute pre-surgical risk score and triage recommendation
        risk_assessment = calculate_surgical_risk(detections)

        processing_time = round(time.time() - start_time, 3)

        return JSONResponse(
            content={
                "status": "success",
                "filename": file.filename,
                "image_width": inference_output["image_width"],
                "image_height": inference_output["image_height"],
                "confidence_threshold": conf,
                "processing_time_seconds": processing_time,
                "detections_count": len(detections),
                "detections": detections,
                "risk_assessment": risk_assessment,
            }
        )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Inference failure: {str(exc)}")


@app.get("/records/")
def list_patient_records() -> Dict[str, Any]:
    records = _load_records()
    return {"count": len(records), "records": records}


@app.post("/records/")
def create_patient_record(payload: PatientRecordCreate) -> Dict[str, Any]:
    records = _load_records()
    new_record = {
        "record_id": str(uuid.uuid4())[:8].upper(),
        "created_at": datetime.now(timezone.utc).isoformat(),
        **payload.model_dump(),
    }
    records.insert(0, new_record)
    _save_records(records)
    return {"status": "saved", "record": new_record}


@app.delete("/records/{record_id}")
def delete_patient_record(record_id: str) -> Dict[str, Any]:
    records = _load_records()
    updated = [r for r in records if r.get("record_id") != record_id]
    if len(updated) == len(records):
        raise HTTPException(status_code=404, detail="Record not found.")
    _save_records(updated)
    return {"status": "deleted", "record_id": record_id}