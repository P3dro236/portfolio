import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { RefObject } from 'react';
import { CloseIcon } from './Icons';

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
  previewType: 'iframe' | 'desktop-app' | 'media';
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
    environment: string;
    expectedAssets: string;
    instructions: string;
    privacyNote?: string;
  };
}

interface ProjectFullscreenModalProps {
  project: RealProject | null;
  originRect: DOMRect | null;
  returnFocusRef: RefObject<HTMLElement | null>;
  onClose: () => void;
}

function isCompactViewport(): boolean {
  if (typeof window === 'undefined') return true;
  return window.innerWidth < 768;
}

export function ProjectFullscreenModal({
  project,
  originRect,
  returnFocusRef,
  onClose,
}: ProjectFullscreenModalProps) {
  const dialogRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const desktopIframeRef = useRef<HTMLIFrameElement | null>(null);
  const pushedHistoryRef = useRef(false);
  const closingRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeFailed, setIframeFailed] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  );
  const [backdropVisible, setBackdropVisible] = useState(false);
  const [flipStyle, setFlipStyle] = useState<React.CSSProperties>(() => {
    if (
      project &&
      originRect &&
      !isCompactViewport() &&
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
      returnEl?.focus();
    });
  }, [returnFocusRef]);

  const requestClose = useCallback(
    (fromPopstate = false) => {
      if (closingRef.current) return;
      closingRef.current = true;
      setBackdropVisible(false);

      if (!fromPopstate && pushedHistoryRef.current && window.history.state?.projectPreview) {
        pushedHistoryRef.current = false;
        window.history.back();
      }

      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }

      if (originRect && !isCompactViewport() && window.innerWidth > 0 && window.innerHeight > 0) {
        const sx = Math.max(0.1, originRect.width / window.innerWidth);
        const sy = Math.max(0.1, originRect.height / window.innerHeight);
        setFlipStyle({
          transformOrigin: 'top left',
          transform: `translate3d(${originRect.left}px, ${originRect.top}px, 0) scale(${sx}, ${sy})`,
          opacity: 0.15,
          transition: 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease-out',
        });
        closeTimerRef.current = window.setTimeout(finishClose, 300);
      } else {
        setFlipStyle({
          opacity: 0,
          transition: 'opacity 160ms ease-out',
        });
        closeTimerRef.current = window.setTimeout(finishClose, 160);
      }
    },
    [finishClose, originRect],
  );

  // Commit initial FLIP origin synchronously before paint, then expand to fullscreen
  useLayoutEffect(() => {
    if (!project) return;
    closingRef.current = false;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    try {
      window.history.pushState({ projectPreview: project.id }, '');
      pushedHistoryRef.current = true;
    } catch {
      pushedHistoryRef.current = false;
    }

    let raf1 = 0;
    let raf2 = 0;
    if (originRect && !isCompactViewport() && window.innerWidth > 0 && window.innerHeight > 0) {
      const sx = Math.max(0.1, originRect.width / window.innerWidth);
      const sy = Math.max(0.1, originRect.height / window.innerHeight);
      setFlipStyle({
        transformOrigin: 'top left',
        transform: `translate3d(${originRect.left}px, ${originRect.top}px, 0) scale(${sx}, ${sy})`,
        opacity: 1,
        transition: 'none',
      });
      raf1 = requestAnimationFrame(() => {
        // Force layout read so the origin transform is committed before animating to 1:1
        dialogRef.current?.getBoundingClientRect();
        setBackdropVisible(true);
        raf2 = requestAnimationFrame(() => {
          setFlipStyle({
            transformOrigin: 'top left',
            transform: 'translate3d(0px, 0px, 0) scale(1, 1)',
            opacity: 1,
            transition: 'transform 400ms cubic-bezier(0.16, 1, 0.3, 1)',
          });
        });
      });
    } else {
      setFlipStyle({ opacity: 0, transition: 'none' });
      raf1 = requestAnimationFrame(() => {
        setBackdropVisible(true);
        setFlipStyle({ opacity: 1, transition: 'opacity 180ms ease-out' });
      });
    }

    closeButtonRef.current?.focus();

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
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [originRect, project, requestClose]);

  // Timeout fallback if external iframe takes too long or blocks silently
  useEffect(() => {
    if (!project || project.previewType !== 'iframe' || iframeLoaded || !isOnline) return;
    const timer = window.setTimeout(() => {
      setIframeFailed(true);
    }, 10000);
    return () => window.clearTimeout(timer);
  }, [iframeLoaded, isOnline, project]);

  // Escape & Focus Trap
  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        requestClose(false);
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const candidates = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]):not([tabindex="-1"]), a[href]:not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])',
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
  }, [project, requestClose]);

  if (!project) {
    return null;
  }

  return createPortal(
    <div
      className={`fixed inset-0 z-50 transition-colors duration-300 ${
        backdropVisible ? 'bg-[#070807]/92' : 'bg-[#070807]/0'
      }`}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Preview em tela cheia: ${project.title}`}
        data-testid="project-fullscreen-dialog"
        style={flipStyle}
        className="flex h-full w-full flex-col overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)] shadow-2xl"
      >
        {/* Minimal Overlay Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="tabular-nums font-mono text-xs text-[var(--accent)]">
              {project.index}
            </span>
            <h3 className="truncate text-sm font-semibold text-[var(--text-primary)] sm:text-base">
              {project.title}
            </h3>
            <span className="hidden rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)] sm:inline-block">
              {project.status}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-recessed)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
              >
                Abrir em nova aba
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden min-h-[44px] items-center rounded-md border border-[var(--border-hairline)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] sm:inline-flex"
              >
                Ver repositório
              </a>
            )}
            <button
              ref={closeButtonRef}
              type="button"
              data-testid="project-fullscreen-close"
              aria-label="Fechar preview em tela cheia"
              onClick={() => requestClose(false)}
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[#0e0f0e] transition-opacity hover:opacity-90"
            >
              <CloseIcon className="h-4 w-4" />
              <span>Fechar</span>
            </button>
          </div>
        </header>

        {/* Interactive Fullscreen Content Area */}
        <div className="relative flex-1 overflow-hidden bg-[var(--bg-recessed)]">
          {project.previewType === 'iframe' && project.embedUrl ? (
            !isOnline ? (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent-warn)]">
                  Sem conexão com a internet
                </p>
                <p className="mt-2 max-w-md text-sm text-[var(--text-secondary)]">
                  Não foi possível carregar o preview interativo de {project.title} offline.
                </p>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex min-h-[44px] items-center rounded-md bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[#0e0f0e]"
                  >
                    Abrir em nova aba
                  </a>
                )}
              </div>
            ) : iframeFailed ? (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent-warn)]">
                  Preview incorporado indisponível
                </p>
                <p className="mt-2 max-w-md text-sm text-[var(--text-secondary)]">
                  O servidor externo bloqueou ou demorou para responder dentro da moldura. Você pode
                  acessar o site publicado diretamente.
                </p>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex min-h-[44px] items-center rounded-md bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[#0e0f0e]"
                  >
                    Abrir em nova aba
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
                      alt={`Expandindo preview de ${project.title}`}
                      className="h-full w-full object-cover object-top"
                    />
                    <div
                      aria-live="polite"
                      className="absolute right-4 bottom-4 rounded-md border border-[var(--border-strong)] bg-[#0e0f0e]/90 px-3 py-1.5 font-mono text-[11px] text-[var(--text-primary)] backdrop-blur-sm"
                    >
                      Conectando versão ao vivo...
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
                      Carregando aplicação ao vivo ({project.embedUrl})...
                    </p>
                  </div>
                )}
                <iframe
                  data-testid="project-fullscreen-iframe"
                  src={project.embedUrl}
                  title={`Preview interativo ao vivo de ${project.title}`}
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
                    Demonstração interativa indisponível
                  </p>
                  <p className="mt-2 max-w-md text-sm text-[var(--text-secondary)]">
                    Não foi possível carregar o aplicativo incorporado de {project.title} neste navegador.
                  </p>
                </div>
              ) : (
                <>
                  {!iframeLoaded && project.posterUrl && (
                    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden bg-[var(--bg-recessed)]">
                      <img
                        src={project.posterUrl}
                        alt={`Expandindo preview de ${project.title}`}
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                  )}

                  {/* Windows-style Desktop App Frame (585x710) */}
                  <div className="flex h-[min(710px,calc(100vh-110px))] min-h-[540px] w-full max-w-[585px] shrink-0 flex-col overflow-hidden rounded-lg border border-[var(--border-strong)] bg-[#181818] shadow-2xl">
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
                      src={project.embedUrl}
                      title={`Aplicativo desktop interativo: ${project.title}`}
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
                      aria-label="Guia interativo da demonstração"
                      className="w-full max-w-[585px] shrink-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 lg:w-[340px]"
                    >
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent)]">
                        App Desktop ao Vivo · Electron
                      </p>
                      <h4 className="font-display mt-1.5 text-xl font-normal text-[var(--text-primary)]">
                        Teste o fluxo completo
                      </h4>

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
                        Recarregar exemplo fictício
                      </button>

                      <p className="mt-4 rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-recessed)] p-3 text-[11px] leading-relaxed text-[var(--text-muted)]">
                        {project.desktopAppMeta.disclaimer}
                      </p>
                    </aside>
                  )}
                </>
              )}
            </div>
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
            <div className="flex h-full items-center justify-center p-6">
              <div className="max-w-xl rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
                  Slot de Mídia Real · {project.status}
                </p>
                <h4 className="font-display mt-2 text-2xl font-normal text-[var(--text-primary)]">
                  {project.title}
                </h4>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {project.mediaSlot?.instructions}
                </p>
                {project.mediaSlot?.privacyNote && (
                  <p className="mt-3 rounded-sm border border-[var(--accent-warn)]/30 bg-[var(--accent-warn)]/10 px-3 py-2 text-xs text-[var(--text-primary)]">
                    {project.mediaSlot.privacyNote}
                  </p>
                )}
                <div className="mt-4 border-t border-[var(--border-hairline)] pt-4 font-mono text-xs text-[var(--text-muted)]">
                  Arquivo esperado: <span className="text-[var(--text-primary)]">{project.mediaSlot?.expectedAssets}</span>
                </div>
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex min-h-[44px] items-center rounded-md border border-[var(--border-strong)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
                  >
                    Inspecionar código no GitHub
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>,
    document.body,
  );
}
