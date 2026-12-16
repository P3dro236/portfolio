import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import {
  SEND_ANIMATION_MS,
  TIMELINE_STEPS,
  buildSnapshotAtStep,
  createInitialSnapshot,
  createSendingSnapshot,
} from './timeline';
import type { SimulationSnapshot } from './types';
import { DEMO_PROMPT, preloadWorkspaceDocs } from './workspaceData';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface UseSimulationTimelineResult {
  snapshot: SimulationSnapshot;
  submitPrompt: (promptText?: string) => void;
  resetSimulation: () => void;
}

export function useSimulationTimeline(
  sectionRef: RefObject<HTMLElement | null>,
): UseSimulationTimelineResult {
  const [snapshot, setSnapshot] = useState<SimulationSnapshot>(() =>
    createInitialSnapshot(prefersReducedMotion()),
  );

  const hasSubmittedRef = useRef(false);
  const stepTimeoutRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);

  const clearStepTimer = useCallback(() => {
    if (stepTimeoutRef.current !== null) {
      window.clearTimeout(stepTimeoutRef.current);
      stepTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    const target = sectionRef.current;

    if (!target || typeof IntersectionObserver === 'undefined') {
      return () => {
        isMountedRef.current = false;
        clearStepTimer();
      };
    }

    // IntersectionObserver controls only visual readiness (waiting -> prompt_ready), never auto-send.
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry || hasSubmittedRef.current) return;

        if (entry.isIntersecting) {
          void preloadWorkspaceDocs();
          setSnapshot((prev) =>
            prev.phase === 'waiting'
              ? { ...prev, phase: 'prompt_ready', reducedMotion: prefersReducedMotion() }
              : prev,
          );
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(target);

    return () => {
      isMountedRef.current = false;
      observer.disconnect();
      clearStepTimer();
    };
  }, [sectionRef, clearStepTimer]);

  const submitPrompt = useCallback(
    (promptText?: string) => {
      if (hasSubmittedRef.current) {
        return;
      }

      hasSubmittedRef.current = true;
      clearStepTimer();
      void preloadWorkspaceDocs();
      const trimmed = promptText?.trim();
      const effectivePrompt = trimmed && trimmed.length > 0 ? trimmed : DEMO_PROMPT;
      const reduced = prefersReducedMotion();
      setSnapshot(createSendingSnapshot(reduced, effectivePrompt));

      const runStep = (index: number) => {
        if (!isMountedRef.current) return;

        const currentReduced = prefersReducedMotion();
        setSnapshot(buildSnapshotAtStep(index, currentReduced, effectivePrompt));

        if (index >= TIMELINE_STEPS.length - 1) {
          return;
        }

        const currentStep = TIMELINE_STEPS[index];
        const delay = currentReduced ? Math.min(currentStep.durationMs, 300) : currentStep.durationMs;
        stepTimeoutRef.current = window.setTimeout(() => {
          runStep(index + 1);
        }, delay);
      };

      const sendDelay = reduced ? 120 : SEND_ANIMATION_MS;
      stepTimeoutRef.current = window.setTimeout(() => {
        runStep(0);
      }, sendDelay);
    },
    [clearStepTimer],
  );

  const resetSimulation = useCallback(() => {
    clearStepTimer();
    hasSubmittedRef.current = false;
    const initial = createInitialSnapshot(prefersReducedMotion());
    setSnapshot({ ...initial, phase: 'prompt_ready' });
  }, [clearStepTimer]);

  return { snapshot, submitPrompt, resetSimulation };
}
