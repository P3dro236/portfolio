import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSimulationTimeline } from '../simulation/useSimulationTimeline';
import { AgentStatusBar } from './AgentStatusBar';
import { AgentWorkspacePanel } from './AgentWorkspacePanel';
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

export function DemoStageSection() {
  const demoStageRef = useRef<HTMLElement | null>(null);
  const browserWrapRef = useRef<HTMLDivElement | null>(null);
  const docsWrapRef = useRef<HTMLDivElement | null>(null);
  const preCompleteRectsRef = useRef<{ browser: DOMRect | null; docs: DOMRect | null } | null>(
    null,
  );
  const activeAnimsRef = useRef<Animation[]>([]);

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
  } = useSimulationTimeline(demoStageRef, capturePreCompleteRects);
  const [mobileTab, setMobileTab] = useState<'site' | 'docs'>('site');

  const isCompleted = snapshot.phase === 'completed';

  // Fluid FLIP + clip-path transition when simulation completes:
  // - Mock site expands smoothly to full padded viewport width & nearly full viewport height (zero distortion).
  // - Files & documents panel glides smoothly from the side column to beneath the mock site.
  useLayoutEffect(() => {
    const cancelActiveAnims = () => {
      activeAnimsRef.current.forEach((anim) => anim.cancel());
      activeAnimsRef.current = [];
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
    const easing = 'cubic-bezier(0.22, 1, 0.36, 1)';

    if (browserEl && typeof browserEl.animate === 'function') {
      if (captured?.browser && captured.browser.width > 0 && captured.browser.height > 0) {
        const lastBrowser = browserEl.getBoundingClientRect();
        const dx = captured.browser.left - lastBrowser.left;
        const dy = captured.browser.top - lastBrowser.top;
        const rightInset = Math.max(0, lastBrowser.width - captured.browser.width);
        const bottomInset = Math.max(0, lastBrowser.height - captured.browser.height);

        if (Math.abs(dx) > 1 || Math.abs(dy) > 1 || rightInset > 1 || bottomInset > 1) {
          const browserAnim = browserEl.animate(
            [
              {
                transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`,
                clipPath: `inset(0px ${rightInset.toFixed(1)}px ${bottomInset.toFixed(1)}px 0px round 0.75rem)`,
              },
              {
                transform: 'translate3d(0px, 0px, 0px)',
                clipPath: 'inset(0px 0px 0px 0px round 0.75rem)',
              },
            ],
            {
              duration: 720,
              easing,
              fill: 'none',
            },
          );
          activeAnimsRef.current.push(browserAnim);
        }
      } else {
        const browserEntranceAnim = browserEl.animate(
          [
            { transform: 'translate3d(0px, -16px, 0)', opacity: 0 },
            { transform: 'translate3d(0px, 0px, 0px)', opacity: 1 },
          ],
          {
            duration: 540,
            easing,
            fill: 'none',
          },
        );
        activeAnimsRef.current.push(browserEntranceAnim);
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
          const docsAnim = docsEl.animate(
            [
              {
                transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`,
                clipPath: `inset(0px ${rightInset.toFixed(1)}px ${bottomInset.toFixed(1)}px 0px round 0.75rem)`,
                opacity: 0.85,
              },
              {
                transform: 'translate3d(0px, 0px, 0px)',
                clipPath: 'inset(0px 0px 0px 0px round 0.75rem)',
                opacity: 1,
              },
            ],
            {
              duration: 780,
              easing,
              fill: 'none',
            },
          );
          activeAnimsRef.current.push(docsAnim);
        }
      } else {
        const docsEntranceAnim = docsEl.animate(
          [
            { transform: 'translate3d(0px, -24px, 0)', opacity: 0 },
            { transform: 'translate3d(0px, 0px, 0px)', opacity: 1 },
          ],
          {
            duration: 540,
            easing,
            fill: 'none',
          },
        );
        activeAnimsRef.current.push(docsEntranceAnim);
      }
    }

    const handleResize = () => {
      cancelActiveAnims();
    };
    if (activeAnimsRef.current.length > 0) {
      window.addEventListener('resize', handleResize, { passive: true });
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelActiveAnims();
    };
  }, [isCompleted]);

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

  return (
    <section
      id="demo-stage"
      ref={demoStageRef}
      aria-label="Experiência interativa de desenvolvimento assistido por IA"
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
                05 · Experiência Interativa · Simulação Local
              </p>
              <h2 className="font-display mt-4 text-3xl leading-[1.06] font-normal tracking-[-0.02em] text-[var(--text-primary)] sm:text-5xl">
                Mais do que gerar código. Um processo de engenharia coordenado por{' '}
                <em className="text-[var(--accent-editorial)] italic">agentes</em>.
              </h2>
              <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Edite ou mantenha o prompt abaixo e clique em enviar. Quatro agentes simulados
                constroem um site progressivamente (HTML → CSS → auditoria 375px → correção)
                enquanto criam e atualizam a documentação Markdown do projeto.
              </p>
            </div>

            <FloatingPromptBox phase={snapshot.phase} onSend={submitPrompt} />

            <div className="mx-auto mt-6 flex max-w-[880px] flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4 text-xs text-[var(--text-muted)]">
              <span role="status" aria-live="polite">
                {snapshot.phase === 'prompt_sending'
                  ? 'Inicializando Orchestrator e preparando ambiente do navegador...'
                  : 'Disparo estritamente manual · Simulação pré-programada sem chamadas reais de IA.'}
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
                  title={snapshot.submittedPrompt}
                >
                  <span className="font-medium text-[var(--text-primary)]">Solicitação: </span>
                  {snapshot.submittedPrompt}
                </p>
              </div>

              <div
                role="group"
                aria-label="Controles de reprodução da simulação"
                className="flex flex-wrap items-center gap-1.5"
              >
                <button
                  type="button"
                  data-testid="demo-prev-step"
                  aria-label="Etapa anterior"
                  disabled={snapshot.stepIndex <= 0}
                  onClick={prevStep}
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-2.5 text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--accent-editorial)] disabled:cursor-not-allowed disabled:opacity-40 lg:min-h-[34px] lg:min-w-[34px]"
                  title="Etapa anterior"
                >
                  <StepBackIcon className="h-3.5 w-3.5" />
                  <span className="hidden xl:inline">Anterior</span>
                </button>

                <button
                  type="button"
                  data-testid="demo-play-pause"
                  aria-label={snapshot.isPaused ? 'Continuar simulação' : 'Pausar simulação'}
                  disabled={isCompleted}
                  onClick={togglePause}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-recessed)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-editorial)] disabled:cursor-not-allowed disabled:opacity-40 lg:min-h-[34px]"
                >
                  {snapshot.isPaused ? (
                    <>
                      <PlayIcon className="h-3.5 w-3.5" />
                      <span>Continuar</span>
                    </>
                  ) : (
                    <>
                      <PauseIcon className="h-3.5 w-3.5" />
                      <span>Pausar</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  data-testid="demo-next-step"
                  aria-label="Próxima etapa"
                  disabled={snapshot.stepIndex >= snapshot.totalSteps - 1}
                  onClick={nextStep}
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-2.5 text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--accent-editorial)] disabled:cursor-not-allowed disabled:opacity-40 lg:min-h-[34px] lg:min-w-[34px]"
                  title="Próxima etapa"
                >
                  <span className="hidden xl:inline">Próxima</span>
                  <StepForwardIcon className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  data-testid="demo-skip-end"
                  aria-label="Pular para o resultado"
                  title="Pular para o resultado"
                  disabled={isCompleted}
                  onClick={skipToEnd}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-2.5 text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--accent-editorial)] disabled:cursor-not-allowed disabled:opacity-40 lg:min-h-[34px]"
                >
                  <SkipEndIcon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Pular para o resultado</span>
                </button>

                <button
                  type="button"
                  data-testid="restart-simulation-button"
                  aria-label="Reiniciar simulação"
                  title="Reiniciar simulação"
                  onClick={() => {
                    setMobileTab('site');
                    resetSimulation();
                  }}
                  className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-recessed)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-editorial)] lg:min-h-[34px]"
                >
                  <ReloadIcon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Reiniciar simulação</span>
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
                aria-label="Alternar entre Site e Documentos"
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
                  Site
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
                  Documentos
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
                    ? 'relative z-10 flex h-[calc(100svh-6.5rem)] min-h-[540px] flex-col sm:h-[calc(100svh-5.5rem)] lg:h-[calc(100svh-5.25rem)] lg:min-h-[620px]'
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
                  auditAlert={snapshot.auditAlert}
                />
              </div>

              <div
                ref={docsWrapRef}
                data-testid="demo-docs-stage"
                className={
                  isCompleted
                    ? 'relative z-0 flex h-[clamp(500px,72svh,760px)] flex-col'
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
    </section>
  );
}
