# Guia de Identidade Visual, Tipografia e Estilo de Escrita (`p3dro236.dev`)

Voltar para [Índice da Documentação](../README.md).

> **Objetivo deste documento:** servir como referência única e autocontida para reaplicar fielmente a estética, as cores, a tipografia e o tom de voz do portfólio **p3dro236.dev** em outros contextos — especialmente na reconstrução do **README de perfil do GitHub (`P3dro236/P3dro236`)**, banners SVG, badges, documentação de repositórios e textos públicos.

---

## 1. Essência Visual (O Que Define o Estilo)

A linguagem visual do portfólio é **direta e ancorada no produto real**: títulos em sans larga, telas de verdade dos projetos e um único acento de cor. Nada na página existe só para decorar.

### O que SEMPRE usar
- **Superfícies minerais escuras (Obsidiana)** com hierarquia sutil entre fundo, card e área recuada.
- **Inversão de polaridade pontual em Papel mineral (`#ecece7`)** quando houver bloco de encerramento/contato ou versão light mode.
- **Um único acento quente (Terracota `#d96b43` no escuro / `#9a3412` no claro)** usado com parcimônia para chamar atenção no lugar certo (seleção ativa, datas e CTA principal).
- **Linhas finas estruturais (`1px` hairline)** separando blocos com clareza, em vez de cards brilhantes ou sombras pesadas.
- **Tela real de um projeto no hero** (hoje, o MG Control). Se a imagem mudar, continua sendo captura de um produto meu, nunca ilustração genérica.
- **Títulos que se explicam sozinhos**, sem rótulo acima.

### O que NUNCA usar (Anti-Slop)
- Numeração decorativa (`01`, `02`, `01 / 07`) em seções, pilares, abas ou projetos. Número só quando a ordem importa (passos de um tutorial).
- Rótulo pequeno em caixa alta acima de título (*eyebrow*), com ou sem `letter-spacing`.
- Fonte serifada, itálico ou cor em uma palavra isolada do título, e tracking negativo.
- Pontinhos (`·`) para juntar informações. Use vírgula, "na", "com" ou quebre a linha.
- Fonte mono em texto comum. Ela é só para código, URL e datas.
- Fade-in ou deslize de seções ao rolar e na abertura da página. Movimento só responde a uma ação do visitante.
- Seta (`→`, `↗`) decorando botão ou link, pílula de status e card dentro de card.
- Interação que precisa de instrução para ser entendida (seleção por tempo de hover, cursor magnético, som).
- Gradientes decorativos, brilho neon, glassmorphism/`backdrop-blur` exagerado ou fundos roxos/azuis genéricos de "template dev".
- Barras artificiais de porcentagem de domínio (`React 85%`, `Node 70%`) ou nuvens gigantes de dezenas de badges coloridos sem contexto.
- Cards genéricos de estatísticas de GitHub com cores desalinhadas da paleta (ex.: temas padrão azul/roxo/rosa).
- Emojis em excesso ou decoração visual que compete com o texto.

---

## 2. Paleta Oficial de Cores

### Modo Escuro (Obsidiana Mineral — Padrão Principal)
| Papel | Token no Portfólio | Hex / RGBA | Uso recomendado (Web, SVG, Badges) |
| :--- | :--- | :--- | :--- |
| Fundo principal | `--bg-canvas` | `#0e0f0e` | Canvas principal de banners SVG e páginas |
| Fundo recuado | `--bg-recessed` | `#0a0b0a` | Faixas secundárias, fundo de código ou molduras internas |
| Superfície / card | `--bg-surface` | `#161816` | Blocos de destaque, cards de projeto, fundo de badges |
| Superfície elevada | `--bg-elevated` | `#1e211e` | Hover, estados ativos sutis, divisórias de destaque |
| Texto principal | `--text-primary` | `#ecece7` | Títulos, nomes de projetos, texto principal |
| Texto secundário | `--text-secondary` | `#a8aba5` | Parágrafos, descrições de projetos e experiência |
| Texto discreto / meta | `--text-muted` | `#868a83` | Datas e informações secundárias |
| Borda fina (`1px`) | `--border-hairline` | `rgba(236, 236, 231, 0.10)` (sólido aprox.: `#242624`) | Linhas divisórias, contornos de cards |
| Borda forte (`1px`) | `--border-strong` | `rgba(236, 236, 231, 0.22)` (sólido aprox.: `#3d3f3c`) | Contorno de botões e badges interativos |
| **Acento único (Terracota)** | `--accent` | **`#d96b43`** | Seleção ativa, datas e CTA |
| Estado concluído | `--accent-done` | `#6faf84` | Status online / no ar / concluído |
| Estado de alerta / nota | `--accent-warn` | `#d4a359` | Avisos discretos ou status em construção |

