import '@testing-library/jest-dom';
import { preloadWorkspaceDocs } from '../simulation/workspaceData';

// Default jsdom browser language to pt-BR so existing Portuguese test suites remain deterministic;
// dedicated i18n tests explicitly stub navigator.language / navigator.languages for non-PT locales.
if (typeof navigator !== 'undefined') {
  Object.defineProperty(navigator, 'language', {
    configurable: true,
    value: 'pt-BR',
  });
  Object.defineProperty(navigator, 'languages', {
    configurable: true,
    value: ['pt-BR', 'pt'],
  });
}

await Promise.all([preloadWorkspaceDocs('pt'), preloadWorkspaceDocs('en')]);
