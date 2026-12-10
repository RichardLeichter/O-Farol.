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

const MAX_PROFILES = 8;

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

const saveRowSchema = saveStateSchema.extend({
  slot: z.number().int().min(0).max(6),
  label: z.string().nullable(),
  updatedAt: z.string(),
});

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
    };
  return {
    codex: parseJsonArray(row.codexJson),
    endings: parseJsonArray(row.endingsJson),
    achievements: parseJsonArray(row.achievementsJson),
    places: parseJsonArray(row.placesJson),
    readNodes: parseJsonArray(row.readNodesJson),
    visitedNodes: parseJsonArray(row.visitedNodesJson),
    endingsMeta: parseEndingsMeta(row.endingsMetaJson),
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

      const profiles = playerRows.map((player) => {
        const progress = progressRows.find((p) => p.profileId === player.id);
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
          saves: saveRows
            .filter((row) => row.profileId === player.id)
            .map((row) => ({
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
            })),
        };
      });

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
    }),
    response: z.object({ ok: z.literal(true), slot: z.number() }),
    async handler(ctx, args): Promise<{ ok: true; slot: number }> {
      await requirePlayer(ctx, args.profileId);
      const db = ctx.db<typeof schema>();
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
      return { ok: true, slot: args.slot };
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
      "Merges newly unlocked codex entries, endings (with discovery dates), achievements, visited album places, read scenes and visited scenes into a player profile's permanent progress.",
    request: z.object({
      profileId: z.number().int().positive(),
      codex: z.array(z.string().max(60)).max(60),
      endings: z.array(z.string().max(60)).max(23),
      achievements: z.array(z.string().max(60)).max(60),
      places: z.array(z.string().max(80)).max(40),
      readNodes: z.array(z.string().max(80)).max(600).default([]),
      visitedNodes: z.array(z.string().max(80)).max(600).default([]),
    }),
    response: z.object({
      codex: z.array(z.string()),
      endings: z.array(z.string()),
      achievements: z.array(z.string()),
      places: z.array(z.string()),
      readNodes: z.array(z.string()),
      visitedNodes: z.array(z.string()),
      endingsMeta: z.record(z.string(), z.string()),
    }),
    async handler(ctx, args) {
      await requirePlayer(ctx, args.profileId);
      const current = await loadProgress(ctx, args.profileId);
      const endingsMeta = { ...current.endingsMeta };
      const nowIso = new Date().toISOString();
      for (const endingId of args.endings) {
        if (!endingsMeta[endingId]) endingsMeta[endingId] = nowIso;
      }
      const next = {
        codex: [...new Set([...current.codex, ...args.codex])],
        endings: [...new Set([...current.endings, ...args.endings])],
        achievements: [...new Set([...current.achievements, ...args.achievements])],
        places: [...new Set([...current.places, ...args.places])],
        readNodes: [...new Set([...current.readNodes, ...args.readNodes])].slice(-600),
        visitedNodes: [
          ...new Set([...current.visitedNodes, ...args.visitedNodes]),
        ].slice(-600),
        endingsMeta,
      };
      await storeProgress(ctx, args.profileId, next);
      ctx.invalidateQueries();
      return next;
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
          kind: z.enum(["cena", "emblema", "fundo-menu", "retrato", "folha-retratos"]),
          file: z.string(),
          format: z.literal("webp"),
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
        gameVersion: "9.1",
        overview:
          "Estado do jogo no servidor: um registro único de aparelho (configurações + perfil ativo), até 8 perfis de jogador, saves por perfil em 7 slots (0 = autosave/Continuar, 1–6 = manuais nomeados) e progresso permanente por perfil (codex, finais, conquistas, álbum, cenas lidas/visitadas, datas dos finais). Todo o conteúdo do jogo (história, catálogos, imagens e sons) é estático e não faz parte deste estado. Reimplementar as 12 ações abaixo com a mesma semântica sobre localStorage reproduz o comportamento sem mudar a interface.",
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
              "Progresso permanente do perfil, que sobrevive a saves individuais: codex, finais vistos, conquistas, lugares do álbum, cenas já lidas, cenas visitadas e data de descoberta de cada final.",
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
          { entity: "save", field: "flagsJson", type: "text (JSON array)", constraints: "array de strings de até 80 caracteres, no máximo 400 (memórias de NPC, estado do sono, rituais etc.)", defaultValue: "'[]'" },
          { entity: "save", field: "historyJson", type: "text (JSON array)", constraints: "array de ids de cena de até 80 caracteres, no máximo 300 (cenas por onde este save passou)", defaultValue: "'[]'" },
          { entity: "save", field: "locationLabel", type: "text", constraints: "até 80 caracteres, pode ser string vazia (rótulo do lugar atual)", defaultValue: "—" },
          { entity: "save", field: "reputationJson", type: "text (JSON object)", constraints: "objeto { pescadores, arquivo, culto }, cada um inteiro de −5 a 5; leitura inválida volta para {0,0,0}", defaultValue: "'{\"pescadores\":0,\"arquivo\":0,\"culto\":0}'" },
          { entity: "save", field: "returnNodeId", type: "text | null", constraints: "até 80 caracteres ou null (cena de retorno após interlúdios de sono/sonho/ritual)", defaultValue: "null" },
          { entity: "save", field: "label", type: "text | null", constraints: "nome do save manual: até 40 caracteres (após trim na ação); forçado para null no slot 0", defaultValue: "null" },
          { entity: "save", field: "updatedAt", type: "timestamp_ms", constraints: "instante do último saveGame naquele slot; exposto como ISO 8601", defaultValue: "agora" },
          { entity: "progress", field: "codexJson / endingsJson / achievementsJson", type: "text (JSON array)", constraints: "arrays de ids string desbloqueados pelo perfil, sem duplicatas", defaultValue: "'[]'" },
          { entity: "progress", field: "placesJson", type: "text (JSON array)", constraints: "entradas 'placeId' ou 'placeId|Dia X • HH:MM' (carimbo do relógio do jogo na primeira visita)", defaultValue: "'[]'" },
          { entity: "progress", field: "readNodesJson / visitedNodesJson", type: "text (JSON array)", constraints: "ids de cenas lidas/visitadas; recordProgress mantém apenas os últimos 600 de cada", defaultValue: "'[]'" },
          { entity: "progress", field: "endingsMetaJson", type: "text (JSON object)", constraints: "objeto endingId → data ISO 8601 da PRIMEIRA descoberta daquele final pelo perfil", defaultValue: "'{}'" },
          { entity: "device", field: "settingsJson", type: "text (JSON object)", constraints: "objeto settings completo; ver settingsDefaults e settingsNotes", defaultValue: "settingsDefaults" },
          { entity: "device", field: "activeProfileId", type: "integer | null", constraints: "id do perfil ativo; getState faz fallback para o primeiro perfil se o id não existir mais", defaultValue: "null" },
        ],
        settingsDefaults: defaultSettings,
        settingsNotes: [
          "textSpeed: 'lenta' | 'normal' | 'rapida' | 'instantanea'. fontSize: 'pequena' | 'media' | 'grande'. autoSpeed: 'lenta' | 'normal' | 'rapida'.",
          "effects, ambientSound, confirmExit, reduceMotion, highContrast, readableFont, muted: booleanos.",
          "volumeMaster, volumeAmbient, volumeEffects: inteiros de 0 a 100.",
          "Leitura tolerante: settings gravadas antes da v8 ganham os defaults dos campos novos que faltarem; se o JSON inteiro for inválido, voltam todos os defaults. saveSettings sempre grava o objeto completo e preserva o activeProfileId.",
        ],
        actions: [
          {
            name: "getState",
            request: "{}",
            behavior:
              "Retorna { profiles, activeProfileId, settings }: perfis ordenados por id, cada um com seus saves (ordenados por slot) e seu progresso embutidos; settings do aparelho. Se activeProfileId não corresponder a nenhum perfil, devolve o id do primeiro perfil (ou null se não houver nenhum). Não escreve nada.",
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
              "{ profileId: number, slot: 0–6, state: { playerName, nodeId, lucidity, knowledge, fatigue, sleepDebt, clockMinutes, day, clues[], items[], flags[], history[], locationLabel, reputation{pescadores,arquivo,culto}, returnNodeId }, label?: string|null }",
            behavior:
              "Upsert do save em (profileId, slot): cria ou sobrescreve o slot inteiro com updatedAt = agora; no slot 0 o label é sempre gravado como null; nos slots 1–6 grava label ?? null. Também marca lastPlayedAt do perfil. Retorna { ok: true, slot }.",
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
              "{ profileId: number, codex: string[], endings: string[], achievements: string[], places: string[], readNodes?: string[], visitedNodes?: string[] }",
            behavior:
              "MERGE no progresso do perfil: cada lista vira a união (sem duplicatas, ordem existente primeiro, novos ao final) da lista gravada com a enviada; readNodes/visitedNodes são cortados nos últimos 600; para cada final novo, endingsMeta[final] = agora (ISO 8601) apenas se ainda não tiver data. Retorna o progresso mesclado completo { codex, endings, achievements, places, readNodes, visitedNodes, endingsMeta }.",
            validations: [
              "o perfil precisa existir",
              "codex ≤ 60 itens de até 60 caracteres; endings ≤ 23; achievements ≤ 60; places ≤ 40 itens de até 80 caracteres; readNodes/visitedNodes ≤ 600 itens de até 80 caracteres",
            ],
            errors: ["Este perfil de jogador não existe mais."],
          },
          {
            name: "resetProgress",
            request: "{ profileId: number }",
            behavior:
              "Apaga TODOS os saves do perfil e zera o progresso (codex, finais, conquistas, lugares, lidos, visitados, endingsMeta) e ngPlus = 0. Mantém o perfil, a dificuldade e as configurações. Retorna { ok: true }.",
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
              "codex ≤60, endings ≤23, achievements ≤60, places ≤40, readNodes/visitedNodes ≤600 por chamada",
          },
          {
            name: "saveStateCaps",
            value:
              "clues/items ≤120 itens (≤60 chars), flags ≤400 (≤80 chars), history ≤300 (≤80 chars)",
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
            "Troque apenas a camada de dados: client/src/api.ts passa a chamar funções locais com as mesmas assinaturas e respostas das 12 ações; App.tsx, story.ts, theme.css e os assets ficam idênticos.",
            "device guarda { settings, activeProfileId, nextProfileId }: ids de perfil são inteiros sequenciais crescentes e NUNCA reutilizados após exclusão.",
            "getState local deve montar exatamente o mesmo objeto { profiles: [{ id, displayName, createdAt, lastPlayedAt, difficulty, ngPlus, codex, endings, achievements, places, readNodes, visitedNodes, endingsMeta, saves: [{ slot, label, updatedAt, ...estado }] }], activeProfileId, settings }, com timestamps em ISO 8601.",
            "Aplique as mesmas validações, limites e mensagens de erro em português das ações — a interface mostra essas mensagens ao jogador.",
            "recordProgress local: união por conjunto preservando a ordem gravada e anexando os novos; corte de 600 nos lidos/visitados; endingsMeta só registra a primeira data de cada final.",
            "saveGame local: upsert por (profileId, slot), label forçado para null no slot 0, updatedAt = agora e lastPlayedAt do perfil atualizado; deleteProfile apaga saves e progresso do perfil e recai o ativo para o primeiro restante.",
            "Settings ausentes ou parciais (JSON antigo) ganham os defaults de settingsDefaults; settings totalmente inválidas voltam aos defaults.",
            "Tudo fica no navegador de cada jogador (sem conta e sem servidor); o volume é pequeno (saves são JSON de poucos KB), bem abaixo do limite típico de ~5 MB do localStorage por origem.",
          ],
        },
        notes: [
          "As ações de conteúdo (exportStoryChapter, exportCatalog, exportAssets) e as de fidelidade (exportClientManifest, exportClientFile, exportAssetPart) são somente leitura e não fazem parte do estado do jogador; o adaptador localStorage não precisa delas em tempo de jogo.",
          "Nenhum telefone, conta ou verificação de WhatsApp é coletado nesta versão; a verificação real ficou para a etapa pública futura, como combinado com o criador.",
        ],
      };
    },
  }),
} satisfies ActionsModule;
