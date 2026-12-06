**AI-Assisted Retinal Anomaly Detection System for Ophthalmic Pre-Surgical Screening**

## Week 1: Project Scope, Problem Definition & Initial Research

### 1.1 What is the title of your project?
My project will be titled AI-Assisted Retinal Anomaly Detection System for Ophthalmic Pre-Surgical Screening.

### 1.2 What problem are you trying to solve?
This project aims to address the analytical restriction of the manual pre-operation retinal screening. Before any elective ophthalmic procedures (such as LASIK or refractive lens exchange), surgeons must verify the structural integrity of the retina. Undiagnosed conditions like Diabetic Retinopathy (DR) or age-related macular degeneration can complicate surgeries or contraindicate them entirely. As of right now, evaluating fundus images for such anomalies creates a delay in getting to performing the procedure. The technology overcomes this specific problem by making use of the silicon to instantly highlight subclinical lesions, reducing the manual diagnostic backlog and enabling timely, safe surgical clearing.

### 1.3 Why is this problem important?
Generally speaking, pre-operation retinal screenings are crucial. Unflagged anomalies can turn a routine elective procedure into a permanent visual catastrophe. When the scalpel approaches the eye, the clinical team cannot afford blind spots; verifying retinal integrity protects the patient from severe surgical trauma and long-term vision loss.

### 1.4 Who will use the system?
The software will be used by ophthalmic surgeons, clinical screening technicians, and the hospital staff that manage preoperative diagnostic workflows.

### 1.5 What is the main objective of your project?
The main objective is to create a clinical decision-support application that uses computer vision to automatically detect and localize retinal anomalies, offering the people using the software a reliable digital second opinion to streamline surgical clearances.

### 1.6 What are the main things you expect your system to do?
- Manage digital patient profiles and store medical records.
- Accept uploads of high-resolution fundus images.
- Process the scans through a YOLOv8 object detection model to identify specific lesions.
- Render an annotated visual output that features bounding boxes over the anomalies alongside a calculated surgical risk score.

### 1.7 What will not be included in the first version of the project
The first version will rely on a mock local database rather than integrating directly with live hospital Electronic Health Record systems (via HL7/FHIR protocols), and it will focus exclusively on diabetic retinopathy markers rather than a full spectrum of eye diseases.

### REFERENCES:
1. Hu, L. S., Wang, J., Zhang, H. M., & Huang, H. Y. (2025). Automated detection of diabetic retinopathy lesions in ultra-widefield fundus images using an attention-augmented YOLOv8 framework. https://www.frontiersin.org/journals/cell-and-developmental-biology/articles/10.3389/fcell.2025.1608580/full
   This work describes how adding an attention mechanism to YOLOv8 greatly enhances its capacity to identify minute diabetic retinopathy lesions throughout the retina. I found that YOLOv8's anchor-free detection method, which replaces conventional anchor-based frameworks, enables the silicon to process a variety of lesion forms with remarkable accuracy. Before the scalpel touches the patient, this automatic localization guaranties the clinic a very trustworthy visual assessment.
2. Rizzieri, N., Dall'Asta, L., & Ozoliņš, M. (2024). Diabetic Retinopathy Features Segmentation without Coding Experience with Computer Vision Models YOLOv8 and YOLOv9. https://www.mdpi.com/2411-5150/8/3/48
   In order to extract and separate diabetic retinopathy markers from unprocessed patient data, this paper investigates the use of YOLO structures. I learned that these computer vision models do not require engineers to manually build feature extraction techniques in order to isolate region-of-interest anomalies on the fundus. The results validate that using automated boundary boxes gives hospital staff a quick, understandable picture of the underlying pathophysiology.
3. Ultralytics. (2026). Ultralytics YOLOv8 Official Documentation. https://docs.ultralytics.com/models/yolov8
   The structural basis for applying the YOLOv8 object detection model in Python is provided by this official repository. I learned how to setup the algorithm for quick visual inference by explicitly passing pre-trained model weights into the YOLO class. In order to provide zero-latency estimates for the clinic, the documentation additionally explained how the system exports its mathematical matrices to optimal forms.
4. PyTorch Foundation. (2026). PyTorch documentation. https://docs.pytorch.org/docs/2.14/index.html
   This framework documentation describes the precise neural network components and tensor operations needed to handle deep learning applications. Before sending the weights to the detection model, I learned how to effectively train complex image arrays using PyTorch's built-in GPU acceleration. To process large amounts of medical imaging data before transferring the results to the clinical software program, one must grow proficient with these tensor structures.

---

## Week 2: Requirements Engineering and Planning

### 2.1 Project Definition Review
The main users of this system are ophthalmic surgeons and clinical triage technicians. The core problems they face is the operational delay of manually screening retinal fundus images for microscopic pre surgical contraindications, such as diabetic retinopathy lesions. This process is slow and vulnerable to human oversight, risking severe postoperative complications. The single most important result this project will deliver is a fast, automated secondary visual assessment. The first demonstrable prototype will focus on a core pipeline: allowing a user to upload a digital fundus scan, processing it through an integrated YOLOv8 computer vision model and returning an annotated image featuring bounding boxes over detected anomalies along with a basic risk indicator.

