import { useMemo, useState } from 'react';
import type { FileNode, FileStatus, SimulationSnapshot } from '../simulation/types';
import {
  DEFAULT_EXPANDED_FOLDERS,
  FILE_OWNERS,
  WORKSPACE_TREE,
  getFileContent,
  getFileDiff,
  hasVisibleDescendant,
  useWorkspaceDocsReady,
} from '../simulation/workspaceData';
import {
  ChevronDownIcon,
  ChevronRightIcon,
  WinFolderIcon,
  WinMarkdownFileIcon,
} from './Icons';
import { MarkdownRenderer } from './MarkdownRenderer';

interface AgentWorkspacePanelProps {
  snapshot: SimulationSnapshot;
}

const BADGE_MAP: Record<Exclude<FileStatus, 'hidden' | 'idle'>, { label: string; cls: string }> = {
  created: {
    label: 'Novo',
    cls: 'border-[var(--accent)]/40 bg-[var(--accent)]/15 text-[var(--accent)]',
  },
  active: {
    label: 'Em uso',
    cls: 'border-[var(--accent)]/40 bg-[var(--accent)]/15 text-[var(--accent)]',
  },
  modified: {
    label: 'Alterado',
    cls: 'border-[#d4a359]/40 bg-[#d4a359]/15 text-[#e6c184]',
  },
  completed: {
    label: 'Concluído',
    cls: 'border-[#6faf84]/40 bg-[#6faf84]/15 text-[#98cfa8]',
  },
};

