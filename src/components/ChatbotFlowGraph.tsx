import type { ExecutionTrace, FlowNodeId, NodeVisualStatus, TraceStep } from '../chatbot/types';
import { useLocale } from '../i18n/LocaleContext';
import type { Locale } from '../i18n/locale';

export interface FlowNodeMeta {
  id: FlowNodeId;
  title: string;
  subtitle: string;
  file: string;
  cx: number;
  cy: number;
}

const FLOW_NODES_BY_LOCALE: Record<Locale, FlowNodeMeta[]> = {
  pt: [
    {
      id: 'whatsapp_in',
      title: 'WhatsApp',
      subtitle: 'Entrada',
      file: 'src/Integrations/whatsapp/client.js',
      cx: 74,
      cy: 152,
    },
    {
      id: 'controller',
      title: 'Controller.js',
      subtitle: 'Roteador',
      file: 'src/Controller/Controller.js',
      cx: 226,
      cy: 152,
    },
    {
      id: 'auth_guard',
      title: 'Auth Admin',
      subtitle: 'Whitelist /teste',
      file: 'src/Controller/Controller.js',
      cx: 406,
      cy: 46,
    },
    {
      id: 'postgres',
      title: 'PostgreSQL',
      subtitle: 'task 1..N',
      file: 'src/Repository/Task_Db_Repository.js',
      cx: 538,
      cy: 152,
    },
    {
      id: 'formatter',
      title: 'Messages_Repo',
      subtitle: 'Formatação',
      file: 'src/Repository/Messages_Repository.js',
      cx: 686,
      cy: 152,
    },
    {
      id: 'memory',
      title: 'Memória',
      subtitle: '6 turnos · 15m',
      file: 'src/Repository/Messages_Repository.js',
      cx: 226,
      cy: 268,
    },
    {
      id: 'gemini_service',
      title: 'Service + Gemini',
      subtitle: '3.1-flash-lite',
      file: 'src/Service/Service.js',
      cx: 382,
      cy: 268,
    },
    {
      id: 'zod_schema',
      title: 'Zod Schema',
      subtitle: 'aiTaskResponse',
      file: 'src/Repository/Task_Repository.js',
      cx: 538,
      cy: 268,
    },
    {
      id: 'fallback_model',
      title: 'Fallback',
      subtitle: 'Retry 503/429',
      file: 'src/Service/Service.js',
      cx: 460,
      cy: 348,
    },
  ],
  en: [
    {
      id: 'whatsapp_in',
      title: 'WhatsApp',
      subtitle: 'Inbound',
      file: 'src/Integrations/whatsapp/client.js',
      cx: 74,
      cy: 152,
    },
    {
      id: 'controller',
      title: 'Controller.js',
      subtitle: 'Router',
      file: 'src/Controller/Controller.js',
      cx: 226,
      cy: 152,
    },
    {
      id: 'auth_guard',
      title: 'Admin Auth',
      subtitle: 'Whitelist /test',
      file: 'src/Controller/Controller.js',
      cx: 406,
      cy: 46,
    },
    {
      id: 'postgres',
      title: 'PostgreSQL',
      subtitle: 'task 1..N',
      file: 'src/Repository/Task_Db_Repository.js',
      cx: 538,
      cy: 152,
    },
    {
      id: 'formatter',
      title: 'Messages_Repo',
      subtitle: 'Formatting',
      file: 'src/Repository/Messages_Repository.js',
      cx: 686,
      cy: 152,
    },
    {
      id: 'memory',
      title: 'Memory',
      subtitle: '6 turns · 15m',
      file: 'src/Repository/Messages_Repository.js',
      cx: 226,
      cy: 268,
    },
    {
      id: 'gemini_service',
      title: 'Service + Gemini',
      subtitle: '3.1-flash-lite',
      file: 'src/Service/Service.js',
      cx: 382,
      cy: 268,
    },
    {
      id: 'zod_schema',
      title: 'Zod Schema',
      subtitle: 'aiTaskResponse',
      file: 'src/Repository/Task_Repository.js',
      cx: 538,
      cy: 268,
    },
    {
      id: 'fallback_model',
      title: 'Fallback',
      subtitle: 'Retry 503/429',
      file: 'src/Service/Service.js',
      cx: 460,
      cy: 348,
    },
  ],
};

