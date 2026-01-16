import type { BoundingBox } from './detection';

export type BlurMode = 'gaussian' | 'pixelate' | 'black';

/**
 * Apply blur effect to detected face regions on canvas
 */
export function applyBlur(
    ctx: CanvasRenderingContext2D,
    video: HTMLVideoElement,
    boxes: BoundingBox[],
    mode: BlurMode = 'gaussian',
    intensity: number = 20
): void {
    const { width, height } = ctx.canvas;

    // Draw the original video frame
    ctx.drawImage(video, 0, 0, width, height);

    // Apply blur to each detected face
    for (const box of boxes) {
        // Add padding around face
        const padding = 10;
        const x = Math.max(0, box.x - padding);
        const y = Math.max(0, box.y - padding);
        const w = Math.min(width - x, box.width + padding * 2);
        const h = Math.min(height - y, box.height + padding * 2);

        switch (mode) {
            case 'gaussian':
                applyGaussianBlur(ctx, video, x, y, w, h, intensity);
                break;
            case 'pixelate':
                applyPixelate(ctx, x, y, w, h, Math.max(5, intensity / 2));
                break;
            case 'black':
                applyBlackOut(ctx, x, y, w, h);
                break;
        }
    }
}

/**
 * Apply Gaussian blur using CSS filter
 */
function applyGaussianBlur(
    ctx: CanvasRenderingContext2D,
    video: HTMLVideoElement,
    x: number,
    y: number,
    w: number,
    h: number,
    intensity: number
): void {
    // Save current state
    ctx.save();

    // Create clipping region for the face area
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.clip();

    // Apply blur filter and redraw the region
    ctx.filter = `blur(${intensity}px)`;
    ctx.drawImage(
        video,
        x, y, w, h,  // Source rectangle
        x, y, w, h   // Destination rectangle
    );
    ctx.filter = 'none';

    // Restore state
    ctx.restore();
}

/**
 * Apply pixelation effect
 */
function applyPixelate(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    pixelSize: number
): void {
    // Get the face region
    const imageData = ctx.getImageData(x, y, w, h);
    const { data, width: imgWidth, height: imgHeight } = imageData;

    // Pixelate by averaging color blocks
    for (let py = 0; py < imgHeight; py += pixelSize) {
        for (let px = 0; px < imgWidth; px += pixelSize) {
            // Calculate average color for this block
            let r = 0, g = 0, b = 0, count = 0;

            for (let dy = 0; dy < pixelSize && py + dy < imgHeight; dy++) {
                for (let dx = 0; dx < pixelSize && px + dx < imgWidth; dx++) {
                    const i = ((py + dy) * imgWidth + (px + dx)) * 4;
                    r += data[i];
                    g += data[i + 1];
                    b += data[i + 2];
                    count++;
                }
            }

            r = Math.round(r / count);
            g = Math.round(g / count);
            b = Math.round(b / count);

            // Fill the block with average color
            for (let dy = 0; dy < pixelSize && py + dy < imgHeight; dy++) {
                for (let dx = 0; dx < pixelSize && px + dx < imgWidth; dx++) {
                    const i = ((py + dy) * imgWidth + (px + dx)) * 4;
                    data[i] = r;
                    data[i + 1] = g;
                    data[i + 2] = b;
                }
            }
        }
    }

    ctx.putImageData(imageData, x, y);
}

/**
 * Apply black rectangle over face
 */
function applyBlackOut(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number
): void {
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
}

/**
 * Draw debug bounding boxes
 */
export function drawDebugBoxes(
    ctx: CanvasRenderingContext2D,
    boxes: BoundingBox[],
    showConfidence: boolean = true
): void {
    ctx.strokeStyle = '#00ff00';
    ctx.lineWidth = 2;
    ctx.font = '12px monospace';
    ctx.fillStyle = '#00ff00';

    for (const box of boxes) {
        ctx.strokeRect(box.x, box.y, box.width, box.height);

        if (showConfidence) {
            const text = `${(box.confidence * 100).toFixed(0)}%`;
            ctx.fillText(text, box.x + 4, box.y - 4);
        }
    }
}
