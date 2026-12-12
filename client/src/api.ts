// Adaptador localStorage — substitui SOMENTE a camada de transporte.
//
// No Muse, este arquivo era um cliente RPC tipado (`createActionClient` do
// @hatch/space-sdk) que chamava as 13 ações de `server/src/actions.ts`.
// Na versão pública (GitHub/Vercel) não há servidor: as mesmas 13 ações são
// implementadas aqui sobre `localStorage`, com as mesmas assinaturas,
// formatos, limites, defaults, regras de merge e mensagens de erro em
// português do servidor original (ver docs/SEMANTICA-SERVIDOR.md).
//
// Nenhum componente, texto, imagem ou som do jogo muda: App.tsx continua
// chamando `api.getState({})`, `api.saveGame(...)` etc. exatamente como antes.

import { z } from "zod";
import {
  chapterFloorFromSignals,
  currentChapterFromState,
  explicitReturnChapter,
  NODES,
  unlockedFloorFromState,
} from "./story";

// ---------------------------------------------------------------------------
// Tipos (espelham os schemas zod de server/src/actions.ts)
// ---------------------------------------------------------------------------

const settingsSchema = z.object({
  textSpeed: z.enum(["lenta", "normal", "rapida", "instantanea"]),
  fontSize: z.enum(["pequena", "media", "grande"]),
  effects: z.boolean(),
  ambientSound: z.boolean(),
  confirmExit: z.boolean(),
  // v8.0 — campos novos com default: configurações salvas antes da v8
  // continuam válidas e ganham estes valores.
  // v10.1 — modo automático e pular/acelerar removidos por decisão do
  // criador. autoSpeed fica como legado OPCIONAL (sem default) só para
  // settings e backups antigos continuarem válidos e o checksum de
  // bundles antigos conferir; o valor é ignorado e não é mais gravado
  // por clientes novos.
  autoSpeed: z.enum(["lenta", "normal", "rapida"]).optional(),
  reduceMotion: z.boolean().default(false),
  highContrast: z.boolean().default(false),
  readableFont: z.boolean().default(false),
  muted: z.boolean().default(false),
  volumeMaster: z.number().int().min(0).max(100).default(80),
  volumeAmbient: z.number().int().min(0).max(100).default(70),
  volumeEffects: z.number().int().min(0).max(100).default(50),
  // v9.1 — Modo Imersivo: abrir as cenas em tela cheia (layout próprio do
  // jogo, com Fullscreen API quando disponível). Default false: saves e
  // configurações antigos continuam válidos.
  immersiveScenes: z.boolean().default(false),
  // v9.2 — Trilha por ambiente: cada lugar do jogo ganha uma paisagem
  // sonora procedural própria (WebAudio, sem arquivos), com crossfade
  // entre ambientes. Default true; configurações antigas ganham o default.
  envTracks: z.boolean().default(true),
  // v9.3 — marca de recuperação do sono: gravada ao escolher dormir e
  // limpa ao acordar bem; se o app recarregar no meio do sono, a abertura
  // volta direto para a cena salva (nunca ao menu). Default false.
  sleepRecovery: z.boolean().default(false),
  // v9.4 — Toque para avançar o texto tocando em qualquer lugar da área
  // de leitura da cena (fora de botões/controles). Default true.
  tapAdvance: z.boolean().default(true),
  // v9.5 — última versão cujas novidades já foram abertas neste aparelho
  // (tela Novidades). Default "" = nunca abriu: o selo "novo" aparece uma
  // vez para a versão atual, inclusive em saves antigos.
  newsSeenVersion: z.string().max(20).default(""),
  // v9.8 — confirmação antes de dormir em lugar de qualidade
  // improvisado/perigoso (modal com lugar, horas e riscos). Default true;
  // sono seguro nunca mostra o modal.
  confirmDangerousSleep: z.boolean().default(true),
  // v9.8 — conforto de leitura: altura de linha do texto da história,
  // largura do painel no Modo Imersivo e tema de leitura (noite = atual;
  // sepia = painel em papel envelhecido, tinta escura).
  lineHeight: z.enum(["compacta", "normal", "espacosa"]).default("normal"),
  immersiveWidth: z.enum(["estreita", "normal", "larga"]).default("normal"),
  readingTheme: z.enum(["noite", "sepia"]).default("noite"),
  // v10.1 — página de apresentação do jogo: aparece uma única vez, na
  // primeira abertura depois desta versão; depois, só pelo menu.
  presentationSeen: z.boolean().default(false),
  // v10.1 — animação de abertura do farol (~6,6s, pulável). Default
  // true: configurações antigas ganham o valor na leitura.
  showIntro: z.boolean().default(true),
});

type Settings = z.infer<typeof settingsSchema>;

const defaultSettings: Settings = {
  textSpeed: "normal",
  fontSize: "media",
  effects: true,
  ambientSound: false,
  confirmExit: true,
  reduceMotion: false,
  highContrast: false,
  readableFont: false,
  muted: false,
  volumeMaster: 80,
  volumeAmbient: 70,
  volumeEffects: 50,
  immersiveScenes: false,
  envTracks: true,
  sleepRecovery: false,
  tapAdvance: true,
  newsSeenVersion: "",
  confirmDangerousSleep: true,
  lineHeight: "normal",
  immersiveWidth: "normal",
  readingTheme: "noite",
  presentationSeen: false,
  showIntro: true,
};

const difficultySchema = z.enum(["historia", "mare", "abismo"]);
type Difficulty = z.infer<typeof difficultySchema>;

const reputationSchema = z.object({
  pescadores: z.number().int().min(-5).max(5),
  arquivo: z.number().int().min(-5).max(5),
  culto: z.number().int().min(-5).max(5),
});

