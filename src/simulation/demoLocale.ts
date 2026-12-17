import type { Locale } from '../i18n/locale';
import type { AgentId, AuditAlert, ExecutionLogEntry, SimulationPhase } from './types';

const STEP_LABELS_EN: Record<number, string> = {
  0: 'Orchestrator reads skills/planejamento/SKILL.md before breaking down tasks',
  1: 'Orchestrator creates PROJECT.md with constraints and scope',
  2: 'Orchestrator writes full PLAN.md master plan (14 sections)',
  3: 'Orchestrator creates TASKS.md (T01–T08) and tasks/task-001.md',
  4: 'Architect reads skills/direcao-de-arte/SKILL.md',
  5: 'Architect defines ARCHITECTURE.md with 5 nav links and mineral tokens',
  6: 'Architect logs DEC-001, DEC-002 (WebP photos), and DEC-003',
  7: 'Developer reads skills/html-semantico/SKILL.md and initializes HTML (1/6)',
  8: 'Developer builds <header> and <nav> with 5 links (HTML 3/6)',
  9: 'Developer reads skills/acessibilidade/SKILL.md and builds Hero (HTML 4/6)',
  10: 'Developer builds Projects, Spec Sheet, Studio, Process, Services, and Contact (HTML 5/6)',
  11: 'Developer finishes semantic <footer> and closes T03 (HTML 6/6)',
  12: 'Developer reads skills/css-responsivo/SKILL.md and applies Typography (CSS 1/8)',
  13: 'Developer applies mineral palette and spacing scale (CSS 2/8 → 3/8)',
  14: 'Developer builds 7/5 asymmetric grid and spec layout (CSS 4/8)',
  15: 'Developer activates mineral surfaces and 6 licensed WebP photos (CSS 5/8 → 6/8)',
  16: 'Developer finishes buttons, filters, and logs DISC-001 (CSS 8/8)',
  17: 'Auditor reads skills/auditoria-qa/SKILL.md and starts 375px scan',
  18: 'Auditor reproduces 375px header overflow and logs DISC-002',
  19: 'Auditor issues audit-report.md (AUD-001) with reproduction and diff',
  20: 'Developer implements 44×44px mobile menu and logs DEC-004',
  21: 'Developer documents diff in responsive-fix-notes.md',
  22: 'Auditor revalidates 375px, approves AUD-001, and logs lessons learned',
  23: 'Orchestrator consolidates delivery in DELIVERY_SUMMARY.md (T01–T08 done)',
};

const AUDIT_ALERTS_EN: Record<number, Pick<AuditAlert, 'title' | 'detail' | 'action'>> = {
  17: {
    title: 'Active inspection at 375px',
    detail: 'Checking usable header width, grid alignment, and touch targets.',
    action: 'Measuring horizontal overflow across the 5 header nav links.',
  },
  18: {
    title: 'AUD-001: Horizontal overflow at 375px',
    detail: 'The 5 white-space: nowrap links exceed the mobile header width.',
    action: 'Documenting reproduction steps and root cause for remediation.',
  },
  19: {
    title: 'AUD-001 Issued — Mandatory fix (T06)',
    detail: 'Report filed with reproduction steps, root cause, and suggested diff.',
    action: 'Handoff to Developer to add a 44×44px collapsible menu.',
  },
  20: {
    title: 'Fix applied at 375px',
    detail: 'Horizontal link list hidden on mobile; 44×44px Menu button + drawer active.',
    action: 'Requesting Auditor revalidation.',
  },
  21: {
    title: 'Technical fix notes published',
    detail: 'Diff recorded confirming scrollWidth === 375px.',
    action: 'Auditor running final verification pass.',
  },
  22: {
    title: 'AUD-001 Resolved — Approved at 375px',
    detail: 'Zero horizontal overflow and accessible 44×44px menu button verified.',
    action: 'Handoff to Orchestrator to publish delivery summary.',
  },
};

export function localizeStepLabel(
  stepIndex: number,
  fallbackLabel: string,
  locale: Locale,
): string {
  if (locale !== 'en') return fallbackLabel;
  if (stepIndex < 0) return 'Waiting for manual prompt submission';
  return STEP_LABELS_EN[stepIndex] ?? fallbackLabel;
}

