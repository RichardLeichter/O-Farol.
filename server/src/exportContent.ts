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
  MADNESS_ENDING_ID,
  MEMORIES,
  NODES,
  NPC_TALES,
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
  gameVersion: "9.1",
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
  portraitFiles: { neutra: string; tensa: string; estranha: string };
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
    },
    expressions: ["neutra", "tensa", "estranha"],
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
    },
    expressions: ["neutra", "tensa", "estranha"],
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
    },
    expressions: ["neutra", "tensa", "estranha"],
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
    },
    expressions: ["neutra", "tensa", "estranha"],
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
    },
    expressions: ["neutra", "tensa", "estranha"],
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
    },
    expressions: ["neutra", "tensa", "estranha"],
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
    diaryPages: DIARY_PAGES,
    secretPlaceId: SECRET_PLACE_ID,
    npcTales: NPC_TALES,
    npcs: NPCS,
    difficulties: DIFFICULTIES,
    hallucinations: HALLUCINATIONS,
    totals: {
      nodes: Object.keys(NODES).length,
      endings: TOTAL_ENDINGS,
      codex: CODEX.length,
      achievements: ACHIEVEMENTS.length,
      places: PLACES.length,
      rituals: RITUALS.length,
      clues: Object.keys(CLUES).length,
      items: Object.keys(ITEMS).length,
    },
    note:
      "Catálogo completo do conteúdo do jogo (sem nenhum dado de jogador): capítulos, lugares do álbum, Codex, conquistas, pistas, itens, facções, memórias dos NPCs, rituais, eventos de sono, sonhos, os 23 finais, as 12 páginas do diário de Tobias (com as cenas hospedeiras), o lugar secreto do álbum, os 6 Contos da Vila, NPCs/retratos, dificuldades e textos de alucinação. As cenas em si são exportadas por exportStoryChapter (capítulos 1 a 7).",
  };
}

// ---------------------------------------------------------------------------
// Assets (exportAssets): inventário de imagens e receita dos sons
// ---------------------------------------------------------------------------

