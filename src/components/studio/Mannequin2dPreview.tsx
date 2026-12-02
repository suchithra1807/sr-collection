import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { mannequinConfig } from '@/config/mannequinConfig';
import { useStudio } from '@/context/StudioContext';
import GarmentSvg from '@/components/garment/GarmentSvg';
import GarmentPhotoLayer from '@/components/studio/GarmentPhotoLayer';
import { patternDataUrl } from '@/lib/fabric';

/**
 * 2D mannequin preview.
 *
 * - With the customer's mannequin photograph registered (mannequinConfig), that exact photo is
 *   shown and never regenerated. The selected material is painted onto the garment area only,
 *   using the garment mask in `garmentShading`. Neck, sleeve, back and bottom designs are layered
 *   on top as transparent overlays.
 * - Until a view has a photograph, the built-in vector mannequin is shown instead.
 */
export default function Mannequin2dPreview() {
  const { material, fabric, look, garmentType, collection, frontOverlays, backOverlays } =
    useStudio();
  const [view, setView] = useState<'front' | 'back'>('front');
  const [photoError, setPhotoError] = useState(false);
  const config = mannequinConfig;
  const photo = view === 'front' ? config.front : config.back;
  const overlays = (view === 'front' ? frontOverlays : backOverlays).filter((d) => d.overlay2d);
  const usePhoto = Boolean(photo.src) && !photoError;
  const useGarmentLayer = usePhoto && Boolean(material) && Boolean(photo.garmentShading);
  const fabricSrc = material?.texture2d ?? (material ? patternDataUrl(fabric) : null);

  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex gap-1 rounded-sm border border-ink-200 p-0.5">
          {(['front', 'back'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-4 py-1.5 text-[11px] uppercase tracking-widest2 transition-colors ${
                view === v ? 'bg-ink-950 text-ivory' : 'text-ink-500 hover:text-ink-950'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
        <span
          className="flex items-center gap-1 text-[11px] uppercase tracking-widest2 text-ink-400"
          title="The mannequin stays fixed — only the garment changes"
        >
          <RotateCcw size={12} /> Fixed mannequin
        </span>
      </div>

      <div
        className="relative flex-1 overflow-hidden rounded-sm border border-ink-100 bg-cream"
        style={{ minHeight: 360 }}
      >
        {usePhoto ? (
          <>
            <img
              src={photo.src as string}
              alt={photo.alt}
              onError={() => setPhotoError(true)}
              className="absolute inset-0 h-full w-full object-contain"
              draggable={false}
            />
            {useGarmentLayer && material && fabricSrc && (
              <GarmentPhotoLayer
                shadingSrc={photo.garmentShading as string}
                fabricSrc={fabricSrc}
                fallbackColor={material.color}
                label={`${material.name} garment`}
              />
            )}
            {overlays.map((d) => (
              <img
                key={d.id}
                src={d.overlay2d as string}
                alt={d.name}
                className="absolute inset-0 h-full w-full object-contain"
                draggable={false}
              />
            ))}
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center p-2">
            <GarmentSvg
              type={garmentType}
              look={look}
              fabric={fabric}
              view={view}
              twin={collection === 'MOTHER & DAUGHTER'}
              textureUrl={material?.texture2d}
              className="h-full w-full"
              title={`${garmentType} preview, ${view} view`}
            />
          </div>
        )}
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-ink-500">
        {material ? (
          <>
            Showing <span className="font-medium text-ink-800">{material.name}</span> on the garment.
          </>
        ) : usePhoto ? (
          'Showing the mannequin in its original garment. Choose a material to change it.'
        ) : (
          'Choose a material to see it on the garment.'
        )}{' '}
        {view === 'back' && !photo.src
          ? 'The back view uses the built-in illustration until the back photograph is added.'
          : 'Your selections update the preview instantly.'}
      </p>
    </div>
  );
}
