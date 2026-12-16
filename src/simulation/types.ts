export type SimulationPhase =
  | 'waiting'
  | 'prompt_ready'
  | 'prompt_sending'
  | 'prompt_sent'
  | 'html_building'
  | 'css_building'
  | 'auditing'
  | 'correcting'
  | 'completed';

export type AgentId = 'orchestrator' | 'architect' | 'developer' | 'auditor';

export type AgentStatus = 'idle' | 'active' | 'reviewing' | 'done';

export type FileStatus =
  | 'hidden'
  | 'idle'
  | 'created'
  | 'active'
  | 'modified'
  | 'completed';

export type ViewportMode = 'desktop' | 'mobile';

export interface AuditAlert {
  id: string;
  severity: 'warning' | 'resolved';
  agent: string;
  title: string;
  detail: string;
  action: string;
}

export interface FileNode {
  path: string;
  name: string;
  type: 'folder' | 'file';
  children?: FileNode[];
}

export interface AgentInfo {
  id: AgentId;
  name: string;
  role: string;
  status: AgentStatus;
  task: string;
}

export interface ExecutionLogEntry {
  timestamp: string;
  agent: string;
  action: string;
  file: string;
  result: string;
  nextStep: string;
}

export interface FileDiffLine {
  type: 'remove' | 'add' | 'context';
  text: string;
}

export interface FileDiff {
  label: string;
  lines: FileDiffLine[];
}

export interface TimelineStep {
  id: string;
  phase: SimulationPhase;
  writeMs: number;
  holdMs: number;
  durationMs: number;
  label: string;
  activeAgent: AgentId | null;
  consultedFiles: string[];
  createdFiles: string[];
  updatedFiles: string[];
  agentStatuses: Record<AgentId, { status: AgentStatus; task: string }>;
  htmlStep: number;
  cssStep: number;
  viewportMode: ViewportMode;
  mobileMenuFixed: boolean;
  auditAlert: AuditAlert | null;
  fileStatuses: Record<string, FileStatus>;
  activeFileHint: string;
  logEntry: ExecutionLogEntry;
}

export interface SimulationSnapshot {
  phase: SimulationPhase;
  stepIndex: number;
  totalSteps: number;
  elapsedMs: number;
  stepElapsedMs: number;
  writeRatio: number;
  isPaused: boolean;
  speed: number;
  submittedPrompt: string;
  activeAgent: AgentId | null;
  activeStepLabel: string;
  consultedFiles: string[];
  createdFiles: string[];
  updatedFiles: string[];
  fileTimestamps: Record<string, string>;
  isComposerVisible: boolean;
  isBrowserExpanded: boolean;
  htmlStep: number;
  cssStep: number;
  viewportMode: ViewportMode;
  mobileMenuFixed: boolean;
  auditAlert: AuditAlert | null;
  agents: AgentInfo[];
  fileStatuses: Record<string, FileStatus>;
  activeFileHint: string;
  touchedFileCount: number;
  hasLiveFileActivity: boolean;
  logEntries: ExecutionLogEntry[];
}

export type ExplorerSnapshot = Pick<
  SimulationSnapshot,
  | 'stepIndex'
  | 'totalSteps'
  | 'phase'
  | 'htmlStep'
  | 'cssStep'
  | 'mobileMenuFixed'
  | 'activeFileHint'
  | 'touchedFileCount'
  | 'hasLiveFileActivity'
  | 'submittedPrompt'
  | 'fileStatuses'
  | 'logEntries'
  | 'auditAlert'
>;
