import React, { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import './Canvas.css';
import type { BoundingBox } from '../utils/detection';
import type { BlurMode } from '../utils/blur';
import { applyBlur, drawDebugBoxes } from '../utils/blur';

interface CanvasProps {
    videoRef: React.RefObject<HTMLVideoElement | null>;
    boxes: BoundingBox[];
    blurMode: BlurMode;
    blurIntensity: number;
    showDebug: boolean;
    isRunning: boolean;
}

export interface CanvasHandle {
    captureFrame: () => string | null;
}

export const Canvas = forwardRef<CanvasHandle, CanvasProps>(({
    videoRef,
    boxes,
    blurMode,
    blurIntensity,
    showDebug,
    isRunning,
}, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Expose capture method
    useImperativeHandle(ref, () => ({
        captureFrame: () => {
            return canvasRef.current?.toDataURL('image/png') || null;
        },
    }));

    // Render loop
    useEffect(() => {
        const canvas = canvasRef.current;
        const video = videoRef.current;

        if (!canvas || !video || !isRunning) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Match canvas to video dimensions
        const updateSize = () => {
            if (video.videoWidth && video.videoHeight) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
            }
        };

        updateSize();
        video.addEventListener('loadedmetadata', updateSize);

        // Draw frame with blur
        const draw = () => {
            if (!video.paused && !video.ended) {
                applyBlur(ctx, video, boxes, blurMode, blurIntensity);

                if (showDebug) {
                    drawDebugBoxes(ctx, boxes, true);
                }
            }
        };

        // Animation frame for smooth rendering
        let animationId: number;
        const animate = () => {
            draw();
            animationId = requestAnimationFrame(animate);
        };

        animationId = requestAnimationFrame(animate);

        return () => {
            cancelAnimationFrame(animationId);
            video.removeEventListener('loadedmetadata', updateSize);
        };
    }, [videoRef, boxes, blurMode, blurIntensity, showDebug, isRunning]);

    return (
        <div className="canvas-container">
            <canvas ref={canvasRef} className="output-canvas" />
            {!isRunning && (
                <div className="canvas-placeholder">
                    <div className="placeholder-icon">🎭</div>
                    <p>Click Start to begin</p>
                </div>
            )}
        </div>
    );
});

Canvas.displayName = 'Canvas';
