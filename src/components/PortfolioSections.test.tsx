import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AboutSection } from './AboutSection';
import { ContactSection } from './ContactSection';
import { ExperienceSection } from './ExperienceSection';
import { ProjectsSection } from './ProjectsSection';
import { TechConstellationSection } from './TechConstellationSection';

describe('Portfolio editorial sections', () => {
  it('renders real CV projects, switches active stage, and opens/closes fullscreen live preview', async () => {
    render(<ProjectsSection />);
    expect(screen.getByRole('heading', { name: 'PaulaM_Portifolio' })).toBeInTheDocument();

    // Open fullscreen modal for PaulaM_Portifolio (iframe)
    fireEvent.click(screen.getByTestId('project-fullscreen-trigger'));
    const dialog = screen.getByRole('dialog', {
      name: /Preview em tela cheia: PaulaM_Portifolio/i,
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
    expect(screen.getByRole('heading', { name: 'PaulaM_Portifolio' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /MG Control \/ Tonebase/i }));
    expect(screen.getByRole('heading', { name: 'MG Control / Tonebase' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /ChatBot-Tarefas/i }));
    expect(screen.getByRole('heading', { name: 'ChatBot-Tarefas' })).toBeInTheDocument();
    expect(screen.getByTestId('project-media-slot')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /blocoDeNotasVivo/i }));
    expect(screen.getByRole('heading', { name: 'blocoDeNotasVivo' })).toBeInTheDocument();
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
