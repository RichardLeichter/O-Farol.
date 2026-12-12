import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { FidelityContracts } from "@space/privileged";
import { and, asc, eq } from "drizzle-orm";
import * as schema from "./schema";
import {
assetsExport,
catalogExport,
chapterExport,
type ChapterNumber,
} from "./exportContent";
import {
chapterFloorFromSignals,
currentChapterFromState,
explicitReturnChapter,
NODES,
unlockedFloorFromState,
} from "../../client/src/story";

const MAX_PROFILES = 8;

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
  // v9.2 (TESTE INTERNO) — Trilha por ambiente: cada lugar do jogo ganha uma
  // paisagem sonora procedural própria (WebAudio, sem arquivos), com
  // crossfade entre ambientes. Default true neste teste interno para
  // comparar com o som clássico; configurações antigas ganham o default.
  envTracks: z.boolean().default(true),
  // v9.3 (TESTE INTERNO) — marca de recuperação do sono: gravada ao
  // escolher dormir e limpa ao acordar bem; se o app recarregar no meio
  // do sono, a abertura volta direto para a cena salva (nunca ao menu).
  // Default false: configurações antigas continuam válidas.
  sleepRecovery: z.boolean().default(false),
  // v9.4 (TESTE INTERNO) — Toque para avançar o texto tocando em qualquer
  // lugar da área de leitura da cena (fora de botões/controles). Default
  // true neste teste; configurações antigas ganham o default na leitura.
  tapAdvance: z.boolean().default(true),
  // v9.5 (TESTE INTERNO) — última versão cujas novidades já foram abertas
  // neste aparelho (tela Novidades). Default "" = nunca abriu: o selo
  // "novo" aparece uma vez para a versão atual, inclusive em saves antigos.
  newsSeenVersion: z.string().max(20).default(""),
  // v9.8 (TESTE INTERNO) — confirmação antes de dormir em lugar de
  // qualidade improvisado/perigoso (modal com lugar, horas e riscos).
  // Default true; sono seguro nunca mostra o modal.
  confirmDangerousSleep: z.boolean().default(true),
  // v9.8 (TESTE INTERNO) — conforto de leitura: altura de linha do texto
  // da história, largura do painel no Modo Imersivo e tema de leitura
  // (noite = atual; sepia = painel em papel envelhecido, tinta escura).
  lineHeight: z.enum(["compacta", "normal", "espacosa"]).default("normal"),
  immersiveWidth: z.enum(["estreita", "normal", "larga"]).default("normal"),
  readingTheme: z.enum(["noite", "sepia"]).default("noite"),
  // v10.1 (TESTE INTERNO) — página de apresentação do jogo: aparece uma
  // única vez, na primeira abertura depois desta versão (com Continuar
  // direto para quem já tem progresso); depois, só pelo menu (JOGO >
  // Apresentação). Default false: configurações antigas ganham o valor
  // na leitura e veem a apresentação uma vez, sem bloquear o retorno.
  presentationSeen: z.boolean().default(false),
  // v10.1 (TESTE INTERNO) — animação de abertura ao abrir o jogo: o
  // farol acende (~6,6s, com trilha procedural suave) e o título se
  // revela; toque/clique/tecla pula na hora.
  // Toque/clique/tecla pula a sequência inteira na hora; desligar aqui
  // vai direto ao menu (a abertura continua revisível em JOGO >
  // Apresentação > Ver a abertura). Default true: configurações
  // antigas ganham o valor na leitura. Reduzir-animações também pula.
  showIntro: z.boolean().default(true),
});

// ---------------------------------------------------------------------------
// Exportação FIEL do cliente (reconstrução 100% idêntica no GitHub/Vercel):
// manifesto, partes de texto dos arquivos do cliente e partes base64 dos
// assets originais são lidos dos arquivos reais por funções privilegiadas
// (server/src/privileged.ts). Somente leitura; nenhum dado de jogador.
// ---------------------------------------------------------------------------

const fidelityManifestResponse = z.object({
  game: z.string(),
  creator: z.string(),
  gameVersion: z.string(),
  textPartMaxBytes: z.number(),
  assetPartMaxBytes: z.number(),
  dependencies: z.record(z.string(), z.string()),
  devDependencies: z.record(z.string(), z.string()),
  fontImports: z.array(z.string()),
  files: z.array(
    z.object({
      path: z.string(),
      bytes: z.number(),
      sha256: z.string(),
      type: z.string(),
      scope: z.string(),
      parts: z.number(),
    }),
  ),
  assets: z.array(
    z.object({
      file: z.string(),
      path: z.string(),
      bytes: z.number(),
      sha256: z.string(),
      width: z.number().nullable(),
      height: z.number().nullable(),
      parts: z.number(),
    }),
  ),
  totals: z.object({
    textFiles: z.number(),
    assets: z.number(),
    webpImages: z.number(),
    totalBytes: z.number(),
  }),
  note: z.string(),
});

const fidelityFilePartResponse = z.object({
  path: z.string(),
  part: z.number(),
  totalParts: z.number(),
  totalBytes: z.number(),
  sha256: z.string(),
  partBytes: z.number(),
  partSha256: z.string(),
  content: z.string(),
});

const fidelityAssetPartResponse = z.object({
  asset: z.string(),
  part: z.number(),
  totalParts: z.number(),
  totalBytes: z.number(),
  sha256: z.string(),
  partBytes: z.number(),
  partSha256: z.string(),
  base64: z.string(),
});

const serverSemanticsResponse = z.object({
  game: z.string(),
  creator: z.string(),
  gameVersion: z.string(),
  overview: z.string(),
  storageModel: z.array(
    z.object({
      entity: z.string(),
      table: z.string(),
      key: z.string(),
      description: z.string(),
    }),
  ),
  fields: z.array(
    z.object({
      entity: z.string(),
      field: z.string(),
      type: z.string(),
      constraints: z.string(),
      defaultValue: z.string(),
    }),
  ),
  settingsDefaults: settingsSchema,
  settingsNotes: z.array(z.string()),
  actions: z.array(
    z.object({
      name: z.string(),
      request: z.string(),
      behavior: z.string(),
      validations: z.array(z.string()),
      errors: z.array(z.string()),
    }),
  ),
  limits: z.array(z.object({ name: z.string(), value: z.string() })),
  localStorageAdapter: z.object({
    suggestedKeys: z.array(z.string()),
    guidance: z.array(z.string()),
  }),
  notes: z.array(z.string()),
});

const difficultySchema = z.enum(["historia", "mare", "abismo"]);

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

const saveRowSchema = saveStateSchema.extend({
  slot: z.number().int().min(0).max(6),
  label: z.string().nullable(),
  updatedAt: z.string(),
  // v10.0.3: sequência do cliente que produziu o estado (anti-autosave
  // defasado). Bundles antigos não têm o campo — ver bundleSaveRowSchema.
  clientSeq: z.number().int().min(0),
});

// Saves dentro de um bundle portátil: clientSeq é opcional SEM default,
// para o checksum de bundles antigos (sem o campo) continuar conferindo.
const bundleSaveRowSchema = saveStateSchema.extend({
  slot: z.number().int().min(0).max(6),
  label: z.string().nullable(),
  updatedAt: z.string(),
  clientSeq: z.number().int().min(0).optional(),
});

// v9.8 (TESTE INTERNO) — snapshot de ponto de decisão. REMOVIDO na v10.0
// por decisão do criador ("escolha feita não tem volta"): nenhuma
// interface exibe ou retoma snapshots e nenhum snapshot novo é registrado.
// O schema permanece apenas por compatibilidade — bundles antigos de
// perfil portátil podem trazer o campo; ele é aceito e ignorado.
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
// o cliente confere antes da prévia e o servidor confere de novo antes de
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

const profileSchema = z.object({
  id: z.number().int(),
  displayName: z.string(),
  createdAt: z.string(),
  lastPlayedAt: z.string().nullable(),
  difficulty: difficultySchema,
  ngPlus: z.number().int(),
  codex: z.array(z.string()),
  endings: z.array(z.string()),
  achievements: z.array(z.string()),
  places: z.array(z.string()),
  readNodes: z.array(z.string()),
  visitedNodes: z.array(z.string()),
  endingsMeta: z.record(z.string(), z.string()),
  // v9.6: rituais realizados (platina), cerimônia vista e data da platina.
  rituals: z.array(z.string()),
  platinumCeremonySeen: z.boolean(),
  platinumUnlockedAt: z.string().nullable(),
  // v9.8: estado "visto" dos pontinhos (null = linha de base pendente) e
  // snapshots: legado v9.8 ignorado desde a v10.0 (ver nota acima).
  seen: seenStateSchema.nullable(),
  snapshots: z.array(decisionSnapshotSchema),
  // v10.0.3: maior capítulo já desbloqueado (piso monotônico, nunca regride).
  maxUnlockedChapter: z.number().int().min(1).max(7),
  saves: z.array(saveRowSchema),
});

function parseJsonArray(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value)
      ? value.filter((v): v is string => typeof v === "string")
      : [];
  } catch {
    return [];
  }
}

function parseEndingsMeta(raw: string): Record<string, string> {
  try {
    const value: unknown = JSON.parse(raw);
    if (value && typeof value === "object" && !Array.isArray(value)) {
      const out: Record<string, string> = {};
      for (const [key, v] of Object.entries(value)) {
        if (typeof v === "string") out[key] = v;
      }
      return out;
    }
  } catch {
    // fall through
  }
  return {};
}