### 2.2 Functional Requirements

| ID | Requirement Statement | Priority |
| :--- | :--- | :--- |
| FR-01 | The system shall allow the user to upload a digital fundus image file. | Must |
| FR-02 | The system shall process the uploaded image via a YOLOv8 object detection model. | Must |
| FR-03 | The system shall display the image with bounding boxes indicating anomalies. | Must |
| FR-04 | The system shall calculate and display a pre-surgical risk score based on detections. | Should |
| FR-05 | The system shall allow users to save the diagnostic output to a local patient profile. | Should |

### 2.3 Non-Functional Requirements

| ID | Quality Requirement | How to verify |
| :--- | :--- | :--- |
| NFR-01 | Performance: The API shall return inference results within 5 seconds of image upload. | Measure end-to-end response latency on test fundus images |
| NFR-02 | Validation: The system shall reject non-image file uploads with a specific error message. | Attempt to upload a pdf and verify the rejection prompt. |

### 2.4 Scope, Constraints and Assumptions

| Category | Question | Project Specification |
| :--- | :--- | :--- |
| In scope | What will the first version include? | Detection of diabetic retinopathy markers via bounding boxes; A standalone clinical frontend app with a local mock database. |
| Out of scope | What is intentionally postponed? | Integration with live hospital HL7/HFIR networks; Detection of non-retinal diseases (e.g., cataracts) |
| Constraint | What limits development? | AI model must be trained in the cloud due to local hardware limits; Reliance on open-source datasets (e.g., IDRID) instead of live chats |
| Assumption | What are you relying on? | The clinical workstation has internet access to reach the FastAPI backend |

### 2.5 User Stories
User Story 1 (For FR-03): As an ophthalmic surgeon, I want to view bounding boxes over retinal lesions so that I can instantly verify the AI's diagnostic reasoning.
- Acceptance Criterion 1: Given a processed image, bounding boxes are clearly drawn around detected anomalies.
- Acceptance Criterion 2: Each bounding box displays a visible confidence percentage.

User Story 2 (For FR-01): As a clinical screening technician, I want to upload a patient's fundus scan into the system so that it can be evaluated before the surgeon's review.
- Acceptance Criterion 1: When I select an acceptable JPEG/PNG image, the system successfully begins the upload to the API.
- Acceptance Criterion 2: When the upload begins, a loading sign appears while waiting for inference.

### 2.6 Development Milestones

| Week | Expected milestone | Status |
| :--- | :--- | :--- |
| Week 3 | System architecture diagrams mapping the frontend to the FastAPI/YOLOv8 backend. | Completed |
| Week 4 | First demonstrable prototype allowing image upload via API and returning a basic text response. | Completed |
| Week 5 | Backend refactoring (main.py, model.py, utils.py), strict upload validation and confidence filtering | Completed |
| Week 6 | Automated pytest integration, boundary, and latency validation (T01-T05). | Completed |
| Week 7 | Full-stack React/TypeScript UI integration, IDRID YOLOv8 retraining (best.pt), local JSON patient records, and reproducibility checks (R01-R06). | Completed |
| Week 8 | Report completion and requirements traceability verification, and professional README.md / Github portfolio cleanup | Completed |
| Week 9 | Final demonstration of end-to-end image upload, API inference, and UI risk assessment. | Scheduled |

---

## Week 3: Architecture and Technical Design

### 3.1 Review Requirements and identify Design Drivers

| ID | Requirement in my Project | Design response / component |
| :--- | :--- | :--- |
| FR-01 | The system shall allow a user to upload a digital fundus image file. | React + TypeScript file picker (App.tsx) sending multipart/form-data requests to FastAPI (main.py). |
| FR-02 | The system shall process the uploaded image via a YOLOv8 object detection model. | Encapsulated RetinalInferenceEngine (model.py) running Ultralytics YOLOv8 (src/backend/best.pt). |
| FR-03 | The system shall display the image with bounding boxes indicating anomalies. | Custom HTML5 `<canvas>` clinical viewport (App.tsx) rendering [x1, y1, x2, y2] coordinates, confidence labels, zoom (50%-200%), contrast (70%-180%), and box-visibility toggles. |
| NFR-01 | The API shall return inference results within 5 seconds of image upload | Exporting the YOLOv8 model to the ONNX format to accelerate CPU/GPU inference latency |
| NFR-02 | The system shall reject non-image file uploads with a specific error image. | React frontend input restrictions combined with FastAPI middleware strictly validating MIME types. |