export interface ImageAsset {
  id: string;
  kind: "cena" | "emblema" | "fundo-menu" | "retrato" | "folha-retratos";
  file: string;
  format: "webp";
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
  { sceneKey: "hero", file: "menu-hero.webp", width: 1920, height: 1280, bytes: 1379890, alt: "Desenho em nanquim preto sobre papel de mapa de tesouro: farol sobre falésias, vila costeira, lua enorme e ondas como tentáculos", usedFor: "Fundo do menu principal e capa do Capítulo I (chave de cena 'hero')." },
  { sceneKey: "porto", file: "cena-porto.webp", width: 2736, height: 912, bytes: 1167988, alt: "Desenho em nanquim preto sobre papel antigo: porto enevoado com casas tortas, barco de pesca e lampiões no cais", usedFor: "Cenas do cais e da chegada (chave 'porto'); também é a arte do lugar 'Rua das Redes' no álbum." },
  { sceneKey: "arquivo", file: "cena-arquivo.webp", width: 1920, height: 1280, bytes: 1300406, alt: "Desenho em nanquim preto sobre papel antigo: arquivo com estantes altas, mesa com vela e livro antigo, janela redonda com a lua", usedFor: "Cenas do Arquivo da Vila (chave 'arquivo')." },
  { sceneKey: "abismo", file: "cena-abismo.webp", width: 1920, height: 1280, bytes: 1447490, alt: "Desenho em nanquim preto sobre papel antigo: entidade cósmica imensa com um olho e tentáculos surgindo do mar diante de uma figura minúscula com lanterna", usedFor: "Cenas de revelação e finais de abismo (chave 'abismo')." },
  { sceneKey: "cidade", file: "cena-cidade.webp", width: 1920, height: 1280, bytes: 1419076, alt: "Desenho em nanquim preto sobre papel de mapa de tesouro: rua de cidade submersa revelada pela maré baixa, casas tortas com algas, capela, lua enorme e figura minúscula com lanterna", usedFor: "Cenas da cidade submersa e da praia exposta, Capítulo II (chave 'cidade')." },
  { sceneKey: "casa", file: "cena-casa.webp", width: 1920, height: 1280, bytes: 1439284, alt: "Desenho em nanquim preto sobre papel antigo: interior de casa afundada com mesa, vela, diário aberto, janela redonda para o mar e espelho coberto com pano", usedFor: "Interior da casa de Tobias (chave 'casa')." },
  { sceneKey: "farol", file: "cena-farol.webp", width: 1920, height: 1280, bytes: 1494274, alt: "Desenho em nanquim preto sobre papel de mapa de tesouro: farol de pedra negra sobre falésias, feixe de luz sobre ondas como tentáculos, lua enorme e figura minúscula com lanterna na trilha", usedFor: "Exterior e base do Farol de Pedra Negra (chave 'farol')." },
  { sceneKey: "pensao", file: "cena-pensao.webp", width: 1920, height: 1280, bytes: 1418144, alt: "Desenho em nanquim preto sobre papel antigo: pensão torta de vila costeira à noite, placa em branco, janelas acesas, lampião e lua enorme atrás das chaminés", usedFor: "Pensão da Dona Odete (chave 'pensao')." },
  { sceneKey: "capela", file: "cena-capela.webp", width: 1920, height: 1280, bytes: 1308564, alt: "Desenho em nanquim preto sobre papel antigo: capela de pedra com torre sineira fina, praça de pedras molhadas refletindo a lua, névoa do mar e figura minúscula com lanterna", usedFor: "Capela e sino (chave 'capela')." },
  { sceneKey: "praia", file: "cena-praia.webp", width: 1920, height: 1280, bytes: 1357536, alt: "Desenho em nanquim preto sobre papel antigo: fundo do mar exposto na maré baixa, pegadas fundas na areia molhada, barco encalhado, poças refletindo a lua e farol distante", usedFor: "Praia do Canto (chave 'praia')." },
  { sceneKey: "lente", file: "cena-lente.webp", width: 1920, height: 1280, bytes: 1476400, alt: "Desenho em nanquim preto sobre papel antigo: sala da lente do farol com lente imensa como um olho, escada em espiral, janelas redondas para o mar e figura minúscula diante da luz", usedFor: "Sala da Lente do farol (chave 'lente')." },
  { sceneKey: "nomes", file: "cena-nomes.webp", width: 1920, height: 1280, bytes: 1377092, alt: "Desenho em nanquim preto sobre papel antigo: salão subterrâneo de arquivo com estantes sem fim, registro gigante aberto sobre a mesa, água rasa no chão e figura minúscula com lanterna", usedFor: "Arquivo dos Nomes, Capítulo III (chave 'nomes')." },
  { sceneKey: "mare-alta", file: "cena-mare-alta.webp", width: 1920, height: 1280, bytes: 1439808, alt: "Desenho em nanquim preto sobre papel de mapa de tesouro: vila costeira inundada pela maré alta, casas na água escura, farol sobre falésias, lua enorme, ondas como tentáculos e figura com lanterna num telhado", usedFor: "Porto Cinzento inundado, Capítulo IV (chave 'mare-alta')." },
  { sceneKey: "caverna", file: "cena-caverna.webp", width: 1920, height: 1280, bytes: 1203968, alt: "Desenho em nanquim preto sobre papel antigo: caverna sob o farol com escada de pedra em espiral, poço imóvel refletindo a lua, correntes grossas, barco acorrentado e figura minúscula com lanterna", usedFor: "Caverna sob o farol (chave 'caverna')." },
  { sceneKey: "barco", file: "cena-barco.webp", width: 2736, height: 912, bytes: 1405804, alt: "Desenho em nanquim preto sobre papel antigo: barco de pesca com lanterna no mar escuro, lua enorme, farol distante sobre falésias e ondas como tentáculos ao redor do casco", usedFor: "Barco de Silas (chave 'barco')." },
  { sceneKey: "mare-parada", file: "cena-mare-parada.webp", width: 1920, height: 1280, bytes: 1254350, alt: "Desenho em nanquim preto sobre papel de mapa de tesouro: vila costeira e farol refletidos num mar parado como vidro, barcos imóveis, lua enorme, ondas como tentáculos congeladas e figura com lanterna sobre a superfície", usedFor: "O Mar de Vidro, Capítulo V (chave 'mare-parada')." },
  { sceneKey: "mecanismo", file: "cena-mecanismo.webp", width: 1920, height: 1280, bytes: 1282346, alt: "Desenho em nanquim preto sobre papel antigo: sala do mecanismo do farol com engrenagens enormes, correntes, escada em espiral, janelas redondas para o mar e figura minúscula com lanterna", usedFor: "Mecanismo do farol, Capítulos V e VI (chave 'mecanismo')." },
  { sceneKey: "rua-final", file: "cena-rua-final.webp", width: 2240, height: 1120, bytes: 1379844, alt: "Desenho em nanquim preto sobre papel antigo: rua de cidade submersa seca sob a lua enorme, casas tortas, capela, moradores imóveis nas portas e figura com lanterna no meio da rua molhada", usedFor: "Rua dos Ecos, Capítulos V e VI (chave 'rua-final')." },
  { sceneKey: "olho-final", file: "cena-olho-final.webp", width: 1920, height: 1280, bytes: 1408570, alt: "Desenho em nanquim preto sobre papel antigo: entidade cósmica imensa com um olho e tentáculos surgindo do mar, céu cheio de olhos, farol pequeno na falésia e figura minúscula com lanterna na praia", usedFor: "Clímax diante do Olho, Capítulo VI (chave 'olho-final')." },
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
  { speakerKey: "Silas", expression: "neutra", file: "retrato-silas-neutra.webp", bytes: 100594 },
  { speakerKey: "Silas", expression: "tensa", file: "retrato-silas-tensa.webp", bytes: 96558 },
  { speakerKey: "Silas", expression: "estranha", file: "retrato-silas-estranha.webp", bytes: 102544 },
  { speakerKey: "Odete", expression: "neutra", file: "retrato-odete-neutra.webp", bytes: 90214 },
  { speakerKey: "Odete", expression: "tensa", file: "retrato-odete-tensa.webp", bytes: 93136 },
  { speakerKey: "Odete", expression: "estranha", file: "retrato-odete-estranha.webp", bytes: 95816 },
  { speakerKey: "Inês", expression: "neutra", file: "retrato-ines-neutra.webp", bytes: 77378 },
  { speakerKey: "Inês", expression: "tensa", file: "retrato-ines-tensa.webp", bytes: 79258 },
  { speakerKey: "Inês", expression: "estranha", file: "retrato-ines-estranha.webp", bytes: 83008 },
  { speakerKey: "Marta", expression: "neutra", file: "retrato-marta-neutra.webp", bytes: 95020 },
  { speakerKey: "Marta", expression: "tensa", file: "retrato-marta-tensa.webp", bytes: 95782 },
  { speakerKey: "Marta", expression: "estranha", file: "retrato-marta-estranha.webp", bytes: 96090 },
  { speakerKey: "Anselmo", expression: "neutra", file: "retrato-anselmo-neutra.webp", bytes: 74976 },
  { speakerKey: "Anselmo", expression: "tensa", file: "retrato-anselmo-tensa.webp", bytes: 74118 },
  { speakerKey: "Anselmo", expression: "estranha", file: "retrato-anselmo-estranha.webp", bytes: 77910 },
  { speakerKey: "Lívia", expression: "neutra", file: "retrato-livia-neutra.webp", bytes: 72494 },
  { speakerKey: "Lívia", expression: "tensa", file: "retrato-livia-tensa.webp", bytes: 69618 },
  { speakerKey: "Lívia", expression: "estranha", file: "retrato-livia-estranha.webp", bytes: 76786 },
];

