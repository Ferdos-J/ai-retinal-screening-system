# AI-Assisted Retinal Anomaly Detection System for Ophthalmic Pre-Surgical Screening

An end-to-end pre-surgical ophthalmic screening prototype developed for my graduation project.
The system combines a **FastAPI** backend, an **Ultralytics YOLOv8** lesion-detection inference engine (`best.pt`), a deterministic **Pre-Surgical Risk Assessment** module, local **JSON patient screening record persistence**, and a high-contrast light **React + Vite + TypeScript** clinical web interface.

> **Clinical Decision Support Notice (SaMD):** This software is intended for pre-operative ophthalmic triage and academic research only. Final surgical decision must be made by a licensed ophthalmologist.

## Project Description
Before elective eye procedures like LASIK or cataract removal, the medical team must verify the health of the retina. Undiagnosed conditions such as diabetic retinopathy can lead to severe postoperative complications. Currently, manual screening of fundus images creates a heavy diagnostic bottleneck for the clinic. This software provides an automated solution by analyzing retinal scans to flag micro-aneurysms and lesions before surgical clearance.

## Objective
Developed a clinical decision-support application powered by a computer vision model that automatically detects and localizes retinal anomalies, providing the medical staff with an instant diagnostic risk assessment.

## Target Users
* Ophthalmic surgeons
* Clinical screening technicians
* Hospital triage staff managing preoperative workflows

## Features
* Digital fundus image upload and processing
* Automated YOLOv8 object detection for diabetic retinopathy lesions
* Visual bounding box annotations with confidence scores
* Pre-surgical risk score calculation
* Local patient profile management

## System Architecture & Component Communication

1. **Clinical Web Frontend (`src/frontend/src/App.tsx`, `src/frontend/src/index.css`)**
   - Accepts `JPEG` and `PNG` retinal fundus images and provides a configurable confidence threshold slider (`0.10`–`0.90`).
   - Sends `multipart/form-data` requests to `POST /predict/?conf=...` and renders returned `[x1, y1, x2, y2]` bounding boxes on an interactive HTML5 `<canvas>` with zoom (`50%`–`200%`), contrast (`70%`–`180%`), and overlay toggles.
   - Displays YOLOv8 telemetry (inference latency in milliseconds and detection table), the Pre-Surgical Risk Assessment card, and a patient profile archive backed by `GET`/`POST`/`DELETE /records/`.
2. **Backend API (`src/backend/main.py`)**
   - Exposes `GET /health`, `POST /predict/?conf=...`, `GET /records/`, `POST /records/`, and `DELETE /records/{record_id}` with CORS enabled for local frontend communication.
3. **Validation, YOLOv8 Inference & Risk Engine (`src/backend/model.py`, `src/backend/utils.py`, `src/backend/best.pt`)**
   - Validates uploaded MIME types (`image/jpeg`, `image/png`) and file size (`<= 10 MB`), rejecting invalid inputs with `HTTP 400`.
   - Runs YOLOv8 inference using custom-trained weights (`src/backend/best.pt`, trained on the IDRiD detection dataset) and computes a deterministic Pre-Surgical Risk Score (`0–100`) and surgical clearance recommendation.
4. **Local Screening Persistence (`src/backend/data/patient_records.json`)**
   - Stores saved patient screening reports locally so records persist across browser refreshes and server restarts without requiring an external database server.

