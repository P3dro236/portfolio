import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useSmoothScroll } from './useSmoothScroll';

function SmoothScrollHarness() {
  useSmoothScroll();
  return (
    <div>
      <a href="#destino">Ir para destino</a>
      <section id="destino">Destino</section>
    </div>
  );
}

describe('useSmoothScroll', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('preserves native wheel scrolling without calling preventDefault and scrolls anchors smoothly', () => {
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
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

    render(<SmoothScrollHarness />);

    const wheelEvent = new WheelEvent('wheel', { deltaY: 120, cancelable: true });
    window.dispatchEvent(wheelEvent);
    expect(wheelEvent.defaultPrevented).toBe(false);

    fireEvent.click(screen.getByRole('link', { name: 'Ir para destino' }));
    expect(scrollToSpy).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'smooth' }));
  });

  it('keeps smooth anchor scrolling active even when OS prefers-reduced-motion is enabled', () => {
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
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
    fireEvent.click(screen.getByRole('link', { name: 'Ir para destino' }));
    expect(scrollToSpy).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'smooth' }));
  });
});
