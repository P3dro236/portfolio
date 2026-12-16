import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ScrollProgressBar } from './ScrollProgressBar';

describe('ScrollProgressBar', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('uses native CSS scroll-driven timeline mode when supported with zero JS scroll listeners', () => {
    vi.stubGlobal('CSS', {
      supports: vi.fn((prop: string, val: string) => prop === 'animation-timeline' && val === 'scroll(root block)'),
    });
    const addSpy = vi.spyOn(window, 'addEventListener');

    render(<ScrollProgressBar />);

    expect(screen.getByTestId('scroll-progress-bar')).toHaveAttribute('data-mode', 'css-timeline');
    expect(screen.getByTestId('scroll-progress-fill')).toHaveClass('scroll-progress-fill');
    expect(addSpy).not.toHaveBeenCalledWith('scroll', expect.any(Function), expect.anything());
  });

  it('falls back to cached-height rAF interpolation when CSS animation-timeline is unsupported', () => {
    vi.stubGlobal('CSS', {
      supports: vi.fn(() => false),
    });

    let rafQueue: FrameRequestCallback[] = [];
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn((cb: FrameRequestCallback) => {
        rafQueue.push(cb);
        return rafQueue.length;
      }),
    );
    vi.stubGlobal('cancelAnimationFrame', vi.fn());

    Object.defineProperty(document.documentElement, 'scrollHeight', {
      configurable: true,
      value: 2000,
    });
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 1000,
    });
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      writable: true,
      value: 0,
    });

    render(<ScrollProgressBar />);

    expect(screen.getByTestId('scroll-progress-bar')).toHaveAttribute('data-mode', 'raf-fallback');
    const fill = screen.getByTestId('scroll-progress-fill');
    expect(fill.style.transform).toBe('scale3d(0.0000, 1, 1)');

    window.scrollY = 500;
    window.dispatchEvent(new Event('scroll'));
    expect(rafQueue.length).toBeGreaterThan(0);

    // Step rAF several frames until settled near 0.5
    for (let i = 0; i < 15 && rafQueue.length > 0; i += 1) {
      const cb = rafQueue.shift();
      cb?.((i + 1) * 32);
    }

    expect(fill.style.transform).toContain('scale3d(0.5');
    rafQueue = [];
  });
});