const saveStateSchema = z.object({
  playerName: z.string().trim().min(1).max(24),
  nodeId: z.string().min(1).max(80),
  lucidity: z.number().int().min(0).max(100),
  knowledge: z.number().int().min(0).max(999),
  fatigue: z.number().int().min(0).max(100),
  sleepDebt: z.number().int().min(0).max(100),
  clockMinutes: z.number().int().min(0).max(1439),
  day: z.number().int().min(1).max(9999),
  clues: z.array(z.string().max(60)).max(120),
  items: z.array(z.string().max(60)).max(120),
  flags: z.array(z.string().max(80)).max(800),
  history: z.array(z.string().max(80)).max(2000),
  locationLabel: z.string().max(80),
  reputation: reputationSchema,
  returnNodeId: z.string().max(80).nullable(),
});

type SaveState = z.infer<typeof saveStateSchema>;

const saveRowSchema = saveStateSchema.extend({
  slot: z.number().int().min(0).max(6),
  label: z.string().nullable(),
  updatedAt: z.string(),
  // v10.0.3: sequência do cliente que produziu o estado (anti-autosave
  // defasado). Bundles antigos não têm o campo — ver bundleSaveRowSchema.
  clientSeq: z.number().int().min(0),
});

type SaveRow = z.infer<typeof saveRowSchema>;

// Saves dentro de um bundle portátil: clientSeq é opcional SEM default,
// para o checksum de bundles antigos (sem o campo) continuar conferindo.
const bundleSaveRowSchema = saveStateSchema.extend({
  slot: z.number().int().min(0).max(6),
  label: z.string().nullable(),
  updatedAt: z.string(),
  clientSeq: z.number().int().min(0).optional(),
});

// v9.8 — snapshot de ponto de decisão. REMOVIDO na v10.0 por decisão do
// criador ("escolha feita não tem volta"): nenhuma interface exibe ou
// retoma snapshots e nenhum snapshot novo é registrado. O schema
// permanece apenas por compatibilidade — bundles antigos de perfil
// portátil podem trazer o campo; ele é aceito e ignorado.
const decisionSnapshotSchema = z.object({
  id: z.string().min(1).max(60),
  chapter: z.number().int().min(1).max(7),
  nodeId: z.string().min(1).max(80),
  location: z.string().max(80),
  day: z.number().int().min(1).max(9999),
  clockMinutes: z.number().int().min(0).max(1439),
  takenAt: z.string().max(40),
  state: saveStateSchema,
});
type DecisionSnapshot = z.infer<typeof decisionSnapshotSchema>;

// v9.8 — estado "visto" dos pontinhos de novidade: registros do Codex e
// contos desbloqueados que o jogador já viu ao abrir as telas. null =
// nunca registrado (perfil anterior à v9.8): o cliente grava a linha de
// base na primeira abertura, sem acender pontinho para o passado.
const seenStateSchema = z.object({
  codex: z.array(z.string().max(60)).max(200),
  tales: z.array(z.string().max(60)).max(50),
});
type SeenState = z.infer<typeof seenStateSchema>;

// Teto de snapshots: últimos 40 por capítulo (7 capítulos = 280).
const MAX_SNAPSHOTS_PER_CHAPTER = 40;
const MAX_SNAPSHOTS = MAX_SNAPSHOTS_PER_CHAPTER * 7;

function capSnapshots(snapshots: DecisionSnapshot[]): DecisionSnapshot[] {
  const kept: DecisionSnapshot[] = [];
  const counts = new Map<number, number>();
  for (let i = snapshots.length - 1; i >= 0; i--) {
    const snapshot = snapshots[i];
    if (!snapshot) continue;
    const count = counts.get(snapshot.chapter) ?? 0;
    if (count >= MAX_SNAPSHOTS_PER_CHAPTER) continue;
    counts.set(snapshot.chapter, count + 1);
    kept.push(snapshot);
  }
  return kept.reverse();
}

// ---------------------------------------------------------------------------
// v9.8 — Perfil portátil (exportar/importar): formato de backup versionado
// com checksum SHA-256 sobre o JSON canônico (chaves ordenadas) do pacote
// sem o campo checksum. O mesmo algoritmo roda no cliente (App.tsx) e aqui:
// o cliente confere antes da prévia e esta camada confere de novo antes de
// tocar em qualquer perfil. Dados importados são só dados validados por
// schema — nunca código. O código de transferência é "MARE1." + base64url
// do JSON do pacote (mesmo conteúdo do arquivo .json).
// ---------------------------------------------------------------------------
const PROFILE_BUNDLE_FORMAT = "a-mare-que-sussurra/perfil";
const PROFILE_BUNDLE_VERSION = 1;

const profileBundleSchema = z.object({
  format: z.literal(PROFILE_BUNDLE_FORMAT),
  formatVersion: z.literal(PROFILE_BUNDLE_VERSION),
  gameVersion: z.string().max(20),
  exportedAt: z.string().max(40),
  profile: z.object({
    displayName: z.string().trim().min(1).max(24),
    difficulty: difficultySchema,
    ngPlus: z.number().int().min(0).max(999),
    createdAt: z.string().max(40),
  }),
  progress: z.object({
    codex: z.array(z.string().max(60)).max(200),
    endings: z.array(z.string().max(60)).max(60),
    achievements: z.array(z.string().max(60)).max(200),
    places: z.array(z.string().max(80)).max(100),
    readNodes: z.array(z.string().max(80)).max(600),
    visitedNodes: z.array(z.string().max(80)).max(600),
    endingsMeta: z.record(z.string().max(60), z.string().max(40)),
    rituals: z.array(z.string().max(60)).max(50),
    platinumCeremonySeen: z.boolean(),
    platinumUnlockedAt: z.string().max(40).nullable(),
    seen: seenStateSchema.nullable(),
    snapshots: z.array(decisionSnapshotSchema).max(MAX_SNAPSHOTS),
    // v10.0.3: piso monotônico de capítulo. Opcional SEM default para o
    // checksum de bundles antigos continuar conferindo; ausente = derivar
    // de finais/saves/histórico/flags na importação.
    maxUnlockedChapter: z.number().int().min(1).max(7).optional(),
  }),
  saves: z.array(bundleSaveRowSchema).max(7),
  settings: settingsSchema,
  checksum: z.string().regex(/^sha256:[0-9a-f]{64}$/),
});
type ProfileBundle = z.infer<typeof profileBundleSchema>;

