// Exportação somente leitura do CONTEÚDO do jogo "A Maré que Sussurra"
// (versão 9.0) para migração fiel ao repositório GitHub
// RichardLeichter/O-Farol. e ao site Vercel do criador.
//
// NADA aqui lê perfis, saves ou progresso de jogadores: apenas o conteúdo
// autoral do jogo (história, catálogos, imagens e sons), que vive em
// client/src/story.ts (dados puros, sem imports) e nos metadados de arte e
// som definidos no cliente. As ações exportStoryChapter, exportCatalog e
// exportAssets (em actions.ts) servem estes dados em partes manejáveis.

import {
ACHIEVEMENTS,
CAP1_ENDING_IDS,
CAP2_ENDING_IDS,
CAP2_START_NODE,
CAP3_ENDING_IDS,
CAP3_START_NODE,
CAP4_ENDING_IDS,
CAP4_START_NODE,
CAP5_ENDING_IDS,
CAP5_START_NODE,
CAP6_ENDING_IDS,
CAP6_START_NODE,
CAP7_ENDING_IDS,
CAP7_START_NODE,
CHAPTERS,
CLUES,
CLUE_DETAILS,
CODEX,
DIARY_PAGES,
DREAM_NODES,
FACTIONS,
ITEMS,
INTERLUDE_TOBIAS,
INTERLUDE_TOBIAS_START,
CHAPTER_OUTCOME_IDS,
DEFINITIVE_ENDING_IDS,
SECRET_ENDING_IDS,
MADNESS_ENDING_ID,
MEMORIES,
NODES,
NPC_TALES,
ACHIEVEMENT_HINTS,
CODEX_HINTS,
ENDING_HINTS,
PAGE_HINTS,
PLACE_HINTS,
PLATINUM_ACHIEVEMENT,
RITUAL_HINTS,
TALE_HINTS,
PLACES,
RITUALS,
SECRET_PLACE_ID,
SLEEP_EVENTS,
START_NODE,
TOTAL_ENDINGS,
type StoryNode,
} from "../../client/src/story";

export const EXPORT_GAME = {
  game: "A Maré que Sussurra",
  creator: "r_leichter",
  gameVersion: "10.0.3",
  repository: "RichardLeichter/O-Farol.",
} as const;

export type ChapterNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export const CHAPTER_ENDING_IDS: Record<ChapterNumber, string[]> = {
  1: CAP1_ENDING_IDS,
  2: CAP2_ENDING_IDS,
  3: CAP3_ENDING_IDS,
  4: CAP4_ENDING_IDS,
  5: CAP5_ENDING_IDS,
  6: CAP6_ENDING_IDS,
  7: CAP7_ENDING_IDS,
};

export const CHAPTER_START_NODES: Record<ChapterNumber, string> = {
  1: START_NODE,
  2: CAP2_START_NODE,
  3: CAP3_START_NODE,
  4: CAP4_START_NODE,
  5: CAP5_START_NODE,
  6: CAP6_START_NODE,
  7: CAP7_START_NODE,
};

/** Capítulo de um final (null = final especial/desconhecido). */
export function endingChapter(endingId: string | undefined): ChapterNumber | null {
  if (!endingId) return null;
  for (const chapter of [1, 2, 3, 4, 5, 6, 7] as ChapterNumber[]) {
    if (CHAPTER_ENDING_IDS[chapter].includes(endingId)) return chapter;
  }
  return null;
}

/** Capítulo de uma cena: pelo final dela ou pelo prefixo c2_…c7_ do id. */
export function chapterOfNodeId(nodeId: string): ChapterNumber {
  const ending = endingChapter(NODES[nodeId]?.ending?.id);
  if (ending) return ending;
  const match = /^c([2-7])_/.exec(nodeId);
  if (match) return Number(match[1]) as ChapterNumber;
  return 1;
}

/**
 * Interlúdios do motor, compartilhados por todos os capítulos (eventos de
 * sono, sonhos, alucinações, microssono/desmaio, sequência da loucura de
 * 120h e cenas de resultado dos rituais). Como não têm prefixo de capítulo,
 * são exportados junto do Capítulo I para que a união das sete exportações
 * contenha todas as cenas exatamente uma vez, sem perda nem duplicação.
 * (v9.0: os nós das páginas do diário entram na exportação do capítulo da
 * cena hospedeira, pelo prefixo do id; o Capítulo VII é o cap7.)
 */
export const SHARED_INTERLUDE_NODE_IDS: string[] = [
  ...DREAM_NODES,
  ...SLEEP_EVENTS.map((event) => event.nodeId),
  ...RITUALS.map((ritual) => ritual.nodeId),
  "alucinacao_moderada",
  "alucinacao_grave",
  "alucinacao_fala",
  "alucinacao_resposta",
  "desmaio",
  "microssono",
  "vigilia_colapso_1",
  "vigilia_colapso_2",
  "vigilia_colapso_3",
  "final_loucura_vigilia",
];

export interface ChapterMeta {
  number: ChapterNumber;
  id: string;
  numeral: string;
  title: string;
  description: string;
  scene: string;
  startNodeId: string;
  endingIds: string[];
}

export function chapterMeta(chapter: ChapterNumber): ChapterMeta {
  const def = CHAPTERS[chapter - 1];
  return {
    number: chapter,
    id: def?.id ?? `cap${chapter}`,
    numeral: def?.numeral ?? `Capítulo ${chapter}`,
    title: def?.title ?? "",
    description: def?.description ?? "",
    scene: def?.scene ?? "hero",
    startNodeId: CHAPTER_START_NODES[chapter],
    endingIds: CHAPTER_ENDING_IDS[chapter],
  };
}

export interface EndingRef {
  endingId: string;
  nodeId: string;
  title: string;
  subtitle: string;
  chapter: ChapterNumber | null;
}

/** Todos os finais do jogo (22 de capítulo + o especial de loucura). */
export function allEndings(): EndingRef[] {
  return Object.values(NODES)
    .filter((node): node is StoryNode & { ending: NonNullable<StoryNode["ending"]> } =>
      Boolean(node.ending),
    )
    .map((node) => ({
      endingId: node.ending.id,
      nodeId: node.id,
      title: node.ending.title,
      subtitle: node.ending.subtitle,
      chapter: endingChapter(node.ending.id),
    }))
    .sort((a, b) => {
      const ca = a.chapter ?? 8;
      const cb = b.chapter ?? 8;
      return ca - cb || a.title.localeCompare(b.title, "pt-BR");
    });
}

export function chapterExport(chapter: ChapterNumber) {
  const nodes = Object.values(NODES)
    .filter((node) => chapterOfNodeId(node.id) === chapter)
    .sort((a, b) => a.id.localeCompare(b.id, "pt-BR"));
  const endings = allEndings().filter((ending) => ending.chapter === chapter);
  return {
    ...EXPORT_GAME,
    chapter: chapterMeta(chapter),
    nodeCount: nodes.length,
    nodes,
    endings,
    sharedInterludeNodeIds:
      chapter === 1
        ? SHARED_INTERLUDE_NODE_IDS.filter((id) => Boolean(NODES[id]))
        : [],
    totals: {
      allNodes: Object.keys(NODES).length,
      allEndings: TOTAL_ENDINGS,
      madnessEndingId: MADNESS_ENDING_ID,
    },
    note:
      chapter === 1
        ? "O Capítulo I inclui também os interlúdios compartilhados do motor (sonhos, eventos de sono, alucinações, resultados de rituais e a sequência da loucura de 120h), listados em sharedInterludeNodeIds e usados por todos os capítulos. A união das exportações dos capítulos 1 a 7 contém todas as cenas do jogo exatamente uma vez. Textos usam o marcador {nome} para o nome do jogador."
        : "Cenas deste capítulo (ids com prefixo do capítulo; os nós das páginas do diário de Tobias entram no capítulo da cena hospedeira). Os interlúdios compartilhados do motor (sonhos, eventos de sono, alucinações, rituais e loucura de 120h) estão na exportação do Capítulo I. Textos usam o marcador {nome} para o nome do jogador.",
  };
}

// ---------------------------------------------------------------------------
// Catálogo (exportCatalog)
// ---------------------------------------------------------------------------

export interface NpcCatalogEntry {
  speakerKey: string;
  name: string;
  description: string;
  portraitFiles: { neutra: string; tensa: string; estranha: string; exausta: string };
  expressions: string[];
}

