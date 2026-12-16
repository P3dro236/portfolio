import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SimulatedBrowser } from './SimulatedBrowser';

describe('SimulatedBrowser', () => {
  it('renders blank white canvas when htmlStep is 0', () => {
    render(
      <SimulatedBrowser
        phase="waiting"
        htmlStep={0}
        cssStep={0}
        viewportMode="desktop"
        mobileMenuFixed={false}
        auditAlert={null}
      />,
    );

    expect(screen.getByTestId('simulated-site-blank')).toBeInTheDocument();
    expect(screen.queryByTestId('simulated-site-content')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Desktop/i })).toBeDisabled();
  });

  it('displays audit alert and nav bug class during auditing, then interactive mobile menu after fix', () => {
    const { rerender } = render(
      <SimulatedBrowser
        phase="auditing"
        htmlStep={6}
        cssStep={8}
        viewportMode="mobile"
        mobileMenuFixed={false}
        auditAlert={{
          id: 'audit-mobile-nav',
          severity: 'warning',
          agent: 'Auditor',
          title: 'Overflow horizontal no menu em 375px',
          detail: 'Links em linha única no cabeçalho móvel.',
          action: 'Substituir por botão colapsável.',
        }}
      />,
    );

    expect(screen.getByTestId('browser-audit-banner')).toBeInTheDocument();
    expect(screen.getByTestId('audit-scanner-overlay')).toBeInTheDocument();
    expect(screen.getByTestId('simulated-site-content')).toHaveClass('kova-nav-bug');

    rerender(
      <SimulatedBrowser
        phase="correcting"
        htmlStep={6}
        cssStep={8}
        viewportMode="mobile"
        mobileMenuFixed
        auditAlert={{
          id: 'audit-mobile-nav',
          severity: 'resolved',
          agent: 'Developer',
          title: 'Menu mobile corrigido',
          detail: 'Navegação colapsada.',
          action: 'Revalidação concluída.',
        }}
      />,
    );

    expect(screen.getByTestId('simulated-site-content')).not.toHaveClass('kova-nav-bug');
    const menuBtn = screen.getByRole('button', { name: 'Alternar menu móvel' });
    expect(menuBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(menuBtn);
    expect(menuBtn).toHaveAttribute('aria-expanded', 'true');
  });

  it('enables manual Desktop/375px viewport toggle after completion', () => {
    render(
      <SimulatedBrowser
        phase="completed"
        htmlStep={6}
        cssStep={8}
        viewportMode="desktop"
        mobileMenuFixed
        auditAlert={null}
      />,
    );

    const desktopBtn = screen.getByRole('button', { name: /Desktop/i });
    const mobileBtn = screen.getByRole('button', { name: /375px/i });
    expect(screen.getByRole('group', { name: 'Alternar largura da viewport' })).toBeInTheDocument();
    expect(desktopBtn).toHaveAttribute('aria-pressed', 'true');
    expect(mobileBtn).toHaveAttribute('aria-pressed', 'false');
    expect(mobileBtn).toBeEnabled();
    expect(screen.getByTestId('simulated-site-content')).toHaveClass('kova-menu-fixed');
    expect(screen.getAllByRole('button', { name: 'Alternar menu móvel' })).toHaveLength(1);

    fireEvent.click(mobileBtn);
    expect(screen.getByTestId('simulated-site-content')).toHaveClass('kova-viewport-mobile');
    expect(desktopBtn).toHaveAttribute('aria-pressed', 'false');
    expect(mobileBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByRole('button', { name: 'Alternar menu móvel' })).toHaveLength(1);
  });

  it('supports project filtering, spec sheet switching, local contact validation, and photo credits disclosure', () => {
    render(
      <SimulatedBrowser
        phase="completed"
        htmlStep={6}
        cssStep={8}
        viewportMode="desktop"
        mobileMenuFixed
        auditAlert={null}
      />,
    );

    // 5 nav links matching PLAN.md & ARCHITECTURE.md
    const nav = screen.getByRole('navigation', { name: 'Navegação Atelier Kova' });
    expect(nav).toHaveTextContent('Projetos');
    expect(nav).toHaveTextContent('Estúdio');
    expect(nav).toHaveTextContent('Processo');
    expect(nav).toHaveTextContent('Serviços');
    expect(nav).toHaveTextContent('Contato');

    // Filter projects by Cultural
    const culturalFilter = screen.getByRole('button', { name: 'Cultural (2)' });
    fireEvent.click(culturalFilter);
    expect(culturalFilter).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('button', { name: /Abrir ficha técnica de Residência Monólito/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Abrir ficha técnica de Galeria Luz Norte/i })).toBeInTheDocument();

    // Switch active spec sheet to Galeria Luz Norte
    fireEvent.click(screen.getByRole('button', { name: /Abrir ficha técnica de Galeria Luz Norte/i }));
    expect(screen.getByRole('heading', { name: /02 · Galeria Luz Norte/i })).toBeInTheDocument();

    // Local contact form validation & demo feedback
    fireEvent.change(screen.getByLabelText('Nome completo'), { target: { value: 'Marina Costa' } });
    fireEvent.change(screen.getByLabelText('E-mail para retorno'), { target: { value: 'marina@exemplo.com' } });
    fireEvent.change(screen.getByLabelText('Resumo do terreno ou programa'), { target: { value: 'Terreno em aclive' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simular envio de consulta' }));
    expect(screen.getByText(/Demonstração local: consulta de Marina Costa/)).toBeInTheDocument();

    // Credits toggle
    const creditsBtn = screen.getByRole('button', { name: 'Ver créditos e licenças' });
    fireEvent.click(creditsBtn);
    expect(creditsBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/Créditos completos registrados em/)).toBeInTheDocument();
  });
});
