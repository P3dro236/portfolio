import { useScrollReveal } from '../hooks/useInteractiveEffects';

const APPROACH_PILLARS = [
  {
    index: '01',
    title: 'Problemas do dia a dia',
    body: 'Um exemplo é o blocoDeNotasVivo, que cerca de 5 colegas passaram a usar para conferir dados antes de lançar no SAP.',
  },
  {
    index: '02',
    title: 'Acessibilidade e testes',
    body: 'Cuido de navegação por teclado, contraste e redução de movimento, e escrevo testes unitários e de ponta a ponta.',
  },
  {
    index: '03',
    title: 'IA com processo',
    body: 'Uso agentes separados para planejar, implementar e revisar, e registro as decisões em Markdown.',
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
              Trabalho com suporte de TI e desenvolvo para a web.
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
