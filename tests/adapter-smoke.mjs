// Teste de fumaça do adaptador localStorage (client/src/api.ts compilado).
// Uso: node tests/adapter-smoke.mjs <caminho-do-api.js-compilado>

import { createHash } from "node:crypto";

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};

const { api } = await import(process.argv[2]);

let failures = 0;
function check(name, cond) {
  console.log(`${cond ? "ok" : "FALHOU"} - ${name}`);
  if (!cond) failures += 1;
}

const initial = await api.getState({});
check("getState inicial sem perfis", initial.profiles.length === 0 && initial.activeProfileId === null);
check("settings default textSpeed normal", initial.settings.textSpeed === "normal");
check("settings default immersiveScenes false (v9.1)", initial.settings.immersiveScenes === false);
check(
  "v10.0: defaults das settings 9.2–9.8",
  initial.settings.envTracks === true &&
    initial.settings.sleepRecovery === false &&
    initial.settings.tapAdvance === true &&
    initial.settings.newsSeenVersion === "" &&
    initial.settings.confirmDangerousSleep === true &&
    initial.settings.lineHeight === "normal" &&
    initial.settings.immersiveWidth === "normal" &&
    initial.settings.readingTheme === "noite",
);

const created = await api.createProfile({ displayName: "  Elias  ", difficulty: "abismo" });
check("createProfile retorna id 1", created.ok === true && created.profileId === 1);

let duplicateError = "";
try {
  await api.createProfile({ displayName: "elias" });
} catch (e) {
  duplicateError = e.message;
}
check("nome duplicado (caixa ignorada) é recusado", duplicateError.includes("Já existe um jogador chamado “elias”"));

const state = {
  playerName: "Elias",
  nodeId: "c1_inicio",
  lucidity: 80,
  knowledge: 3,
  fatigue: 20,
  sleepDebt: 10,
  clockMinutes: 1080,
  day: 1,
  clues: ["pista1"],
  items: ["vela"],
  flags: [],
  history: ["c1_inicio"],
  locationLabel: "Arquivo da vila",
  reputation: { pescadores: 1, arquivo: 0, culto: -1 },
  returnNodeId: null,
};
const saved = await api.saveGame({ profileId: 1, slot: 0, state, label: "ignorado" });
check("saveGame slot 0", saved.ok === true && saved.slot === 0);
await api.saveGame({ profileId: 1, slot: 2, state, label: "  antes do farol  " });

// v10.0: tetos de flags (800) e history (2000) do saveState.
const bigState = {
  ...state,
  flags: Array.from({ length: 500 }, (_, i) => `flag-${i}`),
  history: Array.from({ length: 1200 }, (_, i) => `no-${i}`),
};
const bigSaved = await api.saveGame({ profileId: 1, slot: 3, state: bigState });
check("v10.0: save com 500 flags e 1200 de histórico é aceito", bigSaved.ok === true);
await api.deleteSave({ profileId: 1, slot: 3 });

const progress = await api.recordProgress({
  profileId: 1,
  codex: ["farol"],
  endings: ["final1"],
  achievements: ["primeira-noite"],
  places: ["porto|Dia 1 • 18:00"],
  readNodes: ["c1_inicio"],
  visitedNodes: ["c1_inicio"],
});
check("recordProgress merge + endingsMeta", progress.codex.includes("farol") && typeof progress.endingsMeta.final1 === "string");
check(
  "v10.0: progresso novo nasce com rituais/platina/visto vazios",
  Array.isArray(progress.rituals) &&
    progress.platinumCeremonySeen === false &&
    progress.platinumUnlockedAt === null &&
    progress.seen === null &&
    Array.isArray(progress.snapshots) &&
    progress.snapshots.length === 0,
);

const progress2 = await api.recordProgress({
  profileId: 1,
  codex: ["farol", "lente"],
  endings: ["final1"],
  achievements: [],
  places: [],
});
check("recordProgress sem duplicatas e data preservada", progress2.codex.length === 2 && progress2.endingsMeta.final1 === progress.endingsMeta.final1);

