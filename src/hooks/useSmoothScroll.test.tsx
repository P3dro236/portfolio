import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useSmoothScroll } from './useSmoothScroll';

function SmoothScrollHarness() {
  useSmoothScroll();
  return null;
}

describe('useSmoothScroll', () => {
  afterEach(() => {
    delete document.documentElement.dataset.smoothScroll;
    vi.restoreAllMocks();
  });

  it('activates smooth scroll on fine pointer when reduced motion is disabled and cleans up on unmount', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: query === '(pointer: fine)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    );

    const { unmount } = render(<SmoothScrollHarness />);
    expect(document.documentElement.dataset.smoothScroll).toBe('active');

    unmount();
    expect(document.documentElement.dataset.smoothScroll).toBeUndefined();
  });

  it('does not activate smooth scroll when prefers-reduced-motion is enabled', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)' || query === '(pointer: fine)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    );

    render(<SmoothScrollHarness />);
    expect(document.documentElement.dataset.smoothScroll).toBeUndefined();
  });
});
