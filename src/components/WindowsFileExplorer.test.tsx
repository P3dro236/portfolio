import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TIMELINE_STEPS, buildSnapshotAtStep, createInitialSnapshot } from '../simulation/timeline';
import { WindowsFileExplorer } from './WindowsFileExplorer';

describe('WindowsFileExplorer', () => {
  it('starts minimized without rendering tree or Markdown content until clicked', () => {
    const initial = createInitialSnapshot();
    render(<WindowsFileExplorer snapshot={initial} />);

    expect(screen.getByTestId('workspace-launcher')).toBeInTheDocument();
    expect(screen.queryByTestId('windows-file-explorer')).not.toBeInTheDocument();
    expect(screen.queryByTestId('markdown-viewer-content')).not.toBeInTheDocument();
  });

  it('opens on click, expands folders, shows structured Markdown only after file click, and closes on button or Escape', () => {
    const archSnap = buildSnapshotAtStep(5);
    render(<WindowsFileExplorer snapshot={archSnap} />);

    fireEvent.click(screen.getByTestId('workspace-launcher'));
    expect(screen.getByTestId('windows-file-explorer')).toBeInTheDocument();

    // No Markdown content displayed before selecting a file
    expect(screen.queryByTestId('markdown-viewer-content')).not.toBeInTheDocument();

    // agents folder auto-expanded due to active architect.md; toggle collapse & expand
    expect(screen.getByTestId('explorer-file-orchestrator.md')).toBeInTheDocument();
    fireEvent.click(screen.getByText('agents'));
    expect(screen.queryByTestId('explorer-file-orchestrator.md')).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('agents'));
    expect(screen.getByTestId('explorer-file-orchestrator.md')).toBeInTheDocument();

    // Select ARCHITECTURE.md and verify structured Markdown rendering (headings h3-h5 + table)
    const archFileBtn = screen.getByTestId('explorer-file-ARCHITECTURE.md');
    fireEvent.click(archFileBtn);
    expect(archFileBtn).toHaveAttribute('aria-current', 'true');
    const viewer = screen.getByTestId('markdown-viewer-content');
    expect(viewer).toHaveTextContent('ARCHITECTURE.md — Arquitetura da Aplicação');
    expect(viewer.querySelector('table')).toBeInTheDocument();
    expect(viewer.querySelector('h1')).toBeNull();
    expect(viewer.querySelector('h3')).toBeInTheDocument();

    // Mobile back button returns to file selection
    fireEvent.click(screen.getByTestId('explorer-mobile-back'));
    expect(screen.queryByTestId('markdown-viewer-content')).not.toBeInTheDocument();

    // Escape closes explorer
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('windows-file-explorer')).not.toBeInTheDocument();
  });

  it('highlights changed Markdown blocks and shows live file count badge during auditing', () => {
    const auditIdx = TIMELINE_STEPS.findIndex(
      (s) => s.phase === 'auditing' && s.createdFiles.includes('atelier-kova/artifacts/reports/audit-report.md'),
    );
    const auditSnap = buildSnapshotAtStep(auditIdx);
    render(<WindowsFileExplorer snapshot={auditSnap} />);

    expect(screen.getByTestId('workspace-launcher')).toHaveTextContent(
      String(auditSnap.touchedFileCount),
    );

    fireEvent.click(screen.getByTestId('workspace-launcher'));
    fireEvent.click(screen.getByTestId('explorer-file-audit-report.md'));
    expect(screen.getByTestId('markdown-changed-block')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('explorer-close-button'));
    expect(screen.queryByTestId('windows-file-explorer')).not.toBeInTheDocument();
  });

  it('locks body scroll, uses disclosure navigation semantics, and traps Tab/Shift+Tab focus inside dialog', () => {
    const initial = createInitialSnapshot();
    render(<WindowsFileExplorer snapshot={initial} />);

    expect(document.body.style.overflow).not.toBe('hidden');
    fireEvent.click(screen.getByTestId('workspace-launcher'));
    expect(document.body.style.overflow).toBe('hidden');

    const dialog = screen.getByTestId('windows-file-explorer');
    expect(screen.getByRole('navigation', { name: 'Árvore de diretórios do projeto' })).toBeInTheDocument();
    expect(dialog.querySelector('[role="tree"]')).toBeNull();

    const focusables = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]):not([tabindex="-1"]), [href]:not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => !el.closest('.hidden'));

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    first.focus();
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(last);

    last.focus();
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: false });
    expect(document.activeElement).toBe(first);

    fireEvent.click(screen.getByTestId('explorer-close-button'));
    expect(document.body.style.overflow).toBe('');
  });
});
