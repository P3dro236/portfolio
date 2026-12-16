# Notas da Correção Responsiva (T06)

## Alteração Aplicada
Ocultação da lista horizontal `.kova-nav-list` em `<= 600px` / `.kova-viewport-mobile` e renderização do botão `Menu` (`44×44px`, `aria-expanded`) conectado à gaveta vertical `.kova-mobile-drawer` com os 5 links em altura mínima de `44px`.

```diff
+<button
+  type="button"
+  onClick={() => setMobileMenuOpen((prev) => !prev)}
+  aria-expanded={mobileMenuOpen}
+  aria-label="Alternar menu móvel"
+  className="kova-mobile-toggle-btn"
+>
+  Menu
+</button>
```

## Verificação em `375px`
- Largura medida pós-correção: `scrollWidth === 375px` (`0` overflow horizontal).
- Abertura e fechamento da gaveta testados com atualização de `aria-expanded`.
