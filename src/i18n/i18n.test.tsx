import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { DemoStageSection } from '../components/DemoStageSection';
import { SEND_ANIMATION_MS } from '../simulation/timeline';
import { preloadWorkspaceDocs } from '../simulation/workspaceData';
import { LocaleProvider } from './LocaleContext';
import {
  LOCALE_STORAGE_KEY,
  detectBrowserLocale,
  persistLocalePreference,
  resolveInitialLocale,
} from './locale';

const originalLanguageDesc = Object.getOwnPropertyDescriptor(navigator, 'language');
const originalLanguagesDesc = Object.getOwnPropertyDescriptor(navigator, 'languages');

function setBrowserLanguages(languages: string[], primary?: string) {
  Object.defineProperty(navigator, 'languages', {
    configurable: true,
    value: languages,
  });
  Object.defineProperty(navigator, 'language', {
    configurable: true,
    value: primary ?? languages[0] ?? '',
  });
}

describe('Portfolio i18n (PT / EN)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '/');
    class MockIntersectionObserver {
      observe() {}
      disconnect() {}
      unobserve() {}
    }
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    vi.stubGlobal('scrollTo', vi.fn());
  });

  afterEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '/');
    if (originalLanguageDesc) {
      Object.defineProperty(navigator, 'language', originalLanguageDesc);
    }
    if (originalLanguagesDesc) {
      Object.defineProperty(navigator, 'languages', originalLanguagesDesc);
    }
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('detects PT for Portuguese browser locales and EN for all non-Portuguese browser locales', () => {
    setBrowserLanguages(['pt-BR', 'en-US']);
    expect(detectBrowserLocale()).toBe('pt');

    setBrowserLanguages(['pt-PT']);
    expect(detectBrowserLocale()).toBe('pt');

    setBrowserLanguages(['pt']);
    expect(detectBrowserLocale()).toBe('pt');

    setBrowserLanguages(['en-US', 'en']);
    expect(detectBrowserLocale()).toBe('en');

    setBrowserLanguages(['es-ES', 'en']);
    expect(detectBrowserLocale()).toBe('en');

    setBrowserLanguages(['de-DE']);
    expect(detectBrowserLocale()).toBe('en');

    setBrowserLanguages(['ja-JP']);
    expect(detectBrowserLocale()).toBe('en');
  });

  it('respects priority: ?lang query > localStorage > browser language', () => {
    setBrowserLanguages(['en-US']);
    expect(resolveInitialLocale()).toBe('en');

    window.localStorage.setItem(LOCALE_STORAGE_KEY, 'pt');
    expect(resolveInitialLocale()).toBe('pt');

    window.history.replaceState(null, '', '/?lang=en');
    expect(resolveInitialLocale()).toBe('en');
  });

  it('defaults to English automatically when browser language is non-Portuguese and switches cleanly back to PT', async () => {
    setBrowserLanguages(['en-US', 'en']);

    render(<App />);

    // Document lang & title updated for English
    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe('Pedro Henrique Gonçalves — Portfolio');

    // Hero, nav, projects, demo, experience, contact all render in English
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Junior front-end developer. I build interfaces with React.',
      }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('lang-toggle-en')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('lang-toggle-pt')).toHaveAttribute('aria-pressed', 'false');

    // Tonebase uses /en/ URL & English poster in EN mode
    fireEvent.click(screen.getByTestId('project-fullscreen-trigger'));
    const tonebaseIframe = screen.getByTestId('project-fullscreen-iframe');
    expect(tonebaseIframe).toHaveAttribute('src', 'https://tonebase.tech/en/');
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    // Paula Miotto keeps Portuguese live URL as requested, with EN project description
    fireEvent.click(screen.getByRole('button', { name: /Paula Miotto Portfolio/i }));
    expect(
      screen.getByText(/Responsive editorial portfolio for a real fashion client \(site in Portuguese\)/i),
    ).toBeInTheDocument();

    // Bloco de Notas Vivo embeds ?lang=en in EN mode
    fireEvent.click(screen.getByRole('button', { name: /Bloco de Notas Vivo/i }));
    fireEvent.click(screen.getByTestId('project-fullscreen-trigger'));
    expect(screen.getByTestId('project-fullscreen-iframe')).toHaveAttribute(
      'src',
      '/apps/bloco-de-notas-vivo/index.html?lang=en',
    );
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    // Task Chatbot renders in English and processes English messages end-to-end
    fireEvent.click(screen.getByRole('button', { name: /Task Chatbot/i }));
    fireEvent.click(screen.getByTestId('project-fullscreen-trigger'));
    const chatbotDialog = screen.getByRole('dialog', { name: /Fullscreen preview: Task Chatbot/i });
    expect(within(chatbotDialog).getByTestId('chatbot-message-list')).toHaveTextContent(
      /Software Engineering Summary/i,
    );

    const chatInput = within(chatbotDialog).getByTestId('chatbot-demo-input');
    fireEvent.change(chatInput, {
      target: { value: 'Calculus exam tomorrow worth 15 points' },
    });
    fireEvent.click(within(chatbotDialog).getByTestId('chatbot-demo-send'));

    expect(within(chatbotDialog).getByTestId('chatbot-route-summary')).toHaveTextContent(
      /Full pipeline: Memory → Gemini → Zod → PostgreSQL INSERT/i,
    );
    await waitFor(
      () => {
        expect(within(chatbotDialog).getByTestId('chatbot-message-list')).toHaveTextContent(
          /Task Saved!/i,
        );
      },
      { timeout: 3000 },
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    // Switching back to PT via header button persists preference and updates DOM
    fireEvent.click(screen.getByTestId('lang-toggle-pt'));
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('pt');
    expect(document.documentElement.lang).toBe('pt-BR');
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Desenvolvedor front-end júnior. Construo interfaces com React.',
      }),
    ).toBeInTheDocument();

    // Mobile toggle button flips cleanly back to EN
    fireEvent.click(screen.getByTestId('mobile-lang-toggle'));
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('syncs ?lang query parameter only when already present and passes explicit ?lang=pt to Bloco iframe', async () => {
    setBrowserLanguages(['en-US', 'en']);

    // Without ?lang in URL, persistLocalePreference does not pollute the address bar
    persistLocalePreference('pt');
    expect(window.location.search).toBe('');

    // With ?lang=pt in URL, override applies even on en-US browser and Bloco iframe receives ?lang=pt
    window.history.replaceState(null, '', '/?lang=pt');
    render(<App />);

    expect(document.documentElement.lang).toBe('pt-BR');
    fireEvent.click(screen.getByRole('button', { name: /Bloco de Notas Vivo/i }));
    fireEvent.click(screen.getByTestId('project-fullscreen-trigger'));

    const iframe = screen.getByTestId('project-fullscreen-iframe') as HTMLIFrameElement;
    expect(iframe).toHaveAttribute('src', '/apps/bloco-de-notas-vivo/index.html?lang=pt');

    const postMessageSpy = vi.fn();
    Object.defineProperty(iframe, 'contentWindow', {
      configurable: true,
      value: { postMessage: postMessageSpy },
    });
    fireEvent.load(iframe);

    // Switching locale to EN updates ?lang=en in URL and notifies iframe via postMessage WITHOUT reloading src
    fireEvent.click(screen.getByTestId('lang-toggle-en'));
    expect(window.location.search).toBe('?lang=en');
    expect(iframe).toHaveAttribute('src', '/apps/bloco-de-notas-vivo/index.html?lang=pt');
    expect(postMessageSpy).toHaveBeenCalledWith(
      { type: 'bloco-demo:set-lang', lang: 'en' },
      window.location.origin,
    );
  });

  it('renders English AI Demo with intact YAML frontmatter, zero literal asterisks, and English changed badge', async () => {
    await preloadWorkspaceDocs();
    vi.useFakeTimers();

    try {
      render(
        <LocaleProvider initialLocale="en">
          <DemoStageSection />
        </LocaleProvider>,
      );

      fireEvent.click(screen.getByTestId('prompt-send-button'));
      act(() => {
        vi.advanceTimersByTime(SEND_ANIMATION_MS);
      });

      // Step 0 opens skills/planejamento/SKILL.md — YAML frontmatter must stay parsed and clean
      const panel = screen.getByTestId('agent-workspace-panel');
      expect(within(panel).getByTestId('markdown-frontmatter')).toBeInTheDocument();
      expect(panel.textContent).not.toContain('*Simulated workspace artifact');

      // Skip to completion and inspect DELIVERY_SUMMARY.md + Atelier Kova EN site
      fireEvent.click(screen.getByTestId('demo-skip-end'));
      expect(panel.textContent).toContain('Executive Delivery Summary — Atelier Kova');
      expect(panel.textContent).not.toContain('*Note:');
      expect(screen.getByTestId('demo-browser-stage').textContent).toContain(
        'Spaces shaped by natural light, raw materials, and structural clarity.',
      );

      // Open decisions.md via internal link (contains [[CHANGED]] block for DEC-004) and verify English badge
      fireEvent.click(within(panel).getAllByRole('button', { name: 'decisions.md' })[0]);
      expect(panel.textContent).toContain('Updated during simulation');
      expect(panel.textContent).not.toContain('Atualizado na simulação');
    } finally {
      vi.useRealTimers();
    }
  });
});
