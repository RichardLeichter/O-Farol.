# A Maré que Sussurra

Visual novel de terror cósmico lovecraftiano, criada por **r_leichter**.

Esta é a versão pública do jogo, sincronizada com **fidelidade 100%** à
versão 10.0.5 do Muse: mesmo cliente (`client/src/App.tsx`, `story.ts`,
`theme.css`), mesmas **158 imagens WebP** e o favicon do farol (PNG/ICO),
conferidos por sha256 contra o manifesto de exportação, mesmos sons sintetizados por WebAudio, mesmas
fontes (Cinzel e Crimson Pro) e o rodapé “Criado por r_leichter ·
VERSÃO 10.0.5 — VERSÃO OFICIAL”.

A única diferença estrutural em relação ao Muse é a camada de dados: lá,
perfis e saves viviam num servidor; aqui, as mesmas **13 ações** de
perfil/save/progresso rodam sobre o `localStorage` do navegador de cada
jogador, com os mesmos formatos, limites, merges e mensagens em português
(ver `docs/SEMANTICA-SERVIDOR.md`). Nenhuma tela, texto, imagem ou som
muda por causa disso.

## Como rodar

```bash
npm install
npm run dev     # decodifica as imagens e sobe o Vite
npm run build   # decodifica as imagens e gera dist/
npm run typecheck
```

As imagens originais viajam no repositório em base64 (`assets-b64/*.b64` e
partes `.b64.partNNN`), porque o transporte de arquivos é somente texto.
No build, `tools/decode-assets.mjs` decodifica cada uma para
`client/src/assets/` seguindo a lista explícita de partes do manifesto e
confere o sha256 contra `assets-b64/manifest.json` — se qualquer byte
divergir, o build falha.

## Otimizações públicas da 10.0

Sem mudar interface, textos, arte ou sons:

- **Code-splitting no Vite**: chunks separados `vendor` (bibliotecas),
  `story` (conteúdo da história) e `index` (o App), cada um com hash
  próprio. Atualizações futuras baixam só o chunk que mudou.
- **Service worker versionado** (`client/public/sw.js`): HTML
  network-first (uma versão nova nunca fica presa atrás de cache velho),
  JS/CSS com hash em cache-first, imagens visitadas em cache com teto de
  entradas e precache do HTML + JS/CSS na instalação. Depois da primeira
  visita o jogo abre offline; os saves já eram locais.

## Estrutura

- `client/src/` — o jogo (interface, história, tema, sons e o adaptador de dados)
- `client/src/api.ts` — adaptador localStorage das 13 ações originais
- `client/src/shims/` — equivalentes locais dos símbolos do SDK do Muse
- `client/public/sw.js` — service worker offline/atualização segura
- `assets-b64/` — as 158 imagens originais e os 3 arquivos do favicon em base64 + manifesto de hashes
- `server/src/` — código original do servidor 10.0.5, mantido como referência
- `docs/` — arquitetura e semântica completa das ações
- `export-manifest.json` — manifesto fiel da exportação 10.0.5 (hashes de tudo)
- `tests/adapter-smoke.mjs` — testes de fumaça do adaptador localStorage

Saves e perfis ficam no navegador de cada jogador (sem conta e sem
servidor). Saves das versões públicas anteriores (9.1 e 10.0.x) abrem na 10.0.5 sem
perder capítulo: desde a 10.0.3 cada perfil guarda o maior capítulo já
desbloqueado (piso monotônico derivado de finais, saves e histórico),
gravações defasadas do autosave são ignoradas e o progresso de capítulos
nunca volta atrás — voltar a um capítulo anterior é replay explícito,
NG+ ou save manual, sem apagar desbloqueios. A 10.0.4 destravou o Capítulo
III (a chave aparece direto no menu da Inês e quem já estava preso no
arquivo destrava na próxima conversa, sem perder progresso), estabilizou o
modo automático, centralizou os botões no celular e revisou o português e
os nomes dos moradores em todo o jogo. A 10.0.5 fecha de vez a regressão
de capítulo: o final de capítulo manda antes de qualquer marca de retorno,
a flag de NG+ não autoriza mais voltar capítulo, e quem finalizou um
capítulo e caiu num anterior volta ao capítulo certo ao abrir o jogo, sem
rejogar nada; também corrige o texto "Apagar a chama e correr" e centra
os botões em todas as telas, com ícone e rótulo na mesma linha. A verificação de jogadores
pelo WhatsApp é uma etapa futura, com backend de verdade.