### 3.2 Implemented System Components & Architecture Evolution
During Week 3 initial planning (Figure 3.1), Cornerstone.js and Firebase Cloud Firestore were evaluated as candidate tools for medical image viewing and cloud record storage. During Weeks 5-7 implementation, the architecture was refined to maximize local reproducibility, zero-credential setup, and direct control over bounding-box rendering:
1. React Web Client & HTML5 (src/frontend/src/App.tsx, src/frontend/src/index.css): Replaced external viewer dependencies with a custom HTML5 `<canvas>` overlay capable of drawing YOLOv8 [x1, y1, x2, y2] bounding boxes, confidence percentages, zoom, contrast adjustments, and toggleable overlays.
2. FastAPI Backend Server (src/backend/main.py): Exposes GET /health, POST /predict/?conf=..., GET /records/, POST /records/, and DELETE /records/{record_id} with CORS enabled for local browser communication.
3. YOLOv8 Inference & Risk Engine (src/backend/model.py, src/backend/utils.py, src/backend/best.pt): Validates uploaded files, runs YOLOv8 inference on in-memory PIL.Image buffers, measures processing latency, and calculates the Pre-Surgical Risk Score (0-100).
4. Local JSON Patient Record Store (src/backend/data/patient_records.json): Replaced external Firebase configuration with a self-contained local JSON archive so any developer or evaluator can run full CRUD persistence offline without API keys or cloud setup.

![Figure 3.1: The Updated Week 3 Architecture Diagram](docs/design/Architecture.drawio.jpg)
*Figure 3.1: The Updated Week 3 Architecture Diagram.*

### 3.3 End-to-End Control & Data Flow

| Step | Component | Input, Operation, Output |
| :--- | :--- | :--- |
| 1 | React Web Client (App.tsx) | Input: User selects a .jpg/.png fundus scan and confidence threshold (0.10-0.90). Operation: Packages FormData. Output: HTTP POST /predict/?conf=.... |
| 2 | Input Validator (utils.py) | Input: Uploaded file stream and MIME metadata. Operation: Checks non-empty size, image/jpeg or image/png MIME type, and <= 10 MB limit. Output: Validated bytes or HTTP 400 error. |
| 3 | YOLOv8 Engine (model.py) | Input: Decoded PIL.Image and confidence threshold. Operation: Runs best.pt inference and times execution. Output: Detections (class_name, confidence, bounding_box) and latency. |
| 4 | Risk Engine (utils.py) | Input: Filtered detections list. Operation: Computes deterministic risk score (0-100) and clinical recommendation. Output: Structured risk assessment object. |
| 5 | Canvas Viewport & Record Archive | Input: JSON response from FastAPI. Operation: Draws bounding boxes on `<canvas>`, displays telemetry/risk cards, and persists clinician-submitted records via POST/records/ into patient_records.json. |

### 3.4 Architecture decision records (ADRs)
- ADR-01 (Frontend Rendering): Selected React + TypeScript with a native HTML5 `<canvas>` overlay instead of a native mobile app or heavy external DICOM library, providing zero-footprint browser execution and exact pixel-coordinate mapping for YOLOv8 bounding boxes.
- ADR-02 (Explainable AI Model): Selected YOLOv8 object detection instead of black-box image classification (e.g., ResNet-50) so surgeons see exact spatial bounding boxes and confidence scores over suspected lesions.
- ADR-03 (Local JSON Persistence): Selected FastAPI-managed JSON file storage (src/backend/data/patient_records.json) over an external cloud database so the repository runs self-contained with zero secret credentials.

---

## Week 4: First prototype

### 4.1 Implementation Overview
In Week 4, the foundational FastAPI inference endpoint (POST/predict/) was built to accept multipart/form-data image uploads, convert raw bytes into an in-memory PIL.Image buffer (io.BytesIO), execute baseline YOLOv8 inference (yolov8n.pt, later upgraded to custom IDRID-trained best.pt in Week 7), and return structured JSON bounding-box coordinates and confidence scores (Figure 4.1).

![Figure 4.1: FastAPI Swagger UI executing a test image upload and returning HTTP 200 OK with JSON detection data.](docs/screenshots/week4_swagger_response.png)
*Figure 4.1: FastAPI Swagger UI executing a test image upload and returning HTTP 200 OK with JSON detection data.*

### 4.2 Development Environment and Dependency Resolution
- Runtime: Python 3.11 inside a local virtual environment (src/backend/venv) to avoid C++ source-compilation bottlenecks encountered with newer Python releases on macOS.
- Key Libraries: fastapi, uvicorn, ultralytics, pillow, numpy, and python-multipart.
- Preliminary Verification: Valid jpg uploads returned HTTP 200 OK (P01 Pass) and invalid.pdf uploads triggered HTTP 400 Bad Request (P02 Pass).

### 4.3 Week 4 Development Stage Record
- Date & Objective: November 5, 2026: Establish the FastAPI POST inference endpoint parsing YOLOv8 tensors into JSON.
- Technical Decision: Used pre-compiled binary wheels and Python 3.11 for local hardware stability.
- Commit Reference: feat: implement prototype workflow

---

## Week 5: Core Implementation & Software Quality