export function localizeAuditAlert(
  alert: AuditAlert | null,
  stepIndex: number,
  locale: Locale,
): AuditAlert | null {
  if (!alert || locale !== 'en') return alert;
  const translated = AUDIT_ALERTS_EN[stepIndex];
  if (!translated) return alert;
  return {
    ...alert,
    ...translated,
  };
}

export function localizeAgentTask(
  agentId: AgentId,
  phase: SimulationPhase,
  stepIndex: number,
  fallbackTask: string,
  locale: Locale,
): string {
  if (locale !== 'en') return fallbackTask;

  if (phase === 'waiting' || phase === 'prompt_ready') {
    if (agentId === 'orchestrator') return 'Waiting for manual submit';
    if (agentId === 'architect') return 'Waiting for briefing';
    if (agentId === 'developer') return 'Waiting for architecture';
    return 'Waiting for QA handoff';
  }
  if (phase === 'prompt_sending') {
    if (agentId === 'orchestrator') return 'Receiving prompt & opening workspace';
    return 'Standing by';
  }
  if (phase === 'completed') {
    if (agentId === 'orchestrator') return 'Delivery summary published (T01–T08)';
    if (agentId === 'architect') return 'Architecture & ADRs completed';
    if (agentId === 'developer') return 'HTML 6/6, CSS 8/8 & fix applied';
    return 'AUD-001 verified & approved';
  }

  switch (agentId) {
    case 'orchestrator':
      if (stepIndex <= 3) return 'Writing PROJECT.md, PLAN.md & TASKS.md';
      return 'Coordinating agent handoffs';
    case 'architect':
      if (stepIndex < 4) return 'Waiting for briefing';
      if (stepIndex <= 6) return 'Defining ARCHITECTURE.md & DEC-001..003';
      return 'Tokens & architecture signed off';
    case 'developer':
      if (stepIndex < 7) return 'Waiting for architecture';
      if (phase === 'html_building') return 'Building semantic HTML5 structure';
      if (phase === 'css_building') return 'Applying mineral CSS & WebP assets';
      if (phase === 'auditing') return 'Awaiting QA audit report';
      if (stepIndex === 20) return 'Applying 44×44px mobile fix & DEC-004';
      return 'Documented fix in responsive-fix-notes.md';
    case 'auditor':
      if (stepIndex < 17) return 'Waiting for CSS 8/8 build';
      if (phase === 'auditing') return 'Inspecting 375px layout & filing AUD-001';
      if (stepIndex >= 22) return 'Revalidating 375px & logging lessons';
      if (stepIndex === 21) return 'Reviewing 375px remediation';
      return 'Monitoring remediation (T06)';
  }
}

const LOG_ENTRIES_EN: Record<
  string,
  Pick<ExecutionLogEntry, 'action' | 'result' | 'nextStep'>
