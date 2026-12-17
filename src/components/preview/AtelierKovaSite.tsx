import { memo, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { ViewportMode } from '../../simulation/types';
import { CloseIcon, MenuIcon } from '../Icons';
import { KOVA_PHOTO_LIST, KovaPhotoFrame } from './ArchitectureMedia';
import type { KovaPhotoId } from './ArchitectureMedia';

interface AtelierKovaSiteProps {
  htmlStep: number;
  cssStep: number;
  viewportMode: ViewportMode;
  mobileMenuFixed: boolean;
}

type ProjectCategory = 'todos' | 'residencial' | 'cultural' | 'interiores';

interface KovaProject {
  id: string;
  code: string;
  title: string;
  location: string;
  categories: Exclude<ProjectCategory, 'todos'>[];
  typologyLabel: string;
  photoId: KovaPhotoId;
  spanClass: 'kova-span-wide' | 'kova-span-narrow';
  summary: string;
  siteContext: string;
  structure: string;
  materials: string;
  daylight: string;
  memorial: string;
}

const NAV_ITEMS = [
  { id: 'kova-projetos', label: 'Projetos' },
  { id: 'kova-estudio', label: 'Estúdio' },
  { id: 'kova-processo', label: 'Processo' },
  { id: 'kova-servicos', label: 'Serviços' },
  { id: 'kova-contato', label: 'Contato' },
] as const;

const FILTER_OPTIONS: { key: ProjectCategory; label: string; count: number }[] = [
  { key: 'todos', label: 'Todos', count: 4 },
  { key: 'residencial', label: 'Residencial', count: 2 },
  { key: 'cultural', label: 'Cultural', count: 2 },
  { key: 'interiores', label: 'Interiores', count: 2 },
];

const PROJECTS: KovaProject[] = [
  {
    id: 'monolito',
    code: '01',
    title: 'Residência Monólito',
    location: 'Serra da Mantiqueira · Estudo Conceitual',
    categories: ['residencial'],
    typologyLabel: 'Residencial',
    photoId: 'monolito',
    spanClass: 'kova-span-wide',
    summary: 'Volume prismático em concreto pigmentado com aberturas pontuais e faixa metálica.',
    siteContext: 'Encosta de declive acentuado orientada ao vale sul',
    structure: 'Paredes portantes em concreto aparente moldado in loco',
    materials: 'Concreto mineral pigmentado, cobre oxidado e vidro baixo-emissivo',
    daylight: 'Óculos zenitais controlando incidência direta do poente',
    memorial:
      'Implantada como um bloco contínuo ancorado na cota superior do terreno, a residência reduz a movimentação de terra e concentra a vida doméstica em torno de um núcleo térmico protegido dos ventos de altitude.',
  },
  {
    id: 'galeria',
    code: '02',
    title: 'Galeria Luz Norte',
    location: 'Belo Horizonte · Estudo Conceitual',
    categories: ['cultural', 'interiores'],
    typologyLabel: 'Cultural · Interiores',
    photoId: 'galeria',
    spanClass: 'kova-span-narrow',
    summary: 'Percurso expositivo com claraboias elípticas, brises de madeira e piso contínuo.',
    siteContext: 'Lote urbano estreito entre empenas cegas no centro',
    structure: 'Laje nervurada protendida com vãos livres de 11 metros',
    materials: 'Alvenaria pintada em cal mineral, freijó maciço e mármore fosco',
    daylight: 'Iluminação zenital difusa calibrada para conservação de acervos',
    memorial:
      'Ante a ausência de vistas laterais, toda a espacialidade volta-se para o plano da cobertura. Brises verticais modulam o som e conduzem o visitante da recepção até o mezanino inferior.',
  },
  {
    id: 'patio',
    code: '03',
    title: 'Casa Pátio Travertino',
    location: 'São Paulo · Estudo Conceitual',
    categories: ['residencial', 'interiores'],
    typologyLabel: 'Residencial · Interiores',
    photoId: 'patio',
    spanClass: 'kova-span-narrow',
    summary: 'Pórtico em concreto e travertino romano aberto para espelho d’água perimetral.',
    siteContext: 'Terreno plano arborizado em bairro residencial consolidado',
    structure: 'Pórticos pré-moldados em concreto e cobertura em abóbada abatida',
    materials: 'Travertino bruto sem resina, concreto escovado e aço patinável',
    daylight: 'Reflexo indireto da água suavizando a sombra da varanda coberta',
    memorial:
      'A planta organiza-se em U ao redor do espelho d’água, funcionando como microclima passivo que resfria a brisa antes da entrada nas áreas de estar e ateliê.',
  },
  {
    id: 'terracota',
    code: '04',
    title: 'Pavilhão Terracota',
    location: 'Brumadinho · Estudo Conceitual',
    categories: ['cultural'],
    typologyLabel: 'Cultural',
    photoId: 'terracota',
    spanClass: 'kova-span-wide',
    summary: 'Planos ortogonais de alvenaria cerâmica estrutural em diálogo com a paisagem aberta.',
    siteContext: 'Clareira arenosa cercada por vegetação nativa de cerrado',
    structure: 'Alvenaria estrutural de tijolo cerâmico maciço sem revestimento',
    materials: 'Tijolo queimado artesanal, vergas de concreto e solo estabilizado',
    daylight: 'Recortes de sombra projetados ao longo do dia sobre o pátio central',
    memorial:
      'Composta por muros independentes que emolduram o horizonte sem fechar o recinto, a intervenção abriga exposições temporárias ao ar livre com manutenção mínima.',
  },
];

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Leitura do Lugar e Implantação',
    detail:
      'Levantamento topográfico, carta solar, regime de ventos e condicionantes legais antes de qualquer traço volumétrico.',
  },
  {
    step: '02',
    title: 'Estudo Volumétrico e Luz',
    detail:
      'Maquetes de massa e cortes esquemáticos para calibrar proporções, sombreamento passivo e relação entre cheios e vazios.',
  },
  {
    step: '03',
    title: 'Projeto Executivo Integrado',
    detail:
      'Compatibilização entre arquitetura, estrutura, instalações e luminotécnica com caderno completo de detalhes construtivos.',
  },
  {
    step: '04',
    title: 'Detalhamento e Obra',
    detail:
      'Acompanhamento técnico de canteiro, aprovação de amostras de concreto, pedra e marcenaria até a entrega das chaves.',
  },
];

