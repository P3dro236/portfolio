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
