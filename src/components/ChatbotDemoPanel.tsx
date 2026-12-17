import { useEffect, useMemo, useRef, useState } from 'react';
import { createChatbotDemoEngine, MAX_MEMORY_TURNS } from '../chatbot/engine';
import { formatReadableDate } from '../chatbot/formatter';
import type {
  ChatMessage,
  ConversationTurn,
  ExecutionRoute,
  ExecutionTrace,
  FlowNodeId,
  TaskRecord,
} from '../chatbot/types';
import { useLocale } from '../i18n/LocaleContext';
import type { Locale } from '../i18n/locale';
import { prefersReducedMotion } from '../utils/viewport';
import { ChatbotFlowGraph, getFlowNodes } from './ChatbotFlowGraph';
import { ReloadIcon } from './Icons';

function WhatsAppDoubleCheck() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 11"
      className="h-[11px] w-[15px] shrink-0 text-[#53bdeb]"
      fill="none"
    >
      <path
        d="M1.5 6.2 4.3 9 10.2 2.4M6 6.2 8.8 9 14.7 2.4"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WhatsAppSendIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
      <path d="M3.4 20.4 20.85 12.92a1 1 0 0 0 0-1.84L3.4 3.6a.99.99 0 0 0-1.39.91L2 9.12c0 .5.37.93.87.99L17 12 2.87 13.88c-.5.07-.87.5-.87 1l.01 4.61a.99.99 0 0 0 1.39.91Z" />
    </svg>
  );
}

function WhatsAppBotAvatar() {
  return (
    <span
      aria-hidden="true"
      className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#00a884] text-[#0b141a]"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
        <rect x="4.5" y="7" width="15" height="11" rx="3" stroke="currentColor" strokeWidth="1.8" />
        <path
          d="M12 3.5V7M9.5 12.2h.01M14.5 12.2h.01M9.5 15.2h5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-[#202c33] bg-[#25d366]" />
    </span>
  );
}

const QUICK_PROMPTS_BY_LOCALE: Record<Locale, { label: string; text: string; hint: string }[]> = {
  pt: [
    {
      label: 'Prova Cálculo (1 turno)',
      text: 'Prova de Cálculo amanhã valendo 15 pontos',
      hint: 'Extração completa → Zod → PostgreSQL',
    },
    {
      label: 'Trabalho sem data',
      text: 'Trabalho de Banco de Dados',
      hint: 'Dispara memória multi-turno pedindo a data',
    },
    {
      label: 'Completar data',
      text: 'Entrega sexta-feira em grupo de 3',
      hint: 'Combina com o histórico da memória e salva',
    },
    {
      label: 'todas',
      text: 'todas',
      hint: 'Vai direto ao PostgreSQL sem chamar IA',
    },
    {
      label: 'apagar 1',
      text: 'apagar 1',
      hint: 'Apaga #1 e reindexa 1..N via ROW_NUMBER()',
    },
    {
      label: 'comandos',
      text: 'comandos',
      hint: 'Rota curta no Controller',
    },
    {
      label: '/teste (bloqueado)',
      text: '/teste',
      hint: 'Testa bloqueio no nó Auth Admin',
    },
  ],
  en: [
    {
      label: 'Calculus Exam (1 turn)',
      text: 'Calculus exam tomorrow worth 15 points',
      hint: 'Full extraction → Zod → PostgreSQL',
    },
    {
      label: 'Assignment w/o date',
      text: 'Databases assignment',
      hint: 'Triggers multi-turn memory asking for due date',
    },
    {
      label: 'Complete due date',
      text: 'Due Friday in a group of 3',
      hint: 'Merges with conversation memory and saves',
    },
    {
      label: 'all',
      text: 'all',
      hint: 'Goes straight to PostgreSQL without calling AI',
    },
    {
      label: 'delete 1',
      text: 'delete 1',
      hint: 'Deletes #1 and reindexes 1..N via ROW_NUMBER()',
    },
    {
      label: 'commands',
      text: 'commands',
      hint: 'Short path inside Controller',
    },
    {
      label: '/test (blocked)',
      text: '/test',
      hint: 'Triggers the Admin Auth guard node',
    },
  ],
};

const ROUTE_LABELS_BY_LOCALE: Record<Locale, Record<ExecutionRoute, string>> = {
  pt: {
    commands: 'Rota curta: Controller → Formatação (sem IA/DB)',
    list_all: 'Rota direta: Controller → PostgreSQL SELECT (sem IA)',
    delete: 'Rota direta: Controller → PostgreSQL DELETE + reindex 1..N',
    delete_invalid: 'Validação: argumento inválido bloqueado no Controller',
    admin_blocked: 'Segurança: /teste bloqueado em Auth Admin',
    too_long: 'Guarda: limite de 4000 caracteres no Controller',
    ai_saved: 'Fluxo completo: Memória → Gemini → Zod → PostgreSQL INSERT',
    ai_fallback_saved: 'Fallback 503: Gemini falhou → Fallback → Zod → PostgreSQL',
    ai_needs_info: 'Multi-turno: Zod (sucesso: false) → volta para Memória',
  },
  en: {
    commands: 'Short path: Controller → Formatting (no AI/DB)',
    list_all: 'Direct route: Controller → PostgreSQL SELECT (no AI)',
    delete: 'Direct route: Controller → PostgreSQL DELETE + 1..N reindex',
    delete_invalid: 'Validation: invalid argument blocked at Controller',
    admin_blocked: 'Security: /test blocked at Admin Auth guard',
    too_long: 'Guard: 4000-char limit enforced at Controller',
    ai_saved: 'Full pipeline: Memory → Gemini → Zod → PostgreSQL INSERT',
    ai_fallback_saved: '503 Fallback: Gemini failed → Fallback → Zod → PostgreSQL',
    ai_needs_info: 'Multi-turn: Zod (sucesso: false) → saved back to Memory',
  },
};