/** NPCs recorrentes e seus retratos em nanquim (metadados do cliente). */
export const NPCS: NpcCatalogEntry[] = [
  {
    speakerKey: "Silas",
    name: "Silas, o pescador",
    description:
      "Retrato em nanquim preto sobre papel envelhecido de Silas, pescador idoso de barba grisalha e gorro de lã",
    portraitFiles: {
      neutra: "retrato-silas-neutra.webp",
      tensa: "retrato-silas-tensa.webp",
      estranha: "retrato-silas-estranha.webp",
      exausta: "retrato-silas-exausta.webp",
    },
    expressions: ["neutra", "tensa", "estranha", "exausta"],
  },
  {
    speakerKey: "Odete",
    name: "Dona Odete",
    description:
      "Retrato em nanquim preto sobre papel envelhecido de Dona Odete, senhora de coque apertado e avental, segurando o caderninho",
    portraitFiles: {
      neutra: "retrato-odete-neutra.webp",
      tensa: "retrato-odete-tensa.webp",
      estranha: "retrato-odete-estranha.webp",
      exausta: "retrato-odete-exausta.webp",
    },
    expressions: ["neutra", "tensa", "estranha", "exausta"],
  },
  {
    speakerKey: "Inês",
    name: "Inês, a arquivista",
    description:
      "Retrato em nanquim preto sobre papel envelhecido de Inês, arquivista de óculos redondos segurando um registro antigo",
    portraitFiles: {
      neutra: "retrato-ines-neutra.webp",
      tensa: "retrato-ines-tensa.webp",
      estranha: "retrato-ines-estranha.webp",
      exausta: "retrato-ines-exausta.webp",
    },
    expressions: ["neutra", "tensa", "estranha", "exausta"],
  },
  {
    speakerKey: "Marta",
    name: "Marta, a viúva",
    description:
      "Retrato em nanquim preto sobre papel envelhecido de Marta, viúva de xale escuro com amuleto de sal",
    portraitFiles: {
      neutra: "retrato-marta-neutra.webp",
      tensa: "retrato-marta-tensa.webp",
      estranha: "retrato-marta-estranha.webp",
      exausta: "retrato-marta-exausta.webp",
    },
    expressions: ["neutra", "tensa", "estranha", "exausta"],
  },
  {
    speakerKey: "Anselmo",
    name: "Anselmo, o sineiro",
    description:
      "Retrato em nanquim preto sobre papel envelhecido de Anselmo, sineiro muito velho de barba branca e cera nos ouvidos",
    portraitFiles: {
      neutra: "retrato-anselmo-neutra.webp",
      tensa: "retrato-anselmo-tensa.webp",
      estranha: "retrato-anselmo-estranha.webp",
      exausta: "retrato-anselmo-exausta.webp",
    },
    expressions: ["neutra", "tensa", "estranha", "exausta"],
  },
  {
    speakerKey: "Lívia",
    name: "Lívia, a filha do pescador",
    description:
      "Retrato em nanquim preto sobre papel envelhecido de Lívia, jovem de trança escura remendando uma rede",
    portraitFiles: {
      neutra: "retrato-livia-neutra.webp",
      tensa: "retrato-livia-tensa.webp",
      estranha: "retrato-livia-estranha.webp",
      exausta: "retrato-livia-exausta.webp",
    },
    expressions: ["neutra", "tensa", "estranha", "exausta"],
  },
];

export interface DifficultyExport {
  id: string;
  label: string;
  description: string;
  params: Record<string, number | number[]>;
}

/** Modos de dificuldade por perfil (parâmetros do cliente, v8.0). */
export const DIFFICULTIES: DifficultyExport[] = [
  {
    id: "historia",
    label: "História",
    description:
      "Para viver a narrativa: dormir exige menos cansaço, a dívida e as alucinações crescem devagar e a recuperação é melhor. O final de loucura continua existindo aos 5 dias acordado.",
    params: {
      sleepReqScale: 0.75,
      cooldownScale: 0.7,
      fatigueRate: 0.7,
      debtRate: 0.5,
      recovery: 1.35,
      eventChance: 0.5,
      hallucinationScore: 0.7,
      awakeHallucination: [30, 60, 84],
      coffeeRelief: 1.3,
      coffeeDebt: 0.6,
      ritualRestore: 1.3,
      lucidityDrain: 0.5,
    },
  },
  {
    id: "mare",
    label: "Maré",
    description:
      "O balanceamento oficial da v7: sono com recarga, estágios de privação com avisos e o final de loucura aos 120h. É o modo padrão dos perfis existentes.",
    params: {
      sleepReqScale: 1,
      cooldownScale: 1,
      fatigueRate: 1,
      debtRate: 1,
      recovery: 1,
      eventChance: 1,
      hallucinationScore: 1,
      awakeHallucination: [24, 48, 72],
      coffeeRelief: 1,
      coffeeDebt: 1,
      ritualRestore: 1,
      lucidityDrain: 1,
    },
  },
  {
    id: "abismo",
    label: "Abismo",
    description:
      "Para quem quer sofrer com gosto: dívida e alucinações mais rápidas, recuperação menor, eventos de sono mais prováveis e café/rituais menos eficazes. Avisos continuam justos.",
    params: {
      sleepReqScale: 1.15,
      cooldownScale: 1.2,
      fatigueRate: 1.25,
      debtRate: 1.5,
      recovery: 0.75,
      eventChance: 1.3,
      hallucinationScore: 1.25,
      awakeHallucination: [20, 40, 60],
      coffeeRelief: 0.7,
      coffeeDebt: 1.5,
      ritualRestore: 0.7,
      lucidityDrain: 1.5,
    },
  },
];

/** Rótulos e sussurros das alucinações por privação de sono (cliente). */
export const HALLUCINATIONS = {
  labels: [
    "Mente descansada",
    "Sussurros leves",
    "Figuras na borda da visão",
    "A voz responde",
  ],
  whispers: [
    "…{nome}…",
    "Você ouviu isso? Ninguém mais ouviu.",
    "A sombra na parede demorou a acompanhar você.",
    "Alguém respirou no ritmo do seu coração.",
    "Seu nome, sussurrado de um lugar vazio.",
    "A luz piscou só para você.",
  ],
};

export function catalogExport() {
  return {
    ...EXPORT_GAME,
    chapters: ([1, 2, 3, 4, 5, 6, 7] as ChapterNumber[]).map(chapterMeta),
    places: PLACES,
    codex: CODEX,
    achievements: ACHIEVEMENTS,
    clues: Object.entries(CLUES).map(([id, name]) => ({
      id,
      name,
      detail: CLUE_DETAILS[id] ?? "",
    })),
    items: Object.entries(ITEMS).map(([id, name]) => ({ id, name })),
    factions: Object.entries(FACTIONS).map(([id, name]) => ({ id, name })),
    memories: Object.entries(MEMORIES).map(([flag, text]) => ({ flag, text })),
    rituals: RITUALS,
    sleepEvents: SLEEP_EVENTS,
    dreamNodeIds: [...DREAM_NODES],
    endings: allEndings(),
    endingWings: {
      desfechosDeCapitulo: CHAPTER_OUTCOME_IDS,
      definitivos: DEFINITIVE_ENDING_IDS,
      secretos: SECRET_ENDING_IDS,
    },
    interludeTobias: {
      startNodeId: INTERLUDE_TOBIAS_START,
      unlock: "Concluir qualquer desfecho do Capítulo I no perfil",
      nodes: INTERLUDE_TOBIAS,
    },
    diaryPages: DIARY_PAGES,
    secretPlaceId: SECRET_PLACE_ID,
    platinum: {
      achievement: PLATINUM_ACHIEVEMENT,
      requirements: {
        achievements: ACHIEVEMENTS.length,
        places: PLACES.length,
        rituals: RITUALS.length,
      },
      artFile: "platina-vigilia-completa.webp",
      note: "Conquista master separada das 35 comuns (não conta a si mesma): 35 conquistas + álbum 23/23 + 9 rituais, por perfil, somando partidas e New Game+. Cerimônia única, selo no perfil/menu e tela Rumo à platina com pendências por capítulo e pistas da maré em dois níveis.",
    },
    tideHints: {
      endings: ENDING_HINTS,
      pages: PAGE_HINTS,
      rituals: RITUAL_HINTS,
      achievements: ACHIEVEMENT_HINTS,
      codex: CODEX_HINTS,
      places: PLACE_HINTS,
      tales: TALE_HINTS,
    },
    npcTales: NPC_TALES,
    npcs: NPCS,
    difficulties: DIFFICULTIES,
    hallucinations: HALLUCINATIONS,
    totals: {
      nodes: Object.keys(NODES).length,
      endings: TOTAL_ENDINGS,
      codex: CODEX.length,
      achievements: ACHIEVEMENTS.length,
      platinumAchievements: 1,
      places: PLACES.length,
      rituals: RITUALS.length,
      clues: Object.keys(CLUES).length,
      items: Object.keys(ITEMS).length,
    },
    note:
      "Catálogo completo do conteúdo do jogo (sem nenhum dado de jogador): capítulos, lugares do álbum, Codex, conquistas, pistas, itens, facções, memórias dos NPCs, rituais, eventos de sono, sonhos, os 25 registros de fim (v10.0: 17 desfechos de capítulo I–V, 6 finais definitivos e 2 secretos; ids antigos preservados), as cenas-ponte entre capítulos, o interlúdio jogável “A Carta de Tobias”, as 12 páginas do diário de Tobias (com as cenas hospedeiras), o lugar secreto do álbum, os 6 Contos da Vila, a platina “A Vigília Completa” com requisitos e pistas da maré em dois níveis, NPCs/retratos, dificuldades e textos de alucinação. As cenas em si são exportadas por exportStoryChapter (capítulos 1 a 7).",
  };
}

// ---------------------------------------------------------------------------
// Assets (exportAssets): inventário de imagens e receita dos sons
// ---------------------------------------------------------------------------

export interface ImageAsset {
  id: string;
  kind: "cena" | "emblema" | "fundo-menu" | "retrato" | "folha-retratos" | "platina" | "favicon";
  file: string;
  format: "webp" | "png" | "ico";
  width: number;
  height: number;
  bytes: number;
  sceneKey: string | null;
  npc: string | null;
  expression: string | null;
  usedFor: string;
  alt: string;
  visualDescription: string;
  svgRecreation: string;
  delivery: string;
}

const RASTER_DELIVERY =
  "Bytes raster WebP vivem no código-fonte do artefato em client/src/assets/ (importados pelo cliente); esta ação retorna metadados completos e a descrição visual precisa para recriação em SVG no repositório, pois ações não transportam arquivos binários.";

