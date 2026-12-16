import {
  COMMANDS_MESSAGE,
  DEFAULT_FALLBACK_REPLY,
  INVALID_DELETE_COMMAND_MESSAGE,
  MESSAGE_TOO_LONG_MESSAGE,
  TASK_SAVED_MESSAGE,
  UNAUTHORIZED_ADMIN_COMMAND_MESSAGE,
  formatSuccessTaskMessage,
  formatTaskDeletedMessage,
  formatTaskNotFoundMessage,
  formatTasksListMessage,
} from './formatter';
import { extractTaskLocally } from './localExtractor';
import type {
  ConversationTurn,
  ExecutionTrace,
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
}

function parseDeleteTaskId(messageBody: string): { isDeleteCommand: boolean; taskId: number | null } {
  const trimmed = messageBody.trim();
  const match = /^apagar(?:\s+(.*))?$/i.exec(trimmed);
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
  let traceCounter = 0;
  let simulate503 = false;
  let tasks: TaskRecord[] = [];
  let memory: ConversationTurn[] = [];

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
      {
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

  const reset = () => {
    simulate503 = false;
    if (options.seedInitialTasks !== false) {
      seed();
    } else {
      tasks = [];
      memory = [];
    }
  };

  const processMessage = (rawInput: string): ProcessMessageResult => {
    const messageBody = rawInput.trim();
    const normalizedCommand = messageBody.toLowerCase();
    const traceId = nextTraceId();
    const steps: TraceStep[] = [
      {
        nodeId: 'whatsapp_in',
        status: 'done',
        summary: 'Mensagem recebida do WhatsApp',
        detail: `Payload de entrada (${messageBody.length} caracteres) entregue ao listener message.`,
        payload: { from: 'visitante@c.us', body: messageBody },
      },
    ];

    // Guard: max length
    if (messageBody.length > MAX_MESSAGE_LENGTH) {
      steps.push(
        {
          nodeId: 'controller',
          edgeFrom: 'whatsapp_in',
          status: 'warn',
          summary: 'Limite de 4000 caracteres excedido',
          detail: 'Controller bloqueia mensagens acima de MAX_MESSAGE_LENGTH antes de acionar IA ou banco.',
          payload: { length: messageBody.length, max: MAX_MESSAGE_LENGTH },
        },
        {
          nodeId: 'formatter',
          edgeFrom: 'controller',
          status: 'done',
          summary: 'Resposta de validação enviada',
          detail: MESSAGE_TOO_LONG_MESSAGE,
        },
      );
      return {
        replies: [MESSAGE_TOO_LONG_MESSAGE],
        trace: {
          id: traceId,
          input: messageBody,
          route: 'too_long',
          steps,
          finalNode: 'formatter',
          usedFallback: false,
        },
        tasks: getTasks(),
        memory: getMemory(),
      };
    }

    // Command: comandos
    if (normalizedCommand === 'comandos') {
      steps.push(
        {
          nodeId: 'controller',
          edgeFrom: 'whatsapp_in',
          status: 'done',
          summary: 'Comando direto: "comandos"',
          detail: 'Rota curta no Controller.js — retorna ajuda sem tocar na Gemini API nem no PostgreSQL.',
          payload: { command: 'comandos', skippedAi: true, skippedDb: true },
        },
        {
          nodeId: 'formatter',
          edgeFrom: 'controller',
          status: 'done',
          summary: 'Lista de comandos formatada',
          detail: 'Constante commands de Messages_Repository.js enviada ao chat.',
          payload: { reply: COMMANDS_MESSAGE },
        },
      );
      return {
        replies: [COMMANDS_MESSAGE],
        trace: {
          id: traceId,
          input: messageBody,
          route: 'commands',
          steps,
          finalNode: 'formatter',
          usedFallback: false,
        },
        tasks: getTasks(),
        memory: getMemory(),
      };
    }

    // Guard: /teste and /teste-limpar (admin only)
    if (normalizedCommand === '/teste' || normalizedCommand === '/teste-limpar') {
      steps.push(
        {
          nodeId: 'controller',
          edgeFrom: 'whatsapp_in',
          status: 'done',
          summary: `Comando administrativo detectado (${normalizedCommand})`,
          detail: 'Encaminhado para verificação de permissão isAuthorizedTestAdmin().',
          payload: { command: normalizedCommand, sender: 'visitante@c.us' },
        },
        {
          nodeId: 'auth_guard',
          edgeFrom: 'controller',
          status: 'blocked',
          summary: 'Acesso negado (não é ADMIN_TEST_NUMBER)',
          detail:
            'Bloqueia remetentes fora da whitelist ADMIN_TEST_NUMBER e grupos (@g.us), protegendo cota da API.',
          payload: { authorized: false, reason: 'sender !== ADMIN_TEST_NUMBER' },
        },
        {
          nodeId: 'formatter',
          edgeFrom: 'auth_guard',
          status: 'warn',
          summary: 'Resposta de bloqueio enviada',
          detail: UNAUTHORIZED_ADMIN_COMMAND_MESSAGE,
        },
      );
      return {
        replies: [UNAUTHORIZED_ADMIN_COMMAND_MESSAGE],
        trace: {
          id: traceId,
          input: messageBody,
          route: 'admin_blocked',
          steps,
          finalNode: 'formatter',
          usedFallback: false,
        },
        tasks: getTasks(),
        memory: getMemory(),
      };
    }

    // Command: todas
    if (normalizedCommand === 'todas') {
      const currentTasks = getTasks();
      const sql =
        'SELECT t.*, ROW_NUMBER() OVER (ORDER BY t.created_at ASC, t.id ASC) AS user_task_id FROM task t INNER JOIN users u ON u.id = t.user_id WHERE u.whatsapp_id = $1 ORDER BY t.created_at ASC, t.id ASC;';
      const reply = formatTasksListMessage(currentTasks);

      steps.push(
        {
          nodeId: 'controller',
          edgeFrom: 'whatsapp_in',
          status: 'done',
          summary: 'Comando direto: "todas"',
          detail: 'Desvia direto para Task_Db_Repository.listTasks() sem consumir cota de IA.',
          payload: { command: 'todas', skippedAi: true },
        },
        {
          nodeId: 'postgres',
          edgeFrom: 'controller',
          status: 'done',
          summary: `SELECT parametrizado (${currentTasks.length} ${currentTasks.length === 1 ? 'tarefa' : 'tarefas'})`,
          detail: 'Consulta isolada por whatsapp_id com numeração densa ROW_NUMBER() 1..N.',
          payload: { sql, rows: currentTasks },
        },
        {
          nodeId: 'formatter',
          edgeFrom: 'postgres',
          status: 'done',
          summary: 'Lista consolidada em 1 mensagem',
          detail: 'formatTasksListMessage() omite campos nulos e preserva nota: 0.',
          payload: { reply },
        },
      );

      return {
        replies: [reply],
        trace: {
          id: traceId,
          input: messageBody,
          route: 'list_all',
          steps,
          finalNode: 'formatter',
          usedFallback: false,
          sqlPreview: sql,
        },
        tasks: currentTasks,
        memory: getMemory(),
      };
    }

    // Command: apagar <id>
    const deleteCommand = parseDeleteTaskId(messageBody);
    if (deleteCommand.isDeleteCommand) {
      if (deleteCommand.taskId === null) {
        steps.push(
          {
            nodeId: 'controller',
            edgeFrom: 'whatsapp_in',
            status: 'warn',
            summary: 'Argumento inválido em "apagar"',
            detail: 'parseDeleteTaskId() exige inteiro positivo válido dentro do range PostgreSQL INT.',
            payload: { input: messageBody, taskId: null },
          },
          {
            nodeId: 'formatter',
            edgeFrom: 'controller',
            status: 'warn',
            summary: 'Instrução de uso enviada',
            detail: INVALID_DELETE_COMMAND_MESSAGE,
          },
        );

        return {
          replies: [INVALID_DELETE_COMMAND_MESSAGE],
          trace: {
            id: traceId,
            input: messageBody,
            route: 'delete_invalid',
            steps,
            finalNode: 'formatter',
            usedFallback: false,
          },
          tasks: getTasks(),
          memory: getMemory(),
        };
      }

      const targetId = deleteCommand.taskId;
      const idx = tasks.findIndex((item) => item.user_task_id === targetId);
      const deleted = idx !== -1;
      if (deleted) {
        tasks.splice(idx, 1);
        reindexTasks();
      }

      const remaining = getTasks();
      const sql =
        'WITH ranked AS (SELECT t.id, ROW_NUMBER() OVER (ORDER BY t.created_at ASC, t.id ASC) AS seq_id FROM task t INNER JOIN users u ON u.id = t.user_id WHERE u.whatsapp_id = $1) DELETE FROM task WHERE id IN (SELECT id FROM ranked WHERE seq_id = $2);';
      const reply = deleted
        ? formatTaskDeletedMessage(targetId, remaining.length)
        : formatTaskNotFoundMessage(targetId);

      steps.push(
        {
          nodeId: 'controller',
          edgeFrom: 'whatsapp_in',
          status: 'done',
          summary: `Comando direto: "apagar ${targetId}"`,
          detail: 'Valida inteiro positivo e chama deleteUserTask() sem acionar a Gemini API.',
          payload: { command: 'apagar', userTaskId: targetId, skippedAi: true },
        },
        {
          nodeId: 'postgres',
          edgeFrom: 'controller',
          status: deleted ? 'done' : 'warn',
          summary: deleted
            ? `DELETE #${targetId} + reindexação 1..${remaining.length}`
            : `ID #${targetId} não encontrado`,
          detail: deleted
            ? 'Remove o registro pelo seq_id (ROW_NUMBER) e reorganiza automaticamente os IDs restantes sem lacunas.'
            : 'Nenhuma linha afetada (rowCount = 0).',
          payload: { sql, deleted, remainingCount: remaining.length, rows: remaining },
        },
        {
          nodeId: 'formatter',
          edgeFrom: 'postgres',
          status: deleted ? 'done' : 'warn',
          summary: deleted ? 'Confirmação de exclusão enviada' : 'Aviso de ID inexistente',
          detail: reply,
          payload: { reply },
        },
      );

      return {
        replies: [reply],
        trace: {
          id: traceId,
          input: messageBody,
          route: 'delete',
          steps,
          finalNode: 'formatter',
          usedFallback: false,
          sqlPreview: sql,
        },
        tasks: remaining,
        memory: getMemory(),
      };
    }

    // Free-text natural language flow (Memory -> Gemini/Fallback -> Zod -> DB/Memory -> Formatter)
    const historySnapshot = getMemory();
    const aiResponse = extractTaskLocally(messageBody, {
      now: resolveNow(),
      history: historySnapshot,
    });

    steps.push(
      {
        nodeId: 'controller',
        edgeFrom: 'whatsapp_in',
        status: 'done',
        summary: 'Mensagem livre → fluxo de extração',
        detail: 'Nenhum comando fixo detectado; encaminhando para handleCreateTaskFromMessage().',
        payload: { messageBody },
      },
      {
        nodeId: 'memory',
        edgeFrom: 'controller',
        status: 'done',
        summary:
          historySnapshot.length > 0
            ? `Contexto recuperado (${historySnapshot.length} turnos)`
            : 'Memória vazia (1º turno)',
        detail:
          'conversationMemory.getHistory() injeta até 6 turnos recentes (TTL 15 min) no prompt do Service.js.',
        payload: { turns: historySnapshot, maxTurns: MAX_MEMORY_TURNS, ttlMinutes: 15 },
      },
    );

    const usedFallback = simulate503;
    if (usedFallback) {
      steps.push(
        {
          nodeId: 'gemini_service',
          edgeFrom: 'memory',
          status: 'warn',
          summary: 'gemini-3.1-flash-lite → 503 UNAVAILABLE',
          detail:
            'shouldFallbackToNextModel() detecta sobrecarga (503/429) e redireciona automaticamente para o modelo de fallback.',
          payload: { model: 'gemini-3.1-flash-lite', error: '503 UNAVAILABLE', fallbackTriggered: true },
        },
        {
          nodeId: 'fallback_model',
          edgeFrom: 'gemini_service',
          status: 'done',
          summary: 'Fallback concluiu extração JSON',
          detail:
            'Modelo de reserva respondeu com JSON estruturado (nesta demo, processado pelo extrator local PT-BR).',
          payload: { model: 'gemini-2.5-flash (fallback)', mode: 'local-deterministic-extractor', rawJson: aiResponse },
        },
      );
    } else {
      steps.push({
        nodeId: 'gemini_service',
        edgeFrom: 'memory',
        status: 'done',
        summary: 'Structured Output JSON gerado',
        detail:
          'Service.js envia prompt com data local + histórico exigindo JSON no formato atividade_schema (aqui executado pelo extrator local).',
        payload: { model: 'gemini-3.1-flash-lite', mode: 'local-deterministic-extractor', rawJson: aiResponse },
      });
    }

    const zodOrigin = usedFallback ? 'fallback_model' : 'gemini_service';

    if (!aiResponse.sucesso) {
      const replyText = aiResponse.retorno.trim() || DEFAULT_FALLBACK_REPLY;
      appendMemoryTurn('user', messageBody);
      appendMemoryTurn('assistant', replyText);
      const updatedMemory = getMemory();

      steps.push(
        {
          nodeId: 'zod_schema',
          edgeFrom: zodOrigin,
          status: 'warn',
          summary: 'Zod validou sucesso: false (dado faltando)',
          detail:
            'aiTaskResponseSchema (discriminatedUnion) aceitou retorno conversacional sem gravar tarefa incompleta no banco.',
          payload: aiResponse,
        },
        {
          nodeId: 'memory',
          edgeFrom: 'zod_schema',
          status: 'warn',
          summary: `Turno salvo na memória (${updatedMemory.length}/${MAX_MEMORY_TURNS})`,
          detail:
            'Guarda a pergunta e a entrada do usuário para combinar automaticamente com a próxima mensagem.',
          payload: { turns: updatedMemory },
        },
        {
          nodeId: 'formatter',
          edgeFrom: 'memory',
          status: 'done',
          summary: 'Pergunta de complemento enviada',
          detail: replyText,
          payload: { reply: replyText },
        },
      );

      const trace: ExecutionTrace = {
        id: traceId,
        input: messageBody,
        route: 'ai_needs_info',
        steps,
        finalNode: 'formatter',
        usedFallback,
        aiResponse,
      };

      return {
        replies: [replyText],
        trace,
        tasks: getTasks(),
        memory: updatedMemory,
      };
    }

    // Valid task -> INSERT into task table + clear conversation memory + format 2 replies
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
    const formattedCard = formatSuccessTaskMessage(savedTask);

    steps.push(
      {
        nodeId: 'zod_schema',
        edgeFrom: zodOrigin,
        status: 'done',
        summary: 'Zod validou sucesso: true',
        detail:
          'aiTaskResponseSchema confirmou tipo enum, data YYYY-MM-DD válida e nota finita >= 0.',
        payload: aiResponse,
      },
      {
        nodeId: 'postgres',
        edgeFrom: 'zod_schema',
        status: 'done',
        summary: `INSERT task #${savedTask.user_task_id} + memória limpa`,
        detail:
          'Query parametrizada persiste a tarefa na tabela task e conversationMemory.clearHistory() limpa o contexto.',
        payload: { sql, savedTask, memoryCleared: true },
      },
      {
        nodeId: 'formatter',
        edgeFrom: 'postgres',
        status: 'done',
        summary: 'Confirmação e resumo formatados',
        detail: 'Envia TASK_SAVED_MESSAGE seguida do card formatado por sucess_task_msg().',
        payload: { replies: [TASK_SAVED_MESSAGE, formattedCard] },
      },
    );

    const trace: ExecutionTrace = {
      id: traceId,
      input: messageBody,
      route: usedFallback ? 'ai_fallback_saved' : 'ai_saved',
      steps,
      finalNode: 'formatter',
      usedFallback,
      aiResponse,
      sqlPreview: sql,
    };

    return {
      replies: [TASK_SAVED_MESSAGE, formattedCard],
      trace,
      tasks: getTasks(),
      memory: [],
    };
  };

  return {
    processMessage,
    getTasks,
    getMemory,
    getSimulate503,
    setSimulate503,
    reset,
  };
}