const MOBILE_TABS = ['chat', 'flow'] as const;
type MobileTab = (typeof MOBILE_TABS)[number];

const STEP_INTERVAL_MS = 220;

interface PendingDelivery {
  traceId: string;
  botMsgs: ChatMessage[];
  tasks: TaskRecord[];
  memory: ConversationTurn[];
}

const NODE_STATUS_BADGE_STYLES: Record<
  'idle' | 'active' | 'done' | 'warn' | 'blocked',
  { dot: string; badge: string; labels: Record<Locale, string> }
> = {
  idle: {
    dot: 'bg-[#575a55]',
    badge: 'border-[var(--border-hairline)] text-[var(--text-muted)]',
    labels: { pt: 'Não acionado', en: 'Idle' },
  },
  active: {
    dot: 'bg-[var(--accent)]',
    badge: 'border-[var(--accent)]/50 bg-[var(--accent)]/12 text-[var(--accent)]',
    labels: { pt: 'Ativo', en: 'Active' },
  },
  done: {
    dot: 'bg-[var(--accent-done)]',
    badge: 'border-[var(--accent-done)]/50 bg-[var(--accent-done)]/12 text-[var(--accent-done)]',
    labels: { pt: 'Concluído', en: 'Done' },
  },
  warn: {
    dot: 'bg-[var(--accent-warn)]',
    badge: 'border-[var(--accent-warn)]/50 bg-[var(--accent-warn)]/12 text-[var(--accent-warn)]',
    labels: { pt: 'Atenção / Retry', en: 'Warn / Retry' },
  },
  blocked: {
    dot: 'bg-[#e05d5d]',
    badge: 'border-[#e05d5d]/50 bg-[#e05d5d]/12 text-[#e05d5d]',
    labels: { pt: 'Bloqueado', en: 'Blocked' },
  },
};

const PANEL_COPY: Record<
  Locale,
  {
    welcomeMessage: string;
    mobileTablistAria: string;
    tabChat: string;
    tabFlow: string;
    chatSectionAria: string;
    botTitle: string;
    typingStatus: string;
    onlineStatus: string;
    resetLabel: string;
    todayBadge: string;
    viewFlowBtn: string;
    quickPromptsTitle: string;
    inputLabel: string;
    inputPlaceholder: string;
    sendAria: string;
    flowSectionAria: string;
    idleSummary: string;
    sim503Prefix: string;
    inspectDataBtn: string;
    viewFullPayload: string;
    disclaimer: string;
    inspectorEyebrow: string;
    inspectorIdleSummary: string;
    backToGraph: string;
    pipelineModulesHint: string;
    nodeNotTriggered: (title: string) => string;
    inspectorEmptyPrompt: string;
    dbHeading: string;
    rowSingular: string;
    rowPlural: string;
    dbEmpty: string;
    colTitle: string;
    colDue: string;
    colScore: string;
    memoryHeading: string;
    memoryEmpty: string;
    userLabel: string;
    assistantLabel: string;
  }
