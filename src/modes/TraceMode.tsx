import { useCallback, useEffect, useRef, useState } from 'react';
import { CelebrationOverlay } from '../components/CelebrationOverlay';
import { pickNextBrightColor, TODDLER_PALETTE, type ColorSwatch } from '../palette';
import { getCharactersForDeck, type Point, type TraceDeck } from '../trace/characters';
import {
  applyTracePoints,
  createTraceState,
  getActiveGuideStrokeIndex,
  getGuideDotPosition,
  type TraceState,
} from '../trace/traceEngine';

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  lifeSec: number;
  maxLifeSec: number;
}

interface RippleEffect {
  x: number;
  y: number;
  lifeSec: number;
  maxLifeSec: number;
  color: string;
}

function getBoardTransform(width: number, height: number) {
  const size = Math.min(width, height) * 0.9;
  const offsetX = (width - size) / 2;
  const offsetY = (height - size) / 2;
  return { size, offsetX, offsetY };
}

function drawPolylineRange(
  ctx: CanvasRenderingContext2D,
  pts: readonly Point[],
  startIdx: number,
  endIdx: number,
  size: number,
  ox: number,
  oy: number,
) {
  if (endIdx < startIdx || pts.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(ox + pts[startIdx].x * size, oy + pts[startIdx].y * size);
  for (let i = startIdx + 1; i <= endIdx; i++) {
    ctx.lineTo(ox + pts[i].x * size, oy + pts[i].y * size);
  }
  ctx.stroke();
}

export function TraceMode() {
  const [deck, setDeck] = useState<TraceDeck>('abc');
  const [charIndex, setCharIndex] = useState(0);
  const [swatch, setSwatch] = useState<ColorSwatch>(() => pickNextBrightColor());

  const deckItems = getCharactersForDeck(deck);
  const currentCharacter = deckItems[charIndex % deckItems.length];

  const [traceState, setTraceState] = useState<TraceState>(() => createTraceState(currentCharacter));
  const traceStateRef = useRef(traceState);
  traceStateRef.current = traceState;

  const swatchRef = useRef(swatch);
  swatchRef.current = swatch;
  const swatchAlphaRef = useRef({ ring: `${swatch.hex}33`, glow: `${swatch.hex}44` });
  swatchAlphaRef.current = { ring: `${swatch.hex}33`, glow: `${swatch.hex}44` };

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasRectRef = useRef<DOMRect | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const lastNormPosRef = useRef<Point | null>(null);
  const sparklesRef = useRef<SparkleParticle[]>([]);
  const ripplesRef = useRef<RippleEffect[]>([]);
  const completeTimestampRef = useRef<number | null>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);

  // Offscreen static track & painted stroke caches for silky 60/120fps compositing
  const trackCacheRef = useRef<HTMLCanvasElement | null>(null);
  const paintCacheRef = useRef<HTMLCanvasElement | null>(null);
  const trackDirtyRef = useRef(true);
  const paintDirtyRef = useRef(true);
  const lastGuideStrokeIdxRef = useRef(0);
  const guideStartTimeRef = useRef(performance.now());
  const wakeLoopRef = useRef<(() => void) | null>(null);

  const clearAutoAdvance = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  const loadCharacter = useCallback(
    (nextDeck: TraceDeck, nextIndex: number) => {
      clearAutoAdvance();
      activePointerIdRef.current = null;
      lastNormPosRef.current = null;
      sparklesRef.current = [];
      ripplesRef.current = [];
      completeTimestampRef.current = null;
      lastGuideStrokeIdxRef.current = 0;
      guideStartTimeRef.current = performance.now();
      trackDirtyRef.current = true;
      paintDirtyRef.current = true;

      const list = getCharactersForDeck(nextDeck);
      const wrapped = ((nextIndex % list.length) + list.length) % list.length;
      const nextChar = list[wrapped];
      const nextState = createTraceState(nextChar);
      traceStateRef.current = nextState;
      setDeck(nextDeck);
      setCharIndex(wrapped);
      setSwatch((prev) => pickNextBrightColor(prev.hex));
      setTraceState(nextState);
      if (canvasRef.current) {
        canvasRef.current.dataset.filled = '0';
      }
      wakeLoopRef.current?.();
    },
    [clearAutoAdvance],
  );

  const goNext = useCallback(() => {
    loadCharacter(deck, charIndex + 1);
  }, [deck, charIndex, loadCharacter]);

  const goPrev = useCallback(() => {
    loadCharacter(deck, charIndex - 1);
  }, [deck, charIndex, loadCharacter]);

  const scheduleAutoAdvance = useCallback(() => {
    clearAutoAdvance();
    autoAdvanceTimerRef.current = window.setTimeout(() => {
      goNext();
    }, 3500);
  }, [clearAutoAdvance, goNext]);

  useEffect(() => {
    if (traceState.complete) {
      if (completeTimestampRef.current === null) {
        completeTimestampRef.current = performance.now();
      }
      scheduleAutoAdvance();
      wakeLoopRef.current?.();
    } else {
      completeTimestampRef.current = null;
      clearAutoAdvance();
    }
    return clearAutoAdvance;
  }, [traceState.complete, scheduleAutoAdvance, clearAutoAdvance]);

  // High-DPI canvas sizing (capped at 2x DPR) + cached-layer animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    if (typeof document !== 'undefined') {
      if (!trackCacheRef.current) trackCacheRef.current = document.createElement('canvas');
      if (!paintCacheRef.current) paintCacheRef.current = document.createElement('canvas');
    }

    let cssWidth = 1;
    let cssHeight = 1;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvasRectRef.current = rect;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssWidth = Math.max(1, Math.floor(rect.width));
      cssHeight = Math.max(1, Math.floor(rect.height));
      const wPx = Math.floor(cssWidth * dpr);
      const hPx = Math.floor(cssHeight * dpr);

      if (canvas.width !== wPx || canvas.height !== hPx) {
        canvas.width = wPx;
        canvas.height = hPx;
        if (trackCacheRef.current) {
          trackCacheRef.current.width = wPx;
          trackCacheRef.current.height = hPx;
        }
        if (paintCacheRef.current) {
          paintCacheRef.current.width = wPx;
          paintCacheRef.current.height = hPx;
        }
        trackDirtyRef.current = true;
        paintDirtyRef.current = true;
        wakeLoopRef.current?.();
      }
    };

    resize();
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(resize);
      observer.observe(canvas);
    }

    const rebuildTrackCache = (
      state: TraceState,
      size: number,
      ox: number,
      oy: number,
      trackWidth: number,
    ) => {
      const cache = trackCacheRef.current;
      const tCtx = cache?.getContext('2d');
      if (!cache || !tCtx) return;

      tCtx.save();
      tCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      tCtx.clearRect(0, 0, cssWidth, cssHeight);
      tCtx.lineCap = 'round';
      tCtx.lineJoin = 'round';

      for (const stroke of state.strokes) {
        tCtx.strokeStyle = '#E5DCCB';
        tCtx.lineWidth = trackWidth + 10;
        drawPolylineRange(tCtx, stroke.checkpoints, 0, stroke.checkpoints.length - 1, size, ox, oy);
      }

      for (const stroke of state.strokes) {
        tCtx.strokeStyle = '#F7F1E5';
        tCtx.lineWidth = trackWidth;
        drawPolylineRange(tCtx, stroke.checkpoints, 0, stroke.checkpoints.length - 1, size, ox, oy);
      }

      tCtx.setLineDash([10, 14]);
      tCtx.strokeStyle = '#D9CEBA';
      tCtx.lineWidth = 4;
      for (const stroke of state.strokes) {
        if (!stroke.complete) {
          drawPolylineRange(tCtx, stroke.checkpoints, 0, stroke.checkpoints.length - 1, size, ox, oy);
        }
      }
      tCtx.restore();
      trackDirtyRef.current = false;
    };

    const rebuildPaintCache = (
      state: TraceState,
      hex: string,
      size: number,
      ox: number,
      oy: number,
      trackWidth: number,
    ) => {
      const cache = paintCacheRef.current;
      const pCtx = cache?.getContext('2d');
      if (!cache || !pCtx) return;

      pCtx.save();
      pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pCtx.clearRect(0, 0, cssWidth, cssHeight);
      pCtx.lineCap = 'round';
      pCtx.lineJoin = 'round';
      pCtx.strokeStyle = hex;
      pCtx.fillStyle = hex;
      const paintWidth = trackWidth * 0.86;

      for (const stroke of state.strokes) {
        if (stroke.complete) {
          pCtx.lineWidth = paintWidth;
          drawPolylineRange(pCtx, stroke.checkpoints, 0, stroke.checkpoints.length - 1, size, ox, oy);
          pCtx.save();
          pCtx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
          pCtx.lineWidth = paintWidth * 0.24;
          drawPolylineRange(
            pCtx,
            stroke.checkpoints,
            0,
            stroke.checkpoints.length - 1,
            size,
            ox,
            oy - paintWidth * 0.14,
          );
          pCtx.restore();
          pCtx.strokeStyle = hex;
          continue;
        }

        let runStart = -1;
        for (let i = 0; i <= stroke.filled.length; i++) {
          const isFilled = i < stroke.filled.length && stroke.filled[i];
          if (isFilled && runStart === -1) {
            runStart = i;
          } else if (!isFilled && runStart !== -1) {
            const runEnd = i - 1;
            if (runStart === runEnd) {
              const p = stroke.checkpoints[runStart];
              pCtx.beginPath();
              pCtx.arc(ox + p.x * size, oy + p.y * size, paintWidth / 2, 0, Math.PI * 2);
              pCtx.fill();
            } else {
              pCtx.lineWidth = paintWidth;
              drawPolylineRange(pCtx, stroke.checkpoints, runStart, runEnd, size, ox, oy);
            }
            runStart = -1;
          }
        }
      }

      pCtx.restore();
      paintDirtyRef.current = false;
    };

    let rafId = 0;
    let lastNow = performance.now();
    let mounted = true;

    const render = (now: number) => {
      rafId = 0;
      if (!mounted) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      const state = traceStateRef.current;
      const activeColor = swatchRef.current;
      const alphaColors = swatchAlphaRef.current;
      const { size, offsetX, offsetY } = getBoardTransform(cssWidth, cssHeight);
      const trackWidth = Math.max(44, Math.min(76, size * 0.145));

      if (ctx) {
        if (trackDirtyRef.current) {
          rebuildTrackCache(state, size, offsetX, offsetY, trackWidth);
        }
        if (paintDirtyRef.current) {
          rebuildPaintCache(state, activeColor.hex, size, offsetX, offsetY, trackWidth);
        }

        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, cssWidth, cssHeight);

        let bounceActive = false;
        if (state.complete && completeTimestampRef.current !== null) {
          const elapsed = (now - completeTimestampRef.current) / 1000;
          if (elapsed < 3.6) {
            bounceActive = true;
            const scale = 1 + Math.sin(elapsed * 6) * 0.045 * Math.exp(-elapsed * 0.7);
            ctx.translate(cssWidth / 2, cssHeight / 2);
            ctx.scale(scale, scale);
            ctx.translate(-cssWidth / 2, -cssHeight / 2);
          }
        }

        // Composite cached static track & painted stroke layers in 2 fast blits
        if (trackCacheRef.current && trackCacheRef.current.width > 0) {
          ctx.drawImage(trackCacheRef.current, 0, 0, cssWidth, cssHeight);
        }
        if (paintCacheRef.current && paintCacheRef.current.width > 0) {
          ctx.drawImage(paintCacheRef.current, 0, 0, cssWidth, cssHeight);
        }

        // Calm, constant-speed arc-length glowing guide dot
        const guideIdx = getActiveGuideStrokeIndex(state);
        if (guideIdx !== lastGuideStrokeIdxRef.current) {
          lastGuideStrokeIdxRef.current = guideIdx;
          guideStartTimeRef.current = now;
        }
        if (guideIdx >= 0) {
          const guidePts = state.strokes[guideIdx].checkpoints;
          if (guidePts.length > 0) {
            const elapsedMs = now - guideStartTimeRef.current;
            const { point } = getGuideDotPosition(guidePts, elapsedMs);
            const gx = offsetX + point.x * size;
            const gy = offsetY + point.y * size;
            const pulse = 1 + Math.sin(now / 260) * 0.14;

            // Start anchor soft ring
            const startX = offsetX + guidePts[0].x * size;
            const startY = offsetY + guidePts[0].y * size;
            ctx.beginPath();
            ctx.arc(startX, startY, trackWidth * 0.32, 0, Math.PI * 2);
            ctx.fillStyle = alphaColors.ring;
            ctx.fill();

            // Moving glowing beacon
            ctx.beginPath();
            ctx.arc(gx, gy, trackWidth * 0.42 * pulse, 0, Math.PI * 2);
            ctx.fillStyle = alphaColors.glow;
            ctx.fill();

            ctx.beginPath();
            ctx.arc(gx, gy, trackWidth * 0.24, 0, Math.PI * 2);
            ctx.fillStyle = '#FFFFFF';
            ctx.fill();

            ctx.beginPath();
            ctx.arc(gx, gy, trackWidth * 0.16, 0, Math.PI * 2);
            ctx.fillStyle = activeColor.hex;
            ctx.fill();
          }
        }

        // Time-based off-track ripples (consistent across 60Hz & 120Hz ProMotion)
        const ripples = ripplesRef.current;
        if (ripples.length > 0) {
          let writeIdx = 0;
          for (let i = 0; i < ripples.length; i++) {
            const r = ripples[i];
            r.lifeSec += dt;
            if (r.lifeSec < r.maxLifeSec) {
              const p = r.lifeSec / r.maxLifeSec;
              ctx.beginPath();
              ctx.arc(r.x, r.y, 12 + p * 46, 0, Math.PI * 2);
              ctx.strokeStyle = r.color;
              ctx.globalAlpha = 0.5 * (1 - p);
              ctx.lineWidth = 4;
              ctx.stroke();
              ripples[writeIdx++] = r;
            }
          }
          ctx.globalAlpha = 1;
          ripples.length = writeIdx;
        }

        // Time-based finger sparkle particles
        const sparkles = sparklesRef.current;
        if (sparkles.length > 0) {
          let writeIdx = 0;
          for (let i = 0; i < sparkles.length; i++) {
            const sp = sparkles[i];
            sp.x += sp.vx * dt;
            sp.y += sp.vy * dt;
            sp.lifeSec += dt;
            if (sp.lifeSec < sp.maxLifeSec) {
              const alpha = 1 - sp.lifeSec / sp.maxLifeSec;
              ctx.globalAlpha = alpha;
              ctx.fillStyle = sp.color;
              ctx.beginPath();
              ctx.arc(sp.x, sp.y, sp.radius * alpha, 0, Math.PI * 2);
              ctx.fill();
              sparkles[writeIdx++] = sp;
            }
          }
          ctx.globalAlpha = 1;
          sparkles.length = writeIdx;
        }

        ctx.restore();

        // Pause rAF when complete bounce & particles settle to save GPU/battery
        const needsNextFrame =
          guideIdx >= 0 || bounceActive || ripples.length > 0 || sparkles.length > 0;
        if (needsNextFrame) {
          rafId = window.requestAnimationFrame(render);
        }
      }
    };

    const wakeLoop = () => {
      if (mounted && rafId === 0) {
        lastNow = performance.now();
        rafId = window.requestAnimationFrame(render);
      }
    };
    wakeLoopRef.current = wakeLoop;
    wakeLoop();

    return () => {
      mounted = false;
      wakeLoopRef.current = null;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, []);

  const processPointerAt = useCallback((clientX: number, clientY: number, isDown: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (isDown || !canvasRectRef.current || canvasRectRef.current.width <= 0) {
      canvasRectRef.current = canvas.getBoundingClientRect();
    }
    const rect = canvasRectRef.current;
    if (!rect || rect.width <= 0 || rect.height <= 0) return;

    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const { size, offsetX, offsetY } = getBoardTransform(rect.width, rect.height);
    if (size <= 0) return;

    const normX = (px - offsetX) / size;
    const normY = (py - offsetY) / size;
    const trackWidth = Math.max(44, Math.min(76, size * 0.145));
    const hitRadius = ((trackWidth / 2) * 1.55) / size;

    const prevNorm = isDown ? null : lastNormPosRef.current;
    lastNormPosRef.current = { x: normX, y: normY };

    const pointsToTest: Point[] = [];
    if (prevNorm) {
      const dist = Math.hypot(normX - prevNorm.x, normY - prevNorm.y);
      const steps = Math.max(1, Math.ceil(dist / 0.025));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        pointsToTest.push({
          x: prevNorm.x + (normX - prevNorm.x) * t,
          y: prevNorm.y + (normY - prevNorm.y) * t,
        });
      }
    } else {
      pointsToTest.push({ x: normX, y: normY });
    }

    const res = applyTracePoints(traceStateRef.current, pointsToTest, hitRadius);

    if (res.newlyFilledCount > 0) {
      traceStateRef.current = res.state;
      paintDirtyRef.current = true;
      if (res.justCompletedStroke) {
        trackDirtyRef.current = true;
      }
      canvas.dataset.filled = String(res.state.totalFilledCount);

      if (res.justCompletedCharacter) {
        setTraceState(res.state);
      }

      // Spawn time-scaled sparkles around finger
      for (let i = 0; i < 4; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 50 + Math.random() * 130; // px per second
        sparklesRef.current.push({
          x: px + (Math.random() - 0.5) * 16,
          y: py + (Math.random() - 0.5) * 16,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 4 + Math.random() * 5,
          color:
            i === 0
              ? '#FFFFFF'
              : TODDLER_PALETTE[Math.floor(Math.random() * TODDLER_PALETTE.length)].hex,
          lifeSec: 0,
          maxLifeSec: 0.4 + Math.random() * 0.24,
        });
      }
      wakeLoopRef.current?.();
    } else if (isDown && !res.hitAny) {
      ripplesRef.current.push({
        x: px,
        y: py,
        lifeSec: 0,
        maxLifeSec: 0.44,
        color: swatchRef.current.hex,
      });
      wakeLoopRef.current?.();
    }
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== null) return;
    activePointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore synthetic PointerEvents
    }
    processPointerAt(e.clientX, e.clientY, true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    processPointerAt(e.clientX, e.clientY, false);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    lastNormPosRef.current = null;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
    // Sync React state once per stroke lift rather than every pointermove
    if (traceStateRef.current !== traceState) {
      setTraceState(traceStateRef.current);
    }
  };

  return (
    <section className="mode-shell" aria-label="Rainbow Trace">
      <div className="mode-topbar">
        <button
          type="button"
          className={`pill-btn${deck === 'abc' ? ' pill-btn--active' : ''}`}
          aria-label="ABC"
          onClick={() => loadCharacter('abc', 0)}
        >
          ABC
        </button>
        <button
          type="button"
          className={`pill-btn${deck === '123' ? ' pill-btn--active' : ''}`}
          aria-label="123"
          onClick={() => loadCharacter('123', 0)}
        >
          123
        </button>

        <div style={{ width: 12 }} />

        <button
          type="button"
          className="circle-btn"
          aria-label="Previous"
          onClick={goPrev}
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
          className={`circle-btn${traceState.complete ? ' circle-btn--pulse' : ''}`}
          aria-label="Next"
          onClick={goNext}
        >
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path
              d="M12 7 L21 16 L12 25"
              stroke={traceState.complete ? '#FFFFFF' : '#2D2A32'}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <div
        className={`trace-stage${traceState.complete ? ' trace-stage--complete' : ''}`}
        style={{ ['--trace-accent' as string]: swatch.hex }}
      >
        <canvas
          ref={canvasRef}
          data-testid="trace-canvas"
          data-character={currentCharacter.label}
          data-filled={String(traceStateRef.current.totalFilledCount)}
          data-complete={String(traceState.complete)}
          style={{ width: '100%', height: '100%', display: 'block', touchAction: 'none' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onLostPointerCapture={handlePointerEnd}
        />
      </div>

      <CelebrationOverlay
        active={traceState.complete}
        onParticlePop={scheduleAutoAdvance}
      />
    </section>
  );
}
