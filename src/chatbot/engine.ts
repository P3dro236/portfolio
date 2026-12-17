import type { Locale } from '../i18n/locale';
import {
  formatSuccessTaskMessage,
  formatTaskDeletedMessage,
  formatTaskNotFoundMessage,
  formatTasksListMessage,
  getFormatterMessages,
} from './formatter';
import { extractTaskLocally } from './localExtractor';
import type {
  AiTaskResponse,
  ConversationTurn,
  ExecutionRoute,
  ProcessMessageResult,
  TaskRecord,
  TraceStep,
} from './types';

export const MAX_MESSAGE_LENGTH = 4000;
export const MAX_MEMORY_TURNS = 6;
export const MEMORY_TTL_MS = 15 * 60 * 1000;

const MAX_POSTGRES_INT = 2147483647;

export interface ChatbotDemoEngineOptions {
  now?: () => Date;
  seedInitialTasks?: boolean;
  locale?: Locale;
}

function parseDeleteTaskId(messageBody: string): { isDeleteCommand: boolean; taskId: number | null } {
  const trimmed = messageBody.trim();
  const match = /^(?:apagar|delete|remove)(?:\s+(.*))?$/i.exec(trimmed);
  if (!match) {
    return { isDeleteCommand: false, taskId: null };
  }

  const rawArg = match[1]?.trim() ?? '';
  if (!/^\d+$/.test(rawArg)) {
    return { isDeleteCommand: true, taskId: null };
  }

  const taskId = Number(rawArg);
  if (!Number.isSafeInteger(taskId) || taskId < 1 || taskId > MAX_POSTGRES_INT) {
    return { isDeleteCommand: true, taskId: null };
  }

  return { isDeleteCommand: true, taskId };
}

