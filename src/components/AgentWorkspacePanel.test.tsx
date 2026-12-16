import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TIMELINE_STEPS, buildSnapshotAtStep } from '../simulation/timeline';
import { AgentWorkspacePanel } from './AgentWorkspacePanel';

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
});
