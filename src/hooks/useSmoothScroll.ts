import { useEffect } from 'react';
import { prefersReducedMotion } from '../utils/viewport';

const STICKY_HEADER_OFFSET = 64;
const SCROLL_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' ',
]);

function isFinePointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(pointer: fine)').matches;
}

function getMaxScroll(): number {
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

function normalizeWheelDelta(event: WheelEvent): number {
  if (event.deltaMode === 1) return event.deltaY * 36;
  if (event.deltaMode === 2) return event.deltaY * window.innerHeight * 0.85;
  return event.deltaY;
}

function hasScrollableAncestor(target: EventTarget | null, deltaY: number): boolean {
  let node = target instanceof Element ? target : null;
  while (node && node !== document.body && node !== document.documentElement) {
    const tag = node.tagName;
    if (tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'IFRAME') {
      return true;
    }

    if (node.scrollHeight > node.clientHeight + 1) {
      const overflowY = window.getComputedStyle(node).overflowY;
      if (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') {
        const atTop = node.scrollTop <= 0;
        const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 1;
        if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atBottom)) {
          return true;
        }
      }
    }
    node = node.parentElement;
  }
  return false;
}

interface SmoothScrollController {
  scrollTo: (destY: number, durationMs?: number) => void;
  cancel: () => void;
}

let activeController: SmoothScrollController | null = null;

/**
 * Programmatically scrolls to a vertical offset using the active smooth-scroll
 * controller so wheel, hash anchors, and showcase camera motion share ONE rAF loop.
 */
export function smoothScrollTo(rawTargetY: number, durationMs?: number): void {
  if (typeof window === 'undefined') return;
  const clampedY = Math.min(getMaxScroll(), Math.max(0, rawTargetY));
  if (activeController) {
    activeController.scrollTo(clampedY, durationMs);
    return;
  }
  if (typeof window.scrollTo === 'function') {
    window.scrollTo({ top: clampedY, behavior: 'auto' });
  }
}

export function cancelSmoothScroll(): void {
  activeController?.cancel();
}

/**
 * Provides silky inertial wheel scrolling on fine-pointer desktops (zero layout reads
 * during wheel frames via cached maxScroll) and interruptible quintic ease-out
 * scrolling for in-page hash anchors. With prefers-reduced-motion the wheel stays native
 * and anchors jump straight to their target.
 */
