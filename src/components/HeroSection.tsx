import { useLocale } from '../i18n/LocaleContext';
import type { Locale } from '../i18n/locale';

const HERO_COPY: Record<
  Locale,
  {
    sectionAria: string;
    headline: string;
    intro: string;
    availability: string;
    exploreProjects: string;
    seeDemo: string;
    shortcutsAria: string;
    contactLink: string;
    productImage: string;
    productAlt: string;
    productCaption: string;
    productLink: string;
    productUrl: string;
  }
> = {
  pt: {
    sectionAria: 'Minha apresentação — Pedro Henrique Gonçalves',
    headline: 'Desenvolvedor front-end júnior. Construo interfaces com React.',
    intro:
      'Estudo Análise e Desenvolvimento de Sistemas na Uniube (2º semestre) e sou Jovem Aprendiz em Suporte de TI. Nos projetos, uso React, Tailwind, Node.js e PostgreSQL.',
    availability:
      'Moro em Uberaba, MG, falo inglês avançado (C1) e procuro estágio ou vaga júnior.',
    exploreProjects: 'Explorar projetos',
    seeDemo: 'Ver a demonstração',
    shortcutsAria: 'Atalhos diretos de contato e perfis',
    contactLink: 'Contato / E-mail',
    productImage: '/previews/mg-control-palco-pt.webp',
    productAlt:
      'Tela de palco do MG Control: preset 1A Clean Ambient ativo, dez blocos de efeito, volume master em 72% e os quatro presets do banco 1.',
    productCaption: 'MG Control, o app que criei para controlar a pedaleira NUX MG-300.',
    productLink: 'Testar o simulador',
    productUrl: 'https://tonebase.tech/pt/#demo',
  },
  en: {
    sectionAria: 'Introduction — Pedro Henrique Gonçalves',
    headline: 'Junior front-end developer. I build interfaces with React.',
    intro:
      'I study Systems Analysis and Development at Uniube (2nd semester) and work as an IT Support Apprentice. Across my projects, I use React, Tailwind CSS, Node.js, and PostgreSQL.',
    availability:
      'I live in Uberaba, Brazil, speak advanced English (C1), and am looking for an internship or junior role.',
    exploreProjects: 'Explore projects',
    seeDemo: 'See the demo',
    shortcutsAria: 'Direct contact and profile links',
    contactLink: 'Contact / Email',
    productImage: '/previews/mg-control-palco-en.webp',
    productAlt:
      'MG Control stage screen: preset 1A Clean Ambient active, ten effect blocks, master volume at 72%, and the four presets in bank 1.',
    productCaption: 'MG Control, the app I built to control the NUX MG-300 guitar pedal.',
    productLink: 'Try the simulator',
    productUrl: 'https://tonebase.tech/en/#demo',
  },
};

const SHORTCUT_CLASS =
  'inline-flex min-h-[44px] items-center underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)]';

export function HeroSection() {
  const { locale } = useLocale();
  const copy = HERO_COPY[locale];

  return (
    <section
      id="inicio"
      aria-label={copy.sectionAria}
      className="scroll-mt-16 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
    >
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-14 px-4 py-14 sm:px-8 sm:py-20 lg:min-h-[84vh] lg:grid-cols-12 lg:gap-12 lg:py-14">
        <div className="lg:col-span-7">
          <h1 className="font-display text-[clamp(2.25rem,4.7vw,4.25rem)] leading-[1.06] text-[var(--text-primary)]">
            {copy.headline}
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            {copy.intro}
          </p>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            {copy.availability}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#projetos"
              className="inline-flex min-h-[46px] items-center rounded-md bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[#0e0f0e] transition-[transform,opacity] duration-200 ease-out hover:opacity-90 active:scale-[0.97]"
            >
              {copy.exploreProjects}
            </a>
            <a
              href="#demo-stage"
              className="inline-flex min-h-[46px] items-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-[border-color,transform] duration-200 ease-out hover:border-[var(--accent)] active:scale-[0.97]"
            >
              {copy.seeDemo}
            </a>
          </div>

          <nav
            aria-label={copy.shortcutsAria}
            className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--text-secondary)]"
          >
            <a
              href="https://github.com/P3dro236"
              target="_blank"
              rel="noopener noreferrer"
              className={SHORTCUT_CLASS}
            >
              GitHub (@P3dro236)
            </a>
            <a
              href="https://linkedin.com/in/pedrogoncalves-dev"
              target="_blank"
              rel="noopener noreferrer"
              className={SHORTCUT_CLASS}
            >
              LinkedIn
            </a>
            <a href="#contato" className={SHORTCUT_CLASS}>
              {copy.contactLink}
            </a>
          </nav>
        </div>

        {/* Real product screen, captured from the public MG Control simulator */}
        <figure className="mx-auto w-full max-w-[400px] lg:col-span-5 lg:mr-0">
          <img
            src={copy.productImage}
            alt={copy.productAlt}
            width={884}
            height={1342}
            fetchPriority="high"
            decoding="async"
            className="h-auto w-full rounded-xl border border-[var(--border-strong)]"
          />
          <figcaption className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
            {copy.productCaption}{' '}
            <a
              href={copy.productUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--text-primary)] underline decoration-[var(--accent)] underline-offset-4 transition-colors hover:text-[var(--accent)]"
            >
              {copy.productLink}
            </a>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
