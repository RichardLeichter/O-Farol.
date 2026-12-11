# Arquitetura — versão pública fiel (10.0)

## Origem

O jogo foi criado no Muse como um espaço web fullstack (React + ações de
servidor com SQLite). Para a versão pública no GitHub/Vercel, o cliente da
10.0 foi exportado arquivo a arquivo pelas ações somente leitura de
fidelidade (`exportClientManifest`, `exportClientFile`, `exportAssetPart`,
`exportServerSemantics`, `exportCatalog`) e remontado com conferência de
sha256 de cada arquivo contra o manifesto (`export-manifest.json`):

- 18 arquivos de texto/configuração no manifesto — os alterados desde a
  9.1 foram reexportados e conferidos por sha256;
- 216 assets no manifesto 10.0, dos quais **158 WebP** entram no site
  público (placas, variantes 768w/320w, retratos incl. a expressão
  “exausta”, placas noturnas e de finais, emblema e platina);
- JSONs `media-generation-*.json` de metadados de geração ficam fora do
  site porque o cliente não os importa (mesma decisão desde a 9.1).

## O que muda em relação ao Muse (e só isso)

| Peça | No Muse | Na versão pública |
| --- | --- | --- |
| Empacotador | Bun.build do `@hatch/space-sdk` | Vite (`vite.config.ts`) com code-splitting `vendor`/`story`/`index` |
| Dados | 13 ações no servidor (SQLite) | As mesmas 13 ações sobre `localStorage` em `client/src/api.ts` |
| `spaceQueryClient` / `setFailureNoticeText` / `bytesToBase64` | SDK do Muse | Shim local em `client/src/shims/space-sdk-client.ts` |
| `actionFields` (macro) | Macro do Bun sobre os schemas zod | Shim local em `client/src/shims/space-sdk-fields.ts`, com os mesmos limites |
| Imagens | Arquivos WebP no bundle | WebP em base64 (`assets-b64/`), decodificados no build com conferência de sha256 |
| Offline/cache | Não se aplica | Service worker versionado (`client/public/sw.js`) |

Edições no código exportado, todas na camada de transporte/build/robustez:

1. `client/src/api.ts` — adaptador localStorage com as mesmas assinaturas,
   schemas zod, limites, merges e mensagens em português das 13 ações,
   incluindo `importProfile` (perfil portátil MARE1 com checksum SHA-256),
   rituais/platina/`seen`, snapshots aceitos e ignorados, teto de 25
   finais e defaults tolerantes para saves/settings da 9.1.
2. `client/src/App.tsx` — ajustes de importação (`with { type: "macro" }`
   removido; tipo `Actions` de `./api`; `actionFields<Actions>()`),
   rodapé público “VERSÃO 10.0 — VERSÃO OFICIAL”, tags das Novidades em
   linguagem de versão oficial e a robustez 8.0.2 reaplicada: cabeçalho
   sólido `#091428` sem `backdrop-blur`, utilidades de altura com fallback
   `vh` para todo `dvh`, helpers defensivos `diffParams()` /
   `difficultyInfo()` / `exhaustion()` com fallback `mare` e telas
   abrindo no topo.
3. `client/src/theme.css` — original da 10.0 + utilidades
   `.screen-h`, `.min-screen-h`, `.h-62s`, `.max-h-92s/88s/74s/64s/55s/
   52s/34s/24s` e `.md-h-58s` (fallback `vh` → `dvh`).
4. `client/src/main.tsx` — ErrorBoundary público com tela de recuperação
   e detalhe técnico (nunca uma tela preta silenciosa) e registro
   defensivo do service worker (falha de SW não quebra o jogo).
5. `tools/decode-assets.mjs` — decodifica pela lista explícita
   `asset.parts` do manifesto (partes obsoletas no repositório são
   ignoradas), removendo whitespace do base64 e conferindo sha256/bytes.

`story.ts` é o original da 10.0 byte a byte. Textos, imagens e sons são
os originais; a conferência App/theme bruto × adaptado registra apenas
as adaptações acima.

## Dados no navegador

Chaves de `localStorage` (detalhes em `docs/SEMANTICA-SERVIDOR.md`):

- `a-mare-que-sussurra:device` — configurações, perfil ativo, próximo id;
- `a-mare-que-sussurra:profiles` — até 8 perfis (ids nunca reutilizados);
- `a-mare-que-sussurra:profile:<id>:saves` — slots 0–6 (0 = autosave);
- `a-mare-que-sussurra:profile:<id>:progress` — codex, finais (25),
  conquistas, álbum, cenas lidas/visitadas, datas dos finais, rituais,
  platina e estado `seen`.

## Build, cache e deploy

Vercel com framework Vite: `npm install` + `npm run build` (decodifica e
confere as imagens, depois `vite build`) publicando `dist/`.

Tamanhos da build pública (JS, sem gzip / gzip):

| Build | JS | CSS |
| --- | --- | --- |
| 9.1 (chunk único) | 843.677 B / 242.000 B | 47.326 B |
| 10.0 `vendor` | 315.220 B / 95.49 kB | 5.331 B / 0.75 kB |
| 10.0 `index` | 321.479 B / 94.85 kB | 49.619 B / 9.49 kB |
| 10.0 `story` | 465.966 B / 132.72 kB | — |

O total JS da 10.0 é maior porque o jogo cresceu (novos sistemas, arte e
texto); o ganho do splitting é cache granular — numa atualização futura,
só o chunk alterado é baixado de novo.

Service worker (`client/public/sw.js`, `VERSION = "10.0.0"`):

- instalação faz precache de `/index.html` e dos JS/CSS referenciados;
- navegação/HTML: **network-first** (versão nova sempre vence; cache só
  como reserva offline);
- `/assets/*` com hash: cache-first (imutáveis);
- imagens: cache-first com teto de 160 entradas;
- demais GET same-origin: stale-while-revalidate;
- caches versionados (`mare-shell-`, `mare-assets-`, `mare-images-`):
  ao ativar uma versão nova, caches antigos são apagados,
  `skipWaiting` + `clients.claim` assumem as páginas abertas.
