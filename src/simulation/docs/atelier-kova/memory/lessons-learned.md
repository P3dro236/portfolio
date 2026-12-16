# Lições Aprendidas

## Problema Pontual Resolvido (`AUD-001`)
- O estouro horizontal no cabeçalho em `375px` ocorreu porque 5 links com `white-space: nowrap` e espaçamento horizontal fixo superam a largura útil de `343px` internos do container móvel.
- A substituição por botão `Menu` (`44×44px`, `aria-expanded`) com gaveta vertical eliminou o overflow e preservou acesso aos 5 destinos.

## Recomendações Duráveis
1. Testar explicitamente `scrollWidth <= clientWidth` em `375px` após qualquer alteração no `<header>` ou em grades de projetos.
2. Manter `PLAN.md`, `ARCHITECTURE.md` e o `<nav>` sincronizados pelo mesmo contrato de links para evitar documentação obsoleta.
3. Usar fotografias `.webp` locais com `aspect-ratio` fixo e `CREDITS.md` para preservar performance offline e conformidade de licença.
