# Arquitetura — versão pública fiel

## Origem

O jogo foi criado no Muse como um espaço web fullstack (React + ações de
servidor com SQLite). Para a versão pública no GitHub/Vercel, o cliente foi
exportado arquivo a arquivo pelas ações somente leitura de fidelidade
(`exportClientManifest`, `exportClientFile`, `exportAssetPart`,
`exportServerSemantics`) e remontado com conferência de sha256 de cada
arquivo contra o manifesto (`export-manifest.json`):

- 18 arquivos de texto/configuração — sha256 idêntico ao manifesto;
- 44 imagens WebP originais — sha256 idêntico ao manifesto;
- 19 JSONs de geração de mídia — recuperados e conferidos, mas **fora do
  projeto final**, porque o cliente não os importa (são metadados das
  ferramentas de geração de imagem).

## O que muda em relação ao Muse (e só isso)

| Peça | No Muse | Na versão pública |
| --- | --- | --- |
| Empacotador | Bun.build do `@hatch/space-sdk` | Vite (`vite.config.ts`) |
| Dados | 12 ações no servidor (SQLite) | As mesmas 12 ações sobre `localStorage` em `client/src/api.ts` |
| `spaceQueryClient` / `setFailureNoticeText` | SDK do Muse | Shim local em `client/src/shims/space-sdk-client.ts` |
| `actionFields` (macro) | Macro do Bun sobre os schemas zod | Shim local em `client/src/shims/space-sdk-fields.ts`, com os mesmos limites (nome 24, label 40) |
| Imagens | Arquivos WebP no bundle | WebP em base64 (`assets-b64/`), decodificados no build com conferência de sha256 |

Edições no código exportado, todas na camada de transporte/build:

1. `client/src/api.ts` — reescrito como adaptador localStorage (mesmas
   assinaturas e respostas das 12 ações; validações zod idênticas às do
   servidor; mensagens de erro em português idênticas).
2. `client/src/App.tsx` — três ajustes de importação, sem mudança visual ou
   comportamental: removido o atributo `with { type: "macro" }` (sintaxe do
   Bun), o tipo `Actions` passa a vir de `./api`, e a chamada vira
   `actionFields<Actions>()`.
3. `package.json`, `client/tsconfig.json`, `vite.config.ts`, `vercel.json` —
   scripts e aliases de build (dependências do jogo mantidas nas mesmas
   versões; saem apenas `@hatch/space-sdk`, `drizzle-orm`, `recharts` e
   `@types/bun`, que só serviam ao servidor/runtime do Muse; entram `vite`,
   `@vitejs/plugin-react` e `@tailwindcss/vite`).

Todo o resto — `App.tsx` (exceto as 3 linhas acima), `story.ts`, `theme.css`,
`main.tsx`, `index.html`, fontes, sons WebAudio e as 44 imagens — é o
original, byte a byte.

## Dados no navegador

Chaves de `localStorage` (detalhes em `docs/SEMANTICA-SERVIDOR.md`):

- `a-mare-que-sussurra:device` — configurações, perfil ativo, próximo id;
- `a-mare-que-sussurra:profiles` — até 8 perfis (ids nunca reutilizados);
- `a-mare-que-sussurra:profile:<id>:saves` — slots 0–6 (0 = autosave);
- `a-mare-que-sussurra:profile:<id>:progress` — codex, finais, conquistas,
  álbum, cenas lidas/visitadas e datas dos finais.

## Deploy

Vercel com framework Vite: `npm install` + `npm run build` (que primeiro
decodifica e confere as imagens) publicando `dist/`.
