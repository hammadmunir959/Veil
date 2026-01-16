import { useRef, useCallback, useEffect } from 'react';

export function useAnimationFrame(
    callback: (deltaTime: number) => void,
    isActive: boolean
) {
    const requestRef = useRef<number | null>(null);
    const previousTimeRef = useRef<number | null>(null);

    const animate = useCallback((time: number) => {
        if (previousTimeRef.current !== null) {
            const deltaTime = time - previousTimeRef.current;
            callback(deltaTime);
        }
        previousTimeRef.current = time;
        requestRef.current = requestAnimationFrame(animate);
    }, [callback]);

    useEffect(() => {
        if (isActive) {
            requestRef.current = requestAnimationFrame(animate);
        } else {
            if (requestRef.current !== null) {
                cancelAnimationFrame(requestRef.current);
                requestRef.current = null;
            }
            previousTimeRef.current = null;
        }

        return () => {
            if (requestRef.current !== null) {
                cancelAnimationFrame(requestRef.current);
            }
        };
    }, [isActive, animate]);
}
