import { memo, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useLocale } from '../../i18n/LocaleContext';
import type { Locale } from '../../i18n/locale';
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
type TypologyKey = 'residential' | 'cultural' | 'interiors';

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

interface KovaCopy {
  blankAria: string;
  fictionalBadge: string;
  navAria: string;
  mobileToggleAria: string;
  navItems: { id: string; label: string }[];
  heroEyebrow: string;
  heroTitle: string;
  heroLead: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  projectsEyebrow: string;
  projectsHeading: string;
  filterGroupAria: string;
  filters: { key: ProjectCategory; label: string; count: number }[];
  projects: KovaProject[];
  openSpecAria: (title: string) => string;
  specActiveBtn: string;
  specOpenBtn: string;
  specEyebrow: string;
  specSwitcherAria: string;
  specLabels: {
    typology: string;
    site: string;
    structure: string;
    materials: string;
    daylight: string;
    recordNature: string;
    recordValue: string;
  };
  studioEyebrow: string;
  studioHeading: string;
  studioP1: string;
  studioP2: string;
  processEyebrow: string;
  processHeading: string;
  processSteps: { step: string; title: string; detail: string }[];
  servicesEyebrow: string;
  servicesHeading: string;
  services: { title: string; scope: string; deliverable: string }[];
  contactEyebrow: string;
  contactHeading: string;
  contactIntro: string;
  contactAddress: string;
  fieldName: string;
  fieldNamePlaceholder: string;
  fieldEmail: string;
  fieldEmailPlaceholder: string;
  fieldTypology: string;
  typologyOptions: Record<TypologyKey, string>;
  fieldMessage: string;
  fieldMessagePlaceholder: string;
  submitBtn: string;
  formErrorMissing: string;
  formSuccess: (name: string, typology: string) => string;
  footerTagline: string;
  creditsPrefix: string;
  creditsHide: string;
  creditsShow: string;
  footerStamp: string;
  creditsNotePrefix: string;
  htmlBootMsg: string;
}

