import { memo } from 'react';
import type { ReactNode } from 'react';
import { useLocale } from '../i18n/LocaleContext';

interface MarkdownRendererProps {
  content: string;
  theme?: 'light' | 'dark';
  onSelectFile?: (path: string) => void;
}

interface ThemeClasses {
  text: string;
  muted: string;
  border: string;
  surface: string;
  surfaceHeader: string;
  changedBg: string;
  changedText: string;
  diffAdd: string;
  diffRemove: string;
  link: string;
}

const THEMES: Record<'light' | 'dark', ThemeClasses> = {
  light: {
    text: 'text-[var(--win-text)]',
    muted: 'text-[var(--win-muted)]',
    border: 'border-[var(--win-border)]',
    surface: 'bg-[var(--win-hover)]',
    surfaceHeader: 'bg-[var(--win-mica)]',
    changedBg: 'bg-[#fffbeb]',
    changedText: 'text-[#92400e]',
    diffAdd: 'bg-[#dcfce7] text-[#166534]',
    diffRemove: 'bg-[#fee2e2] text-[#991b1b]',
    link: 'text-[#0067c0] underline decoration-[#0067c0]/50 hover:decoration-[#0067c0]',
  },
  dark: {
    text: 'text-[var(--text-primary)]',
    muted: 'text-[var(--text-secondary)]',
    border: 'border-[var(--border-hairline)]',
    surface: 'bg-[var(--bg-recessed)]',
    surfaceHeader: 'bg-[var(--bg-surface)]',
    changedBg: 'bg-[#d4a359]/10',
    changedText: 'text-[#e6c184]',
    diffAdd: 'bg-[#22c55e]/15 text-[#86efac]',
    diffRemove: 'bg-[#ef4444]/15 text-[#fca5a5]',
    link: 'text-[var(--accent)] underline decoration-[var(--accent)]/50 hover:decoration-[var(--accent)]',
  },
};

function renderInline(
  text: string,
  t: ThemeClasses,
  onSelectFile?: (path: string) => void,
): ReactNode[] {
  const parts: ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={`b-${keyIdx++}`} className={`font-semibold ${t.text}`}>
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={`c-${keyIdx++}`}
          className={`rounded px-1 py-0.5 font-mono text-[11px] ${t.surface} ${t.text}`}
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        if (href.startsWith('atelier-kova/') && onSelectFile) {
          parts.push(
            <button
              key={`lnk-${keyIdx++}`}
              type="button"
              onClick={() => onSelectFile(href)}
              className={`cursor-pointer bg-transparent p-0 font-medium ${t.link}`}
            >
              {label}
            </button>,
          );
        } else {
          parts.push(
            <span key={`lnk-${keyIdx++}`} className={`font-medium ${t.text}`}>
              {label}
            </span>,
          );
        }
      }
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

export function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  return /^\|?(\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?$/.test(trimmed);
}

