# Semântica do servidor — “A Maré que Sussurra” (10.0)

Resumo fiel do retorno da ação somente leitura `exportServerSemantics`
(versão do jogo **10.0**, criador **r_leichter**): descrição precisa das
ações de perfil/save/configurações/progresso (formatos, limites,
validações, defaults e merges) para implementar um adaptador
`localStorage` equivalente sem mudar a interface. Nenhum dado de jogador
faz parte deste retorno. O código de referência está em `server/src/`
(`actions.ts`, `schema.ts`, `exportContent.ts`, `privileged.ts`).

## Visão geral

Estado do jogo no servidor: um registro único de aparelho (configurações
+ perfil ativo), até 8 perfis de jogador, saves por perfil em 7 slots
(0 = autosave/Continuar, 1–6 = manuais nomeados) e progresso permanente
por perfil (codex, finais, conquistas, álbum, cenas lidas/visitadas,
datas dos finais, rituais realizados, platina e estado `seen` dos
pontinhos de novidade). Todo o conteúdo do jogo (história, catálogos,
imagens e sons) é estático. Reimplementar as **13 ações** abaixo com a
mesma semântica sobre localStorage reproduz o comportamento sem mudar a
interface, incluindo o perfil portátil (exportar/importar).

> **Snapshots de pontos de decisão foram removidos na 10.0** (escolha
> feita não tem volta). O campo `snapshots` permanece aceito por
> compatibilidade com saves/backups antigos, mas é **ignorado**: nenhum
> snapshot novo é registrado, exibido ou retomado, e importações gravam
> `[]`. A Crônica da Maré é somente leitura.

## Modelo de armazenamento

| Entidade | Tabela | Chave | Descrição |
| --- | --- | --- | --- |
| `device` | `profile` | `id = 1 (linha única)` | Settings do aparelho e perfil ativo. Colunas codex/endings são legado da v1 (`'[]'`). |
| `player` | `players` | `id inteiro autoincrement` | Um perfil por pessoa: nome, dificuldade, contagem de New Game+. |
| `save` | `player_saves` | `(profileId, slot)` | Estado completo de uma partida. Slot 0 = autosave; 1–6 = manuais com label opcional. |
| `progress` | `player_progress` | `profileId` | Progresso permanente: codex, finais, conquistas, álbum, lidos/visitados, datas dos finais, rituais, platina, `seen` e o legado ignorado `snapshots`. |

## Campos

| Entidade | Campo | Tipo | Restrições | Default |
| --- | --- | --- | --- | --- |
| player | `id` | integer | autoincrement, nunca reutilizado | — |
| player | `displayName` | text | trim, 1–24 caracteres; único ignorando caixa | — |
| player | `difficulty` | text (enum) | `historia` \| `mare` \| `abismo`; inválido lê como `mare` | `'mare'` |
| player | `ngPlus` | integer | ≥ 0; +1 por `startNewGamePlus` | `0` |
| player | `createdAt / updatedAt / lastPlayedAt` | timestamp_ms | expostos como ISO 8601; `lastPlayedAt` em create/select/saveGame | agora |
| save | `slot` | integer | 0–6 | — |
| save | `playerName` | text | trim, 1–24 caracteres | — |
| save | `nodeId` | text | 1–80 caracteres (id em `NODES`) | — |
| save | `lucidity / fatigue / sleepDebt` | integer | 0–100 | — |
| save | `knowledge` | integer | 0–999 | — |
| save | `clockMinutes` | integer | 0–1439 | — |
| save | `day` | integer | 1–9999 | — |
| save | `cluesJson / itemsJson` | JSON array | ids ≤60 chars, máx. **120** itens | `'[]'` |
| save | `flagsJson` | JSON array | strings ≤80 chars, máx. **800** | `'[]'` |
| save | `historyJson` | JSON array | ids ≤80 chars, máx. **2000** | `'[]'` |
| save | `locationLabel` | text | até 80 chars (pode ser vazio) | — |
| save | `reputationJson` | JSON object | `{pescadores, arquivo, culto}` inteiros −5..5; inválido → `{0,0,0}` | `'{"pescadores":0,"arquivo":0,"culto":0}'` |
| save | `returnNodeId` | text \| null | até 80 chars ou null | `null` |
| save | `label` | text \| null | trim, até 40 chars; forçado null no slot 0 | `null` |
| progress | `codexJson / endingsJson / achievementsJson` | JSON array | ids sem duplicatas | `'[]'` |
| progress | `placesJson` | JSON array | `'placeId'` ou `'placeId\|Dia X • HH:MM'` | `'[]'` |
| progress | `readNodesJson / visitedNodesJson` | JSON array | mantidos apenas os últimos 600 de cada | `'[]'` |
| progress | `endingsMetaJson` | JSON object | endingId → ISO 8601 da **primeira** descoberta | `'{}'` |
| progress | `ritualsJson` | JSON array | rituais já realizados (platina), sem duplicatas | `'[]'` |
| progress | `platinumCeremonySeen` | integer 0/1 | 1 após a cerimônia vista; só volta a 0 em `resetProgress` | `0` |
| progress | `platinumUnlockedAt` | timestamp_ms \| null | gravado uma vez quando `vigilia-completa` entra | `null` |
| progress | `seenJson` | JSON object \| `''` | `{codex:[], tales:[]}` dos pontinhos; `''` = linha de base ainda não gravada (exposto como `seen: null`) | `''` |
| progress | `snapshotsJson` | JSON array | **Legado v9.8 ignorado na 10.0** (teto histórico: últimos 40/capítulo, 280 no total) | `'[]'` |
| device | `settingsJson` | JSON object | ver defaults abaixo | defaults |
| device | `activeProfileId` | integer \| null | fallback para o primeiro perfil se o id sumiu | `null` |

