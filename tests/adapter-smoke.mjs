// Teste de fumaça do adaptador localStorage (client/src/api.ts compilado).
// Uso: node tests/adapter-smoke.mjs <caminho-do-api.js-compilado>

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

const progress2 = await api.recordProgress({
  profileId: 1,
  codex: ["farol", "lente"],
  endings: ["final1"],
  achievements: [],
  places: [],
});
check("recordProgress sem duplicatas e data preservada", progress2.codex.length === 2 && progress2.endingsMeta.final1 === progress.endingsMeta.final1);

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

// Teto de finais da 9.0: 23 aceitos (inclui o final do Capítulo VII), 24 recusados.
const pCap = await api.createProfile({ displayName: "Teto", difficulty: "historia" });
const endings23 = Array.from({ length: 22 }, (_, i) => `final-${i + 1}`).concat("mare-baixa");
const prog23 = await api.recordProgress({
  profileId: pCap.profileId,
  codex: [],
  endings: endings23,
  achievements: [],
  places: [],
});
check(
  "v9.0: 23 finais aceitos, incluindo mare-baixa (Cap. VII)",
  prog23.endings.length === 23 && prog23.endings.includes("mare-baixa"),
);
let capError = false;
try {
  await api.recordProgress({
    profileId: pCap.profileId,
    codex: [],
    endings: endings23.concat("final-extra"),
    achievements: [],
    places: [],
  });
} catch {
  capError = true;
}
check("v9.0: 24 finais são recusados pelo teto", capError);
await api.deleteProfile({ profileId: pCap.profileId });

// Save antigo (8.0.2): progresso gravado sem campos novos abre com defaults.
store.set(
  `a-mare-que-sussurra:profile:${pid90}:progress`,
  JSON.stringify({ codex: ["farol"], endings: ["final1"], achievements: [], places: [] }),
);
const legacy = await api.getState({});
const lp = legacy.profiles.find((x) => x.id === pid90);
check(
  "v9.0: progresso antigo sem campos novos abre com defaults",
  lp.codex.includes("farol") &&
    Array.isArray(lp.readNodes) &&
    Array.isArray(lp.visitedNodes) &&
    typeof lp.endingsMeta === "object",
);
const legacyMerge = await api.recordProgress({
  profileId: pid90,
  codex: ["diario-pagina-3"],
  endings: [],
  achievements: [],
  places: [],
});
check(
  "v9.0: merge sobre progresso antigo preserva e acrescenta",
  legacyMerge.codex.includes("farol") && legacyMerge.codex.includes("diario-pagina-3"),
);
await api.deleteProfile({ profileId: pid90 });

let missingError = "";
try {
  await api.selectProfile({ profileId: 99 });
} catch (e) {
  missingError = e.message;
}
check("perfil inexistente usa a mensagem original", missingError === "Este perfil de jogador não existe mais.");

console.log(failures === 0 ? "SMOKE OK" : `SMOKE FALHOU (${failures})`);
process.exit(failures === 0 ? 0 : 1);
