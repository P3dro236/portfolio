# Documentação do Portfólio (`p3dro236.dev`)

Documentação técnica e de produto do portfólio de **Pedro Henrique Gonçalves**, organizada por assunto para oferecer uma visão completa da arquitetura, do design system, das regras de negócio, da operação de build/deploy e do fluxo de desenvolvimento assistido por agentes.

## Mapa da Documentação

### Arquitetura (`docs/arquitetura/`)
- [Visão Geral e Estrutura](./arquitetura/visao-geral.md) — Stack, organização de diretórios, fluxo de renderização e hooks de performance.
- [Simulação Multiagente (`#demo-stage`)](./arquitetura/simulacao-ia.md) — Motor determinístico de 24 etapas (velocidade fixa `3x`), carregamento lazy `?raw`, site fictício **Atelier Kova** e transição FLIP de conclusão.
- [Integração dos Projetos Reais](./arquitetura/integracoes-projetos.md) — Estratégia de exibição dos 4 projetos (`iframe`, app desktop interativo `Bloco de Notas Vivo` via `postMessage` e visão do `Chatbot de Tarefas`).

### Design e Experiência (`docs/design/`)
- [Guia de Identidade Visual, Tipografia e Estilo de Escrita](./design/guia-de-identidade-e-escrita.md) — Referência autocontida (paleta Obsidiana/Papel/Terracota, fontes, tom de voz em 1ª pessoa, fatos verificados e guia de adaptação para README de perfil do GitHub).
- [Design System e Movimento](./design/design-system.md) — Paleta Obsidiana, Papel e Terracota, tipografia self-hosted (`@fontsource`), espaçamento, curvas de animação e otimizações de fluidez.
- [Responsividade e Mobile](./design/responsividade-mobile.md) — Barras horizontais `position: sticky` abaixo de `640px` e em paisagem curta (`<= 30%` da altura útil) e modal fullscreen `100dvh` com áreas seguras.

### Produto (`docs/produto/`)
- [Regras de Negócio e Conteúdo](./produto/regras-de-negocio.md) — Diretrizes editoriais, ordem narrativa das 7 seções, tom em 1ª pessoa, transparência da simulação e privacidade.
- [Roadmap Técnico](./produto/roadmap.md) — Evoluções planejadas, incluindo o sandbox interativo do **Chatbot de Tarefas** (Chat + Grafo de Fluxo Vivo do Backend).

### Operação e Engenharia (`docs/operacao/`)
- [Build, Testes e Deploy](./operacao/build-testes-deploy.md) — Scripts, suíte Vitest (10 arquivos / 42 testes), contrato de `data-testid` e pipeline GitHub Actions (`CI & Deploy Pages`).
- [Fluxo de Agentes e Revisão](./operacao/fluxo-agentes.md) — Separação de papéis entre planejamento, implementação, auditoria independente e critérios de aceitação adotados neste repositório.
