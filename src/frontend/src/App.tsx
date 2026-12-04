import React, { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";

interface Detection {
  class_id?: number;
  class_name: string;
  confidence: number;
  bbox: [number, number, number, number]; // [x1, y1, x2, y2]
  is_full_frame?: boolean;
}

interface RiskAssessment {
  risk_score: number;
  risk_level: "LOW" | "MODERATE" | "HIGH" | string;
  clearance_status: string;
  clinical_summary: string;
  anomaly_count: number;
}

interface PredictionResponse {
  status?: string;
  filename?: string;
  image_width?: number;
  image_height?: number;
  confidence_threshold?: number;
  processing_time_seconds?: number;
  detections_count?: number;
  detections?: Detection[];
  risk_assessment?: RiskAssessment;
}

interface SavedRecord {
  record_id: string;
  created_at: string;
  patient_id: string;
  patient_name: string;
  patient_age: number;
  planned_procedure: string;
  eye_side: string;
  filename: string;
  confidence_threshold: number;
  processing_time_seconds: number;
  risk_assessment: RiskAssessment;
  detections: Detection[];
  clinician_notes: string;
}

const API_BASE = "http://127.0.0.1:8000";

export function App() {
  // Image & inference state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [confThreshold, setConfThreshold] = useState<number>(0.25);
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Interactive clinical viewer controls
  const [zoomPercent, setZoomPercent] = useState<number>(100);
  const [contrastPercent, setContrastPercent] = useState<number>(100);
  const [showOverlays, setShowOverlays] = useState<boolean>(true);
  const [showFullFrameBoxes, setShowFullFrameBoxes] = useState<boolean>(false);

  // Patient profile & record persistence state
  const [patientId, setPatientId] = useState<string>("PT-2026-001");
  const [patientName, setPatientName] = useState<string>("");
  const [patientAge, setPatientAge] = useState<string>("45");
  const [eyeSide, setEyeSide] = useState<string>("OD (Right Eye)");
  const [plannedProcedure, setPlannedProcedure] = useState<string>(
    "LASIK Refractive Surgery",
  );
  const [clinicianNotes, setClinicianNotes] = useState<string>("");
  const [savingRecord, setSavingRecord] = useState<boolean>(false);
  const [saveBanner, setSaveBanner] = useState<string | null>(null);
  const [savedRecords, setSavedRecords] = useState<SavedRecord[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const fetchRecords = async () => {
    try {
      const res = await fetch(`${API_BASE}/records/`);
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.records)) {
        setSavedRecords(data.records);
      }
    } catch {
      // Backend may still be starting up
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const normalizedDetections = useMemo<Detection[]>(() => {
    if (!result || !Array.isArray(result.detections)) return [];
    return result.detections.map((d) => ({
      class_id: d.class_id,
      class_name: String(d.class_name ?? "Anomaly"),
      confidence: Number(d.confidence ?? 0) || 0,
      bbox:
        Array.isArray(d.bbox) && d.bbox.length === 4
          ? [
              Number(d.bbox[0] ?? 0) || 0,
              Number(d.bbox[1] ?? 0) || 0,
              Number(d.bbox[2] ?? 0) || 0,
              Number(d.bbox[3] ?? 0) || 0,
            ]
          : [0, 0, 0, 0],
      is_full_frame: Boolean(d.is_full_frame),
    }));
  }, [result]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setResult(null);
    setError(null);
    setSaveBanner(null);
    setZoomPercent(100);
    setContrastPercent(100);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const runScreening = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setError(null);
    setSaveBanner(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(
        `${API_BASE}/predict/?conf=${confThreshold}`,
        {
          method: "POST",
          body: formData,
        },
      );

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(
          errData.detail || `Backend returned HTTP ${response.status}`,
        );
      }

      const data: PredictionResponse = await response.json();
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Connection lost. Unable to reach FastAPI backend.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!result || !result.risk_assessment) return;
    if (!patientName.trim()) {
      setError(
        "Please enter the patient's full name before saving to medical records.",
      );
      return;
    }

    setSavingRecord(true);
    setError(null);
    setSaveBanner(null);

    try {
      const response = await fetch(`${API_BASE}/records/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patient_id: patientId.trim() || "PT-UNKNOWN",
          patient_name: patientName.trim(),
          patient_age: Math.max(1, Math.min(120, Number(patientAge) || 40)),
          planned_procedure: plannedProcedure,
          eye_side: eyeSide,
          filename: result.filename || selectedFile?.name || "fundus_scan.jpg",
          confidence_threshold: confThreshold,
          processing_time_seconds: result.processing_time_seconds ?? 0,
          risk_assessment: result.risk_assessment,
          detections: normalizedDetections,
          clinician_notes: clinicianNotes.trim(),
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || "Failed to save patient record.");
      }

      const data = await response.json();
      setSaveBanner(
        `Saved screening report to patient profile ${data.record.patient_id} (Record #${data.record.record_id}).`,
      );
      await fetchRecords();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error saving record.");
    } finally {
      setSavingRecord(false);
    }
  };

  const handleDeleteRecord = async (recordId: string) => {
    try {
      await fetch(`${API_BASE}/records/${recordId}`, { method: "DELETE" });
      await fetchRecords();
    } catch {
      // Ignore delete error
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img || !previewUrl) return;

    const drawOverlay = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      canvas.width = img.naturalWidth || 640;
      canvas.height = img.naturalHeight || 480;

      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.filter = `contrast(${contrastPercent}%)`;
      if (img.naturalWidth && img.naturalHeight) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      }
      ctx.restore();

      if (!showOverlays) return;

      const lineWidth = Math.max(2, Math.round(canvas.width / 280));
      const fontSize = Math.max(14, Math.round(canvas.width / 42));
      ctx.font = `700 ${fontSize}px -apple-system, BlinkMacSystemFont, sans-serif`;

      normalizedDetections.forEach((det) => {
        const isNoDr = det.class_name.trim().toLowerCase() === "no dr";
        if ((det.is_full_frame || isNoDr) && !showFullFrameBoxes) {
          return;
        }

        const [x1, y1, x2, y2] = det.bbox;
        const width = x2 - x1;
        const height = y2 - y1;
        const label = `${det.class_name} ${(det.confidence * 100).toFixed(1)}%`;

        const boxColor = isNoDr ? "#198754" : "#dc2626";
        ctx.strokeStyle = boxColor;
        ctx.lineWidth = lineWidth;
        ctx.strokeRect(x1, y1, width, height);

        const textMetrics = ctx.measureText(label);
        const textHeight = fontSize + 8;
        const labelY = y1 - textHeight < 0 ? y1 : y1 - textHeight;

        ctx.fillStyle = boxColor;
        ctx.fillRect(x1, labelY, textMetrics.width + 10, textHeight);

        ctx.fillStyle = "#ffffff";
        ctx.fillText(label, x1 + 5, labelY + fontSize);
      });
    };

    if (img.complete) {
      drawOverlay();
    } else {
      img.onload = drawOverlay;
    }
  }, [
    previewUrl,
    normalizedDetections,
    contrastPercent,
    showOverlays,
    showFullFrameBoxes,
  ]);

  const risk = result?.risk_assessment;
  const riskBadgeStyle = useMemo(() => {
    if (!risk) return { bg: "#ffffff", border: "#cbd5e1", text: "#0f172a" };
    if (risk.risk_level === "HIGH") {
      return { bg: "#fef2f2", border: "#fecaca", text: "#991b1b" };
    }
    if (risk.risk_level === "MODERATE") {
      return { bg: "#fffbeb", border: "#fde68a", text: "#92400e" };
    }
    return { bg: "#ecfdf5", border: "#a7f3d0", text: "#065f46" };
  }, [risk]);

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f3f5f8",
        color: "#0f172a",
        padding: "1.5rem 0",
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "0 1.5rem",
          textAlign: "left",
        }}
      >
        {/* Clinical SaMD Disclaimer */}
        <div
          role="alert"
          style={{
            backgroundColor: "#fef9c3",
            border: "1px solid #fde047",
            color: "#713f12",
            padding: "0.85rem 1rem",
            borderRadius: 8,
            marginBottom: "1.25rem",
            fontSize: "0.9rem",
            textAlign: "left",
          }}
        >
          <strong>Clinical Decision Support Notice (SaMD):</strong> This
          AI-assisted retinal screening system is designed for pre-operative
          ophthalmic triage and academic research. Final surgical clearance must
          be confirmed by a licensed ophthalmologist.
        </div>

        {/* High-Contrast Header */}
        <header style={{ marginBottom: "1.25rem", textAlign: "left" }}>
          <h1
            style={{
              margin: 0,
              fontSize: "1.8rem",
              fontWeight: 800,
              color: "#0f172a",
              letterSpacing: "-0.01em",
            }}
          >
            AI-Assisted Retinal Anomaly Detection System
          </h1>
          <p
            style={{
              margin: "0.35rem 0 0",
              color: "#475569",
              fontSize: "0.98rem",
            }}
          >
            Ophthalmic Pre-Surgical Screening &bull; YOLOv8 Lesion Localization,
            Surgical Risk Triage &amp; Patient Profile Management
          </p>
        </header>

        {/* Upload & Inference Controls */}
        <section
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "1.25rem",
            alignItems: "center",
            padding: "1rem 1.25rem",
            backgroundColor: "#ffffff",
            border: "1px solid #cbd5e1",
            borderRadius: 10,
            boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
            marginBottom: "1.25rem",
            textAlign: "left",
          }}
        >
          <div style={{ textAlign: "left" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.85rem",
                fontWeight: 700,
                color: "#0f172a",
                marginBottom: 6,
                textAlign: "left",
              }}
            >
              Fundus Image (JPEG/PNG)
            </label>
            <input
              type="file"
              accept="image/png,image/jpeg"
              onChange={handleFileChange}
            />
          </div>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.6rem",
              color: "#1e293b",
              fontSize: "0.92rem",
            }}
          >
            Confidence Threshold: <strong>{confThreshold.toFixed(2)}</strong>
            <input
              type="range"
              min="0.10"
              max="0.90"
              step="0.05"
              value={confThreshold}
              onChange={(e) => setConfThreshold(parseFloat(e.target.value))}
            />
          </label>

          <button
            type="button"
            onClick={runScreening}
            disabled={!selectedFile || loading}
            style={{
              padding: "0.65rem 1.35rem",
              borderRadius: 8,
              border: "none",
              backgroundColor: !selectedFile || loading ? "#94a3b8" : "#2563eb",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "0.92rem",
              cursor: !selectedFile || loading ? "not-allowed" : "pointer",
              marginLeft: "auto",
            }}
          >
            {loading ? "Analyzing Retina..." : "Run Retinal Screening"}
          </button>
        </section>

        {error && (
          <div
            style={{
              backgroundColor: "#fef2f2",
              border: "1px solid #fecaca",
              color: "#991b1b",
              padding: "0.85rem 1rem",
              borderRadius: 8,
              marginBottom: "1.25rem",
            }}
          >
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Main 2-Column Clinical Workspace */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.35fr 1fr",
            gap: "1.25rem",
            alignItems: "start",
            marginBottom: "1.5rem",
          }}
        >
          {/* Left: Interactive Clinical Fundus Viewport */}
          <div
            style={{
              border: "1px solid #cbd5e1",
              borderRadius: 10,
              padding: "1.1rem",
              backgroundColor: "#ffffff",
              boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "0.5rem",
                marginBottom: "0.75rem",
              }}
            >
              <h2 style={{ margin: 0, fontSize: "1.1rem", color: "#0f172a" }}>
                Clinical Fundus Viewport
              </h2>
              <div
                style={{
                  display: "flex",
                  gap: "0.85rem",
                  fontSize: "0.86rem",
                  color: "#334155",
                }}
              >
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={showOverlays}
                    onChange={(e) => setShowOverlays(e.target.checked)}
                  />
                  Lesion Boxes
                </label>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={showFullFrameBoxes}
                    onChange={(e) => setShowFullFrameBoxes(e.target.checked)}
                  />
                  Full-Frame Grade Box
                </label>
              </div>
            </div>

            {previewUrl && (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "1rem",
                  padding: "0.55rem 0.8rem",
                  backgroundColor: "#f1f5f9",
                  border: "1px solid #e2e8f0",
                  borderRadius: 8,
                  marginBottom: "0.75rem",
                  fontSize: "0.86rem",
                  color: "#1e293b",
                }}
              >
                <label
                  style={{ display: "flex", alignItems: "center", gap: 6 }}
                >
                  Zoom: <strong>{zoomPercent}%</strong>
                  <input
                    type="range"
                    min="50"
                    max="200"
                    step="10"
                    value={zoomPercent}
                    onChange={(e) => setZoomPercent(Number(e.target.value))}
                  />
                </label>
                <label
                  style={{ display: "flex", alignItems: "center", gap: 6 }}
                >
                  Contrast: <strong>{contrastPercent}%</strong>
                  <input
                    type="range"
                    min="70"
                    max="180"
                    step="10"
                    value={contrastPercent}
                    onChange={(e) => setContrastPercent(Number(e.target.value))}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setZoomPercent(100);
                    setContrastPercent(100);
                  }}
                  style={{
                    border: "1px solid #cbd5e1",
                    backgroundColor: "#ffffff",
                    color: "#0f172a",
                    borderRadius: 6,
                    padding: "4px 10px",
                    fontWeight: 600,
                    cursor: "pointer",
                    fontSize: "0.82rem",
                    marginLeft: "auto",
                  }}
                >
                  Reset View
                </button>
              </div>
            )}

            {previewUrl ? (
              <div
                style={{
                  overflow: "auto",
                  maxHeight: 520,
                  backgroundColor: "#0f172a",
                  borderRadius: 8,
                  padding: "0.25rem",
                }}
              >
                <img
                  ref={imageRef}
                  src={previewUrl}
                  alt="Retinal fundus preview"
                  style={{ display: "none" }}
                />
                <canvas
                  ref={canvasRef}
                  style={{
                    width: `${zoomPercent}%`,
                    height: "auto",
                    display: "block",
                    margin: "0 auto",
                  }}
                />
              </div>
            ) : (
              <div
                style={{
                  height: 300,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#f8fafc",
                  border: "1px dashed #cbd5e1",
                  borderRadius: 8,
                  color: "#64748b",
                  fontSize: "0.92rem",
                }}
              >
                Select a fundus image above to initialize the clinical viewer.
              </div>
            )}
          </div>

          {/* Right: Surgical Risk Score, Detections Table & Save Profile */}
          <div
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            {/* Pre-Surgical Risk Score Card */}
            <div
              style={{
                border: `1px solid ${riskBadgeStyle.border}`,
                backgroundColor: riskBadgeStyle.bg,
                color: riskBadgeStyle.text,
                borderRadius: 10,
                padding: "1.1rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <h2 style={{ margin: 0, fontSize: "1.05rem" }}>
                  Pre-Surgical Risk Assessment
                </h2>
                {risk && (
                  <span
                    style={{
                      fontWeight: 800,
                      fontSize: "1.05rem",
                      padding: "0.2rem 0.65rem",
                      borderRadius: 6,
                      backgroundColor: "#ffffff",
                      border: `1px solid ${riskBadgeStyle.border}`,
                    }}
                  >
                    Risk Score: {risk.risk_score} / 100
                  </span>
                )}
              </div>

              {risk ? (
                <div style={{ marginTop: "0.6rem" }}>
                  <div style={{ fontWeight: 700, fontSize: "0.96rem" }}>
                    {risk.clearance_status}
                  </div>
                  <p
                    style={{
                      margin: "0.4rem 0 0",
                      fontSize: "0.88rem",
                      lineHeight: 1.45,
                    }}
                  >
                    {risk.clinical_summary}
                  </p>
                </div>
              ) : (
                <p
                  style={{
                    margin: "0.5rem 0 0",
                    fontSize: "0.9rem",
                    color: "#475569",
                  }}
                >
                  Run retinal screening to compute pre-operative surgical risk
                  score.
                </p>
              )}
            </div>

            {/* YOLOv8 Detection Telemetry */}
            <div
              style={{
                border: "1px solid #cbd5e1",
                borderRadius: 10,
                padding: "1.1rem",
                backgroundColor: "#ffffff",
              }}
            >
              <h2
                style={{ marginTop: 0, fontSize: "1.05rem", color: "#0f172a" }}
              >
                YOLOv8 Detection Telemetry
              </h2>
              {result ? (
                <>
                  {typeof result.processing_time_seconds === "number" && (
                    <p
                      style={{
                        fontSize: "0.9rem",
                        color: "#334155",
                        marginTop: 0,
                      }}
                    >
                      Inference latency:{" "}
                      <strong>
                        {(result.processing_time_seconds * 1000).toFixed(0)} ms
                      </strong>
                    </p>
                  )}

                  {normalizedDetections.length === 0 ? (
                    <p
                      style={{
                        color: "#059669",
                        fontWeight: 600,
                        marginBottom: 0,
                      }}
                    >
                      No markers detected above confidence{" "}
                      {confThreshold.toFixed(2)}.
                    </p>
                  ) : (
                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        fontSize: "0.88rem",
                        color: "#1e293b",
                      }}
                    >
                      <thead>
                        <tr
                          style={{
                            borderBottom: "1px solid #cbd5e1",
                            textAlign: "left",
                            color: "#475569",
                          }}
                        >
                          <th style={{ padding: "0.45rem" }}>Detected Class</th>
                          <th style={{ padding: "0.45rem" }}>Confidence</th>
                          <th style={{ padding: "0.45rem" }}>
                            BBox [x1, y1, x2, y2]
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {normalizedDetections.map((d, idx) => (
                          <tr
                            key={idx}
                            style={{ borderBottom: "1px solid #f1f5f9" }}
                          >
                            <td style={{ padding: "0.45rem", fontWeight: 600 }}>
                              {d.class_name}
                            </td>
                            <td style={{ padding: "0.45rem" }}>
                              {(d.confidence * 100).toFixed(1)}%
                            </td>
                            <td
                              style={{
                                padding: "0.45rem",
                                fontFamily: "monospace",
                                fontSize: "0.82rem",
                              }}
                            >
                              [{d.bbox.map((v) => Math.round(v)).join(", ")}]
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </>
              ) : (
                <p
                  style={{
                    color: "#64748b",
                    fontSize: "0.9rem",
                    marginBottom: 0,
                  }}
                >
                  Awaiting fundus scan analysis.
                </p>
              )}
            </div>

            {/* Save to Patient Profile Form */}
            <form
              onSubmit={handleSaveRecord}
              style={{
                border: "1px solid #cbd5e1",
                borderRadius: 10,
                padding: "1.1rem",
                backgroundColor: "#ffffff",
              }}
            >
              <h2
                style={{ marginTop: 0, fontSize: "1.05rem", color: "#0f172a" }}
              >
                Save Diagnostic Report to Patient Profile
              </h2>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "0.7rem",
                  marginBottom: "0.7rem",
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      color: "#334155",
                      marginBottom: 4,
                    }}
                  >
                    Patient ID
                  </label>
                  <input
                    type="text"
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    style={{ width: "100%", padding: "0.45rem 0.55rem" }}
                    required
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      color: "#334155",
                      marginBottom: 4,
                    }}
                  >
                    Patient Full Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Ahmet Yilmaz"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    style={{ width: "100%", padding: "0.45rem 0.55rem" }}
                    required
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      color: "#334155",
                      marginBottom: 4,
                    }}
                  >
                    Age
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={patientAge}
                    onChange={(e) => setPatientAge(e.target.value)}
                    style={{ width: "100%", padding: "0.45rem 0.55rem" }}
                    required
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      color: "#334155",
                      marginBottom: 4,
                    }}
                  >
                    Eye Examined
                  </label>
                  <select
                    value={eyeSide}
                    onChange={(e) => setEyeSide(e.target.value)}
                    style={{ width: "100%", padding: "0.45rem 0.55rem" }}
                  >
                    <option value="OD (Right Eye)">OD (Right Eye)</option>
                    <option value="OS (Left Eye)">OS (Left Eye)</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: "0.7rem" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    color: "#334155",
                    marginBottom: 4,
                  }}
                >
                  Planned Ophthalmic Procedure
                </label>
                <select
                  value={plannedProcedure}
                  onChange={(e) => setPlannedProcedure(e.target.value)}
                  style={{ width: "100%", padding: "0.45rem 0.55rem" }}
                >
                  <option value="LASIK Refractive Surgery">
                    LASIK Refractive Surgery
                  </option>
                  <option value="Refractive Lens Exchange (RLE)">
                    Refractive Lens Exchange (RLE)
                  </option>
                  <option value="Phacoemulsification Cataract Surgery">
                    Phacoemulsification Cataract Surgery
                  </option>
                  <option value="PRK Corneal Surgery">
                    PRK Corneal Surgery
                  </option>
                </select>
              </div>

              <div style={{ marginBottom: "0.85rem" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    color: "#334155",
                    marginBottom: 4,
                  }}
                >
                  Pre-Operative Notes
                </label>
                <input
                  type="text"
                  placeholder="Optional clinical remarks..."
                  value={clinicianNotes}
                  onChange={(e) => setClinicianNotes(e.target.value)}
                  style={{ width: "100%", padding: "0.45rem 0.55rem" }}
                />
              </div>

              <button
                type="submit"
                disabled={!result || savingRecord}
                style={{
                  width: "100%",
                  padding: "0.65rem",
                  borderRadius: 8,
                  border: "none",
                  backgroundColor:
                    !result || savingRecord ? "#94a3b8" : "#16a34a",
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: "0.92rem",
                  cursor: !result || savingRecord ? "not-allowed" : "pointer",
                }}
              >
                {savingRecord
                  ? "Saving Record..."
                  : "Save Screening to Patient Profile"}
              </button>

              {saveBanner && (
                <div
                  style={{
                    marginTop: "0.7rem",
                    padding: "0.55rem 0.75rem",
                    backgroundColor: "#ecfdf5",
                    border: "1px solid #a7f3d0",
                    color: "#065f46",
                    borderRadius: 6,
                    fontSize: "0.86rem",
                  }}
                >
                  {saveBanner}
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Saved Patient Screening Archive */}
        <section
          style={{
            border: "1px solid #cbd5e1",
            borderRadius: 10,
            padding: "1.1rem",
            backgroundColor: "#ffffff",
          }}
        >
          <h2 style={{ marginTop: 0, fontSize: "1.1rem", color: "#0f172a" }}>
            Saved Patient Pre-Surgical Screening Records ({savedRecords.length})
          </h2>
          {savedRecords.length === 0 ? (
            <p
              style={{ color: "#64748b", fontSize: "0.9rem", marginBottom: 0 }}
            >
              No patient records saved yet. Run a scan and save it above to
              build the local clinical archive.
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "0.88rem",
                  color: "#1e293b",
                }}
              >
                <thead>
                  <tr
                    style={{
                      borderBottom: "2px solid #cbd5e1",
                      textAlign: "left",
                      color: "#475569",
                    }}
                  >
                    <th style={{ padding: "0.5rem" }}>Record ID</th>
                    <th style={{ padding: "0.5rem" }}>Patient</th>
                    <th style={{ padding: "0.5rem" }}>Eye / Procedure</th>
                    <th style={{ padding: "0.5rem" }}>Risk Score</th>
                    <th style={{ padding: "0.5rem" }}>Clearance Status</th>
                    <th style={{ padding: "0.5rem" }}>Detections</th>
                    <th style={{ padding: "0.5rem" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {savedRecords.map((rec) => (
                    <tr
                      key={rec.record_id}
                      style={{ borderBottom: "1px solid #f1f5f9" }}
                    >
                      <td
                        style={{ padding: "0.5rem", fontFamily: "monospace" }}
                      >
                        {rec.record_id}
                      </td>
                      <td style={{ padding: "0.5rem" }}>
                        <strong>{rec.patient_name}</strong> ({rec.patient_id},
                        Age {rec.patient_age})
                      </td>
                      <td style={{ padding: "0.5rem" }}>
                        {rec.eye_side} &bull; {rec.planned_procedure}
                      </td>
                      <td style={{ padding: "0.5rem", fontWeight: 700 }}>
                        {rec.risk_assessment?.risk_score ?? 0} / 100
                      </td>
                      <td style={{ padding: "0.5rem" }}>
                        {rec.risk_assessment?.clearance_status}
                      </td>
                      <td style={{ padding: "0.5rem" }}>
                        {rec.detections?.length ?? 0} marker(s)
                      </td>
                      <td style={{ padding: "0.5rem" }}>
                        <button
                          type="button"
                          onClick={() => handleDeleteRecord(rec.record_id)}
                          style={{
                            border: "1px solid #dc2626",
                            backgroundColor: "#ffffff",
                            color: "#dc2626",
                            borderRadius: 6,
                            padding: "3px 10px",
                            fontWeight: 600,
                            cursor: "pointer",
                            fontSize: "0.8rem",
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default App;