> = {
  '00:03.2': {
    action: 'Read skills/planejamento/SKILL.md',
    result: 'Decomposition and transparency rules loaded',
    nextStep: 'Create PROJECT.md',
  },
  '00:06.7': {
    action: 'Created PROJECT.md',
    result: '5-link contract and fictional transparency logged',
    nextStep: 'Author PLAN.md',
  },
  '00:11.9': {
    action: 'Authored master plan PLAN.md',
    result: '14 sections, breakpoints, and risks documented',
    nextStep: 'Break down TASKS.md (T01–T08)',
  },
  '00:15.1': {
    action: 'Created T01–T08 matrix and task-001.md',
    result: 'Dependencies and acceptance criteria locked',
    nextStep: 'Handoff to Architect',
  },
  '00:18.1': {
    action: 'Read skills/direcao-de-arte/SKILL.md',
    result: 'Anti-slop brief and 6 WebP photos defined',
    nextStep: 'Define ARCHITECTURE.md',
  },
  '00:22.6': {
    action: 'Specified ARCHITECTURE.md and context',
    result: 'Sections, 7/5 grid, and mineral tokens aligned with PLAN.md',
    nextStep: 'Log decisions DEC-001–DEC-003',
  },
  '00:26.1': {
    action: 'Recorded DEC-001 through DEC-003',
    result: 'DEC-002 updated to local WebP photography with CREDITS.md',
    nextStep: 'Handoff to Developer (HTML 1/6)',
  },
  '00:29.1': {
    action: 'Read html-semantico and root DOM (HTML 1/6)',
    result: 'Root <main> element initialized without CSS',
    nextStep: 'Build <header> and <nav> with 5 links',
  },
  '00:32.1': {
    action: 'Built <header> and <nav> (HTML 2/6 → 3/6)',
    result: '5 semantic links aligned with PLAN.md',
    nextStep: 'Consult acessibilidade skill for Hero and filters',
  },
  '00:35.3': {
    action: 'Read acessibilidade and built Hero (HTML 4/6)',
    result: 'Single H1, manifesto, and descriptive photo slot active',
    nextStep: 'Insert Projects, Spec Sheet, Studio, Process, Services, and Contact',
  },
  '00:38.4': {
    action: 'Structured all editorial body sections (HTML 5/6)',
    result: 'aria-pressed filters, spec sheet, and labeled form ready',
    nextStep: 'Close <footer> and credits (HTML 6/6)',
  },
  '00:41.1': {
    action: 'Closed <footer> and completed T03 (HTML 6/6)',
    result: 'Complete semantic DOM built before CSS (DEC-001)',
    nextStep: 'Read css-responsivo skill',
  },
  '00:44.5': {
    action: 'Read css-responsivo and applied typography (CSS 1/8)',
    result: 'Newsreader hierarchy + tabular-nums applied',
    nextStep: 'Apply mineral palette and vertical rhythm',
  },
  '00:47.5': {
    action: 'Applied mineral palette and rhythm (CSS 2/8 → 3/8)',
    result: 'AA contrast and symmetric margins applied',
    nextStep: 'Build asymmetric 7/5 grid (CSS 4/8)',
  },
  '00:50.5': {
    action: 'Built asymmetric editorial grid layout (CSS 4/8)',
    result: 'Projects in 7/5 and 5/7 with 2-column spec sheet',
    nextStep: 'Apply mineral surfaces and WebP photos',
  },
  '00:53.8': {
    action: 'Applied mineral surfaces and WebP photos (CSS 5/8 → 6/8)',
    result: '6 real photos loaded with zero CLS',
    nextStep: 'Finish square buttons and polish (CSS 7/8 → 8/8)',
  },
  '00:57.0': {
    action: 'Completed CSS 8/8 and logged DISC-001',
    result: 'Desktop 1280px validated with filters and form',
    nextStep: 'Handoff to Auditor (T05)',
  },
  '01:00.2': {
    action: 'Read auditoria-qa and started 375px scan',
    result: 'Simulated viewport switched to 375px',
    nextStep: 'Log DISC-002 if overflow occurs',
  },
  '01:03.6': {
    action: 'Recorded DISC-002 (375px overflow)',
    result: 'Root cause isolated to .kova-nav-list with nowrap',
    nextStep: 'Issue audit-report.md (AUD-001)',
  },
  '01:08.4': {
    action: 'Issued audit-report.md (AUD-001)',
    result: 'HIGH severity logged; release blocked',
    nextStep: 'Developer fixes in T06',
  },
  '01:11.6': {
    action: 'Applied fix and logged DEC-004',
    result: '44×44px mobile menu working with zero overflow',
    nextStep: 'Document diff in responsive-fix-notes.md',
  },
  '01:14.9': {
    action: 'Created responsive-fix-notes.md',
    result: 'Diff and 375px measurement recorded',
    nextStep: 'Auditor revalidates AUD-001',
  },
  '01:18.0': {
    action: 'Revalidated 375px and logged lessons learned',
    result: 'APPROVED POST-FIX (0 defects)',
    nextStep: 'Final consolidation by Orchestrator',
  },
  '01:19.0': {
    action: 'Consolidated final delivery (T08)',
    result: 'All documents, skills, and site completed',
    nextStep: 'Simulation complete',
  },
};

export function localizeLogEntry(
  entry: ExecutionLogEntry,
  locale: Locale,
): ExecutionLogEntry {
  if (locale !== 'en') return entry;
  const translated = LOG_ENTRIES_EN[entry.timestamp];
  if (!translated) return entry;
  return {
    ...entry,
    ...translated,
  };
}
