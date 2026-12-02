import { useEffect, useRef } from 'react';

interface GarmentPhotoLayerProps {
  /** Garment shading PNG (alpha = garment area, colour = soft fabric folds). */
  shadingSrc: string;
  /** Fabric pattern or texture image to lay on the garment. */
  fabricSrc: string;
  /** Used when the fabric image cannot be loaded. */
  fallbackColor: string;
  label: string;
}

/** Scale of the fabric print relative to the source tile, so it reads at garment size. */
const PATTERN_SCALE = 2;

/**
 * Paints the chosen fabric onto the garment only.
 *
 * The canvas is the same pixel size as the mannequin photograph and sits on top of it with the
 * same object-fit, so the two line up exactly. Steps:
 *   1. fill the canvas with the fabric pattern,
 *   2. multiply by the garment shading (keeps folds, drops the photo's baked-in print),
 *   3. keep only the garment area using the shading PNG's alpha.
 * The mannequin, hands, face, legs and background are never drawn to, so they stay untouched.
 */
export default function GarmentPhotoLayer({
  shadingSrc,
  fabricSrc,
  fallbackColor,
  label,
}: GarmentPhotoLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;
    const shade = new Image();
    const fabric = new Image();
    let ready = 0;

    const paint = () => {
      if (cancelled || ready < 2) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const w = shade.naturalWidth;
      const h = shade.naturalHeight;
      if (!w || !h) return;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, w, h);
      const pattern = fabric.naturalWidth ? ctx.createPattern(fabric, 'repeat') : null;
      if (pattern) {
        pattern.setTransform(new DOMMatrix().scale(PATTERN_SCALE));
        ctx.fillStyle = pattern;
      } else {
        ctx.fillStyle = fallbackColor;
      }
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(shade, 0, 0, w, h);

      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(shade, 0, 0, w, h);

      ctx.globalCompositeOperation = 'source-over';
    };

    const onReady = () => {
      ready += 1;
      paint();
    };
    shade.onload = onReady;
    shade.onerror = () => {
      ready = 2;
    };
    fabric.onload = onReady;
    fabric.onerror = onReady;

    shade.src = shadingSrc;
    fabric.src = fabricSrc;

    return () => {
      cancelled = true;
    };
  }, [shadingSrc, fabricSrc, fallbackColor]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      className="pointer-events-none absolute inset-0 h-full w-full object-contain"
    />
  );
}
