import { useState, useEffect, useCallback, useRef } from 'react';
import * as ort from 'onnxruntime-web';
import { preprocess, postprocess } from '../utils/detection';
import type { BoundingBox } from '../utils/detection';

// Configure ONNX Runtime Web
// Point to local assets for extension compatibility (no CDN)
ort.env.wasm.wasmPaths = '/wasm/';

export interface FaceDetectorState {
    isLoading: boolean;
    isReady: boolean;
    error: string | null;
    modelSize: number | null;
}

const MODEL_URL = './models/face_detector_int8.onnx';
const INPUT_WIDTH = 320;
const INPUT_HEIGHT = 240;
const CONFIDENCE_THRESHOLD = 0.7;
const IOU_THRESHOLD = 0.3;

export function useFaceDetector() {
    const [state, setState] = useState<FaceDetectorState>({
        isLoading: false,
        isReady: false,
        error: null,
        modelSize: null,
    });

    const sessionRef = useRef<ort.InferenceSession | null>(null);

    // Load the ONNX model
    const loadModel = useCallback(async () => {
        if (sessionRef.current) return;

        setState(prev => ({ ...prev, isLoading: true, error: null }));

        try {
            // Fetch model directly (cache API doesn't work in extension context)
            const response = await fetch(MODEL_URL);
            if (!response.ok) {
                throw new Error(`Failed to fetch model: ${response.status}`);
            }

            const modelBuffer = await response.arrayBuffer();

            const modelSize = modelBuffer.byteLength / 1024 / 1024;

            // Create ONNX session
            const session = await ort.InferenceSession.create(modelBuffer, {
                executionProviders: ['wasm'],
                graphOptimizationLevel: 'all',
            });

            sessionRef.current = session;

            setState({
                isLoading: false,
                isReady: true,
                error: null,
                modelSize,
            });

            console.log(`Model loaded: ${modelSize.toFixed(2)} MB`);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to load model';
            setState(prev => ({
                ...prev,
                isLoading: false,
                isReady: false,
                error: errorMessage,
            }));
            console.error('Model loading error:', err);
        }
    }, []);

    // Run face detection on a video frame
    const detectFaces = useCallback(async (
        video: HTMLVideoElement,
        originalWidth: number,
        originalHeight: number
    ): Promise<BoundingBox[]> => {
        if (!sessionRef.current) {
            return [];
        }

        try {
            // Preprocess the video frame
            const inputTensor = preprocess(video, INPUT_WIDTH, INPUT_HEIGHT);

            // Run inference
            const feeds: ort.InferenceSession.OnnxValueMapType = {
                input: inputTensor,
            };

            const results = await sessionRef.current.run(feeds);

            // Get output tensors
            const scores = results['scores'] as ort.Tensor;
            const boxes = results['boxes'] as ort.Tensor;

            // Postprocess to get bounding boxes
            const detections = postprocess(
                scores.data as Float32Array,
                boxes.data as Float32Array,
                originalWidth,
                originalHeight,
                INPUT_WIDTH,
                INPUT_HEIGHT,
                CONFIDENCE_THRESHOLD,
                IOU_THRESHOLD
            );

            return detections;
        } catch (err) {
            console.error('Detection error:', err);
            return [];
        }
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (sessionRef.current) {
                sessionRef.current.release();
                sessionRef.current = null;
            }
        };
    }, []);

    return {
        ...state,
        loadModel,
        detectFaces,
    };
}