function svgGuide(composition: string, extra = ""): string {
  return (
    `Recriar como ilustração SVG vetorial: ${composition} ` +
    "Estilo obrigatório em todas as peças: desenho em nanquim preto (traço e hachuras cruzadas, sem cor) sobre papel de mapa de tesouro envelhecido (fundo em tom marfim envelhecido com textura de papel; pode ser um <rect> texturizado ou gradiente sépia discreto), sem texto, sem logotipo, sem marca d'água. " +
    "Camadas sugeridas: (1) fundo de papel, (2) elementos distantes em hachura leve e traço fino, (3) sujeito principal em traço forte e hachura densa, (4) vinheta de hachura nas bordas. " +
    extra
  ).trim();
}

const SCENE_ART: Array<{
  sceneKey: string;
  file: string;
  width: number;
  height: number;
  bytes: number;
  alt: string;
  usedFor: string;
}> = [
  { sceneKey: "hero", file: "menu-hero.webp", width: 1280, height: 853, bytes: 295818, alt: "Desenho em nanquim preto sobre papel de mapa de tesouro: farol sobre falésias, vila costeira, lua enorme e ondas como tentáculos", usedFor: "Fundo do menu principal e capa do Capítulo I (chave de cena 'hero'). Variante leve responsiva: menu-hero-768.webp (768w, 112754 bytes)." },
  { sceneKey: "porto", file: "cena-porto.webp", width: 1280, height: 427, bytes: 113340, alt: "Desenho em nanquim preto sobre papel antigo: porto enevoado com casas tortas, barco de pesca e lampiões no cais", usedFor: "Cenas do cais de Porto Cinzento (chave 'porto'); arte do lugar 'O Cais' no álbum. Variante leve responsiva: cena-porto-768.webp (768w, 41098 bytes)." },
  { sceneKey: "arquivo", file: "cena-arquivo.webp", width: 1280, height: 853, bytes: 291514, alt: "Desenho em nanquim preto sobre papel antigo: arquivo com estantes altas, mesa com vela e livro antigo, janela redonda com a lua", usedFor: "Cenas do Arquivo da Vila (chave 'arquivo'). Variante leve responsiva: cena-arquivo-768.webp (768w, 111734 bytes)." },
  { sceneKey: "abismo", file: "cena-abismo.webp", width: 1280, height: 853, bytes: 317966, alt: "Desenho em nanquim preto sobre papel antigo: entidade cósmica imensa com um olho e tentáculos surgindo do mar diante de uma figura minúscula com lanterna", usedFor: "Do outro lado: revelação e finais de abismo (chave 'abismo'). Variante leve responsiva: cena-abismo-768.webp (768w, 116924 bytes)." },
  { sceneKey: "cidade", file: "cena-cidade.webp", width: 1280, height: 853, bytes: 299382, alt: "Desenho em nanquim preto sobre papel de mapa de tesouro: rua de cidade submersa revelada pela maré baixa, casas tortas com algas, capela, lua enorme e figura minúscula com lanterna", usedFor: "Ruas da cidade submersa revelada pela maré baixa, Capítulo II (chave 'cidade'). Variante leve responsiva: cena-cidade-768.webp (768w, 120352 bytes)." },
  { sceneKey: "casa", file: "cena-casa.webp", width: 1280, height: 853, bytes: 299820, alt: "Desenho em nanquim preto sobre papel antigo: interior de casa afundada com mesa, vela, diário aberto, janela redonda para o mar e espelho coberto com pano", usedFor: "Interior da casa de Tobias (chave 'casa'). Variante leve responsiva: cena-casa-768.webp (768w, 117904 bytes)." },
  { sceneKey: "farol", file: "cena-farol.webp", width: 1280, height: 853, bytes: 336446, alt: "Desenho em nanquim preto sobre papel de mapa de tesouro: farol de pedra negra sobre falésias, feixe de luz sobre ondas como tentáculos, lua enorme e figura minúscula com lanterna na trilha", usedFor: "Exterior e base do Farol de Pedra Negra (chave 'farol'). Variante leve responsiva: cena-farol-768.webp (768w, 130416 bytes)." },
  { sceneKey: "pensao", file: "cena-pensao.webp", width: 1280, height: 853, bytes: 311204, alt: "Desenho em nanquim preto sobre papel antigo: pensão torta de vila costeira à noite, placa em branco, janelas acesas, lampião e lua enorme atrás das chaminés", usedFor: "Exterior da Pensão da Dona Odete — arte do lugar no álbum (chave 'pensao'); as cenas internas usam 'pensao-interior'. Variante leve responsiva: cena-pensao-768.webp (768w, 122226 bytes)." },
  { sceneKey: "capela", file: "cena-capela.webp", width: 1280, height: 853, bytes: 284000, alt: "Desenho em nanquim preto sobre papel antigo: capela de pedra com torre sineira fina, praça de pedras molhadas refletindo a lua, névoa do mar e figura minúscula com lanterna", usedFor: "Capela da vila e o sino (chave 'capela'). Variante leve responsiva: cena-capela-768.webp (768w, 108054 bytes)." },
  { sceneKey: "praia", file: "cena-praia.webp", width: 1280, height: 853, bytes: 271742, alt: "Desenho em nanquim preto sobre papel antigo: fundo do mar exposto na maré baixa, pegadas fundas na areia molhada, barco encalhado, poças refletindo a lua e farol distante", usedFor: "Praia do Canto (chave 'praia'). Variante leve responsiva: cena-praia-768.webp (768w, 104236 bytes)." },
  { sceneKey: "lente", file: "cena-lente.webp", width: 1280, height: 853, bytes: 321132, alt: "Desenho em nanquim preto sobre papel antigo: sala da lente do farol com lente imensa como um olho, escada em espiral, janelas redondas para o mar e figura minúscula diante da luz", usedFor: "Sala da Lente do farol (chave 'lente'). Variante leve responsiva: cena-lente-768.webp (768w, 122464 bytes)." },
  { sceneKey: "nomes", file: "cena-nomes.webp", width: 1280, height: 853, bytes: 278374, alt: "Desenho em nanquim preto sobre papel antigo: salão subterrâneo de arquivo com estantes sem fim, registro gigante aberto sobre a mesa, água rasa no chão e figura minúscula com lanterna", usedFor: "Arquivo dos Nomes, Capítulo III (chave 'nomes'). Variante leve responsiva: cena-nomes-768.webp (768w, 109660 bytes)." },
  { sceneKey: "mare-alta", file: "cena-mare-alta.webp", width: 1280, height: 853, bytes: 326778, alt: "Desenho em nanquim preto sobre papel de mapa de tesouro: vila costeira inundada pela maré alta, casas na água escura, farol sobre falésias, lua enorme, ondas como tentáculos e figura com lanterna num telhado", usedFor: "Porto Cinzento inundado e cais inundado, Capítulo IV (chave 'mare-alta'). Variante leve responsiva: cena-mare-alta-768.webp (768w, 125432 bytes)." },
  { sceneKey: "caverna", file: "cena-caverna.webp", width: 1280, height: 853, bytes: 238710, alt: "Desenho em nanquim preto sobre papel antigo: caverna sob o farol com escada de pedra em espiral, poço imóvel refletindo a lua, correntes grossas, barco acorrentado e figura minúscula com lanterna", usedFor: "Caverna sob o farol (chave 'caverna'). Variante leve responsiva: cena-caverna-768.webp (768w, 97328 bytes)." },
  { sceneKey: "barco", file: "cena-barco.webp", width: 1280, height: 427, bytes: 154614, alt: "Desenho em nanquim preto sobre papel antigo: barco de pesca com lanterna no mar escuro, lua enorme, farol distante sobre falésias e ondas como tentáculos ao redor do casco", usedFor: "Barco de Silas (chave 'barco'). Variante leve responsiva: cena-barco-768.webp (768w, 49516 bytes)." },
  { sceneKey: "mare-parada", file: "cena-mare-parada.webp", width: 1280, height: 853, bytes: 275542, alt: "Desenho em nanquim preto sobre papel de mapa de tesouro: vila costeira e farol refletidos num mar parado como vidro, barcos imóveis, lua enorme, ondas como tentáculos congeladas e figura com lanterna sobre a superfície", usedFor: "O Mar de Vidro, Capítulos V e VI (chave 'mare-parada'). Variante leve responsiva: cena-mare-parada-768.webp (768w, 109776 bytes)." },
  { sceneKey: "mecanismo", file: "cena-mecanismo.webp", width: 1280, height: 853, bytes: 285556, alt: "Desenho em nanquim preto sobre papel antigo: sala do mecanismo do farol com engrenagens enormes, correntes, escada em espiral, janelas redondas para o mar e figura minúscula com lanterna", usedFor: "Mecanismo do farol, Capítulos V e VI (chave 'mecanismo'). Variante leve responsiva: cena-mecanismo-768.webp (768w, 115566 bytes)." },
  { sceneKey: "rua-final", file: "cena-rua-final.webp", width: 1280, height: 640, bytes: 242614, alt: "Desenho em nanquim preto sobre papel antigo: rua de cidade submersa seca sob a lua enorme, casas tortas, capela, moradores imóveis nas portas e figura com lanterna no meio da rua molhada", usedFor: "Cidade submersa seca e coro ao contrário, Capítulos V e VI (chave 'rua-final'). Variante leve responsiva: cena-rua-final-768.webp (768w, 90902 bytes)." },
  { sceneKey: "olho-final", file: "cena-olho-final.webp", width: 1280, height: 853, bytes: 328064, alt: "Desenho em nanquim preto sobre papel antigo: entidade cósmica imensa com um olho e tentáculos surgindo do mar, céu cheio de olhos, farol pequeno na falésia e figura minúscula com lanterna na praia", usedFor: "Clímax diante do Olho, Capítulo VI (chave 'olho-final'). Variante leve responsiva: cena-olho-final-768.webp (768w, 124200 bytes)." },
  { sceneKey: "rua-redes", file: "cena-rua-redes.webp", width: 1280, height: 853, bytes: 304126, alt: "Desenho em nanquim preto sobre papel antigo: Rua das Redes estreita, redes de pesca penduradas entre casas tortas sem número, xale ao vento, calçamento molhado e lua enorme", usedFor: "Rua das Redes em todos os capítulos e arte do lugar no álbum (chave 'rua-redes', v9.7). Variante leve responsiva: cena-rua-redes-768.webp (768w, 116380 bytes)." },
  { sceneKey: "cais-vidro", file: "cena-cais-vidro.webp", width: 1280, height: 853, bytes: 189368, alt: "Desenho em nanquim preto sobre papel antigo: cais e barcos de pesca pousados sobre o mar parado como vidro, reflexo duplicado perfeito e figura minúscula com lanterna sobre a superfície", usedFor: "O cais sobre o mar de vidro, Capítulos V e VI (chave 'cais-vidro', v9.7). Variante leve responsiva: cena-cais-vidro-768.webp (768w, 72664 bytes)." },
  { sceneKey: "amanhecer", file: "cena-amanhecer.webp", width: 1280, height: 853, bytes: 244900, alt: "Desenho em nanquim preto sobre papel antigo: Porto Cinzento ao amanhecer em luz comum, maré baixa, barcos na lama, torre da capela quieta e farol apagado ao fundo", usedFor: "Porto Cinzento ao amanhecer, finais e epílogo (chave 'amanhecer', v9.7); capa do Capítulo VII. Variante leve responsiva: cena-amanhecer-768.webp (768w, 93010 bytes)." },
  { sceneKey: "vila-noite", file: "cena-vila-noite.webp", width: 1280, height: 853, bytes: 292898, alt: "Desenho em nanquim preto sobre papel antigo: a noite cai sobre a vila, rua escura com lampiões acesos, torre da capela e sino sob a lua enorme, névoa do mar", usedFor: "A noite cai e as últimas noites da vila (chave 'vila-noite', v9.7). Variante leve responsiva: cena-vila-noite-768.webp (768w, 107738 bytes)." },
  { sceneKey: "carta-tobias", file: "cena-carta-tobias.webp", width: 1280, height: 853, bytes: 318664, alt: "Desenho em nanquim preto sobre papel antigo: mãos de faroleiro escrevendo uma carta à luz de lampião na sala da lente, doze páginas numeradas espalhadas, o mar escuro pela janela", usedFor: "Interlúdio jogável 'A Carta de Tobias' (chave 'carta-tobias', v10.0). Variante leve responsiva: cena-carta-tobias-768.webp (768w, 124236 bytes)." },
  { sceneKey: "mare-baixa-final", file: "cena-mare-baixa-final.webp", width: 1280, height: 427, bytes: 202442, alt: "Desenho em nanquim preto sobre papel antigo: panorama da praia na maré baixa ao amanhecer, poças espelhando o céu, o farol de Pedra Negra ao fundo com a lente apagada", usedFor: "Epílogo do Capítulo VII, 'A Maré Baixa' (chave 'mare-baixa-final', v10.0). Variante leve responsiva: cena-mare-baixa-final-768.webp (768w, 67828 bytes)." },
  { sceneKey: "segredo-nome", file: "cena-segredo-nome.webp", width: 1280, height: 853, bytes: 342222, alt: "Desenho em nanquim preto sobre papel antigo: o Arquivo dos Nomes com uma página em branco sobre a mesa e uma única linha de tinta fresca, prateleiras de registros ao fundo", usedFor: "Final secreto 'O Nome que Ficou' (chave 'segredo-nome', v10.0). Variante leve responsiva: cena-segredo-nome-768.webp (768w, 129908 bytes)." },
  { sceneKey: "segredo-piscou", file: "cena-segredo-piscou.webp", width: 1280, height: 853, bytes: 333758, alt: "Desenho em nanquim preto sobre papel antigo: a sala da lente do farol com um olho enorme fechado desenhado no céu pela janela, a lente apagada em primeiro plano", usedFor: "Final secreto 'A Vigília que Piscou' (chave 'segredo-piscou', v10.0). Variante leve responsiva: cena-segredo-piscou-768.webp (768w, 150226 bytes)." },
  { sceneKey: "escada-farol", file: "cena-escada-farol.webp", width: 1280, height: 853, bytes: 358168, alt: "Desenho em nanquim preto sobre papel antigo: escada espiral de pedra do farol vista de baixo, degraus com inscrições e um degrau ausente no meio da subida", usedFor: "Escada do farol e arte do lugar no álbum (chave 'escada-farol', v9.7). Variante leve responsiva: cena-escada-farol-768.webp (768w, 133832 bytes)." },
  { sceneKey: "trilha-farol", file: "cena-trilha-farol.webp", width: 1280, height: 853, bytes: 287198, alt: "Desenho em nanquim preto sobre papel antigo: trilha de pedra negra sobre a falésia até a porta de ferro do farol, ondas como tentáculos lá embaixo e figura minúscula com lanterna", usedFor: "Trilha de pedra negra até a porta de ferro do farol (chave 'trilha-farol', v9.7). Variante leve responsiva: cena-trilha-farol-768.webp (768w, 110998 bytes)." },
  { sceneKey: "praca-vidro", file: "cena-praca-vidro.webp", width: 1280, height: 853, bytes: 263932, alt: "Desenho em nanquim preto sobre papel antigo: a vila vista de cima sobre o mar de vidro, quatro correntes de âncora convergindo para a praça e reflexo perfeito na superfície parada", usedFor: "Praça sobre o vidro e convergência das âncoras (chave 'praca-vidro', v9.7). Variante leve responsiva: cena-praca-vidro-768.webp (768w, 102340 bytes)." },
  { sceneKey: "vidro-rachado", file: "cena-vidro-rachado.webp", width: 1280, height: 853, bytes: 205044, alt: "Desenho em nanquim preto sobre papel antigo: mar de vidro com rachaduras finas de luz, pegadas sobre a superfície e sombra imensa se movendo sob o vidro", usedFor: "Sobre o vidro rachado e o começo da subida final (chave 'vidro-rachado', v9.7). Variante leve responsiva: cena-vidro-rachado-768.webp (768w, 76046 bytes)." },
  { sceneKey: "praia-exposta", file: "cena-praia-exposta.webp", width: 1280, height: 853, bytes: 263570, alt: "Desenho em nanquim preto sobre papel antigo: praia exposta de lama lavada e poças refletindo a lua, pegadas fundas e a cidade antiga revelada ao fundo", usedFor: "Praia exposta do Capítulo II, arte do lugar no álbum e abertura do epílogo (chave 'praia-exposta', v9.7). Variante leve responsiva: cena-praia-exposta-768.webp (768w, 99866 bytes)." },
  { sceneKey: "capela-submersa", file: "cena-capela-submersa.webp", width: 1280, height: 853, bytes: 278762, alt: "Desenho em nanquim preto sobre papel antigo: interior seco da capela submersa, bancos com algas, sino menor sobre o altar, velas derretidas e poças no chão de pedra", usedFor: "Interior da capela submersa (chave 'capela-submersa', v9.7). Variante leve responsiva: cena-capela-submersa-768.webp (768w, 114052 bytes)." },
  { sceneKey: "rua-ecos", file: "cena-rua-ecos.webp", width: 1280, height: 427, bytes: 166412, alt: "Desenho em nanquim preto sobre papel antigo: rua dos ecos da cidade submersa seca, moradores imóveis de costas nas portas e ecos desenhados como ondas no ar", usedFor: "Rua dos ecos e arte do lugar no álbum (chave 'rua-ecos', v9.7). Variante leve responsiva: cena-rua-ecos-768.webp (768w, 58830 bytes)." },
  { sceneKey: "pensao-interior", file: "cena-pensao-interior.webp", width: 1280, height: 853, bytes: 281990, alt: "Desenho em nanquim preto sobre papel antigo: sala da pensão com parede de relógios parados, caderninho e café sobre a mesa, poltrona e linha de sal na soleira da porta", usedFor: "Interior da Pensão da Dona Odete em todos os capítulos (chave 'pensao-interior', v9.7). Variante leve responsiva: cena-pensao-interior-768.webp (768w, 110418 bytes)." },
  { sceneKey: "quarto-tobias", file: "cena-quarto-tobias.webp", width: 1280, height: 853, bytes: 291042, alt: "Desenho em nanquim preto sobre papel antigo: quarto do faroleiro com cama estreita feita, relógio de bolso parado, prateleiras de cadernos e o espaço vazio do diário sobre a mesa", usedFor: "Quarto de Tobias no farol e arte do lugar secreto no álbum (chave 'quarto-tobias', v9.7). Variante leve responsiva: cena-quarto-tobias-768.webp (768w, 113070 bytes)." },
  { sceneKey: "sonho", file: "cena-sonho.webp", width: 1280, height: 427, bytes: 161652, alt: "Desenho em nanquim preto sobre papel antigo: sonho de biblioteca infinita, mar de páginas soltas sob a lua e figura adormecida num barco feito de livro aberto", usedFor: "Interlúdios de sonho e eventos durante o sono (chave 'sonho', v9.7). Variante leve responsiva: cena-sonho-768.webp (768w, 58932 bytes)." },
  { sceneKey: "intervalo", file: "cena-intervalo.webp", width: 1280, height: 853, bytes: 279796, alt: "Desenho em nanquim preto sobre papel antigo: o intervalo entre um minuto e outro, escada com degrau ausente, relógio parado e porta entreaberta com névoa congelada no ar", usedFor: "O intervalo entre 3h33 e 3h34 (chave 'intervalo', v9.7). Variante leve responsiva: cena-intervalo-768.webp (768w, 105214 bytes)." },
  { sceneKey: "loucura", file: "cena-loucura.webp", width: 1280, height: 853, bytes: 316266, alt: "Desenho em nanquim preto sobre papel antigo: vigília extrema, olhos abertos na superfície da água, relógios derretendo em nanquim pelas casas e lua como um olho que não pisca", usedFor: "Alucinações, microssono, apagão e a vigília de cinco dias (chave 'loucura', v9.7). Variante leve responsiva: cena-loucura-768.webp (768w, 121872 bytes)." },
  // v10.0 rodada de arte: placa própria de cada final definitivo (a maré
  // baixa usa 'mare-baixa-final' e os secretos as suas, acima) e variantes
  // noturnas dos lugares mais visitados à noite — a variante troca a placa
  // do lugar quando a cena acontece entre 20h e 5h do relógio do jogo.
  { sceneKey: "final-amanhecer-comum", file: "cena-final-amanhecer-comum.webp", width: 1280, height: 853, bytes: 234896, alt: "Desenho em nanquim preto sobre papel antigo: Porto Cinzento acordando num amanhecer comum, gaivotas, ondas pequenas, pescador desamarrando o barco, café na porta da pensão e o farol apagado sobre a falésia", usedFor: "Final definitivo 'O Amanhecer Comum' (Capítulo VI) — tela do final e ala de finais definitivos da galeria (chave 'final-amanhecer-comum', v10.0 rodada de arte). Variante leve responsiva: cena-final-amanhecer-comum-768.webp (768w, 90752 bytes)." },
  { sceneKey: "final-novo-intervalo", file: "cena-final-novo-intervalo.webp", width: 1280, height: 853, bytes: 224500, alt: "Desenho em nanquim preto sobre papel antigo: figura segurando uma porta pesada entreaberta contra o vento cósmico, escada com um degrau ausente, relógio parado sem números no céu e garrafas com cartas flutuando no mar parado", usedFor: "Final definitivo 'O Novo Intervalo' (Capítulo VI) — tela do final e galeria (chave 'final-novo-intervalo', v10.0 rodada de arte). Variante leve responsiva: cena-final-novo-intervalo-768.webp (768w, 86722 bytes)." },
  { sceneKey: "final-nome-ao-mar", file: "cena-final-nome-ao-mar.webp", width: 1280, height: 853, bytes: 263566, alt: "Desenho em nanquim preto sobre papel antigo: sala da pensão ao amanhecer, moradores à mesa olhando através de um homem desenhado em nanquim pálido e translúcido, enquanto a arquivista de óculos redondos segura a mão dele", usedFor: "Final definitivo 'O Nome ao Mar' (Capítulo VI) — tela do final e galeria (chave 'final-nome-ao-mar', v10.0 rodada de arte). Variante leve responsiva: cena-final-nome-ao-mar-768.webp (768w, 97930 bytes)." },
  { sceneKey: "final-olho", file: "cena-final-olho.webp", width: 1280, height: 853, bytes: 260076, alt: "Desenho em nanquim preto sobre papel antigo: figura minúscula na galeria do farol olhando para um olho cósmico colossal no meio de uma piscada, mar de vidro rachando lá embaixo e a vila minúscula na costa", usedFor: "Final definitivo 'O Olho que Não Pisca' (Capítulo VI) — tela do final e galeria (chave 'final-olho', v10.0 rodada de arte). Variante leve responsiva: cena-final-olho-768.webp (768w, 101318 bytes)." },
  { sceneKey: "final-loucura-vigilia", file: "cena-final-loucura-vigilia.webp", width: 1280, height: 853, bytes: 265974, alt: "Desenho em nanquim preto sobre papel antigo: homem exausto sentado acordado à janela aberta na madrugada, contando nos dedos, relógios parados derretendo em nanquim pelas paredes e lua como um olho que não pisca sobre o mar", usedFor: "Final definitivo especial 'Cinco Dias de Vigília' (loucura das 120h) — tela do final e galeria (chave 'final-loucura-vigilia', v10.0 rodada de arte). Variante leve responsiva: cena-final-loucura-vigilia-768.webp (768w, 109220 bytes)." },
  { sceneKey: "porto-noite", file: "cena-porto-noite.webp", width: 1280, height: 416, bytes: 80540, alt: "Desenho em nanquim preto sobre papel antigo: o cais de Porto Cinzento no meio da noite, lampiões acesos no píer, janelas acesas nas casas tortas, lua enorme e caminho de luar na água parada", usedFor: "Variante noturna da placa 'porto': cenas do cais entre 20h e 5h do relógio do jogo (v10.0 rodada de arte). Variante leve responsiva: cena-porto-noite-768.webp (768w, 27510 bytes)." },
  { sceneKey: "rua-redes-noite", file: "cena-rua-redes-noite.webp", width: 1280, height: 853, bytes: 196616, alt: "Desenho em nanquim preto sobre papel antigo: Rua das Redes de madrugada, redes como silhuetas entre casas de persianas fechadas, um lampião aceso, lua enorme e calçamento molhado refletindo o luar", usedFor: "Variante noturna da placa 'rua-redes': cenas da Rua das Redes entre 20h e 5h (v10.0 rodada de arte). Variante leve responsiva: cena-rua-redes-noite-768.webp (768w, 74658 bytes)." },
  { sceneKey: "praia-noite", file: "cena-praia-noite.webp", width: 1280, height: 853, bytes: 180154, alt: "Desenho em nanquim preto sobre papel antigo: Praia do Canto no meio da noite, barco encalhado, pegadas na areia molhada, poças refletindo a lua enorme e o feixe do farol distante", usedFor: "Variante noturna da placa 'praia': cenas da Praia do Canto entre 20h e 5h (v10.0 rodada de arte). Variante leve responsiva: cena-praia-noite-768.webp (768w, 67144 bytes)." },
  { sceneKey: "farol-noite", file: "cena-farol-noite.webp", width: 1280, height: 853, bytes: 205300, alt: "Desenho em nanquim preto sobre papel antigo: Farol de Pedra Negra no meio da noite, feixe cortando a escuridão sobre ondas como tentáculos, lua enorme e figura minúscula com lanterna na trilha", usedFor: "Variante noturna da placa 'farol': cenas do exterior/base do farol entre 20h e 5h (v10.0 rodada de arte). Variante leve responsiva: cena-farol-noite-768.webp (768w, 82074 bytes)." },
  { sceneKey: "pensao-noite", file: "cena-pensao-noite.webp", width: 1280, height: 853, bytes: 171310, alt: "Desenho em nanquim preto sobre papel antigo: Pensão da Dona Odete na madrugada, quase todas as janelas apagadas menos uma, lampião na névoa, placa em branco e lua enorme atrás das chaminés", usedFor: "Variante noturna da placa 'pensao': cenas do exterior da pensão entre 20h e 5h (v10.0 rodada de arte). Variante leve responsiva: cena-pensao-noite-768.webp (768w, 69710 bytes)." },
  { sceneKey: "capela-noite", file: "cena-capela-noite.webp", width: 1280, height: 853, bytes: 161850, alt: "Desenho em nanquim preto sobre papel antigo: capela da vila no meio da noite, torre sineira contra a lua enorme, uma janela acesa, praça molhada refletindo o luar e figura minúscula com lanterna", usedFor: "Variante noturna da placa 'capela': cenas da capela entre 20h e 5h (v10.0 rodada de arte). Variante leve responsiva: cena-capela-noite-768.webp (768w, 64708 bytes)." },
];

