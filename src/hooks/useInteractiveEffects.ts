import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

function isReducedMotionOrCoarse(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  return reduced || coarse;
}

export function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof IntersectionObserver === 'undefined') return true;
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  useEffect(() => {
    const node = ref.current;
    if (!node || isVisible || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible]);

  return { ref, isVisible };
}

export function useMagneticButton<T extends HTMLElement>(strengthPx = 5) {
  const ref = useRef<T | null>(null);

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<T>) => {
      const node = ref.current;
      if (!node || isReducedMotionOrCoarse()) return;

      const rect = node.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dx = ((event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * strengthPx;
      const dy = ((event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * strengthPx;
      node.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    },
    [strengthPx],
  );

  const handlePointerLeave = useCallback(() => {
    const node = ref.current;
    if (!node) return;
    node.style.transform = '';
  }, []);

  return { ref, handlePointerMove, handlePointerLeave };
}