### 5.1 Week 4 prototype review

| Requirement ID | Week 4 Status | Week 5 Target |
| :--- | :--- | :--- |
| FR-01 | Implemented (Basic Upload) | Enhanced with strict MIME-type and size validation (NFR-02) |
| FR-02 | Implemented (Raw inference) | Upgraded with modular architecture and adjustable confidence thresholding |
| FR-03 | Partially implemented | Prepared structured coordinate output for frontend rendering |
| NFR-02 | Not evaluated | Fully verified via automated input validation error handling |

### 5.2 Initial Core Functionality & Validation
- Date: November 2026
- Objective: Implement rigorous input validation and error-handling mechanisms to fulfill non-functional requirement NFR-02.
- Implemented Functionality: Created a dedicated validation module (utils.py) containing the validate_image_upload() function. This component checks incoming file MIME types and size constraints prior to tensor processing, returning explicit HTTP 400 rejection codes for invalid payloads.
- Engineering Decision: Decoupling validation logic from web route controllers maintains clean code boundaries and ensures unauthorized or malformed files are rejected before allocating memory resources.

### 5.3 Main System Development & Modularity
- Date: November 2026
- Objective: Refactor the monolithic Week 4 prototype into a decoupled, modular architecture adhering to strict software engineering separation of concerns.
- Implemented Functionality: Split application logic into three distinct components: main.py (FastAPI routing and endpoint transport), model.py (an encapsulated RetinalInferenceEngine class managing YOLOv8 inference and confidence-threshold filtering), and utils.py (input security validation). Integrated runtime execution metrics (processing_time_seconds) directly into the API response.
- Engineering Decision: Encapsulating the YOLOv8 model instance inside a dedicated class isolates deep learning dependencies from the web transport layer, significantly improving maintainability and testability.

### 5.4 Planned vs. Implemented Architecture

| Component | Original Design (Week 3) | Implemented System (Week 5-7) | Justification |
| :--- | :--- | :--- | :--- |
| Backend Server | Monolithic main.py script | Modular package (main.py, model.py, utils.py) | Enhances code organization, separation of concerns, and maintainability. |
| Inference Pipeline | Unfiltered output of yolov8.pt baseline | Custom IDRid best.pt with confidence threshold (0.10-0.90) | Detects specific retinal lesions and suppresses low-confidence noise. |
| Frontend UI | Cornerstone.js | React, Vite, TypeScript HTML5 `<canvas>` | Lightweight clinical UI with zoom, contrast, and box toggles. |
| Record Persistence | Firebase Cloud Firestore | Local backend/data/patient_records.json via /records/ | Enables zero-setup offline reproducibility without API keys. |

The integrated retinal screening prototype connects a React, Vite, and TypeScript frontend (src/frontend/src/App.tsx, index.css) to a FastAPI backend (src/backend/main.py, model.py, utils.py). When a user selects a JPEG or PNG fundus image and sets the confidence threshold (0.10-0.90), the frontend sends a multipart/form-data request to POST /predict/?conf=.... utils.py validates file type and size (<= 10 MB), and model.py runs inference with best.pt to return bounding boxes ([x1, y1, x2, y2]), confidence scores, and processing latency. utils.py computes a deterministic Pre-Surgical Risk Score (0-100) and triage recommendation from the detected anomalies. The frontend renders bounding boxes on an HTML5 `<canvas>` with zoom, contrast, and box-visibility toggles, and persists clinician-submitted reports to src/backend/data/patient_records.json via /records/ endpoints.

---

## Week 6: Testing & Validation

### 6.1 Testing Methodology
An automated test suite (tests/test_api.py) was implemented using pytest and FastAPI's TestClient to verify functional and non-functional requirements deterministically:
- Testing Scope & Methods:
  - API Integration Testing (T01): Verifies end-to-end HTTP POST/predict/ communication, in-memory image decoding via Pillow, and YOLOv8 tensor inference (FR-01, FR-02).
  - Negative / Invalid Input Testing (T02): Validates strict MIME-type filtering by submitting non-image payloads (.pdf) (NFR-02).
  - Boundary Value Analysis (T03, T04): Evaluates system behavior at extreme file size boundaries, specifically testing payloads exceeding the 10 MB ceiling and empty 0-byte streams.
  - Performance Benchmarking (T05): Measures end-to-end API response latency using a standard 224x224 JPEG image to verify compliance with the 5-second execution threshold (NFR-01).
- Test Environment: Executed locally on macOS (Intel x86_64) within a Python 3.11 virtual environment running pytest against the modular backend (main.py, model.py, utils.py).

### 6.2 Validation & Test Case Execution Results
Each test case maps directly to documented system requirements. The table below summarizes the inputs, expected outcomes, observed behavior, and final pass/fail status following defect resolution.

