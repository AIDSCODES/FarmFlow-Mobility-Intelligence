#!/usr/bin/env python3
"""
FarmFlow Mobility Intelligence - Vision Processing Script
File: traffic_monitor.py

Detection Engine: NVIDIA LocateAnything-3B via NVIDIA NIM API (cloud inference)
  - Calls https://integrate.api.nvidia.com/v1/chat/completions
  - Sends base64-encoded frames; parses bbox responses
  - Open-vocabulary: car, truck, bus, motorbike
  - Custom tractor heuristic: HSV color (green/red/yellow paint) + aspect ratio
  - Centroid tracking → avg pixel velocity
  - Road_Congestion_Index (1.0 – 10.0) → REST push to FarmFlow backend

Usage:
  .venv\\Scripts\\python.exe traffic_monitor.py --source 0
  .venv\\Scripts\\python.exe traffic_monitor.py --source video.mp4
  .venv\\Scripts\\python.exe traffic_monitor.py --source "rtsp://192.168.1.1:554/stream"
  .venv\\Scripts\\python.exe traffic_monitor.py --source 0 --no-display
"""

import argparse
import base64
import io
import json
import math
import re
import sys
import time

import numpy as np
import requests
from PIL import Image

# ──────────────────────────────────────────────
#  Optional OpenCV (video I/O + HUD display)
# ──────────────────────────────────────────────
try:
    import cv2
    CV2_AVAILABLE = True
except ImportError:
    CV2_AVAILABLE = False
    print("[WARN] opencv-python not installed. "
          "Video I/O and HUD display disabled. "
          "Synthetic demo mode will be used.\n"
          "Install: .venv\\Scripts\\python.exe -m pip install opencv-python")

import os

# ──────────────────────────────────────────────
#  NVIDIA NIM API config
# ──────────────────────────────────────────────
NVIDIA_API_KEY     = os.environ.get("NVIDIA_API_KEY", "")
NVIDIA_API_BASE    = os.environ.get("NVIDIA_API_BASE", "https://integrate.api.nvidia.com/v1")

# Primary model — LocateAnything-3B (if available on your NIM subscription)
# Fallback  — Llama 3.2 Vision (confirmed on this API key)
NVIDIA_MODEL_PRIMARY  = "nvidia/locateanything-3b"
NVIDIA_MODEL_FALLBACK = "meta/llama-3.2-11b-vision-instruct"
NVIDIA_MODEL          = NVIDIA_MODEL_PRIMARY   # resolved at runtime

# FarmFlow backend
BACKEND_API_URL    = "http://localhost:5000/api/traffic-update"

# ──────────────────────────────────────────────
#  Vehicle text prompts (open-vocabulary)
# ──────────────────────────────────────────────
VEHICLE_PROMPTS = {
    "car":       "Detect all cars and passenger vehicles. Return bounding boxes as [[x1,y1,x2,y2],...] in pixel coordinates.",
    "truck":     "Detect all trucks and freight vehicles. Return bounding boxes as [[x1,y1,x2,y2],...] in pixel coordinates.",
    "bus":       "Detect all buses and minibuses. Return bounding boxes as [[x1,y1,x2,y2],...] in pixel coordinates.",
    "motorbike": "Detect all motorbikes, motorcycles, and scooters. Return bounding boxes as [[x1,y1,x2,y2],...] in pixel coordinates.",
}