> = {
  pt: {
    welcomeMessage:
      'Olá! Já deixei 1 atividade de exemplo no banco (*#1 Resumo de Engenharia de Software*). Envie uma tarefa em texto livre ou toque nos atalhos abaixo para ver o caminho real da mensagem no backend.',
    mobileTablistAria: 'Alternar entre Chat WhatsApp e Fluxo Backend',
    tabChat: 'Chat WhatsApp',
    tabFlow: 'Fluxo Backend',
    chatSectionAria: 'Simulador de conversa WhatsApp',
    botTitle: 'Chatbot de Tarefas',
    typingStatus: 'digitando...',
    onlineStatus: 'online · sandbox local',
    resetLabel: 'Resetar',
    todayBadge: 'Hoje',
    viewFlowBtn: 'ver fluxo',
    quickPromptsTitle: 'Atalhos de teste rápido',
    inputLabel: 'Mensagem para o Chatbot de Tarefas',
    inputPlaceholder: 'Digite uma mensagem (ex.: "Prova de Cálculo amanhã" ou "todas")',
    sendAria: 'Enviar mensagem no simulador',
    flowSectionAria: 'Visualização do fluxo do backend e inspetor de dados',
    idleSummary: 'Envie uma mensagem para acompanhar o caminho pelos módulos.',
    sim503Prefix: 'Simular 503:',
    inspectDataBtn: 'Inspecionar dados',
    viewFullPayload: 'Ver payload completo →',
    disclaimer:
      'Demo interativa local: reproduz o roteamento, memória multi-turno, reindexação 1..N e fallback de P3dro236/ChatBot-Tarefas usando extrator local em PT-BR (sem chamada real à Gemini API nem WhatsApp conectado).',
    inspectorEyebrow: 'Inspetor do Backend · Dados em Tempo Real',
    inspectorIdleSummary: 'Nenhuma mensagem enviada ainda — estado inicial do banco.',
    backToGraph: '← Voltar ao grafo',
    pipelineModulesHint: 'Módulos do pipeline (selecione para inspecionar)',
    nodeNotTriggered: (title) =>
      `O módulo "${title}" não foi acionado nesta execução. Selecione um dos módulos com ponto verde/âmbar/vermelho acima para ver o payload real.`,
    inspectorEmptyPrompt:
      'Envie uma mensagem no chat ao lado para inspecionar o JSON, SQL ou validação deste módulo.',
    dbHeading: 'PostgreSQL · Tabela task',
    rowSingular: 'linha',
    rowPlural: 'linhas',
    dbEmpty: 'Tabela vazia (0 linhas). Cadastre uma atividade no chat.',
    colTitle: 'Título',
    colDue: 'Entrega',
    colScore: 'Nota',
    memoryHeading: 'Memória Multi-Turno',
    memoryEmpty:
      'Memória limpa. Envie "Trabalho de Banco de Dados" (sem data) para ver o contexto retido até o próximo turno.',
    userLabel: 'Usuário',
    assistantLabel: 'Assistente',
  },
  en: {
    welcomeMessage:
      'Hi! I seeded 1 sample task in the database (*#1 Software Engineering Summary*). Send a free-text task or tap the quick shortcuts below to trace the real backend pipeline.',
    mobileTablistAria: 'Switch between WhatsApp Chat and Backend Flow',
    tabChat: 'WhatsApp Chat',
    tabFlow: 'Backend Flow',
    chatSectionAria: 'WhatsApp conversation simulator',
    botTitle: 'Task Chatbot',
    typingStatus: 'typing...',
    onlineStatus: 'online · local sandbox',
    resetLabel: 'Reset',
    todayBadge: 'Today',
    viewFlowBtn: 'view flow',
    quickPromptsTitle: 'Quick test shortcuts',
    inputLabel: 'Message for the Task Chatbot',
    inputPlaceholder: 'Type a message (e.g. "Calculus exam tomorrow" or "all")',
    sendAria: 'Send message in simulator',
    flowSectionAria: 'Backend flow visualization and data inspector',
    idleSummary: 'Send a message to trace its path across the backend modules.',
    sim503Prefix: 'Simulate 503:',
    inspectDataBtn: 'Inspect data',
    viewFullPayload: 'View full payload →',
    disclaimer:
      'Local interactive demo: mirrors the routing, multi-turn memory, 1..N reindexing, and 503 fallback from P3dro236/ChatBot-Tarefas using a deterministic local extractor (no live Gemini API or WhatsApp connection).',
    inspectorEyebrow: 'Backend Inspector · Live State',
    inspectorIdleSummary: 'No messages sent yet — showing initial database state.',
    backToGraph: '← Back to graph',
    pipelineModulesHint: 'Pipeline modules (select one to inspect)',
    nodeNotTriggered: (title) =>
      `The "${title}" module was not triggered on this run. Pick a highlighted node above to inspect its payload.`,
    inspectorEmptyPrompt:
      'Send a message in the chat panel to inspect the JSON, SQL, or validation payload for this module.',
    dbHeading: 'PostgreSQL · task table',
    rowSingular: 'row',
    rowPlural: 'rows',
    dbEmpty: 'Table is empty (0 rows). Add a task in the chat.',
    colTitle: 'Title',
    colDue: 'Due',
    colScore: 'Pts',
    memoryHeading: 'Multi-Turn Memory',
    memoryEmpty:
      'Memory is clear. Send "Databases assignment" (no due date) to see context retained for the next turn.',
    userLabel: 'User',
    assistantLabel: 'Assistant',
  },
};

function formatClock(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function renderFormattedWhatsAppText(text: string) {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*[^*]+\*)/g);
    return (
      <span key={`${lineIdx}-${line}`}>
        {parts.map((part, idx) =>
          part.startsWith('*') && part.endsWith('*') && part.length > 2 ? (
            <strong key={idx} className="font-semibold text-[#e9edef]">
              {part.slice(1, -1)}
            </strong>
          ) : (
            <span key={idx}>{part}</span>
          ),
        )}
        {lineIdx < lines.length - 1 && <br />}
      </span>
    );
  });
}

function createInitialMessages(locale: Locale): ChatMessage[] {
  return [
    {
      id: 'welcome-1',
      sender: 'bot',
      text: PANEL_COPY[locale].welcomeMessage,
      timestamp: formatClock(new Date()),
    },
  ];
}