// v9.6/v10.0: rituais unem; cerimônia só liga; data da platina grava 1x.
const progRitual = await api.recordProgress({
  profileId: 1,
  codex: [],
  endings: [],
  achievements: ["vigilia-completa"],
  places: [],
  rituals: ["ritual-sal", "ritual-sal", "ritual-vela"],
  platinumCeremonySeen: true,
});
check(
  "v10.0: rituais unem sem duplicar e cerimônia liga",
  progRitual.rituals.length === 2 && progRitual.platinumCeremonySeen === true,
);
check(
  "v10.0: data da platina gravada ao entrar vigilia-completa",
  typeof progRitual.platinumUnlockedAt === "string",
);
const progRitual2 = await api.recordProgress({
  profileId: 1,
  codex: [],
  endings: [],
  achievements: [],
  places: [],
  rituals: ["ritual-vela"],
  platinumCeremonySeen: false,
});
check(
  "v10.0: cerimônia não desliga e data da platina não muda",
  progRitual2.platinumCeremonySeen === true &&
    progRitual2.platinumUnlockedAt === progRitual.platinumUnlockedAt,
);

// v9.8: seen só substitui quando não-null; snapshots são ignorados.
const progSeen = await api.recordProgress({
  profileId: 1,
  codex: [],
  endings: [],
  achievements: [],
  places: [],
  seen: { codex: ["farol"], tales: ["conto-silas"] },
  snapshots: [
    {
      id: "snap-1",
      chapter: 1,
      nodeId: "c1_inicio",
      location: "Arquivo",
      day: 1,
      clockMinutes: 1080,
      takenAt: "2026-12-11T00:00:00.000Z",
      state,
    },
  ],
});
check(
  "v10.0: seen substitui e snapshots enviados são ignorados",
  progSeen.seen.codex.includes("farol") && progSeen.snapshots.length === 0,
);
const progSeen2 = await api.recordProgress({
  profileId: 1,
  codex: [],
  endings: [],
  achievements: [],
  places: [],
  seen: null,
});
check(
  "v10.0: seen null mantém o gravado",
  progSeen2.seen.codex.includes("farol") && progSeen2.seen.tales.includes("conto-silas"),
);

const ng = await api.startNewGamePlus({ profileId: 1 });
check("startNewGamePlus incrementa", ng.ngPlus === 1);

await api.setDifficulty({ profileId: 1, difficulty: "historia" });
await api.saveSettings({ settings: { ...initial.settings, muted: true, volumeMaster: 55 } });

const after = await api.getState({});
const p = after.profiles[0];
check("getState monta perfil completo", p.displayName === "Elias" && p.difficulty === "historia" && p.ngPlus === 1);
check("label do slot 0 é null e slot 2 com trim", p.saves[0].label === null && p.saves[1].label === "antes do farol");
check("settings persistidas", after.settings.muted === true && after.settings.volumeMaster === 55);
check("settings antigas sem immersiveScenes ganham default", after.settings.immersiveScenes === false);
await api.saveSettings({ settings: { ...after.settings, immersiveScenes: true } });
const imm = await api.getState({});
check("immersiveScenes persiste ligado", imm.settings.immersiveScenes === true);
await api.saveSettings({ settings: { ...imm.settings, immersiveScenes: false } });
const immOff = await api.getState({});
check("immersiveScenes persiste desligado", immOff.settings.immersiveScenes === false);

await api.deleteSave({ profileId: 1, slot: 2 });
await api.renameProfile({ profileId: 1, displayName: "Elias R." });
const renamed = await api.getState({});
check("deleteSave + renameProfile", renamed.profiles[0].saves.length === 1 && renamed.profiles[0].displayName === "Elias R.");

await api.resetProgress({ profileId: 1 });
const reset = await api.getState({});
check("resetProgress zera saves/progresso/ngPlus", reset.profiles[0].saves.length === 0 && reset.profiles[0].codex.length === 0 && reset.profiles[0].ngPlus === 0);
check(
  "v10.0: reset zera rituais/platina e registra visto vazio",
  reset.profiles[0].rituals.length === 0 &&
    reset.profiles[0].platinumCeremonySeen === false &&
    reset.profiles[0].platinumUnlockedAt === null &&
    reset.profiles[0].seen !== null &&
    reset.profiles[0].seen.codex.length === 0 &&
    reset.profiles[0].snapshots.length === 0,
);

await api.deleteProfile({ profileId: 1 });
const empty = await api.getState({});
check("deleteProfile remove tudo", empty.profiles.length === 0 && empty.activeProfileId === null);

// --- v9.0: diário de Tobias, Contos da Vila, Capítulo VII e saves antigos ---
const p90 = await api.createProfile({ displayName: "Vigília", difficulty: "mare" });
const pid90 = p90.profileId;

