import { useCallback, useEffect, useRef, useState } from 'react';
import { CelebrationOverlay } from '../components/CelebrationOverlay';
import { pickNextBrightColor, TODDLER_PALETTE, type ColorSwatch } from '../palette';
import { getCharactersForDeck, type Point, type TraceDeck } from '../trace/characters';
import {
  applyTracePoint,
  createTraceState,
  getActiveGuideStrokeIndex,
  type TraceState,
} from '../trace/traceEngine';

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
}

interface RippleEffect {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  color: string;
}

function getBoardTransform(width: number, height: number) {
  const size = Math.min(width, height) * 0.9;
  const offsetX = (width - size) / 2;
  const offsetY = (height - size) / 2;
  return { size, offsetX, offsetY };
}

function drawPolyline(ctx: CanvasRenderingContext2D, pts: readonly Point[], size: number, ox: number, oy: number) {
  if (pts.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(ox + pts[0].x * size, oy + pts[0].y * size);
  for (let i = 1; i < pts.length; i++) {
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

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const lastNormPosRef = useRef<Point | null>(null);
  const sparklesRef = useRef<SparkleParticle[]>([]);
  const ripplesRef = useRef<RippleEffect[]>([]);
  const completeTimestampRef = useRef<number | null>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);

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

      const list = getCharactersForDeck(nextDeck);
      const wrapped = ((nextIndex % list.length) + list.length) % list.length;
      const nextChar = list[wrapped];
      setDeck(nextDeck);
      setCharIndex(wrapped);
      setSwatch((prev) => pickNextBrightColor(prev.hex));
      setTraceState(createTraceState(nextChar));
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
    } else {
      completeTimestampRef.current = null;
      clearAutoAdvance();
    }
    return clearAutoAdvance;
  }, [traceState.complete, scheduleAutoAdvance, clearAutoAdvance]);

  // High-DPI canvas sizing + 60fps animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    };

    resize();
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(resize);
      observer.observe(container);
    }

    let rafId = 0;
    const render = (now: number) => {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const dpr = window.devicePixelRatio || 1;
        const width = canvas.width / dpr;
        const height = canvas.height / dpr;

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, width, height);

        const state = traceStateRef.current;
        const activeColor = swatchRef.current;
        const { size, offsetX, offsetY } = getBoardTransform(width, height);
        const trackWidth = Math.max(44, Math.min(76, size * 0.145));

        // Subtle celebratory bounce on completion
        if (state.complete && completeTimestampRef.current !== null) {
          const elapsed = (now - completeTimestampRef.current) / 1000;
          const scale = 1 + Math.sin(elapsed * 6) * 0.045 * Math.exp(-elapsed * 0.6);
          ctx.translate(width / 2, height / 2);
          ctx.scale(scale, scale);
          ctx.translate(-width / 2, -height / 2);
        }

        // 1. Recessed groove outer border + light inner track
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (const stroke of state.strokes) {
          ctx.strokeStyle = '#E5DCCB';
          ctx.lineWidth = trackWidth + 10;
          drawPolyline(ctx, stroke.checkpoints, size, offsetX, offsetY);
        }

        for (const stroke of state.strokes) {
          ctx.strokeStyle = '#F7F1E5';
          ctx.lineWidth = trackWidth;
          drawPolyline(ctx, stroke.checkpoints, size, offsetX, offsetY);
        }

        // Subtle friendly dashed guide center line for unfilled strokes
        ctx.save();
        ctx.setLineDash([10, 14]);
        ctx.strokeStyle = '#D9CEBA';
        ctx.lineWidth = 4;
        for (const stroke of state.strokes) {
          if (!stroke.complete) {
            drawPolyline(ctx, stroke.checkpoints, size, offsetX, offsetY);
          }
        }
        ctx.restore();

        // 2. Painted bright color segments
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = activeColor.hex;
        ctx.fillStyle = activeColor.hex;
        const paintWidth = trackWidth * 0.86;

        for (const stroke of state.strokes) {
          if (stroke.complete) {
            ctx.lineWidth = paintWidth;
            drawPolyline(ctx, stroke.checkpoints, size, offsetX, offsetY);
            // Soft glossy highlight along completed stroke
            ctx.save();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
            ctx.lineWidth = paintWidth * 0.24;
            drawPolyline(ctx, stroke.checkpoints, size, offsetX, offsetY - paintWidth * 0.14);
            ctx.restore();
            ctx.strokeStyle = activeColor.hex;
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
                ctx.beginPath();
                ctx.arc(offsetX + p.x * size, offsetY + p.y * size, paintWidth / 2, 0, Math.PI * 2);
                ctx.fill();
              } else {
                ctx.lineWidth = paintWidth;
                drawPolyline(ctx, stroke.checkpoints.slice(runStart, runEnd + 1), size, offsetX, offsetY);
              }
              runStart = -1;
            }
          }
        }

        // 3. Glowing animated guide dot modeling standard direction
        const guideIdx = getActiveGuideStrokeIndex(state);
        if (guideIdx >= 0) {
          const guidePts = state.strokes[guideIdx].checkpoints;
          if (guidePts.length > 0) {
            const cycle = ((now / 1800) % 1);
            const posF = cycle * (guidePts.length - 1);
            const i0 = Math.floor(posF);
            const i1 = Math.min(guidePts.length - 1, i0 + 1);
            const frac = posF - i0;
            const gx = offsetX + (guidePts[i0].x + (guidePts[i1].x - guidePts[i0].x) * frac) * size;
            const gy = offsetY + (guidePts[i0].y + (guidePts[i1].y - guidePts[i0].y) * frac) * size;
            const pulse = 1 + Math.sin(now / 220) * 0.16;

            // Start anchor soft ring
            const startX = offsetX + guidePts[0].x * size;
            const startY = offsetY + guidePts[0].y * size;
            ctx.beginPath();
            ctx.arc(startX, startY, trackWidth * 0.32, 0, Math.PI * 2);
            ctx.fillStyle = `${activeColor.hex}33`;
            ctx.fill();

            // Moving glowing beacon
            ctx.beginPath();
            ctx.arc(gx, gy, trackWidth * 0.42 * pulse, 0, Math.PI * 2);
            ctx.fillStyle = `${activeColor.hex}44`;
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

        // 4. Harmless off-track touch ripples
        const nextRipples: RippleEffect[] = [];
        for (const r of ripplesRef.current) {
          r.life += 1;
          if (r.life < r.maxLife) {
            const p = r.life / r.maxLife;
            ctx.beginPath();
            ctx.arc(r.x, r.y, 12 + p * 46, 0, Math.PI * 2);
            ctx.strokeStyle = r.color;
            ctx.globalAlpha = 0.5 * (1 - p);
            ctx.lineWidth = 4;
            ctx.stroke();
            ctx.globalAlpha = 1;
            nextRipples.push(r);
          }
        }
        ripplesRef.current = nextRipples;

        // 5. Finger sparkle trail particles
        const nextSparkles: SparkleParticle[] = [];
        for (const sp of sparklesRef.current) {
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.life += 1;
          if (sp.life < sp.maxLife) {
            const alpha = 1 - sp.life / sp.maxLife;
            ctx.globalAlpha = alpha;
            ctx.fillStyle = sp.color;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, sp.radius * alpha, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
            nextSparkles.push(sp);
          }
        }
        sparklesRef.current = nextSparkles;

        ctx.restore();
      }
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, []);

  const processPointerAt = useCallback((clientX: number, clientY: number, isDown: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const { size, offsetX, offsetY } = getBoardTransform(rect.width, rect.height);
    if (size <= 0) return;

    const normX = (px - offsetX) / size;
    const normY = (py - offsetY) / size;
    const trackWidth = Math.max(44, Math.min(76, size * 0.145));
    // Forgiving ~1.5x visual track radius in normalized board coordinates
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

    let current = traceStateRef.current;
    let anyHit = false;
    let totalFilledDelta = 0;

    for (const pt of pointsToTest) {
      const res = applyTracePoint(current, pt.x, pt.y, hitRadius);
      current = res.state;
      if (res.hitAny) anyHit = true;
      totalFilledDelta += res.newlyFilledCount;
    }

    if (totalFilledDelta > 0) {
      traceStateRef.current = current;
      setTraceState(current);
      // Spawn joyful sparkles around finger
      for (let i = 0; i < 4; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.8 + Math.random() * 2.2;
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
          life: 0,
          maxLife: 24 + Math.floor(Math.random() * 14),
        });
      }
    } else if (isDown && !anyHit) {
      // Gentle harmless off-track visual ripple
      ripplesRef.current.push({
        x: px,
        y: py,
        life: 0,
        maxLife: 26,
        color: swatchRef.current.hex,
      });
    }
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== null) return;
    activePointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture?.(e.pointerId);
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
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const filledCount = traceState.strokes.reduce(
    (sum, s) => sum + s.filled.filter(Boolean).length,
    0,
  );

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
        ref={containerRef}
        style={{
          flex: 1,
          minHeight: 0,
          width: '100%',
          maxWidth: 880,
          margin: '0 auto',
          borderRadius: 36,
          background: '#FFFFFF',
          border: `5px solid ${traceState.complete ? swatch.hex : '#EFE6D8'}`,
          boxShadow: traceState.complete
            ? `0 0 0 6px ${swatch.lightHex}, 0 16px 36px rgba(45,42,50,0.14)`
            : '0 12px 28px rgba(45,42,50,0.1)',
          position: 'relative',
          overflow: 'hidden',
          transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
        }}
      >
        <canvas
          ref={canvasRef}
          data-testid="trace-canvas"
          data-character={currentCharacter.label}
          data-filled={String(filledCount)}
          data-complete={String(traceState.complete)}
          style={{ width: '100%', height: '100%', display: 'block', touchAction: 'none' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
        />
      </div>

      <CelebrationOverlay
        active={traceState.complete}
        onParticlePop={scheduleAutoAdvance}
      />
    </section>
  );
}