## Configurações padrão (settingsDefaults)

```json
{
  "ambientSound": false,
  "autoSpeed": "normal",
  "confirmDangerousSleep": true,
  "confirmExit": true,
  "effects": true,
  "envTracks": true,
  "fontSize": "media",
  "highContrast": false,
  "immersiveScenes": false,
  "immersiveWidth": "normal",
  "lineHeight": "normal",
  "muted": false,
  "newsSeenVersion": "",
  "readableFont": false,
  "readingTheme": "noite",
  "reduceMotion": false,
  "sleepRecovery": false,
  "tapAdvance": true,
  "textSpeed": "normal",
  "volumeAmbient": 70,
  "volumeEffects": 50,
  "volumeMaster": 80
}
```

Leitura tolerante: settings gravadas em versões anteriores (ex.: 9.1)
ganham os defaults dos campos que faltarem, preservando os valores
existentes; JSON inteiro inválido volta a todos os defaults.
`saveSettings` grava o objeto completo e preserva o `activeProfileId`.
Enums: `textSpeed` lenta/normal/rapida/instantanea; `fontSize`
pequena/media/grande; `autoSpeed` lenta/normal/rapida; `lineHeight` e
`immersiveWidth` normal/…; `readingTheme` noite/sepia; volumes inteiros
0–100.

## Ações — as 13

### 1. `getState`

- **Entrada:** `{}`
- **Comportamento:** retorna `{ profiles, activeProfileId, settings }`:
  perfis por id, cada um com saves (por slot) e progresso embutidos
  (incl. `rituals`, `platinumCeremonySeen`, `platinumUnlockedAt`, `seen`
  — `null` quando a linha de base ainda não foi gravada — e o legado
  `snapshots`). `activeProfileId` inexistente cai para o primeiro perfil
  (ou null). Não escreve nada.

### 2. `createProfile`

- **Entrada:** `{ displayName, difficulty? = 'mare' }`
- Cria perfil + progresso vazio, torna-o ativo, retorna
  `{ ok: true, profileId }`. Validações: nome trim 1–24, único ignorando
  caixa, máximo de 8 perfis.
- Erros: `Já existe um jogador chamado “<nome>”. Escolha outro nome para
  não misturar os saves.` · `Limite de 8 perfis atingido. Apague um
  perfil antigo para criar outro.` · `Não foi possível criar o perfil.
  Tente de novo.`

### 3. `renameProfile`

- **Entrada:** `{ profileId, displayName }` — renomeia (nome único entre
  os **outros** perfis), atualiza `updatedAt`, retorna `{ ok: true }`.
- Erros: `Este perfil de jogador não existe mais.` · `Já existe um
  jogador chamado “<nome>”. Escolha outro nome.`

### 4. `selectProfile`

- **Entrada:** `{ profileId }` — torna o perfil ativo e marca
  `lastPlayedAt`. Erro: `Este perfil de jogador não existe mais.`

