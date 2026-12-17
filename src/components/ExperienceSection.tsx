import { useScrollReveal } from '../hooks/useInteractiveEffects';
import { useLocale } from '../i18n/LocaleContext';
import type { Locale } from '../i18n/locale';

interface TimelineEntry {
  period: string;
  category: string;
  role: string;
  organization: string;
  location: string;
  summary: string;
  highlights: string[];
}

const EXPERIENCE_COPY: Record<
  Locale,
  {
    sectionAria: string;
    eyebrow: string;
    heading: string;
    entries: TimelineEntry[];
  }
> = {
  pt: {
    sectionAria: 'Experiência profissional e formação',
    eyebrow: '06 · Experiência e Formação',
    heading: 'Experiência e formação.',
    entries: [
      {
        period: '10/2026 – Atual',
        category: 'Experiência',
        role: 'Jovem Aprendiz — Help Desk / Suporte de TI',
        organization: 'Uniube – Universidade de Uberaba',
        location: 'Uberaba, MG',
        summary:
          'Atuo em equipe no atendimento de chamados de TI pelo sistema interno, sustentando a infraestrutura de laboratórios e estações de trabalho.',
        highlights: [
          'Montagem e limpeza preventiva de computadores',
          'Configuração de ambiente Windows e apoio básico em switches',
        ],
      },
      {
        period: '02/2026 – 06/2028',
        category: 'Formação',
        role: 'Tecnólogo em Análise e Desenvolvimento de Sistemas (ADS)',
        organization: 'Uniube – Universidade de Uberaba',
        location: '2º semestre · Presencial (Noturno)',
        summary:
          'Curso superior com carga horária plena de 2.505 horas cobrindo algoritmos, estruturas de dados, engenharia de software, banco de dados, interface homem-máquina e programação avançada para internet.',
        highlights: [
          'Aplicação prática em projetos web, APIs REST e bancos relacionais',
          'Inglês avançado (C1) para leitura técnica, escuta e conversação',
        ],
      },
      {
        period: '02/2025 – 04/2026',
        category: 'Experiência',
        role: 'Consultor de Vendas (CLT)',
        organization: 'Vivo (Revendedor Autorizado CenterCell)',
        location: 'Uberaba, MG',
        summary:
          'Fui referência técnica da loja na operação do SAP e desenvolvi software interno para resolver gargalos de validação da equipe.',
        highlights: [
          'Desenvolvi o app desktop Bloco de Notas Vivo (Electron + JS + ViaCEP), adotado por ~5 colegas e mantido após minha saída',
          'Superei metas sazonais com R$ 170 mil em celulares diante da meta de R$ 100 mil (+70%) e conduzi atendimentos em inglês',
        ],
      },
      {
        period: '09/2023 – 08/2024',
        category: 'Experiência',
        role: 'Vendedor (CLT)',
        organization: 'World Tennis Classic',
        location: 'Uberaba, MG',
        summary:
          'Atuei com vendas consultivas em equipe, operando sistema próprio de PDV e controle de estoque.',
        highlights: [
          'Fiz freelances em 12/2024 e 12/2025, alcançando R$ 100 mil sobre meta de R$ 80 mil em dezembro de 2024 (+25%)',
        ],
      },
    ],
  },
  en: {
    sectionAria: 'Professional experience and education',
    eyebrow: '06 · Experience & Education',
    heading: 'Experience and education.',
    entries: [
      {
        period: '10/2026 – Present',
        category: 'Experience',
        role: 'IT Support / Help Desk Apprentice',
        organization: 'Uniube – University of Uberaba',
        location: 'Uberaba, Brazil',
        summary:
          'I work with the IT team handling internal support tickets and maintaining computer labs and workstations.',
        highlights: [
          'PC assembly and preventive hardware maintenance',
          'Windows workstation setup and basic network switch support',
        ],
      },
      {
        period: '02/2026 – 06/2028',
        category: 'Education',
        role: 'Associate Degree in Systems Analysis and Development',
        organization: 'Uniube – University of Uberaba',
        location: '2nd semester · On-campus (Evening)',
        summary:
          'Undergraduate program (2,505 hours) covering algorithms, data structures, software engineering, databases, human-computer interaction, and advanced web programming.',
        highlights: [
          'Hands-on work across web applications, REST APIs, and relational databases',
          'Advanced English (C1) for technical documentation, listening, and conversation',
        ],
      },
      {
        period: '02/2025 – 04/2026',
        category: 'Experience',
        role: 'Sales Consultant',
        organization: 'Vivo (Authorized Dealer CenterCell)',
        location: 'Uberaba, Brazil',
        summary:
          'I served as the store technical reference for SAP operations and built an internal desktop tool to eliminate repetitive data-validation bottlenecks.',
        highlights: [
          'Built the Bloco de Notas Vivo desktop app (Electron + JS + ViaCEP), adopted by ~5 coworkers and kept in use after I left',
          'Exceeded seasonal handset targets with R$ 170k against a R$ 100k goal (+70%) and handled customer support in English',
        ],
      },
      {
        period: '09/2023 – 08/2024',
        category: 'Experience',
        role: 'Sales Associate',
        organization: 'World Tennis Classic',
        location: 'Uberaba, Brazil',
        summary:
          'Worked in consultative retail sales, operating the store POS system and inventory controls.',
        highlights: [
          'Returned for seasonal freelance work in 12/2024 and 12/2025, reaching R$ 100k against an R$ 80k target in December 2024 (+25%)',
        ],
      },
    ],
  },
};

export function ExperienceSection() {
  const { locale } = useLocale();
  const copy = EXPERIENCE_COPY[locale];
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  return (
    <section
      id="experiencia"
      ref={ref}
      aria-label={copy.sectionAria}
      className={`reveal-section scroll-mt-16 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-[1320px] px-4 py-20 sm:px-8 sm:py-32">
        <div className="mb-14 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
            {copy.eyebrow}
          </p>
          <h2 className="font-display mt-3 text-3xl leading-[1.08] font-normal tracking-[-0.02em] text-[var(--text-primary)] sm:text-5xl">
            {copy.heading}
          </h2>
        </div>

        <ol className="reveal-stagger divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
          {copy.entries.map((entry) => (
            <li
              key={`${entry.period}-${entry.role}`}
              className="grid grid-cols-1 gap-4 py-8 lg:grid-cols-12 lg:gap-8"
            >
              <div className="lg:col-span-3">
                <span className="tabular-nums block font-mono text-xs text-[var(--accent-editorial)]">
                  {entry.period}
                </span>
                <span className="mt-1 inline-block rounded-full border border-[var(--border-hairline)] px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  {entry.category}
                </span>
              </div>

              <div className="lg:col-span-9">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg font-semibold text-[var(--text-primary)]">{entry.role}</h3>
                  <span className="text-xs text-[var(--text-muted)]">
                    {entry.organization} · {entry.location}
                  </span>
                </div>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
                  {entry.summary}
                </p>
                <ul className="mt-3 space-y-1.5 text-xs text-[var(--text-secondary)]">
                  {entry.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--accent-editorial)]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
