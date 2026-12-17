import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from '../i18n/LocaleContext';
import type { Locale } from '../i18n/locale';
import { localizeStepLabel } from '../simulation/demoLocale';
import type { FileNode, FileStatus, SimulationSnapshot } from '../simulation/types';
import {
  DEFAULT_EXPANDED_FOLDERS,
  FILE_OWNERS,
  WORKSPACE_TREE,
  getFileContent,
  getFileDiff,
  hasVisibleDescendant,
  useWorkspaceDocsStatus,
} from '../simulation/workspaceData';
import {
  ChevronDownIcon,
  ChevronRightIcon,
  SidebarIcon,
  WinFolderIcon,
  WinMarkdownFileIcon,
} from './Icons';
import { MarkdownRenderer, isTableSeparator } from './MarkdownRenderer';

interface AgentWorkspacePanelProps {
  snapshot: SimulationSnapshot;
  className?: string;
}

const BADGE_MAP: Record<
  Exclude<FileStatus, 'hidden' | 'idle'>,
  { labels: Record<Locale, string>; cls: string }
> = {
  created: {
    labels: { pt: 'Novo', en: 'New' },
    cls: 'border-[var(--accent)]/40 bg-[var(--accent)]/15 text-[var(--accent)]',
  },
  active: {
    labels: { pt: 'Em uso', en: 'Active' },
    cls: 'border-[var(--accent)]/40 bg-[var(--accent)]/15 text-[var(--accent)]',
  },
  modified: {
    labels: { pt: 'Alterado', en: 'Modified' },
    cls: 'border-[#d4a359]/40 bg-[#d4a359]/15 text-[#e6c184]',
  },
  completed: {
    labels: { pt: 'Concluído', en: 'Done' },
    cls: 'border-[#6faf84]/40 bg-[#6faf84]/15 text-[#98cfa8]',
  },
};

function closeOpenBlocks(slicedLines: string[]): string[] {
  const result = [...slicedLines];
  let inFrontmatter = false;
  let inCodeFence = false;
  let inChanged = false;

  for (let i = 0; i < result.length; i += 1) {
    const trimmed = result[i].trim();
    if (i === 0 && trimmed === '---') {
      inFrontmatter = true;
      continue;
    }
    if (inFrontmatter && trimmed === '---') {
      inFrontmatter = false;
      continue;
    }
    if (inFrontmatter) continue;

    if (trimmed.startsWith('```')) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (trimmed === '[[CHANGED]]') {
      inChanged = true;
      continue;
    }
    if (trimmed === '[[/CHANGED]]') {
      inChanged = false;
    }
  }

  if (inFrontmatter) result.push('---');
  if (inCodeFence) result.push('```');
  if (inChanged) result.push('[[/CHANGED]]');
  return result;
}

export function sliceMarkdownProgressively(fullContent: string, writeRatio: number): string {
  if (writeRatio >= 1) {
    return fullContent;
  }

  const lines = fullContent.split(/\r?\n/);
  if (lines.length <= 6) {
    return fullContent;
  }

  const changedStart = lines.findIndex((line) => line.trim() === '[[CHANGED]]');
  const changedEnd = lines.findIndex(
    (line, idx) => idx > changedStart && line.trim() === '[[/CHANGED]]',
  );

  // If updating an existing file with a trailing [[CHANGED]] block, keep prior context intact and type the new block.
  if (changedStart >= 6 && changedEnd > changedStart) {
    const blockInnerCount = changedEnd - changedStart - 1;
    const revealedInner = Math.max(1, Math.ceil(blockInnerCount * writeRatio));
    const cutIndex = Math.min(changedStart + 1 + revealedInner, changedEnd + 1);
    return closeOpenBlocks(lines.slice(0, cutIndex)).join('\n');
  }

  let visibleCount = Math.max(4, Math.ceil(lines.length * writeRatio));
  // Avoid cutting directly on a Markdown table header before its separator row
  if (
    visibleCount < lines.length &&
    lines[visibleCount - 1].trim().startsWith('|') &&
    isTableSeparator(lines[visibleCount])
  ) {
    visibleCount = Math.min(lines.length, visibleCount + 2);
  }
  const sliced = closeOpenBlocks(lines.slice(0, visibleCount));
  return sliced.join('\n');
}

