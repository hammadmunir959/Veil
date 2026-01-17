# Veil

**Privacy-First Browser-Based Face Blur**

All processing happens in your browser — no video is ever uploaded.

## System Architecture

```mermaid
graph TD
    Webcam[Webcam Stream] -->|Capture 60fps| Canvas[Canvas Capture]
    Canvas -->|Resize & Norm| Pre[Pre-Processing]
    Pre -->|Float32 Tensor| ONNX[ONNX Runtime Web]
    ONNX -->|Inference| Model[Ultra-Light INT8 Model]
    Model -->|Bounding Boxes| Post[Post-Processing]
    Post -->|NMS coordinates| Blur[Blur Engine]
    Blur -->|Render| UI[User Interface]
```

### Data Flow
1. **Capture:** Webcam stream → Canvas at 30-60 fps
2. **Preprocess:** Resize frame to 320×240, normalize pixels
3. **Infer:** Run face detection via ONNX Runtime Web
4. **Postprocess:** NMS (Non-Max Suppression), extract bounding boxes
5. **Blur:** Apply Gaussian blur to detected face regions
6. **Render:** Display processed frame on output canvas


![Demo](https://via.placeholder.com/800x400/1a1a2e/6366f1?text=Veil+Demo)

## Features

- **100% Client-Side** — Zero server uploads, complete privacy
- **Real-time Detection** — 30+ FPS on modern hardware
- **Multiple Blur Modes** — Gaussian, Pixelate, Blackout
- **Offline Support** — Works after first load via cached model
- **Tiny Model** — < 2MB ONNX model with INT8 quantization

## Core Engineering Decisions

We chose the **Ultra-Light Face Detector** over MediaPipe/BlazeFace to maximize performance on low-end hardware while maintaining full privacy constraints.

| Criteria | Ultra-Light | MediaPipe | BlazeFace |
|----------|-------------|-----------|-----------|
| **Model Size** | (1.5MB) | (5MB) | (300KB) |
| **Accuracy** | High | Very High | Medium |
| **Speed** | Fast | Medium | Very Fast |
| **Range** | Good | Good | Short |

**Selected: Ultra-Light Face Detector** — The best balance for our constraints (1.5GHz CPU target).

## Quick Start

### Prerequisites
- Node.js 18+
- A browser with WebAssembly support (Chrome, Firefox, Safari, Edge)

### Development

```bash
cd app
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

### Production Build

```bash
npm run build
npm run preview
```

## Project Structure

```
Veil/
├── Plan.md                 # Implementation plan
├── training/               # Cloud training scripts
│   ├── notebooks/
│   │   └── train_detector.ipynb
│   └── requirements.txt
├── models/                 # Exported ONNX models
└── app/                    # React frontend
    ├── src/
    │   ├── components/     # UI components
    │   ├── hooks/          # React hooks
    │   ├── utils/          # Detection & blur utilities
    │   └── App.tsx         # Main application
    └── public/
        └── models/         # ONNX model files
```


| Component | Technology | Purpose |
|-----------|------------|---------|
| **Frontend** | React + TypeScript + Vite | Type-safe UI & Fast HMR |
| **ML Runtime** | ONNX Runtime Web | Browser-based Inference |
| **Model** | Ultra-Light Face Detector | Lightweight Detection |
| **Styling** | CSS (Glassmorphism) | Modern Aesthetic |

## Performance Targets (Minimum MVP)

| Metric | Target | Critical Limit |
|--------|--------|----------------|
| **Model Load Time** | < 3s (3G) | < 5s |
| **First Frame** | < 500ms | < 1s |
| **FPS (Desktop)** | 25+ | 15+ |
| **Model Size** | < 2MB | < 5MB |

## Usage

1. Click **Start** to begin camera capture
2. Detected faces are automatically blurred
3. Adjust settings:
   - **Mode**: Gaussian / Pixelate / Blackout
   - **Intensity**: 5-50px blur strength
   - **Debug**: Toggle bounding box display
4. Click 'Capture' to capture a frame

## Training Your Own Model

1. Open `training/notebooks/train_detector.ipynb` in Kaggle
2. Enable GPU acceleration
3. Run all cells to export quantized ONNX model
4. Copy `face_detector_int8.onnx` to `app/public/models/`

## License

MIT
