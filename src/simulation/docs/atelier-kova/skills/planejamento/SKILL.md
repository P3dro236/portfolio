---
name: planejamento
description: Conduz o levantamento de requisitos, delimitação de escopo e decomposição de tarefas com critérios de aceite verificáveis antes de qualquer arquitetura ou código.
---

# Skill: Planejamento e Decomposição Coordenada

## Quando Usar
Ative esta skill no **início absoluto** da execução (`Orchestrator`), ao receber um novo prompt do visitante e antes de liberar o `Architect` ou o `Developer`.

## Entradas Necessárias
- Prompt original do visitante (capturado e preservado em `atelier-kova/tasks/task-001.md`).
- Restrições do ambiente de demonstração (execução 100% local, sem backend e sem chamadas externas).

## Passo a Passo Operacional
1. **Interpretar o objetivo real**: separar requisitos funcionais (seções, filtros, ficha técnica, formulário) de restrições de autenticidade (não inventar prêmios ou clientes reais).
2. **Definir o contrato de navegação**: fixar a lista exata de links (`Projetos`, `Estúdio`, `Processo`, `Serviços`, `Contato`) para que `PLAN.md`, `ARCHITECTURE.md` e HTML não divirjam.
3. **Criar `PROJECT.md` e `PLAN.md`**: documentar problema, público, fora de escopo, tokens, breakpoints e riscos.
4. **Decompor `TASKS.md` (`T01–T08`)**: definir dependências explícitas entre leitura de skills, HTML, CSS, auditoria `375px` e correção.

## Regras Inegociáveis
- **Fonte única de verdade**: o mapa de seções em `PLAN.md` deve bater palavra por palavra com os links do `<nav>` implementado.
- **Transparência fictícia**: toda peça textual deve deixar claro que o Atelier Kova é um estúdio conceitual fictício.
- **Bloqueio de encerramento**: `T08` não pode ser concluída enquanto `AUD-001` não tiver parecer `APROVADO PÓS-CORREÇÃO`.

## Exemplos de Código e Especificação (Certo vs. Errado)

```markdown
<!-- ERRADO: tarefa vaga sem critério verificável nem dependência -->
- Fazer o site do estúdio de arquitetura ficar bonito e responsivo.

<!-- CERTO: tarefa atômica com responsável, dependência e critério objetivo -->
| T06 | Corrigir overflow dos 5 links no header 375px | Developer | T05 | Crítica | Botão Menu 44x44px + scrollWidth <= 375px |
```

## Checklist de Verificação
- [ ] `PROJECT.md` e `PLAN.md` criados antes da fase de arquitetura.
- [ ] Contrato de 5 links registrado e compartilhado com `Architect`.
- [ ] Matriz `T01–T08` com dependências e critérios de aceite objetivos.

## Critérios de Pronto (Definition of Done)
Documentação inicial (`PROJECT.md`, `PLAN.md`, `TASKS.md`, `task-001.md`) salva e handoff formal emitido para o `Architect`.

## Erros Comuns
- **Iniciar HTML sem plano fechado**: gera divergência entre nomes de menu (`Serviços` vs. `Processo`) e retrabalho nas seções.
- **Inventar métricas de vaidade**: inserir números falsos de área construída ou prêmios enfraquece a credibilidade técnica da demonstração.