| Test ID | Component | Requirement | Input | Expected Result | Observed Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| T01 | API Inference (POST /predict/) | FR-01, FR-02 | Valid 224x224 JPEG byte stream (image/jpeg) | HTTP 200 with JSON status: "success" and detections list | HTTP 200 OK returned cleanly | PASS |
| T02 | Input Validator (utils.py) | NFR-02 | Mock.pdf payload (application/pdf) | HTTP 400 Invalid file type | HTTP 400 returned with detail | PASS |
| T03 | Input Validator (utils.py) | NFR-02 | Oversized 10.0001 MB JPEG byte stream | HTTP 400 exceeding 10 MB | HTTP 400 returned with detail | PASS |
| T04 | Input Validator (utils.py) | NFR-02 | Empty 0-byte JPEG file stream | HTTP 400 Empty file rejection | Initial run failed (500 crash); after utils.py fix, returned HTTP 400 | PASS (Retest) |
| T05 | Inference Engine (model.py) | NFR-01 | 224x224 JPEG image | Latency < 5.0 seconds | Completed in ~0.18 seconds timed end-to-end | PASS |

![Figure 6.1: Terminal execution output of pytest -v confirming all five automated integration, validation, boundary, and latency test cases pass.](docs/screenshots/week6_pytest_passed.png)
*Figure 6.1: Terminal execution output of pytest -v confirming all five automated integration, validation, boundary, and latency test cases pass.*

### 6.3 Defect Investigation & Debugging Record (T04)
During initial execution of the automated test suite, boundary test case T04 exposed an unhandled input edge case:
- Observed Failure: Submitting an empty 0-byte image file with a valid image/jpeg MIME header caused test_reject_empty_image_file to fail with an unhandled 500 Internal Server Error (PIL.UnidentifiedImageError) rather than a controlled client rejection.
- Root Cause Diagnosis: Inspection of src/backend/utils.py revealed that validate_image_upload() checked whether file_size > 10 * 1024 * 1024, but lacked a lower-bound check for file_size = 0. Consequently, empty byte streams bypassed validation and crashed inside Image.open().
- Correction Implemented: Added an explicit lower-bound guard (if file_size == 0: raise HTTPException(status_code=400, ...)) at the entry point of validate_image_upload() in src/backend/utils.py.
- Retest Outcome: Rerunning pytest -v confirmed that T04 now returns HTTP 400 Bad Request cleanly, bringing the test suite to 5/5 passing tests.

### 6.4 Experimental Results & Current Limitations
- Latency Experiment (NFR-01): Across repeated executions on local Intel CPU hardware, inference on a 224x224 image averaged under 0.25 seconds, comfortably satisfying the 5-second clinical response constraint without requiring GPU acceleration.
- Remaining Limitations: The current validation suite verifies API transport, error boundaries, and baseline inference latency using yolov8n.pt weights. Quantitative clinical accuracy metrics (mAP@50, Precision, Recall on annotated diabetic retinopathy datasets such as IDRID) and frontend Canvas rendering tests remain scheduled for integration and evaluation in future milestones.

### 6.5 Development Process (Testing and Correction)

| Field | Student Entry |
| :--- | :--- |
| Date and Objective | November 19, 2026 Implement automated API, boundary, and performance tests to validate FR-01, FR-02, NFR-01, and NFR-02. |
| Functionality & Technical Decision | Tested/predict/ endpoint and utils.py validation logic using pytest and FastAPI TestClient to ensure repeatable, deterministic regression testing without manual UI overhead. |
| Problem and Solution | Failure (T04): A 0-byte image payload bypassed validation and caused a 500 Pillow decoding crash. Solution: Added a file_size == 0 guard in src/backend/utils.py raising HTTP 400, verified via retest (5 passed). |
| Evidence & GitHub Commit | docs/evidence-week6/pytest-failure-t04.png, docs/evidence-week6/pytest-all-passed.png - Commit: test: add automated pytest suite and fix 0-byte empty upload validation bug. |

---

## Week 7: Reproducibility, installation and integration.

### 7.1 Integrated Components
- Frontend (src/frontend/src/App.tsx, src/frontend/src/index.css, src/frontend/src/App.css): React + Vite + TypeScript clinical UI with SaMD notice, fundus image file picker (JPEG/PNG), confidence threshold slider (0.10-0.90), HTML5 `<canvas>` overlay with zoom/contrast/toggle controls, Pre-Surgical Risk Assessment card, YOLOv8 telemetry/detection table, patient profile form, and saved patient screening table.
- Backend API (src/backend/main.py): FastAPI service exposing GET /health, POST /predict/?conf=..., GET /records/, POST /records/, and DELETE/records/{record_id} with CORS enabled for local development.
- Inference & Risk Engine (src/backend/model.py, src/backend/utils.py, src/backend/best.pt): Validates file MIME type and size (<= 10 MB), loads Ultralytics YOLOv8 weights (best.pt), runs bounding-box inference at the requested confidence threshold, measures execution time, and computes a deterministic Pre-Surgical Risk Score (0-100) and triage recommendation.
- Persistent Storage (src/backend/data/patient_records.json): Local JSON archive storing saved pre-operative screening records per patient profile across page reloads and server restarts.

