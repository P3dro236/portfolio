import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { RefObject } from 'react';
import { cancelSmoothScroll } from '../hooks/useSmoothScroll';
import { useLocale } from '../i18n/LocaleContext';
import type { ViewportMode } from '../simulation/types';
import { CloseIcon, LockIcon, MonitorIcon, SmartphoneIcon } from './Icons';
import { AtelierKovaSite } from './preview/AtelierKovaSite';

interface DemoFullscreenModalProps {
  open: boolean;
  initialViewport: ViewportMode;
  originRect: DOMRect | null;
  returnFocusRef: RefObject<HTMLElement | null>;
  onClose: () => void;
}

function isCompactViewport(): boolean {
  if (typeof window === 'undefined') return true;
  return window.innerWidth < 768 || (window.innerHeight <= 500 && window.innerWidth <= 1023);
}

export function DemoFullscreenModal({
  open,
  initialViewport,
  originRect,
  returnFocusRef,
  onClose,
}: DemoFullscreenModalProps) {
  const { locale } = useLocale();
  const isEn = locale === 'en';
  const dialogRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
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

  const [viewportMode, setViewportMode] = useState<ViewportMode>(initialViewport);
  const [backdropVisible, setBackdropVisible] = useState(false);
  const [flipStyle, setFlipStyle] = useState<React.CSSProperties>(() => {
    if (
      open &&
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

      if (!fromPopstate && pushedHistoryRef.current && window.history.state?.demoPreview) {
        pushedHistoryRef.current = false;
        window.history.back();
      }

      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }

      if (
        originRect &&
        !isCompactViewport() &&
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
          transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease-out',
        });
        closeTimerRef.current = window.setTimeout(finishClose, 260);
      } else {
        setFlipStyle({
          opacity: 0,
          willChange: 'opacity',
          transition: 'opacity 160ms ease-out',
        });
        closeTimerRef.current = window.setTimeout(finishClose, 160);
      }
    },
    [finishClose, originRect],
  );

  // Commit initial FLIP origin synchronously before paint, lock page scroll, and expand to fullscreen
  useLayoutEffect(() => {
    if (!open) return;
    closingRef.current = false;
    cancelSmoothScroll();
    setViewportMode(initialViewport);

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
      window.history.pushState({ demoPreview: 'atelier-kova' }, '');
      pushedHistoryRef.current = true;
    } catch {
      pushedHistoryRef.current = false;
    }

    if (
      originRect &&
      !isCompactViewport() &&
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
            transition: 'transform 360ms cubic-bezier(0.16, 1, 0.3, 1)',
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
          }, 370);
        });
      });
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

    const handlePopState = () => {
      pushedHistoryRef.current = false;
      requestClose(true);
    };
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
      window.removeEventListener('popstate', handlePopState);
      if (pushedHistoryRef.current && window.history.state?.demoPreview) {
        pushedHistoryRef.current = false;
        window.history.back();
      }
    };
  }, [initialViewport, open, originRect, requestClose]);

  // Escape & Focus Trap
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        requestClose(false);
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const candidates = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]):not([tabindex="-1"]), a[href]:not([tabindex="-1"]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])',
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
        const activeEl = document.activeElement;
        if (!activeEl || !dialogRef.current.contains(activeEl)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        } else if (event.shiftKey && activeEl === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && activeEl === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, requestClose]);

  if (!open || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div className="modal-fullscreen-root fixed inset-0 z-50 w-full overflow-hidden">
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={() => requestClose(false)}
        className={`absolute inset-0 bg-[#070807]/90 transition-opacity duration-200 ${
          backdropVisible ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Fullscreen Interactive Mock Site Dialog */}
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-fullscreen-title"
        data-testid="demo-fullscreen-dialog"
        style={flipStyle}
        className="demo-completed-showcase relative z-10 flex h-full w-full flex-col overflow-hidden bg-[var(--bg-canvas)]"
      >
        {/* Always-visible Sticky Top Bar (reuses responsive safe-area .modal-fullscreen-header) */}
        <header className="modal-fullscreen-header relative z-30 flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 sm:px-5 sm:py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="hidden font-mono text-[11px] uppercase tracking-wider text-[var(--accent)] sm:inline">
              05 · Demo
            </span>
            <h2
              id="demo-fullscreen-title"
              className="truncate text-sm font-medium text-[var(--text-primary)] sm:text-base"
            >
              {isEn ? 'Atelier Kova — Architecture' : 'Atelier Kova — Arquitetura'}
            </h2>
            <span className="hidden items-center gap-1.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)] md:inline-flex">
              <LockIcon className="h-3 w-3 shrink-0" />
              <span>https://atelier-kova.local</span>
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div
              role="group"
              aria-label={
                isEn
                  ? 'Switch fullscreen viewport width'
                  : 'Alternar largura da viewport em tela cheia'
              }
              className="flex items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-recessed)] p-0.5"
            >
              <button
                type="button"
                aria-label={isEn ? 'Desktop view' : 'Visualizar Desktop'}
                aria-pressed={viewportMode === 'desktop'}
                onClick={() => setViewportMode('desktop')}
                className={`inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1 px-2.5 py-1 text-[11px] transition-colors sm:min-w-0 lg:min-h-[34px] ${
                  viewportMode === 'desktop'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <MonitorIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Desktop</span>
              </button>
              <button
                type="button"
                aria-label={isEn ? 'Mobile view (375px)' : 'Visualizar Mobile (375px)'}
                aria-pressed={viewportMode === 'mobile'}
                onClick={() => setViewportMode('mobile')}
                className={`tabular-nums inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1 px-2.5 py-1 text-[11px] transition-colors sm:min-w-0 lg:min-h-[34px] ${
                  viewportMode === 'mobile'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <SmartphoneIcon className="h-3.5 w-3.5" />
                <span>375px</span>
              </button>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              data-testid="demo-fullscreen-close"
              aria-label={
                isEn
                  ? 'Close fullscreen simulated website'
                  : 'Fechar site simulado em tela cheia'
              }
              onClick={() => requestClose(false)}
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[#0e0f0e] transition-[transform,opacity] duration-150 ease-out hover:opacity-90 active:scale-[0.97] sm:px-3.5"
            >
              <CloseIcon className="h-4 w-4" />
              <span>{isEn ? 'Close' : 'Fechar'}</span>
            </button>
          </div>
        </header>

        {/* Full Native Scrollable Interactive Mock Site Area */}
        <div
          data-testid="demo-fullscreen-scroll-area"
          className="relative z-10 min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain bg-[var(--bg-recessed)] p-2 sm:p-4"
          style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
        >
          <div
            className={`[container-type:inline-size] mx-auto min-h-full overflow-hidden border border-[var(--border-hairline)] bg-white transition-[max-width] duration-300 ease-out ${
              viewportMode === 'mobile' ? 'max-w-[375px]' : 'max-w-full'
            }`}
          >
            <AtelierKovaSite
              htmlStep={6}
              cssStep={8}
              viewportMode={viewportMode}
              mobileMenuFixed
            />
          </div>
        </div>
      </section>
    </div>,
    document.body,
  );
}
