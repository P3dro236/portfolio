# Fluxo de Agentes e Revisão Independente

Voltar para [Índice da Documentação](../README.md).

## Como Este Repositório É Desenvolvido
O desenvolvimento deste portfólio utiliza engenharia assistida por agentes de IA com **separação explícita de responsabilidades** e validação verificável antes de qualquer integração na branch principal (`main`).

## Papéis e Separação de Responsabilidades
1. **Planejamento e Arquitetura (somente leitura):**
   - Inspeciona o estado atual do código e define alterações cirúrgicas, preservando contratos existentes, acessibilidade e identidade visual antes da escrita de código.
2. **Implementação Incremental e Documentação de Branch (`docs/actual-branch/`):**
   - Trabalha sempre em branches dedicadas (`feat/...`, `fix/...`, `docs/...`, `refactor/...`) com commits atômicos no padrão **Conventional Commits**.
   - **Toda nova branch deve criar a pasta `docs/actual-branch/`** (com `README.md`) descrevendo o motivo da branch, o que ela implementa e o estado atual das validações.
   - **No momento do merge para a `main`, a pasta `docs/actual-branch/` deve ser obrigatoriamente removida** (nunca permanecendo na `main`).
   - Mantém o código simples, tipado (sem `any` desnecessário) e sem dependências extras sem justificativa.
3. **Validação Automatizada e Visual:**
   - Executa obrigatoriamente `npm run typecheck`, `npm run lint`, `npm run test` e `npm run build` após cada lote de mudanças.
   - Em mudanças de interface, valida desktop e mobile (`390px` / `360px` / paisagem) verificando console sem erros e ausência de rolagem horizontal indesejada.
4. **Revisão Independente (Code Review somente leitura):**
   - Alterações relevantes são revisadas por um agente diferente do autor, verificando regressões funcionais, acessibilidade, performance, segurança e cobertura de testes.
   - Achados críticos e altos são corrigidos e revalidados antes de propor o merge.

## Critérios de Integração na `main`
- Todos os checks locais e remotos (`CI & Deploy Pages`) verdes.
- Pasta temporária `docs/actual-branch/` removida antes/no ato do merge na `main`.
- Nenhum arquivo temporário, segredo, credencial ou relatório interno incluído no commit.
- Aprovação explícita do mantenedor antes de merge ou `push` na `main`.
- Documentação em `docs/` mantida sincronizada com a arquitetura e o design system vigentes.

Ver também: [Build, Testes e Deploy](./build-testes-deploy.md) · [Regras de Negócio](../produto/regras-de-negocio.md).
