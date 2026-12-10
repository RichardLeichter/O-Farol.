// Adaptador localStorage — substitui SOMENTE a camada de transporte.
//
// No Muse, este arquivo era um cliente RPC tipado (`createActionClient` do
// @hatch/space-sdk) que chamava as 12 ações de `server/src/actions.ts`.
// Na versão pública (GitHub/Vercel) não há servidor: as mesmas 12 ações são
// implementadas aqui sobre `localStorage`, com as mesmas assinaturas,
// formatos, limites, defaults, regras de merge e mensagens de erro em
// português do servidor original (ver docs/SEMANTICA-SERVIDOR.md).
//
// Nenhum componente, texto, imagem ou som do jogo muda: App.tsx continua
// chamando `api.getState({})`, `api.saveGame(...)` etc. exatamente como antes.

import { z } from "zod";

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
  autoSpeed: z.enum(["lenta", "normal", "rapida"]).default("normal"),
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
});

type Settings = z.infer<typeof settingsSchema>;

const defaultSettings: Settings = {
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
  flags: z.array(z.string().max(80)).max(400),
  history: z.array(z.string().max(80)).max(300),
  locationLabel: z.string().max(80),
  reputation: reputationSchema,
  returnNodeId: z.string().max(80).nullable(),
});

type SaveState = z.infer<typeof saveStateSchema>;

interface SaveRow extends SaveState {
  slot: number;
  label: string | null;
  updatedAt: string;
}

interface Progress {
  codex: string[];
  endings: string[];
  achievements: string[];
  places: string[];
  readNodes: string[];
  visitedNodes: string[];
  endingsMeta: Record<string, string>;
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
  saves: SaveRow[];
}

interface GameState {
  profiles: ProfileRow[];
  activeProfileId: number | null;
  settings: Settings;
}

// Assinaturas das 12 ações — idênticas às de server/src/actions.ts.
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
    };
    response: { ok: true; slot: number };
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
  };
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((v): v is string => typeof v === "string")
    : [];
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
  };
}

function storeProgress(profileId: number, next: Progress): void {
  writeJson(progressKey(profileId), next);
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
// As 12 ações (mesma semântica do servidor)
// ---------------------------------------------------------------------------

async function getState(): Promise<GameState> {
  const device = loadDevice();
  const profiles = loadProfiles().map((player) => {
    const progress = loadProgress(player.id);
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
      saves: loadSaves(player.id),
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
  localStorage.removeItem(savesKey(profileId));
  localStorage.removeItem(progressKey(profileId));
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
  requirePlayer(profileId);
  const row: SaveRow = {
    ...state,
    slot,
    label: slot === 0 ? null : label,
    updatedAt: new Date().toISOString(),
  };
  const saves = loadSaves(profileId).filter((s) => s.slot !== slot);
  storeSaves(profileId, [...saves, row].sort((a, b) => a.slot - b.slot));
  touchPlayer(profileId);
  return { ok: true, slot };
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
  const endings = z.array(z.string().max(60)).max(23).parse(args.endings);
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
  requirePlayer(profileId);
  const current = loadProgress(profileId);
  const endingsMeta = { ...current.endingsMeta };
  const nowIso = new Date().toISOString();
  for (const endingId of endings) {
    if (!endingsMeta[endingId]) endingsMeta[endingId] = nowIso;
  }
  const next: Progress = {
    codex: [...new Set([...current.codex, ...codex])],
    endings: [...new Set([...current.endings, ...endings])],
    achievements: [...new Set([...current.achievements, ...achievements])],
    places: [...new Set([...current.places, ...places])],
    readNodes: [...new Set([...current.readNodes, ...readNodes])].slice(-600),
    visitedNodes: [
      ...new Set([...current.visitedNodes, ...visitedNodes]),
    ].slice(-600),
    endingsMeta,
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
  storeProgress(profileId, emptyProgress());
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
};
