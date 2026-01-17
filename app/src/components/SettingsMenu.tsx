import React, { useEffect, useRef } from 'react';
import './SettingsMenu.css';
import { X, Camera, Eye, Activity, Cpu, Box, Shield, Zap } from 'lucide-react';
import type { BlurMode } from '../utils/blur';

interface SettingsMenuProps {
    isOpen: boolean;
    onClose: () => void;

    // State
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

    // Handlers
    onStart: () => void;
    onStop: () => void;
    onBlurModeChange: (mode: BlurMode) => void;
    onBlurIntensityChange: (intensity: number) => void;
    onShowDebugChange: (show: boolean) => void;
    onDeviceChange: (deviceId: string) => void;
}

export const SettingsMenu: React.FC<SettingsMenuProps> = ({
    isOpen,
    onClose,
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
    const menuRef = useRef<HTMLDivElement>(null);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen, onClose]);

    return (
        <div className={`settings-overlay ${isOpen ? 'open' : ''}`}>
            <div className="settings-panel" ref={menuRef}>
                {/* Header */}
                <div className="settings-header">
                    <h2>Settings</h2>
                    <button className="close-btn" onClick={onClose} aria-label="Close Settings">
                        <X size={24} />
                    </button>
                </div>

                {/* Camera Control */}
                <section className="settings-section">
                    <h3><Camera size={16} style={{ marginRight: 8, verticalAlign: 'text-bottom' }} /> Camera Source</h3>
                    <div className="control-group">
                        <button
                            onClick={isRunning ? onStop : onStart}
                            disabled={isModelLoading || !isModelReady}
                            style={{
                                width: '100%',
                                marginBottom: '1rem',
                                padding: '0.75rem',
                                borderRadius: '12px',
                                background: isRunning ? 'rgba(239, 68, 68, 0.2)' : 'var(--primary-color)',
                                color: isRunning ? '#fca5a5' : 'white',
                                border: '1px solid rgba(255,255,255,0.1)',
                                cursor: isModelLoading ? 'not-allowed' : 'pointer',
                                fontSize: '0.95rem',
                                fontWeight: 500,
                                transition: 'all 0.2s'
                            }}
                        >
                            {isModelLoading ? 'Loading Privacy Engine...' : isRunning ? 'Stop Camera' : 'Start Camera'}
                        </button>

                        <div className="select-wrapper">
                            <select
                                className="select-input"
                                value={activeDeviceId || ''}
                                onChange={(e) => onDeviceChange(e.target.value)}
                                disabled={devices.length <= 1}
                            >
                                {devices.map((device, i) => (
                                    <option key={device.deviceId} value={device.deviceId}>
                                        {device.label || `Camera ${i + 1}`}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </section>

                {/* Blur Mode */}
                <section className="settings-section">
                    <h3>Blur Effect</h3>
                    <div className="mode-grid">
                        <button
                            className={`mode-btn ${blurMode === 'gaussian' ? 'active' : ''}`}
                            onClick={() => onBlurModeChange('gaussian')}
                        >
                            <Zap size={20} />
                            <span>Blur</span>
                        </button>
                        <button
                            className={`mode-btn ${blurMode === 'pixelate' ? 'active' : ''}`}
                            onClick={() => onBlurModeChange('pixelate')}
                        >
                            <Box size={20} />
                            <span>Pixel</span>
                        </button>
                        <button
                            className={`mode-btn ${blurMode === 'black' ? 'active' : ''}`}
                            onClick={() => onBlurModeChange('black')}
                        >
                            <Shield size={20} />
                            <span>Solid</span>
                        </button>
                    </div>
                </section>

                {/* Intensity Slider */}
                <section className="settings-section">
                    <div className="control-group">
                        <div className="control-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>Intensity</span>
                            <span>{blurIntensity}px</span>
                        </div>
                        <div className="slider-container">
                            <input
                                type="range"
                                min="5"
                                max="50"
                                value={blurIntensity}
                                onChange={(e) => onBlurIntensityChange(Number(e.target.value))}
                                className="slider"
                            />
                        </div>
                    </div>
                </section>

                {/* Debug Toggle */}
                <section className="settings-section">
                    <label className="toggle-row">
                        <span className="control-label">Show Detection Boxes</span>
                        <div
                            className={`toggle-switch ${showDebug ? 'active' : ''}`}
                            onClick={() => onShowDebugChange(!showDebug)}
                        >
                            <div className="toggle-thumb" />
                        </div>
                    </label>
                </section>

                {/* Stats Footer */}
                <div className="settings-footer">
                    <div className="stat-item">
                        <span><Activity size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} /> FPS</span>
                        <span className="stat-value">{fps}</span>
                    </div>
                    <div className="stat-item">
                        <span><Eye size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} /> Faces Detected</span>
                        <span className="stat-value">{faceCount}</span>
                    </div>
                    {modelSize && (
                        <div className="stat-item">
                            <span><Cpu size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} /> Model Size</span>
                            <span className="stat-value">{modelSize.toFixed(1)} MB</span>
                        </div>
                    )}

                    <div className="stat-item" style={{ marginTop: '1rem', fontSize: '0.8rem', opacity: 0.6 }}>
                        v1.0.0 • Mobile-Optimized
                    </div>
                </div>
            </div>
        </div>
    );
};
