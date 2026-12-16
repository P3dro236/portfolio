import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TIMELINE_STEPS, buildSnapshotAtStep } from '../simulation/timeline';
import { getFileContent } from '../simulation/workspaceData';
import { AgentWorkspacePanel, sliceMarkdownProgressively } from './AgentWorkspacePanel';
import { MarkdownRenderer } from './MarkdownRenderer';

describe('AgentWorkspacePanel', () => {
  it('shows progressive files, Preview/Source toggle, diff block, and internal link navigation', () => {
    const auditIdx = TIMELINE_STEPS.findIndex(
      (s) => s.phase === 'auditing' && s.createdFiles.includes('atelier-kova/artifacts/reports/audit-report.md'),
    );
    const auditSnap = buildSnapshotAtStep(auditIdx);
    render(<AgentWorkspacePanel snapshot={auditSnap} />);

    expect(screen.getByTestId('agent-workspace-panel')).toBeInTheDocument();
    expect(screen.getByTestId('workspace-node-audit-report.md')).toBeInTheDocument();
    expect(screen.getByTestId('workspace-file-diff')).toBeInTheDocument();

    // Switch to Source mode
    fireEvent.click(screen.getByTestId('workspace-mode-source'));
    expect(screen.getByTestId('workspace-source-pre')).toHaveTextContent('# Relatório Técnico de Auditoria');

    // Switch back to Preview and select TASKS.md
    fireEvent.click(screen.getByTestId('workspace-mode-preview'));
    fireEvent.click(screen.getByTestId('workspace-node-TASKS.md'));
    expect(screen.getByTestId('workspace-document-body')).toHaveTextContent('T01');

    // Click internal link to PROJECT.md inside TASKS.md
    fireEvent.click(screen.getByRole('button', { name: 'PROJECT.md' }));
    expect(screen.getByTestId('workspace-document-body')).toHaveTextContent('PROJECT.md — Atelier Kova');
  });

  it('renders YAML frontmatter header and diff code lines in audit report and skills', () => {
    const auditIdx = TIMELINE_STEPS.findIndex(
      (s) => s.phase === 'auditing' && s.createdFiles.includes('atelier-kova/artifacts/reports/audit-report.md'),
    );
    const auditSnap = buildSnapshotAtStep(auditIdx);
    render(<AgentWorkspacePanel snapshot={auditSnap} />);

    // audit-report.md is open by default and contains diff block
    expect(screen.getByTestId('workspace-document-body')).toHaveTextContent('Como Reproduzir');

    // Navigate to skill css-responsivo via internal link inside audit-report or tree
    fireEvent.click(screen.getByText('skills'));
    fireEvent.click(screen.getByText('css-responsivo'));
    fireEvent.click(screen.getByTestId('workspace-node-SKILL.md'));
    expect(screen.getByTestId('markdown-frontmatter')).toHaveTextContent('css-responsivo');
  });

  it('types lines progressively by writeRatio and pauses auto-follow on manual wheel with resume button', () => {
    const planIdx = TIMELINE_STEPS.findIndex(
      (s) => s.activeFileHint === 'atelier-kova/PLAN.md',
    );
    const partialSnap = buildSnapshotAtStep(planIdx, false, undefined, {
      stepElapsedMs: 600,
    });
    const fullSnap = buildSnapshotAtStep(planIdx, false, undefined, {
      stepElapsedMs: TIMELINE_STEPS[planIdx].writeMs,
    });

    const sampleMd = Array.from({ length: 20 }, (_, i) => `Linha ${i + 1} do documento`).join('\n');
    const sliced = sliceMarkdownProgressively(sampleMd, 0.3);
    expect(sliced.split('\n').length).toBeLessThan(20);

    const { rerender } = render(<AgentWorkspacePanel snapshot={partialSnap} />);
    expect(screen.queryByTestId('resume-autofollow-button')).not.toBeInTheDocument();

    // User wheel scroll pauses auto-follow and reveals "Voltar a acompanhar"
    fireEvent.wheel(screen.getByTestId('workspace-document-body'));
    const resumeBtn = screen.getByTestId('resume-autofollow-button');
    expect(resumeBtn).toHaveTextContent('Voltar a acompanhar');

    // Timeline advancing while paused should NOT switch away from manual reading
    const archIdx = TIMELINE_STEPS.findIndex(
      (s) => s.activeFileHint === 'atelier-kova/ARCHITECTURE.md',
    );
    rerender(<AgentWorkspacePanel snapshot={buildSnapshotAtStep(archIdx)} />);
    expect(screen.getByTestId('workspace-document-body')).toHaveTextContent('Plano Mestre');

    // Clicking resume restores auto-follow to active file
    fireEvent.click(resumeBtn);
    expect(screen.queryByTestId('resume-autofollow-button')).not.toBeInTheDocument();
    expect(screen.getByTestId('workspace-document-body')).toHaveTextContent('Arquitetura da Aplicação');
    expect(fullSnap.writeRatio).toBe(1);

    // Clicking header "Seguindo ativo" toggle must also lock the current file in manual mode
    fireEvent.click(screen.getByRole('button', { name: 'Seguindo ativo' }));
    expect(screen.getByTestId('resume-autofollow-button')).toBeInTheDocument();
    rerender(<AgentWorkspacePanel snapshot={buildSnapshotAtStep(planIdx)} />);
    expect(screen.getByTestId('workspace-document-body')).toHaveTextContent('Arquitetura da Aplicação');
  });

  it('never infinite-loops on any progressive slice across all 24 timeline steps or edge-case Markdown', () => {
    // Explicit regression cases that previously caused infinite loops in MarkdownRenderer
    const { container, unmount: unmountEdge } = render(
      <MarkdownRenderer
        content={'| Token | Valor | Aplicação |\n\n#### Subtítulo nível 4\n#tag-sem-espaco\n[[/CHANGED]]\n>\n> Citação'}
        theme="dark"
      />,
    );
    expect(container.querySelector('h6')).toHaveTextContent('Subtítulo nível 4');
    expect(container.textContent).toContain('| Token | Valor | Aplicação |');
    expect(container.querySelector('blockquote')).toHaveTextContent('Citação');
    unmountEdge();

    // Exhaustively render every step at fine writeRatio intervals (including 55%-80% where tables begin)
    for (let stepIdx = 0; stepIdx < TIMELINE_STEPS.length; stepIdx += 1) {
      const snap = buildSnapshotAtStep(stepIdx);
      const fullContent = getFileContent(snap.activeFileHint, snap);
      for (let pct = 5; pct <= 100; pct += 5) {
        const sliced = sliceMarkdownProgressively(fullContent, pct / 100);
        const { unmount } = render(<MarkdownRenderer content={sliced} theme="dark" />);
        unmount();
      }
    }
  });
});
