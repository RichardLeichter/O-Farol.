import { integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Player profiles: each person who plays on this device gets a profile with
// a personalized display name, their own save slots and their own progress
// (codex, endings, achievements). No phone numbers or external accounts.
export const players = sqliteTable("players", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  displayName: text("display_name").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  lastPlayedAt: integer("last_played_at", { mode: "timestamp_ms" }),
  // v8.0: dificuldade por perfil (historia | mare | abismo; perfis antigos
  // começam em "mare", o balanceamento da v7) e contagem de New Game+.
  difficulty: text("difficulty", { enum: ["historia", "mare", "abismo"] })
    .notNull()
    .default("mare"),
  ngPlus: integer("ng_plus").notNull().default(0),
});

// One row per (profile, slot): slot 0 is the autosave ("Continuar"),
// slots 1-3 are manual saves belonging to that profile only.
export const playerSaves = sqliteTable(
  "player_saves",
  {
    profileId: integer("profile_id").notNull(),
    slot: integer("slot").notNull(),
    playerName: text("player_name").notNull(),
    nodeId: text("node_id").notNull(),
    lucidity: integer("lucidity").notNull(),
    knowledge: integer("knowledge").notNull(),
    fatigue: integer("fatigue").notNull(),
    sleepDebt: integer("sleep_debt").notNull(),
    clockMinutes: integer("clock_minutes").notNull(),
    day: integer("day").notNull(),
    cluesJson: text("clues_json").notNull(),
    itemsJson: text("items_json").notNull(),
    flagsJson: text("flags_json").notNull(),
    historyJson: text("history_json").notNull(),
    locationLabel: text("location_label").notNull(),
    reputationJson: text("reputation_json").notNull(),
    returnNodeId: text("return_node_id"),
    // v8.0: nome dado pelo jogador ao save manual (null = sem nome).
    label: text("label"),
    // v10.0.3: sequência monotônica gerada pelo cliente ao produzir o
    // estado. Uma gravação antiga do autosave que chegue depois de uma
    // nova é ignorada em vez de fazer o Continuar voltar no tempo.
    clientSeq: integer("client_seq").notNull().default(0),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [primaryKey({ columns: [table.profileId, table.slot] })],
);

// Permanent per-profile progress: codex unlocks, endings seen, achievements
// and visited places for the album ("placeId|Dia X • HH:MM" entries).
export const playerProgress = sqliteTable("player_progress", {
  profileId: integer("profile_id").primaryKey(),
  codexJson: text("codex_json").notNull(),
  endingsJson: text("endings_json").notNull(),
  achievementsJson: text("achievements_json").notNull(),
  placesJson: text("places_json").notNull().default("[]"),
  // v8.0: cenas já lidas (pular só texto lido), cenas visitadas em ordem
  // (mapa de rotas) e data de descoberta de cada final (galeria).
  readNodesJson: text("read_nodes_json").notNull().default("[]"),
  visitedNodesJson: text("visited_nodes_json").notNull().default("[]"),
  endingsMetaJson: text("endings_meta_json").notNull().default("{}"),
  // v9.6: rituais já realizados pelo perfil (platina "A Vigília Completa"),
  // se a cerimônia de desbloqueio já foi vista e quando a platina caiu.
  ritualsJson: text("rituals_json").notNull().default("[]"),
  platinumCeremonySeen: integer("platinum_ceremony_seen")
    .notNull()
    .default(0),
  platinumUnlockedAt: integer("platinum_unlocked_at", {
    mode: "timestamp_ms",
  }),
  // v9.8 (TESTE INTERNO): estado "visto" dos pontinhos de novidade
  // ({"codex":[...],"tales":[...]}); '' = nunca registrado — o cliente
  // grava a linha de base na primeira abertura para perfis antigos não
  // acenderem pontinho para tudo que já tinham. snapshotsJson é legado
  // da v9.8: os pontos de decisão foram removidos na v10.0 (escolha
  // feita não tem volta) — a coluna fica por compatibilidade, valores
  // antigos são ignorados e nada novo é registrado.
  seenJson: text("seen_json").notNull().default(""),
  snapshotsJson: text("snapshots_json").notNull().default("[]"),
  // v10.0.3: maior capítulo já desbloqueado neste perfil. É um piso
  // monotônico: replay, NG+, save manual antigo ou autosave defasado
  // nunca fazem o capítulo desbloqueado regredir. Perfis antigos ganham
  // o valor derivado de finais/saves/histórico/flags na primeira leitura.
  maxUnlockedChapter: integer("max_unlocked_chapter").notNull().default(1),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Single-row device settings plus which profile is currently selected.
// (codex/endings columns are legacy from v1; progress now lives per profile.)
export const profile = sqliteTable("profile", {
  id: integer("id").primaryKey(),
  settingsJson: text("settings_json").notNull(),
  codexJson: text("codex_json").notNull(),
  endingsJson: text("endings_json").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  activeProfileId: integer("active_profile_id"),
});