const KOVA_COPY: Record<Locale, KovaCopy> = {
  pt: {
    blankAria: 'Página em branco',
    fictionalBadge: 'Estúdio Fictício',
    navAria: 'Navegação Atelier Kova',
    mobileToggleAria: 'Alternar menu móvel',
    navItems: [
      { id: 'kova-projetos', label: 'Projetos' },
      { id: 'kova-estudio', label: 'Estúdio' },
      { id: 'kova-processo', label: 'Processo' },
      { id: 'kova-servicos', label: 'Serviços' },
      { id: 'kova-contato', label: 'Contato' },
    ],
    heroEyebrow: 'Arquitetura Contemporânea · São Paulo · Estudo Conceitual Fictício',
    heroTitle: 'Espaços desenhados pela luz natural, matéria bruta e rigor construtivo.',
    heroLead:
      'Atelier Kova é um escritório fictício criado para esta demonstração técnica. Os estudos abaixo exploram concreto aparente, pedra natural e proporção silenciosa.',
    heroPrimaryCta: 'Ver obras selecionadas',
    heroSecondaryCta: 'Agendar conversa',
    projectsEyebrow: 'Repertório Conceitual',
    projectsHeading: 'Projetos Selecionados',
    filterGroupAria: 'Filtrar projetos por tipologia',
    filters: [
      { key: 'todos', label: 'Todos', count: 4 },
      { key: 'residencial', label: 'Residencial', count: 2 },
      { key: 'cultural', label: 'Cultural', count: 2 },
      { key: 'interiores', label: 'Interiores', count: 2 },
    ],
    projects: [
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
    ],
    openSpecAria: (title) => `Abrir ficha técnica de ${title}`,
    specActiveBtn: 'Ficha ativa abaixo',
    specOpenBtn: 'Ver ficha técnica →',
    specEyebrow: 'Ficha Técnica da Obra',
    specSwitcherAria: 'Selecionar ficha técnica',
    specLabels: {
      typology: 'Tipologia',
      site: 'Implantação',
      structure: 'Sistema estrutural',
      materials: 'Materialidade',
      daylight: 'Estratégia lumínica',
      recordNature: 'Natureza do registro',
      recordValue: 'Estudo conceitual fictício (sem cliente real associado)',
    },
    studioEyebrow: 'O Estúdio',
    studioHeading: 'Método construtivo antes da forma',
    studioP1:
      'A prática do estúdio parte da leitura física do terreno, da exposição solar e da verdade dos materiais. Estruturas aparentes reduzem revestimentos supérfluos e envelhecem com dignidade ao longo das décadas.',
    studioP2:
      'Este ambiente web representa um estudo fictício concebido para demonstrar construção progressiva de interface — não há alegação de obras executadas, prêmios ou carteira comercial real.',
    processEyebrow: 'Processo',
    processHeading: 'Quatro etapas do estudo preliminar ao canteiro',
    processSteps: [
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
    ],
    servicesEyebrow: 'Serviços',
    servicesHeading: 'Escopo técnico de atuação',
    services: [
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
    ],
    contactEyebrow: 'Contato',
    contactHeading: 'Iniciar conversa sobre um terreno ou espaço',
    contactIntro:
      'Atendimento ilustrativo em São Paulo. Este formulário valida os campos localmente para demonstração de acessibilidade e estados de interface, sem envio de dados.',
    contactAddress: 'Vila Madalena, São Paulo · Endereço ilustrativo',
    fieldName: 'Nome completo',
    fieldNamePlaceholder: 'Seu nome',
    fieldEmail: 'E-mail para retorno',
    fieldEmailPlaceholder: 'nome@exemplo.com',
    fieldTypology: 'Tipologia de interesse',
    typologyOptions: {
      residential: 'Arquitetura Residencial',
      cultural: 'Espaços Culturais e Pavilhões',
      interiors: 'Interiores e Marcenaria Arquitetônica',
    },
    fieldMessage: 'Resumo do terreno ou programa',
    fieldMessagePlaceholder: 'Descreva localização aproximada e necessidades do projeto...',
    submitBtn: 'Simular envio de consulta',
    formErrorMissing: 'Preencha nome, e-mail e resumo para simular a validação do formulário.',
    formSuccess: (name, typology) =>
      `Demonstração local: consulta de ${name} (${typology}) validada sem envio externo.`,
    footerTagline: 'Vila Madalena, São Paulo · Estúdio fictício para demonstração técnica',
    creditsPrefix: 'Fotografias sob licença aberta via Wikimedia Commons e Unsplash · ',
    creditsHide: 'Ocultar créditos e licenças',
    creditsShow: 'Ver créditos e licenças',
    footerStamp: 'Demonstração local · 2026',
    creditsNotePrefix: 'Créditos completos registrados em ',
    htmlBootMsg: '<main> Documento HTML5 inicializado. Aguardando blocos...',
  },
  en: {
    blankAria: 'Blank page',
    fictionalBadge: 'Fictional Studio',
    navAria: 'Atelier Kova Navigation',
    mobileToggleAria: 'Toggle mobile menu',
    navItems: [
      { id: 'kova-projetos', label: 'Projects' },
      { id: 'kova-estudio', label: 'Studio' },
      { id: 'kova-processo', label: 'Process' },
      { id: 'kova-servicos', label: 'Services' },
      { id: 'kova-contato', label: 'Contact' },
    ],
    heroEyebrow: 'Contemporary Architecture · São Paulo · Fictional Conceptual Study',
    heroTitle: 'Spaces shaped by natural light, raw materials, and structural clarity.',
    heroLead:
      'Atelier Kova is a fictional architecture studio created for this technical demo. The conceptual studies below explore exposed concrete, natural stone, and restrained proportion.',
    heroPrimaryCta: 'Explore selected works',
    heroSecondaryCta: 'Start a conversation',
    projectsEyebrow: 'Conceptual Repertoire',
    projectsHeading: 'Selected Projects',
    filterGroupAria: 'Filter projects by typology',
    filters: [
      { key: 'todos', label: 'All', count: 4 },
      { key: 'residencial', label: 'Residential', count: 2 },
      { key: 'cultural', label: 'Cultural', count: 2 },
      { key: 'interiores', label: 'Interiors', count: 2 },
    ],
    projects: [
      {
        id: 'monolito',
        code: '01',
        title: 'Monolith Residence',
        location: 'Serra da Mantiqueira · Conceptual Study',
        categories: ['residencial'],
        typologyLabel: 'Residential',
        photoId: 'monolito',
        spanClass: 'kova-span-wide',
        summary: 'Prismatic pigmented concrete volume with focused apertures and a metal datum band.',
        siteContext: 'Steep hillside site oriented toward the southern valley',
        structure: 'Load-bearing cast-in-place exposed concrete walls',
        materials: 'Pigmented mineral concrete, oxidized copper, and low-E glazing',
        daylight: 'Zenithal oculi controlling direct western sunset glare',
        memorial:
          'Anchored as a single continuous volume along the upper contour line, the house minimizes excavation and organizes daily living around a sheltered thermal core.',
      },
      {
        id: 'galeria',
        code: '02',
        title: 'North Light Gallery',
        location: 'Belo Horizonte · Conceptual Study',
        categories: ['cultural', 'interiores'],
        typologyLabel: 'Cultural · Interiors',
        photoId: 'galeria',
        spanClass: 'kova-span-narrow',
        summary: 'Exhibition sequence with elliptical skylights, timber louvers, and continuous stone floor.',
        siteContext: 'Narrow urban infill plot flanked by blind party walls',
        structure: 'Post-tensioned waffle slab with 11-meter clear spans',
        materials: 'Lime-washed masonry, solid freijó timber, and honed marble',
        daylight: 'Diffused top daylight calibrated for artwork conservation',
        memorial:
          'With no lateral views available, the entire spatial experience turns upward to the roof plane. Vertical wood baffles temper acoustics and guide visitors to the lower mezzanine.',
      },
      {
        id: 'patio',
        code: '03',
        title: 'Travertine Courtyard House',
        location: 'São Paulo · Conceptual Study',
        categories: ['residencial', 'interiores'],
        typologyLabel: 'Residential · Interiors',
        photoId: 'patio',
        spanClass: 'kova-span-narrow',
        summary: 'Concrete and raw Roman travertine portico opening onto a perimeter reflecting pool.',
        siteContext: 'Flat wooded lot in an established residential neighborhood',
        structure: 'Precast concrete frames with shallow vaulted roof slabs',
        materials: 'Unfilled raw travertine, brushed concrete, and weathering steel',
        daylight: 'Indirect reflection off water softening the shaded veranda',
        memorial:
          'A U-shaped plan wraps around the reflecting pool, creating a passive microclimate that cools the breeze before it enters the living room and studio.',
      },
      {
        id: 'terracota',
        code: '04',
        title: 'Terracotta Pavilion',
        location: 'Brumadinho · Conceptual Study',
        categories: ['cultural'],
        typologyLabel: 'Cultural',
        photoId: 'terracota',
        spanClass: 'kova-span-wide',
        summary: 'Orthogonal load-bearing ceramic brick planes framing an open landscape.',
        siteContext: 'Sandy clearing surrounded by native Cerrado vegetation',
        structure: 'Unrendered solid clay brick structural masonry',
        materials: 'Hand-fired brick, concrete lintels, and stabilized earth',
        daylight: 'Shifting shadow geometry cast across the central courtyard',
        memorial:
          'Composed of freestanding walls that frame the horizon without sealing the enclosure, the pavilion hosts temporary open-air exhibitions with minimal upkeep.',
      },
    ],
    openSpecAria: (title) => `Open technical spec sheet for ${title}`,
    specActiveBtn: 'Active spec below',
    specOpenBtn: 'View spec sheet →',
    specEyebrow: 'Technical Spec Sheet',
    specSwitcherAria: 'Select project spec sheet',
    specLabels: {
      typology: 'Typology',
      site: 'Site placement',
      structure: 'Structural system',
      materials: 'Materials',
      daylight: 'Daylight strategy',
      recordNature: 'Record type',
      recordValue: 'Fictional conceptual study (no real client associated)',
    },
    studioEyebrow: 'The Studio',
    studioHeading: 'Construction method before form',
    studioP1:
      'Practice begins with reading the land, solar exposure, and honest materials. Exposed structures eliminate superfluous cladding and age gracefully over decades.',
    studioP2:
      'This web preview represents a fictional studio built to demonstrate progressive interface engineering — no real built works, awards, or commercial clients are claimed.',
    processEyebrow: 'Process',
    processHeading: 'Four stages from site study to construction',
    processSteps: [
      {
        step: '01',
        title: 'Site Reading & Placement',
        detail:
          'Topographic survey, solar path, prevailing winds, and zoning constraints before any massing lines are drawn.',
      },
      {
        step: '02',
        title: 'Massing & Daylight Study',
        detail:
          'Scale massing models and schematic sections to tune proportions, passive shading, and solid-to-void balance.',
      },
      {
        step: '03',
        title: 'Integrated Executive Design',
        detail:
          'Full coordination across architecture, structure, MEP, and lighting with a complete construction detail set.',
      },
      {
        step: '04',
        title: 'Detailing & Site Supervision',
        detail:
          'On-site technical follow-up and mock-up approval for concrete, stone, and millwork through handover.',
      },
    ],
    servicesEyebrow: 'Services',
    servicesHeading: 'Technical scope of practice',
    services: [
      {
        title: 'Residential Architecture',
        scope: 'Preliminary design, permit drawings, full executive set, and detail book.',
        deliverable: 'Plans, sections, wet-area enlargements, and window/door schedules.',
      },
      {
        title: 'Cultural Spaces & Pavilions',
        scope: 'Exhibition pavilions, galleries, and small-to-medium civic spaces.',
        deliverable: 'Multidisciplinary coordination, visitor flow, and daylight control.',
      },
      {
        title: 'Interiors & Architectural Millwork',
        scope: 'Spatial reorganization, bespoke cabinetry, technical lighting, and material curation.',
        deliverable: 'Executive millwork detailing plus stone and metal specifications.',
      },
    ],
    contactEyebrow: 'Contact',
    contactHeading: 'Start a conversation about a site or space',
    contactIntro:
      'Illustrative studio contact in São Paulo. This form validates fields locally to demonstrate accessibility and UI states without sending external data.',
    contactAddress: 'Vila Madalena, São Paulo · Illustrative address',
    fieldName: 'Full name',
    fieldNamePlaceholder: 'Your name',
    fieldEmail: 'Reply email',
    fieldEmailPlaceholder: 'name@example.com',
    fieldTypology: 'Project typology',
    typologyOptions: {
      residential: 'Residential Architecture',
      cultural: 'Cultural Spaces & Pavilions',
      interiors: 'Interiors & Architectural Millwork',
    },
    fieldMessage: 'Site or brief overview',
    fieldMessagePlaceholder: 'Describe the approximate location and project goals...',
    submitBtn: 'Simulate inquiry submission',
    formErrorMissing: 'Fill in name, email, and overview to test local form validation.',
    formSuccess: (name, typology) =>
      `Local demo: inquiry from ${name} (${typology}) validated locally with no external submission.`,
    footerTagline: 'Vila Madalena, São Paulo · Fictional studio for technical demonstration',
    creditsPrefix: 'Openly licensed photography via Wikimedia Commons and Unsplash · ',
    creditsHide: 'Hide credits & licenses',
    creditsShow: 'View credits & licenses',
    footerStamp: 'Local demo · 2026',
    creditsNotePrefix: 'Full attribution recorded in ',
    htmlBootMsg: '<main> HTML5 document initialized. Awaiting sections...',
  },
};