### Modo Claro (Papel Mineral — Inversão de Polaridade / Light Mode do GitHub)
| Papel | Token no Portfólio | Hex / RGBA | Uso recomendado |
| :--- | :--- | :--- | :--- |
| Fundo claro (Papel) | `--bg-paper` | `#ecece7` | Fundo de banner/card para GitHub Light Mode |
| Superfície clara sutil | — | `#e2e2dc` | Card secundário sobre Papel |
| Texto principal | `--ink-paper` | `#0e0f0e` | Títulos e texto principal sobre claro |
| Texto secundário | — | `#464843` | Descrições sobre Papel (alto contraste) |
| Texto discreto / meta | — | `#63665f` | Metadados sobre Papel |
| Borda fina (`1px`) | — | `rgba(14, 15, 14, 0.14)` (sólido aprox.: `#cccdc7`) | Divisórias sobre claro |
| **Acento sobre Papel** | `--accent-editorial-on-paper` | **`#9a3412`** | Terracota escurecido para contraste WCAG AA/AAA no claro |

---

## 3. Tipografia e Hierarquia

| Papel | Família Oficial | Pesos | Características |
| :--- | :--- | :--- | :--- |
| **Display / Títulos** | `Archivo Variable` (sans larga) | `600` | `font-stretch: 110%`, tracking `0`, entrelinha `1.05`–`1.1`. Já vem na classe `.font-display`. |
| **Interface / Corpo** | `Plus Jakarta Sans` (sans geométrica limpa) | `400`, `500`, `600` | Leitura limpa e moderna para parágrafos, listas e botões. |
| **Código, URL e datas** | `JetBrains Mono` (monoespaçada) | `400`, `500` | Só nesses três usos. Nunca em rótulos, botões, status ou frases. |

### Exceção: Atelier Kova
O site fictício da demonstração usa `Newsreader` via `--font-kova`. Essa serifada pertence só a ele e não volta para o portfólio.

---

## 4. Estilo de Escrita e Tom de Voz

### Princípios Invioláveis
1. **Sempre em 1ª pessoa:** fale como o próprio Pedro (*"Construo"*, *"Estudo"*, *"Desenvolvi"*, *"Trabalho com"*), nunca na 3ª pessoa distante (*"Pedro desenvolve..."*).
2. **Direto, como numa entrevista técnica:** diga exatamente o que a coisa é, o que você fez e onde usou. Se uma frase soa como propaganda, slogan motivacional ou texto inflado por IA, reescreva de forma simples.
3. **Zero exagero e zero métrica inventada:** nunca invente números de usuários, prêmios, porcentagens de ganho de performance, clientes ou status de deploy.
4. **Clareza para 3 públicos ao mesmo tempo:** um recrutador de RH precisa entender em 10 segundos quem você é e onde clicar; um desenvolvedor sênior precisa ver decisões técnicas concretas; uma pessoa não técnica precisa entender para que cada projeto serve sem jargão desnecessário.
5. **Tecnologias sempre ligadas ao uso real:** em vez de jogar listas soltas ou barras de progresso, explique brevemente *onde* ou *para quê* cada tecnologia foi usada.

### Exemplos Reais (Evite vs. Use)
| Evite (genérico / forçado / "cringe") | Use (tom oficial do portfólio) |
| :--- | :--- |
| *"Apaixonado por transformar ideias em experiências digitais incríveis e escaláveis."* | *"Desenvolvedor front-end júnior. Construo interfaces com React."* |
| *"Soluções de alta performance arquitetadas com excelência e calma estrutural."* | *"Trabalho com suporte de TI e desenvolvo para a web."* |
| *"Stack de ponta que domino para entregar resultados extraordinários."* | *"O que eu uso e onde usei."* |
| *"Projetos inovadores que impactam usuários em produção."* | *"Projetos que eu construí."* |
| *"Vamos revolucionar o futuro construindo algo com intenção!"* | *"Vamos conversar?"* |
| *"Utilizo IA de última geração para potencializar o desenvolvimento."* | *"Uso agentes separados para planejar, implementar e revisar, e registro as decisões em Markdown."* |

### Vocabulário
- **Preferir:** construo, desenvolvi, mantenho, uso, validei, organizei, em produção, uso real, local, dados fictícios, testes unitários/E2E, suporte de TI.
- **Evitar:** apaixonado, entusiasta, ninja, rockstar, disruptivo, inovador, escalável (sem evidência), alta performance (sem medição), soluções sob medida, jornadas imersivas, ecossistema robusto.

---

## 5. Fatos Reais e Conteúdo Verificado (Fonte de Verdade)

> Nunca altere nem invente fatos abaixo ao redigir o README do perfil.

- **Nome:** Pedro Henrique Gonçalves
- **Posicionamento:** Desenvolvedor front-end júnior (construindo interfaces com React, Tailwind, Node.js e PostgreSQL).
- **Formação:** Análise e Desenvolvimento de Sistemas na Uniube (2º semestre).
- **Atuação atual:** Jovem Aprendiz em Suporte de TI / Help Desk (Uniube).
- **Localização:** Uberaba, MG (Brasil).
- **Portfólio no ar:** `https://p3dro236.dev`
- **E-mail profissional:** `contato@p3dro236.dev`
- **GitHub:** `https://github.com/P3dro236`
- **Idiomas:** Português (nativo) e Inglês avançado (C1).

