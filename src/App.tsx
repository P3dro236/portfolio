import { useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AgentStatusBar } from './components/AgentStatusBar';
import { AgentWorkspacePanel } from './components/AgentWorkspacePanel';
import { ContactSection } from './components/ContactSection';
import { ExperienceSection } from './components/ExperienceSection';
import { FloatingPromptBox } from './components/FloatingPromptBox';
import { HeroSection } from './components/HeroSection';
import {
  CheckIcon,
  PauseIcon,
  PlayIcon,
  ReloadIcon,
  SkipEndIcon,
  StepBackIcon,
  StepForwardIcon,
} from './components/Icons';
import { PlatformHeader } from './components/PlatformHeader';
import { ProjectsSection } from './components/ProjectsSection';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { SimulatedBrowser } from './components/SimulatedBrowser';
import { TechConstellationSection } from './components/TechConstellationSection';
import { WindowsFileExplorer } from './components/WindowsFileExplorer';
import { useSimulationTimeline } from './simulation/useSimulationTimeline';
import { useSmoothScroll } from './hooks/useSmoothScroll';

export function App() {
  useSmoothScroll();
  const demoStageRef = useRef<HTMLElement | null>(null);
  const {
    snapshot,
    submitPrompt,
    resetSimulation,
    togglePause,
    prevStep,
    nextStep,
    toggleSpeed,
    skipToEnd,
  } = useSimulationTimeline(demoStageRef);
  const [mobileTab, setMobileTab] = useState<'site' | 'docs'>('site');

  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <ScrollProgressBar />
      <PlatformHeader />

      <main>
        {/* 01 · Hero / Apresentação do profissional */}
        <HeroSection />

        {/* 02 · Sobre mim */}
        <AboutSection />

        {/* 03 · Competências e tecnologias */}
        <TechConstellationSection />

        {/* 04 · Projetos reais */}
        <ProjectsSection />

        {/* 05 · Desenvolvimento assistido por IA (meio da jornada narrativa) */}
        <section
          id="demo-stage"
          ref={demoStageRef}
          aria-label="Experiência interativa de desenvolvimento assistido por IA"
          className="scroll-mt-16 border-b border-[var(--border-hairline)] bg-[var(--bg-recessed)]"
        >
          <div
            className={`mx-auto px-3 sm:px-6 ${
              snapshot.isBrowserExpanded
                ? 'max-w-[1680px] py-3 sm:py-4'
                : 'max-w-[1120px] py-20 sm:py-28'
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
                  <WindowsFileExplorer snapshot={snapshot} />
                </div>
              </div>
            ) : (
              <div
                data-testid="expanded-workbench"
                className="lg:flex lg:h-[clamp(580px,calc(100svh-5.25rem),840px)] lg:flex-col"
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
                    {snapshot.reducedMotion && snapshot.phase !== 'completed' && (
                      <span className="hidden rounded border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-2 py-1 text-[10px] text-[var(--text-secondary)] sm:inline-block">
                        Avanço manual (Movimento reduzido)
                      </span>
                    )}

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
                      disabled={snapshot.phase === 'completed'}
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
                      data-testid="demo-speed-toggle"
                      aria-pressed={snapshot.speed === 2}
                      aria-label={`Velocidade atual ${snapshot.speed}x. Alternar entre 1x e 2x`}
                      onClick={toggleSpeed}
                      className={`tabular-nums inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg border px-2.5 text-xs font-medium transition-colors lg:min-h-[34px] lg:min-w-[36px] ${
                        snapshot.speed === 2
                          ? 'border-[var(--accent-editorial)] bg-[var(--accent-editorial)]/18 text-[var(--text-primary)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-recessed)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {snapshot.speed}x
                    </button>

                    <button
                      type="button"
                      data-testid="demo-skip-end"
                      disabled={snapshot.phase === 'completed'}
                      onClick={skipToEnd}
                      className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-2.5 text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--accent-editorial)] disabled:cursor-not-allowed disabled:opacity-40 lg:min-h-[34px]"
                    >
                      <SkipEndIcon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Pular para o resultado</span>
                    </button>

                    <button
                      type="button"
                      data-testid="restart-simulation-button"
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
                  actions={<WindowsFileExplorer snapshot={snapshot} />}
                />

                {/* Mobile & Tablet (< 1024px) Site / Documentos Switcher Tabs */}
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

                {/* Integrated ~50/50 Browser & Large Document Reader */}
                <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)]">
                  <div
                    className={`h-[70svh] min-h-[480px] flex-col lg:flex lg:h-full lg:min-h-0 ${
                      mobileTab === 'site' ? 'flex' : 'hidden'
                    }`}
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
                    className={`h-[70svh] min-h-[480px] flex-col lg:flex lg:h-full lg:min-h-0 ${
                      mobileTab === 'docs' ? 'flex' : 'hidden'
                    }`}
                  >
                    <AgentWorkspacePanel snapshot={snapshot} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 06 · Experiência profissional e formação */}
        <ExperienceSection />

        {/* 07 · Contato (inversão de polaridade editorial) */}
        <ContactSection />
      </main>
    </div>
  );
}

export default App;