Workflow:
User selects a .jpg/.png fundus image and confidence threshold in React (App.tsx) -> POST /predict/?conf=... sends multipart/form-data to FastAPI (main.py) -> utils.py validates format/size and model.py runs best.pt inference -> JSON detections, latency, and risk_assessment return to React -> `<canvas>` renders bounding boxes with zoom/contrast controls and displays risk/telemetry -> Clinician submits patient form via POST/records/ -> Record persists in src/backend/data/patient_records.json and renders in the archive table.

### 7.2 Documented Environment

| Category | Specification |
| :--- | :--- |
| Language/ Runtime | Python 3.11 (local backend environment) and Python 3.13/PyTorch CUDA on Google Colab (using Tesla T4 GPU runtime) for model training; Node.js / npm with TypeScript for the Vite frontend. |
| Libraries/frameworks | FastAPI, Uvicorn, Ultralytics (ultralytics), Pillow / OpenCV / NumPy on the backend; React, Vite, TypeScript (package.json) on the frontend. |
| Hardware/ Operating system | macOS on Apple MacBook Air for local development and demo execution; NVIDIA Tesla T4 GPU (Google Colab) for YOLOv8 training. |
| Weights / Data | src/backend/best.pt (YOLOv8 trained lesion weights), src/backend/data/patient_records.json (local JSON record store), and sample fundus images (.jpg/.png). |
| Security Hygiene | No API keys, tokens, passwords, or real patient data are committed to Git: venv/, node_modules/, and temporary files are excluded via .gitignore |

### 7.3 Installation Guide
A. Clone the Repository and Prepare the Backend Environment
```bash
git clone [https://github.com/Ferdos-J/ai-retinal-screening-system](https://github.com/Ferdos-J/ai-retinal-screening-system)
cd ai-retinal-screening-system
python3 -m venv src/backend/venv
```

B. Activate the Virtual Environment
macOS/Linux:
```bash
source src/backend/venv/bin/activate
```
Windows:
```bat
src\backend\venv\Scripts\activate.bat
```

C. Install Backend Dependencies and Start FastAPI (Terminal 1)
```bash
python3 -m pip install --upgrade pip
python3 -m pip install fastapi uvicorn ultralytics pillow python-multipart
python3 -m uvicorn main:app --app-dir src/backend --host 127.0.0.1 --port 8000
```

D. Install Frontend Dependencies and Start Vite (Terminal 2)
```bash
cd src/frontend
npm install
npm run dev
```

E. Verify and Run Checks
Open `http://127.0.0.1:8000/health` to confirm backend status and model loading. Open the Vite URL (e.g., `http://localhost:5173`), upload a .jpg or .png fundus image, click Run Retinal Screening, verify bounding boxes, risk score, and latency readout, and save a test patient profile.

### 7.4 Test Reproducibility
- Test Date: December 4, 2026
- Environment: macOS (MacBook Air), Python venv + Uvicorn (127.0.0.1:8000), Vite dev server (localhost:5173)
- Repository Commit: b23da5543b66b5f7a1cd1fe1f9392a37392d9a02
- Tester: Ferdos Jamal Mohamed Berhan (tested with clean-environment / fresh terminal verification)

| ID | Operation | Expected Result | Actual Result / Status |
| :--- | :--- | :--- | :--- |
| R01 | Clone Repository | Repository and src/backend + src/frontend directories are available locally | Pass Project directory ai-retinal-screening-system present with src/backend and src/frontend. |
| R02 | Install dependencies | Python packages (fastapi, uvicorn, ultralytics, pillow, python-multipart) and npm packages install without errors | Pass Backend dependencies installed in src/backend/venv and frontend packages installed in src/frontend. |
| R03 | Configure System | best.pt loads on backend startup; /health responds with status OK | Pass - best.pt, index.css and App.tsx loaded |
| R04 | Build / Start | runs on 127.0.0.1:8000 and frontend runs localhost:5173 without runtime crashes | Pass Both Uvicorn and Vite servers start and serve requests locally. |
| R05 | Main Use Case | Uploading .jpg/.png fundus image returns lesion detections, [x1, y1, x2, y2] boxes, risk score, and saves patient record | Pass Screening returns detections (e.g., Soft Exudates), draws canvas boxes, calculates risk score, and persists patient records. |
| R06 | Run Tests | Invalid file type upload is rejected (HTTP 400) and patient record CRUD (GET/POST/DELETE) persists across reload | Pass Invalid upload validation and /records/ persistence verified; no separate automated pytest suite added yet (noted as improvement). |

### 7.5 Corrected Issues
- Issue 1: Colab dataset validation path mismatch (valid/images missing): Training on Idrid-detection-2 failed initially because data.yaml pointed to a missing valid/images path. Updating train and val paths in data.yaml resolved the error and allowed training on Tesla T4 GPU to generate updated best.pt weights.
- Issue 2: macOS Copy Permissions & Git Push Buffer: Resolved local file copy permissions when updating src/backend/best.pt and configured Git http.postBuffer to push commits cleanly to origin/main

