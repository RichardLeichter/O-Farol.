# Arquitetura — A Maré que Sussurra (versão pública)

## Visão geral

Site estático, sem dependências externas e sem build: HTML, CSS e
JavaScript puros. A história completa roda a partir dos dados exportados
da versão original do jogo (v8.0.1), servidos como JSON e carregados via
`fetch`. Hospedagem: Vercel (ver `vercel.json`) ou qualquer servidor de
arquivos estáticos.

## Dados (`data/`)

- `catalog.json` — capítulos, lugares do álbum (22), Codex (29),
  conquistas (31), pistas (38), itens (21), facções, memórias de NPCs,
  rituais (9), eventos de sono, sonhos, os 22 finais, NPCs/retratos,
  dificuldades e textos de alucinação;
- `chapter-1.json` … `chapter-6.json` — as 305 cenas exportadas
  (85 + 31 + 37 + 37 + 58 + 57). O Capítulo I inclui os interlúdios
  compartilhados do motor (sonhos, eventos de sono, alucinações,
  rituais, microssono/desmaio e a sequência de loucura de 120h);
- `assets.json` — inventário das 44 imagens originais e as receitas
  WebAudio dos sons (não existem arquivos de áudio).

Formato de um nó: `id`, `location`, `scene` (chave da ilustração),
`text` (com `{nome}`), `speaker` opcional, `minutes`, `next` ou
`choices[]` (com `minutes`, `hint`, requisitos como `requiresItem`,
`requiresClue`, `requiresFlag`, `requiresKnowledge`,
`requiresReputation`, `requiresHour`, `hideIfFlag`, `effects` e
`sleep`), `onEnter` (efeitos ao entrar), `variants[]` (texto por flag)
e `ending` nos nós finais.

## Motor (`assets/js/engine.js`)

Genérico e sem DOM (testável em Node):

- interpreta nós, variantes, requisitos e efeitos (pistas, itens,
  flags/memórias, reputação, conhecimento, tensão/clareza, cansaço);
- relógio do jogo (dia, hora, período, maré de ~12h25, lua) e custo de
  tempo por ação;
- sono balanceado: exige cansaço, cooldown após acordar, recuperação
  por qualidade do lugar (seguro/improvisado/perigoso) e dívida de
  sono; sonhos proféticos em sono seguro e eventos ponderados em sono
  arriscado (dados de `catalog.sleepEvents`);
- alucinações progressivas por tempo contínuo acordado + tensão, com
  interlúdios que retornam ao nó atual (`__return__` + pilha de retorno);
- colapsos: microssono (cansaço 100), desmaio (clareza 0; no Capítulo I
  leva ao Final IV) e o **final especial aos 120h contínuas acordado**
  (variantes por capítulo, origem e memórias; não desbloqueia capítulo);
- rituais a partir de `catalog.rituals` (itens, pista, só à noite,
  repetição por dia/uma-vez/sempre, café com retorno decrescente);
- finais: registra no perfil, desbloqueia o próximo capítulo e grava
  flags permanentes `capN_<final>` e `mem_*` para as variantes dos
  capítulos seguintes;
- dificuldades História/Maré/Abismo usam os parâmetros exportados
  (`fatigueRate`, `debtRate`, `recovery`, `eventChance`,
  `awakeHallucination`, etc.).

### Correções documentadas sobre os dados

Três escolhas de “porta única” somem após a primeira visita
(`hideIfFlag`), mas o destino é um entroncamento onde o jogador pode
sair sem pegar o progresso — o que travaria o capítulo para sempre
(soft-lock). Exemplo: em `c3_indice`, sair por “Voltar a falar com
Inês” sem pedir a chave tornava o Capítulo III impossível de concluir.
A engine mantém essas três escolhas revisíveis (`c3_ines → c3_indice`,
`c5_arquivo_nomes → c5_pagina_final`, `c6_anselmo → c6_capela`); os
JSONs exportados permanecem intactos.

## Interface (`assets/js/game.js`)

- Perfis locais (até 8) em `localStorage` (chave
  `mare-que-sussurra-publica-v1`): nome, dificuldade, progresso
  permanente (Codex, álbum, conquistas, finais, capítulos liberados,
  New Game+, flags de memória) e saves (automático + 6 manuais
  nomeados). Saves são locais a este navegador — sem contas nem nuvem;
- Telas: menu, capítulos (bloqueados sem título/spoiler), Codex, álbum,
  galeria de finais sem spoiler, conquistas, configurações, diário,
  histórico, “anteriormente…”, rituais e salvar/carregar;
- HUD com relógio analógico/digital, clareza, cansaço, tempo acordado,
  nível de privação, conhecimento e dívida de sono;
- Qualidade de vida: pular texto já lido, modo automático pausando nas
  escolhas, fonte ajustável; acessibilidade: foco visível, `aria-live`,
  `prefers-reduced-motion`, alvos de toque confortáveis no celular.

## Mídia

- Imagens: as 44 imagens originais são WebP raster (~35 MB) e não
  podem ser transportadas pela exportação; foram recriadas em SVG
  (nanquim sobre papel) a partir das descrições exportadas, por
  `tools/generate_media.py`. Mapa completo em `docs/MIDIA.md`;
- Sons: sintetizados por WebAudio em `assets/js/soundscape.js`
  (mar, vento, zumbido do abismo, sussurros por privação de sono,
  clique de UI e tema do menu), com liga/desliga, mudo e volumes.

## Validação

- `node --check` em todos os JS;
- `node tests/smoke.js`: contagens (305/22/22/29/31/9/44), destinos
  sem quebra, simulação de 60 partidas por capítulo alcançando finais
  (todos os 22 na simulação), sono/rituais/alucinações exercitados e o
  final de 120h disparando;
- Alcance do grafo: BFS ignorando requisitos a partir do início de cada
  capítulo alcança todas as cenas do capítulo; os únicos nós fora do
  BFS do Capítulo I são os interlúdios compartilhados, alcançáveis
  pelos gatilhos do motor (sono, rituais, alucinações e colapsos).

## Próximos passos (fora desta versão)

1. Playtest público com o link da Vercel e coleta de feedback
   (`docs/PLAYTEST.md`);
2. Backend com contas e saves na nuvem, verificação real pelo
   WhatsApp, privacidade/exclusão de conta e página de feedback;
3. Se desejado, substituir os SVGs pelas artes raster originais
   otimizadas, mantendo os mesmos nomes de arquivo.
