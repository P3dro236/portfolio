import { useState } from 'react';
import type { ViewportMode } from '../../simulation/types';
import { CloseIcon, MenuIcon } from '../Icons';
import { ArchitectureCardPlate, ArchitectureHeroPlate } from './ArchitectureMedia';

interface AtelierKovaSiteProps {
  htmlStep: number;
  cssStep: number;
  viewportMode: ViewportMode;
  mobileMenuFixed: boolean;
}

const PROJECTS = [
  {
    id: 'monolito',
    title: 'Residência Monólito',
    location: 'Campos do Jordão · 2025',
    variant: 'concrete' as const,
    caption: 'Concreto aparente e balanço estrutural de 9 metros.',
  },
  {
    id: 'patio',
    title: 'Casa Pátio Travertino',
    location: 'Jardins, São Paulo · 2024',
    variant: 'courtyard' as const,
    caption: 'Pátio interno iluminado com pedra natural e brises.',
  },
  {
    id: 'galeria',
    title: 'Galeria Luz & Madeira',
    location: 'Belo Horizonte · 2024',
    variant: 'gallery' as const,
    caption: 'Cobertura zenital filtrando luz norte contínua.',
  },
];

export function AtelierKovaSite({
  htmlStep,
  cssStep,
  viewportMode,
  mobileMenuFixed,
}: AtelierKovaSiteProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Stage 1: Completely blank white browser canvas
  if (htmlStep === 0) {
    return (
      <div
        data-testid="simulated-site-blank"
        className="min-h-[420px] bg-white"
        aria-label="Página em branco"
      />
    );
  }

  const cssClasses = [
    'raw-html-preview',
    cssStep >= 1 ? 'css-typography' : '',
    cssStep >= 2 ? 'css-colors' : '',
    cssStep >= 3 ? 'css-spacing' : '',
    cssStep >= 4 ? 'css-layout' : '',
    cssStep >= 5 ? 'css-backgrounds' : '',
    cssStep >= 6 ? 'css-images' : '',
    cssStep >= 7 ? 'css-buttons' : '',
    cssStep >= 8 ? 'css-polish' : '',
    viewportMode === 'mobile' ? 'kova-viewport-mobile' : '',
    viewportMode === 'mobile' && !mobileMenuFixed ? 'kova-nav-bug' : '',
    mobileMenuFixed ? 'kova-menu-fixed' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const isMobileFixed = viewportMode === 'mobile' && mobileMenuFixed;

  return (
    <div data-testid="simulated-site-content" className={cssClasses}>
      {/* HTML 2/6: Header */}
      {htmlStep >= 2 && (
        <header className="kova-header">
          <div className="kova-container kova-header-inner">
            <div>
              <strong>ATELIER KOVA</strong>
              {cssStep === 0 && <span className="ml-2 text-xs">[header]</span>}
            </div>

            {/* HTML 3/6: Navigation */}
            {htmlStep >= 3 && (
              <nav aria-label="Navegação Atelier Kova">
                {mobileMenuFixed && (
                  <div className="kova-mobile-toggle">
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen((prev) => !prev)}
                      aria-expanded={mobileMenuOpen}
                      aria-label="Alternar menu móvel"
                      style={{ minHeight: '44px', minWidth: '44px' }}
                      className="inline-flex items-center justify-center gap-1.5 border border-[#1a1a18] bg-transparent px-3 text-xs uppercase tracking-wider text-[#1a1a18]"
                    >
                      {mobileMenuOpen ? (
                        <CloseIcon className="h-4 w-4" />
                      ) : (
                        <MenuIcon className="h-4 w-4" />
                      )}
                      <span>Menu</span>
                    </button>
                  </div>
                )}

                {!isMobileFixed && (
                  <ul className="kova-nav-list">
                    <li>
                      <a href="#projetos" className="kova-nav-link" onClick={(e) => e.preventDefault()}>
                        Projetos
                      </a>
                    </li>
                    <li>
                      <a href="#estudio" className="kova-nav-link" onClick={(e) => e.preventDefault()}>
                        Estúdio
                      </a>
                    </li>
                    <li>
                      <a href="#processo" className="kova-nav-link" onClick={(e) => e.preventDefault()}>
                        Processo
                      </a>
                    </li>
                    <li>
                      <a href="#contato" className="kova-nav-link" onClick={(e) => e.preventDefault()}>
                        Contato
                      </a>
                    </li>
                  </ul>
                )}
              </nav>
            )}
          </div>

          {mobileMenuFixed && mobileMenuOpen && (
            <div className="kova-mobile-drawer kova-container border-t border-[#e2ddd3] py-3">
              <ul className="flex flex-col gap-1 text-xs uppercase tracking-wider">
                <li>
                  <a
                    href="#projetos"
                    className="inline-flex min-h-[44px] w-full items-center"
                    onClick={(e) => e.preventDefault()}
                  >
                    Projetos
                  </a>
                </li>
                <li>
                  <a
                    href="#estudio"
                    className="inline-flex min-h-[44px] w-full items-center"
                    onClick={(e) => e.preventDefault()}
                  >
                    Estúdio
                  </a>
                </li>
                <li>
                  <a
                    href="#processo"
                    className="inline-flex min-h-[44px] w-full items-center"
                    onClick={(e) => e.preventDefault()}
                  >
                    Processo
                  </a>
                </li>
                <li>
                  <a
                    href="#contato"
                    className="inline-flex min-h-[44px] w-full items-center"
                    onClick={(e) => e.preventDefault()}
                  >
                    Contato
                  </a>
                </li>
              </ul>
            </div>
          )}
        </header>
      )}

      {/* HTML 4/6: Hero Section */}
      {htmlStep >= 4 && (
        <section className="kova-section kova-hero">
          <div className="kova-container kova-hero-grid">
            <div>
              <p className="kova-eyebrow">Arquitetura Contemporânea · São Paulo</p>
              <h1>Espaços desenhados pela luz, matéria e silêncio.</h1>
              <p className="kova-muted">
                Projetamos residências e pavilhões culturais onde concreto aparente, pedra natural
                e proporção rigorosa criam permanência.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className="kova-btn-primary">
                  Explorar obras
                </button>
                <button type="button" className="kova-btn-secondary">
                  Agendar visita
                </button>
              </div>
            </div>

            <div className="kova-media-slot">
              <div className="kova-media-placeholder-text">
                [img: Estudo volumétrico — Pavilhão de Concreto Kova]
              </div>
              <ArchitectureHeroPlate />
            </div>
          </div>
        </section>
      )}

      {/* HTML 5/6: Content Sections (Projects & Studio Metrics) */}
      {htmlStep >= 5 && (
        <>
          <section className="kova-section kova-band-alt">
            <div className="kova-container">
              <p className="kova-eyebrow">Obras Recentes</p>
              <h2>Projetos Selecionados</h2>

              <div className="kova-projects-grid mt-4">
                {PROJECTS.map((project) => (
                  <article key={project.id} className="kova-card">
                    <div className="kova-media-slot mb-2">
                      <div className="kova-media-placeholder-text">[img: {project.title}]</div>
                      <ArchitectureCardPlate variant={project.variant} />
                    </div>
                    <h3>{project.title}</h3>
                    <p className="kova-muted tabular-nums text-xs">{project.location}</p>
                    <p className="text-xs">{project.caption}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="kova-section">
            <div className="kova-container">
              <p className="kova-eyebrow">O Estúdio</p>
              <h2>Precisão construtiva do conceito à entrega</h2>
              <div className="kova-metrics-grid mt-4">
                <div className="kova-card">
                  <strong className="tabular-nums text-lg">38.400 m²</strong>
                  <p className="kova-muted text-xs">Área construída desde 2016</p>
                </div>
                <div className="kova-card">
                  <strong className="tabular-nums text-lg">14 Prêmios</strong>
                  <p className="kova-muted text-xs">Reconhecimentos nacionais e sul-americanos</p>
                </div>
                <div className="kova-card">
                  <strong className="tabular-nums text-lg">100% BIM</strong>
                  <p className="kova-muted text-xs">Compatibilização estrutural integrada</p>
                </div>
              </div>
            </div>
          </section>

          <section className="kova-section kova-band-alt">
            <div className="kova-container">
              <p className="kova-eyebrow">Serviços</p>
              <h2>Escopo multidisciplinar</h2>
              <div className="kova-projects-grid mt-4">
                <div className="kova-card">
                  <h3>Arquitetura Residencial</h3>
                  <p className="kova-muted text-xs">
                    Estudos preliminares, projeto executivo e acompanhamento de obra.
                  </p>
                </div>
                <div className="kova-card">
                  <h3>Design de Interiores</h3>
                  <p className="kova-muted text-xs">
                    Marcenaria autoral, iluminação arquitetônica e curadoria de materiais.
                  </p>
                </div>
                <div className="kova-card">
                  <h3>Coordenação BIM</h3>
                  <p className="kova-muted text-xs">
                    Compatibilização estrutural e de instalações com rastreabilidade.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="kova-section">
            <div className="kova-container flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="kova-eyebrow">Contato</p>
                <h2>Iniciar conversa sobre seu projeto</h2>
                <p className="kova-muted text-xs">
                  Atendimento presencial em São Paulo e consultoria nacional.
                </p>
              </div>
              <button type="button" className="kova-btn-primary">
                Solicitar reunião
              </button>
            </div>
          </section>
        </>
      )}

      {/* HTML 6/6: Footer */}
      {htmlStep >= 6 && (
        <footer className="kova-footer kova-section">
          <div className="kova-container flex flex-wrap items-center justify-between gap-4 text-xs">
            <div>
              <strong>ATELIER KOVA</strong>
              <p className="kova-muted tabular-nums">Rua Harmonia, 412 · Vila Madalena, São Paulo</p>
            </div>
            <div className="kova-muted tabular-nums">contato@atelierkova.local · © 2026</div>
          </div>
        </footer>
      )}

      {htmlStep === 1 && (
        <p className="text-xs text-neutral-500">
          &lt;main&gt; Documento HTML5 inicializado. Aguardando blocos...
        </p>
      )}
    </div>
  );
}
