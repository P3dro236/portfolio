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

const MISSING_VALUE_LABEL = 'Não informada';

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

export function formatReadableDate(date: string | null | undefined): string {
  if (!date) {
    return MISSING_VALUE_LABEL;
  }

  const trimmed = date.trim();
  if (!trimmed) {
    return MISSING_VALUE_LABEL;
  }

  const datePart = trimmed.split('T')[0];
  if (!isValidCalendarDate(datePart)) {
    return MISSING_VALUE_LABEL;
  }

  const [, month, day] = datePart.split('-');
  return `${day}/${month}`;
}

export function formatSuccessTaskMessage(task: TaskRecord): string {
  const lines: string[] = [];

  const displayId = task.user_task_id ?? task.id;
  if (Number.isFinite(displayId)) {
    lines.push(`*ID*: ${displayId}`);
  }

  const titulo = task.titulo.trim();
  if (titulo.length > 0) {
    lines.push(`*Titulo*: ${titulo}`);
  }

  const materia = task.materia?.trim();
  if (materia) {
    lines.push(`*Materia*: ${materia}`);
  }

  if (typeof task.nota === 'number' && Number.isFinite(task.nota)) {
    lines.push(`*Nota*: ${task.nota}`);
  }

  const formattedDate = formatReadableDate(task.data_entrega);
  if (formattedDate !== MISSING_VALUE_LABEL) {
    lines.push(`*Data* de entrega: ${formattedDate}`);
  }

  const observacoes = task.observacoes?.trim();
  if (observacoes) {
    lines.push(`*Observacoes*: ${observacoes}`);
  }

  return lines.join('\n');
}

export function formatTasksListMessage(tasks: TaskRecord[]): string {
  if (tasks.length === 0) {
    return EMPTY_TASKS_MESSAGE;
  }

  return tasks.map((task) => formatSuccessTaskMessage(task)).join('\n\n');
}

export function formatTaskDeletedMessage(taskId: number, remainingCount: number): string {
  const baseMessage = `Atividade #${taskId} apagada com sucesso!`;
  if (remainingCount === 0) {
    return baseMessage;
  }

  return `${baseMessage}\nOs IDs restantes foram reorganizados — digite *todas* para conferir.`;
}

export function formatTaskNotFoundMessage(taskId: number): string {
  return `Não encontrei nenhuma atividade com o ID ${taskId}.`;
}
