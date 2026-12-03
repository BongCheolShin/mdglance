import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'mdglance_font_scale';
export const MIN_FONT_SCALE = 0.8;
export const MAX_FONT_SCALE = 2.0;
export const STEP_FONT_SCALE = 0.1;
export const DEFAULT_FONT_SCALE = 1.0;

export function useFontScale() {
  const [scale, setScaleState] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = parseFloat(saved);
        if (!isNaN(parsed) && parsed >= MIN_FONT_SCALE && parsed <= MAX_FONT_SCALE) {
          return Math.round(parsed * 10) / 10;
        }
      }
    }
    return DEFAULT_FONT_SCALE;
  });

  const setScale = useCallback((newScale: number | ((prev: number) => number)) => {
    setScaleState((prev) => {
      const raw = typeof newScale === 'function' ? newScale(prev) : newScale;
      const clamped = Math.min(MAX_FONT_SCALE, Math.max(MIN_FONT_SCALE, raw));
      const rounded = Math.round(clamped * 10) / 10;
      try {
        localStorage.setItem(STORAGE_KEY, rounded.toString());
      } catch {}
      return rounded;
    });
  }, []);

  const zoomIn = useCallback(() => {
    setScale((prev) => prev + STEP_FONT_SCALE);
  }, [setScale]);

  const zoomOut = useCallback(() => {
    setScale((prev) => prev - STEP_FONT_SCALE);
  }, [setScale]);

  const resetZoom = useCallback(() => {
    setScale(DEFAULT_FONT_SCALE);
  }, [setScale]);

  // CSS 변수 동기화
  useEffect(() => {
    document.documentElement.style.setProperty('--content-font-scale', scale.toString());
  }, [scale]);

  return {
    scale,
    scalePercent: Math.round(scale * 100),
    zoomIn,
    zoomOut,
    resetZoom,
    setScale,
  };
}
