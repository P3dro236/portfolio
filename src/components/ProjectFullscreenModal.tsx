import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { RefObject } from 'react';
import { useLocale } from '../i18n/LocaleContext';
import type { Locale } from '../i18n/locale';
import { CloseIcon } from './Icons';
import { ChatbotDemoPanel } from './ChatbotDemoPanel';
import { prefersReducedMotion } from '../utils/viewport';

export interface RealProject {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  status: string;
  built: string;
  problem: string;
  contribution: string;
  technologies: string[];
  challenges: string;
  results: string;
  liveUrl?: string;
  embedUrl?: string;
  repoUrl?: string;
  previewType: 'iframe' | 'desktop-app' | 'chatbot-demo' | 'media';
  posterUrl?: string;
  videoUrl?: string;
  desktopAppMeta?: {
    windowTitle: string;
    version: string;
    iconUrl: string;
    tips: string[];
    disclaimer: string;
  };
  mediaSlot?: {
    eyebrow?: string;
    heading?: string;
    environment: string;
    instructions: string;
    steps?: { step: string; title: string; detail: string }[];
  };
}

interface ProjectFullscreenModalProps {
  project: RealProject | null;
  originRect: DOMRect | null;
  returnFocusRef: RefObject<HTMLElement | null>;
  onClose: () => void;
}

const MODAL_COPY: Record<
  Locale,
  {
    archModalEyebrow: (status: string) => string;
    archStageEyebrow: string;
    stepPrefix: string;
    viewGithub: string;
    dialogAria: (title: string) => string;
    openShort: string;
    openNewTab: string;
    viewRepo: string;
    closeAria: string;
    closeLabel: string;
    offlineTitle: string;
    offlineBody: (title: string) => string;
    iframeFailedTitle: string;
    iframeFailedBody: string;
    expandingAlt: (title: string) => string;
    connectingLive: string;
    loadingLive: (url: string) => string;
    liveIframeTitle: (title: string) => string;
    desktopFailedTitle: string;
    desktopFailedBody: (title: string) => string;
    desktopIframeTitle: (title: string) => string;
    desktopGuideAria: string;
    desktopGuideEyebrow: string;
    desktopGuideHeading: string;
    desktopResetBtn: string;
  }
> = {
  pt: {
    archModalEyebrow: (status) => `Arquitetura Local · ${status}`,
    archStageEyebrow: 'Arquitetura & Fluxo Local',
    stepPrefix: 'Passo',
    viewGithub: 'Ver código no GitHub ↗',
    dialogAria: (title) => `Preview em tela cheia: ${title}`,
    openShort: 'Abrir ↗',
    openNewTab: 'Abrir em nova aba',
    viewRepo: 'Ver repositório',
    closeAria: 'Fechar preview em tela cheia',
    closeLabel: 'Fechar',
    offlineTitle: 'Sem conexão com a internet',
    offlineBody: (title) => `Não foi possível carregar o preview interativo de ${title} offline.`,
    iframeFailedTitle: 'Preview incorporado indisponível',
    iframeFailedBody:
      'O servidor externo bloqueou ou demorou para responder dentro da moldura. Você pode acessar o site publicado diretamente.',
    expandingAlt: (title) => `Expandindo preview de ${title}`,
    connectingLive: 'Conectando versão ao vivo...',
    loadingLive: (url) => `Carregando aplicação ao vivo (${url})...`,
    liveIframeTitle: (title) => `Preview interativo ao vivo de ${title}`,
    desktopFailedTitle: 'Demonstração interativa indisponível',
    desktopFailedBody: (title) =>
      `Não foi possível carregar o aplicativo incorporado de ${title} neste navegador.`,
    desktopIframeTitle: (title) => `Aplicativo desktop interativo: ${title}`,
    desktopGuideAria: 'Guia interativo da demonstração',
    desktopGuideEyebrow: 'App Desktop ao Vivo · Electron',
    desktopGuideHeading: 'Teste o fluxo completo',
    desktopResetBtn: 'Recarregar exemplo fictício',
  },
  en: {
    archModalEyebrow: (status) => `Local Architecture · ${status}`,
    archStageEyebrow: 'Local Architecture & Flow',
    stepPrefix: 'Step',
    viewGithub: 'View code on GitHub ↗',
    dialogAria: (title) => `Fullscreen preview: ${title}`,
    openShort: 'Open ↗',
    openNewTab: 'Open in new tab',
    viewRepo: 'View repository',
    closeAria: 'Close fullscreen preview',
    closeLabel: 'Close',
    offlineTitle: 'No internet connection',
    offlineBody: (title) => `Could not load the live interactive preview of ${title} while offline.`,
    iframeFailedTitle: 'Embedded preview unavailable',
    iframeFailedBody:
      'The external server blocked or timed out inside the frame. You can open the live site directly in a new tab.',
    expandingAlt: (title) => `Expanding preview of ${title}`,
    connectingLive: 'Connecting live version...',
    loadingLive: (url) => `Loading live application (${url})...`,
    liveIframeTitle: (title) => `Live interactive preview of ${title}`,
    desktopFailedTitle: 'Interactive demo unavailable',
    desktopFailedBody: (title) =>
      `Could not load the embedded ${title} application in this browser.`,
    desktopIframeTitle: (title) => `Interactive desktop app: ${title}`,
    desktopGuideAria: 'Interactive demo guide',
    desktopGuideEyebrow: 'Live Desktop App · Electron',
    desktopGuideHeading: 'Try the full workflow',
    desktopResetBtn: 'Reload sample data',
  },
};

