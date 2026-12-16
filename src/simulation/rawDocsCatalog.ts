/// <reference types="vite/client" />

const rawModules = import.meta.glob('./docs/atelier-kova/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export const RAW_DOCS_CATALOG: Record<string, string> = Object.fromEntries(
  Object.entries(rawModules).map(([modulePath, content]) => {
    const normalized = modulePath.replace(/^\.\/docs\//, '');
    return [normalized, content];
  }),
);
