/*
 * A Maré que Sussurra — motor do jogo (versão pública)
 * Criado por r_leichter
 *
 * Motor genérico e testável: interpreta os nós exportados do jogo
 * (data/chapter-*.json + data/catalog.json). Não usa DOM; a interface
 * (game.js) cuida de renderizar e persistir. Funciona no navegador
 * (global MareEngine) e em Node (module.exports) para os testes.
 *
 * Dificuldades (params vindos do catálogo exportado):
 *  - História: cansaço/dívida/alucinações mais lentos, recuperação melhor.
 *  - Maré: balanceamento oficial (padrão).
 *  - Abismo: dívida e alucinações mais rápidas, recuperação menor.
 * O final especial de loucura aos 120h contínuas acordado existe em todas.
 */
(function (global) {
  'use strict';

  var RETURN = '__return__';
  var CHAPTER_START_MINUTES = 17 * 60 + 10; // 17:10 do Dia 1 de cada capítulo
  var PERMANENT_FLAG_PREFIXES = ['mem_', 'cap1_', 'cap2_', 'cap3_', 'cap4_', 'cap5_', 'cap6_'];
  var ORIGIN_BY_SCENE = {
    farol: 'loucura_origem_farol', lente: 'loucura_origem_farol', mecanismo: 'loucura_origem_farol',
    cidade: 'loucura_origem_cidade', casa: 'loucura_origem_cidade', 'rua-final': 'loucura_origem_cidade',
    arquivo: 'loucura_origem_arquivo', nomes: 'loucura_origem_arquivo',
    pensao: 'loucura_origem_pensao'
  };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function isPermanentFlag(f) {
    return PERMANENT_FLAG_PREFIXES.some(function (p) { return f.indexOf(p) === 0; }) || /_started$/.test(f);
  }

  // RNG determinístico (mulberry32) guardado no estado: testes reproduzíveis.
  function rngNext(run) {
    run.seed = (run.seed + 0x6D2B79F5) >>> 0;
    var t = run.seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // Correções documentadas sobre os dados exportados (ver docs/ARQUITETURA.md):
  // três escolhas de "porta única" somem após a primeira visita (hideIfFlag),
  // mas o nó de destino é um entroncamento onde o jogador pode sair sem pegar
  // o progresso (ex.: pedir a chave em c3_indice). Sem a correção, sair pela
  // opção "voltar" trava o capítulo para sempre (soft-lock). Mantemos essas
  // escolhas revisíveis; reler/revisitar é inofensivo.
  var CORRECTIONS = [
    { node: 'c3_ines', next: 'c3_indice' },
    { node: 'c5_arquivo_nomes', next: 'c5_pagina_final' },
    { node: 'c6_anselmo', next: 'c6_capela' }
  ];

  function buildIndex(catalog, chapters) {
    var nodes = {};
    var chapterOfNode = {};
    chapters.forEach(function (ch) {
      ch.nodes.forEach(function (n) { nodes[n.id] = n; chapterOfNode[n.id] = ch.chapter.number; });
    });
    CORRECTIONS.forEach(function (fix) {
      var n = nodes[fix.node];
      if (!n || !n.choices) return;
      n.choices.forEach(function (c) { if (c.next === fix.next) delete c.hideIfFlag; });
    });
    var placesByNode = {};
    (catalog.places || []).forEach(function (p) {
      (p.nodeIds || []).forEach(function (id) {
        if (!placesByNode[id]) placesByNode[id] = [];
        placesByNode[id].push(p);
      });
    });
    var byId = function (list) { var m = {}; (list || []).forEach(function (x) { m[x.id] = x; }); return m; };
    return {
      catalog: catalog,
      chapters: chapters,
      nodes: nodes,
      chapterOfNode: chapterOfNode,
      placesByNode: placesByNode,
      clues: byId(catalog.clues),
      items: byId(catalog.items),
      codex: byId(catalog.codex),
      achievements: byId(catalog.achievements),
      rituals: byId(catalog.rituals),
      difficulties: byId(catalog.difficulties),
      endings: byId(catalog.endings.map(function (e) { return { id: e.endingId, chapter: e.chapter, nodeId: e.nodeId, title: e.title, subtitle: e.subtitle }; })),
      chaptersByNumber: byId(catalog.chapters.map(function (c) { return { id: c.number, meta: c }; }))
    };
  }

  function newProfile(name, difficultyId) {
    return {
      id: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36),
      name: name,
      difficulty: difficultyId || 'mare',
      createdAt: new Date().toISOString(),
      progress: {
        codex: [], achievements: [], places: [], endings: {}, chaptersCompleted: [],
        unlockedChapter: 1, ngPlus: 0, flags: {}, readNodes: {}
      },
      saves: { auto: null, slots: [null, null, null, null, null, null] }
    };
  }

  function difficultyParams(index, profile) {
    var d = index.difficulties[profile.difficulty] || index.difficulties.mare;
    return d.params;
  }

  function startChapter(index, profile, chapterNumber, seed) {
    var meta = index.chaptersByNumber[chapterNumber].meta;
    var flags = {};
    Object.keys(profile.progress.flags || {}).forEach(function (f) { flags[f] = true; });
    flags['cap' + chapterNumber + '_started'] = true;
    var run = {
      version: 1,
      chapter: chapterNumber,
      nodeId: null,
      absMinutes: CHAPTER_START_MINUTES,
      fatigue: 15,
      strain: 0,
      knowledge: 0,
      sleepDebt: 0,
      awakeMinutes: 0,
      lastSleepEndAbs: -100000,
      lastHallucinationAbs: -100000,
      coffee: { count: 0, lastAbs: -100000 },
      items: [],
      clues: [],
      flags: flags,
      reputation: { pescadores: 0, arquivo: 0, culto: 0 },
      history: [],
      visitedNodes: {},
      returnStack: [],
      ritualDayLog: {},
      ended: null,
      seed: (seed == null ? (Date.now() % 2147483647) : seed) >>> 0,
      startedAt: new Date().toISOString()
    };
    var events = enterNode(index, profile, run, meta.startNodeId, {});
    return { run: run, events: events };
  }

  function clockOf(run) {
    var day = Math.floor(run.absMinutes / 1440) + 1;
    var tod = ((run.absMinutes % 1440) + 1440) % 1440;
    var hour = Math.floor(tod / 60);
    var minute = tod % 60;
    var period = hour < 5 ? 'madrugada' : hour < 12 ? 'manhã' : hour < 18 ? 'tarde' : 'noite';
    // Maré: ciclo de ~12h25 (745 min)
    var tidePhase = (run.absMinutes % 745) / 745;
    var tide = tidePhase < 0.25 ? 'maré enchendo' : tidePhase < 0.5 ? 'maré alta' : tidePhase < 0.75 ? 'maré vazando' : 'maré baixa';
    var moonPhase = ((day - 1) % 8 + 8) % 8;
    var moons = ['lua nova', 'lua crescente', 'quarto crescente', 'lua gibosa', 'lua cheia', 'lua gibosa', 'quarto minguante', 'lua minguante'];
    return { day: day, hour: hour, minute: minute, period: period, tide: tide, moon: moons[moonPhase],
      label: String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0') };
  }

  function hallucinationLevel(index, profile, run) {
    var p = difficultyParams(index, profile);
    var hours = run.awakeMinutes / 60;
    var level = 0;
    (p.awakeHallucination || [24, 48, 72]).forEach(function (t) { if (hours >= t) level++; });
    if (run.strain >= 75 && level < 3) level++;
    return clamp(level, 0, 3);
  }

  function clarityOf(run) { return clamp(Math.round(100 - run.strain), 0, 100); }

  function applyEffects(index, profile, run, fx, events) {
    if (!fx) return;
    var p = difficultyParams(index, profile);
    if (fx.flag) run.flags[fx.flag] = true;
    (fx.flags || []).forEach(function (f) { run.flags[f] = true; });
    if (fx.item && run.items.indexOf(fx.item) < 0) { run.items.push(fx.item); events.push({ type: 'item', id: fx.item }); }
    (fx.items || []).forEach(function (it) { if (run.items.indexOf(it) < 0) { run.items.push(it); events.push({ type: 'item', id: it }); } });
    if (fx.removeItem) {
      var i = run.items.indexOf(fx.removeItem);
      if (i >= 0) { run.items.splice(i, 1); events.push({ type: 'itemLost', id: fx.removeItem }); }
    }
    if (fx.clue && run.clues.indexOf(fx.clue) < 0) {
      run.clues.push(fx.clue); events.push({ type: 'clue', id: fx.clue });
      unlockAchievement(index, profile, run, 'primeira-pista', events);
      if (run.clues.length >= 6) unlockAchievement(index, profile, run, 'colecionador', events);
    }
    if (fx.codex) unlockCodex(index, profile, run, fx.codex, events);
    if (fx.achievement) unlockAchievement(index, profile, run, fx.achievement, events);
    if (typeof fx.knowledge === 'number') run.knowledge = Math.max(0, run.knowledge + fx.knowledge);
    if (typeof fx.strain === 'number') {
      var s = fx.strain;
      if (s > 0) s = s * (p.hallucinationScore || 1);
      run.strain = clamp(run.strain + s, 0, 100);
    }
    if (typeof fx.fatigue === 'number') run.fatigue = clamp(run.fatigue + fx.fatigue, 0, 100);
    if (typeof fx.sleepDebt === 'number') run.sleepDebt = Math.max(0, run.sleepDebt + fx.sleepDebt * 0.25);
    if (fx.reputation && fx.reputation.faction) {
      run.reputation[fx.reputation.faction] = (run.reputation[fx.reputation.faction] || 0) + (fx.reputation.amount || 0);
      if (Math.abs(run.reputation[fx.reputation.faction]) >= 3) unlockAchievement(index, profile, run, 'reputacao', events);
    }
  }

  function unlockCodex(index, profile, run, id, events) {
    if (profile.progress.codex.indexOf(id) < 0) {
      profile.progress.codex.push(id);
      events.push({ type: 'codex', id: id });
      if (profile.progress.codex.length >= (index.catalog.codex || []).length) {
        unlockAchievement(index, profile, run, 'codex-completo', events);
      }
    }
  }

  function unlockAchievement(index, profile, run, id, events) {
    if (!index.achievements[id]) return;
    if (profile.progress.achievements.indexOf(id) < 0) {
      profile.progress.achievements.push(id);
      events.push({ type: 'achievement', id: id });
    }
  }

  function applyTime(index, profile, run, minutes, events) {
    if (!minutes || minutes <= 0) return;
    var p = difficultyParams(index, profile);
    var beforeDay = Math.floor(run.absMinutes / 1440);
    run.absMinutes += minutes;
    run.awakeMinutes += minutes;
    var hours = minutes / 60;
    run.fatigue = clamp(run.fatigue + hours * 3.2 * (p.fatigueRate || 1), 0, 100);
    if (run.awakeMinutes > 16 * 60) run.sleepDebt += hours * (p.debtRate || 1);
    if (run.awakeMinutes > 24 * 60) {
      run.strain = clamp(run.strain + hours * 1.1 * (p.lucidityDrain || 1) * (p.hallucinationScore || 1), 0, 100);
    }
    var afterDay = Math.floor(run.absMinutes / 1440);
    if (afterDay > beforeDay) unlockAchievement(index, profile, run, 'noite-inteira', events);
  }

  function checkCollapse(index, profile, run, events) {
    // A sequência do colapso (vigilia_colapso_* → final) não pode ser
    // interrompida por novos gatilhos de colapso.
    if (/^vigilia_colapso_/.test(run.nodeId) || run.nodeId === 'final_loucura_vigilia') return events;
    // 120h contínuas acordado: final especial de loucura (não desbloqueia capítulo).
    if (run.awakeMinutes >= 120 * 60 && !run.ended) {
      var node = index.nodes[run.nodeId];
      var origin = (node && ORIGIN_BY_SCENE[node.scene]) || 'loucura_origem_mar';
      run.flags[origin] = true;
      run.returnStack = [];
      events.push({ type: 'madness' });
      return enterNode(index, profile, run, 'vigilia_colapso_1', { skipCollapse: true }).concat(events);
    }
    if (run.strain >= 100 && !run.ended) {
      if (run.chapter === 1) {
        return enterNode(index, profile, run, 'final_loucura', { skipCollapse: true }).concat(events);
      }
      run.strain = 60;
      run.fatigue = clamp(run.fatigue + 15, 0, 100);
      run.awakeMinutes = Math.max(0, run.awakeMinutes - 360);
      run.returnStack.push(run.nodeId);
      events.push({ type: 'faint' });
      return enterNode(index, profile, run, 'desmaio', { skipCollapse: true }).concat(events);
    }
    if (run.fatigue >= 100 && !run.ended) {
      run.fatigue = 80;
      run.awakeMinutes = Math.max(0, run.awakeMinutes - 120);
      run.returnStack.push(run.nodeId);
      events.push({ type: 'microsleep' });
      return enterNode(index, profile, run, 'microssono', { skipCollapse: true }).concat(events);
    }
    return events;
  }

  function enterNode(index, profile, run, nodeId, opts) {
    opts = opts || {};
    var events = [];
    if (nodeId === RETURN) {
      var back = run.returnStack.pop();
      if (!back) return events;
      return enterNode(index, profile, run, back, { viaReturn: true });
    }
    var node = index.nodes[nodeId];
    if (!node) { events.push({ type: 'error', message: 'Nó desconhecido: ' + nodeId }); return events; }
    run.nodeId = nodeId;
    run.visitedNodes[nodeId] = (run.visitedNodes[nodeId] || 0) + 1;
    profile.progress.readNodes[nodeId] = true;
    (index.placesByNode[nodeId] || []).forEach(function (pl) {
      if (profile.progress.places.indexOf(pl.id) < 0) {
        profile.progress.places.push(pl.id);
        events.push({ type: 'place', id: pl.id });
        if (profile.progress.places.length >= (index.catalog.places || []).length) {
          unlockAchievement(index, profile, run, 'album-lugares', events);
        }
      }
    });
    if (!opts.viaReturn && node.onEnter) applyEffects(index, profile, run, node.onEnter, events);
    run.history.push({ nodeId: nodeId, at: run.absMinutes });
    if (run.history.length > 400) run.history.splice(0, run.history.length - 400);

    if (node.ending) {
      finishEnding(index, profile, run, node, events);
      return events;
    }
    if (!opts.skipCollapse) events = checkCollapse(index, profile, run, events);
    if (run.nodeId !== nodeId) return events; // colapso redirecionou

    // Alucinações progressivas: interlúdios com retorno ao nó atual.
    var isInterlude = (index.chapters[0].sharedInterludeNodeIds || []).indexOf(nodeId) >= 0;
    if (!isInterlude && !opts.viaReturn) {
      var level = hallucinationLevel(index, profile, run);
      var whispers = (index.catalog.hallucinations && index.catalog.hallucinations.whispers) || [];
      if (level >= 1 && whispers.length && rngNext(run) < 0.35) {
        events.push({ type: 'whisper', text: whispers[Math.floor(rngNext(run) * whispers.length)] });
      }
      if (level >= 2 && run.absMinutes - run.lastHallucinationAbs >= 360 && rngNext(run) < 0.5) {
        run.lastHallucinationAbs = run.absMinutes;
        run.returnStack.push(nodeId);
        var target = level >= 3 ? 'alucinacao_grave' : 'alucinacao_moderada';
        return enterNode(index, profile, run, target, { skipCollapse: true }).concat(events);
      }
    }
    return events;
  }

  function finishEnding(index, profile, run, node, events) {
    var ending = node.ending;
    run.ended = ending.id;
    var firstTime = !profile.progress.endings[ending.id];
    profile.progress.endings[ending.id] = new Date().toISOString();
    run.flags['cap' + run.chapter + '_' + ending.id] = true;
    // Memórias e resultados de capítulo persistem no perfil.
    Object.keys(run.flags).forEach(function (f) {
      if (isPermanentFlag(f)) profile.progress.flags[f] = true;
    });
    var special = ending.id === 'loucura-vigilia-120';
    if (!special) {
      if (profile.progress.chaptersCompleted.indexOf(run.chapter) < 0) {
        profile.progress.chaptersCompleted.push(run.chapter);
      }
      profile.progress.unlockedChapter = Math.max(profile.progress.unlockedChapter, Math.min(6, run.chapter + 1));
    }
    unlockAchievement(index, profile, run, 'primeiro-final', events);
    unlockAchievement(index, profile, run, 'final-cap' + run.chapter, events);
    var chapterEndings = (index.catalog.endings || []).filter(function (e) { return e.chapter === run.chapter; });
    var gotAll = chapterEndings.every(function (e) { return profile.progress.endings[e.endingId]; });
    if (gotAll) unlockAchievement(index, profile, run, 'todos-finais-cap' + run.chapter, events);
    if (Object.keys(profile.progress.endings).length >= (index.catalog.endings || []).length) {
      unlockAchievement(index, profile, run, 'todos-finais', events);
    }
    events.push({ type: 'ending', id: ending.id, title: ending.title, subtitle: ending.subtitle, firstTime: firstTime, special: special });
  }

  function requirementReason(index, profile, run, choice) {
    if (choice.hideIfFlag && run.flags[choice.hideIfFlag]) return { hidden: true };
    if (choice.requiresItem && run.items.indexOf(choice.requiresItem) < 0) {
      var it = index.items[choice.requiresItem];
      return { reason: 'Requer: ' + (it ? it.name : choice.requiresItem) };
    }
    if (choice.requiresClue && run.clues.indexOf(choice.requiresClue) < 0) {
      var cl = index.clues[choice.requiresClue];
      return { reason: 'Requer a pista: ' + (cl ? cl.name : choice.requiresClue) };
    }
    if (choice.requiresFlag && !run.flags[choice.requiresFlag]) return { reason: 'Ainda não é possível.' };
    if (typeof choice.requiresKnowledge === 'number' && run.knowledge < choice.requiresKnowledge) {
      return { reason: 'Requer conhecimento ' + choice.requiresKnowledge + ' (atual: ' + run.knowledge + ')' };
    }
    if (choice.requiresReputation) {
      var cur = run.reputation[choice.requiresReputation.faction] || 0;
      if (cur < (choice.requiresReputation.min || 0)) return { reason: 'Sua reputação aqui ainda não basta.' };
    }
    if (choice.requiresHour) {
      var h = clockOf(run).hour;
      var from = choice.requiresHour.from, to = choice.requiresHour.to;
      var inside = from <= to ? (h >= from && h < to) : (h >= from || h < to);
      if (!inside) return { reason: choice.requiresHour.reason || 'Não é a hora.' };
    }
    if (choice.sleep) {
      var gate = sleepGate(index, profile, run);
      if (gate) return { reason: gate };
    }
    return null;
  }

  function sleepGate(index, profile, run) {
    var p = difficultyParams(index, profile);
    var tiredEnough = run.fatigue >= 30 * (p.sleepReqScale || 1) || run.awakeMinutes >= 8 * 60;
    if (!tiredEnough) return 'Você ainda não está cansado o bastante para dormir.';
    var cooldown = 240 * (p.cooldownScale || 1);
    if (run.absMinutes - run.lastSleepEndAbs < cooldown && run.fatigue < 85) {
      return 'Você acabou de acordar; o corpo ainda não aceita outro sono.';
    }
    return null;
  }

  function visibleChoices(index, profile, run) {
    var node = index.nodes[run.nodeId];
    if (!node || !node.choices) return [];
    var out = [];
    node.choices.forEach(function (choice, i) {
      var r = requirementReason(index, profile, run, choice);
      if (r && r.hidden) return;
      out.push({ index: i, choice: choice, available: !r, reason: r ? r.reason : null });
    });
    return out;
  }

  function doSleep(index, profile, run, choice, events) {
    var p = difficultyParams(index, profile);
    var sleep = choice.sleep;
    var qualityFactor = sleep.quality === 'seguro' ? 1 : sleep.quality === 'improvisado' ? 0.7 : 0.45;
    var minutes = choice.minutes || sleep.hours * 60;
    run.absMinutes += minutes;
    run.fatigue = clamp(run.fatigue - sleep.hours * 11 * (p.recovery || 1) * qualityFactor, 0, 100);
    run.sleepDebt = Math.max(0, run.sleepDebt - sleep.hours * (p.recovery || 1) * qualityFactor * 0.9);
    run.strain = clamp(run.strain - sleep.hours * 2 * qualityFactor, 0, 100);
    run.awakeMinutes = 0;
    run.coffee = { count: 0, lastAbs: -100000 };
    run.lastSleepEndAbs = run.absMinutes;
    if (sleep.quality === 'perigoso') unlockAchievement(index, profile, run, 'sono-perigoso', events);
    if (sleep.quality !== 'seguro') run.flags.mem_dormiu_rua = true;
    events.push({ type: 'slept', hours: sleep.hours, quality: sleep.quality, place: sleep.place });

    var wakeNode = choice.next;
    if (sleep.quality === 'seguro') {
      var dreams = index.catalog.dreamNodeIds || [];
      if (dreams.length && rngNext(run) < 0.45) {
        run.returnStack.push(wakeNode);
        return enterNode(index, profile, run, dreams[Math.floor(rngNext(run) * dreams.length)], {});
      }
      return enterNode(index, profile, run, wakeNode, {});
    }
    var chance = (sleep.quality === 'improvisado' ? 0.35 : 0.55) * (p.eventChance || 1);
    if (rngNext(run) < chance) {
      var candidates = (index.catalog.sleepEvents || []).filter(function (e) {
        if ((e.qualities || []).indexOf(sleep.quality) < 0) return false;
        if (e.requiresItem && run.items.indexOf(e.requiresItem) < 0) return false;
        return true;
      });
      if (candidates.length) {
        var total = candidates.reduce(function (s, e) { return s + (e.weight || 1); }, 0);
        var roll = rngNext(run) * total;
        var picked = candidates[0];
        for (var i = 0; i < candidates.length; i++) { roll -= (candidates[i].weight || 1); if (roll <= 0) { picked = candidates[i]; break; } }
        run.returnStack.push(wakeNode);
        events.push({ type: 'sleepEvent', id: picked.id });
        return enterNode(index, profile, run, picked.nodeId, {});
      }
    }
    return enterNode(index, profile, run, wakeNode, {});
  }

  function choose(index, profile, run, choiceIndex) {
    var node = index.nodes[run.nodeId];
    var events = [];
    if (!node || !node.choices || !node.choices[choiceIndex]) return events;
    var choice = node.choices[choiceIndex];
    var r = requirementReason(index, profile, run, choice);
    if (r) { events.push({ type: 'blocked', reason: r.reason || 'Indisponível.' }); return events; }
    if (choice.effects) applyEffects(index, profile, run, choice.effects, events);
    if (choice.sleep) {
      return doSleep(index, profile, run, choice, events).concat(events);
    }
    applyTime(index, profile, run, choice.minutes || 0, events);
    return enterNode(index, profile, run, choice.next, {}).concat(events);
  }

  function advance(index, profile, run) {
    var node = index.nodes[run.nodeId];
    var events = [];
    if (!node || node.choices || !node.next) return events;
    applyTime(index, profile, run, node.minutes || 0, events);
    return enterNode(index, profile, run, node.next, {}).concat(events);
  }

  function ritualStatus(index, profile, run, ritual) {
    var missing = (ritual.requiresItems || []).filter(function (it) { return run.items.indexOf(it) < 0; });
    if (missing.length) return { available: false, reason: 'Requer: ' + missing.map(function (m) { return index.items[m] ? index.items[m].name : m; }).join(', ') };
    if (ritual.requiresClue && run.clues.indexOf(ritual.requiresClue) < 0) {
      return { available: false, reason: 'Requer a pista: ' + (index.clues[ritual.requiresClue] ? index.clues[ritual.requiresClue].name : ritual.requiresClue) };
    }
    if (ritual.nightOnly) {
      var h = clockOf(run).hour;
      if (!(h >= 22 || h < 5)) return { available: false, reason: 'Só à noite (22h–5h).' };
    }
    if (ritual.repeat === 'dia' && run.ritualDayLog[ritual.id] === clockOf(run).day) {
      return { available: false, reason: 'Já feito hoje.' };
    }
    if (ritual.repeat === 'uma-vez' && ritual.onceFlag && run.flags[ritual.onceFlag]) {
      return { available: false, reason: 'Já realizado.' };
    }
    if (ritual.id === 'cafe-forte') {
      if (run.coffee.count >= 3) return { available: false, reason: 'Três cafés nesta vigília já bastam.' };
      if (run.absMinutes - run.coffee.lastAbs < 240) return { available: false, reason: 'Espere 4h entre doses.' };
    }
    return { available: true };
  }

  function performRitual(index, profile, run, ritualId) {
    var events = [];
    var ritual = index.rituals[ritualId];
    if (!ritual) return events;
    var st = ritualStatus(index, profile, run, ritual);
    if (!st.available) { events.push({ type: 'blocked', reason: st.reason }); return events; }
    var p = difficultyParams(index, profile);
    (ritual.consumesItems || []).forEach(function (it) {
      var i = run.items.indexOf(it);
      if (i >= 0) run.items.splice(i, 1);
    });
    var fx = JSON.parse(JSON.stringify(ritual.effects || {}));
    if (ritual.id === 'cafe-forte') {
      var diminishing = [1, 0.7, 0.45][Math.min(run.coffee.count, 2)];
      if (typeof fx.fatigue === 'number') fx.fatigue = fx.fatigue * (p.coffeeRelief || 1) * diminishing;
      run.sleepDebt += 1.5 * (p.coffeeDebt || 1);
      run.coffee.count += 1;
      run.coffee.lastAbs = run.absMinutes;
    }
    if (ritual.id === 'selo-menor' && typeof fx.strain === 'number') {
      fx.strain = fx.strain * (p.ritualRestore || 1) * (run.awakeMinutes > 48 * 60 ? 0.5 : 1);
    }
    applyEffects(index, profile, run, fx, events);
    run.ritualDayLog[ritual.id] = clockOf(run).day;
    applyTime(index, profile, run, ritual.minutes || 0, events);
    run.returnStack.push(run.nodeId);
    events.push({ type: 'ritual', id: ritual.id });
    return enterNode(index, profile, run, ritual.nodeId, { skipCollapse: true }).concat(events);
  }

  function nodeText(profile, run, node) {
    var text = node.text || '';
    var speaker = node.speaker || null;
    if (node.variants) {
      for (var i = 0; i < node.variants.length; i++) {
        if (run.flags[node.variants[i].flag]) {
          text = node.variants[i].text;
          if (node.variants[i].speaker) speaker = node.variants[i].speaker;
          break;
        }
      }
    }
    return { text: text.split('{nome}').join(profile.name), speaker: speaker };
  }

  function formatMinutes(min) {
    if (!min) return 'sem custo';
    if (min < 60) return min + ' min';
    var h = Math.floor(min / 60), m = min % 60;
    return m ? h + 'h' + String(m).padStart(2, '0') : h + 'h';
  }

  var api = {
    RETURN: RETURN,
    buildIndex: buildIndex,
    newProfile: newProfile,
    startChapter: startChapter,
    clockOf: clockOf,
    hallucinationLevel: hallucinationLevel,
    clarityOf: clarityOf,
    visibleChoices: visibleChoices,
    choose: choose,
    advance: advance,
    ritualStatus: ritualStatus,
    performRitual: performRitual,
    nodeText: nodeText,
    formatMinutes: formatMinutes,
    difficultyParams: difficultyParams,
    sleepGate: sleepGate,
    unlockAchievement: unlockAchievement
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.MareEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