// Páginas do diário e contos lidos viajam pelo Codex; lugar secreto pelo álbum.
const prog90 = await api.recordProgress({
  profileId: pid90,
  codex: ["diario-pagina-1", "diario-pagina-2", "conto-silas"],
  endings: ["olho-que-nao-pisca"],
  achievements: [],
  places: ["quarto-de-tobias|Dia 9 • 07:00"],
  readNodes: ["pagina_tobias_1"],
  visitedNodes: ["pagina_tobias_1"],
});
check(
  "v9.0: páginas do diário e conto mesclam no Codex",
  prog90.codex.includes("diario-pagina-1") && prog90.codex.includes("conto-silas"),
);
check(
  "v9.0: lugar secreto entra no álbum e final do Cap. VI registra data",
  prog90.places.some((x) => x.startsWith("quarto-de-tobias")) &&
    typeof prog90.endingsMeta["olho-que-nao-pisca"] === "string",
);

// Teto de finais da 10.0: 25 aceitos (17 desfechos + 6 definitivos + 2
// secretos), 26 recusados.
const pCap = await api.createProfile({ displayName: "Teto", difficulty: "historia" });
const endings25 = Array.from({ length: 25 }, (_, i) => `final-${i + 1}`);
const prog25 = await api.recordProgress({
  profileId: pCap.profileId,
  codex: [],
  endings: endings25,
  achievements: [],
  places: [],
});
check("v10.0: 25 finais aceitos", prog25.endings.length === 25);
let capError = false;
try {
  await api.recordProgress({
    profileId: pCap.profileId,
    codex: [],
    endings: endings25.concat("final-extra"),
    achievements: [],
    places: [],
  });
} catch {
  capError = true;
}
check("v10.0: 26 finais são recusados pelo teto", capError);
await api.deleteProfile({ profileId: pCap.profileId });

// Save antigo (9.1): progresso gravado sem campos novos abre com defaults.
store.set(
  `a-mare-que-sussurra:profile:${pid90}:progress`,
  JSON.stringify({ codex: ["farol"], endings: ["final1"], achievements: [], places: [] }),
);
const legacy = await api.getState({});
const lp = legacy.profiles.find((x) => x.id === pid90);
check(
  "v10.0: progresso 9.1 sem campos novos abre com defaults",
  lp.codex.includes("farol") &&
    Array.isArray(lp.readNodes) &&
    Array.isArray(lp.visitedNodes) &&
    typeof lp.endingsMeta === "object" &&
    Array.isArray(lp.rituals) &&
    lp.platinumCeremonySeen === false &&
    lp.platinumUnlockedAt === null &&
    lp.seen === null &&
    Array.isArray(lp.snapshots),
);
const legacyMerge = await api.recordProgress({
  profileId: pid90,
  codex: ["diario-pagina-3"],
  endings: [],
  achievements: [],
  places: [],
});
check(
  "v10.0: merge sobre progresso 9.1 preserva e acrescenta",
  legacyMerge.codex.includes("farol") && legacyMerge.codex.includes("diario-pagina-3"),
);

// Settings 9.1 gravadas (sem os campos 9.2–9.8) ganham os defaults novos.
store.set(
  "a-mare-que-sussurra:device",
  JSON.stringify({
    settings: {
      textSpeed: "rapida",
      fontSize: "grande",
      effects: false,
      ambientSound: true,
      confirmExit: false,
      autoSpeed: "lenta",
      reduceMotion: true,
      highContrast: false,
      readableFont: true,
      muted: false,
      volumeMaster: 90,
      volumeAmbient: 60,
      volumeEffects: 40,
      immersiveScenes: true,
    },
    activeProfileId: pid90,
    nextProfileId: 50,
  }),
);
const legacySettings = await api.getState({});
check(
  "v10.0: settings 9.1 preservam valores e ganham defaults novos",
  legacySettings.settings.textSpeed === "rapida" &&
    legacySettings.settings.immersiveScenes === true &&
    legacySettings.settings.envTracks === true &&
    legacySettings.settings.tapAdvance === true &&
    legacySettings.settings.newsSeenVersion === "" &&
    legacySettings.settings.readingTheme === "noite" &&
    legacySettings.settings.presentationSeen === false &&
    legacySettings.settings.showIntro === true,
);
check(
  "v10.1: defaults presentationSeen/showIntro e autoSpeed legado tolerado",
  initial.settings.presentationSeen === false &&
    initial.settings.showIntro === true &&
    initial.settings.autoSpeed === undefined,
);
await api.deleteProfile({ profileId: pid90 });

