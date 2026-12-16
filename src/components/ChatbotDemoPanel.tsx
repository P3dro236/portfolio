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
import { prefersReducedMotion } from '../utils/viewport';
import { ChatbotFlowGraph, FLOW_NODES } from './ChatbotFlowGraph';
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
        <path d="M12 3.5V7M9.5 12.2h.01M14.5 12.2h.01M9.5 15.2h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-[#202c33] bg-[#25d366]" />
    </span>
  );
}

const QUICK_PROMPTS: { label: string; text: string; hint: string }[] = [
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
];

const ROUTE_LABELS: Record<ExecutionRoute, string> = {
  commands: 'Rota curta: Controller → Formatação (sem IA/DB)',
  list_all: 'Rota direta: Controller → PostgreSQL SELECT (sem IA)',
  delete: 'Rota direta: Controller → PostgreSQL DELETE + reindex 1..N',
  delete_invalid: 'Validação: argumento inválido bloqueado no Controller',
  admin_blocked: 'Segurança: /teste bloqueado em Auth Admin',
  too_long: 'Guarda: limite de 4000 caracteres no Controller',
  ai_saved: 'Fluxo completo: Memória → Gemini → Zod → PostgreSQL INSERT',
  ai_fallback_saved: 'Fallback 503: Gemini falhou → Fallback → Zod → PostgreSQL',
  ai_needs_info: 'Multi-turno: Zod (sucesso: false) → volta para Memória',
};

const MOBILE_TABS = ['chat', 'flow'] as const;
type MobileTab = (typeof MOBILE_TABS)[number];

const INSPECTOR_TABS = ['node', 'db', 'memory'] as const;
type InspectorTab = (typeof INSPECTOR_TABS)[number];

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

function createInitialMessages(): ChatMessage[] {
  return [
    {
      id: 'welcome-1',
      sender: 'bot',
      text: 'Olá! Já deixei 1 atividade de exemplo no banco (*#1 Resumo de Engenharia de Software*). Envie uma tarefa em texto livre ou toque nos atalhos abaixo para ver o caminho real da mensagem no backend.',
      timestamp: formatClock(new Date()),
    },
  ];
}