const PORTRAIT_SHEETS: Array<{ npc: string; speakerKey: string; file: string; width: number; height: number; bytes: number }> = [
  { npc: "Silas, o pescador", speakerKey: "Silas", file: "media-generation-retrato-silas-0-7f0a679d-939e-4e81-90af-04b378309164.webp", width: 1920, height: 1280, bytes: 1246906 },
  { npc: "Dona Odete", speakerKey: "Odete", file: "media-generation-retrato-odete-0-9f185378-4283-44ed-95f6-7643a0875cfc.webp", width: 2736, height: 912, bytes: 1132528 },
  { npc: "Inês, a arquivista", speakerKey: "Inês", file: "media-generation-retrato-ines-0-74fcb62f-def9-4bdf-ae32-c0ee920f97b2.webp", width: 1920, height: 1280, bytes: 1127546 },
  { npc: "Marta, a viúva", speakerKey: "Marta", file: "media-generation-retrato-marta-0-1f61b964-6d92-4bb9-9234-5a8c5510906b.webp", width: 1920, height: 1280, bytes: 1247218 },
  { npc: "Anselmo, o sineiro", speakerKey: "Anselmo", file: "media-generation-retrato-anselmo-0-9e47cde3-8acf-40d4-94f4-e70006f40e72.webp", width: 1920, height: 1280, bytes: 1064192 },
  { npc: "Lívia, a filha do pescador", speakerKey: "Lívia", file: "media-generation-retrato-livia-0-5e1272a9-124f-443e-9199-e49da0ee0727.webp", width: 1920, height: 1280, bytes: 1045764 },
];

