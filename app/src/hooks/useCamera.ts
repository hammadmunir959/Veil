import { useState, useEffect, useRef, useCallback } from 'react';

export interface CameraState {
    stream: MediaStream | null;
    error: string | null;
    isLoading: boolean;
    devices: MediaDeviceInfo[];
    activeDeviceId: string | null;
}

export function useCamera() {
    const [state, setState] = useState<CameraState>({
        stream: null,
        error: null,
        isLoading: false,
        devices: [],
        activeDeviceId: null,
    });

    const videoRef = useRef<HTMLVideoElement | null>(null);

    // Get available camera devices
    const getDevices = useCallback(async () => {
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoDevices = devices.filter(d => d.kind === 'videoinput');
            setState(prev => ({ ...prev, devices: videoDevices }));
            return videoDevices;
        } catch (err) {
            console.error('Failed to enumerate devices:', err);
            return [];
        }
    }, []);

    // Start camera stream
    const startCamera = useCallback(async (deviceId?: string) => {
        setState(prev => ({ ...prev, isLoading: true, error: null }));

        try {
            // Stop existing stream
            if (state.stream) {
                state.stream.getTracks().forEach(track => track.stop());
            }

            const constraints: MediaStreamConstraints = {
                video: deviceId
                    ? { deviceId: { exact: deviceId } }
                    : { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
                audio: false,
            };

            const stream = await navigator.mediaDevices.getUserMedia(constraints);

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
            }

            const devices = await getDevices();
            const activeId = deviceId || devices[0]?.deviceId || null;

            setState(prev => ({
                ...prev,
                stream,
                isLoading: false,
                error: null,
                activeDeviceId: activeId,
            }));

            return stream;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to access camera';
            setState(prev => ({
                ...prev,
                stream: null,
                isLoading: false,
                error: errorMessage,
            }));
            throw err;
        }
    }, [state.stream, getDevices]);

    // Stop camera stream
    const stopCamera = useCallback(() => {
        if (state.stream) {
            state.stream.getTracks().forEach(track => track.stop());
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
        setState(prev => ({
            ...prev,
            stream: null,
            activeDeviceId: null,
        }));
    }, [state.stream]);

    // Switch camera
    const switchCamera = useCallback(async (deviceId: string) => {
        await startCamera(deviceId);
    }, [startCamera]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (state.stream) {
                state.stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    return {
        ...state,
        videoRef,
        startCamera,
        stopCamera,
        switchCamera,
        getDevices,
    };
}
