# PLAN.md — Plano Mestre do Website Atelier Kova

## 1. Problema e Contexto
Desenvolver a presença digital institucional do **Atelier Kova**, um estúdio fictício de arquitetura contemporânea e design de interiores em São Paulo, evitando dois vícios comuns de páginas geradas automaticamente:
- **Estética genérica de template SaaS:** gradientes decorativos, sombras difusas, cantos excessivamente arredondados e cards idênticos em 3 colunas.
- **Falsa credibilidade:** exibição de prêmios inventados, clientes fictícios tratados como reais ou metragens sem lastro. Todo o conteúdo deve deixar claro o caráter conceitual da demonstração.

## 2. Público-Alvo e Cenários de Leitura
- **Clientes residenciais e institucionais (cenário simulado):** avaliam repertório espacial, clareza de processo, serviços e canal inicial de contato.
- **Visitantes técnicos do portfólio:** inspecionam a evolução do DOM (`HTML 1/6 → 6/6`), a aplicação gradual de camadas CSS (`CSS 1/8 → 8/8`), a detecção do bug em `375px` e a coerência entre documentação e código.

## 3. Objetivos de Produto e Engenharia
1. Comunicar rigor construtivo através de tipografia editorial, espaço negativo e fotografia arquitetônica real sob licença aberta.
2. Garantir separação estrita entre estrutura semântica (HTML5 puro) e camada visual (CSS progressivo), conforme `DEC-001`.
3. Entregar acessibilidade WCAG 2.2 AA (contraste `>= 4.5:1`, foco visível, landmarks e alvos táteis `>= 44×44px`).
4. Operar 100% offline/local no ambiente do navegador simulado, sem CDNs ou chamadas externas em runtime.

## 4. Escopo e Fora de Escopo
- **Dentro do escopo:** 9 blocos funcionais (Header, Hero, Projetos com filtros, Ficha técnica interativa, Estúdio, Processo em 4 etapas, Serviços, Contato com validação local e Rodapé com créditos), responsividade em `1280px`, `768px` e `375px`, e documentação viva sincronizada.
- **Fora do escopo:** CMS administrativo, envio real de e-mail/CRM, mapas interativos externos, animações decorativas contínuas e métricas inventadas.

## 5. Mapa do Site e Contrato de Navegação
Todos os pontos de entrada (`<nav>` do cabeçalho, gaveta móvel e links do rodapé) seguem exatamente estes **5 destinos**:
1. `Projetos` (`#kova-projetos`) — grade assimétrica com filtros + âncora para `#kova-ficha`
2. `Estúdio` (`#kova-estudio`) — método projetual e nota de transparência
3. `Processo` (`#kova-processo`) — 4 etapas numeradas do estudo ao canteiro
4. `Serviços` (`#kova-servicos`) — 3 frentes técnicas em faixas horizontais
5. `Contato` (`#kova-contato`) — endereço ilustrativo e formulário com validação local

## 6. Conteúdo Detalhado por Seção
- **Header:** marca `ATELIER KOVA`, selo `Estúdio Fictício` e 5 links de navegação.
- **Hero:** foto principal `hero-pavilion.webp` (`16:9`), eyebrow contextual, `<h1>` em `Newsreader`, parágrafo declarando o estudo fictício e 2 CTAs (`Ver obras selecionadas`, `Agendar conversa`).
- **Projetos Selecionados:** filtros `Todos (4)`, `Residencial (2)`, `Cultural (2)`, `Interiores (2)` e 4 estudos conceituais (*01 Residência Monólito*, *02 Galeria Luz Norte*, *03 Casa Pátio Travertino*, *04 Pavilhão Terracota*).
- **Ficha Técnica (`#kova-ficha`):** seletor rápido `01–04`, fotografia da obra ativa, memorial curto e lista de parâmetros (`Tipologia`, `Implantação`, `Sistema estrutural`, `Materialidade`, `Estratégia lumínica`, `Natureza do registro`).
- **O Estúdio (`#kova-estudio`):** foto `estudio-pavilhao.webp` e texto sobre leitura do terreno, ventilação cruzada e verdade material.
- **Processo (`#kova-processo`):** `01 Leitura do Lugar e Implantação`, `02 Estudo Volumétrico e Luz`, `03 Projeto Executivo Integrado`, `04 Detalhamento e Obra`.
- **Serviços (`#kova-servicos`):** `Arquitetura Residencial`, `Espaços Culturais e Pavilhões`, `Interiores e Marcenaria Arquitetônica`.
- **Contato (`#kova-contato`):** formulário acessível (`Nome completo`, `E-mail para retorno`, `Tipologia de interesse`, `Resumo do terreno ou programa`) com validação local sem envio externo.
- **Footer:** fundo `#181816`, navegação rápida, aviso de estúdio fictício e linha única de créditos fotográficos com painel expansível e referência a `public/atelier-kova/CREDITS.md`.