export function useSmoothScroll(): void {
  useEffect(() => {
    const doc = document.documentElement;
    let cachedMaxScroll = getMaxScroll();

    let wheelRafId: number | null = null;
    let anchorRafId: number | null = null;
    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let lastWrittenY = window.scrollY;
    let lastWheelTime = 0;

    const refreshMaxScroll = () => {
      cachedMaxScroll = getMaxScroll();
      if (targetY > cachedMaxScroll) {
        targetY = cachedMaxScroll;
      }
    };

    const cancelAnchorScroll = () => {
      if (anchorRafId !== null) {
        cancelAnimationFrame(anchorRafId);
        anchorRafId = null;
      }
    };

    const cancelWheelScroll = () => {
      if (wheelRafId !== null) {
        cancelAnimationFrame(wheelRafId);
        wheelRafId = null;
      }
      lastWheelTime = 0;
      const y = window.scrollY;
      currentY = y;
      targetY = y;
      lastWrittenY = y;
    };

    const cancelAllScrolls = () => {
      cancelAnchorScroll();
      cancelWheelScroll();
    };

    const tickWheel = (now: number) => {
      wheelRafId = null;

      // Stop cleanly if the user dragged the scrollbar or jumped via another mechanism
      if (Math.abs(window.scrollY - lastWrittenY) > 2) {
        cancelWheelScroll();
        return;
      }

      if (lastWheelTime === 0) lastWheelTime = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastWheelTime) / 1000));
      lastWheelTime = now;

      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.35) {
        const finalY = Math.round(targetY);
        lastWrittenY = finalY;
        currentY = finalY;
        window.scrollTo(0, finalY);
        lastWheelTime = 0;
        return;
      }

      const alpha = 1 - Math.exp(-dt * 14.5);
      currentY += diff * alpha;
      lastWrittenY = currentY;
      window.scrollTo(0, currentY);
      wheelRafId = requestAnimationFrame(tickWheel);
    };

    const handleWheel = (event: WheelEvent) => {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        !isFinePointer() ||
        prefersReducedMotion() ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        document.body.style.overflow === 'hidden'
      ) {
        return;
      }

      const delta = normalizeWheelDelta(event);
      if (delta === 0) {
        return;
      }
      if (hasScrollableAncestor(event.target, delta)) {
        cancelAnchorScroll();
        return;
      }

      event.preventDefault();
      cancelAnchorScroll();

      if (wheelRafId === null) {
        const y = window.scrollY;
        currentY = y;
        targetY = y;
        lastWrittenY = y;
        lastWheelTime = 0;
        cachedMaxScroll = getMaxScroll();
      }

      targetY = Math.min(cachedMaxScroll, Math.max(0, targetY + delta));

      if (wheelRafId === null) {
        wheelRafId = requestAnimationFrame(tickWheel);
      }
    };

    const animateTo = (rawDestY: number, customDurationMs?: number) => {
      cancelAllScrolls();
      cachedMaxScroll = getMaxScroll();
      const startY = window.scrollY;
      const destY = Math.min(cachedMaxScroll, Math.max(0, rawDestY));
      const distance = destY - startY;

      if (Math.abs(distance) < 1 || prefersReducedMotion()) {
        window.scrollTo(0, destY);
        currentY = destY;
        targetY = destY;
        lastWrittenY = destY;
        return;
      }

      const duration =
        customDurationMs ?? Math.min(540, Math.max(320, 260 + Math.abs(distance) * 0.14));
      let startTime = 0;

      const tickAnchor = (now: number) => {
        anchorRafId = null;
        if (startTime === 0) startTime = now;
        const elapsed = Math.max(0, now - startTime);
        const progress = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - progress, 5);
        const nextY = startY + distance * eased;
        window.scrollTo(0, progress >= 1 ? destY : nextY);

        if (progress < 1) {
          anchorRafId = requestAnimationFrame(tickAnchor);
        } else {
          currentY = destY;
          targetY = destY;
          lastWrittenY = destY;
        }
      };

      anchorRafId = requestAnimationFrame(tickAnchor);
    };

    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;

      const targetEl = document.getElementById(href.slice(1));
      if (!targetEl) return;

      event.preventDefault();

      cachedMaxScroll = getMaxScroll();
      const destY = Math.min(
        cachedMaxScroll,
        Math.max(0, window.scrollY + targetEl.getBoundingClientRect().top - STICKY_HEADER_OFFSET),
      );

      try {
        window.history.pushState(null, '', href);
      } catch {
        // Ignore history restriction if any
      }

      animateTo(destY);

      if (!targetEl.hasAttribute('tabindex')) {
        targetEl.setAttribute('tabindex', '-1');
      }
      targetEl.focus({ preventScroll: true });
    };

    const handleTouchStart = () => {
      cancelAllScrolls();
    };

    const handlePointerDown = () => {
      cancelAnchorScroll();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (SCROLL_KEYS.has(event.key)) {
        cancelAllScrolls();
      }
    };

    const controller: SmoothScrollController = {
      scrollTo: animateTo,
      cancel: cancelAllScrolls,
    };
    activeController = controller;

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(refreshMaxScroll);
      resizeObserver.observe(doc);
    }

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('resize', refreshMaxScroll, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('keydown', handleKeyDown, { passive: true });
    document.addEventListener('click', handleClick);

    return () => {
      if (activeController === controller) {
        activeController = null;
      }
      cancelAllScrolls();
      resizeObserver?.disconnect();
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('resize', refreshMaxScroll);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('click', handleClick);
    };
  }, []);
}
