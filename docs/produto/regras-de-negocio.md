# Regras de Negócio e Conteúdo

Voltar para [Índice da Documentação](../README.md).

## Diretrizes Editoriais Invioláveis
1. **Veracidade estrita:** não inventar métricas, clientes, prêmios, números de usuários, links ou status de produção.
2. **Voz em 1ª pessoa e tom direto:** toda a narrativa pessoal usa 1ª pessoa (*"Construo"*, *"Estudo"*, *"Desenvolvi"*, *"Estou aberto"*), em linguagem objetiva como numa entrevista técnica, sem slogans promocionais nem jargões inflados.
3. **Público amplo (RH, Devs experientes e clientes/leigos):**
   - Hero escaneável com objetivo, formação e atalhos diretos acima da dobra.
   - Competências sem barras artificiais de percentual: cada tecnologia lista o papel real nos projetos, acompanhada de um resumo em linguagem simples (`plainSummary`).
   - Projetos com prévia interativa e ficha técnica clara.
4. **Zero anotações internas na interface:** nunca expor placeholders de gravação, nomes de arquivos esperados ou rótulos que sugiram uso de modelo de IA real na simulação.
5. **Privacidade em demonstrações:** no projeto **Bloco de Notas Vivo**, toda exibição pública (app embarcado, capturas ou vídeos futuros) deve utilizar **dados 100% fictícios**, sem dados reais de clientes e sem telas de sistemas corporativos (SAP).

## Estrutura das 7 Seções

| Ordem | ID | Título Principal | Propósito |
| :--- | :--- | :--- | :--- |
| `01` | `#inicio` | Desenvolvedor front-end júnior. Construo interfaces com React. | Posicionamento imediato, CTAs, atalhos (GitHub, LinkedIn, Contato) e tela real do MG Control com link para o simulador. |
| `02` | `#sobre` | Trabalho com suporte de TI e desenvolvo para a web. | Contextualização da trajetória prática (Uniube ADS + Help Desk) e 3 pilares de atuação. |
| `03` | `#competencias` | O que eu uso e onde usei. | 7 domínios técnicos em `tablist` WAI-ARIA (Frontend, Backend, Banco de Dados, Infraestrutura, DevOps, Automação, IA). |
| `04` | `#projetos` | Projetos que eu construí. | 4 projetos reais em ordem definida: `1. Tonebase (MG Control)`, `2. Portfólio Paula Miotto`, `3. Bloco de Notas Vivo`, `4. Chatbot de Tarefas`. |
| `05` | `#demo-stage` | Como eu uso agentes de IA para desenvolver. | Demonstração interativa pré-programada (sem IA real) do fluxo multiagente construindo e auditando o site fictício Atelier Kova. |
| `06` | `#experiencia` | Experiência e formação. | Linha do tempo cronológica reversa em 1ª pessoa (Help Desk Uniube, ADS Uniube, Vivo CenterCell, World Tennis Classic). |
| `07` | `#contato` | Vamos conversar? | Seção em papel `#ecece7` com `mailto:`, botão seguro `Copiar e-mail`, LinkedIn, GitHub e link do código-fonte. |

## Regras Específicas por Projeto
- **Tonebase (MG Control):** status `"No ar desde 12/2026"`, destacando painel administrativo restrito separado da área pública; badge `Código privado / uso interno`.
- **Portfólio Paula Miotto:** publicado na Vercel em uso real pela cliente, validado com 138 testes E2E via Chrome DevTools; repositório público vinculado.
- **Bloco de Notas Vivo:** app desktop Electron usado por ~5 colegas e mantido após a saída; demonstração pública rodando no navegador com dados 100% fictícios; repositório público vinculado.
- **Chatbot de Tarefas:** aplicação individual local (WhatsApp + Node.js ESM + Express v5 + Zod + Gemini API + PostgreSQL + 5 suítes em `node --test`); repositório público vinculado.

Ver também: [Roadmap Técnico](./roadmap.md) · [Design System](../design/design-system.md).
