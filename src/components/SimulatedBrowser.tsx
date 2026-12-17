import { memo, useState } from 'react';
import type { RefObject } from 'react';
import { useLocale } from '../i18n/LocaleContext';
import type { AuditAlert, SimulationPhase, ViewportMode } from '../simulation/types';
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  LockIcon,
  MonitorIcon,
  ReloadIcon,
  SmartphoneIcon,
} from './Icons';
import { AtelierKovaSite } from './preview/AtelierKovaSite';

interface SimulatedBrowserProps {
  phase: SimulationPhase;
  htmlStep: number;
  cssStep: number;
  viewportMode: ViewportMode;
  mobileMenuFixed: boolean;
  auditAlert: AuditAlert | null;
  className?: string;
  onOpenFullscreen?: (viewport: ViewportMode) => void;
  fullscreenTriggerRef?: RefObject<HTMLButtonElement | null>;
}

export const SimulatedBrowser = memo(function SimulatedBrowser({
  phase,
  htmlStep,
  cssStep,
  viewportMode,
  mobileMenuFixed,
  auditAlert,
  className = '',
  onOpenFullscreen,
  fullscreenTriggerRef,
}: SimulatedBrowserProps) {
  const { locale } = useLocale();
  const isEn = locale === 'en';
  const [manualViewport, setManualViewport] = useState<ViewportMode | null>(null);
  const canToggleViewport = phase === 'completed';
  const activeViewport = canToggleViewport && manualViewport ? manualViewport : viewportMode;
  const isEmbeddedPreview = typeof onOpenFullscreen === 'function';
  const canOpenFullscreen = isEmbeddedPreview && phase === 'completed';

  const currentUrl = htmlStep === 0 ? 'about:blank' : 'https://atelier-kova.local';

  const stageBadge =
    htmlStep === 0
      ? isEn
        ? 'Blank'
        : 'Em branco'
      : phase === 'html_building'
        ? `HTML ${htmlStep}/6`
        : phase === 'css_building'
          ? `CSS ${cssStep}/8`
          : phase === 'auditing'
            ? isEn
              ? '375px Audit'
              : 'Auditoria 375px'
            : phase === 'correcting'
              ? isEn
                ? 'Fix applied'
                : 'Correção aplicada'
              : isEn
                ? 'Build complete'
                : 'Build concluído';

  const tabDotClass =
    htmlStep === 0
      ? 'bg-[var(--text-muted)]'
      : phase === 'auditing'
        ? 'bg-[var(--accent-warn)]'
        : phase === 'completed'
          ? 'bg-[var(--accent-done)]'
          : 'bg-[var(--accent-active)]';

  return (
    <section
      aria-label={isEn ? 'Simulated browser' : 'Navegador simulado'}
      className={`flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] ${className}`.trim()}
    >
      {/* Browser Tab Bar */}
      <div className="flex items-end justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-3 pt-2">
        <div className="flex min-w-0 flex-1 items-end gap-2">
          <div className="flex shrink-0 items-center gap-1.5 pb-2.5 pr-1" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" />
          </div>
          <div className="-mb-px flex min-w-0 items-center gap-2 border-x border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]">
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${tabDotClass}`} />
            <span className="truncate">
              {htmlStep === 0
                ? isEn
                  ? 'New tab'
                  : 'Nova aba'
                : isEn
                  ? 'Atelier Kova — Architecture'
                  : 'Atelier Kova — Arquitetura'}
            </span>
          </div>
        </div>

        <span className="tabular-nums shrink-0 pb-2 text-[11px] font-medium text-[var(--text-secondary)]">
          {stageBadge}
        </span>
      </div>

      {/* Browser Address & Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2">
        <div className="flex items-center gap-1.5 text-[var(--text-muted)]">
          <span className="p-1" aria-hidden="true">
            <ArrowLeftIcon className="h-3.5 w-3.5" />
          </span>
          <span className="p-1" aria-hidden="true">
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </span>
          <span className="p-1" aria-hidden="true">
            <ReloadIcon className="h-3.5 w-3.5" />
          </span>
        </div>

        <div className="flex min-w-[180px] flex-1 items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-2.5 py-1 text-xs text-[var(--text-secondary)]">
          <LockIcon className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
          <span className="truncate font-mono text-[11px]">{currentUrl}</span>
        </div>

        <div
          role="group"
          aria-label={isEn ? 'Switch viewport width' : 'Alternar largura da viewport'}
          className="flex items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-recessed)] p-0.5"
        >
          <button
            type="button"
            disabled={!canToggleViewport}
            aria-pressed={activeViewport === 'desktop'}
            onClick={() => setManualViewport('desktop')}
            className={`inline-flex min-h-[44px] items-center gap-1 px-3 py-1 text-[11px] transition-colors lg:min-h-[32px] ${
              activeViewport === 'desktop'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                : 'text-[var(--text-muted)]'
            } ${!canToggleViewport ? 'cursor-default' : 'cursor-pointer hover:text-[var(--text-primary)]'}`}
            title={
              canToggleViewport
                ? isEn
                  ? 'Desktop view'
                  : 'Visualizar Desktop'
                : isEn
                  ? 'Controlled by timeline'
                  : 'Controlado pela linha do tempo'
            }
          >
            <MonitorIcon className="h-3.5 w-3.5" />
            <span>Desktop</span>
          </button>
          <button
            type="button"
            disabled={!canToggleViewport}
            aria-pressed={activeViewport === 'mobile'}
            onClick={() => setManualViewport('mobile')}
            className={`tabular-nums inline-flex min-h-[44px] items-center gap-1 px-3 py-1 text-[11px] transition-colors lg:min-h-[32px] ${
              activeViewport === 'mobile'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                : 'text-[var(--text-muted)]'
            } ${!canToggleViewport ? 'cursor-default' : 'cursor-pointer hover:text-[var(--text-primary)]'}`}
            title={
              canToggleViewport
                ? isEn
                  ? 'Mobile view (375px)'
                  : 'Visualizar Mobile (375px)'
                : isEn
                  ? 'Controlled by timeline'
                  : 'Controlado pela linha do tempo'
            }
          >
            <SmartphoneIcon className="h-3.5 w-3.5" />
            <span>375px</span>
          </button>
        </div>

        {canOpenFullscreen && (
          <button
            ref={fullscreenTriggerRef}
            type="button"
            data-testid="demo-browser-fullscreen-trigger"
            onClick={() => onOpenFullscreen(activeViewport)}
            className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[#0e0f0e] transition-[transform,opacity] duration-150 ease-out hover:opacity-90 active:scale-[0.98] lg:min-h-[32px]"
          >
            <span>{isEn ? 'View fullscreen' : 'Ver em tela cheia'}</span>
            <span aria-hidden="true">↗</span>
          </button>
        )}
      </div>

      {/* Inline Audit / Correction Banner */}
      <div role="status" aria-live="polite">
        {auditAlert && (
          <div
            data-testid="browser-audit-banner"
            className={`tabular-nums flex items-start gap-2.5 border-b px-3 py-2 text-xs ${
              auditAlert.severity === 'warning'
                ? 'border-[#f59e0b]/30 bg-[#f59e0b]/10 text-[#fde68a]'
                : 'border-[#22c55e]/30 bg-[#22c55e]/10 text-[#bbf7d0]'
            }`}
          >
            {auditAlert.severity === 'warning' ? (
              <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#f59e0b]" />
            ) : (
              <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#22c55e]" />
            )}
            <div className="min-w-0 flex-1">
              <div className="font-medium">
                [{auditAlert.agent}] {auditAlert.title}
              </div>
              <div className="mt-0.5 opacity-90">{auditAlert.detail}</div>
              <div className="mt-0.5 text-[11px] opacity-80">{auditAlert.action}</div>
            </div>
          </div>
        )}
      </div>

      {/* Viewport Render Area — overflow-hidden when embedded so wheel scrolling never traps the user */}
      <div
        className={`relative min-h-0 flex-1 bg-[var(--bg-recessed)] p-2 sm:p-3 ${
          isEmbeddedPreview ? 'overflow-hidden' : 'overflow-y-auto overflow-x-hidden'
        }`}
      >
        {phase === 'auditing' && (
          <div
            data-testid="audit-scanner-overlay"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2 top-2 bottom-2 z-20 mx-auto max-w-[375px] overflow-hidden border border-[#f59e0b]/55"
          >
            <div className="audit-scanner-beam h-0.5 w-full bg-[#f59e0b]" />
            <div className="absolute top-2 right-2 rounded-sm border border-[#d4a359]/40 bg-[var(--bg-canvas)]/90 px-2 py-0.5 font-mono text-[10px] text-[#e6c184]">
              {isEn ? 'Audit Scanner · 375px' : 'Scanner de Auditoria · 375px'}
            </div>
          </div>
        )}
        <div
          inert={isEmbeddedPreview || undefined}
          className={`[container-type:inline-size] mx-auto min-h-full overflow-hidden border border-[var(--border-hairline)] bg-white transition-[max-width] duration-300 ease-out ${
            activeViewport === 'mobile' ? 'max-w-[375px]' : 'max-w-full'
          } ${phase === 'completed' ? 'demo-showcase-site-settle' : ''} ${
            isEmbeddedPreview ? 'pointer-events-none select-none' : ''
          }`}
        >
          <AtelierKovaSite
            htmlStep={htmlStep}
            cssStep={cssStep}
            viewportMode={activeViewport}
            mobileMenuFixed={mobileMenuFixed}
          />
        </div>

        {/* Click-to-open-fullscreen surface (matches #projetos UX — zero nested scroll trap) */}
        {canOpenFullscreen && (
          <button
            type="button"
            data-testid="demo-browser-stage-open"
            onClick={() => onOpenFullscreen(activeViewport)}
            aria-label={
              isEn
                ? 'Open simulated Atelier Kova website fullscreen to browse and scroll'
                : 'Abrir site simulado Atelier Kova em tela cheia para navegar e rolar'
            }
            className="group absolute inset-0 z-20 flex cursor-zoom-in items-end text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]"
          >
            <span className="pointer-events-none flex w-full items-center justify-between border-t border-[var(--border-hairline)] bg-[#0e0f0e]/88 px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] transition-colors duration-150 group-hover:bg-[#0e0f0e]/95 group-hover:text-[var(--text-primary)]">
              <span>
                {isEn
                  ? 'Click the preview or "View fullscreen" to explore and scroll smoothly'
                  : 'Clique no site ou em "Ver em tela cheia" para explorar e rolar sem travar a página'}
              </span>
              <span className="hidden text-[var(--accent)] sm:inline">
                {isEn ? 'Fullscreen ↗' : 'Tela cheia ↗'}
              </span>
            </span>
          </button>
        )}
      </div>
    </section>
  );
});
