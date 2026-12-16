# Relatório Técnico de Auditoria — AUD-001

## Resumo Executivo
Auditoria independente conduzida pelo **Auditor** (seguindo [auditoria-qa/SKILL.md](atelier-kova/skills/auditoria-qa/SKILL.md)) sobre a build `CSS 8/8` nos viewports `1280px` e `375px`.

## Problema Identificado (`AUD-001` · Severidade ALTA)
- **Critério Afetado:** Responsividade Mobile (`375px`) e Alvo Tátil (`>= 44×44px`)
- **Resumo:** O cabeçalho `.kova-header` apresenta **overflow horizontal** em `375px` porque os 5 links de navegação permanecem em linha única.

## Como Reproduzir
1. Carregar a página com todas as camadas `CSS 8/8` aplicadas.
2. Alternar a largura do navegador simulado para **`375px`**.
3. Inspecionar a largura de `.kova-header-inner` e `.kova-nav-list`: os itens `Projetos`, `Estúdio`, `Processo`, `Serviços` e `Contato` ultrapassam a borda direita do viewport (`scrollWidth > 375px`).

## Causa Raiz
A regra `.kova-nav-list` aplica `display: flex; white-space: nowrap; gap: 18px` sem regra de colapso para `.kova-viewport-mobile` ou `@container (max-width: 600px)`. Somada à marca `ATELIER KOVA`, a largura mínima excede `375px`.

## Correção Proposta (Diff)
```diff
-.raw-html-preview.kova-viewport-mobile .kova-nav-list {
-  display: flex;
-  white-space: nowrap;
-}
+.raw-html-preview.kova-viewport-mobile.kova-menu-fixed .kova-nav-list {
+  display: none;
+}
+.raw-html-preview.kova-viewport-mobile.kova-menu-fixed .kova-mobile-toggle {
+  display: block;
+}
+.raw-html-preview.kova-viewport-mobile.kova-menu-fixed .kova-mobile-toggle-btn {
+  min-width: 44px;
+  min-height: 44px;
+}
```

[[CHANGED]]
## Nova Verificação Pós-Correção
- **Status:** {{AUDIT_STATUS}}
- **Evidência:** {{AUDIT_VERIFICATION}}
[[/CHANGED]]