export function ChatbotDemoPanel() {
  const [engine] = useState(() => createChatbotDemoEngine({ seedInitialTasks: true }));
  const [messages, setMessages] = useState<ChatMessage[]>(() => createInitialMessages());
  const [tasks, setTasks] = useState<TaskRecord[]>(() => engine.getTasks());
  const [memory, setMemory] = useState<ConversationTurn[]>(() => engine.getMemory());
  const [traces, setTraces] = useState<Record<string, ExecutionTrace>>({});
  const [activeTraceId, setActiveTraceId] = useState<string | null>(null);
  const [visibleStepCount, setVisibleStepCount] = useState(0);
  const [selectedNodeId, setSelectedNodeId] = useState<FlowNodeId>('controller');
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('node');
  const [mobileTab, setMobileTab] = useState<MobileTab>('chat');
  const [simulate503, setSimulate503] = useState(false);
  const [inputText, setInputText] = useState('');

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const msgCounterRef = useRef(1);
  const mobileTabRefs = useRef<Record<MobileTab, HTMLButtonElement | null>>({
    chat: null,
    flow: null,
  });
  const inspectorTabRefs = useRef<Record<InspectorTab, HTMLButtonElement | null>>({
    node: null,
    db: null,
    memory: null,
  });

  const activeTrace = activeTraceId ? (traces[activeTraceId] ?? null) : null;

  useEffect(() => {
    if (!activeTrace) {
      setVisibleStepCount(0);
      return;
    }

    const total = activeTrace.steps.length;
    if (prefersReducedMotion()) {
      setVisibleStepCount(total);
      return;
    }

    setVisibleStepCount(1);
    let current = 1;
    const timer = window.setInterval(() => {
      current += 1;
      setVisibleStepCount(current);
      if (current >= total) {
        window.clearInterval(timer);
      }
    }, 210);

    return () => window.clearInterval(timer);
  }, [activeTrace]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView?.({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'end',
    });
  }, [messages.length]);

  const sendMessage = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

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

    setMessages((prev) => [...prev, userMsg, ...botMsgs]);
    setTasks(result.tasks);
    setMemory(result.memory);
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
    setInspectorTab('node');
  };

  const handleToggle503 = () => {
    const next = !simulate503;
    engine.setSimulate503(next);
    setSimulate503(next);
  };

  const handleReset = () => {
    engine.reset();
    setSimulate503(false);
    setMessages(createInitialMessages());
    setTasks(engine.getTasks());
    setMemory(engine.getMemory());
    setTraces({});
    setActiveTraceId(null);
    setVisibleStepCount(0);
    setSelectedNodeId('controller');
    setInspectorTab('node');
    setInputText('');
  };

  const handleMobileTabKeyDown = (event: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (event.key === 'ArrowRight') nextIdx = (idx + 1) % MOBILE_TABS.length;
    else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + MOBILE_TABS.length) % MOBILE_TABS.length;
    else if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = MOBILE_TABS.length - 1;

    if (nextIdx !== null) {
      event.preventDefault();
      const nextTab = MOBILE_TABS[nextIdx];
      setMobileTab(nextTab);
      mobileTabRefs.current[nextTab]?.focus();
    }
  };

  const handleInspectorTabKeyDown = (event: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (event.key === 'ArrowRight') nextIdx = (idx + 1) % INSPECTOR_TABS.length;
    else if (event.key === 'ArrowLeft')
      nextIdx = (idx - 1 + INSPECTOR_TABS.length) % INSPECTOR_TABS.length;
    else if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = INSPECTOR_TABS.length - 1;

    if (nextIdx !== null) {
      event.preventDefault();
      const nextTab = INSPECTOR_TABS[nextIdx];
      setInspectorTab(nextTab);
      inspectorTabRefs.current[nextTab]?.focus();
    }
  };

  const selectedNodeMeta = useMemo(
    () => FLOW_NODES.find((n) => n.id === selectedNodeId) ?? FLOW_NODES[1],
    [selectedNodeId],
  );

  const selectedNodeSteps = useMemo(() => {
    if (!activeTrace) return [];
    return activeTrace.steps.filter((s) => s.nodeId === selectedNodeId);
  }, [activeTrace, selectedNodeId]);

  const latestSelectedStep = selectedNodeSteps[selectedNodeSteps.length - 1] ?? null;

  return (
    <div
      data-testid="chatbot-demo-panel"
      className="flex h-full min-h-0 flex-col bg-[var(--bg-recessed)] text-[var(--text-primary)] xl:px-8 xl:py-4 2xl:px-14 2xl:py-6"
    >
      <div className="mx-auto flex h-full min-h-0 w-full max-w-[1400px] flex-col overflow-hidden bg-[var(--bg-canvas)] xl:rounded-xl xl:border xl:border-[var(--border-hairline)] xl:shadow-2xl">
        {/* Mobile & Tablet (< 1024px) Tab Bar */}
      <div
        role="tablist"
        aria-label="Alternar entre Chat WhatsApp e Fluxo Backend"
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
          Chat WhatsApp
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
          <span>Fluxo Backend</span>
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
          aria-label="Simulador de conversa WhatsApp"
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
                  Chatbot de Tarefas
                </p>
                <p className="truncate text-[11px] text-[#00a884]">online · sandbox local</p>
              </div>
            </div>

            <button
              type="button"
              data-testid="chatbot-reset-button"
              onClick={handleReset}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[#2f3d45] bg-[#111b21] px-3 py-1 text-[11px] font-medium text-[#aebac1] transition-colors hover:border-[#00a884]/60 hover:text-[#e9edef]"
            >
              <ReloadIcon className="h-3.5 w-3.5" />
              <span>Resetar</span>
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
                Hoje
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
                            setActiveTraceId(msg.traceId ?? null);
                            setMobileTab('flow');
                          }}
                          className={`mr-auto cursor-pointer font-mono text-[10px] underline decoration-dotted underline-offset-2 transition-colors hover:text-[#00a884] ${
                            isSelectedTrace ? 'text-[#53bdeb]' : 'text-[#8696a0]'
                          }`}
                        >
                          ver fluxo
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
            <div ref={chatEndRef} />
          </div>

          {/* Quick Prompt Pills (horizontal scroll strip < 1024px so landscape keeps chat height) */}
          <div className="chatbot-landscape-compact shrink-0 border-t border-[#222e35] bg-[#111b21] px-3 py-2">
            <p className="chatbot-landscape-hide mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[#8696a0]">
              Atalhos de teste rápido
            </p>
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5 lg:flex-wrap">
              {QUICK_PROMPTS.map((chip) => (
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
              Mensagem para o Chatbot de Tarefas
            </label>
            <input
              id="chatbot-demo-input"
              data-testid="chatbot-demo-input"
              type="text"
              value={inputText}
              onChange={(event) => setInputText(event.target.value)}
              placeholder='Digite uma mensagem (ex.: "Prova de Cálculo amanhã" ou "todas")'
              className="min-h-[42px] min-w-0 flex-1 rounded-full border border-transparent bg-[#2a3942] px-4 text-[13px] text-[#e9edef] placeholder:text-[#8696a0] focus:border-[#00a884]/60 focus:outline-none"
            />
            <button
              type="submit"
              data-testid="chatbot-demo-send"
              aria-label="Enviar mensagem no simulador"
              disabled={!inputText.trim()}
              className="inline-flex h-11 min-h-[44px] w-11 min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#00a884] text-[#0b141a] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-[#2a3942] disabled:text-[#8696a0]"
            >
              <WhatsAppSendIcon />
            </button>
          </form>
        </section>

        {/* RIGHT: Live Dataflow Graph + Backend Inspector */}
        <section
          id="chatbot-tabpanel-flow"
          aria-label="Visualização do fluxo do backend e inspetor de dados"
          className={`min-h-0 flex-col overflow-y-auto bg-[var(--bg-recessed)] p-3 sm:p-4 lg:flex ${
            mobileTab === 'flow' ? 'flex' : 'hidden'
          }`}
        >
          {/* Top Telemetry & Fault Injection Bar */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p
                data-testid="chatbot-route-summary"
                className="break-words font-mono text-xs leading-snug text-[var(--text-primary)]"
              >
                {activeTrace
                  ? ROUTE_LABELS[activeTrace.route]
                  : 'Envie uma mensagem para acompanhar o caminho pelos módulos.'}
              </p>
            </div>

            <button
              type="button"
              data-testid="chatbot-simulate-503"
              aria-pressed={simulate503}
              onClick={handleToggle503}
              className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-2 rounded-md border px-3 py-1 font-mono text-[11px] transition-colors ${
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
              <span>Simular 503 (Fallback): {simulate503 ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          {/* Interactive SVG Flow Graph */}
          <ChatbotFlowGraph
            trace={activeTrace}
            visibleStepCount={visibleStepCount}
            selectedNodeId={selectedNodeId}
            onSelectNode={(nodeId) => {
              setSelectedNodeId(nodeId);
              setInspectorTab('node');
            }}
          />

          {/* Inspector Tabs & Readout */}
          <div className="mt-3 flex min-h-[200px] flex-1 flex-col rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <div
              role="tablist"
              aria-label="Inspecionar estado interno do backend"
              className="flex flex-wrap items-center gap-1 border-b border-[var(--border-hairline)] px-2.5 py-1.5"
            >
              <button
                ref={(el) => {
                  inspectorTabRefs.current.node = el;
                }}
                id="chatbot-inspector-tab-node"
                type="button"
                role="tab"
                data-testid="chatbot-inspector-tab-node"
                aria-selected={inspectorTab === 'node'}
                aria-controls="chatbot-inspector-panel-node"
                tabIndex={inspectorTab === 'node' ? 0 : -1}
                onClick={() => setInspectorTab('node')}
                onKeyDown={(event) => handleInspectorTabKeyDown(event, 0)}
                className={`min-h-[34px] cursor-pointer rounded-md px-2.5 font-mono text-[11px] transition-colors ${
                  inspectorTab === 'node'
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                Nó: {selectedNodeMeta.title}
              </button>
              <button
                ref={(el) => {
                  inspectorTabRefs.current.db = el;
                }}
                id="chatbot-inspector-tab-db"
                type="button"
                role="tab"
                data-testid="chatbot-inspector-tab-db"
                aria-selected={inspectorTab === 'db'}
                aria-controls="chatbot-inspector-panel-db"
                tabIndex={inspectorTab === 'db' ? 0 : -1}
                onClick={() => setInspectorTab('db')}
                onKeyDown={(event) => handleInspectorTabKeyDown(event, 1)}
                className={`tabular-nums min-h-[34px] cursor-pointer rounded-md px-2.5 font-mono text-[11px] transition-colors ${
                  inspectorTab === 'db'
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                Tabela task ({tasks.length})
              </button>
              <button
                ref={(el) => {
                  inspectorTabRefs.current.memory = el;
                }}
                id="chatbot-inspector-tab-memory"
                type="button"
                role="tab"
                data-testid="chatbot-inspector-tab-memory"
                aria-selected={inspectorTab === 'memory'}
                aria-controls="chatbot-inspector-panel-memory"
                tabIndex={inspectorTab === 'memory' ? 0 : -1}
                onClick={() => setInspectorTab('memory')}
                onKeyDown={(event) => handleInspectorTabKeyDown(event, 2)}
                className={`tabular-nums min-h-[34px] cursor-pointer rounded-md px-2.5 font-mono text-[11px] transition-colors ${
                  inspectorTab === 'memory'
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                Memória ({memory.length}/{MAX_MEMORY_TURNS})
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-3.5 text-xs">
              {inspectorTab === 'node' && (
                <div
                  id="chatbot-inspector-panel-node"
                  role="tabpanel"
                  aria-labelledby="chatbot-inspector-tab-node"
                  data-testid="chatbot-inspector-node-panel"
                  className="space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {selectedNodeMeta.title} · {selectedNodeMeta.subtitle}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">
                      {selectedNodeMeta.file}
                    </span>
                  </div>

                  {latestSelectedStep ? (
                    <>
                      <p className="font-medium text-[var(--accent)]">
                        {latestSelectedStep.summary}
                      </p>
                      <p className="leading-relaxed text-[var(--text-secondary)]">
                        {latestSelectedStep.detail}
                      </p>
                      {latestSelectedStep.payload !== undefined && (
                        <pre className="max-h-40 overflow-auto rounded-md border border-[var(--border-hairline)] bg-[var(--bg-recessed)] p-2.5 font-mono text-[11px] leading-relaxed text-[var(--text-secondary)]">
                          {JSON.stringify(latestSelectedStep.payload, null, 2)}
                        </pre>
                      )}
                    </>
                  ) : (
                    <p className="leading-relaxed text-[var(--text-muted)]">
                      {activeTrace
                        ? `O nó "${selectedNodeMeta.title}" não foi acionado nesta execução — observe o caminho iluminado no grafo.`
                        : 'Envie uma mensagem no chat ao lado (ou clique em um atalho) para inspecionar os dados trafegando neste módulo.'}
                    </p>
                  )}
                </div>
              )}

              {inspectorTab === 'db' && (
                <div
                  id="chatbot-inspector-panel-db"
                  role="tabpanel"
                  aria-labelledby="chatbot-inspector-tab-db"
                  data-testid="chatbot-inspector-db-panel"
                >
                  {tasks.length === 0 ? (
                    <p className="font-mono text-[var(--text-muted)]">
                      Tabela task vazia (0 linhas). Cadastre uma atividade no chat ao lado.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left font-mono text-[11px]">
                        <thead>
                          <tr className="border-b border-[var(--border-hairline)] text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                            <th className="py-1.5 pr-3">ID</th>
                            <th className="py-1.5 pr-3">Título</th>
                            <th className="py-1.5 pr-3">Tipo</th>
                            <th className="py-1.5 pr-3">Entrega</th>
                            <th className="py-1.5">Nota</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-hairline)] text-[var(--text-secondary)]">
                          {tasks.map((task) => (
                            <tr key={task.id}>
                              <td className="tabular-nums py-2 pr-3 font-semibold text-[var(--accent)]">
                                #{task.user_task_id}
                              </td>
                              <td className="py-2 pr-3 text-[var(--text-primary)]">{task.titulo}</td>
                              <td className="py-2 pr-3">{task.tipo}</td>
                              <td className="tabular-nums py-2 pr-3">
                                {formatReadableDate(task.data_entrega)}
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
                </div>
              )}

              {inspectorTab === 'memory' && (
                <div
                  id="chatbot-inspector-panel-memory"
                  role="tabpanel"
                  aria-labelledby="chatbot-inspector-tab-memory"
                  data-testid="chatbot-inspector-memory-panel"
                  className="space-y-2"
                >
                  <p className="text-[var(--text-muted)]">
                    Mantém até {MAX_MEMORY_TURNS} turnos recentes (TTL 15 min) quando falta matéria
                    ou data, e limpa automaticamente após salvar no banco.
                  </p>
                  {memory.length === 0 ? (
                    <p className="font-mono text-[var(--text-muted)]">
                      Memória vazia. Experimente enviar &quot;Trabalho de Banco de Dados&quot; sem
                      data para vê-la reter o contexto.
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {memory.map((turn, idx) => (
                        <li
                          key={`${turn.role}-${idx}`}
                          className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-2.5 py-1.5 font-mono text-[11px]"
                        >
                          <span className="font-semibold text-[var(--accent)]">
                            {turn.role === 'user' ? 'Usuário' : 'Assistente'}:{' '}
                          </span>
                          <span className="break-words text-[var(--text-secondary)]">
                            {turn.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>

          <p className="mt-2.5 font-mono text-[10px] leading-relaxed text-[var(--text-muted)]">
            Demo interativa local: reproduz o roteamento, memória multi-turno, reindexação 1..N e
            fallback de P3dro236/ChatBot-Tarefas usando extrator local em PT-BR (sem chamada real à
            Gemini API nem WhatsApp conectado).
          </p>
        </section>
      </div>
      </div>
    </div>
  );
}