const PORTRAIT_CROPS: Array<{ speakerKey: string; expression: string; file: string; bytes: number }> = [
  { speakerKey: "Silas", expression: "neutra", file: "retrato-silas-neutra.webp", bytes: 76904 },
  { speakerKey: "Silas", expression: "tensa", file: "retrato-silas-tensa.webp", bytes: 73364 },
  { speakerKey: "Silas", expression: "estranha", file: "retrato-silas-estranha.webp", bytes: 76414 },
  { speakerKey: "Silas", expression: "exausta", file: "retrato-silas-exausta.webp", bytes: 88428 },
  { speakerKey: "Odete", expression: "neutra", file: "retrato-odete-neutra.webp", bytes: 68264 },
  { speakerKey: "Odete", expression: "tensa", file: "retrato-odete-tensa.webp", bytes: 70622 },
  { speakerKey: "Odete", expression: "estranha", file: "retrato-odete-estranha.webp", bytes: 73156 },
  { speakerKey: "Odete", expression: "exausta", file: "retrato-odete-exausta.webp", bytes: 81182 },
  { speakerKey: "Inês", expression: "neutra", file: "retrato-ines-neutra.webp", bytes: 56066 },
  { speakerKey: "Inês", expression: "tensa", file: "retrato-ines-tensa.webp", bytes: 56732 },
  { speakerKey: "Inês", expression: "estranha", file: "retrato-ines-estranha.webp", bytes: 59996 },
  { speakerKey: "Inês", expression: "exausta", file: "retrato-ines-exausta.webp", bytes: 64148 },
  { speakerKey: "Marta", expression: "neutra", file: "retrato-marta-neutra.webp", bytes: 70954 },
  { speakerKey: "Marta", expression: "tensa", file: "retrato-marta-tensa.webp", bytes: 71868 },
  { speakerKey: "Marta", expression: "estranha", file: "retrato-marta-estranha.webp", bytes: 72206 },
  { speakerKey: "Marta", expression: "exausta", file: "retrato-marta-exausta.webp", bytes: 90220 },
  { speakerKey: "Anselmo", expression: "neutra", file: "retrato-anselmo-neutra.webp", bytes: 54704 },
  { speakerKey: "Anselmo", expression: "tensa", file: "retrato-anselmo-tensa.webp", bytes: 55166 },
  { speakerKey: "Anselmo", expression: "estranha", file: "retrato-anselmo-estranha.webp", bytes: 56962 },
  { speakerKey: "Anselmo", expression: "exausta", file: "retrato-anselmo-exausta.webp", bytes: 63418 },
  { speakerKey: "Lívia", expression: "neutra", file: "retrato-livia-neutra.webp", bytes: 52146 },
  { speakerKey: "Lívia", expression: "tensa", file: "retrato-livia-tensa.webp", bytes: 50850 },
  { speakerKey: "Lívia", expression: "estranha", file: "retrato-livia-estranha.webp", bytes: 54314 },
  { speakerKey: "Lívia", expression: "exausta", file: "retrato-livia-exausta.webp", bytes: 65962 },
];

