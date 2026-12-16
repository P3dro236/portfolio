import { useEffect, useRef } from 'react';

function supportsScrollTimeline(): boolean {
  return (
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('animation-timeline', 'scroll(root block)')
  );
}

export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement | null>(null);
  const useNativeTimeline = supportsScrollTimeline();

  useEffect(() => {
    if (useNativeTimeline) return;

    const doc = document.documentElement;
    let maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    let currentRatio = Math.min(1, Math.max(0, (window.scrollY || doc.scrollTop) / maxScroll));
    let targetRatio = currentRatio;
    let rafId: number | null = null;
    let lastTime = 0;

    const applyRatio = (ratio: number) => {
      const bar = barRef.current;
      if (!bar) return;
      bar.style.transform = `scale3d(${ratio.toFixed(4)}, 1, 1)`;
    };

    const tick = (now: number) => {
      rafId = null;
      if (lastTime === 0) lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const diff = targetRatio - currentRatio;
      if (Math.abs(diff) < 0.0005) {
        currentRatio = targetRatio;
        applyRatio(currentRatio);
        lastTime = 0;
        return;
      }

      const alpha = 1 - Math.exp(-dt * 22);
      currentRatio += diff * alpha;
      applyRatio(currentRatio);
      rafId = requestAnimationFrame(tick);
    };

    const updateTarget = () => {
      const scrollTop = window.scrollY || doc.scrollTop;
      targetRatio = Math.min(1, Math.max(0, scrollTop / maxScroll));
      if (rafId === null) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    const refreshMaxScroll = () => {
      maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      updateTarget();
    };

    applyRatio(currentRatio);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(refreshMaxScroll);
      resizeObserver.observe(doc);
    }

    window.addEventListener('scroll', updateTarget, { passive: true });
    window.addEventListener('resize', refreshMaxScroll, { passive: true });

    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', updateTarget);
      window.removeEventListener('resize', refreshMaxScroll);
    };
  }, [useNativeTimeline]);

  return (
    <div
      aria-hidden="true"
      data-testid="scroll-progress-bar"
      data-mode={useNativeTimeline ? 'css-timeline' : 'raf-fallback'}
      className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[3px] bg-[var(--border-hairline)]/30"
    >
      <div
        ref={barRef}
        data-testid="scroll-progress-fill"
        className="scroll-progress-fill h-full origin-left bg-gradient-to-r from-[var(--accent)]/80 via-[var(--accent)] to-[#f08b63]"
        style={useNativeTimeline ? undefined : { transform: 'scale3d(0, 1, 1)' }}
      />
    </div>
  );
}
