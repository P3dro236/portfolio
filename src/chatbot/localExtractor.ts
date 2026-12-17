import type { Locale } from '../i18n/locale';
import { isValidCalendarDate } from './formatter';
import type { AiTaskResponse, ConversationTurn, TaskType } from './types';

const LOWERCASE_WORDS = new Set([
  'de',
  'da',
  'do',
  'das',
  'dos',
  'e',
  'em',
  'para',
  'com',
  'na',
  'no',
  'of',
  'and',
  'in',
  'for',
  'to',
  'on',
  'the',
]);

function stripAccents(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

const TYPE_RULES: { type: TaskType; labels: Record<Locale, string>; pattern: RegExp }[] = [
  {
    type: 'prova',
    labels: { pt: 'Prova', en: 'Exam' },
    pattern: /\b(prova|avaliacao|exame|p[123]|simulado|exam|test|midterm|quiz|final)\b/i,
  },
  {
    type: 'trabalho',
    labels: { pt: 'Trabalho', en: 'Assignment' },
    pattern: /\b(trabalho|projeto|relatorio|artigo|tcc|assignment|project|report|paper|essay|homework)\b/i,
  },
  {
    type: 'apresentacao',
    labels: { pt: 'Apresentação', en: 'Presentation' },
    pattern: /\b(apresentacao|seminario|pitch|slides?|presentation|seminar)\b/i,
  },
  {
    type: 'leitura',
    labels: { pt: 'Leitura', en: 'Reading' },
    pattern: /\b(leitura|ler|resumo|fichamento|capitulo|reading|read|summary|chapter)\b/i,
  },
  {
    type: 'exercicio',
    labels: { pt: 'Exercício', en: 'Exercise' },
    pattern: /\b(exercicios?|lista|atividade pratica|questoes|exercises?|worksheet|problem\s+set|practice|lab)\b/i,
  },
  // Generic "entrega"/"submission" only falls back to "trabalho" if no more specific type matched above
  {
    type: 'trabalho',
    labels: { pt: 'Trabalho', en: 'Assignment' },
    pattern: /\b(entrega|submission)\b/i,
  },
];

const WEEKDAY_MAP: { day: number; pattern: RegExp }[] = [
  { day: 0, pattern: /\b(domingo|sunday)\b/i },
  { day: 1, pattern: /\b(segunda(?:-feira|\s+feira)?|monday)\b/i },
  { day: 2, pattern: /\b(terca(?:-feira|\s+feira)?|tuesday)\b/i },
  { day: 3, pattern: /\b(quarta(?:-feira|\s+feira)?|wednesday)\b/i },
  { day: 4, pattern: /\b(quinta(?:-feira|\s+feira)?|thursday)\b/i },
  { day: 5, pattern: /\b(sexta(?:-feira|\s+feira)?|friday)\b/i },
  { day: 6, pattern: /\b(sabado|saturday)\b/i },
];

const EN_MONTH_MAP: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

const KNOWN_SUBJECTS: { canonical: Record<Locale, string>; pattern: RegExp }[] = [
  {
    canonical: { pt: 'Banco de Dados', en: 'Databases' },
    pattern: /\b(banco\s+de\s+dados|databases?)\b/i,
  },
  {
    canonical: { pt: 'Engenharia de Software', en: 'Software Engineering' },
    pattern: /\b(engenharia\s+de\s+software|software\s+engineering)\b/i,
  },
  {
    canonical: { pt: 'Estruturas de Dados', en: 'Data Structures' },
    pattern: /\b(estruturas?\s+de\s+dados|data\s+structures?)\b/i,
  },
  {
    canonical: { pt: 'Sistemas Operacionais', en: 'Operating Systems' },
    pattern: /\b(sistemas?\s+operacionais?|operating\s+systems?)\b/i,
  },
  {
    canonical: { pt: 'Programação Web', en: 'Web Programming' },
    pattern: /\b(programacao\s+(?:avancada\s+para\s+internet|web)|web\s+(?:programming|development))\b/i,
  },
  {
    canonical: { pt: 'Redes de Computadores', en: 'Computer Networks' },
    pattern: /\b(redes(?:\s+de\s+computadores)?|computer\s+networks?|networking)\b/i,
  },
  {
    canonical: { pt: 'Interface Homem-Máquina', en: 'Human-Computer Interaction' },
    pattern: /\b(?:ihm|interface\s+homem[- ]maquina|hci|human[- ]computer\s+interaction)\b/i,
  },
  {
    canonical: { pt: 'Inteligência Artificial', en: 'Artificial Intelligence' },
    pattern: /\b(?:inteligencia\s+artificial|artificial\s+intelligence|\bia\b|\bai\b)\b/i,
  },
  {
    canonical: { pt: 'Cálculo', en: 'Calculus' },
    pattern: /\b(calculo|calculus)(?:\s+[123i]+)?\b/i,
  },
  {
    canonical: { pt: 'Algoritmos', en: 'Algorithms' },
    pattern: /\b(algoritmos?|algorithms?)\b/i,
  },
  {
    canonical: { pt: 'Matemática', en: 'Mathematics' },
    pattern: /\b(matematica(?:\s+discreta)?|discrete\s+math(?:ematics)?|mathematics|math)\b/i,
  },
  {
    canonical: { pt: 'Estatística', en: 'Statistics' },
    pattern: /\b(estatistica|statistics)\b/i,
  },
  {
    canonical: { pt: 'Física', en: 'Physics' },
    pattern: /\b(fisica|physics)\b/i,
  },
  {
    canonical: { pt: 'Lógica', en: 'Logic' },
    pattern: /\b(logica|logic)\b/i,
  },
];

const EN_MONTH_PATTERN_STR =
  'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?';

const SUBJECT_STOP_PATTERN = new RegExp(
  `\\s+(?:(?:para|pra|na|no|ate|at[eé]|due|by|on|for)\\s+(?:amanh[aã]|hoje|depois|segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|domingo|pr[oó]xim[ao]|dia\\s+\\d|tomorrow|today|monday|tuesday|wednesday|thursday|friday|saturday|sunday|next\\b|(?:${EN_MONTH_PATTERN_STR})\\s+\\d|\\d{1,2}\\/\\d{1,2})|(?:${EN_MONTH_PATTERN_STR})\\s+\\d|amanh[aã]|hoje|depois|segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|domingo|pr[oó]xim[ao]|tomorrow|today|monday|tuesday|wednesday|thursday|friday|saturday|sunday|next\\s+week|na\\s+pr[oó]xima|para\\s+entregar|entregar|entrega|due|dia\\s+\\d|em\\s+\\d|valendo|vale|worth|nota|peso|points?|pts?|score|em\\s+grupo|group\\s+of|in\\s+a\\s+group|individual|p[aá]ginas?|pages?|cap[ií]tulos?|chapters?|no\\s+moodle|on\\s+moodle|\\d{1,2}\\/\\d{1,2}|$)`,
  'i',
);

const NON_SUBJECT_REPLY_PATTERN =
  /^(?:oi|ola|bom dia|boa tarde|boa noite|tudo bem|obrigado|valeu|sim|nao|ok|hi|hello|hey|good morning|good afternoon|good evening|thanks|thank you|yes|no|hoje|amanha|depois de amanha|today|tomorrow|day after tomorrow|(?:segunda|terca|quarta|quinta|sexta)(?:-feira|\s+feira)?|sabado|domingo|monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/i;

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

function titleCaseLabel(raw: string): string {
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

function resolveRolloverYear(month: number, day: number, now: Date): string | null {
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

function extractDate(text: string, now: Date): string | null {
  const ascii = stripAccents(text);

  const explicitIso = /\b(\d{4})-(\d{2})-(\d{2})\b/.exec(ascii);
  if (explicitIso) {
    const iso = `${explicitIso[1]}-${explicitIso[2]}-${explicitIso[3]}`;
    return isValidCalendarDate(iso) ? iso : null;
  }

  const explicitFull = /\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/.exec(ascii);
  if (explicitFull) {
    const iso = `${explicitFull[3]}-${explicitFull[2].padStart(2, '0')}-${explicitFull[1].padStart(2, '0')}`;
    return isValidCalendarDate(iso) ? iso : null;
  }

  const explicitShort = /\b(\d{1,2})\/(\d{1,2})\b/.exec(ascii);
  if (explicitShort) {
    return resolveRolloverYear(Number(explicitShort[2]), Number(explicitShort[1]), now);
  }

  const enMonthDay =
    /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?\b/i.exec(
      ascii,
    );
  if (enMonthDay) {
    const month = EN_MONTH_MAP[enMonthDay[1].toLowerCase()];
    const day = Number(enMonthDay[2]);
    if (month) {
      if (enMonthDay[3]) {
        const iso = `${enMonthDay[3]}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        return isValidCalendarDate(iso) ? iso : null;
      }
      return resolveRolloverYear(month, day, now);
    }
  }

  if (/\b(depois\s+de\s+amanha|day\s+after\s+tomorrow)\b/i.test(ascii)) {
    return formatLocalIsoDate(addDays(now, 2));
  }

  if (/\b(amanha|tomorrow)\b/i.test(ascii)) {
    return formatLocalIsoDate(addDays(now, 1));
  }

  if (/\b(hoje|today)\b/i.test(ascii)) {
    return formatLocalIsoDate(addDays(now, 0));
  }

  const isNextWeekHint = /\b(que\s+vem|semana\s+que\s+vem|proxim[ao]|next\s+week|next\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday))\b/i.test(
    ascii,
  );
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
    /\b(?:valendo|vale|nota(?:\s+de)?|com\s+nota|worth|score|grade)\s*:?\s*(\d+(?:[.,]\d+)?)\s*(?:pontos?|points?|pts?)?\b/i.exec(
      ascii,
    ) ?? /\b(\d+(?:[.,]\d+)?)\s*(?:pontos?|points?|pts?)\b/i.exec(ascii);

  if (!scoreMatch) {
    return null;
  }

  const parsed = Number(scoreMatch[1].replace(',', '.'));
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }

  return parsed;
}

function extractType(
  text: string,
  locale: Locale,
): { type: TaskType; label: string } | null {
  const ascii = stripAccents(text);
  for (const rule of TYPE_RULES) {
    if (rule.pattern.test(ascii)) {
      return { type: rule.type, label: rule.labels[locale] };
    }
  }
  return null;
}

function extractSubject(
  text: string,
  options: { allowBareSubject?: boolean; now?: Date; locale: Locale },
): string | null {
  const ascii = stripAccents(text);
  for (const subject of KNOWN_SUBJECTS) {
    if (subject.pattern.test(ascii)) {
      return subject.canonical[options.locale];
    }
  }

  const explicitPreposition =
    /\b(?:prova|avalia[cç][aã]o|trabalho|projeto|relat[oó]rio|apresenta[cç][aã]o|semin[aá]rio|leitura|resumo|exerc[ií]cios?|lista|atividade|mat[eé]ria|disciplina|exam|test|midterm|quiz|assignment|project|report|paper|essay|homework|presentation|seminar|reading|summary|exercises?|worksheet|lab|course|subject)\s+(?:de|da|do|for|in|on|of)\s+([a-zA-ZÀ-ÿ0-9][a-zA-ZÀ-ÿ0-9\s-]{1,48})/i.exec(
      text,
    );

  if (explicitPreposition) {
    const candidate = explicitPreposition[1].split(SUBJECT_STOP_PATTERN)[0]?.trim() ?? '';
    const cleaned = candidate
      .replace(/[.,;!?]+$/g, '')
      .replace(/\s+(?:para|pra|na|no|em|de|da|do|for|in|on|of|due|by)$/i, '')
      .trim();
    if (
      cleaned.length >= 2 &&
      !NON_SUBJECT_REPLY_PATTERN.test(stripAccents(cleaned)) &&
      !/^(entregar|entrega|due|submission|\d+)$/i.test(stripAccents(cleaned))
    ) {
      return titleCaseLabel(cleaned);
    }
  }

  // English noun-before-type phrasing: e.g. "Chemistry exam tomorrow" or "I have a Chemistry exam tomorrow"
  const leadingSubjectMatch =
    /^([a-zA-ZÀ-ÿ][a-zA-ZÀ-ÿ'\s-]{1,45}?)\s+(?:exam|test|midterm|quiz|assignment|project|report|paper|essay|homework|presentation|seminar|reading|summary|exercises?|worksheet|lab)\b/i.exec(
      text.trim(),
    );
  if (leadingSubjectMatch) {
    const cleaned = leadingSubjectMatch[1]
      .replace(
        /^(?:(?:i\s+have|there\s+is|there's|we\s+have|add|schedule|create|register|remind\s+me(?:\s+about|\s+of)?|log|save|new)\s+)+/i,
        '',
      )
      .replace(/^(?:the|a|an|my|our|this|next|new)\s+/i, '')
      .trim();
    const cleanedAscii = stripAccents(cleaned);
    const now = options.now ?? new Date();
    if (
      cleaned.length >= 2 &&
      !NON_SUBJECT_REPLY_PATTERN.test(cleanedAscii) &&
      !extractDate(cleaned, now) &&
      !extractType(cleaned, options.locale)
    ) {
      return titleCaseLabel(cleaned);
    }
  }

  // Only accept a bare short reply as subject during multi-turn follow-up
  if (!options.allowBareSubject) {
    return null;
  }

  const bareMatch = /^(?:(?:mat[eé]ria|course|subject)\s*:?\s*)?([a-zA-ZÀ-ÿ][a-zA-ZÀ-ÿ\s-]{1,32})$/i.exec(
    text.trim(),
  );
  if (bareMatch) {
    const candidate = bareMatch[1].trim();
    const candidateAscii = stripAccents(candidate);
    const now = options.now ?? new Date();
    if (
      !NON_SUBJECT_REPLY_PATTERN.test(candidateAscii) &&
      !extractDate(candidate, now) &&
      !extractType(candidate, options.locale)
    ) {
      return titleCaseLabel(candidate);
    }
  }

  return null;
}

function extractObservations(text: string): string | null {
  const details: string[] = [];

  const patterns = [
    /\bem\s+grupo(?:\s+de\s+\d+(?:\s+pessoas?)?)?\b/i,
    /\b(?:in\s+a\s+)?(?:group|team)\s+of\s+\d+(?:\s+(?:people|students))?\b/i,
    /\bindividual\b/i,
    /\bp[aá]ginas?\s+\d+(?:\s*(?:a|-|at[eé])\s*\d+)?\b/i,
    /\bpages?\s+\d+(?:\s*(?:to|-)\s*\d+)?\b/i,
    /\bcap[ií]tulos?\s+\d+(?:\s*(?:a|-|at[eé])\s*\d+)?\b/i,
    /\bchapters?\s+\d+(?:\s*(?:to|-)\s*\d+)?\b/i,
    /\bpeso\s+\d+(?:[.,]\d+)?(?:\s+na\s+m[eé]dia)?\b/i,
    /\bweight\s+\d+(?:[.,]\d+)?%?\b/i,
    /\bno\s+(?:moodle|ava|portal|laborat[oó]rio)\b/i,
    /\bon\s+(?:moodle|canvas|lms|portal)\b/i,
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
  options: { now?: Date; history?: ConversationTurn[]; locale?: Locale } = {},
): AiTaskResponse {
  const now = options.now ?? new Date();
  const locale: Locale = options.locale ?? 'pt';
  const userHistoryTexts = (options.history ?? [])
    .filter((turn) => turn.role === 'user')
    .map((turn) => turn.text.trim())
    .filter(Boolean);

  const combinedText = [...userHistoryTexts, input.trim()].join(' · ');

  const detectedType = extractType(combinedText, locale);
  let materia = extractSubject(combinedText, { allowBareSubject: false, now, locale });
  if (!materia && detectedType && userHistoryTexts.length > 0) {
    const followUpCandidates = [input, ...userHistoryTexts.slice(1).reverse()];
    for (const candidate of followUpCandidates) {
      const found = extractSubject(candidate, { allowBareSubject: true, now, locale });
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
        locale === 'en'
          ? 'I track university tasks (exams, assignments, readings). Try sending "Calculus exam tomorrow worth 15 points" or type *commands*.'
          : 'Eu organizo atividades da faculdade (provas, trabalhos, listas). Envie algo como "Prova de Cálculo amanhã valendo 15 pontos" ou digite *comandos*.',
    };
  }

  const resolvedType: TaskType = detectedType?.type ?? 'outro';
  const typeLabel = detectedType?.label ?? (locale === 'en' ? 'Task' : 'Atividade');
  const titulo = materia
    ? locale === 'en'
      ? titleCaseLabel(`${materia} ${typeLabel}`)
      : titleCaseLabel(`${typeLabel} de ${materia}`)
    : typeLabel;

  if (!materia && !dataEntrega) {
    return {
      sucesso: false,
      titulo,
      materia: null,
      tipo: resolvedType,
      data_entrega: null,
      observacoes,
      nota,
      retorno:
        locale === 'en'
          ? `Got "${titulo}". Which course is it for and when is it due?`
          : `Anotei "${titulo}". Qual é a matéria e a data de entrega?`,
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
      retorno:
        locale === 'en'
          ? `Which course is this ${typeLabel.toLowerCase()} for?`
          : `Qual é a matéria dessa atividade (${typeLabel.toLowerCase()})?`,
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
      retorno:
        locale === 'en'
          ? `When is "${titulo}" due? (e.g. tomorrow, Friday, or Dec 20)`
          : `Qual é a data de entrega para "${titulo}"? (ex.: amanhã, sexta-feira ou 20/12)`,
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
