import {
  createElement,
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { CelebrationOverlay } from '../components/CelebrationOverlay';
import { TODDLER_PALETTE } from '../palette';
import { COLORING_SCENES, type ColoringRegion, type ColoringScene } from './coloring/scenes';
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

interface RippleLayerHandle {
  spawn: (x: number, y: number, color: string) => void;
  clear: () => void;
}

const RippleLayer = forwardRef<RippleLayerHandle>(function RippleLayer(_, ref) {
  const [ripples, setRipples] = useState<SplashRipple[]>([]);
  const rippleIdRef = useRef(0);

  useImperativeHandle(
    ref,
    () => ({
      spawn(x: number, y: number, color: string) {
        const id = ++rippleIdRef.current;
        setRipples((prev) => [...prev.slice(-5), { id, x, y, color }]);
      },
      clear() {
        setRipples([]);
      },
    }),
    [],
  );

  return (
    <>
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
            willChange: 'transform, opacity',
          }}
          onAnimationEnd={() => {
            setRipples((prev) => prev.filter((item) => item.id !== r.id));
          }}
        />
      ))}
    </>
  );
});

function renderSvgRegion(region: ColoringRegion, extraProps: Record<string, unknown>) {
  return createElement(region.tag, {
    key: region.id,
    ...region.attrs,
    ...extraProps,
  });
}

