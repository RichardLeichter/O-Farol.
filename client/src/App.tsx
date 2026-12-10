import "@fontsource/cinzel/700.css";
import "@fontsource/cinzel/900.css";
import "@fontsource/crimson-pro/400.css";
import "@fontsource/crimson-pro/600.css";
import "@fontsource/crimson-pro/400-italic.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BedDouble,
  BookOpen,
  Brain,
  ChevronDown,
  Clock,
  Eye,
  FastForward,
  FolderOpen,
  History,
  Home,
  Images,
  KeyRound,
  Lock,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Moon,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Route,
  Save,
  ScrollText,
  Settings as SettingsIcon,
  Shield,
  Sparkles,
  Trash2,
  Trophy,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
  Waves,
  X,
} from "lucide-react";
import { setFailureNoticeText } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields";
import type { Actions } from "./api";
import { api, type ApiResponse } from "./api";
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
  DIARY_PAGE_BY_HOST,
  DIARY_PAGES,
  DREAM_NODES,
  FACTIONS,
  ITEMS,
  MADNESS_ENDING_ID,
  MEMORIES,
  NODES,
  NPC_TALES,
  PLACES,
  placeForNode,
  RITUALS,
  SECRET_PLACE_ID,
  SLEEP_EVENTS,
  START_NODE,
  TOTAL_ENDINGS,
  type Choice,
  type Effects,
  type NpcTale,
  type Ritual,
  type StoryNode,
  type Faction,
  type SceneKey,
  type SleepQuality,
} from "./story";
import menuHero from "./assets/menu-hero.webp";
import emblemaFarol from "./assets/emblema-farol.webp";
import cenaPorto from "./assets/cena-porto.webp";
import cenaArquivo from "./assets/cena-arquivo.webp";
import cenaAbismo from "./assets/cena-abismo.webp";
import cenaCidade from "./assets/cena-cidade.webp";
import cenaCasa from "./assets/cena-casa.webp";
import cenaFarol from "./assets/cena-farol.webp";
import cenaPensao from "./assets/cena-pensao.webp";
import cenaCapela from "./assets/cena-capela.webp";
import cenaPraia from "./assets/cena-praia.webp";
import cenaLente from "./assets/cena-lente.webp";
import cenaNomes from "./assets/cena-nomes.webp";
import cenaMareAlta from "./assets/cena-mare-alta.webp";
import cenaCaverna from "./assets/cena-caverna.webp";
import cenaBarco from "./assets/cena-barco.webp";
import cenaMareParada from "./assets/cena-mare-parada.webp";
import cenaMecanismo from "./assets/cena-mecanismo.webp";
import cenaRuaFinal from "./assets/cena-rua-final.webp";
import cenaOlhoFinal from "./assets/cena-olho-final.webp";
import retratoSilasNeutra from "./assets/retrato-silas-neutra.webp";
import retratoSilasTensa from "./assets/retrato-silas-tensa.webp";
import retratoSilasEstranha from "./assets/retrato-silas-estranha.webp";
import retratoOdeteNeutra from "./assets/retrato-odete-neutra.webp";
import retratoOdeteTensa from "./assets/retrato-odete-tensa.webp";
import retratoOdeteEstranha from "./assets/retrato-odete-estranha.webp";
import retratoInesNeutra from "./assets/retrato-ines-neutra.webp";
import retratoInesTensa from "./assets/retrato-ines-tensa.webp";
import retratoInesEstranha from "./assets/retrato-ines-estranha.webp";
import retratoMartaNeutra from "./assets/retrato-marta-neutra.webp";
import retratoMartaTensa from "./assets/retrato-marta-tensa.webp";
import retratoMartaEstranha from "./assets/retrato-marta-estranha.webp";
import retratoAnselmoNeutra from "./assets/retrato-anselmo-neutra.webp";
import retratoAnselmoTensa from "./assets/retrato-anselmo-tensa.webp";
import retratoAnselmoEstranha from "./assets/retrato-anselmo-estranha.webp";
import retratoLiviaNeutra from "./assets/retrato-livia-neutra.webp";
import retratoLiviaTensa from "./assets/retrato-livia-tensa.webp";
import retratoLiviaEstranha from "./assets/retrato-livia-estranha.webp";

setFailureNoticeText(
  () => "Algo deu errado ao salvar. Verifique a conexão e tente de novo.",
);

const FIELDS = actionFields<Actions>();

const CREATOR = "r_leichter";
const GAME_VERSION = "9.1";

const SCENES: Record<SceneKey, { src: string; alt: string }> = {
  hero: {
    src: menuHero,
    alt: "Desenho em nanquim preto sobre papel de mapa de tesouro: farol sobre falésias, vila costeira, lua enorme e ondas como tentáculos",
  },
  porto: {
    src: cenaPorto,
    alt: "Desenho em nanquim preto sobre papel antigo: porto enevoado com casas tortas, barco de pesca e lampiões no cais",
  },
  arquivo: {
    src: cenaArquivo,
    alt: "Desenho em nanquim preto sobre papel antigo: arquivo com estantes altas, mesa com vela e livro antigo, janela redonda com a lua",
  },
  cidade: {
    src: cenaCidade,
    alt: "Desenho em nanquim preto sobre papel de mapa de tesouro: rua de cidade submersa revelada pela maré baixa, casas tortas com algas, capela, lua enorme e figura minúscula com lanterna",
  },
  casa: {
    src: cenaCasa,
    alt: "Desenho em nanquim preto sobre papel antigo: interior de casa afundada com mesa, vela, diário aberto, janela redonda para o mar e espelho coberto com pano",
  },
  abismo: {
    src: cenaAbismo,
    alt: "Desenho em nanquim preto sobre papel antigo: entidade cósmica imensa com um olho e tentáculos surgindo do mar diante de uma figura minúscula com lanterna",
  },
  farol: {
    src: cenaFarol,
    alt: "Desenho em nanquim preto sobre papel de mapa de tesouro: farol de pedra negra sobre falésias, feixe de luz sobre ondas como tentáculos, lua enorme e figura minúscula com lanterna na trilha",
  },
  pensao: {
    src: cenaPensao,
    alt: "Desenho em nanquim preto sobre papel antigo: pensão torta de vila costeira à noite, placa em branco, janelas acesas, lampião e lua enorme atrás das chaminés",
  },
  capela: {
    src: cenaCapela,
    alt: "Desenho em nanquim preto sobre papel antigo: capela de pedra com torre sineira fina, praça de pedras molhadas refletindo a lua, névoa do mar e figura minúscula com lanterna",
  },
  praia: {
    src: cenaPraia,
    alt: "Desenho em nanquim preto sobre papel antigo: fundo do mar exposto na maré baixa, pegadas fundas na areia molhada, barco encalhado, poças refletindo a lua e farol distante",
  },
  lente: {
    src: cenaLente,
    alt: "Desenho em nanquim preto sobre papel antigo: sala da lente do farol com lente imensa como um olho, escada em espiral, janelas redondas para o mar e figura minúscula diante da luz",
  },
  nomes: {
    src: cenaNomes,
    alt: "Desenho em nanquim preto sobre papel antigo: salão subterrâneo de arquivo com estantes sem fim, registro gigante aberto sobre a mesa, água rasa no chão e figura minúscula com lanterna",
  },
  "mare-alta": {
    src: cenaMareAlta,
    alt: "Desenho em nanquim preto sobre papel de mapa de tesouro: vila costeira inundada pela maré alta, casas na água escura, farol sobre falésias, lua enorme, ondas como tentáculos e figura com lanterna num telhado",
  },
  caverna: {
    src: cenaCaverna,
    alt: "Desenho em nanquim preto sobre papel antigo: caverna sob o farol com escada de pedra em espiral, poço imóvel refletindo a lua, correntes grossas, barco acorrentado e figura minúscula com lanterna",
  },
  "mare-parada": {
    src: cenaMareParada,
    alt: "Desenho em nanquim preto sobre papel de mapa de tesouro: vila costeira e farol refletidos num mar parado como vidro, barcos imóveis, lua enorme, ondas como tentáculos congeladas e figura com lanterna sobre a superfície",
  },
  mecanismo: {
    src: cenaMecanismo,
    alt: "Desenho em nanquim preto sobre papel antigo: sala do mecanismo do farol com engrenagens enormes, correntes, escada em espiral, janelas redondas para o mar e figura minúscula com lanterna",
  },
  "rua-final": {
    src: cenaRuaFinal,
    alt: "Desenho em nanquim preto sobre papel antigo: rua de cidade submersa seca sob a lua enorme, casas tortas, capela, moradores imóveis nas portas e figura com lanterna no meio da rua molhada",
  },
  "olho-final": {
    src: cenaOlhoFinal,
    alt: "Desenho em nanquim preto sobre papel antigo: entidade cósmica imensa com um olho e tentáculos surgindo do mar, céu cheio de olhos, farol pequeno na falésia e figura minúscula com lanterna na praia",
  },
  barco: {
    src: cenaBarco,
    alt: "Desenho em nanquim preto sobre papel antigo: barco de pesca com lanterna no mar escuro, lua enorme, farol distante sobre falésias e ondas como tentáculos ao redor do casco",
  },
};

type ServerState = ApiResponse<typeof api, "getState">;
type Settings = ServerState["settings"];
type ProfileRow = ServerState["profiles"][number];
type SaveRow = ProfileRow["saves"][number];

interface GameState {
  playerName: string;
  nodeId: string;
  lucidity: number;
  knowledge: number;
  fatigue: number;
  sleepDebt: number;
  clockMinutes: number;
  day: number;
  clues: string[];
  items: string[];
  flags: string[];
  history: string[];
  locationLabel: string;
  reputation: Record<Faction, number>;
  returnNodeId: string | null;
}

type ChapterNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

const CHAPTER_ROMAN: Record<ChapterNumber, string> = {
  1: "I",
  2: "II",
  3: "III",
  4: "IV",
  5: "V",
  6: "VI",
  7: "VII",
};

const CHAPTER_ENDING_IDS: Record<ChapterNumber, string[]> = {
  1: CAP1_ENDING_IDS,
  2: CAP2_ENDING_IDS,
  3: CAP3_ENDING_IDS,
  4: CAP4_ENDING_IDS,
  5: CAP5_ENDING_IDS,
  6: CAP6_ENDING_IDS,
  7: CAP7_ENDING_IDS,
};

const CHAPTER_START_NODES: Record<ChapterNumber, string> = {
  1: START_NODE,
  2: CAP2_START_NODE,
  3: CAP3_START_NODE,
  4: CAP4_START_NODE,
  5: CAP5_START_NODE,
  6: CAP6_START_NODE,
  7: CAP7_START_NODE,
};

/** Capítulo ao qual um final pertence (null = final desconhecido). */
function endingChapter(endingId: string | undefined): ChapterNumber | null {
  if (!endingId) return null;
  for (const chapter of [1, 2, 3, 4, 5, 6, 7] as ChapterNumber[]) {
    if (CHAPTER_ENDING_IDS[chapter].includes(endingId)) return chapter;
  }
  return null;
}

/** Capítulo de uma cena pelo prefixo do nó ou pelo final dela. */
function chapterOfNodeId(nodeId: string): ChapterNumber {
  const ending = endingChapter(NODES[nodeId]?.ending?.id);
  if (ending) return ending;
  const match = /^c([2-7])_/.exec(nodeId);
  if (match) return Number(match[1]) as ChapterNumber;
  return 1;
}

/**
 * Capítulos desbloqueados para um perfil: o Capítulo I é sempre liberado;
 * concluir um capítulo (qualquer final dele registrado no perfil) libera o
 * seguinte. Saves existentes preservam o acesso ao capítulo em que já
 * estão — ninguém perde progresso com a chegada do bloqueio.
 */
function unlockedChapterFor(
  profile: ProfileRow | null,
  endings: string[],
): ChapterNumber {
  let unlocked = 1;
  for (const chapter of [1, 2, 3, 4, 5, 6] as ChapterNumber[]) {
    // Sequencial de verdade: um final isolado de capítulo avançado (dado
    // inconsistente) não pula os capítulos anteriores.
    if (!CHAPTER_ENDING_IDS[chapter].some((id) => endings.includes(id))) break;
    unlocked = Math.max(unlocked, chapter + 1);
  }
  for (const save of profile?.saves ?? []) {
    unlocked = Math.max(unlocked, chapterOfNodeId(save.nodeId));
    for (const nodeId of save.history) {
      unlocked = Math.max(unlocked, chapterOfNodeId(nodeId));
    }
    for (const flag of save.flags) {
      const match = /^cap([2-7])_started$/.exec(flag);
      if (match) unlocked = Math.max(unlocked, Number(match[1]));
    }
  }
  return Math.min(7, unlocked) as ChapterNumber;
}

// Fallback defensivo: dificuldade desconhecida nunca derruba a tela.
function diffParams(difficulty: Difficulty): DifficultyParams {
  return DIFF_PARAMS[difficulty] ?? DIFF_PARAMS.mare;
}
function difficultyInfo(difficulty: Difficulty): { label: string; description: string } {
  return DIFFICULTY_INFO[difficulty] ?? DIFFICULTY_INFO.mare;
}

const DEFAULT_SETTINGS: Settings = {
  textSpeed: "normal",
  fontSize: "media",
  effects: true,
  ambientSound: false,
  confirmExit: true,
  autoSpeed: "normal",
  reduceMotion: false,
  highContrast: false,
  readableFont: false,
  muted: false,
  volumeMaster: 80,
  volumeAmbient: 70,
  volumeEffects: 50,
  immersiveScenes: false,
};

// --- Dificuldade (v8.0) ----------------------------------------------------
// História: sono/dívida/alucinações leves e recuperação melhor. Maré: o
// balanceamento da v7 (padrão dos perfis existentes). Abismo: dívida e
// alucinações mais rápidas, recuperação menor, riscos maiores e café/
// rituais menos eficazes. O final de loucura aos 120h existe nos três.
type Difficulty = ProfileRow["difficulty"];

const DIFFICULTY_INFO: Record<
  Difficulty,
  { label: string; description: string }
> = {
  historia: {
    label: "História",
    description:
      "Para viver a narrativa: dormir exige menos cansaço, a dívida e as alucinações crescem devagar e a recuperação é melhor. O final de loucura continua existindo aos 5 dias acordado.",
  },
  mare: {
    label: "Maré",
    description:
      "O balanceamento oficial da v7: sono com recarga, estágios de privação com avisos e o final de loucura aos 120h. É o modo padrão dos perfis existentes.",
  },
  abismo: {
    label: "Abismo",
    description:
      "Para quem quer sofrer com gosto: dívida e alucinações mais rápidas, recuperação menor, eventos de sono mais prováveis e café/rituais menos eficazes. Avisos continuam justos.",
  },
};

interface DifficultyParams {
  sleepReqScale: number;
  cooldownScale: number;
  fatigueRate: number;
  debtRate: number;
  recovery: number;
  eventChance: number;
  hallucinationScore: number;
  awakeHallucination: [number, number, number];
  coffeeRelief: number;
  coffeeDebt: number;
  ritualRestore: number;
  lucidityDrain: number;
}

