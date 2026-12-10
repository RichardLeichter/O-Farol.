# A Maré que Sussurra

Visual novel de terror cósmico lovecraftiano, criada por **r_leichter**.

Esta é a versão pública do jogo, reconstruída com **fidelidade 100%** à
versão original do Muse: mesmo código-fonte do cliente (`client/src/App.tsx`,
`story.ts`, `theme.css`), mesmas **44 imagens originais** em WebP (conferidas
por sha256, arquivo a arquivo, contra o manifesto de exportação), mesmos
sons sintetizados por WebAudio, mesmas fontes (Cinzel e Crimson Pro) e o
mesmo rodapé “Criado por r_leichter · VERSÃO 8.0.1 — VERSÃO OFICIAL”.

A única diferença em relação ao Muse é a camada de dados: lá, perfis e
saves viviam num servidor; aqui, as mesmas 12 ações de perfil/save/progresso
rodam sobre o `localStorage` do navegador de cada jogador, com os mesmos
formatos, limites e mensagens (ver `docs/SEMANTICA-SERVIDOR.md`). Nenhuma
tela, texto, imagem ou som muda.

## Como rodar

```bash
npm install
npm run dev     # decodifica as imagens e sobe o Vite
npm run build   # decodifica as imagens e gera dist/
```

As imagens originais viajam no repositório em base64 (`assets-b64/*.b64`),
porque o transporte de arquivos é somente texto. No build,
`tools/decode-assets.mjs` decodifica cada uma para `client/src/assets/` e
confere o sha256 contra `assets-b64/manifest.json` — se qualquer byte
divergir, o build falha.

## Estrutura

- `client/src/` — o jogo (interface, história, tema, sons e o adaptador de dados)
- `client/src/api.ts` — adaptador localStorage das 12 ações originais
- `client/src/shims/` — equivalentes locais dos dois símbolos do SDK do Muse
- `assets-b64/` — as 44 imagens originais em base64 + manifesto de hashes
- `server/src/` — código original do servidor, mantido como referência
- `docs/` — arquitetura e semântica completa das ações
- `export-manifest.json` — manifesto fiel da exportação (hashes de tudo)

Saves e perfis ficam no navegador de cada jogador (sem conta e sem
servidor). A verificação de jogadores pelo WhatsApp é uma etapa futura.

<!-- redeploy: verificacao de disponibilidade -->
