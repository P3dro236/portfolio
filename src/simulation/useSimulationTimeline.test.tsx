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

  it('supports pause, step navigation, default 3x speed, skipToEnd, and stays animated even under OS reduced motion', () => {
    const el = document.createElement('section');
    const ref = { current: el };
    const onBeforeComplete = vi.fn();
    const { result } = renderHook(() => useSimulationTimeline(ref, onBeforeComplete));

    expect(result.current.snapshot.speed).toBe(3);

    act(() => {
      result.current.submitPrompt();
    });
    act(() => {
      vi.advanceTimersByTime(SEND_ANIMATION_MS);
    });
    expect(result.current.snapshot.stepIndex).toBe(0);
    expect(result.current.snapshot.speed).toBe(3);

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

    // skipToEnd invokes onBeforeComplete and completes immediately
    act(() => {
      result.current.skipToEnd();
    });
    expect(onBeforeComplete).toHaveBeenCalledTimes(1);
    expect(result.current.snapshot.phase).toBe('completed');
    expect(result.current.snapshot.activeFileHint).toBe('atelier-kova/DELIVERY_SUMMARY.md');

    // Reset and verify OS prefers-reduced-motion: reduce does NOT disable auto-play or progressive typing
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
      vi.advanceTimersByTime(SEND_ANIMATION_MS);
    });

    expect(result.current.snapshot.isPaused).toBe(false);
    expect(result.current.snapshot.writeRatio).toBeLessThan(1);
    expect(result.current.snapshot.stepIndex).toBe(0);

    // Must continue auto-advancing at 3x speed regardless of OS reduced-motion setting
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.snapshot.stepIndex).toBeGreaterThan(0);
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

    // Step 0 has writeMs=1400, durationMs=3200. At 3x speed:
    // ~540ms wall time finishes writing (1620ms simulated), leaving ~527ms wall hold.
    act(() => {
      vi.advanceTimersByTime(540);
    });
    expect(result.current.snapshot.writeRatio).toBe(1);
    expect(result.current.snapshot.stepIndex).toBe(0);

    // Advance 300ms into hold (~227ms remaining)
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(result.current.snapshot.stepIndex).toBe(0);

    // Pause for 5s and resume: only ~227ms of hold should remain (not a fresh ~527ms!)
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
      vi.advanceTimersByTime(280);
    });
    expect(result.current.snapshot.stepIndex).toBe(1);
  });

  it('invokes onBeforeComplete accurately for skipToEnd guards, manual nextStep, and natural completion', () => {
    const el = document.createElement('section');
    const ref = { current: el };
    const onBeforeComplete = vi.fn();
    const { result } = renderHook(() => useSimulationTimeline(ref, onBeforeComplete));

    // Calling skipToEnd before submit must NOT invoke onBeforeComplete
    act(() => {
      result.current.skipToEnd();
    });
    expect(onBeforeComplete).not.toHaveBeenCalled();

    // Start and complete naturally at 3x speed
    act(() => {
      result.current.submitPrompt();
    });
    act(() => {
      vi.advanceTimersByTime(SEND_ANIMATION_MS);
    });
    for (let elapsed = 0; elapsed < 32000; elapsed += 200) {
      act(() => {
        vi.advanceTimersByTime(200);
      });
    }
    expect(result.current.snapshot.phase).toBe('completed');
    expect(onBeforeComplete).toHaveBeenCalledTimes(1);

    // Calling skipToEnd again when already completed must NOT re-invoke onBeforeComplete
    act(() => {
      result.current.skipToEnd();
    });
    expect(onBeforeComplete).toHaveBeenCalledTimes(1);

    // Stepping back to penultimate step and advancing via nextStep invokes onBeforeComplete once
    act(() => {
      result.current.prevStep();
    });
    expect(result.current.snapshot.phase).not.toBe('completed');
    act(() => {
      result.current.nextStep();
    });
    expect(result.current.snapshot.phase).toBe('completed');
    expect(onBeforeComplete).toHaveBeenCalledTimes(2);
  });
});