const EXPRESSION_GUIDE: Record<string, string> = {
  neutra: "expressão neutra e serena, olhar direto, boca fechada em repouso",
  tensa: "expressão tensa: sobrancelhas franzidas, mandíbula apertada, olhar apreensivo",
  estranha: "expressão estranha: olhar vazio e distante, leve sorriso errado, como quem escuta algo que mais ninguém ouve",
  exausta: "expressão exausta: pálpebras pesadas semicerradas, olheiras profundas, cabeça levemente curvada e boca frouxa, de quem não dorme há muitas noites (usada na madrugada, com o jogador exausto/quebrado, após colapso e na chegada quebrada ao capítulo)",
};

export function imageInventory(): ImageAsset[] {
  const images: ImageAsset[] = [];
  for (const art of SCENE_ART) {
    images.push({
      id: art.sceneKey === "hero" ? "menu-hero" : `cena-${art.sceneKey}`,
      kind: art.sceneKey === "hero" ? "fundo-menu" : "cena",
      file: art.file,
      format: "webp",
      width: art.width,
      height: art.height,
      bytes: art.bytes,
      sceneKey: art.sceneKey,
      npc: null,
      expression: null,
      usedFor: art.usedFor,
      alt: art.alt,
      visualDescription: art.alt,
      svgRecreation: svgGuide(art.alt),
      delivery: RASTER_DELIVERY,
    });
  }
  images.push({
    id: "emblema-farol",
    kind: "emblema",
    file: "emblema-farol.webp",
    format: "webp",
    width: 384,
    height: 384,
    bytes: 45116,
    sceneKey: null,
    npc: null,
    expression: null,
    usedFor: "Emblema em nanquim do menu e do cabeçalho do jogo (Farol de Pedra Negra), exibido com recorte central leve, sem distorção.",
    alt: "Emblema em nanquim preto sobre papel de mapa de tesouro envelhecido: o Farol de Pedra Negra, uma lua enorme e ondas como tentáculos",
    visualDescription:
      "Emblema quadrado em nanquim preto sobre pergaminho envelhecido: o Farol de Pedra Negra em destaque, uma lua enorme atrás e ondas que se enrolam como tentáculos na base; composição centrada e simétrica, pensada para uso como medalhão de menu/cabeçalho.",
    svgRecreation: svgGuide(
      "Emblema quadrado centrado: farol de pedra negra no centro, lua enorme circular atrás dele servindo de halo, ondas estilizadas como tentáculos enrolados na base, tudo em traço de nanquim com hachuras.",
    ),
    delivery: RASTER_DELIVERY,
  });
  // v10.0.1 — favicon do site: mini farol derivado do emblema (recorte
  // quadrado 176×176 centrado na torre, a partir de emblema-farol.webp
  // 384×384 em +104+78), legível em 16–32px. Ligado no client/index.html
  // via <link rel="icon"> e apple-touch-icon; os arquivos vivem em
  // client/src/assets/ e entram automaticamente no manifesto fiel
  // (exportClientManifest lista todos os assets) e viajam por
  // exportAssetPart como os demais binários.
  const FAVICON_ALT =
    "Mini farol em nanquim preto sobre papel envelhecido: a torre do Farol de Pedra Negra diante da lua cheia, com tentáculos de onda na base";
  const FAVICON_DESC =
    "Recorte quadrado do emblema do Farol de Pedra Negra centrado na torre do farol: lua cheia como halo atrás da lanterna, ondas como tentáculos enrolados na base, nanquim preto sobre pergaminho envelhecido. Recorte fechado para a silhueta do farol continuar legível em 16–32px.";
  images.push(
    {
      id: "favicon-32",
      kind: "favicon",
      file: "favicon-32.png",
      format: "png",
      width: 32,
      height: 32,
      bytes: 3124,
      sceneKey: null,
      npc: null,
      expression: null,
      usedFor:
        "Favicon principal do site (aba do navegador), ligado em client/index.html com <link rel=\"icon\" type=\"image/png\" sizes=\"32x32\">.",
      alt: FAVICON_ALT,
      visualDescription: FAVICON_DESC,
      svgRecreation: svgGuide(
        "Mini farol centrado: torre de pedra negra em silhueta forte, lua cheia circular atrás da lanterna, tentáculos de onda na base; traço grosso e formas simples para leitura em 16–32px.",
      ),
      delivery: RASTER_DELIVERY,
    },
    {
      id: "favicon-180",
      kind: "favicon",
      file: "favicon-180.png",
      format: "png",
      width: 180,
      height: 180,
      bytes: 85086,
      sceneKey: null,
      npc: null,
      expression: null,
      usedFor:
        "Apple touch icon do site (atalho na tela inicial do celular), ligado em client/index.html com <link rel=\"apple-touch-icon\" sizes=\"180x180\">.",
      alt: FAVICON_ALT,
      visualDescription: FAVICON_DESC,
      svgRecreation: svgGuide(
        "Mini farol centrado: torre de pedra negra em silhueta forte, lua cheia circular atrás da lanterna, tentáculos de onda na base; traço grosso e formas simples para leitura em 16–32px.",
      ),
      delivery: RASTER_DELIVERY,
    },
    {
      id: "favicon-ico",
      kind: "favicon",
      file: "favicon.ico",
      format: "ico",
      width: 32,
      height: 32,
      bytes: 4014,
      sceneKey: null,
      npc: null,
      expression: null,
      usedFor:
        "Favicon .ico (16×16 e 32×32, PNG embutido) para navegadores que pedem o formato clássico, ligado em client/index.html com <link rel=\"icon\">.",
      alt: FAVICON_ALT,
      visualDescription: FAVICON_DESC,
      svgRecreation: svgGuide(
        "Mini farol centrado: torre de pedra negra em silhueta forte, lua cheia circular atrás da lanterna, tentáculos de onda na base; traço grosso e formas simples para leitura em 16–32px.",
      ),
      delivery: RASTER_DELIVERY,
    },
  );
  images.push({
    id: "platina-vigilia-completa",
    kind: "platina",
    file: "platina-vigilia-completa.webp",
    format: "webp",
    width: 900,
    height: 1800,
    bytes: 314402,
    sceneKey: null,
    npc: null,
    expression: null,
    usedFor:
      "Arte exclusiva da platina “A Vigília Completa” (v9.6): cerimônia de desbloqueio em tela cheia, entrada destacada na lista de conquistas, tela Rumo à platina e selo derivado ao lado do nome do perfil platinado.",
    alt: "Ilustração em nanquim preto sobre papel envelhecido do Farol de Pedra Negra com a lente em platina prateada, sob uma lua e um céu de olhos fechados, mar calmo e moldura de troféu desenhada como gravura",
    visualDescription:
      "Prancha vertical em nanquim preto sobre pergaminho envelhecido, com moldura ornamental de gravura (conchas, cordas, âncoras e ondas). No centro, o Farol de Pedra Negra sobre rochas escuras e mar calmo com tentáculos recuando; a lente é o único toque metálico, em platina prateada luminosa com halo. Acima, uma lua cheia cercada por muitos olhos cósmicos fechados em nanquim — todos finalmente piscaram. Sem texto.",
    svgRecreation: svgGuide(
      "Prancha vertical com moldura de troféu em gravura (conchas nos cantos, cordas nas laterais, âncoras e conchas na base); farol de pedra negra centrado sobre rochas e mar calmo; lente como único elemento metálico prateado com raios de luz; lua cheia acima cercada por olhos fechados desenhados em nanquim.",
      "A lente em platina é a única exceção à regra sem cor: prata fria e luminosa, sem dourado.",
    ),
    delivery: RASTER_DELIVERY,
  });
  for (const npc of NPCS) {
    for (const expression of ["neutra", "tensa", "estranha", "exausta"] as const) {
      const crop = PORTRAIT_CROPS.find(
        (c) => c.speakerKey === npc.speakerKey && c.expression === expression,
      );
      if (!crop) continue;
      images.push({
        id: `retrato-${npc.speakerKey.toLowerCase()}-${expression}`,
        kind: "retrato",
        file: crop.file,
        format: "webp",
        width: 480,
        height: 640,
        bytes: crop.bytes,
        sceneKey: null,
        npc: npc.name,
        expression,
        usedFor: `Retrato de diálogo de ${npc.name} na expressão '${expression}', exibido ao lado das falas do NPC e nos epílogos do arco final.`,
        alt: npc.description,
        visualDescription: `${npc.description}; busto em retrato vertical, ${EXPRESSION_GUIDE[expression] ?? expression}.`,
        svgRecreation: svgGuide(
          `${npc.description}; busto vertical (proporção 3:4), ${EXPRESSION_GUIDE[expression] ?? expression}.`,
          "Para retratos, priorize o rosto e os atributos listados; o fundo é o próprio papel envelhecido, sem cenário.",
        ),
        delivery: RASTER_DELIVERY,
      });
    }
  }
  for (const sheet of PORTRAIT_SHEETS) {
    images.push({
      id: `folha-retrato-${sheet.speakerKey.toLowerCase()}`,
      kind: "folha-retratos",
      file: sheet.file,
      format: "webp",
      width: sheet.width,
      height: sheet.height,
      bytes: sheet.bytes,
      sceneKey: null,
      npc: sheet.npc,
      expression: null,
      usedFor: `Folha original de geração do retrato de ${sheet.npc}: três painéis lado a lado (neutra, tensa, estranha) dos quais os retratos individuais 480x640 foram recortados.`,
      alt: `Folha de retratos em nanquim de ${sheet.npc} com três expressões`,
      visualDescription: `Folha horizontal em nanquim preto sobre papel envelhecido com três bustos do mesmo personagem lado a lado — ${sheet.npc} — nas expressões neutra, tensa e estranha, da esquerda para a direita.`,
      svgRecreation: svgGuide(
        `Três bustos lado a lado do mesmo personagem (${sheet.npc}) em nanquim, expressões neutra, tensa e estranha da esquerda para a direita.`,
      ),
      delivery: RASTER_DELIVERY,
    });
  }
  return images;
}