function renderBlocks(
  lines: string[],
  keyPrefix: string,
  t: ThemeClasses,
  changedLabel: string,
  onSelectFile?: (path: string) => void,
): ReactNode[] {
  const nodes: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed === '' || trimmed === '[[/CHANGED]]') {
      i += 1;
      continue;
    }

    if (trimmed === '[[CHANGED]]') {
      const innerLines: string[] = [];
      i += 1;
      while (i < lines.length && lines[i].trim() !== '[[/CHANGED]]') {
        innerLines.push(lines[i]);
        i += 1;
      }
      i += 1;

      nodes.push(
        <div
          key={`${keyPrefix}-chg-${i}`}
          data-testid="markdown-changed-block"
          className={`my-3 border-l-2 border-[#d97706] px-3 py-2 ${t.changedBg}`}
        >
          <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#f59e0b]">
            {changedLabel}
          </div>
          {renderBlocks(innerLines, `${keyPrefix}-chg-${i}`, t, changedLabel, onSelectFile)}
        </div>,
      );
      continue;
    }

    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;

      const isDiff = lang.toLowerCase() === 'diff';

      nodes.push(
        <div
          key={`${keyPrefix}-code-${i}`}
          className={`my-3 overflow-hidden rounded border ${t.border} ${t.surface}`}
        >
          {lang && (
            <div
              className={`border-b ${t.border} ${t.surfaceHeader} px-3 py-1 font-mono text-[10px] uppercase ${t.muted}`}
            >
              {lang}
            </div>
          )}
          <pre className={`overflow-x-auto p-3 font-mono text-[11px] leading-relaxed ${t.text}`}>
            {isDiff ? (
              <code>
                {codeLines.map((codeLine, idx) => {
                  const isAdd = codeLine.startsWith('+') && !codeLine.startsWith('+++');
                  const isRemove = codeLine.startsWith('-') && !codeLine.startsWith('---');
                  const lineCls = isAdd
                    ? `block px-1 ${t.diffAdd}`
                    : isRemove
                      ? `block px-1 ${t.diffRemove}`
                      : 'block';
                  return (
                    <span key={idx} className={lineCls}>
                      {codeLine}
                    </span>
                  );
                })}
              </code>
            ) : (
              <code>{codeLines.join('\n')}</code>
            )}
          </pre>
        </div>,
      );
      continue;
    }

    if (trimmed.startsWith('#### ')) {
      nodes.push(
        <h6 key={`${keyPrefix}-h6-${i}`} className={`mt-2.5 mb-1 text-[12px] font-semibold ${t.text}`}>
          {renderInline(trimmed.slice(5), t, onSelectFile)}
        </h6>,
      );
      i += 1;
      continue;
    }
    if (trimmed.startsWith('### ')) {
      nodes.push(
        <h5 key={`${keyPrefix}-h5-${i}`} className={`mt-3 mb-1 text-[13px] font-semibold ${t.text}`}>
          {renderInline(trimmed.slice(4), t, onSelectFile)}
        </h5>,
      );
      i += 1;
      continue;
    }
    if (trimmed.startsWith('## ')) {
      nodes.push(
        <h4
          key={`${keyPrefix}-h4-${i}`}
          className={`mt-4 mb-2 border-b ${t.border} pb-1 text-[14px] font-semibold ${t.text}`}
        >
          {renderInline(trimmed.slice(3), t, onSelectFile)}
        </h4>,
      );
      i += 1;
      continue;
    }
    if (trimmed.startsWith('# ')) {
      nodes.push(
        <h3 key={`${keyPrefix}-h3-${i}`} className={`mb-2 text-[15px] font-bold ${t.text}`}>
          {renderInline(trimmed.slice(2), t, onSelectFile)}
        </h3>,
      );
      i += 1;
      continue;
    }

    if (trimmed === '>' || trimmed.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && (lines[i].trim() === '>' || lines[i].trim().startsWith('> '))) {
        const qLine = lines[i].trim();
        quoteLines.push(qLine === '>' ? '' : qLine.slice(2));
        i += 1;
      }
      nodes.push(
        <blockquote
          key={`${keyPrefix}-q-${i}`}
          className={`my-2 border-l-2 ${t.border} ${t.surface} px-3 py-2 text-xs italic ${t.muted}`}
        >
          {renderInline(quoteLines.filter(Boolean).join(' '), t, onSelectFile)}
        </blockquote>,
      );
      continue;
    }

    if (trimmed.startsWith('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = parseTableRow(trimmed);
      i += 2;
      const rows: { cells: string[]; changed: boolean }[] = [];

      while (i < lines.length) {
        const cur = lines[i].trim();
        if (cur === '[[CHANGED]]') {
          i += 1;
          while (i < lines.length && lines[i].trim() !== '[[/CHANGED]]') {
            if (lines[i].trim().startsWith('|')) {
              rows.push({ cells: parseTableRow(lines[i]), changed: true });
            }
            i += 1;
          }
          i += 1;
          continue;
        }
        if (cur.startsWith('|')) {
          rows.push({ cells: parseTableRow(cur), changed: false });
          i += 1;
          continue;
        }
        break;
      }

      nodes.push(
        <div key={`${keyPrefix}-tbl-${i}`} className={`my-3 overflow-x-auto rounded border ${t.border}`}>
          <table className="tabular-nums w-full border-collapse text-left text-[11px]">
            <thead className={`${t.surface} ${t.text}`}>
              <tr>
                {headers.map((h, idx) => (
                  <th key={idx} className={`border-b ${t.border} px-2.5 py-2 font-semibold`}>
                    {renderInline(h, t, onSelectFile)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className={
                    row.changed
                      ? `${t.changedBg} font-medium ${t.changedText}`
                      : `border-t ${t.border} ${t.text}`
                  }
                >
                  {row.cells.map((cell, cIdx) => (
                    <td key={cIdx} className="px-2.5 py-2 align-top">
                      {renderInline(cell, t, onSelectFile)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    if (trimmed.startsWith('- ')) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        items.push(lines[i].trim().slice(2));
        i += 1;
      }
      const hasCheckboxes = items.some((it) => /^\[[ x~]\]\s+/.test(it));

      nodes.push(
        <ul
          key={`${keyPrefix}-ul-${i}`}
          className={`my-2 space-y-1 text-xs ${t.text} ${hasCheckboxes ? 'list-none pl-1' : 'list-disc pl-5'}`}
        >
          {items.map((item, idx) => {
            const checkMatch = /^\[([ x~])\]\s+(.*)$/.exec(item);
            if (checkMatch) {
              const [, state, body] = checkMatch;
              const badgeCls =
                state === 'x'
                  ? 'border-[#6faf84] bg-[#6faf84]/20 text-[#6faf84]'
                  : state === '~'
                    ? 'border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--accent)]'
                    : `${t.border} ${t.muted}`;
              return (
                <li key={idx} className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border font-mono text-[10px] font-bold ${badgeCls}`}
                  >
                    {state === 'x' ? '✓' : state === '~' ? '~' : ' '}
                  </span>
                  <span>{renderInline(body, t, onSelectFile)}</span>
                </li>
              );
            }
            return <li key={idx}>{renderInline(item, t, onSelectFile)}</li>;
          })}
        </ul>,
      );
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      nodes.push(
        <ol key={`${keyPrefix}-ol-${i}`} className={`my-2 list-decimal space-y-1 pl-5 text-xs ${t.text}`}>
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, t, onSelectFile)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('```') &&
      lines[i].trim() !== '>' &&
      !lines[i].trim().startsWith('> ') &&
      !lines[i].trim().startsWith('- ') &&
      !lines[i].trim().startsWith('|') &&
      lines[i].trim() !== '[[CHANGED]]' &&
      lines[i].trim() !== '[[/CHANGED]]' &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }

    // Guarantee forward progress for partial/unrecognized markers (e.g. a lone '|' table header mid-stream)
    if (paraLines.length === 0 && i < lines.length) {
      paraLines.push(lines[i].trim());
      i += 1;
    }

    if (paraLines.length > 0) {
      nodes.push(
        <p key={`${keyPrefix}-p-${i}`} className={`my-2 text-xs leading-relaxed ${t.text}`}>
          {renderInline(paraLines.join(' '), t, onSelectFile)}
        </p>,
      );
    }
  }

  return nodes;
}

function extractFrontmatter(lines: string[]): {
  meta: Record<string, string> | null;
  bodyLines: string[];
} {
  if (lines.length < 3 || lines[0].trim() !== '---') {
    return { meta: null, bodyLines: lines };
  }
  const endIdx = lines.slice(1).findIndex((line) => line.trim() === '---');
  if (endIdx < 0) {
    return { meta: null, bodyLines: lines };
  }
  const fmLines = lines.slice(1, endIdx + 1);
  const meta: Record<string, string> = {};
  for (const fmLine of fmLines) {
    const colonIdx = fmLine.indexOf(':');
    if (colonIdx > 0) {
      const k = fmLine.slice(0, colonIdx).trim();
      const v = fmLine.slice(colonIdx + 1).trim();
      if (k && v) {
        meta[k] = v;
      }
    }
  }
  return {
    meta: Object.keys(meta).length > 0 ? meta : null,
    bodyLines: lines.slice(endIdx + 2),
  };
}

export const MarkdownRenderer = memo(function MarkdownRenderer({
  content,
  theme = 'light',
  onSelectFile,
}: MarkdownRendererProps) {
  const { locale } = useLocale();
  const changedLabel =
    locale === 'en' ? 'Updated during simulation' : 'Atualizado na simulação';
  const t = THEMES[theme];
  const rawLines = content.split(/\r?\n/);
  const { meta, bodyLines } = extractFrontmatter(rawLines);

  return (
    <div className="space-y-1">
      {meta && (
        <div
          data-testid="markdown-frontmatter"
          className={`mb-3 rounded border ${t.border} ${t.surface} px-3 py-2`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className={`font-mono text-[10px] uppercase tracking-wider ${t.muted}`}>
              Skill
            </span>
            {meta.name && (
              <span className={`font-mono text-xs font-semibold ${t.text}`}>{meta.name}</span>
            )}
          </div>
          {meta.description && (
            <p className={`mt-1 text-xs leading-relaxed ${t.muted}`}>{meta.description}</p>
          )}
        </div>
      )}
      {renderBlocks(bodyLines, 'md', t, changedLabel, onSelectFile)}
    </div>
  );
});
