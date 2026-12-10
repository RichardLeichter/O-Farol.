/*
 * Teste de fumaça da engine — A Maré que Sussurra (versão pública)
 * Uso: node tests/smoke.js
 *
 * Simula partidas com escolhas pseudoaleatórias (semeadas) em todos os
 * capítulos e verifica: nenhum travamento, destinos válidos, finais
 * alcançáveis, sono/alucinações/rituais exercitados e o final especial
 * de 120h acordado. Sai com código != 0 se algo falhar.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const E = require('../assets/js/engine.js');

const root = path.join(__dirname, '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const catalog = read('data/catalog.json');
const chapters = [1, 2, 3, 4, 5, 6].map((n) => read(`data/chapter-${n}.json`));
const index = E.buildIndex(catalog, chapters);

let failures = 0;
function check(cond, msg) {
  if (!cond) { failures++; console.error('FALHA:', msg); }
}

// Contagens
const totalNodes = chapters.reduce((s, c) => s + c.nodes.length, 0);
check(totalNodes === 305, `total de cenas ${totalNodes} != 305`);
check(catalog.endings.length === 22, 'finais != 22');
check(catalog.places.length === 22, 'lugares != 22');
check(catalog.codex.length === 29, 'codex != 29');
check(catalog.achievements.length === 31, 'conquistas != 31');
check(catalog.rituals.length === 9, 'rituais != 9');
const assets = read('data/assets.json');
check(assets.images.length === 44, 'imagens inventariadas != 44');

// Destinos
for (const node of Object.values(index.nodes)) {
  const dests = [];
  if (node.next) dests.push(node.next);
  (node.choices || []).forEach((c) => dests.push(c.next));
  dests.forEach((d) => check(d === '__return__' || index.nodes[d], `destino quebrado ${node.id} -> ${d}`));
}

// Simulação aleatória por capítulo
function mulberry(seed) {
  return function () {
    seed = (seed + 0x6D2B79F5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const endingsReached = new Set();
let sleeps = 0, ritualsDone = 0, hallucinations = 0, dreamsOrEvents = 0;

for (let chapter = 1; chapter <= 6; chapter++) {
  let chapterEndings = 0;
  for (let trial = 0; trial < 60; trial++) {
    const profile = E.newProfile('Teste', ['historia', 'mare', 'abismo'][trial % 3]);
    profile.progress.unlockedChapter = 6;
    // simula progresso de capítulos anteriores (memórias variadas)
    if (trial % 2 === 0) { profile.progress.flags.mem_ajudou_silas = true; profile.progress.flags.cap1_guardiao = true; }
    if (trial % 3 === 0) { profile.progress.flags.mem_mentiu_odete = true; profile.progress.flags['cap2_cidade-selada'] = true; profile.progress.flags['cap3_nome-apagado'] = true; }
    const { run } = E.startChapter(index, profile, chapter, 1000 * chapter + trial);
    const rand = mulberry(777 * chapter + trial);
    let steps = 0;
    while (!run.ended && steps < 4000) {
      steps++;
      const node = index.nodes[run.nodeId];
      check(!!node, `nó inválido no capítulo ${chapter}`);
      if (!node) break;
      if (node.id.startsWith('alucinacao')) hallucinations++;
      if (node.id.startsWith('sonho') || node.id.startsWith('evento')) dreamsOrEvents++;
      // tenta rituais disponíveis de vez em quando
      if (rand() < 0.08) {
        const available = catalog.rituals.filter((r) => E.ritualStatus(index, profile, run, r).available);
        if (available.length) {
          E.performRitual(index, profile, run, available[Math.floor(rand() * available.length)].id);
          ritualsDone++;
          continue;
        }
      }
      if (node.choices) {
        const visible = E.visibleChoices(index, profile, run).filter((v) => v.available);
        check(visible.length > 0, `sem escolhas disponíveis em ${node.id} (cap ${chapter}, trial ${trial})`);
        if (!visible.length) break;
        // viés de exploração: prefere destinos ainda não visitados (prova que
        // os finais são alcançáveis jogando, sem loops infinitos de hub)
        let pick = visible[Math.floor(rand() * visible.length)];
        const unvisited = visible.filter((v) => !run.visitedNodes[v.choice.next]);
        if (unvisited.length && rand() < 0.85) pick = unvisited[Math.floor(rand() * unvisited.length)];
        const sleepPick = visible.find((v) => v.choice.sleep);
        if (sleepPick && run.fatigue > 55 && rand() < 0.7) { pick = sleepPick; sleeps++; }
        E.choose(index, profile, run, pick.index);
      } else if (node.next) {
        E.advance(index, profile, run);
      } else {
        check(false, `nó sem saída: ${node.id}`);
        break;
      }
    }
    check(steps < 4000, `capítulo ${chapter} trial ${trial} não terminou em 4000 passos`);
    if (run.ended) { endingsReached.add(run.ended); chapterEndings++; }
  }
  check(chapterEndings > 0, `nenhum final alcançado no capítulo ${chapter}`);
  console.log(`Capítulo ${chapter}: ${chapterEndings}/60 partidas terminaram em algum final`);
}

// Final especial de 120h: ficar de vigília repetidamente no capítulo 2
{
  const profile = E.newProfile('Vigia', 'mare');
  profile.progress.unlockedChapter = 6;
  const { run } = E.startChapter(index, profile, 2, 42);
  let guard = 0;
  while (!run.ended && guard < 6000) {
    guard++;
    const node = index.nodes[run.nodeId];
    if (!node) break;
    if (node.id.startsWith('alucinacao')) hallucinations++;
    if (node.choices) {
      const visible = E.visibleChoices(index, profile, run).filter((v) => v.available && !v.choice.sleep);
      // prefere a vigília de 3h quando existir
      const vigilia = visible.find((v) => v.choice.minutes >= 180);
      const pick = vigilia || visible[0];
      if (!pick) break;
      E.choose(index, profile, run, pick.index);
    } else if (node.next) E.advance(index, profile, run);
    else break;
  }
  check(run.ended === 'loucura-vigilia-120', `final de 120h não disparou (ended=${run.ended})`);
  if (run.ended === 'loucura-vigilia-120') endingsReached.add(run.ended);
  check(profile.progress.achievements.includes('cinco-dias-acordado'), 'conquista cinco-dias-acordado ausente');
  console.log('Final especial de 120h:', run.ended);
}

console.log('Finais alcançados na simulação:', [...endingsReached].sort().join(', '));
console.log(`Sonos: ${sleeps} · Rituais: ${ritualsDone} · Alucinações visitadas: ${hallucinations} · Sonhos/eventos: ${dreamsOrEvents}`);
check(sleeps > 0, 'nenhum sono exercitado');
check(ritualsDone > 0, 'nenhum ritual exercitado');
check(hallucinations > 0, 'nenhuma alucinação exercitada');
check(dreamsOrEvents > 0, 'nenhum sonho/evento de sono exercitado');

if (failures) { console.error(`\n${failures} falha(s)`); process.exit(1); }
console.log('\nSMOKE OK');