# ──────────────────────────────────────────────
#  NVIDIA NIM caller
# ──────────────────────────────────────────────
class NVIDIALocateAnything:
    """
    Calls nvidia/locateanything-3b via the NVIDIA NIM REST API.
    No local model weights required — inference happens in the cloud.
    """

    def __init__(self, api_key: str = NVIDIA_API_KEY):
        self.endpoint = f"{NVIDIA_API_BASE}/chat/completions"
        self.headers  = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type":  "application/json",
            "Accept":        "application/json",
        }
        self.model = self._resolve_model()
        print(f"[INFO] Detection engine : NVIDIA NIM Vision API")
        print(f"[INFO] API endpoint     : {self.endpoint}")
        print(f"[INFO] Active model     : {self.model}")

    def _resolve_model(self) -> str:
        """Probe the NIM API to choose the best available vision model."""
        try:
            r = requests.get(
                f"{NVIDIA_API_BASE}/models",
                headers=self.headers,
                timeout=8,
            )
            if r.status_code == 200:
                ids = {m["id"] for m in r.json().get("data", [])}
                if NVIDIA_MODEL_PRIMARY in ids:
                    print(f"[INFO] LocateAnything-3B is available on this account.")
                    return NVIDIA_MODEL_PRIMARY
                print(f"[INFO] nvidia/locateanything-3b not in catalog — "
                      f"using fallback: {NVIDIA_MODEL_FALLBACK}")
                return NVIDIA_MODEL_FALLBACK
        except Exception as e:
            print(f"[WARN] Model probe failed ({e}). Defaulting to fallback.")
        return NVIDIA_MODEL_FALLBACK

    @staticmethod
    def _encode_pil(pil_image: Image.Image, quality: int = 75) -> str:
        """Encode a PIL image to base64 JPEG string."""
        buf = io.BytesIO()
        pil_image.convert("RGB").save(buf, format="JPEG", quality=quality)
        return base64.b64encode(buf.getvalue()).decode("utf-8")

    @staticmethod
    def _parse_boxes(text: str, img_w: int, img_h: int) -> list[tuple]:
        """
        Parse bounding boxes from model free-text output.
        Handles:
          [[x1,y1,x2,y2], ...]
          [x1,y1,x2,y2]
          normalised 0.0-1.0 floats or absolute pixels
        """
        boxes = []
        pattern = re.compile(
            r"\[\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\]"
        )
        for m in pattern.finditer(text):
            v = [float(x) for x in m.groups()]
            # Normalised → absolute
            if all(0.0 <= x <= 1.0 for x in v):
                v = [v[0]*img_w, v[1]*img_h, v[2]*img_w, v[3]*img_h]
            x1, y1, x2, y2 = [int(c) for c in v]
            x1 = max(0, min(x1, img_w - 1))
            y1 = max(0, min(y1, img_h - 1))
            x2 = max(0, min(x2, img_w - 1))
            y2 = max(0, min(y2, img_h - 1))
            if x2 > x1 and y2 > y1:
                boxes.append((x1, y1, x2, y2))
        return boxes

    def detect(self, pil_image: Image.Image) -> list[dict]:
        """
        Run LocateAnything-3B on a PIL image via the NIM API.
        Queries one prompt per class and merges results.

        Returns:
          [{"class": str, "box": (x1,y1,x2,y2), "centroid": (cx,cy)}, ...]
        """
        w, h       = pil_image.size
        b64_image  = self._encode_pil(pil_image)
        image_url  = f"data:image/jpeg;base64,{b64_image}"
        detections = []

        for class_name, prompt_text in VEHICLE_PROMPTS.items():
            payload = {
                "model": self.model,
                "messages": [
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "text",
                                "text": prompt_text,
                            },
                            {
                                "type": "image_url",
                                "image_url": {"url": image_url},
                            },
                        ],
                    }
                ],
                "max_tokens": 512,
                "temperature": 0.1,
            }

            try:
                resp = requests.post(
                    self.endpoint,
                    headers=self.headers,
                    json=payload,
                    timeout=15,
                )
                if resp.status_code == 200:
                    data     = resp.json()
                    raw_text = data["choices"][0]["message"]["content"]
                    boxes    = self._parse_boxes(raw_text, w, h)
                    for box in boxes:
                        x1, y1, x2, y2 = box
                        cx = (x1 + x2) // 2
                        cy = (y1 + y2) // 2
                        detections.append({
                            "class":    class_name,
                            "box":      box,
                            "centroid": (cx, cy),
                        })
                else:
                    print(f"[NIM WARN] {class_name}: HTTP {resp.status_code} — {resp.text[:200]}")
            except Exception as e:
                print(f"[NIM WARN] {class_name}: {e}")

        return detections