function getAncestorFolders(filePath: string): string[] {
  const parts = filePath.split('/');
  const folders: string[] = [];
  for (let i = 1; i < parts.length; i += 1) {
    folders.push(parts.slice(0, i).join('/'));
  }
  return folders;
}

export const AgentWorkspacePanel = memo(function AgentWorkspacePanel({
  snapshot,
  className = '',
}: AgentWorkspacePanelProps) {
  const { locale } = useLocale();
  const isEn = locale === 'en';
  const docsStatus = useWorkspaceDocsStatus(locale);
  const [manualFile, setManualFile] = useState<string | null>(null);
  const [autoFollow, setAutoFollow] = useState(true);
  const [viewMode, setViewMode] = useState<'preview' | 'source'>('preview');
  const [showTree, setShowTree] = useState(() =>
    typeof window === 'undefined' ? true : window.innerWidth >= 768,
  );
  const [collapsedByUser, setCollapsedByUser] = useState<Record<string, boolean>>({});

  const docBodyRef = useRef<HTMLDivElement | null>(null);
  const lastStepRef = useRef<number>(snapshot.stepIndex);
  const lastDisplayedContentRef = useRef<string>('');

  const selectedFile = autoFollow
    ? snapshot.activeFileHint
    : (manualFile ?? snapshot.activeFileHint);

  const effectiveExpanded = useMemo(() => {
    const merged: Record<string, boolean> = { ...DEFAULT_EXPANDED_FOLDERS };
    for (const folderPath of getAncestorFolders(selectedFile)) {
      merged[folderPath] = true;
    }
    return { ...merged, ...collapsedByUser };
  }, [selectedFile, collapsedByUser]);

  const handleSelectFile = useCallback((path: string) => {
    setAutoFollow(false);
    setManualFile(path);
  }, []);

  const handlePauseAutoFollow = useCallback(() => {
    setManualFile(selectedFile);
    setAutoFollow(false);
  }, [selectedFile]);

  const handleResumeAutoFollow = useCallback(() => {
    setAutoFollow(true);
    setManualFile(null);
  }, []);

  const toggleFolder = useCallback(
    (path: string) => {
      setCollapsedByUser((prev) => {
        const isCurrentlyOpen = prev[path] ?? Boolean(effectiveExpanded[path]);
        return {
          ...prev,
          [path]: !isCurrentlyOpen,
        };
      });
    },
    [effectiveExpanded],
  );

  // Recompute full Markdown only when the selected file, step state, or lazy docs catalog changes
  const fullContent = useMemo(
    () => getFileContent(selectedFile, snapshot, locale),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      selectedFile,
      snapshot.stepIndex,
      snapshot.phase,
      snapshot.htmlStep,
      snapshot.cssStep,
      snapshot.mobileMenuFixed,
      snapshot.submittedPrompt,
      snapshot.logEntries,
      snapshot.auditAlert,
      docsStatus,
      locale,
    ],
  );

  const shouldTypeProgressively =
    autoFollow && snapshot.phase !== 'completed' && snapshot.writeRatio < 1;

  const displayedContent = useMemo(
    () =>
      shouldTypeProgressively
        ? sliceMarkdownProgressively(fullContent, snapshot.writeRatio)
        : fullContent,
    [fullContent, shouldTypeProgressively, snapshot.writeRatio],
  );

  const diff = useMemo(
    () => getFileDiff(selectedFile, snapshot, locale),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      selectedFile,
      snapshot.phase,
      snapshot.stepIndex,
      snapshot.htmlStep,
      snapshot.cssStep,
      snapshot.mobileMenuFixed,
      locale,
    ],
  );
  const fileStatus = snapshot.fileStatuses[selectedFile] ?? 'idle';
  const owner = FILE_OWNERS[selectedFile] ?? (isEn ? 'System' : 'Sistema');
  const updatedAt = snapshot.fileTimestamps[selectedFile];
  const isConsulted = snapshot.consultedFiles.includes(selectedFile);
  const isWritingActive =
    autoFollow && snapshot.phase !== 'completed' && !snapshot.isPaused && snapshot.writeRatio < 1;
  const activeStepLabel = localizeStepLabel(snapshot.stepIndex, snapshot.activeStepLabel, locale);

  // Auto-scroll reader whenever the step changes or newly revealed text grows (including final tick to 100%)
  useEffect(() => {
    const el = docBodyRef.current;
    const stepChanged = lastStepRef.current !== snapshot.stepIndex;
    const contentChanged = lastDisplayedContentRef.current !== displayedContent;
    lastStepRef.current = snapshot.stepIndex;
    lastDisplayedContentRef.current = displayedContent;

    if (!el || !autoFollow) return;

    if (snapshot.phase === 'completed') {
      el.scrollTop = 0;
    } else if (stepChanged || contentChanged) {
      const changedBlock = el.querySelector<HTMLElement>('[data-testid="markdown-changed-block"]');
      if (changedBlock) {
        el.scrollTop = Math.max(0, changedBlock.offsetTop - 40);
      } else {
        el.scrollTop = el.scrollHeight;
      }
    }
  }, [autoFollow, snapshot.stepIndex, snapshot.phase, displayedContent]);

  const handleUserScrollIntent = () => {
    if (autoFollow) {
      handlePauseAutoFollow();
    }
  };

  const renderNode = (node: FileNode, depth: number) => {
    if (!hasVisibleDescendant(node, snapshot.fileStatuses)) {
      return null;
    }

    if (node.type === 'folder') {
      const isOpen = Boolean(effectiveExpanded[node.path]);
      return (
        <li key={node.path}>
          <button
            type="button"
            aria-expanded={isOpen}
            onClick={() => toggleFolder(node.path)}
            className="flex min-h-[44px] w-full items-center gap-1.5 px-2 py-1 text-left text-xs text-[var(--text-secondary)] transition-colors hover:bg-white/5 hover:text-[var(--text-primary)] md:min-h-[26px]"
            style={{ paddingLeft: `${8 + depth * 10}px` }}
          >
            {isOpen ? (
              <ChevronDownIcon className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
            ) : (
              <ChevronRightIcon className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
            )}
            <WinFolderIcon open={isOpen} className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate font-medium">{node.name}</span>
          </button>

          {isOpen && node.children && (
            <ul className="m-0 list-none p-0">
              {node.children.map((child) => renderNode(child, depth + 1))}
            </ul>
          )}
        </li>
      );
    }

    const st = snapshot.fileStatuses[node.path] ?? 'idle';
    const isSelected = selectedFile === node.path;
    const isConsultedNode = snapshot.consultedFiles.includes(node.path);
    const badge = st !== 'idle' && st !== 'hidden' ? BADGE_MAP[st] : null;

    return (
      <li key={node.path}>
        <button
          type="button"
          data-testid={`workspace-node-${node.name}`}
          data-file-path={node.path}
          aria-current={isSelected ? 'true' : undefined}
          onClick={() => handleSelectFile(node.path)}
          className={`flex min-h-[44px] w-full items-center justify-between gap-1.5 px-2 py-1 text-left text-[11px] transition-colors md:min-h-[26px] ${
            isSelected
              ? 'bg-[var(--accent-active)]/18 text-[var(--text-primary)]'
              : 'text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]'
          }`}
          style={{ paddingLeft: `${18 + depth * 10}px` }}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <WinMarkdownFileIcon className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{node.name}</span>
          </span>

          <span className="flex shrink-0 items-center gap-1">
            {isConsultedNode && (
              <span className="rounded-sm border border-white/15 px-1 py-0.5 text-[9px] uppercase text-[var(--text-muted)]">
                {isEn ? 'Reading' : 'Lendo'}
              </span>
            )}
            {badge && (
              <span className={`rounded-sm border px-1 py-0.5 text-[9px] font-medium ${badge.cls}`}>
                {badge.labels[locale]}
              </span>
            )}
          </span>
        </button>
      </li>
    );
  };

  return (
    <aside
      aria-label={isEn ? 'Agent Workspace and Project Memory' : 'Agent Workspace e Memória do Projeto'}
      data-testid="agent-workspace-panel"
      className={`flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] ${className}`.trim()}
    >
      {/* Workspace Header & Live Notification */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-3 py-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowTree((prev) => !prev)}
              aria-expanded={showTree}
              aria-label={isEn ? 'Toggle file tree' : 'Alternar árvore de arquivos'}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[10px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] sm:min-h-[32px]"
            >
              <SidebarIcon className="h-3.5 w-3.5" />
              <span>{isEn ? 'Files' : 'Arquivos'}</span>
            </button>
            <span className="truncate text-xs font-semibold tracking-tight text-[var(--text-primary)]">
              {isEn ? 'Document Reader' : 'Leitor de Documentos'}
            </span>
          </div>
          <p
            className="mt-1 truncate text-[11px] text-[var(--text-secondary)]"
            title={activeStepLabel}
          >
            {activeStepLabel}
          </p>
        </div>

        <button
          type="button"
          onClick={() => (autoFollow ? handlePauseAutoFollow() : handleResumeAutoFollow())}
          className={`min-h-[44px] shrink-0 cursor-pointer border px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider transition-colors sm:min-h-[32px] ${
            autoFollow
              ? 'border-[var(--accent-editorial)]/50 bg-[var(--accent-editorial)]/15 text-[var(--text-primary)]'
              : 'border-[var(--border-strong)] bg-[var(--bg-recessed)] text-[var(--text-secondary)]'
          }`}
        >
          {autoFollow
            ? isEn
              ? 'Auto-follow on'
              : 'Seguindo ativo'
            : isEn
              ? 'Manual mode'
              : 'Modo manual'}
        </button>
      </div>

      {/* Main Split Reader Body: Collapsible File Tree + Large Markdown Reader */}
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        {showTree && (
          <nav
            aria-label={
              isEn
                ? 'Markdown files generated by the agents'
                : 'Arquivos Markdown gerados pelos agentes'
            }
            className="max-h-[180px] shrink-0 overflow-y-auto border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-1.5 md:max-h-none md:w-[215px] md:border-r md:border-b-0"
          >
            <ul className="m-0 list-none p-0">{WORKSPACE_TREE.map((node) => renderNode(node, 0))}</ul>
          </nav>
        )}

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {/* Document Metadata & Preview/Source Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-3 py-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate font-mono text-[11px] font-medium text-[var(--text-primary)]">
                  {selectedFile}
                </span>
                {isWritingActive && (
                  <span className="shrink-0 rounded-sm border border-[var(--accent-active)]/40 bg-[var(--accent-active)]/15 px-1.5 py-0.5 font-mono text-[9px] uppercase text-[var(--accent-active)]">
                    {isEn ? 'Writing' : 'Escrevendo'}
                  </span>
                )}
              </div>
              <div className="tabular-nums mt-0.5 flex flex-wrap items-center gap-2 text-[10px] text-[var(--text-muted)]">
                <span>
                  {isEn ? 'Owner:' : 'Responsável:'} {owner}
                </span>
                {updatedAt && (
                  <span>
                    · {isEn ? 'Updated at' : 'Atualizado em'} {updatedAt}
                  </span>
                )}
                {isConsulted && <span>· {isEn ? 'Reading now' : 'Lendo agora'}</span>}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {fileStatus !== 'idle' && fileStatus !== 'hidden' && (
                <span
                  className={`rounded-sm border px-1.5 py-0.5 text-[10px] font-medium ${BADGE_MAP[fileStatus].cls}`}
                >
                  {BADGE_MAP[fileStatus].labels[locale]}
                </span>
              )}

              <div
                role="group"
                aria-label={isEn ? 'Markdown view mode' : 'Modo de visualização Markdown'}
                className="flex border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5"
              >
                <button
                  type="button"
                  data-testid="workspace-mode-preview"
                  aria-pressed={viewMode === 'preview'}
                  onClick={() => setViewMode('preview')}
                  className={`min-h-[44px] cursor-pointer px-2.5 py-1 text-[10px] font-medium sm:min-h-[26px] sm:py-0.5 ${
                    viewMode === 'preview'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Preview
                </button>
                <button
                  type="button"
                  data-testid="workspace-mode-source"
                  aria-pressed={viewMode === 'source'}
                  onClick={() => setViewMode('source')}
                  className={`min-h-[44px] cursor-pointer px-2.5 py-1 text-[10px] font-medium sm:min-h-[26px] sm:py-0.5 ${
                    viewMode === 'source'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Source
                </button>
              </div>
            </div>
          </div>

          {/* Manual reading banner with "Voltar a acompanhar" button */}
          {!autoFollow && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--accent-active)]/35 bg-[var(--accent-active)]/10 px-3 py-1.5 text-xs">
              <span className="truncate text-[11px] text-[var(--text-secondary)]">
                {isEn ? 'Manual reading · Active now:' : 'Leitura manual · Ativo agora:'}{' '}
                <strong className="font-mono text-[var(--text-primary)]">
                  {snapshot.activeFileHint}
                </strong>
              </span>
              <button
                type="button"
                data-testid="resume-autofollow-button"
                onClick={handleResumeAutoFollow}
                className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center rounded border border-[var(--accent-active)]/60 bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-active)]/20 sm:min-h-[32px]"
              >
                {isEn ? 'Resume auto-follow' : 'Voltar a acompanhar'}
              </button>
            </div>
          )}

          {/* Version Diff Snippet */}
          {diff && (
            <div
              data-testid="workspace-file-diff"
              className="border-b border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-3 py-1.5"
            >
              <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {isEn ? 'Recent diff' : 'Diff recente'} · {diff.label}
              </div>
              <div className="space-y-0.5 font-mono text-[10.5px]">
                {diff.lines.map((line, idx) => (
                  <div
                    key={idx}
                    className={`truncate px-1.5 py-0.5 ${
                      line.type === 'remove'
                        ? 'bg-[#ef4444]/12 text-[#fca5a5]'
                        : line.type === 'add'
                          ? 'bg-[#22c55e]/12 text-[#86efac]'
                          : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {line.type === 'remove' ? '- ' : line.type === 'add' ? '+ ' : '  '}
                    {line.text}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Rendered Preview or Raw Source */}
          <div
            ref={docBodyRef}
            data-testid="workspace-document-body"
            onWheel={handleUserScrollIntent}
            onTouchMove={handleUserScrollIntent}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5"
          >
            <div className="mx-auto max-w-[68ch]">
              {viewMode === 'preview' ? (
                <MarkdownRenderer
                  content={displayedContent}
                  theme="dark"
                  onSelectFile={handleSelectFile}
                />
              ) : (
                <pre
                  data-testid="workspace-source-pre"
                  className="whitespace-pre-wrap break-words font-mono text-[11.5px] leading-relaxed text-[var(--text-secondary)]"
                >
                  {displayedContent}
                </pre>
              )}
              {isWritingActive && (
                <div className="mt-3 border-l-2 border-[var(--accent-active)] bg-[var(--accent-active)]/10 px-3 py-1.5 font-mono text-[11px] text-[var(--text-secondary)]">
                  {isEn
                    ? `Writing progressive snippet (${Math.round(snapshot.writeRatio * 100)}%)...`
                    : `Escrevendo trecho progressivo (${Math.round(snapshot.writeRatio * 100)}%)...`}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
});