/** JSON canônico: chaves de objeto ordenadas, sem espaços. */
function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value) ?? "null";
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(",")}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries
    .map(([key, v]) => `${JSON.stringify(key)}:${canonicalJson(v)}`)
    .join(",")}}`;
}

const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
  0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
  0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
  0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

/** SHA-256 em TypeScript puro (idêntico no cliente e no servidor). */
function sha256Hex(text: string): string {
  const bytes = new TextEncoder().encode(text);
  const bitLength = bytes.length * 8;
  const paddedLength = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLength);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLength - 4, bitLength >>> 0);
  view.setUint32(paddedLength - 8, Math.floor(bitLength / 0x100000000));
  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));
  for (let block = 0; block < paddedLength; block += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(block + i * 4);
    }
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15] ?? 0;
      const b = w[i - 2] ?? 0;
      const s0 = rotr(a, 7) ^ rotr(a, 18) ^ (a >>> 3);
      const s1 = rotr(b, 17) ^ rotr(b, 19) ^ (b >>> 10);
      w[i] = ((w[i - 16] ?? 0) + s0 + (w[i - 7] ?? 0) + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 =
        (h + s1 + ch + (SHA256_K[i] ?? 0) + (w[i] ?? 0)) >>> 0;
      const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (s0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }
  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((value) => value.toString(16).padStart(8, "0"))
    .join("");
}

/** Checksum do pacote: SHA-256 do JSON canônico sem o campo checksum. */
function bundleChecksum(bundle: Omit<ProfileBundle, "checksum">): string {
  return `sha256:${sha256Hex(canonicalJson(bundle))}`;
}

interface Progress {
  codex: string[];
  endings: string[];
  achievements: string[];
  places: string[];
  readNodes: string[];
  visitedNodes: string[];
  endingsMeta: Record<string, string>;
  // v9.6: rituais realizados (platina), cerimônia vista e data da platina.
  rituals: string[];
  platinumCeremonySeen: boolean;
  platinumUnlockedAt: string | null;
  // v9.8: estado "visto" dos pontinhos (null = linha de base pendente) e
  // snapshots: legado v9.8 ignorado desde a v10.0 (ver nota acima).
  seen: SeenState | null;
  snapshots: DecisionSnapshot[];
  // v10.0.3: maior capítulo já desbloqueado neste perfil (1–7), piso
  // monotônico que nunca regride (só resetProgress zera).
  maxUnlockedChapter: number;
}

interface ProfileRow {
  id: number;
  displayName: string;
  createdAt: string;
  lastPlayedAt: string | null;
  difficulty: Difficulty;
  ngPlus: number;
  codex: string[];
  endings: string[];
  achievements: string[];
  places: string[];
  readNodes: string[];
  visitedNodes: string[];
  endingsMeta: Record<string, string>;
  rituals: string[];
  platinumCeremonySeen: boolean;
  platinumUnlockedAt: string | null;
  seen: SeenState | null;
  snapshots: DecisionSnapshot[];
  maxUnlockedChapter: number;
  saves: SaveRow[];
}

interface GameState {
  profiles: ProfileRow[];
  activeProfileId: number | null;
  settings: Settings;
}

// Assinaturas das 13 ações — idênticas às de server/src/actions.ts.
export interface Actions {
  getState: {
    request: Record<string, never>;
    response: GameState;
  };
  createProfile: {
    request: { displayName: string; difficulty?: Difficulty };
    response: { ok: true; profileId: number };
  };
  renameProfile: {
    request: { profileId: number; displayName: string };
    response: { ok: true };
  };
  selectProfile: {
    request: { profileId: number };
    response: { ok: true };
  };
  deleteProfile: {
    request: { profileId: number };
    response: { ok: true };
  };
  saveGame: {
    request: {
      profileId: number;
      slot: number;
      state: SaveState;
      label?: string | null;
      // v10.0.3: sequência monotônica do cliente; uma gravação antiga do
      // autosave que chegue depois de uma nova é ignorada (staleIgnored).
      clientSeq?: number;
      // Só replay/NG+/save manual antigo CONFIRMADO pelo jogador pode
      // gravar o autosave num capítulo anterior ao já gravado.
      allowChapterRegression?: boolean;
    };
    response: {
      ok: true;
      slot: number;
      staleIgnored: boolean;
      maxUnlockedChapter: number;
    };
  };
  deleteSave: {
    request: { profileId: number; slot: number };
    response: { ok: true };
  };
  saveSettings: {
    request: { settings: Settings };
    response: { ok: true };
  };
  recordProgress: {
    request: {
      profileId: number;
      codex: string[];
      endings: string[];
      achievements: string[];
      places: string[];
      readNodes?: string[];
      visitedNodes?: string[];
      rituals?: string[];
      platinumCeremonySeen?: boolean;
      // v9.8: null/ausente = manter o gravado; lista completa substitui.
      seen?: SeenState | null;
      // v10.0: aceito por compatibilidade e ignorado.
      snapshots?: DecisionSnapshot[] | null;
    };
    response: Progress;
  };
  resetProgress: {
    request: { profileId: number };
    response: { ok: true };
  };
  setDifficulty: {
    request: { profileId: number; difficulty: Difficulty };
    response: { ok: true };
  };
  startNewGamePlus: {
    request: { profileId: number };
    response: { ok: true; ngPlus: number };
  };
  importProfile: {
    request: {
      bundle: ProfileBundle;
      mode: "novo" | "substituir";
      replaceProfileId?: number | null;
      displayName?: string | null;
      applySettings?: boolean;
    };
    response: { ok: true; profileId: number };
  };
}

export type ApiRequest<TApi, TAction extends keyof Actions> =
  TApi extends Record<string, unknown> ? Actions[TAction]["request"] : never;
export type ApiResponse<TApi, TAction extends keyof Actions> =
  TApi extends Record<string, unknown> ? Actions[TAction]["response"] : never;

// ---------------------------------------------------------------------------
// Armazenamento local (localStorage)
// ---------------------------------------------------------------------------

const MAX_PROFILES = 8;

const DEVICE_KEY = "a-mare-que-sussurra:device";
const PROFILES_KEY = "a-mare-que-sussurra:profiles";
const savesKey = (profileId: number) =>
  `a-mare-que-sussurra:profile:${profileId}:saves`;
const progressKey = (profileId: number) =>
  `a-mare-que-sussurra:profile:${profileId}:progress`;

interface DeviceRecord {
  settings: Settings;
  activeProfileId: number | null;
  nextProfileId: number;
}

interface StoredProfile {
  id: number;
  displayName: string;
  difficulty: string;
  ngPlus: number;
  createdAt: string;
  updatedAt: string;
  lastPlayedAt: string | null;
}

// Alguns navegadores/WebViews bloqueiam ou limitam o localStorage (modo
// privado, cota cheia, cookies bloqueados). Nesse caso o jogo continua
// funcionando com um espelho em memória durante a sessão, em vez de
// travar ou perder a tela.
const memoryStore = new Map<string, string>();
let storageBroken = false;

function readJson<T>(key: string): T | null {
  try {
    const raw = storageBroken
      ? (memoryStore.get(key) ?? null)
      : localStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  const raw = JSON.stringify(value);
  memoryStore.set(key, raw);
  if (storageBroken) return;
  try {
    localStorage.setItem(key, raw);
  } catch {
    storageBroken = true;
  }
}

function removeKey(key: string): void {
  memoryStore.delete(key);
  try {
    localStorage.removeItem(key);
  } catch {
    // Armazenamento indisponível: o espelho em memória já foi limpo.
  }
}

function loadDevice(): DeviceRecord {
  const stored = readJson<Partial<DeviceRecord>>(DEVICE_KEY);
  let settings = defaultSettings;
  if (stored?.settings) {
    const parsed = settingsSchema.safeParse(stored.settings);
    if (parsed.success) settings = parsed.data;
  }
  return {
    settings,
    activeProfileId:
      typeof stored?.activeProfileId === "number"
        ? stored.activeProfileId
        : null,
    nextProfileId:
      typeof stored?.nextProfileId === "number" && stored.nextProfileId >= 1
        ? stored.nextProfileId
        : 1,
  };
}

function storeDevice(next: DeviceRecord): void {
  writeJson(DEVICE_KEY, next);
}

function loadProfiles(): StoredProfile[] {
  const stored = readJson<StoredProfile[]>(PROFILES_KEY);
  if (!Array.isArray(stored)) return [];
  return stored
    .filter(
      (p): p is StoredProfile =>
        !!p && typeof p.id === "number" && typeof p.displayName === "string",
    )
    .sort((a, b) => a.id - b.id);
}

function storeProfiles(profiles: StoredProfile[]): void {
  writeJson(PROFILES_KEY, profiles);
}

function loadSaves(profileId: number): SaveRow[] {
  const stored = readJson<SaveRow[]>(savesKey(profileId));
  if (!Array.isArray(stored)) return [];
  return stored
    .filter((s) => !!s && typeof s.slot === "number")
    // v10.0.3: saves gravados por versões anteriores não têm clientSeq —
    // valem 0 (qualquer gravação nova da 10.0.3 tem sequência maior).
    .map((s) => ({
      ...s,
      clientSeq:
        typeof s.clientSeq === "number" && s.clientSeq >= 0 ? s.clientSeq : 0,
    }))
    .sort((a, b) => a.slot - b.slot);
}

function storeSaves(profileId: number, saves: SaveRow[]): void {
  writeJson(savesKey(profileId), saves);
}

function emptyProgress(): Progress {
  return {
    codex: [],
    endings: [],
    achievements: [],
    places: [],
    readNodes: [],
    visitedNodes: [],
    endingsMeta: {},
    rituals: [],
    platinumCeremonySeen: false,
    platinumUnlockedAt: null,
    seen: null,
    snapshots: [],
    maxUnlockedChapter: 1,
  };
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((v): v is string => typeof v === "string")
    : [];
}

/** Estado "visto" gravado; ausente ou inválido = linha de base pendente. */
function parseSeenState(value: unknown): SeenState | null {
  const parsed = seenStateSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

/** Snapshots gravados; entradas inválidas são descartadas, nunca travam. */
function parseSnapshots(value: unknown): DecisionSnapshot[] {
  if (!Array.isArray(value)) return [];
  const snapshots: DecisionSnapshot[] = [];
  for (const entry of value) {
    const parsed = decisionSnapshotSchema.safeParse(entry);
    if (parsed.success) snapshots.push(parsed.data);
  }
  return capSnapshots(snapshots);
}

/** Data da platina gravada: ISO válida normalizada, senão null. */
function parsePlatinumDate(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function loadProgress(profileId: number): Progress {
  const stored = readJson<Partial<Progress>>(progressKey(profileId));
  if (!stored) return emptyProgress();
  const endingsMeta: Record<string, string> = {};
  if (stored.endingsMeta && typeof stored.endingsMeta === "object") {
    for (const [key, v] of Object.entries(stored.endingsMeta)) {
      if (typeof v === "string") endingsMeta[key] = v;
    }
  }
  return {
    codex: stringArray(stored.codex),
    endings: stringArray(stored.endings),
    achievements: stringArray(stored.achievements),
    places: stringArray(stored.places),
    readNodes: stringArray(stored.readNodes),
    visitedNodes: stringArray(stored.visitedNodes),
    endingsMeta,
    rituals: stringArray(stored.rituals),
    platinumCeremonySeen: stored.platinumCeremonySeen === true,
    platinumUnlockedAt: parsePlatinumDate(stored.platinumUnlockedAt),
    seen: parseSeenState(stored.seen),
    snapshots: parseSnapshots(stored.snapshots),
    // v10.0.3: progresso de versões anteriores não tem piso gravado —
    // vale 1 aqui e o piso real é derivado dos sinais na leitura
    // (ensureChapterFloor), sem perder capítulo.
    maxUnlockedChapter: Math.min(
      7,
      Math.max(1, Math.round(stored.maxUnlockedChapter ?? 1) || 1),
    ),
  };
}

function storeProgress(profileId: number, next: Progress): void {
  writeJson(progressKey(profileId), next);
}

// ---------------------------------------------------------------------------
// v10.0.3 — piso monotônico de capítulo. O maior capítulo já desbloqueado
// por um perfil nunca regride: ele é derivado de todos os sinais
// persistidos (finais, saves, histórico, flags, cenas visitadas/lidas) e
// gravado em progress.maxUnlockedChapter. Saves de versões anteriores
// (9.1, 10.0.2 etc.) ganham o piso derivado na primeira leitura, sem
// perder capítulo; replay/NG+/save manual antigo só voltam com a marca
// de retorno explícito confirmada pelo jogador no cliente.
// ---------------------------------------------------------------------------

function saveToChapterState(save: {
  nodeId: string;
  history?: string[];
  flags?: string[];
  returnNodeId?: string | null;
}) {
  return {
    nodeId: save.nodeId,
    history: save.history,
    flags: save.flags,
    returnNodeId: save.returnNodeId,
  };
}

function derivedChapterFloor(
  progress: Progress,
  saves: SaveRow[],
  extraEndings: string[] = [],
  extraStates: ReturnType<typeof saveToChapterState>[] = [],
): number {
  return chapterFloorFromSignals({
    stored: progress.maxUnlockedChapter,
    endings: [...progress.endings, ...extraEndings],
    saves: [...saves.map(saveToChapterState), ...extraStates],
    visitedNodes: progress.visitedNodes,
    readNodes: progress.readNodes,
    achievements: progress.achievements,
    places: progress.places,
  });
}

/**
 * Grava o piso derivado se ele for maior que o armazenado (migração de
 * perfis antigos na primeira leitura) e devolve o piso vigente. Nunca
 * rebaixa: o valor gravado só sobe.
 */
function ensureChapterFloor(
  profileId: number,
  progress: Progress,
  saves: SaveRow[],
): number {
  const floor = derivedChapterFloor(progress, saves);
  if (floor > progress.maxUnlockedChapter) {
    storeProgress(profileId, { ...progress, maxUnlockedChapter: floor });
  }
  return floor;
}

function requirePlayer(profileId: number): StoredProfile {
  const profile = loadProfiles().find((p) => p.id === profileId);
  if (!profile) throw new Error("Este perfil de jogador não existe mais.");
  return profile;
}

function touchPlayer(profileId: number): void {
  const now = new Date().toISOString();
  const profiles = loadProfiles().map((p) =>
    p.id === profileId ? { ...p, updatedAt: now, lastPlayedAt: now } : p,
  );
  storeProfiles(profiles);
}

function updatePlayer(
  profileId: number,
  patch: Partial<StoredProfile>,
): void {
  const profiles = loadProfiles().map((p) =>
    p.id === profileId
      ? { ...p, ...patch, updatedAt: new Date().toISOString() }
      : p,
  );
  storeProfiles(profiles);
}

function validDifficulty(value: string): Difficulty {
  return (["historia", "mare", "abismo"] as const).includes(
    value as Difficulty,
  )
    ? (value as Difficulty)
    : "mare";
}

const displayNameSchema = z.string().trim().min(1).max(24);
const profileIdSchema = z.number().int().positive();
const slotSchema = z.number().int().min(0).max(6);

// ---------------------------------------------------------------------------
// As 13 ações (mesma semântica do servidor)
// ---------------------------------------------------------------------------

async function getState(): Promise<GameState> {
  const device = loadDevice();
  const profiles = loadProfiles().map((player) => {
    const progress = loadProgress(player.id);
    const saves = loadSaves(player.id);
    // v10.0.3: deriva (e persiste, só para cima) o piso de capítulo de
    // todos os sinais — perfil de versão antiga abre no capítulo mais
    // alto já alcançado, nunca num anterior.
    const maxUnlockedChapter = ensureChapterFloor(player.id, progress, saves);
    return {
      id: player.id,
      displayName: player.displayName,
      createdAt: player.createdAt,
      lastPlayedAt: player.lastPlayedAt ?? null,
      difficulty: validDifficulty(player.difficulty),
      ngPlus: player.ngPlus,
      codex: progress.codex,
      endings: progress.endings,
      achievements: progress.achievements,
      places: progress.places,
      readNodes: progress.readNodes,
      visitedNodes: progress.visitedNodes,
      endingsMeta: progress.endingsMeta,
      rituals: progress.rituals,
      platinumCeremonySeen: progress.platinumCeremonySeen,
      platinumUnlockedAt: progress.platinumUnlockedAt,
      seen: progress.seen,
      snapshots: progress.snapshots,
      maxUnlockedChapter,
      saves,
    } satisfies ProfileRow;
  });
  const activeExists = profiles.some((p) => p.id === device.activeProfileId);
  return {
    profiles,
    activeProfileId: activeExists
      ? device.activeProfileId
      : (profiles[0]?.id ?? null),
    settings: device.settings,
  };
}

async function createProfile(
  args: Actions["createProfile"]["request"],
): Promise<Actions["createProfile"]["response"]> {
  const displayName = displayNameSchema.parse(args.displayName);
  const difficulty = difficultySchema.default("mare").parse(args.difficulty);
  const existing = loadProfiles();
  if (
    existing.some(
      (player) =>
        player.displayName.trim().toLowerCase() ===
        displayName.trim().toLowerCase(),
    )
  ) {
    throw new Error(
      `Já existe um jogador chamado “${displayName}”. Escolha outro nome para não misturar os saves.`,
    );
  }
  if (existing.length >= MAX_PROFILES) {
    throw new Error(
      `Limite de ${MAX_PROFILES} perfis atingido. Apague um perfil antigo para criar outro.`,
    );
  }
  const device = loadDevice();
  const profileId = device.nextProfileId;
  const now = new Date().toISOString();
  storeProfiles([
    ...existing,
    {
      id: profileId,
      displayName,
      difficulty,
      ngPlus: 0,
      createdAt: now,
      updatedAt: now,
      lastPlayedAt: now,
    },
  ]);
  storeProgress(profileId, emptyProgress());
  storeDevice({
    settings: device.settings,
    activeProfileId: profileId,
    nextProfileId: profileId + 1,
  });
  return { ok: true, profileId };
}

async function renameProfile(
  args: Actions["renameProfile"]["request"],
): Promise<Actions["renameProfile"]["response"]> {
  const profileId = profileIdSchema.parse(args.profileId);
  const displayName = displayNameSchema.parse(args.displayName);
  requirePlayer(profileId);
  const others = loadProfiles();
  if (
    others.some(
      (player) =>
        player.id !== profileId &&
        player.displayName.trim().toLowerCase() ===
          displayName.trim().toLowerCase(),
    )
  ) {
    throw new Error(
      `Já existe um jogador chamado “${displayName}”. Escolha outro nome.`,
    );
  }
  updatePlayer(profileId, { displayName });
  return { ok: true };
}

async function selectProfile(
  args: Actions["selectProfile"]["request"],
): Promise<Actions["selectProfile"]["response"]> {
  const profileId = profileIdSchema.parse(args.profileId);
  requirePlayer(profileId);
  const device = loadDevice();
  storeDevice({ ...device, activeProfileId: profileId });
  touchPlayer(profileId);
  return { ok: true };
}

async function deleteProfile(
  args: Actions["deleteProfile"]["request"],
): Promise<Actions["deleteProfile"]["response"]> {
  const profileId = profileIdSchema.parse(args.profileId);
  requirePlayer(profileId);
  removeKey(savesKey(profileId));
  removeKey(progressKey(profileId));
  const remaining = loadProfiles().filter((p) => p.id !== profileId);
  storeProfiles(remaining);
  const device = loadDevice();
  if (device.activeProfileId === profileId) {
    storeDevice({
      ...device,
      activeProfileId: remaining[0]?.id ?? null,
    });
  }
  return { ok: true };
}

async function saveGame(
  args: Actions["saveGame"]["request"],
): Promise<Actions["saveGame"]["response"]> {
  const profileId = profileIdSchema.parse(args.profileId);
  const slot = slotSchema.parse(args.slot);
  const state = saveStateSchema.parse(args.state);
  const label =
    args.label === undefined || args.label === null
      ? null
      : z.string().trim().max(40).parse(args.label);
  // v10.0.3: sequência monotônica do cliente; uma gravação antiga do
  // autosave que chegue depois de uma nova é ignorada (staleIgnored)
  // em vez de fazer o Continuar voltar no tempo/capítulo.
  const clientSeq = z.number().int().min(0).default(0).parse(args.clientSeq);
  // Só replay/NG+/save manual antigo CONFIRMADO pelo jogador pode
  // gravar o autosave num capítulo anterior ao já gravado.
  const allowChapterRegression = z
    .boolean()
    .default(false)
    .parse(args.allowChapterRegression);
  requirePlayer(profileId);
  const progress = loadProgress(profileId);
  const existingSaves = loadSaves(profileId);
  const existingAutosave = existingSaves.find((row) => row.slot === 0);
  // Final e piso são registrados NA MESMA ação que grava o save:
  // sair/recarregar no nó de final nunca deixa só metade persistida.
  const endingId = NODES[state.nodeId]?.ending?.id;
  const endings = endingId
    ? [...new Set([...progress.endings, endingId])]
    : progress.endings;
  const endingsMeta = { ...progress.endingsMeta };
  if (endingId && !endingsMeta[endingId]) {
    endingsMeta[endingId] = new Date().toISOString();
  }
  const maxUnlockedChapter = derivedChapterFloor(
    progress,
    existingSaves,
    endingId ? [endingId] : [],
    [saveToChapterState(state)],
  );
  if (
    endings.length !== progress.endings.length ||
    maxUnlockedChapter > progress.maxUnlockedChapter
  ) {
    storeProgress(profileId, {
      ...progress,
      endings,
      endingsMeta,
      maxUnlockedChapter,
    });
  }
  // Guarda do autosave (slot 0): sequência antiga ou capítulo menor
  // que o já gravado, sem retorno explícito confirmado, é ignorado.
  // Slots manuais são saves explícitos do jogador e nunca bloqueiam.
  if (slot === 0 && existingAutosave) {
    const seqStale =
      clientSeq > 0 && (existingAutosave.clientSeq ?? 0) > clientSeq;
    // v10.0.5: regressão de capítulo só com retorno explícito
    // CONFIRMADO e FRESCO — marca apontando para o capítulo atual
    // do estado E sequência gerada depois da última gravação.
    // Marca vencida, "ng_plus" (memória, não retorno) ou gravação
    // defasada de outra aba/sessão nunca sobrescrevem o progresso.
    const explicitActive =
      explicitReturnChapter(state.flags) ===
        currentChapterFromState(state) &&
      clientSeq > (existingAutosave.clientSeq ?? 0);
    const chapterStale =
      unlockedFloorFromState(saveToChapterState(state)) <
        unlockedFloorFromState(saveToChapterState(existingAutosave)) &&
      !(allowChapterRegression && explicitActive) &&
      !explicitActive;
    if (seqStale || chapterStale) {
      return { ok: true, slot, staleIgnored: true, maxUnlockedChapter };
    }
  }
  const row: SaveRow = {
    ...state,
    slot,
    label: slot === 0 ? null : label,
    clientSeq:
      slot === 0
        ? Math.max(clientSeq, existingAutosave?.clientSeq ?? 0)
        : clientSeq,
    updatedAt: new Date().toISOString(),
  };
  const saves = existingSaves.filter((s) => s.slot !== slot);
  storeSaves(profileId, [...saves, row].sort((a, b) => a.slot - b.slot));
  touchPlayer(profileId);
  return { ok: true, slot, staleIgnored: false, maxUnlockedChapter };
}

async function deleteSave(
  args: Actions["deleteSave"]["request"],
): Promise<Actions["deleteSave"]["response"]> {
  const profileId = profileIdSchema.parse(args.profileId);
  const slot = slotSchema.parse(args.slot);
  storeSaves(
    profileId,
    loadSaves(profileId).filter((s) => s.slot !== slot),
  );
  return { ok: true };
}

async function saveSettings(
  args: Actions["saveSettings"]["request"],
): Promise<Actions["saveSettings"]["response"]> {
  const settings = settingsSchema.parse(args.settings);
  const device = loadDevice();
  storeDevice({ ...device, settings });
  return { ok: true };
}

async function recordProgress(
  args: Actions["recordProgress"]["request"],
): Promise<Actions["recordProgress"]["response"]> {
  const profileId = profileIdSchema.parse(args.profileId);
  const codex = z.array(z.string().max(60)).max(60).parse(args.codex);
  // v10.0: 17 desfechos + 6 definitivos + 2 secretos.
  const endings = z.array(z.string().max(60)).max(25).parse(args.endings);
  const achievements = z
    .array(z.string().max(60))
    .max(60)
    .parse(args.achievements);
  const places = z.array(z.string().max(80)).max(40).parse(args.places);
  const readNodes = z
    .array(z.string().max(80))
    .max(600)
    .default([])
    .parse(args.readNodes);
  const visitedNodes = z
    .array(z.string().max(80))
    .max(600)
    .default([])
    .parse(args.visitedNodes);
  // v9.6: rituais realizados (platina) e cerimônia vista. Defaults mantêm
  // chamadas antigas válidas.
  const rituals = z
    .array(z.string().max(60))
    .max(20)
    .default([])
    .parse(args.rituals);
  const platinumCeremonySeen = z
    .boolean()
    .default(false)
    .parse(args.platinumCeremonySeen);
  // v9.8: quando presente (não-null), substitui o estado "visto" dos
  // pontinhos do perfil (o cliente sempre manda a lista completa).
  // null/ausente = manter o que está gravado.
  const seen = seenStateSchema
    .nullable()
    .default(null)
    .parse(args.seen);
  // v10.0: snapshots é aceito por compatibilidade e ignorado.
  z.array(decisionSnapshotSchema)
    .max(MAX_SNAPSHOTS)
    .nullable()
    .default(null)
    .parse(args.snapshots);
  requirePlayer(profileId);
  const current = loadProgress(profileId);
  const endingsMeta = { ...current.endingsMeta };
  const nowIso = new Date().toISOString();
  for (const endingId of endings) {
    if (!endingsMeta[endingId]) endingsMeta[endingId] = nowIso;
  }
  const nextAchievements = [
    ...new Set([...current.achievements, ...achievements]),
  ];
  // A data da platina é gravada uma única vez, quando a conquista master
  // entra no perfil; a cerimônia vista nunca é desmarcada.
  const platinumUnlockedAt =
    current.platinumUnlockedAt ??
    (nextAchievements.includes("vigilia-completa") ? nowIso : null);
  const next: Progress = {
    codex: [...new Set([...current.codex, ...codex])],
    endings: [...new Set([...current.endings, ...endings])],
    achievements: nextAchievements,
    places: [...new Set([...current.places, ...places])],
    readNodes: [...new Set([...current.readNodes, ...readNodes])].slice(-600),
    visitedNodes: [
      ...new Set([...current.visitedNodes, ...visitedNodes]),
    ].slice(-600),
    endingsMeta,
    rituals: [...new Set([...current.rituals, ...rituals])],
    platinumCeremonySeen:
      current.platinumCeremonySeen || platinumCeremonySeen,
    platinumUnlockedAt,
    // v9.8: seen só muda quando o cliente manda a lista completa;
    // desbloqueios comuns preservam o que está gravado.
    seen: seen ?? current.seen,
    // v10.0: snapshots de decisão removidos — o campo é aceito por
    // compatibilidade, mas ignorado; o que já estava gravado fica como
    // está (nunca exibido, nunca retomado, nada novo entra).
    snapshots: capSnapshots(current.snapshots),
    // v10.0.3: piso monotônico — derivado de finais/saves/visitadas e
    // nunca menor que o já gravado.
    maxUnlockedChapter: chapterFloorFromSignals({
      stored: current.maxUnlockedChapter,
      endings: [...current.endings, ...endings],
      saves: loadSaves(profileId).map(saveToChapterState),
      visitedNodes: [...current.visitedNodes, ...visitedNodes],
      readNodes: [...current.readNodes, ...readNodes],
      achievements: nextAchievements,
      places: [...current.places, ...places],
    }),
  };
  storeProgress(profileId, next);
  return next;
}

async function resetProgress(
  args: Actions["resetProgress"]["request"],
): Promise<Actions["resetProgress"]["response"]> {
  const profileId = profileIdSchema.parse(args.profileId);
  requirePlayer(profileId);
  storeSaves(profileId, []);
  storeProgress(profileId, {
    ...emptyProgress(),
    // v9.8: progresso zerado também zera pontinhos e pontos de decisão; o
    // "visto" fica registrado como vazio para os próximos desbloqueios
    // acenderem o pontinho normalmente.
    seen: { codex: [], tales: [] },
  });
  updatePlayer(profileId, { ngPlus: 0 });
  return { ok: true };
}

async function setDifficulty(
  args: Actions["setDifficulty"]["request"],
): Promise<Actions["setDifficulty"]["response"]> {
  const profileId = profileIdSchema.parse(args.profileId);
  const difficulty = difficultySchema.parse(args.difficulty);
  requirePlayer(profileId);
  updatePlayer(profileId, { difficulty });
  return { ok: true };
}

async function startNewGamePlus(
  args: Actions["startNewGamePlus"]["request"],
): Promise<Actions["startNewGamePlus"]["response"]> {
  const profileId = profileIdSchema.parse(args.profileId);
  const player = requirePlayer(profileId);
  const ngPlus = player.ngPlus + 1;
  updatePlayer(profileId, { ngPlus });
  return { ok: true, ngPlus };
}

async function importProfile(
  args: Actions["importProfile"]["request"],
): Promise<Actions["importProfile"]["response"]> {
  const parsedBundle = profileBundleSchema.safeParse(args.bundle);
  if (!parsedBundle.success) {
    throw new Error(
      "Este backup não tem o formato esperado de um perfil do jogo. Nenhum perfil foi alterado — gere o arquivo ou o código de novo no aparelho de origem.",
    );
  }
  const bundle = parsedBundle.data;
  const mode = z.enum(["novo", "substituir"]).parse(args.mode);
  const replaceProfileId = profileIdSchema
    .nullable()
    .default(null)
    .parse(args.replaceProfileId);
  const requestedName = displayNameSchema
    .nullable()
    .default(null)
    .parse(args.displayName);
  const applySettings = z.boolean().default(false).parse(args.applySettings);
  // Integridade: o checksum é conferido de novo aqui — arquivo ou código
  // corrompido/adulterado é recusado sem tocar em nenhum perfil.
  const { checksum, ...unsigned } = bundle;
  if (bundleChecksum(unsigned) !== checksum) {
    throw new Error(
      "Este backup está corrompido ou foi adulterado (a soma de verificação não confere). Nenhum perfil foi alterado — gere o arquivo ou o código de novo no aparelho de origem.",
    );
  }
  const slots = bundle.saves.map((save) => save.slot);
  if (new Set(slots).size !== slots.length) {
    throw new Error(
      "Este backup tem saves repetidos no mesmo espaço e não pode ser importado. Nenhum perfil foi alterado.",
    );
  }
  const displayName = (requestedName ?? bundle.profile.displayName).trim();
  const existing = loadProfiles();
  const now = new Date();
  const nowIso = now.toISOString();
  let profileId: number;
  if (mode === "novo") {
    if (existing.length >= MAX_PROFILES) {
      throw new Error(
        `Limite de ${MAX_PROFILES} perfis atingido neste aparelho. Apague um perfil antigo ou escolha substituir um existente — nada foi importado.`,
      );
    }
    if (
      existing.some(
        (player) =>
          player.displayName.trim().toLowerCase() ===
          displayName.toLowerCase(),
      )
    ) {
      throw new Error(
        `Já existe um jogador chamado “${displayName}” neste aparelho. Mude o nome na prévia ou escolha substituir esse perfil — nada foi importado.`,
      );
    }
    const device = loadDevice();
    profileId = device.nextProfileId;
    const createdAt = new Date(bundle.profile.createdAt);
    storeProfiles([
      ...existing,
      {
        id: profileId,
        displayName,
        difficulty: bundle.profile.difficulty,
        ngPlus: bundle.profile.ngPlus,
        createdAt: Number.isNaN(createdAt.getTime())
          ? nowIso
          : createdAt.toISOString(),
        updatedAt: nowIso,
        lastPlayedAt: nowIso,
      },
    ]);
    storeDevice({ ...device, nextProfileId: profileId + 1 });
  } else {
    if (!replaceProfileId) {
      throw new Error(
        "Escolha qual perfil existente será substituído — a importação nunca sobrescreve em silêncio.",
      );
    }
    requirePlayer(replaceProfileId);
    if (
      existing.some(
        (player) =>
          player.id !== replaceProfileId &&
          player.displayName.trim().toLowerCase() ===
            displayName.toLowerCase(),
      )
    ) {
      throw new Error(
        `Já existe outro jogador chamado “${displayName}” neste aparelho. Mude o nome na prévia — nada foi importado.`,
      );
    }
    profileId = replaceProfileId;
    storeSaves(profileId, []);
    updatePlayer(profileId, {
      displayName,
      difficulty: bundle.profile.difficulty,
      ngPlus: bundle.profile.ngPlus,
      lastPlayedAt: nowIso,
    });
  }
  storeProgress(profileId, {
    codex: [...new Set(bundle.progress.codex)],
    endings: [...new Set(bundle.progress.endings)],
    achievements: [...new Set(bundle.progress.achievements)],
    places: [...new Set(bundle.progress.places)],
    readNodes: [...new Set(bundle.progress.readNodes)].slice(-600),
    visitedNodes: [...new Set(bundle.progress.visitedNodes)].slice(-600),
    endingsMeta: bundle.progress.endingsMeta,
    rituals: [...new Set(bundle.progress.rituals)],
    platinumCeremonySeen: bundle.progress.platinumCeremonySeen,
    platinumUnlockedAt: parsePlatinumDate(
      bundle.progress.platinumUnlockedAt,
    ),
    seen: bundle.progress.seen,
    // v10.0: snapshots de bundles antigos são ignorados.
    snapshots: [],
    // v10.0.3: bundle antigo sem piso deriva de finais/saves/
    // histórico/flags/visitadas — importar nunca perde capítulo.
    maxUnlockedChapter: chapterFloorFromSignals({
      stored: bundle.progress.maxUnlockedChapter ?? 1,
      endings: bundle.progress.endings,
      saves: bundle.saves.map(saveToChapterState),
      visitedNodes: bundle.progress.visitedNodes,
      readNodes: bundle.progress.readNodes,
      achievements: bundle.progress.achievements,
      places: bundle.progress.places,
    }),
  });
  storeSaves(
    profileId,
    bundle.saves
      .map((save) => {
        const updatedAt = new Date(save.updatedAt);
        return {
          ...save,
          label: save.slot === 0 ? null : save.label,
          clientSeq: save.clientSeq ?? 0,
          updatedAt: Number.isNaN(updatedAt.getTime())
            ? nowIso
            : updatedAt.toISOString(),
        } satisfies SaveRow;
      })
      .sort((a, b) => a.slot - b.slot),
  );
  const device = loadDevice();
  storeDevice({
    ...device,
    settings: applySettings ? bundle.settings : device.settings,
    activeProfileId: profileId,
  });
  return { ok: true, profileId };
}

export const api = {
  getState: (_args: Actions["getState"]["request"]) => getState(),
  createProfile,
  renameProfile,
  selectProfile,
  deleteProfile,
  saveGame,
  deleteSave,
  saveSettings,
  recordProgress,
  resetProgress,
  setDifficulty,
  startNewGamePlus,
  importProfile,
};
