import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Locale } from '../i18n/locale';
import { createInitialSnapshot } from './timeline';

describe('workspaceData cold-cache lazy loading and locale switching', () => {
  afterEach(() => {
    vi.resetModules();
    vi.doUnmock('./rawDocsCatalogEn');
    vi.doUnmock('./rawDocsCatalog');
  });

  it('keeps getFileContent pure, defers loading while disabled, and switches cleanly from warm EN to cold PT', async () => {
    vi.resetModules();
    const mod = await import('./workspaceData');
    const snapshot = createInitialSnapshot();

    // Cold cache: getFileContent is pure and does not trigger loading
    expect(mod.isWorkspaceDocsLoaded('en')).toBe(false);
    expect(mod.isWorkspaceDocsLoaded('pt')).toBe(false);
    expect(mod.getFileContent('atelier-kova/agents/orchestrator.md', snapshot, 'en')).toContain(
      'Loading workspace documentation...',
    );

    function Harness({ locale, enabled }: { locale: Locale; enabled: boolean }) {
      const status = mod.useWorkspaceDocsStatus(locale, enabled);
      const content = mod.getFileContent('atelier-kova/agents/orchestrator.md', snapshot, locale);
      return (
        <div>
          <span data-testid="status">{status}</span>
          <pre data-testid="content">{content}</pre>
        </div>
      );
    }

    // Disabled hook (e.g. closed WindowsFileExplorer) does NOT trigger preload
    const { rerender } = render(<Harness locale="en" enabled={false} />);
    expect(screen.getByTestId('status')).toHaveTextContent('idle');
    expect(mod.isWorkspaceDocsLoaded('en')).toBe(false);

    // Enabling triggers lazy EN catalog load -> ready
    rerender(<Harness locale="en" enabled={true} />);
    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('ready');
    });
    expect(screen.getByTestId('content')).toHaveTextContent('Agent: Orchestrator');
    expect(mod.isWorkspaceDocsLoaded('pt')).toBe(false);

    // Switching live from warm EN to cold PT transitions cleanly and renders PT without getting stuck
    rerender(<Harness locale="pt" enabled={true} />);
    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('ready');
      expect(screen.getByTestId('content')).toHaveTextContent('Agente: Orchestrator');
    });
  });

  it('handles chunk load failure without unhandled rejections and recovers on retry', async () => {
    vi.resetModules();
    let shouldFail = true;
    vi.doMock('./rawDocsCatalogEn', () => {
      if (shouldFail) {
        throw new Error('Simulated chunk failure');
      }
      return {
        RAW_DOCS_CATALOG_EN: {
          'atelier-kova/agents/orchestrator.md': '# Agent: Orchestrator (Recovered)',
        },
      };
    });

    const mod = await import('./workspaceData');
    const snapshot = createInitialSnapshot();

    function ErrorHarness({ enabled }: { enabled: boolean }) {
      const status = mod.useWorkspaceDocsStatus('en', enabled);
      const content = mod.getFileContent('atelier-kova/agents/orchestrator.md', snapshot, 'en');
      return (
        <div>
          <span data-testid="status">{status}</span>
          <pre data-testid="content">{content}</pre>
        </div>
      );
    }

    render(<ErrorHarness enabled={true} />);

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('error');
    });
    expect(screen.getByTestId('content')).toHaveTextContent(
      'Could not load workspace documentation.',
    );

    // Clearing the transient failure allows retry to succeed cleanly
    shouldFail = false;
    await act(async () => {
      await mod.preloadWorkspaceDocs('en');
    });

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('ready');
      expect(screen.getByTestId('content')).toHaveTextContent('Agent: Orchestrator (Recovered)');
    });
  });
});