const DIFF_PARAMS: Record<Difficulty, DifficultyParams> = {
  historia: {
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
  mare: {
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
  abismo: {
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
};

// --- Retratos dos NPCs (nanquim, três expressões) --------------------------
type Expression = "neutra" | "tensa" | "estranha";
interface Portrait {
  name: string;
  alt: string;
  neutra: string;
  tensa: string;
  estranha: string;
}
const PORTRAITS: Record<string, Portrait> = {
  Silas: {
    name: "Silas, o pescador",
    alt: "Retrato em nanquim preto sobre papel envelhecido de Silas, pescador idoso de barba grisalha e gorro de lã",
    neutra: retratoSilasNeutra,
    tensa: retratoSilasTensa,
    estranha: retratoSilasEstranha,
  },
  Odete: {
    name: "Dona Odete",
    alt: "Retrato em nanquim preto sobre papel envelhecido de Dona Odete, senhora de coque apertado e avental, segurando o caderninho",
    neutra: retratoOdeteNeutra,
    tensa: retratoOdeteTensa,
    estranha: retratoOdeteEstranha,
  },
  "Inês": {
    name: "Inês, a arquivista",
    alt: "Retrato em nanquim preto sobre papel envelhecido de Inês, arquivista de óculos redondos segurando um registro antigo",
    neutra: retratoInesNeutra,
    tensa: retratoInesTensa,
    estranha: retratoInesEstranha,
  },
  Marta: {
    name: "Marta, a viúva",
    alt: "Retrato em nanquim preto sobre papel envelhecido de Marta, viúva de xale escuro com amuleto de sal",
    neutra: retratoMartaNeutra,
    tensa: retratoMartaTensa,
    estranha: retratoMartaEstranha,
  },
  Anselmo: {
    name: "Anselmo, o sineiro",
    alt: "Retrato em nanquim preto sobre papel envelhecido de Anselmo, sineiro muito velho de barba branca e cera nos ouvidos",
    neutra: retratoAnselmoNeutra,
    tensa: retratoAnselmoTensa,
    estranha: retratoAnselmoEstranha,
  },
  "Lívia": {
    name: "Lívia, a filha do pescador",
    alt: "Retrato em nanquim preto sobre papel envelhecido de Lívia, jovem de trança escura remendando uma rede",
    neutra: retratoLiviaNeutra,
    tensa: retratoLiviaTensa,
    estranha: retratoLiviaEstranha,
  },
};

function portraitForSpeaker(speaker: string | undefined): Portrait | null {
  if (!speaker) return null;
  for (const key of Object.keys(PORTRAITS)) {
    if (speaker.includes(key)) return PORTRAITS[key] ?? null;
  }
  return null;
}

function expressionFor(node: StoryNode, level: number): Expression {
  if (level >= 3) return "estranha";
  if (level === 2) return "tensa";
  if ((node.onEnter?.strain ?? 0) >= 6) return "tensa";
  if (/gritou|tremendo|pavor|desespero|chorando/i.test(node.text)) return "tensa";
  return "neutra";
}

type Screen =
  | "menu"
  | "chapters"
  | "album"
  | "codex"
  | "contos"
  | "finais"
  | "rotas"
  | "settings"
  | "credits"
  | "game"
  | "profiles";
type Overlay =
  | null
  | "pause"
  | "save"
  | "load"
  | "backlog"
  | "inventory"
  | "name"
  | "confirm-exit"
  | "confirm-reset"
  | "confirm-delete-profile"
  | "recap"
  | "confirm-ngplus";

const INTERLUDE_NODES = new Set([
  "alucinacao_moderada",
  "alucinacao_grave",
  "alucinacao_fala",
  "alucinacao_resposta",
  "desmaio",
  "microssono",
  "vigilia_colapso_1",
  "vigilia_colapso_2",
  "vigilia_colapso_3",
  ...DREAM_NODES,
  ...SLEEP_EVENTS.map((e) => e.nodeId),
  ...RITUALS.map((r) => r.nodeId),
]);

const HALLUCINATION_LABELS = [
  "Mente descansada",
  "Sussurros leves",
  "Figuras na borda da visão",
  "A voz responde",
];

const WHISPERS = [
  "…{nome}…",
  "Você ouviu isso? Ninguém mais ouviu.",
  "A sombra na parede demorou a acompanhar você.",
  "Alguém respirou no ritmo do seu coração.",
  "Seu nome, sussurrado de um lugar vazio.",
  "A luz piscou só para você.",
];

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function formatClock(clockMinutes: number): string {
  const h = Math.floor(clockMinutes / 60);
  const m = clockMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function tideLabel(clockMinutes: number): string {
  const phase = (clockMinutes / 60) % 12;
  if (phase < 3) return "maré baixa";
  if (phase < 6) return "maré subindo";
  if (phase < 9) return "maré alta";
  return "maré descendo";
}

function periodLabel(clockMinutes: number): string {
  const hour = clockMinutes / 60;
  if (hour < 5) return "madrugada";
  if (hour < 7) return "amanhecer";
  if (hour < 12) return "manhã";
  if (hour < 18) return "tarde";
  if (hour < 20) return "entardecer";
  return "noite";
}

/** Horário em que a maré muda de fase (ciclos de 3h). */
function nextTideChange(clockMinutes: number): string {
  const next = (Math.floor(clockMinutes / 180) + 1) * 180;
  return formatClock(next % 1440);
}

/** Duração legível: 5 min, 45 min, 1h, 2h30, 7h de sono. */
function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, "0")}`;
}

/** Janela de horário (pode atravessar a meia-noite, ex.: 18h–5h). */
function hourInWindow(clockMinutes: number, from: number, to: number): boolean {
  const hour = clockMinutes / 60;
  return from <= to ? hour >= from && hour < to : hour >= from || hour < to;
}

/**
 * Duração efetiva de uma escolha: a duração própria da ação, ajustada pelo
 * mundo — descer à cidade com a maré subindo/alta custa +15 min de lama e
 * água; deslocamentos na madrugada custam +5 min de escuridão. O valor
 * exibido no botão é exatamente o aplicado ao relógio.
 */
function effectiveChoiceMinutes(
  choice: Choice,
  game: GameState,
): { minutes: number; note: string | null } {
  let minutes = choice.minutes;
  const notes: string[] = [];
  if (!choice.sleep) {
    const submerged =
      choice.next === "c2_ruas" ||
      choice.next === "c2_casa_porta" ||
      choice.next === "c2_capela" ||
      choice.next === "c4_caverna" ||
      choice.next === "c5_cidade" ||
      choice.next === "c5_caverna" ||
      choice.next === "c6_cidade_ecos" ||
      choice.next === "c6_caverna";
    const tide = tideLabel(game.clockMinutes);
    if (submerged && (tide === "maré alta" || tide === "maré subindo")) {
      minutes += 15;
      notes.push(`${tide} +15 min`);
    }
    const travel =
      /^(ir|voltar|seguir|subir|descer|procurar|correr|fugir)/i.test(choice.label);
    const hour = game.clockMinutes / 60;
    if (travel && hour < 5) {
      minutes += 5;
      notes.push("madrugada +5 min");
    }
  }
  return { minutes, note: notes.length ? notes.join(" • ") : null };
}

/** Minutos da transição "continuar" até uma cena (voltar de interlúdio: 0). */
function sceneMinutes(nextId: string): number {
  if (nextId === "__return__") return 0;
  return NODES[nextId]?.minutes ?? 10;
}

/** Entrada do álbum: "placeId|Dia X • HH:MM" (primeira visita). */
function placeEntryFor(nodeId: string, game: GameState): string | null {
  const place = placeForNode(nodeId);
  if (!place) return null;
  return `${place.id}|Dia ${game.day} • ${formatClock(game.clockMinutes)}`;
}

function parsePlaceEntry(entry: string): { id: string; firstVisit: string | null } {
  const [id = entry, firstVisit] = entry.split("|");
  return { id, firstVisit: firstVisit ?? null };
}

function AnalogClock({
  clockMinutes,
  size = 36,
}: {
  clockMinutes: number;
  size?: number;
}) {
  const hourAngle = ((clockMinutes / 60) % 12) * 30;
  const minuteAngle = (clockMinutes % 60) * 6;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role="img"
      aria-label={`Relógio marcando ${formatClock(clockMinutes)}`}
      className="shrink-0"
    >
      <circle cx="20" cy="20" r="18" fill="#0e1a2e" stroke="#c8aa6e" strokeWidth="1.6" />
      <circle cx="20" cy="20" r="15.5" fill="none" stroke="#463714" strokeWidth="0.8" />
      {[0, 90, 180, 270].map((angle) => (
        <line
          key={angle}
          x1="20"
          y1="4.5"
          x2="20"
          y2="8"
          stroke="#c8aa6e"
          strokeWidth="1.8"
          transform={`rotate(${angle} 20 20)`}
        />
      ))}
      <line
        x1="20"
        y1="20"
        x2="20"
        y2="11"
        stroke="#f0e6d2"
        strokeWidth="2.6"
        strokeLinecap="round"
        transform={`rotate(${hourAngle} 20 20)`}
      />
      <line
        x1="20"
        y1="20"
        x2="20"
        y2="7.5"
        stroke="#0ac8b9"
        strokeWidth="1.7"
        strokeLinecap="round"
        transform={`rotate(${minuteAngle} 20 20)`}
      />
      <circle cx="20" cy="20" r="2" fill="#c8aa6e" />
    </svg>
  );
}

/** Resolve o texto da cena considerando a memória dos NPCs (flags/histórico). */
function resolveNodeText(
  node: StoryNode,
  game: GameState,
): { text: string; speaker?: string } {
  const variant = node.variants?.find(
    (v) =>
      (!v.flag || game.flags.includes(v.flag)) &&
      (!v.history || game.history.includes(v.history)),
  );
  return {
    text: (variant?.text ?? node.text).replaceAll("{nome}", game.playerName),
    speaker: variant?.speaker ?? node.speaker,
  };
}

function moonLabel(day: number): string {
  const phases = ["lua nova", "lua crescente", "lua cheia", "lua minguante"];
  return phases[(day - 1) % phases.length] ?? "lua nova";
}

// --- Balanceamento do sono (v7.0) -----------------------------------------
// O estado fino da vigília viaja nas flags do save (sem mudar o schema, para
// preservar perfis/saves antigos): horas contínuas acordado, recargas de
// sono completo/curto/cochilo, café, sono perigoso repetido e avisos.
// Save antigo sem essas flags ganha uma estimativa conservadora ao abrir,
// com aviso e oportunidade de dormir — nunca cai no final de loucura de
// imediato.
interface SleepState {
  awakeMinutes: number;
  fullFreeAt: number;
  shortFreeAt: number;
  napFreeAt: number;
  cafeCount: number;
  cafeLastAt: number;
  dangerousCount: number;
  graceAwakeLimit: number;
  microFreeAt: number;
  hallucinationFreeAt: number;
  groggyUntil: number;
}

const SLEEP_FLAG_PREFIXES = [
  "sono_acordado_",
  "sono_completo_livre_",
  "sono_curto_livre_",
  "sono_cochilo_livre_",
  "sono_cafe_qtd_",
  "sono_cafe_ultimo_",
  "sono_perigoso_qtd_",
  "sono_graca_ate_",
  "sono_micro_livre_",
  "sono_alucinacao_livre_",
  "sono_ressaca_ate_",
];

function absMinutes(game: { day: number; clockMinutes: number }): number {
  return (game.day - 1) * 1440 + game.clockMinutes;
}

function flagNumber(flags: string[], prefix: string): number | null {
  const flag = flags.find((f) => f.startsWith(prefix));
  if (!flag) return null;
  const value = Number(flag.slice(prefix.length));
  return Number.isFinite(value) ? value : null;
}

function sleepState(game: {
  flags: string[];
  fatigue: number;
  sleepDebt: number;
}): SleepState {
  const estimated = clamp(360 + game.fatigue * 6 + game.sleepDebt * 12, 360, 2160);
  return {
    awakeMinutes: flagNumber(game.flags, "sono_acordado_") ?? estimated,
    fullFreeAt: flagNumber(game.flags, "sono_completo_livre_") ?? 0,
    shortFreeAt: flagNumber(game.flags, "sono_curto_livre_") ?? 0,
    napFreeAt: flagNumber(game.flags, "sono_cochilo_livre_") ?? 0,
    cafeCount: flagNumber(game.flags, "sono_cafe_qtd_") ?? 0,
    cafeLastAt: flagNumber(game.flags, "sono_cafe_ultimo_") ?? -9999,
    dangerousCount: flagNumber(game.flags, "sono_perigoso_qtd_") ?? 0,
    graceAwakeLimit: flagNumber(game.flags, "sono_graca_ate_") ?? 0,
    microFreeAt: flagNumber(game.flags, "sono_micro_livre_") ?? 0,
    hallucinationFreeAt: flagNumber(game.flags, "sono_alucinacao_livre_") ?? 0,
    groggyUntil: flagNumber(game.flags, "sono_ressaca_ate_") ?? 0,
  };
}

function encodeSleepState(state: SleepState): string[] {
  return [
    `sono_acordado_${Math.round(state.awakeMinutes)}`,
    `sono_completo_livre_${Math.round(state.fullFreeAt)}`,
    `sono_curto_livre_${Math.round(state.shortFreeAt)}`,
    `sono_cochilo_livre_${Math.round(state.napFreeAt)}`,
    `sono_cafe_qtd_${state.cafeCount}`,
    `sono_cafe_ultimo_${Math.round(state.cafeLastAt)}`,
    `sono_perigoso_qtd_${state.dangerousCount}`,
    `sono_graca_ate_${Math.round(state.graceAwakeLimit)}`,
    `sono_micro_livre_${Math.round(state.microFreeAt)}`,
    `sono_alucinacao_livre_${Math.round(state.hallucinationFreeAt)}`,
    `sono_ressaca_ate_${Math.round(state.groggyUntil)}`,
  ];
}

function withSleepState(
  game: GameState,
  patch: Partial<SleepState>,
  opts?: { clearWarnings?: boolean },
): GameState {
  const next = { ...sleepState(game), ...patch };
  const kept = game.flags.filter(
    (flag) =>
      !SLEEP_FLAG_PREFIXES.some((prefix) => flag.startsWith(prefix)) &&
      !(opts?.clearWarnings && flag.startsWith("sono_aviso_")) &&
      !(opts?.clearWarnings && flag === "sono_desmaio_feito"),
  );
  return { ...game, flags: [...kept, ...encodeSleepState(next)] };
}

function initialSleepFlags(awakeMinutes: number): string[] {
  return encodeSleepState({
    awakeMinutes,
    fullFreeAt: 0,
    shortFreeAt: 0,
    napFreeAt: 0,
    cafeCount: 0,
    cafeLastAt: -9999,
    dangerousCount: 0,
    graceAwakeLimit: 0,
    microFreeAt: 0,
    hallucinationFreeAt: 0,
    groggyUntil: 0,
  });
}

/** Estágio da vigília contínua, legível no HUD sem quebrar a imersão. */
function sleepStage(awakeMinutes: number): { index: number; label: string } {
  const hours = awakeMinutes / 60;
  if (hours >= 96) return { index: 5, label: "colapso iminente" };
  if (hours >= 72) return { index: 4, label: "alucinações graves" };
  if (hours >= 48) return { index: 3, label: "alucinações moderadas" };
  if (hours >= 24) return { index: 2, label: "alucinações leves" };
  if (hours >= 18) return { index: 1, label: "cansaço" };
  return { index: 0, label: "vigília normal" };
}

function formatAwake(awakeMinutes: number): string {
  const totalHours = Math.floor(awakeMinutes / 60);
  const minutes = Math.round(awakeMinutes % 60);
  if (totalHours >= 48) {
    const days = Math.floor(totalHours / 24);
    const rest = totalHours % 24;
    return `${totalHours}h (${days}d${rest ? ` ${rest}h` : ""})`;
  }
  return minutes ? `${totalHours}h${String(minutes).padStart(2, "0")}` : `${totalHours}h`;
}

type SleepKind = "cochilo" | "curto" | "completo";
function sleepKind(hours: number): SleepKind {
  return hours <= 2 ? "cochilo" : hours >= 6 ? "completo" : "curto";
}

/**
 * Dormir não é botão livre: sono completo exige 10h acordado (ou cansaço
 * equivalente) e recarga de 12h após acordar; sono curto (3–5h) exige 8h e
 * recarga de 8h; cochilo (1–2h) exige 6h, no máximo um por 18h, com
 * ressaca. Em perigo imediato da maré, a opção é desabilitada na ficção.
 */
function sleepLock(
  choice: Choice,
  game: GameState,
  difficulty: Difficulty = "mare",
): string | null {
  const params = diffParams(difficulty);
  if (!choice.sleep) return null;
  const { hours, quality, place } = choice.sleep;
  const kind = sleepKind(hours);
  const state = sleepState(game);
  const now = absMinutes(game);
  const awake = state.awakeMinutes;
  if (
    quality === "perigoso" &&
    /areia|barco/i.test(place) &&
    tideLabel(game.clockMinutes) === "maré alta"
  ) {
    return "A maré alta já lambe este lugar — dormir aqui seria acordar dentro dela. Espere a maré descer ou procure teto.";
  }
  const cooldownUntil =
    kind === "completo"
      ? state.fullFreeAt
      : kind === "curto"
        ? state.shortFreeAt
        : state.napFreeAt;
  if (now < cooldownUntil) {
    const wait = cooldownUntil - now;
    const wakeClock = formatClock(cooldownUntil % 1440);
    return kind === "cochilo"
      ? `Você já cochilou neste período — outro cochilo só daqui a ${formatDuration(wait)} (às ${wakeClock}). Cochilo não substitui sono.`
      : `Você acordou há pouco e o corpo não aceita outro ${kind === "completo" ? "sono completo" : "sono"} até às ${wakeClock} (faltam ${formatDuration(wait)}). Dormir em sequência não pula o tempo nem cura tudo.`;
  }
  const req = (base: number) => Math.round(base * params.sleepReqScale);
  if (kind === "completo" && awake < req(600) && game.fatigue < 55) {
    return `Você está acordado há ${formatAwake(awake)} e ainda não tem sono de verdade — sono completo pede umas ${Math.round(req(600) / 60)}h de vigília (ou cansaço equivalente). A cama espera; a maré, nem tanto.`;
  }
  if (kind === "curto" && awake < req(480) && game.fatigue < 50) {
    return `Acordado há ${formatAwake(awake)}, você ainda não tem sono para ${hours}h em ${place} — sono curto pede umas ${Math.round(req(480) / 60)}h de vigília (ou cansaço equivalente).`;
  }
  if (kind === "cochilo" && awake < req(360) && game.fatigue < 45) {
    return `Acordado há ${formatAwake(awake)}, nem cochilo o corpo aceita ainda — cochilo pede umas ${Math.round(req(360) / 60)}h de vigília (ou cansaço equivalente).`;
  }
  return null;
}

/** Nível de alucinação: 0 nenhum, 1 leve, 2 moderado, 3 grave. */
function hallucinationLevel(
  game: GameState,
  difficulty: Difficulty = "mare",
): number {
  const params = diffParams(difficulty);
  const awakeHours = sleepState(game).awakeMinutes / 60;
  const [leve, moderado, grave] = params.awakeHallucination;
  if (awakeHours >= grave) return 3;
  if (awakeHours >= moderado) return 2;
  const score =
    (game.fatigue + game.sleepDebt * 0.5 + (100 - game.lucidity) * 0.25) *
    params.hallucinationScore;
  if (score >= 95) return 3;
  if (score >= 70) return 2;
  if (score >= 45 || awakeHours >= leve) return 1;
  return 0;
}

function whisperFor(nodeId: string, playerName: string): string {
  let hash = 0;
  for (const ch of nodeId) hash = (hash * 31 + ch.charCodeAt(0)) % 997;
  const whisper = WHISPERS[hash % WHISPERS.length] ?? WHISPERS[0] ?? "";
  return whisper.replaceAll("{nome}", playerName);
}

function applyEffects(state: GameState, effects?: Effects): GameState {
  if (!effects) return state;
  const reputation = { ...state.reputation };
  if (effects.reputation) {
    const faction = effects.reputation.faction;
    reputation[faction] = clamp(
      reputation[faction] + effects.reputation.amount,
      -5,
      5,
    );
  }
  return {
    ...state,
    lucidity: clamp(state.lucidity - (effects.strain ?? 0), 0, 100),
    fatigue: clamp(state.fatigue + (effects.fatigue ?? 0), 0, 100),
    sleepDebt: clamp(state.sleepDebt + (effects.sleepDebt ?? 0), 0, 100),
    knowledge: clamp(state.knowledge + (effects.knowledge ?? 0), 0, 999),
    clues:
      effects.clue && !state.clues.includes(effects.clue)
        ? [...state.clues, effects.clue]
        : state.clues,
    items: (() => {
      let items = state.items;
      for (const item of [effects.item, ...(effects.items ?? [])]) {
        if (item && !items.includes(item)) items = [...items, item];
      }
      const removals = [effects.removeItem, ...(effects.removeItems ?? [])];
      items = items.filter((i) => !removals.includes(i));
      return items;
    })(),
    flags:
      effects.flag && !state.flags.includes(effects.flag)
        ? [...state.flags, effects.flag]
        : state.flags,
    reputation,
  };
}

function effectNotes(effects?: Effects): string[] {
  if (!effects) return [];
  const notes: string[] = [];
  if (effects.strain) {
    notes.push(
      effects.strain > 0
        ? `-${effects.strain} de clareza`
        : `+${-effects.strain} de clareza`,
    );
  }
  if (effects.fatigue) {
    notes.push(
      effects.fatigue > 0
        ? `+${effects.fatigue} de cansaço`
        : `${effects.fatigue} de cansaço`,
    );
  }
  if (effects.sleepDebt) {
    notes.push(
      effects.sleepDebt > 0
        ? `+${effects.sleepDebt} de dívida de sono`
        : `${effects.sleepDebt} de dívida de sono`,
    );
  }
  if (effects.knowledge) notes.push(`+${effects.knowledge} de conhecimento`);
  if (effects.clue) notes.push(`Pista: ${CLUES[effects.clue] ?? effects.clue}`);
  for (const item of [effects.item, ...(effects.items ?? [])]) {
    if (item) notes.push(`Item: ${ITEMS[item] ?? item}`);
  }
  for (const item of [effects.removeItem, ...(effects.removeItems ?? [])]) {
    if (item) notes.push(`Perdeu: ${ITEMS[item] ?? item}`);
  }
  if (effects.flag && MEMORIES[effects.flag]) {
    notes.push("A vila vai lembrar disso.");
  }
  if (effects.reputation) {
    const amount = effects.reputation.amount;
    notes.push(
      `${amount > 0 ? "+" : ""}${amount} com ${FACTIONS[effects.reputation.faction]}`,
    );
  }
  if (effects.codex) {
    const entry = CODEX.find((c) => c.id === effects.codex);
    if (entry) notes.push(`Codex: ${entry.title}`);
  }
  return notes;
}

function choiceLock(
  choice: Choice,
  game: GameState,
  difficulty: Difficulty = "mare",
): string | null {
  const sleepReason = sleepLock(choice, game, difficulty);
  if (sleepReason) return sleepReason;
  if (
    choice.requiresHour &&
    !hourInWindow(game.clockMinutes, choice.requiresHour.from, choice.requiresHour.to)
  ) {
    return choice.requiresHour.reason;
  }
  if (choice.requiresItem && !game.items.includes(choice.requiresItem)) {
    return `Requer: ${ITEMS[choice.requiresItem] ?? choice.requiresItem}`;
  }
  if (choice.requiresClue && !game.clues.includes(choice.requiresClue)) {
    return `Requer a pista: ${CLUES[choice.requiresClue] ?? choice.requiresClue}`;
  }
  if (choice.requiresKnowledge && game.knowledge < choice.requiresKnowledge) {
    return `Requer conhecimento ${choice.requiresKnowledge} (você tem ${game.knowledge})`;
  }
  if (choice.requiresReputation) {
    const { faction, min } = choice.requiresReputation;
    if (game.reputation[faction] < min) {
      return `Requer reputação ${min} com ${FACTIONS[faction]} (você tem ${game.reputation[faction]})`;
    }
  }
  return null;
}

function visibleChoices(
  choices: Choice[] | undefined,
  game: GameState,
): Choice[] {
  if (!choices) return [];
  return choices.filter((choice) => {
    if (choice.hideIfFlag && game.flags.includes(choice.hideIfFlag)) return false;
    if (choice.requiresFlag && !game.flags.includes(choice.requiresFlag)) {
      return false;
    }
    return true;
  });
}

function formatSaveDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Avança o relógio minuto a minuto em blocos de até 30 min: acordado, o
 * cansaço sobe conforme o período atravessado (dia 2/h, entardecer 3/h,
 * noite/madrugada 4,5/h) e ficar acordado entre 0h e 5h acumula dívida —
 * é ela que alimenta as alucinações. Ações curtas (5 min) quase não cansam;
 * vigílias longas cobram caro.
 */
function advanceClock(
  state: GameState,
  minutes: number,
  sleeping: boolean,
  difficulty: Difficulty = "mare",
): { state: GameState; crossedMidnight: boolean } {
  const params = diffParams(difficulty);
  const total = state.clockMinutes + minutes;
  const day = state.day + Math.floor(total / 1440);
  const clockMinutes = ((total % 1440) + 1440) % 1440;
  let fatigue = state.fatigue;
  let sleepDebt = state.sleepDebt;
  if (!sleeping && minutes > 0) {
    let remaining = minutes;
    let cursor = state.clockMinutes;
    while (remaining > 0) {
      const step = Math.min(30, remaining);
      const hour = (cursor % 1440) / 60;
      const rate =
        (hour >= 22 || hour < 5 ? 4.5 : hour >= 18 ? 3 : 2) *
        params.fatigueRate;
      fatigue = clamp(fatigue + (step / 60) * rate, 0, 100);
      if (hour < 5)
        sleepDebt = clamp(sleepDebt + (step / 60) * params.debtRate, 0, 100);
      cursor += step;
      remaining -= step;
    }
  }
  return {
    state: { ...state, clockMinutes, day, fatigue, sleepDebt },
    crossedMidnight: day > state.day,
  };
}

/**
 * Recuperação proporcional: lugar seguro recupera melhor, improvisado menos,
 * perigoso pouco e com risco; cochilo quase nada e com ressaca. Dívida
 * extrema não some numa noite só — o cansaço tem um piso conforme a dívida.
 */
function applySleep(
  state: GameState,
  hours: number,
  quality: SleepQuality,
  difficulty: Difficulty = "mare",
): GameState {
  const params = diffParams(difficulty);
  const kind = sleepKind(hours);
  const debtBefore = state.sleepDebt;
  let restore =
    (quality === "seguro"
      ? 18 + hours * 8
      : quality === "improvisado"
        ? 10 + hours * 6
        : 6 + hours * 5) * params.recovery;
  if (kind === "cochilo") restore = Math.min(restore, quality === "perigoso" ? 10 : 14);
  const fatigueFloor =
    kind === "completo"
      ? Math.min(45, debtBefore * 0.45)
      : kind === "curto"
        ? Math.min(60, debtBefore * 0.6)
        : Math.min(75, debtBefore * 0.75);
  const lucidityGain = Math.round(
    (kind === "cochilo"
      ? -4
      : quality === "seguro"
        ? 10
        : quality === "improvisado"
          ? 4
          : -2) * (difficulty === "historia" ? 1.3 : difficulty === "abismo" ? 0.7 : 1),
  );
  let sleepDebt = debtBefore;
  if (kind === "completo" && quality === "seguro") sleepDebt -= hours * 5 * params.recovery;
  else if (kind === "completo") sleepDebt -= hours * 2 * params.recovery;
  else if (kind === "curto" && quality === "improvisado")
    sleepDebt += ((6 - hours) * 3 - hours * 2) * params.debtRate;
  else if (kind === "curto") sleepDebt += ((6 - hours) * 4 - hours) * params.debtRate;
  else sleepDebt += 5 * params.debtRate;
  return {
    ...state,
    fatigue: clamp(Math.max(fatigueFloor, state.fatigue - restore), 0, 100),
    lucidity: clamp(state.lucidity + lucidityGain, 0, 100),
    sleepDebt: clamp(sleepDebt, 0, 100),
  };
}

function rollSleepEvent(
  game: GameState,
  quality: SleepQuality,
  dangerousCount = 0,
  difficulty: Difficulty = "mare",
): string | null {
  const scale = diffParams(difficulty).eventChance;
  const chance =
    quality === "perigoso"
      ? Math.min(0.95, (0.75 + dangerousCount * 0.1) * scale)
      : quality === "improvisado"
        ? Math.min(0.85, (0.45 + dangerousCount * 0.05) * scale)
        : 0;
  if (Math.random() >= chance) return null;
  const eligible = SLEEP_EVENTS.filter(
    (event) =>
      event.qualities.includes(quality) &&
      (!event.requiresItem || game.items.includes(event.requiresItem)) &&
      (!event.requiresKnowledge || game.knowledge >= event.requiresKnowledge),
  );
  if (eligible.length === 0) return null;
  const totalWeight = eligible.reduce((sum, e) => sum + e.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const event of eligible) {
    roll -= event.weight;
    if (roll <= 0) return event.nodeId;
  }
  return eligible[eligible.length - 1]?.nodeId ?? null;
}

function rollDream(game: GameState, quality: SleepQuality): string | null {
  const chance = quality === "seguro" ? 0.55 : quality === "improvisado" ? 0.2 : 0;
  if (Math.random() >= chance) return null;
  const fresh = DREAM_NODES.filter((id) => !game.history.includes(id));
  const pool = fresh.length > 0 ? fresh : DREAM_NODES;
  return pool[Math.floor(Math.random() * pool.length)] ?? null;
}


// --- Objetivo atual, resumo "anteriormente" e epílogos (v8.0) --------------
function currentObjective(game: GameState): string {
  const chapter = chapterOfNodeId(game.nodeId);
  const node = NODES[game.nodeId];
  if (node?.ending) {
    return node.ending.id === MADNESS_ENDING_ID
      ? "Você se perdeu na vigília. Reinicie o capítulo, carregue um save ou volte ao menu — os desbloqueios foram preservados."
      : chapter >= 7
        ? "A história de Porto Cinzento terminou. Veja a galeria de finais, o mapa de rotas ou comece um New Game+."
        : `Capítulo ${CHAPTER_ROMAN[chapter]} concluído. Continue para o Capítulo ${CHAPTER_ROMAN[(chapter + 1) as ChapterNumber]} quando estiver pronto.`;
  }
  const byChapter: Record<ChapterNumber, string> = {
    1: game.clues.includes("diario")
      ? "Siga os rastros de Tobias até o Farol de Pedra Negra — e decida o que fazer com a luz."
      : "Investigue Porto Cinzento: fale com a vila, junte pistas e descubra o que aconteceu com Tobias.",
    2: "Explore a cidade que a maré revelou e volte antes que ela suba de novo.",
    3: "Entre no Arquivo dos Nomes e descubra por que o seu nome está no registro.",
    4: "A maré alta não baixa: ancore, atravesse ou fique — mas decida antes que as correntes cedam.",
    5: "O mar parou. Reúna as âncoras da máquina e prepare-se para a última noite.",
    6: "É a última noite. Faça suas despedidas e suba para encarar o olho que não pisca.",
    7: "A maré baixou. Visite quem segurou a vila com você e, quando estiver pronto, suba ao farol e feche o diário.",
  };
  const base = byChapter[chapter];
  return game.flags.includes("ng_plus")
    ? `${base} (New Game+: a maré lembra de você — ecos da partida anterior podem aparecer no diário.)`
    : base;
}

/** Save antigo/parcial nunca trava o jogo: valores fora da faixa são
 *  trazidos para dentro dos limites antes de virar partida. */
function gameStateFromSave(row: SaveRow, fallbackName: string): GameState {
  const dedupe = (values: string[], max: number) =>
    [...new Set(values.filter((v) => typeof v === "string" && v.length <= 80))].slice(0, max);
  return {
    playerName: (row.playerName?.trim() || fallbackName).slice(0, 24),
    nodeId: row.nodeId,
    lucidity: clamp(row.lucidity || 0, 0, 100),
    knowledge: clamp(row.knowledge || 0, 0, 999),
    fatigue: clamp(row.fatigue || 0, 0, 100),
    sleepDebt: clamp(row.sleepDebt || 0, 0, 100),
    clockMinutes: ((Math.round(row.clockMinutes || 0) % 1440) + 1440) % 1440,
    day: Math.max(1, Math.round(row.day || 1)),
    clues: dedupe(row.clues ?? [], 120),
    items: dedupe(row.items ?? [], 120),
    flags: dedupe(row.flags ?? [], 400),
    history: (row.history?.length ? row.history : [row.nodeId]).slice(-300),
    locationLabel: row.locationLabel || NODES[row.nodeId]?.location || "Porto Cinzento",
    reputation: {
      pescadores: clamp(row.reputation?.pescadores || 0, -5, 5),
      arquivo: clamp(row.reputation?.arquivo || 0, -5, 5),
      culto: clamp(row.reputation?.culto || 0, -5, 5),
    },
    returnNodeId:
      row.returnNodeId && NODES[row.returnNodeId] ? row.returnNodeId : null,
  };
}

/** Resumo sem spoiler para retomar um save depois de dias. */
function recapLines(row: SaveRow): string[] {
  const chapter = chapterOfNodeId(row.nodeId);
  const chapterInfo = CHAPTERS[chapter - 1];
  const lines: string[] = [
    `Você parou no ${chapterInfo?.numeral ?? `Capítulo ${CHAPTER_ROMAN[chapter]}`}${chapterInfo ? ` — ${chapterInfo.title}` : ""}, em ${row.locationLabel}, no Dia ${row.day} às ${formatClock(row.clockMinutes)} (${periodLabel(row.clockMinutes)}, ${tideLabel(row.clockMinutes)}).`,
  ];
  const memories = Object.entries(MEMORIES)
    .filter(([flag]) => row.flags.includes(flag))
    .slice(-3)
    .map(([, text]) => text);
  if (memories.length) {
    lines.push(`O que a vila lembra de você: ${memories.join(" ")}`);
  }
  const speakers: string[] = [];
  for (const nodeId of row.history) {
    const speaker = NODES[nodeId]?.speaker;
    if (speaker && portraitForSpeaker(speaker) && !speakers.includes(speaker)) {
      speakers.push(speaker);
    }
  }
  if (speakers.length) {
    lines.push(`Você já cruzou com ${speakers.slice(-4).join(", ")}.`);
  }
  if (row.clues.length) {
    lines.push(
      `No diário: ${row.clues.length} pista(s) — as mais recentes: ${row.clues
        .slice(-3)
        .map((c) => CLUES[c] ?? c)
        .join("; ")}.`,
    );
  }
  const pseudo: GameState = {
    playerName: row.playerName,
    nodeId: row.nodeId,
    lucidity: row.lucidity,
    knowledge: row.knowledge,
    fatigue: row.fatigue,
    sleepDebt: row.sleepDebt,
    clockMinutes: row.clockMinutes,
    day: row.day,
    clues: row.clues,
    items: row.items,
    flags: row.flags,
    history: row.history,
    locationLabel: row.locationLabel,
    reputation: row.reputation,
    returnNodeId: row.returnNodeId,
  };
  lines.push(`Objetivo atual: ${currentObjective(pseudo)}`);
  lines.push(
    `Situação: clareza ${row.lucidity}, cansaço ${row.fatigue}, dívida de sono ${row.sleepDebt}, acordado há ${formatAwake(sleepState(row).awakeMinutes)}.`,
  );
  return lines;
}

/** Epílogos dos NPCs nos finais do arco final, conforme suas escolhas. */
function npcEpilogues(game: GameState): { name: string; text: string }[] {
  const has = (flag: string) => game.flags.includes(flag);
  const endingId = NODES[game.nodeId]?.ending?.id;
  return [
    {
      name: "Silas, o pescador",
      text: has("mem_confessou_silas")
        ? "Silas voltou a remendar redes no cais. Quando falam de você, ele diz: “Mentiu uma vez. Depois contou. É mais do que a maré faz.”"
        : has("mem_dobrou_mentira") || has("mem_mentiu_silas")
          ? "Silas ainda espera o recado que você inventou. A rede aguentou mais um inverno; a confiança, não."
          : has("mem_ajudou_silas") || game.reputation.pescadores >= 2
            ? "Silas guarda um lugar no barco com o seu nome riscado na madeira — para o caso de você voltar pelo mar."
            : "Silas continua no cais, contando as marés como quem conta respirações.",
    },
    {
      name: "Dona Odete",
      text: has("mem_confessou_odete")
        ? "Odete riscou seu nome do caderninho — a única linha que ela já apagou. O quarto do fundo continua arrumado, por via das dúvidas."
        : has("mem_mentiu_odete")
          ? "Seu nome continua no caderninho de Odete, sublinhado duas vezes. Ela serve café forte e não pergunta nada. Nunca mais."
          : has("mem_prometeu_acordar_odete")
            ? "Odete dorme com a porta trancada duas vezes e o sal na soleira, esperando ser acordada antes das 3h33 — como você prometeu."
            : "Odete mantém a pensão, o café amargo e as regras da casa: sal na soleira, porta trancada duas vezes, não responda se chamarem seu nome.",
    },
    {
      name: "Inês, a arquivista",
      text: has("mem_quebrou_promessa")
        ? "Inês catalogou a sua promessa quebrada no índice, com data e hora. O arquivo registra; ela, pessoalmente, não perdoa em voz alta."
        : has("mem_prometeu_ines")
          ? "Inês guarda a sua promessa no índice como quem guarda uma página rara: sem ler em voz alta, sem deixar ninguém ler."
          : has("catalogou")
            ? "Inês ainda cataloga os registros com as mãos que você ajudou a treinar. Algumas gavetas, ela admite, têm opinião melhor agora."
            : "Inês continua entre as estantes, catalogando pessoas como livros — alguns volumes se leem sozinhos à noite.",
    },
    {
      name: "Marta, a viúva",
      text: has("mem_cantou_ao_contrario")
        ? "Marta ensina o canto ao contrário às viúvas novas, de frente para a vila. Cada verso lembra à maré o caminho de volta."
        : has("mem_aceitou_amuleto")
          ? "Marta considera o amuleto um acordo cumprido. O culto canta de costas para a vila, mas nunca mais chamou seu nome."
          : has("mem_recusou_marta")
            ? "Marta lembra da recusa na Rua das Redes. Ela não guarda rancor; guarda distância, que em Porto Cinzento é quase a mesma coisa."
            : "Marta segue na Rua das Redes, com o amuleto de sal e os olhos de quem já viu o mar fazer coisas.",
    },
    {
      name: "Anselmo, o sineiro",
      text: has("mem_conversou_clima_anselmo")
        ? "Anselmo ainda conta os toques enquanto fala do clima. Três avisam. Ele dorme de cera nos ouvidos, mas agora sorri ao contar."
        : "Anselmo toca o sino há cinquenta anos e conta cada toque: três avisam, o quarto chama. Ele continua sem ouvir o quarto.",
    },
    {
      name: "Lívia, a filha do pescador",
      text: has("mem_prometeu_livia")
        ? "Lívia guarda a promessa como guarda a rede: remendada, pronta. Se um barco partir, ninguém fica para trás — foi o combinado."
        : has("mem_guardou_eco_livia")
          ? "O eco da voz de Lívia continua guardado no frasco, longe da maré. Ela fala de Tobias no presente, como quem espera alguém para o jantar."
          : "Lívia remenda redes e faz as perguntas que os adultos evitam. É a única que fala de Tobias no presente.",
    },
    {
      name: "Tobias Vane",
      text:
        endingId === "novo-intervalo"
          ? "Tobias desceu para o jantar. Alguém ficou segurando o minuto por ele — e a vila finge não saber quem."
          : endingId === "nome-ao-mar"
            ? "Tobias continua no intervalo, segurando o minuto. A vila acordou comum; só falta um nome nela."
            : endingId === "amanhecer-comum"
              ? "Com a luz apagada, o intervalo se fechou. Tobias virou só uma história que a vila conta sem baixar a voz."
              : endingId === "olho-que-nao-pisca"
                ? "Tobias olhou de volta uma última vez, ao seu lado. O abismo piscou primeiro — e o intervalo, enfim, descansou."
                : "Tobias continua onde sempre esteve: no intervalo entre um toque e outro, esperando o jantar.",
    },
  ];
}

/** Catálogo dos 22 finais para a galeria (sem spoiler dos não descobertos). */
interface EndingCatalogEntry {
  id: string;
  title: string;
  subtitle: string;
  chapter: ChapterNumber | null;
}
const ENDING_CATALOG: EndingCatalogEntry[] = Object.values(NODES)
  .filter((node) => node.ending)
  .map((node) => ({
    id: node.ending?.id ?? node.id,
    title: node.ending?.title ?? "",
    subtitle: node.ending?.subtitle ?? "",
    chapter: endingChapter(node.ending?.id),
  }))
  .sort((a, b) => {
    const ca = a.chapter ?? 7;
    const cb = b.chapter ?? 7;
    return ca - cb || a.title.localeCompare(b.title, "pt-BR");
  });

// --- Paisagem sonora (v8.0, WebAudio, sem arquivos) ------------------------
// Mar (ruído filtrado com LFO), vento do farol, zumbido grave, sussurros que
// crescem com a privação de sono, tema lento de menu e cliques discretos de
// interface. Só começa após a primeira interação do jogador (autoplay) e
// respeita volumes separados + silenciar.
interface SoundscapeOpts {
  enabled: boolean;
  muted: boolean;
  volumeMaster: number;
  volumeAmbient: number;
  volumeEffects: number;
  scene: SceneKey | null;
  level: number;
  inGame: boolean;
}

function useSoundscape(opts: SoundscapeOpts) {
  const ctxRef = useRef<AudioContext | null>(null);
  const gainsRef = useRef<{
    master: GainNode;
    ambient: GainNode;
    effects: GainNode;
    seaFilter: BiquadFilterNode;
    windGain: GainNode;
    whisperGain: GainNode;
  } | null>(null);
  const optsRef = useRef(opts);
  optsRef.current = opts;

  const applyGains = useCallback(() => {
    const gains = gainsRef.current;
    if (!gains) return;
    const o = optsRef.current;
    const ctx = ctxRef.current;
    const t = ctx ? ctx.currentTime : 0;
    const master = o.enabled && !o.muted ? (o.volumeMaster / 100) * 0.9 : 0;
    gains.master.gain.setTargetAtTime(master, t, 0.15);
    gains.ambient.gain.setTargetAtTime((o.volumeAmbient / 100) * 0.16, t, 0.2);
    gains.effects.gain.setTargetAtTime((o.volumeEffects / 100) * 0.5, t, 0.1);
    const windy =
      o.scene === "farol" || o.scene === "lente" || o.scene === "mecanismo" || o.scene === "capela";
    const submerged =
      o.scene === "cidade" || o.scene === "casa" || o.scene === "rua-final" || o.scene === "caverna";
    gains.seaFilter.frequency.setTargetAtTime(submerged ? 240 : 460, t, 0.6);
    gains.windGain.gain.setTargetAtTime(windy ? 0.05 : 0.018, t, 0.8);
    gains.whisperGain.gain.setTargetAtTime(
      o.inGame ? [0, 0.004, 0.012, 0.026][o.level] ?? 0 : 0,
      t,
      1.2,
    );
  }, []);

  useEffect(() => {
    applyGains();
  }, [opts, applyGains]);

  const startRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (opts.enabled) startRef.current?.();
  }, [opts.enabled]);

  useEffect(() => {
    const start = () => {
      const o = optsRef.current;
      if (!o.enabled) return;
      try {
        if (!ctxRef.current) {
          const ctx = new AudioContext();
          ctxRef.current = ctx;
          const master = ctx.createGain();
          master.connect(ctx.destination);
          const ambient = ctx.createGain();
          ambient.connect(master);
          const effects = ctx.createGain();
          effects.connect(master);

          const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
          const data = noiseBuffer.getChannelData(0);
          for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
          const makeNoise = () => {
            const src = ctx.createBufferSource();
            src.buffer = noiseBuffer;
            src.loop = true;
            src.start();
            return src;
          };

          // Mar: ruído grave que respira com a maré.
          const seaFilter = ctx.createBiquadFilter();
          seaFilter.type = "lowpass";
          seaFilter.frequency.value = 440;
          const seaGain = ctx.createGain();
          seaGain.gain.value = 0.5;
          const seaLfo = ctx.createOscillator();
          seaLfo.frequency.value = 0.07;
          const seaLfoGain = ctx.createGain();
          seaLfoGain.gain.value = 0.28;
          seaLfo.connect(seaLfoGain).connect(seaGain.gain);
          makeNoise().connect(seaFilter).connect(seaGain).connect(ambient);
          seaLfo.start();

          // Vento: ruído médio, mais presente no farol.
          const windFilter = ctx.createBiquadFilter();
          windFilter.type = "bandpass";
          windFilter.frequency.value = 620;
          windFilter.Q.value = 0.7;
          const windGain = ctx.createGain();
          windGain.gain.value = 0.018;
          const windLfo = ctx.createOscillator();
          windLfo.frequency.value = 0.045;
          const windLfoGain = ctx.createGain();
          windLfoGain.gain.value = 180;
          windLfo.connect(windLfoGain).connect(windFilter.frequency);
          makeNoise().connect(windFilter).connect(windGain).connect(ambient);
          windLfo.start();

          // Zumbido grave do abismo.
          const oscA = ctx.createOscillator();
          oscA.frequency.value = 55;
          const oscB = ctx.createOscillator();
          oscB.frequency.value = 58.27;
          const oscGain = ctx.createGain();
          oscGain.gain.value = 0.16;
          oscA.connect(oscGain).connect(ambient);
          oscB.connect(oscGain);
          oscA.start();
          oscB.start();

          // Sussurros: ruído agudo filtrado, ganho conforme a privação.
          const whisperFilter = ctx.createBiquadFilter();
          whisperFilter.type = "bandpass";
          whisperFilter.frequency.value = 1500;
          whisperFilter.Q.value = 6;
          const whisperGain = ctx.createGain();
          whisperGain.gain.value = 0;
          const whisperLfo = ctx.createOscillator();
          whisperLfo.frequency.value = 0.23;
          const whisperLfoGain = ctx.createGain();
          whisperLfoGain.gain.value = 500;
          whisperLfo.connect(whisperLfoGain).connect(whisperFilter.frequency);
          makeNoise().connect(whisperFilter).connect(whisperGain).connect(ambient);
          whisperLfo.start();

          gainsRef.current = {
            master,
            ambient,
            effects,
            seaFilter,
            windGain,
            whisperGain,
          };
        }
        void ctxRef.current.resume();
        applyGains();
      } catch {
        // WebAudio indisponível: o jogo segue em silêncio.
      }
    };
    const onPointer = (event: PointerEvent) => {
      start();
      // Clique discreto de interface em botões.
      const o = optsRef.current;
      const ctx = ctxRef.current;
      const gains = gainsRef.current;
      if (
        o.enabled &&
        !o.muted &&
        o.volumeEffects > 0 &&
        ctx &&
        gains &&
        event.target instanceof Element &&
        event.target.closest("button")
      ) {
        try {
          const osc = ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.value = 620;
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.05, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.09);
          osc.connect(gain).connect(gains.effects);
          osc.start();
          osc.stop(ctx.currentTime + 0.1);
        } catch {
          // sem clique, sem problema
        }
      }
    };
    startRef.current = start;
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", start);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", start);
    };
  }, [applyGains]);

  // Tema lento de menu: notas graves espaçadas fora da partida.
  useEffect(() => {
    if (!opts.enabled || opts.muted || opts.inGame) return;
    const notes = [110, 130.81, 164.81, 98];
    let index = 0;
    const timer = window.setInterval(() => {
      const ctx = ctxRef.current;
      const gains = gainsRef.current;
      if (!ctx || !gains || ctx.state !== "running") return;
      try {
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = notes[index % notes.length] ?? 110;
        index += 1;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 0.4);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.2);
        osc.connect(gain).connect(gains.ambient);
        osc.start();
        osc.stop(ctx.currentTime + 2.3);
      } catch {
        // tema é opcional
      }
    }, 2600);
    return () => window.clearInterval(timer);
  }, [opts.enabled, opts.muted, opts.inGame]);
}

export function App() {
  const queryClient = useQueryClient();
  const stateQuery = useQuery({
    queryKey: ["game-state"],
    queryFn: () => api.getState({}),
  });

  const [screen, setScreen] = useState<Screen>("menu");
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [game, setGame] = useState<GameState | null>(null);
  const [gameProfileId, setGameProfileId] = useState<number | null>(null);
  const [localActiveProfileId, setLocalActiveProfileId] = useState<number | null>(null);
  const [localSettings, setLocalSettings] = useState<Settings | null>(null);
  const [localCodex, setLocalCodex] = useState<string[]>([]);
  const [localEndings, setLocalEndings] = useState<string[]>([]);
  const [localAchievements, setLocalAchievements] = useState<string[]>([]);
  const [localPlaces, setLocalPlaces] = useState<string[]>([]);
  const [localReadNodes, setLocalReadNodes] = useState<string[]>([]);
  const [localVisitedNodes, setLocalVisitedNodes] = useState<string[]>([]);
  const [pendingRecap, setPendingRecap] = useState<SaveRow | null>(null);
  const [difficultyOverride, setDifficultyOverride] = useState<{
    profileId: number;
    difficulty: Difficulty;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState("");
  const [pendingChapter, setPendingChapter] = useState<ChapterNumber>(1);
  const [settingsReturn, setSettingsReturn] = useState<Screen>("menu");
  const [shake, setShake] = useState(false);
  const [welcomeProfileId, setWelcomeProfileId] = useState<number | null>(null);
  const [pendingDeleteProfile, setPendingDeleteProfile] = useState<ProfileRow | null>(null);
  const [deletingProfile, setDeletingProfile] = useState(false);
  const toastTimer = useRef<number | null>(null);
  const settingsTimer = useRef<number | null>(null);
  const difficultyChain = useRef<Promise<void>>(Promise.resolve());
  const ngPlusBusy = useRef(false);
  const lastSaveErrorAt = useRef(0);

  const settings: Settings =
    localSettings ?? stateQuery.data?.settings ?? DEFAULT_SETTINGS;
  const profiles: ProfileRow[] = stateQuery.data?.profiles ?? [];
  const activeProfile: ProfileRow | null =
    profiles.find((p) => p.id === localActiveProfileId) ??
    profiles.find((p) => p.id === stateQuery.data?.activeProfileId) ??
    profiles[0] ??
    null;
  const saves: SaveRow[] = activeProfile?.saves ?? [];
  const autosave = saves.find((s) => s.slot === 0) ?? null;
  const codexUnlocked = useMemo(
    () => [...new Set([...(activeProfile?.codex ?? []), ...localCodex])],
    [activeProfile?.codex, localCodex],
  );
  const endingsSeen = useMemo(
    () => [...new Set([...(activeProfile?.endings ?? []), ...localEndings])],
    [activeProfile?.endings, localEndings],
  );
  const unlockedChapter = useMemo(
    () => unlockedChapterFor(activeProfile, endingsSeen),
    [activeProfile, endingsSeen],
  );
  const completedChapters = useMemo(
    () =>
      ([1, 2, 3, 4, 5, 6, 7] as ChapterNumber[]).filter((chapter) =>
        CHAPTER_ENDING_IDS[chapter].some((id) => endingsSeen.includes(id)),
      ),
    [endingsSeen],
  );
  const achievementsUnlocked = useMemo(
    () => [...new Set([...(activeProfile?.achievements ?? []), ...localAchievements])],
    [activeProfile?.achievements, localAchievements],
  );
  const difficulty: Difficulty =
    difficultyOverride && difficultyOverride.profileId === activeProfile?.id
      ? difficultyOverride.difficulty
      : (activeProfile?.difficulty ?? "mare");
  const readNodes = useMemo(
    () =>
      new Set([
        ...(activeProfile?.readNodes ?? []),
        ...localReadNodes,
        // Saves antigos: tudo que está no histórico já foi lido um dia.
        ...(activeProfile?.saves ?? []).flatMap((save) => save.history),
      ]),
    [activeProfile, localReadNodes],
  );
  const visitedNodes = useMemo(() => {
    const ordered: string[] = [];
    const add = (nodeId: string) => {
      if (NODES[nodeId] && !ordered.includes(nodeId)) ordered.push(nodeId);
    };
    for (const nodeId of activeProfile?.visitedNodes ?? []) add(nodeId);
    for (const nodeId of localVisitedNodes) add(nodeId);
    for (const save of activeProfile?.saves ?? []) {
      for (const nodeId of save.history) add(nodeId);
      add(save.nodeId);
    }
    if (game && gameProfileId === activeProfile?.id) {
      for (const nodeId of game.history) add(nodeId);
    }
    return ordered;
  }, [activeProfile, localVisitedNodes, game, gameProfileId]);

  // Álbum do perfil ativo: lugares guardados no servidor + visitas desta
  // sessão + lugares derivados do histórico dos saves (perfis antigos ganham
  // o álbum retroativamente, sem perder nada).
  const visitedPlaces = useMemo(() => {
    const byId = new Map<string, string | null>();
    const add = (entry: string) => {
      const { id, firstVisit } = parsePlaceEntry(entry);
      if (!PLACES.some((place) => place.id === id)) return;
      if (!byId.has(id) || (firstVisit && !byId.get(id))) {
        byId.set(id, firstVisit);
      }
    };
    for (const entry of activeProfile?.places ?? []) add(entry);
    for (const entry of localPlaces) add(entry);
    for (const save of activeProfile?.saves ?? []) {
      for (const nodeId of save.history) {
        const place = placeForNode(nodeId);
        if (place) add(place.id);
      }
      const current = placeForNode(save.nodeId);
      if (current) add(current.id);
    }
    if (game && gameProfileId === activeProfile?.id) {
      for (const nodeId of game.history) {
        const place = placeForNode(nodeId);
        if (place) add(place.id);
      }
    }
    return byId;
  }, [activeProfile, localPlaces, game, gameProfileId]);

  useSoundscape({
    enabled: settings.ambientSound,
    muted: settings.muted,
    volumeMaster: settings.volumeMaster,
    volumeAmbient: settings.volumeAmbient,
    volumeEffects: settings.volumeEffects,
    scene: game ? (NODES[game.nodeId]?.scene ?? null) : null,
    level: game ? hallucinationLevel(game, difficulty) : 0,
    inGame: screen === "game",
  });

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3800);
  }, []);

  const invalidate = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ["game-state"] });
  }, [queryClient]);

  const saveMutation = useMutation({
    mutationFn: (args: {
      profileId: number;
      slot: number;
      state: GameState;
      label?: string | null;
    }) =>
      api.saveGame({
        profileId: args.profileId,
        slot: args.slot,
        state: args.state,
        label: args.label ?? null,
      }),
    onSuccess: (_data, args) => {
      invalidate();
      if (args.slot > 0)
        showToast(
          args.label
            ? `Save “${args.label}” guardado no espaço ${args.slot}.`
            : `Jogo salvo no espaço ${args.slot}.`,
        );
    },
    onError: () => {
      const now = Date.now();
      if (now - lastSaveErrorAt.current > 15000) {
        lastSaveErrorAt.current = now;
        showToast("Não foi possível salvar agora. Verifique a conexão — o jogo continua e tenta de novo na próxima cena.");
      }
    },
  });

  const deleteSaveMutation = useMutation({
    mutationFn: (args: { profileId: number; slot: number }) => api.deleteSave(args),
    onSuccess: () => {
      invalidate();
      showToast("Save apagado.");
    },
    onError: () => showToast("Não foi possível apagar o save. Tente de novo."),
  });

  const settingsMutation = useMutation({
    mutationFn: (next: Settings) => api.saveSettings({ settings: next }),
    onSuccess: invalidate,
    onError: () => showToast("Não foi possível guardar as configurações. Elas valem nesta sessão; tente de novo."),
  });

  const progressMutation = useMutation({
    mutationFn: (args: {
      profileId: number;
      codex: string[];
      endings: string[];
      achievements: string[];
      places: string[];
      readNodes: string[];
      visitedNodes: string[];
    }) => api.recordProgress(args),
    onSuccess: invalidate,
    onError: () => showToast("Não foi possível registrar o progresso agora. Ele continua visível nesta sessão."),
  });

  const resetMutation = useMutation({
    mutationFn: (profileId: number) => api.resetProgress({ profileId }),
    onSuccess: () => {
      setLocalCodex([]);
      setLocalEndings([]);
      setLocalAchievements([]);
      setLocalPlaces([]);
      setLocalReadNodes([]);
      setLocalVisitedNodes([]);
      setGame(null);
      setGameProfileId(null);
      setOverlay(null);
      setPendingRecap(null);
      setWelcomeProfileId(null);
      setDifficultyOverride(null);
      setScreen("menu");
      invalidate();
      showToast("Progresso apagado. A maré esqueceu seu nome — por enquanto.");
    },
    onError: () => showToast("Não foi possível apagar o progresso. Nada foi apagado; tente de novo."),
  });

  const updateSettings = (next: Settings) => {
    setLocalSettings(next);
    // Debounce: arrastar um volume não dispara dezenas de gravações que
    // poderiam chegar fora de ordem e persistir um valor antigo.
    if (settingsTimer.current) window.clearTimeout(settingsTimer.current);
    settingsTimer.current = window.setTimeout(() => {
      settingsMutation.mutate(next);
    }, 350);
  };

  const toggleMute = () => {
    if (!settings.ambientSound) {
      updateSettings({ ...settings, ambientSound: true, muted: false });
      showToast("Som ligado: mar, vento e sussurros discretos.");
    } else {
      updateSettings({ ...settings, muted: !settings.muted });
      showToast(settings.muted ? "Som religado." : "Som silenciado.");
    }
  };

  const changeDifficulty = async (next: Difficulty) => {
    if (!activeProfile) {
      showToast("Crie um perfil de jogador primeiro — a dificuldade é de cada jogador.");
      setScreen("profiles");
      return;
    }
    const profile = activeProfile;
    setDifficultyOverride({ profileId: profile.id, difficulty: next });
    // Serializa trocas rápidas para a última escolha ser a que persiste.
    const run = async () => {
    try {
      await api.setDifficulty({ profileId: profile.id, difficulty: next });
      invalidate();
      showToast(
        `Dificuldade ${difficultyInfo(next).label} ativa para ${profile.displayName} daqui em diante — sem punição retroativa.`,
      );
    } catch (error) {
      setDifficultyOverride(null);
      showToast(
        error instanceof Error ? error.message : "Não foi possível mudar a dificuldade.",
      );
    }
    };
    difficultyChain.current = difficultyChain.current.then(run, run);
    await difficultyChain.current;
  };

  const recordUnlocks = useCallback(
    (
      codexIds: string[],
      endingIds: string[],
      achievementIds: string[],
      placeEntries: string[] = [],
      readNodeIds: string[] = [],
      visitedNodeIds: string[] = [],
    ) => {
      if (!activeProfile) return;
      const freshCodex = codexIds.filter((id) => !codexUnlocked.includes(id));
      const freshEndings = endingIds.filter((id) => !endingsSeen.includes(id));
      const freshAchievements = achievementIds.filter(
        (id) => !achievementsUnlocked.includes(id),
      );
      const knownPlaceIds = new Set([
        ...(activeProfile.places ?? []).map((e) => parsePlaceEntry(e).id),
        ...localPlaces.map((e) => parsePlaceEntry(e).id),
      ]);
      const freshPlaces = placeEntries.filter(
        (entry) => !knownPlaceIds.has(parsePlaceEntry(entry).id),
      );
      const knownRead = new Set([
        ...(activeProfile.readNodes ?? []),
        ...localReadNodes,
      ]);
      const freshRead = readNodeIds.filter((id) => !knownRead.has(id));
      const knownVisited = new Set([
        ...(activeProfile.visitedNodes ?? []),
        ...localVisitedNodes,
      ]);
      const freshVisited = visitedNodeIds.filter((id) => !knownVisited.has(id));
      if (freshCodex.length) {
        setLocalCodex((prev) => [...new Set([...prev, ...freshCodex])]);
      }
      if (freshEndings.length) {
        setLocalEndings((prev) => [...new Set([...prev, ...freshEndings])]);
      }
      if (freshAchievements.length) {
        setLocalAchievements((prev) => [...new Set([...prev, ...freshAchievements])]);
      }
      if (freshPlaces.length) {
        setLocalPlaces((prev) => [...new Set([...prev, ...freshPlaces])]);
      }
      if (freshRead.length) {
        setLocalReadNodes((prev) => [...new Set([...prev, ...freshRead])]);
      }
      if (freshVisited.length) {
        setLocalVisitedNodes((prev) => [...new Set([...prev, ...freshVisited])]);
      }
      if (
        freshCodex.length ||
        freshEndings.length ||
        freshAchievements.length ||
        freshPlaces.length ||
        freshRead.length ||
        freshVisited.length
      ) {
        progressMutation.mutate({
          profileId: activeProfile.id,
          codex: freshCodex,
          endings: freshEndings,
          achievements: freshAchievements,
          places: freshPlaces,
          readNodes: freshRead,
          visitedNodes: freshVisited,
        });
      }
      return freshAchievements;
    },
    // progressMutation identity is stable enough for this game loop
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeProfile, codexUnlocked, endingsSeen, achievementsUnlocked, localPlaces, localReadNodes, localVisitedNodes],
  );

  // Autosave (slot 0 of the playing profile) whenever the game state changes.
  const autosaveRef = useRef<string>("");
  useEffect(() => {
    if (!game || !gameProfileId) return;
    const key = `${gameProfileId}:${JSON.stringify(game)}`;
    if (autosaveRef.current === key) return;
    const timer = window.setTimeout(() => {
      autosaveRef.current = key;
      saveMutation.mutate({ profileId: gameProfileId, slot: 0, state: game });
    }, 500);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game, gameProfileId]);

  // Toda troca de tela principal começa no topo da página: sem isto, a
  // posição de rolagem da tela anterior era preservada (ex.: o Codex abria
  // no meio, na seção de conquistas). Quem rola de verdade é o contêiner
  // fixo do shell ([data-generated-space-root], overflow: auto) — a janela
  // em si não rola — então o scrollTo vai nele (janela como reserva).
  // "auto" = salto instantâneo, sem animação de rolagem.
  useEffect(() => {
    const scroller = document.querySelector("[data-generated-space-root]");
    scroller?.scrollTo({ top: 0, left: 0, behavior: "auto" });
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [screen]);

  const switchProfile = useCallback(
    (profileId: number, showWelcome: boolean) => {
      setLocalActiveProfileId(profileId);
      setLocalCodex([]);
      setLocalEndings([]);
      setLocalAchievements([]);
      setLocalPlaces([]);
      setLocalReadNodes([]);
      setLocalVisitedNodes([]);
      setDifficultyOverride(null);
      setGame(null);
      setGameProfileId(null);
      setOverlay(null);
      setPendingRecap(null);
      setScreen("menu");
      if (showWelcome) setWelcomeProfileId(profileId);
      invalidate();
    },
    [invalidate],
  );

  const startNewGame = (
    playerName: string,
    chapter: ChapterNumber = 1,
    opts?: { ngPlus?: boolean },
  ) => {
    if (!activeProfile) return;
    if (chapter > unlockedChapter) {
      showToast(
        `Capítulo ${CHAPTER_ROMAN[chapter]} bloqueado: conclua o Capítulo ${CHAPTER_ROMAN[(chapter - 1) as ChapterNumber]} neste perfil para desbloquear.`,
      );
      return;
    }
    const startNodeId = CHAPTER_START_NODES[chapter];
    const startNode = NODES[startNodeId];
    if (!startNode) return;
    const base: GameState = {
      playerName: playerName.trim() || activeProfile.displayName,
      nodeId: startNodeId,
      lucidity: 100,
      knowledge: 0,
      fatigue: 22,
      sleepDebt: 0,
      clockMinutes: 17 * 60 + 40,
      day: 1,
      clues: [],
      items: [],
      flags: initialSleepFlags(480),
      history: [startNodeId],
      locationLabel: startNode.location,
      reputation: { pescadores: 0, arquivo: 0, culto: 0 },
      returnNodeId: null,
    };
    const presets: Partial<Record<ChapterNumber, Partial<GameState>>> = {
      2: {
        lucidity: 92, knowledge: 2, fatigue: 28, clockMinutes: 18 * 60 + 20,
        clues: ["carta"], items: ["lanterna"], flags: ["cap2_started", ...initialSleepFlags(540)],
      },
      3: {
        lucidity: 90, knowledge: 5, fatigue: 26, clockMinutes: 17 * 60 + 10,
        clues: ["carta", "ruas_submersas"],
        items: ["lanterna", "amuleto", "sal_grosso", "vela"],
        flags: ["cap3_started", ...initialSleepFlags(510)],
      },
      4: {
        lucidity: 88, knowledge: 7, fatigue: 26, clockMinutes: 17 * 60 + 20,
        clues: ["carta", "ruas_submersas", "indice_nomes"],
        items: ["lanterna", "amuleto", "sal_grosso", "vela", "chave_arquivo"],
        flags: ["cap4_started", ...initialSleepFlags(510)],
      },
      5: {
        lucidity: 88, knowledge: 10, fatigue: 26, clockMinutes: 6 * 60 + 10,
        clues: ["carta", "ruas_submersas", "indice_nomes", "mare_que_nao_baixa", "carta_de_volta"],
        items: ["lanterna", "amuleto", "sal_grosso", "vela", "chave_arquivo", "chave_caverna"],
        flags: ["cap5_started", ...initialSleepFlags(120)],
      },
      6: {
        lucidity: 86, knowledge: 14, fatigue: 28, clockMinutes: 18 * 60 + 20,
        clues: ["carta", "ruas_submersas", "indice_nomes", "mare_parada", "quatro_ancoras", "intervalo_333"],
        items: [
          "lanterna", "amuleto", "sal_grosso", "vela", "chave_arquivo",
          "chave_caverna", "chave_mecanismo", "engrenagem_sal",
          "pagina_em_branco", "tinta_mare", "cera_ouvidos",
        ],
        flags: ["cap6_started", ...initialSleepFlags(600)],
      },
      7: {
        lucidity: 90, knowledge: 16, fatigue: 18, clockMinutes: 7 * 60 + 30,
        clues: ["carta", "ruas_submersas", "indice_nomes", "mare_parada", "quatro_ancoras", "intervalo_333", "ceu_de_olhos"],
        items: [
          "lanterna", "amuleto", "sal_grosso", "vela", "chave_arquivo",
          "chave_caverna", "chave_mecanismo", "engrenagem_sal",
          "pagina_em_branco", "tinta_mare", "cera_ouvidos",
        ],
        flags: ["cap7_started", ...initialSleepFlags(90)],
      },
    };
    let initial: GameState = { ...base, ...(presets[chapter] ?? {}) };
    // v9.0: quem já recompôs o diário de Tobias (Codex do perfil) carrega a
    // flag na partida nova — a Página XII pode ser cumprida no Capítulo VII.
    if (
      chapter === 7 &&
      DIARY_PAGES.every((page) => codexUnlocked.includes(page.codexId)) &&
      !initial.flags.includes("paginas_todas")
    ) {
      initial = { ...initial, flags: [...initial.flags, "paginas_todas"] };
    }
    if (opts?.ngPlus || (activeProfile.ngPlus > 0 && chapter === 1)) {
      initial = {
        ...initial,
        flags: [...new Set([...initial.flags, "ng_plus"])],
      };
    }
    initial = applyEffects(initial, startNode.onEnter);
    autosaveRef.current = "";
    setGame(initial);
    setGameProfileId(activeProfile.id);
    setOverlay(null);
    setWelcomeProfileId(null);
    setScreen("game");
    const startPlace = placeEntryFor(startNodeId, initial);
    recordUnlocks(
      startNode.onEnter?.codex ? [startNode.onEnter.codex] : [],
      [],
      startNode.onEnter?.achievement ? [startNode.onEnter.achievement] : [],
      startPlace ? [startPlace] : [],
      [],
      [startNodeId],
    );
    const chapterInfo = CHAPTERS.find((c) => c.id === `cap${chapter}`);
    showToast(
      `${chapterInfo?.numeral ?? `Capítulo ${CHAPTER_ROMAN[chapter]}`}${chapterInfo ? ` — ${chapterInfo.title}` : ""} • Dia 1, ${formatClock(initial.clockMinutes)} (${periodLabel(initial.clockMinutes)})`,
    );
  };

  /**
   * Continua do final de um capítulo para o seguinte, mantendo o estado.
   * Só funciona a partir de um final do capítulo anterior — é esse final
   * registrado no perfil que desbloqueia o capítulo seguinte.
   */
  const startChapterFromEnding = (chapter: ChapterNumber, source?: GameState) => {
    const from = source ?? game;
    if (!from || !activeProfile || chapter < 2) return;
    const endingId = NODES[from.nodeId]?.ending?.id;
    if (endingChapter(endingId) !== chapter - 1) {
      showToast(
        `Capítulo ${CHAPTER_ROMAN[chapter]} bloqueado: conclua o Capítulo ${CHAPTER_ROMAN[(chapter - 1) as ChapterNumber]} neste perfil para desbloquear.`,
      );
      return;
    }
    const startNodeId = CHAPTER_START_NODES[chapter];
    const startNode = NODES[startNodeId];
    if (!startNode) return;
    const clockByChapter: Record<number, number> = {
      2: 18 * 60 + 20,
      3: 17 * 60 + 10,
      4: 17 * 60 + 20,
      5: 6 * 60 + 10,
      6: 18 * 60 + 20,
      7: 7 * 60 + 30,
    };
    const achievementByChapter: Record<number, string> = {
      2: "cidade-submersa",
      3: "arquivo-dos-nomes",
      4: "mare-alta",
      5: "mare-parada",
      6: "olho-nao-pisca",
      7: "mare-baixa",
    };
    let next: GameState = {
      ...from,
      nodeId: startNodeId,
      locationLabel: startNode.location,
      day: from.day + 1,
      clockMinutes: clockByChapter[chapter] ?? 17 * 60 + 20,
      fatigue: chapter === 2 ? 30 : chapter === 7 ? 18 : 28,
      lucidity: clamp(from.lucidity + 20, 0, 100),
      sleepDebt: Math.floor(from.sleepDebt / 2),
      flags: [
        ...new Set([
          ...from.flags.filter(
            (flag) =>
              !flag.startsWith("sono_") && !flag.startsWith("loucura_"),
          ),
          ...(endingId ? [`cap${chapter - 1}_${endingId}`] : []),
          `cap${chapter}_started`,
          ...initialSleepFlags(
            chapter === 5
              ? 120
              : chapter === 6
                ? 600
                : chapter === 7
                  ? 90
                  : chapter === 2
                    ? 540
                    : 510,
          ),
        ]),
      ],
      history: [...from.history, startNodeId].slice(-300),
      returnNodeId: null,
    };
    next = applyEffects(next, startNode.onEnter);
    // v9.0: diário recomposto em partidas anteriores vale no epílogo.
    if (
      chapter === 7 &&
      DIARY_PAGES.every((page) => codexUnlocked.includes(page.codexId)) &&
      !next.flags.includes("paginas_todas")
    ) {
      next = { ...next, flags: [...next.flags, "paginas_todas"] };
    }
    autosaveRef.current = "";
    setGame(next);
    setGameProfileId(activeProfile.id);
    setOverlay(null);
    setWelcomeProfileId(null);
    setScreen("game");
    const startPlace = placeEntryFor(startNodeId, next);
    recordUnlocks(
      startNode.onEnter?.codex ? [startNode.onEnter.codex] : [],
      [],
      [achievementByChapter[chapter] ?? ""].filter(Boolean),
      startPlace ? [startPlace] : [],
    );
    const chapterInfo = CHAPTERS.find((c) => c.id === `cap${chapter}`);
    showToast(
      `${chapterInfo?.numeral ?? `Capítulo ${CHAPTER_ROMAN[chapter]}`}${chapterInfo ? ` — ${chapterInfo.title}` : ""} • Dia ${next.day}, ${formatClock(next.clockMinutes)} (${periodLabel(next.clockMinutes)}). Seu progresso foi mantido.`,
    );
  };

  const startNewGamePlus = async () => {
    if (!activeProfile || ngPlusBusy.current) return;
    if (!completedChapters.includes(6)) {
      showToast("New Game+ libera depois de concluir o Capítulo VI neste perfil.");
      return;
    }
    ngPlusBusy.current = true;
    try {
      const result = await api.startNewGamePlus({ profileId: activeProfile.id });
      invalidate();
      setOverlay(null);
      showToast(
        `New Game+ ${result.ngPlus} iniciado: Codex, álbum, conquistas, galeria e desbloqueios mantidos; a história recomeça.`,
      );
      startNewGame(autosave?.playerName ?? activeProfile.displayName, 1, {
        ngPlus: true,
      });
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Não foi possível iniciar o New Game+.",
      );
    } finally {
      ngPlusBusy.current = false;
    }
  };

  const requestContinue = (row: SaveRow) => {
    setWelcomeProfileId(null);
    setPendingRecap(row);
    setOverlay("recap");
  };

  const loadSave = (row: SaveRow) => {
    if (!activeProfile) return;
    if (!NODES[row.nodeId]) {
      showToast("Este save é de uma versão antiga da história e não pode ser aberto.");
      return;
    }
    autosaveRef.current = "";
    let loaded: GameState = gameStateFromSave(row, activeProfile.displayName);
    // Compatibilidade: save antigo sem contador de vigília ganha estimativa
    // conservadora; save já em dívida extrema recebe aviso e uma janela real
    // para dormir — o final de loucura nunca dispara só por abrir o save.
    const legacy = !row.flags.some((f) => f.startsWith("sono_acordado_"));
    const loadedSleep = sleepState(loaded);
    let graceNote = "";
    if (legacy) {
      loaded = withSleepState(loaded, {
        awakeMinutes: loadedSleep.awakeMinutes,
      });
    }
    const extreme =
      loadedSleep.awakeMinutes >= 96 * 60 ||
      row.sleepDebt >= 85 ||
      row.fatigue >= 98;
    if (
      extreme &&
      !loaded.flags.includes("sono_legado_graca_usada") &&
      loadedSleep.graceAwakeLimit === 0 &&
      NODES[row.nodeId]?.ending?.id !== MADNESS_ENDING_ID
    ) {
      loaded = withSleepState(loaded, {
        graceAwakeLimit: loadedSleep.awakeMinutes + 24 * 60,
      });
      loaded = {
        ...loaded,
        flags: [...loaded.flags, "sono_legado_graca_usada"],
      };
      graceNote =
        " Aviso: sua dívida de sono está extrema — durma assim que puder. Você tem uma janela de segurança antes de qualquer colapso.";
    }
    setGame(loaded);
    setGameProfileId(activeProfile.id);
    setOverlay(null);
    setWelcomeProfileId(null);
    setScreen("game");
    showToast(
      `Continuando em ${row.locationLabel} • Dia ${row.day}, ${formatClock(row.clockMinutes)} • acordado há ${formatAwake(sleepState(loaded).awakeMinutes)}.${graceNote}`,
    );
  };

  const transitionTo = useCallback(
    (
      from: GameState,
      choice: Choice | null,
      nextId: string,
      opts?: { returnNodeId?: string; cafe?: boolean },
    ) => {
      if (choice?.sleep) {
        const lock = sleepLock(choice, from, difficulty);
        if (lock) {
          showToast(lock);
          return;
        }
      }
      const choiceEffects = choice?.effects;
      let next = applyEffects(from, choiceEffects);
      const notes = [...effectNotes(choiceEffects)];
      const codexIds: string[] = choiceEffects?.codex ? [choiceEffects.codex] : [];
      const achievementIds: string[] = choiceEffects?.achievement
        ? [choiceEffects.achievement]
        : [];

      let destinationId =
        nextId === "__return__" ? (from.returnNodeId ?? "farol_base") : nextId;
      let returnNodeId: string | null = opts?.returnNodeId ?? null;
      const destinationNode = NODES[destinationId];
      if (!destinationNode) return;

      const sleepBefore = sleepState(from);
      const levelBefore = hallucinationLevel(from, difficulty);
      let slept = false;
      let actionMinutes = 0;
      let actionNote: string | null = null;
      let madness = false;

      const triggerMadness = (originNode: StoryNode) => {
        madness = true;
        const originChapter = chapterOfNodeId(
          INTERLUDE_NODES.has(from.nodeId) && from.returnNodeId
            ? from.returnNodeId
            : from.nodeId,
        );
        const scene = originNode.scene;
        const origin =
          scene === "farol" || scene === "lente" || scene === "mecanismo"
            ? "farol"
            : scene === "cidade" || scene === "casa" || scene === "rua-final"
              ? "cidade"
              : scene === "arquivo" || scene === "nomes"
                ? "arquivo"
                : scene === "pensao"
                  ? "pensao"
                  : scene === "praia" ||
                      scene === "barco" ||
                      scene === "mare-alta" ||
                      scene === "mare-parada" ||
                      scene === "abismo" ||
                      scene === "olho-final" ||
                      scene === "caverna"
                    ? "mar"
                    : "vila";
        next = {
          ...next,
          flags: [
            ...next.flags.filter((f) => !f.startsWith("loucura_")),
            `loucura_cap_${originChapter}`,
            `loucura_origem_${origin}`,
          ],
        };
        returnNodeId = null;
        destinationId = "vigilia_colapso_1";
        notes.push(
          "120 horas acordado: a vigília virou morada. Final especial de loucura — sem concluir o capítulo.",
        );
      };

      if (choice?.sleep) {
        slept = true;
        const { hours, quality, place } = choice.sleep;
        const kind = sleepKind(hours);
        actionMinutes = hours * 60;
        const advanced = advanceClock(next, hours * 60, true, difficulty);
        next = applySleep(advanced.state, hours, quality, difficulty);
        const wakeAbs = absMinutes(next);
        const dangerousCount =
          quality === "perigoso"
            ? sleepBefore.dangerousCount + 1
            : quality === "seguro" && kind === "completo"
              ? 0
              : sleepBefore.dangerousCount;
        if (quality === "perigoso" && dangerousCount >= 2) {
          next = {
            ...next,
            lucidity: clamp(next.lucidity - 3, 0, 100),
          };
          notes.push(
            "Dormir em lugar perigoso de novo cobrou clareza — a vila já comenta.",
          );
        }
        next = withSleepState(
          next,
          {
            awakeMinutes:
              kind === "cochilo"
                ? Math.max(180, sleepBefore.awakeMinutes - 360)
                : 0,
            fullFreeAt:
              kind === "completo"
                ? wakeAbs + Math.round(12 * 60 * diffParams(difficulty).cooldownScale)
                : kind === "curto"
                  ? wakeAbs + Math.round(6 * 60 * diffParams(difficulty).cooldownScale)
                  : sleepBefore.fullFreeAt,
            shortFreeAt:
              kind === "cochilo"
                ? sleepBefore.shortFreeAt
                : wakeAbs + Math.round(8 * 60 * diffParams(difficulty).cooldownScale),
            napFreeAt:
              kind === "cochilo"
                ? wakeAbs + Math.round(18 * 60 * diffParams(difficulty).cooldownScale)
                : wakeAbs +
                  Math.round(
                    (kind === "completo" ? 6 * 60 : 8 * 60) *
                      diffParams(difficulty).cooldownScale,
                  ),
            cafeCount: kind === "cochilo" ? sleepBefore.cafeCount : 0,
            cafeLastAt:
              kind === "cochilo" ? sleepBefore.cafeLastAt : -9999,
            dangerousCount,
            graceAwakeLimit: 0,
            groggyUntil: kind === "cochilo" ? wakeAbs + 120 : 0,
          },
          { clearWarnings: kind !== "cochilo" },
        );
        notes.push(
          `${kind === "cochilo" ? "Cochilo" : "Sono"} de ${hours}h: ${place} • acordou Dia ${next.day}, ${formatClock(next.clockMinutes)} (${periodLabel(next.clockMinutes)}, ${tideLabel(next.clockMinutes)}) • cansaço ${next.fatigue} • dívida de sono ${next.sleepDebt}`,
        );
        if (kind === "cochilo") {
          notes.push(
            "Ressaca do cochilo: recuperação parcial, cabeça pesada por umas 2h — e a vigília continua contando.",
          );
        }
        if (sleepBefore.awakeMinutes >= 72 * 60 && kind !== "cochilo") {
          notes.push(
            "Você dormiu depois de dias acordado. A dívida não some numa noite só — mas a janela fechou um pouco.",
          );
        }
        const wakeHour = next.clockMinutes / 60;
        if (wakeHour >= 23 || wakeHour < 5) {
          notes.push(
            "Você acordou de madrugada: NPCs podem ter recolhido e a maré já mudou.",
          );
        }
        if (quality !== "seguro") {
          achievementIds.push("sono-perigoso");
          if (!next.flags.includes("mem_dormiu_rua")) {
            next = { ...next, flags: [...next.flags, "mem_dormiu_rua"] };
            notes.push("A vila vai lembrar disso.");
          }
        }
        const eventId = rollSleepEvent(next, quality, dangerousCount, difficulty);
        const dreamId = eventId ? null : rollDream(next, quality);
        if (eventId) {
          returnNodeId = destinationId;
          destinationId = eventId;
          notes.push("Algo aconteceu enquanto você dormia…");
        } else if (dreamId) {
          returnNodeId = destinationId;
          destinationId = dreamId;
        }
      } else {
        // Duração própria da ação (escolha) ou da cena de destino (continuar).
        const effective = choice
          ? effectiveChoiceMinutes(choice, from)
          : { minutes: sceneMinutes(nextId), note: null };
        actionMinutes = effective.minutes;
        actionNote = effective.note;
        const advanced = advanceClock(next, actionMinutes, false, difficulty);
        next = advanced.state;
        if (advanced.crossedMidnight) achievementIds.push("noite-inteira");

        const awakeAfter = sleepBefore.awakeMinutes + actionMinutes;
        // Dívida de sono cresce com o estágio da vigília; café/vigília já
        // somaram a sua parte nos efeitos. Nada aqui apaga dívida.
        const debtRate =
          (awakeAfter >= 72 * 60
            ? 3
            : awakeAfter >= 48 * 60
              ? 2.5
              : awakeAfter >= 24 * 60
                ? 1.5
                : awakeAfter >= 16 * 60
                  ? 0.75
                  : 0) * diffParams(difficulty).debtRate;
        next = {
          ...next,
          sleepDebt: clamp(
            next.sleepDebt + (actionMinutes / 60) * debtRate,
            0,
            100,
          ),
          lucidity:
            awakeAfter >= 72 * 60
              ? clamp(
                  next.lucidity -
                    Math.round(
                      Math.floor(actionMinutes / 180) *
                        (awakeAfter >= 96 * 60 ? 2 : 1) *
                        diffParams(difficulty).lucidityDrain,
                    ),
                  0,
                  100,
                )
              : next.lucidity,
        };
        next = withSleepState(next, {
          awakeMinutes: awakeAfter,
          cafeCount: opts?.cafe
            ? sleepBefore.cafeCount + 1
            : sleepBefore.cafeCount,
          cafeLastAt: opts?.cafe ? absMinutes(next) : sleepBefore.cafeLastAt,
        });

        // Avisos legíveis ao cruzar cada estágio (72h, 96h e 108h em especial).
        const warnings: { hours: number; text: string }[] = [
          {
            hours: 24,
            text: "24h acordado: sussurros leves. Dormir ainda resolve fácil.",
          },
          {
            hours: 48,
            text: "48h acordado: figuras na borda da visão — e a vila percebeu. Moradores desconfiam de quem não dorme.",
          },
          {
            hours: 72,
            text: "AVISO — 72h acordado: alucinações graves e microssonos a caminho. Durma para se recuperar; faltam 48h para o colapso total.",
          },
          {
            hours: 96,
            text: "AVISO GRAVE — 96h acordado: colapso iminente. Dormir ainda salva. Aos 120h (5 dias), você se perde na própria loucura.",
          },
          {
            hours: 108,
            text: "ÚLTIMO AVISO — 108h acordado: faltam 12h para as 120h. Durma agora ou aceite o final de loucura.",
          },
        ];
        for (const warning of warnings) {
          const threshold = warning.hours * 60;
          const flag = `sono_aviso_${warning.hours}`;
          if (
            sleepBefore.awakeMinutes < threshold &&
            awakeAfter >= threshold &&
            !next.flags.includes(flag)
          ) {
            next = { ...next, flags: [...next.flags, flag] };
            notes.push(warning.text);
            if (warning.hours === 48) {
              next = {
                ...next,
                reputation: {
                  ...next.reputation,
                  arquivo: clamp(next.reputation.arquivo - 1, -5, 5),
                },
                flags: next.flags.includes("mem_vigilia_longa")
                  ? next.flags
                  : [...next.flags, "mem_vigilia_longa"],
              };
              notes.push("-1 com Arquivo da vila (desconfiança da vigília)");
            }
          }
        }

        // Final especial aos 120h contínuas (respeitando a janela de
        // segurança de save antigo em dívida extrema).
        const inGrace =
          sleepBefore.graceAwakeLimit > 0 &&
          awakeAfter <= sleepBefore.graceAwakeLimit;
        const inMadnessSequence =
          from.nodeId.startsWith("vigilia_colapso_") ||
          destinationId.startsWith("vigilia_colapso_") ||
          destinationId === "final_loucura_vigilia";
        if (awakeAfter >= 120 * 60 && !inGrace && !inMadnessSequence) {
          triggerMadness(destinationNode);
        } else if (awakeAfter >= 120 * 60 && inGrace) {
          notes.push(
            "Janela de segurança do save antigo: durma agora — continuar acordado depois dela dispara o colapso.",
          );
        }
      }

      let destination = NODES[destinationId];
      if (!destination) return;

      // Interludes extremos: desmaio único no colapso, microssonos e
      // alucinações — nenhum deles zera a vigília nem apaga a dívida.
      if (
        !slept &&
        !madness &&
        !destination.ending &&
        !INTERLUDE_NODES.has(destinationId)
      ) {
        const sleepNow = sleepState(next);
        const nowAbs = absMinutes(next);
        if (
          sleepNow.awakeMinutes >= 96 * 60 &&
          next.fatigue >= 98 &&
          !next.flags.includes("sono_desmaio_feito")
        ) {
          const advanced = advanceClock(next, 180, true);
          next = {
            ...advanced.state,
            fatigue: 65,
            lucidity: clamp(next.lucidity - 5, 0, 100),
            sleepDebt: clamp(next.sleepDebt + 15, 0, 100),
            flags: [...next.flags, "sono_desmaio_feito"],
          };
          next = withSleepState(next, {
            awakeMinutes: Math.max(0, sleepNow.awakeMinutes - 12 * 60),
          });
          returnNodeId = destinationId;
          destinationId = "desmaio";
          destination = NODES[destinationId] ?? destination;
          notes.push(
            "Seu corpo apagou por 3h no pior lugar possível. Isso não foi sono: a vigília e a dívida continuam.",
          );
        } else if (
          sleepNow.awakeMinutes >= 72 * 60 &&
          nowAbs >= sleepNow.microFreeAt &&
          Math.random() < Math.min(0.5, 0.15 + actionMinutes / 360)
        ) {
          const advanced = advanceClock(next, 25, true);
          next = {
            ...advanced.state,
            fatigue: clamp(next.fatigue - 8, 0, 100),
            lucidity: clamp(next.lucidity - 4, 0, 100),
            sleepDebt: clamp(next.sleepDebt + 5, 0, 100),
          };
          next = withSleepState(next, {
            awakeMinutes: Math.max(0, sleepNow.awakeMinutes - 120),
            microFreeAt: absMinutes(next) + 6 * 60,
          });
          const losable = ["cafe", "vela", "sal_grosso", "moeda", "cera_ouvidos"];
          const lost = losable.find((item) => next.items.includes(item));
          if (lost && Math.random() < 0.25) {
            next = { ...next, items: next.items.filter((i) => i !== lost) };
            notes.push(
              `Microssono: você perdeu ${formatDuration(25)} — e ${ITEMS[lost] ?? lost} sumiu do bolso.`,
            );
          } else {
            notes.push("Microssono: 25 minutos sumiram sem recibo.");
          }
          returnNodeId = destinationId;
          destinationId = "microssono";
          destination = NODES[destinationId] ?? destination;
        } else {
          const levelAfter = hallucinationLevel(next, difficulty);
          const chance =
            sleepNow.awakeMinutes >= 72 * 60
              ? 0.45
              : levelAfter === 3
                ? 0.4
                : levelAfter === 2
                  ? 0.3
                  : 0;
          if (
            levelAfter >= 2 &&
            nowAbs >= sleepNow.hallucinationFreeAt &&
            (levelAfter > levelBefore || Math.random() < chance)
          ) {
            next = withSleepState(next, {
              hallucinationFreeAt: nowAbs + 3 * 60,
            });
            returnNodeId = destinationId;
            destinationId =
              levelAfter === 3 ? "alucinacao_grave" : "alucinacao_moderada";
            destination = NODES[destinationId] ?? destination;
          }
        }
      }

      // Efeitos de entrada só na primeira visita (evita farmar em loops).
      const firstVisit = !from.history.includes(destinationId);
      if (firstVisit && destination.onEnter) {
        next = applyEffects(next, destination.onEnter);
        notes.push(...effectNotes(destination.onEnter));
        if (destination.onEnter.codex) codexIds.push(destination.onEnter.codex);
        if (destination.onEnter.achievement) {
          achievementIds.push(destination.onEnter.achievement);
        }
      }

      // Colapso de clareza: em vigília extrema vira o final especial; fora
      // dela, o final da maré interior do Capítulo I, como antes.
      if (next.lucidity <= 0 && !destination.ending && !madness) {
        if (sleepState(next).awakeMinutes >= 96 * 60) {
          triggerMadness(destination);
          destination = NODES[destinationId] ?? destination;
        } else {
          const collapse = NODES["final_loucura"];
          if (collapse) {
            destinationId = "final_loucura";
            destination = collapse;
            returnNodeId = null;
          }
        }
      }
      if (destination.ending?.id === MADNESS_ENDING_ID) {
        achievementIds.push("cinco-dias-acordado");
      }

      next = {
        ...next,
        nodeId: destinationId,
        locationLabel: destination.location,
        history: [...next.history, destinationId].slice(-300),
        returnNodeId,
      };

      // Conquistas derivadas do estado.
      if (next.clues.length >= 1) achievementIds.push("primeira-pista");
      if (next.clues.length >= 6) achievementIds.push("colecionador");
      if (Object.values(next.reputation).some((v) => v >= 3)) {
        achievementIds.push("reputacao");
      }
      if (destination.ending) {
        const seen = new Set([...endingsSeen, destination.ending.id]);
        const chapter = endingChapter(destination.ending.id);
        if (chapter) {
          const firstOfChapter: Record<number, string> = {
            1: "primeiro-final",
            2: "final-cap2",
            3: "final-cap3",
            4: "final-cap4",
            5: "final-cap5",
            6: "final-cap6",
            7: "final-cap7",
          };
          const allOfChapter: Record<number, string> = {
            1: "todos-finais",
            2: "todos-finais-cap2",
            3: "todos-finais-cap3",
            4: "todos-finais-cap4",
            5: "todos-finais-cap5",
            6: "todos-finais-cap6",
            7: "final-cap7",
          };
          achievementIds.push(firstOfChapter[chapter] ?? "");
          if (CHAPTER_ENDING_IDS[chapter].every((id) => seen.has(id))) {
            achievementIds.push(allOfChapter[chapter] ?? "");
          }
          const alreadyCompleted = CHAPTER_ENDING_IDS[chapter].some((id) =>
            endingsSeen.includes(id),
          );
          if (chapter < 7 && !alreadyCompleted) {
            notes.push(
              `Capítulo ${CHAPTER_ROMAN[(chapter + 1) as ChapterNumber]} desbloqueado neste perfil`,
            );
          }
        }
      }
      const totalCodex = new Set([...codexUnlocked, ...codexIds]).size;
      if (totalCodex >= CODEX.length) achievementIds.push("codex-completo");

      // Álbum de lugares: registra a primeira visita com dia e hora.
      const place = placeForNode(destinationId);
      const placeEntry = placeEntryFor(destinationId, next);
      if (place && placeEntry && !visitedPlaces.has(place.id)) {
        notes.push(`Álbum: ${place.name}`);
        if (visitedPlaces.size + 1 >= 8) achievementIds.push("album-lugares");
      }

      // v9.0: diário de Tobias recomposto (as 12 páginas no Codex do
      // perfil) — libera a flag do epílogo, a conquista e o lugar secreto
      // do álbum, como a Página XII pede.
      let secretPlaceEntry: string | null = null;
      const allPagesFound = DIARY_PAGES.every(
        (page) =>
          codexUnlocked.includes(page.codexId) || codexIds.includes(page.codexId),
      );
      if (allPagesFound && !next.flags.includes("paginas_todas")) {
        next = { ...next, flags: [...next.flags, "paginas_todas"] };
      }
      if (allPagesFound && !visitedPlaces.has(SECRET_PLACE_ID)) {
        achievementIds.push("paginas-de-tobias");
        secretPlaceEntry = `${SECRET_PLACE_ID}|Dia ${next.day} • ${formatClock(next.clockMinutes)}`;
        notes.push(
          "Diário de Tobias recomposto: as 12 páginas! Álbum secreto: O Quarto de Tobias, no Farol",
        );
        if (visitedPlaces.size + 1 >= 8) achievementIds.push("album-lugares");
      }
      if (!slept && actionMinutes > 0) {
        notes.push(
          `Ação: ${formatDuration(actionMinutes)}${actionNote ? ` (${actionNote})` : ""} • Relógio: Dia ${next.day}, ${formatClock(next.clockMinutes)} (${periodLabel(next.clockMinutes)}) • acordado há ${formatAwake(sleepState(next).awakeMinutes)}`,
        );
      }
      setGame(next);
      const freshAchievements =
        recordUnlocks(
          codexIds,
          destination.ending ? [destination.ending.id] : [],
          achievementIds,
          [
            ...(placeEntry ? [placeEntry] : []),
            ...(secretPlaceEntry ? [secretPlaceEntry] : []),
          ],
          [from.nodeId],
          [destinationId],
        ) ?? [];

      const strainTotal =
        (choiceEffects?.strain ?? 0) +
        (firstVisit ? (destination.onEnter?.strain ?? 0) : 0);
      if (strainTotal > 0 && settings.effects && !settings.reduceMotion) {
        setShake(true);
        window.setTimeout(() => setShake(false), 450);
      }
      const achievementNotes = freshAchievements
        .map((id) => ACHIEVEMENTS.find((a) => a.id === id))
        .filter(Boolean)
        .map((a) => `Conquista: ${a?.title}`);
      const uniqueNotes = [...new Set([...notes, ...achievementNotes])];
      if (uniqueNotes.length) showToast(uniqueNotes.join("  •  "));
    },
    [
      recordUnlocks,
      settings.effects,
      settings.reduceMotion,
      showToast,
      endingsSeen,
      codexUnlocked,
      visitedPlaces,
      difficulty,
    ],
  );

  const goSettings = (from: Screen) => {
    setSettingsReturn(from);
    setOverlay(null);
    setScreen("settings");
  };

  const openNewGame = (chapter: ChapterNumber = 1) => {
    if (!activeProfile) {
      showToast("Crie seu perfil de jogador para começar — leva dez segundos.");
      setOverlay(null);
      setScreen("profiles");
      return;
    }
    if (chapter > unlockedChapter) {
      showToast(
        `Capítulo ${CHAPTER_ROMAN[chapter]} bloqueado: conclua o Capítulo ${CHAPTER_ROMAN[(chapter - 1) as ChapterNumber]} neste perfil para desbloquear.`,
      );
      return;
    }
    setPendingChapter(chapter);
    setNameDraft(activeProfile?.displayName ?? "");
    setOverlay("name");
  };

  const performRitual = (ritual: Ritual) => {
    if (!game) return;
    const dailyFlag =
      ritual.repeat === "dia" ? `ritual_${ritual.id}_dia_${game.day}` : null;
    const sleep = sleepState(game);
    let effects = { ...ritual.effects };
    if (ritual.id === "cafe-forte") {
      // Retorno decrescente + dívida maior: café empurra, nunca apaga.
      // História: rende mais e cobra menos. Abismo: o contrário.
      const relief = Math.round(
        ([28, 18, 10][sleep.cafeCount] ?? 5) *
          diffParams(difficulty).coffeeRelief,
      );
      effects = {
        ...effects,
        fatigue: -relief,
        strain: 2 + sleep.cafeCount * 2,
        sleepDebt: Math.round(
          (6 + sleep.cafeCount * 4) * diffParams(difficulty).coffeeDebt,
        ),
      };
    }
    if (ritual.id === "selo-menor") {
      const base = sleep.awakeMinutes >= 48 * 60 ? -6 : -12;
      effects = {
        ...effects,
        strain: Math.round(base * diffParams(difficulty).ritualRestore),
      };
    }
    const choice: Choice = {
      label: ritual.name,
      minutes: ritual.minutes,
      next: ritual.nodeId,
      effects: {
        ...effects,
        removeItems: ritual.consumesItems,
        flag: dailyFlag ?? ritual.effects.flag,
      },
    };
    setOverlay(null);
    transitionTo(game, choice, ritual.nodeId, {
      returnNodeId: game.nodeId,
      cafe: ritual.id === "cafe-forte",
    });
  };

  // Sem perfis (ex.: apagou o último save/perfil), nenhuma tela é forçada:
  // o menu e a navegação continuam funcionais e JOGAR leva à criação.
  // Antes, effectiveScreen travava em "profiles" e os botões do topo
  // pareciam mortos — o jogador ficava preso no menu de criação.
  const effectiveScreen: Screen = screen;
  const welcomeProfile =
    profiles.find((p) => p.id === welcomeProfileId) ?? null;

  const topBar = (
    <header className="sticky top-0 z-40 border-b border-[#463714] bg-[#091428] pt-safe">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-1.5 px-3 sm:gap-3 sm:px-4">
        <button
          type="button"
          aria-label="Ir para o menu principal"
          onClick={() => {
            setOverlay(null);
            setScreen("menu");
          }}
          className="flex shrink-0 items-center gap-2 text-left"
        >
          <span className="block h-11 w-11 shrink-0 overflow-hidden border border-[#c8aa6e] bg-[#e8dcc0] shadow-[0_0_14px_rgba(200,170,110,0.35)] sm:h-12 sm:w-12">
            <img
              src={emblemaFarol}
              alt="Emblema em nanquim preto sobre papel envelhecido: Farol de Pedra Negra sob uma lua grande, cercado por tentáculos e ondas"
              className="h-full w-full object-cover"
              style={{ transform: "scale(1.16) translateY(2.5%)" }}
            />
          </span>
          <span className="hidden leading-tight min-[420px]:block">
            <span className="font-display block text-[13px] font-bold tracking-[0.18em] text-[#f0e6d2]">
              CRÔNICAS DO ABISMO
            </span>
            <span className="block text-[10px] tracking-[0.28em] text-[#a09b8c]">
              TERROR CÓSMICO
            </span>
          </span>
        </button>

        <nav aria-label="Menu do jogo" className="mx-auto flex items-center gap-1 sm:gap-2">
          {(
            [
              { id: "menu", label: "Início", icon: Home },
              { id: "chapters", label: "Capítulos", icon: MapIcon },
              { id: "album", label: "Álbum", icon: Images },
              { id: "codex", label: "Codex", icon: BookOpen },
              { id: "profiles", label: "Jogadores", icon: Users },
              { id: "settings", label: "Config.", icon: SettingsIcon },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              data-active={effectiveScreen === tab.id}
              aria-label={tab.id === "settings" ? "Configurações" : tab.label}
              onClick={() =>
                tab.id === "settings"
                  ? goSettings(screen === "game" ? "game" : "menu")
                  : setScreen(tab.id)
              }
              className={`nav-tab flex h-11 min-w-10 items-center justify-center gap-1.5 px-1.5 font-display text-[11px] font-bold tracking-[0.14em] sm:min-w-11 sm:px-3 sm:text-xs ${
                effectiveScreen === tab.id
                  ? "text-[#f0e6d2]"
                  : "text-[#a09b8c] hover:text-[#c8aa6e]"
              }`}
            >
              <tab.icon className="h-4 w-4" aria-hidden />
              <span className="hidden min-[640px]:inline">{tab.label.toUpperCase()}</span>
            </button>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setScreen("profiles")}
          aria-label={
            activeProfile
              ? `Jogador atual: ${activeProfile.displayName}. Trocar de jogador`
              : "Criar perfil de jogador"
          }
          className="flex h-11 shrink-0 items-center gap-2 border border-[#463714] bg-[#0e1a2e] pl-1 pr-2.5 hover:border-[#c8aa6e]"
        >
          <span className="font-display flex h-8 w-8 items-center justify-center rounded-full border border-[#c8aa6e] bg-[#16263f] text-sm font-black text-[#c8aa6e]">
            {activeProfile ? (
              activeProfile.displayName.slice(0, 1).toUpperCase()
            ) : (
              <Moon className="h-4 w-4" aria-hidden />
            )}
          </span>
          <span className="hidden leading-tight sm:block">
            <span className="block max-w-[140px] truncate text-xs font-semibold text-[#f0e6d2]">
              {activeProfile?.displayName ?? "Novo jogador"}
            </span>
            <span className="block text-[10px] tracking-wider text-[#0ac8b9]">
              NÍVEL {1 + endingsSeen.length} • {codexUnlocked.length}/{CODEX.length} CODEX
            </span>
          </span>
        </button>
      </div>
    </header>
  );

  return (
    <div
      className={`min-screen-h bg-[#050d1a] text-[#f0e6d2] ${
        settings.reduceMotion ? "reduce-motion" : ""
      } ${settings.highContrast ? "high-contrast" : ""} ${
        settings.readableFont ? "readable-font" : ""
      }`}
    >
      {effectiveScreen !== "game" && topBar}

      {stateQuery.isError && effectiveScreen !== "game" && (
        <div
          role="alert"
          className="mx-auto mt-4 flex max-w-3xl flex-wrap items-center gap-3 border border-[#7a2a1e] bg-[#1a0d14] px-4 py-3"
        >
          <p className="font-story min-w-0 flex-1 text-[16px] text-[#e0b4a8]">
            Não foi possível carregar perfis e saves agora. Nada foi apagado —
            tente de novo.
          </p>
          <button
            type="button"
            onClick={() => void stateQuery.refetch()}
            className="btn-gold font-display shrink-0 px-4 py-2.5 text-xs font-bold tracking-[0.18em]"
          >
            TENTAR DE NOVO
          </button>
        </div>
      )}

      {effectiveScreen === "menu" && (
        <MenuScreen
          profile={activeProfile}
          autosave={autosave}
          codexCount={codexUnlocked.length}
          endingsCount={endingsSeen.length}
          achievementsCount={achievementsUnlocked.length}
          placesCount={visitedPlaces.size}
          loading={stateQuery.isPending}
          difficulty={difficulty}
          muted={!settings.ambientSound || settings.muted}
          onToggleMute={toggleMute}
          onPlay={() => openNewGame(1)}
          onContinue={() => autosave && requestContinue(autosave)}
          onChapters={() => setScreen("chapters")}
          onAlbum={() => setScreen("album")}
          onCodex={() => setScreen("codex")}
          onContos={() => setScreen("contos")}
          onFinais={() => setScreen("finais")}
          onRotas={() => setScreen("rotas")}
          onNewGamePlus={
            completedChapters.includes(6)
              ? () => setOverlay("confirm-ngplus")
              : null
          }
          onLoad={() => {
            if (!activeProfile) {
              showToast("Crie seu perfil de jogador primeiro — os saves são de cada jogador.");
              setScreen("profiles");
              return;
            }
            setOverlay("load");
          }}
          onSettings={() => goSettings("menu")}
          onCredits={() => setScreen("credits")}
          onProfiles={() => setScreen("profiles")}
        />
      )}

      {effectiveScreen === "chapters" && (
        <ChaptersScreen
          endingsCount={endingsSeen.length}
          profileName={activeProfile?.displayName ?? null}
          unlockedChapter={unlockedChapter}
          completedChapters={completedChapters}
          onPlayChapter={(chapter) => openNewGame(chapter)}
          onContinue={() => autosave && requestContinue(autosave)}
          onNewGamePlus={
            completedChapters.includes(6)
              ? () => setOverlay("confirm-ngplus")
              : null
          }
          hasAutosave={!!autosave}
          continueFromEndingChapter={(() => {
            const chapter = autosave
              ? endingChapter(NODES[autosave.nodeId]?.ending?.id)
              : null;
            return chapter && chapter < 7
              ? ((chapter + 1) as ChapterNumber)
              : null;
          })()}
          onContinueFromEnding={(chapter) => {
            if (!autosave) return;
            startChapterFromEnding(
              chapter,
              gameStateFromSave(autosave, activeProfile?.displayName ?? "jogador"),
            );
          }}
        />
      )}

      {effectiveScreen === "album" && (
        <AlbumScreen
          visited={visitedPlaces}
          profileName={activeProfile?.displayName ?? null}
        />
      )}

      {effectiveScreen === "codex" && (
        <CodexScreen unlocked={codexUnlocked} achievements={achievementsUnlocked} />
      )}

      {effectiveScreen === "contos" && (
        <TalesScreen
          visitedNodes={visitedNodes}
          codexUnlocked={codexUnlocked}
          profileName={activeProfile?.displayName ?? null}
          onTaleRead={(tale) => {
            const isNew = !codexUnlocked.includes(tale.codexId);
            recordUnlocks([tale.codexId], [], [], [], [], []);
            const allRead = NPC_TALES.every(
              (t) =>
                t.id === tale.id || codexUnlocked.includes(t.codexId),
            );
            if (allRead) {
              recordUnlocks([], [], ["contos-da-vila"], [], [], []);
            }
            if (isNew) {
              showToast(`Conto registrado no Codex: ${tale.title}`);
            }
          }}
        />
      )}

      {effectiveScreen === "finais" && (
        <EndingsGalleryScreen
          endings={endingsSeen}
          endingsMeta={activeProfile?.endingsMeta ?? {}}
          profileName={activeProfile?.displayName ?? null}
          unlockedChapter={unlockedChapter}
        />
      )}

      {effectiveScreen === "rotas" && (
        <RouteMapScreen
          visited={visitedNodes}
          profileName={activeProfile?.displayName ?? null}
          unlockedChapter={unlockedChapter}
        />
      )}

      {effectiveScreen === "profiles" && (
        <ProfilesScreen
          profiles={profiles}
          activeProfileId={activeProfile?.id ?? null}
          loading={stateQuery.isPending}
          onSelect={(profileId) => switchProfile(profileId, true)}
          onCreated={(profileId) => switchProfile(profileId, true)}
          onDelete={(profile) => {
            setPendingDeleteProfile(profile);
            setOverlay("confirm-delete-profile");
          }}
          onBack={() => setScreen("menu")}
          invalidate={invalidate}
          showToast={showToast}
        />
      )}

      {effectiveScreen === "settings" && (
        <SettingsScreen
          settings={settings}
          difficulty={difficulty}
          onDifficultyChange={(next) => void changeDifficulty(next)}
          onChange={updateSettings}
          onBack={() => setScreen(settingsReturn === "game" && game ? "game" : "menu")}
          onReset={() => setOverlay("confirm-reset")}
          saves={saves}
          profileName={activeProfile?.displayName ?? "jogador"}
          onDeleteSave={(slot) =>
            activeProfile &&
            deleteSaveMutation.mutate({ profileId: activeProfile.id, slot })
          }
          hasProfile={!!activeProfile}
          onCreateProfile={() => setScreen("profiles")}
        />
      )}

      {effectiveScreen === "credits" && <CreditsScreen />}

      {effectiveScreen === "game" && game && (
        <GameScreen
          paused={overlay !== null}
          game={game}
          settings={settings}
          difficulty={difficulty}
          readNodes={readNodes}
          onReadNode={(nodeId) => recordUnlocks([], [], [], [], [nodeId], [nodeId])}
          muted={!settings.ambientSound || settings.muted}
          onToggleMute={toggleMute}
          onToggleImmersive={(next) =>
            updateSettings({ ...settings, immersiveScenes: next })
          }
          shake={shake}
          endingsCount={endingsSeen.length}
          onAdvance={(nextId) => transitionTo(game, null, nextId)}
          onChoose={(choice) => transitionTo(game, choice, choice.next)}
          onFalseChoice={() =>
            transitionTo(
              game,
              {
                label: "Responder à voz que chama seu nome",
                minutes: 5,
                next: "alucinacao_grave",
                effects: { flag: `voz_${game.nodeId}` },
              },
              "alucinacao_grave",
              { returnNodeId: game.nodeId },
            )
          }
          onPause={() => setOverlay("pause")}
          onInventory={() => setOverlay("inventory")}
          onBacklog={() => setOverlay("backlog")}
          onRestart={() => {
            const madnessChapter = flagNumber(game.flags, "loucura_cap_");
            openNewGame(
              (madnessChapter as ChapterNumber | null) ??
                endingChapter(NODES[game.nodeId]?.ending?.id) ??
                chapterOfNodeId(game.nodeId),
            );
          }}
          onLoad={() => setOverlay("load")}
          onContinueChapter={(chapter) => startChapterFromEnding(chapter)}
          onMenu={() => setScreen("menu")}
          onCodex={() => setScreen("codex")}
          onAlbum={() => setScreen("album")}
          onFinais={() => setScreen("finais")}
          onNewGamePlus={() => setOverlay("confirm-ngplus")}
        />
      )}

      {effectiveScreen === "game" && !game && (
        <main className="mx-auto max-w-xl px-4 py-16 text-center">
          <p className="font-story text-lg text-[#a09b8c]">
            Nenhuma partida em andamento.
          </p>
          <button
            type="button"
            onClick={() => setScreen("menu")}
            className="btn-gold font-display mt-6 px-6 py-3 text-sm font-bold tracking-[0.2em]"
          >
            VOLTAR AO MENU
          </button>
        </main>
      )}

      {effectiveScreen !== "game" && <GameFooter />}

      {welcomeProfile && (
        <WelcomeSplash
          profile={welcomeProfile}
          onContinue={() => {
            const save = welcomeProfile.saves.find((s) => s.slot === 0);
            if (save) requestContinue(save);
          }}
          onMenu={() => setWelcomeProfileId(null)}
        />
      )}

      {overlay === "name" && activeProfile && (
        <Modal
          title={
            pendingChapter === 1
              ? "Novo jogo"
              : `${CHAPTERS.find((c) => c.id === `cap${pendingChapter}`)?.numeral ?? ""} — ${CHAPTERS.find((c) => c.id === `cap${pendingChapter}`)?.title ?? ""}`
          }
          onClose={() => setOverlay(null)}
        >
          <p className="font-story text-[17px] leading-relaxed text-[#d8cfb8]">
            {pendingChapter === 7
              ? "A última noite passou, a maré baixou de verdade e Porto Cinzento acorda para o dia seguinte — que vai depender do seu final e do que a vila lembra de você. Como a maré baixa deve guardar o seu nome, "
              : pendingChapter === 6
              ? "A última noite caiu sobre Porto Cinzento e o céu inteiro pisca — menos uma estrela. Como a atenção deve guardar o seu nome, "
              : pendingChapter === 5
                ? "O mar parou como vidro, os relógios voltaram às 3h33 e a vila inteira se revelou uma só máquina. Como o mar parado deve sussurrar o seu nome, "
                : pendingChapter === 4
                  ? "A maré subiu e não baixou: as ruas viraram canais e a carta de Tobias voltou pelo mar. Como a maré deve sussurrar o seu nome, "
              : pendingChapter === 3
                ? "Sob o arquivo da vila há um registro de todos que a maré já chamou — e o seu nome entrou nele, com data e hora. Como o registro deve guardar o seu nome, "
                : pendingChapter === 2
                  ? "A maré recuou além do possível e a cidade antiga apareceu no fundo exposto. Como a maré deve sussurrar o seu nome, "
                  : "Você é o sobrinho de Tobias Vane, chamado a Porto Cinzento por uma carta úmida. Como a maré deve sussurrar o seu nome, "}
            {activeProfile.displayName}?
          </p>
          <label htmlFor="player-name" className="mt-5 block text-xs font-semibold tracking-[0.2em] text-[#c8aa6e]">
            NOME DO INVESTIGADOR
          </label>
          <input
            id="player-name"
            {...FIELDS.saveGame.state.playerName}
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            className="mt-2 w-full border border-[#785a28] bg-[#050d1a] px-4 py-3 font-story text-lg text-[#f0e6d2] outline-none focus:border-[#c8aa6e]"
            placeholder={activeProfile.displayName}
          />
          {autosave && (
            <p className="mt-3 flex items-start gap-2 text-sm text-[#e0b4a8]">
              <Shield className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              Começar um novo jogo substitui o progresso automático de{" "}
              {activeProfile.displayName} ({autosave.locationLabel}). Saves
              manuais e os outros jogadores são preservados.
            </p>
          )}
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => startNewGame(nameDraft, pendingChapter)}
              className="btn-play font-display flex-1 px-6 py-3.5 text-base font-black tracking-[0.25em]"
            >
              COMEÇAR
            </button>
            <button
              type="button"
              onClick={() => setOverlay(null)}
              className="btn-gold font-display px-5 py-3.5 text-sm font-bold tracking-[0.2em]"
            >
              VOLTAR
            </button>
          </div>
        </Modal>
      )}

      {overlay === "pause" && game && (
        <Modal title="Pausa" onClose={() => setOverlay(null)}>
          <p className="font-story text-[15px] text-[#a09b8c]">
            {game.locationLabel} • Dia {game.day}, {formatClock(game.clockMinutes)} (
            {periodLabel(game.clockMinutes)}, {tideLabel(game.clockMinutes)},{" "}
            {moonLabel(game.day)}) • Cansaço{" "}
            {game.fatigue} • Clareza {game.lucidity} • {game.clues.length} pistas
            • acordado há {formatAwake(sleepState(game).awakeMinutes)} (
            {sleepStage(sleepState(game).awakeMinutes).label}) • dívida de
            sono {game.sleepDebt}
          </p>
          <p className="font-story mt-3 border border-[#463714] bg-[#0e1a2e] px-3.5 py-2.5 text-[15px] leading-relaxed text-[#d8cfb8]">
            <span className="font-display block text-[10px] font-bold tracking-[0.25em] text-[#c8aa6e]">
              OBJETIVO ATUAL
            </span>
            {currentObjective(game)}
          </p>
          <div className="mt-5 grid gap-2.5">
            <MenuButton icon={Play} label="Continuar jogando" onClick={() => setOverlay(null)} />
            <MenuButton icon={Save} label="Salvar jogo" onClick={() => setOverlay("save")} />
            <MenuButton icon={FolderOpen} label="Carregar jogo" onClick={() => setOverlay("load")} />
            <MenuButton icon={History} label="Histórico da história" onClick={() => setOverlay("backlog")} />
            <MenuButton icon={ScrollText} label="Diário, inventário e pistas" onClick={() => setOverlay("inventory")} />
            <MenuButton icon={Trophy} label="Galeria de finais" onClick={() => { setOverlay(null); setScreen("finais"); }} />
            <MenuButton icon={Route} label="Mapa de rotas" onClick={() => { setOverlay(null); setScreen("rotas"); }} />
            <MenuButton icon={SettingsIcon} label="Configurações" onClick={() => goSettings("game")} />
            <MenuButton
              icon={Home}
              label="Voltar ao menu principal"
              onClick={() =>
                settings.confirmExit ? setOverlay("confirm-exit") : (setOverlay(null), setScreen("menu"))
              }
            />
          </div>
          <p className="mt-5 border-t border-[#463714] pt-3 text-center text-xs tracking-[0.2em] text-[#a09b8c]">
            A MARÉ QUE SUSSURRA • CRIADO POR{" "}
            <span className="font-bold text-[#c8aa6e]">{CREATOR}</span>
          </p>
        </Modal>
      )}

      {(overlay === "save" || overlay === "load") && activeProfile && (
        <Modal
          title={
            overlay === "save"
              ? `Salvar jogo — ${activeProfile.displayName}`
              : `Carregar jogo — ${activeProfile.displayName}`
          }
          onClose={() => setOverlay(null)}
        >
          <SaveSlots
            saves={saves}
            mode={overlay}
            canSave={!!game && gameProfileId === activeProfile.id}
            onSave={(slot, label) => {
              if (game) {
                saveMutation.mutate({
                  profileId: activeProfile.id,
                  slot,
                  state: game,
                  label,
                });
              }
            }}
            currentLocation={game?.locationLabel ?? null}
            onLoad={loadSave}
            onDelete={(slot) =>
              deleteSaveMutation.mutate({ profileId: activeProfile.id, slot })
            }
          />
        </Modal>
      )}

      {overlay === "backlog" && game && (
        <Modal title="Histórico" onClose={() => setOverlay(null)}>
          <p className="font-story mb-3 text-[15px] italic text-[#a09b8c]">
            Diálogos e narração desta partida, na ordem em que aconteceram.
            Fechar o histórico volta exatamente para a cena atual.
          </p>
          <div className="max-h-55s space-y-4 overflow-y-auto pr-1">
            {game.history.map((nodeId, index) => {
              const node = NODES[nodeId];
              if (!node) return null;
              return (
                <div key={`${nodeId}-${index}`} className="border-l-2 border-[#463714] pl-3">
                  <p className="text-[10px] font-semibold tracking-[0.25em] text-[#c8aa6e]">
                    {node.location.toUpperCase()}
                    {resolveNodeText(node, game).speaker
                      ? ` • ${resolveNodeText(node, game).speaker?.toUpperCase()}`
                      : ""}
                  </p>
                  <p className="font-story mt-1 text-[16px] leading-relaxed text-[#d8cfb8]">
                    {resolveNodeText(node, game).text}
                  </p>
                </div>
              );
            })}
          </div>
        </Modal>
      )}

      {overlay === "inventory" && game && (
        <DiaryModal
          game={game}
          difficulty={difficulty}
          achievements={achievementsUnlocked}
          onClose={() => setOverlay(null)}
          onRitual={performRitual}
        />
      )}

      {overlay === "recap" && pendingRecap && (
        <Modal title="Anteriormente…" onClose={() => setOverlay(null)}>
          <div className="space-y-3">
            {recapLines(pendingRecap).map((line, index) => (
              <p
                key={index}
                className="font-story text-[17px] leading-relaxed text-[#d8cfb8]"
              >
                {line}
              </p>
            ))}
          </div>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => {
                const row = pendingRecap;
                setPendingRecap(null);
                loadSave(row);
              }}
              className="btn-play font-display flex flex-1 items-center justify-center gap-2 px-6 py-3.5 text-sm font-black tracking-[0.2em]"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden /> CONTINUAR
            </button>
            <button
              type="button"
              onClick={() => setOverlay(null)}
              className="btn-gold font-display px-5 py-3.5 text-sm font-bold tracking-[0.2em]"
            >
              VOLTAR
            </button>
          </div>
        </Modal>
      )}

      {overlay === "confirm-ngplus" && activeProfile && (
        <Modal title="New Game+?" onClose={() => setOverlay(null)}>
          <p className="font-story text-[17px] leading-relaxed text-[#d8cfb8]">
            Recomeçar a história do Capítulo I como{" "}
            <strong>{activeProfile.displayName}</strong>
            {activeProfile.ngPlus > 0 ? ` (NG+ ${activeProfile.ngPlus + 1})` : ""}?
            Codex, álbum, conquistas, galeria de finais e capítulos
            desbloqueados são mantidos; itens, pistas, escolhas e o save
            automático recomeçam. Saves manuais antigos são preservados. O
            perfil fica marcado como NG+ e pequenos ecos da partida anterior
            aparecem no diário.
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => void startNewGamePlus()}
              className="btn-play font-display flex-1 px-6 py-3.5 text-sm font-black tracking-[0.2em]"
            >
              COMEÇAR NG+
            </button>
            <button
              type="button"
              onClick={() => setOverlay(null)}
              className="btn-gold font-display px-5 py-3.5 text-sm font-bold tracking-[0.2em]"
            >
              CANCELAR
            </button>
          </div>
        </Modal>
      )}

      {overlay === "confirm-exit" && (
        <Modal title="Voltar ao menu?" onClose={() => setOverlay(null)}>
          <p className="font-story text-[17px] leading-relaxed text-[#d8cfb8]">
            Seu progresso está salvo automaticamente no perfil de{" "}
            {activeProfile?.displayName} e você poderá continuar de onde parou
            pelo botão Continuar.
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => {
                setOverlay(null);
                setScreen("menu");
              }}
              className="btn-play font-display flex-1 px-6 py-3.5 text-sm font-black tracking-[0.2em]"
            >
              VOLTAR AO MENU
            </button>
            <button
              type="button"
              onClick={() => setOverlay("pause")}
              className="btn-gold font-display px-5 py-3.5 text-sm font-bold tracking-[0.2em]"
            >
              FICAR
            </button>
          </div>
        </Modal>
      )}

      {overlay === "confirm-reset" && activeProfile && (
        <Modal title="Apagar o progresso?" onClose={() => setOverlay(null)}>
          <p className="font-story text-[17px] leading-relaxed text-[#d8cfb8]">
            Isto apaga permanentemente os saves, o Codex, os finais e as
            conquistas de <strong>{activeProfile.displayName}</strong>. O perfil
            e os outros jogadores são mantidos. Não há como desfazer.
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              disabled={resetMutation.isPending}
              onClick={() => resetMutation.mutate(activeProfile.id)}
              className="font-display flex-1 border border-[#c0392b] bg-[#3d0f0f] px-6 py-3.5 text-sm font-black tracking-[0.2em] text-[#f0e6d2] disabled:opacity-50"
            >
              APAGAR TUDO
            </button>
            <button
              type="button"
              onClick={() => setOverlay(null)}
              className="btn-gold font-display px-5 py-3.5 text-sm font-bold tracking-[0.2em]"
            >
              CANCELAR
            </button>
          </div>
        </Modal>
      )}

      {overlay === "confirm-delete-profile" && pendingDeleteProfile && (
        <Modal title="Apagar este jogador?" onClose={() => setOverlay(null)}>
          <p className="font-story text-[17px] leading-relaxed text-[#d8cfb8]">
            O perfil de <strong>{pendingDeleteProfile.displayName}</strong> será
            apagado com todos os saves, Codex, finais e conquistas dele. Os
            outros jogadores não são afetados. Não há como desfazer.
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              disabled={deletingProfile}
              onClick={async () => {
                if (deletingProfile) return;
                const target = pendingDeleteProfile;
                const wasActive = activeProfile?.id === target.id;
                setDeletingProfile(true);
                try {
                  await api.deleteProfile({ profileId: target.id });
                  if (localActiveProfileId === target.id) {
                    setLocalActiveProfileId(null);
                  }
                  if (wasActive) {
                    // O progresso local da sessão era deste perfil: não pode
                    // vazar para o próximo jogador que assumir a tela.
                    setLocalCodex([]);
                    setLocalEndings([]);
                    setLocalAchievements([]);
                    setLocalPlaces([]);
                    setLocalReadNodes([]);
                    setLocalVisitedNodes([]);
                    setDifficultyOverride(null);
                    setPendingRecap(null);
                    setWelcomeProfileId(null);
                  }
                  if (gameProfileId === target.id) {
                    setGame(null);
                    setGameProfileId(null);
                  }
                  setOverlay(null);
                  setPendingDeleteProfile(null);
                  setScreen("profiles");
                  invalidate();
                  showToast(
                    profiles.length <= 1
                      ? `Perfil de ${target.displayName} apagado. Crie um novo jogador ou volte ao menu principal.`
                      : `Perfil de ${target.displayName} apagado.`,
                  );
                } catch (error) {
                  showToast(
                    error instanceof Error
                      ? error.message
                      : "Não foi possível apagar o perfil.",
                  );
                } finally {
                  setDeletingProfile(false);
                }
              }}
              className="font-display flex-1 border border-[#c0392b] bg-[#3d0f0f] px-6 py-3.5 text-sm font-black tracking-[0.2em] text-[#f0e6d2] disabled:opacity-50"
            >
              APAGAR JOGADOR
            </button>
            <button
              type="button"
              onClick={() => setOverlay(null)}
              className="btn-gold font-display px-5 py-3.5 text-sm font-bold tracking-[0.2em]"
            >
              CANCELAR
            </button>
          </div>
        </Modal>
      )}

      {toast && (
        <div
          role="status"
          className="fade-up fixed inset-x-0 top-16 z-[70] mx-auto w-fit max-w-[92vw] border border-[#c8aa6e] bg-[#091428]/97 px-4 py-2.5 text-center font-story text-[15px] text-[#f0e6d2] shadow-[0_0_24px_rgba(0,0,0,0.7)]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

function GameFooter() {
  return (
    <footer className="border-t border-[#463714] bg-[#091428]/80 pb-safe">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-1 px-4 py-5 text-center">
        <p className="text-sm text-[#a09b8c]">
          Criado por{" "}
          <span className="font-display font-black tracking-wider text-[#c8aa6e]">
            {CREATOR}
          </span>
        </p>
        <p className="text-[11px] tracking-[0.2em] text-[#a09b8c]">
          VERSÃO {GAME_VERSION} — VERSÃO OFICIAL
        </p>
      </div>
    </footer>
  );
}

function WelcomeSplash({
  profile,
  onContinue,
  onMenu,
}: {
  profile: ProfileRow;
  onContinue: () => void;
  onMenu: () => void;
}) {
  const autosave = profile.saves.find((s) => s.slot === 0) ?? null;
  return (
    <div
      className="fixed inset-0 z-[65] flex items-end justify-center bg-black/80 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={`Bem-vindo, ${profile.displayName}`}
    >
      <div className="gold-frame fade-up relative max-h-92s w-full max-w-lg overflow-hidden bg-[#0a1428]">
        <img
          src={SCENES.hero.src}
          alt={SCENES.hero.alt}
          className="h-44 w-full object-cover object-[68%_center] sm:h-56"
        />
        <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-t from-[#0a1428] via-transparent to-transparent sm:h-56" />
        <div className="relative -mt-10 px-6 pb-6 text-center">
          <span className="font-display mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#c8aa6e] bg-[#16263f] text-3xl font-black text-[#c8aa6e] shadow-[0_0_24px_rgba(0,0,0,0.8)]">
            {profile.displayName.slice(0, 1).toUpperCase()}
          </span>
          <p className="font-display mt-4 text-[11px] font-bold tracking-[0.4em] text-[#0ac8b9]">
            PORTO CINZENTO RECEBE VOCÊ
          </p>
          <h2 className="font-display mt-2 break-words text-3xl font-black tracking-wide text-[#f0e6d2]">
            Bem-vindo, {profile.displayName}
          </h2>
          <p className="font-story mt-2 text-[16px] italic text-[#a09b8c]">
            {autosave
              ? `Sua maré parou em ${autosave.locationLabel} — Dia ${autosave.day}, ${formatClock(autosave.clockMinutes)}.`
              : "Uma carta úmida espera por você. A maré ainda não sabe seu nome."}
          </p>
          <p className="mt-3 text-[11px] tracking-[0.22em] text-[#a09b8c]">
            FINAIS {profile.endings.length}/{TOTAL_ENDINGS} • CODEX{" "}
            {profile.codex.length}/{CODEX.length} • CONQUISTAS{" "}
            {profile.achievements.length}/{ACHIEVEMENTS.length}
          </p>
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {autosave && (
              <button
                type="button"
                onClick={onContinue}
                className="btn-play font-display flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-black tracking-[0.22em]"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden /> CONTINUAR
              </button>
            )}
            <button
              type="button"
              onClick={onMenu}
              className={`btn-gold font-display px-5 py-3.5 text-sm font-bold tracking-[0.22em] ${autosave ? "" : "sm:col-span-2"}`}
            >
              IR AO MENU
            </button>
          </div>
          <p className="mt-4 text-[11px] tracking-[0.2em] text-[#a09b8c]">
            CRIADO POR <span className="font-bold text-[#c8aa6e]">{CREATOR}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/75 p-3 pb-safe sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="gold-frame fade-up max-h-88s w-full max-w-lg overflow-y-auto bg-[#0a1428] p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="font-display min-w-0 break-words text-lg font-black tracking-[0.18em] text-[#f0e6d2]">
            {title.toUpperCase()}
          </h2>
          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#463714] text-[#c8aa6e] hover:border-[#c8aa6e]"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function MenuButton({
  icon: Icon,
  label,
  onClick,
  disabled,
  sub,
}: {
  icon: typeof Play;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  sub?: string;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="btn-gold flex min-h-[64px] items-center gap-2.5 px-3 py-3 text-left sm:gap-3 sm:px-4"
    >
      <Icon className="h-5 w-5 shrink-0 text-[#c8aa6e]" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="font-display block break-words text-[13px] font-bold leading-tight tracking-[0.12em] sm:text-sm">
          {label.toUpperCase()}
        </span>
        {sub && (
          <span className="mt-0.5 block break-words text-xs leading-snug normal-case tracking-normal text-[#a09b8c]">
            {sub}
          </span>
        )}
      </span>
    </button>
  );
}

function SaveSlots({
  saves,
  mode,
  canSave,
  currentLocation,
  onSave,
  onLoad,
  onDelete,
}: {
  saves: SaveRow[];
  mode: "save" | "load";
  canSave: boolean;
  currentLocation: string | null;
  onSave: (slot: number, label: string | null) => void;
  onLoad: (row: SaveRow) => void;
  onDelete: (slot: number) => void;
}) {
  const slots = mode === "save" ? [1, 2, 3, 4, 5, 6] : [0, 1, 2, 3, 4, 5, 6];
  const [labelDraft, setLabelDraft] = useState("");
  const [confirmSlot, setConfirmSlot] = useState<number | null>(null);
  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<number | null>(null);
  return (
    <div className="grid gap-3">
      {mode === "save" && !canSave && (
        <p className="font-story text-[#a09b8c]">
          Comece uma partida para poder salvar.
        </p>
      )}
      {mode === "save" && canSave && (
        <div>
          <label
            htmlFor="save-label"
            className="text-xs font-semibold tracking-[0.2em] text-[#c8aa6e]"
          >
            NOME DO SAVE (OPCIONAL)
          </label>
          <input
            id="save-label"
            {...FIELDS.saveGame.label}
            value={labelDraft}
            onChange={(e) => setLabelDraft(e.target.value)}
            placeholder={currentLocation ?? "Ex.: antes do farol"}
            className="mt-2 w-full border border-[#785a28] bg-[#050d1a] px-4 py-3 font-story text-lg text-[#f0e6d2] outline-none focus:border-[#c8aa6e]"
          />
          <p className="mt-1.5 text-xs text-[#a09b8c]">
            Seis espaços manuais por jogador, além do save automático — que
            nunca é apagado ao salvar manualmente.
          </p>
        </div>
      )}
      {slots.map((slot) => {
        const row = saves.find((sv) => sv.slot === slot);
        const chapter = row ? chapterOfNodeId(row.nodeId) : null;
        const chapterInfo = chapter ? CHAPTERS[chapter - 1] : null;
        const confirmingOverwrite = confirmSlot === slot;
        const confirmingDelete = confirmDeleteSlot === slot;
        return (
          <div
            key={slot}
            className="flex flex-wrap items-center gap-2.5 border border-[#463714] bg-[#0e1a2e] px-3 py-3 sm:gap-3 sm:px-4"
          >
            <span className="font-display flex h-10 w-10 shrink-0 rotate-45 items-center justify-center border border-[#785a28] text-sm font-black text-[#c8aa6e]">
              <span className="-rotate-45">{slot === 0 ? "A" : slot}</span>
            </span>
            <div className="min-w-[150px] flex-1">
              <p className="font-display break-words text-sm font-bold tracking-wider text-[#f0e6d2]">
                {slot === 0
                  ? "AUTOMÁTICO"
                  : row?.label
                    ? row.label.toUpperCase()
                    : `ESPAÇO ${slot}`}
                {row ? ` — ${row.locationLabel.toUpperCase()}` : " — VAZIO"}
              </p>
              <p className="break-words text-xs leading-relaxed text-[#a09b8c]">
                {row
                  ? `${chapterInfo ? `${chapterInfo.numeral} • ` : ""}${row.playerName} • Dia ${row.day}, ${formatClock(row.clockMinutes)} (${periodLabel(row.clockMinutes)}) • acordado há ${formatAwake(sleepState(row).awakeMinutes)} • Cansaço ${row.fatigue} • ${row.clues.length} pistas • salvo em ${formatSaveDate(row.updatedAt)}`
                  : "Nenhum progresso guardado aqui."}
              </p>
              {confirmingOverwrite && row && (
                <p role="alert" className="mt-1 text-xs font-semibold text-[#e0b4a8]">
                  Sobrescrever “{row.label ?? `Espaço ${slot}`}” ({row.locationLabel})?
                  O save atual deste espaço será substituído.
                </p>
              )}
              {confirmingDelete && row && (
                <p role="alert" className="mt-1 text-xs font-semibold text-[#e0b4a8]">
                  Apagar “{row.label ?? (slot === 0 ? "Automático" : `Espaço ${slot}`)}”
                  para sempre?
                </p>
              )}
            </div>
            {mode === "save" ? (
              confirmingOverwrite ? (
                <span className="flex shrink-0 flex-col gap-1.5">
                  <button
                    type="button"
                    aria-label={`Confirmar sobrescrever o espaço ${slot}`}
                    onClick={() => {
                      onSave(slot, labelDraft.trim() || null);
                      setConfirmSlot(null);
                    }}
                    className="btn-play font-display px-3.5 py-2.5 text-xs font-black tracking-[0.15em]"
                  >
                    CONFIRMAR
                  </button>
                  <button
                    type="button"
                    aria-label="Cancelar sobrescrever"
                    onClick={() => setConfirmSlot(null)}
                    className="btn-gold font-display px-3.5 py-2 text-xs font-bold tracking-[0.15em]"
                  >
                    CANCELAR
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  disabled={!canSave}
                  aria-label={`Salvar no espaço ${slot}`}
                  onClick={() =>
                    row
                      ? setConfirmSlot(slot)
                      : onSave(slot, labelDraft.trim() || null)
                  }
                  className="btn-gold font-display shrink-0 px-3 py-2.5 text-xs font-bold tracking-[0.1em]"
                >
                  {row ? "SOBRESCREVER" : "SALVAR"}
                </button>
              )
            ) : confirmingDelete ? (
              <span className="flex shrink-0 flex-col gap-1.5">
                <button
                  type="button"
                  aria-label={`Confirmar apagar o save do espaço ${slot}`}
                  onClick={() => {
                    onDelete(slot);
                    setConfirmDeleteSlot(null);
                  }}
                  className="font-display border border-[#c0392b] bg-[#3d0f0f] px-3.5 py-2.5 text-xs font-black tracking-[0.15em] text-[#f0e6d2]"
                >
                  APAGAR
                </button>
                <button
                  type="button"
                  aria-label="Cancelar apagar save"
                  onClick={() => setConfirmDeleteSlot(null)}
                  className="btn-gold font-display px-3.5 py-2 text-xs font-bold tracking-[0.15em]"
                >
                  CANCELAR
                </button>
              </span>
            ) : (
              <>
                <button
                  type="button"
                  disabled={!row}
                  aria-label={`Carregar ${slot === 0 ? "save automático" : `espaço ${slot}`}`}
                  onClick={() => row && onLoad(row)}
                  className="btn-gold font-display shrink-0 px-3 py-2.5 text-xs font-bold tracking-[0.1em]"
                >
                  CARREGAR
                </button>
                {row && (
                  <button
                    type="button"
                    aria-label={`Apagar ${slot === 0 ? "save automático" : `espaço ${slot}`}`}
                    onClick={() => setConfirmDeleteSlot(slot)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#463714] text-[#c0392b] hover:border-[#c0392b]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                )}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

function DiaryModal({
  game,
  difficulty,
  achievements,
  onClose,
  onRitual,
}: {
  game: GameState;
  difficulty: Difficulty;
  achievements: string[];
  onClose: () => void;
  onRitual: (ritual: Ritual) => void;
}) {
  const level = hallucinationLevel(game, difficulty);
  const hour = game.clockMinutes / 60;
  const isNight = hour >= 22 || hour < 5;
  const memories = Object.entries(MEMORIES).filter(([flag]) =>
    game.flags.includes(flag),
  );

  const sleep = sleepState(game);
  const stage = sleepStage(sleep.awakeMinutes);
  const ritualLock = (ritual: Ritual): string | null => {
    if (ritual.id === "cafe-forte") {
      if (sleep.cafeCount >= 3) {
        return "Café demais nesta vigília (3 doses): o coração dispara e o efeito acabou. Só dormir resolve — café nunca apaga a dívida.";
      }
      const cafeFreeAt = sleep.cafeLastAt + 4 * 60;
      if (absMinutes(game) < cafeFreeAt) {
        return `Outra dose só às ${formatClock(cafeFreeAt % 1440)} — café em sequência cobra dívida maior e rende cada vez menos.`;
      }
    }
    const missing = ritual.requiresItems.filter((i) => !game.items.includes(i));
    if (missing.length) {
      return `Falta: ${missing.map((i) => ITEMS[i] ?? i).join(", ")}`;
    }
    if (ritual.requiresClue && !game.clues.includes(ritual.requiresClue)) {
      return `Requer a pista: ${CLUES[ritual.requiresClue] ?? ritual.requiresClue}`;
    }
    if (ritual.requiresKnowledge && game.knowledge < ritual.requiresKnowledge) {
      return `Requer conhecimento ${ritual.requiresKnowledge}`;
    }
    if (ritual.nightOnly && !isNight) {
      return "Só à noite, das 22:00 às 05:00";
    }
    if (ritual.repeat === "uma-vez" && ritual.onceFlag && game.flags.includes(ritual.onceFlag)) {
      return "Já realizado nesta partida";
    }
    if (
      ritual.repeat === "dia" &&
      game.flags.includes(`ritual_${ritual.id}_dia_${game.day}`)
    ) {
      return "Já realizado hoje — tente amanhã";
    }
    return null;
  };

  return (
    <Modal title="Diário do investigador" onClose={onClose}>
      <div className="border border-[#c8aa6e]/60 bg-[#0e1a2e] px-4 py-3">
        <p className="font-display text-[10px] font-bold tracking-[0.25em] text-[#c8aa6e]">
          OBJETIVO ATUAL • MODO {difficultyInfo(difficulty).label.toUpperCase()}
          {game.flags.includes("ng_plus") ? " • NEW GAME+" : ""}
        </p>
        <p className="font-story mt-1 text-[16px] leading-relaxed text-[#f0e6d2]">
          {currentObjective(game)}
        </p>
        {game.flags.includes("ng_plus") && (
          <p className="font-story mt-1.5 text-[15px] italic leading-relaxed text-[#7fb5ad]">
            Eco do NG+: você já viu esta maré antes. As escolhas são novas —
            mas o diário, o Codex e a galeria lembram.
          </p>
        )}
      </div>
      {/* Relógio do jogo, grande e legível */}
      <div className="mt-3 flex items-center gap-4 border border-[#c8aa6e]/60 bg-[#0e1a2e] px-4 py-3.5">
        <AnalogClock clockMinutes={game.clockMinutes} size={64} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-4xl font-black leading-none tabular-nums text-[#f0e6d2]">
            {formatClock(game.clockMinutes)}
          </p>
          <p className="mt-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#c8aa6e]">
            DIA {game.day} • {periodLabel(game.clockMinutes).toUpperCase()}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[#a09b8c]">
            <span className="inline-flex items-center gap-1">
              <Waves className="h-3.5 w-3.5" aria-hidden />
              {tideLabel(game.clockMinutes)} (muda às {nextTideChange(game.clockMinutes)})
            </span>
            <span className="inline-flex items-center gap-1">
              <Moon className="h-3.5 w-3.5" aria-hidden />
              {moonLabel(game.day)}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-3 text-center">
        <div className="border border-[#463714] bg-[#0e1a2e] px-2 py-3">
          <BedDouble className="mx-auto h-5 w-5 text-[#c8aa6e]" aria-hidden />
          <p className="font-display mt-1 text-lg font-black">{game.fatigue}</p>
          <p className="text-[10px] tracking-[0.16em] text-[#a09b8c]">
            CANSAÇO • {HALLUCINATION_LABELS[level]?.toUpperCase()}
          </p>
        </div>
        <div className="border border-[#463714] bg-[#0e1a2e] px-2 py-3">
          <Brain className="mx-auto h-5 w-5 text-[#c8aa6e]" aria-hidden />
          <p className="font-display mt-1 text-lg font-black">{game.lucidity}</p>
          <p className="text-[10px] tracking-[0.16em] text-[#a09b8c]">CLAREZA</p>
        </div>
        <div className="border border-[#463714] bg-[#0e1a2e] px-2 py-3">
          <BookOpen className="mx-auto h-5 w-5 text-[#c8aa6e]" aria-hidden />
          <p className="font-display mt-1 text-lg font-black">{game.knowledge}</p>
          <p className="text-[9px] leading-snug tracking-[0.12em] text-[#a09b8c]">
            CONHECIMENTO
            <br />
            DÍVIDA DE SONO {game.sleepDebt}
          </p>
        </div>
      </div>

      <div
        className={`mt-3 border px-4 py-3 ${
          stage.index >= 4
            ? "border-[#7a2a1e] bg-[#1a0d14]"
            : stage.index >= 2
              ? "border-[#785a28] bg-[#0e1a2e]"
              : "border-[#463714] bg-[#0e1a2e]"
        }`}
        role="status"
        aria-label={`Vigília: acordado há ${formatAwake(sleep.awakeMinutes)}, estágio ${stage.label}, dívida de sono ${game.sleepDebt}`}
      >
        <p className="font-display flex flex-wrap items-center gap-x-2 text-sm font-black tracking-[0.14em] text-[#f0e6d2]">
          <BedDouble className="h-4 w-4 text-[#c8aa6e]" aria-hidden />
          ACORDADO HÁ {formatAwake(sleep.awakeMinutes).toUpperCase()} •{" "}
          {stage.label.toUpperCase()}
        </p>
        <p className="font-story mt-1 text-[15px] leading-relaxed text-[#a09b8c]">
          Dívida de sono {game.sleepDebt}. Sono completo pede 10h de vigília e
          tem recarga de 12h após acordar; sono curto, 8h e recarga de 8h;
          cochilo, 6h, um por 18h e com ressaca. Estágios: 18h cansaço, 24h
          sussurros, 48h figuras e desconfiança, 72h vozes e microssonos, 96h
          colapso iminente — aos 120h (5 dias), o final de loucura.
          {sleep.awakeMinutes >= 72 * 60 &&
            " Durma para se recuperar: ainda dá tempo, mas uma noite só não apaga a dívida."}
          {absMinutes(game) < sleep.groggyUntil &&
            " Você ainda está sob a ressaca do cochilo."}
        </p>
      </div>

      <h3 className="font-display mt-6 flex items-center gap-2 text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">
        <ScrollText className="h-4 w-4" aria-hidden /> PÁGINAS DO DIÁRIO DE
        TOBIAS
      </h3>
      {(() => {
        const foundHere = DIARY_PAGES.filter((page) =>
          game.items.includes(page.itemId),
        );
        return (
          <>
            <p className="font-story mt-2 text-[15px] italic leading-relaxed text-[#a09b8c]">
              Tobias espalhou o diário pela vila: 12 páginas escondidas nos
              capítulos I a VI. Vasculhar lugares com calma pode revelar uma —
              cada página vira registro permanente no Codex deste perfil, e as
              12 juntas abrem um lugar secreto no álbum. Nesta partida:{" "}
              {foundHere.length} de {DIARY_PAGES.length} páginas com você.
            </p>
            {foundHere.length > 0 && (
              <ul className="mt-2 space-y-1.5">
                {foundHere.map((page) => (
                  <li
                    key={page.nodeId}
                    className="border border-[#463714] bg-[#0e1a2e] px-3.5 py-2"
                  >
                    <p className="font-story text-[15px] text-[#d8cfb8]">
                      {page.title}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </>
        );
      })()}

      <h3 className="font-display mt-6 text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">
        REPUTAÇÃO EM PORTO CINZENTO
      </h3>
      <div className="mt-3 grid gap-2.5">
        {(Object.keys(FACTIONS) as Faction[]).map((faction) => {
          const value = game.reputation[faction];
          return (
            <div key={faction} className="flex items-center gap-3">
              <span className="w-36 shrink-0 text-sm text-[#d8cfb8]">
                {FACTIONS[faction]}
              </span>
              <span
                className="relative h-2 flex-1 border border-[#463714] bg-[#050d1a]"
                aria-label={`Reputação com ${FACTIONS[faction]}: ${value}`}
              >
                <span className="absolute left-1/2 top-0 h-full w-px bg-[#785a28]" />
                <span
                  className="absolute top-0 h-full bg-[#c8aa6e]"
                  style={{
                    left: value < 0 ? `${50 + value * 10}%` : "50%",
                    width: `${Math.abs(value) * 10}%`,
                  }}
                />
              </span>
              <span className="font-display w-8 shrink-0 text-right text-sm font-black">
                {value > 0 ? `+${value}` : value}
              </span>
            </div>
          );
        })}
      </div>

      <h3 className="font-display mt-6 flex items-center gap-2 text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">
        <Users className="h-4 w-4" aria-hidden /> O QUE A VILA LEMBRA DE VOCÊ
      </h3>
      {memories.length === 0 ? (
        <p className="font-story mt-2 text-[15px] italic text-[#a09b8c]">
          A vila ainda está formando opinião sobre você. Favores, mentiras e
          acordos aparecem aqui — e mudam o que os moradores dizem e oferecem.
        </p>
      ) : (
        <ul className="mt-2 space-y-2">
          {memories.map(([flag, text]) => (
            <li
              key={flag}
              className="border border-[#463714] bg-[#0e1a2e] px-3.5 py-2.5"
            >
              <p className="font-story text-[15px] leading-relaxed text-[#d8cfb8]">
                {text}
              </p>
            </li>
          ))}
        </ul>
      )}

      <h3 className="font-display mt-6 flex items-center gap-2 text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">
        <Sparkles className="h-4 w-4" aria-hidden /> RITUAIS COM O INVENTÁRIO
      </h3>
      <p className="font-story mt-1.5 text-[15px] italic text-[#a09b8c]">
        Rituais usam itens da mochila e consomem tempo do relógio — agora são{" "}
        {formatClock(game.clockMinutes)} ({periodLabel(game.clockMinutes)}).
      </p>
      <div className="mt-3 grid gap-2.5">
        {RITUALS.map((ritual) => {
          const lock = ritualLock(ritual);
          return (
            <div
              key={ritual.id}
              className={`border px-3.5 py-3 ${lock ? "border-[#463714] bg-[#0a1428] opacity-80" : "border-[#785a28] bg-[#0e1a2e]"}`}
            >
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold tracking-wider text-[#f0e6d2]">
                    {ritual.name.toUpperCase()}
                    <span className="ml-2 align-middle text-[10px] font-semibold tracking-[0.14em] text-[#0ac8b9]">
                      +{formatDuration(ritual.minutes)} →{" "}
                      {formatClock((game.clockMinutes + ritual.minutes) % 1440)}
                    </span>
                  </p>
                  <p className="font-story mt-1 text-[15px] leading-relaxed text-[#a09b8c]">
                    {ritual.description}
                  </p>
                  <p className="mt-1.5 flex flex-wrap gap-1.5">
                    {ritual.requiresItems.map((item) => {
                      const owned = game.items.includes(item);
                      const consumed = ritual.consumesItems?.includes(item);
                      return (
                        <span
                          key={item}
                          className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[11px] font-semibold ${
                            owned
                              ? "border-[#0ac8b9]/60 text-[#7fb5ad]"
                              : "border-[#7a2a1e] text-[#e08a7a]"
                          }`}
                        >
                          {owned ? (
                            <KeyRound className="h-3 w-3" aria-hidden />
                          ) : (
                            <Lock className="h-3 w-3" aria-hidden />
                          )}
                          {ITEMS[item] ?? item}
                          {consumed ? " (consome)" : ""}
                        </span>
                      );
                    })}
                    {ritual.nightOnly && (
                      <span className="inline-flex items-center gap-1 border border-[#463714] px-2 py-0.5 text-[11px] font-semibold text-[#a09b8c]">
                        <Moon className="h-3 w-3" aria-hidden /> 22:00–05:00
                      </span>
                    )}
                  </p>
                  {lock && (
                    <p className="mt-1.5 text-xs font-semibold text-[#e0b4a8]">
                      {lock}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  disabled={!!lock}
                  aria-label={
                    lock
                      ? `Ritual ${ritual.name} indisponível: ${lock}`
                      : `Realizar o ritual ${ritual.name}`
                  }
                  onClick={() => onRitual(ritual)}
                  className="btn-gold font-display min-h-11 shrink-0 px-3.5 text-xs font-bold tracking-[0.14em]"
                >
                  REALIZAR
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <h3 className="font-display text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">
            ITENS
          </h3>
          {game.items.length === 0 ? (
            <p className="font-story mt-2 text-[#a09b8c]">Nenhum item ainda.</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {game.items.map((item) => (
                <li key={item} className="flex items-center gap-2 border border-[#463714] bg-[#0e1a2e] px-3 py-2.5">
                  <KeyRound className="h-4 w-4 shrink-0 text-[#c8aa6e]" aria-hidden />
                  <span className="font-story text-[16px]">{ITEMS[item] ?? item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h3 className="font-display text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">
            CONQUISTAS ({achievements.length}/{ACHIEVEMENTS.length})
          </h3>
          {achievements.length === 0 ? (
            <p className="font-story mt-2 text-[#a09b8c]">
              Nenhuma conquista ainda. A maré observa.
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {ACHIEVEMENTS.filter((a) => achievements.includes(a.id)).map((a) => (
                <li key={a.id} className="flex items-center gap-2 border border-[#463714] bg-[#0e1a2e] px-3 py-2.5">
                  <Trophy className="h-4 w-4 shrink-0 text-[#c8aa6e]" aria-hidden />
                  <span className="font-story text-[16px]">{a.title}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <h3 className="font-display mt-6 text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">
        PISTAS DO DIÁRIO ({game.clues.length})
      </h3>
      {game.clues.length === 0 ? (
        <p className="font-story mt-2 text-[#a09b8c]">Nenhuma pista ainda.</p>
      ) : (
        <ul className="mt-2 space-y-2.5">
          {game.clues.map((clue) => (
            <li key={clue} className="border border-[#463714] bg-[#0e1a2e] px-3.5 py-3">
              <p className="font-display flex items-center gap-2 text-sm font-bold tracking-wider text-[#f0e6d2]">
                <ScrollText className="h-4 w-4 shrink-0 text-[#c8aa6e]" aria-hidden />
                {CLUES[clue] ?? clue}
              </p>
              {CLUE_DETAILS[clue] && (
                <p className="font-story mt-1 text-[15px] leading-relaxed text-[#a09b8c]">
                  {CLUE_DETAILS[clue]}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

function MenuScreen({
  profile,
  autosave,
  codexCount,
  endingsCount,
  achievementsCount,
  placesCount,
  loading,
  difficulty,
  muted,
  onToggleMute,
  onPlay,
  onContinue,
  onChapters,
  onAlbum,
  onCodex,
  onContos,
  onFinais,
  onRotas,
  onNewGamePlus,
  onLoad,
  onSettings,
  onCredits,
  onProfiles,
}: {
  profile: ProfileRow | null;
  autosave: SaveRow | null;
  codexCount: number;
  endingsCount: number;
  achievementsCount: number;
  placesCount: number;
  loading: boolean;
  difficulty: Difficulty;
  muted: boolean;
  onToggleMute: () => void;
  onPlay: () => void;
  onContinue: () => void;
  onChapters: () => void;
  onAlbum: () => void;
  onCodex: () => void;
  onContos: () => void;
  onFinais: () => void;
  onRotas: () => void;
  onNewGamePlus: (() => void) | null;
  onLoad: () => void;
  onSettings: () => void;
  onCredits: () => void;
  onProfiles: () => void;
}) {
  return (
    <main>
      <section className="relative overflow-hidden">
        <img
          src={SCENES.hero.src}
          alt={SCENES.hero.alt}
          className="h-62s min-h-[480px] w-full object-cover object-[68%_center] md-h-58s md:min-h-[420px]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050d1a] via-[#050d1a]/35 to-[#091428]/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050d1a]/80 via-transparent to-transparent" />
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-6xl px-4 pb-5">
            <p className="font-display max-w-full break-words text-[10px] font-bold leading-relaxed tracking-[0.22em] text-[#0ac8b9] sm:text-[11px] sm:tracking-[0.4em]">
              CAPÍTULOS I A VII • VISUAL NOVEL DE TERROR CÓSMICO
            </p>
            <h1 className="font-display mt-2 max-w-2xl text-[clamp(2.3rem,9vw,4rem)] font-black leading-[1.05] tracking-wide text-[#f0e6d2] drop-shadow-[0_3px_10px_rgba(0,0,0,0.9)]">
              A MARÉ QUE
              <br />
              SUSSURRA
            </h1>
            <p className="font-story mt-3 max-w-xl text-lg italic leading-snug text-[#d8cfb8] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
              “Se a maré sussurrar seu nome, não responda.” Uma história de
              escolhas, relógio, sono e uma luz que gira para o lado errado.
            </p>
            {profile && (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-2.5 border border-[#c8aa6e]/60 bg-[#091428]/85 py-1.5 pl-1.5 pr-3.5">
                  <span className="font-display flex h-9 w-9 items-center justify-center rounded-full border border-[#c8aa6e] bg-[#16263f] text-base font-black text-[#c8aa6e]">
                    {profile.displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="leading-tight">
                    <span className="block text-[10px] tracking-[0.25em] text-[#a09b8c]">
                      BEM-VINDO DE VOLTA • MODO {difficultyInfo(difficulty).label.toUpperCase()}
                      {profile.ngPlus > 0 ? ` • NG+ ${profile.ngPlus}` : ""}
                    </span>
                    <span className="block max-w-[220px] truncate text-base font-semibold text-[#f0e6d2]">
                      {profile.displayName}
                    </span>
                  </span>
                </span>
                <button
                  type="button"
                  onClick={onProfiles}
                  className="btn-gold font-display px-4 py-2.5 text-xs font-bold tracking-[0.18em]"
                >
                  TROCAR JOGADOR
                </button>
                <button
                  type="button"
                  onClick={onToggleMute}
                  aria-label={muted ? "Ligar o som do jogo" : "Silenciar o som do jogo"}
                  aria-pressed={!muted}
                  className="btn-gold font-display flex items-center gap-2 px-4 py-2.5 text-xs font-bold tracking-[0.18em]"
                >
                  {muted ? (
                    <VolumeX className="h-4 w-4" aria-hidden />
                  ) : (
                    <Volume2 className="h-4 w-4" aria-hidden />
                  )}
                  {muted ? "SOM: DESLIGADO" : "SOM: LIGADO"}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 pb-10 pt-2 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onPlay}
              className="btn-play pulse-glow font-display flex flex-1 items-center justify-center gap-3 px-8 py-4 text-2xl font-black tracking-[0.35em]"
            >
              <Play className="h-6 w-6 fill-current" aria-hidden />
              JOGAR
            </button>
            <button
              type="button"
              disabled={!autosave || loading}
              onClick={onContinue}
              className="btn-gold flex flex-1 flex-col items-center justify-center px-6 py-3"
            >
              <span className="font-display text-base font-black tracking-[0.25em]">
                CONTINUAR
              </span>
              <span className="mt-0.5 max-w-full truncate text-xs text-[#a09b8c]">
                {loading
                  ? "Consultando a maré…"
                  : autosave
                    ? `${autosave.locationLabel} • Dia ${autosave.day}, ${formatClock(autosave.clockMinutes)}`
                    : profile
                      ? `Nenhum progresso salvo para ${profile.displayName} ainda`
                      : "Nenhum progresso salvo ainda"}
              </span>
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
            <MenuButton icon={MapIcon} label="Capítulos" sub="Sete capítulos, em ordem" onClick={onChapters} />
            <MenuButton
              icon={Images}
              label="Álbum"
              sub={`${placesCount} de ${PLACES.length} lugares visitados`}
              onClick={onAlbum}
            />
            <MenuButton
              icon={BookOpen}
              label="Codex"
              sub={`${codexCount} de ${CODEX.length} registros`}
              onClick={onCodex}
            />
            <MenuButton
              icon={ScrollText}
              label="Contos da Vila"
              sub="Histórias curtas dos moradores"
              onClick={onContos}
            />
            <MenuButton
              icon={Users}
              label="Jogadores"
              sub={profile ? `Jogando como ${profile.displayName}` : "Perfis e saves"}
              onClick={onProfiles}
            />
            <MenuButton
              icon={Trophy}
              label="Finais"
              sub={`Galeria: ${endingsCount} de ${TOTAL_ENDINGS} descobertos`}
              onClick={onFinais}
            />
            <MenuButton icon={Route} label="Rotas" sub="Caminhos já visitados, sem spoiler" onClick={onRotas} />
            {onNewGamePlus && (
              <MenuButton
                icon={RotateCcw}
                label="New Game+"
                sub="Recomeçar mantendo Codex, álbum e galeria"
                onClick={onNewGamePlus}
              />
            )}
            <MenuButton icon={FolderOpen} label="Carregar" sub="Saves deste jogador" onClick={onLoad} />
            <MenuButton icon={SettingsIcon} label="Config." sub="Texto, som, saves" onClick={onSettings} />
            <MenuButton icon={Sparkles} label="Créditos" sub={`Criado por ${CREATOR}`} onClick={onCredits} />
          </div>

          <div className="gold-frame mt-6 bg-[#0a1428] p-5">
            <h2 className="font-display flex items-center gap-2 text-sm font-black tracking-[0.25em] text-[#c8aa6e]">
              <Waves className="h-4 w-4" aria-hidden /> COMO JOGAR
            </h2>
            <div className="font-story mt-3 grid gap-3 text-[16px] leading-relaxed text-[#d8cfb8] sm:grid-cols-3">
              <p>
                <strong className="text-[#f0e6d2]">Cada ação tem seu tempo.</strong>{" "}
                Conversar sobre o clima leva 5 minutos; ler um texto antigo,
                20; catalogar registros, uma hora. O botão mostra a duração e
                o horário em que você termina — e NPCs têm horários próprios.
              </p>
              <p>
                <strong className="text-[#f0e6d2]">Durma com juízo.</strong>{" "}
                Dormir não é botão livre: sono completo pede cansaço real e
                tem recarga; cochilo é curto, raro e deixa ressaca. Ficar
                acordado escala por estágios — sussurros, figuras, vozes,
                microssonos — e aos 120h (5 dias) vem o final de loucura.
              </p>
              <p>
                <strong className="text-[#f0e6d2]">Rituais e memória.</strong>{" "}
                Use itens do inventário em rituais pelo diário — e cuidado: a
                vila lembra de cada favor e de cada mentira. Vinte e dois
                finais de capítulo nos Capítulos I a VII — cada capítulo
                libera o seguinte ao ser concluído — mais o final especial
                de loucura, e um álbum de lugares visitados.
              </p>
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="gold-frame bg-[#0a1428] p-5">
            <h2 className="font-display text-sm font-black tracking-[0.25em] text-[#c8aa6e]">
              NOVIDADES
            </h2>
            <div className="mt-4 space-y-4">
              <article className="border-l-2 border-[#0ac8b9] pl-3">
                <p className="text-[10px] font-semibold tracking-[0.25em] text-[#0ac8b9]">
                  VERSÃO {GAME_VERSION} • VERSÃO OFICIAL
                </p>
                <h3 className="font-display mt-1 text-base font-bold text-[#f0e6d2]">
                  Modo Imersivo: a história em tela cheia
                </h3>
                <p className="font-story mt-1 text-[15px] leading-relaxed text-[#a09b8c]">
                  A 9.1 deixa a narrativa mais imersiva, sem tocar na
                  história: nas cenas, o novo botão IMERSIVO abre a leitura
                  em tela cheia — a ilustração vira o fundo, relógio, sono e
                  clareza viram uma barrinha discreta no topo e o texto lê
                  num painel confortável, com as escolhas logo acima. A
                  preferência fica lembrada e pode ser ligada direto nas
                  Configurações. Da 9.0 ficam o Capítulo VII “A Maré Baixa”,
                  as 12 páginas do diário de Tobias e os Contos da Vila.
                  Perfis e saves preservados.
                </p>
              </article>
              <article className="border-l-2 border-[#463714] pl-3">
                <p className="text-[10px] font-semibold tracking-[0.25em] text-[#a09b8c]">
                  ÁLBUM DE LUGARES
                </p>
                <h3 className="font-display mt-1 text-base font-bold text-[#f0e6d2]">
                  {placesCount} de {PLACES.length} lugares
                </h3>
                <p className="font-story mt-1 text-[15px] leading-relaxed text-[#a09b8c]">
                  Cada lugar visitado entra no álbum deste jogador, em desenho
                  de nanquim sobre papel de mapa, com a primeira visita
                  registrada. Lugares de saves antigos já contam.
                </p>
              </article>
            </div>
          </div>

          <div className="gold-frame bg-[#0a1428] p-5">
            <h2 className="font-display text-sm font-black tracking-[0.25em] text-[#c8aa6e]">
              {profile ? `PROGRESSO DE ${profile.displayName.toUpperCase()}` : "SEU PROGRESSO"}
            </h2>
            <dl className="mt-4 grid grid-cols-4 gap-2 text-center">
              <div>
                <dd className="font-display text-2xl font-black">
                  {endingsCount}
                  <span className="text-sm text-[#a09b8c]">/{TOTAL_ENDINGS}</span>
                </dd>
                <dt className="mt-1 block text-[10px] tracking-[0.18em] text-[#a09b8c]">FINAIS</dt>
              </div>
              <div>
                <dd className="font-display text-2xl font-black">
                  {codexCount}
                  <span className="text-sm text-[#a09b8c]">/{CODEX.length}</span>
                </dd>
                <dt className="mt-1 block text-[10px] tracking-[0.18em] text-[#a09b8c]">CODEX</dt>
              </div>
              <div>
                <dd className="font-display text-2xl font-black">
                  {achievementsCount}
                  <span className="text-sm text-[#a09b8c]">/{ACHIEVEMENTS.length}</span>
                </dd>
                <dt className="mt-1 block text-[10px] tracking-[0.18em] text-[#a09b8c]">CONQUISTAS</dt>
              </div>
              <div>
                <dd className="font-display text-2xl font-black">{1 + endingsCount}</dd>
                <dt className="mt-1 block text-[10px] tracking-[0.18em] text-[#a09b8c]">NÍVEL</dt>
              </div>
            </dl>
            <div className="mt-4 h-2 border border-[#463714] bg-[#050d1a]">
              <div
                className="h-full bg-gradient-to-r from-[#785a28] to-[#c8aa6e] transition-all"
                style={{
                  width: `${Math.round(((endingsCount + codexCount) / (TOTAL_ENDINGS + CODEX.length)) * 100)}%`,
                }}
              />
            </div>
            <p className="font-story mt-2 text-center text-sm italic text-[#a09b8c]">
              {endingsCount === 0
                ? "A maré ainda não sabe seu nome."
                : endingsCount >= TOTAL_ENDINGS
                  ? "Você viu todos os finais. A maré sabe seu nome de cor."
                  : "A maré começou a sussurrar."}
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}

function ProfilesScreen({
  profiles,
  activeProfileId,
  loading,
  onSelect,
  onCreated,
  onDelete,
  onBack,
  invalidate,
  showToast,
}: {
  profiles: ProfileRow[];
  activeProfileId: number | null;
  loading: boolean;
  onSelect: (profileId: number) => void;
  onCreated: (profileId: number) => void;
  onDelete: (profile: ProfileRow) => void;
  onBack: () => void;
  invalidate: () => void;
  showToast: (message: string) => void;
}) {
  const [newName, setNewName] = useState("");
  const [newDifficulty, setNewDifficulty] = useState<Difficulty>("mare");
  const [nameError, setNameError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [selectingId, setSelectingId] = useState<number | null>(null);
  const atLimit = profiles.length >= 8;
  const nameTaken = (name: string, exceptId?: number) =>
    profiles.some(
      (profile) =>
        profile.id !== exceptId &&
        profile.displayName.trim().toLowerCase() === name.trim().toLowerCase(),
    );

  const createProfile = async () => {
    if (creating) return;
    const displayName = newName.trim();
    if (!displayName) {
      setNameError("Escreva um nome para o novo jogador.");
      return;
    }
    if (atLimit) {
      setNameError("Limite de 8 perfis atingido. Apague um perfil antigo para criar outro.");
      return;
    }
    if (nameTaken(displayName)) {
      setNameError(`Já existe um jogador chamado “${displayName}”. Escolha outro nome para não misturar os saves.`);
      return;
    }
    setNameError(null);
    setCreating(true);
    try {
      const result = await api.createProfile({ displayName, difficulty: newDifficulty });
      setNewName("");
      onCreated(result.profileId);
    } catch (error) {
      setNameError(
        error instanceof Error ? error.message : "Não foi possível criar o perfil.",
      );
    } finally {
      setCreating(false);
    }
  };

  const selectProfile = async (profileId: number) => {
    if (selectingId !== null) return;
    setSelectingId(profileId);
    try {
      await api.selectProfile({ profileId });
      onSelect(profileId);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Não foi possível trocar de jogador.",
      );
    } finally {
      setSelectingId(null);
    }
  };

  const renameProfile = async (profileId: number) => {
    const displayName = editDraft.trim();
    if (!displayName) {
      showToast("O nome não pode ficar vazio.");
      return;
    }
    if (nameTaken(displayName, profileId)) {
      showToast(`Já existe um jogador chamado “${displayName}”. Escolha outro nome.`);
      return;
    }
    try {
      await api.renameProfile({ profileId, displayName });
      setEditingId(null);
      invalidate();
      showToast(`Nome atualizado para ${displayName}.`);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Não foi possível renomear.",
      );
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-4 pb-12 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-black tracking-wide">JOGADORES</h1>
        <button
          type="button"
          onClick={onBack}
          className="btn-gold font-display px-4 py-2.5 text-xs font-bold tracking-[0.2em]"
        >
          VOLTAR AO MENU
        </button>
      </div>
      <p className="font-story mt-2 max-w-2xl text-lg leading-relaxed text-[#a09b8c]">
        Cada jogador tem um perfil próprio neste aparelho, com nome
        personalizado, saves, Codex, finais e conquistas separados. Escolha quem
        vai encarar a maré — ou crie um novo perfil para jogar a qualquer
        momento, sem misturar o progresso de ninguém.
      </p>

      {loading ? (
        <p className="font-story mt-8 text-[#a09b8c]">Consultando a maré…</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {profiles.map((profile) => {
            const autosave = profile.saves.find((s) => s.slot === 0) ?? null;
            const isActive = profile.id === activeProfileId;
            return (
              <article
                key={profile.id}
                className={`gold-frame bg-[#0a1428] p-5 ${isActive ? "outline outline-1 outline-[#0ac8b9]" : ""}`}
              >
                <div className="flex items-start gap-3.5">
                  <span className="font-display flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[#c8aa6e] bg-[#16263f] text-2xl font-black text-[#c8aa6e]">
                    {profile.displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    {editingId === profile.id ? (
                      <div className="flex gap-2">
                        <input
                          aria-label="Novo nome do jogador"
                          {...FIELDS.renameProfile.displayName}
                          value={editDraft}
                          onChange={(e) => setEditDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") void renameProfile(profile.id);
                            if (e.key === "Escape") setEditingId(null);
                          }}
                          className="min-w-0 flex-1 border border-[#785a28] bg-[#050d1a] px-3 py-2 font-story text-lg text-[#f0e6d2] outline-none focus:border-[#c8aa6e]"
                        />
                        <button
                          type="button"
                          onClick={() => void renameProfile(profile.id)}
                          className="btn-gold font-display shrink-0 px-3 py-2 text-xs font-bold tracking-[0.15em]"
                        >
                          SALVAR
                        </button>
                        <button
                          type="button"
                          aria-label="Cancelar renomear"
                          onClick={() => setEditingId(null)}
                          className="btn-gold font-display shrink-0 px-3 py-2 text-xs font-bold tracking-[0.15em]"
                        >
                          CANCELAR
                        </button>
                      </div>
                    ) : (
                      <h2 className="font-display break-words text-xl font-black leading-tight">
                        {profile.displayName}
                        {isActive && (
                          <span className="ml-2 align-middle text-[10px] font-bold tracking-[0.25em] text-[#0ac8b9]">
                            JOGANDO AGORA
                          </span>
                        )}
                      </h2>
                    )}
                    <p className="mt-1 text-xs tracking-wider text-[#a09b8c]">
                      NÍVEL {1 + profile.endings.length} • FINAIS{" "}
                      {profile.endings.length}/{TOTAL_ENDINGS} • CODEX{" "}
                      {profile.codex.length}/{CODEX.length} • CONQUISTAS{" "}
                      {profile.achievements.length}/{ACHIEVEMENTS.length} •
                      MODO {difficultyInfo(profile.difficulty).label.toUpperCase()}
                      {profile.ngPlus > 0 ? ` • NG+ ${profile.ngPlus}` : ""}
                    </p>
                    <p className="font-story mt-1.5 text-[15px] italic text-[#a09b8c]">
                      {autosave
                        ? `Parou em ${autosave.locationLabel} — Dia ${autosave.day}, ${formatClock(autosave.clockMinutes)}`
                        : "Ainda não começou a história."}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex gap-2.5">
                  <button
                    type="button"
                    disabled={selectingId !== null}
                    onClick={() => void selectProfile(profile.id)}
                    aria-label={`Jogar como ${profile.displayName}`}
                    className="btn-play font-display flex flex-1 items-center justify-center gap-2 px-4 py-3 text-sm font-black tracking-[0.2em]"
                  >
                    <Play className="h-4 w-4 fill-current" aria-hidden />
                    JOGAR COMO {profile.displayName.toUpperCase()}
                  </button>
                  <button
                    type="button"
                    aria-label={`Renomear ${profile.displayName}`}
                    onClick={() => {
                      setEditingId(profile.id);
                      setEditDraft(profile.displayName);
                    }}
                    className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#463714] text-[#c8aa6e] hover:border-[#c8aa6e]"
                  >
                    <Pencil className="h-4 w-4" aria-hidden />
                  </button>
                  <button
                    type="button"
                    aria-label={`Apagar o perfil de ${profile.displayName}`}
                    onClick={() => onDelete(profile)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#463714] text-[#c0392b] hover:border-[#c0392b]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <section className="gold-frame mt-6 bg-[#0a1428] p-5">
        <h2 className="font-display flex items-center gap-2 text-sm font-black tracking-[0.25em] text-[#c8aa6e]">
          <UserPlus className="h-4 w-4" aria-hidden /> NOVO JOGADOR
        </h2>
        <p className="font-story mt-2 text-[16px] text-[#a09b8c]">
          {profiles.length === 0
            ? "Crie seu perfil para começar: seu nome aparece na apresentação e no menu, e seus saves ficam guardados só para você. Você não está preso aqui — dá para voltar ao menu principal pelo botão acima ou pela navegação do topo."
            : "Outra pessoa quer jogar? Crie um perfil separado — o progresso de cada jogador fica guardado no seu próprio nome."}
        </p>
        <fieldset className="mt-4">
          <legend className="text-xs font-semibold tracking-[0.2em] text-[#c8aa6e]">
            DIFICULDADE DO NOVO JOGADOR
          </legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {(Object.keys(DIFFICULTY_INFO) as Difficulty[]).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={newDifficulty === mode}
                onClick={() => setNewDifficulty(mode)}
                className={`border p-3 text-left ${
                  newDifficulty === mode
                    ? "border-[#c8aa6e] bg-[#16263f]"
                    : "border-[#463714] bg-[#0e1a2e] hover:border-[#785a28]"
                }`}
              >
                <span className="font-display block text-sm font-black tracking-[0.18em] text-[#f0e6d2]">
                  {DIFFICULTY_INFO[mode].label.toUpperCase()}
                  {newDifficulty === mode ? " ✓" : ""}
                </span>
                <span className="font-story mt-1 block text-[14px] leading-snug text-[#a09b8c]">
                  {DIFFICULTY_INFO[mode].description}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-[#a09b8c]">
            Dá para mudar depois nas configurações, sem apagar progresso.
          </p>
        </fieldset>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <label htmlFor="new-profile-name" className="sr-only">
              Nome do novo jogador
            </label>
            <input
              id="new-profile-name"
              {...FIELDS.createProfile.displayName}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void createProfile();
              }}
              placeholder="Nome do jogador"
              className="w-full border border-[#785a28] bg-[#050d1a] px-4 py-3 font-story text-lg text-[#f0e6d2] outline-none focus:border-[#c8aa6e]"
            />
            {nameError && (
              <p role="alert" className="mt-2 text-sm text-[#e0b4a8]">
                {nameError}
              </p>
            )}
          </div>
          <button
            type="button"
            disabled={creating || atLimit}
            onClick={() => void createProfile()}
            className="btn-play font-display flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-black tracking-[0.22em] disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" aria-hidden /> CRIAR PERFIL
          </button>
        </div>
        <p className="mt-3 text-xs text-[#a09b8c]">
          {atLimit
            ? "Limite de 8 perfis atingido neste aparelho. Apague um perfil antigo acima para criar outro — os demais jogadores não são afetados."
            : "Até 8 perfis neste aparelho. Nenhum número de telefone é pedido: o perfil vive dentro do jogo."}
        </p>
      </section>
    </main>
  );
}

function ChaptersScreen({
  endingsCount,
  profileName,
  unlockedChapter,
  completedChapters,
  onPlayChapter,
  onContinue,
  onNewGamePlus,
  hasAutosave,
  continueFromEndingChapter,
  onContinueFromEnding,
}: {
  endingsCount: number;
  profileName: string | null;
  unlockedChapter: ChapterNumber;
  completedChapters: ChapterNumber[];
  onPlayChapter: (chapter: ChapterNumber) => void;
  onContinue: () => void;
  onNewGamePlus: (() => void) | null;
  hasAutosave: boolean;
  continueFromEndingChapter: ChapterNumber | null;
  onContinueFromEnding: (chapter: ChapterNumber) => void;
}) {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-6">
      <h1 className="font-display text-3xl font-black tracking-wide">CAPÍTULOS</h1>
      <p className="font-story mt-2 max-w-2xl text-lg leading-relaxed text-[#a09b8c]">
        A história de Porto Cinzento é contada em capítulos, em ordem: cada
        capítulo só é liberado para{" "}
        {profileName ? <strong className="text-[#d8cfb8]">{profileName}</strong> : "este jogador"}{" "}
        depois de concluir o anterior, para não estragar a experiência. Você
        descobriu {endingsCount} de {TOTAL_ENDINGS} finais (22 de capítulo
        + o especial de loucura, que não desbloqueia capítulo). Cada capítulo
        continua a partir de qualquer final do anterior, mantendo itens,
        pistas, reputação — e tudo que a vila lembra de você.
      </p>
      {onNewGamePlus && (
        <div className="gold-frame mt-6 flex flex-col gap-3 bg-[#0a1428] p-5 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-black tracking-wide">
              NEW GAME+ DISPONÍVEL
            </h2>
            <p className="font-story mt-1 text-[16px] leading-relaxed text-[#a09b8c]">
              Você concluiu o Capítulo VI. Recomece a história mantendo
              Codex, álbum, conquistas, galeria de finais e desbloqueios.
            </p>
          </div>
          <button
            type="button"
            onClick={onNewGamePlus}
            className="btn-play font-display flex min-h-12 shrink-0 items-center justify-center gap-2 px-6 text-sm font-black tracking-[0.2em]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden /> COMEÇAR NG+
          </button>
        </div>
      )}
      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {CHAPTERS.map((chapter, index) => {
          const chapterNumber = (index + 1) as ChapterNumber;
          const locked = chapterNumber > unlockedChapter;
          const completed = completedChapters.includes(chapterNumber);
          if (locked) {
            return (
              <article
                key={chapter.id}
                aria-label={`${chapter.numeral} bloqueado. Conclua o Capítulo ${CHAPTER_ROMAN[(chapterNumber - 1) as ChapterNumber]} neste perfil para desbloquear.`}
                className="gold-frame flex flex-col overflow-hidden bg-[#0a1428] opacity-90"
              >
                <div className="relative flex h-44 items-center justify-center bg-[radial-gradient(ellipse_at_center,#16263f_0%,#050d1a_75%)]">
                  <Lock className="h-14 w-14 text-[#785a28]" aria-hidden />
                  <span className="font-display absolute left-3 top-3 border border-[#463714] bg-[#091428]/90 px-2.5 py-1 text-[10px] font-bold tracking-[0.25em] text-[#a09b8c]">
                    {chapter.numeral.toUpperCase()}
                  </span>
                  <span className="absolute right-3 top-3 flex items-center gap-1.5 border border-[#463714] bg-[#091428]/90 px-2.5 py-1 text-[10px] font-bold tracking-[0.2em] text-[#a09b8c]">
                    <Lock className="h-3.5 w-3.5" aria-hidden /> BLOQUEADO
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-xl font-black leading-tight text-[#a09b8c]">
                    Capítulo bloqueado
                  </h2>
                  <p className="font-story mt-2 flex-1 text-[16px] leading-relaxed text-[#a09b8c]">
                    Conclua o Capítulo{" "}
                    {CHAPTER_ROMAN[(chapterNumber - 1) as ChapterNumber]} neste
                    perfil para desbloquear. O título e a história deste
                    capítulo ficam guardados até lá.
                  </p>
                  <button
                    type="button"
                    disabled
                    aria-label={`${chapter.numeral} bloqueado: conclua o capítulo anterior neste perfil`}
                    className="btn-gold font-display mt-4 flex min-h-12 w-full items-center justify-center gap-2 px-4 text-sm font-bold tracking-[0.25em]"
                  >
                    <Lock className="h-4 w-4" aria-hidden /> BLOQUEADO
                  </button>
                </div>
              </article>
            );
          }
          return (
            <article
              key={chapter.id}
              className="gold-frame flex flex-col overflow-hidden bg-[#0a1428]"
            >
              <div className="relative">
                <img
                  src={SCENES[chapter.scene].src}
                  alt={SCENES[chapter.scene].alt}
                  className="h-44 w-full object-cover"
                />
                <span className="font-display absolute left-3 top-3 border border-[#c8aa6e] bg-[#091428]/90 px-2.5 py-1 text-[10px] font-bold tracking-[0.25em] text-[#c8aa6e]">
                  {chapter.numeral.toUpperCase()}
                </span>
                {completed && (
                  <span className="absolute right-3 top-3 flex items-center gap-1.5 border border-[#0ac8b9] bg-[#091428]/90 px-2.5 py-1 text-[10px] font-bold tracking-[0.2em] text-[#0ac8b9]">
                    <Trophy className="h-3.5 w-3.5" aria-hidden /> CONCLUÍDO
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="font-display text-xl font-black leading-tight">
                  {chapter.title}
                </h2>
                <p className="font-story mt-2 flex-1 text-[16px] leading-relaxed text-[#a09b8c]">
                  {chapter.description}
                </p>
                <div className="mt-4 grid gap-2.5">
                  <button
                    type="button"
                    onClick={() => onPlayChapter(chapterNumber)}
                    aria-label={`Jogar ${chapter.numeral}: ${chapter.title}`}
                    className="btn-play font-display flex min-h-12 items-center justify-center gap-2 px-4 text-sm font-black tracking-[0.22em]"
                  >
                    <Play className="h-4 w-4 fill-current" aria-hidden />
                    JOGAR {chapter.numeral.toUpperCase()}
                  </button>
                  {chapterNumber === 1 && hasAutosave && (
                    <button
                      type="button"
                      onClick={onContinue}
                      className="btn-gold font-display min-h-11 px-4 text-xs font-bold tracking-[0.18em]"
                    >
                      CONTINUAR DE ONDE PAREI
                    </button>
                  )}
                  {continueFromEndingChapter === chapterNumber && (
                    <button
                      type="button"
                      onClick={() => onContinueFromEnding(chapterNumber)}
                      className="btn-gold font-display min-h-11 px-4 text-xs font-bold tracking-[0.18em]"
                    >
                      CONTINUAR DO MEU FINAL DO CAP.{" "}
                      {CHAPTER_ROMAN[(chapterNumber - 1) as ChapterNumber]}
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}

function AlbumScreen({
  visited,
  profileName,
}: {
  visited: Map<string, string | null>;
  profileName: string | null;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const selectedPlace = PLACES.find((place) => place.id === selected);
  const selectedVisit = selectedPlace ? visited.get(selectedPlace.id) : undefined;
  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-6">
      <h1 className="font-display flex items-center gap-3 text-3xl font-black tracking-wide">
        <Images className="h-8 w-8 text-[#c8aa6e]" aria-hidden /> ÁLBUM DE LUGARES
      </h1>
      <p className="font-story mt-2 max-w-2xl text-lg leading-relaxed text-[#a09b8c]">
        Os lugares de Porto Cinzento que{" "}
        {profileName ? `${profileName} já visitou` : "você já visitou"}, em
        desenho de nanquim sobre papel de mapa de tesouro. {visited.size} de{" "}
        {PLACES.length} lugares descobertos — cada jogador tem o seu álbum.
      </p>

      {selectedPlace && selectedVisit !== undefined && (
        <article className="gold-frame fade-up mt-6 overflow-hidden bg-[#0a1428] md:grid md:grid-cols-2">
          <img
            src={SCENES[selectedPlace.scene].src}
            alt={SCENES[selectedPlace.scene].alt}
            className="h-56 w-full object-cover md:h-full md:min-h-[320px]"
          />
          <div className="p-5 sm:p-6">
            <p className="text-[10px] font-semibold tracking-[0.3em] text-[#0ac8b9]">
              {selectedPlace.chapter.toUpperCase()}
              {selectedVisit
                ? ` • PRIMEIRA VISITA: ${selectedVisit.toUpperCase()}`
                : " • REGISTRADO NUM SAVE ANTERIOR"}
            </p>
            <h2 className="font-display mt-2 text-2xl font-black leading-tight">
              {selectedPlace.name}
            </h2>
            <div className="my-4 h-px bg-gradient-to-r from-[#c8aa6e] to-transparent" />
            <p className="font-story text-[18px] leading-relaxed text-[#d8cfb8]">
              {selectedPlace.description}
            </p>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="btn-gold font-display mt-5 px-5 py-2.5 text-xs font-bold tracking-[0.2em]"
            >
              FECHAR
            </button>
          </div>
        </article>
      )}

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {PLACES.map((place) => {
          const firstVisit = visited.get(place.id);
          const isVisited = firstVisit !== undefined;
          return (
            <article
              key={place.id}
              className={`gold-frame flex flex-col overflow-hidden bg-[#0a1428] ${
                isVisited ? "" : "opacity-75"
              }`}
            >
              <div className="relative">
                <img
                  src={SCENES[place.scene].src}
                  alt={isVisited ? SCENES[place.scene].alt : ""}
                  className={`h-44 w-full object-cover ${isVisited ? "" : "grayscale brightness-[0.35] blur-[2px]"}`}
                />
                <span className="font-display absolute left-3 top-3 border border-[#c8aa6e] bg-[#091428]/90 px-2.5 py-1 text-[10px] font-bold tracking-[0.22em] text-[#c8aa6e]">
                  {place.chapter.toUpperCase()}
                </span>
                {!isVisited && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <Lock className="h-10 w-10 text-[#f0e6d2]/80" aria-hidden />
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="font-display text-xl font-black leading-tight">
                  {isVisited ? place.name : "Lugar não visitado"}
                </h2>
                <p className="font-story mt-2 flex-1 text-[16px] leading-relaxed text-[#a09b8c]">
                  {isVisited
                    ? place.description
                    : "Este lugar ainda espera por você na história. Visite-o jogando para revelar o desenho e a descrição."}
                </p>
                {isVisited ? (
                  <>
                    <p className="mt-3 text-[11px] font-semibold tracking-[0.18em] text-[#0ac8b9]">
                      {firstVisit
                        ? `PRIMEIRA VISITA: ${firstVisit.toUpperCase()}`
                        : "REGISTRADO NUM SAVE ANTERIOR"}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSelected(place.id)}
                      aria-label={`Ver ${place.name} em destaque no álbum`}
                      className="btn-gold font-display mt-3 flex min-h-11 items-center justify-center gap-2 px-4 text-xs font-bold tracking-[0.2em]"
                    >
                      <Images className="h-4 w-4" aria-hidden /> VER EM DESTAQUE
                    </button>
                  </>
                ) : (
                  <p className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#a09b8c]">
                    <Lock className="h-3.5 w-3.5" aria-hidden /> AINDA NÃO VISITADO
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}

function CodexScreen({
  unlocked,
  achievements,
}: {
  unlocked: string[];
  achievements: string[];
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const selectedEntry = CODEX.find((c) => c.id === selected);
  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-6">
      <h1 className="font-display text-3xl font-black tracking-wide">CODEX</h1>
      <p className="font-story mt-2 max-w-2xl text-lg text-[#a09b8c]">
        Registros do arquivo de Porto Cinzento, desbloqueados conforme você
        explora. {unlocked.length} de {CODEX.length} encontrados.
      </p>
      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_380px]">
        <div className="grid gap-3 sm:grid-cols-2">
          {CODEX.map((entry) => {
            const isUnlocked = unlocked.includes(entry.id);
            return (
              <button
                key={entry.id}
                type="button"
                disabled={!isUnlocked}
                aria-label={
                  isUnlocked ? `Ler registro: ${entry.title}` : "Registro ainda não descoberto"
                }
                onClick={() => setSelected(entry.id)}
                className={`border p-4 text-left transition-colors ${
                  selected === entry.id
                    ? "border-[#c8aa6e] bg-[#16263f]"
                    : "border-[#463714] bg-[#0a1428] hover:border-[#785a28]"
                } ${isUnlocked ? "" : "opacity-60"}`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold tracking-[0.25em] text-[#0ac8b9]">
                    {entry.category.toUpperCase()}
                  </span>
                  {isUnlocked ? (
                    <BookOpen className="h-4 w-4 text-[#c8aa6e]" aria-hidden />
                  ) : (
                    <Lock className="h-4 w-4 text-[#a09b8c]" aria-hidden />
                  )}
                </span>
                <span className="font-display mt-2 block text-lg font-bold leading-tight text-[#f0e6d2]">
                  {isUnlocked ? entry.title : "Registro selado"}
                </span>
                <span className="font-story mt-1 line-clamp-2 block text-[15px] text-[#a09b8c]">
                  {isUnlocked
                    ? entry.body
                    : "Continue explorando Porto Cinzento para revelar este registro."}
                </span>
              </button>
            );
          })}
        </div>
        <aside className="gold-frame h-fit bg-[#0a1428] p-5 lg:sticky lg:top-24">
          {selectedEntry && unlocked.includes(selectedEntry.id) ? (
            <>
              <p className="text-[10px] font-semibold tracking-[0.3em] text-[#0ac8b9]">
                {selectedEntry.category.toUpperCase()}
              </p>
              <h2 className="font-display mt-2 text-2xl font-black leading-tight">
                {selectedEntry.title}
              </h2>
              <div className="my-4 h-px bg-gradient-to-r from-[#c8aa6e] to-transparent" />
              <p className="font-story text-[18px] leading-relaxed text-[#d8cfb8]">
                {selectedEntry.body}
              </p>
            </>
          ) : (
            <div className="py-8 text-center">
              <Eye className="mx-auto h-10 w-10 text-[#463714]" aria-hidden />
              <p className="font-story mt-3 text-[16px] italic text-[#a09b8c]">
                Selecione um registro descoberto para lê-lo aqui. Os selados
                aguardam suas escolhas.
              </p>
            </div>
          )}
        </aside>
      </div>

      <h2 className="font-display mt-12 flex items-center gap-2 text-2xl font-black tracking-wide">
        <Trophy className="h-6 w-6 text-[#c8aa6e]" aria-hidden /> CONQUISTAS
      </h2>
      <p className="font-story mt-2 max-w-2xl text-lg text-[#a09b8c]">
        {achievements.length} de {ACHIEVEMENTS.length} conquistas deste jogador.
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ACHIEVEMENTS.map((achievement) => {
          const done = achievements.includes(achievement.id);
          return (
            <div
              key={achievement.id}
              className={`border p-4 ${done ? "border-[#c8aa6e] bg-[#16263f]" : "border-[#463714] bg-[#0a1428] opacity-65"}`}
            >
              <p className="flex items-center gap-2">
                {done ? (
                  <Trophy className="h-5 w-5 shrink-0 text-[#c8aa6e]" aria-hidden />
                ) : (
                  <Lock className="h-5 w-5 shrink-0 text-[#a09b8c]" aria-hidden />
                )}
                <span className="font-display text-base font-bold leading-tight">
                  {achievement.title}
                </span>
              </p>
              <p className="font-story mt-1.5 text-[15px] leading-relaxed text-[#a09b8c]">
                {achievement.description}
              </p>
            </div>
          );
        })}
      </div>
    </main>
  );
}


/**
 * v9.0 — Contos da Vila: histórias curtas dos seis moradores, com os
 * retratos em nanquim. Um conto libera quando o perfil já encontrou aquele
 * morador em alguma partida (cena visitada com a voz dele); ler até o fim
 * registra o conto no Codex do perfil.
 */
function TalesScreen({
  visitedNodes,
  codexUnlocked,
  profileName,
  onTaleRead,
}: {
  visitedNodes: string[];
  codexUnlocked: string[];
  profileName: string | null;
  onTaleRead: (tale: NpcTale) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const metNpc = (tale: NpcTale) =>
    visitedNodes.some((nodeId) => {
      const speaker = NODES[nodeId]?.speaker;
      return speaker ? speaker.includes(tale.npc) : false;
    });
  const selected = NPC_TALES.find((tale) => tale.id === selectedId) ?? null;
  const readCount = NPC_TALES.filter((tale) =>
    codexUnlocked.includes(tale.codexId),
  ).length;

  if (selected && metNpc(selected)) {
    const portrait = PORTRAITS[selected.npc];
    const isLast = page >= selected.paragraphs.length - 1;
    return (
      <main className="mx-auto max-w-3xl px-4 pb-12 pt-6">
        <button
          type="button"
          onClick={() => {
            setSelectedId(null);
            setPage(0);
          }}
          className="btn-gold font-display px-4 py-2.5 text-xs font-bold tracking-[0.18em]"
        >
          ← VOLTAR AOS CONTOS
        </button>
        <article className="gold-frame mt-5 bg-[#0a1428] p-5 sm:p-7">
          <div className="flex items-start gap-4">
            {portrait && (
              <img
                src={portrait.neutra}
                alt={portrait.alt}
                className="h-28 w-[84px] shrink-0 border border-[#785a28] object-cover sm:h-36 sm:w-[108px]"
              />
            )}
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-[0.25em] text-[#0ac8b9]">
                CONTO DA VILA
              </p>
              <h1 className="font-display mt-1 text-2xl font-black leading-tight sm:text-3xl">
                {selected.title}
              </h1>
              <p className="font-story mt-1 text-[16px] italic text-[#a09b8c]">
                {selected.npcName} — página {page + 1} de{" "}
                {selected.paragraphs.length}
              </p>
            </div>
          </div>
          <p className="font-story mt-6 min-h-[120px] text-lg leading-relaxed text-[#f0e6d2]">
            {selected.paragraphs[page]}
          </p>
          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="btn-gold font-display px-4 py-2.5 text-xs font-bold tracking-[0.18em] disabled:opacity-40"
            >
              ← ANTERIOR
            </button>
            <span className="flex gap-1.5" aria-hidden>
              {selected.paragraphs.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 w-4 ${i <= page ? "bg-[#c8aa6e]" : "bg-[#463714]"}`}
                />
              ))}
            </span>
            {isLast ? (
              <button
                type="button"
                onClick={() => {
                  onTaleRead(selected);
                  setSelectedId(null);
                  setPage(0);
                }}
                className="btn-play font-display px-5 py-2.5 text-xs font-black tracking-[0.18em]"
              >
                FECHAR O CONTO
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setPage((p) =>
                    Math.min(selected.paragraphs.length - 1, p + 1),
                  )
                }
                className="btn-gold font-display px-4 py-2.5 text-xs font-bold tracking-[0.18em]"
              >
                CONTINUAR →
              </button>
            )}
          </div>
        </article>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-6">
      <h1 className="font-display flex items-center gap-3 text-3xl font-black tracking-wide">
        <ScrollText className="h-8 w-8 text-[#c8aa6e]" aria-hidden /> CONTOS DA
        VILA
      </h1>
      <p className="font-story mt-2 max-w-2xl text-lg leading-relaxed text-[#a09b8c]">
        Histórias curtas dos moradores de Porto Cinzento
        {profileName ? `, guardadas por ${profileName}` : ""}. Cada conto
        libera quando você encontra aquele morador em alguma partida — e ler
        até o fim registra o conto no Codex. {readCount} de {NPC_TALES.length}{" "}
        contos lidos.
      </p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {NPC_TALES.map((tale) => {
          const unlocked = metNpc(tale);
          const read = codexUnlocked.includes(tale.codexId);
          const portrait = PORTRAITS[tale.npc];
          if (!unlocked) {
            return (
              <article
                key={tale.id}
                aria-label={`Conto de ${tale.npcName} bloqueado. ${tale.unlockHint}`}
                className="gold-frame flex flex-col overflow-hidden bg-[#0a1428] opacity-90"
              >
                <div className="relative flex h-40 items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_center,#16263f_0%,#050d1a_75%)]">
                  {portrait && (
                    <img
                      src={portrait.neutra}
                      alt=""
                      aria-hidden
                      className="absolute inset-0 h-full w-full object-cover object-top opacity-25 blur-[2px] grayscale"
                    />
                  )}
                  <Lock className="relative h-10 w-10 text-[#785a28]" aria-hidden />
                  <span className="font-display absolute right-3 top-3 flex items-center gap-1.5 border border-[#463714] bg-[#091428]/90 px-2.5 py-1 text-[10px] font-bold tracking-[0.2em] text-[#a09b8c]">
                    <Lock className="h-3.5 w-3.5" aria-hidden /> BLOQUEADO
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-lg font-black leading-tight text-[#a09b8c]">
                    {tale.npcName}
                  </h2>
                  <p className="font-story mt-2 flex-1 text-[16px] leading-relaxed text-[#a09b8c]">
                    {tale.unlockHint}
                  </p>
                </div>
              </article>
            );
          }
          return (
            <article
              key={tale.id}
              className="gold-frame flex flex-col overflow-hidden bg-[#0a1428]"
            >
              <div className="relative">
                {portrait && (
                  <img
                    src={portrait.neutra}
                    alt={portrait.alt}
                    className="h-40 w-full object-cover object-top"
                  />
                )}
                {read && (
                  <span className="absolute right-3 top-3 flex items-center gap-1.5 border border-[#0ac8b9] bg-[#091428]/90 px-2.5 py-1 text-[10px] font-bold tracking-[0.2em] text-[#0ac8b9]">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden /> NO CODEX
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="font-display text-lg font-black leading-tight">
                  {tale.title}
                </h2>
                <p className="font-story mt-2 flex-1 text-[16px] leading-relaxed text-[#a09b8c]">
                  {tale.npcName} — uma história de antes de você chegar a
                  Porto Cinzento.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(tale.id);
                    setPage(0);
                  }}
                  aria-label={`Ler o conto ${tale.title}, de ${tale.npcName}`}
                  className="btn-gold font-display mt-4 flex min-h-12 w-full items-center justify-center gap-2 px-4 text-sm font-bold tracking-[0.22em]"
                >
                  <BookOpen className="h-4 w-4" aria-hidden />
                  {read ? "LER DE NOVO" : "LER O CONTO"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}

function EndingsGalleryScreen({
  endings,
  endingsMeta,
  profileName,
  unlockedChapter,
}: {
  endings: string[];
  endingsMeta: Record<string, string>;
  profileName: string | null;
  unlockedChapter: ChapterNumber;
}) {
  const groups: { chapter: ChapterNumber | null; label: string }[] = [
    { chapter: 1, label: "Capítulo I" },
    { chapter: 2, label: "Capítulo II" },
    { chapter: 3, label: "Capítulo III" },
    { chapter: 4, label: "Capítulo IV" },
    { chapter: 5, label: "Capítulo V" },
    { chapter: 6, label: "Capítulo VI" },
    { chapter: 7, label: "Capítulo VII" },
    { chapter: null, label: "Final especial" },
  ];
  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-6">
      <h1 className="font-display flex items-center gap-3 text-3xl font-black tracking-wide">
        <Trophy className="h-8 w-8 text-[#c8aa6e]" aria-hidden /> GALERIA DE FINAIS
      </h1>
      <p className="font-story mt-2 max-w-2xl text-lg leading-relaxed text-[#a09b8c]">
        Os {TOTAL_ENDINGS} finais de A Maré que Sussurra
        {profileName ? ` descobertos por ${profileName}` : ""}:{" "}
        {endings.length} de {TOTAL_ENDINGS}. Os que faltam aparecem como
        silhueta, sem título nem spoiler — a maré guarda os nomes.
      </p>
      {groups.map((group) => {
        const entries = ENDING_CATALOG.filter((e) => e.chapter === group.chapter);
        if (!entries.length) return null;
        const chapterLocked =
          group.chapter !== null && group.chapter > unlockedChapter;
        return (
          <section key={group.label} className="mt-8">
            <h2 className="font-display text-sm font-black tracking-[0.25em] text-[#c8aa6e]">
              {group.label.toUpperCase()}
              {chapterLocked ? " • BLOQUEADO NESTE PERFIL" : ""}
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {entries.map((entry) => {
                const discovered = endings.includes(entry.id);
                const discoveredAt = endingsMeta[entry.id];
                if (!discovered) {
                  return (
                    <article
                      key={entry.id}
                      aria-label="Final ainda não descoberto"
                      className="border border-[#463714] bg-[#0a1428] p-5 opacity-80"
                    >
                      <div className="flex h-20 items-center justify-center bg-[radial-gradient(ellipse_at_center,#16263f_0%,#050d1a_78%)]">
                        <Eye className="h-10 w-10 text-[#463714]" aria-hidden />
                      </div>
                      <h3 className="font-display mt-3 text-lg font-black tracking-[0.2em] text-[#a09b8c]">
                        ???
                      </h3>
                      <p className="font-story mt-1 flex items-center gap-1.5 text-[15px] italic text-[#a09b8c]">
                        <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden />
                        Final ainda não descoberto
                        {profileName ? ` por ${profileName}` : ""}.
                      </p>
                    </article>
                  );
                }
                return (
                  <article
                    key={entry.id}
                    className="gold-frame bg-[#0a1428] p-5"
                  >
                    <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.25em] text-[#0ac8b9]">
                      <Trophy className="h-4 w-4" aria-hidden />
                      {group.label.toUpperCase()} • DESCOBERTO
                    </p>
                    <h3 className="font-display mt-2 text-lg font-black leading-tight text-[#f0e6d2]">
                      {entry.title}
                    </h3>
                    <p className="font-story mt-1.5 text-[16px] italic leading-relaxed text-[#d8cfb8]">
                      {entry.subtitle}
                    </p>
                    <p className="mt-3 text-xs tracking-wider text-[#a09b8c]">
                      {profileName ? `${profileName} • ` : ""}
                      {discoveredAt
                        ? `descoberto em ${new Date(discoveredAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" })}`
                        : "descoberto neste perfil"}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </main>
  );
}

function RouteMapScreen({
  visited,
  profileName,
  unlockedChapter,
}: {
  visited: string[];
  profileName: string | null;
  unlockedChapter: ChapterNumber;
}) {
  const visitedSet = new Set(visited);
  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-6">
      <h1 className="font-display flex items-center gap-3 text-3xl font-black tracking-wide">
        <Route className="h-8 w-8 text-[#c8aa6e]" aria-hidden /> MAPA DE ROTAS
      </h1>
      <p className="font-story mt-2 max-w-2xl text-lg leading-relaxed text-[#a09b8c]">
        Os caminhos que {profileName ?? "você"} já percorreu em Porto
        Cinzento, capítulo a capítulo. Cenas não visitadas aparecem só como
        sombra — sem nome, sem spoiler.
      </p>
      {([1, 2, 3, 4, 5, 6, 7] as ChapterNumber[]).map((chapter) => {
        const chapterNodes = Object.values(NODES).filter(
          (node) =>
            chapterOfNodeId(node.id) === chapter && !INTERLUDE_NODES.has(node.id),
        );
        const visitedInChapter = visited.filter(
          (nodeId) =>
            chapterOfNodeId(nodeId) === chapter && !INTERLUDE_NODES.has(nodeId),
        );
        const locked = chapter > unlockedChapter;
        const locations: string[] = [];
        for (const nodeId of visitedInChapter) {
          const location = NODES[nodeId]?.location;
          if (location && !locations.includes(location)) locations.push(location);
        }
        const percent = chapterNodes.length
          ? Math.round((visitedInChapter.length / chapterNodes.length) * 100)
          : 0;
        return (
          <section
            key={chapter}
            className="gold-frame mt-5 bg-[#0a1428] p-5"
            aria-label={
              locked
                ? `Capítulo ${CHAPTER_ROMAN[chapter]} bloqueado neste perfil`
                : `Rotas do Capítulo ${CHAPTER_ROMAN[chapter]}: ${visitedInChapter.length} de ${chapterNodes.length} cenas visitadas`
            }
          >
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display text-lg font-black tracking-wide">
                CAPÍTULO {CHAPTER_ROMAN[chapter]}
                {!locked && CHAPTERS[chapter - 1]
                  ? ` — ${CHAPTERS[chapter - 1]?.title.toUpperCase()}`
                  : ""}
              </h2>
              {locked ? (
                <span className="flex items-center gap-1.5 border border-[#463714] px-2.5 py-1 text-[10px] font-bold tracking-[0.2em] text-[#a09b8c]">
                  <Lock className="h-3.5 w-3.5" aria-hidden /> BLOQUEADO
                </span>
              ) : (
                <span className="text-xs font-semibold tracking-wider text-[#0ac8b9]">
                  {visitedInChapter.length} de {chapterNodes.length} cenas • {percent}%
                </span>
              )}
            </div>
            {locked ? (
              <p className="font-story mt-2 text-[16px] italic text-[#a09b8c]">
                Conclua o capítulo anterior neste perfil para revelar este
                mapa. Nada aqui estraga a experiência.
              </p>
            ) : (
              <>
                <div
                  className="mt-3 h-2 border border-[#463714] bg-[#050d1a]"
                  role="progressbar"
                  aria-valuenow={percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Progresso de rotas do Capítulo ${CHAPTER_ROMAN[chapter]}: ${percent}%`}
                >
                  <div
                    className="h-full bg-gradient-to-r from-[#785a28] to-[#c8aa6e]"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                {locations.length ? (
                  <ol className="mt-4 flex flex-wrap items-center gap-2">
                    {locations.map((location, index) => (
                      <li key={location} className="flex items-center gap-2">
                        {index > 0 && (
                          <span aria-hidden className="text-[#785a28]">→</span>
                        )}
                        <span className="border border-[#785a28] bg-[#0e1a2e] px-2.5 py-1.5 text-xs font-semibold tracking-wide text-[#f0e6d2]">
                          {location}
                        </span>
                      </li>
                    ))}
                    {visitedInChapter.length < chapterNodes.length && (
                      <li className="flex items-center gap-2">
                        <span aria-hidden className="text-[#463714]">→</span>
                        <span className="border border-[#463714] bg-[#050d1a] px-2.5 py-1.5 text-xs font-semibold tracking-[0.2em] text-[#a09b8c]">
                          ??? × {chapterNodes.length - visitedInChapter.length} cenas
                          na sombra
                        </span>
                      </li>
                    )}
                  </ol>
                ) : (
                  <p className="font-story mt-3 text-[16px] italic text-[#a09b8c]">
                    Nenhuma cena visitada ainda neste capítulo. A rota inteira
                    está na sombra.
                  </p>
                )}
                <p className="mt-3 text-xs text-[#a09b8c]">
                  {visitedSet.size} cenas visitadas no total neste perfil
                  (incluindo sonhos, rituais e interlúdios).
                </p>
              </>
            )}
          </section>
        );
      })}
    </main>
  );
}

function SettingsScreen({
  settings,
  difficulty,
  onDifficultyChange,
  onChange,
  onBack,
  onReset,
  saves,
  profileName,
  onDeleteSave,
  hasProfile,
  onCreateProfile,
}: {
  settings: Settings;
  difficulty: Difficulty;
  onDifficultyChange: (next: Difficulty) => void;
  onChange: (next: Settings) => void;
  onBack: () => void;
  onReset: () => void;
  saves: SaveRow[];
  profileName: string;
  onDeleteSave: (slot: number) => void;
  hasProfile: boolean;
  onCreateProfile: () => void;
}) {
  const segment = <T extends string>(
    label: string,
    value: T,
    options: { value: T; label: string }[],
    apply: (v: T) => void,
  ) => (
    <div className="border border-[#463714] bg-[#0e1a2e] p-4">
      <p className="font-display text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">
        {label.toUpperCase()}
      </p>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => apply(option.value)}
            className={`px-3.5 py-2.5 text-sm font-semibold ${
              value === option.value
                ? "border border-[#c8aa6e] bg-[#16263f] text-[#f0e6d2]"
                : "border border-[#463714] text-[#a09b8c] hover:border-[#785a28]"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );

  const toggle = (
    label: string,
    description: string,
    value: boolean,
    apply: (v: boolean) => void,
    icon?: React.ReactNode,
  ) => (
    <div className="flex items-center gap-4 border border-[#463714] bg-[#0e1a2e] p-4">
      <div className="min-w-0 flex-1">
        <p className="font-display flex items-center gap-2 text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">
          {icon}
          {label.toUpperCase()}
        </p>
        <p className="font-story mt-1 text-[15px] text-[#a09b8c]">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        aria-label={label}
        onClick={() => apply(!value)}
        className={`relative h-8 w-14 shrink-0 rounded-full border transition-colors ${
          value ? "border-[#0ac8b9] bg-[#005a82]" : "border-[#463714] bg-[#050d1a]"
        }`}
      >
        <span
          className={`absolute top-1 rounded-full bg-[#f0e6d2] transition-all ${
            value ? "left-7" : "left-1"
          }`}
          style={{ height: 22, width: 22 }}
        />
      </button>
    </div>
  );

  const slider = (
    label: string,
    value: number,
    apply: (v: number) => void,
  ) => (
    <div className="border border-[#463714] bg-[#0e1a2e] p-4">
      <label
        htmlFor={`volume-${label}`}
        className="font-display flex items-center justify-between text-xs font-bold tracking-[0.25em] text-[#c8aa6e]"
      >
        {label.toUpperCase()}
        <span className="tabular-nums text-[#f0e6d2]">{value}%</span>
      </label>
      <input
        id={`volume-${label}`}
        type="range"
        min={0}
        max={100}
        step={5}
        value={value}
        aria-label={label}
        onChange={(e) => apply(Number(e.target.value))}
        className="mt-3 w-full accent-[#c8aa6e]"
      />
    </div>
  );

  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<number | null>(null);

  return (
    <main className="mx-auto max-w-3xl px-4 pb-12 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display min-w-0 break-words text-2xl font-black tracking-wide sm:text-3xl">CONFIGURAÇÕES</h1>
        <button
          type="button"
          onClick={onBack}
          className="btn-gold font-display px-4 py-2.5 text-xs font-bold tracking-[0.2em]"
        >
          VOLTAR
        </button>
      </div>

      <h2 className="font-display mt-8 text-sm font-black tracking-[0.25em] text-[#c8aa6e]">
        {hasProfile ? `DIFICULDADE DE ${profileName.toUpperCase()}` : "DIFICULDADE"}
      </h2>
      {!hasProfile && (
        <div className="mt-3 flex flex-wrap items-center gap-3 border border-[#463714] bg-[#0e1a2e] p-4">
          <p className="font-story min-w-0 flex-1 text-[16px] text-[#a09b8c]">
            A dificuldade é de cada jogador. Crie um perfil para escolher o
            modo — as outras configurações abaixo já funcionam.
          </p>
          <button
            type="button"
            onClick={onCreateProfile}
            className="btn-play font-display shrink-0 px-4 py-2.5 text-xs font-black tracking-[0.18em]"
          >
            CRIAR PERFIL
          </button>
        </div>
      )}
      <div className="mt-3 grid gap-2 sm:grid-cols-3" role="group" aria-label="Dificuldade">
        {(Object.keys(DIFFICULTY_INFO) as Difficulty[]).map((mode) => (
          <button
            key={mode}
            type="button"
            disabled={!hasProfile}
            aria-pressed={hasProfile && difficulty === mode}
            onClick={() => onDifficultyChange(mode)}
            className={`border p-3.5 text-left ${
              difficulty === mode
                ? "border-[#c8aa6e] bg-[#16263f]"
                : "border-[#463714] bg-[#0e1a2e] hover:border-[#785a28]"
            }`}
          >
            <span className="font-display block text-sm font-black tracking-[0.18em] text-[#f0e6d2]">
              {DIFFICULTY_INFO[mode].label.toUpperCase()}
              {hasProfile && difficulty === mode ? " ✓ ATIVO" : ""}
            </span>
            <span className="font-story mt-1 block text-[14px] leading-snug text-[#a09b8c]">
              {DIFFICULTY_INFO[mode].description}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-[#a09b8c]">
        Mudar de modo vale daqui em diante, sem punição retroativa nem apagar
        progresso. O final de loucura aos 120h existe nos três modos.
      </p>

      <h2 className="font-display mt-8 text-sm font-black tracking-[0.25em] text-[#c8aa6e]">
        LEITURA E ACESSIBILIDADE
      </h2>
      <div className="mt-3 grid gap-3">
        {segment("Velocidade do texto", settings.textSpeed, [
          { value: "lenta", label: "Lenta" },
          { value: "normal", label: "Normal" },
          { value: "rapida", label: "Rápida" },
          { value: "instantanea", label: "Instantânea" },
        ], (v) => onChange({ ...settings, textSpeed: v }))}
        {segment("Tamanho da fonte da história", settings.fontSize, [
          { value: "pequena", label: "Pequena" },
          { value: "media", label: "Média" },
          { value: "grande", label: "Grande" },
        ], (v) => onChange({ ...settings, fontSize: v }))}
        {segment("Velocidade do modo automático", settings.autoSpeed, [
          { value: "lenta", label: "Lenta" },
          { value: "normal", label: "Normal" },
          { value: "rapida", label: "Rápida" },
        ], (v) => onChange({ ...settings, autoSpeed: v }))}
        {toggle(
          "Abrir cenas no modo imersivo",
          "A história ocupa a tela inteira: a ilustração vira o fundo, relógio, sono e clareza viram uma barrinha discreta no topo e o texto lê num painel confortável. Dentro da cena, o botão IMERSIVO entra e o botão SAIR sai — a preferência fica lembrada.",
          settings.immersiveScenes,
          (v) => onChange({ ...settings, immersiveScenes: v }),
          <Maximize2 className="h-4 w-4" aria-hidden />,
        )}
        {toggle(
          "Reduzir animações",
          "Desliga transições de cena, tremores, pulsos e movimentos da interface.",
          settings.reduceMotion,
          (v) => onChange({ ...settings, reduceMotion: v }),
          <Pause className="h-4 w-4" aria-hidden />,
        )}
        {toggle(
          "Alto contraste",
          "Texto e bordas mais fortes para leitura em qualquer luz.",
          settings.highContrast,
          (v) => onChange({ ...settings, highContrast: v }),
          <Eye className="h-4 w-4" aria-hidden />,
        )}
        {toggle(
          "Fonte mais legível",
          "Fonte sem serifa, com espaçamento maior entre letras e linhas na história.",
          settings.readableFont,
          (v) => onChange({ ...settings, readableFont: v }),
          <BookOpen className="h-4 w-4" aria-hidden />,
        )}
        {toggle(
          "Efeitos visuais",
          "Vinheta sombria, tremor ao perder clareza, sombras das alucinações e transições de cena.",
          settings.effects,
          (v) => onChange({ ...settings, effects: v }),
          <Sparkles className="h-4 w-4" aria-hidden />,
        )}
      </div>

      <h2 className="font-display mt-8 text-sm font-black tracking-[0.25em] text-[#c8aa6e]">
        SOM
      </h2>
      <div className="mt-3 grid gap-3">
        {toggle(
          "Paisagem sonora",
          "Mar, vento do farol, ambiente da vila e da cidade submersa, sussurros que crescem com a privação de sono, tema de menu e cliques discretos. Começa só depois do primeiro toque.",
          settings.ambientSound,
          (v) => onChange({ ...settings, ambientSound: v, muted: v ? settings.muted : settings.muted }),
          settings.ambientSound && !settings.muted ? (
            <Volume2 className="h-4 w-4" aria-hidden />
          ) : (
            <VolumeX className="h-4 w-4" aria-hidden />
          ),
        )}
        {toggle(
          "Silenciar tudo",
          "Corta todo o som do jogo sem perder os volumes escolhidos.",
          settings.muted,
          (v) => onChange({ ...settings, muted: v }),
          <VolumeX className="h-4 w-4" aria-hidden />,
        )}
        {slider("Volume geral", settings.volumeMaster, (v) =>
          onChange({ ...settings, volumeMaster: v }),
        )}
        {slider("Volume do ambiente", settings.volumeAmbient, (v) =>
          onChange({ ...settings, volumeAmbient: v }),
        )}
        {slider("Volume dos efeitos", settings.volumeEffects, (v) =>
          onChange({ ...settings, volumeEffects: v }),
        )}
        {toggle(
          "Confirmar ao sair da partida",
          "Pergunta antes de voltar ao menu durante o jogo. O progresso é salvo automaticamente de qualquer forma.",
          settings.confirmExit,
          (v) => onChange({ ...settings, confirmExit: v }),
          <Shield className="h-4 w-4" aria-hidden />,
        )}
      </div>

      <h2 className="font-display mt-10 flex items-center gap-2 text-lg font-black tracking-[0.2em] text-[#c8aa6e]">
        <Shield className="h-5 w-5" aria-hidden /> PROTEÇÃO DO JOGO
      </h2>
      <p className="font-story mt-2 text-[16px] leading-relaxed text-[#a09b8c]">
        {hasProfile ? (
          <>
            Os saves abaixo pertencem ao perfil de <strong>{profileName}</strong>.
            Cada jogador tem os seus; apagar um save ou o progresso deste
            perfil é permanente e não afeta os outros.
          </>
        ) : (
          "Nenhum perfil criado ainda — quando houver um jogador, os saves dele aparecem aqui."
        )}
      </p>
      <div className="mt-4 grid gap-3">
        {saves.length === 0 ? (
          <p className="font-story border border-[#463714] bg-[#0e1a2e] p-4 text-[#a09b8c]">
            Nenhum save guardado para {profileName} no momento.
          </p>
        ) : (
          saves.map((row) => (
            <div
              key={row.slot}
              className="flex flex-wrap items-center gap-2.5 border border-[#463714] bg-[#0e1a2e] px-3 py-3 sm:gap-3 sm:px-4"
            >
              <Save className="h-5 w-5 shrink-0 text-[#c8aa6e]" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="font-display break-words text-sm font-bold tracking-wider">
                  {row.slot === 0
                    ? "AUTOMÁTICO"
                    : row.label
                      ? row.label.toUpperCase()
                      : `ESPAÇO ${row.slot}`}{" "}
                  — {row.locationLabel.toUpperCase()}
                </p>
                <p className="truncate text-xs text-[#a09b8c]">
                  {row.playerName} • Dia {row.day}, {formatClock(row.clockMinutes)} •{" "}
                  {formatSaveDate(row.updatedAt)}
                </p>
              </div>
              {confirmDeleteSlot === row.slot ? (
                <span className="flex shrink-0 flex-col gap-1.5">
                  <button
                    type="button"
                    aria-label={`Confirmar apagar save ${row.slot === 0 ? "automático" : `do espaço ${row.slot}`}`}
                    onClick={() => {
                      onDeleteSave(row.slot);
                      setConfirmDeleteSlot(null);
                    }}
                    className="border border-[#c0392b] bg-[#3d0f0f] px-3 py-2.5 text-xs font-black text-[#f0e6d2]"
                  >
                    APAGAR MESMO
                  </button>
                  <button
                    type="button"
                    aria-label="Cancelar apagar save"
                    onClick={() => setConfirmDeleteSlot(null)}
                    className="btn-gold px-3 py-2 text-xs font-bold"
                  >
                    CANCELAR
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  aria-label={`Apagar save ${row.slot === 0 ? "automático" : `do espaço ${row.slot}`}`}
                  onClick={() => setConfirmDeleteSlot(row.slot)}
                  className="flex min-h-11 items-center gap-1.5 border border-[#463714] px-3 py-2.5 text-xs font-semibold text-[#e0b4a8] hover:border-[#c0392b]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden /> Apagar
                </button>
              )}
            </div>
          ))
        )}
        {hasProfile && (
          <button
            type="button"
            onClick={onReset}
            className="font-display flex items-center justify-center gap-2 border border-[#c0392b] bg-[#2a0d0d] px-4 py-3.5 text-sm font-black tracking-[0.2em] text-[#f0e6d2]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
            APAGAR O PROGRESSO DE {profileName.toUpperCase()}
          </button>
        )}
      </div>
    </main>
  );
}

function CreditsScreen() {
  return (
    <main className="mx-auto max-w-3xl px-4 pb-12 pt-6">
      <h1 className="font-display text-3xl font-black tracking-wide">CRÉDITOS</h1>
      <div className="gold-frame mt-6 overflow-hidden bg-[#0a1428]">
        <img
          src={SCENES.abismo.src}
          alt={SCENES.abismo.alt}
          className="h-52 w-full object-cover"
        />
        <div className="space-y-5 p-6">
          <div>
            <h2 className="font-display text-xl font-black">A MARÉ QUE SUSSURRA</h2>
            <p className="font-story mt-1 text-[16px] italic text-[#a09b8c]">
              Crônicas do Abismo — sete capítulos, do Farol de Pedra Negra
              ao epílogo da maré baixa, liberados em ordem para cada
              jogador. Versão {GAME_VERSION}, a versão oficial.
            </p>
            <p className="mt-3 border border-[#c8aa6e]/50 bg-[#0e1a2e] px-4 py-3 text-center">
              <span className="block text-[10px] tracking-[0.35em] text-[#a09b8c]">
                CRIADO POR
              </span>
              <span className="font-display mt-1 block text-2xl font-black tracking-wider text-[#c8aa6e]">
                {CREATOR}
              </span>
            </p>
          </div>
          <dl className="grid gap-4 text-[16px] sm:grid-cols-2">
            <div>
              <dt className="font-display text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">HISTÓRIA E GAME DESIGN</dt>
              <dd className="font-story mt-1 text-[#d8cfb8]">
                Narrativa original de terror cósmico, escrita para este jogo no
                espírito de H. P. Lovecraft — com tempo por ação, relógio,
                sono, alucinações, rituais, memória dos NPCs, reputação,
                álbum de lugares, vinte e dois finais de capítulo e o final
                especial de loucura aos cinco dias acordado.
              </dd>
            </div>
            <div>
              <dt className="font-display text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">ARTE DAS CENAS</dt>
              <dd className="font-story mt-1 text-[#d8cfb8]">
                Desenhos em nanquim preto e branco sobre papel de mapa de
                tesouro, gerados para o jogo — incluindo os retratos de
                Silas, Dona Odete, Inês, Marta, Anselmo e Lívia, com
                expressões neutra, tensa e estranha.
              </dd>
            </div>
            <div>
              <dt className="font-display text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">INTERFACE</dt>
              <dd className="font-story mt-1 text-[#d8cfb8]">
                Menu e botões customizados inspirados nos clientes de jogos
                competitivos — molduras douradas, azul-marinho abissal e o
                botão JOGAR monumental.
              </dd>
            </div>
            <div>
              <dt className="font-display text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">O ARCO FINAL</dt>
              <dd className="font-story mt-1 text-[#d8cfb8]">
                Os Capítulos V e VI, os mais longos do jogo, fecham o arco —
                e o Capítulo VII, “A Maré Baixa”, é o epílogo: o dia seguinte
                à última noite, conforme o seu final e a memória da vila.
                Perfis, saves, Codex, conquistas e álbum são mantidos — e
                cada capítulo libera o seguinte ao ser concluído.
              </dd>
            </div>
          </dl>
          <p className="font-story border-t border-[#463714] pt-4 text-center text-[15px] italic text-[#a09b8c]">
            “Não olhe para a lente quando ela olhar para você.”
          </p>
        </div>
      </div>
    </main>
  );
}

function GameScreen({
  paused,
  game,
  settings,
  difficulty,
  readNodes,
  onReadNode,
  muted,
  onToggleMute,
  onToggleImmersive,
  shake,
  endingsCount,
  onAdvance,
  onChoose,
  onFalseChoice,
  onPause,
  onInventory,
  onBacklog,
  onRestart,
  onLoad,
  onContinueChapter,
  onMenu,
  onCodex,
  onAlbum,
  onFinais,
  onNewGamePlus,
}: {
  paused: boolean;
  game: GameState;
  settings: Settings;
  difficulty: Difficulty;
  readNodes: Set<string>;
  onReadNode: (nodeId: string) => void;
  muted: boolean;
  onToggleMute: () => void;
  onToggleImmersive: (next: boolean) => void;
  shake: boolean;
  endingsCount: number;
  onAdvance: (nextId: string) => void;
  onChoose: (choice: Choice) => void;
  onFalseChoice: () => void;
  onPause: () => void;
  onInventory: () => void;
  onBacklog: () => void;
  onRestart: () => void;
  onLoad: () => void;
  onContinueChapter: (chapter: ChapterNumber) => void;
  onMenu: () => void;
  onCodex: () => void;
  onAlbum: () => void;
  onFinais: () => void;
  onNewGamePlus: () => void;
}) {
  const [autoMode, setAutoMode] = useState(false);
  const lastTapAt = useRef(0);
  const [skipMode, setSkipMode] = useState(false);
  const node = NODES[game.nodeId];
  const resolved = useMemo(
    () =>
      node
        ? resolveNodeText(node, game)
        : { text: "", speaker: undefined as string | undefined },
    // Variantes dependem de flags/histórico; recalcular a cada cena basta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [node, game.nodeId, game.playerName],
  );
  const fullText = resolved.text;
  const [shown, setShown] = useState(0);

  const speedMs =
    settings.textSpeed === "lenta"
      ? 48
      : settings.textSpeed === "rapida"
        ? 9
        : settings.textSpeed === "instantanea"
          ? 0
          : 24;

  useEffect(() => {
    setShown(speedMs === 0 ? fullText.length : 0);
    if (speedMs === 0) return;
    const interval = window.setInterval(() => {
      setShown((prev) => {
        if (prev >= fullText.length) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, speedMs);
    return () => window.clearInterval(interval);
    // Restart typing for each new node / text.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.nodeId, fullText]);

  const typingDone = shown >= fullText.length;
  const nodeChoices = node ? visibleChoices(node.choices, game) : [];

  // Marca a cena como lida neste perfil quando o texto termina de aparecer.
  useEffect(() => {
    if (node && typingDone) onReadNode(node.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node?.id, typingDone]);

  // Modo automático: avança sozinho e pausa em escolhas e finais.
  useEffect(() => {
    if (paused || !autoMode || !node || !typingDone || !node.next) return;
    if (node.ending || nodeChoices.length > 0) return;
    const base =
      settings.autoSpeed === "lenta"
        ? 2600
        : settings.autoSpeed === "rapida"
          ? 900
          : 1700;
    const perChar =
      settings.autoSpeed === "lenta" ? 18 : settings.autoSpeed === "rapida" ? 6 : 11;
    const timer = window.setTimeout(
      () => onAdvance(node.next as string),
      base + fullText.length * perChar,
    );
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, autoMode, node?.id, typingDone, settings.autoSpeed]);

  // Pular apenas texto já lido por este perfil: para em escolhas, cenas
  // não lidas e finais. Nunca pula conteúdo novo.
  useEffect(() => {
    if (paused || !skipMode || !node) return;
    if (node.ending || nodeChoices.length > 0 || !node.next || !readNodes.has(node.id)) {
      setSkipMode(false);
      return;
    }
    if (!typingDone) {
      setShown(fullText.length);
      return;
    }
    const timer = window.setTimeout(() => onAdvance(node.next as string), 160);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, skipMode, node?.id, typingDone]);

  // --- v9.1: Modo Imersivo -------------------------------------------------
  // Layout próprio de leitura em tela cheia: funciona mesmo onde a
  // Fullscreen API não existe (WebView/iOS). Quando a API existe, ela é
  // pedida junto; sair do fullscreen do navegador sai do modo também.
  // A preferência vive nas configurações do aparelho (settings), então a
  // próxima cena abre do jeito que o jogador deixou.
  const [immersive, setImmersive] = useState(settings.immersiveScenes);
  const immersiveRef = useRef(immersive);
  immersiveRef.current = immersive;
  const [hudAwake, setHudAwake] = useState(true);
  const hudIdleTimer = useRef<number | null>(null);

  const wakeHud = useCallback(() => {
    setHudAwake(true);
    if (hudIdleTimer.current !== null) window.clearTimeout(hudIdleTimer.current);
    // Com "reduzir animações" ligado, a barrinha nunca esmaece.
    if (settings.reduceMotion) return;
    hudIdleTimer.current = window.setTimeout(() => setHudAwake(false), 4000);
  }, [settings.reduceMotion]);

  useEffect(() => {
    if (immersive) wakeHud();
    return () => {
      if (hudIdleTimer.current !== null) window.clearTimeout(hudIdleTimer.current);
    };
  }, [immersive, wakeHud]);

  const enterImmersive = useCallback(() => {
    setImmersive(true);
    onToggleImmersive(true);
    try {
      const el = document.documentElement as HTMLElement & {
        webkitRequestFullscreen?: () => Promise<void> | void;
      };
      const request = el.requestFullscreen ?? el.webkitRequestFullscreen;
      const result = request?.call(el);
      if (result && typeof (result as Promise<void>).catch === "function") {
        (result as Promise<void>).catch(() => {
          // Sem permissão/iframe sem allowfullscreen: o layout imersivo
          // próprio continua valendo, sem erro para o jogador.
        });
      }
    } catch {
      // Fullscreen indisponível: o layout imersivo próprio basta.
    }
  }, [onToggleImmersive]);

  const exitImmersive = useCallback(() => {
    immersiveRef.current = false;
    setImmersive(false);
    onToggleImmersive(false);
    try {
      if (document.fullscreenElement) {
        const done = document.exitFullscreen();
        if (done && typeof done.catch === "function") done.catch(() => {});
      }
    } catch {
      // Nada a sair: o layout já voltou ao normal.
    }
  }, [onToggleImmersive]);

  // Sair do fullscreen do navegador (Esc do navegador, gesto do sistema)
  // sai do modo imersivo junto.
  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement && immersiveRef.current) {
        setImmersive(false);
        onToggleImmersive(false);
      }
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, [onToggleImmersive]);

  // Esc sai do modo imersivo quando o fullscreen do navegador não está
  // ativo (nesse caso o próprio navegador cuida da tecla). Modais abertos
  // (pausa, diário…) têm seu próprio Esc e não devem fechar o modo.
  useEffect(() => {
    if (!immersive) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || paused) return;
      if (document.fullscreenElement) return;
      exitImmersive();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [immersive, paused, exitImmersive]);

  if (!node) {
    return (
      <main className="flex screen-h items-center justify-center px-4 text-center">
        <div>
          <p className="font-story text-lg text-[#a09b8c]">
            Esta cena se perdeu na maré.
          </p>
          <button
            type="button"
            onClick={onMenu}
            className="btn-gold font-display mt-5 px-6 py-3 text-sm font-bold tracking-[0.2em]"
          >
            VOLTAR AO MENU
          </button>
        </div>
      </main>
    );
  }

  const typing = shown < fullText.length;
  // No modo imersivo a entrelinha abre um pouco mais: leitura longa e
  // confortável, respeitando o tamanho de fonte que o jogador escolheu.
  const leadingClass = immersive ? "leading-[1.9]" : "leading-relaxed";
  const fontClass =
    settings.fontSize === "pequena"
      ? `text-[17px] ${leadingClass}`
      : settings.fontSize === "grande"
        ? `text-[23px] ${leadingClass}`
        : `text-[20px] ${leadingClass}`;

  const level = hallucinationLevel(game, difficulty);
  // v9.0: páginas do diário de Tobias — interação opcional NOVA oferecida
  // nas cenas hospedeiras, sem alterar o texto nem as escolhas originais:
  // some desta partida quando a página é guardada (flag da página).
  const diaryPage = DIARY_PAGE_BY_HOST[node.id];
  const choices =
    diaryPage && !node.ending && !game.flags.includes(diaryPage.itemId)
      ? [
          ...nodeChoices,
          {
            label: "Vasculhar este lugar com calma",
            hint: `Páginas soltas de um diário antigo podem estar escondidas por aqui… (${diaryPage.title})`,
            minutes: 15,
            next: diaryPage.nodeId,
          } as Choice,
        ]
      : nodeChoices;
  const showFalseChoice =
    level >= 3 &&
    !node.ending &&
    !INTERLUDE_NODES.has(node.id) &&
    !DIARY_PAGES.some((page) => page.nodeId === node.id) &&
    !game.flags.includes(`voz_${node.id}`);

  const tapGuard = () => {
    const now = Date.now();
    if (now - lastTapAt.current < 300) return false;
    lastTapAt.current = now;
    return true;
  };
  const handleDialogueTap = () => {
    if (!tapGuard()) return;
    if (typing) {
      setShown(fullText.length);
      return;
    }
    if (node.next) onAdvance(node.next);
  };

  const fatigueColor =
    game.fatigue < 45 ? "#0ac8b9" : game.fatigue < 70 ? "#c8aa6e" : "#c0392b";
  const lucidityColor =
    game.lucidity > 55 ? "#0ac8b9" : game.lucidity > 28 ? "#c8aa6e" : "#c0392b";

  // Peças compartilhadas pelos dois layouts da cena (normal e imersivo):
  // arte da cena, linha de avisos do sono, grade de escolhas e os botões
  // de leitura. O que muda é só a moldura ao redor de cada peça.
  const sceneArt = (
    <>
      <img
        key={node.scene}
        src={SCENES[node.scene].src}
        alt={SCENES[node.scene].alt}
        className={`h-full w-full object-cover ${settings.effects && !settings.reduceMotion ? "scene-in" : ""}`}
        style={
          settings.effects && level >= 2
            ? { filter: `contrast(${1 + level * 0.08}) saturate(${1 - level * 0.15}) brightness(${1 - level * 0.06})` }
            : undefined
        }
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050d1a]/70 via-transparent to-[#091428]/25" />
      {settings.effects && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 transition-colors duration-700"
          style={{
            background:
              game.clockMinutes < 300 || game.clockMinutes >= 1320
                ? "rgba(4,10,34,0.38)"
                : game.clockMinutes < 420
                  ? "rgba(255,166,88,0.13)"
                  : game.clockMinutes >= 1080
                    ? "rgba(146,64,24,0.16)"
                    : "transparent",
          }}
        />
      )}
      {settings.effects && level >= 2 && !node.ending && (
        <div
          aria-hidden
          className="pointer-events-none absolute right-[8%] top-[12%] h-56 w-24 rounded-[50%] bg-black/55 blur-2xl"
          style={{ opacity: level >= 3 ? 0.85 : 0.5 }}
        />
      )}
      {settings.effects && (game.lucidity <= 28 || level >= 3) && !node.ending && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 45%, rgba(120,10,10,0.45) 100%)",
          }}
        />
      )}
      {immersive && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050d1a]/85 via-[#050d1a]/20 to-[#050d1a]/50"
        />
      )}
    </>
  );

  const statusLine = !node.ending ? (
    <p
      role="status"
      className={`px-3 pb-1.5 text-center text-[11px] font-semibold leading-snug tracking-[0.14em] ${immersive ? "bg-[#050d1a]/70 py-1" : ""} ${
        sleepStage(sleepState(game).awakeMinutes).index >= 4
          ? "text-[#e08a7a]"
          : level >= 2
            ? "text-[#c8aa6e]"
            : "text-[#a09b8c]"
      }`}
    >
      ACORDADO HÁ {formatAwake(sleepState(game).awakeMinutes).toUpperCase()}{" "}
      • {sleepStage(sleepState(game).awakeMinutes).label.toUpperCase()}
      {sleepState(game).awakeMinutes >= 120 * 60
        ? " • CINCO DIAS ACORDADO"
        : sleepState(game).awakeMinutes >= 108 * 60
          ? " • FALTAM MENOS DE 12H PARA AS 120H — DURMA"
          : sleepState(game).awakeMinutes >= 96 * 60
            ? " • AOS 120H, O FINAL DE LOUCURA"
            : level === 1
              ? " • SUSSURROS LEVES — PROCURE DORMIR"
              : level === 2
                ? " • FIGURAS NA BORDA DA VISÃO"
                : level >= 3
                  ? " • A VOZ ESTÁ RESPONDENDO"
                  : ""}
    </p>
  ) : null;

  const choicesGrid = (
    <div className={`mx-auto grid gap-2.5 ${immersive ? "max-w-[68ch]" : "max-w-xl"}`}>
      {choices.map((choice) => {
        const lock = choiceLock(choice, game, difficulty);
        const effective = effectiveChoiceMinutes(choice, game);
        const minutes = effective.minutes;
        const wake = formatClock(
          (game.clockMinutes + minutes) % 1440,
        );
        const timeBadge = choice.sleep
          ? `Dormir ${choice.sleep.hours}h → acorda ${wake}`
          : `+${formatDuration(minutes)} → ${wake}`;
        return (
          <button
            key={choice.label}
            type="button"
            disabled={!!lock}
            aria-label={lock ? `${choice.label} (${lock})` : choice.label}
            onClick={() => {
              if (tapGuard()) onChoose(choice);
            }}
            className="btn-choice fade-up min-h-[52px] px-4 py-3 text-left sm:px-5"
          >
            <span className="font-story flex items-center gap-2.5 text-[18px] font-semibold leading-snug sm:text-[19px]">
              {lock ? (
                <Lock className="h-4 w-4 shrink-0 text-[#a09b8c]" aria-hidden />
              ) : choice.sleep ? (
                <BedDouble className="h-4 w-4 shrink-0 text-[#0ac8b9]" aria-hidden />
              ) : (
                <span aria-hidden className="h-2 w-2 shrink-0 rotate-45 bg-[#c8aa6e]" />
              )}
              <span className="min-w-0 flex-1">{choice.label}</span>
              <span className="font-display shrink-0 border border-[#463714] bg-[#091428]/80 px-1.5 py-0.5 text-[10px] font-bold tabular-nums tracking-wide text-[#0ac8b9]">
                {timeBadge}
              </span>
            </span>
            {(choice.hint || lock || effective.note) && (
              <span className="mt-0.5 block pl-7 text-[13px] italic text-[#a09b8c]">
                {lock ??
                  [choice.hint, effective.note]
                    .filter(Boolean)
                    .join(" • ")}
              </span>
            )}
          </button>
        );
      })}
      {showFalseChoice && (
        <button
          type="button"
          onClick={() => {
            if (tapGuard()) onFalseChoice();
          }}
          aria-label="Responder à voz que chama seu nome"
          className="btn-choice fade-up min-h-[52px] px-4 py-3 text-left sm:px-5"
          style={{ borderColor: "#7a2a1e" }}
        >
          <span className="font-story flex items-center gap-2.5 text-[19px] font-semibold italic leading-snug text-[#e8c9c0]">
            <Eye className="h-4 w-4 shrink-0 text-[#c0392b]" aria-hidden />
            <span className="min-w-0 flex-1">
              Responder à voz que chama seu nome
            </span>
            <span className="font-display shrink-0 border border-[#463714] bg-[#091428]/80 px-1.5 py-0.5 text-[10px] font-bold tabular-nums tracking-wide text-[#0ac8b9]">
              +5 min → {formatClock((game.clockMinutes + 5) % 1440)}
            </span>
          </span>
          <span className="mt-0.5 block pl-7 text-[13px] italic text-[#a09b8c]">
            Ela sabe coisas que você não devia saber…
          </span>
        </button>
      )}
    </div>
  );

  const autoButton = (
    <button
      type="button"
      aria-pressed={autoMode}
      aria-label={autoMode ? "Desligar modo automático" : "Ligar modo automático (pausa em escolhas e finais)"}
      onClick={() => {
        setAutoMode((v) => !v);
        setSkipMode(false);
      }}
      className={`flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 border px-2 text-[11px] font-bold tracking-[0.14em] ${
        autoMode
          ? "border-[#0ac8b9] bg-[#005a82] text-[#f0e6d2]"
          : "border-[#463714] bg-[#0e1a2e] text-[#c8aa6e] hover:border-[#c8aa6e]"
      }`}
    >
      {autoMode ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
      <span className="hidden min-[560px]:inline">AUTOMÁTICO{autoMode ? " ✓" : ""}</span>
    </button>
  );

  const skipButton = (
    <button
      type="button"
      aria-pressed={skipMode}
      aria-label="Pular apenas texto já lido por este perfil (para em escolhas, cenas novas e finais)"
      onClick={() => {
        setSkipMode((v) => !v);
        setAutoMode(false);
      }}
      className={`flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 border px-2 text-[11px] font-bold tracking-[0.14em] ${
        skipMode
          ? "border-[#0ac8b9] bg-[#005a82] text-[#f0e6d2]"
          : "border-[#463714] bg-[#0e1a2e] text-[#c8aa6e] hover:border-[#c8aa6e]"
      }`}
    >
      <FastForward className="h-4 w-4" aria-hidden />
      <span className="hidden min-[560px]:inline">PULAR LIDOS{skipMode ? " ✓" : ""}</span>
    </button>
  );

  const soundButton = (
    <button
      type="button"
      aria-pressed={!muted}
      aria-label={muted ? "Ligar o som do jogo" : "Silenciar o som do jogo"}
      onClick={onToggleMute}
      className="flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 border border-[#463714] bg-[#0e1a2e] px-2 text-[11px] font-bold tracking-[0.14em] text-[#c8aa6e] hover:border-[#c8aa6e]"
    >
      {muted ? <VolumeX className="h-4 w-4" aria-hidden /> : <Volume2 className="h-4 w-4" aria-hidden />}
      <span className="hidden min-[560px]:inline">{muted ? "SOM OFF" : "SOM ON"}</span>
    </button>
  );

  // Painel de final e caixa de diálogo são os mesmos nos dois layouts
  // (normal e imersivo); só a moldura e as medidas ao redor mudam.
  const endingPanel = node.ending ? (
    <div className={`gold-frame fade-up mx-auto overflow-y-auto bg-[#0a1428]/97 p-5 text-center ${immersive ? "max-h-74s max-w-2xl" : "max-h-64s max-w-xl"}`}>
      <Trophy className="mx-auto h-7 w-7 text-[#c8aa6e]" aria-hidden />
      <h2 className="font-display mt-2 text-2xl font-black tracking-wide">
        {node.ending.title.toUpperCase()}
      </h2>
      <p className="font-story mt-1 text-[16px] italic text-[#a09b8c]">
        {node.ending.subtitle}
      </p>
      <p className="mt-3 text-xs tracking-[0.18em] text-[#a09b8c]">
        DIA {game.day}, {formatClock(game.clockMinutes)} (
        {periodLabel(game.clockMinutes)}) • CLAREZA{" "}
        {game.lucidity} • CANSAÇO {game.fatigue} • CONHECIMENTO{" "}
        {game.knowledge} • {game.clues.length} PISTAS • FINAIS{" "}
        {endingsCount}/{TOTAL_ENDINGS}
      </p>
      {node.ending.id === MADNESS_ENDING_ID && (
        <p className="font-display mt-3 border border-[#7a2a1e] bg-[#1a0d14] px-3 py-2 text-xs font-bold leading-relaxed tracking-[0.18em] text-[#e0b4a8]">
          FINAL ESPECIAL REGISTRADO NESTE PERFIL — NÃO CONCLUI O
          CAPÍTULO NEM DESBLOQUEIA O SEGUINTE. DESBLOQUEIOS JÁ
          CONQUISTADOS FORAM PRESERVADOS.
        </p>
      )}
      {(() => {
        const chapter = endingChapter(node.ending.id);
        if (!chapter) return null;
        if (chapter >= 7) {
          return (
            <p className="font-display mt-3 border border-[#c8aa6e]/60 bg-[#0e1a2e] px-3 py-2 text-xs font-bold tracking-[0.22em] text-[#c8aa6e]">
              FIM DA HISTÓRIA DE PORTO CINZENTO
            </p>
          );
        }
        const nextChapter = (chapter + 1) as ChapterNumber;
        const nextInfo = CHAPTERS.find(
          (c) => c.id === `cap${nextChapter}`,
        );
        return (
          <>
            <p className="font-display mt-3 border border-[#0ac8b9]/60 bg-[#0e1a2e] px-3 py-2 text-xs font-bold tracking-[0.22em] text-[#0ac8b9]">
              CAPÍTULO {CHAPTER_ROMAN[nextChapter]} DESBLOQUEADO NESTE
              PERFIL
            </p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onContinueChapter(nextChapter)}
                className="btn-play pulse-glow font-display flex min-h-12 items-center justify-center gap-2 px-4 text-xs font-black tracking-[0.16em] sm:col-span-2"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden />
                CONTINUAR — {nextInfo?.numeral.toUpperCase()}
                {nextInfo ? `: ${nextInfo.title.toUpperCase()}` : ""}
              </button>
            </div>
          </>
        );
      })()}
      {(() => {
        const chapter = endingChapter(node.ending.id);
        // O Capítulo VII já é o epílogo jogável: sem repetir os
        // epílogos resumidos no painel do próprio final dele.
        if (!chapter || chapter < 5 || chapter > 6) return null;
        return (
          <div className="mt-4 border-t border-[#463714] pt-4 text-left">
            <h3 className="font-display text-center text-xs font-black tracking-[0.25em] text-[#c8aa6e]">
              EPÍLOGOS DE PORTO CINZENTO
            </h3>
            <div className="mt-3 space-y-3">
              {npcEpilogues(game).map((epilogue) => (
                <div key={epilogue.name} className="flex gap-3">
                  {(() => {
                    const portrait = portraitForSpeaker(epilogue.name);
                    return portrait ? (
                      <img
                        src={portrait.neutra}
                        alt={portrait.alt}
                        className="h-16 w-12 shrink-0 border border-[#785a28] object-cover"
                      />
                    ) : null;
                  })()}
                  <p className="font-story min-w-0 text-[15px] leading-relaxed text-[#d8cfb8]">
                    <strong className="font-display block text-[11px] tracking-[0.18em] text-[#c8aa6e]">
                      {epilogue.name.toUpperCase()}
                    </strong>
                    {epilogue.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        );
      })()}
      {node.ending.id === MADNESS_ENDING_ID ? (
        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={onRestart}
            className="btn-gold font-display flex min-h-12 items-center justify-center gap-2 px-4 text-xs font-black tracking-[0.14em]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden /> REINICIAR
            CAPÍTULO
          </button>
          <button
            type="button"
            onClick={onLoad}
            className="btn-gold font-display flex min-h-12 items-center justify-center gap-2 px-4 text-xs font-bold tracking-[0.14em]"
          >
            <FolderOpen className="h-4 w-4" aria-hidden /> CARREGAR
            SAVE
          </button>
          <button
            type="button"
            onClick={onMenu}
            className="btn-gold font-display min-h-12 px-4 text-xs font-bold tracking-[0.14em]"
          >
            MENU PRINCIPAL
          </button>
        </div>
      ) : (
        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={onRestart}
            className="btn-gold font-display flex min-h-12 items-center justify-center gap-2 px-4 text-xs font-black tracking-[0.18em]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden /> JOGAR DE NOVO
          </button>
          <button
            type="button"
            onClick={onCodex}
            className="btn-gold font-display min-h-12 px-4 text-xs font-bold tracking-[0.18em]"
          >
            VER CODEX
          </button>
          <button
            type="button"
            onClick={onAlbum}
            className="btn-gold font-display min-h-12 px-4 text-xs font-bold tracking-[0.18em]"
          >
            VER ÁLBUM
          </button>
          <button
            type="button"
            onClick={onFinais}
            className="btn-gold font-display min-h-12 px-4 text-xs font-bold tracking-[0.18em]"
          >
            GALERIA DE FINAIS
          </button>
          {endingChapter(node.ending.id) === 6 && (
            <button
              type="button"
              onClick={onNewGamePlus}
              className="btn-play font-display flex min-h-12 items-center justify-center gap-2 px-4 text-xs font-black tracking-[0.18em]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden /> NEW GAME+
            </button>
          )}
          <button
            type="button"
            onClick={onMenu}
            className="btn-gold font-display min-h-12 px-4 text-xs font-bold tracking-[0.18em]"
          >
            MENU PRINCIPAL
          </button>
        </div>
      )}
    </div>
  ) : null;

  const dialogueBox = (
    <div className={immersive ? "relative z-30 px-3 pb-safe" : "z-30 px-3 pb-safe"}>
      <button
        type="button"
        onClick={handleDialogueTap}
        aria-label={
          typing
            ? "Mostrar o texto completo"
            : node.next
              ? "Avançar a história"
              : choices.length > 0
                ? "Escolha uma opção acima"
                : "Fim do capítulo"
        }
        className={`gold-frame relative ${immersive ? "mx-auto mb-3 block w-full max-w-[68ch] bg-[#0a1428]/95 px-5 pb-5 pt-6 text-left sm:px-8" : "mx-auto mb-3 block w-full max-w-4xl bg-[#0a1428]/97 px-5 pb-4 pt-5 text-left sm:px-7"}`}
      >
        {resolved.speaker && (
          <span className="font-display absolute -top-3 left-4 max-w-[calc(100%-2rem)] truncate border border-[#c8aa6e] bg-[#091428] px-3 py-1 text-[11px] font-black tracking-[0.22em] text-[#c8aa6e]">
            {resolved.speaker.toUpperCase()}
          </span>
        )}
        <span className="flex gap-3.5 sm:gap-4">
          {(() => {
            const portrait = portraitForSpeaker(resolved.speaker);
            if (!portrait) return null;
            const expression = expressionFor(node, level);
            return (
              <img
                key={`${portrait.name}-${expression}`}
                src={portrait[expression]}
                alt={`${portrait.alt} — expressão ${expression}`}
                className="h-[104px] w-[78px] shrink-0 self-start border border-[#785a28] object-cover shadow-[0_0_16px_rgba(0,0,0,0.6)] sm:h-[128px] sm:w-24"
              />
            );
          })()}
          <span className="min-w-0 flex-1">
        {level >= 1 && !node.ending && (
          <span
            className={`font-story mb-1.5 block text-[15px] italic ${
              level >= 3 ? "text-[#e08a7a]" : "text-[#7fb5ad]"
            }`}
          >
            {whisperFor(node.id, game.playerName)}
          </span>
        )}
        <span
          className={`font-story block min-h-[84px] text-[#f0e6d2] sm:min-h-[72px] ${fontClass} ${
            choices.length > 0 && !typing
              ? immersive
                  ? "max-h-34s overflow-y-auto pr-1"
                  : "max-h-24s overflow-y-auto pr-1"
              : ""
          }`}
        >
          {fullText.slice(0, shown)}
          {typing && <span aria-hidden className="blink-caret text-[#c8aa6e]">▌</span>}
        </span>
        <span className="mt-1 flex items-center justify-between text-[11px] tracking-[0.2em] text-[#a09b8c]">
          <span>
            {typing
              ? "TOQUE PARA COMPLETAR"
              : choices.length > 0
                ? "FAÇA SUA ESCOLHA"
                : node.ending
                  ? (() => {
                      if (node.ending.id === MADNESS_ENDING_ID)
                        return "FIM ESPECIAL — SEM DESBLOQUEIO";
                      const chapter = endingChapter(node.ending.id);
                      return chapter
                        ? chapter >= 7
                          ? "FIM DA HISTÓRIA"
                          : `FIM DO CAPÍTULO ${CHAPTER_ROMAN[chapter]}`
                        : "FIM DO CAPÍTULO";
                    })()
                  : "TOQUE PARA AVANÇAR"}
          </span>
          {!typing && node.next && (
            <span className="flex items-center gap-2">
              <span className="font-display inline-flex items-center gap-1 border border-[#463714] bg-[#091428]/80 px-1.5 py-0.5 text-[10px] font-bold tabular-nums tracking-wide text-[#0ac8b9]">
                <Clock className="h-3 w-3" aria-hidden />
                {sceneMinutes(node.next) === 0
                  ? "voltar"
                  : `+${formatDuration(sceneMinutes(node.next))} • ${formatClock(game.clockMinutes)} → ${formatClock((game.clockMinutes + sceneMinutes(node.next)) % 1440)}`}
              </span>
              <ChevronDown className="blink-caret h-5 w-5 text-[#c8aa6e]" aria-hidden />
            </span>
          )}
        </span>
          </span>
        </span>
      </button>
    </div>
  );

  // --- Layout imersivo (v9.1) ---------------------------------------------
  // A arte ocupa a tela inteira como fundo; relógio, sono, clareza e
  // conhecimento viram uma barrinha compacta que esmaece sem interação
  // (os avisos do sono ficam sempre visíveis); o texto lê num painel
  // confortável de ~68 caracteres por linha, com as escolhas logo acima.
  if (immersive) {
    const compactBtn =
      "flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 border px-1 text-[9px] font-bold tracking-[0.12em]";
    return (
      <main
        className={`relative flex screen-h flex-col overflow-hidden bg-[#050d1a] ${shake ? "sanity-shake" : ""}`}
        onPointerMove={wakeHud}
        onPointerDown={wakeHud}
        onTouchStart={wakeHud}
      >
        {/* Arte da cena em tela inteira, com véu suave para leitura */}
        <div className={`absolute inset-0 ${settings.effects ? "vignette" : ""}`}>
          {sceneArt}
        </div>

        {/* Barrinha compacta de indicadores */}
        <div className="relative z-30 pt-safe">
          <div
            className={`px-3 transition-opacity duration-500 ${hudAwake ? "opacity-100" : "opacity-30"}`}
          >
            <div className="mx-auto flex max-w-3xl items-stretch gap-1.5 pt-2">
              <div
                className="flex shrink-0 items-center gap-2 border border-[#c8aa6e]/60 bg-[#050d1a]/85 px-2 py-1"
                aria-label={`Relógio do jogo: dia ${game.day}, ${formatClock(game.clockMinutes)}, ${periodLabel(game.clockMinutes)}`}
              >
                <AnalogClock clockMinutes={game.clockMinutes} size={26} />
                <span className="leading-none">
                  <span className="font-display block text-[17px] font-black tabular-nums text-[#f0e6d2]">
                    {formatClock(game.clockMinutes)}
                  </span>
                  <span className="mt-0.5 block text-[8px] font-bold tracking-[0.18em] text-[#0ac8b9]">
                    DIA {game.day} • {periodLabel(game.clockMinutes).toUpperCase()}
                  </span>
                </span>
              </div>
              <p className="font-display hidden min-w-0 flex-1 items-center truncate self-center text-[11px] font-bold tracking-[0.14em] text-[#c8aa6e] min-[520px]:flex">
                {node.location.toUpperCase()}
              </p>
              <span className="min-w-0 flex-1 min-[520px]:hidden" />
              <div
                className="flex shrink-0 items-center gap-1.5 border border-[#463714]/80 bg-[#050d1a]/85 px-2 py-1"
                aria-label={`Cansaço ${game.fatigue} de 100. ${HALLUCINATION_LABELS[level]}`}
              >
                <BedDouble className="h-4 w-4 shrink-0" style={{ color: fatigueColor }} aria-hidden />
                <span className="font-display text-sm font-black tabular-nums" style={{ color: fatigueColor }}>
                  {game.fatigue}
                </span>
                <span className="hidden h-1 w-9 border border-[#463714] bg-[#050d1a] min-[420px]:block" aria-hidden>
                  <span className="block h-full" style={{ width: `${game.fatigue}%`, background: fatigueColor }} />
                </span>
              </div>
              <div
                className="flex shrink-0 items-center gap-1.5 border border-[#463714]/80 bg-[#050d1a]/85 px-2 py-1"
                aria-label={`Clareza ${game.lucidity} de 100`}
              >
                <Brain className="h-4 w-4 shrink-0" style={{ color: lucidityColor }} aria-hidden />
                <span className="font-display text-sm font-black tabular-nums" style={{ color: lucidityColor }}>
                  {game.lucidity}
                </span>
                <span className="hidden h-1 w-9 border border-[#463714] bg-[#050d1a] min-[420px]:block" aria-hidden>
                  <span className="block h-full" style={{ width: `${game.lucidity}%`, background: lucidityColor }} />
                </span>
              </div>
              <div
                className="flex shrink-0 items-center gap-1.5 border border-[#463714]/80 bg-[#050d1a]/85 px-2 py-1"
                aria-label={`Conhecimento ${game.knowledge}`}
              >
                <BookOpen className="h-4 w-4 shrink-0 text-[#c8aa6e]" aria-hidden />
                <span className="font-display text-sm font-black tabular-nums text-[#f0e6d2]">
                  {game.knowledge}
                </span>
              </div>
            </div>
          </div>
          {/* Avisos importantes nunca esmaecem */}
          {statusLine}
        </div>

        {/* Escolhas e painel de final sobre a arte */}
        <div className="relative z-20 min-h-0 flex-1">
          {!typing && (choices.length > 0 || showFalseChoice) && (
            <div className="absolute inset-x-0 bottom-2 max-h-full overflow-y-auto px-3">
              {choicesGrid}
            </div>
          )}
          {!typing && node.ending && (
            <div className="absolute inset-x-0 bottom-2 px-3">
              {endingPanel}
            </div>
          )}
        </div>

        {/* Barra de controles discreta, sempre acessível */}
        <div className="relative z-30 mx-auto w-full max-w-[68ch] px-3">
          <div className="flex gap-1 pb-2" role="group" aria-label="Controles de leitura">
            <button
              type="button"
              aria-pressed={autoMode}
              aria-label={autoMode ? "Desligar modo automático" : "Ligar modo automático (pausa em escolhas e finais)"}
              onClick={() => {
                setAutoMode((v) => !v);
                setSkipMode(false);
              }}
              className={`${compactBtn} ${
                autoMode
                  ? "border-[#0ac8b9] bg-[#005a82]/90 text-[#f0e6d2]"
                  : "border-[#463714] bg-[#050d1a]/85 text-[#c8aa6e] hover:border-[#c8aa6e]"
              }`}
            >
              {autoMode ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
              AUTO{autoMode ? " ✓" : ""}
            </button>
            <button
              type="button"
              aria-pressed={skipMode}
              aria-label="Pular apenas texto já lido por este perfil (para em escolhas, cenas novas e finais)"
              onClick={() => {
                setSkipMode((v) => !v);
                setAutoMode(false);
              }}
              className={`${compactBtn} ${
                skipMode
                  ? "border-[#0ac8b9] bg-[#005a82]/90 text-[#f0e6d2]"
                  : "border-[#463714] bg-[#050d1a]/85 text-[#c8aa6e] hover:border-[#c8aa6e]"
              }`}
            >
              <FastForward className="h-4 w-4" aria-hidden />
              PULAR{skipMode ? " ✓" : ""}
            </button>
            <button
              type="button"
              aria-pressed={!muted}
              aria-label={muted ? "Ligar o som do jogo" : "Silenciar o som do jogo"}
              onClick={onToggleMute}
              className={`${compactBtn} border-[#463714] bg-[#050d1a]/85 text-[#c8aa6e] hover:border-[#c8aa6e]`}
            >
              {muted ? <VolumeX className="h-4 w-4" aria-hidden /> : <Volume2 className="h-4 w-4" aria-hidden />}
              SOM
            </button>
            <button
              type="button"
              onClick={onInventory}
              aria-label={`Diário, rituais, inventário e pistas: ${game.clues.length} pistas, ${game.items.length} itens`}
              className={`${compactBtn} border-[#463714] bg-[#050d1a]/85 text-[#c8aa6e] hover:border-[#c8aa6e]`}
            >
              <ScrollText className="h-4 w-4" aria-hidden />
              DIÁRIO
            </button>
            <button
              type="button"
              onClick={onBacklog}
              aria-label="Histórico da história"
              className={`${compactBtn} border-[#463714] bg-[#050d1a]/85 text-[#c8aa6e] hover:border-[#c8aa6e]`}
            >
              <History className="h-4 w-4" aria-hidden />
              HIST.
            </button>
            <button
              type="button"
              onClick={onPause}
              aria-label="Pausar e abrir o menu do jogo"
              className={`${compactBtn} border-[#463714] bg-[#050d1a]/85 text-[#c8aa6e] hover:border-[#c8aa6e]`}
            >
              <Pause className="h-4 w-4" aria-hidden />
              PAUSA
            </button>
            <button
              type="button"
              onClick={exitImmersive}
              aria-label="Sair do modo imersivo"
              className={`${compactBtn} border-[#c8aa6e]/70 bg-[#16263f]/90 text-[#f0e6d2] hover:border-[#c8aa6e]`}
            >
              <Minimize2 className="h-4 w-4" aria-hidden />
              SAIR
            </button>
          </div>
        </div>

        {dialogueBox}
      </main>
    );
  }

  return (
    <main className={`flex screen-h flex-col bg-[#050d1a] ${shake ? "sanity-shake" : ""}`}>
      {/* HUD */}
      <div className="z-30 border-b border-[#463714] bg-[#091428]/97 pt-safe">
        <div className="mx-auto max-w-6xl px-3 py-2 sm:px-4">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="min-w-0 flex-1">
              <p className="font-display break-words text-xs font-bold leading-tight tracking-[0.14em] text-[#c8aa6e] sm:text-sm">
                {node.location.toUpperCase()}
              </p>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] leading-tight text-[#a09b8c]">
                <span className="inline-flex items-center gap-1">
                  <Waves className="h-3.5 w-3.5" aria-hidden />
                  {tideLabel(game.clockMinutes)} (muda às{" "}
                  {nextTideChange(game.clockMinutes)})
                </span>
                <span className="inline-flex items-center gap-1">
                  <Moon className="h-3.5 w-3.5" aria-hidden />
                  {moonLabel(game.day)}
                </span>
              </p>
            </div>

            {/* Relógio do jogo: analógico + digital, grande e legível */}
            <div
              className="flex shrink-0 items-center gap-2 border border-[#c8aa6e]/70 bg-[#0e1a2e] px-2.5 py-1"
              aria-label={`Relógio do jogo: dia ${game.day}, ${formatClock(game.clockMinutes)}, ${periodLabel(game.clockMinutes)}`}
            >
              <AnalogClock clockMinutes={game.clockMinutes} size={36} />
              <div className="leading-none">
                <p className="font-display text-[22px] font-black tabular-nums text-[#f0e6d2]">
                  {formatClock(game.clockMinutes)}
                </p>
                <p className="mt-1 text-[9px] font-bold tracking-[0.2em] text-[#0ac8b9]">
                  DIA {game.day} • {periodLabel(game.clockMinutes).toUpperCase()}
                </p>
              </div>
            </div>

          </div>

          <div className="mt-2 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto_auto_auto] gap-1.5 sm:gap-2">
            <div
              aria-label={`Cansaço ${game.fatigue} de 100. ${HALLUCINATION_LABELS[level]}`}
              className="flex h-11 flex-col justify-center border border-[#463714] bg-[#0e1a2e] px-2.5"
            >
              <div className="flex items-center gap-1.5">
                <BedDouble className="h-4 w-4 shrink-0" style={{ color: fatigueColor }} aria-hidden />
                <span className="font-display text-sm font-black tabular-nums" style={{ color: fatigueColor }}>
                  {game.fatigue}
                </span>
                <span className="hidden text-[9px] font-bold tracking-[0.14em] text-[#a09b8c] min-[560px]:inline">
                  CANSAÇO
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full border border-[#463714] bg-[#050d1a]">
                <div
                  className="h-full transition-all duration-500"
                  style={{ width: `${game.fatigue}%`, background: fatigueColor }}
                />
              </div>
            </div>

            <div
              aria-label={`Clareza ${game.lucidity} de 100`}
              className="flex h-11 flex-col justify-center border border-[#463714] bg-[#0e1a2e] px-2.5"
            >
              <div className="flex items-center gap-1.5">
                <Brain className="h-4 w-4 shrink-0" style={{ color: lucidityColor }} aria-hidden />
                <span className="font-display text-sm font-black tabular-nums" style={{ color: lucidityColor }}>
                  {game.lucidity}
                </span>
                <span className="hidden text-[9px] font-bold tracking-[0.14em] text-[#a09b8c] min-[560px]:inline">
                  CLAREZA
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full border border-[#463714] bg-[#050d1a]">
                <div
                  className="h-full transition-all duration-500"
                  style={{ width: `${game.lucidity}%`, background: lucidityColor }}
                />
              </div>
            </div>

            <div
              aria-label={`Conhecimento ${game.knowledge}`}
              className="flex h-11 items-center gap-1.5 border border-[#463714] bg-[#0e1a2e] px-2.5"
            >
              <BookOpen className="h-4 w-4 shrink-0 text-[#c8aa6e]" aria-hidden />
              <span className="font-display text-sm font-black tabular-nums text-[#f0e6d2]">
                {game.knowledge}
              </span>
              <span className="hidden text-[9px] font-bold tracking-[0.18em] text-[#a09b8c] min-[560px]:inline">
                CONHECIMENTO
              </span>
            </div>

            <button
              type="button"
              onClick={onInventory}
              aria-label={`Diário, rituais, inventário e pistas: ${game.clues.length} pistas, ${game.items.length} itens`}
              className="flex h-11 items-center gap-1.5 border border-[#463714] bg-[#0e1a2e] px-2.5 text-left hover:border-[#c8aa6e]"
            >
              <ScrollText className="h-4 w-4 shrink-0 text-[#c8aa6e]" aria-hidden />
              <span className="font-display text-sm font-black tabular-nums">{game.clues.length}</span>
              <span className="hidden text-[9px] font-bold tracking-[0.18em] text-[#a09b8c] min-[560px]:inline">
                DIÁRIO
              </span>
            </button>

            <button
              type="button"
              onClick={onBacklog}
              aria-label="Histórico da história"
              className="flex h-11 w-11 items-center justify-center border border-[#463714] bg-[#0e1a2e] text-[#c8aa6e] hover:border-[#c8aa6e]"
            >
              <History className="h-5 w-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={onPause}
              aria-label="Pausar e abrir o menu do jogo"
              className="flex h-11 w-11 items-center justify-center border border-[#463714] bg-[#0e1a2e] text-[#c8aa6e] hover:border-[#c8aa6e]"
            >
              <Pause className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>
        {statusLine}
        <div className="mx-auto flex max-w-6xl gap-2 px-3 pb-2 sm:px-4" role="group" aria-label="Controles de leitura">
          {autoButton}
          {skipButton}
          {soundButton}
          <button
            type="button"
            onClick={enterImmersive}
            aria-label="Entrar no modo imersivo (tela cheia)"
            className="flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 border border-[#c8aa6e]/70 bg-[#16263f] px-2 text-[11px] font-bold tracking-[0.14em] text-[#f0e6d2] hover:border-[#c8aa6e]"
          >
            <Maximize2 className="h-4 w-4" aria-hidden />
            <span className="hidden min-[560px]:inline">IMERSIVO</span>
          </button>
        </div>
      </div>

      {/* Scene */}
      <div className={`relative min-h-0 flex-1 overflow-hidden ${settings.effects ? "vignette" : ""}`}>
        {sceneArt}

        {/* Choices */}
        {!typing && (choices.length > 0 || showFalseChoice) && (
          <div className="absolute inset-x-0 bottom-3 z-20 max-h-full overflow-y-auto px-3 sm:bottom-5">
            {choicesGrid}
          </div>
        )}

        {/* Ending panel */}
        {!typing && node.ending && (
          <div className="absolute inset-x-0 bottom-3 z-20 px-3 sm:bottom-5">
            {endingPanel}
          </div>
        )}
      </div>

      {/* Dialogue box */}
      {dialogueBox}
    </main>
  );
}
