# Branch Atual: `fix/bloco-poster-zoom`

> **Ciclo de vida:** esta pasta (`docs/actual-branch/`) existe apenas enquanto a branch estiver aberta e **deve ser removida ao realizar o merge na `main`**.

## Motivo da Branch
Ajustar o enquadramento (zoom) do poster estático de **Bloco de Notas Vivo** (`public/previews/bloco-de-notas-vivo-poster.png`) para aproximar a janela do aplicativo no card da seção `#projetos`, mantendo resolução Retina `2x`, proporção exata `16:9` e deixando visível apenas o primeiro botão verde (`+`) na parte inferior, acima da faixa de legenda.

## O Que Esta Branch Faz
1. Recaptura `public/previews/bloco-de-notas-vivo-poster.png` em resolução Retina `2x` e proporção exata `16:9`, com enquadramento mais próximo da janela do Electron + guia lateral e corte limpo logo abaixo do primeiro botão verde (`+`), sem exibir os botões inferiores subsequentes nem deixar espaço ocioso excessivo nas laterais.
2. Valida visualmente o card em `http://localhost:5173/#projetos` (fora de tela cheia) e executa `typecheck`, `lint`, `test` e `build`.
