from typing import Any, Dict, List
from fastapi import HTTPException

ALLOWED_MIME_TYPES = {"image/jpeg", "image/jpg", "image/png"}
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB limit (NFR-02 / T03)

# Clinical severity weights per diabetic retinopathy lesion category
LESION_SEVERITY_WEIGHTS: Dict[str, int] = {
    "microaneurysm": 12,
    "microaneurysms": 12,
    "ma": 12,
    "hemorrhage": 20,
    "hemorrhages": 20,
    "he": 20,
    "hard_exudate": 22,
    "hard_exudates": 22,
    "hard exudates": 22,
    "ex": 22,
    "soft_exudate": 28,
    "soft_exudates": 28,
    "soft exudates": 28,
    "cotton_wool_spot": 28,
    "se": 28,
    "neovascularization": 45,
    "nv": 45,
    "proliferative": 45,
}


def validate_image_upload(content_type: str | None, file_size: int) -> None:
    """
    Validates uploaded fundus image files against NFR-02 boundaries:
    - Rejects 0-byte empty uploads (T04)
    - Rejects non-JPEG/PNG MIME types such as PDFs (T02)
    - Rejects files larger than 10 MB (T03)
    """
    if file_size == 0:
        raise HTTPException(
            status_code=400,
            detail="File is empty (0 bytes). Please upload a valid retinal fundus image.",
        )

    if not content_type or content_type.lower() not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type '{content_type}'. Only JPEG and PNG fundus images are allowed.",
        )

    if file_size > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=400,
            detail="File size exceeds the 10MB maximum limit.",
        )


def calculate_surgical_risk(detections: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Fulfils FR-04: Calculates a deterministic Pre-Surgical Risk Score (0-100)
    and clinical clearance recommendation based on detected retinal anomalies.
    """
    # Filter out any whole-image 'no dr' label if legacy grading weights are loaded
    anomaly_detections = [
        d for d in detections
        if str(d.get("class_name", "")).strip().lower() not in {"no dr", "no_dr", "normal", "healthy"}
    ]

    if not anomaly_detections:
        return {
            "risk_score": 0,
            "risk_level": "LOW",
            "clearance_status": "CLEARED FOR SURGICAL REVIEW",
            "clinical_summary": (
                "No subclinical diabetic retinopathy lesions detected above the selected confidence threshold. "
                "Proceed with standard pre-operative ophthalmologist sign-off."
            ),
            "anomaly_count": 0,
        }

    raw_score = 0.0
    for det in anomaly_detections:
        cls_key = str(det.get("class_name", "")).strip().lower()
        conf = float(det.get("confidence", 0.5))
        base_weight = LESION_SEVERITY_WEIGHTS.get(cls_key, 18)
        raw_score += base_weight * (0.6 + 0.4 * conf)

    risk_score = min(100, int(round(raw_score)))

    if risk_score < 30:
        risk_level = "LOW"
        clearance_status = "LOW RISK — PROCEED WITH CAUTION"
        clinical_summary = (
            f"Detected {len(anomaly_detections)} minor focal retinal marker(s). "
            "Recommend targeted macular OCT check prior to elective refractive or lens surgery."
        )
    elif risk_score < 65:
        risk_level = "MODERATE"
        clearance_status = "MODERATE RISK — OPHTHALMOLOGIST CONSULT REQUIRED"
        clinical_summary = (
            f"Detected {len(anomaly_detections)} moderate retinal lesion(s). "
            "Defer elective surgery until retinal specialist evaluates vascular stability."
        )
    else:
        risk_level = "HIGH"
        clearance_status = "HIGH RISK — ELECTIVE SURGERY CONTRAINDICATED"
        clinical_summary = (
            f"Detected {len(anomaly_detections)} significant retinal anomalies indicating active retinopathy. "
            "Elective ophthalmic surgery is contraindicated pending retinal treatment."
        )

    return {
        "risk_score": risk_score,
        "risk_level": risk_level,
        "clearance_status": clearance_status,
        "clinical_summary": clinical_summary,
        "anomaly_count": len(anomaly_detections),
    }