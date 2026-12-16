import { useScrollReveal } from '../hooks/useInteractiveEffects';

interface TimelineEntry {
  period: string;
  category: 'Experiência' | 'Formação';
  role: string;
  organization: string;
  location: string;
  summary: string;
  highlights: string[];
}

const ENTRIES: TimelineEntry[] = [
  {
    period: '10/2026 – Atual',
    category: 'Experiência',
    role: 'Jovem Aprendiz — Help Desk / Suporte de TI',
    organization: 'Uniube – Universidade de Uberaba',
    location: 'Uberaba, MG',
    summary:
      'Atuação em equipe no atendimento de chamados de TI pelo sistema interno, sustentando a infraestrutura de laboratórios e estações de trabalho.',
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
      'Referência técnica da loja na operação do SAP, além de desenvolver software interno para resolver gargalos de validação da equipe.',
    highlights: [
      'Desenvolveu o app desktop Bloco de Notas Vivo (Electron + JS + ViaCEP) adotado por ~5 colegas e mantido após a saída',
      'Superou metas sazonais com R$ 170 mil em celulares diante da meta de R$ 100 mil (+70%) e conduziu atendimentos em inglês',
    ],
  },
  {
    period: '09/2023 – 08/2024',
    category: 'Experiência',
    role: 'Vendedor (CLT)',
    organization: 'World Tennis Classic',
    location: 'Uberaba, MG',
    summary:
      'Vendas consultivas em equipe com operação de sistema próprio de PDV e controle de estoque.',
    highlights: [
      'Freelances em 12/2024 e 12/2025, alcançando R$ 100 mil sobre meta de R$ 80 mil em dezembro de 2024 (+25%)',
    ],
  },
];

export function ExperienceSection() {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  return (
    <section
      id="experiencia"
      ref={ref}
      aria-label="Experiência profissional e formação"
      className={`reveal-section scroll-mt-16 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-[1320px] px-4 py-20 sm:px-8 sm:py-32">
        <div className="mb-14 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
            06 · Experiência e Formação
          </p>
          <h2 className="font-display mt-3 text-3xl leading-[1.08] font-normal tracking-[-0.02em] text-[var(--text-primary)] sm:text-5xl">
            Trajetória construída entre{' '}
            <em className="text-[var(--accent-editorial)] italic">suporte</em>, produto e estudo
            contínuo.
          </h2>
        </div>

        <ol className="reveal-stagger divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
          {ENTRIES.map((entry) => (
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
                      <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--accent-editorial)]" />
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