function formatIsoOffset(baseDate: Date, offsetDays: number): string {
  const date = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  date.setDate(date.getDate() + offsetDays);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createChatbotDemoEngine(options: ChatbotDemoEngineOptions = {}) {
  const resolveNow = options.now ?? (() => new Date());
  let locale: Locale = options.locale ?? 'pt';
  let traceCounter = 0;
  let simulate503 = false;
  let tasks: TaskRecord[] = [];
  let memory: ConversationTurn[] = [];

  const isEn = () => locale === 'en';
  const msg = () => getFormatterMessages(locale);

  const reindexTasks = () => {
    tasks = tasks.map((task, idx) => ({
      ...task,
      id: idx + 1,
      user_task_id: idx + 1,
    }));
  };

  const pruneExpiredMemory = () => {
    const cutoff = resolveNow().getTime() - MEMORY_TTL_MS;
    memory = memory.filter((turn) => turn.createdAt >= cutoff).slice(-MAX_MEMORY_TURNS);
  };

  const appendMemoryTurn = (role: 'user' | 'assistant', text: string) => {
    pruneExpiredMemory();
    memory = [...memory, { role, text, createdAt: resolveNow().getTime() }].slice(
      -MAX_MEMORY_TURNS,
    );
  };

  const seed = () => {
    const now = resolveNow();
    memory = [];
    tasks = [
      isEn()
        ? {
            id: 1,
            user_task_id: 1,
            titulo: 'Software Engineering Summary',
            materia: 'Software Engineering',
            tipo: 'leitura',
            data_entrega: formatIsoOffset(now, 3),
            observacoes: 'Chapters 2 to 4',
            nota: 5,
            created_at: now.toISOString(),
          }
        : {
            id: 1,
            user_task_id: 1,
            titulo: 'Resumo de Engenharia de Software',
            materia: 'Engenharia de Software',
            tipo: 'leitura',
            data_entrega: formatIsoOffset(now, 3),
            observacoes: 'Capítulos 2 a 4',
            nota: 5,
            created_at: now.toISOString(),
          },
    ];
  };

  if (options.seedInitialTasks !== false) {
    seed();
  }

  const nextTraceId = () => {
    traceCounter += 1;
    return `trace-${traceCounter}`;
  };

  const getTasks = (): TaskRecord[] => tasks.map((t) => ({ ...t }));
  const getMemory = (): ConversationTurn[] => {
    pruneExpiredMemory();
    return memory.map((m) => ({ ...m }));
  };
  const getSimulate503 = () => simulate503;
  const setSimulate503 = (enabled: boolean) => {
    simulate503 = enabled;
  };
  const getLocale = () => locale;
  const setLocale = (next: Locale) => {
    locale = next;
  };

  const reset = () => {
    simulate503 = false;
    if (options.seedInitialTasks !== false) {
      seed();
    } else {
      tasks = [];
      memory = [];
    }
  };

  const buildResult = (params: {
    input: string;
    route: ExecutionRoute;
    steps: TraceStep[];
    replies: string[];
    usedFallback?: boolean;
    aiResponse?: AiTaskResponse;
    sqlPreview?: string;
  }): ProcessMessageResult => ({
    replies: params.replies,
    trace: {
      id: nextTraceId(),
      input: params.input,
      route: params.route,
      steps: params.steps,
      finalNode: 'formatter',
      usedFallback: Boolean(params.usedFallback),
      aiResponse: params.aiResponse,
      sqlPreview: params.sqlPreview,
    },
    tasks: getTasks(),
    memory: getMemory(),
  });

  const handleTooLong = (input: string, baseSteps: TraceStep[]): ProcessMessageResult => {
    const reply = msg().messageTooLong;
    return buildResult({
      input,
      route: 'too_long',
      replies: [reply],
      steps: [
        ...baseSteps,
        {
          nodeId: 'controller',
          edgeFrom: 'whatsapp_in',
          status: 'warn',
          summary: isEn()
            ? '4000-character limit exceeded'
            : 'Limite de 4000 caracteres excedido',
          detail: isEn()
            ? 'Controller blocks messages above MAX_MESSAGE_LENGTH before invoking AI or the database.'
            : 'Controller bloqueia mensagens acima de MAX_MESSAGE_LENGTH antes de acionar IA ou banco.',
          payload: { length: input.length, max: MAX_MESSAGE_LENGTH },
        },
        {
          nodeId: 'formatter',
          edgeFrom: 'controller',
          status: 'done',
          summary: isEn() ? 'Validation reply sent' : 'Resposta de validação enviada',
          detail: reply,
        },
      ],
    });
  };

  const handleCommands = (input: string, baseSteps: TraceStep[]): ProcessMessageResult => {
    const reply = msg().commands;
    return buildResult({
      input,
      route: 'commands',
      replies: [reply],
      steps: [
        ...baseSteps,
        {
          nodeId: 'controller',
          edgeFrom: 'whatsapp_in',
          status: 'done',
          summary: isEn() ? `Direct command: "${input.toLowerCase()}"` : 'Comando direto: "comandos"',
          detail: isEn()
            ? 'Short path inside Controller.js — returns help text without touching the Gemini API or PostgreSQL.'
            : 'Rota curta no Controller.js — retorna ajuda sem tocar na Gemini API nem no PostgreSQL.',
          payload: { command: input.toLowerCase(), skippedAi: true, skippedDb: true },
        },
        {
          nodeId: 'formatter',
          edgeFrom: 'controller',
          status: 'done',
          summary: isEn() ? 'Command list formatted' : 'Lista de comandos formatada',
          detail: isEn()
            ? 'Static help template from Messages_Repository.js sent back to chat.'
            : 'Constante commands de Messages_Repository.js enviada ao chat.',
          payload: { reply },
        },
      ],
    });
  };

  const handleAdminGuard = (
    input: string,
    command: string,
    baseSteps: TraceStep[],
  ): ProcessMessageResult => {
    const reply = msg().unauthorizedAdmin;
    return buildResult({
      input,
      route: 'admin_blocked',
      replies: [reply],
      steps: [
        ...baseSteps,
        {
          nodeId: 'controller',
          edgeFrom: 'whatsapp_in',
          status: 'done',
          summary: isEn()
            ? `Admin command detected (${command})`
            : `Comando administrativo detectado (${command})`,
          detail: isEn()
            ? 'Forwarded to permission check isAuthorizedTestAdmin().'
            : 'Encaminhado para verificação de permissão isAuthorizedTestAdmin().',
          payload: { command, sender: isEn() ? 'visitor@c.us' : 'visitante@c.us' },
        },
        {
          nodeId: 'auth_guard',
          edgeFrom: 'controller',
          status: 'blocked',
          summary: isEn()
            ? 'Access denied (not ADMIN_TEST_NUMBER)'
            : 'Acesso negado (não é ADMIN_TEST_NUMBER)',
          detail: isEn()
            ? 'Blocks senders outside the ADMIN_TEST_NUMBER whitelist and group chats (@g.us), protecting API quota.'
            : 'Bloqueia remetentes fora da whitelist ADMIN_TEST_NUMBER e grupos (@g.us), protegendo cota da API.',
          payload: { authorized: false, reason: 'sender !== ADMIN_TEST_NUMBER' },
        },
        {
          nodeId: 'formatter',
          edgeFrom: 'auth_guard',
          status: 'warn',
          summary: isEn() ? 'Blocked response sent' : 'Resposta de bloqueio enviada',
          detail: reply,
        },
      ],
    });
  };

  const handleListAll = (input: string, baseSteps: TraceStep[]): ProcessMessageResult => {
    const currentTasks = getTasks();
    const sql =
      'SELECT t.*, ROW_NUMBER() OVER (ORDER BY t.created_at ASC, t.id ASC) AS user_task_id FROM task t INNER JOIN users u ON u.id = t.user_id WHERE u.whatsapp_id = $1 ORDER BY t.created_at ASC, t.id ASC;';
    const reply = formatTasksListMessage(currentTasks, locale);

    return buildResult({
      input,
      route: 'list_all',
      replies: [reply],
      sqlPreview: sql,
      steps: [
        ...baseSteps,
        {
          nodeId: 'controller',
          edgeFrom: 'whatsapp_in',
          status: 'done',
          summary: isEn() ? `Direct command: "${input.toLowerCase()}"` : 'Comando direto: "todas"',
          detail: isEn()
            ? 'Routes straight to Task_Db_Repository.listTasks() without spending AI quota.'
            : 'Desvia direto para Task_Db_Repository.listTasks() sem consumir cota de IA.',
          payload: { command: input.toLowerCase(), skippedAi: true },
        },
        {
          nodeId: 'postgres',
          edgeFrom: 'controller',
          status: 'done',
          summary: isEn()
            ? `Parameterized SELECT (${currentTasks.length} ${currentTasks.length === 1 ? 'task' : 'tasks'})`
            : `SELECT parametrizado (${currentTasks.length} ${currentTasks.length === 1 ? 'tarefa' : 'tarefas'})`,
          detail: isEn()
            ? 'Query scoped by whatsapp_id with dense 1..N ROW_NUMBER() ranking.'
            : 'Consulta isolada por whatsapp_id com numeração densa ROW_NUMBER() 1..N.',
          payload: { sql, rows: currentTasks },
        },
        {
          nodeId: 'formatter',
          edgeFrom: 'postgres',
          status: 'done',
          summary: isEn() ? 'List consolidated into 1 message' : 'Lista consolidada em 1 mensagem',
          detail: isEn()
            ? 'formatTasksListMessage() omits null fields while preserving score: 0.'
            : 'formatTasksListMessage() omite campos nulos e preserva nota: 0.',
          payload: { reply },
        },
      ],
    });
  };

  const handleDelete = (
    input: string,
    taskId: number | null,
    baseSteps: TraceStep[],
  ): ProcessMessageResult => {
    if (taskId === null) {
      const invalidMsg = msg().invalidDelete;
      return buildResult({
        input,
        route: 'delete_invalid',
        replies: [invalidMsg],
        steps: [
          ...baseSteps,
          {
            nodeId: 'controller',
            edgeFrom: 'whatsapp_in',
            status: 'warn',
            summary: isEn()
              ? 'Invalid argument for delete command'
              : 'Argumento inválido em "apagar"',
            detail: isEn()
              ? 'parseDeleteTaskId() requires a positive integer within PostgreSQL INT range.'
              : 'parseDeleteTaskId() exige inteiro positivo válido dentro do range PostgreSQL INT.',
            payload: { input, taskId: null },
          },
          {
            nodeId: 'formatter',
            edgeFrom: 'controller',
            status: 'warn',
            summary: isEn() ? 'Usage hint sent' : 'Instrução de uso enviada',
            detail: invalidMsg,
          },
        ],
      });
    }

    const idx = tasks.findIndex((item) => item.user_task_id === taskId);
    const deleted = idx !== -1;
    if (deleted) {
      tasks.splice(idx, 1);
      reindexTasks();
    }

    const remaining = getTasks();
    const sql =
      'WITH ranked AS (SELECT t.id, ROW_NUMBER() OVER (ORDER BY t.created_at ASC, t.id ASC) AS seq_id FROM task t INNER JOIN users u ON u.id = t.user_id WHERE u.whatsapp_id = $1) DELETE FROM task WHERE id IN (SELECT id FROM ranked WHERE seq_id = $2);';
    const reply = deleted
      ? formatTaskDeletedMessage(taskId, remaining.length, locale)
      : formatTaskNotFoundMessage(taskId, locale);

    return buildResult({
      input,
      route: 'delete',
      replies: [reply],
      sqlPreview: sql,
      steps: [
        ...baseSteps,
        {
          nodeId: 'controller',
          edgeFrom: 'whatsapp_in',
          status: 'done',
          summary: isEn()
            ? `Direct command: "delete ${taskId}"`
            : `Comando direto: "apagar ${taskId}"`,
          detail: isEn()
            ? 'Validates positive integer and calls deleteUserTask() without hitting the Gemini API.'
            : 'Valida inteiro positivo e chama deleteUserTask() sem acionar a Gemini API.',
          payload: { command: isEn() ? 'delete' : 'apagar', userTaskId: taskId, skippedAi: true },
        },
        {
          nodeId: 'postgres',
          edgeFrom: 'controller',
          status: deleted ? 'done' : 'warn',
          summary: deleted
            ? isEn()
              ? `DELETE #${taskId} + reindex 1..${remaining.length}`
              : `DELETE #${taskId} + reindexação 1..${remaining.length}`
            : isEn()
              ? `ID #${taskId} not found`
              : `ID #${taskId} não encontrado`,
          detail: deleted
            ? isEn()
              ? 'Deletes the record by seq_id (ROW_NUMBER) and reindexes remaining IDs with no gaps.'
              : 'Remove o registro pelo seq_id (ROW_NUMBER) e reorganiza automaticamente os IDs restantes sem lacunas.'
            : isEn()
              ? 'No rows affected (rowCount = 0).'
              : 'Nenhuma linha afetada (rowCount = 0).',
          payload: { sql, deleted, remainingCount: remaining.length, rows: remaining },
        },
        {
          nodeId: 'formatter',
          edgeFrom: 'postgres',
          status: deleted ? 'done' : 'warn',
          summary: deleted
            ? isEn()
              ? 'Deletion confirmation sent'
              : 'Confirmação de exclusão enviada'
            : isEn()
              ? 'Missing ID notice sent'
              : 'Aviso de ID inexistente',
          detail: reply,
          payload: { reply },
        },
      ],
    });
  };

  const handleNaturalLanguage = (input: string, baseSteps: TraceStep[]): ProcessMessageResult => {
    const historySnapshot = getMemory();
    const aiResponse = extractTaskLocally(input, {
      now: resolveNow(),
      history: historySnapshot,
      locale,
    });

    const steps: TraceStep[] = [
      ...baseSteps,
      {
        nodeId: 'controller',
        edgeFrom: 'whatsapp_in',
        status: 'done',
        summary: isEn()
          ? 'Free text → extraction pipeline'
          : 'Mensagem livre → fluxo de extração',
        detail: isEn()
          ? 'No fixed command matched; routing to handleCreateTaskFromMessage().'
          : 'Nenhum comando fixo detectado; encaminhando para handleCreateTaskFromMessage().',
        payload: { messageBody: input },
      },
      {
        nodeId: 'memory',
        edgeFrom: 'controller',
        status: 'done',
        summary:
          historySnapshot.length > 0
            ? isEn()
              ? `Context restored (${historySnapshot.length} turns)`
              : `Contexto recuperado (${historySnapshot.length} turnos)`
            : isEn()
              ? 'Empty memory (1st turn)'
              : 'Memória vazia (1º turno)',
        detail: isEn()
          ? 'conversationMemory.getHistory() injects up to 6 recent turns (15-min TTL) into the Service.js prompt.'
          : 'conversationMemory.getHistory() injeta até 6 turnos recentes (TTL 15 min) no prompt do Service.js.',
        payload: { turns: historySnapshot, maxTurns: MAX_MEMORY_TURNS, ttlMinutes: 15 },
      },
    ];

    const usedFallback = simulate503;
    if (usedFallback) {
      steps.push(
        {
          nodeId: 'gemini_service',
          edgeFrom: 'memory',
          status: 'warn',
          summary: 'gemini-3.1-flash-lite → 503 UNAVAILABLE',
          detail: isEn()
            ? 'shouldFallbackToNextModel() detects overload (503/429) and automatically retries on the fallback model.'
            : 'shouldFallbackToNextModel() detecta sobrecarga (503/429) e redireciona automaticamente para o modelo de fallback.',
          payload: {
            model: 'gemini-3.1-flash-lite',
            error: '503 UNAVAILABLE',
            fallbackTriggered: true,
          },
        },
        {
          nodeId: 'fallback_model',
          edgeFrom: 'gemini_service',
          status: 'done',
          summary: isEn()
            ? 'Fallback completed JSON extraction'
            : 'Fallback concluiu extração JSON',
          detail: isEn()
            ? 'Backup model returned structured JSON (processed here by the deterministic local extractor).'
            : 'Modelo de reserva respondeu com JSON estruturado (nesta demo, processado pelo extrator local PT-BR).',
          payload: {
            model: 'gemini-2.5-flash (fallback)',
            mode: 'local-deterministic-extractor',
            rawJson: aiResponse,
          },
        },
      );
    } else {
      steps.push({
        nodeId: 'gemini_service',
        edgeFrom: 'memory',
        status: 'done',
        summary: isEn() ? 'Structured Output JSON generated' : 'Structured Output JSON gerado',
        detail: isEn()
          ? 'Service.js sends local date + history requesting JSON matching atividade_schema (emulated locally in this demo).'
          : 'Service.js envia prompt com data local + histórico exigindo JSON no formato atividade_schema (aqui executado pelo extrator local).',
        payload: {
          model: 'gemini-3.1-flash-lite',
          mode: 'local-deterministic-extractor',
          rawJson: aiResponse,
        },
      });
    }

    const zodOrigin = usedFallback ? 'fallback_model' : 'gemini_service';

    if (!aiResponse.sucesso) {
      const replyText = aiResponse.retorno.trim() || msg().defaultFallback;
      appendMemoryTurn('user', input);
      appendMemoryTurn('assistant', replyText);
      const updatedMemory = getMemory();

      steps.push(
        {
          nodeId: 'zod_schema',
          edgeFrom: zodOrigin,
          status: 'warn',
          summary: isEn()
            ? 'Zod validated sucesso: false (missing field)'
            : 'Zod validou sucesso: false (dado faltando)',
          detail: isEn()
            ? 'aiTaskResponseSchema (discriminatedUnion) accepted the follow-up question without writing an incomplete task.'
            : 'aiTaskResponseSchema (discriminatedUnion) aceitou retorno conversacional sem gravar tarefa incompleta no banco.',
          payload: aiResponse,
        },
        {
          nodeId: 'memory',
          edgeFrom: 'zod_schema',
          status: 'warn',
          summary: isEn()
            ? `Turn stored in memory (${updatedMemory.length}/${MAX_MEMORY_TURNS})`
            : `Turno salvo na memória (${updatedMemory.length}/${MAX_MEMORY_TURNS})`,
          detail: isEn()
            ? 'Stores both the user message and follow-up question to merge automatically on the next turn.'
            : 'Guarda a pergunta e a entrada do usuário para combinar automaticamente com a próxima mensagem.',
          payload: { turns: updatedMemory },
        },
        {
          nodeId: 'formatter',
          edgeFrom: 'memory',
          status: 'done',
          summary: isEn() ? 'Follow-up question sent' : 'Pergunta de complemento enviada',
          detail: replyText,
          payload: { reply: replyText },
        },
      );

      return buildResult({
        input,
        route: 'ai_needs_info',
        replies: [replyText],
        steps,
        usedFallback,
        aiResponse,
      });
    }

    const now = resolveNow();
    const newId = tasks.length + 1;
    const savedTask: TaskRecord = {
      id: newId,
      user_task_id: newId,
      titulo: aiResponse.titulo,
      materia: aiResponse.materia,
      tipo: aiResponse.tipo,
      data_entrega: aiResponse.data_entrega,
      observacoes: aiResponse.observacoes,
      nota: aiResponse.nota,
      created_at: now.toISOString(),
    };
    tasks = [...tasks, savedTask];
    memory = [];

    const sql =
      'INSERT INTO task (user_id, titulo, materia, tipo, data_entrega, observacoes, nota) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, titulo, materia, tipo, data_entrega, observacoes, nota;';
    const formattedCard = formatSuccessTaskMessage(savedTask, locale);
    const savedBanner = msg().taskSaved;

    steps.push(
      {
        nodeId: 'zod_schema',
        edgeFrom: zodOrigin,
        status: 'done',
        summary: isEn() ? 'Zod validated sucesso: true' : 'Zod validou sucesso: true',
        detail: isEn()
          ? 'aiTaskResponseSchema confirmed enum type, valid YYYY-MM-DD date, and finite score >= 0.'
          : 'aiTaskResponseSchema confirmou tipo enum, data YYYY-MM-DD válida e nota finita >= 0.',
        payload: aiResponse,
      },
      {
        nodeId: 'postgres',
        edgeFrom: 'zod_schema',
        status: 'done',
        summary: isEn()
          ? `INSERT task #${savedTask.user_task_id} + memory cleared`
          : `INSERT task #${savedTask.user_task_id} + memória limpa`,
        detail: isEn()
          ? 'Parameterized query persists the task to PostgreSQL and conversationMemory.clearHistory() resets context.'
          : 'Query parametrizada persiste a tarefa na tabela task e conversationMemory.clearHistory() limpa o contexto.',
        payload: { sql, savedTask, memoryCleared: true },
      },
      {
        nodeId: 'formatter',
        edgeFrom: 'postgres',
        status: 'done',
        summary: isEn()
          ? 'Confirmation & summary formatted'
          : 'Confirmação e resumo formatados',
        detail: isEn()
          ? 'Sends TASK_SAVED_MESSAGE followed by the formatted summary card from sucess_task_msg().'
          : 'Envia TASK_SAVED_MESSAGE seguida do card formatado por sucess_task_msg().',
        payload: { replies: [savedBanner, formattedCard] },
      },
    );

    return buildResult({
      input,
      route: usedFallback ? 'ai_fallback_saved' : 'ai_saved',
      replies: [savedBanner, formattedCard],
      steps,
      usedFallback,
      aiResponse,
      sqlPreview: sql,
    });
  };

  const processMessage = (rawInput: string): ProcessMessageResult => {
    const messageBody = rawInput.trim();
    const normalizedCommand = messageBody.toLowerCase();
    const baseSteps: TraceStep[] = [
      {
        nodeId: 'whatsapp_in',
        status: 'done',
        summary: isEn() ? 'Message received from WhatsApp' : 'Mensagem recebida do WhatsApp',
        detail: isEn()
          ? `Incoming payload (${messageBody.length} chars) delivered to the message listener.`
          : `Payload de entrada (${messageBody.length} caracteres) entregue ao listener message.`,
        payload: { from: isEn() ? 'visitor@c.us' : 'visitante@c.us', body: messageBody },
      },
    ];

    if (messageBody.length > MAX_MESSAGE_LENGTH) {
      return handleTooLong(messageBody, baseSteps);
    }
    if (
      normalizedCommand === 'comandos' ||
      normalizedCommand === 'commands' ||
      normalizedCommand === 'help'
    ) {
      return handleCommands(messageBody, baseSteps);
    }
    if (
      normalizedCommand === '/teste' ||
      normalizedCommand === '/teste-limpar' ||
      normalizedCommand === '/test' ||
      normalizedCommand === '/test-clear'
    ) {
      return handleAdminGuard(messageBody, normalizedCommand, baseSteps);
    }
    if (normalizedCommand === 'todas' || normalizedCommand === 'all') {
      return handleListAll(messageBody, baseSteps);
    }

    const deleteCommand = parseDeleteTaskId(messageBody);
    if (deleteCommand.isDeleteCommand) {
      return handleDelete(messageBody, deleteCommand.taskId, baseSteps);
    }

    return handleNaturalLanguage(messageBody, baseSteps);
  };

  return {
    processMessage,
    getTasks,
    getMemory,
    getSimulate503,
    setSimulate503,
    getLocale,
    setLocale,
    reset,
  };
}
