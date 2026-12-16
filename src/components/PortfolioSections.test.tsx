import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AboutSection } from './AboutSection';
import { ContactSection } from './ContactSection';
import { ExperienceSection } from './ExperienceSection';
import { HeroSection } from './HeroSection';
import { PlatformHeader } from './PlatformHeader';
import { ProjectsSection } from './ProjectsSection';
import { TechConstellationSection } from './TechConstellationSection';

const originalClipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');

describe('Portfolio editorial sections', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    if (originalClipboardDescriptor) {
      Object.defineProperty(navigator, 'clipboard', originalClipboardDescriptor);
    } else {
      Reflect.deleteProperty(navigator, 'clipboard');
    }
  });

  it('renders plain-language Hero summary, quick recruitment links, and 02 · Sobre Mim anchor without internal notes', () => {
    render(<HeroSection />);

    expect(screen.getByText(/Crio sites, sistemas web e ferramentas práticas/i)).toBeInTheDocument();
    expect(screen.queryByText(/Scroll nativo/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /02 · Sobre Mim/i })).toHaveAttribute('href', '#sobre');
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

  it('activates projects immediately on normal mouse click on fine-pointer desktop while preserving 0.4s dwell guidance', () => {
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

    // Mouse click (detail === 1) activates immediately without rejection
    fireEvent.pointerDown(paulaBtn, { pointerType: 'mouse' });
    fireEvent.click(paulaBtn, { detail: 1 });
    expect(screen.getByRole('heading', { name: 'Portfólio Paula Miotto' })).toBeInTheDocument();
    expect(screen.queryByText(/Sem clique/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Clique em qualquer projeto ou pouse o cursor por 0\.4s/i)).toBeInTheDocument();

    // Keyboard activation (detail === 0) remains accessible
    const tonebaseBtn = screen.getByRole('button', { name: /Tonebase \(MG Control\)/i });
    fireEvent.click(tonebaseBtn, { detail: 0 });
    expect(screen.getByRole('heading', { name: 'Tonebase (MG Control)' })).toBeInTheDocument();
  });

  it('renders real CV projects, semantic preview button, private badge, 3-step Chatbot view, and fullscreen h2 modal', async () => {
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
    expect(screen.getByText('Código privado / uso interno')).toBeInTheDocument();
    expect(screen.queryByTestId('project-media-slot')).not.toBeInTheDocument();

    // Open interactive desktop-app modal for Bloco de Notas Vivo
    fireEvent.click(screen.getByTestId('project-fullscreen-trigger'));
    const desktopDialog = screen.getByRole('dialog', {
      name: /Preview em tela cheia: Bloco de Notas Vivo/i,
    });
    expect(desktopDialog).toBeInTheDocument();
    const desktopIframe = screen.getByTestId('project-fullscreen-iframe') as HTMLIFrameElement;
    expect(desktopIframe).toHaveAttribute('src', '/apps/bloco-de-notas-vivo/index.html');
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

    // 04 Chatbot de Tarefas: 3-step WhatsApp view + no pending placeholder + modal verification
    fireEvent.click(screen.getByRole('button', { name: /Chatbot de Tarefas/i }));
    expect(screen.getByRole('heading', { name: 'Chatbot de Tarefas' })).toBeInTheDocument();
    const mediaSlot = screen.getByTestId('project-media-slot');
    expect(within(mediaSlot).getByText('Passo 01')).toBeInTheDocument();
    expect(within(mediaSlot).getByText('Passo 02')).toBeInTheDocument();
    expect(within(mediaSlot).getByText('Passo 03')).toBeInTheDocument();
    expect(within(mediaSlot).getByRole('link', { name: /Ver código no GitHub/i })).toHaveAttribute(
      'href',
      'https://github.com/P3dro236/ChatBot-Tarefas',
    );
    expect(screen.queryByText(/mídia real pendente de gravação/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Slot reservado/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('project-fullscreen-trigger'));
    const chatbotDialog = screen.getByRole('dialog', {
      name: /Preview em tela cheia: Chatbot de Tarefas/i,
    });
    expect(within(chatbotDialog).getByText('Passo 01')).toBeInTheDocument();
    expect(within(chatbotDialog).getByRole('heading', { level: 2, name: 'Chatbot de Tarefas' })).toBeInTheDocument();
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
    expect(screen.getByRole('link', { name: 'pedrohq236@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:pedrohq236@gmail.com',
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
      expect(writeText).toHaveBeenCalledWith('pedrohq236@gmail.com');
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
      expect(failingWrite).toHaveBeenCalledWith('pedrohq236@gmail.com');
      expect(copyBtn).toHaveTextContent('Copiar e-mail');
    });
  });
});