## 7. Direção Visual e Curadoria Fotográfica
- **Conceito:** Monografia editorial de arquitetura (papel mineral, fios secos de `1px`, cantos retos `0px`).
- **Fotografias:** 6 arquivos `.webp` locais otimizados (`< 210 KB` cada) convertidos de obras reais em domínio público / Creative Commons (`CREDITS.md`), substituindo antigas placas SVG (`DEC-002`).

## 8. Design Tokens
| Token | Valor | Uso Principal |
| :--- | :--- | :--- |
| `--kova-bg` | `#F7F5F0` | Fundo alabastro principal |
| `--kova-band` | `#EFECE4` | Faixas alternadas e formulário |
| `--kova-ink` | `#181816` | Texto principal, botões primários e rodapé |
| `--kova-muted` | `#5C5952` | Textos secundários e rótulos de ficha |
| `--kova-line` | `#DDD7CB` | Bordas estruturais de `1px` |
| `--kova-clay` | `#8B5E3C` | Eyebrows, numeração e `:focus-visible` |

## 9. Arquitetura de Componentes e Camadas Progressivas
- **Blocos HTML (`htmlStep 1..6`):** `1` `<main>`, `2` `<header>`, `3` `<nav>` (5 links), `4` Hero, `5` Projetos + Ficha + Estúdio + Processo + Serviços + Contato, `6` `<footer>`.
- **Camadas CSS (`cssStep 1..8`):** `.css-typography` → `.css-colors` → `.css-spacing` → `.css-layout` → `.css-backgrounds` → `.css-images` → `.css-buttons` → `.css-polish`.

## 10. Breakpoints e Estratégia Responsiva
- **Desktop (`>= 1024px`):** grade de projetos `7fr / 5fr` alternada, seções em duas colunas e menu horizontal completo.
- **Tablet (`768px`):** container fluido mantendo contraste e leitura sem quebra de tabelas.
- **Mobile (`375px`):** coluna única (`1fr`), espaçamento lateral `16px`, botões `>= 44px` e menu colapsável em botão `Menu` com gaveta vertical (`DEC-004`).

## 11. Requisitos de Acessibilidade e Desempenho
- Um único `<h1>` no Hero; subtítulos sequenciais (`<h2>`, `<h3>`); `<label htmlFor>` explícito em todos os campos; `aria-pressed` em filtros; `aria-expanded` no menu móvel e créditos; `tabular-nums` em códigos e contadores; imagens com `width`/`height` e `loading="lazy"` abaixo da dobra.

## 12. Fases de Execução Multiagente
1. **Planejamento (`Orchestrator`)**: lê `skills/planejamento/SKILL.md`, gera `PROJECT.md`, `PLAN.md`, `TASKS.md`, `task-001.md`.
2. **Arquitetura (`Architect`)**: lê `skills/direcao-de-arte/SKILL.md`, define `ARCHITECTURE.md` e `DEC-001`–`DEC-003`.
3. **HTML Semântico (`Developer`)**: lê `skills/html-semantico/SKILL.md` e `skills/acessibilidade/SKILL.md`, constrói `HTML 1/6 → 6/6`.
4. **CSS Progressivo (`Developer`)**: lê `skills/css-responsivo/SKILL.md`, aplica `CSS 1/8 → 8/8` e fotografias `.webp`.
5. **Auditoria (`Auditor`)**: lê `skills/auditoria-qa/SKILL.md`, testa `1280px` e `375px` e registra `AUD-001`.
6. **Correção & Revalidação (`Developer` + `Auditor`)**: aplica `DEC-004`, revalida `375px` e consolida `DELIVERY_SUMMARY.md`.

## 13. Tarefas, Dependências e Critérios de Aceite
Ver matriz completa de execução e status em tempo real em [TASKS.md](atelier-kova/TASKS.md).

## 14. Riscos Mapeados e Plano de Validação
- **Risco 1 (Overflow em `375px`):** 5 links em `white-space: nowrap` estouram o cabeçalho; mitigado com auditoria dedicada e colapso em `<= 600px` / `.kova-viewport-mobile`.
- **Risco 2 (Desalinhamento docs × código):** prevenido mantendo [PLAN.md](atelier-kova/PLAN.md), [ARCHITECTURE.md](atelier-kova/ARCHITECTURE.md) e `AtelierKovaSite.tsx` sob o mesmo contrato de 5 links e 4 obras.
- **Validação:** verificação visual em `1280px` e `375px`, medição de `scrollWidth <= clientWidth`, teclado (`Tab`/`Enter`) e contraste AA.
