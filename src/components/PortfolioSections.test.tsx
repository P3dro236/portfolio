import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AboutSection } from './AboutSection';
import { ContactSection } from './ContactSection';
import { ExperienceSection } from './ExperienceSection';
import { HeroSection } from './HeroSection';
import { PlatformHeader } from './PlatformHeader';
import { ProjectsSection } from './ProjectsSection';
import { TechConstellationSection } from './TechConstellationSection';

const originalClipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
const originalInnerWidthDescriptor = Object.getOwnPropertyDescriptor(window, 'innerWidth');
const originalInnerHeightDescriptor = Object.getOwnPropertyDescriptor(window, 'innerHeight');

describe('Portfolio editorial sections', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    if (originalClipboardDescriptor) {
      Object.defineProperty(navigator, 'clipboard', originalClipboardDescriptor);
    } else {
      Reflect.deleteProperty(navigator, 'clipboard');
    }
    if (originalInnerWidthDescriptor) {
      Object.defineProperty(window, 'innerWidth', originalInnerWidthDescriptor);
    }
    if (originalInnerHeightDescriptor) {
      Object.defineProperty(window, 'innerHeight', originalInnerHeightDescriptor);
    }
  });

  it('renders plain-language Hero summary, quick recruitment links, and the real MG Control screen', () => {
    render(<HeroSection />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Desenvolvedor front-end júnior. Construo interfaces com React.',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Estudo Análise e Desenvolvimento de Sistemas na Uniube \(2º semestre\) e sou Jovem Aprendiz em Suporte de TI/i,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Scroll nativo/i)).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Tela de palco do MG Control/i })).toHaveAttribute(
      'src',
      '/previews/mg-control-palco-pt.webp',
    );
    expect(screen.getByRole('link', { name: 'Testar o simulador' })).toHaveAttribute(
      'href',
      'https://tonebase.tech/pt/#demo',
    );
    expect(screen.getByRole('link', { name: /GitHub \(@P3dro236\)/i })).toHaveAttribute(
      'href',
      'https://github.com/P3dro236',
    );
    expect(screen.getByRole('link', { name: /LinkedIn/i })).toHaveAttribute(
      'href',
      'https://linkedin.com/in/pedrogoncalves-dev',
    );
    expect(screen.getByRole('link', { name: /Contato \/ E-mail/i })).toHaveAttribute(
      'href',
      '#contato',
    );
  });

  it('opens and closes accessible mobile menu with all 6 sections and restores focus on Escape', () => {
    render(<PlatformHeader />);

    const toggle = screen.getByTestId('mobile-menu-toggle');
    expect(screen.getByTestId('header-brand-mark')).toBeInTheDocument();
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByTestId('mobile-nav-menu')).not.toBeInTheDocument();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const mobileMenu = screen.getByTestId('mobile-nav-menu');
    expect(within(mobileMenu).getAllByRole('link')).toHaveLength(6);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByTestId('mobile-nav-menu')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(toggle);

    // Re-open and close by clicking a section link
    fireEvent.click(toggle);
    const mobileMenuAgain = screen.getByTestId('mobile-nav-menu');
    fireEvent.click(within(mobileMenuAgain).getByRole('link', { name: 'Contato' }));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByTestId('mobile-nav-menu')).not.toBeInTheDocument();
  });

  it('activates projects by click or keyboard and never on hover', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: query === '(pointer: fine)' || query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    );

    render(<ProjectsSection />);
    const paulaBtn = screen.getByRole('button', { name: /Portfólio Paula Miotto/i });

    // Hovering alone does not switch projects
    fireEvent.pointerMove(paulaBtn, { pointerType: 'mouse' });
    expect(screen.getByRole('heading', { name: 'Tonebase (MG Control)' })).toBeInTheDocument();

    // Mouse click (detail === 1) activates immediately without rejection
    fireEvent.pointerDown(paulaBtn, { pointerType: 'mouse' });
    fireEvent.click(paulaBtn, { detail: 1 });
    expect(screen.getByRole('heading', { name: 'Portfólio Paula Miotto' })).toBeInTheDocument();

    // Keyboard activation (detail === 0) remains accessible
    const tonebaseBtn = screen.getByRole('button', { name: /Tonebase \(MG Control\)/i });
    fireEvent.click(tonebaseBtn, { detail: 0 });
    expect(screen.getByRole('heading', { name: 'Tonebase (MG Control)' })).toBeInTheDocument();
  });

  it('renders real CV projects, semantic preview button, private badge, interactive Chatbot sandbox, and fullscreen h2 modal', async () => {
    render(<ProjectsSection />);
    expect(screen.getByRole('heading', { name: 'Tonebase (MG Control)' })).toBeInTheDocument();
    expect(screen.getByText('Código privado / uso interno')).toBeInTheDocument();

    // Semantic button inside project-preview-stage
    const stage = screen.getByTestId('project-preview-stage');
    expect(within(stage).getByRole('button', { name: /Expandir preview interativo/i })).toBeInTheDocument();

    // Open fullscreen modal for Tonebase (MG Control) (iframe)
    fireEvent.click(screen.getByTestId('project-fullscreen-trigger'));
    const dialog = screen.getByRole('dialog', {
      name: /Preview em tela cheia: Tonebase \(MG Control\)/i,
    });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(within(dialog).getByRole('heading', { level: 2, name: 'Tonebase (MG Control)' })).toBeInTheDocument();

    const iframe = screen.getByTestId('project-fullscreen-iframe');
    expect(iframe).toHaveAttribute('src', 'https://tonebase.tech/pt/');
    expect(iframe).toHaveAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups');
    expect(iframe).toHaveAttribute('referrerpolicy', 'no-referrer');

    // Close via Escape
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Portfólio Paula Miotto/i }));
    expect(screen.getByRole('heading', { name: 'Portfólio Paula Miotto' })).toBeInTheDocument();
    expect(screen.queryByText('Código privado / uso interno')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Bloco de Notas Vivo/i }));
    expect(screen.getByRole('heading', { name: 'Bloco de Notas Vivo' })).toBeInTheDocument();
    expect(screen.queryByText('Código privado / uso interno')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver repositório' })).toHaveAttribute(
      'href',
      'https://github.com/P3dro236/blocoDeNotasVivo',
    );
    expect(screen.queryByTestId('project-media-slot')).not.toBeInTheDocument();

    // Open interactive desktop-app modal for Bloco de Notas Vivo
    fireEvent.click(screen.getByTestId('project-fullscreen-trigger'));
    const desktopDialog = screen.getByRole('dialog', {
      name: /Preview em tela cheia: Bloco de Notas Vivo/i,
    });
    expect(desktopDialog).toBeInTheDocument();
    const desktopIframe = screen.getByTestId('project-fullscreen-iframe') as HTMLIFrameElement;
    expect(desktopIframe).toHaveAttribute('src', '/apps/bloco-de-notas-vivo/index.html?lang=pt');
    expect(desktopIframe.getAttribute('sandbox')).toContain('allow-downloads');

    const postMessageSpy = vi.fn();
    Object.defineProperty(desktopIframe, 'contentWindow', {
      configurable: true,
      value: { postMessage: postMessageSpy },
    });

    const resetBtn = screen.getByTestId('desktop-app-reset-sample');
    fireEvent.click(resetBtn);
    expect(postMessageSpy).toHaveBeenCalledWith(
      { type: 'bloco-demo:reset-sample' },
      window.location.origin,
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    // 04 Chatbot de Tarefas: interactive sandbox poster + fullscreen chat & live backend flow graph
    fireEvent.click(screen.getByRole('button', { name: /Chatbot de Tarefas/i }));
    expect(screen.getByRole('heading', { name: 'Chatbot de Tarefas' })).toBeInTheDocument();
    expect(screen.getByTestId('project-fullscreen-trigger')).toHaveTextContent(
      /Testar chatbot ao vivo/i,
    );
    expect(screen.queryByText(/mídia real pendente de gravação/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Slot reservado/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('project-fullscreen-trigger'));
    const chatbotDialog = screen.getByRole('dialog', {
      name: /Preview em tela cheia: Chatbot de Tarefas/i,
    });
    expect(within(chatbotDialog).getByRole('heading', { level: 2, name: 'Chatbot de Tarefas' })).toBeInTheDocument();
    expect(within(chatbotDialog).getByTestId('chatbot-demo-panel')).toBeInTheDocument();
    expect(within(chatbotDialog).getByTestId('chatbot-flow-graph')).toBeInTheDocument();

    // Inspector overlay is closed by default so the Live Flow Graph stays spacious
    expect(within(chatbotDialog).queryByTestId('chatbot-inspector-overlay')).not.toBeInTheDocument();

    // Send a free-text task: reply must wait for the graph traversal (typing indicator shown first)
    const chatInput = within(chatbotDialog).getByTestId('chatbot-demo-input');
    fireEvent.change(chatInput, {
      target: { value: 'Prova de Cálculo amanhã valendo 15 pontos' },
    });
    fireEvent.click(within(chatbotDialog).getByTestId('chatbot-demo-send'));

    expect(within(chatbotDialog).getByTestId('chatbot-route-summary')).toHaveTextContent(
      /Fluxo completo: Memória → Gemini → Zod → PostgreSQL INSERT/i,
    );
    expect(within(chatbotDialog).getByTestId('chatbot-typing-indicator')).toBeInTheDocument();
    expect(within(chatbotDialog).getByTestId('chatbot-message-list')).not.toHaveTextContent(
      /Atividade Salva!/i,
    );

    await waitFor(
      () => {
        expect(within(chatbotDialog).getByTestId('chatbot-message-list')).toHaveTextContent(
          /Atividade Salva!/i,
        );
      },
      { timeout: 3000 },
    );
    expect(within(chatbotDialog).queryByTestId('chatbot-typing-indicator')).not.toBeInTheDocument();

    // Open dedicated Backend Inspector via button and verify Payload + DB + Memory cards together
    fireEvent.click(within(chatbotDialog).getByTestId('chatbot-open-inspector'));
    expect(within(chatbotDialog).getByTestId('chatbot-inspector-overlay')).toBeInTheDocument();
    expect(within(chatbotDialog).getByTestId('chatbot-inspector-db-panel')).toHaveTextContent(
      /Prova de Cálculo/i,
    );
    expect(within(chatbotDialog).getByTestId('chatbot-inspector-memory-panel')).toBeInTheDocument();

    // Return to graph view
    fireEvent.click(within(chatbotDialog).getByTestId('chatbot-close-inspector'));
    expect(within(chatbotDialog).getByTestId('chatbot-flow-graph')).toBeInTheDocument();

    // Trigger /teste and open Inspector directly on Auth Admin via keyboard Enter on SVG node
    fireEvent.click(within(chatbotDialog).getByRole('button', { name: /\/teste \(bloqueado\)/i }));
    expect(within(chatbotDialog).getByTestId('chatbot-route-summary')).toHaveTextContent(
      /Auth Admin/i,
    );
    const authNode = within(chatbotDialog).getByTestId('chatbot-node-auth_guard');
    fireEvent.keyDown(authNode, { key: 'Enter' });
    expect(within(chatbotDialog).getByTestId('chatbot-inspector-overlay')).toBeInTheDocument();
    expect(within(chatbotDialog).getByTestId('chatbot-inspector-node-panel')).toHaveTextContent(
      /Acesso negado/i,
    );
    fireEvent.click(within(chatbotDialog).getByTestId('chatbot-close-inspector'));

    // Toggle Simular 503 and verify fallback route
    const toggle503 = within(chatbotDialog).getByTestId('chatbot-simulate-503');
    expect(toggle503).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(toggle503);
    expect(toggle503).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(within(chatbotDialog).getByRole('button', { name: /Prova Cálculo/i }));
    expect(within(chatbotDialog).getByTestId('chatbot-route-summary')).toHaveTextContent(
      /Fallback 503/i,
    );

    // Verify WAI-ARIA arrow navigation on mobile tablist
    const mobileChatTab = within(chatbotDialog).getByTestId('chatbot-mobile-tab-chat');
    mobileChatTab.focus();
    fireEvent.keyDown(mobileChatTab, { key: 'ArrowRight' });
    expect(within(chatbotDialog).getByTestId('chatbot-mobile-tab-flow')).toHaveAttribute(
      'aria-selected',
      'true',
    );

    // Click "ver fluxo" on a bot message and then Resetar
    const verFluxoBtns = within(chatbotDialog).getAllByRole('button', { name: 'ver fluxo' });
    fireEvent.click(verFluxoBtns[0]);
    fireEvent.click(within(chatbotDialog).getByTestId('chatbot-reset-button'));
    expect(within(chatbotDialog).getByTestId('chatbot-simulate-503')).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(within(chatbotDialog).getByTestId('chatbot-route-summary')).toHaveTextContent(
      /Envie uma mensagem para acompanhar/i,
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('switches technical domains via keyboard and displays plainSummary in TechConstellationSection', () => {
    render(<TechConstellationSection />);
    expect(screen.getByText(/o que o visitante vê e usa na tela/i)).toBeInTheDocument();

    const frontendTab = screen.getByRole('tab', { name: /Frontend/i });
    const backendTab = screen.getByRole('tab', { name: /Backend/i });

    frontendTab.focus();
    fireEvent.keyDown(frontendTab, { key: 'ArrowDown' });
    expect(backendTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Express v5')).toBeInTheDocument();
    expect(screen.getByText(/parte dos bastidores que recebe os pedidos/i)).toBeInTheDocument();
  });

  it('renders About, Experience, and Contact links with safe copy-email button', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    render(
      <>
        <AboutSection />
        <ExperienceSection />
        <ContactSection />
      </>,
    );

    expect(screen.getByText(/Análise e Desenvolvimento de Sistemas na Uniube/i)).toBeInTheDocument();
    expect(screen.getByText('Jovem Aprendiz — Help Desk / Suporte de TI')).toBeInTheDocument();
    expect(screen.getByText(/Desenvolvi o app desktop Bloco de Notas Vivo/i)).toBeInTheDocument();
    expect(screen.getByText(/Estou aberto a oportunidades de estágio/i)).toBeInTheDocument();
    expect(screen.queryByText(/Desenvolveu o app/i)).not.toBeInTheDocument();
    expect(screen.getByTestId('footer-brand-mark')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'contato@p3dro236.dev' })).toHaveAttribute(
      'href',
      'mailto:contato@p3dro236.dev',
    );
    expect(screen.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
      'href',
      'https://linkedin.com/in/pedrogoncalves-dev',
    );
    expect(screen.getByRole('link', { name: 'GitHub (@P3dro236)' })).toHaveAttribute(
      'href',
      'https://github.com/P3dro236',
    );

    const copyBtn = screen.getByRole('button', { name: /Copiar e-mail/i });
    fireEvent.click(copyBtn);
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('contato@p3dro236.dev');
      expect(copyBtn).toHaveTextContent('E-mail copiado!');
    });
  });

  it('does not show false copied feedback when navigator.clipboard is unavailable or rejects', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    });

    const { rerender } = render(<ContactSection />);
    const copyBtn = screen.getByRole('button', { name: /Copiar e-mail/i });
    fireEvent.click(copyBtn);

    await waitFor(() => {
      expect(copyBtn).toHaveTextContent('Copiar e-mail');
    });

    const failingWrite = vi.fn().mockRejectedValue(new Error('Clipboard blocked'));
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: failingWrite },
    });
    rerender(<ContactSection />);
    fireEvent.click(copyBtn);

    await waitFor(() => {
      expect(failingWrite).toHaveBeenCalledWith('contato@p3dro236.dev');
      expect(copyBtn).toHaveTextContent('Copiar e-mail');
    });
  });

  it('locks scroll, pushes history, closes immediately on popstate with preventScroll focus return and restores scroll styles', async () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches:
          query.includes('max-width: 639px') || query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    );
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 844 });

    const pushStateSpy = vi.spyOn(window.history, 'pushState');
    const backSpy = vi.spyOn(window.history, 'back').mockImplementation(() => {});

    render(<ProjectsSection />);
    const trigger = screen.getByTestId('project-fullscreen-trigger');
    const focusSpy = vi.spyOn(trigger, 'focus');

    fireEvent.click(trigger);
    expect(screen.getByTestId('project-fullscreen-dialog')).toBeInTheDocument();
    expect(screen.getByTestId('project-fullscreen-close')).toBeInTheDocument();
    expect(pushStateSpy).toHaveBeenCalledWith({ projectPreview: 'tonebase' }, '');
    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.overscrollBehavior).toBe('none');

    // Simulate mobile browser back button (popstate): closes immediately under reduced motion
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(screen.queryByTestId('project-fullscreen-dialog')).not.toBeInTheDocument();
    expect(backSpy).not.toHaveBeenCalled();
    expect(document.documentElement.style.overflow).toBe('');
    expect(document.body.style.overflow).toBe('');

    await waitFor(() => {
      expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true });
    });

    // Re-open and close via button -> calls history.back()
    fireEvent.click(trigger);
    fireEvent.click(screen.getByTestId('project-fullscreen-close'));
    expect(backSpy).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('project-fullscreen-dialog')).not.toBeInTheDocument();
  });

  it('supports ArrowRight/ArrowLeft on mobile sticky tabs and aligns scrolled content below sticky bar', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches:
          query.includes('max-width: 639px') || query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    );
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    render(<TechConstellationSection />);
    const stickyBar = screen.getByTestId('competencias-sticky-bar');
    const tablist = screen.getByRole('tablist', { name: 'Áreas de competência' });
    expect(tablist).toHaveAttribute('aria-orientation', 'horizontal');

    const trackScrollSpy = vi.fn();
    Object.defineProperty(tablist, 'scrollTo', { configurable: true, value: trackScrollSpy });

    const panel = document.getElementById('domain-panel-frontend')!;
    vi.spyOn(stickyBar, 'getBoundingClientRect').mockReturnValue({
      top: 57,
      bottom: 110,
      left: 0,
      right: 390,
      width: 390,
      height: 53,
      x: 0,
      y: 57,
      toJSON: () => {},
    });
    vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue({
      top: -120,
      bottom: 300,
      left: 0,
      right: 390,
      width: 390,
      height: 420,
      x: 0,
      y: -120,
      toJSON: () => {},
    });

    const frontendTab = screen.getByRole('tab', { name: /Frontend/i });
    frontendTab.focus();
    fireEvent.keyDown(frontendTab, { key: 'ArrowRight' });
    const backendTab = screen.getByRole('tab', { name: /Backend/i });
    expect(backendTab).toHaveAttribute('aria-selected', 'true');
    expect(trackScrollSpy).toHaveBeenCalled();
    expect(scrollToSpy).toHaveBeenCalledWith(expect.objectContaining({ top: 0, behavior: 'auto' }));

    fireEvent.keyDown(backendTab, { key: 'ArrowLeft' });
    expect(frontendTab).toHaveAttribute('aria-selected', 'true');
  });

  it('supports ArrowRight/ArrowLeft and horizontal/vertical alignment on mobile Projetos sticky bar', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches:
          query.includes('max-width: 639px') || query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    );
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    render(<ProjectsSection />);
    const stickyBar = screen.getByTestId('projetos-sticky-bar');
    const group = screen.getByRole('group', { name: 'Selecionar projeto' });
    const trackScrollSpy = vi.fn();
    Object.defineProperty(group, 'scrollTo', { configurable: true, value: trackScrollSpy });

    const article = document.querySelector('#projetos article')!;
    vi.spyOn(stickyBar, 'getBoundingClientRect').mockReturnValue({
      top: 57,
      bottom: 110,
      left: 0,
      right: 390,
      width: 390,
      height: 53,
      x: 0,
      y: 57,
      toJSON: () => {},
    });
    vi.spyOn(article, 'getBoundingClientRect').mockReturnValue({
      top: -90,
      bottom: 400,
      left: 0,
      right: 390,
      width: 390,
      height: 490,
      x: 0,
      y: -90,
      toJSON: () => {},
    });

    const firstBtn = within(group).getByRole('button', { name: /Tonebase \(MG Control\)/i });
    firstBtn.focus();
    fireEvent.keyDown(firstBtn, { key: 'ArrowRight' });
    const secondBtn = within(group).getByRole('button', { name: /Portfólio Paula Miotto/i });
    expect(secondBtn).toHaveAttribute('aria-pressed', 'true');
    expect(trackScrollSpy).toHaveBeenCalled();
    expect(scrollToSpy).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'auto' }));

    fireEvent.keyDown(secondBtn, { key: 'ArrowLeft' });
    expect(firstBtn).toHaveAttribute('aria-pressed', 'true');
  });
});
