import * as ort from 'onnxruntime-web';

export interface BoundingBox {
    x: number;
    y: number;
    width: number;
    height: number;
    confidence: number;
}

/**
 * Preprocess video frame for the face detector model
 * Converts video to tensor with shape [1, 3, height, width]
 */
export function preprocess(
    video: HTMLVideoElement,
    targetWidth: number,
    targetHeight: number
): ort.Tensor {
    // Create offscreen canvas for preprocessing
    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d')!;

    // Draw and resize video frame
    ctx.drawImage(video, 0, 0, targetWidth, targetHeight);

    // Get image data
    const imageData = ctx.getImageData(0, 0, targetWidth, targetHeight);
    const { data } = imageData;

    // Convert to CHW format and normalize to [0, 1] or [-1, 1]
    const float32Data = new Float32Array(3 * targetHeight * targetWidth);

    // Mean and std for normalization (ImageNet style)
    const mean = [0.485, 0.456, 0.406];
    const std = [0.229, 0.224, 0.225];

    for (let y = 0; y < targetHeight; y++) {
        for (let x = 0; x < targetWidth; x++) {
            const pixelIndex = (y * targetWidth + x) * 4;

            // RGB channels (normalized)
            const r = (data[pixelIndex] / 255 - mean[0]) / std[0];
            const g = (data[pixelIndex + 1] / 255 - mean[1]) / std[1];
            const b = (data[pixelIndex + 2] / 255 - mean[2]) / std[2];

            // Store in CHW format
            const offset = y * targetWidth + x;
            float32Data[offset] = r;                                    // R channel
            float32Data[targetHeight * targetWidth + offset] = g;       // G channel
            float32Data[2 * targetHeight * targetWidth + offset] = b;   // B channel
        }
    }

    return new ort.Tensor('float32', float32Data, [1, 3, targetHeight, targetWidth]);
}

/**
 * Non-Maximum Suppression to remove overlapping detections
 */
function nms(
    boxes: BoundingBox[],
    iouThreshold: number
): BoundingBox[] {
    if (boxes.length === 0) return [];

    // Sort by confidence (descending)
    const sorted = [...boxes].sort((a, b) => b.confidence - a.confidence);
    const selected: BoundingBox[] = [];

    while (sorted.length > 0) {
        const current = sorted.shift()!;
        selected.push(current);

        // Remove boxes with high IoU
        for (let i = sorted.length - 1; i >= 0; i--) {
            if (calculateIoU(current, sorted[i]) > iouThreshold) {
                sorted.splice(i, 1);
            }
        }
    }

    return selected;
}

/**
 * Calculate Intersection over Union between two boxes
 */
function calculateIoU(a: BoundingBox, b: BoundingBox): number {
    const x1 = Math.max(a.x, b.x);
    const y1 = Math.max(a.y, b.y);
    const x2 = Math.min(a.x + a.width, b.x + b.width);
    const y2 = Math.min(a.y + a.height, b.y + b.height);

    const intersection = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
    const areaA = a.width * a.height;
    const areaB = b.width * b.height;
    const union = areaA + areaB - intersection;

    return intersection / union;
}

/**
 * Postprocess model outputs to get bounding boxes in original image coordinates
 */
export function postprocess(
    scores: Float32Array,
    boxes: Float32Array,
    originalWidth: number,
    originalHeight: number,
    inputWidth: number,
    inputHeight: number,
    confidenceThreshold: number,
    iouThreshold: number
): BoundingBox[] {
    const detections: BoundingBox[] = [];

    // Model outputs: scores [1, N, 2], boxes [1, N, 4]
    // Where N is number of anchors, 2 is [background, face], 4 is [x1, y1, x2, y2]
    const numAnchors = scores.length / 2;

    for (let i = 0; i < numAnchors; i++) {
        // Face confidence is second column
        const confidence = scores[i * 2 + 1];

        if (confidence > confidenceThreshold) {
            // Box coordinates (normalized 0-1)
            const x1 = boxes[i * 4];
            const y1 = boxes[i * 4 + 1];
            const x2 = boxes[i * 4 + 2];
            const y2 = boxes[i * 4 + 3];

            // Scale to original image size
            const scaleX = originalWidth / inputWidth;
            const scaleY = originalHeight / inputHeight;

            detections.push({
                x: x1 * inputWidth * scaleX,
                y: y1 * inputHeight * scaleY,
                width: (x2 - x1) * inputWidth * scaleX,
                height: (y2 - y1) * inputHeight * scaleY,
                confidence,
            });
        }
    }

    // Apply NMS
    return nms(detections, iouThreshold);
}
