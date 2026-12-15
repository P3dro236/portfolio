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
    const step0 = buildSnapshotAtStep(0);
    expect(step0.activeAgent).toBe('orchestrator');
    expect(step0.fileStatuses['atelier-kova/PROJECT.md']).toBe('created');
    expect(step0.fileStatuses['atelier-kova/ARCHITECTURE.md']).toBe('hidden');

    const step1 = buildSnapshotAtStep(1);
    expect(step1.fileStatuses['atelier-kova/TASKS.md']).toBe('created');
    expect(step1.fileStatuses['atelier-kova/tasks/task-001.md']).toBe('created');

    const step2 = buildSnapshotAtStep(2);
    expect(step2.activeAgent).toBe('architect');
    expect(step2.fileStatuses['atelier-kova/ARCHITECTURE.md']).toBe('created');
    expect(step2.fileStatuses['atelier-kova/memory/decisions.md']).toBe('created');

    const auditIdx = TIMELINE_STEPS.findIndex((s) => s.phase === 'auditing');
    const fixIdx = TIMELINE_STEPS.findIndex((s) => s.phase === 'correcting');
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
    expect(doneSnap.agents.every((a) => a.status === 'done')).toBe(true);
  });

  it('updates Markdown content, diffs, and execution table dynamically across phases', () => {
    const step1 = buildSnapshotAtStep(1);
    const completed = buildSnapshotAtStep(TIMELINE_STEPS.length - 1, false, 'Prompt customizado');

    const earlyTasks = getFileContent('atelier-kova/TASKS.md', step1);
    const completedTasks = getFileContent('atelier-kova/TASKS.md', completed);

    expect(earlyTasks).toContain('pending');
    expect(completedTasks).toContain('completed');
    expect(getFileDiff('atelier-kova/TASKS.md', completed)?.lines.some((l) => l.type === 'add')).toBe(true);

    const task001 = getFileContent('atelier-kova/tasks/task-001.md', completed);
    expect(task001).toContain('Prompt customizado');

    const completedDecisions = getFileContent('atelier-kova/memory/decisions.md', completed);
    expect(completedDecisions).toContain('DEC-004');
    expect(completedDecisions).toContain('[[CHANGED]]');

    const completedHistory = getFileContent('atelier-kova/logs/execution-history.md', completed);
    expect(completedHistory).toContain('| 00:11.1 | Orchestrator |');
  });
});
