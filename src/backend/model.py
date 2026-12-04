import io
import os
from typing import Any, Dict, List, Optional
from PIL import Image
from ultralytics import YOLO


class RetinalInferenceEngine:
    """
    Encapsulates YOLOv8 object detection for retinal anomaly localization (FR-02, FR-03).
    """

    def __init__(self, model_path: Optional[str] = None):
        base_dir = os.path.dirname(os.path.abspath(__file__))
        if model_path is None:
            custom_weights = os.path.join(base_dir, "best.pt")
            fallback_weights = os.path.join(base_dir, "yolov8n.pt")
            if os.path.exists(custom_weights):
                model_path = custom_weights
            elif os.path.exists(fallback_weights):
                model_path = fallback_weights
            else:
                model_path = "yolov8n.pt"

        self.model_path = model_path
        self.model = YOLO(self.model_path)
        print(f"[RetinalInferenceEngine] Loaded weights: {self.model_path}")
        print(f"[RetinalInferenceEngine] Model classes: {self.model.names}")

    def _resolve_class_name(self, class_id: int) -> str:
        names = self.model.names
        if isinstance(names, dict):
            return str(names.get(class_id, f"Class_{class_id}"))
        if isinstance(names, (list, tuple)) and 0 <= class_id < len(names):
            return str(names[class_id])
        return f"Class_{class_id}"

    def predict(
        self, image_bytes: bytes, confidence_threshold: float = 0.25
    ) -> Dict[str, Any]:
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        img_width, img_height = image.size

        # Run YOLOv8 inference with explicit confidence threshold
        results = self.model.predict(
            source=image,
            conf=confidence_threshold,
            verbose=False,
        )

        detections: List[Dict[str, Any]] = []
        for result in results:
            if result.boxes is None:
                continue

            for box in result.boxes:
                conf = float(box.conf[0])
                if conf < confidence_threshold:
                    continue

                # Corner pixel coordinates [x1, y1, x2, y2] for accurate canvas overlay
                x1, y1, x2, y2 = [round(float(v), 2) for v in box.xyxy[0].tolist()]
                cls_id = int(box.cls[0])
                cls_name = self._resolve_class_name(cls_id)

                # Flag whether box spans almost the entire image (>70% area = image-level grade)
                box_area = max(0.0, (x2 - x1) * (y2 - y1))
                image_area = float(img_width * img_height) if img_width and img_height else 1.0
                is_full_frame = (box_area / image_area) > 0.70

                detections.append(
                    {
                        "class_id": cls_id,
                        "class_name": cls_name,
                        "confidence": round(conf, 4),
                        "bbox": [x1, y1, x2, y2],
                        "is_full_frame": is_full_frame,
                    }
                )

        # Sort highest confidence first
        detections.sort(key=lambda item: item["confidence"], reverse=True)

        return {
            "image_width": img_width,
            "image_height": img_height,
            "detections": detections,
        }