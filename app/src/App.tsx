import { useState, useCallback, useRef, useEffect } from 'react';
import './App.css';
import { useCamera } from './hooks/useCamera';
import { useFaceDetector } from './hooks/useFaceDetector';
import { SettingsMenu } from './components/SettingsMenu';
import { Canvas } from './components/Canvas';
import type { CanvasHandle } from './components/Canvas';
import type { BoundingBox } from './utils/detection';
import type { BlurMode } from './utils/blur';
import { Settings, Aperture, AlertTriangle } from 'lucide-react';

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
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Refs
  const canvasRef = useRef<CanvasHandle>(null);
  const frameCountRef = useRef(0);
  const lastFpsUpdateRef = useRef(Date.now());
  const animationRef = useRef<number | null>(null);

  // Load model on mount
  useEffect(() => {
    detector.loadModel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-start camera once model is ready
  useEffect(() => {
    if (detector.isReady && !isRunning) {
      handleStart();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detector.isReady]);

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
      // Wait a moment for devices to populate
      setTimeout(async () => {
        await camera.getDevices();
      }, 500);
      setIsRunning(true);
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
      {/* Brand Watermark */}
      <div className="brand-watermark">
        <h1>Veil</h1>
      </div>

      {/* Floating Settings Button */}
      <button
        className="settings-trigger"
        onClick={() => setIsSettingsOpen(true)}
        aria-label="Open Settings"
      >
        <Settings size={22} strokeWidth={2.5} />
      </button>

      {/* Main Fullscreen View */}
      <div className="video-container">
        {/* Hidden video element used for processing */}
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

        {/* Mobile-friendly Capture Button */}
        {isRunning && (
          <button className="capture-btn" onClick={handleCapture} aria-label="Capture Photo">
            <Aperture size={32} />
          </button>
        )}

        {/* Loading Overlay */}
        {(detector.isLoading || !detector.isReady) && (
          <div className="loading-overlay">
            <div className="spinner" />
            <p>Loading Privacy Engine...</p>
          </div>
        )}

        {/* Error Banner */}
        {camera.error && (
          <div style={{
            position: 'absolute',
            bottom: '100px',
            left: '20px',
            right: '20px',
            background: 'rgba(239, 68, 68, 0.9)',
            padding: '12px',
            borderRadius: '8px',
            color: 'white',
            zIndex: 40,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backdropFilter: 'blur(4px)'
          }}>
            <AlertTriangle size={20} />
            <span>{camera.error}</span>
          </div>
        )}
      </div>

      {/* Settings Drawer */}
      <SettingsMenu
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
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
    </div>
  );
}

export default App;