export const FLOW_NODES: FlowNodeMeta[] = FLOW_NODES_BY_LOCALE.pt;

export function getFlowNodes(locale: Locale = 'pt'): FlowNodeMeta[] {
  return FLOW_NODES_BY_LOCALE[locale];
}

interface FlowEdgeDef {
  id: string;
  from: FlowNodeId;
  to: FlowNodeId;
  d: string;
  label?: Record<Locale, string>;
  lx?: number;
  ly?: number;
}

const NODE_W = 122;
const NODE_H = 52;

const FLOW_EDGES: FlowEdgeDef[] = [
  {
    id: 'whatsapp_in->controller',
    from: 'whatsapp_in',
    to: 'controller',
    d: 'M 135 152 L 165 152',
  },
  {
    id: 'controller->auth_guard',
    from: 'controller',
    to: 'auth_guard',
    d: 'M 254 126 C 282 78 312 46 345 46',
    label: { pt: '/teste', en: '/test' },
    lx: 288,
    ly: 68,
  },
  {
    id: 'auth_guard->formatter',
    from: 'auth_guard',
    to: 'formatter',
    d: 'M 467 46 C 562 46 648 76 672 126',
  },
  {
    id: 'controller->postgres',
    from: 'controller',
    to: 'postgres',
    d: 'M 287 152 L 477 152',
    label: { pt: 'todas / apagar', en: 'all / delete' },
    lx: 382,
    ly: 143,
  },
  {
    id: 'controller->formatter',
    from: 'controller',
    to: 'formatter',
    d: 'M 268 126 C 365 92 555 92 644 126',
    label: { pt: 'comandos', en: 'commands' },
    lx: 456,
    ly: 96,
  },
  {
    id: 'controller->memory',
    from: 'controller',
    to: 'memory',
    d: 'M 226 178 L 226 242',
    label: { pt: 'texto livre', en: 'free text' },
    lx: 186,
    ly: 214,
  },
  {
    id: 'memory->gemini_service',
    from: 'memory',
    to: 'gemini_service',
    d: 'M 287 268 L 321 268',
  },
  {
    id: 'gemini_service->zod_schema',
    from: 'gemini_service',
    to: 'zod_schema',
    d: 'M 443 268 L 477 268',
  },
  {
    id: 'gemini_service->fallback_model',
    from: 'gemini_service',
    to: 'fallback_model',
    d: 'M 382 294 C 382 332 390 348 399 348',
    label: { pt: '503', en: '503' },
    lx: 368,
    ly: 332,
  },
  {
    id: 'fallback_model->zod_schema',
    from: 'fallback_model',
    to: 'zod_schema',
    d: 'M 521 348 C 534 348 538 330 538 294',
  },
  {
    id: 'zod_schema->postgres',
    from: 'zod_schema',
    to: 'postgres',
    d: 'M 538 242 L 538 178',
    label: { pt: 'ok', en: 'ok' },
    lx: 552,
    ly: 214,
  },
  {
    id: 'zod_schema->memory',
    from: 'zod_schema',
    to: 'memory',
    d: 'M 512 242 C 446 202 318 202 252 242',
    label: { pt: 'falta dado', en: 'missing field' },
    lx: 382,
    ly: 204,
  },
  {
    id: 'memory->formatter',
    from: 'memory',
    to: 'formatter',
    d: 'M 258 242 C 360 194 612 212 666 178',
  },
  {
    id: 'postgres->formatter',
    from: 'postgres',
    to: 'formatter',
    d: 'M 599 152 L 625 152',
  },
];

const STATUS_LABELS: Record<Locale, Record<NodeVisualStatus, string>> = {
  pt: {
    idle: 'inativo',
    active: 'ativo',
    done: 'concluído',
    warn: 'atenção',
    blocked: 'bloqueado',
  },
  en: {
    idle: 'idle',
    active: 'active',
    done: 'done',
    warn: 'warning',
    blocked: 'blocked',
  },
};

const GRAPH_COPY: Record<
  Locale,
  {
    heading: string;
    legendActive: string;
    legendOk: string;
    legendWarn: string;
    legendBlocked: string;
    svgAria: string;
    nodeAria: (title: string, subtitle: string, status: string) => string;
    footerHint: string;
  }