export function ProjectArchitectureOverview({
  project,
  variant,
}: {
  project: RealProject;
  variant: 'stage' | 'modal';
}) {
  const { locale } = useLocale();
  const copy = MODAL_COPY[locale];
  const isModal = variant === 'modal';
  const eyebrow =
    project.mediaSlot?.eyebrow ??
    (isModal ? copy.archModalEyebrow(project.status) : copy.archStageEyebrow);
  const heading = project.mediaSlot?.heading ?? project.title;

  return (
    <div
      data-testid={isModal ? undefined : 'project-media-slot'}
      className={
        isModal
          ? 'w-full max-w-2xl rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8'
          : 'flex h-full w-full flex-col justify-between overflow-y-auto p-5 sm:p-8 lg:p-10'
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--text-muted)]">
        <span className="uppercase tracking-wider text-[var(--accent)]">{eyebrow}</span>
        {!isModal && <span>{project.status}</span>}
      </div>

      <div className={isModal ? 'mt-2' : 'my-auto py-4'}>
        <h3 className="font-display text-2xl font-normal text-[var(--text-primary)] sm:text-3xl">
          {heading}
        </h3>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
          {project.mediaSlot?.instructions}
        </p>

        {project.mediaSlot?.steps && (
          <ol className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {project.mediaSlot.steps.map((item) => (
              <li
                key={item.step}
                className={`rounded-md border border-[var(--border-hairline)] p-3.5 ${
                  isModal ? 'bg-[var(--bg-recessed)]' : 'bg-[var(--bg-surface)]'
                }`}
              >
                <span className="font-mono text-[11px] font-semibold text-[var(--accent)]">
                  {copy.stepPrefix} {item.step}
                </span>
                <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">{item.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {item.detail}
                </p>
              </li>
            ))}
          </ol>
        )}

        <p className="mt-4 border-l-2 border-[var(--border-strong)] pl-3 text-xs leading-relaxed text-[var(--text-primary)]">
          {project.results}
        </p>
      </div>

      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4 ${
          isModal ? 'mt-5' : ''
        }`}
      >
        <span className="font-mono text-[11px] text-[var(--text-muted)]">
          {project.mediaSlot?.environment}
        </span>
        {project.repoUrl && (
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-md bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[#0e0f0e] transition-opacity hover:opacity-90"
          >
            {copy.viewGithub}
          </a>
        )}
      </div>
    </div>
  );
}

function isCompactViewport(): boolean {
  if (typeof window === 'undefined') return true;
  return (
    window.innerWidth < 768 || (window.innerHeight <= 500 && window.innerWidth <= 1023)
  );
}

export function ProjectFullscreenModal({
  project,
  originRect,
  returnFocusRef,
  onClose,
}: ProjectFullscreenModalProps) {
  const { locale } = useLocale();
  const copy = MODAL_COPY[locale];
  const dialogRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const desktopIframeRef = useRef<HTMLIFrameElement | null>(null);
  const pushedHistoryRef = useRef(false);
  const closingRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const openRaf1Ref = useRef<number | null>(null);
  const openRaf2Ref = useRef<number | null>(null);
  const openSettleTimerRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeFailed, setIframeFailed] = useState(false);
  const [initialDesktopSrc] = useState(() =>
    project?.previewType === 'desktop-app' ? project.embedUrl : undefined,
  );
  const projectId = project?.id ?? null;
  const projectPreviewType = project?.previewType ?? null;
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  );
  const [backdropVisible, setBackdropVisible] = useState(false);
  const [flipStyle, setFlipStyle] = useState<React.CSSProperties>(() => {
    if (
      project &&
      originRect &&
      !isCompactViewport() &&
      !prefersReducedMotion() &&
      typeof window !== 'undefined' &&
      window.innerWidth > 0 &&
      window.innerHeight > 0
    ) {
      const sx = Math.max(0.1, originRect.width / window.innerWidth);
      const sy = Math.max(0.1, originRect.height / window.innerHeight);
      return {
        transformOrigin: 'top left',
        transform: `translate3d(${originRect.left}px, ${originRect.top}px, 0) scale(${sx}, ${sy})`,
        opacity: 1,
        transition: 'none',
      };
    }
    return { opacity: 0, transition: 'none' };
  });

  const finishClose = useCallback(() => {
    const returnEl = returnFocusRef.current;
    onCloseRef.current();
    requestAnimationFrame(() => {
      returnEl?.focus({ preventScroll: true });
    });
  }, [returnFocusRef]);

  const requestClose = useCallback(
    (fromPopstate = false) => {
      if (closingRef.current) return;
      closingRef.current = true;
      setBackdropVisible(false);

      if (openRaf1Ref.current !== null) {
        cancelAnimationFrame(openRaf1Ref.current);
        openRaf1Ref.current = null;
      }
      if (openRaf2Ref.current !== null) {
        cancelAnimationFrame(openRaf2Ref.current);
        openRaf2Ref.current = null;
      }
      if (openSettleTimerRef.current !== null) {
        window.clearTimeout(openSettleTimerRef.current);
        openSettleTimerRef.current = null;
      }

      if (!fromPopstate && pushedHistoryRef.current && window.history.state?.projectPreview) {
        pushedHistoryRef.current = false;
        window.history.back();
      }

      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }

      if (
        originRect &&
        !isCompactViewport() &&
        !prefersReducedMotion() &&
        window.innerWidth > 0 &&
        window.innerHeight > 0
      ) {
        const sx = Math.max(0.1, originRect.width / window.innerWidth);
        const sy = Math.max(0.1, originRect.height / window.innerHeight);
        setFlipStyle({
          transformOrigin: 'top left',
          transform: `translate3d(${originRect.left}px, ${originRect.top}px, 0) scale(${sx}, ${sy})`,
          opacity: 0.15,
          willChange: 'transform, opacity',
          transition: 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease-out',
        });
        closeTimerRef.current = window.setTimeout(finishClose, 240);
      } else if (prefersReducedMotion()) {
        finishClose();
      } else {
        setFlipStyle({
          opacity: 0,
          willChange: 'opacity',
          transition: 'opacity 150ms ease-out',
        });
        closeTimerRef.current = window.setTimeout(finishClose, 150);
      }
    },
    [finishClose, originRect],
  );

  // Sync active locale to the embedded Bloco de Notas Vivo iframe once loaded
  useEffect(() => {
    if (!projectId || projectPreviewType !== 'desktop-app' || !iframeLoaded) return;
    desktopIframeRef.current?.contentWindow?.postMessage(
      { type: 'bloco-demo:set-lang', lang: locale },
      window.location.origin,
    );
  }, [iframeLoaded, locale, projectId, projectPreviewType]);

  // Commit initial FLIP origin synchronously before paint, then expand to fullscreen
  useLayoutEffect(() => {
    if (!projectId) return;
    closingRef.current = false;

    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyOverscroll = document.body.style.overscrollBehavior;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevHtmlOverscroll = document.documentElement.style.overscrollBehavior;
    const savedScrollY = window.scrollY;

    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';

    try {
      window.history.pushState({ projectPreview: projectId }, '');
      pushedHistoryRef.current = true;
    } catch {
      pushedHistoryRef.current = false;
    }

    if (
      originRect &&
      !isCompactViewport() &&
      !prefersReducedMotion() &&
      window.innerWidth > 0 &&
      window.innerHeight > 0
    ) {
      const sx = Math.max(0.1, originRect.width / window.innerWidth);
      const sy = Math.max(0.1, originRect.height / window.innerHeight);
      setFlipStyle({
        transformOrigin: 'top left',
        transform: `translate3d(${originRect.left}px, ${originRect.top}px, 0) scale(${sx}, ${sy})`,
        opacity: 1,
        willChange: 'transform, opacity',
        transition: 'none',
      });
      openRaf1Ref.current = requestAnimationFrame(() => {
        openRaf1Ref.current = null;
        if (closingRef.current) return;
        // Force layout read so the origin transform is committed before animating to 1:1
        dialogRef.current?.getBoundingClientRect();
        setBackdropVisible(true);
        openRaf2Ref.current = requestAnimationFrame(() => {
          openRaf2Ref.current = null;
          if (closingRef.current) return;
          setFlipStyle({
            transformOrigin: 'top left',
            transform: 'translate3d(0px, 0px, 0) scale(1, 1)',
            opacity: 1,
            willChange: 'transform, opacity',
            transition: 'transform 340ms cubic-bezier(0.16, 1, 0.3, 1)',
          });
          openSettleTimerRef.current = window.setTimeout(() => {
            openSettleTimerRef.current = null;
            if (closingRef.current) return;
            setFlipStyle({
              transform: 'none',
              opacity: 1,
              willChange: 'auto',
              transition: 'none',
            });
          }, 350);
        });
      });
    } else if (prefersReducedMotion()) {
      setBackdropVisible(true);
      setFlipStyle({ opacity: 1, willChange: 'auto', transition: 'none' });
    } else {
      setFlipStyle({ opacity: 0, willChange: 'opacity', transition: 'none' });
      openRaf1Ref.current = requestAnimationFrame(() => {
        openRaf1Ref.current = null;
        if (closingRef.current) return;
        setBackdropVisible(true);
        setFlipStyle({ opacity: 1, willChange: 'opacity', transition: 'opacity 180ms ease-out' });
        openSettleTimerRef.current = window.setTimeout(() => {
          openSettleTimerRef.current = null;
          if (closingRef.current) return;
          setFlipStyle({ opacity: 1, willChange: 'auto', transition: 'none' });
        }, 190);
      });
    }

    closeButtonRef.current?.focus({ preventScroll: true });

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const handlePopState = () => {
      pushedHistoryRef.current = false;
      requestClose(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('popstate', handlePopState);

    return () => {
      if (openRaf1Ref.current !== null) {
        cancelAnimationFrame(openRaf1Ref.current);
        openRaf1Ref.current = null;
      }
      if (openRaf2Ref.current !== null) {
        cancelAnimationFrame(openRaf2Ref.current);
        openRaf2Ref.current = null;
      }
      if (openSettleTimerRef.current !== null) {
        window.clearTimeout(openSettleTimerRef.current);
        openSettleTimerRef.current = null;
      }
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.overscrollBehavior = prevBodyOverscroll;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.documentElement.style.overscrollBehavior = prevHtmlOverscroll;
      if (Math.abs(window.scrollY - savedScrollY) > 2) {
        window.scrollTo(0, savedScrollY);
      }
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [originRect, projectId, requestClose]);

  // Timeout fallback if external iframe takes too long or blocks silently
  useEffect(() => {
    if (!projectId || projectPreviewType !== 'iframe' || iframeLoaded || !isOnline) return;
    const timer = window.setTimeout(() => {
      setIframeFailed(true);
    }, 10000);
    return () => window.clearTimeout(timer);
  }, [iframeLoaded, isOnline, projectId, projectPreviewType]);

  // Escape & Focus Trap
  useEffect(() => {
    if (!projectId) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        requestClose(false);
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const candidates = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]):not([tabindex="-1"]), a[href]:not([tabindex="-1"]), input:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        const hasRealLayout = candidates.some((el) => el.getClientRects().length > 0);
        const focusables = hasRealLayout
          ? candidates.filter(
              (el) =>
                el.getClientRects().length > 0 &&
                window.getComputedStyle(el).display !== 'none',
            )
          : candidates.filter((el) => window.getComputedStyle(el).display !== 'none');

        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (!active || !dialogRef.current.contains(active) || active === first) {
            event.preventDefault();
            last.focus();
          }
        } else if (!active || !dialogRef.current.contains(active) || active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [projectId, requestClose]);

  if (!project) {
    return null;
  }

  return createPortal(
    <div className="modal-fullscreen-root fixed inset-0 z-50 w-full overflow-hidden overscroll-none">
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-[#070807]/92 transition-opacity duration-250 ease-out ${
          backdropVisible ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={copy.dialogAria(project.title)}
        data-testid="project-fullscreen-dialog"
        style={flipStyle}
        className="relative z-10 flex h-full w-full flex-col overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)] shadow-2xl"
      >
        {/* Minimal Overlay Top Bar — always pinned above iframe with safe-area padding */}
        <header className="modal-fullscreen-header relative z-20 flex shrink-0 flex-nowrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] sm:flex-wrap sm:gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <span className="tabular-nums shrink-0 font-mono text-xs text-[var(--accent)]">
              {project.index}
            </span>
            <h2 className="truncate text-sm font-semibold text-[var(--text-primary)] sm:text-base">
              {project.title}
            </h2>
            <span className="hidden rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)] sm:inline-block">
              {project.status}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] shrink-0 items-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-recessed)] px-2.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] sm:px-3.5"
              >
                <span className="sm:hidden">{copy.openShort}</span>
                <span className="hidden sm:inline">{copy.openNewTab}</span>
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden min-h-[44px] shrink-0 items-center rounded-md border border-[var(--border-hairline)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] sm:inline-flex"
              >
                {copy.viewRepo}
              </a>
            )}
            <button
              ref={closeButtonRef}
              type="button"
              data-testid="project-fullscreen-close"
              aria-label={copy.closeAria}
              onClick={() => requestClose(false)}
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[#0e0f0e] transition-[transform,opacity] duration-150 ease-out hover:opacity-90 active:scale-[0.97] sm:px-3.5"
            >
              <CloseIcon className="h-4 w-4" />
              <span>{copy.closeLabel}</span>
            </button>
          </div>
        </header>

        {/* Interactive Fullscreen Content Area — isolated flex item so iframe never overlaps header */}
        <div
          className="relative z-10 min-h-0 flex-1 overflow-hidden isolate bg-[var(--bg-recessed)]"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          {project.previewType === 'iframe' && project.embedUrl ? (
            !isOnline ? (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent-warn)]">
                  {copy.offlineTitle}
                </p>
                <p className="mt-2 max-w-md text-sm text-[var(--text-secondary)]">
                  {copy.offlineBody(project.title)}
                </p>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex min-h-[44px] items-center rounded-md bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[#0e0f0e]"
                  >
                    {copy.openNewTab}
                  </a>
                )}
              </div>
            ) : iframeFailed ? (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent-warn)]">
                  {copy.iframeFailedTitle}
                </p>
                <p className="mt-2 max-w-md text-sm text-[var(--text-secondary)]">
                  {copy.iframeFailedBody}
                </p>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex min-h-[44px] items-center rounded-md bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[#0e0f0e]"
                  >
                    {copy.openNewTab}
                  </a>
                )}
              </div>
            ) : (
              <>
                {/* Keep the real poster visible while zooming & loading, then crossfade to the live iframe */}
                {!iframeLoaded && project.posterUrl && (
                  <div className="absolute inset-0 z-10 overflow-hidden bg-[var(--bg-recessed)]">
                    <img
                      src={project.posterUrl}
                      alt={copy.expandingAlt(project.title)}
                      className="h-full w-full object-cover object-top"
                    />
                    <div
                      aria-live="polite"
                      className="absolute right-4 bottom-4 rounded-md border border-[var(--border-strong)] bg-[#0e0f0e]/94 px-3 py-1.5 font-mono text-[11px] text-[var(--text-primary)]"
                    >
                      {copy.connectingLive}
                    </div>
                  </div>
                )}
                {!iframeLoaded && !project.posterUrl && (
                  <div
                    aria-live="polite"
                    className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[var(--bg-recessed)] p-6"
                  >
                    <div className="h-3 w-48 animate-pulse rounded bg-[var(--bg-elevated)]" />
                    <p className="font-mono text-xs text-[var(--text-muted)]">
                      {copy.loadingLive(project.embedUrl)}
                    </p>
                  </div>
                )}
                <iframe
                  data-testid="project-fullscreen-iframe"
                  src={project.embedUrl}
                  title={copy.liveIframeTitle(project.title)}
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                  referrerPolicy="no-referrer"
                  onLoad={() => setIframeLoaded(true)}
                  onError={() => setIframeFailed(true)}
                  className={`h-full w-full border-0 bg-white transition-opacity duration-300 ${
                    iframeLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </>
            )
          ) : project.previewType === 'desktop-app' && project.embedUrl ? (
            <div className="relative flex h-full flex-col items-center justify-start gap-5 overflow-y-auto p-3 sm:p-5 lg:flex-row lg:items-center lg:justify-center lg:gap-7 lg:p-6">
              {iframeFailed ? (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                  <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent-warn)]">
                    {copy.desktopFailedTitle}
                  </p>
                  <p className="mt-2 max-w-md text-sm text-[var(--text-secondary)]">
                    {copy.desktopFailedBody(project.title)}
                  </p>
                </div>
              ) : (
                <>
                  {!iframeLoaded && project.posterUrl && (
                    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden bg-[var(--bg-recessed)]">
                      <img
                        src={project.posterUrl}
                        alt={copy.expandingAlt(project.title)}
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                  )}

                  {/* Windows-style Desktop App Frame (585x710 on desktop, fluid 100dvh on mobile) */}
                  <div className="modal-desktop-app-frame flex h-[calc(100dvh-96px)] min-h-0 w-full max-w-[585px] shrink-0 flex-col overflow-hidden rounded-lg border border-[var(--border-strong)] bg-[#181818] shadow-2xl sm:h-[min(710px,calc(100vh-110px))] sm:min-h-[540px]">
                    <div className="flex items-center justify-between border-b border-white/10 bg-[#121212] px-3 py-2 text-xs text-[var(--text-secondary)]">
                      <div className="flex min-w-0 items-center gap-2">
                        {project.desktopAppMeta?.iconUrl && (
                          <img
                            src={project.desktopAppMeta.iconUrl}
                            alt=""
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 rounded-xs"
                          />
                        )}
                        <span className="truncate font-medium text-[var(--text-primary)]">
                          {project.desktopAppMeta?.windowTitle ?? project.title}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-[10px] text-[var(--text-muted)]">
                        {project.desktopAppMeta?.version ?? project.status}
                      </span>
                    </div>

                    <iframe
                      ref={desktopIframeRef}
                      data-testid="project-fullscreen-iframe"
                      src={initialDesktopSrc ?? project.embedUrl}
                      title={copy.desktopIframeTitle(project.title)}
                      sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-downloads"
                      allow="clipboard-write"
                      referrerPolicy="no-referrer"
                      onLoad={() => setIframeLoaded(true)}
                      onError={() => setIframeFailed(true)}
                      className={`h-full w-full flex-1 border-0 bg-[#181818] transition-opacity duration-300 ${
                        iframeLoaded ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </div>

                  {/* Compact Interactive Guide & Demo Controls */}
                  {project.desktopAppMeta && (
                    <aside
                      aria-label={copy.desktopGuideAria}
                      className="w-full max-w-[585px] shrink-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 lg:w-[340px]"
                    >
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent)]">
                        {copy.desktopGuideEyebrow}
                      </p>
                      <h3 className="font-display mt-1.5 text-xl font-normal text-[var(--text-primary)]">
                        {copy.desktopGuideHeading}
                      </h3>

                      <ol className="mt-3 space-y-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {project.desktopAppMeta.tips.map((tip, idx) => (
                          <li key={tip} className="flex items-start gap-2">
                            <span className="tabular-nums mt-0.5 font-mono text-[11px] font-semibold text-[var(--accent)]">
                              0{idx + 1}.
                            </span>
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ol>

                      <button
                        type="button"
                        data-testid="desktop-app-reset-sample"
                        onClick={() => {
                          desktopIframeRef.current?.contentWindow?.postMessage(
                            { type: 'bloco-demo:reset-sample' },
                            window.location.origin,
                          );
                        }}
                        className="mt-5 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-recessed)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
                      >
                        {copy.desktopResetBtn}
                      </button>

                      <p className="mt-4 rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-recessed)] p-3 text-[11px] leading-relaxed text-[var(--text-muted)]">
                        {project.desktopAppMeta.disclaimer}
                      </p>
                    </aside>
                  )}
                </>
              )}
            </div>
          ) : project.previewType === 'chatbot-demo' ? (
            <ChatbotDemoPanel />
          ) : project.videoUrl ? (
            <div className="flex h-full items-center justify-center p-4 sm:p-8">
              <video
                controls
                playsInline
                preload="metadata"
                poster={project.posterUrl}
                src={project.videoUrl}
                className="max-h-full w-full max-w-6xl rounded-md border border-[var(--border-hairline)] bg-black"
              />
            </div>
          ) : (
            <div className="flex h-full items-center justify-center overflow-y-auto p-4 sm:p-6">
              <ProjectArchitectureOverview project={project} variant="modal" />
            </div>
          )}
        </div>
      </section>
    </div>,
    document.body,
  );
}
