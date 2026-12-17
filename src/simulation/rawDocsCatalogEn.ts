/// <reference types="vite/client" />

const rawModules = import.meta.glob('./docs-en/atelier-kova/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export const RAW_DOCS_CATALOG_EN: Record<string, string> = Object.fromEntries(
  Object.entries(rawModules).map(([modulePath, content]) => {
    const normalized = modulePath.replace(/^\.\/docs-en\//, '');
    return [normalized, content];
  }),
);