### 7.6 Development Stage
- Date and objective: December 4, 2026 (Week 7), Achieved full end-to-end integration of retinal lesion inference, risk scoring, and patient record persistence with reproducible setup instructions.
- Integrated components: App.tsx & index.css (React/Vite frontend), main.py (FastAPI endpoints), model.py & utils.py (YOLOv8 inference, validation, and risk engine), best.pt (trained lesion weights), and src/backend/data/patient_records.json.
- Technical decision: Used a lightweight local JSON store (patient_records.json) behind FastAPI endpoints rather than introducing an external database server so another developer can run the full CRUD workflow locally with zero database setup.
- Problem and solution: macOS file copy/permission hurdles when moving best.pt into src/backend/, and Colab data.yaml validation paths before retraining and replacing best.pt.
- Evidence and test results: Verified /health and /predict/ inference, canvas bounding-box rendering with zoom/contrast controls, pre-surgical risk score display, patient record save/reload persistence, and reproducibility table R01-R06.
- GitHub commit links: https://github.com/Ferdos-J/ai-retinal-screening-system/commits/main
- Limitations and next step: Local development uses two terminal processes (uvicorn and npm run dev) without containerization or a full automated pytest suite yet; next steps are running a peer reproducibility check, adding automated backend smoke tests, and preparing final demonstration.

---

## Week 8: Results

Retraining YOLOv8 on the IDRID detection dataset (yolov8m_idrid_v2, imgsz=640) produced updated best.pt weights integrated into src/backend/best.pt. Training curves in Figure 8.1 and sample validation predictions in Figure 8.2 summarize model learning and localization behavior on validation fundus images.

![Figure 8.1: Training loss and evaluation metrics from the -v2 run.](docs/screenshots/results.png)
*Figure 8.1: Training loss and evaluation metrics from the -v2 run.*

![Figure 8.2: Sample validation fundus predictions generated by yolov8m_idrid_v2.](docs/screenshots/Unknown.jpg)
*Figure 8.2: Sample validation fundus predictions generated by yolov8m_idrid_v2.*

In local end-to-end screening tests with the FastAPI backend and React frontend running together, inference completed within sub-second latency (1178 ms in the observed test run), detected 1 minor focal retinal marker (52.9% confidence) with [x1, y1, x2, y2] coordinates on the canvas overlay, and computed the Pre-Surgical Risk Score (15/100, LOW RISK - PROCEED WITH CAUTION), as shown in Figure 8.3. Saving a screening report also persisted in src/backend/data/patient_records.json and remained visible after refreshing the page (Figure 8.4).

![Figure 8.3: Light-mode clinical screening interface showing canvas lesion overlay, 1178 ms latency readout, and Pre-Surgical Risk Score.](docs/screenshots/CanvasOverlay.png)
*Figure 8.3: Light-mode clinical screening interface showing canvas lesion overlay, 1178 ms latency readout, and Pre-Surgical Risk Score.*

![Figure 8.4: Saved patient screening record table persisting after browser refresh.](docs/SavedPatientRecords.png)
*Figure 8.4: Saved patient screening record table persisting after browser refresh.*

---

## Week 9: Week 7 Reflection Questions

1. What does software reproducibility mean, and why is it important?
   Software reproducibility is the ability of another developer (or your future self) to download the code, configure the environment, launch the application, and then follow specified steps to confirm the same behavior. It shows that the system works beyond a single machine configuration in a graduation project, making grading, peer review, and future maintenance reliable.

2. What dependencies are necessary to run the project?
   Running the project requires Python (3.11 locally, 3.13 on Colab) with FastAPI, Uvicorn, Ultralytics YOLOv8, Pillow, also a trained weights file and Node.js/npm with React, Vite and TypeScript for the frontend.

3. How do the main components of your system communicate?
   The frontend (React) communicates with the FastAPI backend over HTTP (fetch requests to `http://127.0.0.1:8000`): it sends uploaded fundus images and the confidence threshold to POST /predict/, receiving JSON detections, latency, and pre-surgical risk scores to render on the canvas and UI cards, and then calls GET/POST/DELETE /records/ to read and persist patient screening records in src/backend/data/patient_records.json.

4. What steps must another developer follow to install your project?
   They must first clone the repository, create and activate a Python virtual environment, install the Python and npm dependencies, verify that best.pt is in the backend, start the FastAPI server (with Uvicorn) on port 8000, and start the Vite server in the frontend.

5. What integration or installation problems did you encounter, if any?
   The main issue I faced was figuring out the macOS file permission/copy issues when moving best.pt into src/backend/, and a data.yaml validation path mismatch during YOLOv8 training in Colab.