### 5. `deleteProfile`

- **Entrada:** `{ profileId }` — apaga perfil, saves e progresso; se era
  o ativo, o ativo recai para o primeiro restante (ou null).

### 6. `saveGame`

- **Entrada:** `{ profileId, slot, state: { playerName, nodeId, lucidity,
  knowledge, fatigue, sleepDebt, clockMinutes, day, clues[], items[],
  flags[], history[], locationLabel, reputation, returnNodeId },
  label? }`
- Upsert em `(profileId, slot)` com `updatedAt = agora`; slot 0 força
  `label = null`; marca `lastPlayedAt`. Retorna `{ ok: true, slot }`.
  Limites dos campos de save valem (flags ≤800, history ≤2000 etc.).

### 7. `deleteSave`

- **Entrada:** `{ profileId, slot }` — apaga o slot se existir (sem erro
  se não existir). Retorna `{ ok: true }`.

### 8. `saveSettings`

- **Entrada:** `{ settings }` — substitui as settings do aparelho
  (campos omitidos ganham defaults na validação) e preserva o
  `activeProfileId`. Retorna `{ ok: true }`.

### 9. `recordProgress`

- **Entrada:** `{ profileId, codex[], endings[], achievements[],
  places[], readNodes?, visitedNodes?, rituals?,
  platinumCeremonySeen?, seen?, snapshots? }`
- **Merge:** cada lista vira a união sem duplicatas (ordem gravada
  primeiro, novos ao final); `readNodes`/`visitedNodes` cortados nos
  últimos 600; final novo ganha `endingsMeta[final] = agora` só se ainda
  não tiver data; `rituals` também é união; `platinumCeremonySeen` só
  liga (OR) e nunca desliga; quando `vigilia-completa` entra e
  `platinumUnlockedAt` é null, grava agora uma única vez; `seen`
  não-null **substitui** o gravado (o cliente manda a lista completa),
  `null`/ausente mantém; **`snapshots` é aceito e ignorado** (o já
  gravado é preservado com o teto histórico, nada novo entra).
- Retorna o progresso mesclado completo `{ codex, endings, achievements,
  places, readNodes, visitedNodes, endingsMeta, rituals,
  platinumCeremonySeen, platinumUnlockedAt, seen, snapshots }`.
- Tetos por chamada: codex ≤60 (≤60 chars), **endings ≤25** (17
  desfechos de capítulo + 6 definitivos + 2 secretos), achievements ≤60,
  places ≤40 (≤80 chars), readNodes/visitedNodes ≤600 (≤80 chars),
  rituals ≤20 (≤60 chars), seen.codex ≤200, seen.tales ≤50, snapshots
  ≤280 (validados por schema, mesmo ignorados).

### 10. `resetProgress`

- **Entrada:** `{ profileId }` — apaga todos os saves e zera o progresso
  (codex, finais, conquistas, lugares, lidos, visitados, endingsMeta,
  rituais, platina/cerimônia e o legado snapshots) e `ngPlus = 0`;
  `seen` fica gravado como `{ codex: [], tales: [] }`. Mantém perfil,
  dificuldade e settings.

### 11. `setDifficulty`

- **Entrada:** `{ profileId, difficulty }` — troca só a dificuldade (vale
  daí em diante, sem punição retroativa).

### 12. `startNewGamePlus`

- **Entrada:** `{ profileId }` — incrementa `ngPlus` de 1 e retorna
  `{ ok: true, ngPlus }`. Não apaga nada: quem recomeça a história é o
  cliente, preservando codex, álbum, conquistas e galeria.

### 13. `importProfile`

- **Entrada:** `{ bundle, mode: 'novo' | 'substituir', displayName?,
  replaceProfileId?, applySettings? }` — o cliente mostra prévia e pede
  confirmação explícita antes; **nunca sobrescreve em silêncio**.
- O pacote é versionado (`MARE1.` + base64url no transporte do cliente)
  com `checksum: "sha256:<64 hex>"` = SHA-256 do JSON canônico (chaves
  ordenadas, sem espaços) do pacote sem o campo checksum. O checksum é
  conferido **antes** de tocar em qualquer perfil; pacote adulterado ou
  fora do schema é recusado com mensagem em português.