export interface SoundLayer {
  id: string;
  name: string;
  recipe: string;
  params: Record<string, string>;
}

export interface SoundscapeExport {
  type: "webaudio-sintetizado";
  audioFiles: number;
  delivery: string;
  masterChain: string;
  layers: SoundLayer[];
  sceneVariations: Array<{ condition: string; change: string }>;
  implementationNotes: string[];
}

/**
 * Paisagem sonora da v8.0: nenhum arquivo de áudio — tudo é sintetizado com
 * WebAudio no cliente (hook useSoundscape em client/src/App.tsx). A receita
 * abaixo reproduz o grafo e os parâmetros exatos para recriação fiel.
 */
export const SOUNDSCAPE: SoundscapeExport = {
  type: "webaudio-sintetizado",
  audioFiles: 0,
  delivery:
    "Não há arquivos de som para baixar ou commitar: todos os sons são gerados por código WebAudio no navegador. Recrie a partir das camadas e parâmetros abaixo (ou copie o hook useSoundscape de client/src/App.tsx).",
  masterChain:
    "AudioContext → GainNode master (ganho = volumeMaster/100 × 0,9; 0 quando som desligado ou silenciado) → destination. Dois barramentos alimentam o master: 'ambient' (ganho = volumeAmbient/100 × 0,16) e 'effects' (ganho = volumeEffects/100 × 0,5). Volumes e mudo são configurações persistentes do aparelho (padrões: master 80, ambiente 70, efeitos 50). O contexto só é criado/retomado após a primeira interação do jogador (pointerdown ou keydown), por política de autoplay.",
  layers: [
    {
      id: "ruido-base",
      name: "Buffer de ruído branco compartilhado",
      recipe:
        "Um AudioBuffer de 1 canal com 2 segundos (sampleRate × 2 amostras) preenchido com valores aleatórios uniformes entre -1 e 1. Cada camada de ruído cria um AudioBufferSourceNode próprio com loop=true a partir deste buffer.",
      params: { canais: "1", duracao: "2 s", amplitude: "uniforme em [-1, 1]", loop: "true" },
    },
    {
      id: "mar",
      name: "Mar (respiração da maré)",
      recipe:
        "Fonte de ruído em loop → BiquadFilter lowpass → GainNode (0,5) → barramento ambient. Um oscilador LFO senoidal de 0,07 Hz ligado por um GainNode de 0,28 ao ganho da camada faz o volume 'respirar' como maré.",
      params: {
        filtro: "lowpass",
        frequenciaFiltro: "440 Hz (240 Hz em cenas submersas)",
        ganhoBase: "0,5",
        lfoFrequencia: "0,07 Hz",
        lfoProfundidadeGanho: "±0,28",
      },
    },
    {
      id: "vento",
      name: "Vento do farol",
      recipe:
        "Fonte de ruído em loop → BiquadFilter bandpass (620 Hz, Q 0,7) → GainNode → barramento ambient. LFO de 0,045 Hz com profundidade de 180 Hz modula a frequência do filtro (uivo que vagueia).",
      params: {
        filtro: "bandpass",
        frequenciaFiltro: "620 Hz ± 180 Hz (LFO 0,045 Hz)",
        q: "0,7",
        ganhoBase: "0,018 (0,05 em cenas de vento: farol, lente, mecanismo, capela)",
      },
    },
    {
      id: "zumbido-abismo",
      name: "Zumbido grave do abismo",
      recipe:
        "Dois osciladores senoidais contínuos (55 Hz e 58,27 Hz — batimento lento entre eles) somados num GainNode de 0,16 ligado ao barramento ambient. Sempre presente enquanto o som está ligado.",
      params: { osciladores: "seno 55 Hz + seno 58,27 Hz", ganho: "0,16" },
    },
    {
      id: "sussurros",
      name: "Sussurros da privação de sono",
      recipe:
        "Fonte de ruído em loop → BiquadFilter bandpass (1500 Hz, Q 6) → GainNode → barramento ambient. LFO de 0,23 Hz com profundidade de 500 Hz varre a frequência do filtro (efeito de vozes indistintas). O ganho da camada depende do nível de privação/alucinação do jogador (0 a 3) e só toca durante a partida.",
      params: {
        filtro: "bandpass",
        frequenciaFiltro: "1500 Hz ± 500 Hz (LFO 0,23 Hz)",
        q: "6",
        ganhoPorNivelPrivacao: "nível 0 = 0; 1 = 0,004; 2 = 0,012; 3 = 0,026",
        constanteDeSuavizacao: "1,2 s (setTargetAtTime)",
      },
    },
    {
      id: "clique-ui",
      name: "Clique discreto de interface",
      recipe:
        "A cada pointerdown sobre um <button> (com som ligado, sem mudo e volume de efeitos > 0): oscilador senoidal de 620 Hz → GainNode com envelope 0,05 → 0,0001 (exponentialRamp) em 0,09 s, parando em 0,1 s → barramento effects.",
      params: { onda: "sine", frequencia: "620 Hz", duracao: "0,1 s", ganhoPico: "0,05" },
    },
    {
      id: "trilhas-ambiente",
      name: "Trilhas por ambiente (v9.2 — TESTE INTERNO, só no Muse)",
      recipe:
        "Com a configuração envTracks ligada (padrão true neste teste), cada ambiente do jogo ganha uma paisagem procedural própria sobre as camadas base: um barramento 'envBus' (ganho alvo 0,5) alimenta o barramento ambient, e cada ambiente monta um grupo de 'vozes' (osciladores/ ruído/ agendadores de eventos) que entra e sai com crossfade de ~2,5 s (setTargetAtTime, constante 0,9 s) ao trocar de lugar. O ambiente é resolvido pelo lugar do álbum da cena (placeForNode), com sonhos (DREAM_NODES) mapeados para 'sonho' e fallback pela SceneKey. Ambientes: menu (mar distante + sino raro + drone suave), vila (maré no cais, madeira rangendo, gaivotas raras, sino distante; mais silenciosa à noite), interior (sala abafada, crepitar de lareira, tique-taque, chuva leve no telhado), arquivo (tique-taque espaçado, farfalhar de papel raro), arquivo-nomes (arquivo + coro sussurrado contínuo muito baixo), praia (mar suave, vento leve, gaivota rara), farol (vento forte, metal rangendo, pulso grave do mecanismo), lente (zumbido 110/220 Hz com rotação lenta de ganho), mecanismo (drone grave pulsante + tinidos metálicos raros), submersa (goteiras, sino submerso abafado, mar abafado), capela (sino com decaimento longo), inundada (água nas paredes, respingos, madeira), caverna (goteiras espaçadas, drone profundo), barco (casco rangendo, água contra o casco), vidro (quase silêncio: camadas base quase mudas + tons cristalinos raros), ecos (sino e gota com eco em delay com realimentação), olho (drone cósmico + batimento lento), alem (drone abissal com 'respiração' invertida), sonho (sino lento grave + tons oníricos espaçados). Eventos ocasionais são agendados por temporizadores aleatórios por voz (sinos, gotas, rangidos, gaivotas, tinidos, batimentos, tons), sempre em ganhos baixos. Com envTracks desligada, vale o comportamento clássico da v8/v9.1 descrito nas outras camadas. A camada de sussurros da privação continua por cima de qualquer trilha.",
      params: {
        barramento: "envBus → ambient (ganho alvo 0,5)",
        crossfade: "~2,5 s (setTargetAtTime, tc 0,9 s)",
        resolucaoAmbiente: "placeForNode(nodeId) → ambiente; DREAM_NODES → sonho; fallback pela SceneKey; fora da partida → menu",
        modulacaoNoturna: "vila e praia: mar/vento × 0,55 entre 22h e 5h do relógio do jogo",
        configuracao: "settings.envTracks (boolean, default true no teste interno v9.2)",
      },
    },
    {
      id: "cerimonia-platina",
      name: "Cerimônia da platina (v9.6 — TESTE INTERNO)",
      recipe:
        "Ao abrir a cerimônia de “A Vigília Completa”, o motor existente toca três toques de sino procedural (bellHit: 196 Hz, 261,63 Hz e 392 Hz, decaimentos longos) sobre a paisagem do ambiente, respeitando som ligado/mudo e volumes. Sem som ligado, a cerimônia é silenciosa — nenhuma configuração é forçada.",
      params: {
        sinosHz: "196, 261,63, 392 (sequência espaçada)",
        respeitoConfiguracao: "só com ambientSound ligado e sem mudo",
      },
    },
    {
      id: "tema-menu",
      name: "Tema lento do menu",
      recipe:
        "Fora da partida (menu), um temporizador de 2600 ms toca notas graves em ciclo [110, 130,81, 164,81, 98] Hz com oscilador triangle: envelope de ganho 0,0001 → 0,05 em 0,4 s → 0,0001 em 2,2 s, parando em 2,3 s → barramento ambient. Só toca se o AudioContext estiver 'running'.",
      params: {
        onda: "triangle",
        notasHz: "110, 130,81, 164,81, 98 (ciclo)",
        intervalo: "2600 ms",
        duracaoNota: "2,3 s",
        ganhoPico: "0,05",
      },
    },
  ],
  sceneVariations: [
    {
      condition: "Cena atual é 'farol', 'lente', 'mecanismo' ou 'capela' (lugares altos/vento)",
      change: "Ganho do vento sobe de 0,018 para 0,05 (suavização de 0,8 s).",
    },
    {
      condition: "Cena atual é 'cidade', 'casa', 'rua-final' ou 'caverna' (lugares submersos)",
      change: "Frequência do filtro do mar cai de 440 Hz para 240 Hz (som mais abafado, suavização de 0,6 s).",
    },
    {
      condition: "Nível de privação de sono/alucinação aumenta durante a partida (0 → 3)",
      change: "Ganho dos sussurros sobe por degraus [0, 0,004, 0,012, 0,026] (suavização de 1,2 s); fora da partida, sussurros ficam em 0.",
    },
    {
      condition: "Jogador liga o som nas configurações depois de já ter interagido",
      change: "A paisagem sonora inicia imediatamente (o início é re-disparado ao ativar a configuração), sem esperar nova interação.",
    },
  ],
  implementationNotes: [
    "Implementação de referência: hook useSoundscape em client/src/App.tsx (versão 10.0 do artefato Muse; trilhas por ambiente (incl. ambientes carta/final da v10.0), platina, placas novas e o mega update 10.0 são TESTE INTERNO e ainda não foram sincronizados com o site público).",
    "Todas as transições de ganho usam setTargetAtTime com constantes de tempo curtas (master 0,15 s; ambient 0,2 s; effects 0,1 s) para evitar cliques.",
    "Se WebAudio estiver indisponível ou falhar, o jogo continua em silêncio (try/catch em volta de toda a criação do grafo) — o som nunca é requisito para jogar.",
    "Reduzir movimento (acessibilidade) não altera o som; mudo e volumes são independentes e persistentes por aparelho.",
  ],
};

