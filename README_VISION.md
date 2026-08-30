# FarmFlow Vision Processing — LocateAnything-3B Traffic Monitor

Real-time vehicle detection and road congestion analysis using **NVIDIA LocateAnything-3B** — a Vision-Language Model (VLM) with open-vocabulary grounding via Parallel Box Decoding (PBD).

---

## Detection Architecture

```
Video Frame (webcam / RTSP / file)
          │
          ▼
  PIL Image
          │
          ▼
  NVIDIA LocateAnything-3B
  ┌────────────────────────────────────────────┐
  │  Text prompt per class (open-vocabulary):  │
  │    "Detect all cars in this image."        │  → car bboxes
  │    "Detect all trucks in this image."      │  → truck bboxes
  │    "Detect all buses in this image."       │  → bus bboxes
  │    "Detect all motorbikes in this image."  │  → motorbike bboxes
  └─────────────────┬──────────────────────────┘
                    │
                    ▼
  Tractor Heuristic (on "car"/"truck" results)
    • aspect ratio h/w > 0.85
    • HSV dominant colour: green/red/yellow (agricultural paint)
    → re-labels matching detections as "tractor"
                    │
                    ▼
  Centroid Tracker → average pixel velocity per frame
                    │
                    ▼
  Road_Congestion_Index  (1.0 – 10.0)
                    │  HTTP POST every 1.5s
                    ▼
  FarmFlow Backend  POST /api/traffic-update
                    │
                    ▼
  FarmFlow Dashboard ← GET /api/traffic-status
```

---

## Setup

### 1. Install Dependencies (using the project venv)

```bash
.venv\Scripts\python.exe -m pip install -r requirements_vision.txt
```

> **Note:** The `transformers` stack will download **~6 GB** of model weights from HuggingFace Hub on first run. Subsequent runs load from cache instantly.

### 2. Run with Webcam

```bash
.venv\Scripts\python.exe traffic_monitor.py --source 0
```

### 3. Run with RTSP Network Camera

```bash
.venv\Scripts\python.exe traffic_monitor.py --source "rtsp://192.168.1.100:554/stream1"
```

### 4. Run with Video File

```bash
.venv\Scripts\python.exe traffic_monitor.py --source "road_footage.mp4"
```

### 5. Headless / Server Mode (no display window)

```bash
.venv\Scripts\python.exe traffic_monitor.py --source 0 --no-display
```

---

## CLI Arguments

| Argument | Default | Description |
|---|---|---|
| `--source` | `0` | Camera ID, RTSP URL, or video file path |
| `--api-url` | `http://localhost:5000/api/traffic-update` | Backend REST endpoint |
| `--no-display` | `False` | Disable OpenCV HUD window (headless mode) |

---

## Detection Engine — LocateAnything-3B

| Property | Value |
|---|---|
| Model | `nvidia/LocateAnything-3B` |
| Type | Vision-Language Model (VLM) |
| Key feature | Open-vocabulary grounding — any class via text prompt |
| Bounding box method | Parallel Box Decoding (PBD) — fast, parallel |
| Backend | HuggingFace `transformers` pipeline |
| Device | Auto (CUDA GPU if available, else CPU) |

### Why LocateAnything-3B over YOLOv8?

| Feature | YOLOv8 | LocateAnything-3B |
|---|---|---|
| Class vocabulary | Fixed COCO 80 classes | **Open vocabulary** (any text prompt) |
| Agricultural tractor | ❌ Not in COCO | ✅ Promptable: "agricultural tractor" |
| Context understanding | ❌ None | ✅ Full scene understanding |
| Dependency on cv2 | Required | Optional (only for HUD display) |
| Model size | ~6 MB (nano) | ~6 GB |
| Speed (GPU) | Very fast | Moderate (optimised with PBD) |

---

## Vehicle Classes Detected

| Class | Detection Method |
|---|---|
| `car` | LocateAnything-3B text prompt |
| `truck` | LocateAnything-3B text prompt |
| `bus` | LocateAnything-3B text prompt |
| `motorbike` | LocateAnything-3B text prompt |
| `tractor` | **Custom heuristic** — aspect ratio h/w > 0.85 + HSV green/red/yellow dominant colour |

---

## Tractor Detection Heuristic

Tractors are not reliably in standard VLM training distributions, so we apply a two-stage heuristic on boxes originally labelled `car` or `truck`:

```
1. Aspect ratio filter:   h / w > 0.85  (tractors are taller relative to their width)
2. HSV colour analysis on the bounding-box crop:
      Green  (HSV 35-85°)  → John Deere / Sonalika
      Red    (HSV 0-10° and 170-180°) → Mahindra / TAFE
      Yellow (HSV 20-34°)  → New Holland
   If agricultural-colour pixels > 18% of the crop → re-label as "tractor"
```

---

## Road_Congestion_Index Formula

```
occupancy_ratio  = total_bbox_area / frame_area
velocity_factor  = max(0.0,  1.0 - avg_px_velocity / 20.0)
raw_index        = 1.0 + (occupancy_ratio × 18.0) + (velocity_factor × 3.5)
congestion_index = clamp(raw_index, 1.0, 10.0)
```

| Index | Status |
|---|---|
| 1.0 – 4.0 | 🟢 Smooth Flow |
| 4.1 – 7.0 | 🟡 Moderate Traffic |
| 7.1 – 10.0 | 🔴 High Congestion |

---

## Backend REST API Endpoints

**POST** `/api/traffic-update`
```json
{
  "road_congestion_index": 4.2,
  "vehicle_counts": { "car": 5, "truck": 2, "bus": 1, "motorbike": 3, "tractor": 1 },
  "average_velocity_px": 14.5,
  "timestamp": "2026-08-29T13:30:00Z"
}
```

**GET** `/api/traffic-status` — returns latest ingested congestion state to the dashboard.

---

## Fallback Behaviour

| Condition | Behaviour |
|---|---|
| `transformers` not installed | Prints install instructions, launches synthetic animated demo |
| No camera / file found | Launches synthetic demo with animated vehicles |
| `opencv-python` not installed | Runs in headless REST-push-only mode (no display) |
| GPU not available | Runs on CPU (slower but functional) |
