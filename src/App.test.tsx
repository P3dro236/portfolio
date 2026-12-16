import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { SEND_ANIMATION_MS } from './simulation/timeline';

describe('App integration flow', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    class MockIntersectionObserver {
      observe() {}
      disconnect() {}
      unobserve() {}
    }
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('renders sections in the 7-part narrative order with AI demo positioned mid-page and functional', () => {
    const { container } = render(<App />);

    const sectionIds = Array.from(container.querySelectorAll('main > section')).map((s) => s.id);
    expect(sectionIds).toEqual([
      'inicio',
      'sobre',
      'competencias',
      'projetos',
      'demo-stage',
      'experiencia',
      'contato',
    ]);

    expect(screen.getByTestId('floating-prompt-box')).toBeInTheDocument();
    expect(screen.queryByTestId('expanded-workbench')).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('prompt-send-button'));

    act(() => {
      vi.advanceTimersByTime(SEND_ANIMATION_MS);
    });

    expect(screen.queryByTestId('floating-prompt-box')).not.toBeInTheDocument();
    expect(screen.getByTestId('expanded-workbench')).toBeInTheDocument();
    expect(screen.getByTestId('simulated-site-blank')).toBeInTheDocument();
    expect(screen.getByTestId('agent-workspace-panel')).toBeInTheDocument();

    // Playback controls & mobile tabs are rendered and interactive
    expect(screen.getByTestId('demo-play-pause')).toBeInTheDocument();
    expect(screen.getByTestId('demo-prev-step')).toBeInTheDocument();
    expect(screen.getByTestId('demo-next-step')).toBeInTheDocument();
    expect(screen.getByTestId('demo-speed-toggle')).toHaveTextContent('1x');
    fireEvent.click(screen.getByTestId('demo-speed-toggle'));
    expect(screen.getByTestId('demo-speed-toggle')).toHaveTextContent('2x');

    const siteTab = screen.getByTestId('demo-mobile-tab-site');
    const docsTab = screen.getByTestId('demo-mobile-tab-docs');
    expect(siteTab).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(docsTab);
    expect(docsTab).toHaveAttribute('aria-selected', 'true');

    act(() => {
      vi.advanceTimersByTime(80000);
    });

    const restartBtn = screen.getByTestId('restart-simulation-button');
    expect(restartBtn).toBeInTheDocument();

    fireEvent.click(restartBtn);
    expect(screen.getByTestId('floating-prompt-box')).toBeInTheDocument();
    expect(screen.queryByTestId('expanded-workbench')).not.toBeInTheDocument();
  });
});
