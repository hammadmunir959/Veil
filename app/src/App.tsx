import { useState, useCallback, useRef, useEffect } from 'react';
import './App.css';
import { useCamera } from './hooks/useCamera';
import { useFaceDetector } from './hooks/useFaceDetector';
import { Controls } from './components/Controls';
import { Canvas } from './components/Canvas';
import type { CanvasHandle } from './components/Canvas';
import type { BoundingBox } from './utils/detection';
import type { BlurMode } from './utils/blur';

function App() {
  // Camera and detection hooks
  const camera = useCamera();
  const detector = useFaceDetector();

  // State
  const [isRunning, setIsRunning] = useState(false);
  const [boxes, setBoxes] = useState<BoundingBox[]>([]);
  const [fps, setFps] = useState(0);
  const [blurMode, setBlurMode] = useState<BlurMode>('gaussian');
  const [blurIntensity, setBlurIntensity] = useState(20);
  const [showDebug, setShowDebug] = useState(false);

  // Refs
  const canvasRef = useRef<CanvasHandle>(null);
  const frameCountRef = useRef(0);
  const lastFpsUpdateRef = useRef(Date.now());
  const animationRef = useRef<number | null>(null);

  // Load model on mount
  useEffect(() => {
    detector.loadModel();
  }, []);

  // Detection loop
  const runDetection = useCallback(async () => {
    if (!camera.videoRef.current || !detector.isReady) {
      animationRef.current = requestAnimationFrame(runDetection);
      return;
    }

    const video = camera.videoRef.current;

    if (video.readyState >= 2) {
      // Run face detection
      const detections = await detector.detectFaces(
        video,
        video.videoWidth,
        video.videoHeight
      );
      setBoxes(detections);

      // Update FPS
      frameCountRef.current++;
      const now = Date.now();
      const elapsed = now - lastFpsUpdateRef.current;
      if (elapsed >= 1000) {
        setFps(Math.round((frameCountRef.current * 1000) / elapsed));
        frameCountRef.current = 0;
        lastFpsUpdateRef.current = now;
      }
    }

    animationRef.current = requestAnimationFrame(runDetection);
  }, [camera.videoRef, detector]);

  // Start/Stop handlers
  const handleStart = useCallback(async () => {
    try {
      await camera.startCamera();
      await camera.getDevices();
      setIsRunning(true);

      // Start detection loop
      animationRef.current = requestAnimationFrame(runDetection);
    } catch (err) {
      console.error('Failed to start:', err);
    }
  }, [camera, runDetection]);

  const handleStop = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    camera.stopCamera();
    setIsRunning(false);
    setBoxes([]);
    setFps(0);
  }, [camera]);

  // Capture frame
  const handleCapture = useCallback(() => {
    const dataUrl = canvasRef.current?.captureFrame();
    if (dataUrl) {
      const link = document.createElement('a');
      link.download = `veil-capture-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    }
  }, []);

  return (
    <div className="app">
      {/* Background decoration */}
      <div className="bg-gradient" />
      <div className="bg-grid" />

      {/* Header */}
      <header className="header">
        <div className="logo">
          <span className="logo-icon">🎭</span>
          <h1>Veil</h1>
        </div>
        <p className="tagline">Privacy-First Face Blur — 100% Client-Side</p>
      </header>

      {/* Main content */}
      <main className="main">
        <div className="video-section">
          {/* Hidden video element */}
          <video
            ref={camera.videoRef}
            autoPlay
            playsInline
            muted
            style={{ display: 'none' }}
          />

          {/* Canvas output */}
          <Canvas
            ref={canvasRef}
            videoRef={camera.videoRef}
            boxes={boxes}
            blurMode={blurMode}
            blurIntensity={blurIntensity}
            showDebug={showDebug}
            isRunning={isRunning}
          />

          {/* Capture button */}
          {isRunning && (
            <button className="capture-btn" onClick={handleCapture} title="Capture Frame">
              📸
            </button>
          )}

          {/* Error display */}
          {camera.error && (
            <div className="error-banner">
              ⚠️ {camera.error}
            </div>
          )}

          {/* Loading overlay */}
          {detector.isLoading && (
            <div className="loading-overlay">
              <div className="spinner" />
              <p>Loading AI Model...</p>
            </div>
          )}
        </div>

        <aside className="controls-section">
          <Controls
            isRunning={isRunning}
            isModelLoading={detector.isLoading}
            isModelReady={detector.isReady}
            modelSize={detector.modelSize}
            fps={fps}
            faceCount={boxes.length}
            blurMode={blurMode}
            blurIntensity={blurIntensity}
            showDebug={showDebug}
            devices={camera.devices}
            activeDeviceId={camera.activeDeviceId}
            onStart={handleStart}
            onStop={handleStop}
            onBlurModeChange={setBlurMode}
            onBlurIntensityChange={setBlurIntensity}
            onShowDebugChange={setShowDebug}
            onDeviceChange={camera.switchCamera}
          />

          {/* Privacy notice */}
          <div className="privacy-notice">
            <span className="privacy-icon">🔒</span>
            <p>
              <strong>Your privacy is protected.</strong><br />
              All processing happens in your browser. No video is ever uploaded.
            </p>
          </div>
        </aside>
      </main>

      {/* Footer */}
      <footer className="footer">
        <p>Built with ❤️ using ONNX Runtime Web • No server, no tracking, no data collection</p>
      </footer>
    </div>
  );
}

export default App;