export const AtelierKovaSite = memo(function AtelierKovaSite({
  htmlStep,
  cssStep,
  viewportMode,
  mobileMenuFixed,
}: AtelierKovaSiteProps) {
  const { locale } = useLocale();
  const copy = KOVA_COPY[locale];
  const rootRef = useRef<HTMLDivElement | null>(null);
  const uid = useId();
  const scopedId = (base: string) => `${uid}-${base}`;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('todos');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('monolito');
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactTypology, setContactTypology] = useState<TypologyKey>('residential');
  const [contactMessage, setContactMessage] = useState('');
  const [formFeedback, setFormFeedback] = useState<string | null>(null);

  // Stage 1: Completely blank white browser canvas
  if (htmlStep === 0) {
    return (
      <div
        data-testid="simulated-site-blank"
        className="min-h-[420px] bg-white"
        aria-label={copy.blankAria}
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
      ? copy.projects
      : copy.projects.filter((project) => project.categories.includes(activeCategory));

  const selectedProject =
    copy.projects.find((project) => project.id === selectedProjectId) ?? copy.projects[0];

  const handleOpenSpec = (projectId: string) => {
    setSelectedProjectId(projectId);
    scrollToLocalSection('kova-ficha');
  };

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      setFormFeedback(copy.formErrorMissing);
      return;
    }
    setFormFeedback(copy.formSuccess(contactName.trim(), copy.typologyOptions[contactTypology]));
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
              <span className="kova-fictional-badge">{copy.fictionalBadge}</span>
              {cssStep === 0 && <span className="ml-2 text-xs">[header]</span>}
            </div>

            {/* HTML 3/6: Navigation (5 links aligned with PLAN.md & ARCHITECTURE.md) */}
            {htmlStep >= 3 && (
              <nav aria-label={copy.navAria}>
                {mobileMenuFixed && (
                  <div className="kova-mobile-toggle">
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen((prev) => !prev)}
                      aria-expanded={mobileMenuOpen}
                      aria-label={copy.mobileToggleAria}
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
                    {copy.navItems.map((item) => (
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
                {copy.navItems.map((item) => (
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
                <p className="kova-eyebrow">{copy.heroEyebrow}</p>
                <h1 id={scopedId('kova-hero-title')}>{copy.heroTitle}</h1>
              </div>

              <div className="kova-hero-aside">
                <p className="kova-muted">{copy.heroLead}</p>
                <div className="kova-hero-actions">
                  <button
                    type="button"
                    className="kova-btn-primary"
                    onClick={() => scrollToLocalSection('kova-projetos')}
                  >
                    {copy.heroPrimaryCta}
                  </button>
                  <button
                    type="button"
                    className="kova-btn-secondary"
                    onClick={() => scrollToLocalSection('kova-contato')}
                  >
                    {copy.heroSecondaryCta}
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
          {/* Selected Projects (Asymmetric Editorial Grid + Functional Filters) */}
          <section
            id={scopedId('kova-projetos')}
            data-kova-section="kova-projetos"
            className="kova-section kova-band-alt"
          >
            <div className="kova-container">
              <div className="kova-section-head">
                <div>
                  <p className="kova-eyebrow">{copy.projectsEyebrow}</p>
                  <h2>{copy.projectsHeading}</h2>
                </div>

                <div
                  role="group"
                  aria-label={copy.filterGroupAria}
                  className="kova-filter-group"
                >
                  {copy.filters.map((filter) => {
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
                        aria-label={copy.openSpecAria(project.title)}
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
                          {isSelected ? copy.specActiveBtn : copy.specOpenBtn}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Technical Spec Sheet */}
          <section id={scopedId('kova-ficha')} data-kova-section="kova-ficha" className="kova-section">
            <div className="kova-container">
              <div className="kova-section-head">
                <div>
                  <p className="kova-eyebrow">{copy.specEyebrow}</p>
                  <h2>
                    {selectedProject.code} · {selectedProject.title}
                  </h2>
                </div>

                <div className="kova-spec-switcher" aria-label={copy.specSwitcherAria}>
                  {copy.projects.map((item) => (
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
                      <dt>{copy.specLabels.typology}</dt>
                      <dd>{selectedProject.typologyLabel}</dd>
                    </div>
                    <div className="kova-spec-row">
                      <dt>{copy.specLabels.site}</dt>
                      <dd>{selectedProject.siteContext}</dd>
                    </div>
                    <div className="kova-spec-row">
                      <dt>{copy.specLabels.structure}</dt>
                      <dd>{selectedProject.structure}</dd>
                    </div>
                    <div className="kova-spec-row">
                      <dt>{copy.specLabels.materials}</dt>
                      <dd>{selectedProject.materials}</dd>
                    </div>
                    <div className="kova-spec-row">
                      <dt>{copy.specLabels.daylight}</dt>
                      <dd>{selectedProject.daylight}</dd>
                    </div>
                    <div className="kova-spec-row">
                      <dt>{copy.specLabels.recordNature}</dt>
                      <dd>{copy.specLabels.recordValue}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </section>

          {/* The Studio */}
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
                <p className="kova-eyebrow">{copy.studioEyebrow}</p>
                <h2>{copy.studioHeading}</h2>
                <p className="kova-muted">{copy.studioP1}</p>
                <p className="kova-muted">{copy.studioP2}</p>
              </div>
            </div>
          </section>

          {/* Process */}
          <section
            id={scopedId('kova-processo')}
            data-kova-section="kova-processo"
            className="kova-section"
          >
            <div className="kova-container">
              <p className="kova-eyebrow">{copy.processEyebrow}</p>
              <h2>{copy.processHeading}</h2>

              <ol className="kova-process-list">
                {copy.processSteps.map((item) => (
                  <li key={item.step} className="kova-process-row">
                    <span className="kova-process-num tabular-nums">{item.step}</span>
                    <h3>{item.title}</h3>
                    <p className="kova-muted">{item.detail}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Services */}
          <section
            id={scopedId('kova-servicos')}
            data-kova-section="kova-servicos"
            className="kova-section kova-band-alt"
          >
            <div className="kova-container">
              <p className="kova-eyebrow">{copy.servicesEyebrow}</p>
              <h2>{copy.servicesHeading}</h2>

              <div className="kova-services-list">
                {copy.services.map((service) => (
                  <div key={service.title} className="kova-service-row">
                    <h3>{service.title}</h3>
                    <p className="kova-muted">{service.scope}</p>
                    <p className="kova-service-deliverable">{service.deliverable}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Contact Form (Local validation only) */}
          <section
            id={scopedId('kova-contato')}
            data-kova-section="kova-contato"
            className="kova-section"
          >
            <div className="kova-container kova-contact-grid">
              <div>
                <p className="kova-eyebrow">{copy.contactEyebrow}</p>
                <h2>{copy.contactHeading}</h2>
                <p className="kova-muted">{copy.contactIntro}</p>
                <div className="kova-contact-details">
                  <p>{copy.contactAddress}</p>
                  <p>contato@atelier-kova.example</p>
                </div>
              </div>

              <form className="kova-contact-form" onSubmit={handleContactSubmit} noValidate>
                <div className="kova-field">
                  <label htmlFor={scopedId('kova-name')}>{copy.fieldName}</label>
                  <input
                    id={scopedId('kova-name')}
                    name="name"
                    type="text"
                    value={contactName}
                    onChange={(event) => setContactName(event.target.value)}
                    placeholder={copy.fieldNamePlaceholder}
                  />
                </div>

                <div className="kova-field">
                  <label htmlFor={scopedId('kova-email')}>{copy.fieldEmail}</label>
                  <input
                    id={scopedId('kova-email')}
                    name="email"
                    type="email"
                    value={contactEmail}
                    onChange={(event) => setContactEmail(event.target.value)}
                    placeholder={copy.fieldEmailPlaceholder}
                  />
                </div>

                <div className="kova-field">
                  <label htmlFor={scopedId('kova-typology')}>{copy.fieldTypology}</label>
                  <select
                    id={scopedId('kova-typology')}
                    name="typology"
                    value={contactTypology}
                    onChange={(event) => setContactTypology(event.target.value as TypologyKey)}
                  >
                    <option value="residential">{copy.typologyOptions.residential}</option>
                    <option value="cultural">{copy.typologyOptions.cultural}</option>
                    <option value="interiors">{copy.typologyOptions.interiors}</option>
                  </select>
                </div>

                <div className="kova-field">
                  <label htmlFor={scopedId('kova-message')}>{copy.fieldMessage}</label>
                  <textarea
                    id={scopedId('kova-message')}
                    name="message"
                    rows={3}
                    value={contactMessage}
                    onChange={(event) => setContactMessage(event.target.value)}
                    placeholder={copy.fieldMessagePlaceholder}
                  />
                </div>

                <button type="submit" className="kova-btn-primary">
                  {copy.submitBtn}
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
                <p className="kova-muted">{copy.footerTagline}</p>
                <p className="kova-muted">contato@atelier-kova.example</p>
              </div>

              <ul className="kova-footer-links">
                {copy.navItems.map((item) => (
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
                {copy.creditsPrefix}
                <button
                  type="button"
                  aria-expanded={creditsOpen}
                  onClick={() => setCreditsOpen((prev) => !prev)}
                  className="kova-credits-toggle"
                >
                  {creditsOpen ? copy.creditsHide : copy.creditsShow}
                </button>
              </p>
              <span className="kova-muted tabular-nums">{copy.footerStamp}</span>
            </div>

            {creditsOpen && (
              <div className="kova-credits-panel">
                <p className="kova-credits-note">
                  {copy.creditsNotePrefix}
                  <code>public/atelier-kova/CREDITS.md</code>.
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

      {htmlStep === 1 && <p className="text-xs text-neutral-500">{copy.htmlBootMsg}</p>}
    </div>
  );
});