/** Estado "visto" gravado; '' ou JSON inválido = linha de base pendente. */
function parseSeenState(raw: string): SeenState | null {
  if (!raw) return null;
  try {
    const parsed = seenStateSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Snapshots gravados; entradas inválidas são descartadas, nunca travam. */
function parseSnapshots(raw: string): DecisionSnapshot[] {
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    const snapshots: DecisionSnapshot[] = [];
    for (const entry of value) {
      const parsed = decisionSnapshotSchema.safeParse(entry);
      if (parsed.success) snapshots.push(parsed.data);
    }
    return capSnapshots(snapshots);
  } catch {
    return [];
  }
}

function parseReputation(raw: string): z.infer<typeof reputationSchema> {
  try {
    const parsed = reputationSchema.safeParse(JSON.parse(raw));
    if (parsed.success) return parsed.data;
  } catch {
    // fall through to neutral reputation
  }
  return { pescadores: 0, arquivo: 0, culto: 0 };
}

async function loadDevice(ctx: Ctx): Promise<{
  settings: Settings;
  activeProfileId: number | null;
}> {
  const db = ctx.db<typeof schema>();
  const rows = await db.select().from(schema.profile).where(eq(schema.profile.id, 1));
  const row = rows[0];
  if (!row) return { settings: defaultSettings, activeProfileId: null };
  let settings = defaultSettings;
  try {
    const parsed = settingsSchema.safeParse(JSON.parse(row.settingsJson));
    if (parsed.success) settings = parsed.data;
  } catch {
    settings = defaultSettings;
  }
  return { settings, activeProfileId: row.activeProfileId ?? null };
}

async function storeDevice(
  ctx: Ctx,
  next: { settings: Settings; activeProfileId: number | null },
) {
  const db = ctx.db<typeof schema>();
  const values = {
    id: 1,
    settingsJson: JSON.stringify(next.settings),
    codexJson: "[]",
    endingsJson: "[]",
    activeProfileId: next.activeProfileId,
    updatedAt: new Date(),
  };
  await db
    .insert(schema.profile)
    .values(values)
    .onConflictDoUpdate({ target: schema.profile.id, set: values });
}

async function requirePlayer(ctx: Ctx, profileId: number) {
  const db = ctx.db<typeof schema>();
  const rows = await db
    .select()
    .from(schema.players)
    .where(eq(schema.players.id, profileId));
  const row = rows[0];
  if (!row) throw new Error("Este perfil de jogador não existe mais.");
  return row;
}

async function loadProgress(ctx: Ctx, profileId: number) {
  const db = ctx.db<typeof schema>();
  const rows = await db
    .select()
    .from(schema.playerProgress)
    .where(eq(schema.playerProgress.profileId, profileId));
  const row = rows[0];
  if (!row)
    return {
      codex: [] as string[],
      endings: [] as string[],
      achievements: [] as string[],
      places: [] as string[],
      readNodes: [] as string[],
      visitedNodes: [] as string[],
      endingsMeta: {} as Record<string, string>,
      rituals: [] as string[],
      platinumCeremonySeen: false,
      platinumUnlockedAt: null as Date | null,
      seen: null as SeenState | null,
      snapshots: [] as DecisionSnapshot[],
      maxUnlockedChapter: 1,
    };
  return {
    codex: parseJsonArray(row.codexJson),
    endings: parseJsonArray(row.endingsJson),
    achievements: parseJsonArray(row.achievementsJson),
    places: parseJsonArray(row.placesJson),
    readNodes: parseJsonArray(row.readNodesJson),
    visitedNodes: parseJsonArray(row.visitedNodesJson),
    endingsMeta: parseEndingsMeta(row.endingsMetaJson),
    rituals: parseJsonArray(row.ritualsJson),
    platinumCeremonySeen: row.platinumCeremonySeen !== 0,
    platinumUnlockedAt: row.platinumUnlockedAt ?? null,
    seen: parseSeenState(row.seenJson),
    snapshots: parseSnapshots(row.snapshotsJson),
    maxUnlockedChapter: Math.min(7, Math.max(1, row.maxUnlockedChapter || 1)),
  };
}

async function storeProgress(
  ctx: Ctx,
  profileId: number,
  next: {
    codex: string[];
    endings: string[];
    achievements: string[];
    places: string[];
    readNodes?: string[];
    visitedNodes?: string[];
    endingsMeta?: Record<string, string>;
    rituals?: string[];
    platinumCeremonySeen?: boolean;
    platinumUnlockedAt?: Date | null;
    seen?: SeenState | null;
    snapshots?: DecisionSnapshot[];
    maxUnlockedChapter?: number;
  },
) {
  const db = ctx.db<typeof schema>();
  const values = {
    profileId,
    codexJson: JSON.stringify(next.codex),
    endingsJson: JSON.stringify(next.endings),
    achievementsJson: JSON.stringify(next.achievements),
    placesJson: JSON.stringify(next.places),
    readNodesJson: JSON.stringify(next.readNodes ?? []),
    visitedNodesJson: JSON.stringify(next.visitedNodes ?? []),
    endingsMetaJson: JSON.stringify(next.endingsMeta ?? {}),
    ritualsJson: JSON.stringify(next.rituals ?? []),
    platinumCeremonySeen: next.platinumCeremonySeen ? 1 : 0,
    platinumUnlockedAt: next.platinumUnlockedAt ?? null,
    seenJson: next.seen ? JSON.stringify(next.seen) : "",
    snapshotsJson: JSON.stringify(capSnapshots(next.snapshots ?? [])),
    maxUnlockedChapter: Math.min(
      7,
      Math.max(1, Math.round(next.maxUnlockedChapter ?? 1)),
    ),
    updatedAt: new Date(),
  };
  await db
    .insert(schema.playerProgress)
    .values(values)
    .onConflictDoUpdate({ target: schema.playerProgress.profileId, set: values });
}

async function touchPlayer(ctx: Ctx, profileId: number) {
  const db = ctx.db<typeof schema>();
  const now = new Date();
  await db
    .update(schema.players)
    .set({ lastPlayedAt: now, updatedAt: now })
    .where(eq(schema.players.id, profileId));
}

// v10.0.3 — piso monotônico de capítulo. O maior capítulo já desbloqueado
// por um perfil nunca regride: ele é derivado de todos os sinais
// persistidos (finais, saves, histórico, flags, cenas visitadas/lidas) e
// gravado em player_progress.max_unlocked_chapter. Saves de versões
// anteriores (9.1 etc.) ganham o piso derivado na primeira leitura, sem
// perder capítulo; replay/NG+/save manual antigo só voltam com a marca
// de retorno explícito confirmada pelo jogador no cliente.
type ProgressState = Awaited<ReturnType<typeof loadProgress>>;

function saveRowToChapterState(row: {
  nodeId: string;
  historyJson: string;
  flagsJson: string;
  returnNodeId: string | null;
}) {
  return {
    nodeId: row.nodeId,
    history: parseJsonArray(row.historyJson),
    flags: parseJsonArray(row.flagsJson),
    returnNodeId: row.returnNodeId ?? null,
  };
}

async function loadProfileSaves(ctx: Ctx, profileId: number) {
  const db = ctx.db<typeof schema>();
  return db
    .select()
    .from(schema.playerSaves)
    .where(eq(schema.playerSaves.profileId, profileId))
    .orderBy(asc(schema.playerSaves.slot));
}

function derivedChapterFloor(
  progress: ProgressState,
  saves: Awaited<ReturnType<typeof loadProfileSaves>>,
  extraEndings: string[] = [],
  extraStates: { nodeId: string; history?: string[]; flags?: string[]; returnNodeId?: string | null }[] = [],
): number {
  return chapterFloorFromSignals({
    stored: progress.maxUnlockedChapter,
    endings: [...progress.endings, ...extraEndings],
    saves: [...saves.map(saveRowToChapterState), ...extraStates],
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
async function ensureChapterFloor(
  ctx: Ctx,
  profileId: number,
  progress: ProgressState,
  saves: Awaited<ReturnType<typeof loadProfileSaves>>,
): Promise<number> {
  const floor = derivedChapterFloor(progress, saves);
  if (floor > progress.maxUnlockedChapter) {
    await storeProgress(ctx, profileId, {
      ...progress,
      maxUnlockedChapter: floor,
    });
  }
  return floor;
}

// ---------------------------------------------------------------------------
// Exportação somente leitura do conteúdo do jogo (migração GitHub/Vercel).
// Nenhuma destas ações lê perfis, saves ou progresso: só o conteúdo autoral.
// ---------------------------------------------------------------------------

const exportEffectsSchema = z.object({
  strain: z.number().optional(),
  fatigue: z.number().optional(),
  sleepDebt: z.number().optional(),
  knowledge: z.number().optional(),
  clue: z.string().optional(),
  item: z.string().optional(),
  items: z.array(z.string()).optional(),
  removeItem: z.string().optional(),
  removeItems: z.array(z.string()).optional(),
  flag: z.string().optional(),
  codex: z.string().optional(),
  reputation: z
    .object({
      faction: z.enum(["pescadores", "arquivo", "culto"]),
      amount: z.number(),
    })
    .optional(),
  achievement: z.string().optional(),
});

const exportChoiceSchema = z.object({
  label: z.string(),
  minutes: z.number(),
  hint: z.string().optional(),
  next: z.string(),
  effects: exportEffectsSchema.optional(),
  requiresItem: z.string().optional(),
  requiresClue: z.string().optional(),
  requiresKnowledge: z.number().optional(),
  requiresReputation: z
    .object({ faction: z.enum(["pescadores", "arquivo", "culto"]), min: z.number() })
    .optional(),
  requiresFlag: z.string().optional(),
  hideIfFlag: z.string().optional(),
  requiresHour: z
    .object({ from: z.number(), to: z.number(), reason: z.string() })
    .optional(),
  sleep: z
    .object({
      hours: z.number(),
      quality: z.enum(["seguro", "improvisado", "perigoso"]),
      place: z.string(),
    })
    .optional(),
});

const exportNodeSchema = z.object({
  id: z.string(),
  scene: z.string(),
  location: z.string(),
  speaker: z.string().optional(),
  text: z.string(),
  variants: z
    .array(
      z.object({
        flag: z.string().optional(),
        history: z.string().optional(),
        speaker: z.string().optional(),
        text: z.string(),
      }),
    )
    .optional(),
  next: z.string().optional(),
  choices: z.array(exportChoiceSchema).optional(),
  onEnter: exportEffectsSchema.optional(),
  minutes: z.number(),
  ending: z
    .object({ id: z.string(), title: z.string(), subtitle: z.string() })
    .optional(),
});

const exportChapterMetaSchema = z.object({
  number: z.number(),
  id: z.string(),
  numeral: z.string(),
  title: z.string(),
  description: z.string(),
  scene: z.string(),
  startNodeId: z.string(),
  endingIds: z.array(z.string()),
});

const exportEndingSchema = z.object({
  endingId: z.string(),
  nodeId: z.string(),
  title: z.string(),
  subtitle: z.string(),
  chapter: z.number().nullable(),
});

const exportBaseSchema = {
  game: z.string(),
  creator: z.string(),
  gameVersion: z.string(),
  repository: z.string(),
};

export const Actions = {
  getState: defineAction({
    description:
      "Returns every player profile with its own saves, codex, endings, achievements and visited album places, plus device settings and the active profile id.",
    request: z.object({}),
    response: z.object({
      profiles: z.array(profileSchema),
      activeProfileId: z.number().nullable(),
      settings: settingsSchema,
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const device = await loadDevice(ctx);
      const playerRows = await db
        .select()
        .from(schema.players)
        .orderBy(asc(schema.players.id));
      const saveRows = await db
        .select()
        .from(schema.playerSaves)
        .orderBy(asc(schema.playerSaves.profileId), asc(schema.playerSaves.slot));
      const progressRows = await db.select().from(schema.playerProgress);

      const profiles = await Promise.all(
        playerRows.map(async (player) => {
          const progress = progressRows.find((p) => p.profileId === player.id);
          const playerSaves = saveRows.filter(
            (row) => row.profileId === player.id,
          );
          // v10.0.3: deriva (e persiste, só para cima) o piso de capítulo
          // de todos os sinais — perfil de versão antiga abre no capítulo
          // mais alto já alcançado, nunca num anterior.
          const maxUnlockedChapter = await ensureChapterFloor(
            ctx,
            player.id,
            {
              codex: progress ? parseJsonArray(progress.codexJson) : [],
              endings: progress ? parseJsonArray(progress.endingsJson) : [],
              achievements: progress
                ? parseJsonArray(progress.achievementsJson)
                : [],
              places: progress ? parseJsonArray(progress.placesJson) : [],
              readNodes: progress ? parseJsonArray(progress.readNodesJson) : [],
              visitedNodes: progress
                ? parseJsonArray(progress.visitedNodesJson)
                : [],
              endingsMeta: progress
                ? parseEndingsMeta(progress.endingsMetaJson)
                : {},
              rituals: progress ? parseJsonArray(progress.ritualsJson) : [],
              platinumCeremonySeen: progress
                ? progress.platinumCeremonySeen !== 0
                : false,
              platinumUnlockedAt: progress?.platinumUnlockedAt ?? null,
              seen: progress ? parseSeenState(progress.seenJson) : null,
              snapshots: progress ? parseSnapshots(progress.snapshotsJson) : [],
              maxUnlockedChapter: progress
                ? Math.min(7, Math.max(1, progress.maxUnlockedChapter || 1))
                : 1,
            },
            playerSaves,
          );
          return {
          id: player.id,
          displayName: player.displayName,
          createdAt: player.createdAt.toISOString(),
          lastPlayedAt: player.lastPlayedAt ? player.lastPlayedAt.toISOString() : null,
          difficulty: (["historia", "mare", "abismo"] as const).includes(
            player.difficulty as "historia" | "mare" | "abismo",
          )
            ? player.difficulty
            : "mare",
          ngPlus: player.ngPlus,
          codex: progress ? parseJsonArray(progress.codexJson) : [],
          endings: progress ? parseJsonArray(progress.endingsJson) : [],
          achievements: progress ? parseJsonArray(progress.achievementsJson) : [],
          places: progress ? parseJsonArray(progress.placesJson) : [],
          readNodes: progress ? parseJsonArray(progress.readNodesJson) : [],
          visitedNodes: progress ? parseJsonArray(progress.visitedNodesJson) : [],
          endingsMeta: progress ? parseEndingsMeta(progress.endingsMetaJson) : {},
          rituals: progress ? parseJsonArray(progress.ritualsJson) : [],
          platinumCeremonySeen: progress
            ? progress.platinumCeremonySeen !== 0
            : false,
          platinumUnlockedAt: progress?.platinumUnlockedAt
            ? progress.platinumUnlockedAt.toISOString()
            : null,
          seen: progress ? parseSeenState(progress.seenJson) : null,
          snapshots: progress ? parseSnapshots(progress.snapshotsJson) : [],
          maxUnlockedChapter,
          saves: playerSaves.map((row) => ({
              slot: row.slot,
              playerName: row.playerName,
              nodeId: row.nodeId,
              lucidity: row.lucidity,
              knowledge: row.knowledge,
              fatigue: row.fatigue,
              sleepDebt: row.sleepDebt,
              clockMinutes: row.clockMinutes,
              day: row.day,
              clues: parseJsonArray(row.cluesJson),
              items: parseJsonArray(row.itemsJson),
              flags: parseJsonArray(row.flagsJson),
              history: parseJsonArray(row.historyJson),
              locationLabel: row.locationLabel,
              reputation: parseReputation(row.reputationJson),
              returnNodeId: row.returnNodeId ?? null,
              label: row.label ?? null,
              updatedAt: row.updatedAt.toISOString(),
              clientSeq: row.clientSeq ?? 0,
            })),
          };
        }),
      );

      const activeExists = profiles.some((p) => p.id === device.activeProfileId);
      return {
        profiles,
        activeProfileId: activeExists
          ? device.activeProfileId
          : (profiles[0]?.id ?? null),
        settings: device.settings,
      };
    },
  }),

  createProfile: defineAction({
    description:
      "Creates a new player profile with a personalized display name and makes it the active profile.",
    request: z.object({
      displayName: z.string().trim().min(1).max(24),
      difficulty: difficultySchema.default("mare"),
    }),
    response: z.object({ ok: z.literal(true), profileId: z.number() }),
    async handler(ctx, args): Promise<{ ok: true; profileId: number }> {
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.players);
      if (
        existing.some(
          (player) =>
            player.displayName.trim().toLowerCase() ===
            args.displayName.trim().toLowerCase(),
        )
      ) {
        throw new Error(
          `Já existe um jogador chamado “${args.displayName}”. Escolha outro nome para não misturar os saves.`,
        );
      }
      if (existing.length >= MAX_PROFILES) {
        throw new Error(
          `Limite de ${MAX_PROFILES} perfis atingido. Apague um perfil antigo para criar outro.`,
        );
      }
      const now = new Date();
      const inserted = await db
        .insert(schema.players)
        .values({
          displayName: args.displayName,
          difficulty: args.difficulty,
          createdAt: now,
          updatedAt: now,
          lastPlayedAt: now,
        })
        .returning({ id: schema.players.id });
      const profileId = inserted[0]?.id;
      if (!profileId) throw new Error("Não foi possível criar o perfil. Tente de novo.");
      await storeProgress(ctx, profileId, {
        codex: [],
        endings: [],
        achievements: [],
        places: [],
      });
      const device = await loadDevice(ctx);
      await storeDevice(ctx, { settings: device.settings, activeProfileId: profileId });
      ctx.invalidateQueries();
      return { ok: true, profileId };
    },
  }),

  renameProfile: defineAction({
    description: "Renames a player profile's personalized display name.",
    request: z.object({
      profileId: z.number().int().positive(),
      displayName: z.string().trim().min(1).max(24),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      await requirePlayer(ctx, args.profileId);
      const db = ctx.db<typeof schema>();
      const others = await db.select().from(schema.players);
      if (
        others.some(
          (player) =>
            player.id !== args.profileId &&
            player.displayName.trim().toLowerCase() ===
              args.displayName.trim().toLowerCase(),
        )
      ) {
        throw new Error(
          `Já existe um jogador chamado “${args.displayName}”. Escolha outro nome.`,
        );
      }
      await db
        .update(schema.players)
        .set({ displayName: args.displayName, updatedAt: new Date() })
        .where(eq(schema.players.id, args.profileId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  selectProfile: defineAction({
    description: "Makes a player profile the active one and records that they just played.",
    request: z.object({ profileId: z.number().int().positive() }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      await requirePlayer(ctx, args.profileId);
      const device = await loadDevice(ctx);
      await storeDevice(ctx, { settings: device.settings, activeProfileId: args.profileId });
      await touchPlayer(ctx, args.profileId);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  deleteProfile: defineAction({
    description:
      "Deletes a player profile together with all of its saves, codex, endings, achievements and album places.",
    request: z.object({ profileId: z.number().int().positive() }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      await requirePlayer(ctx, args.profileId);
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.playerSaves)
        .where(eq(schema.playerSaves.profileId, args.profileId));
      await db
        .delete(schema.playerProgress)
        .where(eq(schema.playerProgress.profileId, args.profileId));
      await db.delete(schema.players).where(eq(schema.players.id, args.profileId));
      const device = await loadDevice(ctx);
      if (device.activeProfileId === args.profileId) {
        const remaining = await db
          .select()
          .from(schema.players)
          .orderBy(asc(schema.players.id));
        await storeDevice(ctx, {
          settings: device.settings,
          activeProfileId: remaining[0]?.id ?? null,
        });
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  saveGame: defineAction({
    description:
      "Writes the current game state into one of the active profile's save slots (0 = autosave/continue, 1-6 = named manual slots).",
    request: z.object({
      profileId: z.number().int().positive(),
      slot: z.number().int().min(0).max(6),
      state: saveStateSchema,
      label: z.string().trim().max(40).nullable().optional(),
      // v10.0.3: sequência monotônica do cliente; uma gravação antiga do
      // autosave que chegue depois de uma nova é ignorada (staleIgnored)
      // em vez de fazer o Continuar voltar no tempo/capítulo.
      clientSeq: z.number().int().min(0).default(0),
      // Só replay/NG+/save manual antigo CONFIRMADO pelo jogador pode
      // gravar o autosave num capítulo anterior ao piso desbloqueado.
      allowChapterRegression: z.boolean().default(false),
    }),
    response: z.object({
      ok: z.literal(true),
      slot: z.number(),
      staleIgnored: z.boolean(),
      maxUnlockedChapter: z.number(),
    }),
    async handler(
      ctx,
      args,
    ): Promise<{
      ok: true;
      slot: number;
      staleIgnored: boolean;
      maxUnlockedChapter: number;
    }> {
      await requirePlayer(ctx, args.profileId);
      const db = ctx.db<typeof schema>();
      const progress = await loadProgress(ctx, args.profileId);
      const existingSaves = await loadProfileSaves(ctx, args.profileId);
      const existingAutosave = existingSaves.find((row) => row.slot === 0);
      // Final e piso são registrados NA MESMA ação que grava o save:
      // sair/recarregar no nó de final nunca deixa só metade persistida.
      const endingId = NODES[args.state.nodeId]?.ending?.id;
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
        [
          {
            nodeId: args.state.nodeId,
            history: args.state.history,
            flags: args.state.flags,
            returnNodeId: args.state.returnNodeId,
          },
        ],
      );
      if (
        endings.length !== progress.endings.length ||
        maxUnlockedChapter > progress.maxUnlockedChapter
      ) {
        await storeProgress(ctx, args.profileId, {
          ...progress,
          endings,
          endingsMeta,
          maxUnlockedChapter,
        });
      }
      // Guarda do autosave (slot 0): sequência antiga ou capítulo menor
      // que o já gravado, sem retorno explícito confirmado, é ignorado.
      // Slots manuais são saves explícitos do jogador e nunca bloqueiam.
      if (args.slot === 0 && existingAutosave) {
        const seqStale =
          args.clientSeq > 0 &&
          (existingAutosave.clientSeq ?? 0) > args.clientSeq;
        // v10.0.5: regressão de capítulo só com retorno explícito
        // CONFIRMADO e FRESCO — marca apontando para o capítulo atual
        // do estado E sequência gerada depois da última gravação.
        // Marca vencida, "ng_plus" (memória, não retorno) ou gravação
        // defasada de outra aba/sessão nunca sobrescrevem o progresso.
        const explicitActive =
          explicitReturnChapter(args.state.flags) ===
            currentChapterFromState(args.state) &&
          args.clientSeq > (existingAutosave.clientSeq ?? 0);
        const chapterStale =
          unlockedFloorFromState({
            nodeId: args.state.nodeId,
            history: args.state.history,
            flags: args.state.flags,
            returnNodeId: args.state.returnNodeId,
          }) <
            unlockedFloorFromState(saveRowToChapterState(existingAutosave)) &&
          !(args.allowChapterRegression && explicitActive) &&
          !explicitActive;
        if (seqStale || chapterStale) {
          return {
            ok: true,
            slot: args.slot,
            staleIgnored: true,
            maxUnlockedChapter,
          };
        }
      }
      const values = {
        profileId: args.profileId,
        slot: args.slot,
        playerName: args.state.playerName,
        nodeId: args.state.nodeId,
        lucidity: args.state.lucidity,
        knowledge: args.state.knowledge,
        fatigue: args.state.fatigue,
        sleepDebt: args.state.sleepDebt,
        clockMinutes: args.state.clockMinutes,
        day: args.state.day,
        cluesJson: JSON.stringify(args.state.clues),
        itemsJson: JSON.stringify(args.state.items),
        flagsJson: JSON.stringify(args.state.flags),
        historyJson: JSON.stringify(args.state.history),
        locationLabel: args.state.locationLabel,
        reputationJson: JSON.stringify(args.state.reputation),
        returnNodeId: args.state.returnNodeId,
        label: args.slot === 0 ? null : (args.label ?? null),
        clientSeq:
          args.slot === 0
            ? Math.max(args.clientSeq, existingAutosave?.clientSeq ?? 0)
            : args.clientSeq,
        updatedAt: new Date(),
      };
      await db
        .insert(schema.playerSaves)
        .values(values)
        .onConflictDoUpdate({
          target: [schema.playerSaves.profileId, schema.playerSaves.slot],
          set: values,
        });
      await touchPlayer(ctx, args.profileId);
      ctx.invalidateQueries();
      return {
        ok: true,
        slot: args.slot,
        staleIgnored: false,
        maxUnlockedChapter,
      };
    },
  }),

  deleteSave: defineAction({
    description: "Deletes one save slot belonging to a player profile.",
    request: z.object({
      profileId: z.number().int().positive(),
      slot: z.number().int().min(0).max(6),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.playerSaves)
        .where(
          and(
            eq(schema.playerSaves.profileId, args.profileId),
            eq(schema.playerSaves.slot, args.slot),
          ),
        );
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  saveSettings: defineAction({
    description:
      "Persists the device game settings (text speed, font size, effects, ambient sound, exit confirmation).",
    request: z.object({ settings: settingsSchema }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const device = await loadDevice(ctx);
      await storeDevice(ctx, {
        settings: args.settings,
        activeProfileId: device.activeProfileId,
      });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  recordProgress: defineAction({
    description:
      "Merges newly unlocked codex entries, endings (with discovery dates), achievements, visited album places, read scenes, visited scenes and performed rituals into a player profile's permanent progress; also records the platinum ceremony as seen.",
    request: z.object({
      profileId: z.number().int().positive(),
      codex: z.array(z.string().max(60)).max(60),
      endings: z.array(z.string().max(60)).max(25), // v10.0: 17 desfechos + 6 definitivos + 2 secretos
      achievements: z.array(z.string().max(60)).max(60),
      places: z.array(z.string().max(80)).max(40),
      readNodes: z.array(z.string().max(80)).max(600).default([]),
      visitedNodes: z.array(z.string().max(80)).max(600).default([]),
      // v9.6: rituais realizados (platina) e cerimônia vista. Defaults
      // mantêm chamadas antigas válidas.
      rituals: z.array(z.string().max(60)).max(20).default([]),
      platinumCeremonySeen: z.boolean().default(false),
      // v9.8: quando presente (não-null), substitui o estado "visto"
      // dos pontinhos do perfil (o cliente sempre manda a lista
      // completa). null/ausente = manter o que está gravado.
      // v10.0: snapshots é aceito por compatibilidade e ignorado.
      seen: seenStateSchema.nullable().default(null),
      snapshots: z
        .array(decisionSnapshotSchema)
        .max(MAX_SNAPSHOTS)
        .nullable()
        .default(null),
    }),
    response: z.object({
      codex: z.array(z.string()),
      endings: z.array(z.string()),
      achievements: z.array(z.string()),
      places: z.array(z.string()),
      readNodes: z.array(z.string()),
      visitedNodes: z.array(z.string()),
      endingsMeta: z.record(z.string(), z.string()),
      rituals: z.array(z.string()),
      platinumCeremonySeen: z.boolean(),
      platinumUnlockedAt: z.string().nullable(),
      seen: seenStateSchema.nullable(),
      snapshots: z.array(decisionSnapshotSchema),
      maxUnlockedChapter: z.number(),
    }),
    async handler(ctx, args) {
      await requirePlayer(ctx, args.profileId);
      const current = await loadProgress(ctx, args.profileId);
      const profileSaves = await loadProfileSaves(ctx, args.profileId);
      const endingsMeta = { ...current.endingsMeta };
      const now = new Date();
      const nowIso = now.toISOString();
      for (const endingId of args.endings) {
        if (!endingsMeta[endingId]) endingsMeta[endingId] = nowIso;
      }
      const achievements = [
        ...new Set([...current.achievements, ...args.achievements]),
      ];
      // A data da platina é gravada uma única vez, quando a conquista
      // master entra no perfil; a cerimônia vista nunca é desmarcada.
      const platinumUnlockedAt =
        current.platinumUnlockedAt ??
        (achievements.includes("vigilia-completa") ? now : null);
      const next = {
        codex: [...new Set([...current.codex, ...args.codex])],
        endings: [...new Set([...current.endings, ...args.endings])],
        achievements,
        places: [...new Set([...current.places, ...args.places])],
        readNodes: [...new Set([...current.readNodes, ...args.readNodes])].slice(-600),
        visitedNodes: [
          ...new Set([...current.visitedNodes, ...args.visitedNodes]),
        ].slice(-600),
        endingsMeta,
        rituals: [...new Set([...current.rituals, ...args.rituals])],
        platinumCeremonySeen:
          current.platinumCeremonySeen || args.platinumCeremonySeen,
        platinumUnlockedAt,
        // v9.8: seen só muda quando o cliente manda a lista completa;
        // desbloqueios comuns preservam o que está gravado.
        seen: args.seen ?? current.seen,
        // v10.0: snapshots de decisão removidos — o campo é aceito por
        // compatibilidade, mas ignorado; o que já estava gravado fica
        // como está (nunca exibido, nunca retomado, nada novo entra).
        snapshots: capSnapshots(current.snapshots),
        // v10.0.3: piso monotônico — derivado de finais/saves/visitadas e
        // nunca menor que o já gravado.
        maxUnlockedChapter: chapterFloorFromSignals({
          stored: current.maxUnlockedChapter,
          endings: [...current.endings, ...args.endings],
          saves: profileSaves.map(saveRowToChapterState),
          visitedNodes: [...current.visitedNodes, ...args.visitedNodes],
          readNodes: [...current.readNodes, ...args.readNodes],
          achievements,
          places: [...current.places, ...args.places],
        }),
      };
      await storeProgress(ctx, args.profileId, next);
      ctx.invalidateQueries();
      return {
        ...next,
        platinumUnlockedAt: platinumUnlockedAt
          ? platinumUnlockedAt.toISOString()
          : null,
      };
    },
  }),

  resetProgress: defineAction({
    description:
      "Erases one player profile's saves, codex, endings, achievements and album places, keeping the profile and device settings.",
    request: z.object({ profileId: z.number().int().positive() }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      await requirePlayer(ctx, args.profileId);
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.playerSaves)
        .where(eq(schema.playerSaves.profileId, args.profileId));
      await storeProgress(ctx, args.profileId, {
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
        // v9.8: progresso zerado também zera pontinhos e pontos de
        // decisão; o "visto" fica registrado como vazio para os próximos
        // desbloqueios acenderem o pontinho normalmente.
        seen: { codex: [], tales: [] },
        snapshots: [],
        // Zerar o progresso é a única forma de o piso voltar ao Capítulo I.
        maxUnlockedChapter: 1,
      });
      await db
        .update(schema.players)
        .set({ ngPlus: 0, updatedAt: new Date() })
        .where(eq(schema.players.id, args.profileId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  setDifficulty: defineAction({
    description:
      "Changes a player profile's difficulty mode (historia, mare or abismo) from now on, without touching progress.",
    request: z.object({
      profileId: z.number().int().positive(),
      difficulty: difficultySchema,
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      await requirePlayer(ctx, args.profileId);
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.players)
        .set({ difficulty: args.difficulty, updatedAt: new Date() })
        .where(eq(schema.players.id, args.profileId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  startNewGamePlus: defineAction({
    description:
      "Marks a player profile as New Game+ (increments its NG+ count) after finishing Chapter VI, keeping codex, album, achievements, endings gallery and chapter unlocks.",
    request: z.object({ profileId: z.number().int().positive() }),
    response: z.object({ ok: z.literal(true), ngPlus: z.number() }),
    async handler(ctx, args): Promise<{ ok: true; ngPlus: number }> {
      const player = await requirePlayer(ctx, args.profileId);
      const ngPlus = player.ngPlus + 1;
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.players)
        .set({ ngPlus, updatedAt: new Date() })
        .where(eq(schema.players.id, args.profileId));
      ctx.invalidateQueries();
      return { ok: true, ngPlus };
    },
  }),

  importProfile: defineAction({
    description:
      "Imports a portable profile backup (v9.8): strictly validates the versioned bundle and its SHA-256 checksum, then either creates a new profile (respecting the 8-profile cap and unique names) or replaces an explicitly chosen existing profile, optionally applying the bundle's device settings. Never overwrites silently — the client shows a preview and explicit confirmation first.",
    request: z.object({
      bundle: profileBundleSchema,
      mode: z.enum(["novo", "substituir"]),
      replaceProfileId: z.number().int().positive().nullable().default(null),
      displayName: z.string().trim().min(1).max(24).nullable().default(null),
      applySettings: z.boolean().default(false),
    }),
    response: z.object({ ok: z.literal(true), profileId: z.number() }),
    async handler(ctx, args): Promise<{ ok: true; profileId: number }> {
      const { bundle } = args;
      // Integridade: o checksum é conferido de novo aqui — arquivo ou
      // código corrompido/adulterado é recusado sem tocar em nenhum perfil.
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
      const displayName = (args.displayName ?? bundle.profile.displayName).trim();
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.players);
      const now = new Date();
      let profileId: number;
      if (args.mode === "novo") {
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
        const createdAt = new Date(bundle.profile.createdAt);
        const inserted = await db
          .insert(schema.players)
          .values({
            displayName,
            difficulty: bundle.profile.difficulty,
            ngPlus: bundle.profile.ngPlus,
            createdAt: Number.isNaN(createdAt.getTime()) ? now : createdAt,
            updatedAt: now,
            lastPlayedAt: now,
          })
          .returning({ id: schema.players.id });
        const insertedId = inserted[0]?.id;
        if (!insertedId) {
          throw new Error("Não foi possível importar o perfil. Tente de novo.");
        }
        profileId = insertedId;
      } else {
        if (!args.replaceProfileId) {
          throw new Error(
            "Escolha qual perfil existente será substituído — a importação nunca sobrescreve em silêncio.",
          );
        }
        await requirePlayer(ctx, args.replaceProfileId);
        if (
          existing.some(
            (player) =>
              player.id !== args.replaceProfileId &&
              player.displayName.trim().toLowerCase() ===
                displayName.toLowerCase(),
          )
        ) {
          throw new Error(
            `Já existe outro jogador chamado “${displayName}” neste aparelho. Mude o nome na prévia — nada foi importado.`,
          );
        }
        profileId = args.replaceProfileId;
        await db
          .delete(schema.playerSaves)
          .where(eq(schema.playerSaves.profileId, profileId));
        await db
          .update(schema.players)
          .set({
            displayName,
            difficulty: bundle.profile.difficulty,
            ngPlus: bundle.profile.ngPlus,
            updatedAt: now,
            lastPlayedAt: now,
          })
          .where(eq(schema.players.id, profileId));
      }
      const platinumUnlockedAt = bundle.progress.platinumUnlockedAt
        ? new Date(bundle.progress.platinumUnlockedAt)
        : null;
      await storeProgress(ctx, profileId, {
        codex: [...new Set(bundle.progress.codex)],
        endings: [...new Set(bundle.progress.endings)],
        achievements: [...new Set(bundle.progress.achievements)],
        places: [...new Set(bundle.progress.places)],
        readNodes: [...new Set(bundle.progress.readNodes)].slice(-600),
        visitedNodes: [...new Set(bundle.progress.visitedNodes)].slice(-600),
        endingsMeta: bundle.progress.endingsMeta,
        rituals: [...new Set(bundle.progress.rituals)],
        platinumCeremonySeen: bundle.progress.platinumCeremonySeen,
        platinumUnlockedAt:
          platinumUnlockedAt && !Number.isNaN(platinumUnlockedAt.getTime())
            ? platinumUnlockedAt
            : null,
        seen: bundle.progress.seen,
        // v10.0: snapshots de bundles antigos são ignorados.
        snapshots: [],
        // v10.0.3: bundle antigo sem piso deriva de finais/saves/
        // histórico/flags/visitadas — importar nunca perde capítulo.
        maxUnlockedChapter: chapterFloorFromSignals({
          stored: bundle.progress.maxUnlockedChapter ?? 1,
          endings: bundle.progress.endings,
          saves: bundle.saves.map((save) => ({
            nodeId: save.nodeId,
            history: save.history,
            flags: save.flags,
            returnNodeId: save.returnNodeId,
          })),
          visitedNodes: bundle.progress.visitedNodes,
          readNodes: bundle.progress.readNodes,
          achievements: bundle.progress.achievements,
          places: bundle.progress.places,
        }),
      });
      for (const save of bundle.saves) {
        const updatedAt = new Date(save.updatedAt);
        await db.insert(schema.playerSaves).values({
          profileId,
          slot: save.slot,
          playerName: save.playerName,
          nodeId: save.nodeId,
          lucidity: save.lucidity,
          knowledge: save.knowledge,
          fatigue: save.fatigue,
          sleepDebt: save.sleepDebt,
          clockMinutes: save.clockMinutes,
          day: save.day,
          cluesJson: JSON.stringify(save.clues),
          itemsJson: JSON.stringify(save.items),
          flagsJson: JSON.stringify(save.flags),
          historyJson: JSON.stringify(save.history),
          locationLabel: save.locationLabel,
          reputationJson: JSON.stringify(save.reputation),
          returnNodeId: save.returnNodeId,
          label: save.slot === 0 ? null : save.label,
          clientSeq: save.clientSeq ?? 0,
          updatedAt: Number.isNaN(updatedAt.getTime()) ? now : updatedAt,
        });
      }
      const device = await loadDevice(ctx);
      await storeDevice(ctx, {
        settings: args.applySettings ? bundle.settings : device.settings,
        activeProfileId: profileId,
      });
      ctx.invalidateQueries();
      return { ok: true, profileId };
    },
  }),

  exportStoryChapter: defineAction({
    description:
      "Read-only export of one full story chapter (1-7) of A Maré que Sussurra for the GitHub/Vercel migration: every scene node with text, variants, choices, time costs, requirements, sleep specs, effects and endings of that chapter. Game content only — no player profiles or saves.",
    request: z.object({ chapter: z.number().int().min(1).max(7) }),
    response: z.object({
      ...exportBaseSchema,
      chapter: exportChapterMetaSchema,
      nodeCount: z.number(),
      nodes: z.array(exportNodeSchema),
      endings: z.array(exportEndingSchema),
      sharedInterludeNodeIds: z.array(z.string()),
      totals: z.object({
        allNodes: z.number(),
        allEndings: z.number(),
        madnessEndingId: z.string(),
      }),
      note: z.string(),
    }),
    async handler(_ctx, args) {
      return chapterExport(args.chapter as ChapterNumber);
    },
  }),

  exportCatalog: defineAction({
    description:
      "Read-only export of the full game catalog of A Maré que Sussurra for the GitHub/Vercel migration: chapters, album places, codex, achievements, clues, items, factions, NPC memories, rituals, sleep events, dreams, all 23 endings, Tobias diary pages, NPC tales, NPCs/portraits, difficulty modes and hallucination texts. Game content only — no player profiles or saves.",
    request: z.object({}),
    response: z.object({
      ...exportBaseSchema,
      chapters: z.array(exportChapterMetaSchema),
      places: z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          description: z.string(),
          chapter: z.string(),
          scene: z.string(),
          nodeIds: z.array(z.string()),
        }),
      ),
      codex: z.array(
        z.object({
          id: z.string(),
          title: z.string(),
          category: z.string(),
          body: z.string(),
        }),
      ),
      achievements: z.array(
        z.object({ id: z.string(), title: z.string(), description: z.string() }),
      ),
      clues: z.array(z.object({ id: z.string(), name: z.string(), detail: z.string() })),
      items: z.array(z.object({ id: z.string(), name: z.string() })),
      factions: z.array(z.object({ id: z.string(), name: z.string() })),
      memories: z.array(z.object({ flag: z.string(), text: z.string() })),
      rituals: z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          description: z.string(),
          nodeId: z.string(),
          minutes: z.number(),
          requiresItems: z.array(z.string()),
          consumesItems: z.array(z.string()).optional(),
          requiresClue: z.string().optional(),
          requiresKnowledge: z.number().optional(),
          nightOnly: z.boolean().optional(),
          repeat: z.enum(["sempre", "dia", "uma-vez"]),
          onceFlag: z.string().optional(),
          effects: exportEffectsSchema,
        }),
      ),
      sleepEvents: z.array(
        z.object({
          id: z.string(),
          nodeId: z.string(),
          weight: z.number(),
          qualities: z.array(z.enum(["seguro", "improvisado", "perigoso"])),
          requiresItem: z.string().optional(),
          requiresKnowledge: z.number().optional(),
        }),
      ),
      dreamNodeIds: z.array(z.string()),
      endings: z.array(exportEndingSchema),
      diaryPages: z.array(
        z.object({
          n: z.number(),
          nodeId: z.string(),
          hostNodeId: z.string(),
          itemId: z.string(),
          codexId: z.string(),
          title: z.string(),
        }),
      ),
      secretPlaceId: z.string(),
      platinum: z.object({
        achievement: z.object({
          id: z.string(),
          title: z.string(),
          description: z.string(),
        }),
        requirements: z.object({
          achievements: z.number(),
          places: z.number(),
          rituals: z.number(),
        }),
        artFile: z.string(),
        note: z.string(),
      }),
      tideHints: z.object({
        endings: z.record(z.string(), z.object({ chapter: z.number().nullable(), whisper: z.string(), direct: z.string() })),
        pages: z.record(z.string(), z.object({ chapter: z.number().nullable(), whisper: z.string(), direct: z.string() })),
        rituals: z.record(z.string(), z.object({ chapter: z.number().nullable(), whisper: z.string(), direct: z.string() })),
        achievements: z.record(z.string(), z.object({ chapter: z.number().nullable(), whisper: z.string(), direct: z.string() })),
        codex: z.record(z.string(), z.object({ chapter: z.number().nullable(), whisper: z.string(), direct: z.string() })),
        places: z.record(z.string(), z.object({ chapter: z.number().nullable(), whisper: z.string(), direct: z.string() })),
        tales: z.record(z.string(), z.object({ chapter: z.number().nullable(), whisper: z.string(), direct: z.string() })),
      }),
      npcTales: z.array(
        z.object({
          id: z.string(),
          npc: z.string(),
          npcName: z.string(),
          title: z.string(),
          codexId: z.string(),
          unlockHint: z.string(),
          paragraphs: z.array(z.string()),
        }),
      ),
      npcs: z.array(
        z.object({
          speakerKey: z.string(),
          name: z.string(),
          description: z.string(),
          portraitFiles: z.object({
            neutra: z.string(),
            tensa: z.string(),
            estranha: z.string(),
            exausta: z.string(),
          }),
          expressions: z.array(z.string()),
        }),
      ),
      difficulties: z.array(
        z.object({
          id: z.string(),
          label: z.string(),
          description: z.string(),
          params: z.record(
            z.string(),
            z.union([z.number(), z.array(z.number())]),
          ),
        }),
      ),
      hallucinations: z.object({
        labels: z.array(z.string()),
        whispers: z.array(z.string()),
      }),
      totals: z.object({
        nodes: z.number(),
        endings: z.number(),
        codex: z.number(),
        achievements: z.number(),
        platinumAchievements: z.number(),
        places: z.number(),
        rituals: z.number(),
        clues: z.number(),
        items: z.number(),
      }),
      note: z.string(),
    }),
    async handler() {
      return catalogExport();
    },
  }),

  exportAssets: defineAction({
    description:
      "Read-only export of the media inventory of A Maré que Sussurra for the GitHub/Vercel migration: every image (scene plates, menu background, emblem, NPC portraits and original portrait sheets) with file name, dimensions, size, usage, alt text, precise visual description and an SVG recreation guide, plus the complete WebAudio recipe for the synthesized soundscape (there are no audio files). Game content only — no player data.",
    request: z.object({}),
    response: z.object({
      ...exportBaseSchema,
      styleGuide: z.object({
        style: z.string(),
        palette: z.array(z.string()),
        rules: z.array(z.string()),
      }),
      images: z.array(
        z.object({
          id: z.string(),
          kind: z.enum(["cena", "emblema", "fundo-menu", "retrato", "folha-retratos", "platina", "favicon"]),
          file: z.string(),
          format: z.enum(["webp", "png", "ico"]),
          width: z.number(),
          height: z.number(),
          bytes: z.number(),
          sceneKey: z.string().nullable(),
          npc: z.string().nullable(),
          expression: z.string().nullable(),
          usedFor: z.string(),
          alt: z.string(),
          visualDescription: z.string(),
          svgRecreation: z.string(),
          delivery: z.string(),
        }),
      ),
      sounds: z.object({
        type: z.literal("webaudio-sintetizado"),
        audioFiles: z.number(),
        delivery: z.string(),
        masterChain: z.string(),
        layers: z.array(
          z.object({
            id: z.string(),
            name: z.string(),
            recipe: z.string(),
            params: z.record(z.string(), z.string()),
          }),
        ),
        sceneVariations: z.array(
          z.object({ condition: z.string(), change: z.string() }),
        ),
        implementationNotes: z.array(z.string()),
      }),
      totals: z.object({
        images: z.number(),
        imageBytes: z.number(),
        scenePlates: z.number(),
        portraits: z.number(),
        portraitSheets: z.number(),
        platinumArt: z.number(),
        audioFiles: z.number(),
      }),
      note: z.string(),
    }),
    async handler() {
      return assetsExport();
    },
  }),

  exportClientManifest: defineAction({
    description:
      "Read-only fidelity export: the complete manifest of client files and binary assets needed to reproduce the game's interface byte-for-byte (paths, byte sizes, sha256, types, image dimensions, part counts and dependency versions). No player data.",
    request: z.object({}),
    response: fidelityManifestResponse,
    privileged: [FidelityContracts.readClientManifest],
    async handler(ctx) {
      return ctx.executePrivileged(FidelityContracts.readClientManifest, {});
    },
  }),

  exportClientFile: defineAction({
    description:
      "Read-only fidelity export: one part (1-based, up to 200000 UTF-8 bytes) of the exact text of a client/config file listed by exportClientManifest; concatenating all parts reproduces the file exactly. No player data.",
    request: z.object({
      path: z.string().min(1).max(120),
      part: z.number().int().min(1).default(1),
    }),
    response: fidelityFilePartResponse,
    privileged: [FidelityContracts.readClientFilePart],
    async handler(ctx, args) {
      return ctx.executePrivileged(FidelityContracts.readClientFilePart, {
        path: args.path,
        part: args.part,
      });
    },
  }),

  exportAssetPart: defineAction({
    description:
      "Read-only fidelity export: one part (1-based, up to 262144 binary bytes, base64-encoded) of an original binary asset (the game's WebP images) listed by exportClientManifest, with the full file's sha256 so the file can be reassembled byte-for-byte. No player data.",
    request: z.object({
      asset: z.string().min(1).max(160),
      part: z.number().int().min(1),
    }),
    response: fidelityAssetPartResponse,
    privileged: [FidelityContracts.readAssetPart],
    async handler(ctx, args) {
      return ctx.executePrivileged(FidelityContracts.readAssetPart, {
        asset: args.asset,
        part: args.part,
      });
    },
  }),

  exportServerSemantics: defineAction({
    description:
      "Read-only precise description of the profile/save/settings/progress server actions (data formats, limits, validations, defaults and merge rules) so an equivalent localStorage adapter can be implemented without changing the interface. No player data.",
    request: z.object({}),
    response: serverSemanticsResponse,
    async handler(): Promise<z.infer<typeof serverSemanticsResponse>> {
      return {
        game: "A Maré que Sussurra",
        creator: "r_leichter",
        gameVersion: "10.0.4",
        overview:
          "Estado do jogo no servidor: um registro único de aparelho (configurações + perfil ativo), até 8 perfis de jogador, saves por perfil em 7 slots (0 = autosave/Continuar, 1–6 = manuais nomeados) e progresso permanente por perfil (codex, finais, conquistas, álbum, cenas lidas/visitadas, datas dos finais, rituais realizados, platina e estado 'visto' dos pontinhos de novidade — v9.8; snapshots de pontos de decisão foram removidos na v10.0 e o campo é só compatibilidade ignorada). Todo o conteúdo do jogo (história, catálogos, imagens e sons) é estático e não faz parte deste estado. Reimplementar as 13 ações abaixo com a mesma semântica sobre localStorage reproduz o comportamento sem mudar a interface, incluindo o perfil portátil (exportar/importar) descrito nas notas.",
        storageModel: [
          {
            entity: "device",
            table: "profile",
            key: "id = 1 (linha única)",
            description:
              "Configurações do aparelho (settingsJson) e o perfil ativo (activeProfileId). As colunas codexJson/endingsJson são legado da v1 e ficam sempre como '[]'.",
          },
          {
            entity: "player",
            table: "players",
            key: "id inteiro autoincrement",
            description:
              "Um perfil por pessoa que joga neste aparelho: nome personalizado, dificuldade e contagem de New Game+.",
          },
          {
            entity: "save",
            table: "player_saves",
            key: "(profileId, slot)",
            description:
              "Estado completo de uma partida daquele perfil. Slot 0 é o autosave usado por Continuar; slots 1–6 são saves manuais que podem ter nome (label).",
          },
          {
            entity: "progress",
            table: "player_progress",
            key: "profileId",
            description:
              "Progresso permanente do perfil, que sobrevive a saves individuais: codex, finais vistos, conquistas, lugares do álbum, cenas já lidas, cenas visitadas, data de descoberta de cada final, rituais realizados, estado da platina (cerimônia vista/data), estado 'visto' dos pontinhos de novidade. (snapshotsJson é legado da v9.8: pontos de decisão removidos na v10.0 — ignorado, nunca exibido.)",
          },
        ],
        fields: [
          { entity: "player", field: "id", type: "integer", constraints: "chave primária, autoincrement, nunca reutilizado", defaultValue: "—" },
          { entity: "player", field: "displayName", type: "text", constraints: "obrigatório; nas ações: trim e 1–24 caracteres; único entre perfis ignorando maiúsculas/minúsculas", defaultValue: "—" },
          { entity: "player", field: "difficulty", type: "text (enum)", constraints: "'historia' | 'mare' | 'abismo'; valor inválido gravado é lido como 'mare'", defaultValue: "'mare'" },
          { entity: "player", field: "ngPlus", type: "integer", constraints: "≥ 0; incrementado de 1 em 1 por startNewGamePlus", defaultValue: "0" },
          { entity: "player", field: "createdAt / updatedAt", type: "timestamp_ms", constraints: "instantes; expostos à interface como ISO 8601", defaultValue: "agora" },
          { entity: "player", field: "lastPlayedAt", type: "timestamp_ms | null", constraints: "atualizado em createProfile, selectProfile e saveGame", defaultValue: "agora na criação" },
          { entity: "save", field: "slot", type: "integer", constraints: "0–6; 0 = autosave/Continuar, 1–6 = manuais nomeados", defaultValue: "—" },
          { entity: "save", field: "playerName", type: "text", constraints: "trim, 1–24 caracteres (nome do personagem dentro da partida)", defaultValue: "—" },
          { entity: "save", field: "nodeId", type: "text", constraints: "1–80 caracteres; id da cena atual em client/src/story.ts (NODES)", defaultValue: "—" },
          { entity: "save", field: "lucidity", type: "integer", constraints: "0–100", defaultValue: "—" },
          { entity: "save", field: "knowledge", type: "integer", constraints: "0–999", defaultValue: "—" },
          { entity: "save", field: "fatigue", type: "integer", constraints: "0–100", defaultValue: "—" },
          { entity: "save", field: "sleepDebt", type: "integer", constraints: "0–100 (dívida de sono; alimenta alucinações)", defaultValue: "—" },
          { entity: "save", field: "clockMinutes", type: "integer", constraints: "0–1439 (minutos desde 00:00 do relógio do jogo)", defaultValue: "—" },
          { entity: "save", field: "day", type: "integer", constraints: "1–9999 (dia do relógio do jogo)", defaultValue: "—" },
          { entity: "save", field: "cluesJson / itemsJson", type: "text (JSON array)", constraints: "array de ids string de até 60 caracteres, no máximo 120 itens", defaultValue: "'[]'" },
          { entity: "save", field: "flagsJson", type: "text (JSON array)", constraints: "array de strings de até 80 caracteres, no máximo 800 (memórias de NPC, estado do sono, rituais, flags visto:<nó> da v9.3 etc.)", defaultValue: "'[]'" },
          { entity: "save", field: "historyJson", type: "text (JSON array)", constraints: "array de ids de cena de até 80 caracteres, no máximo 2000 (cenas por onde este save passou)", defaultValue: "'[]'" },
          { entity: "save", field: "locationLabel", type: "text", constraints: "até 80 caracteres, pode ser string vazia (rótulo do lugar atual)", defaultValue: "—" },
          { entity: "save", field: "reputationJson", type: "text (JSON object)", constraints: "objeto { pescadores, arquivo, culto }, cada um inteiro de −5 a 5; leitura inválida volta para {0,0,0}", defaultValue: "'{\"pescadores\":0,\"arquivo\":0,\"culto\":0}'" },
          { entity: "save", field: "returnNodeId", type: "text | null", constraints: "até 80 caracteres ou null (cena de retorno após interlúdios de sono/sonho/ritual)", defaultValue: "null" },
          { entity: "save", field: "label", type: "text | null", constraints: "nome do save manual: até 40 caracteres (após trim na ação); forçado para null no slot 0", defaultValue: "null" },
          { entity: "save", field: "updatedAt", type: "timestamp_ms", constraints: "instante do último saveGame naquele slot; exposto como ISO 8601", defaultValue: "agora" },
          { entity: "save", field: "clientSeq", type: "integer", constraints: "v10.0.3: sequência monotônica gerada pelo cliente ao produzir o estado; no slot 0, gravação com clientSeq menor que o já gravado é ignorada (staleIgnored) para um autosave antigo nunca sobrescrever um novo; saves antigos/bundles sem o campo valem 0", defaultValue: "0" },
          { entity: "progress", field: "codexJson / endingsJson / achievementsJson", type: "text (JSON array)", constraints: "arrays de ids string desbloqueados pelo perfil, sem duplicatas", defaultValue: "'[]'" },
          { entity: "progress", field: "placesJson", type: "text (JSON array)", constraints: "entradas 'placeId' ou 'placeId|Dia X • HH:MM' (carimbo do relógio do jogo na primeira visita)", defaultValue: "'[]'" },
          { entity: "progress", field: "readNodesJson / visitedNodesJson", type: "text (JSON array)", constraints: "ids de cenas lidas/visitadas; recordProgress mantém apenas os últimos 600 de cada", defaultValue: "'[]'" },
          { entity: "progress", field: "endingsMetaJson", type: "text (JSON object)", constraints: "objeto endingId → data ISO 8601 da PRIMEIRA descoberta daquele final pelo perfil", defaultValue: "'{}'" },
          { entity: "progress", field: "ritualsJson", type: "text (JSON array)", constraints: "ids dos rituais já realizados pelo perfil (v9.6, platina), sem duplicatas; perfis antigos derivam de flags/histórico dos saves na leitura do cliente", defaultValue: "'[]'" },
          { entity: "progress", field: "platinumCeremonySeen", type: "integer (0/1)", constraints: "1 depois que a cerimônia da platina foi vista e confirmada; nunca volta a 0 exceto em resetProgress", defaultValue: "0" },
          { entity: "progress", field: "platinumUnlockedAt", type: "timestamp_ms | null", constraints: "instante em que a conquista master 'vigilia-completa' entrou no perfil; gravado uma única vez", defaultValue: "null" },
          { entity: "progress", field: "maxUnlockedChapter", type: "integer", constraints: "v10.0.3: maior capítulo já desbloqueado neste perfil (1–7), piso monotônico que NUNCA regride (só resetProgress zera). Derivado de todos os sinais: finais de capítulo registrados (final do capítulo N comprova N+1; final secreto comprova VI sem desbloquear VII; loucura das 120h não desbloqueia), saves (nó atual, histórico, flags capX_started), cenas visitadas/lidas. Perfis/saves de versões anteriores ganham o valor derivado na primeira leitura (getState persiste só para cima). Replay/NG+/save manual antigo confirmado grava o autosave abaixo do piso com a flag retorno_explicito_capN (ou ng_plus), sem rebaixar o piso", defaultValue: "1" },
          { entity: "progress", field: "seenJson", type: "text (JSON object ou '')", constraints: "v9.8: objeto { codex: string[], tales: string[] } com os registros do Codex e contos desbloqueados já vistos pelo jogador (pontinhos de novidade); '' = nunca registrado (perfil anterior à v9.8) — o cliente grava a linha de base com tudo que já estava desbloqueado na primeira abertura, para o passado não acender pontinho; leitura inválida volta para '' (null na interface)", defaultValue: "''" },
          { entity: "progress", field: "snapshotsJson", type: "text (JSON array)", constraints: "LEGADO v9.8, removido na v10.0: snapshots de pontos de decisão não são mais registrados, exibidos nem retomados (escolha feita não tem volta). A coluna/campo permanece aceito por compatibilidade; valores antigos são ignorados e importações gravam []. Formato antigo de cada item: { id, chapter 1–7, nodeId, location, day, clockMinutes, takenAt ISO, state } com state no formato de um save", defaultValue: "'[]'" },
          { entity: "device", field: "settingsJson", type: "text (JSON object)", constraints: "objeto settings completo; ver settingsDefaults e settingsNotes", defaultValue: "settingsDefaults" },
          { entity: "device", field: "activeProfileId", type: "integer | null", constraints: "id do perfil ativo; getState faz fallback para o primeiro perfil se o id não existir mais", defaultValue: "null" },
        ],
        settingsDefaults: defaultSettings,
        settingsNotes: [
          "textSpeed: 'lenta' | 'normal' | 'rapida' | 'instantanea'. fontSize: 'pequena' | 'media' | 'grande'. autoSpeed é legado da v10.0 e anteriores (modo automático removido na v10.1): opcional, ignorado na leitura e ausente nas settings novas — settings e backups antigos com o campo continuam válidos.",
          "effects, ambientSound, confirmExit, reduceMotion, highContrast, readableFont, muted, immersiveScenes, envTracks, sleepRecovery: booleanos.",
          "envTracks (v9.2, teste interno): trilha sonora procedural por ambiente; default true — configurações anteriores à v9.2 ganham true na leitura tolerante.",
          "sleepRecovery (v9.3, teste interno): marca interna de recuperação do sono; default false. O cliente grava true ao escolher dormir e limpa ao acordar; se o app recarregar no meio, a abertura restaura a cena salva em vez do menu. Não é uma preferência do jogador.",
          "tapAdvance (v9.4, teste interno): toque em qualquer lugar da área de leitura avança o texto; default true.",
          "newsSeenVersion (v9.5, teste interno): string com a última versão cujas novidades foram abertas neste aparelho; default '' (nunca abriu — o selo de novidade aparece uma vez para a versão atual). Abrir a tela Novidades grava a versão atual. Na v9.6 o selo reaparece uma vez para as novidades da platina.",
          "confirmDangerousSleep (v9.8, teste interno): booleano, default true. Ao escolher dormir em lugar de qualidade improvisado/perigoso, o cliente mostra modal de confirmação (lugar, qualidade em palavras, horas, horário de acordar e riscos) com 'Dormir mesmo assim'/'Voltar', no modo normal e no Imersivo; sono seguro nunca mostra o modal; escolha de sono bloqueada (sem sono/recarga/maré) continua mostrando só o motivo do bloqueio.",
          "lineHeight (v9.8, teste interno): 'compacta' | 'normal' | 'espacosa', default 'normal' — altura de linha do texto da história (normal = o comportamento anterior: 1.625 no modo normal, 1.9 no Imersivo; compacta = 1.45; espacosa = 2.05), combinada com fontSize.",
          "immersiveWidth (v9.8, teste interno): 'estreita' (52ch) | 'normal' (68ch) | 'larga' (84ch), default 'normal' — largura do painel de leitura, das escolhas e da barra de controles no Modo Imersivo.",
          "readingTheme (v9.8, teste interno): 'noite' (atual) | 'sepia', default 'noite' — painel de leitura e botões de escolha em papel envelhecido com texto em tinta escura e acentos ajustados, no modo normal e no Imersivo; o restante da interface não muda.",
          "presentationSeen (v10.1, teste interno): booleano, default false. A página de apresentação do jogo aparece uma única vez na primeira abertura (após a abertura curta do farol, pulável, uma vez por sessão); sair dela por JOGAR/CONTINUAR grava true e ela passa a ser acessível só pelo menu (JOGO > Apresentação). Quem já tem progresso vê CONTINUAR direto na apresentação; recuperação de sono (sleepRecovery) tem prioridade e adia a apresentação para a próxima abertura normal.",
          "showIntro (v10.1, teste interno): booleano, default true. Ao abrir o jogo, o farol acende por ~6,6s com trilha procedural suave (mar, drone, sino; respeita ambientSound/muted/volumes e a política de autoplay), uma vez por sessão; toque/clique/tecla pula na hora. false vai direto ao menu/apresentação; a abertura continua revisível em JOGO > Apresentação > Ver a abertura. Reduzir-animações (sistema ou configuração) pula a abertura.",
          "volumeMaster, volumeAmbient, volumeEffects: inteiros de 0 a 100.",
          "Leitura tolerante: settings gravadas antes da v8 ganham os defaults dos campos novos que faltarem; se o JSON inteiro for inválido, voltam todos os defaults. saveSettings sempre grava o objeto completo e preserva o activeProfileId.",
        ],
        actions: [
          {
            name: "getState",
            request: "{}",
            behavior:
              "Retorna { profiles, activeProfileId, settings }: perfis ordenados por id, cada um com seus saves (ordenados por slot, incluindo clientSeq) e seu progresso embutidos (incluindo rituals, platinumCeremonySeen e platinumUnlockedAt da v9.6, seen da v9.8 — seen null quando a linha de base dos pontinhos ainda não foi gravada; snapshots é legado ignorado (removido na v10.0); e maxUnlockedChapter da v10.0.3); settings do aparelho. Se activeProfileId não corresponder a nenhum perfil, devolve o id do primeiro perfil (ou null se não houver nenhum). Única escrita: se o piso de capítulo derivado dos sinais (finais/saves/histórico/flags/visitadas) for maior que o gravado, persiste o valor derivado (só para cima) — é assim que saves de versões anteriores abrem no capítulo mais alto já alcançado.",
            validations: [],
            errors: [],
          },
          {
            name: "createProfile",
            request: "{ displayName: string, difficulty?: 'historia'|'mare'|'abismo' } (difficulty padrão 'mare')",
            behavior:
              "Cria o perfil com createdAt/updatedAt/lastPlayedAt = agora, cria o progresso vazio dele, torna-o o perfil ativo e retorna { ok: true, profileId }.",
            validations: [
              "displayName: trim, 1–24 caracteres",
              "nome único entre perfis, comparando após trim e ignorando maiúsculas/minúsculas",
              "máximo de 8 perfis por aparelho",
            ],
            errors: [
              "Já existe um jogador chamado “<nome>”. Escolha outro nome para não misturar os saves.",
              "Limite de 8 perfis atingido. Apague um perfil antigo para criar outro.",
              "Não foi possível criar o perfil. Tente de novo.",
            ],
          },
          {
            name: "renameProfile",
            request: "{ profileId: number, displayName: string }",
            behavior: "Renomeia o perfil e atualiza updatedAt. Retorna { ok: true }.",
            validations: [
              "displayName: trim, 1–24 caracteres",
              "nome único entre os OUTROS perfis (mesma comparação de createProfile)",
            ],
            errors: [
              "Este perfil de jogador não existe mais.",
              "Já existe um jogador chamado “<nome>”. Escolha outro nome.",
            ],
          },
          {
            name: "selectProfile",
            request: "{ profileId: number }",
            behavior:
              "Define o perfil como ativo no aparelho e marca lastPlayedAt/updatedAt = agora. Retorna { ok: true }.",
            validations: ["o perfil precisa existir"],
            errors: ["Este perfil de jogador não existe mais."],
          },
          {
            name: "deleteProfile",
            request: "{ profileId: number }",
            behavior:
              "Apaga o perfil, TODOS os saves dele e o progresso dele. Se era o ativo, o ativo passa a ser o primeiro perfil restante (ou null). Retorna { ok: true }.",
            validations: ["o perfil precisa existir"],
            errors: ["Este perfil de jogador não existe mais."],
          },
          {
            name: "saveGame",
            request:
              "{ profileId: number, slot: 0–6, state: { playerName, nodeId, lucidity, knowledge, fatigue, sleepDebt, clockMinutes, day, clues[], items[], flags[], history[], locationLabel, reputation{pescadores,arquivo,culto}, returnNodeId }, label?: string|null, clientSeq?: number, allowChapterRegression?: boolean }",
            behavior:
              "Upsert do save em (profileId, slot): cria ou sobrescreve o slot inteiro com updatedAt = agora; no slot 0 o label é sempre gravado como null; nos slots 1–6 grava label ?? null. Também marca lastPlayedAt do perfil. v10.0.3: na MESMA ação, se state.nodeId for um nó de final, registra o final no progresso (união + endingsMeta na primeira descoberta) e eleva maxUnlockedChapter ao piso derivado — sair/recarregar no final nunca deixa só metade persistida. Guarda do autosave: no slot 0, gravação com clientSeq menor que o já gravado, ou cujo capítulo comprovado seja menor que o do autosave atual sem allowChapterRegression nem flag de retorno explícito (retorno_explicito_capN/ng_plus), é IGNORADA (o slot não muda; final/piso ainda são unidos) e retorna staleIgnored=true. Slots manuais nunca são bloqueados. Retorna { ok: true, slot, staleIgnored, maxUnlockedChapter }.",
            validations: [
              "o perfil precisa existir",
              "todos os limites numéricos e de tamanho dos campos de save (ver fields)",
              "label: trim, até 40 caracteres",
            ],
            errors: ["Este perfil de jogador não existe mais."],
          },
          {
            name: "deleteSave",
            request: "{ profileId: number, slot: 0–6 }",
            behavior:
              "Apaga aquele slot daquele perfil, se existir (sem erro se não existir). Retorna { ok: true }.",
            validations: [],
            errors: [],
          },
          {
            name: "saveSettings",
            request: "{ settings: <objeto settings completo> }",
            behavior:
              "Substitui as configurações do aparelho pelo objeto enviado (campos v8 omitidos ganham os defaults na validação) e preserva o activeProfileId atual. Retorna { ok: true }.",
            validations: ["enums e faixas do objeto settings (ver settingsNotes)"],
            errors: [],
          },
          {
            name: "recordProgress",
            request:
              "{ profileId: number, codex: string[], endings: string[], achievements: string[], places: string[], readNodes?: string[], visitedNodes?: string[], rituals?: string[], platinumCeremonySeen?: boolean, seen?: { codex: string[], tales: string[] } | null, snapshots?: Snapshot[] | null }",
            behavior:
              "MERGE no progresso do perfil: cada lista vira a união (sem duplicatas, ordem existente primeiro, novos ao final) da lista gravada com a enviada; readNodes/visitedNodes são cortados nos últimos 600; para cada final novo, endingsMeta[final] = agora (ISO 8601) apenas se ainda não tiver data; rituals (v9.6) também é união; platinumCeremonySeen só liga (OR) e nunca desliga; quando a conquista 'vigilia-completa' entra e platinumUnlockedAt ainda é null, grava agora uma única vez. v9.8: seen, quando enviado não-null, SUBSTITUI o gravado (o cliente manda sempre a lista completa); null/ausente mantém o gravado. v10.0: snapshots é aceito por compatibilidade e IGNORADO (pontos de decisão removidos; nenhum snapshot novo é gravado). v10.0.3: maxUnlockedChapter é recalculado como o piso derivado de finais/saves/visitadas/lidas e nunca rebaixa. Retorna o progresso mesclado completo { codex, endings, achievements, places, readNodes, visitedNodes, endingsMeta, rituals, platinumCeremonySeen, platinumUnlockedAt, seen, snapshots, maxUnlockedChapter }.",
            validations: [
              "o perfil precisa existir",
              "codex ≤ 60 itens de até 60 caracteres; endings ≤ 25 (v10.0: 17 desfechos de capítulo + 6 finais definitivos + 2 secretos); achievements ≤ 60; places ≤ 40 itens de até 80 caracteres; readNodes/visitedNodes ≤ 600 itens de até 80 caracteres; rituals ≤ 20 itens de até 60 caracteres",
              "seen.codex ≤ 200 e seen.tales ≤ 50 itens de até 60 caracteres; snapshots (legado ignorado) ≤ 280 itens validados por schema",
            ],
            errors: ["Este perfil de jogador não existe mais."],
          },
          {
            name: "resetProgress",
            request: "{ profileId: number }",
            behavior:
              "Apaga TODOS os saves do perfil e zera o progresso (codex, finais, conquistas, lugares, lidos, visitados, endingsMeta, rituais, platina/cerimônia, o legado snapshots e maxUnlockedChapter = 1 — única forma de o piso voltar ao Capítulo I) e ngPlus = 0; seen fica gravado como { codex: [], tales: [] } para os próximos desbloqueios acenderem o pontinho. Mantém o perfil, a dificuldade e as configurações. Retorna { ok: true }.",
            validations: ["o perfil precisa existir"],
            errors: ["Este perfil de jogador não existe mais."],
          },
          {
            name: "setDifficulty",
            request: "{ profileId: number, difficulty: 'historia'|'mare'|'abismo' }",
            behavior:
              "Troca só a dificuldade do perfil (vale daí em diante, sem punição retroativa) e atualiza updatedAt. Retorna { ok: true }.",
            validations: ["o perfil precisa existir"],
            errors: ["Este perfil de jogador não existe mais."],
          },
          {
            name: "startNewGamePlus",
            request: "{ profileId: number }",
            behavior:
              "Incrementa ngPlus do perfil de 1 e retorna { ok: true, ngPlus }. Não apaga nada: quem zera o estado da história é o cliente (novo save), preservando codex, álbum, conquistas, galeria de finais e desbloqueios.",
            validations: ["o perfil precisa existir"],
            errors: ["Este perfil de jogador não existe mais."],
          },
          {
            name: "importProfile",
            request:
              "{ bundle: <pacote de perfil portátil v1, ver notas>, mode: 'novo' | 'substituir', replaceProfileId?: number | null, displayName?: string | null, applySettings?: boolean }",
            behavior:
              "Importa um backup de perfil (v9.8) depois da prévia e confirmação explícita do jogador no cliente. Confere o checksum SHA-256 do pacote de novo no servidor antes de tocar em qualquer perfil. mode 'novo': cria perfil novo (respeita o teto de 8 e nome único; displayName opcional substitui o nome do pacote), grava progresso e saves do pacote e torna o importado o perfil ativo. mode 'substituir': apaga os saves do perfil replaceProfileId escolhido, sobrescreve nome/dificuldade/ngPlus/progresso/saves dele com os do pacote (mantém o id) e o torna ativo. applySettings=true também substitui as configurações do aparelho pelas do pacote. v10.0.3: progress.maxUnlockedChapter e saves[].clientSeq são opcionais no pacote (sem default, para o checksum de bundles antigos conferir); ausentes, o piso é derivado de finais/saves/histórico/flags/visitadas e clientSeq vale 0 — importar backup antigo nunca perde capítulo. Retorna { ok: true, profileId }. Nunca sobrescreve em silêncio: sem replaceProfileId em mode 'substituir', recusa.",
            validations: [
              "pacote validado por schema estrito: format 'a-mare-que-sussurra/perfil', formatVersion 1, limites de tamanho em todas as listas e campos (ver notas), saves ≤ 7 com slots 0–6 sem repetição; snapshots ≤ 280 aceitos e ignorados (legado v9.8, removido na v10.0 — a importação grava [])",
              "checksum 'sha256:<hex>' confere com o SHA-256 do JSON canônico do pacote sem o campo checksum",
              "mode 'novo': máximo de 8 perfis e nome único ignorando caixa; mode 'substituir': perfil alvo existe e nome não colide com outro perfil",
              "dados importados são apenas dados validados — nunca executam código",
            ],
            errors: [
              "Este backup está corrompido ou foi adulterado (a soma de verificação não confere). Nenhum perfil foi alterado — gere o arquivo ou o código de novo no aparelho de origem.",
              "Este backup tem saves repetidos no mesmo espaço e não pode ser importado. Nenhum perfil foi alterado.",
              "Limite de 8 perfis atingido neste aparelho. Apague um perfil antigo ou escolha substituir um existente — nada foi importado.",
              "Já existe um jogador chamado “<nome>” neste aparelho. Mude o nome na prévia ou escolha substituir esse perfil — nada foi importado.",
              "Escolha qual perfil existente será substituído — a importação nunca sobrescreve em silêncio.",
              "Este perfil de jogador não existe mais.",
            ],
          },
        ],
        limits: [
          { name: "maxProfiles", value: "8 perfis por aparelho" },
          { name: "saveSlotsPerProfile", value: "7 (slots 0–6; 0 = autosave, 1–6 = manuais)" },
          { name: "displayName", value: "1–24 caracteres após trim, único ignorando caixa" },
          { name: "saveLabel", value: "até 40 caracteres após trim; sempre null no slot 0" },
          { name: "volumes", value: "inteiros de 0 a 100 (master, ambiente, efeitos)" },
          {
            name: "recordProgressCaps",
            value:
              "codex ≤60, endings ≤23, achievements ≤60, places ≤40, readNodes/visitedNodes ≤600, rituals ≤20 por chamada",
          },
          {
            name: "saveStateCaps",
            value:
              "clues/items ≤120 itens (≤60 chars), flags ≤800 (≤80 chars; inclui flags visto:<nó> da v9.3), history ≤2000 (≤80 chars)",
          },
          {
            name: "decisionSnapshots",
            value:
              "v10.0: snapshots de pontos de decisão REMOVIDOS — nenhum registro, exibição ou retorno a decisões; o campo permanece só para bundles antigos não quebrarem (aceito, ignorado, exportado como [])",
          },
          {
            name: "profileBundle",
            value:
              "v9.8: arquivo/código de backup aceito até 2 MB de texto no cliente; pacote formatVersion 1 com checksum SHA-256 obrigatório",
          },
        ],
        localStorageAdapter: {
          suggestedKeys: [
            "a-mare-que-sussurra:device",
            "a-mare-que-sussurra:profiles",
            "a-mare-que-sussurra:profile:<id>:saves",
            "a-mare-que-sussurra:profile:<id>:progress",
          ],
          guidance: [
            "Troque apenas a camada de dados: client/src/api.ts passa a chamar funções locais com as mesmas assinaturas e respostas das 13 ações; App.tsx, story.ts, theme.css e os assets ficam idênticos.",
            "device guarda { settings, activeProfileId, nextProfileId }: ids de perfil são inteiros sequenciais crescentes e NUNCA reutilizados após exclusão.",
            "getState local deve montar exatamente o mesmo objeto { profiles: [{ id, displayName, createdAt, lastPlayedAt, difficulty, ngPlus, codex, endings, achievements, places, readNodes, visitedNodes, endingsMeta, rituals, platinumCeremonySeen, platinumUnlockedAt, seen, snapshots (legado ignorado, pode ser []), saves: [{ slot, label, updatedAt, ...estado }] }], activeProfileId, settings }, com timestamps em ISO 8601; seen null = linha de base dos pontinhos ainda não gravada.",
            "Aplique as mesmas validações, limites e mensagens de erro em português das ações — a interface mostra essas mensagens ao jogador.",
            "recordProgress local: união por conjunto preservando a ordem gravada e anexando os novos; corte de 600 nos lidos/visitados; endingsMeta só registra a primeira data de cada final; rituals é união, platinumCeremonySeen só liga e platinumUnlockedAt grava uma vez quando 'vigilia-completa' entra; seen não-null substitui o gravado; snapshots é ignorado (removido na v10.0).",
            "saveGame local: upsert por (profileId, slot), label forçado para null no slot 0, updatedAt = agora e lastPlayedAt do perfil atualizado; deleteProfile apaga saves e progresso do perfil e recai o ativo para o primeiro restante.",
            "importProfile local: mesma validação estrita e conferência de checksum do servidor antes de tocar em qualquer perfil; mode 'novo' respeita teto de 8 e nome único; mode 'substituir' exige o perfil alvo explícito e mantém o id dele; applySettings substitui as settings do aparelho; o perfil importado vira o ativo.",
            "Settings ausentes ou parciais (JSON antigo) ganham os defaults de settingsDefaults; settings totalmente inválidas voltam aos defaults.",
            "Tudo fica no navegador de cada jogador (sem conta e sem servidor); o volume é pequeno (saves são JSON de poucos KB), bem abaixo do limite típico de ~5 MB do localStorage por origem.",
          ],
        },
        notes: [
          "As ações de conteúdo (exportStoryChapter, exportCatalog, exportAssets) e as de fidelidade (exportClientManifest, exportClientFile, exportAssetPart) são somente leitura e não fazem parte do estado do jogador; o adaptador localStorage não precisa delas em tempo de jogo.",
          "Nenhum telefone, conta ou verificação de WhatsApp é coletado nesta versão; a verificação real ficou para a etapa pública futura, como combinado com o criador.",
          "v9.8 PERFIL PORTÁTIL — formato do pacote (arquivo .json e código de transferência têm o MESMO conteúdo): { format: 'a-mare-que-sussurra/perfil', formatVersion: 1, gameVersion: string, exportedAt: ISO 8601, profile: { displayName, difficulty, ngPlus, createdAt ISO }, progress: { codex[], endings[], achievements[], places[], readNodes[], visitedNodes[], endingsMeta{}, rituals[], platinumCeremonySeen, platinumUnlockedAt ISO|null, seen {codex[],tales[]}|null, snapshots[] (legado: exportado vazio desde a v10.0; bundles antigos com snapshots são aceitos e o campo é ignorado) }, saves: [{ slot, label, updatedAt ISO, ...estado completo do save }], settings: <objeto settings completo do aparelho de origem>, checksum: 'sha256:<64 hex>' }.",
          "v9.8 checksum: SHA-256 (hex minúsculo) do JSON canônico do pacote SEM o campo checksum; JSON canônico = chaves de objeto ordenadas alfabeticamente em todos os níveis, arrays na ordem, sem espaços, strings/números como JSON.stringify. A implementação de referência é sha256Hex/canonicalJson em server/src/actions.ts, replicada idêntica no cliente (App.tsx) — qualquer implementação SHA-256 correta sobre os bytes UTF-8 do JSON canônico produz o mesmo valor.",
          "v9.8 código de transferência: o texto 'MARE1.' seguido do base64url (sem padding, alfabeto A–Z a–z 0–9 - _) dos bytes UTF-8 do JSON do pacote completo (com checksum). Arquivo de backup: o mesmo JSON, formatado com indentação de 2 espaços, nome sugerido 'a-mare-que-sussurra-perfil-<nome>.json'.",
          "v9.8 importação no cliente: aceita arquivo ou código colado até 2 MB de texto; valida formato/versão/checksum e mostra PRÉVIA (nome, dificuldade, capítulos desbloqueados derivados dos finais, registros de fim x/25, Codex, conquistas, % rumo à platina, data do backup, saves incluídos) antes de qualquer escrita; o jogador escolhe explicitamente criar novo perfil (nome editável na prévia; teto de 8 avisado) ou substituir um perfil existente escolhido (com aviso de que o atual será apagado) e se as configurações do backup serão aplicadas; só então chama importProfile, que revalida tudo. Backup corrompido/adulterado/versão desconhecida é recusado com mensagem em português sem tocar nos perfis.",
          "v10.0 ESCOLHA SEM VOLTA: os pontos de decisão da v9.8 foram removidos por decisão do criador. O cliente não registra snapshots, nenhuma tela lista pontos visitados e não existe voltar a um estado anterior de decisão; a Crônica da Maré é somente-leitura (rotas visitadas + linha do tempo de consequências). Saves manuais e autosave continuam normais. Compatibilidade: o campo snapshots segue aceito nos schemas (recordProgress, bundle) e ignorado; valores antigos gravados nunca são exibidos nem retomados, exportações mandam snapshots: [] e importações gravam [].",
          "v9.8 PONTINHOS DE NOVIDADE: pontinho dourado discreto (1) na escolha que leva a um menu de NPC com tópicos ainda não ouvidos e disponíveis naquele capítulo (inclusive submenu dentro de menu), (2) no botão Contos da Vila quando há conto desbloqueado ainda não visto, (3) no botão Codex quando há registro desbloqueado ainda não visto. Abrir a tela de destino marca como visto (seen) e apaga o pontinho. NUNCA há pontinho em 'Vasculhar este lugar com calma', em páginas escondidas do diário nem em conteúdo de capítulo bloqueado. Linha de base: perfil com seen null grava tudo que já estava desbloqueado como visto na primeira abertura da v9.8.",
          "v9.8 REPORTAR PROBLEMA: botão na pausa e nas Configurações; formulário com categoria (Travou/quebrou, Visual, Som, Texto, Outro) + descrição livre; o relatório em texto anexa só contexto técnico (versão do jogo, capítulo, cena/nó atual, lugar, dificuldade, aparelho/navegador resumido do user agent, tamanho de tela, data/hora e os rótulos das últimas 3 escolhas da sessão) — nunca conteúdo de save nem dados pessoais; nome do perfil só se o jogador marcar a opção. O texto é mostrado antes, com 'Copiar relatório' e compartilhar quando o aparelho oferece. Nada é enviado automaticamente: quem manda é o jogador.",
          "v9.8 CONFORTO DE LEITURA: lineHeight/immersiveWidth/readingTheme (ver settingsNotes) valem no modo normal e no Imersivo, combinam com fontSize/readableFont/highContrast e têm prévia ao vivo nas Configurações.",
        ],
      };
    },
  }),
} satisfies ActionsModule;