# ──────────────────────────────────────────────
#  Tractor heuristic (HSV color + aspect ratio)
# ──────────────────────────────────────────────
def apply_tractor_heuristic(pil_image: Image.Image,
                             box: tuple, class_name: str) -> str:
    """
    Re-labels a 'car' or 'truck' detection as 'tractor' when:
      1. Bounding-box aspect ratio h/w > 0.85
      2. The crop is dominated by agricultural paint colours:
           Green  → John Deere / Sonalika
           Red    → Mahindra / TAFE
           Yellow → New Holland
    """
    if class_name not in ("truck", "car"):
        return class_name

    x1, y1, x2, y2 = box
    w_box = max(1, x2 - x1)
    h_box = max(1, y2 - y1)
    if h_box / w_box <= 0.85:
        return class_name

    crop    = pil_image.crop((x1, y1, x2, y2)).convert("RGB")
    crop_np = np.array(crop)
    if crop_np.size == 0:
        return class_name

    if CV2_AVAILABLE:
        hsv    = cv2.cvtColor(crop_np, cv2.COLOR_RGB2HSV)
        green  = cv2.inRange(hsv, (35, 40, 40),  (85, 255, 255))
        red1   = cv2.inRange(hsv, (0,  50, 50),  (10, 255, 255))
        red2   = cv2.inRange(hsv, (170, 50, 50), (180, 255, 255))
        yellow = cv2.inRange(hsv, (20, 80, 80),  (34, 255, 255))
        agri_px  = (cv2.countNonZero(green) + cv2.countNonZero(red1)
                    + cv2.countNonZero(red2) + cv2.countNonZero(yellow))
        total_px = crop_np.shape[0] * crop_np.shape[1]
    else:
        # Pure-numpy fallback
        r, g, b  = crop_np[..., 0], crop_np[..., 1], crop_np[..., 2]
        green_px  = int(np.sum((g.astype(int) - r.astype(int) > 30) & (g > 60)))
        red_px    = int(np.sum((r.astype(int) - g.astype(int) > 40) & (r > 80)))
        yellow_px = int(np.sum((r > 150) & (g > 120) & (b.astype(int) < 80)))
        agri_px   = green_px + red_px + yellow_px
        total_px  = crop_np.shape[0] * crop_np.shape[1]

    if total_px > 0 and (agri_px / total_px) > 0.18:
        return "tractor"
    return class_name