export function assetsExport() {
  const images = imageInventory();
  const totalBytes = images.reduce((sum, image) => sum + image.bytes, 0);
  return {
    ...EXPORT_GAME,
    styleGuide: {
      style:
        "Desenhos simples em preto e branco, nanquim sobre papel de mapa de tesouro envelhecido (pedido expresso do criador), com hachuras cruzadas; retratos em nanquim sobre papel envelhecido. Nenhuma imagem tem texto, logotipo ou marca d'água.",
      palette: [
        "nanquim preto (traço e hachuras)",
        "papel envelhecido em tom marfim/sépia (fundo das ilustrações)",
        "na interface: fundo azul-noite #050d1a, superfícies #0a1428/#0e1a2e, texto marfim #f0e6d2, dourado #c8aa6e (molduras e detalhes)",
      ],
      rules: [
        "Toda cena usa a chave SceneKey do nó da história (44 chaves na v10.0: as 35 da v9.7 — hero, porto, arquivo, abismo, cidade, casa, farol, pensao, capela, praia, lente, nomes, mare-alta, caverna, barco, mare-parada, mecanismo, rua-final, olho-final, rua-redes, cais-vidro, amanhecer, vila-noite, escada-farol, trilha-farol, praca-vidro, vidro-rachado, praia-exposta, capela-submersa, rua-ecos, pensao-interior, quarto-tobias, sonho, intervalo, loucura — mais carta-tobias, mare-baixa-final, segredo-nome, segredo-piscou e as placas dos finais definitivos final-amanhecer-comum, final-novo-intervalo, final-nome-ao-mar, final-olho e final-loucura-vigilia) — nenhum lugar distinto compartilha a placa de outro. Seis lugares (porto, rua-redes, praia, farol, pensao, capela) têm variante noturna própria (arquivos cena-<lugar>-noite.webp), exibida quando a cena acontece entre 20h e 5h do relógio do jogo; álbum, capas e galeria usam sempre a placa padrão.",
        "Retratos têm quatro expressões por NPC (neutra, tensa, estranha e exausta): estranha/tensa pelo nível de tensão/alucinação da cena; exausta (v10.0 rodada de arte) quando a conversa acontece na madrugada (antes das 5h), com o jogador exausto (cansaço no limiar lento da dificuldade ou dívida de sono ≥70), logo após um colapso/desmaio ou na chegada quebrada ao capítulo — alucinação grave (estranha) tem prioridade sobre a exaustão.",
        "O emblema do farol é a arte do menu/cabeçalho; o ícone da barra lateral do Muse é um farol genérico do sistema e não faz parte dos assets do jogo.",
        "A arte da platina (platina-vigilia-completa.webp) é a única com toque metálico: a lente em platina prateada sobre o nanquim; todo o resto segue preto sobre papel envelhecido.",
      ],
    },
    images,
    sounds: SOUNDSCAPE,
    totals: {
      images: images.length,
      imageBytes: totalBytes,
      scenePlates: images.filter((i) => i.kind === "cena" || i.kind === "fundo-menu").length,
      portraits: images.filter((i) => i.kind === "retrato").length,
      portraitSheets: images.filter((i) => i.kind === "folha-retratos").length,
      platinumArt: images.filter((i) => i.kind === "platina").length,
      audioFiles: 0,
    },
    note:
      "Inventário completo de mídia do jogo: 35 placas de cena/fundo (v9.7: cada lugar com a sua placa original em nanquim, 1280w + variante leve 768w), 1 emblema, 1 arte exclusiva da platina, 18 retratos recortados e 6 folhas originais de retratos (61 imagens inventariadas; variantes responsivas citadas em usedFor), mais a receita WebAudio completa dos sons (nenhum arquivo de áudio existe — tudo é sintetizado por código). Os bytes raster acompanham o código-fonte do artefato em client/src/assets/; para o repositório, cada imagem traz descrição visual precisa e guia de recriação em SVG.",
  };
}