export function AgentWorkspacePanel({ snapshot }: AgentWorkspacePanelProps) {
  useWorkspaceDocsReady();
  const [manualFile, setManualFile] = useState<string | null>(null);
  const [autoFollow, setAutoFollow] = useState(true);
  const [viewMode, setViewMode] = useState<'preview' | 'source'>('preview');
  const [collapsedByUser, setCollapsedByUser] = useState<Record<string, boolean>>({});

  const selectedFile = autoFollow
    ? snapshot.activeFileHint
    : (manualFile ?? snapshot.activeFileHint);

  const effectiveExpanded = useMemo(
    () => ({ ...DEFAULT_EXPANDED_FOLDERS, ...collapsedByUser }),
    [collapsedByUser],
  );

  const handleSelectFile = (path: string) => {
    setAutoFollow(false);
    setManualFile(path);
  };

  const toggleFolder = (path: string) => {
    setCollapsedByUser((prev) => {
      const isCurrentlyOpen = prev[path] ?? Boolean(DEFAULT_EXPANDED_FOLDERS[path]);
      return {
        ...prev,
        [path]: !isCurrentlyOpen,
      };
    });
  };

  const content = getFileContent(selectedFile, snapshot);
  const diff = getFileDiff(selectedFile, snapshot);
  const fileStatus = snapshot.fileStatuses[selectedFile] ?? 'idle';
  const owner = FILE_OWNERS[selectedFile] ?? 'Sistema';
  const updatedAt = snapshot.fileTimestamps[selectedFile];
  const isConsulted = snapshot.consultedFiles.includes(selectedFile);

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
            className="flex min-h-[36px] w-full items-center gap-1.5 px-2 py-1 text-left text-xs text-[var(--text-secondary)] transition-colors hover:bg-white/5 hover:text-[var(--text-primary)] lg:min-h-[28px]"
            style={{ paddingLeft: `${8 + depth * 12}px` }}
          >
            {isOpen ? (
              <ChevronDownIcon className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
            ) : (
              <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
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
          aria-current={isSelected ? 'true' : undefined}
          onClick={() => handleSelectFile(node.path)}
          className={`flex min-h-[36px] w-full items-center justify-between gap-2 px-2 py-1 text-left text-xs transition-colors lg:min-h-[28px] ${
            isSelected
              ? 'bg-[var(--accent-active)]/18 text-[var(--text-primary)]'
              : 'text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]'
          }`}
          style={{ paddingLeft: `${20 + depth * 12}px` }}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <WinMarkdownFileIcon className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{node.name}</span>
          </span>

          <span className="flex shrink-0 items-center gap-1">
            {isConsultedNode && (
              <span className="rounded-sm border border-white/15 px-1 py-0.5 text-[9px] uppercase text-[var(--text-muted)]">
                Lendo
              </span>
            )}
            {badge && (
              <span className={`rounded-sm border px-1.5 py-0.5 text-[10px] font-medium ${badge.cls}`}>
                {badge.label}
              </span>
            )}
          </span>
        </button>
      </li>
    );
  };

  return (
    <aside
      aria-label="Agent Workspace e Memória do Projeto"
      data-testid="agent-workspace-panel"
      className="flex flex-col overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
    >
      {/* Workspace Header & Live Notification */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-3 py-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold tracking-tight text-[var(--text-primary)]">
              Agent Workspace
            </span>
            <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              Project Memory
            </span>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]" title={snapshot.activeStepLabel}>
            {snapshot.activeStepLabel}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAutoFollow((prev) => !prev)}
          className={`min-h-[32px] cursor-pointer border px-2 py-1 text-[10px] font-medium uppercase tracking-wider transition-colors ${
            autoFollow
              ? 'border-[var(--accent-editorial)]/50 bg-[var(--accent-editorial)]/15 text-[var(--text-primary)]'
              : 'border-[var(--border-strong)] bg-[var(--bg-recessed)] text-[var(--text-secondary)]'
          }`}
        >
          {autoFollow ? 'Seguindo ativo' : 'Modo manual'}
        </button>
      </div>

      {/* Progressive File Tree */}
      <nav
        aria-label="Arquivos Markdown gerados pelos agentes"
        className="max-h-[210px] overflow-y-auto border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-1.5"
      >
        <ul className="m-0 list-none p-0">{WORKSPACE_TREE.map((node) => renderNode(node, 0))}</ul>
      </nav>

      {/* Modern Markdown Document Viewer */}
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Document Metadata & Preview/Source Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-3 py-2">
          <div className="min-w-0">
            <div className="truncate font-mono text-[11px] font-medium text-[var(--text-primary)]">
              {selectedFile}
            </div>
            <div className="tabular-nums mt-0.5 flex flex-wrap items-center gap-2 text-[10px] text-[var(--text-muted)]">
              <span>Responsável: {owner}</span>
              {updatedAt && <span>· Atualizado em {updatedAt}</span>}
              {isConsulted && <span>· Consultado agora</span>}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {fileStatus !== 'idle' && fileStatus !== 'hidden' && (
              <span
                className={`rounded-sm border px-1.5 py-0.5 text-[10px] font-medium ${BADGE_MAP[fileStatus].cls}`}
              >
                {BADGE_MAP[fileStatus].label}
              </span>
            )}

            <div
              role="group"
              aria-label="Modo de visualização Markdown"
              className="flex border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5"
            >
              <button
                type="button"
                data-testid="workspace-mode-preview"
                aria-pressed={viewMode === 'preview'}
                onClick={() => setViewMode('preview')}
                className={`min-h-[32px] cursor-pointer px-2.5 py-1 text-[10px] font-medium sm:min-h-[24px] sm:py-0.5 ${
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
                className={`min-h-[32px] cursor-pointer px-2.5 py-1 text-[10px] font-medium sm:min-h-[24px] sm:py-0.5 ${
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

        {/* Version Diff Snippet */}
        {diff && (
          <div
            data-testid="workspace-file-diff"
            className="border-b border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-3 py-2"
          >
            <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Diff recente · {diff.label}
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
          data-testid="workspace-document-body"
          className="max-h-[380px] flex-1 overflow-y-auto p-3 xl:max-h-[430px]"
        >
          {viewMode === 'preview' ? (
            <MarkdownRenderer
              content={content}
              theme="dark"
              onSelectFile={handleSelectFile}
            />
          ) : (
            <pre
              data-testid="workspace-source-pre"
              className="whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-[var(--text-secondary)]"
            >
              {content}
            </pre>
          )}
        </div>
      </div>
    </aside>
  );
}
