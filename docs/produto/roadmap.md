# Roadmap Técnico

Voltar para [Índice da Documentação](../README.md).

## 1. Próximo Marco Prioritário — Demo Interativa do `Chatbot de Tarefas`
Objetivo: tornar o 4º projeto (`04 · Chatbot de Tarefas`, hoje exibido como diagrama estático de 3 passos) **100% interativo no navegador**, completando a experiência interativa dos 4 projetos do portfólio sem custo de API nem exposição de chaves.

### Arquitetura Planejada (fiel ao repositório `P3dro236/ChatBot-Tarefas`)
- **Modal em 2 painéis no desktop (e abas `Chat` / `Fluxo Backend` no mobile `< 1024px`):**
  1. **Chat estilo WhatsApp (esquerda):**
     - Input livre + chips de teste rápido (`Prova de Cálculo amanhã valendo 15 pontos`, `Trabalho de Banco de Dados`, `sexta-feira`, `todas`, `apagar 1`, `comandos`, `/teste`).
     - Formatação fiel a `Messages_Repository.js` (`*ID*`, `*Titulo*`, `*Materia*`, `*Nota*`, `*Data* de entrega`, `*Observacoes*`, `Atividade Salva! ✅`).
  2. **Grafo de Fluxo Vivo do Backend (direita):**
     - Visualização em SVG leve (Obsidiana + Terracota/Verde/Âmbar, sem bibliotecas pesadas) mostrando o sinal percorrendo os **módulos reais** do repositório conforme cada mensagem:
       - `WhatsApp` → `Controller.js` (roteamento)
       - Desvios reais: `comandos` (resposta direta), `/teste` (`Auth Admin` bloqueado), `todas` / `apagar <id>` (direto ao `PostgreSQL task 1..N` com reindexação densa, sem chamar IA) e texto livre (`Memória 6 turnos` → `Service.js + Gemini` com opção **Simular 503 → Fallback** → `Validação Zod` → loop na memória se `sucesso: false`, ou `PostgreSQL INSERT` + limpeza da memória + `Formatter` se `sucesso: true`).
     - **Inspetor clicável por nó:** clicar em qualquer nó exibe o payload real daquele estágio (JSON estruturado, turnos na memória ou tabela `task` atualizada).
- **Motor local (`src/chatbot/`):** replica o `Controller`, memória multi-turno, reindexação `1..N` e validação do schema usando um extrator determinístico em PT-BR (datas relativas reais, tipos, matérias, notas e combinação com histórico).
- **Entrega prevista:** poster `16:9` em `public/previews/chatbot-tarefas-poster.png`, suíte unitária do motor e integração testada em desktop e mobile.

## 2. Identidade Visual Própria (Logo SVG)
- Desenvolver um símbolo geométrico autoral (independente de iniciais `PG`, legível em `16×16px`, funcional em 1 cor sólida sobre Obsidiana e Papel) para substituir o ponto do `PlatformHeader` e o favicon provisório em `index.html`.

## 3. Melhorias Incrementais de Metadados
- Alinhar `og:description` em `index.html` ao tom editorial atual e adicionar imagem Open Graph `1200×630` dedicada.

Ver também: [Integração dos Projetos](../arquitetura/integracoes-projetos.md) · [Build, Testes e Deploy](../operacao/build-testes-deploy.md).
