import { describe, expect, it } from 'vitest';
import {
  TIMELINE_STEPS,
  buildSnapshotAtStep,
  createInitialSnapshot,
} from './timeline';
import { getFileContent, getFileDiff } from './workspaceData';

describe('timeline state machine', () => {
  it('starts in waiting phase with only agent definitions visible and project docs hidden', () => {
    const initial = createInitialSnapshot();
    expect(initial.phase).toBe('waiting');
    expect(initial.isComposerVisible).toBe(true);
    expect(initial.isBrowserExpanded).toBe(false);
    expect(initial.htmlStep).toBe(0);
    expect(initial.cssStep).toBe(0);
    expect(initial.fileStatuses['atelier-kova/agents/orchestrator.md']).toBe('idle');
    expect(initial.fileStatuses['atelier-kova/PROJECT.md']).toBe('hidden');
    expect(initial.fileStatuses['atelier-kova/ARCHITECTURE.md']).toBe('hidden');
    expect(initial.fileStatuses['atelier-kova/TASKS.md']).toBe('hidden');
  });

  it('creates Markdown documents progressively and follows ordered agent handoffs', () => {
    expect(TIMELINE_STEPS).toHaveLength(24);
    const totalDuration = TIMELINE_STEPS.reduce((acc, s) => acc + s.durationMs, 0);
    expect(totalDuration).toBeGreaterThanOrEqual(60000);
    expect(totalDuration).toBeLessThanOrEqual(90000);

    const step0 = buildSnapshotAtStep(0);
    expect(step0.activeAgent).toBe('orchestrator');
    expect(step0.activeFileHint).toBe('atelier-kova/skills/planejamento/SKILL.md');

    const step1 = buildSnapshotAtStep(1);
    expect(step1.fileStatuses['atelier-kova/PROJECT.md']).toBe('created');
    expect(step1.fileStatuses['atelier-kova/ARCHITECTURE.md']).toBe('hidden');

    const step2 = buildSnapshotAtStep(2);
    expect(step2.fileStatuses['atelier-kova/PLAN.md']).toBe('created');

    const step3 = buildSnapshotAtStep(3);
    expect(step3.fileStatuses['atelier-kova/TASKS.md']).toBe('created');
    expect(step3.fileStatuses['atelier-kova/tasks/task-001.md']).toBe('created');

    const step5 = buildSnapshotAtStep(5);
    expect(step5.activeAgent).toBe('architect');
    expect(step5.fileStatuses['atelier-kova/ARCHITECTURE.md']).toBe('created');

    const step6 = buildSnapshotAtStep(6);
    expect(step6.fileStatuses['atelier-kova/memory/decisions.md']).toBe('created');

    const auditIdx = TIMELINE_STEPS.findIndex(
      (s) => s.phase === 'auditing' && s.createdFiles.includes('atelier-kova/artifacts/reports/audit-report.md'),
    );
    const fixIdx = TIMELINE_STEPS.findIndex(
      (s) =>
        s.phase === 'correcting' &&
        s.createdFiles.includes('atelier-kova/artifacts/generated-docs/responsive-fix-notes.md'),
    );
    const doneIdx = TIMELINE_STEPS.length - 1;

    const auditSnap = buildSnapshotAtStep(auditIdx);
    expect(auditSnap.viewportMode).toBe('mobile');
    expect(auditSnap.mobileMenuFixed).toBe(false);
    expect(auditSnap.auditAlert?.severity).toBe('warning');
    expect(auditSnap.fileStatuses['atelier-kova/artifacts/reports/audit-report.md']).toBe('created');

    const fixSnap = buildSnapshotAtStep(fixIdx);
    expect(fixSnap.viewportMode).toBe('mobile');
    expect(fixSnap.mobileMenuFixed).toBe(true);
    expect(fixSnap.auditAlert?.severity).toBe('resolved');
    expect(
      fixSnap.fileStatuses['atelier-kova/artifacts/generated-docs/responsive-fix-notes.md'],
    ).toBe('created');

    const doneSnap = buildSnapshotAtStep(doneIdx);
    expect(doneSnap.phase).toBe('completed');
    expect(doneSnap.viewportMode).toBe('desktop');
    expect(doneSnap.activeFileHint).toBe('atelier-kova/DELIVERY_SUMMARY.md');
    expect(doneSnap.agents.every((a) => a.status === 'done')).toBe(true);
  });

  it('updates Markdown content, diffs, and execution table dynamically across phases', () => {
    const step3 = buildSnapshotAtStep(3);
    const completed = buildSnapshotAtStep(TIMELINE_STEPS.length - 1, false, 'Prompt customizado');

    const earlyTasks = getFileContent('atelier-kova/TASKS.md', step3);
    const completedTasks = getFileContent('atelier-kova/TASKS.md', completed);

    expect(earlyTasks).toContain('pending');
    expect(completedTasks).toContain('completed');
    expect(getFileDiff('atelier-kova/TASKS.md', completed)?.lines.some((l) => l.type === 'add')).toBe(true);

    const task001 = getFileContent('atelier-kova/tasks/task-001.md', completed);
    expect(task001).toContain('Prompt customizado');

    const completedDecisions = getFileContent('atelier-kova/memory/decisions.md', completed);
    expect(completedDecisions).toContain('DEC-002');
    expect(completedDecisions).toContain('hero-pavilion.webp');
    expect(completedDecisions).toContain('DEC-004');
    expect(completedDecisions).toContain('[[CHANGED]]');

    const completedHistory = getFileContent('atelier-kova/logs/execution-history.md', completed);
    expect(completedHistory).toContain('DELIVERY_SUMMARY.md');
  });

  it('includes all 6 full skills and keeps PLAN.md and ARCHITECTURE.md 100% aligned on the 5 nav links', () => {
    const completed = buildSnapshotAtStep(TIMELINE_STEPS.length - 1);
    const skillNames = [
      'planejamento',
      'direcao-de-arte',
      'html-semantico',
      'css-responsivo',
      'acessibilidade',
      'auditoria-qa',
    ];

    for (const skill of skillNames) {
      const content = getFileContent(`atelier-kova/skills/${skill}/SKILL.md`, completed);
      expect(content).toContain(`name: ${skill}`);
      expect(content).toContain('description:');
      expect(content).toContain('## Quando Usar');
      expect(content).toContain('## Checklist de Verificação');
      expect(content).toContain('## Erros Comuns');
    }

    const plan = getFileContent('atelier-kova/PLAN.md', completed);
    const arch = getFileContent('atelier-kova/ARCHITECTURE.md', completed);
    for (const navLabel of ['Projetos', 'Estúdio', 'Processo', 'Serviços', 'Contato']) {
      expect(plan).toContain(navLabel);
      expect(arch).toContain(navLabel);
    }
  });
});
