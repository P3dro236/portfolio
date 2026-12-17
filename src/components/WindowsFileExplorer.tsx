import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from '../i18n/LocaleContext';
import type { Locale } from '../i18n/locale';
import type { ExplorerSnapshot, FileNode, FileStatus } from '../simulation/types';
import {
  DEFAULT_EXPANDED_FOLDERS,
  WORKSPACE_TREE,
  getFileContent,
  hasVisibleDescendant,
  useWorkspaceDocsStatus,
} from '../simulation/workspaceData';
import {
  ArrowLeftIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CloseIcon,
  MinimizeIcon,
  WinFolderIcon,
  WinMarkdownFileIcon,
} from './Icons';
import { MarkdownRenderer } from './MarkdownRenderer';

interface WindowsFileExplorerProps {
  snapshot: ExplorerSnapshot;
}

const STATUS_BADGE: Record<
  Exclude<FileStatus, 'hidden' | 'idle'>,
  { labels: Record<Locale, string>; cls: string }
> = {
  created: {
    labels: { pt: 'Novo', en: 'New' },
    cls: 'border-[#0ea5e9]/40 bg-[#e0f2fe] text-[#0369a1]',
  },
  active: {
    labels: { pt: 'Em uso', en: 'Active' },
    cls: 'border-[#2563eb]/40 bg-[#dbeafe] text-[#1d4ed8]',
  },
  modified: {
    labels: { pt: 'Modificado', en: 'Modified' },
    cls: 'border-[#d97706]/40 bg-[#fef3c7] text-[#b45309]',
  },
  completed: {
    labels: { pt: 'Concluído', en: 'Done' },
    cls: 'border-[#16a34a]/40 bg-[#dcfce7] text-[#15803d]',
  },
};

function folderHasLiveActivity(node: FileNode, fileStatuses: Record<string, FileStatus>): boolean {
  if (node.type === 'file') {
    const st = fileStatuses[node.path] ?? 'idle';
    return st === 'created' || st === 'active' || st === 'modified';
  }
  return (node.children ?? []).some((child) => folderHasLiveActivity(child, fileStatuses));
}

function areExplorerPropsEqual(
  prev: WindowsFileExplorerProps,
  next: WindowsFileExplorerProps,
): boolean {
  const a = prev.snapshot;
  const b = next.snapshot;
  return (
    a.stepIndex === b.stepIndex &&
    a.totalSteps === b.totalSteps &&
    a.phase === b.phase &&
    a.htmlStep === b.htmlStep &&
    a.cssStep === b.cssStep &&
    a.mobileMenuFixed === b.mobileMenuFixed &&
    a.activeFileHint === b.activeFileHint &&
    a.touchedFileCount === b.touchedFileCount &&
    a.hasLiveFileActivity === b.hasLiveFileActivity &&
    a.submittedPrompt === b.submittedPrompt &&
    a.fileStatuses === b.fileStatuses &&
    a.logEntries === b.logEntries &&
    a.auditAlert === b.auditAlert
  );
}

