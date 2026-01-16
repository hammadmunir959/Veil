# 🎭 Veil

**Privacy-First Browser-Based Face Blur**

All processing happens in your browser — no video is ever uploaded.

![Demo](https://via.placeholder.com/800x400/1a1a2e/6366f1?text=Veil+Demo)

## ✨ Features

- **100% Client-Side** — Zero server uploads, complete privacy
- **Real-time Detection** — 30+ FPS on modern hardware
- **Multiple Blur Modes** — Gaussian, Pixelate, Blackout
- **Offline Support** — Works after first load via cached model
- **Tiny Model** — < 2MB ONNX model with INT8 quantization

## 🚀 Quick Start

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

## 📁 Project Structure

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

## 🔧 Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | React + TypeScript + Vite |
| ML Runtime | ONNX Runtime Web |
| Model | Ultra-Light Face Detector |
| Styling | CSS (Glassmorphism) |

## 📋 Usage

1. Click **Start** to begin camera capture
2. Detected faces are automatically blurred
3. Adjust settings:
   - **Mode**: Gaussian / Pixelate / Blackout
   - **Intensity**: 5-50px blur strength
   - **Debug**: Toggle bounding box display
4. Click 📸 to capture a frame

## 🎓 Training Your Own Model

1. Open `training/notebooks/train_detector.ipynb` in Kaggle
2. Enable GPU acceleration
3. Run all cells to export quantized ONNX model
4. Copy `face_detector_int8.onnx` to `app/public/models/`

## 📄 License

MIT
