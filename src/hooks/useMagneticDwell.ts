import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

export const MAGNETIC_DWELL_MS = 400;
export const MAGNETIC_BREAKAWAY_PX = 36;
export const MAGNETIC_RING_RADIUS = 19;
export const MAGNETIC_RING_CIRCUMFERENCE = 2 * Math.PI * MAGNETIC_RING_RADIUS;

type TactileSoundKind = 'latch' | 'commit' | 'release' | 'reject';

interface UseMagneticDwellOptions {
  activeIndex: number;
  onActivate: (index: number) => void;
  dwellMs?: number;
  breakawayMarginPx?: number;
}

interface CommitRipple {
  id: number;
  x: number;
  y: number;
}

function isFinePointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(pointer: fine)').matches;
}

function playSynthesizedTick(ctxRef: React.MutableRefObject<AudioContext | null>, kind: TactileSoundKind) {
  if (typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (kind === 'latch') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.025);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
      osc.start(now);
      osc.stop(now + 0.03);
    } else if (kind === 'commit') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.045);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      osc.start(now);
      osc.stop(now + 0.065);
    } else if (kind === 'release') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.03);
      gain.gain.setValueAtTime(0.028, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
      osc.start(now);
      osc.stop(now + 0.04);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(170, now + 0.04);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      osc.start(now);
      osc.stop(now + 0.05);
    }
  } catch {
    // Ignore audio context restrictions gracefully
  }
}

function closeAudioContext(ctxRef: React.MutableRefObject<AudioContext | null>) {
  if (ctxRef.current) {
    void ctxRef.current.close().catch(() => {});
    ctxRef.current = null;
  }
}