export function ChatbotDemoPanel() {
  const { locale } = useLocale();
  const copy = PANEL_COPY[locale];
  const quickPrompts = QUICK_PROMPTS_BY_LOCALE[locale];
  const routeLabels = ROUTE_LABELS_BY_LOCALE[locale];
  const flowNodes = getFlowNodes(locale);

  const [engine] = useState(() => createChatbotDemoEngine({ seedInitialTasks: true, locale }));
  const [messages, setMessages] = useState<ChatMessage[]>(() => createInitialMessages(locale));
  const [tasks, setTasks] = useState<TaskRecord[]>(() => engine.getTasks());
  const [memory, setMemory] = useState<ConversationTurn[]>(() => engine.getMemory());
  const [traces, setTraces] = useState<Record<string, ExecutionTrace>>({});
  const [activeTraceId, setActiveTraceId] = useState<string | null>(null);
  const [visibleStepCount, setVisibleStepCount] = useState(0);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<FlowNodeId>('controller');
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>('chat');
  const [simulate503, setSimulate503] = useState(false);
  const [inputText, setInputText] = useState('');

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const msgCounterRef = useRef(1);
  const prevLocaleRef = useRef<Locale>(locale);
  const pendingDeliveryRef = useRef<PendingDelivery | null>(null);
  const mobileTabRefs = useRef<Record<MobileTab, HTMLButtonElement | null>>({
    chat: null,
    flow: null,
  });

  useEffect(() => {
    if (prevLocaleRef.current === locale) return;
    prevLocaleRef.current = locale;
    engine.setLocale(locale);
    if (activeTraceId === null && messages.length === 1 && messages[0]?.id === 'welcome-1') {
      engine.reset();
      setSimulate503(false);
      setMessages(createInitialMessages(locale));
      setTasks(engine.getTasks());
      setMemory(engine.getMemory());
    }
  }, [activeTraceId, engine, locale, messages]);

  const activeTrace = activeTraceId ? (traces[activeTraceId] ?? null) : null;

  const flushPendingDelivery = () => {
    const pending = pendingDeliveryRef.current;
    if (!pending) return;
    pendingDeliveryRef.current = null;
    setMessages((prev) => [...prev, ...pending.botMsgs]);
    setTasks(pending.tasks);
    setMemory(pending.memory);
    setIsBotTyping(false);
  };

  useEffect(() => {
    if (!activeTrace) {
      setVisibleStepCount(0);
      return;
    }

    const total = activeTrace.steps.length;
    if (total <= 1) {
      setVisibleStepCount(total);
      if (pendingDeliveryRef.current?.traceId === activeTrace.id) {
        flushPendingDelivery();
      }
      return;
    }

    setVisibleStepCount(1);
    let current = 1;
    const timer = window.setInterval(() => {
      current += 1;
      setVisibleStepCount(current);
      if (current >= total) {
        window.clearInterval(timer);
        if (pendingDeliveryRef.current?.traceId === activeTrace.id) {
          flushPendingDelivery();
        }
      }
    }, STEP_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [activeTrace]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView?.({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'end',
    });
  }, [messages.length, isBotTyping]);

  const sendMessage = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    // Flush any in-flight reply before starting a new message so no response is lost
    flushPendingDelivery();

    const clock = formatClock(new Date());
    const result = engine.processMessage(trimmed);

    msgCounterRef.current += 1;
    const userMsg: ChatMessage = {
      id: `user-${msgCounterRef.current}`,
      sender: 'user',
      text: trimmed,
      timestamp: clock,
      traceId: result.trace.id,
    };

    const botMsgs: ChatMessage[] = result.replies.map((reply) => {
      msgCounterRef.current += 1;
      return {
        id: `bot-${msgCounterRef.current}`,
        sender: 'bot',
        text: reply,
        timestamp: clock,
        traceId: result.trace.id,
      };
    });

    pendingDeliveryRef.current = {
      traceId: result.trace.id,
      botMsgs,
      tasks: result.tasks,
      memory: result.memory,
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsBotTyping(true);
    setTraces((prev) => ({ ...prev, [result.trace.id]: result.trace }));
    setActiveTraceId(result.trace.id);
    setInputText('');

    const preferredNode: FlowNodeId =
      result.trace.route === 'admin_blocked'
        ? 'auth_guard'
        : result.trace.usedFallback
          ? 'fallback_model'
          : result.trace.route === 'ai_needs_info'
            ? 'zod_schema'
            : result.trace.route === 'list_all' || result.trace.route === 'delete'
              ? 'postgres'
              : result.trace.route === 'ai_saved'
                ? 'zod_schema'
                : 'controller';
    setSelectedNodeId(preferredNode);
  };

  const handleToggle503 = () => {
    const next = !simulate503;
    engine.setSimulate503(next);
    setSimulate503(next);
  };

  const handleReset = () => {
    pendingDeliveryRef.current = null;
    setIsBotTyping(false);
    engine.setLocale(locale);
    engine.reset();
    setSimulate503(false);
    setMessages(createInitialMessages(locale));
    setTasks(engine.getTasks());
    setMemory(engine.getMemory());
    setTraces({});
    setActiveTraceId(null);
    setVisibleStepCount(0);
    setSelectedNodeId('controller');
    setInspectorOpen(false);
    setInputText('');
  };

  const handleMobileTabKeyDown = (event: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (event.key === 'ArrowRight') nextIdx = (idx + 1) % MOBILE_TABS.length;
    else if (event.key === 'ArrowLeft')
      nextIdx = (idx - 1 + MOBILE_TABS.length) % MOBILE_TABS.length;
    else if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = MOBILE_TABS.length - 1;

    if (nextIdx !== null) {
      event.preventDefault();
      const nextTab = MOBILE_TABS[nextIdx];
      setMobileTab(nextTab);
      mobileTabRefs.current[nextTab]?.focus();
    }
  };

  const selectedNodeMeta = useMemo(
    () => flowNodes.find((n) => n.id === selectedNodeId) ?? flowNodes[1],
    [flowNodes, selectedNodeId],
  );

  const selectedNodeSteps = useMemo(() => {
    if (!activeTrace) return [];
    return activeTrace.steps.filter((s) => s.nodeId === selectedNodeId);
  }, [activeTrace, selectedNodeId]);

  const latestSelectedStep = selectedNodeSteps[selectedNodeSteps.length - 1] ?? null;

  const traceNodeStatus = useMemo(() => {
    const map = new Map<FlowNodeId, 'done' | 'warn' | 'blocked'>();
    if (!activeTrace) return map;
    for (const step of activeTrace.steps) {
      map.set(step.nodeId, step.status === 'active' ? 'done' : step.status);
    }
    return map;
  }, [activeTrace]);

  return (
    <div
      data-testid="chatbot-demo-panel"
      className="flex h-full min-h-0 flex-col bg-[var(--bg-recessed)] text-[var(--text-primary)] xl:px-8 xl:py-4 2xl:px-14 2xl:py-6"
    >
      <div className="mx-auto flex h-full min-h-0 w-full max-w-[1400px] flex-col overflow-hidden bg-[var(--bg-canvas)] xl:rounded-xl xl:border xl:border-[var(--border-hairline)] xl:shadow-2xl">
        {/* Mobile & Tablet (< 1024px) Tab Bar */}
        <div
          role="tablist"
          aria-label={copy.mobileTablistAria}
          className="chatbot-landscape-compact grid shrink-0 grid-cols-2 gap-1 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2 lg:hidden"
        >
          <button
            ref={(el) => {
              mobileTabRefs.current.chat = el;
            }}
            id="chatbot-tab-chat"
            type="button"
            role="tab"
            data-testid="chatbot-mobile-tab-chat"
            aria-selected={mobileTab === 'chat'}
            aria-controls="chatbot-tabpanel-chat"
            tabIndex={mobileTab === 'chat' ? 0 : -1}
            onClick={() => setMobileTab('chat')}
            onKeyDown={(event) => handleMobileTabKeyDown(event, 0)}
            className={`min-h-[44px] cursor-pointer rounded-md px-3 text-xs font-semibold transition-colors ${
              mobileTab === 'chat'
                ? 'bg-[var(--accent)]/18 text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            {copy.tabChat}
          </button>
          <button
            ref={(el) => {
              mobileTabRefs.current.flow = el;
            }}
            id="chatbot-tab-flow"
            type="button"
            role="tab"
            data-testid="chatbot-mobile-tab-flow"
            aria-selected={mobileTab === 'flow'}
            aria-controls="chatbot-tabpanel-flow"
            tabIndex={mobileTab === 'flow' ? 0 : -1}
            onClick={() => setMobileTab('flow')}
            onKeyDown={(event) => handleMobileTabKeyDown(event, 1)}
            className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-md px-3 text-xs font-semibold transition-colors ${
              mobileTab === 'flow'
                ? 'bg-[var(--accent)]/18 text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <span>{copy.tabFlow}</span>
            {activeTrace && (
              <span className="tabular-nums rounded-full bg-[var(--accent)] px-1.5 py-0.5 font-mono text-[10px] text-[#0e0f0e]">
                {activeTrace.steps.length}
              </span>
            )}
          </button>
        </div>

        {/* Main Split Workspace */}
        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(340px,40%)_minmax(0,60%)]">
          {/* LEFT: Authentic WhatsApp Dark Mode Conversation Simulator */}
          <section
            id="chatbot-tabpanel-chat"
            aria-label={copy.chatSectionAria}
            className={`min-h-0 flex-col border-r border-[#222e35] bg-[#0b141a] lg:flex ${
              mobileTab === 'chat' ? 'flex' : 'hidden'
            }`}
          >
            {/* WhatsApp Dark Top Bar */}
            <div className="chatbot-landscape-compact flex shrink-0 items-center justify-between gap-2 border-b border-[#222e35] bg-[#202c33] px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-3">
                <WhatsAppBotAvatar />
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium leading-tight text-[#e9edef]">
                    {copy.botTitle}
                  </p>
                  <p className="truncate text-[11px] text-[#00a884]">
                    {isBotTyping ? copy.typingStatus : copy.onlineStatus}
                  </p>
                </div>
              </div>

              <button
                type="button"
                data-testid="chatbot-reset-button"
                onClick={handleReset}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[#2f3d45] bg-[#111b21] px-3 py-1 text-[11px] font-medium text-[#aebac1] transition-colors hover:border-[#00a884]/60 hover:text-[#e9edef]"
              >
                <ReloadIcon className="h-3.5 w-3.5" />
                <span>{copy.resetLabel}</span>
              </button>
            </div>

            {/* WhatsApp Wallpaper + Message Bubbles */}
            <div
              data-testid="chatbot-message-list"
              aria-live="polite"
              className="wa-chat-wallpaper min-h-0 flex-1 space-y-2 overflow-y-auto px-3.5 py-3.5 sm:px-4"
            >
              <div className="mb-2 flex justify-center">
                <span className="rounded-md bg-[#182229] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#8696a0] shadow-xs">
                  {copy.todayBadge}
                </span>
              </div>

              {messages.map((msg) => {
                const isUser = msg.sender === 'user';
                const isSelectedTrace = Boolean(msg.traceId && msg.traceId === activeTraceId);

                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? 'justify-end pl-6' : 'justify-start pr-6'}`}
                  >
                    <div
                      className={`relative max-w-[88%] rounded-lg px-3 pt-2 pb-1.5 text-[13px] leading-[1.42] shadow-xs ${
                        isUser
                          ? 'rounded-tr-none bg-[#005c4b] text-[#e9edef]'
                          : 'rounded-tl-none bg-[#202c33] text-[#e9edef]'
                      }`}
                    >
                      {/* Classic WhatsApp corner tail */}
                      {isUser ? (
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 8 13"
                          className="pointer-events-none absolute top-0 -right-[7px] h-[13px] w-[8px] text-[#005c4b]"
                          fill="currentColor"
                        >
                          <path d="M0 0h7.2c.7 0 1 .8.5 1.3L0 11.5V0Z" />
                        </svg>
                      ) : (
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 8 13"
                          className="pointer-events-none absolute top-0 -left-[7px] h-[13px] w-[8px] text-[#202c33]"
                          fill="currentColor"
                        >
                          <path d="M8 0H.8C.1 0-.2.8.3 1.3L8 11.5V0Z" />
                        </svg>
                      )}

                      <p className="break-words">{renderFormattedWhatsAppText(msg.text)}</p>
                      <div className="mt-1 flex items-center justify-end gap-1.5 text-[10.5px]">
                        {!isUser && msg.traceId && (
                          <button
                            type="button"
                            onClick={() => {
                              flushPendingDelivery();
                              setActiveTraceId(msg.traceId ?? null);
                              setMobileTab('flow');
                            }}
                            className={`mr-auto cursor-pointer font-mono text-[10px] underline decoration-dotted underline-offset-2 transition-colors hover:text-[#00a884] ${
                              isSelectedTrace ? 'text-[#53bdeb]' : 'text-[#8696a0]'
                            }`}
                          >
                            {copy.viewFlowBtn}
                          </button>
                        )}
                        <span
                          className={`tabular-nums ${isUser ? 'text-[#9ec7bd]' : 'text-[#8696a0]'}`}
                        >
                          {msg.timestamp}
                        </span>
                        {isUser && <WhatsAppDoubleCheck />}
                      </div>
                    </div>
                  </div>
                );
              })}
              {isBotTyping && (
                <div
                  data-testid="chatbot-typing-indicator"
                  role="status"
                  className="flex justify-start pr-6"
                >
                  <div className="relative inline-flex items-center gap-2 rounded-lg rounded-tl-none bg-[#202c33] px-3.5 py-2.5 text-[12px] text-[#8696a0] shadow-xs">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 8 13"
                      className="pointer-events-none absolute top-0 -left-[7px] h-[13px] w-[8px] text-[#202c33]"
                      fill="currentColor"
                    >
                      <path d="M8 0H.8C.1 0-.2.8.3 1.3L8 11.5V0Z" />
                    </svg>
                    <span className="flex items-center gap-1" aria-hidden="true">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#8696a0]" />
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#8696a0] [animation-delay:160ms]" />
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#8696a0] [animation-delay:320ms]" />
                    </span>
                    <span className="font-mono text-[11px]">{copy.typingStatus}</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Prompt Pills (horizontal scroll strip < 1024px so landscape keeps chat height) */}
            <div className="chatbot-landscape-compact shrink-0 border-t border-[#222e35] bg-[#111b21] px-3 py-2">
              <p className="chatbot-landscape-hide mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[#8696a0]">
                {copy.quickPromptsTitle}
              </p>
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5 lg:flex-wrap">
                {quickPrompts.map((chip) => (
                  <button
                    key={chip.text}
                    type="button"
                    title={chip.hint}
                    onClick={() => sendMessage(chip.text)}
                    className="min-h-[34px] shrink-0 cursor-pointer rounded-full border border-[#2a3942] bg-[#202c33] px-3 py-1 text-[11px] font-medium text-[#d1d7db] transition-colors hover:border-[#00a884] hover:text-[#e9edef]"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* WhatsApp Dark Composer Bar */}
            <form
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage(inputText);
              }}
              className="chatbot-landscape-compact flex shrink-0 items-center gap-2 border-t border-[#222e35] bg-[#202c33] px-3 py-2"
            >
              <label htmlFor="chatbot-demo-input" className="sr-only">
                {copy.inputLabel}
              </label>
              <input
                id="chatbot-demo-input"
                data-testid="chatbot-demo-input"
                type="text"
                value={inputText}
                onChange={(event) => setInputText(event.target.value)}
                placeholder={copy.inputPlaceholder}
                className="min-h-[42px] min-w-0 flex-1 rounded-full border border-transparent bg-[#2a3942] px-4 text-[13px] text-[#e9edef] placeholder:text-[#8696a0] focus:border-[#00a884]/60 focus:outline-none"
              />
              <button
                type="submit"
                data-testid="chatbot-demo-send"
                aria-label={copy.sendAria}
                disabled={!inputText.trim()}
                className="inline-flex h-11 min-h-[44px] w-11 min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#00a884] text-[#0b141a] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-[#2a3942] disabled:text-[#8696a0]"
              >
                <WhatsAppSendIcon />
              </button>
            </form>
          </section>

          {/* RIGHT: Clean Live Dataflow Graph OR Dedicated Full-Height Backend Inspector */}
          <section
            id="chatbot-tabpanel-flow"
            aria-label={copy.flowSectionAria}
            className={`min-h-0 flex-col overflow-y-auto bg-[var(--bg-recessed)] p-3 sm:p-5 lg:flex ${
              mobileTab === 'flow' ? 'flex' : 'hidden'
            }`}
          >
            {!inspectorOpen ? (
              <div className="flex min-h-0 flex-1 flex-col justify-between gap-4">
                {/* Top Telemetry, Fault Injection & Dedicated Inspector Trigger */}
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="min-w-0 flex-1">
                    <p
                      data-testid="chatbot-route-summary"
                      className="break-words font-mono text-xs leading-snug text-[var(--text-primary)]"
                    >
                      {activeTrace ? routeLabels[activeTrace.route] : copy.idleSummary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      data-testid="chatbot-simulate-503"
                      aria-pressed={simulate503}
                      onClick={handleToggle503}
                      className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-2 rounded-md border px-3 py-1 font-mono text-[11px] transition-colors ${
                        simulate503
                          ? 'border-[var(--accent-warn)] bg-[var(--accent-warn)]/15 text-[var(--accent-warn)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${
                          simulate503 ? 'bg-[var(--accent-warn)]' : 'bg-[var(--text-muted)]'
                        }`}
                      />
                      <span>
                        {copy.sim503Prefix} {simulate503 ? 'ON' : 'OFF'}
                      </span>
                    </button>

                    <button
                      type="button"
                      data-testid="chatbot-open-inspector"
                      onClick={() => setInspectorOpen(true)}
                      className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-2 rounded-md border border-[var(--accent)]/60 bg-[var(--accent)]/12 px-3.5 py-1 font-mono text-[11px] font-medium text-[var(--accent)] transition-colors hover:bg-[var(--accent)]/20"
                    >
                      <span>{copy.inspectDataBtn}</span>
                      <span className="tabular-nums rounded-sm bg-[var(--bg-canvas)]/70 px-1.5 py-0.5 text-[10px] text-[var(--text-primary)]">
                        {tasks.length}{' '}
                        {locale === 'en'
                          ? tasks.length === 1
                            ? 'task'
                            : 'tasks'
                          : tasks.length === 1
                            ? 'tarefa'
                            : 'tarefas'}{' '}
                        · {memory.length}/{MAX_MEMORY_TURNS} mem
                      </span>
                    </button>
                  </div>
                </div>

                {/* Spacious Center Stage: Interactive SVG Flow Graph */}
                <div className="my-auto">
                  <ChatbotFlowGraph
                    trace={activeTrace}
                    visibleStepCount={visibleStepCount}
                    selectedNodeId={selectedNodeId}
                    onSelectNode={(nodeId) => {
                      setSelectedNodeId(nodeId);
                      setInspectorOpen(true);
                    }}
                  />
                </div>

                {/* Minimal Status Strip + Disclaimer */}
                <div className="space-y-2 border-t border-[var(--border-hairline)] pt-3">
                  {latestSelectedStep && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs">
                      <div className="min-w-0 flex-1">
                        <span className="font-mono text-[11px] font-semibold text-[var(--accent)]">
                          {selectedNodeMeta.title}:{' '}
                        </span>
                        <span className="text-[var(--text-secondary)]">
                          {latestSelectedStep.summary}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setInspectorOpen(true)}
                        className="shrink-0 cursor-pointer font-mono text-[11px] text-[var(--text-primary)] underline decoration-[var(--accent)] underline-offset-4 transition-colors hover:text-[var(--accent)]"
                      >
                        {copy.viewFullPayload}
                      </button>
                    </div>
                  )}

                  <p className="font-mono text-[10px] leading-relaxed text-[var(--text-muted)]">
                    {copy.disclaimer}
                  </p>
                </div>
              </div>
            ) : (
              /* Dedicated Full-Height Structured Backend Inspector View */
              <div
                data-testid="chatbot-inspector-overlay"
                className="flex min-h-0 flex-1 flex-col gap-3.5"
              >
                {/* Inspector Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent)]">
                      {copy.inspectorEyebrow}
                    </p>
                    <p
                      data-testid="chatbot-route-summary"
                      className="mt-0.5 break-words font-mono text-xs text-[var(--text-primary)]"
                    >
                      {activeTrace ? routeLabels[activeTrace.route] : copy.inspectorIdleSummary}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-testid="chatbot-simulate-503"
                      aria-pressed={simulate503}
                      onClick={handleToggle503}
                      className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                        simulate503
                          ? 'border-[var(--accent-warn)] bg-[var(--accent-warn)]/15 text-[var(--accent-warn)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <span>503: {simulate503 ? 'ON' : 'OFF'}</span>
                    </button>

                    <button
                      type="button"
                      data-testid="chatbot-close-inspector"
                      onClick={() => setInspectorOpen(false)}
                      className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[#0e0f0e] transition-opacity hover:opacity-90"
                    >
                      <span>{copy.backToGraph}</span>
                    </button>
                  </div>
                </div>

                {/* 9-Module Interactive Filter Strip */}
                <div className="shrink-0">
                  <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    {copy.pipelineModulesHint}
                  </p>
                  <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap">
                    {flowNodes.map((node) => {
                      const nodeStatus = traceNodeStatus.get(node.id) ?? 'idle';
                      const isSelected = selectedNodeId === node.id;
                      const style = NODE_STATUS_BADGE_STYLES[nodeStatus];

                      return (
                        <button
                          key={node.id}
                          type="button"
                          data-testid={`chatbot-inspector-node-chip-${node.id}`}
                          aria-pressed={isSelected}
                          onClick={() => setSelectedNodeId(node.id)}
                          className={`inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                            isSelected
                              ? 'border-[var(--accent)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                          <span>{node.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Spacious Multi-Card Dashboard: Node Payload + Live DB + Conversational Memory */}
                <div className="grid min-h-0 flex-1 grid-cols-1 gap-3.5 overflow-y-auto xl:grid-cols-12">
                  {/* Primary Card: Selected Node & JSON/SQL Payload */}
                  <article
                    data-testid="chatbot-inspector-node-panel"
                    className="flex flex-col rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 xl:col-span-7"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                      <div>
                        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                          {selectedNodeMeta.title}
                          <span className="ml-2 font-mono text-[11px] font-normal text-[var(--text-muted)]">
                            {selectedNodeMeta.subtitle}
                          </span>
                        </h3>
                        <p className="mt-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                          {selectedNodeMeta.file}
                        </p>
                      </div>

                      {(() => {
                        const st = traceNodeStatus.get(selectedNodeId) ?? 'idle';
                        const info = NODE_STATUS_BADGE_STYLES[st];
                        return (
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${info.badge}`}
                          >
                            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${info.dot}`} />
                            {info.labels[locale]}
                          </span>
                        );
                      })()}
                    </div>

                    <div className="mt-3 flex flex-1 flex-col gap-2.5 text-xs">
                      {latestSelectedStep ? (
                        <>
                          <p className="font-medium text-[var(--accent)]">
                            {latestSelectedStep.summary}
                          </p>
                          <p className="leading-relaxed text-[var(--text-secondary)]">
                            {latestSelectedStep.detail}
                          </p>
                          {latestSelectedStep.payload !== undefined && (
                            <pre className="min-h-[160px] flex-1 overflow-auto rounded-md border border-[var(--border-hairline)] bg-[var(--bg-recessed)] p-3 font-mono text-[11px] leading-relaxed text-[var(--text-primary)]">
                              {JSON.stringify(latestSelectedStep.payload, null, 2)}
                            </pre>
                          )}
                        </>
                      ) : (
                        <p className="leading-relaxed text-[var(--text-muted)]">
                          {activeTrace
                            ? copy.nodeNotTriggered(selectedNodeMeta.title)
                            : copy.inspectorEmptyPrompt}
                        </p>
                      )}
                    </div>
                  </article>

                  {/* Right Column: Live PostgreSQL Table + Conversational Memory stacked cleanly */}
                  <div className="flex flex-col gap-3.5 xl:col-span-5">
                    <article
                      data-testid="chatbot-inspector-db-panel"
                      className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
                    >
                      <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2">
                        <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                          {copy.dbHeading}
                        </h3>
                        <span className="tabular-nums rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-2 py-0.5 font-mono text-[10px] text-[var(--accent)]">
                          {tasks.length} {tasks.length === 1 ? copy.rowSingular : copy.rowPlural}
                        </span>
                      </div>

                      {tasks.length === 0 ? (
                        <p className="font-mono text-[11px] text-[var(--text-muted)]">
                          {copy.dbEmpty}
                        </p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse text-left font-mono text-[11px]">
                            <thead>
                              <tr className="border-b border-[var(--border-hairline)] text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                                <th className="py-1.5 pr-2">ID</th>
                                <th className="py-1.5 pr-2">{copy.colTitle}</th>
                                <th className="py-1.5 pr-2">{copy.colDue}</th>
                                <th className="py-1.5">{copy.colScore}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border-hairline)] text-[var(--text-secondary)]">
                              {tasks.map((task) => (
                                <tr key={task.id}>
                                  <td className="tabular-nums py-2 pr-2 font-semibold text-[var(--accent)]">
                                    #{task.user_task_id}
                                  </td>
                                  <td className="py-2 pr-2 text-[var(--text-primary)]">
                                    {task.titulo}
                                    <span className="block text-[10px] text-[var(--text-muted)]">
                                      {task.tipo}
                                    </span>
                                  </td>
                                  <td className="tabular-nums py-2 pr-2">
                                    {formatReadableDate(task.data_entrega, locale)}
                                  </td>
                                  <td className="tabular-nums py-2">
                                    {task.nota !== null ? task.nota : '—'}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </article>

                    <article
                      data-testid="chatbot-inspector-memory-panel"
                      className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
                    >
                      <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2">
                        <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                          {copy.memoryHeading}
                        </h3>
                        <span className="tabular-nums rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                          {memory.length}/{MAX_MEMORY_TURNS} · TTL 15m
                        </span>
                      </div>

                      {memory.length === 0 ? (
                        <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
                          {copy.memoryEmpty}
                        </p>
                      ) : (
                        <ul className="space-y-1.5">
                          {memory.map((turn, idx) => (
                            <li
                              key={`${turn.role}-${idx}`}
                              className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-2.5 py-2 font-mono text-[11px]"
                            >
                              <span className="font-semibold text-[var(--accent)]">
                                {turn.role === 'user' ? copy.userLabel : copy.assistantLabel}:{' '}
                              </span>
                              <span className="break-words text-[var(--text-secondary)]">
                                {turn.text}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </article>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
