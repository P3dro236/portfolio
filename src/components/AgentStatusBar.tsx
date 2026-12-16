import { memo } from 'react';
import type { ReactNode } from 'react';
import type { AgentId, AgentInfo, AgentStatus, SimulationPhase } from '../simulation/types';

interface AgentStatusBarProps {
  phase: SimulationPhase;
  stepIndex: number;
  totalSteps: number;
  elapsedMs: number;
  agents: AgentInfo[];
  actions?: ReactNode;
}

const PHASE_STEPS: { key: SimulationPhase; label: string }[] = [
  { key: 'waiting', label: 'Aguardando' },
  { key: 'prompt_ready', label: 'Pronto' },
  { key: 'prompt_sending', label: 'Envio' },
  { key: 'prompt_sent', label: 'Briefing' },
  { key: 'html_building', label: 'HTML' },
  { key: 'css_building', label: 'CSS' },
  { key: 'auditing', label: 'Auditoria' },
  { key: 'correcting', label: 'Correção' },
  { key: 'completed', label: 'Concluído' },
];

const AGENT_STATUS_STYLES: Record<AgentStatus, { dot: string; label: string }> = {
  idle: { dot: 'bg-[var(--text-muted)]', label: 'Em espera' },
  active: { dot: 'bg-[var(--accent-active)]', label: 'Ativo' },
  reviewing: { dot: 'bg-[var(--accent-warn)]', label: 'Revisando' },
  done: { dot: 'bg-[var(--accent-done)]', label: 'Concluído' },
};

const AGENT_ACCENTS: Record<AgentId, { color: string }> = {
  orchestrator: { color: 'var(--accent)' },
  architect: { color: '#ecece7' },
  developer: { color: '#a8aba5' },
  auditor: { color: '#d4a359' },
};

export const AgentStatusBar = memo(function AgentStatusBar({
  phase,
  stepIndex,
  totalSteps,
  elapsedMs,
  agents,
  actions,
}: AgentStatusBarProps) {
  const currentPhasePos = PHASE_STEPS.findIndex((item) => item.key === phase);
  const currentPhaseLabel = PHASE_STEPS[currentPhasePos]?.label ?? phase;
  const elapsedFormatted = (elapsedMs / 1000).toFixed(1);

  return (
    <div className="mb-2 shrink-0 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        Fase atual da simulação: {currentPhaseLabel}
      </div>

      {/* Compact phase stepper, clock, and workspace launcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-3 py-1.5">
        <div className="flex flex-wrap items-center gap-1" aria-label="Linha do tempo da simulação">
          {PHASE_STEPS.map((item, idx) => {
            const isCurrent = item.key === phase;
            const isDone = idx < currentPhasePos || (phase === 'completed' && idx === currentPhasePos);
            return (
              <span
                key={item.key}
                className={`px-1.5 py-0.5 text-[11px] font-medium ${
                  isCurrent
                    ? 'inline-block border border-[var(--accent-active)]/50 bg-[var(--accent-active)]/15 text-[var(--text-primary)]'
                    : isDone
                      ? 'hidden text-[var(--accent-done)] sm:inline-block'
                      : 'hidden text-[var(--text-muted)] sm:inline-block'
                }`}
              >
                {item.label}
              </span>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <div className="tabular-nums flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <span>
              Etapa {Math.max(0, stepIndex + 1)}/{totalSteps}
            </span>
            <span className="text-[var(--border-strong)]">|</span>
            <span>{elapsedFormatted}s</span>
          </div>
          {actions}
        </div>
      </div>

      {/* Animated Agent Handoff Pipeline Strip */}
      <div
        aria-hidden="true"
        className="hidden items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-3 py-1.5 sm:flex"
      >
        {agents.map((agent, idx) => {
          const isLive = agent.status === 'active' || agent.status === 'reviewing';
          const accent = AGENT_ACCENTS[agent.id];
          return (
            <div key={agent.id} className="flex flex-1 items-center gap-2">
              <div className="flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full transition-transform duration-150"
                  style={{
                    backgroundColor: isLive || agent.status === 'done' ? accent.color : '#57534e',
                    transform: isLive ? 'scale(1.2)' : 'scale(1)',
                  }}
                />
                <span
                  className={`text-[10px] font-medium uppercase tracking-wider ${
                    isLive ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {agent.name}
                </span>
              </div>
              {idx < agents.length - 1 && (
                <div className="relative h-px flex-1 overflow-hidden bg-[var(--border-hairline)]">
                  {isLive && (
                    <div
                      className="handoff-flow-pulse h-full w-1/2 opacity-75"
                      style={{
                        backgroundColor: accent.color,
                      }}
                    />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Compact 4-Agent Handoff Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4">
        {agents.map((agent, idx) => {
          const style = AGENT_STATUS_STYLES[agent.status];
          const isLive = agent.status === 'active' || agent.status === 'reviewing';
          const accent = AGENT_ACCENTS[agent.id];
          const cellBorderClass =
            idx === 0
              ? ''
              : idx === 1
                ? 'border-l border-[var(--border-hairline)]'
                : idx === 2
                  ? 'border-t border-[var(--border-hairline)] lg:border-t-0 lg:border-l'
                  : 'border-t border-l border-[var(--border-hairline)] lg:border-t-0';

          return (
            <div
              key={agent.id}
              className={`min-w-0 px-3 py-2 transition-colors duration-150 ${cellBorderClass} ${
                isLive ? 'bg-white/[0.03]' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`}
                    style={isLive ? { backgroundColor: accent.color } : undefined}
                  />
                  <span className="truncate text-xs font-medium text-[var(--text-primary)]">
                    {agent.name}
                  </span>
                </div>
                <span className="shrink-0 text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  {style.label}
                </span>
              </div>
              <p
                className="tabular-nums mt-0.5 truncate text-[11px] text-[var(--text-secondary)]"
                title={agent.task}
              >
                {agent.task}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
});
