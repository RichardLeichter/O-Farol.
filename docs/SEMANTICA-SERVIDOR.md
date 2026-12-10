# Semântica do servidor — “A Maré que Sussurra”

Resumo fiel e completo do retorno da ação somente leitura `exportServerSemantics`
(versão do jogo **8.0.1**, criador **r_leichter**). Descrição da ação:

> Read-only precise description of the profile/save/settings/progress server actions (data formats, limits, validations, defaults and merge rules) so an equivalent localStorage adapter can be implemented without changing the interface. No player data.

Ou seja: descrição precisa das ações de perfil/save/configurações/progresso
(formatos de dados, limites, validações, defaults e regras de merge) para
implementar um adaptador `localStorage` equivalente sem mudar a interface.
Nenhum dado de jogador faz parte deste retorno.

## Visão geral (overview)

> Estado do jogo no servidor: um registro único de aparelho (configurações + perfil ativo), até 8 perfis de jogador, saves por perfil em 7 slots (0 = autosave/Continuar, 1–6 = manuais nomeados) e progresso permanente por perfil (codex, finais, conquistas, álbum, cenas lidas/visitadas, datas dos finais). Todo o conteúdo do jogo (história, catálogos, imagens e sons) é estático e não faz parte deste estado. Reimplementar as 12 ações abaixo com a mesma semântica sobre localStorage reproduz o comportamento sem mudar a interface.

## Modelo de armazenamento (storageModel)

| Entidade | Tabela | Chave | Descrição |
| --- | --- | --- | --- |
| `device` | `profile` | `id = 1 (linha única)` | Configurações do aparelho (settingsJson) e o perfil ativo (activeProfileId). As colunas codexJson/endingsJson são legado da v1 e ficam sempre como '[]'. |
| `player` | `players` | `id inteiro autoincrement` | Um perfil por pessoa que joga neste aparelho: nome personalizado, dificuldade e contagem de New Game+. |
| `save` | `player_saves` | `(profileId, slot)` | Estado completo de uma partida daquele perfil. Slot 0 é o autosave usado por Continuar; slots 1–6 são saves manuais que podem ter nome (label). |
| `progress` | `player_progress` | `profileId` | Progresso permanente do perfil, que sobrevive a saves individuais: codex, finais vistos, conquistas, lugares do álbum, cenas já lidas, cenas visitadas e data de descoberta de cada final. |

## Campos (fields)

