import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import {
  DEFAULT_SIMULATION_SPEED,
  SEND_ANIMATION_MS,
  TIMELINE_STEPS,
  buildSnapshotAtStep,
  computeWriteRatio,
  createInitialSnapshot,
  createSendingSnapshot,
} from './timeline';
import type { SimulationSnapshot } from './types';
import { DEMO_PROMPT, preloadWorkspaceDocs } from './workspaceData';

const WRITE_TICK_MS = 90;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface UseSimulationTimelineResult {
  snapshot: SimulationSnapshot;
  submitPrompt: (promptText?: string) => void;
  resetSimulation: () => void;
  togglePause: () => void;
  prevStep: () => void;
  nextStep: () => void;
  skipToEnd: () => void;
}

export function useSimulationTimeline(
  sectionRef: RefObject<HTMLElement | null>,
  onBeforeComplete?: () => void,
): UseSimulationTimelineResult {
  const [snapshot, setSnapshot] = useState<SimulationSnapshot>(() =>
    createInitialSnapshot(prefersReducedMotion()),
  );

  const hasSubmittedRef = useRef(false);
  const sendTimerRef = useRef<number | null>(null);
  const tickIntervalRef = useRef<number | null>(null);
  const holdTimeoutRef = useRef<number | null>(null);
  const holdStartWallRef = useRef<number | null>(null);
  const stepIndexRef = useRef<number>(snapshot.stepIndex);
  const stepElapsedRef = useRef<number>(snapshot.stepElapsedMs);
  const onBeforeCompleteRef = useRef(onBeforeComplete);
  const isMountedRef = useRef(true);

  useEffect(() => {
    onBeforeCompleteRef.current = onBeforeComplete;
  }, [onBeforeComplete]);

  useEffect(() => {
    stepIndexRef.current = snapshot.stepIndex;
    stepElapsedRef.current = snapshot.stepElapsedMs;
  }, [snapshot.stepIndex, snapshot.stepElapsedMs]);

  const clearSendTimer = useCallback(() => {
    if (sendTimerRef.current !== null) {
      window.clearTimeout(sendTimerRef.current);
      sendTimerRef.current = null;
    }
  }, []);

  const clearTickTimer = useCallback(() => {
    if (tickIntervalRef.current !== null) {
      window.clearInterval(tickIntervalRef.current);
      tickIntervalRef.current = null;
    }
    if (holdTimeoutRef.current !== null) {
      window.clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
  }, []);

  const clearAllTimers = useCallback(() => {
    clearSendTimer();
    clearTickTimer();
  }, [clearSendTimer, clearTickTimer]);

  useEffect(() => {
    isMountedRef.current = true;
    const target = sectionRef.current;

    if (!target || typeof IntersectionObserver === 'undefined') {
      return () => {
        isMountedRef.current = false;
        clearAllTimers();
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
      clearAllTimers();
    };
  }, [sectionRef, clearAllTimers]);

  // Deterministic playback scheduler (fixed at DEFAULT_SIMULATION_SPEED = 3x):
  // - While typing (writeRatio < 1): ticks every WRITE_TICK_MS.
  // - During reading pause (writeRatio === 1): schedules ONE exact setTimeout so zero renders fire during hold.
  const isActiveRun =
    snapshot.stepIndex >= 0 &&
    snapshot.phase !== 'completed' &&
    !snapshot.isPaused;
  const isHoldPhase = isActiveRun && snapshot.writeRatio >= 1;

  useEffect(() => {
    clearTickTimer();
    if (!isActiveRun) {
      return;
    }

    const currentStep = TIMELINE_STEPS[snapshot.stepIndex];
    if (!currentStep) {
      return;
    }

    if (isHoldPhase) {
      const remainingMs = Math.max(
        16,
        Math.ceil((currentStep.durationMs - stepElapsedRef.current) / snapshot.speed),
      );
      holdStartWallRef.current = Date.now();
      holdTimeoutRef.current = window.setTimeout(() => {
        holdStartWallRef.current = null;
        if (!isMountedRef.current) return;
        if (snapshot.stepIndex + 1 === TIMELINE_STEPS.length - 1) {
          onBeforeCompleteRef.current?.();
        }
        setSnapshot((prev) => {
          if (prev.stepIndex < 0 || prev.phase === 'completed' || prev.isPaused) {
            return prev;
          }
          const nextIdx = prev.stepIndex + 1;
          if (nextIdx >= TIMELINE_STEPS.length) {
            return prev;
          }
          const reduced = prefersReducedMotion();
          return buildSnapshotAtStep(nextIdx, reduced, prev.submittedPrompt, {
            stepElapsedMs: 0,
            isPaused: nextIdx === TIMELINE_STEPS.length - 1,
            speed: prev.speed,
          });
        });
      }, remainingMs);

      return () => {
        if (holdStartWallRef.current !== null) {
          const wallDelta = Math.max(0, Date.now() - holdStartWallRef.current);
          stepElapsedRef.current = Math.min(
            currentStep.durationMs,
            stepElapsedRef.current + wallDelta * snapshot.speed,
          );
          holdStartWallRef.current = null;
        }
        clearTickTimer();
      };
    }

    tickIntervalRef.current = window.setInterval(() => {
      if (!isMountedRef.current) return;
      const activeIdx = stepIndexRef.current;
      const activeStep = TIMELINE_STEPS[activeIdx];
      const predictedElapsed = stepElapsedRef.current + WRITE_TICK_MS * snapshot.speed;
      if (
        activeStep &&
        predictedElapsed >= activeStep.durationMs &&
        activeIdx + 1 === TIMELINE_STEPS.length - 1
      ) {
        onBeforeCompleteRef.current?.();
      }
      stepElapsedRef.current = predictedElapsed;

      setSnapshot((prev) => {
        if (prev.stepIndex < 0 || prev.phase === 'completed' || prev.isPaused) {
          return prev;
        }
        const step = TIMELINE_STEPS[prev.stepIndex];
        const nextElapsed = prev.stepElapsedMs + WRITE_TICK_MS * prev.speed;

        if (nextElapsed >= step.durationMs) {
          const nextIdx = prev.stepIndex + 1;
          if (nextIdx >= TIMELINE_STEPS.length) {
            return prev;
          }
          const reduced = prefersReducedMotion();
          return buildSnapshotAtStep(nextIdx, reduced, prev.submittedPrompt, {
            stepElapsedMs: 0,
            isPaused: nextIdx === TIMELINE_STEPS.length - 1,
            speed: prev.speed,
          });
        }

        const reduced = prefersReducedMotion();
        const nextRatio = computeWriteRatio(prev.stepIndex, nextElapsed, reduced);
        return {
          ...prev,
          reducedMotion: reduced,
          stepElapsedMs: nextElapsed,
          writeRatio: nextRatio,
        };
      });
    }, WRITE_TICK_MS);

    return clearTickTimer;
  }, [isActiveRun, isHoldPhase, snapshot.stepIndex, snapshot.speed, clearTickTimer]);

  const submitPrompt = useCallback(
    (promptText?: string) => {
      if (hasSubmittedRef.current) {
        return;
      }

      hasSubmittedRef.current = true;
      clearAllTimers();
      void preloadWorkspaceDocs();
      const trimmed = promptText?.trim();
      const effectivePrompt = trimmed && trimmed.length > 0 ? trimmed : DEMO_PROMPT;
      const reduced = prefersReducedMotion();
      setSnapshot(createSendingSnapshot(reduced, effectivePrompt));

      const sendDelay = reduced ? 120 : SEND_ANIMATION_MS;
      sendTimerRef.current = window.setTimeout(() => {
        if (!isMountedRef.current) return;
        const currentReduced = prefersReducedMotion();
        setSnapshot(
          buildSnapshotAtStep(0, currentReduced, effectivePrompt, {
            stepElapsedMs: currentReduced ? TIMELINE_STEPS[0].durationMs : 0,
            // Under prefers-reduced-motion, start in manual step mode without auto-advancing
            isPaused: currentReduced,
            speed: DEFAULT_SIMULATION_SPEED,
          }),
        );
      }, sendDelay);
    },
    [clearAllTimers],
  );

  const togglePause = useCallback(() => {
    setSnapshot((prev) => {
      if (prev.stepIndex < 0 || prev.phase === 'completed') return prev;
      return { ...prev, isPaused: !prev.isPaused };
    });
  }, []);

  const prevStep = useCallback(() => {
    setSnapshot((prev) => {
      if (prev.stepIndex <= 0) return prev;
      const targetIdx = prev.stepIndex - 1;
      const reduced = prefersReducedMotion();
      return buildSnapshotAtStep(targetIdx, reduced, prev.submittedPrompt, {
        stepElapsedMs: TIMELINE_STEPS[targetIdx].writeMs,
        isPaused: prev.isPaused,
        speed: prev.speed,
      });
    });
  }, []);

  const nextStep = useCallback(() => {
    const currentIdx = stepIndexRef.current;
    if (currentIdx < 0 || currentIdx >= TIMELINE_STEPS.length - 1) return;
    if (currentIdx === TIMELINE_STEPS.length - 2) {
      onBeforeCompleteRef.current?.();
    }
    stepIndexRef.current = currentIdx + 1;
    setSnapshot((prev) => {
      if (prev.stepIndex < 0 || prev.stepIndex >= TIMELINE_STEPS.length - 1) return prev;
      const targetIdx = prev.stepIndex + 1;
      const reduced = prefersReducedMotion();
      const isDone = targetIdx === TIMELINE_STEPS.length - 1;
      return buildSnapshotAtStep(targetIdx, reduced, prev.submittedPrompt, {
        stepElapsedMs:
          prev.isPaused || reduced || isDone ? TIMELINE_STEPS[targetIdx].writeMs : 0,
        isPaused: isDone ? true : prev.isPaused,
        speed: prev.speed,
      });
    });
  }, []);

  const skipToEnd = useCallback(() => {
    if (stepIndexRef.current < 0 || stepIndexRef.current >= TIMELINE_STEPS.length - 1) {
      return;
    }
    clearAllTimers();
    onBeforeCompleteRef.current?.();
    stepIndexRef.current = TIMELINE_STEPS.length - 1;
    setSnapshot((prev) => {
      if (prev.stepIndex < 0 || prev.phase === 'completed') return prev;
      const lastIdx = TIMELINE_STEPS.length - 1;
      const reduced = prefersReducedMotion();
      return buildSnapshotAtStep(lastIdx, reduced, prev.submittedPrompt, {
        stepElapsedMs: TIMELINE_STEPS[lastIdx].durationMs,
        isPaused: true,
        speed: prev.speed,
      });
    });
  }, [clearAllTimers]);

  const resetSimulation = useCallback(() => {
    clearAllTimers();
    hasSubmittedRef.current = false;
    const initial = createInitialSnapshot(prefersReducedMotion());
    setSnapshot({ ...initial, phase: 'prompt_ready' });
  }, [clearAllTimers]);

  return {
    snapshot,
    submitPrompt,
    resetSimulation,
    togglePause,
    prevStep,
    nextStep,
    skipToEnd,
  };
}
