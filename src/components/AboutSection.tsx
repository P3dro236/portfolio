import { useScrollReveal } from '../hooks/useInteractiveEffects';

const APPROACH_PILLARS = [
  {
    index: '01',
    title: 'Software útil para pessoas reais',
    body: 'Antes de focar em efeitos, construo soluções que resolvem problemas concretos — como o Bloco de Notas Vivo, usado por colegas para validar dados antes do SAP.',
  },
  {
    index: '02',
    title: 'Acessibilidade e validação objetiva',
    body: 'Tratamento sério de teclado, contraste, focus trap, prefers-reduced-motion e testes automatizados (E2E via Chrome DevTools e suítes unitárias).',
  },
  {
    index: '03',
    title: 'Engenharia organizada com IA agêntica',
    body: 'Uso documentação Markdown viva, papéis separados de arquitetura, desenvolvimento e auditoria para manter previsibilidade e clareza técnica.',
  },
];

export function AboutSection() {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  return (
    <section
      id="sobre"
      ref={ref}
      aria-label="Sobre Pedro Henrique Gonçalves"
      className={`reveal-section scroll-mt-16 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-[1320px] px-4 py-20 sm:px-8 sm:py-32">
        <div className="mb-10 font-mono text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
          02 · Sobre Mim
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Asymmetric Editorial Pull-Statement */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl leading-[1.08] font-normal tracking-[-0.02em] text-[var(--text-primary)] sm:text-5xl">
              Da operação prática à arquitetura de{' '}
              <em className="text-[var(--accent-editorial)] italic">interfaces</em> em produção.
            </h2>
          </div>

          {/* Real Trajectory & Engineering Approach */}
          <div className="space-y-6 lg:col-span-7">
            <p className="text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              Estudo <strong>Análise e Desenvolvimento de Sistemas na Uniube</strong> (2º semestre)
              e atuo como <strong>Jovem Aprendiz em Help Desk / Suporte de TI</strong> em Uberaba,
              MG. Minha base une prática diária com hardware, ambiente Windows e atendimento técnico
              ao desenvolvimento de aplicações web modernas.
            </p>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Desenvolvo interfaces com JavaScript (ES6+), HTML5, CSS3, Tailwind CSS, Bootstrap 5 e
              React (Vite), com experiência prática em Node.js, Express, APIs REST, PostgreSQL,
              deploy em Vercel e administração de VPS Linux via SSH — além de inglês avançado (C1)
              para leitura técnica e comunicação.
            </p>

            <div className="reveal-stagger grid grid-cols-1 gap-6 border-t border-[var(--border-hairline)] pt-8 sm:grid-cols-3">
              {APPROACH_PILLARS.map((pillar) => (
                <div key={pillar.index}>
                  <span className="tabular-nums font-mono text-xs text-[var(--accent-editorial)]">
                    {pillar.index}
                  </span>
                  <h3 className="mt-2 text-sm font-semibold text-[var(--text-primary)]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {pillar.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