6. How did you verify that the integrated system works correctly?
   I uploaded and used /health to verify backend health .jpg/.png fundus images via the online user interface to ensure risk score output, canvas bounding boxes, zoom/contrast controls, and live YOLOv8 detections; and saved/reloaded patient records to verify persistence across refreshes.

7. What would happen if someone downloaded your repository today?
   Assuming they follow the Week 7 setup steps, install Python and Node packages, ensure best.pt is in src/backend/, and run Uvicorn and Vite, they can launch the web app, run retinal lesion inference, and manage patient screening records locally.

8. What improvements are still necessary before the final demonstration?
   Before the final defense, I will run a full peer reproducibility test and record the real commit hashes, add automated backend integration/validation tests (pytest), double-check model performance on representative fundus samples, and prepare demo test images and evaluation figures.

---

## Week 10: Requirements Traceability Matrix (Week 8)

| Requirement ID | Requirement Summary | Implemented Module / File | Verification Test/Evidence | Status |
| :--- | :--- | :--- | :--- | :--- |
| FR-01 | Upload JPEG/PNG fundus scan | App.tsx, main.py (POST /predict/) | P01, T01, R05, Figure 8.3 | Pass |
| FR-02 | YOLOv8 lesion detection inference | model.py (RetinalInferenceEngine) best.pt | T01, R05, Figures 8.1-8.3 | Pass |
| FR-03 | Display bounding boxes & confidence | App.tsx (`<canvas>` overlay + telemetry table) | R05, Figure 8.3 | Pass |
| FR-04 | Calculated pre-surgical risk score | utils.py (deterministic 0-100 risk engine) | R05, Figure 8.3 (15/100) | Pass |
| FR-05 | Save output to local patient profile | main.py (/records/), patient_records.json | R05, R06, Figure 8.4 | Pass |
| NFR-01 | Inference response within 5 seconds | model.py, FastAPI + Uvicorn | T05 (~0.18 s), Figure 8.3 (1178 ms) | Pass |
| NFR-02 | Reject invalid/empty/oversized uploads | utils.py (validate_image_upload()) | P02, T02, T03, T04, R06, Figure 6.1 | Pass |

---

## Week 11: Limitation, Conclusion & Future Work

### 11.1 Limitations
- Local Dual-Process Execution: Running the system locally currently requires starting the FastAPI backend (uvicorn) and React/Vite frontend (npm run dev) in two separate terminal sessions without Docker containerization or a unified launcher script.
- Test & Peer Verification Scope: Automated pytest tests currently cover backend upload validation and /predict/ inference (T01-T05), while automated /records/ CRUD tests, end-to-end UI tests, and an independent peer reproducibility test remain to be completed.
- Clinical & Regulatory Scope: As an academic decision-support prototype, the system does not connect to live hospital EHR/HL7/FHIR systems and requires confirmation by a licensed ophthalmologist before any surgical decision.

### 11.3 Future Work
- Conduct broader quantitative evaluation of YOLOv8 lesion detection across diverse retinal imaging cohorts and prepare the final demonstration.

---

## Week 12: References

1. Hu, L. S., Wang, J., Zhang, H. M., & Huang, H. Y. (2025). Automated detection of diabetic retinopathy lesions in ultra-widefield fundus images using an attention-augmented YOLOv8 framework. Frontiers in Cell and Developmental Biology. https://www.frontiersin.org/journals/cell-and-developmental-biology/articles/10.3389/fcell.2025.1608580/full
2. Rizzieri, N., Dall'Asta, L., & Ozoliņš, M. (2024). Diabetic Retinopathy Features Segmentation without Coding Experience with Computer Vision Models YOLOv8 and YOLOv9. Journal of Imaging. https://www.mdpi.com/2411-5150/8/3/48
3. Gulshan, V., Peng, L., Coram, M., Stumpe, M. C., Wu, D., Narayanaswamy, A., Venugopalan, S., Widner, K., Madams, T., Cuadros, J., Kim, R., Raman, R., Nelson, P. C., Mega, J. L., & Webster, D. R. (2016). Development and Validation of a Deep Learning Algorithm for Detection of Diabetic Retinopathy in Retinal Fundus Photographs. JAMA. https://doi.org/10.1001/jama.2016.17216
4. Hu, L.-S., Wang, J., Zhang, Y., & Huang, L. (2025). Automated detection of diabetic retinopathy lesions in ultra-widefield fundus images using an attention-augmented YOLOv8 framework. Frontiers in Cell and Developmental Biology. https://doi.org/10.3389/fcell.2025.1608580
5. Ultralytics. (2026). Ultralytics YOLOv8 Official Documentation. https://docs.ultralytics.com/models/yolov8
6. PyTorch Foundation. (2026). PyTorch Documentation. https://docs.pytorch.org/docs/2.14/index.html
7. FastAPI. (2026). FastAPI Official Documentation. https://fastapi.tiangolo.com/
8. React Team. (2026). React Official Documentation. https://react.dev/
9. Vite Team. (2026). Vite Official Documentation. https://vite.dev/