export function useMagneticDwell({
  activeIndex,
  onActivate,
  dwellMs = MAGNETIC_DWELL_MS,
  breakawayMarginPx = MAGNETIC_BREAKAWAY_PX,
}: UseMagneticDwellOptions) {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const cursorElRef = useRef<HTMLDivElement | null>(null);
  const ringCircleRef = useRef<SVGCircleElement | null>(null);
  const innerBloomRef = useRef<HTMLSpanElement | null>(null);
  const tetherLineRef = useRef<SVGLineElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [latchedIndex, setLatchedIndex] = useState<number | null>(null);
  const [dwellProgress, setDwellProgress] = useState(0);
  const [committedIndex, setCommittedIndex] = useState<number | null>(null);
  const [rejectedIndex, setRejectedIndex] = useState<number | null>(null);
  const [commitRipple, setCommitRipple] = useState<CommitRipple | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [isMagneticEnabled] = useState(isFinePointer);

  const pointerRef = useRef({ x: 0, y: 0, inside: false });
  const lastPointerTypeRef = useRef<string>('mouse');
  // True 2D damped spring state for cursor reticle
  const springRef = useRef({ x: 0, y: 0, vx: 0, vy: 0 });
  // Smooth per-card spring offsets for physical counter-yield
  const cardSpringRef = useRef<{ x: number; y: number }[]>([]);
  const latchedIdxRef = useRef<number | null>(null);
  const activeIndexRef = useRef(activeIndex);
  const onActivateRef = useRef(onActivate);
  const soundEnabledRef = useRef(soundEnabled);
  const dwellStartRef = useRef<number | null>(null);
  const dwellTriggeredRef = useRef(false);
  const lastReportedDwellRef = useRef(0);
  const rippleCounterRef = useRef(0);
  const commitTimeoutRef = useRef<number | null>(null);
  const rejectTimeoutRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef(0);
  const startLoopRef = useRef<() => void>(() => {});
  const rectsDirtyRef = useRef(true);
  const arenaRectRef = useRef<{ left: number; top: number } | null>(null);
  const cachedCardRectsRef = useRef<
    ({ left: number; right: number; top: number; bottom: number; cx: number; cy: number } | null)[]
  >([]);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    onActivateRef.current = onActivate;
  }, [onActivate]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      if (commitTimeoutRef.current !== null) window.clearTimeout(commitTimeoutRef.current);
      if (rejectTimeoutRef.current !== null) window.clearTimeout(rejectTimeoutRef.current);
      closeAudioContext(audioCtxRef);
    };
  }, []);

  useEffect(() => {
    if (!isMagneticEnabled) return;

    const markRectsDirty = () => {
      rectsDirtyRef.current = true;
      arenaRectRef.current = null;
    };

    const refreshCardRects = (arena: HTMLDivElement) => {
      const arenaRect = arena.getBoundingClientRect();
      cachedCardRectsRef.current = cardRefs.current.map((cardEl) => {
        if (!cardEl) return null;
        // Measure un-transformed layout geometry so active spring offsets/rotation never pollute cached hitboxes
        const prevTransform = cardEl.style.transform;
        if (prevTransform) {
          cardEl.style.transform = '';
        }
        const cr = cardEl.getBoundingClientRect();
        if (prevTransform) {
          cardEl.style.transform = prevTransform;
        }
        const left = cr.left - arenaRect.left;
        const top = cr.top - arenaRect.top;
        return {
          left,
          right: cr.right - arenaRect.left,
          top,
          bottom: cr.bottom - arenaRect.top,
          cx: left + cr.width * 0.5,
          cy: top + cr.height * 0.5,
        };
      });
      rectsDirtyRef.current = false;
    };

    const reportDwellProgress = (pct: number) => {
      const quantized = pct >= 1 ? 1 : pct <= 0 ? 0 : Math.round(pct * 20) / 20;
      if (quantized !== lastReportedDwellRef.current) {
        lastReportedDwellRef.current = quantized;
        setDwellProgress(quantized);
      }
    };

    const triggerCommitFeedback = (idx: number, cx: number, cy: number) => {
      rippleCounterRef.current += 1;
      setCommitRipple({ id: rippleCounterRef.current, x: cx, y: cy });
      setCommittedIndex(idx);
      if (soundEnabledRef.current) {
        playSynthesizedTick(audioCtxRef, 'commit');
      }
      if (commitTimeoutRef.current !== null) window.clearTimeout(commitTimeoutRef.current);
      commitTimeoutRef.current = window.setTimeout(() => {
        setCommittedIndex(null);
      }, 380);
    };

    const tick = (now: number) => {
      rafIdRef.current = null;
      if (lastFrameTimeRef.current === 0) lastFrameTimeRef.current = now;
      const dt = Math.min(0.032, Math.max(0.001, (now - lastFrameTimeRef.current) / 1000));
      lastFrameTimeRef.current = now;

      const arena = arenaRef.current;
      const cursorEl = cursorElRef.current;
      let hasCardMotion = false;

      if (arena && cursorEl) {
        if (rectsDirtyRef.current) {
          refreshCardRects(arena);
        }

        const cachedCards = cachedCardRectsRef.current;
        const px = pointerRef.current.x;
        const py = pointerRef.current.y;
        let targetX = px;
        let targetY = py;
        let tugRatio = 0;
        let cardCenterX = px;
        let cardCenterY = py;

        let directHitIdx: number | null = null;
        if (pointerRef.current.inside) {
          for (let idx = 0; idx < cachedCards.length; idx += 1) {
            const cr = cachedCards[idx];
            if (!cr) continue;
            if (px >= cr.left && px <= cr.right && py >= cr.top && py <= cr.bottom) {
              directHitIdx = idx;
              break;
            }
          }
        }

        let latched = latchedIdxRef.current;
        if (!pointerRef.current.inside) {
          latched = null;
        } else if (directHitIdx !== null && directHitIdx !== latched) {
          latched = directHitIdx;
          dwellStartRef.current = null;
          dwellTriggeredRef.current = false;
          setLatchedIndex(latched);
          reportDwellProgress(0);
          if (soundEnabledRef.current) {
            playSynthesizedTick(audioCtxRef, 'latch');
          }
        } else if (latched !== null) {
          const cr = cachedCards[latched];
          if (cr) {
            const nearestX = Math.max(cr.left, Math.min(px, cr.right));
            const nearestY = Math.max(cr.top, Math.min(py, cr.bottom));
            const distOutside = Math.hypot(px - nearestX, py - nearestY);
            tugRatio = Math.min(1, distOutside / breakawayMarginPx);

            if (distOutside > breakawayMarginPx) {
              // Give snappy breakaway recoil toward the pointer when popping free
              const dxPop = px - springRef.current.x;
              const dyPop = py - springRef.current.y;
              springRef.current.vx += dxPop * 6.5;
              springRef.current.vy += dyPop * 6.5;

              latched = null;
              dwellStartRef.current = null;
              dwellTriggeredRef.current = false;
              setLatchedIndex(null);
              reportDwellProgress(0);
              if (soundEnabledRef.current) {
                playSynthesizedTick(audioCtxRef, 'release');
              }
            }
          }
        }
        latchedIdxRef.current = latched;

        if (pointerRef.current.inside && latched !== null) {
          const cardEl = cardRefs.current[latched];
          const cr = cachedCards[latched];
          if (cardEl && cr) {
            cardCenterX = cr.cx;
            cardCenterY = cr.cy;

            // Non-linear rubber-band resistance: smooth asymptotic stretch up to 16px
            const dx = px - cardCenterX;
            const dy = py - cardCenterY;
            const stretchDist = Math.hypot(dx, dy);
            const maxStretch = 16;
            const elastic = maxStretch * Math.tanh(stretchDist / 78);
            const ux = stretchDist > 0 ? dx / stretchDist : 0;
            const uy = stretchDist > 0 ? dy / stretchDist : 0;

            targetX = cardCenterX + ux * elastic;
            targetY = cardCenterY + uy * elastic;

            // Smooth card counter-yield toward pull (up to 6.5px)
            const desiredCardX = ux * Math.min(6.5, stretchDist * 0.05);
            const desiredCardY = uy * Math.min(5.5, stretchDist * 0.045);
            const cs = cardSpringRef.current[latched] ?? { x: 0, y: 0 };
            const cardAlpha = 1 - Math.exp(-dt * 14);
            cs.x += (desiredCardX - cs.x) * cardAlpha;
            cs.y += (desiredCardY - cs.y) * cardAlpha;
            cardSpringRef.current[latched] = cs;

            const tiltDeg = (cs.x / 6.5) * 0.85;
            cardEl.style.transform = `translate3d(${cs.x.toFixed(2)}px, ${cs.y.toFixed(2)}px, 0) rotate(${tiltDeg.toFixed(2)}deg)`;
          }
        } else if (pointerRef.current.inside) {
          // Smooth proximity gravity when gliding near a card (up to 105px)
          let closestDist = 105;
          let closestCx = targetX;
          let closestCy = targetY;

          for (let idx = 0; idx < cachedCards.length; idx += 1) {
            const cr = cachedCards[idx];
            if (!cr) continue;
            const nearestX = Math.max(cr.left, Math.min(px, cr.right));
            const nearestY = Math.max(cr.top, Math.min(py, cr.bottom));
            const dist = Math.hypot(px - nearestX, py - nearestY);
            if (dist < closestDist) {
              closestDist = dist;
              closestCx = cr.cx;
              closestCy = cr.cy;
            }
          }

          if (closestDist < 105) {
            const norm = 1 - closestDist / 105;
            const factor = norm * norm * 0.34;
            targetX = px + (closestCx - px) * factor;
            targetY = py + (closestCy - py) * factor;
          }
        }

        // Relax non-latched cards smoothly back to rest
        cardRefs.current.forEach((cardEl, idx) => {
          if (!cardEl || idx === latched) return;
          const cs = cardSpringRef.current[idx];
          if (cs && (Math.abs(cs.x) > 0.05 || Math.abs(cs.y) > 0.05)) {
            hasCardMotion = true;
            const relaxAlpha = 1 - Math.exp(-dt * 12);
            cs.x *= 1 - relaxAlpha;
            cs.y *= 1 - relaxAlpha;
            cardEl.style.transform = `translate3d(${cs.x.toFixed(2)}px, ${cs.y.toFixed(2)}px, 0)`;
          } else if (cardEl.style.transform) {
            cardEl.style.transform = '';
            if (cs) {
              cs.x = 0;
              cs.y = 0;
            }
          }
        });

        // True damped spring integration for the reticle (crisp overshoot on latch & release!)
        const stiffness = latched !== null ? 360 : 250;
        const damping = latched !== null ? 24 : 22;
        const s = springRef.current;
        const ax = (targetX - s.x) * stiffness - s.vx * damping;
        const ay = (targetY - s.y) * stiffness - s.vy * damping;
        s.vx += ax * dt;
        s.vy += ay * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        // Subtle elastic squash/stretch along velocity vector when moving fast
        const speed = Math.hypot(s.vx, s.vy);
        const speedStretch = Math.min(0.14, speed / 4200);
        const baseScale = latched !== null ? 1.24 + tugRatio * 0.08 : 1;
        const scaleX = baseScale * (1 + speedStretch);
        const scaleY = baseScale * (1 - speedStretch * 0.65);

        cursorEl.style.willChange = 'transform';
        cursorEl.style.opacity = pointerRef.current.inside ? '1' : '0';
        cursorEl.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;

        // Render elastic tension tether line when pulling away from a latched card
        if (tetherLineRef.current) {
          const pullDist = Math.hypot(px - s.x, py - s.y);
          if (pointerRef.current.inside && latched !== null && pullDist > 12) {
            const tetherOpacity = Math.min(0.65, ((pullDist - 12) / 55) * 0.65);
            tetherLineRef.current.setAttribute('x1', s.x.toFixed(1));
            tetherLineRef.current.setAttribute('y1', s.y.toFixed(1));
            tetherLineRef.current.setAttribute('x2', px.toFixed(1));
            tetherLineRef.current.setAttribute('y2', py.toFixed(1));
            tetherLineRef.current.style.opacity = tetherOpacity.toFixed(2);
          } else {
            tetherLineRef.current.style.opacity = '0';
          }
        }

        // 0.4s dwell timer + smooth SVG ring & radial inner bloom
        if (latched !== null && activeIndexRef.current !== latched) {
          if (dwellStartRef.current === null) {
            dwellStartRef.current = now;
            dwellTriggeredRef.current = false;
          }
          const elapsed = now - dwellStartRef.current;
          const pct = Math.min(1, elapsed / dwellMs);
          if (ringCircleRef.current) {
            ringCircleRef.current.style.strokeDashoffset = `${(MAGNETIC_RING_CIRCUMFERENCE * (1 - pct)).toFixed(2)}`;
          }
          if (innerBloomRef.current) {
            innerBloomRef.current.style.opacity = (pct * 0.22).toFixed(2);
            innerBloomRef.current.style.transform = `scale(${(0.45 + pct * 0.55).toFixed(3)})`;
          }
          reportDwellProgress(pct);

          if (pct >= 1 && !dwellTriggeredRef.current) {
            dwellTriggeredRef.current = true;
            triggerCommitFeedback(latched, cardCenterX, cardCenterY);
            onActivateRef.current(latched);
          }
        } else {
          dwellStartRef.current = null;
          dwellTriggeredRef.current = false;
          if (ringCircleRef.current) {
            ringCircleRef.current.style.strokeDashoffset = `${MAGNETIC_RING_CIRCUMFERENCE}`;
          }
          if (innerBloomRef.current) {
            innerBloomRef.current.style.opacity = '0';
            innerBloomRef.current.style.transform = 'scale(0.45)';
          }
        }
      }

      // Stop rAF automatically once pointer leaves the arena and all springs settle (0% idle CPU)
      if (pointerRef.current.inside || hasCardMotion) {
        rafIdRef.current = requestAnimationFrame(tick);
      } else {
        lastFrameTimeRef.current = 0;
        if (cursorElRef.current) {
          cursorElRef.current.style.willChange = '';
        }
      }
    };

    const startLoop = () => {
      if (rafIdRef.current === null) {
        lastFrameTimeRef.current = 0;
        rafIdRef.current = requestAnimationFrame(tick);
      }
    };
    startLoopRef.current = startLoop;

    window.addEventListener('resize', markRectsDirty, { passive: true });
    window.addEventListener('scroll', markRectsDirty, { passive: true });
    const cardsSnapshot = cardRefs.current;
    const cursorSnapshot = cursorElRef.current;
    return () => {
      window.removeEventListener('resize', markRectsDirty);
      window.removeEventListener('scroll', markRectsDirty);
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      startLoopRef.current = () => {};
      if (cursorSnapshot) {
        cursorSnapshot.style.willChange = '';
      }
      cardsSnapshot.forEach((el) => {
        if (el) el.style.transform = '';
      });
    };
  }, [breakawayMarginPx, dwellMs, isMagneticEnabled]);

  const handleArenaPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      lastPointerTypeRef.current = event.pointerType || 'mouse';
      if (!isMagneticEnabled) return;
      const arena = arenaRef.current;
      if (!arena) return;
      let arenaOrigin = arenaRectRef.current;
      if (!arenaOrigin || !pointerRef.current.inside) {
        const rect = arena.getBoundingClientRect();
        arenaOrigin = { left: rect.left, top: rect.top };
        arenaRectRef.current = arenaOrigin;
      }
      const x = event.clientX - arenaOrigin.left;
      const y = event.clientY - arenaOrigin.top;
      if (!pointerRef.current.inside) {
        springRef.current = { x, y, vx: 0, vy: 0 };
        rectsDirtyRef.current = true;
      }
      pointerRef.current = { x, y, inside: true };
      startLoopRef.current();
    },
    [isMagneticEnabled],
  );

  const handleArenaPointerLeave = useCallback(() => {
    pointerRef.current.inside = false;
    latchedIdxRef.current = null;
    dwellStartRef.current = null;
    lastReportedDwellRef.current = 0;
    setLatchedIndex(null);
    setDwellProgress(0);
    if (tetherLineRef.current) {
      tetherLineRef.current.style.opacity = '0';
    }
    startLoopRef.current();
  }, []);

  const registerCard = useCallback((index: number) => {
    return (el: HTMLButtonElement | null) => {
      cardRefs.current[index] = el;
    };
  }, []);

  const recordPointerType = useCallback((pointerType: string) => {
    lastPointerTypeRef.current = pointerType || 'mouse';
  }, []);

  const shouldIgnoreMouseClick = useCallback(
    (clickDetail: number, cardIndex?: number) => {
      const ignored =
        isMagneticEnabled && clickDetail > 0 && lastPointerTypeRef.current === 'mouse';
      if (ignored && typeof cardIndex === 'number') {
        setRejectedIndex(cardIndex);
        if (soundEnabledRef.current) {
          playSynthesizedTick(audioCtxRef, 'reject');
        }
        if (rejectTimeoutRef.current !== null) window.clearTimeout(rejectTimeoutRef.current);
        rejectTimeoutRef.current = window.setTimeout(() => {
          setRejectedIndex(null);
        }, 260);
      }
      return ignored;
    },
    [isMagneticEnabled],
  );

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        playSynthesizedTick(audioCtxRef, 'latch');
      }
      return next;
    });
  }, []);

  return {
    arenaRef,
    cursorElRef,
    ringCircleRef,
    innerBloomRef,
    tetherLineRef,
    latchedIndex,
    dwellProgress,
    committedIndex,
    rejectedIndex,
    commitRipple,
    soundEnabled,
    isMagneticEnabled,
    registerCard,
    handleArenaPointerMove,
    handleArenaPointerLeave,
    recordPointerType,
    shouldIgnoreMouseClick,
    toggleSound,
  };
}
