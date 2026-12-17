import { useEffect, useRef, useState } from 'react';
import { useMagneticButton, useScrollReveal } from '../hooks/useInteractiveEffects';
import { useLocale } from '../i18n/LocaleContext';
import type { Locale } from '../i18n/locale';
import { BrandMark } from './Icons';

const CONTACT_EMAIL = 'contato@p3dro236.dev';

const CONTACT_COPY: Record<
  Locale,
  {
    sectionAria: string;
    eyebrow: string;
    headingLead: string;
    headingAccent: string;
    headingTail: string;
    body: string;
    copyAria: string;
    copyLabel: string;
    copiedLabel: string;
    sourceCode: string;
    footerLocation: string;
    footerStack: string;
  }
> = {
  pt: {
    sectionAria: 'Contato',
    eyebrow: '07 · Contato',
    headingLead: 'Vamos ',
    headingAccent: 'conversar',
    headingTail: '?',
    body: 'Estou aberto a oportunidades de estágio ou posição júnior em desenvolvimento front-end e web, além de conversas técnicas sobre arquitetura de interfaces e engenharia assistida por IA.',
    copyAria: `Copiar e-mail ${CONTACT_EMAIL}`,
    copyLabel: 'Copiar e-mail',
    copiedLabel: 'E-mail copiado!',
    sourceCode: 'Código-fonte deste portfólio',
    footerLocation: 'Pedro Henrique Gonçalves · Uberaba, MG',
    footerStack: 'React 19 · TypeScript · Tailwind CSS v4 · Simulação local sem IA real',
  },
  en: {
    sectionAria: 'Contact',
    eyebrow: '07 · Contact',
    headingLead: "Let's ",
    headingAccent: 'talk',
    headingTail: '?',
    body: "I'm open to international or local internships and junior roles in front-end and web development, as well as technical conversations about interface architecture and AI-assisted engineering.",
    copyAria: `Copy email ${CONTACT_EMAIL}`,
    copyLabel: 'Copy email',
    copiedLabel: 'Email copied!',
    sourceCode: 'Source code for this portfolio',
    footerLocation: 'Pedro Henrique Gonçalves · Uberaba, Brazil',
    footerStack: 'React 19 · TypeScript · Tailwind CSS v4 · Local simulation, no real AI',
  },
};

export function ContactSection() {
  const { locale } = useLocale();
  const copy = CONTACT_COPY[locale];
  const { ref, isVisible } = useScrollReveal<HTMLElement>();
  const emailMagnetic = useMagneticButton<HTMLAnchorElement>(4);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    if (!navigator.clipboard?.writeText) {
      setCopied(false);
      return;
    }

    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch {
      // Fallback silencioso caso o navegador bloqueie clipboard em contexto não seguro
      setCopied(false);
    }
  };

  return (
    <section
      id="contato"
      ref={ref}
      aria-label={copy.sectionAria}
      className={`reveal-section scroll-mt-16 bg-[var(--bg-paper)] text-[var(--ink-paper)] ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-[1320px] px-4 py-20 sm:px-8 sm:py-32">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#5c5950]">
          {copy.eyebrow}
        </p>

        <h2 className="font-display mt-4 max-w-4xl text-[clamp(2.5rem,6.5vw,5.25rem)] leading-[1.0] font-normal tracking-[-0.03em] text-[var(--ink-paper)]">
          {copy.headingLead}
          <em className="text-[var(--accent-editorial-on-paper)] italic">{copy.headingAccent}</em>
          {copy.headingTail}
        </h2>

        <p className="mt-6 max-w-xl text-base leading-relaxed text-[#46443d] sm:text-lg">
          {copy.body}
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <a
            ref={emailMagnetic.ref}
            onPointerEnter={emailMagnetic.handlePointerEnter}
            onPointerMove={emailMagnetic.handlePointerMove}
            onPointerLeave={emailMagnetic.handlePointerLeave}
            href={`mailto:${CONTACT_EMAIL}`}
            className="inline-flex min-h-[48px] items-center rounded-xl bg-[var(--ink-paper)] px-6 py-3 text-sm font-medium text-[var(--bg-paper)] transition-[transform,opacity] duration-200 ease-out hover:opacity-90 active:scale-[0.97]"
          >
            {CONTACT_EMAIL}
          </a>

          <button
            type="button"
            onClick={handleCopyEmail}
            aria-label={copy.copyAria}
            className="inline-flex min-h-[48px] cursor-pointer items-center rounded-xl border border-[#161614]/25 bg-transparent px-4 py-3 text-sm font-medium text-[var(--ink-paper)] transition-colors hover:border-[var(--accent-editorial-on-paper)] hover:text-[var(--accent-editorial-on-paper)] active:scale-[0.97]"
          >
            {copied ? copy.copiedLabel : copy.copyLabel}
          </button>
          <span className="sr-only" role="status" aria-live="polite">
            {copied ? copy.copiedLabel : ''}
          </span>

          <a
            href="https://linkedin.com/in/pedrogoncalves-dev"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center rounded-xl border border-[#161614]/25 px-5 py-3 text-sm font-medium text-[var(--ink-paper)] transition-colors hover:border-[var(--accent-editorial-on-paper)] hover:text-[var(--accent-editorial-on-paper)]"
          >
            LinkedIn
          </a>

          <a
            href="https://github.com/P3dro236"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center rounded-xl border border-[#161614]/25 px-5 py-3 text-sm font-medium text-[var(--ink-paper)] transition-colors hover:border-[var(--accent-editorial-on-paper)] hover:text-[var(--accent-editorial-on-paper)]"
          >
            GitHub (@P3dro236)
          </a>

          <a
            href="https://github.com/P3dro236/portfolio"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center px-3 py-2 text-sm font-medium text-[#46443d] underline decoration-[#161614]/30 underline-offset-4 hover:text-[var(--accent-editorial-on-paper)]"
          >
            {copy.sourceCode}
          </a>
        </div>

        <div className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-[#161614]/15 pt-6 text-xs text-[#5c5950]">
          <span className="inline-flex items-center gap-2.5">
            <BrandMark tone="light" data-testid="footer-brand-mark" className="h-5 w-5 shrink-0" />
            <span>{copy.footerLocation}</span>
          </span>
          <span>{copy.footerStack}</span>
        </div>
      </div>
    </section>
  );
}