const EXPRESSION_GUIDE: Record<string, string> = {
  neutra: "expressão neutra e serena, olhar direto, boca fechada em repouso",
  tensa: "expressão tensa: sobrancelhas franzidas, mandíbula apertada, olhar apreensivo",
  estranha: "expressão estranha: olhar vazio e distante, leve sorriso errado, como quem escuta algo que mais ninguém ouve",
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
    width: 1600,
    height: 1600,
    bytes: 1198516,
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
  for (const npc of NPCS) {
    for (const expression of ["neutra", "tensa", "estranha"] as const) {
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
    "Implementação de referência: hook useSoundscape em client/src/App.tsx (versão 9.0 do artefato Muse).",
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
        "Toda cena usa a chave SceneKey do nó da história (hero, porto, arquivo, abismo, cidade, casa, farol, pensao, capela, praia, lente, nomes, mare-alta, caverna, barco, mare-parada, mecanismo, rua-final, olho-final).",
        "Retratos têm três expressões por NPC (neutra, tensa, estranha), escolhidas pelo nível de tensão/alucinação da cena.",
        "O emblema do farol é a arte do menu/cabeçalho; o ícone da barra lateral do Muse é um farol genérico do sistema e não faz parte dos assets do jogo.",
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
      audioFiles: 0,
    },
    note:
      "Inventário completo de mídia do jogo: 19 placas de cena/fundo, 1 emblema, 18 retratos recortados e 6 folhas originais de retratos (44 arquivos WebP), mais a receita WebAudio completa dos sons (nenhum arquivo de áudio existe — tudo é sintetizado por código). Os bytes raster acompanham o código-fonte do artefato em client/src/assets/; para o repositório, cada imagem traz descrição visual precisa e guia de recriação em SVG.",
  };
}
