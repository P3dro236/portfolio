import { useState } from 'react';
import type { SimulationPhase } from '../simulation/types';
import { DEMO_PROMPT } from '../simulation/workspaceData';
import {
  ArrowUpIcon,
  CheckIcon,
  ChevronDownIcon,
  MicIcon,
  PlusIcon,
  SlidersIcon,
} from './Icons';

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
          <span>Especificação do projeto · Editável antes do envio</span>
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

        {/* Bottom Gemini-inspired action bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {/* Left controls: + and Tools */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Adicionar anexo (demonstrativo)"
              aria-disabled="true"
              tabIndex={-1}
              title="Controle demonstrativo da interface"
              className="inline-flex h-10 w-10 cursor-default items-center justify-center rounded-full text-[var(--text-secondary)] opacity-80"
            >
              <PlusIcon className="h-4 w-4" />
            </button>

            <button
              type="button"
              aria-disabled="true"
              tabIndex={-1}
              title="Ferramentas ativas na simulação: HTML, CSS, Markdown Workspace, Auditoria"
              className="inline-flex h-10 cursor-default items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[var(--text-secondary)] opacity-85"
            >
              <SlidersIcon className="h-3.5 w-3.5" />
              <span>Ferramentas</span>
            </button>
          </div>

          {/* Center + Right controls: Model selector, Audio, Primary Send */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Modelo selecionado: Gemini Neon (demonstrativo)"
              aria-disabled="true"
              tabIndex={-1}
              title="Seletor visual da demonstração"
              className="inline-flex h-10 cursor-default items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[var(--text-primary)] opacity-90"
            >
              <span>Gemini Neon</span>
              <ChevronDownIcon className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            </button>

            <button
              type="button"
              aria-label="Entrada por voz (demonstrativo)"
              aria-disabled="true"
              tabIndex={-1}
              title="Controle demonstrativo da interface"
              className="hidden h-10 w-10 cursor-default items-center justify-center rounded-full text-[var(--text-secondary)] opacity-80 sm:inline-flex"
            >
              <MicIcon className="h-4 w-4" />
            </button>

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
    </div>
  );
}
