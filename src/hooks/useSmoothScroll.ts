import { useEffect } from 'react';

function isEligibleForSmoothScroll(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  return !reduced && finePointer;
}

function hasScrollableAncestor(target: EventTarget | null, deltaY: number): boolean {
  let node = target instanceof Element ? target : null;
  while (node && node !== document.body && node !== document.documentElement) {
    if (node.getAttribute('role') === 'dialog') {
      return true;
    }

    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    if (overflowY === 'auto' || overflowY === 'scroll') {
      const canScrollDown = deltaY > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1;
      const canScrollUp = deltaY < 0 && node.scrollTop > 1;
      if (canScrollDown || canScrollUp) {
        return true;
      }
    }

    node = node.parentElement;
  }
  return false;
}

function normalizeWheelDelta(event: WheelEvent): number {
  if (event.deltaMode === 1) {
    return event.deltaY * 32;
  }
  if (event.deltaMode === 2) {
    return event.deltaY * window.innerHeight;
  }
  return event.deltaY;
}

export function useSmoothScroll(): void {
  useEffect(() => {
    if (!isEligibleForSmoothScroll()) {
      return;
    }

    const root = document.documentElement;
    root.dataset.smoothScroll = 'active';

    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let rafId: number | null = null;
    let lastTime = 0;

    const getMaxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const clamp = (value: number) => Math.min(getMaxScroll(), Math.max(0, value));

    const stopAnimation = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTime = 0;
    };

    const tick = (now: number) => {
      if (lastTime === 0) {
        lastTime = now;
      }
      const dtSeconds = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const alpha = 1 - Math.exp(-dtSeconds * 7.5);
      currentY += (targetY - currentY) * alpha;

      if (Math.abs(targetY - currentY) < 0.5) {
        window.scrollTo(0, targetY);
        currentY = targetY;
        stopAnimation();
        return;
      }

      window.scrollTo(0, currentY);
      rafId = requestAnimationFrame(tick);
    };

    const startAnimation = () => {
      if (rafId === null) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    const handleWheel = (event: WheelEvent) => {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        document.body.style.overflow === 'hidden' ||
        hasScrollableAncestor(event.target, event.deltaY)
      ) {
        return;
      }

      const normalized = normalizeWheelDelta(event);
      if (normalized === 0) return;

      event.preventDefault();

      if (rafId === null) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }

      targetY = clamp(targetY + normalized * 0.72);
      startAnimation();
    };

    const handleScroll = () => {
      if (rafId === null) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
    };

    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const anchor = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;

      const targetEl = document.getElementById(href.slice(1));
      if (!targetEl) return;

      event.preventDefault();
      stopAnimation();

      currentY = window.scrollY;
      const rect = targetEl.getBoundingClientRect();
      targetY = clamp(window.scrollY + rect.top - 64);

      try {
        window.history.replaceState(null, '', href);
      } catch {
        // Ignore history restriction if any
      }

      startAnimation();
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('click', handleClick);

    return () => {
      stopAnimation();
      delete root.dataset.smoothScroll;
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('click', handleClick);
    };
  }, []);
}
