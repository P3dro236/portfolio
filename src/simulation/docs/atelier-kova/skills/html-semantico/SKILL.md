---
name: html-semantico
description: Estrutura o documento HTML5 completo do Atelier Kova em 6 blocos progressivos antes de qualquer estilização CSS, garantindo landmarks, formulários rotulados e hierarquia de títulos.
---

# Skill: HTML5 Semântico Progressivo

## Quando Usar
Ative esta skill na fase `html_building` (`Developer`), após receber `ARCHITECTURE.md` e antes de aplicar qualquer classe `.css-*`.

## Entradas Necessárias
- `atelier-kova/ARCHITECTURE.md` (hierarquia das 9 partes do site e contrato de 5 links).
- `atelier-kova/memory/decisions.md` (`DEC-001`).

## Passo a Passo Operacional
1. **Bloco 1/6 (`<main>` raiz)**: inicializar o documento semântico em `.raw-html-preview` sem CSS moderno.
2. **Blocos 2/6 e 3/6 (`<header>` + `<nav>`)**: inserir marca `ATELIER KOVA`, selo `Estúdio Fictício` e lista `<ul>` com os 5 links (`Projetos`, `Estúdio`, `Processo`, `Serviços`, `Contato`).
3. **Bloco 4/6 (Hero)**: montar um único `<h1>`, parágrafo introdutório, CTAs `<button type="button">` e o slot textual da imagem principal.
4. **Bloco 5/6 (Corpo editorial)**: construir `<section>` para Projetos (filtros + `<article>`), Ficha Técnica (`<dl>` com `<dt>`/`<dd>`), Estúdio, Processo (`<ol>`), Serviços e Contato (`<form>` com `<label htmlFor>`).
5. **Bloco 6/6 (`<footer>`)**: fechar com endereço ilustrativo, links de seção e linha de créditos expansível.

## Regras Inegociáveis
- **Hierarquia rígida de headings**: exatamente um `<h1>` por página (no Hero); seções principais usam `<h2>`; itens internos usam `<h3>`.
- **Semântica nativa**: usar `<button>` para ações e filtros, `<a href="#...">` para navegação de âncoras, `<dl>` para especificações técnicas e `<ol>` para etapas ordenadas.
- **Slots de imagem antes do CSS**: exibir `[img: <alt> — <arquivo.webp>]` enquanto `cssStep < 6` para provar que o conteúdo faz sentido mesmo sem folha de estilos.

## Exemplos de Código (Certo vs. Errado)

```tsx
/* ERRADO: div clicável sem label e sem semântica de lista/definição */
<div onClick={handleSelect}>Tipologia: Residencial</div>
<input placeholder="Seu e-mail" />

/* CERTO: elementos semânticos nativos e rótulo explicitamente associado */
<dl className="kova-spec-dl">
  <div className="kova-spec-row">
    <dt>Tipologia</dt>
    <dd>Residencial</dd>
  </div>
</dl>
<label htmlFor="kova-email">E-mail para retorno</label>
<input id="kova-email" name="email" type="email" />
```

## Checklist de Verificação
- [ ] Apenas um `<h1>` no documento inteiro.
- [ ] Todos os 4 campos do formulário possuem `<label htmlFor>` correspondente.
- [ ] Os 5 links do `<nav>` apontam para `#kova-projetos`, `#kova-estudio`, `#kova-processo`, `#kova-servicos` e `#kova-contato`.

## Critérios de Pronto (Definition of Done)
Todos os 6 blocos (`HTML 6/6`) renderizam em ordem lógica de leitura sem estilos aplicados, liberando a transição para `css_building`.

## Erros Comuns
- **Pular direto para classes Tailwind/CSS**: viola `DEC-001` e mascara falhas de estrutura ou ordem de leitura.
- **Usar `<div onClick>` no lugar de `<button>`**: impede navegação por teclado (`Enter`/`Space`) e leitores de tela.
