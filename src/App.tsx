import { useRef } from 'react';
import { AboutSection } from './components/AboutSection';
import { AgentStatusBar } from './components/AgentStatusBar';
import { AgentWorkspacePanel } from './components/AgentWorkspacePanel';
import { ContactSection } from './components/ContactSection';
import { ExperienceSection } from './components/ExperienceSection';
import { FloatingPromptBox } from './components/FloatingPromptBox';
import { HeroSection } from './components/HeroSection';
import { CheckIcon, ReloadIcon } from './components/Icons';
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
  const { snapshot, submitPrompt, resetSimulation } = useSimulationTimeline(demoStageRef);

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
            className={`mx-auto px-4 py-20 sm:px-8 sm:py-28 ${
              snapshot.isBrowserExpanded ? 'max-w-[1640px]' : 'max-w-[1120px]'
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
              <div data-testid="expanded-workbench">
                {/* Compact submitted prompt bar + Replay control */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2">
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

                  {snapshot.phase === 'completed' && (
                    <button
                      type="button"
                      data-testid="restart-simulation-button"
                      onClick={resetSimulation}
                      className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-recessed)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-editorial)]"
                    >
                      <ReloadIcon className="h-3.5 w-3.5" />
                      <span>Reiniciar simulação</span>
                    </button>
                  )}
                </div>

                <AgentStatusBar
                  phase={snapshot.phase}
                  stepIndex={snapshot.stepIndex}
                  totalSteps={snapshot.totalSteps}
                  elapsedMs={snapshot.elapsedMs}
                  agents={snapshot.agents}
                  actions={<WindowsFileExplorer snapshot={snapshot} />}
                />

                {/* Integrated 70% Browser / 30% Agent Workspace layout */}
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,7fr)_minmax(360px,3fr)]">
                  <SimulatedBrowser
                    phase={snapshot.phase}
                    htmlStep={snapshot.htmlStep}
                    cssStep={snapshot.cssStep}
                    viewportMode={snapshot.viewportMode}
                    mobileMenuFixed={snapshot.mobileMenuFixed}
                    auditAlert={snapshot.auditAlert}
                  />

                  <AgentWorkspacePanel snapshot={snapshot} />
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
