---
name: acessibilidade
description: Garante conformidade WCAG 2.2 AA no Atelier Kova com foco visível, estados ARIA sincronizados, alvos táteis >= 44px e suporte a prefers-reduced-motion.
---

# Skill: Acessibilidade e Operação por Teclado

## Quando Usar
Ative esta skill em paralelo à construção do HTML (`Developer`) e na revisão de controles interativos (filtros, ficha técnica, formulário e menu móvel).

## Entradas Necessárias
- `atelier-kova/PLAN.md` (seção 11 — Requisitos de Acessibilidade).
- Componentes interativos de `AtelierKovaSite.tsx`.

## Passo a Passo Operacional
1. **Estados de pressão e expansão**: aplicar `aria-pressed` nos botões de filtro e no seletor `01–04` da ficha técnica; aplicar `aria-expanded` no botão `Menu` móvel e no botão `Ver créditos e licenças`.
2. **Feedback de formulário**: conectar `role="status"` e `aria-live="polite"` à mensagem de validação local do formulário de contato.
3. **Alvos táteis (`>= 44×44px`)**: garantir altura mínima de `44px` em CTAs, campos de formulário, links do menu móvel e filtros em telas estreitas.
4. **Foco e contraste**: definir `outline: 2px solid #8b5e3c; outline-offset: 2px` em `:focus-visible` e manter contraste mínimo `4.5:1` (`#181816` sobre `#F7F5F0` = `16.3:1`; `#5C5952` sobre `#F7F5F0` = `6.2:1`).

## Regras Inegociáveis
- Nunca remover `outline` de `:focus-visible` sem substituto de alto contraste.
- Todo `<img>` informativo deve ter `alt` descritivo em português sem redundâncias como "imagem de".
- Com `prefers-reduced-motion: reduce`, transições de hover e rolagem suave são desativadas imediatamente.

## Exemplos de Código (Certo vs. Errado)

```tsx
/* ERRADO: botão de filtro sem estado acessível e feedback silencioso */
<button onClick={() => setCat('cultural')}>Cultural</button>
{msg && <div>{msg}</div>}

/* CERTO: aria-pressed explícito e região viva para leitores de tela */
<button type="button" aria-pressed={activeCategory === 'cultural'} onClick={() => setCat('cultural')}>
  Cultural (2)
</button>
{formFeedback && (
  <p role="status" aria-live="polite" className="kova-form-feedback">
    {formFeedback}
  </p>
)}
```

## Checklist de Verificação
- [ ] Navegação completa via `Tab` e `Shift+Tab` sem armadilhas de foco.
- [ ] `aria-expanded` atualizado dinamicamente no menu móvel e no painel de créditos.
- [ ] Contraste `>= 4.5:1` em todos os textos e botões.

## Critérios de Pronto (Definition of Done)
Todos os controles interativos operam integralmente por teclado e anunciam corretamente seus estados sem violações de alvo tátil.

## Erros Comuns
- **Omitir `type="button"` em botões fora de envio**: faz com que botões internos disparem `submit` acidental dentro de formulários.
- **Usar `placeholder` no lugar de `<label>`**: prejudica leitores de tela e desaparece ao digitar.