export const WindowsFileExplorer = memo(function WindowsFileExplorer({
  snapshot,
}: WindowsFileExplorerProps) {
  const { locale } = useLocale();
  const isEn = locale === 'en';
  const [isOpen, setIsOpen] = useState(false);
  useWorkspaceDocsStatus(locale, isOpen);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'preview' | 'source'>('preview');
  const [collapsedByUser, setCollapsedByUser] = useState<Record<string, boolean>>({});
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>(
    () => ({ ...DEFAULT_EXPANDED_FOLDERS }),
  );

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      closeButtonRef.current?.focus();
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      launcherRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const candidates = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]):not([tabindex="-1"]), [href]:not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        const hasRealLayout = candidates.some((el) => el.getClientRects().length > 0);
        const focusables = hasRealLayout
          ? candidates.filter(
              (el) =>
                el.getClientRects().length > 0 &&
                window.getComputedStyle(el).visibility !== 'hidden',
            )
          : candidates.filter(
              (el) =>
                !el.closest('.hidden') &&
                window.getComputedStyle(el).display !== 'none' &&
                window.getComputedStyle(el).visibility !== 'hidden',
            );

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
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const effectiveExpanded = useMemo(() => {
    const next = { ...expandedFolders };
    const checkFolder = (node: FileNode) => {
      if (node.type === 'folder') {
        if (!collapsedByUser[node.path] && folderHasLiveActivity(node, snapshot.fileStatuses)) {
          next[node.path] = true;
        }
        node.children?.forEach(checkFolder);
      }
    };
    WORKSPACE_TREE.forEach(checkFolder);
    return next;
  }, [expandedFolders, collapsedByUser, snapshot.fileStatuses]);

  const toggleFolder = (path: string) => {
    const nextState = !effectiveExpanded[path];
    setExpandedFolders((prev) => ({
      ...prev,
      [path]: nextState,
    }));
    setCollapsedByUser((prev) => ({
      ...prev,
      [path]: !nextState,
    }));
  };

  const selectedContent = selectedFile ? getFileContent(selectedFile, snapshot, locale) : null;
  const selectedStatus = selectedFile ? (snapshot.fileStatuses[selectedFile] ?? 'idle') : 'idle';
  const breadcrumbParts = (selectedFile ?? 'atelier-kova').split('/');

  const renderNode = (node: FileNode, depth: number) => {
    if (!hasVisibleDescendant(node, snapshot.fileStatuses)) {
      return null;
    }

    if (node.type === 'folder') {
      const isOpenFolder = Boolean(effectiveExpanded[node.path]);
      return (
        <li key={node.path}>
          <button
            type="button"
            aria-expanded={isOpenFolder}
            onClick={() => toggleFolder(node.path)}
            className="flex min-h-[44px] w-full items-center gap-1.5 px-2 py-1 text-left text-xs text-[var(--win-text)] transition-colors hover:bg-[var(--win-hover)] md:min-h-[32px]"
            style={{ paddingLeft: `${8 + depth * 12}px` }}
          >
            {isOpenFolder ? (
              <ChevronDownIcon className="h-3.5 w-3.5 shrink-0 text-[var(--win-muted)]" />
            ) : (
              <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 text-[var(--win-muted)]" />
            )}
            <WinFolderIcon open={isOpenFolder} className="h-4 w-4 shrink-0" />
            <span className="truncate font-medium">{node.name}</span>
          </button>

          {isOpenFolder && node.children && (
            <ul className="m-0 list-none p-0">
              {node.children.map((child) => renderNode(child, depth + 1))}
            </ul>
          )}
        </li>
      );
    }

    const fileStatus = snapshot.fileStatuses[node.path] ?? 'idle';
    const isSelected = selectedFile === node.path;
    const isActiveHint = snapshot.activeFileHint === node.path;
    const badge = fileStatus !== 'idle' && fileStatus !== 'hidden' ? STATUS_BADGE[fileStatus] : null;

    return (
      <li key={node.path}>
        <button
          type="button"
          aria-current={isSelected ? 'true' : undefined}
          onClick={() => setSelectedFile(node.path)}
          data-testid={`explorer-file-${node.name}`}
          className={`flex min-h-[44px] w-full items-center justify-between gap-1.5 border px-2 py-1 text-left text-xs transition-colors md:min-h-[32px] ${
            isSelected
              ? 'border-[var(--win-select-border)] bg-[var(--win-select)] text-[var(--win-text)]'
              : isActiveHint
                ? 'border-transparent bg-[#eef6ff] text-[var(--win-text)]'
                : 'border-transparent text-[var(--win-text)] hover:bg-[var(--win-hover)]'
          }`}
          style={{ paddingLeft: `${22 + depth * 12}px` }}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <WinMarkdownFileIcon className="h-4 w-4 shrink-0" />
            <span className="truncate">{node.name}</span>
          </span>

          {badge && (
            <span
              className={`shrink-0 rounded-sm border px-1.5 py-0.5 text-[10px] font-medium ${badge.cls}`}
            >
              {badge.labels[locale]}
            </span>
          )}
        </button>
      </li>
    );
  };

  return (
    <>
      {/* Minimized Launcher Button */}
      <button
        ref={launcherRef}
        type="button"
        data-testid="workspace-launcher"
        aria-expanded={isOpen}
        aria-label={
          isEn ? 'Open workspace File Explorer' : 'Abrir Explorador de Arquivos do workspace'
        }
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-recessed)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-white/30 hover:bg-[var(--bg-elevated)] sm:min-h-[36px]"
      >
        <WinFolderIcon open={isOpen} className="h-4 w-4 shrink-0" />
        <span>atelier-kova</span>
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            snapshot.hasLiveFileActivity
              ? 'bg-[var(--accent-active)]'
              : snapshot.phase === 'completed'
                ? 'bg-[var(--accent-done)]'
                : 'bg-[var(--text-muted)]'
          }`}
        />
        {snapshot.touchedFileCount > 0 && (
          <span className="tabular-nums rounded-sm bg-[var(--accent-active)]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
            {snapshot.touchedFileCount}
          </span>
        )}
      </button>

      {/* Floating Windows 11 File Explorer Dialog */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-end p-3 sm:p-5">
          <div
            className="fixed inset-0 bg-black/45"
            aria-hidden="true"
            onClick={() => setIsOpen(false)}
          />

          <section
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={
              isEn
                ? 'Simulated Windows File Explorer'
                : 'Explorador de Arquivos do Windows simulado'
            }
            data-testid="windows-file-explorer"
            className="relative z-10 flex h-[min(78vh,560px)] w-[min(740px,calc(100vw-24px))] flex-col overflow-hidden rounded-lg border border-[#b8b8b8] bg-[var(--win-surface)] text-[var(--win-text)] shadow-[0_24px_64px_rgba(0,0,0,0.55)]"
            style={{
              colorScheme: 'light',
              fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
            }}
          >
            {/* Windows 11 Mica Title Bar */}
            <div className="flex items-center justify-between border-b border-[var(--win-border)] bg-[var(--win-mica)] px-3 py-2">
              <div className="flex items-center gap-2">
                <WinFolderIcon open className="h-4 w-4" />
                <span className="text-xs font-medium text-[var(--win-text)]">
                  {isEn ? 'File Explorer — atelier-kova' : 'Explorador de Arquivos — atelier-kova'}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label={isEn ? 'Minimize Explorer' : 'Minimizar Explorador'}
                  onClick={() => setIsOpen(false)}
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded text-[var(--win-muted)] transition-colors hover:bg-black/5 hover:text-[var(--win-text)] sm:h-8 sm:w-8"
                >
                  <MinimizeIcon className="h-3.5 w-3.5" />
                </button>
                <button
                  ref={closeButtonRef}
                  type="button"
                  data-testid="explorer-close-button"
                  aria-label={isEn ? 'Close Explorer' : 'Fechar Explorador'}
                  onClick={() => setIsOpen(false)}
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded text-[var(--win-muted)] transition-colors hover:bg-[#c42b1c] hover:text-white sm:h-8 sm:w-8"
                >
                  <CloseIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Windows Address Breadcrumb Bar */}
            <div className="flex items-center justify-between gap-2 border-b border-[var(--win-border)] bg-[#fafafa] px-3 py-1.5 text-[11px] text-[var(--win-muted)]">
              <div className="flex min-w-0 items-center gap-1 truncate">
                <span className="shrink-0 font-medium text-[var(--win-text)]">
                  {isEn ? 'This PC' : 'Este Computador'}
                </span>
                {breadcrumbParts.map((part, idx) => (
                  <span
                    key={breadcrumbParts.slice(0, idx + 1).join('/')}
                    className="flex items-center gap-1 truncate"
                  >
                    <span>&gt;</span>
                    <span className="truncate">{part}</span>
                  </span>
                ))}
              </div>
              <span className="shrink-0 text-[10px] uppercase tracking-wider text-[var(--win-muted)]">
                Markdown
              </span>
            </div>

            {/* Split Explorer Body: Tree (left) + Markdown Reader (right) */}
            <div className="flex min-h-0 flex-1 flex-col md:flex-row">
              {/* Directory Tree */}
              <nav
                aria-label={
                  isEn ? 'Project directory tree' : 'Árvore de diretórios do projeto'
                }
                className={`min-h-0 overflow-y-auto overscroll-contain border-b border-[var(--win-border)] bg-[var(--win-surface)] py-2 md:w-[260px] md:shrink-0 md:border-r md:border-b-0 ${
                  selectedFile ? 'hidden md:block' : 'block flex-1 md:flex-none'
                }`}
              >
                <ul className="m-0 list-none p-0">
                  {WORKSPACE_TREE.map((node) => renderNode(node, 0))}
                </ul>
              </nav>

              {/* Markdown Preview Pane */}
              <div
                className={`min-h-0 flex-1 flex-col bg-[#fcfcfc] ${
                  selectedFile ? 'flex' : 'hidden md:flex'
                }`}
              >
                {selectedFile && selectedContent !== null ? (
                  <>
                    <div className="flex items-center justify-between gap-2 border-b border-[var(--win-border)] bg-[#f7f7f7] px-3 py-1.5">
                      <div className="flex min-w-0 items-center gap-2">
                        <button
                          type="button"
                          data-testid="explorer-mobile-back"
                          onClick={() => setSelectedFile(null)}
                          className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded border border-[#d0d0d0] bg-white px-3 py-1 text-[11px] font-medium text-[var(--win-text)] md:hidden"
                        >
                          <ArrowLeftIcon className="h-3 w-3" />
                          <span>{isEn ? 'Files' : 'Arquivos'}</span>
                        </button>
                        <span className="truncate font-mono text-[11px] font-medium text-[var(--win-text)]">
                          {selectedFile}
                        </span>
                      </div>

                      {selectedStatus !== 'idle' && selectedStatus !== 'hidden' && (
                        <span
                          className={`shrink-0 rounded-sm border px-1.5 py-0.5 text-[10px] font-medium ${STATUS_BADGE[selectedStatus].cls}`}
                        >
                          {STATUS_BADGE[selectedStatus].labels[locale]}
                        </span>
                      )}

                      <div
                        role="group"
                        aria-label={isEn ? 'Switch Markdown mode' : 'Alternar modo Markdown'}
                        className="flex border border-[var(--win-border)] bg-white p-0.5"
                      >
                        <button
                          type="button"
                          onClick={() => setViewMode('preview')}
                          aria-pressed={viewMode === 'preview'}
                          className={`min-h-[32px] cursor-pointer px-2 py-1 text-[10px] font-medium sm:min-h-[24px] sm:py-0.5 ${
                            viewMode === 'preview'
                              ? 'bg-[var(--win-select)] text-[var(--win-text)]'
                              : 'text-[var(--win-muted)]'
                          }`}
                        >
                          Preview
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewMode('source')}
                          aria-pressed={viewMode === 'source'}
                          className={`min-h-[32px] cursor-pointer px-2 py-1 text-[10px] font-medium sm:min-h-[24px] sm:py-0.5 ${
                            viewMode === 'source'
                              ? 'bg-[var(--win-select)] text-[var(--win-text)]'
                              : 'text-[var(--win-muted)]'
                          }`}
                        >
                          Source
                        </button>
                      </div>
                    </div>

                    <div
                      data-testid="markdown-viewer-content"
                      className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4"
                    >
                      {viewMode === 'preview' ? (
                        <MarkdownRenderer
                          content={selectedContent}
                          onSelectFile={setSelectedFile}
                        />
                      ) : (
                        <pre className="whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-[var(--win-text)]">
                          {selectedContent}
                        </pre>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                    <WinMarkdownFileIcon className="mb-2 h-8 w-8 opacity-75" />
                    <p className="text-xs font-medium text-[var(--win-text)]">
                      {isEn
                        ? 'Select a Markdown file from the tree'
                        : 'Selecione um arquivo Markdown na árvore'}
                    </p>
                    <p className="mt-1 max-w-xs text-[11px] text-[var(--win-muted)]">
                      {isEn
                        ? 'Inspect plans, architecture decisions, audit reports, and logs generated during the simulated run.'
                        : 'Inspecione planos, decisões técnicas, relatórios de auditoria e logs gerados durante a execução simulada.'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}, areExplorerPropsEqual);
