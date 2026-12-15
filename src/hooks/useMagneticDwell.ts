import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

export const MAGNETIC_DWELL_MS = 400;
export const MAGNETIC_BREAKAWAY_PX = 36;
export const MAGNETIC_RING_RADIUS = 19;
export const MAGNETIC_RING_CIRCUMFERENCE = 2 * Math.PI * MAGNETIC_RING_RADIUS;

interface UseMagneticDwellOptions {
  activeIndex: number;
  onActivate: (index: number) => void;
  dwellMs?: number;
  breakawayMarginPx?: number;
}

function isFinePointerWithoutReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  return !reduced && finePointer;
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

  const [latchedIndex, setLatchedIndex] = useState<number | null>(null);
  const [dwellProgress, setDwellProgress] = useState(0);
  const [isMagneticEnabled] = useState(isFinePointerWithoutReducedMotion);

  const pointerRef = useRef({ x: 0, y: 0, inside: false });
  const lastPointerTypeRef = useRef<string>('mouse');
  const smoothPosRef = useRef({ x: 0, y: 0 });
  const latchedIdxRef = useRef<number | null>(null);
  const activeIndexRef = useRef(activeIndex);
  const onActivateRef = useRef(onActivate);
  const dwellStartRef = useRef<number | null>(null);
  const dwellTriggeredRef = useRef(false);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    onActivateRef.current = onActivate;
  }, [onActivate]);

  useEffect(() => {
    if (!isMagneticEnabled) return;

    let rafId = 0;
    let lastTime = 0;

    const tick = (now: number) => {
      if (lastTime === 0) lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const arena = arenaRef.current;
      const cursorEl = cursorElRef.current;

      if (arena && cursorEl) {
        const arenaRect = arena.getBoundingClientRect();
        const px = pointerRef.current.x;
        const py = pointerRef.current.y;
        let targetX = px;
        let targetY = py;

        let directHitIdx: number | null = null;
        if (pointerRef.current.inside) {
          cardRefs.current.forEach((cardEl, idx) => {
            if (!cardEl) return;
            const cr = cardEl.getBoundingClientRect();
            const left = cr.left - arenaRect.left;
            const right = cr.right - arenaRect.left;
            const top = cr.top - arenaRect.top;
            const bottom = cr.bottom - arenaRect.top;
            if (px >= left && px <= right && py >= top && py <= bottom) {
              directHitIdx = idx;
            }
          });
        }

        let latched = latchedIdxRef.current;
        if (!pointerRef.current.inside) {
          latched = null;
        } else if (directHitIdx !== null && directHitIdx !== latched) {
          latched = directHitIdx;
          dwellStartRef.current = null;
          dwellTriggeredRef.current = false;
          setLatchedIndex(latched);
          setDwellProgress(0);
        } else if (latched !== null) {
          const cardEl = cardRefs.current[latched];
          if (cardEl) {
            const cr = cardEl.getBoundingClientRect();
            const left = cr.left - arenaRect.left;
            const right = cr.right - arenaRect.left;
            const top = cr.top - arenaRect.top;
            const bottom = cr.bottom - arenaRect.top;
            const nearestX = Math.max(left, Math.min(px, right));
            const nearestY = Math.max(top, Math.min(py, bottom));
            const distOutside = Math.hypot(px - nearestX, py - nearestY);

            if (distOutside > breakawayMarginPx) {
              latched = null;
              dwellStartRef.current = null;
              dwellTriggeredRef.current = false;
              cardEl.style.transform = '';
              setLatchedIndex(null);
              setDwellProgress(0);
            }
          }
        }
        latchedIdxRef.current = latched;

        cardRefs.current.forEach((cardEl, idx) => {
          if (cardEl && idx !== latched) {
            cardEl.style.transform = '';
          }
        });

        if (pointerRef.current.inside && latched !== null) {
          const cardEl = cardRefs.current[latched];
          if (cardEl) {
            const cr = cardEl.getBoundingClientRect();
            const cardCx = cr.left - arenaRect.left + cr.width * 0.5;
            const cardCy = cr.top - arenaRect.top + cr.height * 0.5;

            const dx = px - cardCx;
            const dy = py - cardCy;
            const stretchDist = Math.hypot(dx, dy);
            const elastic = stretchDist > 0 ? Math.min(14, stretchDist * 0.14) : 0;
            const ux = stretchDist > 0 ? dx / stretchDist : 0;
            const uy = stretchDist > 0 ? dy / stretchDist : 0;

            targetX = cardCx + ux * elastic;
            targetY = cardCy + uy * elastic;

            const cardPull = stretchDist > 0 ? Math.min(6, stretchDist * 0.045) : 0;
            cardEl.style.transform = `translate3d(${(ux * cardPull).toFixed(2)}px, ${(uy * cardPull).toFixed(2)}px, 0)`;
          }
        } else if (pointerRef.current.inside) {
          let closestDist = 90;
          let closestCx = targetX;
          let closestCy = targetY;

          cardRefs.current.forEach((cardEl) => {
            if (!cardEl) return;
            const cr = cardEl.getBoundingClientRect();
            const cx = cr.left - arenaRect.left + cr.width * 0.5;
            const cy = cr.top - arenaRect.top + cr.height * 0.5;
            const nearestX = Math.max(cr.left - arenaRect.left, Math.min(px, cr.right - arenaRect.left));
            const nearestY = Math.max(cr.top - arenaRect.top, Math.min(py, cr.bottom - arenaRect.top));
            const dist = Math.hypot(px - nearestX, py - nearestY);
            if (dist < closestDist) {
              closestDist = dist;
              closestCx = cx;
              closestCy = cy;
            }
          });

          if (closestDist < 90) {
            const factor = (1 - closestDist / 90) * 0.28;
            targetX = px + (closestCx - px) * factor;
            targetY = py + (closestCy - py) * factor;
          }
        }

        const stiffness = latched !== null ? 14 : 11;
        const alpha = 1 - Math.exp(-dt * stiffness);
        smoothPosRef.current.x += (targetX - smoothPosRef.current.x) * alpha;
        smoothPosRef.current.y += (targetY - smoothPosRef.current.y) * alpha;

        const scale = latched !== null ? 1.24 : 1;
        cursorEl.style.opacity = pointerRef.current.inside ? '1' : '0';
        cursorEl.style.transform = `translate3d(${smoothPosRef.current.x.toFixed(1)}px, ${smoothPosRef.current.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale})`;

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
          setDwellProgress(pct);

          if (pct >= 1 && !dwellTriggeredRef.current) {
            dwellTriggeredRef.current = true;
            onActivateRef.current(latched);
          }
        } else {
          dwellStartRef.current = null;
          dwellTriggeredRef.current = false;
          if (ringCircleRef.current) {
            ringCircleRef.current.style.strokeDashoffset = `${MAGNETIC_RING_CIRCUMFERENCE}`;
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    const cardsSnapshot = cardRefs.current;
    return () => {
      cancelAnimationFrame(rafId);
      cardsSnapshot.forEach((el) => {
        if (el) el.style.transform = '';
      });
    };
  }, [breakawayMarginPx, dwellMs, isMagneticEnabled]);

  const handleArenaPointerMove = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    lastPointerTypeRef.current = event.pointerType || 'mouse';
    const arena = arenaRef.current;
    if (!arena) return;
    const rect = arena.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (!pointerRef.current.inside) {
      smoothPosRef.current = { x, y };
    }
    pointerRef.current = { x, y, inside: true };
  }, []);

  const handleArenaPointerLeave = useCallback(() => {
    pointerRef.current.inside = false;
    latchedIdxRef.current = null;
    dwellStartRef.current = null;
    setLatchedIndex(null);
    setDwellProgress(0);
    cardRefs.current.forEach((el) => {
      if (el) el.style.transform = '';
    });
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
    (clickDetail: number) => {
      return isMagneticEnabled && clickDetail > 0 && lastPointerTypeRef.current === 'mouse';
    },
    [isMagneticEnabled],
  );

  return {
    arenaRef,
    cursorElRef,
    ringCircleRef,
    latchedIndex,
    dwellProgress,
    isMagneticEnabled,
    registerCard,
    handleArenaPointerMove,
    handleArenaPointerLeave,
    recordPointerType,
    shouldIgnoreMouseClick,
  };
}
