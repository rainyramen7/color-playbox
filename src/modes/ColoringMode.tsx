import { createElement, useCallback, useEffect, useRef, useState } from 'react';
import { CelebrationOverlay } from '../components/CelebrationOverlay';
import { TODDLER_PALETTE } from '../palette';
import { COLORING_SCENES, type ColoringRegion } from './coloring/scenes';
import {
  RAINBOW_SWATCH_ID,
  applyRegionFill,
  createFillMap,
  isSceneComplete,
  resolveSwatchHex,
  type FillMap,
} from './coloring/coloringState';

interface SplashRipple {
  id: number;
  x: number;
  y: number;
  color: string;
}

function renderSvgRegion(
  region: ColoringRegion,
  extraProps: Record<string, unknown>,
) {
  return createElement(region.tag, {
    key: region.id,
    ...region.attrs,
    ...extraProps,
  });
}

export function ColoringMode() {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [selectedSwatchId, setSelectedSwatchId] = useState<string>(TODDLER_PALETTE[0].id);
  const [fills, setFills] = useState<FillMap>(() => createFillMap());
  const [celebrating, setCelebrating] = useState(false);
  const [ripples, setRipples] = useState<SplashRipple[]>([]);

  const scene = COLORING_SCENES[sceneIndex % COLORING_SCENES.length];

  const stageRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const lastGlidedRegionRef = useRef<string | null>(null);
  const lastRainbowHexRef = useRef<string | undefined>(undefined);
  const fillsRef = useRef(fills);
  fillsRef.current = fills;
  const rippleIdRef = useRef(0);
  const wasCompleteRef = useRef(false);

  useEffect(() => {
    wasCompleteRef.current = isSceneComplete(scene, fills);
  }, [scene, fills]);

  useEffect(() => {
    const clearActivePointer = (e: PointerEvent) => {
      if (activePointerIdRef.current === e.pointerId) {
        activePointerIdRef.current = null;
        lastGlidedRegionRef.current = null;
      }
    };
    window.addEventListener('pointerup', clearActivePointer);
    window.addEventListener('pointercancel', clearActivePointer);
    return () => {
      window.removeEventListener('pointerup', clearActivePointer);
      window.removeEventListener('pointercancel', clearActivePointer);
    };
  }, []);

  const spawnRipple = useCallback((clientX: number, clientY: number, color: string) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const id = ++rippleIdRef.current;
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    setRipples((prev) => [...prev.slice(-6), { id, x, y, color }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 450);
  }, []);

  const paintRegion = useCallback(
    (regionId: string, clientX: number, clientY: number) => {
      const { hex, nextRainbowHex } = resolveSwatchHex(
        selectedSwatchId,
        lastRainbowHexRef.current,
      );
      lastRainbowHexRef.current = nextRainbowHex;

      const prevFills = fillsRef.current;
      const nextFills = applyRegionFill(prevFills, regionId, hex);
      fillsRef.current = nextFills;
      setFills(nextFills);
      spawnRipple(clientX, clientY, hex);

      const nowComplete = isSceneComplete(scene, nextFills);
      if (nowComplete && !wasCompleteRef.current) {
        wasCompleteRef.current = true;
        setCelebrating(true);
      }
    },
    [scene, selectedSwatchId, spawnRipple],
  );

  const switchScene = (delta: number) => {
    activePointerIdRef.current = null;
    lastGlidedRegionRef.current = null;
    wasCompleteRef.current = false;
    setCelebrating(false);
    setFills(createFillMap());
    setSceneIndex((prev) => (prev + delta + COLORING_SCENES.length) % COLORING_SCENES.length);
  };

  const resetPicture = () => {
    activePointerIdRef.current = null;
    lastGlidedRegionRef.current = null;
    wasCompleteRef.current = false;
    setCelebrating(false);
    setFills(createFillMap());
  };

  const findRegionIdFromElement = (el: Element | null): string | null => {
    if (!el) return null;
    const regionEl = el.closest?.('[data-region-id]') ?? (el.getAttribute?.('data-region-id') ? el : null);
    return regionEl?.getAttribute('data-region-id') ?? null;
  };

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (activePointerIdRef.current !== null) return;
    activePointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore synthetic PointerEvents without active browser pointer
    }
    const regionId = findRegionIdFromElement(e.target as Element);
    lastGlidedRegionRef.current = regionId;
    if (regionId) {
      paintRegion(regionId, e.clientX, e.clientY);
    }
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    if (typeof document.elementFromPoint !== 'function') return;
    const hitEl = document.elementFromPoint(e.clientX, e.clientY);
    const regionId = findRegionIdFromElement(hitEl);
    if (regionId && regionId !== lastGlidedRegionRef.current) {
      lastGlidedRegionRef.current = regionId;
      paintRegion(regionId, e.clientX, e.clientY);
    } else if (!regionId) {
      lastGlidedRegionRef.current = null;
    }
  };

  const handleSvgPointerEnd = (e: React.PointerEvent<SVGSVGElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    lastGlidedRegionRef.current = null;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
  };

  return (
    <section className="mode-shell" aria-label="Coloring Pictures">
      <div className="mode-topbar">
        <button
          type="button"
          className="circle-btn"
          aria-label="Previous picture"
          onClick={() => switchScene(-1)}
        >
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path
              d="M20 7 L11 16 L20 25"
              stroke="#2D2A32"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <button
          type="button"
          className="circle-btn"
          aria-label="Reset picture"
          onClick={resetPicture}
        >
          <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <path
              d="M28 18 A10 10 0 1 1 25 10.5"
              stroke="#9B5DE5"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <polygon points="28,6 28,15 19,14" fill="#9B5DE5" />
          </svg>
        </button>

        <button
          type="button"
          className={`circle-btn${celebrating ? ' circle-btn--pulse' : ''}`}
          aria-label="Next picture"
          onClick={() => switchScene(1)}
        >
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path
              d="M12 7 L21 16 L12 25"
              stroke={celebrating ? '#FFFFFF' : '#2D2A32'}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <div className="coloring-body">
        <div ref={stageRef} className="coloring-stage">
          <svg
            data-testid="coloring-svg"
            data-scene={scene.id}
            viewBox={scene.viewBox}
            className={`coloring-svg${celebrating ? ` coloring-svg--${scene.celebrationAnim}` : ''}`}
            onPointerDown={handleSvgPointerDown}
            onPointerMove={handleSvgPointerMove}
            onPointerUp={handleSvgPointerEnd}
            onPointerCancel={handleSvgPointerEnd}
            onLostPointerCapture={handleSvgPointerEnd}
          >
            {scene.regions.map((region) =>
              renderSvgRegion(region, {
                'data-region-id': region.id,
                fill: fills[region.id] ?? '#FFFFFF',
                stroke: '#2D2A32',
                strokeWidth: 9,
                strokeLinecap: 'round',
                strokeLinejoin: 'round',
                style: { cursor: 'pointer', transition: 'fill 0.16s ease' },
              }),
            )}
            {scene.decorations?.map((dec) =>
              renderSvgRegion(dec, {
                stroke: '#2D2A32',
                strokeWidth: 7,
                strokeLinecap: 'round',
                strokeLinejoin: 'round',
                pointerEvents: 'none',
              }),
            )}
          </svg>

          {ripples.map((r) => (
            <span
              key={r.id}
              style={{
                position: 'absolute',
                left: r.x,
                top: r.y,
                width: 48,
                height: 48,
                borderRadius: '50%',
                background: r.color,
                pointerEvents: 'none',
                animation: 'paintRipple 0.42s ease-out forwards',
              }}
            />
          ))}
        </div>

        <div className="coloring-dock" role="group" aria-label="Color palette">
          {TODDLER_PALETTE.map((swatch) => (
            <button
              key={swatch.id}
              type="button"
              aria-label={swatch.name}
              className={`color-blob${selectedSwatchId === swatch.id ? ' color-blob--active' : ''}`}
              style={{ backgroundColor: swatch.hex }}
              onClick={() => setSelectedSwatchId(swatch.id)}
            />
          ))}
          <button
            type="button"
            aria-label="Rainbow Magic"
            className={`color-blob color-blob--rainbow${
              selectedSwatchId === RAINBOW_SWATCH_ID ? ' color-blob--active' : ''
            }`}
            onClick={() => setSelectedSwatchId(RAINBOW_SWATCH_ID)}
          >
            <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
              <polygon
                points="16,3 19,12 29,13 21,19 24,29 16,23 8,29 11,19 3,13 13,12"
                fill="#FFFFFF"
              />
            </svg>
          </button>
        </div>
      </div>

      <CelebrationOverlay active={celebrating} />
    </section>
  );
}
