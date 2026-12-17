import { useScrollReveal } from '../hooks/useInteractiveEffects';
import { useLocale } from '../i18n/LocaleContext';
import type { Locale } from '../i18n/locale';

const ABOUT_COPY: Record<
  Locale,
  {
    sectionAria: string;
    eyebrow: string;
    heading: string;
    p1Start: string;
    p1Degree: string;
    p1Mid: string;
    p1Role: string;
    p1End: string;
    p2: string;
    pillars: { index: string; title: string; body: string }[];
  }
> = {
  pt: {
    sectionAria: 'Sobre mim',
    eyebrow: '02 · Sobre Mim',
    heading: 'Trabalho com suporte de TI e desenvolvo para a web.',
    p1Start: 'Estudo ',
    p1Degree: 'Análise e Desenvolvimento de Sistemas na Uniube',
    p1Mid: ' (2º semestre) e atuo como ',
    p1Role: 'Jovem Aprendiz em Help Desk / Suporte de TI',
    p1End:
      ' em Uberaba, MG. Minha base une prática diária com hardware, ambiente Windows e atendimento técnico ao desenvolvimento de aplicações web modernas.',
    p2: 'Desenvolvo interfaces com JavaScript (ES6+), HTML5, CSS3, Tailwind CSS, Bootstrap 5 e React (Vite), com experiência prática em Node.js, Express, APIs REST, PostgreSQL, deploy em Vercel e administração de VPS Linux via SSH — além de inglês avançado (C1) para leitura técnica e comunicação.',
    pillars: [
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
    ],
  },
  en: {
    sectionAria: 'About me',
    eyebrow: '02 · About Me',
    heading: 'I work in IT support and build for the web.',
    p1Start: 'I study ',
    p1Degree: 'Systems Analysis and Development at Uniube',
    p1Mid: ' (2nd semester) and work as an ',
    p1Role: 'IT Support / Help Desk Apprentice',
    p1End:
      ' in Uberaba, Brazil. My background combines daily hands-on work with hardware, Windows environments, and technical support with building modern web applications.',
    p2: 'I build interfaces with JavaScript (ES6+), HTML5, CSS3, Tailwind CSS, Bootstrap 5, and React (Vite), alongside practical experience with Node.js, Express, REST APIs, PostgreSQL, Vercel deployments, and Linux VPS administration over SSH — with advanced English (C1) for technical reading and day-to-day communication.',
    pillars: [
      {
        index: '01',
        title: 'Day-to-day problems',
        body: 'One example is Bloco de Notas Vivo, adopted by around 5 coworkers to validate customer and device data before entering it into SAP.',
      },
      {
        index: '02',
        title: 'Accessibility and testing',
        body: 'I pay attention to keyboard navigation, contrast, and reduced motion, and write unit and end-to-end tests.',
      },
      {
        index: '03',
        title: 'Structured AI workflows',
        body: 'I use separate agents to plan, implement, and review work, and document decisions in Markdown.',
      },
    ],
  },
};

export function AboutSection() {
  const { locale } = useLocale();
  const copy = ABOUT_COPY[locale];
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  return (
    <section
      id="sobre"
      ref={ref}
      aria-label={copy.sectionAria}
      className={`reveal-section scroll-mt-16 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-[1320px] px-4 py-20 sm:px-8 sm:py-32">
        <div className="mb-10 font-mono text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
          {copy.eyebrow}
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Asymmetric Editorial Pull-Statement */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl leading-[1.08] font-normal tracking-[-0.02em] text-[var(--text-primary)] sm:text-5xl">
              {copy.heading}
            </h2>
          </div>

          {/* Real Trajectory & Engineering Approach */}
          <div className="space-y-6 lg:col-span-7">
            <p className="text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {copy.p1Start}
              <strong>{copy.p1Degree}</strong>
              {copy.p1Mid}
              <strong>{copy.p1Role}</strong>
              {copy.p1End}
            </p>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {copy.p2}
            </p>

            <div className="reveal-stagger grid grid-cols-1 gap-6 border-t border-[var(--border-hairline)] pt-8 sm:grid-cols-3">
              {copy.pillars.map((pillar) => (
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
