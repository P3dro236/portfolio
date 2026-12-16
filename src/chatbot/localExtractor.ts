import { isValidCalendarDate } from './formatter';
import type { AiTaskResponse, ConversationTurn, TaskType } from './types';

const LOWERCASE_WORDS = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'para', 'com', 'na', 'no']);

function stripAccents(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

const TYPE_RULES: { type: TaskType; label: string; pattern: RegExp }[] = [
  { type: 'prova', label: 'Prova', pattern: /\b(prova|avaliacao|exame|p[123]|simulado)\b/i },
  {
    type: 'trabalho',
    label: 'Trabalho',
    pattern: /\b(trabalho|projeto|relatorio|artigo|tcc)\b/i,
  },
  {
    type: 'apresentacao',
    label: 'Apresentação',
    pattern: /\b(apresentacao|seminario|pitch|slides?)\b/i,
  },
  {
    type: 'leitura',
    label: 'Leitura',
    pattern: /\b(leitura|ler|resumo|fichamento|capitulo)\b/i,
  },
  {
    type: 'exercicio',
    label: 'Exercício',
    pattern: /\b(exercicios?|lista|atividade pratica|questoes)\b/i,
  },
  // Generic "entrega" only falls back to "trabalho" if no more specific type matched above
  {
    type: 'trabalho',
    label: 'Trabalho',
    pattern: /\bentrega\b/i,
  },
];

const WEEKDAY_MAP: { day: number; pattern: RegExp }[] = [
  { day: 0, pattern: /\bdomingo\b/i },
  { day: 1, pattern: /\bsegunda(?:-feira|\s+feira)?\b/i },
  { day: 2, pattern: /\bterca(?:-feira|\s+feira)?\b/i },
  { day: 3, pattern: /\bquarta(?:-feira|\s+feira)?\b/i },
  { day: 4, pattern: /\bquinta(?:-feira|\s+feira)?\b/i },
  { day: 5, pattern: /\bsexta(?:-feira|\s+feira)?\b/i },
  { day: 6, pattern: /\bsabado\b/i },
];

const KNOWN_SUBJECTS: { canonical: string; pattern: RegExp }[] = [
  { canonical: 'Banco de Dados', pattern: /\bbanco\s+de\s+dados\b/i },
  { canonical: 'Engenharia de Software', pattern: /\bengenharia\s+de\s+software\b/i },
  { canonical: 'Estruturas de Dados', pattern: /\bestruturas?\s+de\s+dados\b/i },
  { canonical: 'Sistemas Operacionais', pattern: /\bsistemas?\s+operacionais?\b/i },
  { canonical: 'Programação Web', pattern: /\bprogramacao\s+(?:avancada\s+para\s+internet|web)\b/i },
  { canonical: 'Redes de Computadores', pattern: /\bredes(?:\s+de\s+computadores)?\b/i },
  { canonical: 'Interface Homem-Máquina', pattern: /\b(?:ihm|interface\s+homem[- ]maquina)\b/i },
  { canonical: 'Inteligência Artificial', pattern: /\b(?:inteligencia\s+artificial|ia)\b/i },
  { canonical: 'Cálculo', pattern: /\bcalculo(?:\s+[123i]+)?\b/i },
  { canonical: 'Algoritmos', pattern: /\balgoritmos?\b/i },
  { canonical: 'Matemática', pattern: /\bmatematica(?:\s+discreta)?\b/i },
  { canonical: 'Estatística', pattern: /\bestatistica\b/i },
  { canonical: 'Física', pattern: /\bfisica\b/i },
  { canonical: 'Lógica', pattern: /\blogica\b/i },
];

const SUBJECT_STOP_PATTERN =
  /\s+(?:(?:para|pra|na|no|ate|at[eé])\s+(?:amanh[aã]|hoje|depois|segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|domingo|pr[oó]xim[ao]|dia\s+\d|\d{1,2}\/\d{1,2})|amanh[aã]|hoje|depois|segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|domingo|pr[oó]xim[ao]|na\s+pr[oó]xima|para\s+entregar|entregar|entrega|dia\s+\d|em\s+\d|valendo|vale|nota|peso|em\s+grupo|individual|p[aá]ginas?|cap[ií]tulo|no\s+moodle|\d{1,2}\/\d{1,2}|$)/i;

const NON_SUBJECT_REPLY_PATTERN =
  /^(?:oi|ola|bom dia|boa tarde|boa noite|tudo bem|obrigado|valeu|sim|nao|ok|hoje|amanha|depois de amanha|(?:segunda|terca|quarta|quinta|sexta)(?:-feira|\s+feira)?|sabado|domingo)$/i;

function formatLocalIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(base: Date, days: number): Date {
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

function titleCasePortuguese(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((word, idx) => {
      if (!word) return word;
      if (/^[A-Z0-9]{2,5}$/.test(word)) return word;
      const lower = word.toLowerCase();
      if (idx > 0 && LOWERCASE_WORDS.has(lower)) {
        return lower;
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

function extractDate(text: string, now: Date): string | null {
  const ascii = stripAccents(text);
  const explicitFull = /\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/.exec(ascii);
  if (explicitFull) {
    const iso = `${explicitFull[3]}-${explicitFull[2].padStart(2, '0')}-${explicitFull[1].padStart(2, '0')}`;
    return isValidCalendarDate(iso) ? iso : null;
  }

  const explicitShort = /\b(\d{1,2})\/(\d{1,2})\b/.exec(ascii);
  if (explicitShort) {
    const day = Number(explicitShort[1]);
    const month = Number(explicitShort[2]);
    let year = now.getFullYear();
    const candidateIso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    if (!isValidCalendarDate(candidateIso)) {
      return null;
    }
    const candidateDate = new Date(year, month - 1, day);
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (candidateDate.getTime() < todayStart.getTime()) {
      year += 1;
    }
    const finalIso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return isValidCalendarDate(finalIso) ? finalIso : null;
  }

  if (/\bdepois\s+de\s+amanha\b/i.test(ascii)) {
    return formatLocalIsoDate(addDays(now, 2));
  }

  if (/\bamanha\b/i.test(ascii)) {
    return formatLocalIsoDate(addDays(now, 1));
  }

  if (/\bhoje\b/i.test(ascii)) {
    return formatLocalIsoDate(addDays(now, 0));
  }

  const isNextWeekHint = /\b(que\s+vem|semana\s+que\s+vem|proxim[ao])\b/i.test(ascii);
  for (const entry of WEEKDAY_MAP) {
    if (entry.pattern.test(ascii)) {
      const todayDow = now.getDay();
      let delta = (entry.day - todayDow + 7) % 7;
      if (delta === 0) {
        delta = 7;
      } else if (isNextWeekHint && delta <= 2) {
        delta += 7;
      }
      return formatLocalIsoDate(addDays(now, delta));
    }
  }

  return null;
}

function extractScore(text: string): number | null {
  const ascii = stripAccents(text);
  const scoreMatch =
    /\b(?:valendo|vale|nota(?:\s+de)?|com\s+nota)\s*:?\s*(\d+(?:[.,]\d+)?)\s*(?:pontos?|pts?)?\b/i.exec(
      ascii,
    ) ?? /\b(\d+(?:[.,]\d+)?)\s*(?:pontos?|pts?)\b/i.exec(ascii);

  if (!scoreMatch) {
    return null;
  }

  const parsed = Number(scoreMatch[1].replace(',', '.'));
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }

  return parsed;
}

function extractType(text: string): { type: TaskType; label: string } | null {
  const ascii = stripAccents(text);
  for (const rule of TYPE_RULES) {
    if (rule.pattern.test(ascii)) {
      return { type: rule.type, label: rule.label };
    }
  }
  return null;
}

function extractSubject(
  text: string,
  options: { allowBareSubject?: boolean; now?: Date } = {},
): string | null {
  const ascii = stripAccents(text);
  for (const subject of KNOWN_SUBJECTS) {
    if (subject.pattern.test(ascii)) {
      return subject.canonical;
    }
  }

  const explicitPreposition =
    /\b(?:prova|avalia[cç][aã]o|trabalho|projeto|relat[oó]rio|apresenta[cç][aã]o|semin[aá]rio|leitura|resumo|exerc[ií]cios?|lista|atividade|mat[eé]ria|disciplina)\s+(?:de|da|do)\s+([a-zA-ZÀ-ÿ0-9][a-zA-ZÀ-ÿ0-9\s-]{1,48})/i.exec(
      text,
    );

  if (explicitPreposition) {
    const candidate = explicitPreposition[1].split(SUBJECT_STOP_PATTERN)[0]?.trim() ?? '';
    const cleaned = candidate
      .replace(/[.,;!?]+$/g, '')
      .replace(/\s+(?:para|pra|na|no|em|de|da|do)$/i, '')
      .trim();
    if (
      cleaned.length >= 2 &&
      !NON_SUBJECT_REPLY_PATTERN.test(stripAccents(cleaned)) &&
      !/^(entregar|entrega|\d+)$/i.test(stripAccents(cleaned))
    ) {
      return titleCasePortuguese(cleaned);
    }
  }

  // Only accept a bare short reply as subject during multi-turn follow-up
  if (!options.allowBareSubject) {
    return null;
  }

  const bareMatch = /^(?:mat[eé]ria\s*:?\s*)?([a-zA-ZÀ-ÿ][a-zA-ZÀ-ÿ\s-]{1,32})$/i.exec(text.trim());
  if (bareMatch) {
    const candidate = bareMatch[1].trim();
    const candidateAscii = stripAccents(candidate);
    const now = options.now ?? new Date();
    if (
      !NON_SUBJECT_REPLY_PATTERN.test(candidateAscii) &&
      !extractDate(candidate, now) &&
      !extractType(candidate)
    ) {
      return titleCasePortuguese(candidate);
    }
  }

  return null;
}

function extractObservations(text: string): string | null {
  const details: string[] = [];

  const patterns = [
    /\bem\s+grupo(?:\s+de\s+\d+(?:\s+pessoas?)?)?\b/i,
    /\bindividual\b/i,
    /\bp[aá]ginas?\s+\d+(?:\s*(?:a|-|at[eé])\s*\d+)?\b/i,
    /\bcap[ií]tulos?\s+\d+(?:\s*(?:a|-|at[eé])\s*\d+)?\b/i,
    /\bpeso\s+\d+(?:[.,]\d+)?(?:\s+na\s+m[eé]dia)?\b/i,
    /\bno\s+(?:moodle|ava|portal|laborat[oó]rio)\b/i,
  ];

  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (match) {
      const value = match[0].trim();
      const formatted = value.charAt(0).toUpperCase() + value.slice(1);
      if (!details.some((item) => item.toLowerCase() === formatted.toLowerCase())) {
        details.push(formatted);
      }
    }
  }

  return details.length > 0 ? details.join('; ') : null;
}

export function extractTaskLocally(
  input: string,
  options: { now?: Date; history?: ConversationTurn[] } = {},
): AiTaskResponse {
  const now = options.now ?? new Date();
  const userHistoryTexts = (options.history ?? [])
    .filter((turn) => turn.role === 'user')
    .map((turn) => turn.text.trim())
    .filter(Boolean);

  const combinedText = [...userHistoryTexts, input.trim()].join(' · ');

  const detectedType = extractType(combinedText);
  let materia = extractSubject(combinedText, { allowBareSubject: false, now });
  if (!materia && detectedType && userHistoryTexts.length > 0) {
    const followUpCandidates = [input, ...userHistoryTexts.slice(1).reverse()];
    for (const candidate of followUpCandidates) {
      const found = extractSubject(candidate, { allowBareSubject: true, now });
      if (found) {
        materia = found;
        break;
      }
    }
  }
  const dataEntrega = extractDate(combinedText, now);
  const nota = extractScore(combinedText);
  const observacoes = extractObservations(combinedText);

  const hasAcademicSignal = Boolean(detectedType || materia || dataEntrega || nota !== null);
  if (!hasAcademicSignal) {
    return {
      sucesso: false,
      titulo: null,
      materia: null,
      tipo: null,
      data_entrega: null,
      observacoes: null,
      nota: null,
      retorno:
        'Eu organizo atividades da faculdade (provas, trabalhos, listas). Envie algo como "Prova de Cálculo amanhã valendo 15 pontos" ou digite *comandos*.',
    };
  }

  const resolvedType: TaskType = detectedType?.type ?? 'outro';
  const typeLabel = detectedType?.label ?? 'Atividade';
  const titulo = materia ? titleCasePortuguese(`${typeLabel} de ${materia}`) : typeLabel;

  if (!materia && !dataEntrega) {
    return {
      sucesso: false,
      titulo,
      materia: null,
      tipo: resolvedType,
      data_entrega: null,
      observacoes,
      nota,
      retorno: `Anotei "${titulo}". Qual é a matéria e a data de entrega?`,
    };
  }

  if (!materia) {
    return {
      sucesso: false,
      titulo,
      materia: null,
      tipo: resolvedType,
      data_entrega: dataEntrega,
      observacoes,
      nota,
      retorno: `Qual é a matéria dessa atividade (${typeLabel.toLowerCase()})?`,
    };
  }

  if (!dataEntrega) {
    return {
      sucesso: false,
      titulo,
      materia,
      tipo: resolvedType,
      data_entrega: null,
      observacoes,
      nota,
      retorno: `Qual é a data de entrega para "${titulo}"? (ex.: amanhã, sexta-feira ou 20/12)`,
    };
  }

  return {
    sucesso: true,
    titulo,
    materia,
    tipo: resolvedType,
    data_entrega: dataEntrega,
    observacoes,
    nota,
    retorno: null,
  };
}
