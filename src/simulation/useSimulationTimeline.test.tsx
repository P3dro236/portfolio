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
      vi.advanceTimersByTime(30000);
    });
    expect(result.current.snapshot.phase).toBe('completed');

    act(() => {
      result.current.resetSimulation();
    });
    expect(result.current.snapshot.phase).toBe('prompt_ready');
    expect(result.current.snapshot.isComposerVisible).toBe(true);
    expect(result.current.snapshot.isBrowserExpanded).toBe(false);
  });
});
