import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SEND_ANIMATION_MS } from './timeline';
import { useSimulationTimeline } from './useSimulationTimeline';

type ObserverCallback = (entries: IntersectionObserverEntry[]) => void;

describe('useSimulationTimeline', () => {
  let observerCallback: ObserverCallback | null = null;

  beforeEach(() => {
    vi.useFakeTimers();
    observerCallback = null;

    class MockIntersectionObserver {
      constructor(cb: ObserverCallback) {
        observerCallback = cb;
      }
      observe() {}
      disconnect() {}
      unobserve() {}
    }

    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  function triggerIntersect(isIntersecting: boolean) {
    act(() => {
      observerCallback?.([{ isIntersecting } as IntersectionObserverEntry]);
    });
  }

  it('transitions from waiting to prompt_ready on intersect and NEVER auto-sends', () => {
    const el = document.createElement('section');
    const ref = { current: el };
    const { result } = renderHook(() => useSimulationTimeline(ref));

    expect(result.current.snapshot.phase).toBe('waiting');

    triggerIntersect(true);
    expect(result.current.snapshot.phase).toBe('prompt_ready');

    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(result.current.snapshot.phase).toBe('prompt_ready');
    expect(result.current.snapshot.isComposerVisible).toBe(true);
    expect(result.current.snapshot.isBrowserExpanded).toBe(false);
  });

  it('starts timeline with custom prompt on submitPrompt, prevents duplicate runs, and resets cleanly', () => {
    const el = document.createElement('section');
    const ref = { current: el };
    const { result } = renderHook(() => useSimulationTimeline(ref));

    triggerIntersect(true);

    act(() => {
      result.current.submitPrompt('Meu prompt personalizado');
    });
    expect(result.current.snapshot.phase).toBe('prompt_sending');
    expect(result.current.snapshot.submittedPrompt).toBe('Meu prompt personalizado');

    // Duplicate click while sending must be ignored
    act(() => {
      result.current.submitPrompt('Outro prompt');
    });
    expect(result.current.snapshot.submittedPrompt).toBe('Meu prompt personalizado');

    act(() => {
      vi.advanceTimersByTime(SEND_ANIMATION_MS);
    });
    expect(result.current.snapshot.phase).toBe('prompt_sent');
    expect(result.current.snapshot.isComposerVisible).toBe(false);
    expect(result.current.snapshot.isBrowserExpanded).toBe(true);

    act(() => {
      vi.advanceTimersByTime(80000);
    });
    expect(result.current.snapshot.phase).toBe('completed');

    act(() => {
      result.current.resetSimulation();
    });
    expect(result.current.snapshot.phase).toBe('prompt_ready');
    expect(result.current.snapshot.isComposerVisible).toBe(true);
    expect(result.current.snapshot.isBrowserExpanded).toBe(false);
  });

  it('supports pause, step navigation, 2x speed, skipToEnd, and manual-step under prefers-reduced-motion', () => {
    const el = document.createElement('section');
    const ref = { current: el };
    const { result } = renderHook(() => useSimulationTimeline(ref));

    act(() => {
      result.current.submitPrompt();
    });
    act(() => {
      vi.advanceTimersByTime(SEND_ANIMATION_MS);
    });
    expect(result.current.snapshot.stepIndex).toBe(0);

    // Pause and navigate steps manually
    act(() => {
      result.current.togglePause();
    });
    expect(result.current.snapshot.isPaused).toBe(true);

    act(() => {
      result.current.nextStep();
    });
    expect(result.current.snapshot.stepIndex).toBe(1);
    expect(result.current.snapshot.writeRatio).toBe(1);

    act(() => {
      result.current.prevStep();
    });
    expect(result.current.snapshot.stepIndex).toBe(0);

    // Toggle 2x speed and skipToEnd
    act(() => {
      result.current.toggleSpeed();
    });
    expect(result.current.snapshot.speed).toBe(2);

    act(() => {
      result.current.skipToEnd();
    });
    expect(result.current.snapshot.phase).toBe('completed');
    expect(result.current.snapshot.activeFileHint).toBe('atelier-kova/DELIVERY_SUMMARY.md');

    // Reset and test prefers-reduced-motion: reduce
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

    act(() => {
      result.current.resetSimulation();
    });
    act(() => {
      result.current.submitPrompt();
    });
    act(() => {
      vi.advanceTimersByTime(150);
    });

    expect(result.current.snapshot.reducedMotion).toBe(true);
    expect(result.current.snapshot.isPaused).toBe(true);
    expect(result.current.snapshot.writeRatio).toBe(1);
    expect(result.current.snapshot.stepIndex).toBe(0);

    // Must not auto-advance under reduced motion
    act(() => {
      vi.advanceTimersByTime(15000);
    });
    expect(result.current.snapshot.stepIndex).toBe(0);
  });

  it('preserves remaining hold time when paused and resumed during reading pause', () => {
    const el = document.createElement('section');
    const ref = { current: el };
    const { result } = renderHook(() => useSimulationTimeline(ref));

    act(() => {
      result.current.submitPrompt();
    });
    act(() => {
      vi.advanceTimersByTime(SEND_ANIMATION_MS);
    });
    expect(result.current.snapshot.stepIndex).toBe(0);

    // Step 0 has writeMs=1400, durationMs=3200 (1800ms hold). Advance past writeMs + 1000ms of hold.
    act(() => {
      vi.advanceTimersByTime(1400);
    });
    expect(result.current.snapshot.writeRatio).toBe(1);
    expect(result.current.snapshot.stepIndex).toBe(0);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.snapshot.stepIndex).toBe(0);

    // Pause for 5s and resume: only ~800ms of hold should remain (not a fresh 1800ms!)
    act(() => {
      result.current.togglePause();
    });
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current.snapshot.stepIndex).toBe(0);

    act(() => {
      result.current.togglePause();
    });
    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(result.current.snapshot.stepIndex).toBe(1);
  });
});