| Entidade | Campo | Tipo | Restrições | Default |
| --- | --- | --- | --- | --- |
| player | `id` | integer | chave primária, autoincrement, nunca reutilizado | — |
| player | `displayName` | text | obrigatório; nas ações: trim e 1–24 caracteres; único entre perfis ignorando maiúsculas/minúsculas | — |
| player | `difficulty` | text (enum) | 'historia' \| 'mare' \| 'abismo'; valor inválido gravado é lido como 'mare' | `'mare'` |
| player | `ngPlus` | integer | ≥ 0; incrementado de 1 em 1 por startNewGamePlus | `0` |
| player | `createdAt / updatedAt` | timestamp_ms | instantes; expostos à interface como ISO 8601 | agora |
| player | `lastPlayedAt` | timestamp_ms \| null | atualizado em createProfile, selectProfile e saveGame | agora na criação |
| save | `slot` | integer | 0–6; 0 = autosave/Continuar, 1–6 = manuais nomeados | — |
| save | `playerName` | text | trim, 1–24 caracteres (nome do personagem dentro da partida) | — |
| save | `nodeId` | text | 1–80 caracteres; id da cena atual em client/src/story.ts (NODES) | — |
| save | `lucidity` | integer | 0–100 | — |
| save | `knowledge` | integer | 0–999 | — |
| save | `fatigue` | integer | 0–100 | — |
| save | `sleepDebt` | integer | 0–100 (dívida de sono; alimenta alucinações) | — |
| save | `clockMinutes` | integer | 0–1439 (minutos desde 00:00 do relógio do jogo) | — |
| save | `day` | integer | 1–9999 (dia do relógio do jogo) | — |
| save | `cluesJson / itemsJson` | text (JSON array) | array de ids string de até 60 caracteres, no máximo 120 itens | `'[]'` |
| save | `flagsJson` | text (JSON array) | array de strings de até 80 caracteres, no máximo 400 (memórias de NPC, estado do sono, rituais etc.) | `'[]'` |
| save | `historyJson` | text (JSON array) | array de ids de cena de até 80 caracteres, no máximo 300 (cenas por onde este save passou) | `'[]'` |
| save | `locationLabel` | text | até 80 caracteres, pode ser string vazia (rótulo do lugar atual) | — |
| save | `reputationJson` | text (JSON object) | objeto { pescadores, arquivo, culto }, cada um inteiro de −5 a 5; leitura inválida volta para {0,0,0} | `'{"pescadores":0,"arquivo":0,"culto":0}'` |
| save | `returnNodeId` | text \| null | até 80 caracteres ou null (cena de retorno após interlúdios de sono/sonho/ritual) | `null` |
| save | `label` | text \| null | nome do save manual: até 40 caracteres (após trim na ação); forçado para null no slot 0 | `null` |
| save | `updatedAt` | timestamp_ms | instante do último saveGame naquele slot; exposto como ISO 8601 | agora |
| progress | `codexJson / endingsJson / achievementsJson` | text (JSON array) | arrays de ids string desbloqueados pelo perfil, sem duplicatas | `'[]'` |
| progress | `placesJson` | text (JSON array) | entradas 'placeId' ou 'placeId\|Dia X • HH:MM' (carimbo do relógio do jogo na primeira visita) | `'[]'` |
| progress | `readNodesJson / visitedNodesJson` | text (JSON array) | ids de cenas lidas/visitadas; recordProgress mantém apenas os últimos 600 de cada | `'[]'` |
| progress | `endingsMetaJson` | text (JSON object) | objeto endingId → data ISO 8601 da PRIMEIRA descoberta daquele final pelo perfil | `'{}'` |
| device | `settingsJson` | text (JSON object) | objeto settings completo; ver settingsDefaults e settingsNotes | `settingsDefaults` |
| device | `activeProfileId` | integer \| null | id do perfil ativo; getState faz fallback para o primeiro perfil se o id não existir mais | `null` |

## Configurações padrão (settingsDefaults)

```json
{
  "textSpeed": "normal",
  "fontSize": "media",
  "effects": true,
  "ambientSound": false,
  "confirmExit": true,
  "autoSpeed": "normal",
  "reduceMotion": false,
  "highContrast": false,
  "readableFont": false,
  "muted": false,
  "volumeMaster": 80,
  "volumeAmbient": 70,
  "volumeEffects": 50
}
```

### Notas das configurações (settingsNotes)

- textSpeed: 'lenta' | 'normal' | 'rapida' | 'instantanea'. fontSize: 'pequena' | 'media' | 'grande'. autoSpeed: 'lenta' | 'normal' | 'rapida'.
- effects, ambientSound, confirmExit, reduceMotion, highContrast, readableFont, muted: booleanos.
- volumeMaster, volumeAmbient, volumeEffects: inteiros de 0 a 100.
- Leitura tolerante: settings gravadas antes da v8 ganham os defaults dos campos novos que faltarem; se o JSON inteiro for inválido, voltam todos os defaults. saveSettings sempre grava o objeto completo e preserva o activeProfileId.

## Ações (actions) — as 12

### 1. `getState`

- **Entrada:** `{}`
- **Comportamento:** Retorna { profiles, activeProfileId, settings }: perfis ordenados por id, cada um com seus saves (ordenados por slot) e seu progresso embutidos; settings do aparelho. Se activeProfileId não corresponder a nenhum perfil, devolve o id do primeiro perfil (ou null se não houver nenhum). Não escreve nada.
- **Validações:** nenhuma.
- **Erros:** nenhum.

### 2. `createProfile`

- **Entrada:** `{ displayName: string, difficulty?: 'historia'|'mare'|'abismo' } (difficulty padrão 'mare')`
- **Comportamento:** Cria o perfil com createdAt/updatedAt/lastPlayedAt = agora, cria o progresso vazio dele, torna-o o perfil ativo e retorna { ok: true, profileId }.
- **Validações:**
  - displayName: trim, 1–24 caracteres
  - nome único entre perfis, comparando após trim e ignorando maiúsculas/minúsculas
  - máximo de 8 perfis por aparelho