> = {
  pt: {
    heading: 'Grafo de Fluxo Vivo · Módulos Reais do Repositório',
    legendActive: 'Ativo',
    legendOk: 'OK',
    legendWarn: 'Aviso / Retry',
    legendBlocked: 'Bloqueado',
    svgAria:
      'Grafo interativo do caminho da mensagem pelos módulos do backend do Chatbot de Tarefas',
    nodeAria: (title, subtitle, status) => `Inspecionar nó ${title} (${subtitle}) — status: ${status}`,
    footerHint:
      'Clique em qualquer nó do grafo para inspecionar o payload real daquele estágio (arraste na horizontal em telas pequenas).',
  },
  en: {
    heading: 'Live Flow Graph · Real Repository Modules',
    legendActive: 'Active',
    legendOk: 'OK',
    legendWarn: 'Warn / Retry',
    legendBlocked: 'Blocked',
    svgAria:
      'Interactive graph showing message routing across the Task Chatbot backend modules',
    nodeAria: (title, subtitle, status) => `Inspect node ${title} (${subtitle}) — status: ${status}`,
    footerHint:
      'Click any graph node to inspect the actual stage payload (scroll horizontally on smaller screens).',
  },
};

function statusStroke(status: NodeVisualStatus): string {
  switch (status) {
    case 'active':
      return '#d96b43';
    case 'done':
      return '#6faf84';
    case 'warn':
      return '#d4a359';
    case 'blocked':
      return '#e05d5d';
    default:
      return 'rgba(236, 236, 231, 0.16)';
  }
}

function statusFill(status: NodeVisualStatus, isSelected: boolean): string {
  if (isSelected) {
    return '#1e211e';
  }
  switch (status) {
    case 'active':
      return '#1f1815';
    case 'done':
      return '#141c16';
    case 'warn':
      return '#1e1b13';
    case 'blocked':
      return '#211414';
    default:
      return '#131513';
  }
}

interface ChatbotFlowGraphProps {
  trace: ExecutionTrace | null;
  visibleStepCount: number;
  selectedNodeId: FlowNodeId;
  onSelectNode: (nodeId: FlowNodeId) => void;
}