### Os 4 Projetos Reais (Ordem Oficial do Portfólio)
1. **Tonebase (MG Control)** — *No ar desde 12/2026*
   - Site publicado em `https://tonebase.tech/pt/` com painel administrativo restrito separado da área pública. Código privado.
2. **Portfólio Paula Miotto** — *No ar (Vercel)*
   - Site publicado em `https://paulamiotto.vercel.app/` para cliente real, validado com testes E2E automatizados. Repositório público (`P3dro236/PaulaM_Portifolio`).
3. **Bloco de Notas Vivo** — *App desktop usado por cerca de 5 colegas*
   - Aplicativo desktop de validação pré-SAP criado na operação e adotado por cerca de 5 colegas para conferir dados antes de lançar no sistema. Repositório público (`P3dro236/blocoDeNotasVivo`), com demonstração interativa de dados 100% fictícios no portfólio.
4. **Chatbot de Tarefas** — *Roda localmente, com demo interativa no portfólio*
   - Chatbot WhatsApp e API REST em Node.js (ESM), Express v5, Zod, API do Gemini e PostgreSQL para organização acadêmica. Repositório público (`P3dro236/ChatBot-Tarefas`).

### Competências por Contexto (Resumo Oficial)
- **Frontend:** sites e interfaces que funcionam no computador e no celular (`React`, `TypeScript`, `Tailwind CSS`, `HTML/CSS`, acessibilidade e testes).
- **Backend:** APIs REST em `Node.js` (`Express`), com validação das entradas (`Zod`).
- **Banco de Dados:** modelagem e persistência em `PostgreSQL`.
- **Infraestrutura:** servidores `Linux` e suporte de TI.
- **DevOps:** `Git`, `GitHub Actions` e publicação dos projetos (`GitHub Pages`, `Vercel`).
- **Automação:** testes automatizados (`Vitest`, Testing Library, testes E2E).
- **Inteligência Artificial:** agentes de IA com processo documentado em Markdown e a API do Gemini.

### Regras de Privacidade
- Nunca incluir telefone pessoal, caminhos internos de computador local (`C:\Users\...`), segredos ou telas/dados reais de clientes ou do SAP.
- Qualquer menção à demonstração de IA do portfólio deve deixar claro que é uma **simulação local pré-programada, sem chamadas reais de IA**.

---

## 6. Como Traduzir Este Estilo para o README do Perfil GitHub (`P3dro236`)

Como o Markdown do GitHub restringe CSS arbitrário, a fidelidade ao portfólio vem de **composição limpa + SVGs sob medida**:

1. **Cabeçalho / Banner em SVG com suporte Dark & Light (`<picture>`):**
   - Crie dois SVGs leves no repositório `P3dro236` (`assets/header-dark.svg` com fundo `#0e0f0e`, borda `#242624`, texto `#ecece7`, acento `#d96b43`; e `assets/header-light.svg` com fundo `#ecece7`, borda `#cccdc7`, texto `#0e0f0e`, acento `#9a3412`) alternados via `<source media="(prefers-color-scheme: dark)">`.
   - Use tipografia limpa no SVG: título curto em sans larga (`Archivo`, fallback `Helvetica Neue, Arial, sans-serif`), sem rótulo acima, e link direto `p3dro236.dev`.
2. **Estrutura escaneável:**
   - Organize o README em poucas seções diretas (Sobre, Projetos, O que eu uso, Contato), sem numeração, separadas por linhas horizontais sutis (`---`).
   - Mantenha a versão em Português alinhada ao portfólio (e, se mantiver versão em Inglês, preserve exatamente o mesmo tom seco, direto e em 1ª pessoa).
3. **Badges minimalistas (se usar):**
   - Preferir estilo `flat-square` com fundo `#161816`, label `#0e0f0e` e acento único `#d96b43` (ou links limpos em texto/tabela), evitando arco-íris de cores conflitantes.
   - Linkar o portfólio (`https://p3dro236.dev`) em destaque no topo (substituindo qualquer texto antigo de *"em breve"* ou *"em planejamento"*).
4. **Projetos em formato de tabela ou ficha curta:**
   - Listar os 4 projetos reais na ordem oficial, com status real, 1 frase objetiva do que faz e link direto (sem listar repositórios privados quebrados sem aviso).
5. **Conferência antes de publicar:**
   - Verificar se o LinkedIn utilizado está confirmado com o usuário.
   - Confirmar se algum repositório citado está privado ou público (ex.: `MG300-WEBAPP`) antes de manter o link.

---

Ver também: [Design System e Movimento](./design-system.md) · [Regras de Negócio e Conteúdo](../produto/regras-de-negocio.md).