- **Erros (mensagens em português):**
  - `Já existe um jogador chamado “<nome>”. Escolha outro nome para não misturar os saves.`
  - `Limite de 8 perfis atingido. Apague um perfil antigo para criar outro.`
  - `Não foi possível criar o perfil. Tente de novo.`

### 3. `renameProfile`

- **Entrada:** `{ profileId: number, displayName: string }`
- **Comportamento:** Renomeia o perfil e atualiza updatedAt. Retorna { ok: true }.
- **Validações:**
  - displayName: trim, 1–24 caracteres
  - nome único entre os OUTROS perfis (mesma comparação de createProfile)
- **Erros:**
  - `Este perfil de jogador não existe mais.`
  - `Já existe um jogador chamado “<nome>”. Escolha outro nome.`

### 4. `selectProfile`

- **Entrada:** `{ profileId: number }`
- **Comportamento:** Define o perfil como ativo no aparelho e marca lastPlayedAt/updatedAt = agora. Retorna { ok: true }.
- **Validações:**
  - o perfil precisa existir
- **Erros:**
  - `Este perfil de jogador não existe mais.`

### 5. `deleteProfile`

- **Entrada:** `{ profileId: number }`
- **Comportamento:** Apaga o perfil, TODOS os saves dele e o progresso dele. Se era o ativo, o ativo passa a ser o primeiro perfil restante (ou null). Retorna { ok: true }.
- **Validações:**
  - o perfil precisa existir
- **Erros:**
  - `Este perfil de jogador não existe mais.`

### 6. `saveGame`

- **Entrada:** `{ profileId: number, slot: 0–6, state: { playerName, nodeId, lucidity, knowledge, fatigue, sleepDebt, clockMinutes, day, clues[], items[], flags[], history[], locationLabel, reputation{pescadores,arquivo,culto}, returnNodeId }, label?: string|null }`
- **Comportamento:** Upsert do save em (profileId, slot): cria ou sobrescreve o slot inteiro com updatedAt = agora; no slot 0 o label é sempre gravado como null; nos slots 1–6 grava label ?? null. Também marca lastPlayedAt do perfil. Retorna { ok: true, slot }.
- **Validações:**
  - o perfil precisa existir
  - todos os limites numéricos e de tamanho dos campos de save (ver fields)
  - label: trim, até 40 caracteres
- **Erros:**
  - `Este perfil de jogador não existe mais.`

### 7. `deleteSave`

- **Entrada:** `{ profileId: number, slot: 0–6 }`
- **Comportamento:** Apaga aquele slot daquele perfil, se existir (sem erro se não existir). Retorna { ok: true }.
- **Validações:** nenhuma.
- **Erros:** nenhum.

### 8. `saveSettings`

- **Entrada:** `{ settings: <objeto settings completo> }`
- **Comportamento:** Substitui as configurações do aparelho pelo objeto enviado (campos v8 omitidos ganham os defaults na validação) e preserva o activeProfileId atual. Retorna { ok: true }.
- **Validações:**
  - enums e faixas do objeto settings (ver settingsNotes)
- **Erros:** nenhum.

### 9. `recordProgress`

- **Entrada:** `{ profileId: number, codex: string[], endings: string[], achievements: string[], places: string[], readNodes?: string[], visitedNodes?: string[] }`
- **Comportamento (merge):** MERGE no progresso do perfil: cada lista vira a união (sem duplicatas, ordem existente primeiro, novos ao final) da lista gravada com a enviada; readNodes/visitedNodes são cortados nos últimos 600; para cada final novo, endingsMeta[final] = agora (ISO 8601) apenas se ainda não tiver data. Retorna o progresso mesclado completo { codex, endings, achievements, places, readNodes, visitedNodes, endingsMeta }.
- **Validações:**
  - o perfil precisa existir
  - codex ≤ 60 itens de até 60 caracteres; endings ≤ 22; achievements ≤ 60; places ≤ 40 itens de até 80 caracteres; readNodes/visitedNodes ≤ 600 itens de até 80 caracteres
- **Erros:**
  - `Este perfil de jogador não existe mais.`

### 10. `resetProgress`

- **Entrada:** `{ profileId: number }`
- **Comportamento:** Apaga TODOS os saves do perfil e zera o progresso (codex, finais, conquistas, lugares, lidos, visitados, endingsMeta) e ngPlus = 0. Mantém o perfil, a dificuldade e as configurações. Retorna { ok: true }.
- **Validações:**
  - o perfil precisa existir
