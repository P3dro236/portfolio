import { useLocale } from '../i18n/LocaleContext';
import type { Locale } from '../i18n/locale';
import type { SimulationPhase } from '../simulation/types';
import { getDemoPrompt } from '../simulation/workspaceData';
import { ArrowUpIcon, CheckIcon } from './Icons';

interface FloatingPromptBoxProps {
  phase: SimulationPhase;
  onSend: (promptText: string) => void;
}

const PROMPT_BOX_COPY: Record<
  Locale,
  {
    stripLeft: string;
    stripRight: string;
    inputLabel: string;
    badgeTitle: string;
    badgeLabel: string;
    badgeSr: string;
    sendingAria: string;
    sendAria: string;
    sendingLabel: string;
  }
> = {
  pt: {
    stripLeft: 'Prompt fixo da demonstração. Clique em Enviar para assistir.',
    stripRight: 'Contexto: 4 agentes e arquivos Markdown',
    inputLabel: 'Prompt de demonstração da plataforma',
    badgeTitle:
      'Simulação local determinística — executada inteiramente no navegador sem chamadas reais de IA',
    badgeLabel: 'Simulação Local',
    badgeSr: ' — demonstração determinística sem backend ou IA real',
    sendingAria: 'Enviando prompt',
    sendAria: 'Enviar prompt',
    sendingLabel: 'Enviando',
  },
  en: {
    stripLeft: 'Fixed demo prompt. Click Send to watch the workflow.',
    stripRight: 'Context: 4 agents and Markdown files',
    inputLabel: 'Platform demo prompt',
    badgeTitle:
      'Deterministic local simulation — runs entirely in the browser with no live AI calls',
    badgeLabel: 'Local Simulation',
    badgeSr: ' — deterministic demo with no backend or live AI',
    sendingAria: 'Sending prompt',
    sendAria: 'Send prompt',
    sendingLabel: 'Sending',
  },
};

export function FloatingPromptBox({ phase, onSend }: FloatingPromptBoxProps) {
  const { locale } = useLocale();
  const copy = PROMPT_BOX_COPY[locale];
  const promptText = getDemoPrompt(locale);

  const isComposerPhase =
    phase === 'waiting' || phase === 'prompt_ready' || phase === 'prompt_sending';

  if (!isComposerPhase) {
    return null;
  }

  const isSending = phase === 'prompt_sending';
  const canSend = !isSending;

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
          <span>{copy.stripLeft}</span>
          <span className="tabular-nums">{copy.stripRight}</span>
        </div>

        {/* Upper read-only multiline prompt preview */}
        <div className="px-1 pb-3">
          <label htmlFor="demo-prompt-input" className="sr-only">
            {copy.inputLabel}
          </label>
          <textarea
            id="demo-prompt-input"
            rows={7}
            value={promptText}
            readOnly
            aria-readonly="true"
            disabled={isSending}
            onKeyDown={(event) => {
              if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
                event.preventDefault();
                if (canSend) {
                  onSend(promptText);
                }
              }
            }}
            className="w-full cursor-default resize-none rounded-sm bg-transparent text-xs leading-relaxed text-[var(--text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-active)] sm:text-sm"
          />
        </div>

        {/* Bottom action bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span
            title={copy.badgeTitle}
            className="inline-flex min-h-[36px] items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]"
          >
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            <span>{copy.badgeLabel}</span>
            <span className="sr-only">{copy.badgeSr}</span>
          </span>

          <button
            type="button"
            data-testid="prompt-send-button"
            aria-label={isSending ? copy.sendingAria : copy.sendAria}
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
                <span>{copy.sendingLabel}</span>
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
