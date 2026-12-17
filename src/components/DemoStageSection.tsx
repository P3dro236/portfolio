import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { cancelSmoothScroll, smoothScrollTo } from '../hooks/useSmoothScroll';
import { useLocale } from '../i18n/LocaleContext';
import type { Locale } from '../i18n/locale';
import { localizeAuditAlert } from '../simulation/demoLocale';
import type { ViewportMode } from '../simulation/types';
import { useSimulationTimeline } from '../simulation/useSimulationTimeline';
import { getDemoPrompt } from '../simulation/workspaceData';
import { AgentStatusBar } from './AgentStatusBar';
import { AgentWorkspacePanel } from './AgentWorkspacePanel';
import { DemoFullscreenModal } from './DemoFullscreenModal';
import { FloatingPromptBox } from './FloatingPromptBox';
import {
  CheckIcon,
  PauseIcon,
  PlayIcon,
  ReloadIcon,
  SkipEndIcon,
  StepBackIcon,
  StepForwardIcon,
} from './Icons';
import { SimulatedBrowser } from './SimulatedBrowser';
import { WindowsFileExplorer } from './WindowsFileExplorer';

const DEMO_STAGE_COPY: Record<
  Locale,
  {
    sectionAria: string;
    eyebrow: string;
    headingLead: string;
    headingAccent: string;
    headingTail: string;
    intro: string;
    statusSending: string;
    statusIdle: string;
    requestPrefix: string;
    controlsAria: string;
    prevAria: string;
    prevLabel: string;
    resumeAria: string;
    pauseAria: string;
    resumeLabel: string;
    pauseLabel: string;
    nextAria: string;
    nextLabel: string;
    skipAria: string;
    skipLabel: string;
    restartAria: string;
    restartLabel: string;
    mobileTabAria: string;
    mobileTabSite: string;
    mobileTabDocs: string;
    dockSummary: (count: number) => string;
    viewDocsBelow: string;
  }
> = {
  pt: {
    sectionAria: 'Experiência interativa de desenvolvimento assistido por IA',
    eyebrow: '05 · Demonstração',
    headingLead: 'Como eu uso ',
    headingAccent: 'agentes de IA',
    headingTail: ' para desenvolver.',
    intro:
      'Envie o pedido abaixo e veja quatro agentes simulados montarem um site e a documentação dele, revisarem a versão de celular e corrigirem um erro. É uma simulação: o resultado é o mesmo para qualquer texto.',
    statusSending: 'Inicializando Orchestrator e preparando ambiente do navegador...',
    statusIdle: 'Simulação pré-programada, sem IA real.',
    requestPrefix: 'Solicitação: ',
    controlsAria: 'Controles de reprodução da simulação',
    prevAria: 'Etapa anterior',
    prevLabel: 'Anterior',
    resumeAria: 'Continuar simulação',
    pauseAria: 'Pausar simulação',
    resumeLabel: 'Continuar',
    pauseLabel: 'Pausar',
    nextAria: 'Próxima etapa',
    nextLabel: 'Próxima',
    skipAria: 'Pular para o resultado',
    skipLabel: 'Pular para o resultado',
    restartAria: 'Reiniciar simulação',
    restartLabel: 'Reiniciar simulação',
    mobileTabAria: 'Alternar entre Site e Documentos',
    mobileTabSite: 'Site',
    mobileTabDocs: 'Documentos',
    dockSummary: (count) =>
      `Entrega concluída · ${count} arquivos gerados em atelier-kova/ · resumo executivo abaixo`,
    viewDocsBelow: 'Ver documentos abaixo',
  },
  en: {
    sectionAria: 'Interactive AI-assisted development workflow demo',
    eyebrow: '05 · Demo',
    headingLead: 'How I use ',
    headingAccent: 'AI agents',
    headingTail: ' to build software.',
    intro:
      'Submit the prompt below to watch four simulated agents build a website and its documentation, audit the mobile layout, and fix an overflow bug. This is a deterministic local simulation — no live AI calls.',
    statusSending: 'Starting Orchestrator and preparing the simulated browser...',
    statusIdle: 'Pre-scripted local simulation, no real AI.',
    requestPrefix: 'Request: ',
    controlsAria: 'Simulation playback controls',
    prevAria: 'Previous step',
    prevLabel: 'Previous',
    resumeAria: 'Resume simulation',
    pauseAria: 'Pause simulation',
    resumeLabel: 'Resume',
    pauseLabel: 'Pause',
    nextAria: 'Next step',
    nextLabel: 'Next',
    skipAria: 'Skip to result',
    skipLabel: 'Skip to result',
    restartAria: 'Restart simulation',
    restartLabel: 'Restart simulation',
    mobileTabAria: 'Switch between Site and Documents',
    mobileTabSite: 'Site',
    mobileTabDocs: 'Documents',
    dockSummary: (count) =>
      `Delivery complete · ${count} files generated in atelier-kova/ · executive summary below`,
    viewDocsBelow: 'View documents below',
  },
};

