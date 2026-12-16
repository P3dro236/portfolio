import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AboutSection } from './AboutSection';
import { ContactSection } from './ContactSection';
import { ExperienceSection } from './ExperienceSection';
import { ProjectsSection } from './ProjectsSection';
import { TechConstellationSection } from './TechConstellationSection';

describe('Portfolio editorial sections', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('ignores normal mouse click on fine-pointer desktop and displays 0.4s dwell guidance even with OS reduced motion', () => {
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
    const tonebaseBtn = screen.getByRole('button', { name: /Tonebase \(MG Control\)/i });

    // Mouse click (detail === 1) should be ignored in favor of 0.4s magnetic dwell
    fireEvent.pointerDown(tonebaseBtn, { pointerType: 'mouse' });
    fireEvent.click(tonebaseBtn, { detail: 1 });
    expect(screen.getByRole('heading', { name: 'Portfólio Paula Miotto' })).toBeInTheDocument();
    expect(screen.getByText(/Sem clique — mantenha o cursor 0\.4s/i)).toBeInTheDocument();

    // Keyboard activation (detail === 0) remains accessible
    fireEvent.click(tonebaseBtn, { detail: 0 });
    expect(screen.getByRole('heading', { name: 'Tonebase (MG Control)' })).toBeInTheDocument();
  });
  it('renders real CV projects, switches active stage, and opens/closes fullscreen live preview', async () => {
    render(<ProjectsSection />);
    expect(screen.getByRole('heading', { name: 'Portfólio Paula Miotto' })).toBeInTheDocument();

    // Open fullscreen modal for Portfólio Paula Miotto (iframe)
    fireEvent.click(screen.getByTestId('project-fullscreen-trigger'));
    const dialog = screen.getByRole('dialog', {
      name: /Preview em tela cheia: Portfólio Paula Miotto/i,
    });
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    const iframe = screen.getByTestId('project-fullscreen-iframe');
    expect(iframe).toHaveAttribute('src', 'https://paulamiotto.vercel.app/');
    expect(iframe).toHaveAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups');
    expect(iframe).toHaveAttribute('referrerpolicy', 'no-referrer');

    // Close via Escape
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(screen.getByRole('heading', { name: 'Portfólio Paula Miotto' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Tonebase \(MG Control\)/i }));
    expect(screen.getByRole('heading', { name: 'Tonebase (MG Control)' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Chatbot de Tarefas/i }));
    expect(screen.getByRole('heading', { name: 'Chatbot de Tarefas' })).toBeInTheDocument();
    expect(screen.getByTestId('project-media-slot')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Bloco de Notas Vivo/i }));
    expect(screen.getByRole('heading', { name: 'Bloco de Notas Vivo' })).toBeInTheDocument();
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
    expect(resetBtn).toBeInTheDocument();
    fireEvent.click(resetBtn);
    expect(postMessageSpy).toHaveBeenCalledWith(
      { type: 'bloco-demo:reset-sample' },
      window.location.origin,
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('switches technical domains via click and ArrowDown keyboard navigation in TechConstellationSection', () => {
    render(<TechConstellationSection />);
    const frontendTab = screen.getByRole('tab', { name: /Frontend/i });
    const backendTab = screen.getByRole('tab', { name: /Backend/i });

    frontendTab.focus();
    fireEvent.keyDown(frontendTab, { key: 'ArrowDown' });
    expect(backendTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Express v5')).toBeInTheDocument();
  });

  it('renders About, Experience, and functional Contact links from real CV', () => {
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
  });
});
