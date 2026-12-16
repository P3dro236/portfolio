# Branch Atual: `feat/chatbot-interactive-demo`

> **Ciclo de vida:** esta pasta (`docs/actual-branch/`) existe apenas enquanto a branch estiver aberta e **deve ser removida ao realizar o merge na `main`**.

## Motivo da Branch
Tornar o 4º projeto do portfólio (**Chatbot de Tarefas**, baseado no repositório `P3dro236/ChatBot-Tarefas`) 100% interativo no navegador — completando a interatividade dos 4 projetos sem custo de API nem exposição de chaves — e tornar um projeto predominantemente backend visualmente claro para recrutadores, desenvolvedores experientes e visitantes não técnicos.

## O Que Esta Branch Faz
1. **Motor local determinístico (`src/chatbot/`):**
   - `types.ts`, `formatter.ts`, `localExtractor.ts`, `engine.ts` e `engine.test.ts` (6 testes).
   - Espelha fielmente `Controller.js`, `Messages_Repository.js`, memória conversacional multi-turno (`6 turnos / TTL 15 min`), reindexação densa `1..N` ao apagar, bloqueio de `/teste` em `Auth Admin`, preservação de `nota: 0` e fallback automático em erro `503`.
   - Extrator determinístico em PT-BR com suporte a datas relativas/explícitas, tipos, matérias, notas, observações e fluxo de 2–3 turnos.
2. **Grafo de Fluxo Vivo + Simulador WhatsApp:**
   - `src/components/ChatbotFlowGraph.tsx`: grafo SVG interativo com os 9 módulos reais do backend (`WhatsApp`, `Controller.js`, `Auth Admin`, `PostgreSQL`, `Messages_Repo`, `Memória`, `Service + Gemini`, `Fallback`, `Zod Schema`), ramificações animadas por estado e nós clicáveis/acessíveis por teclado.
   - `src/components/ChatbotDemoPanel.tsx`: chat estilizado no padrão **WhatsApp Dark Mode** (`#0b141a` com papel de parede geométrico SVG inline, cabeçalho `#202c33`, pílula `HOJE`, balões `#202c33`/`#005c4b` com rabicho, double-check `#53bdeb` e botão circular `#00a884`), chegada da resposta sincronizada ao término da travessia do grafo (com status `digitando...` e indicador animado enquanto o sinal percorre os nós), input livre, 7 atalhos rápidos, toggle `Simular 503`, botão `Resetar`, painel direito limpo focado no Grafo de Fluxo Vivo + botão **`Inspecionar dados`** (e clique em qualquer nó) abrindo uma visualização dedicada em altura total com trilha dos 9 módulos, JSON/SQL expandido, Tabela `task` e Memória Multi-Turno lado a lado, abas mobile (`Chat WhatsApp` / `Fluxo Backend`) e container centralizado `max-w-[1400px]` com paddings em ultrawide (`xl`/`2xl`).
3. **Integração no Portfólio e Posters em Alta Resolução (`2x` Retina):**
   - `ProjectsSection.tsx` (carregamento imediato do poster ativo), `ProjectFullscreenModal.tsx` (focus trap com `input`/`textarea`), `src/index.css` (`.wa-chat-wallpaper` + compactação em paisagem curta) e testes integrados em `PortfolioSections.test.tsx`.
   - Todos os 4 posters em `public/previews/` recapturados em resolução Retina `2x` e proporção exata `16:9` (`tonebase-poster.png` e `paulam-poster.png` em `2880×1620`; `bloco-de-notas-vivo-poster.png` em `3648×2052` exibindo todos os campos e os 5 botões inferiores acima da faixa de legenda; `chatbot-tarefas-poster.png` em `3072×1728` com os 4 cantos arredondados e barra inferior totalmente livres de recorte).

## Estado Atual
- **Validações:** `typecheck`, `lint`, `test` (11 arquivos / 48 testes) e `build` verdes.
- **Code Review independente:** 2 rodadas concluídas (`0 CRÍTICO`, `0 ALTO`, último `MÉDIO` de 3 turnos corrigido e coberto por teste).
- **Aguardando:** aprovação do mantenedor para remover `docs/actual-branch/`, fazer merge na `main` e dar `push`.