// --- v9.8/v10.0: perfil portátil (importProfile) ---
function canonicalJson(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const entries = Object.entries(value)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(",")}}`;
}
function signBundle(unsigned) {
  const hex = createHash("sha256").update(canonicalJson(unsigned), "utf8").digest("hex");
  return { ...unsigned, checksum: `sha256:${hex}` };
}

const srcProfile = await api.createProfile({ displayName: "Origem", difficulty: "mare" });
await api.saveGame({ profileId: srcProfile.profileId, slot: 0, state });
await api.recordProgress({
  profileId: srcProfile.profileId,
  codex: ["farol", "lente"],
  endings: ["final1"],
  achievements: ["vigilia-completa"],
  places: ["porto|Dia 1 • 18:00"],
  rituals: ["ritual-sal"],
  platinumCeremonySeen: true,
  seen: { codex: ["farol"], tales: [] },
});
const srcState = await api.getState({});
const src = srcState.profiles.find((x) => x.id === srcProfile.profileId);
const unsigned = {
  format: "a-mare-que-sussurra/perfil",
  formatVersion: 1,
  gameVersion: "10.0",
  exportedAt: new Date().toISOString(),
  profile: {
    displayName: src.displayName,
    difficulty: src.difficulty,
    ngPlus: src.ngPlus,
    createdAt: src.createdAt,
  },
  progress: {
    codex: [...src.codex],
    endings: [...src.endings],
    achievements: [...src.achievements],
    places: [...src.places],
    readNodes: [...src.readNodes],
    visitedNodes: [...src.visitedNodes],
    endingsMeta: { ...src.endingsMeta },
    rituals: [...src.rituals],
    platinumCeremonySeen: src.platinumCeremonySeen,
    platinumUnlockedAt: src.platinumUnlockedAt,
    seen: src.seen ? { codex: [...src.seen.codex], tales: [...src.seen.tales] } : null,
    snapshots: [],
  },
  saves: src.saves.map((s) => ({ ...s, clues: [...s.clues], items: [...s.items], flags: [...s.flags], history: [...s.history], reputation: { ...s.reputation } })),
  settings: { ...srcState.settings },
};
const bundle = signBundle(unsigned);

// Checksum adulterado é recusado sem tocar em perfis.
let tamperError = "";
try {
  await api.importProfile({
    bundle: { ...bundle, profile: { ...bundle.profile, displayName: "Adulterado" } },
    mode: "novo",
    displayName: "Adulterado",
  });
} catch (e) {
  tamperError = e.message;
}
check(
  "v10.0: bundle adulterado é recusado pelo checksum",
  tamperError.includes("corrompido ou foi adulterado"),
);

// Nome repetido no modo novo é recusado.
let clashError = "";
try {
  await api.importProfile({ bundle, mode: "novo", displayName: "origem" });
} catch (e) {
  clashError = e.message;
}
check("v10.0: importação novo com nome repetido é recusada", clashError.includes("Já existe um jogador chamado"));

// Importação válida cria perfil novo completo.
const imported = await api.importProfile({ bundle, mode: "novo", displayName: "Destino" });
check("v10.0: importação válida cria perfil", imported.ok === true && imported.profileId > 0);
const afterImport = await api.getState({});
const dest = afterImport.profiles.find((x) => x.id === imported.profileId);
check(
  "v10.0: perfil importado traz progresso, saves e platina",
  dest.displayName === "Destino" &&
    dest.codex.includes("lente") &&
    dest.saves.length === 1 &&
    dest.saves[0].label === null &&
    dest.rituals.includes("ritual-sal") &&
    dest.platinumCeremonySeen === true &&
    typeof dest.platinumUnlockedAt === "string" &&
    dest.snapshots.length === 0,
);
check("v10.0: importação torna o perfil ativo", afterImport.activeProfileId === imported.profileId);

// Substituir sem escolher o alvo é recusado (nunca sobrescreve em silêncio).
let silentError = "";
try {
  await api.importProfile({ bundle, mode: "substituir", displayName: "Destino" });
} catch (e) {
  silentError = e.message;
}
check("v10.0: substituir sem alvo é recusado", silentError.includes("nunca sobrescreve em silêncio"));

// Substituir explícito troca o conteúdo e aplica settings quando pedido.
const replaced = await api.importProfile({
  bundle,
  mode: "substituir",
  replaceProfileId: imported.profileId,
  displayName: "Destino",
  applySettings: true,
});
check("v10.0: substituir explícito funciona", replaced.profileId === imported.profileId);

// Saves repetidos no bundle são recusados.
const dupBundle = signBundle({
  ...unsigned,
  saves: [unsigned.saves[0], unsigned.saves[0]],
});
let dupError = "";
try {
  await api.importProfile({ bundle: dupBundle, mode: "novo", displayName: "Dup" });
} catch (e) {
  dupError = e.message;
}
check("v10.0: bundle com saves repetidos é recusado", dupError.includes("saves repetidos"));

await api.deleteProfile({ profileId: srcProfile.profileId });
await api.deleteProfile({ profileId: imported.profileId });

// --- v10.0.3: piso monotônico de capítulo + autosave anti-defasagem ---
const pisoProfile = await api.createProfile({ displayName: "Piso", difficulty: "mare" });
const pidPiso = pisoProfile.profileId;
const pisoState = (nodeId, extra = {}) => ({
  ...state,
  nodeId,
  flags: ["cap3_started"],
  history: ["c1_inicio", "c2_inicio", "c3_decisao", nodeId],
  items: ["lanterna", "amuleto", "sal_grosso"],
  locationLabel: "O Arquivo dos Nomes",
  ...extra,
});
const pisoProg = await api.recordProgress({
  profileId: pidPiso,
  codex: [],
  endings: ["fuga", "cidade-selada"],
  achievements: [],
  places: [],
});
check(
  "v10.0.3: finais I+II derivam piso 3 no recordProgress",
  pisoProg.maxUnlockedChapter === 3,
);
const pisoSave = await api.saveGame({
  profileId: pidPiso,
  slot: 0,
  state: pisoState("c3_decisao"),
  clientSeq: 1000,
});
check(
  "v10.0.3: autosave na decisão do III grava com piso 3",
  pisoSave.staleIgnored === false && pisoSave.maxUnlockedChapter === 3,
);
// Final pelo amuleto de sal: o saveGame no nó de final registra o final
// e sobe o piso atomicamente, sem recordProgress separado.
const pisoFinal = await api.saveGame({
  profileId: pidPiso,
  slot: 0,
  state: pisoState("c3_final_apagado2"),
  clientSeq: 1001,
});
check(
  "v10.0.3: final do III (amuleto) sobe o piso para 4 no saveGame",
  pisoFinal.staleIgnored === false && pisoFinal.maxUnlockedChapter === 4,
);
const pisoAfter = await api.getState({});
const pisoP = pisoAfter.profiles.find((x) => x.id === pidPiso);
check(
  "v10.0.3: final registrado atomicamente (endings + data + piso)",
  pisoP.endings.includes("nome-apagado") &&
    typeof pisoP.endingsMeta["nome-apagado"] === "string" &&
    pisoP.maxUnlockedChapter === 4 &&
    pisoP.saves[0].nodeId === "c3_final_apagado2" &&
    pisoP.saves[0].clientSeq === 1001,
);
// Gravação defasada (sequência antiga) é ignorada.
const staleSeq = await api.saveGame({
  profileId: pidPiso,
  slot: 0,
  state: pisoState("c2_inicio", { flags: ["cap2_started"] }),
  clientSeq: 500,
});
check("v10.0.3: autosave com sequência antiga é ignorado", staleSeq.staleIgnored === true);
// Capítulo menor sem retorno explícito é ignorado mesmo com sequência nova.
const staleChapter = await api.saveGame({
  profileId: pidPiso,
  slot: 0,
  state: pisoState("c2_inicio", { flags: ["cap2_started"] }),
  clientSeq: 2000,
});
check(
  "v10.0.3: autosave de capítulo anterior sem confirmação é ignorado",
  staleChapter.staleIgnored === true,
);
const pisoStill = await api.getState({});
const pisoStillP = pisoStill.profiles.find((x) => x.id === pidPiso);
check(
  "v10.0.3: autosave continua no final do III após gravações defasadas",
  pisoStillP.saves[0].nodeId === "c3_final_apagado2" && pisoStillP.maxUnlockedChapter === 4,
);
// Retorno explícito confirmado grava, mas o piso não rebaixa.
const explicitReturn = await api.saveGame({
  profileId: pidPiso,
  slot: 0,
  state: pisoState("c2_inicio", {
    flags: ["cap2_started", "retorno_explicito_cap2"],
    history: ["c2_inicio"],
  }),
  clientSeq: 2001,
});
check(
  "v10.0.3: retorno explícito grava o autosave",
  explicitReturn.staleIgnored === false && explicitReturn.maxUnlockedChapter === 4,
);
// Slot manual nunca é bloqueado.
const manualOld = await api.saveGame({
  profileId: pidPiso,
  slot: 1,
  state: pisoState("c2_inicio", { flags: ["cap2_started"] }),
  clientSeq: 1,
  label: "replay antigo",
});
check("v10.0.3: slot manual nunca é bloqueado", manualOld.staleIgnored === false);
// allowChapterRegression também autoriza.
const allowed = await api.saveGame({
  profileId: pidPiso,
  slot: 0,
  state: pisoState("c3_decisao"),
  clientSeq: 3000,
  allowChapterRegression: true,
});
check("v10.0.3: allowChapterRegression grava o autosave", allowed.staleIgnored === false);
// recordProgress nunca rebaixa o piso.
const pisoNeverDown = await api.recordProgress({
  profileId: pidPiso,
  codex: [],
  endings: [],
  achievements: [],
  places: [],
  visitedNodes: ["c1_inicio"],
});
check("v10.0.3: recordProgress nunca rebaixa o piso", pisoNeverDown.maxUnlockedChapter === 4);

// Dados 10.0.2 (sem piso/clientSeq): autosave no IV abre com piso 4.
const legacy1002 = await api.createProfile({ displayName: "Legado1002" });
store.set(
  `a-mare-que-sussurra:profile:${legacy1002.profileId}:progress`,
  JSON.stringify({
    codex: [],
    endings: ["fuga", "cidade-selada", "nome-apagado"],
    achievements: [],
    places: [],
    readNodes: [],
    visitedNodes: ["c4_inicio"],
    endingsMeta: {},
    rituals: [],
    platinumCeremonySeen: false,
    platinumUnlockedAt: null,
    seen: null,
    snapshots: [],
  }),
);
store.set(
  `a-mare-que-sussurra:profile:${legacy1002.profileId}:saves`,
  JSON.stringify([
    {
      ...state,
      nodeId: "c4_inicio",
      flags: ["cap4_started"],
      history: ["c3_final_apagado2", "c4_inicio"],
      slot: 0,
      label: null,
      updatedAt: new Date().toISOString(),
    },
  ]),
);
const legacy1002State = await api.getState({});
const lp1002 = legacy1002State.profiles.find((x) => x.id === legacy1002.profileId);
check(
  "v10.0.3: dados 10.0.2 sem piso/clientSeq abrem no capítulo IV",
  lp1002.maxUnlockedChapter === 4 &&
    lp1002.saves[0].nodeId === "c4_inicio" &&
    lp1002.saves[0].clientSeq === 0,
);
// O piso derivado é persistido (só para cima).
const persisted1002 = JSON.parse(
  store.get(`a-mare-que-sussurra:profile:${legacy1002.profileId}:progress`),
);
check("v10.0.3: piso derivado é persistido na leitura", persisted1002.maxUnlockedChapter === 4);

// Save 9.1 simulado parado no III (só sinais de save/histórico): piso 3.
const legacy91 = await api.createProfile({ displayName: "Legado91" });
store.set(
  `a-mare-que-sussurra:profile:${legacy91.profileId}:progress`,
  JSON.stringify({ codex: [], endings: ["fuga"], achievements: [], places: [] }),
);
store.set(
  `a-mare-que-sussurra:profile:${legacy91.profileId}:saves`,
  JSON.stringify([
    {
      ...state,
      nodeId: "c3_decisao",
      flags: ["cap3_started"],
      history: ["c2_inicio", "c3_decisao"],
      slot: 0,
      label: null,
      updatedAt: new Date().toISOString(),
    },
  ]),
);
const legacy91State = await api.getState({});
const lp91 = legacy91State.profiles.find((x) => x.id === legacy91.profileId);
check(
  "v10.0.3: save 9.1 parado no III deriva piso 3",
  lp91.maxUnlockedChapter === 3 && lp91.saves[0].nodeId === "c3_decisao",
);

// Bundle antigo (9.1) sem piso/clientSeq: importa derivando o piso.
const bundle91 = signBundle({
  format: "a-mare-que-sussurra/perfil",
  formatVersion: 1,
  gameVersion: "9.1",
  exportedAt: new Date().toISOString(),
  profile: {
    displayName: "Bundle91",
    difficulty: "mare",
    ngPlus: 0,
    createdAt: new Date().toISOString(),
  },
  progress: {
    codex: [],
    endings: ["fuga", "cidade-selada", "arquivista-dos-nomes"],
    achievements: [],
    places: [],
    readNodes: [],
    visitedNodes: ["c3_final_arquivista2"],
    endingsMeta: {},
    rituals: [],
    platinumCeremonySeen: false,
    platinumUnlockedAt: null,
    seen: null,
    snapshots: [],
  },
  saves: [
    {
      ...state,
      nodeId: "c3_final_arquivista2",
      flags: ["cap3_started"],
      history: ["c3_decisao", "c3_final_arquivista2"],
      slot: 0,
      label: null,
      updatedAt: new Date().toISOString(),
    },
  ],
  settings: { ...legacy91State.settings },
});
const imported91 = await api.importProfile({ bundle: bundle91, mode: "novo" });
const after91 = await api.getState({});
const dest91 = after91.profiles.find((x) => x.id === imported91.profileId);
check(
  "v10.0.3: bundle 9.1 sem piso/clientSeq importa com piso 4 derivado",
  dest91.maxUnlockedChapter === 4 &&
    dest91.saves[0].nodeId === "c3_final_arquivista2" &&
    dest91.saves[0].clientSeq === 0,
);

// resetProgress é a única forma de o piso voltar ao Capítulo I.
await api.resetProgress({ profileId: pidPiso });
const pisoReset = await api.getState({});
const pisoResetP = pisoReset.profiles.find((x) => x.id === pidPiso);
check("v10.0.3: resetProgress volta o piso ao Capítulo I", pisoResetP.maxUnlockedChapter === 1);

await api.deleteProfile({ profileId: pidPiso });
await api.deleteProfile({ profileId: legacy1002.profileId });
await api.deleteProfile({ profileId: legacy91.profileId });
await api.deleteProfile({ profileId: imported91.profileId });

// --- v10.0.5: final manda antes da marca; ng_plus não é retorno ---
const piso5 = await api.createProfile({ displayName: "Piso5", difficulty: "mare" });
const pid5 = piso5.profileId;
const state5 = (nodeId, extra = {}) => ({
  ...state,
  nodeId,
  flags: ["cap3_started"],
  history: ["c1_inicio", "c2_inicio", "c3_decisao", nodeId],
  items: ["lanterna", "amuleto", "sal_grosso"],
  locationLabel: "O Arquivo dos Nomes",
  ...extra,
});
await api.recordProgress({
  profileId: pid5,
  codex: [],
  endings: ["fuga", "cidade-selada"],
  achievements: [],
  places: [],
});
await api.saveGame({
  profileId: pid5,
  slot: 0,
  state: state5("c3_final_apagado2"),
  clientSeq: 100,
});
// ng_plus sozinho NÃO autoriza regressão (causa da recorrência).
const ngPlusTry = await api.saveGame({
  profileId: pid5,
  slot: 0,
  state: state5("c2_inicio", {
    flags: ["cap2_started", "ng_plus"],
    history: ["c2_inicio"],
  }),
  clientSeq: 200,
});
check("v10.0.5: flag ng_plus não autoriza voltar capítulo", ngPlusTry.staleIgnored === true);
// allowChapterRegression sozinho também não basta mais.
const allowOnly = await api.saveGame({
  profileId: pid5,
  slot: 0,
  state: state5("c2_inicio", { flags: ["cap2_started"], history: ["c2_inicio"] }),
  clientSeq: 201,
  allowChapterRegression: true,
});
check(
  "v10.0.5: allowChapterRegression sem marca escopada não autoriza",
  allowOnly.staleIgnored === true,
);
// Marca apontando para outro capítulo (vencida) não autoriza.
const wrongMark = await api.saveGame({
  profileId: pid5,
  slot: 0,
  state: state5("c2_inicio", {
    flags: ["cap2_started", "retorno_explicito_cap3"],
    history: ["c2_inicio"],
  }),
  clientSeq: 202,
});
check(
  "v10.0.5: marca de retorno de outro capítulo não autoriza",
  wrongMark.staleIgnored === true,
);
// Marca certa mas sequência não fresca (igual à gravada) não autoriza.
const staleMark = await api.saveGame({
  profileId: pid5,
  slot: 0,
  state: state5("c2_inicio", {
    flags: ["cap2_started", "retorno_explicito_cap2"],
    history: ["c2_inicio"],
  }),
  clientSeq: 100,
});
check(
  "v10.0.5: marca certa com sequência defasada não autoriza",
  staleMark.staleIgnored === true,
);
// Marca escopada ao capítulo atual + sequência fresca grava; piso fica 4.
const freshMark = await api.saveGame({
  profileId: pid5,
  slot: 0,
  state: state5("c2_inicio", {
    flags: ["cap2_started", "retorno_explicito_cap2"],
    history: ["c2_inicio"],
  }),
  clientSeq: 300,
});
check(
  "v10.0.5: retorno explícito escopado e fresco grava sem rebaixar o piso",
  freshMark.staleIgnored === false && freshMark.maxUnlockedChapter === 4,
);
// Piso por conquista de conclusão.
const achFloor = await api.recordProgress({
  profileId: pid5,
  codex: [],
  endings: [],
  achievements: ["final-cap5"],
  places: [],
});
check("v10.0.5: conquista final-cap5 deriva piso 6", achFloor.maxUnlockedChapter === 6);
// Piso por álbum (lugar do Capítulo IV) num perfil novo.
const albumProfile = await api.createProfile({ displayName: "Album5" });
const albumFloor = await api.recordProgress({
  profileId: albumProfile.profileId,
  codex: [],
  endings: [],
  achievements: [],
  places: ["vila-inundada"],
});
check("v10.0.5: lugar do álbum do Cap. IV deriva piso 4", albumFloor.maxUnlockedChapter === 4);
// Piso por flag de desfecho capN_<final> (lacuna legada).
const flagProfile = await api.createProfile({ displayName: "Flag5" });
const flagSave = await api.saveGame({
  profileId: flagProfile.profileId,
  slot: 1,
  state: state5("c2_inicio", { flags: ["cap3_nome-apagado"], history: ["c2_inicio"] }),
  clientSeq: 10,
  label: "legado",
});
check("v10.0.5: flag cap3_nome-apagado deriva piso 4", flagSave.maxUnlockedChapter === 4);
// Perfil preso no II após finalizar o III (lacuna no II, piso gravado 2)
// recupera o piso 4 ao abrir, sem rejogar nada.
const stuck = await api.createProfile({ displayName: "Preso5" });
store.set(
  `a-mare-que-sussurra:profile:${stuck.profileId}:progress`,
  JSON.stringify({
    codex: [],
    endings: ["fuga", "nome-apagado"],
    achievements: ["final-cap3"],
    places: [],
    readNodes: [],
    visitedNodes: [],
    endingsMeta: { "nome-apagado": new Date().toISOString() },
    rituals: [],
    platinumCeremonySeen: false,
    platinumUnlockedAt: null,
    seen: null,
    snapshots: [],
    maxUnlockedChapter: 2,
  }),
);
store.set(
  `a-mare-que-sussurra:profile:${stuck.profileId}:saves`,
  JSON.stringify([
    {
      ...state,
      nodeId: "c2_inicio",
      flags: ["cap2_started", "ng_plus"],
      history: ["c2_inicio"],
      slot: 0,
      label: null,
      clientSeq: 50,
      updatedAt: new Date().toISOString(),
    },
  ]),
);
const stuckState = await api.getState({});
const stuckP = stuckState.profiles.find((x) => x.id === stuck.profileId);
check(
  "v10.0.5: perfil preso no II com final do III recupera piso 4 ao abrir",
  stuckP.maxUnlockedChapter === 4,
);
await api.deleteProfile({ profileId: pid5 });
await api.deleteProfile({ profileId: albumProfile.profileId });
await api.deleteProfile({ profileId: flagProfile.profileId });
await api.deleteProfile({ profileId: stuck.profileId });

let missingError = "";
try {
  await api.selectProfile({ profileId: 99 });
} catch (e) {
  missingError = e.message;
}
check("perfil inexistente usa a mensagem original", missingError === "Este perfil de jogador não existe mais.");

console.log(failures === 0 ? "SMOKE OK" : `SMOKE FALHOU (${failures})`);
process.exit(failures === 0 ? 0 : 1);
