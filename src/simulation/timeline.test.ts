import { describe, expect, it } from 'vitest';
import { localizeLogEntry } from './demoLocale';
import { RAW_DOCS_CATALOG } from './rawDocsCatalog';
import { RAW_DOCS_CATALOG_EN } from './rawDocsCatalogEn';
import {
  TIMELINE_STEPS,
  buildSnapshotAtStep,
  createInitialSnapshot,
} from './timeline';
import { INITIAL_FILE_STATUSES, getFileContent, getFileDiff } from './workspaceData';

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
    const completed = buildSnapshotAtStep(TIMELINE_STEPS.length - 1, 'Prompt customizado');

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

  it('provides complete English parity across all 23 Markdown docs, 6 skills, dynamic tokens, logs, and diffs', () => {
    const ptKeys = Object.keys(RAW_DOCS_CATALOG).sort();
    const enKeys = Object.keys(RAW_DOCS_CATALOG_EN).sort();
    const expectedKeys = Object.keys(INITIAL_FILE_STATUSES).sort();

    expect(ptKeys).toEqual(expectedKeys);
    expect(enKeys).toEqual(expectedKeys);
    expect(enKeys).toHaveLength(23);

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
      const content = getFileContent(`atelier-kova/skills/${skill}/SKILL.md`, completed, 'en');
      expect(content.startsWith('---\n')).toBe(true);
      expect(content).toContain(`name: ${skill}`);
      expect(content).toContain('description:');
      expect(content).toContain('## When to Use');
      expect(content).toContain('## Verification Checklist');
      expect(content).toContain('## Common Pitfalls');
    }

    const planEn = getFileContent('atelier-kova/PLAN.md', completed, 'en');
    const archEn = getFileContent('atelier-kova/ARCHITECTURE.md', completed, 'en');
    for (const navLabel of ['Projects', 'Studio', 'Process', 'Services', 'Contact']) {
      expect(planEn).toContain(navLabel);
      expect(archEn).toContain(navLabel);
    }

    // Verify all 23 rendered EN docs have zero unresolved tokens and zero Portuguese leaks
    const forbiddenPtPatterns = [
      /\{\{[A-Z0-9_]+\}\}/,
      /authored in Portuguese/i,
      /APROVADO PÓS-CORREÇÃO/,
      /AGUARDANDO CORREÇÃO/,
      /Menu Mobile Colapsável/,
      /Overflow Horizontal em Mobile/,
      /Consolidação final da entrega/,
      /Leitura de skills\//,
    ];

    for (const filePath of enKeys) {
      const rendered = getFileContent(filePath, completed, 'en');
      for (const pattern of forbiddenPtPatterns) {
        expect(rendered, `${filePath} matched forbidden pattern ${pattern}`).not.toMatch(pattern);
      }
    }

    // Verify ALL 24 timeline steps have translated EN log entries (zero silent PT fallback)
    for (const step of TIMELINE_STEPS) {
      const enEntry = localizeLogEntry(step.logEntry, 'en');
      expect(enEntry.action, `step ${step.logEntry.timestamp} action`).not.toBe(step.logEntry.action);
      expect(enEntry.result, `step ${step.logEntry.timestamp} result`).not.toBe(step.logEntry.result);
      expect(enEntry.nextStep, `step ${step.logEntry.timestamp} nextStep`).not.toBe(
        step.logEntry.nextStep,
      );
    }

    // Verify EN intermediate phases: waiting, html_building, css_building, auditing, correcting
    const waiting = createInitialSnapshot();
    const waitingHistoryEn = getFileContent('atelier-kova/logs/execution-history.md', waiting, 'en');
    expect(waitingHistoryEn).toContain('Waiting for submit');
    expect(waitingHistoryEn).not.toContain('Aguardando envio');

    const waitingProjectEn = getFileContent('atelier-kova/PROJECT.md', waiting, 'en');
    expect(waitingProjectEn).toContain('Awaiting audit/remediation');

    const htmlIdx = TIMELINE_STEPS.findIndex((s) => s.phase === 'html_building');
    const htmlSnap = buildSnapshotAtStep(htmlIdx);
    const htmlTasksDiffEn = getFileDiff('atelier-kova/TASKS.md', htmlSnap, 'en');
    expect(htmlTasksDiffEn?.lines.some((l) => l.text.includes('Build HTML'))).toBe(true);

    const cssIdx = TIMELINE_STEPS.findIndex((s) => s.phase === 'css_building');
    const cssSnap = buildSnapshotAtStep(cssIdx);
    const cssTasksDiffEn = getFileDiff('atelier-kova/TASKS.md', cssSnap, 'en');
    expect(cssTasksDiffEn?.lines.some((l) => l.text.includes('Apply CSS'))).toBe(true);

    const auditIdx = TIMELINE_STEPS.findIndex(
      (s) =>
        s.phase === 'auditing' &&
        s.createdFiles.includes('atelier-kova/artifacts/reports/audit-report.md'),
    );
    const auditSnap = buildSnapshotAtStep(auditIdx);
    const auditReportEn = getFileContent('atelier-kova/artifacts/reports/audit-report.md', auditSnap, 'en');
    expect(auditReportEn).toContain('AWAITING FIX (T06)');
    expect(auditReportEn).toContain('Release blocked pending Developer remediation.');
    const auditorAgentEn = getFileContent('atelier-kova/agents/auditor.md', auditSnap, 'en');
    expect(auditorAgentEn).toContain('Defect `AUD-001` detected at `375px`');
    const discoveriesAuditEn = getFileContent('atelier-kova/memory/discoveries.md', auditSnap, 'en');
    expect(discoveriesAuditEn).toContain('DISC-002 — Horizontal Overflow on Mobile (375px)');
    const auditTasksDiffEn = getFileDiff('atelier-kova/TASKS.md', auditSnap, 'en');
    expect(auditTasksDiffEn?.lines.some((l) => l.text.includes('Audit 375px responsiveness'))).toBe(
      true,
    );
    const auditReportDiffEn = getFileDiff(
      'atelier-kova/artifacts/reports/audit-report.md',
      auditSnap,
      'en',
    );
    expect(auditReportDiffEn?.lines.some((l) => l.text.includes('Severity: HIGH'))).toBe(true);

    const fixIdx = TIMELINE_STEPS.findIndex(
      (s) => s.phase === 'correcting' && s.mobileMenuFixed,
    );
    const fixSnap = buildSnapshotAtStep(fixIdx);
    const fixTasksDiffEn = getFileDiff('atelier-kova/TASKS.md', fixSnap, 'en');
    expect(fixTasksDiffEn?.lines.some((l) => l.text.includes('Fix 5-link header overflow'))).toBe(
      true,
    );
    const fixProjectEn = getFileContent('atelier-kova/PROJECT.md', fixSnap, 'en');
    expect(fixProjectEn).toContain('Fixed (44×44px)');

    // Verify EN execution log contains English rows across all 24 steps
    const historyEn = getFileContent('atelier-kova/logs/execution-history.md', completed, 'en');
    expect(historyEn).toContain('Read skills/planejamento/SKILL.md');
    expect(historyEn).toContain('APPROVED POST-FIX (0 defects)');
    expect(historyEn).toContain('Consolidated final delivery (T08)');

    // Verify EN diffs use English text
    const tasksDiffEn = getFileDiff('atelier-kova/TASKS.md', completed, 'en');
    expect(tasksDiffEn?.lines.some((l) => l.text.includes('Consolidate delivery'))).toBe(true);
    const auditDiffEn = getFileDiff('atelier-kova/artifacts/reports/audit-report.md', completed, 'en');
    expect(auditDiffEn?.lines.some((l) => l.text.includes('APPROVED POST-FIX'))).toBe(true);
    const decDiffEn = getFileDiff('atelier-kova/memory/decisions.md', completed, 'en');
    expect(decDiffEn?.lines.some((l) => l.text.includes('Collapsible Mobile Menu'))).toBe(true);
  });
});