- **Erros:**
  - `Este perfil de jogador não existe mais.`

### 11. `setDifficulty`

- **Entrada:** `{ profileId: number, difficulty: 'historia'|'mare'|'abismo' }`
- **Comportamento:** Troca só a dificuldade do perfil (vale daí em diante, sem punição retroativa) e atualiza updatedAt. Retorna { ok: true }.
- **Validações:**
  - o perfil precisa existir
- **Erros:**
  - `Este perfil de jogador não existe mais.`

### 12. `startNewGamePlus`

- **Entrada:** `{ profileId: number }`
- **Comportamento:** Incrementa ngPlus do perfil de 1 e retorna { ok: true, ngPlus }. Não apaga nada: quem zera o estado da história é o cliente (novo save), preservando codex, álbum, conquistas, galeria de finais e desbloqueios.
- **Validações:**
  - o perfil precisa existir
- **Erros:**
  - `Este perfil de jogador não existe mais.`

## Limites (limits)

| Nome | Valor |
| --- | --- |
| `maxProfiles` | 8 perfis por aparelho |
| `saveSlotsPerProfile` | 7 (slots 0–6; 0 = autosave, 1–6 = manuais) |
| `displayName` | 1–24 caracteres após trim, único ignorando caixa |
| `saveLabel` | até 40 caracteres após trim; sempre null no slot 0 |
| `volumes` | inteiros de 0 a 100 (master, ambiente, efeitos) |
| `recordProgressCaps` | codex ≤60, endings ≤22, achievements ≤60, places ≤40, readNodes/visitedNodes ≤600 por chamada |
| `saveStateCaps` | clues/items ≤120 itens (≤60 chars), flags ≤400 (≤80 chars), history ≤300 (≤80 chars) |

## Adaptador localStorage (localStorageAdapter)

### Chaves sugeridas (suggestedKeys)

- `a-mare-que-sussurra:device`
- `a-mare-que-sussurra:profiles`
- `a-mare-que-sussurra:profile:<id>:saves`
- `a-mare-que-sussurra:profile:<id>:progress`

### Orientação (guidance)

- Troque apenas a camada de dados: client/src/api.ts passa a chamar funções locais com as mesmas assinaturas e respostas das 12 ações; App.tsx, story.ts, theme.css e os assets ficam idênticos.
- device guarda { settings, activeProfileId, nextProfileId }: ids de perfil são inteiros sequenciais crescentes e NUNCA reutilizados após exclusão.
- getState local deve montar exatamente o mesmo objeto { profiles: [{ id, displayName, createdAt, lastPlayedAt, difficulty, ngPlus, codex, endings, achievements, places, readNodes, visitedNodes, endingsMeta, saves: [{ slot, label, updatedAt, ...estado }] }], activeProfileId, settings }, com timestamps em ISO 8601.
- Aplique as mesmas validações, limites e mensagens de erro em português das ações — a interface mostra essas mensagens ao jogador.
- recordProgress local: união por conjunto preservando a ordem gravada e anexando os novos; corte de 600 nos lidos/visitados; endingsMeta só registra a primeira data de cada final.
- saveGame local: upsert por (profileId, slot), label forçado para null no slot 0, updatedAt = agora e lastPlayedAt do perfil atualizado; deleteProfile apaga saves e progresso do perfil e recai o ativo para o primeiro restante.
- Settings ausentes ou parciais (JSON antigo) ganham os defaults de settingsDefaults; settings totalmente inválidas voltam aos defaults.
- Tudo fica no navegador de cada jogador (sem conta e sem servidor); o volume é pequeno (saves são JSON de poucos KB), bem abaixo do limite típico de ~5 MB do localStorage por origem.

## Notas (notes)

- As ações de conteúdo (exportStoryChapter, exportCatalog, exportAssets) e as de fidelidade (exportClientManifest, exportClientFile, exportAssetPart) são somente leitura e não fazem parte do estado do jogador; o adaptador localStorage não precisa delas em tempo de jogo.
- Nenhum telefone, conta ou verificação de WhatsApp é coletado nesta versão; a verificação real ficou para a etapa pública futura, como combinado com o criador.
