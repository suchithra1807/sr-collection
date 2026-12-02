/**
 * SR Collection — Mannequin configuration.
 *
 * The customization studio uses ONE customer-approved mannequin photograph as its default
 * mannequin (public/assets/mannequin/front.jpg). The photo itself is never regenerated or
 * stretched. Only the garment area changes, and only inside a garment mask:
 *
 *   - `garmentShading` is a PNG the same size as the photo. Its alpha channel marks the garment
 *     (kurta + trousers) and its colour carries the soft fabric folds. The studio multiplies the
 *     chosen fabric with this shading, so the material appears on the garment only.
 *   - Neck, sleeve, back and bottom designs are transparent PNG overlays of the same size as the
 *     photo, registered per design in designConfig.ts (`overlay2d`).
 *
 * To add the back view: drop a back photo at public/assets/mannequin/back.jpg, create a matching
 * back-garment-shading.png (same pixel size, garment in alpha) and set the `back` entries below.
 */

export interface MannequinMask {
  /** Stable id of the garment part this mask paints. */
  id: string;
  /** Path to a black-and-white mask image (white = fabric area). */
  src: string;
  /** Which mannequin view this mask applies to. */
  view: 'front' | 'back';
}

export interface MannequinOverlay {
  /** Stable id, e.g. "neck-round". */
  id: string;
  /** Path to a transparent PNG overlay drawn on top of the photo. */
  src: string;
  /** Which mannequin view this overlay applies to. */
  view: 'front' | 'back';
}

export interface MannequinViewConfig {
  /** Exact uploaded photograph for this view, or null if not yet supplied. */
  src: string | null;
  /** Garment shading + alpha mask matching the photograph's pixel size, or null. */
  garmentShading: string | null;
  alt: string;
}

export interface MannequinConfig {
  front: MannequinViewConfig;
  back: MannequinViewConfig;
  masks: MannequinMask[];
  overlays: MannequinOverlay[];
  /** Aspect ratio guidance for the preview stage (w/h). */
  aspect: number;
}

export const mannequinConfig: MannequinConfig = {
  front: {
    src: '/assets/mannequin/front.jpg',
    garmentShading: '/assets/mannequin/front-garment-shading.png',
    alt: 'SR Collection mannequin — front view',
  },
  back: {
    src: null,
    garmentShading: null,
    alt: 'SR Collection mannequin — back view',
  },
  masks: [],
  overlays: [],
  aspect: 1199 / 1312,
};