- `mode 'novo'`: cria perfil novo (respeita o teto de 8 e nome único;
  `displayName` opcional substitui o nome do pacote), grava progresso e
  saves do pacote e torna o importado ativo.
- `mode 'substituir'`: exige `replaceProfileId` explícito (sem alvo,
  recusa); apaga os saves do alvo e sobrescreve nome/dificuldade/ngPlus/
  progresso/saves mantendo o id; torna-o ativo.
- Saves repetidos (mesmo slot) no pacote são recusados.
  `applySettings = true` também substitui as settings do aparelho.
  Snapshots de bundles antigos são ignorados (grava `[]`).
- Retorna `{ ok: true, profileId }`.

## Limites

| Nome | Valor |
| --- | --- |
| `maxProfiles` | 8 perfis por aparelho |
| `saveSlotsPerProfile` | 7 (0 = autosave, 1–6 = manuais) |
| `displayName` | 1–24 caracteres após trim, único ignorando caixa |
| `saveLabel` | até 40 caracteres após trim; sempre null no slot 0 |
| `volumes` | inteiros de 0 a 100 |
| `recordProgressCaps` | codex ≤60, endings ≤25, achievements ≤60, places ≤40, readNodes/visitedNodes ≤600, rituals ≤20, seen.codex ≤200, seen.tales ≤50, snapshots ≤280 |
| `saveStateCaps` | clues/items ≤120 (≤60 chars), flags ≤800 (≤80 chars), history ≤2000 (≤80 chars) |
| `snapshots` (legado) | últimos 40 por capítulo, 280 no total — aceito e ignorado na 10.0 |

## Adaptador localStorage

Chaves:

- `a-mare-que-sussurra:device`
- `a-mare-que-sussurra:profiles`
- `a-mare-que-sussurra:profile:<id>:saves`
- `a-mare-que-sussurra:profile:<id>:progress`

Orientação:

- Troque apenas a camada de dados: `client/src/api.ts` chama funções
  locais com as mesmas assinaturas e respostas das 13 ações.
- `device` guarda `{ settings, activeProfileId, nextProfileId }`: ids de
  perfil são sequenciais crescentes e **nunca reutilizados**.
- `getState` local monta exatamente o mesmo objeto, com timestamps ISO
  8601 e os campos novos (`rituals`, platina, `seen`, `snapshots`).
- Aplique as mesmas validações, limites e mensagens em português — a
  interface mostra essas mensagens ao jogador.
- `recordProgress` local: união preservando a ordem gravada; corte de
  600 em lidos/visitados; `endingsMeta` só na primeira descoberta;
  rituais unem; cerimônia só liga; data da platina uma única vez;
  `seen` não-null substitui; snapshots ignorados.
- `importProfile` local: valide schema + checksum SHA-256 do JSON
  canônico antes de qualquer escrita; modos `novo`/`substituir` como
  acima; nunca sobrescreva sem alvo explícito.
- `saveGame` local: upsert por `(profileId, slot)`, label null no slot
  0, `updatedAt = agora`, `lastPlayedAt` atualizado; `deleteProfile`
  apaga saves/progresso e recai o ativo.
- Settings/progresso/saves antigos (9.1) abrem com defaults tolerantes:
  campos novos que faltam ganham default sem apagar o que existe.
- Escrita resiliente: se o `localStorage` falhar (modo privado/quota), o
  adaptador mantém espelho em memória e o jogo continua jogável na
  sessão em vez de quebrar.

## Notas

- As ações de conteúdo/fidelidade (`exportStoryChapter`, `exportCatalog`,
  `exportClientManifest`, `exportClientFile`, `exportAssetPart`,
  `exportServerSemantics`) são somente leitura e não fazem parte do
  estado do jogador.
- Nenhum telefone, conta ou verificação de WhatsApp é coletado nesta
  versão; a verificação real ficou para a etapa pública futura com
  backend, como combinado com o criador.

## Adendo 10.0.3 — o progresso de capítulos nunca volta atrás

Correção de um bug real de playtest (terminar um capítulo às vezes fazia
o jogo voltar ao capítulo anterior). Semântica nova, idêntica no servidor
do Muse e no adaptador localStorage:

