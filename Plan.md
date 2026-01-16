# 🎭 Veil - Privacy-First Browser-Based Face Blur

> **Mission:** A real-time face blur system that runs entirely in the browser — zero server uploads, maximum privacy.

---

## 📋 Table of Contents

1. [Project Overview](#-project-overview)
2. [System Architecture](#-system-architecture)
3. [Tech Stack](#-tech-stack)
4. [Core Logic Approaches](#-core-logic-approaches)
5. [Implementation Phases](#-implementation-phases)
6. [Deployment Strategy](#-deployment-strategy)
7. [Performance Targets](#-performance-targets)
8. [Directory Structure](#-directory-structure)

---

## 🎯 Project Overview

### The Problem
Video conferencing and streaming often expose people's faces without consent. Traditional solutions require server-side processing, which:
- Violates privacy (video uploaded to unknown servers)
- Increases latency
- Requires constant internet connection
- Has usage fees

### The Solution: Veil
A client-side, browser-based face detection and blur system that:
- **Never uploads video** — all processing happens in-browser
- **Works offline** — model is cached locally
- **Runs on low-end devices** — optimized to < 2MB model size
- **Zero cost** — no API calls, no server maintenance

---

## 🏗 System Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                         USER'S BROWSER                           │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│   ┌─────────────┐    ┌─────────────────┐    ┌────────────────┐  │
│   │   Webcam    │───▶│  Frame Capture  │───▶│  Preprocessing │  │
│   │   Stream    │    │  (60fps target) │    │  (resize/norm) │  │
│   └─────────────┘    └─────────────────┘    └───────┬────────┘  │
│                                                      │           │
│                                                      ▼           │
│   ┌─────────────┐    ┌─────────────────┐    ┌────────────────┐  │
│   │   Canvas    │◀───│   Face Blur     │◀───│  ONNX Runtime  │  │
│   │   Output    │    │   (Gaussian)    │    │   (Inference)  │  │
│   └─────────────┘    └─────────────────┘    └────────────────┘  │
│                                                                  │
├──────────────────────────────────────────────────────────────────┤
│                    ONNX Model (< 2MB, INT8)                      │
│                  Ultra-Light Face Detector                        │
└──────────────────────────────────────────────────────────────────┘
```

### Data Flow
1. **Capture:** Webcam stream → Canvas at 30-60 fps
2. **Preprocess:** Resize frame to 320×240, normalize pixels
3. **Infer:** Run face detection via ONNX Runtime Web
4. **Postprocess:** NMS (Non-Max Suppression), extract bounding boxes
5. **Blur:** Apply Gaussian blur to detected face regions
6. **Render:** Display processed frame on output canvas

---

## 🛠 Tech Stack

### Training Pipeline (Cloud - Kaggle/Colab)

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Framework** | PyTorch | Model training & fine-tuning |
| **Dataset** | WIDER FACE | 32K images, 393K face annotations |
| **Model** | Ultra-Light-Fast-Generic-Face-Detector | Pre-trained lightweight detector |
| **Export** | ONNX | Cross-platform model format |
| **Quantization** | ONNX Runtime Tools | INT8 compression |

### Frontend (Browser)

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Framework** | React + TypeScript | Type-safe UI components |
| **Bundler** | Vite | Fast dev server & optimized builds |
| **Runtime** | ONNX Runtime Web | Browser-based ML inference |
| **Media** | WebRTC / MediaDevices API | Webcam access |
| **Rendering** | Canvas API + OffscreenCanvas | Efficient frame processing |
| **Styling** | CSS Modules / Tailwind | Responsive, modern UI |

### Deployment

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Hosting** | Vercel / Netlify / GitHub Pages | Free static hosting |
| **CDN** | Cloudflare | Model file caching |
| **CI/CD** | GitHub Actions | Automated deployment |

---

## 🧠 Core Logic Approaches

### Approach 1: Ultra-Light Face Detector (Recommended)

**Model:** `Ultra-Light-Fast-Generic-Face-Detector-1MB`

**Pros:**
- Pre-trained, battle-tested
- ~1.5MB after quantization
- 30+ FPS on modern CPUs
- Works with 320×240 input

**Cons:**
- Fixed architecture, limited customization

**Pipeline:**
```
Input (320×240×3) → Backbone (MobileNet-like) → Feature Pyramid → Anchors → NMS → Boxes
```

### Approach 2: MediaPipe Face Detection (Alternative)

**Model:** Google's MediaPipe via TensorFlow.js

**Pros:**
- Official Google support
- Includes landmarks (optional)
- WebGL acceleration

**Cons:**
- Larger bundle size (~5MB)
- TensorFlow.js overhead

### Approach 3: BlazeFace (Lightweight Alternative)

**Model:** BlazeFace via TensorFlow.js

**Pros:**
- Extremely fast (< 10ms on GPU)
- Small model size (~300KB)

**Cons:**
- Designed for short-range (front camera) faces
- May miss faces at distance

### 🏆 Decision Matrix

| Criteria | Ultra-Light | MediaPipe | BlazeFace |
|----------|-------------|-----------|-----------|
| Model Size | ⭐⭐⭐ (1.5MB) | ⭐⭐ (5MB) | ⭐⭐⭐⭐ (300KB) |
| Accuracy | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| Speed | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| Range | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐ |
| Flexibility | ⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐ |

**Selected: Ultra-Light Face Detector** — Best balance for our constraints.

---

## 📅 Implementation Phases

### Phase 1: Model Training & Optimization (Cloud)
**Duration:** 2-3 days

#### 1.1 Environment Setup
- [ ] Create Kaggle notebook
- [ ] Install PyTorch, ONNX, onnxruntime
- [ ] Clone Ultra-Light-Fast-Generic-Face-Detector repo

#### 1.2 Dataset Preparation
- [ ] Download WIDER FACE dataset
- [ ] Parse annotations into PyTorch format
- [ ] Create train/val splits (80/20)
- [ ] Implement data augmentation:
  - Random horizontal flip
  - Color jitter
  - Random crop with face preservation

#### 1.3 Model Training (Optional Fine-Tuning)
- [ ] Load pre-trained weights
- [ ] Fine-tune on WIDER FACE (5-10 epochs)
- [ ] Validate mAP > 85% on WIDER FACE val set

#### 1.4 ONNX Export & Quantization
- [ ] Export PyTorch → ONNX (opset 12+)
- [ ] Validate ONNX using `onnxruntime`
- [ ] Quantize to INT8:
  ```python
  from onnxruntime.quantization import quantize_dynamic
  quantize_dynamic("model.onnx", "model_int8.onnx")
  ```
- [ ] Target: Model < 2MB

#### 1.5 Upload to Hugging Face Hub
- [ ] Create model card
- [ ] Upload quantized ONNX model
- [ ] Document input/output specifications

---

### Phase 2: Frontend Development (Local)
**Duration:** 3-4 days

#### 2.1 Project Setup
- [ ] Initialize Vite + React + TypeScript:
  ```bash
  npm create vite@latest veil-app -- --template react-ts
  ```
- [ ] Install dependencies:
  ```bash
  npm install onnxruntime-web
  ```
- [ ] Configure WebAssembly support in Vite

#### 2.2 Camera Module
- [ ] Create `useCamera` hook:
  - Request webcam permission
  - Handle errors (permission denied, no camera)
  - Stream to hidden video element
  - Select front/back camera

#### 2.3 ONNX Inference Module
- [ ] Create `useFaceDetector` hook:
  - Load ONNX model asynchronously
  - Cache model in IndexedDB for offline use
  - Implement inference function:
    ```typescript
    async function detectFaces(frame: ImageData): Promise<BoundingBox[]>
    ```

#### 2.4 Preprocessing Pipeline
- [ ] Implement frame preprocessing:
  ```typescript
  function preprocess(frame: ImageData): Float32Array {
    // 1. Resize to 320×240
    // 2. Normalize to [-1, 1] or [0, 1]
    // 3. Convert HWC → CHW format
    // 4. Return as Float32Array
  }
  ```

#### 2.5 Postprocessing Pipeline
- [ ] Implement NMS (Non-Max Suppression):
  ```typescript
  function nms(boxes: Box[], scores: number[], threshold: number): Box[]
  ```
- [ ] Scale bounding boxes back to original resolution

#### 2.6 Blur Renderer
- [ ] Implement Gaussian blur on canvas:
  ```typescript
  function blurRegion(ctx: CanvasRenderingContext2D, box: BoundingBox): void {
    // Use CanvasFilter or manual convolution
    ctx.filter = 'blur(20px)';
    ctx.drawImage(video, x, y, w, h, x, y, w, h);
    ctx.filter = 'none';
  }
  ```

#### 2.7 Main Processing Loop
- [ ] Implement `requestAnimationFrame` loop:
  ```typescript
  function processFrame() {
    const frame = captureFrame();
    const boxes = await detectFaces(frame);
    renderWithBlur(boxes);
    requestAnimationFrame(processFrame);
  }
  ```

---

### Phase 3: UI/UX Polish
**Duration:** 1-2 days

#### 3.1 Core UI Components
- [ ] Camera preview with blur overlay
- [ ] Start/Stop toggle button
- [ ] Camera selector dropdown
- [ ] FPS counter display
- [ ] Loading state (model downloading)

#### 3.2 Advanced Features
- [ ] Blur intensity slider (10px - 50px)
- [ ] Face detection sensitivity threshold
- [ ] Pixelate mode (alternative to blur)
- [ ] Dark/Light theme toggle
- [ ] Download processed frame as image

#### 3.3 Responsive Design
- [ ] Mobile-first layout
- [ ] Landscape/Portrait handling
- [ ] Touch controls for mobile

---

### Phase 4: Performance Optimization
**Duration:** 1-2 days

#### 4.1 Web Worker Integration
- [ ] Move inference to Web Worker:
  ```
  Main Thread          Worker Thread
  ────────────         ─────────────
  Capture Frame ──────▶ Preprocess
                        Inference
  Render Blur  ◀─────── Return Boxes
  ```

#### 4.2 Memory Optimization
- [ ] Use `OffscreenCanvas` for off-thread rendering
- [ ] Implement frame skipping under load
- [ ] Pool tensor allocations

#### 4.3 Profiling
- [ ] Measure per-frame latency breakdown:
  | Stage | Target |
  |-------|--------|
  | Capture | < 5ms |
  | Preprocess | < 10ms |
  | Inference | < 30ms |
  | Postprocess | < 5ms |
  | Render | < 10ms |
  | **Total** | **< 60ms (15+ FPS)** |

---

### Phase 5: Testing & Quality
**Duration:** 1 day

#### 5.1 Unit Tests
- [ ] Test preprocessing functions
- [ ] Test NMS algorithm
- [ ] Test bounding box scaling

#### 5.2 Integration Tests
- [ ] Mock camera stream
- [ ] Validate end-to-end pipeline

#### 5.3 Browser Compatibility
- [ ] Chrome 90+
- [ ] Firefox 90+
- [ ] Safari 14+
- [ ] Edge 90+
- [ ] Mobile Chrome/Safari

---

### Phase 6: Deployment
**Duration:** 1 day

#### 6.1 Build Optimization
- [ ] Enable tree-shaking
- [ ] Configure chunk splitting
- [ ] Pre-compress assets (gzip/brotli)

#### 6.2 Deploy to Vercel
- [ ] Connect GitHub repo
- [ ] Configure build command: `npm run build`
- [ ] Set output directory: `dist`

#### 6.3 CDN & Caching
- [ ] Host ONNX model on Cloudflare R2 / HuggingFace
- [ ] Set long cache headers for model file
- [ ] Implement Service Worker for offline support

---

## 🚀 Deployment Strategy

```
                    ┌─────────────────┐
                    │   GitHub Repo   │
                    └────────┬────────┘
                             │ Push to main
                             ▼
                    ┌─────────────────┐
                    │ GitHub Actions  │
                    │   - Lint        │
                    │   - Test        │
                    │   - Build       │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │     Vercel      │
                    │   (Frontend)    │
                    └────────┬────────┘
                             │
         ┌───────────────────┼───────────────────┐
         ▼                   ▼                   ▼
    ┌─────────┐       ┌─────────────┐     ┌──────────┐
    │  Users  │       │  HuggingFace │     │ Analytics│
    │ Browser │◀──────│  (Model CDN) │     │ (Vercel) │
    └─────────┘       └─────────────┘     └──────────┘
```

### Hosting Options Comparison

| Platform | Free Tier | Build Time | Custom Domain |
|----------|-----------|------------|---------------|
| **Vercel** | 100GB/mo | 45min/mo | ✅ Free |
| **Netlify** | 100GB/mo | 300min/mo | ✅ Free |
| **GitHub Pages** | Unlimited | via Actions | ✅ Free |
| **Cloudflare Pages** | Unlimited | 500/mo | ✅ Free |

**Recommended: Vercel** — Best React support and edge caching.

---

## 📊 Performance Targets

### Minimum Viable Performance

| Metric | Target | Critical |
|--------|--------|----------|
| Model Load Time | < 3s (3G) | < 5s |
| First Frame | < 500ms | < 1s |
| FPS (Desktop) | 25+ | 15+ |
| FPS (Mobile) | 15+ | 10+ |
| Model Size | < 2MB | < 5MB |
| Total Bundle | < 500KB | < 1MB |
| Memory Usage | < 200MB | < 300MB |

### Lighthouse Targets

| Category | Target |
|----------|--------|
| Performance | > 90 |
| Accessibility | > 95 |
| Best Practices | > 95 |
| SEO | > 90 |

---

## 📁 Directory Structure

```
Veil/
├── Plan.md                    # This file
├── training/                  # Cloud training scripts
│   ├── notebooks/
│   │   └── train_detector.ipynb
│   ├── scripts/
│   │   ├── preprocess.py
│   │   ├── train.py
│   │   ├── export_onnx.py
│   │   └── quantize.py
│   └── requirements.txt
│
├── models/                    # Exported models
│   ├── face_detector.onnx
│   └── face_detector_int8.onnx
│
├── app/                       # React frontend
│   ├── public/
│   │   ├── models/           # ONNX model for local dev
│   │   └── favicon.ico
│   ├── src/
│   │   ├── components/
│   │   │   ├── Camera.tsx
│   │   │   ├── Controls.tsx
│   │   │   └── Canvas.tsx
│   │   ├── hooks/
│   │   │   ├── useCamera.ts
│   │   │   ├── useFaceDetector.ts
│   │   │   └── useAnimationFrame.ts
│   │   ├── workers/
│   │   │   └── inference.worker.ts
│   │   ├── utils/
│   │   │   ├── preprocess.ts
│   │   │   ├── postprocess.ts
│   │   │   └── blur.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── .github/
│   └── workflows/
│       └── deploy.yml         # CI/CD pipeline
│
└── README.md                  # Project documentation
```

---

## ✅ Success Criteria

1. **Privacy:** Zero video data leaves the browser
2. **Performance:** Consistent 15+ FPS on 5-year-old laptops
3. **Size:** Total loaded resources < 3MB
4. **UX:** One-click start, intuitive controls
5. **Reliability:** Works offline after first load
6. **Compatibility:** Works on Chrome, Firefox, Safari, Edge

---

## 🔗 Resources

- [Ultra-Light-Fast-Generic-Face-Detector](https://github.com/Linzaer/Ultra-Light-Fast-Generic-Face-Detector-1MB)
- [WIDER FACE Dataset](http://shuoyang1213.me/WIDERFACE/)
- [ONNX Runtime Web](https://onnxruntime.ai/docs/get-started/with-javascript.html)
- [Hugging Face Hub](https://huggingface.co/)
- [Vercel Deployment](https://vercel.com/docs)
