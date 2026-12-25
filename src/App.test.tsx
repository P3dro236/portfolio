import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { SEND_ANIMATION_MS } from './simulation/timeline';

describe('App integration flow', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    class MockIntersectionObserver {
      observe() {}
      disconnect() {}
      unobserve() {}
    }
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    vi.stubGlobal('scrollTo', vi.fn());
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('renders sections in the 7-part narrative order with AI demo positioned mid-page and functional', () => {
    const { container } = render(<App />);

    const sectionIds = Array.from(container.querySelectorAll('main > section')).map((s) => s.id);
    expect(sectionIds).toEqual([
      'inicio',
      'sobre',
      'competencias',
      'projetos',
      'demo-stage',
      'experiencia',
      'contato',
    ]);

    expect(screen.getByTestId('floating-prompt-box')).toBeInTheDocument();
    expect(screen.queryByTestId('expanded-workbench')).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('prompt-send-button'));

    act(() => {
      vi.advanceTimersByTime(SEND_ANIMATION_MS);
    });

    expect(screen.queryByTestId('floating-prompt-box')).not.toBeInTheDocument();
    expect(screen.getByTestId('expanded-workbench')).toBeInTheDocument();
    expect(screen.getByTestId('simulated-site-blank')).toBeInTheDocument();
    expect(screen.getByTestId('agent-workspace-panel')).toBeInTheDocument();

    // Playback controls & mobile tabs are rendered and interactive (speed fixed at 3x, no toggle)
    expect(screen.getByTestId('demo-play-pause')).toBeInTheDocument();
    expect(screen.getByTestId('demo-prev-step')).toBeInTheDocument();
    expect(screen.getByTestId('demo-next-step')).toBeInTheDocument();
    expect(screen.queryByTestId('demo-speed-toggle')).not.toBeInTheDocument();
    expect(screen.getByTestId('expanded-workbench')).toHaveAttribute('data-layout-mode', 'split');

    const siteTab = screen.getByTestId('demo-mobile-tab-site');
    const docsTab = screen.getByTestId('demo-mobile-tab-docs');
    expect(siteTab).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(docsTab);
    expect(docsTab).toHaveAttribute('aria-selected', 'true');

    act(() => {
      vi.advanceTimersByTime(35000);
    });

    expect(screen.getByTestId('expanded-workbench')).toHaveAttribute('data-layout-mode', 'showcase');
    expect(screen.queryByTestId('demo-mobile-tab-site')).not.toBeInTheDocument();

    const restartBtn = screen.getByTestId('restart-simulation-button');
    expect(restartBtn).toBeInTheDocument();

    fireEvent.click(restartBtn);
    expect(screen.getByTestId('floating-prompt-box')).toBeInTheDocument();
    expect(screen.queryByTestId('expanded-workbench')).not.toBeInTheDocument();
  });

  it('completes the entire 24-step simulation at default 3x speed and enters showcase layout', () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('prompt-send-button'));

    act(() => {
      vi.advanceTimersByTime(SEND_ANIMATION_MS);
    });

    // Advance step-by-step at default 3x speed across the full ~79s simulated timeline (~26.5s wall time)
    for (let elapsed = 0; elapsed < 32000; elapsed += 250) {
      act(() => {
        vi.advanceTimersByTime(250);
      });
    }

    expect(screen.getByTestId('expanded-workbench')).toHaveAttribute('data-layout-mode', 'showcase');
    expect(screen.getByTestId('demo-browser-stage')).toBeInTheDocument();
    expect(screen.getByTestId('demo-docs-stage')).toBeInTheDocument();
    expect(screen.getByTestId('workspace-document-body')).toHaveTextContent(
      'Resumo Executivo da Entrega',
    );
    expect(screen.getByTestId('demo-play-pause')).toBeDisabled();
    expect(screen.getByTestId('demo-skip-end')).toBeDisabled();
  });

  it('runs FLIP + clip-path Web Animations on completion, cancels on prevStep, and keeps animations active under OS reduced motion', () => {
    const cancelSpy = vi.fn();
    const animateSpy = vi.fn(() => ({ cancel: cancelSpy }) as unknown as Animation);
    const originalAnimate = Element.prototype.animate;
    Object.defineProperty(Element.prototype, 'animate', {
      configurable: true,
      writable: true,
      value: animateSpy,
    });

    try {
      const { unmount } = render(<App />);
      fireEvent.click(screen.getByTestId('prompt-send-button'));
      act(() => {
        vi.advanceTimersByTime(SEND_ANIMATION_MS);
      });

      const browserStage = screen.getByTestId('demo-browser-stage');
      const docsStage = screen.getByTestId('demo-docs-stage');

      // Mock split-mode rects before completion, then full-vw stacked showcase rects after completion
      const workbench = screen.getByTestId('expanded-workbench');
      const isShowcaseLayout = () => workbench.getAttribute('data-layout-mode') === 'showcase';
      vi.spyOn(browserStage, 'getBoundingClientRect').mockImplementation(
        () =>
          (isShowcaseLayout()
            ? { left: 32, top: 180, width: 1376, height: 816, right: 1408, bottom: 996, x: 32, y: 180, toJSON: () => {} }
            : { left: 24, top: 180, width: 690, height: 616, right: 714, bottom: 796, x: 24, y: 180, toJSON: () => {} }) as DOMRect,
      );
      vi.spyOn(docsStage, 'getBoundingClientRect').mockImplementation(
        () =>
          (isShowcaseLayout()
            ? { left: 32, top: 1012, width: 1376, height: 648, right: 1408, bottom: 1660, x: 32, y: 1012, toJSON: () => {} }
            : { left: 726, top: 180, width: 666, height: 616, right: 1392, bottom: 796, x: 726, y: 180, toJSON: () => {} }) as DOMRect,
      );

      // Trigger skipToEnd: capturePreCompleteRects reads split rects, then layout flips to showcase
      fireEvent.click(screen.getByTestId('demo-skip-end'));

      expect(screen.getByTestId('expanded-workbench')).toHaveAttribute('data-layout-mode', 'showcase');
      expect(animateSpy).toHaveBeenCalledTimes(2);
      expect(browserStage.className).toContain('origin-top-left');
      expect(docsStage.className).toContain('origin-top-left');
      expect(screen.getByTestId('demo-docs-dock-cue')).toBeInTheDocument();

      // Verify both browser and docs animations anchor cleanly at frame 0 (scale(1) + exact clipPath insets)
      const [browserFrames] = animateSpy.mock.calls[0] as unknown as [Keyframe[]];
      const [docsFrames] = animateSpy.mock.calls[1] as unknown as [Keyframe[]];
      expect(String(browserFrames[0].clipPath)).toContain('inset(0px 686.0px 200.0px 0px round 0.75rem)');
      expect(String(browserFrames[0].transform)).toContain('scale(1)');
      expect(String(docsFrames[0].clipPath)).toContain('inset(0px 710.0px 32.0px 0px round 0.75rem)');
      expect(String(docsFrames[0].transform)).toContain('scale(1)');

      // Clicking prevStep cancels active animations, clears will-change, and restores split layout + mobile tabs
      fireEvent.click(screen.getByTestId('demo-prev-step'));
      expect(cancelSpy).toHaveBeenCalled();
      expect(browserStage.style.willChange).toBe('');
      expect(docsStage.style.willChange).toBe('');
      expect(screen.getByTestId('expanded-workbench')).toHaveAttribute('data-layout-mode', 'split');
      expect(screen.getByTestId('demo-mobile-tab-site')).toBeInTheDocument();

      // Re-entering showcase and clicking "Ver documentos abaixo" independently cancels in-flight FLIP transforms
      cancelSpy.mockClear();
      fireEvent.click(screen.getByTestId('demo-next-step'));
      expect(screen.getByTestId('expanded-workbench')).toHaveAttribute('data-layout-mode', 'showcase');
      fireEvent.click(screen.getByRole('button', { name: /Ver documentos abaixo/i }));
      expect(cancelSpy).toHaveBeenCalled();
      expect(browserStage.style.willChange).toBe('');
      expect(docsStage.style.willChange).toBe('');

      // Inline embedded preview stays inert so keyboard focus never enters hidden overflow
      const inlineSiteContent = browserStage.querySelector('[data-testid="simulated-site-content"]');
      expect(inlineSiteContent?.parentElement?.hasAttribute('inert')).toBe(true);

      // Clicking the inline mock opens the fullscreen Atelier Kova modal without duplicate DOM IDs
      fireEvent.click(screen.getByTestId('demo-browser-stage-open'));
      const dialog = screen.getByTestId('demo-fullscreen-dialog');
      expect(dialog).toBeInTheDocument();
      expect(screen.getByTestId('demo-fullscreen-scroll-area')).toBeInTheDocument();
      expect(document.body.style.overflow).toBe('hidden');

      const allIds = Array.from(document.querySelectorAll('[id]')).map((el) => el.id);
      expect(new Set(allIds).size).toBe(allIds.length);
      const modalNameLabel = dialog.querySelector('label[for]');
      expect(modalNameLabel).not.toBeNull();
      const targetInput = document.getElementById(modalNameLabel!.getAttribute('for')!);
      expect(dialog.contains(targetInput)).toBe(true);

      // Pressing Escape closes the modal cleanly and restores page scroll lock
      fireEvent.keyDown(document, { key: 'Escape' });
      act(() => {
        vi.advanceTimersByTime(300);
      });
      expect(screen.queryByTestId('demo-fullscreen-dialog')).not.toBeInTheDocument();
      expect(document.body.style.overflow).toBe('');

      // Opening via toolbar button and triggering browser Back (popstate) also closes cleanly
      fireEvent.click(screen.getByTestId('demo-browser-fullscreen-trigger'));
      expect(screen.getByTestId('demo-fullscreen-dialog')).toBeInTheDocument();
      fireEvent(window, new PopStateEvent('popstate'));
      act(() => {
        vi.advanceTimersByTime(300);
      });
      expect(screen.queryByTestId('demo-fullscreen-dialog')).not.toBeInTheDocument();
      expect(document.body.style.overflow).toBe('');

      unmount();

      // With OS prefers-reduced-motion: reduce, the showcase opens without the camera animation
      animateSpy.mockClear();
      vi.stubGlobal('matchMedia', (query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }));

      render(<App />);
      fireEvent.click(screen.getByTestId('prompt-send-button'));
      act(() => {
        vi.advanceTimersByTime(SEND_ANIMATION_MS);
      });
      fireEvent.click(screen.getByTestId('demo-skip-end'));
      expect(screen.getByTestId('expanded-workbench')).toHaveAttribute('data-layout-mode', 'showcase');
      expect(animateSpy).not.toHaveBeenCalled();
    } finally {
      Object.defineProperty(Element.prototype, 'animate', {
        configurable: true,
        writable: true,
        value: originalAnimate,
      });
    }
  });
});