const ColoringSceneSvg = memo(function ColoringSceneSvg({
  scene,
  fills,
  celebrating,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
}: {
  scene: ColoringScene;
  fills: FillMap;
  celebrating: boolean;
  onPointerDown: (e: React.PointerEvent<SVGSVGElement>) => void;
  onPointerMove: (e: React.PointerEvent<SVGSVGElement>) => void;
  onPointerUp: (e: React.PointerEvent<SVGSVGElement>) => void;
  onPointerCancel: (e: React.PointerEvent<SVGSVGElement>) => void;
  onLostPointerCapture: (e: React.PointerEvent<SVGSVGElement>) => void;
}) {
  return (
    <svg
      data-testid="coloring-svg"
      data-scene={scene.id}
      viewBox={scene.viewBox}
      className={`coloring-svg${celebrating ? ` coloring-svg--${scene.celebrationAnim}` : ''}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onLostPointerCapture={onLostPointerCapture}
    >
      {scene.regions.map((region) =>
        renderSvgRegion(region, {
          'data-region-id': region.id,
          fill: fills[region.id] ?? '#FFFFFF',
          stroke: '#2D2A32',
          strokeWidth: 9,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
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
  );
});

const ColorDock = memo(function ColorDock({
  selectedSwatchId,
  onSelect,
}: {
  selectedSwatchId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="coloring-dock" role="group" aria-label="Color palette">
      {TODDLER_PALETTE.map((swatch) => (
        <button
          key={swatch.id}
          type="button"
          aria-label={swatch.name}
          className={`color-blob${selectedSwatchId === swatch.id ? ' color-blob--active' : ''}`}
          style={{ backgroundColor: swatch.hex }}
          onClick={() => onSelect(swatch.id)}
        />
      ))}
      <button
        type="button"
        aria-label="Rainbow Magic"
        className={`color-blob color-blob--rainbow${
          selectedSwatchId === RAINBOW_SWATCH_ID ? ' color-blob--active' : ''
        }`}
        onClick={() => onSelect(RAINBOW_SWATCH_ID)}
      >
        <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
          <polygon
            points="16,3 19,12 29,13 21,19 24,29 16,23 8,29 11,19 3,13 13,12"
            fill="#FFFFFF"
          />
        </svg>
      </button>
    </div>
  );
});

function findRegionIdFromElement(el: Element | null): string | null {
  if (!el) return null;
  const direct = el.getAttribute?.('data-region-id');
  if (direct) return direct;
  return el.closest?.('[data-region-id]')?.getAttribute('data-region-id') ?? null;
}

export function ColoringMode() {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [selectedSwatchId, setSelectedSwatchId] = useState<string>(TODDLER_PALETTE[0].id);
  const [fills, setFills] = useState<FillMap>(() => createFillMap());
  const [celebrating, setCelebrating] = useState(false);

  const scene = COLORING_SCENES[sceneIndex % COLORING_SCENES.length];

  const stageRef = useRef<HTMLDivElement | null>(null);
  const stageRectRef = useRef<DOMRect | null>(null);
  const rippleLayerRef = useRef<RippleLayerHandle | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const lastGlidedRegionRef = useRef<string | null>(null);
  const lastMovePosRef = useRef<{ x: number; y: number } | null>(null);
  const lastRainbowHexRef = useRef<string | undefined>(undefined);
  const fillsRef = useRef(fills);
  fillsRef.current = fills;
  const wasCompleteRef = useRef(false);

  useEffect(() => {
    wasCompleteRef.current = isSceneComplete(scene, fills);
  }, [scene, fills]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const updateRect = () => {
      stageRectRef.current = stage.getBoundingClientRect();
    };
    updateRect();
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateRect);
      observer.observe(stage);
    }
    return () => observer?.disconnect();
  }, []);

  useEffect(() => {
    const clearActivePointer = (e: PointerEvent) => {
      if (activePointerIdRef.current === e.pointerId) {
        activePointerIdRef.current = null;
        lastGlidedRegionRef.current = null;
        lastMovePosRef.current = null;
      }
    };
    window.addEventListener('pointerup', clearActivePointer);
    window.addEventListener('pointercancel', clearActivePointer);
    return () => {
      window.removeEventListener('pointerup', clearActivePointer);
      window.removeEventListener('pointercancel', clearActivePointer);
    };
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

      const rect = stageRectRef.current ?? stageRef.current?.getBoundingClientRect() ?? null;
      if (rect) {
        rippleLayerRef.current?.spawn(clientX - rect.left, clientY - rect.top, hex);
      }

      const nowComplete = isSceneComplete(scene, nextFills);
      if (nowComplete && !wasCompleteRef.current) {
        wasCompleteRef.current = true;
        setCelebrating(true);
      }
    },
    [scene, selectedSwatchId],
  );

  const switchScene = (delta: number) => {
    activePointerIdRef.current = null;
    lastGlidedRegionRef.current = null;
    lastMovePosRef.current = null;
    wasCompleteRef.current = false;
    rippleLayerRef.current?.clear();
    setCelebrating(false);
    setFills(createFillMap());
    setSceneIndex((prev) => (prev + delta + COLORING_SCENES.length) % COLORING_SCENES.length);
  };

  const resetPicture = () => {
    activePointerIdRef.current = null;
    lastGlidedRegionRef.current = null;
    lastMovePosRef.current = null;
    wasCompleteRef.current = false;
    rippleLayerRef.current?.clear();
    setCelebrating(false);
    setFills(createFillMap());
  };

  const handleSvgPointerDown = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (activePointerIdRef.current !== null) return;
      activePointerIdRef.current = e.pointerId;
      lastMovePosRef.current = { x: e.clientX, y: e.clientY };
      if (stageRef.current) {
        stageRectRef.current = stageRef.current.getBoundingClientRect();
      }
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
    },
    [paintRegion],
  );

  const handleSvgPointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (activePointerIdRef.current !== e.pointerId) return;
      const last = lastMovePosRef.current;
      if (last && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 4) return;
      lastMovePosRef.current = { x: e.clientX, y: e.clientY };

      if (typeof document.elementFromPoint !== 'function') return;
      const hitEl = document.elementFromPoint(e.clientX, e.clientY);
      const regionId = findRegionIdFromElement(hitEl);
      if (regionId && regionId !== lastGlidedRegionRef.current) {
        lastGlidedRegionRef.current = regionId;
        paintRegion(regionId, e.clientX, e.clientY);
      } else if (!regionId) {
        lastGlidedRegionRef.current = null;
      }
    },
    [paintRegion],
  );

  const handleSvgPointerEnd = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    lastGlidedRegionRef.current = null;
    lastMovePosRef.current = null;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
  }, []);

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
        <div
          ref={stageRef}
          className={`coloring-stage${
            celebrating && scene.celebrationAnim === 'shimmer' ? ' coloring-stage--shimmer' : ''
          }`}
        >
          <ColoringSceneSvg
            scene={scene}
            fills={fills}
            celebrating={celebrating}
            onPointerDown={handleSvgPointerDown}
            onPointerMove={handleSvgPointerMove}
            onPointerUp={handleSvgPointerEnd}
            onPointerCancel={handleSvgPointerEnd}
            onLostPointerCapture={handleSvgPointerEnd}
          />
          <RippleLayer ref={rippleLayerRef} />
        </div>

        <ColorDock selectedSwatchId={selectedSwatchId} onSelect={setSelectedSwatchId} />
      </div>

      <CelebrationOverlay active={celebrating} />
    </section>
  );
}
