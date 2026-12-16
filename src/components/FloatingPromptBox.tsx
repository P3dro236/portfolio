import { useState } from 'react';
import type { SimulationPhase } from '../simulation/types';
import { DEMO_PROMPT } from '../simulation/workspaceData';
import { ArrowUpIcon, CheckIcon } from './Icons';

interface FloatingPromptBoxProps {
  phase: SimulationPhase;
  onSend: (promptText: string) => void;
}

export function FloatingPromptBox({ phase, onSend }: FloatingPromptBoxProps) {
  const [promptText, setPromptText] = useState(DEMO_PROMPT);

  const isComposerPhase =
    phase === 'waiting' || phase === 'prompt_ready' || phase === 'prompt_sending';

  if (!isComposerPhase) {
    return null;
  }

  const isSending = phase === 'prompt_sending';
  const canSend = !isSending && promptText.trim().length > 0;

  return (
    <div data-testid="floating-prompt-box" className="mx-auto w-full max-w-[880px]">
      <div
        className={`rounded-[24px] border bg-[var(--bg-surface)] p-4 transition-[border-color,opacity,transform] duration-150 ease-out sm:px-6 sm:pt-5 sm:pb-4 ${
          isSending
            ? 'scale-[0.99] border-[var(--accent-editorial)] opacity-85'
            : 'border-[var(--border-strong)] hover:border-[var(--text-muted)] focus-within:border-[var(--accent-editorial)]'
        }`}
      >
        {/* Context indicator strip */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-[var(--text-muted)]">
          <span>Roteiro demonstrativo · Clique em Enviar para assistir</span>
          <span className="tabular-nums">Contexto: 4 Agentes · Markdown</span>
        </div>

        {/* Upper editable multiline prompt input */}
        <div className="px-1 pb-3">
          <label htmlFor="demo-prompt-input" className="sr-only">
            Prompt de demonstração da plataforma
          </label>
          <textarea
            id="demo-prompt-input"
            rows={7}
            value={promptText}
            disabled={isSending}
            onChange={(event) => setPromptText(event.target.value)}
            onKeyDown={(event) => {
              if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
                event.preventDefault();
                if (canSend) {
                  onSend(promptText);
                }
              }
            }}
            placeholder="Descreva o site e a documentação a serem construídos..."
            className="w-full resize-y rounded-sm bg-transparent text-xs leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-active)] sm:text-sm"
          />
        </div>

        {/* Bottom action bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span
            title="Simulação local determinística — executada inteiramente no navegador sem chamadas reais de IA"
            className="inline-flex min-h-[36px] items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]"
          >
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            <span>Simulação Local</span>
            <span className="sr-only">
              {' '}
              — demonstração determinística sem backend ou IA real
            </span>
          </span>

          <button
            type="button"
            data-testid="prompt-send-button"
            aria-label={isSending ? 'Enviando prompt' : 'Enviar prompt'}
            disabled={!canSend}
            onClick={() => onSend(promptText)}
            className={`inline-flex h-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-3 transition-[background-color,transform] duration-150 ease-out ${
              isSending
                ? 'cursor-wait bg-[var(--accent-done)] text-[var(--ink-paper)]'
                : !canSend
                  ? 'cursor-not-allowed bg-white/15 text-[var(--text-muted)]'
                  : 'cursor-pointer bg-[var(--bg-paper)] text-[var(--ink-paper)] hover:opacity-90 active:scale-95'
            }`}
          >
            {isSending ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                <CheckIcon className="h-4 w-4" />
                <span>Enviando</span>
              </span>
            ) : (
              <ArrowUpIcon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
