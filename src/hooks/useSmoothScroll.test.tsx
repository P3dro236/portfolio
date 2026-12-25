import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSmoothScroll } from './useSmoothScroll';

function SmoothScrollHarness() {
  useSmoothScroll();
  return (
    <div>
      <a href="#destino">Ir para destino</a>
      <div
        data-testid="inner-scroller"
        style={{ overflowY: 'auto', height: '100px' }}
      >
        Conteúdo interno
      </div>
      <section id="destino">Destino</section>
    </div>
  );
}

function stubPointerMatchMedia(options: { fine?: boolean; reducedMotion?: boolean } = {}) {
  const { fine = true, reducedMotion = false } = options;
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches:
        (query === '(pointer: fine)' && fine) ||
        (query === '(prefers-reduced-motion: reduce)' && reducedMotion),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

describe('useSmoothScroll', () => {
  let rafCallbacks: FrameRequestCallback[] = [];
  let nextRafId = 1;

  beforeEach(() => {
    rafCallbacks = [];
    nextRafId = 1;
    document.body.style.overflow = '';

    Object.defineProperty(document.documentElement, 'scrollHeight', {
      configurable: true,
      value: 2400,
    });
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 800,
    });
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      writable: true,
      value: 0,
    });

    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn((cb: FrameRequestCallback) => {
        rafCallbacks.push(cb);
        return nextRafId++;
      }),
    );
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
  });

  afterEach(() => {
    document.body.style.overflow = '';
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('applies inertial wheel scrolling on fine-pointer desktops via rAF', () => {
    stubPointerMatchMedia({ fine: true });
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation((_x, y) => {
      window.scrollY = typeof y === 'number' ? y : 0;
    });

    render(<SmoothScrollHarness />);

    const wheelEvent = new WheelEvent('wheel', {
      deltaY: 120,
      cancelable: true,
    });
    window.dispatchEvent(wheelEvent);

    expect(wheelEvent.defaultPrevented).toBe(true);
    expect(rafCallbacks.length).toBeGreaterThan(0);

    const cb = rafCallbacks.shift();
    cb?.(16);
    expect(scrollToSpy).toHaveBeenCalled();
    const lastCallY = scrollToSpy.mock.calls[0]?.[1] as number;
    expect(lastCallY).toBeGreaterThan(0);
    expect(lastCallY).toBeLessThanOrEqual(120);
  });

  it('preserves native wheel scrolling when modal is open or inside scrollable containers', () => {
    stubPointerMatchMedia({ fine: true });
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    render(<SmoothScrollHarness />);

    // Modal open -> do not intercept
    document.body.style.overflow = 'hidden';
    const modalWheel = new WheelEvent('wheel', { deltaY: 100, cancelable: true });
    window.dispatchEvent(modalWheel);
    expect(modalWheel.defaultPrevented).toBe(false);

    // Scrollable ancestor with room to scroll -> do not intercept
    document.body.style.overflow = '';
    const inner = screen.getByTestId('inner-scroller');
    Object.defineProperty(inner, 'scrollHeight', { configurable: true, value: 400 });
    Object.defineProperty(inner, 'clientHeight', { configurable: true, value: 100 });
    Object.defineProperty(inner, 'scrollTop', { configurable: true, value: 20 });

    const innerWheel = new WheelEvent('wheel', { deltaY: 80, cancelable: true, bubbles: true });
    inner.dispatchEvent(innerWheel);
    expect(innerWheel.defaultPrevented).toBe(false);
  });

  it('animates anchor clicks smoothly and cancels on keydown', () => {
    stubPointerMatchMedia({ fine: true, reducedMotion: false });
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    render(<SmoothScrollHarness />);
    const target = document.getElementById('destino')!;
    vi.spyOn(target, 'getBoundingClientRect').mockReturnValue({
      top: 900,
      bottom: 1100,
      left: 0,
      right: 100,
      width: 100,
      height: 200,
      x: 0,
      y: 900,
      toJSON: () => {},
    });

    fireEvent.click(screen.getByRole('link', { name: 'Ir para destino' }));
    expect(rafCallbacks.length).toBe(1);

    const frame1 = rafCallbacks.shift();
    frame1?.(100);
    const frame2 = rafCallbacks.shift();
    frame2?.(260);
    expect(scrollToSpy).toHaveBeenCalled();

    // User presses PageDown -> cancels remaining animation frame
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown' }));
    expect(window.cancelAnimationFrame).toHaveBeenCalled();
  });

  it('jumps straight to anchors and keeps native wheel scrolling under prefers-reduced-motion', () => {
    stubPointerMatchMedia({ fine: true, reducedMotion: true });
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    render(<SmoothScrollHarness />);
    const target = document.getElementById('destino')!;
    vi.spyOn(target, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 900, 100, 200));

    fireEvent.click(screen.getByRole('link', { name: 'Ir para destino' }));
    expect(rafCallbacks.length).toBe(0);
    expect(scrollToSpy).toHaveBeenCalledTimes(1);

    const wheel = new WheelEvent('wheel', { deltaY: 100, cancelable: true });
    window.dispatchEvent(wheel);
    expect(wheel.defaultPrevented).toBe(false);
  });
});
