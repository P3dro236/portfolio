import type { Locale } from '../i18n/locale';
import type { TaskRecord } from './types';

export const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const COMMANDS_MESSAGE = `Lista de comandos:

*Todas*: Mostra todas as atividades ainda não concluídas.

*Apagar*: Apaga uma atividade com base no número de ID.`;

export const EMPTY_TASKS_MESSAGE = 'Não há atividades! Aproveite!';
export const TASK_SAVED_MESSAGE = 'Atividade Salva!';
export const DEFAULT_FALLBACK_REPLY = 'Não consegui entender, repita por favor.';
export const MESSAGE_TOO_LONG_MESSAGE =
  'Mensagem muito longa. Envie uma descrição mais curta da atividade.';
export const INVALID_DELETE_COMMAND_MESSAGE =
  'Informe o número do ID para apagar. Exemplo: apagar 1';
export const UNAUTHORIZED_ADMIN_COMMAND_MESSAGE =
  'Comando restrito ao administrador autorizado.';

const MISSING_VALUE_LABEL_BY_LOCALE: Record<Locale, string> = {
  pt: 'Não informada',
  en: 'Not set',
};

const EN_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export interface FormatterMessages {
  commands: string;
  emptyTasks: string;
  taskSaved: string;
  defaultFallback: string;
  messageTooLong: string;
  invalidDelete: string;
  unauthorizedAdmin: string;
  missingValue: string;
}

const FORMATTER_MESSAGES: Record<Locale, FormatterMessages> = {
  pt: {
    commands: COMMANDS_MESSAGE,
    emptyTasks: EMPTY_TASKS_MESSAGE,
    taskSaved: TASK_SAVED_MESSAGE,
    defaultFallback: DEFAULT_FALLBACK_REPLY,
    messageTooLong: MESSAGE_TOO_LONG_MESSAGE,
    invalidDelete: INVALID_DELETE_COMMAND_MESSAGE,
    unauthorizedAdmin: UNAUTHORIZED_ADMIN_COMMAND_MESSAGE,
    missingValue: MISSING_VALUE_LABEL_BY_LOCALE.pt,
  },
  en: {
    commands: `Available commands:

*All*: Lists all pending university tasks.

*Delete*: Removes a task by its ID number (e.g. delete 1).`,
    emptyTasks: 'No pending tasks! Enjoy your free time!',
    taskSaved: 'Task Saved!',
    defaultFallback: "I didn't catch that, could you rephrase?",
    messageTooLong: 'Message is too long. Please send a shorter task description.',
    invalidDelete: 'Please provide the task ID to delete. Example: delete 1',
    unauthorizedAdmin: 'Command restricted to the authorized administrator.',
    missingValue: MISSING_VALUE_LABEL_BY_LOCALE.en,
  },
};

export function getFormatterMessages(locale: Locale = 'pt'): FormatterMessages {
  return FORMATTER_MESSAGES[locale];
}

export function isValidCalendarDate(value: string): boolean {
  if (!DATE_REGEX.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function formatReadableDate(
  date: string | null | undefined,
  locale: Locale = 'pt',
): string {
  const missingLabel = MISSING_VALUE_LABEL_BY_LOCALE[locale];
  if (!date) {
    return missingLabel;
  }

  const trimmed = date.trim();
  if (!trimmed) {
    return missingLabel;
  }

  const datePart = trimmed.split('T')[0];
  if (!isValidCalendarDate(datePart)) {
    return missingLabel;
  }

  const [, month, day] = datePart.split('-');
  if (locale === 'en') {
    const monthName = EN_MONTHS[Number(month) - 1] ?? month;
    return `${monthName} ${Number(day)}`;
  }
  return `${day}/${month}`;
}

export function formatSuccessTaskMessage(task: TaskRecord, locale: Locale = 'pt'): string {
  const lines: string[] = [];
  const missingLabel = MISSING_VALUE_LABEL_BY_LOCALE[locale];

  const displayId = task.user_task_id ?? task.id;
  if (Number.isFinite(displayId)) {
    lines.push(`*ID*: ${displayId}`);
  }

  const titulo = task.titulo.trim();
  if (titulo.length > 0) {
    lines.push(locale === 'en' ? `*Title*: ${titulo}` : `*Titulo*: ${titulo}`);
  }

  const materia = task.materia?.trim();
  if (materia) {
    lines.push(locale === 'en' ? `*Course*: ${materia}` : `*Materia*: ${materia}`);
  }

  if (typeof task.nota === 'number' && Number.isFinite(task.nota)) {
    lines.push(locale === 'en' ? `*Points*: ${task.nota}` : `*Nota*: ${task.nota}`);
  }

  const formattedDate = formatReadableDate(task.data_entrega, locale);
  if (formattedDate !== missingLabel) {
    lines.push(
      locale === 'en' ? `*Due date*: ${formattedDate}` : `*Data* de entrega: ${formattedDate}`,
    );
  }

  const observacoes = task.observacoes?.trim();
  if (observacoes) {
    lines.push(locale === 'en' ? `*Notes*: ${observacoes}` : `*Observacoes*: ${observacoes}`);
  }

  return lines.join('\n');
}

export function formatTasksListMessage(tasks: TaskRecord[], locale: Locale = 'pt'): string {
  if (tasks.length === 0) {
    return FORMATTER_MESSAGES[locale].emptyTasks;
  }

  return tasks.map((task) => formatSuccessTaskMessage(task, locale)).join('\n\n');
}

export function formatTaskDeletedMessage(
  taskId: number,
  remainingCount: number,
  locale: Locale = 'pt',
): string {
  if (locale === 'en') {
    const baseMessage = `Task #${taskId} deleted!`;
    if (remainingCount === 0) {
      return baseMessage;
    }
    return `${baseMessage}\nRemaining IDs were reindexed — type *all* to check.`;
  }

  const baseMessage = `Atividade #${taskId} apagada com sucesso!`;
  if (remainingCount === 0) {
    return baseMessage;
  }

  return `${baseMessage}\nOs IDs restantes foram reorganizados — digite *todas* para conferir.`;
}

export function formatTaskNotFoundMessage(taskId: number, locale: Locale = 'pt'): string {
  if (locale === 'en') {
    return `No task found with ID ${taskId}.`;
  }
  return `Não encontrei nenhuma atividade com o ID ${taskId}.`;
}