const SERVICES = [
  {
    title: 'Arquitetura Residencial',
    scope: 'Estudo preliminar, projeto legal, executivo completo e caderno de detalhamento.',
    deliverable: 'Plantas, cortes, ampliações de áreas molhadas e mapa de esquadrias.',
  },
  {
    title: 'Espaços Culturais e Pavilhões',
    scope: 'Pavilhões expositivos, galerias e equipamentos de uso coletivo de pequeno e médio porte.',
    deliverable: 'Coordenação multidisciplinar, fluxos de público e controle de iluminação natural.',
  },
  {
    title: 'Interiores e Marcenaria Arquitetônica',
    scope: 'Reorganização espacial, marcenaria sob medida, iluminação técnica e curadoria material.',
    deliverable: 'Detalhamento executivo de marcenaria, especificação de pedras e metais.',
  },
];

export const AtelierKovaSite = memo(function AtelierKovaSite({
  htmlStep,
  cssStep,
  viewportMode,
  mobileMenuFixed,
}: AtelierKovaSiteProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const uid = useId();
  const scopedId = (base: string) => `${uid}-${base}`;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('todos');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(PROJECTS[0].id);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactTypology, setContactTypology] = useState('Arquitetura Residencial');
  const [contactMessage, setContactMessage] = useState('');
  const [formFeedback, setFormFeedback] = useState<string | null>(null);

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

  const scrollToLocalSection = (targetId: string) => {
    setMobileMenuOpen(false);
    const root = rootRef.current;
    if (!root) return;
    const target = root.querySelector<HTMLElement>(`[data-kova-section="${targetId}"]`);
    if (!target) return;

    // Scroll only the nearest scrollable ancestor inside SimulatedBrowser so the outer portfolio page stays put.
    let parent = root.parentElement;
    while (parent) {
      const style = window.getComputedStyle(parent);
      const canScroll =
        (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
        parent.scrollHeight > parent.clientHeight;
      if (canScroll) {
        const parentRect = parent.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        const nextTop = parent.scrollTop + (targetRect.top - parentRect.top) - 8;
        parent.scrollTo({ top: Math.max(0, nextTop), behavior: 'smooth' });
        return;
      }
      parent = parent.parentElement;
    }
  };

  const filteredProjects =
    activeCategory === 'todos'
      ? PROJECTS
      : PROJECTS.filter((project) => project.categories.includes(activeCategory));

  const selectedProject =
    PROJECTS.find((project) => project.id === selectedProjectId) ?? PROJECTS[0];

  const handleOpenSpec = (projectId: string) => {
    setSelectedProjectId(projectId);
    scrollToLocalSection('kova-ficha');
  };

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      setFormFeedback('Preencha nome, e-mail e resumo para simular a validação do formulário.');
      return;
    }
    setFormFeedback(
      `Demonstração local: consulta de ${contactName.trim()} (${contactTypology}) validada sem envio externo.`,
    );
  };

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
    <div ref={rootRef} data-testid="simulated-site-content" className={cssClasses}>
      {/* HTML 2/6: Header */}
      {htmlStep >= 2 && (
        <header className="kova-header">
          <div className="kova-container kova-header-inner">
            <div className="kova-brand-wrap">
              <strong>ATELIER KOVA</strong>
              <span className="kova-fictional-badge">Estúdio Fictício</span>
              {cssStep === 0 && <span className="ml-2 text-xs">[header]</span>}
            </div>

            {/* HTML 3/6: Navigation (5 links aligned with PLAN.md & ARCHITECTURE.md) */}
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
                      className="kova-mobile-toggle-btn"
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
                    {NAV_ITEMS.map((item) => (
                      <li key={item.id}>
                        <a
                          href={`#${scopedId(item.id)}`}
                          className="kova-nav-link"
                          onClick={(event) => {
                            event.preventDefault();
                            scrollToLocalSection(item.id);
                          }}
                        >
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </nav>
            )}
          </div>

          {mobileMenuFixed && mobileMenuOpen && (
            <div className="kova-mobile-drawer kova-container">
              <ul className="kova-mobile-drawer-list">
                {NAV_ITEMS.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${scopedId(item.id)}`}
                      className="kova-mobile-drawer-link"
                      onClick={(event) => {
                        event.preventDefault();
                        scrollToLocalSection(item.id);
                      }}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </header>
      )}

      {/* HTML 4/6: Hero Section */}
      {htmlStep >= 4 && (
        <section className="kova-section kova-hero" aria-labelledby={scopedId('kova-hero-title')}>
          <div className="kova-container">
            <div className="kova-hero-media">
              <KovaPhotoFrame photoId="hero" eager />
            </div>

            <div className="kova-hero-copy">
              <div>
                <p className="kova-eyebrow">
                  Arquitetura Contemporânea · São Paulo · Estudo Conceitual Fictício
                </p>
                <h1 id={scopedId('kova-hero-title')}>
                  Espaços desenhados pela luz natural, matéria bruta e rigor construtivo.
                </h1>
              </div>

              <div className="kova-hero-aside">
                <p className="kova-muted">
                  Atelier Kova é um escritório fictício criado para esta demonstração técnica. Os
                  estudos abaixo exploram concreto aparente, pedra natural e proporção silenciosa.
                </p>
                <div className="kova-hero-actions">
                  <button
                    type="button"
                    className="kova-btn-primary"
                    onClick={() => scrollToLocalSection('kova-projetos')}
                  >
                    Ver obras selecionadas
                  </button>
                  <button
                    type="button"
                    className="kova-btn-secondary"
                    onClick={() => scrollToLocalSection('kova-contato')}
                  >
                    Agendar conversa
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* HTML 5/6: Content Sections */}
      {htmlStep >= 5 && (
        <>
          {/* Projetos Selecionados (Asymmetric Editorial Grid + Functional Filters) */}
          <section
            id={scopedId('kova-projetos')}
            data-kova-section="kova-projetos"
            className="kova-section kova-band-alt"
          >
            <div className="kova-container">
              <div className="kova-section-head">
                <div>
                  <p className="kova-eyebrow">Repertório Conceitual</p>
                  <h2>Projetos Selecionados</h2>
                </div>

                <div
                  role="group"
                  aria-label="Filtrar projetos por tipologia"
                  className="kova-filter-group"
                >
                  {FILTER_OPTIONS.map((filter) => {
                    const isActive = activeCategory === filter.key;
                    return (
                      <button
                        key={filter.key}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setActiveCategory(filter.key)}
                        className={`kova-filter-btn tabular-nums ${isActive ? 'is-active' : ''}`}
                      >
                        {filter.label} ({filter.count})
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="kova-projects-grid">
                {filteredProjects.map((project) => {
                  const isSelected = project.id === selectedProject.id;
                  return (
                    <article
                      key={project.id}
                      className={`kova-project-item ${project.spanClass} ${
                        isSelected ? 'is-selected' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleOpenSpec(project.id)}
                        className="kova-project-media-btn"
                        aria-label={`Abrir ficha técnica de ${project.title}`}
                      >
                        <KovaPhotoFrame photoId={project.photoId} />
                      </button>

                      <div className="kova-project-meta">
                        <div className="kova-project-title-row">
                          <span className="kova-project-code tabular-nums">{project.code}</span>
                          <h3>{project.title}</h3>
                        </div>
                        <p className="kova-muted kova-project-location">{project.location}</p>
                        <p className="kova-project-summary">{project.summary}</p>
                        <button
                          type="button"
                          onClick={() => handleOpenSpec(project.id)}
                          className="kova-text-action"
                        >
                          {isSelected ? 'Ficha ativa abaixo' : 'Ver ficha técnica →'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Ficha Técnica Monográfica */}
          <section id={scopedId('kova-ficha')} data-kova-section="kova-ficha" className="kova-section">
            <div className="kova-container">
              <div className="kova-section-head">
                <div>
                  <p className="kova-eyebrow">Ficha Técnica da Obra</p>
                  <h2>
                    {selectedProject.code} · {selectedProject.title}
                  </h2>
                </div>

                <div className="kova-spec-switcher" aria-label="Selecionar ficha técnica">
                  {PROJECTS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={item.id === selectedProject.id}
                      onClick={() => setSelectedProjectId(item.id)}
                      className={`kova-filter-btn tabular-nums ${
                        item.id === selectedProject.id ? 'is-active' : ''
                      }`}
                    >
                      {item.code}
                    </button>
                  ))}
                </div>
              </div>

              <div className="kova-spec-grid">
                <div className="kova-spec-media">
                  <KovaPhotoFrame photoId={selectedProject.photoId} />
                </div>

                <div className="kova-spec-body">
                  <p className="kova-spec-memorial">{selectedProject.memorial}</p>
                  <dl className="kova-spec-dl">
                    <div className="kova-spec-row">
                      <dt>Tipologia</dt>
                      <dd>{selectedProject.typologyLabel}</dd>
                    </div>
                    <div className="kova-spec-row">
                      <dt>Implantação</dt>
                      <dd>{selectedProject.siteContext}</dd>
                    </div>
                    <div className="kova-spec-row">
                      <dt>Sistema estrutural</dt>
                      <dd>{selectedProject.structure}</dd>
                    </div>
                    <div className="kova-spec-row">
                      <dt>Materialidade</dt>
                      <dd>{selectedProject.materials}</dd>
                    </div>
                    <div className="kova-spec-row">
                      <dt>Estratégia lumínica</dt>
                      <dd>{selectedProject.daylight}</dd>
                    </div>
                    <div className="kova-spec-row">
                      <dt>Natureza do registro</dt>
                      <dd>Estudo conceitual fictício (sem cliente real associado)</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </section>

          {/* O Estúdio */}
          <section
            id={scopedId('kova-estudio')}
            data-kova-section="kova-estudio"
            className="kova-section kova-band-alt"
          >
            <div className="kova-container kova-studio-grid">
              <div>
                <KovaPhotoFrame photoId="estudio" />
              </div>

              <div className="kova-studio-copy">
                <p className="kova-eyebrow">O Estúdio</p>
                <h2>Método construtivo antes da forma</h2>
                <p className="kova-muted">
                  A prática do estúdio parte da leitura física do terreno, da exposição solar e da
                  verdade dos materiais. Estruturas aparentes reduzem revestimentos supérfluos e
                  envelhecem com dignidade ao longo das décadas.
                </p>
                <p className="kova-muted">
                  Este ambiente web representa um estudo fictício concebido para demonstrar
                  construção progressiva de interface — não há alegação de obras executadas,
                  prêmios ou carteira comercial real.
                </p>
              </div>
            </div>
          </section>

          {/* Processo em Etapas */}
          <section
            id={scopedId('kova-processo')}
            data-kova-section="kova-processo"
            className="kova-section"
          >
            <div className="kova-container">
              <p className="kova-eyebrow">Processo</p>
              <h2>Quatro etapas do estudo preliminar ao canteiro</h2>

              <ol className="kova-process-list">
                {PROCESS_STEPS.map((item) => (
                  <li key={item.step} className="kova-process-row">
                    <span className="kova-process-num tabular-nums">{item.step}</span>
                    <h3>{item.title}</h3>
                    <p className="kova-muted">{item.detail}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Serviços */}
          <section
            id={scopedId('kova-servicos')}
            data-kova-section="kova-servicos"
            className="kova-section kova-band-alt"
          >
            <div className="kova-container">
              <p className="kova-eyebrow">Serviços</p>
              <h2>Escopo técnico de atuação</h2>

              <div className="kova-services-list">
                {SERVICES.map((service) => (
                  <div key={service.title} className="kova-service-row">
                    <h3>{service.title}</h3>
                    <p className="kova-muted">{service.scope}</p>
                    <p className="kova-service-deliverable">{service.deliverable}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Contato com Formulário Demonstrativo */}
          <section
            id={scopedId('kova-contato')}
            data-kova-section="kova-contato"
            className="kova-section"
          >
            <div className="kova-container kova-contact-grid">
              <div>
                <p className="kova-eyebrow">Contato</p>
                <h2>Iniciar conversa sobre um terreno ou espaço</h2>
                <p className="kova-muted">
                  Atendimento ilustrativo em São Paulo. Este formulário valida os campos localmente
                  para demonstração de acessibilidade e estados de interface, sem envio de dados.
                </p>
                <div className="kova-contact-details">
                  <p>Vila Madalena, São Paulo · Endereço ilustrativo</p>
                  <p>contato@atelier-kova.example</p>
                </div>
              </div>

              <form className="kova-contact-form" onSubmit={handleContactSubmit} noValidate>
                <div className="kova-field">
                  <label htmlFor={scopedId('kova-name')}>Nome completo</label>
                  <input
                    id={scopedId('kova-name')}
                    name="name"
                    type="text"
                    value={contactName}
                    onChange={(event) => setContactName(event.target.value)}
                    placeholder="Seu nome"
                  />
                </div>

                <div className="kova-field">
                  <label htmlFor={scopedId('kova-email')}>E-mail para retorno</label>
                  <input
                    id={scopedId('kova-email')}
                    name="email"
                    type="email"
                    value={contactEmail}
                    onChange={(event) => setContactEmail(event.target.value)}
                    placeholder="nome@exemplo.com"
                  />
                </div>

                <div className="kova-field">
                  <label htmlFor={scopedId('kova-typology')}>Tipologia de interesse</label>
                  <select
                    id={scopedId('kova-typology')}
                    name="typology"
                    value={contactTypology}
                    onChange={(event) => setContactTypology(event.target.value)}
                  >
                    <option value="Arquitetura Residencial">Arquitetura Residencial</option>
                    <option value="Espaços Culturais e Pavilhões">
                      Espaços Culturais e Pavilhões
                    </option>
                    <option value="Interiores e Marcenaria Arquitetônica">
                      Interiores e Marcenaria Arquitetônica
                    </option>
                  </select>
                </div>

                <div className="kova-field">
                  <label htmlFor={scopedId('kova-message')}>Resumo do terreno ou programa</label>
                  <textarea
                    id={scopedId('kova-message')}
                    name="message"
                    rows={3}
                    value={contactMessage}
                    onChange={(event) => setContactMessage(event.target.value)}
                    placeholder="Descreva localização aproximada e necessidades do projeto..."
                  />
                </div>

                <button type="submit" className="kova-btn-primary">
                  Simular envio de consulta
                </button>

                {formFeedback && (
                  <p role="status" aria-live="polite" className="kova-form-feedback">
                    {formFeedback}
                  </p>
                )}
              </form>
            </div>
          </section>
        </>
      )}

      {/* HTML 6/6: Footer */}
      {htmlStep >= 6 && (
        <footer className="kova-footer kova-section">
          <div className="kova-container">
            <div className="kova-footer-top">
              <div>
                <strong>ATELIER KOVA</strong>
                <p className="kova-muted">
                  Vila Madalena, São Paulo · Estúdio fictício para demonstração técnica
                </p>
                <p className="kova-muted">contato@atelier-kova.example</p>
              </div>

              <ul className="kova-footer-links">
                {NAV_ITEMS.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${scopedId(item.id)}`}
                      onClick={(event) => {
                        event.preventDefault();
                        scrollToLocalSection(item.id);
                      }}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="kova-footer-bottom">
              <p className="kova-muted">
                Fotografias sob licença aberta via Wikimedia Commons e Unsplash ·{' '}
                <button
                  type="button"
                  aria-expanded={creditsOpen}
                  onClick={() => setCreditsOpen((prev) => !prev)}
                  className="kova-credits-toggle"
                >
                  {creditsOpen ? 'Ocultar créditos e licenças' : 'Ver créditos e licenças'}
                </button>
              </p>
              <span className="kova-muted tabular-nums">Demonstração local · 2026</span>
            </div>

            {creditsOpen && (
              <div className="kova-credits-panel">
                <p className="kova-credits-note">
                  Créditos completos registrados em <code>public/atelier-kova/CREDITS.md</code>.
                </p>
                <ul className="kova-credits-list">
                  {KOVA_PHOTO_LIST.map((photo) => (
                    <li key={photo.id}>
                      <strong>{photo.fileName}</strong> — {photo.author} ({photo.license})
                    </li>
                  ))}
                </ul>
              </div>
            )}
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
});
