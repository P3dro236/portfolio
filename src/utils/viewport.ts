export const MOBILE_COMPACT_BAR_QUERY =
  '(max-width: 639px), (orientation: landscape) and (max-height: 500px) and (max-width: 1023px)';

export function isMobileCompactBar(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(MOBILE_COMPACT_BAR_QUERY).matches;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function scrollChipIntoView(track: HTMLElement | null, chip: HTMLElement | null): void {
  if (!track || !chip || !isMobileCompactBar() || typeof track.scrollTo !== 'function') {
    return;
  }
  const trackRect = track.getBoundingClientRect();
  const chipRect = chip.getBoundingClientRect();
  const targetLeft =
    track.scrollLeft + (chipRect.left - trackRect.left) - (trackRect.width - chipRect.width) / 2;

  track.scrollTo({
    left: Math.max(0, targetLeft),
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  });
}

export function alignContentBelowStickyBar(bar: HTMLElement | null, content: HTMLElement | null): void {
  if (!bar || !content || !isMobileCompactBar()) {
    return;
  }
  const barRect = bar.getBoundingClientRect();
  const stickyTop = parseFloat(window.getComputedStyle(bar).top) || 0;
  const stuckBottom = Math.max(barRect.bottom, stickyTop + barRect.height);
  const contentTop = content.getBoundingClientRect().top;

  if (contentTop < stuckBottom + 4) {
    const targetY = Math.max(0, window.scrollY + contentTop - stuckBottom - 8);
    window.scrollTo({
      top: targetY,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }
}