# ──────────────────────────────────────────────
#  Main TrafficMonitor
# ──────────────────────────────────────────────
class TrafficMonitor:

    def __init__(self, source="0", api_url=BACKEND_API_URL,
                 show_display=True, nvidia_key=NVIDIA_API_KEY):
        self.source       = source
        self.api_url      = api_url
        self.show_display = show_display and CV2_AVAILABLE

        if show_display and not CV2_AVAILABLE:
            print("[WARN] --show-display requested but opencv-python is missing. Running headless.")

        self.detector         = NVIDIALocateAnything(api_key=nvidia_key)
        self.prev_centroids   = {}
        self.next_vehicle_id  = 1
        self.last_api_push    = 0.0

    # ── Congestion Index formula ───────────────
    def congestion_index(self, total_bbox_area, frame_area, avg_velocity) -> float:
        occupancy    = total_bbox_area / max(1.0, float(frame_area))
        velocity_fac = max(0.0, 1.0 - avg_velocity / 20.0)
        raw          = 1.0 + occupancy * 18.0 + velocity_fac * 3.5
        return round(min(10.0, max(1.0, raw)), 1)

    # ── Centroid tracker ───────────────────────
    def track_velocity(self, detected: list[dict]) -> float:
        current    = {}
        velocities = []
        for veh in detected:
            cx, cy    = veh["centroid"]
            best_id, best_d = None, float("inf")
            for pid, (px, py) in self.prev_centroids.items():
                d = math.hypot(cx - px, cy - py)
                if d < 80 and d < best_d:
                    best_id, best_d = pid, d
            if best_id is not None:
                current[best_id] = (cx, cy)
                velocities.append(best_d)
            else:
                current[self.next_vehicle_id] = (cx, cy)
                self.next_vehicle_id += 1
        self.prev_centroids = current
        return float(np.mean(velocities)) if velocities else 12.0

    # ── REST push ──────────────────────────────
    def push(self, ci, counts, velocity):
        payload = {
            "road_congestion_index": ci,
            "vehicle_counts":        counts,
            "average_velocity_px":   round(velocity, 2),
            "timestamp":             time.strftime("%Y-%m-%dT%H:%M:%SZ"),
        }
        try:
            r = requests.post(self.api_url, json=payload, timeout=2)
            status = "✓" if r.status_code == 200 else f"✗ HTTP {r.status_code}"
            print(f"[BACKEND] {status}  CI={ci}  {counts}")
        except Exception as e:
            print(f"[BACKEND] ✗  {e}")

    # ── OpenCV HUD overlay ─────────────────────
    def draw_hud(self, frame, vehicles, counts, ci, velocity):
        if not CV2_AVAILABLE:
            return
        COLOR = {
            "car": (255, 191, 0), "truck": (0, 165, 255),
            "bus": (0, 255, 255), "motorbike": (200, 0, 255),
            "tractor": (0, 255, 128),
        }
        for v in vehicles:
            x1, y1, x2, y2 = v["box"]
            col = COLOR.get(v["class"], (255, 255, 255))
            cv2.rectangle(frame, (x1, y1), (x2, y2), col, 2)
            cv2.putText(frame, v["class"].upper(),
                        (x1, max(14, y1 - 6)),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.5, col, 2)

        if ci > 7.0:
            sc, st = (0, 0, 255), "HIGH CONGESTION"
        elif ci > 4.0:
            sc, st = (0, 191, 255), "MODERATE TRAFFIC"
        else:
            sc, st = (0, 255, 128), "SMOOTH FLOW"

        cv2.putText(frame, f"Congestion Index: {ci} / 10.0",
                    (18, 38), cv2.FONT_HERSHEY_SIMPLEX, 0.68, (255, 255, 255), 2)
        cv2.putText(frame, f"Status: {st}",
                    (18, 66), cv2.FONT_HERSHEY_SIMPLEX, 0.58, sc, 2)
        cv2.putText(frame,
                    f"Cars:{counts.get('car',0)}  Trucks:{counts.get('truck',0)}  "
                    f"Buses:{counts.get('bus',0)}  Bikes:{counts.get('motorbike',0)}  "
                    f"Tractors:{counts.get('tractor',0)}",
                    (18, 92), cv2.FONT_HERSHEY_SIMPLEX, 0.44, (200, 200, 200), 1)
        active_model = getattr(self, '_hud_model', NVIDIA_MODEL_FALLBACK)
        cv2.putText(frame, f"Engine: {active_model}  [NIM API]",
                    (18, 114), cv2.FONT_HERSHEY_SIMPLEX, 0.38, (120, 200, 255), 1)

    # ── Main loop ──────────────────────────────
    def process_stream(self):
        # Need OpenCV for video frame capture
        if not CV2_AVAILABLE:
            print("[WARN] opencv-python is required for video capture.")
            print("       Install: .venv\\Scripts\\python.exe -m pip install opencv-python")
            print("       Running synthetic REST-push demo instead...")
            self._synthetic_rest_loop()
            return

        try:
            src = int(self.source)
        except ValueError:
            src = self.source

        cap = cv2.VideoCapture(src)
        if not cap.isOpened():
            print(f"[WARN] Cannot open video source '{self.source}'. "
                  "Running synthetic demo.")
            self._synthetic_display_loop()
            return

        print(f"[INFO] Stream open: {self.source}")
        print(f"[INFO] Press 'q' to quit.\n")

        frame_skip = 0   # skip counter — NIM API rate: ~1 request/class/frame
        while cap.isOpened():
            ret, frame_bgr = cap.read()
            if not ret:
                print("[INFO] Stream ended — looping.")
                cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
                continue

            frame_skip += 1
            # Process every 3rd frame to stay within NIM API rate limits
            if frame_skip % 3 != 0:
                if self.show_display:
                    cv2.imshow("FarmFlow AI — LocateAnything-3B [NIM]", frame_bgr)
                    if cv2.waitKey(1) & 0xFF == ord("q"):
                        break
                continue

            fh, fw   = frame_bgr.shape[:2]
            pil_img  = Image.fromarray(cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB))

            # ── NIM detection ────────────────
            detected = self.detector.detect(pil_img)

            # ── Tractor heuristic ────────────
            for v in detected:
                v["class"] = apply_tractor_heuristic(pil_img, v["box"], v["class"])

            # ── Aggregate ────────────────────
            counts = {"car": 0, "truck": 0, "bus": 0, "motorbike": 0, "tractor": 0}
            total_area = 0
            for v in detected:
                counts[v["class"]] = counts.get(v["class"], 0) + 1
                x1, y1, x2, y2 = v["box"]
                total_area += (x2 - x1) * (y2 - y1)

            avg_vel = self.track_velocity(detected)
            ci      = self.congestion_index(total_area, fw * fh, avg_vel)

            print(f"[FRAME]  CI={ci}  vel={avg_vel:.1f}px  {counts}")

            # ── Display ──────────────────────
            if self.show_display:
                self.draw_hud(frame_bgr, detected, counts, ci, avg_vel)
                cv2.imshow("FarmFlow AI — LocateAnything-3B [NIM]", frame_bgr)
                if cv2.waitKey(1) & 0xFF == ord("q"):
                    print("[INFO] User quit.")
                    break

            # ── REST push (every 1.5 s) ──────
            now = time.time()
            if now - self.last_api_push >= 1.5:
                self.push(ci, counts, avg_vel)
                self.last_api_push = now

        cap.release()
        if CV2_AVAILABLE:
            cv2.destroyAllWindows()

    # ── Synthetic animated demo (cv2 available) ─
    def _synthetic_display_loop(self):
        fw, fh = 900, 500
        t = 0
        print("[INFO] Synthetic demo running. Press 'q' to stop.")
        while True:
            t += 1
            frame = np.ones((fh, fw, 3), dtype=np.uint8) * 22
            cv2.rectangle(frame, (0, 140), (fw, 360), (46, 46, 46), -1)
            cv2.line(frame, (0, 250), (fw, 250), (255, 255, 255), 2)

            speed     = 8 + int(4 * math.sin(t * 0.05))
            x_car     = int((t * speed        % (fw + 100)) - 50)
            x_truck   = int(((t*(speed-3)+200) % (fw + 100)) - 50)
            x_tractor = int(((t*(speed-5)+450) % (fw + 100)) - 50)
            x_bike    = int(((t*(speed+2)+100) % (fw + 100)) - 50)

            cv2.rectangle(frame, (x_car,     170), (x_car+70,      210), (255, 191, 0),  -1)
            cv2.rectangle(frame, (x_truck,   255), (x_truck+120,   315), (0, 165, 255),  -1)
            cv2.rectangle(frame, (x_tractor, 175), (x_tractor+80,  232), (0, 200, 60),   -1)
            cv2.rectangle(frame, (x_bike,    222), (x_bike+35,     246), (200, 0, 255),  -1)

            counts = {"car":1,"truck":1,"tractor":1,"motorbike":1,"bus":0}
            area   = 70*40 + 120*60 + 80*57 + 35*24
            ci     = self.congestion_index(area, fw*fh, speed)

            self.draw_hud(frame, [], counts, ci, speed)
            cv2.putText(frame, "[ SYNTHETIC DEMO — NIM API not called ]",
                        (fw//2 - 240, fh - 16),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.45, (80, 80, 200), 1)
            cv2.imshow("FarmFlow AI — LocateAnything-3B [NIM]", frame)

            now = time.time()
            if now - self.last_api_push >= 1.5:
                self.push(ci, counts, speed)
                self.last_api_push = now

            if cv2.waitKey(30) & 0xFF == ord("q"):
                break
        cv2.destroyAllWindows()

    # ── Synthetic headless REST loop ────────────
    def _synthetic_rest_loop(self):
        t = 0
        print("[INFO] Headless synthetic REST push loop. Ctrl+C to stop.")
        while True:
            t += 1
            speed  = 8 + 4 * math.sin(t * 0.05)
            counts = {"car":3,"truck":1,"tractor":1,"bus":0,"motorbike":2}
            area   = 70*40 + 120*60 + 80*50 + 50*30*2
            ci     = self.congestion_index(area, 800*450, speed)
            now    = time.time()
            if now - self.last_api_push >= 1.5:
                self.push(ci, counts, speed)
                self.last_api_push = now
            time.sleep(0.03)


# ──────────────────────────────────────────────
#  Entry-point
# ──────────────────────────────────────────────
if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="FarmFlow — NVIDIA LocateAnything-3B (NIM API) Traffic Monitor"
    )
    parser.add_argument(
        "--source", default="0",
        help="Video source: camera ID (0,1,...), RTSP URL, or video file path"
    )
    parser.add_argument(
        "--api-url", default=BACKEND_API_URL,
        help=f"FarmFlow backend REST endpoint (default: {BACKEND_API_URL})"
    )
    parser.add_argument(
        "--nvidia-key", default=NVIDIA_API_KEY,
        help="NVIDIA NIM API key (default: pre-configured)"
    )
    parser.add_argument(
        "--no-display", action="store_true",
        help="Disable OpenCV HUD window (headless / server mode)"
    )
    args = parser.parse_args()

    monitor = TrafficMonitor(
        source       = args.source,
        api_url      = args.api_url,
        show_display = not args.no_display,
        nvidia_key   = args.nvidia_key,
    )
    monitor.process_stream()
