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
});
