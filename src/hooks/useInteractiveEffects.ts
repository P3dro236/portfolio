import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

function isCoarsePointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  return window.matchMedia('(pointer: coarse)').matches;
}

export function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [isVisible, setIsVisible] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const node = ref.current;
    if (!node || isVisible || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const alreadyScrolledPast =
          entry.boundingClientRect && entry.boundingClientRect.bottom <= 0;
        if (entry.isIntersecting || alreadyScrolledPast) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.02, rootMargin: '0px 0px -3% 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible]);

  return { ref, isVisible };
}

export function useMagneticButton<T extends HTMLElement>(strengthPx = 5) {
  const ref = useRef<T | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const pendingRef = useRef<{ dx: number; dy: number } | null>(null);

  useEffect(() => {
    const invalidateRect = () => {
      rectRef.current = null;
    };

    window.addEventListener('scroll', invalidateRect, { passive: true });
    window.addEventListener('resize', invalidateRect, { passive: true });

    return () => {
      window.removeEventListener('scroll', invalidateRect);
      window.removeEventListener('resize', invalidateRect);
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, []);

  const handlePointerEnter = useCallback(() => {
    const node = ref.current;
    if (!node || isCoarsePointer()) return;
    rectRef.current = node.getBoundingClientRect();
    node.style.willChange = 'transform';
  }, []);

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<T>) => {
      const node = ref.current;
      if (!node || isCoarsePointer()) return;

      const rect = rectRef.current ?? node.getBoundingClientRect();
      rectRef.current = rect;
      if (rect.width === 0 || rect.height === 0) return;

      const dx = ((event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * strengthPx;
      const dy = ((event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * strengthPx;
      pendingRef.current = { dx, dy };

      if (rafIdRef.current === null) {
        rafIdRef.current = requestAnimationFrame(() => {
          rafIdRef.current = null;
          const targetNode = ref.current;
          const pending = pendingRef.current;
          if (!targetNode || !pending) return;
          targetNode.style.willChange = 'transform';
          targetNode.style.transform = `translate3d(${pending.dx.toFixed(1)}px, ${pending.dy.toFixed(1)}px, 0)`;
        });
      }
    },
    [strengthPx],
  );

  const handlePointerLeave = useCallback(() => {
    rectRef.current = null;
    pendingRef.current = null;
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    const node = ref.current;
    if (!node) return;
    node.style.transform = '';
    node.style.willChange = '';
  }, []);

  return { ref, handlePointerEnter, handlePointerMove, handlePointerLeave };
}