export function DemoStageSection() {
  const { locale } = useLocale();
  const copy = DEMO_STAGE_COPY[locale];
  const demoStageRef = useRef<HTMLElement | null>(null);
  const browserWrapRef = useRef<HTMLDivElement | null>(null);
  const docsWrapRef = useRef<HTMLDivElement | null>(null);
  const fullscreenTriggerRef = useRef<HTMLButtonElement | null>(null);
  const preCompleteRectsRef = useRef<{ browser: DOMRect | null; docs: DOMRect | null } | null>(
    null,
  );
  const activeAnimsRef = useRef<Animation[]>([]);
  const [fullscreenState, setFullscreenState] = useState<{
    open: boolean;
    viewport: ViewportMode;
    originRect: DOMRect | null;
  }>({
    open: false,
    viewport: 'desktop',
    originRect: null,
  });

  const handleOpenFullscreen = useCallback((viewport: ViewportMode) => {
    cancelSmoothScroll();
    activeAnimsRef.current.forEach((anim) => anim.cancel());
    activeAnimsRef.current = [];
    if (browserWrapRef.current) browserWrapRef.current.style.willChange = '';
    if (docsWrapRef.current) docsWrapRef.current.style.willChange = '';
    const rect = browserWrapRef.current?.getBoundingClientRect() ?? null;
    setFullscreenState({
      open: true,
      viewport,
      originRect: rect,
    });
  }, []);

  const handleCloseFullscreen = useCallback(() => {
    setFullscreenState((prev) => ({ ...prev, open: false }));
  }, []);

  const capturePreCompleteRects = useCallback(() => {
    preCompleteRectsRef.current = {
      browser: browserWrapRef.current?.getBoundingClientRect() ?? null,
      docs: docsWrapRef.current?.getBoundingClientRect() ?? null,
    };
  }, []);

  const {
    snapshot,
    submitPrompt,
    resetSimulation,
    togglePause,
    prevStep,
    nextStep,
    skipToEnd,
  } = useSimulationTimeline(demoStageRef, capturePreCompleteRects, locale);
  const [mobileTab, setMobileTab] = useState<'site' | 'docs'>('site');

  const isCompleted = snapshot.phase === 'completed';

  // Ultra-fluid choreographed FLIP + clip-path transition when simulation completes:
  // 1. Both stages anchor on origin-top-left and start at exact scale(1)/opacity(1) (zero frame-0 jump).
  // 2. Mock site lifts subtly in mid-flight, unfurls horizontally slightly ahead of height, and settles cleanly.
  // 3. Documents panel holds 75ms in place (zero flicker), yields downward in a curved arc beneath the expanding site
  //    (zero visual collision), and docks at full width underneath.
  // 4. Camera gently aligns #demo-stage via the shared smoothScrollTo controller (single rAF loop, zero tug-of-war).
  useLayoutEffect(() => {
    let resizeAttached = false;
    let remainingAnims = 0;

    const clearWillChange = () => {
      if (browserWrapRef.current) {
        browserWrapRef.current.style.willChange = '';
      }
      if (docsWrapRef.current) {
        docsWrapRef.current.style.willChange = '';
      }
    };

    const detachResize = () => {
      if (resizeAttached) {
        window.removeEventListener('resize', handleResize);
        resizeAttached = false;
      }
    };

    const cancelActiveAnims = () => {
      detachResize();
      cancelSmoothScroll();
      activeAnimsRef.current.forEach((anim) => anim.cancel());
      activeAnimsRef.current = [];
      remainingAnims = 0;
      clearWillChange();
    };

    function handleResize() {
      cancelActiveAnims();
    }

    const trackAnimation = (anim: Animation, targetEl: HTMLDivElement) => {
      activeAnimsRef.current.push(anim);
      remainingAnims += 1;

      const onSettled = () => {
        targetEl.style.willChange = '';
        remainingAnims = Math.max(0, remainingAnims - 1);
        if (remainingAnims === 0) {
          activeAnimsRef.current = [];
          detachResize();
        }
      };

      anim.onfinish = onSettled;
      anim.oncancel = onSettled;
    };

    cancelActiveAnims();

    if (!isCompleted) {
      preCompleteRectsRef.current = null;
      return;
    }

    const captured = preCompleteRectsRef.current;
    preCompleteRectsRef.current = null;

    const browserEl = browserWrapRef.current;
    const docsEl = docsWrapRef.current;
    const silkyExpo = 'cubic-bezier(0.16, 1, 0.3, 1)';

    if (browserEl && typeof browserEl.animate === 'function') {
      if (captured?.browser && captured.browser.width > 0 && captured.browser.height > 0) {
        const lastBrowser = browserEl.getBoundingClientRect();
        const dx = captured.browser.left - lastBrowser.left;
        const dy = captured.browser.top - lastBrowser.top;
        const rightInset = Math.max(0, lastBrowser.width - captured.browser.width);
        const bottomInset = Math.max(0, lastBrowser.height - captured.browser.height);

        if (Math.abs(dx) > 1 || Math.abs(dy) > 1 || rightInset > 1 || bottomInset > 1) {
          browserEl.style.willChange = 'transform, clip-path, opacity';
          const browserAnim = browserEl.animate(
            [
              {
                offset: 0,
                transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(1)`,
                clipPath: `inset(0px ${rightInset.toFixed(1)}px ${bottomInset.toFixed(1)}px 0px round 0.75rem)`,
                opacity: 1,
              },
              {
                offset: 0.22,
                transform: `translate3d(${(dx * 0.4).toFixed(1)}px, ${(dy * 0.4 - 6).toFixed(1)}px, 0) scale(1.004)`,
                clipPath: `inset(0px ${(rightInset * 0.35).toFixed(1)}px ${(bottomInset * 0.47).toFixed(1)}px 0px round 0.75rem)`,
                opacity: 1,
              },
              {
                offset: 0.58,
                transform: `translate3d(${(dx * 0.04).toFixed(1)}px, ${(dy * 0.04 - 1.5).toFixed(1)}px, 0) scale(1.001)`,
                clipPath: `inset(0px ${(rightInset * 0.03).toFixed(1)}px ${(bottomInset * 0.055).toFixed(1)}px 0px round 0.75rem)`,
                opacity: 1,
              },
              {
                offset: 1,
                transform: 'translate3d(0px, 0px, 0px) scale(1)',
                clipPath: 'inset(0px 0px 0px 0px round 0.75rem)',
                opacity: 1,
              },
            ],
            {
              duration: 1060,
              easing: silkyExpo,
              fill: 'none',
            },
          );
          trackAnimation(browserAnim, browserEl);
        }
      } else {
        browserEl.style.willChange = 'transform, opacity';
        const browserEntranceAnim = browserEl.animate(
          [
            { transform: 'translate3d(0px, -16px, 0) scale(0.99)', opacity: 0 },
            { transform: 'translate3d(0px, 0px, 0px) scale(1)', opacity: 1 },
          ],
          {
            duration: 680,
            easing: silkyExpo,
            fill: 'none',
          },
        );
        trackAnimation(browserEntranceAnim, browserEl);
      }
    }

    if (docsEl && typeof docsEl.animate === 'function') {
      const lastDocs = docsEl.getBoundingClientRect();
      if (captured?.docs && captured.docs.width > 0 && captured.docs.height > 0) {
        const dx = captured.docs.left - lastDocs.left;
        const dy = captured.docs.top - lastDocs.top;
        const rightInset = Math.max(0, lastDocs.width - captured.docs.width);
        const bottomInset = Math.max(0, lastDocs.height - captured.docs.height);

        if (Math.abs(dx) > 1 || Math.abs(dy) > 1 || rightInset > 1 || bottomInset > 1) {
          docsEl.style.willChange = 'transform, clip-path, opacity';
          const docsAnim = docsEl.animate(
            [
              {
                offset: 0,
                transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(1)`,
                clipPath: `inset(0px ${rightInset.toFixed(1)}px ${bottomInset.toFixed(1)}px 0px round 0.75rem)`,
                opacity: 1,
              },
              {
                offset: 0.28,
                transform: `translate3d(${(dx * 0.78).toFixed(1)}px, ${(dy * 0.32).toFixed(1)}px, 0) scale(0.975)`,
                clipPath: `inset(0px ${(rightInset * 0.72).toFixed(1)}px ${(bottomInset * 0.5).toFixed(1)}px 0px round 0.75rem)`,
                opacity: 0.78,
              },
              {
                offset: 0.68,
                transform: `translate3d(${(dx * 0.06).toFixed(1)}px, ${(dy * 0.02 + 10).toFixed(1)}px, 0) scale(0.996)`,
                clipPath: `inset(0px ${(rightInset * 0.05).toFixed(1)}px ${(bottomInset * 0.05).toFixed(1)}px 0px round 0.75rem)`,
                opacity: 0.97,
              },
              {
                offset: 1,
                transform: 'translate3d(0px, 0px, 0px) scale(1)',
                clipPath: 'inset(0px 0px 0px 0px round 0.75rem)',
                opacity: 1,
              },
            ],
            {
              duration: 1160,
              delay: 75,
              easing: silkyExpo,
              fill: 'backwards',
            },
          );
          trackAnimation(docsAnim, docsEl);
        }
      } else {
        docsEl.style.willChange = 'transform, opacity';
        const docsEntranceAnim = docsEl.animate(
          [
            { transform: 'translate3d(0px, 24px, 0) scale(0.99)', opacity: 0 },
            { transform: 'translate3d(0px, 0px, 0px) scale(1)', opacity: 1 },
          ],
          {
            duration: 720,
            delay: 100,
            easing: silkyExpo,
            fill: 'backwards',
          },
        );
        trackAnimation(docsEntranceAnim, docsEl);
      }
    }

    // Gentle, interruptible viewport alignment via the unified smooth-scroll controller
    const sectionEl = demoStageRef.current;
    let startedCameraGlide = false;
    if (sectionEl && window.innerHeight > 0) {
      const sectionRect = sectionEl.getBoundingClientRect();
      const isViewingDemo =
        sectionRect.top < window.innerHeight * 0.85 && sectionRect.bottom > 120;
      if (isViewingDemo) {
        const stickyHeaderOffset = 64;
        const targetY = window.scrollY + sectionRect.top - stickyHeaderOffset;
        if (Math.abs(targetY - window.scrollY) > 12) {
          smoothScrollTo(targetY, 860);
          startedCameraGlide = true;
        }
      }
    }

    if (activeAnimsRef.current.length > 0 || startedCameraGlide) {
      window.addEventListener('resize', handleResize, { passive: true });
      resizeAttached = true;
    }

    return () => {
      cancelActiveAnims();
    };
  }, [isCompleted]);

  const handleScrollToDocs = useCallback(() => {
    const target = docsWrapRef.current;
    if (!target) return;
    // Cancel any in-flight FLIP transform on docsWrapRef so layout rect is 100% accurate
    activeAnimsRef.current.forEach((anim) => anim.cancel());
    activeAnimsRef.current = [];
    if (browserWrapRef.current) browserWrapRef.current.style.willChange = '';
    target.style.willChange = '';

    const stickyHeaderOffset = 76;
    const targetY = window.scrollY + target.getBoundingClientRect().top - stickyHeaderOffset;
    smoothScrollTo(targetY, 620);
  }, []);

  // Keep AgentStatusBar's actions prop referentially stable during progressive typing ticks
  const {
    stepIndex,
    totalSteps,
    phase,
    htmlStep,
    cssStep,
    mobileMenuFixed,
    activeFileHint,
    touchedFileCount,
    hasLiveFileActivity,
    submittedPrompt,
    fileStatuses,
    logEntries,
    auditAlert,
  } = snapshot;
  const explorerAction = useMemo(
    () => (
      <WindowsFileExplorer
        snapshot={{
          stepIndex,
          totalSteps,
          phase,
          htmlStep,
          cssStep,
          mobileMenuFixed,
          activeFileHint,
          touchedFileCount,
          hasLiveFileActivity,
          submittedPrompt,
          fileStatuses,
          logEntries,
          auditAlert,
        }}
      />
    ),
    [
      stepIndex,
      totalSteps,
      phase,
      htmlStep,
      cssStep,
      mobileMenuFixed,
      activeFileHint,
      touchedFileCount,
      hasLiveFileActivity,
      submittedPrompt,
      fileStatuses,
      logEntries,
      auditAlert,
    ],
  );

  const localizedAuditAlert = useMemo(
    () => localizeAuditAlert(snapshot.auditAlert, snapshot.stepIndex, locale),
    [locale, snapshot.auditAlert, snapshot.stepIndex],
  );

  const displayedPrompt =
    snapshot.submittedPrompt === getDemoPrompt('pt') ||
    snapshot.submittedPrompt === getDemoPrompt('en')
      ? getDemoPrompt(locale)
      : snapshot.submittedPrompt;

  return (
    <section
      id="demo-stage"
      ref={demoStageRef}
      aria-label={copy.sectionAria}
      className="scroll-mt-16 overflow-x-clip border-b border-[var(--border-hairline)] bg-[var(--bg-recessed)]"
    >
      <div
        className={`mx-auto ${
          !snapshot.isBrowserExpanded
            ? 'max-w-[1120px] px-4 py-20 sm:px-8 sm:py-28'
            : isCompleted
              ? 'w-full max-w-none px-4 py-3 sm:px-6 sm:py-4 lg:px-8'
              : 'max-w-[1680px] px-3 py-3 sm:px-6 sm:py-4'
        }`}
      >
        {!snapshot.isBrowserExpanded ? (
          <div>
            {/* Cinematic Editorial Introduction */}
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--accent-editorial)]">
                {copy.eyebrow}
              </p>
              <h2 className="font-display mt-4 text-3xl leading-[1.06] font-normal tracking-[-0.02em] text-[var(--text-primary)] sm:text-5xl">
                {copy.headingLead}
                <em className="text-[var(--accent-editorial)] italic">{copy.headingAccent}</em>
                {copy.headingTail}
              </h2>
              <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {copy.intro}
              </p>
            </div>

            <FloatingPromptBox phase={snapshot.phase} onSend={submitPrompt} />

            <div className="mx-auto mt-6 flex max-w-[880px] flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4 text-xs text-[var(--text-muted)]">
              <span role="status" aria-live="polite">
                {snapshot.phase === 'prompt_sending' ? copy.statusSending : copy.statusIdle}
              </span>
              {explorerAction}
            </div>
          </div>
        ) : (
          <div
            data-testid="expanded-workbench"
            data-layout-mode={isCompleted ? 'showcase' : 'split'}
            className={
              isCompleted
                ? 'demo-completed-showcase flex flex-col'
                : 'lg:flex lg:h-[clamp(580px,calc(100svh-5.25rem),840px)] lg:flex-col'
            }
          >
            {/* Compact submitted prompt bar + Visible playback controls */}
            <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-done)]/15 text-[var(--accent-done)]">
                  <CheckIcon className="h-3.5 w-3.5" />
                </span>
                <p
                  className="truncate text-xs text-[var(--text-secondary)]"
                  title={displayedPrompt}
                >
                  <span className="font-medium text-[var(--text-primary)]">
                    {copy.requestPrefix}
                  </span>
                  {displayedPrompt}
                </p>
              </div>

              <div
                role="group"
                aria-label={copy.controlsAria}
                className="flex flex-wrap items-center gap-1.5"
              >
                <button
                  type="button"
                  data-testid="demo-prev-step"
                  aria-label={copy.prevAria}
                  disabled={snapshot.stepIndex <= 0}
                  onClick={() => {
                    setFullscreenState((prev) => (prev.open ? { ...prev, open: false } : prev));
                    prevStep();
                  }}
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-2.5 text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--accent-editorial)] disabled:cursor-not-allowed disabled:opacity-40 lg:min-h-[34px] lg:min-w-[34px]"
                  title={copy.prevAria}
                >
                  <StepBackIcon className="h-3.5 w-3.5" />
                  <span className="hidden xl:inline">{copy.prevLabel}</span>
                </button>

                <button
                  type="button"
                  data-testid="demo-play-pause"
                  aria-label={snapshot.isPaused ? copy.resumeAria : copy.pauseAria}
                  disabled={isCompleted}
                  onClick={togglePause}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-recessed)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-editorial)] disabled:cursor-not-allowed disabled:opacity-40 lg:min-h-[34px]"
                >
                  {snapshot.isPaused ? (
                    <>
                      <PlayIcon className="h-3.5 w-3.5" />
                      <span>{copy.resumeLabel}</span>
                    </>
                  ) : (
                    <>
                      <PauseIcon className="h-3.5 w-3.5" />
                      <span>{copy.pauseLabel}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  data-testid="demo-next-step"
                  aria-label={copy.nextAria}
                  disabled={snapshot.stepIndex >= snapshot.totalSteps - 1}
                  onClick={nextStep}
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-2.5 text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--accent-editorial)] disabled:cursor-not-allowed disabled:opacity-40 lg:min-h-[34px] lg:min-w-[34px]"
                  title={copy.nextAria}
                >
                  <span className="hidden xl:inline">{copy.nextLabel}</span>
                  <StepForwardIcon className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  data-testid="demo-skip-end"
                  aria-label={copy.skipAria}
                  title={copy.skipAria}
                  disabled={isCompleted}
                  onClick={skipToEnd}
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-2.5 text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--accent-editorial)] disabled:cursor-not-allowed disabled:opacity-40 sm:min-w-0 lg:min-h-[34px]"
                >
                  <SkipEndIcon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{copy.skipLabel}</span>
                </button>

                <button
                  type="button"
                  data-testid="restart-simulation-button"
                  aria-label={copy.restartAria}
                  title={copy.restartAria}
                  onClick={() => {
                    setFullscreenState((prev) => (prev.open ? { ...prev, open: false } : prev));
                    setMobileTab('site');
                    resetSimulation();
                  }}
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-recessed)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-editorial)] sm:min-w-0 lg:min-h-[34px]"
                >
                  <ReloadIcon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{copy.restartLabel}</span>
                </button>
              </div>
            </div>

            <AgentStatusBar
              phase={snapshot.phase}
              stepIndex={snapshot.stepIndex}
              totalSteps={snapshot.totalSteps}
              elapsedMs={snapshot.elapsedMs}
              agents={snapshot.agents}
              actions={explorerAction}
            />

            {/* Mobile & Tablet (< 1024px) Site / Documentos Switcher Tabs (only while running) */}
            {!isCompleted && (
              <div
                role="tablist"
                aria-label={copy.mobileTabAria}
                className="mb-2 grid grid-cols-2 gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1 lg:hidden"
              >
                <button
                  type="button"
                  role="tab"
                  data-testid="demo-mobile-tab-site"
                  aria-selected={mobileTab === 'site'}
                  onClick={() => setMobileTab('site')}
                  className={`min-h-[48px] cursor-pointer rounded-lg px-3 text-xs font-semibold transition-colors ${
                    mobileTab === 'site'
                      ? 'bg-[var(--accent-editorial)]/18 text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {copy.mobileTabSite}
                </button>
                <button
                  type="button"
                  role="tab"
                  data-testid="demo-mobile-tab-docs"
                  aria-selected={mobileTab === 'docs'}
                  onClick={() => setMobileTab('docs')}
                  className={`min-h-[48px] cursor-pointer rounded-lg px-3 text-xs font-semibold transition-colors ${
                    mobileTab === 'docs'
                      ? 'bg-[var(--accent-editorial)]/18 text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {copy.mobileTabDocs}
                </button>
              </div>
            )}

            {/* Split 50/50 while running → Full-viewport Mock Site + Bottom Documents Showcase on completion */}
            <div
              className={
                isCompleted
                  ? 'grid grid-cols-1 gap-4'
                  : 'grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)]'
              }
            >
              <div
                ref={browserWrapRef}
                data-testid="demo-browser-stage"
                className={
                  isCompleted
                    ? 'demo-showcase-browser-stage origin-top-left relative z-10 flex h-[calc(100svh-6.5rem)] min-h-[540px] flex-col rounded-xl sm:h-[calc(100svh-5.5rem)] lg:h-[calc(100svh-5.25rem)] lg:min-h-[620px]'
                    : `h-[70svh] min-h-[480px] flex-col lg:flex lg:h-full lg:min-h-0 ${
                        mobileTab === 'site' ? 'flex' : 'hidden'
                      }`
                }
              >
                <SimulatedBrowser
                  phase={snapshot.phase}
                  htmlStep={snapshot.htmlStep}
                  cssStep={snapshot.cssStep}
                  viewportMode={snapshot.viewportMode}
                  mobileMenuFixed={snapshot.mobileMenuFixed}
                  auditAlert={localizedAuditAlert}
                  onOpenFullscreen={handleOpenFullscreen}
                  fullscreenTriggerRef={fullscreenTriggerRef}
                />
              </div>

              {isCompleted && (
                <div
                  data-testid="demo-docs-dock-cue"
                  className="demo-showcase-dock-cue flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2 text-[var(--text-secondary)]">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent-done)]"
                    />
                    <span className="truncate font-mono text-[11px]">
                      {copy.dockSummary(Object.keys(snapshot.fileStatuses).length || 23)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleScrollToDocs}
                    className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-recessed)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--text-primary)] transition-[transform,border-color,color] duration-150 ease-out hover:border-[var(--accent-editorial)] hover:text-[var(--accent-editorial)] active:scale-[0.97] lg:min-h-[32px]"
                  >
                    <span>{copy.viewDocsBelow}</span>
                    <span aria-hidden="true">↓</span>
                  </button>
                </div>
              )}

              <div
                ref={docsWrapRef}
                data-testid="demo-docs-stage"
                className={
                  isCompleted
                    ? 'demo-showcase-docs-stage origin-top-left relative z-0 flex h-[clamp(500px,72svh,760px)] flex-col rounded-xl'
                    : `h-[70svh] min-h-[480px] flex-col lg:flex lg:h-full lg:min-h-0 ${
                        mobileTab === 'docs' ? 'flex' : 'hidden'
                      }`
                }
              >
                <AgentWorkspacePanel snapshot={snapshot} />
              </div>
            </div>
          </div>
        )}
      </div>

      <DemoFullscreenModal
        key={isCompleted && fullscreenState.open ? 'demo-fullscreen-open' : 'demo-fullscreen-closed'}
        open={isCompleted && fullscreenState.open}
        initialViewport={fullscreenState.viewport}
        originRect={fullscreenState.originRect}
        returnFocusRef={fullscreenTriggerRef}
        onClose={handleCloseFullscreen}
      />
    </section>
  );
}
