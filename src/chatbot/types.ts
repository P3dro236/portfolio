export const TASK_TYPES = [
  'trabalho',
  'prova',
  'apresentacao',
  'leitura',
  'exercicio',
  'outro',
] as const;

export type TaskType = (typeof TASK_TYPES)[number];

export interface TaskRecord {
  id: number;
  user_task_id: number;
  titulo: string;
  materia: string | null;
  tipo: TaskType;
  data_entrega: string | null;
  observacoes: string | null;
  nota: number | null;
  created_at: string;
}

export interface AiTaskSuccess {
  sucesso: true;
  titulo: string;
  materia: string | null;
  tipo: TaskType;
  data_entrega: string | null;
  observacoes: string | null;
  nota: number | null;
  retorno: null;
}

export interface AiTaskFailure {
  sucesso: false;
  titulo: string | null;
  materia: string | null;
  tipo: TaskType | null;
  data_entrega: string | null;
  observacoes: string | null;
  nota: number | null;
  retorno: string;
}

export type AiTaskResponse = AiTaskSuccess | AiTaskFailure;

export interface ConversationTurn {
  role: 'user' | 'assistant';
  text: string;
  createdAt: number;
}

export type FlowNodeId =
  | 'whatsapp_in'
  | 'controller'
  | 'auth_guard'
  | 'memory'
  | 'gemini_service'
  | 'fallback_model'
  | 'zod_schema'
  | 'postgres'
  | 'formatter';

export type NodeVisualStatus = 'idle' | 'active' | 'done' | 'warn' | 'blocked';

export interface TraceStep {
  nodeId: FlowNodeId;
  edgeFrom?: FlowNodeId;
  status: Exclude<NodeVisualStatus, 'idle'>;
  summary: string;
  detail: string;
  payload?: unknown;
}

export type ExecutionRoute =
  | 'commands'
  | 'list_all'
  | 'delete'
  | 'delete_invalid'
  | 'admin_blocked'
  | 'too_long'
  | 'ai_saved'
  | 'ai_fallback_saved'
  | 'ai_needs_info';

export interface ExecutionTrace {
  id: string;
  input: string;
  route: ExecutionRoute;
  steps: TraceStep[];
  finalNode: FlowNodeId;
  usedFallback: boolean;
  aiResponse?: AiTaskResponse;
  sqlPreview?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  traceId?: string;
}

export interface ProcessMessageResult {
  replies: string[];
  trace: ExecutionTrace;
  tasks: TaskRecord[];
  memory: ConversationTurn[];
}
