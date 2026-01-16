import React from 'react';
import './Controls.css';
import type { BlurMode } from '../utils/blur';

interface ControlsProps {
    isRunning: boolean;
    isModelLoading: boolean;
    isModelReady: boolean;
    modelSize: number | null;
    fps: number;
    faceCount: number;
    blurMode: BlurMode;
    blurIntensity: number;
    showDebug: boolean;
    devices: MediaDeviceInfo[];
    activeDeviceId: string | null;
    onStart: () => void;
    onStop: () => void;
    onBlurModeChange: (mode: BlurMode) => void;
    onBlurIntensityChange: (intensity: number) => void;
    onShowDebugChange: (show: boolean) => void;
    onDeviceChange: (deviceId: string) => void;
}

export const Controls: React.FC<ControlsProps> = ({
    isRunning,
    isModelLoading,
    isModelReady,
    modelSize,
    fps,
    faceCount,
    blurMode,
    blurIntensity,
    showDebug,
    devices,
    activeDeviceId,
    onStart,
    onStop,
    onBlurModeChange,
    onBlurIntensityChange,
    onShowDebugChange,
    onDeviceChange,
}) => {
    return (
        <div className="controls">
            <div className="controls-section">
                <h3>Camera</h3>
                <button
                    className={`btn btn-primary ${isRunning ? 'btn-stop' : 'btn-start'}`}
                    onClick={isRunning ? onStop : onStart}
                    disabled={isModelLoading || !isModelReady}
                >
                    {isModelLoading ? 'Loading Model...' : isRunning ? '⏹ Stop' : '▶ Start'}
                </button>

                {devices.length > 1 && (
                    <select
                        className="select"
                        value={activeDeviceId || ''}
                        onChange={(e) => onDeviceChange(e.target.value)}
                        disabled={!isRunning}
                    >
                        {devices.map((device, i) => (
                            <option key={device.deviceId} value={device.deviceId}>
                                {device.label || `Camera ${i + 1}`}
                            </option>
                        ))}
                    </select>
                )}
            </div>

            <div className="controls-section">
                <h3>Blur Settings</h3>
                <div className="control-row">
                    <label>Mode:</label>
                    <div className="btn-group">
                        {(['gaussian', 'pixelate', 'black'] as BlurMode[]).map((mode) => (
                            <button
                                key={mode}
                                className={`btn btn-sm ${blurMode === mode ? 'btn-active' : ''}`}
                                onClick={() => onBlurModeChange(mode)}
                            >
                                {mode.charAt(0).toUpperCase() + mode.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="control-row">
                    <label>Intensity: {blurIntensity}px</label>
                    <input
                        type="range"
                        min="5"
                        max="50"
                        value={blurIntensity}
                        onChange={(e) => onBlurIntensityChange(Number(e.target.value))}
                        className="slider"
                    />
                </div>

                <div className="control-row">
                    <label>
                        <input
                            type="checkbox"
                            checked={showDebug}
                            onChange={(e) => onShowDebugChange(e.target.checked)}
                        />
                        Show Bounding Boxes
                    </label>
                </div>
            </div>

            <div className="controls-section stats">
                <h3>Stats</h3>
                <div className="stat-row">
                    <span>FPS:</span>
                    <span className={fps < 15 ? 'text-warning' : 'text-success'}>{fps}</span>
                </div>
                <div className="stat-row">
                    <span>Faces:</span>
                    <span>{faceCount}</span>
                </div>
                {modelSize && (
                    <div className="stat-row">
                        <span>Model:</span>
                        <span>{modelSize.toFixed(2)} MB</span>
                    </div>
                )}
            </div>
        </div>
    );
};
