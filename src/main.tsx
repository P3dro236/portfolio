import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/newsreader/300.css';
import '@fontsource/newsreader/400.css';
import '@fontsource/newsreader/400-italic.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import { App } from './App';
import './index.css';

const GestureLabPage = lazy(() => import('./lab/GestureLabPage'));

const isGestureLab =
  typeof window !== 'undefined' &&
  (window.location.pathname === '/lab-gestos' ||
    new URLSearchParams(window.location.search).get('lab') === 'gestos');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isGestureLab ? (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#0e0f0e] font-mono text-xs text-[#a8aba5]">
            Carregando laboratório de gestos...
          </div>
        }
      >
        <GestureLabPage />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
);