- **Piso monotônico por perfil** (`maxUnlockedChapter`, 1–7): maior
  capítulo já desbloqueado; nunca diminui (só `resetProgress` o volta
  a 1). É derivado de todos os sinais — finais descobertos (final do
  capítulo N prova N+1; finais secretos provam o VI sem desbloquear o
  VII; o final especial de loucura de 120h não desbloqueia), saves
  (nó, histórico, flags `capX_started`/`loucura_cap_X`), cenas visitadas
  e lidas — pelos helpers `chapterFloorFromSignals`,
  `unlockedFloorFromState` e `currentChapterFromState` em `story.ts`.
  `getState` deriva e persiste o piso só para cima; dados antigos sem
  piso (9.1/10.0.2) derivam na leitura, sem perder capítulo.
- **Sequência anti-defasagem** (`clientSeq` por save): gravação do slot
  0 com sequência menor que a gravada, ou provando capítulo menor que o
  do autosave atual sem retorno explícito, é ignorada
  (`staleIgnored: true`; final e piso ainda são unidos, sem
  `touchPlayer`). Slots manuais nunca são bloqueados. O `clientSeq`
  gravado é `max(novo, existente)`. Retorno explícito = flag
  `retorno_explicito_capN` ou `ng_plus` no estado, ou
  `allowChapterRegression: true` no `saveGame`.
- **Final atômico no `saveGame`**: se `state.nodeId` é um nó de final,
  o final é registrado na mesma ação (união em `endings` +
  `endingsMeta` na primeira descoberta) e o piso sobe junto — não há
  janela em que o autosave avance sem o final registrado.
- `recordProgress` recalcula o piso sem rebaixar e o devolve;
  `importProfile` aceita `progress.maxUnlockedChapter` e
  `saves[].clientSeq` opcionais (bundles 9.1 conferem no checksum);
  ausentes, o piso é derivado e `clientSeq` vira 0.
- No cliente, um plano único de Continuar (`buildContinuePlan`)
  recupera um autosave defasado para o capítulo do piso em vez de
  regredir; voltar a capítulo anterior virou replay/NG+/save manual
  explícito e confirmado, sem apagar desbloqueios.

## Adendo 10.0.5 — o final de capítulo manda (regressão fechada de vez)

A 10.0.3 fechou a janela do autosave defasado, mas uma recorrência
apareceu no playtest: a marca de retorno explícito tinha precedência
sobre o final de capítulo no plano do Continuar, e a flag `ng_plus`
(que nunca expira) contava como marca de retorno para sempre —
finalizar um capítulo podia devolver o jogador ao anterior. Semântica
nova, idêntica no servidor do Muse e no adaptador localStorage:

- **Final manda antes da marca**: no plano do Continuar e no botão de
  próximo capítulo da tela de final, concluir um capítulo leva sempre
  ao piso desbloqueado (nunca menor); replay segue só por botão
  secundário claramente marcado (`replayArc`).
- **`ng_plus` não é marca de retorno**: é memória da história. Retorno
  explícito é só a flag `retorno_explicito_capN`, escopada ao capítulo
  atual da partida (`explicitReturnChapter` +
  `isExplicitChapterReturnActive`): marca vencida (apontando para outro
  capítulo, ou já no piso) não autoriza voltar atrás; NG+ confirmado
  grava `retorno_explicito_cap1` como qualquer replay.
- **Guarda do `saveGame` (slot 0)**: regressão de capítulo só é aceita
  com retorno explícito confirmado E fresco — marca apontando para o
  capítulo atual do estado E `clientSeq` maior que o já gravado
  (`explicitActive`); `allowChapterRegression` sozinho não basta mais.
  O `clientSeq` é carimbado quando o estado é gerado (não na gravação),
  então uma gravação defasada de outra aba/sessão chega com sequência
  menor e é ignorada (`staleIgnored: true`) mesmo com marca.
- **Autosave defasado ≠ replay**: se o final que comprova o piso foi
  registrado depois da última gravação do autosave, ele é resíduo de
  antes do final e o Continuar recupera para o piso em vez de respeitar
  a marca.
- **Piso com mais sinais**: `chapterFloorFromSignals` também deriva de
  conquistas de conclusão (`primeiro-final`, `final-capN`,
  `todos-finais-capN`), do álbum de lugares (capítulo do lugar) e de
  flags de desfecho `capN_<final>` — perfil legado com lacuna na lista
  de finais (inclusive quem finalizou o III e ficou preso no II)
  recupera o piso certo ao abrir, sem rejogar nada.