export function ChatbotFlowGraph({
  trace,
  visibleStepCount,
  selectedNodeId,
  onSelectNode,
}: ChatbotFlowGraphProps) {
  const { locale } = useLocale();
  const copy = GRAPH_COPY[locale];
  const nodes = getFlowNodes(locale);
  const statusLabels = STATUS_LABELS[locale];
  const activeSteps: TraceStep[] = trace ? trace.steps.slice(0, visibleStepCount) : [];

  const nodeStatusMap = new Map<FlowNodeId, NodeVisualStatus>();
  const activeEdgeStatus = new Map<string, Exclude<NodeVisualStatus, 'idle'>>();

  activeSteps.forEach((step, idx) => {
    const isLatest =
      idx === activeSteps.length - 1 && trace !== null && visibleStepCount < trace.steps.length;
    const visualStatus: NodeVisualStatus = isLatest ? 'active' : step.status;
    nodeStatusMap.set(step.nodeId, visualStatus);
    if (step.edgeFrom) {
      activeEdgeStatus.set(`${step.edgeFrom}->${step.nodeId}`, isLatest ? 'active' : step.status);
    }
  });

  return (
    <div
      data-testid="chatbot-flow-graph"
      className="relative w-full overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[#0b0c0b] p-2 sm:p-3"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-[10px] text-[var(--text-muted)]">
        <span className="uppercase tracking-[0.12em]">{copy.heading}</span>
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
            {copy.legendActive}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--accent-done)]" />
            {copy.legendOk}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--accent-warn)]" />
            {copy.legendWarn}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#e05d5d]" />
            {copy.legendBlocked}
          </span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <svg
          viewBox="0 0 760 386"
          role="group"
          aria-label={copy.svgAria}
          className="mx-auto h-auto max-h-[520px] w-full min-w-[580px] select-none sm:min-w-0"
        >
          <defs>
            <marker
              id="chatbot-arrow-idle"
              viewBox="0 0 8 8"
              refX="7"
              refY="4"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 7 4 L 0 7 z" fill="rgba(236, 236, 231, 0.2)" />
            </marker>
            <marker
              id="chatbot-arrow-active"
              viewBox="0 0 8 8"
              refX="7"
              refY="4"
              markerWidth="5.5"
              markerHeight="5.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 7 4 L 0 7 z" fill="#d96b43" />
            </marker>
            <marker
              id="chatbot-arrow-done"
              viewBox="0 0 8 8"
              refX="7"
              refY="4"
              markerWidth="5.5"
              markerHeight="5.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 7 4 L 0 7 z" fill="#6faf84" />
            </marker>
            <marker
              id="chatbot-arrow-warn"
              viewBox="0 0 8 8"
              refX="7"
              refY="4"
              markerWidth="5.5"
              markerHeight="5.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 7 4 L 0 7 z" fill="#d4a359" />
            </marker>
            <marker
              id="chatbot-arrow-blocked"
              viewBox="0 0 8 8"
              refX="7"
              refY="4"
              markerWidth="5.5"
              markerHeight="5.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 7 4 L 0 7 z" fill="#e05d5d" />
            </marker>
          </defs>

          {/* Subtle architectural dot grid */}
          <pattern id="chatbot-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.8" fill="rgba(236, 236, 231, 0.06)" />
          </pattern>
          <rect x="0" y="0" width="760" height="386" fill="url(#chatbot-grid)" />

          {/* Edges */}
          {FLOW_EDGES.map((edge) => {
            const edgeStatus = activeEdgeStatus.get(edge.id);
            const isTraversed = Boolean(edgeStatus);
            const stroke = edgeStatus ? statusStroke(edgeStatus) : 'rgba(236, 236, 231, 0.14)';
            const markerId = edgeStatus
              ? `url(#chatbot-arrow-${edgeStatus})`
              : 'url(#chatbot-arrow-idle)';

            return (
              <g key={edge.id}>
                <path
                  d={edge.d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={isTraversed ? 2 : 1.15}
                  strokeLinecap="round"
                  markerEnd={markerId}
                  className={isTraversed ? 'chatbot-edge-active' : undefined}
                />
                {edge.label && edge.lx !== undefined && edge.ly !== undefined && (
                  <text
                    x={edge.lx}
                    y={edge.ly}
                    textAnchor="middle"
                    fill={isTraversed ? stroke : '#868a83'}
                    fontSize="9.5"
                    fontFamily="var(--font-mono)"
                  >
                    {edge.label[locale]}
                  </text>
                )}
              </g>
            );
          })}

          {/* Interactive module nodes */}
          {nodes.map((node) => {
            const status = nodeStatusMap.get(node.id) ?? 'idle';
            const isSelected = selectedNodeId === node.id;
            const x = node.cx - NODE_W / 2;
            const y = node.cy - NODE_H / 2;
            const stroke = isSelected ? '#d96b43' : statusStroke(status);
            const fill = statusFill(status, isSelected);
            const dotColor = status === 'idle' ? '#575a55' : statusStroke(status);

            return (
              <g
                key={node.id}
                data-testid={`chatbot-node-${node.id}`}
                data-status={status}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={copy.nodeAria(node.title, node.subtitle, statusLabels[status])}
                onClick={() => onSelectNode(node.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelectNode(node.id);
                  }
                }}
                className="cursor-pointer"
              >
                {isSelected && (
                  <rect
                    x={x - 3}
                    y={y - 3}
                    width={NODE_W + 6}
                    height={NODE_H + 6}
                    rx="8"
                    fill="none"
                    stroke="#d96b43"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                  />
                )}
                <rect
                  x={x}
                  y={y}
                  width={NODE_W}
                  height={NODE_H}
                  rx="6"
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isSelected || status !== 'idle' ? 1.6 : 1}
                />
                <circle cx={x + 12} cy={y + 16} r="3" fill={dotColor} />
                <text
                  x={x + 21}
                  y={y + 19.5}
                  fill={status === 'idle' && !isSelected ? '#c6c8c2' : '#ecece7'}
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="var(--font-sans)"
                >
                  {node.title}
                </text>
                <text
                  x={x + 12}
                  y={y + 38}
                  fill="#868a83"
                  fontSize="9.5"
                  fontFamily="var(--font-mono)"
                >
                  {node.subtitle}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <p className="mt-1 px-1 font-mono text-[10px] text-[var(--text-muted)]">
        {copy.footerHint}
      </p>
    </div>
  );
}
