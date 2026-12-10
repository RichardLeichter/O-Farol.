/*
 * A Maré que Sussurra — interface da versão pública
 * Criado por r_leichter
 *
 * Carrega os dados exportados do jogo completo (data/*.json), usa o motor
 * genérico (engine.js) e guarda perfis/saves/progresso em localStorage
 * (neste navegador, neste aparelho — sem contas nem nuvem nesta versão).
 */
(function () {
  'use strict';

  var E = window.MareEngine;
  var STORAGE_KEY = 'mare-que-sussurra-publica-v1';
  var MAX_PROFILES = 8;

  var OBJECTIVES = {
    1: 'Chegue a Porto Cinzento, entenda o que aconteceu com Tobias e decida o destino da luz do farol — antes que a maré decida por você.',
    2: 'A cidade submersa apareceu no fundo exposto. Explore as ruas, ouça a vila e decida: fechar a rua, vigiar a cidade ou chamar pelo sino.',
    3: 'Seu nome entrou no Arquivo dos Nomes, com data e hora. Prepare-se antes das 3h33 e escolha o destino do seu nome.',
    4: 'A maré subiu e não baixou. Ancore o mar nas correntes, atravesse de barco ou fique como âncora — escolha acordado.',
    5: 'O mar parou como vidro e os relógios voltaram às 3h33. Reúna as quatro âncoras e pague o preço da última noite: sono, tinta ou voz.',
    6: 'A última noite: o céu de olhos, o sino que conta até quatro e a verdade sobre Tobias. Faça a última escolha da história.'
  };

  var state = {
    index: null,
    store: null,      // { profiles, activeProfileId, settings }
    profile: null,
    run: null,
    screen: 'menu',
    panelReturn: 'menu',
    auto: false,
    autoTimer: null
  };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ---------- persistência ----------
  function defaultStore() {
    return {
      profiles: [],
      activeProfileId: null,
      settings: {
        fontScale: 1,
        autoDelayMs: 3500,
        sound: { enabled: false, muted: false, master: 70, ambient: 70, effects: 60 }
      }
    };
  }

  function loadStore() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.profiles)) return Object.assign(defaultStore(), parsed);
      }
    } catch (e) { /* armazenamento indisponível: segue em memória */ }
    return defaultStore();
  }

  function saveStore() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.store)); } catch (e) { /* sem espaço */ }
  }

  function activeProfile() {
    return state.store.profiles.find(function (p) { return p.id === state.store.activeProfileId; }) || null;
  }

  function persistRun() {
    if (!state.profile || !state.run) return;
    state.profile.saves.auto = {
      savedAt: new Date().toISOString(),
      chapter: state.run.chapter,
      nodeId: state.run.nodeId,
      run: JSON.parse(JSON.stringify(state.run))
    };
    saveStore();
    $('save-note').textContent = 'Progresso salvo neste aparelho.';
  }

  // ---------- dados ----------
  function fetchJson(path) {
    return fetch(path).then(function (r) {
      if (!r.ok) throw new Error(path + ' → HTTP ' + r.status);
      return r.json();
    });
  }

  function sceneImage(sceneKey) {
    if (sceneKey === 'hero') return 'assets/img/menu-hero.svg';
    return 'assets/img/cena-' + sceneKey + '.svg';
  }

  var SPEAKER_SLUGS = [
    ['Silas', 'silas'], ['Odete', 'odete'], ['Inês', 'ines'],
    ['Marta', 'marta'], ['Anselmo', 'anselmo'], ['Lívia', 'livia']
  ];

  function portraitFor(speaker) {
    if (!speaker) return null;
    for (var i = 0; i < SPEAKER_SLUGS.length; i++) {
      if (speaker.indexOf(SPEAKER_SLUGS[i][0]) >= 0) {
        var level = E.hallucinationLevel(state.index, state.profile, state.run);
        var expr = level >= 2 ? 'estranha' : (level >= 1 || state.run.strain >= 50) ? 'tensa' : 'neutra';
        return { src: 'assets/img/retrato-' + SPEAKER_SLUGS[i][1] + '-' + expr + '.svg', alt: 'Retrato em nanquim de ' + speaker };
      }
    }
    return null;
  }

  // ---------- telas ----------
  function show(screen) {
    state.screen = screen;
    $('screen-menu').hidden = screen !== 'menu';
    $('screen-game').hidden = screen !== 'game';
    $('screen-panel').hidden = screen !== 'panel';
    if (screen === 'menu') { stopAuto(); renderMenu(); }
    window.scrollTo({ top: 0 });
  }

  function renderMenu() {
    var p = state.profile;
    var welcome = $('welcome');
    if (p) {
      welcome.hidden = false;
      var endings = Object.keys(p.progress.endings).length;
      welcome.textContent = 'Olá, ' + p.name + '. A maré lembra de você: ' + endings + ' de 22 finais, ' +
        p.progress.places.length + ' de 22 lugares, ' + p.progress.achievements.length + ' conquistas.';
    } else {
      welcome.hidden = true;
    }
    var hasSave = !!(p && p.saves.auto);
    $('btn-continue').disabled = !hasSave;
    $('btn-continue').textContent = hasSave ? 'Continuar' : 'Continuar (sem save)';
    $('menu-note').textContent = p ? '' : 'Crie um jogador para começar — cada jogador tem saves, Codex e finais próprios.';
    if (window.MareSoundscape) window.MareSoundscape.setScene('hero', 0, false);
  }

  // ---------- jogo ----------
  function startChapter(chapterNumber) {
    if (!state.profile) { openProfiles(); return; }
    if (chapterNumber > state.profile.progress.unlockedChapter) return;
    var started = E.startChapter(state.index, state.profile, chapterNumber);
    state.run = started.run;
    show('game');
    handleEvents(started.events);
    renderGame();
    persistRun();
  }

  function continueGame() {
    var p = state.profile;
    if (!p || !p.saves.auto) return;
    state.run = JSON.parse(JSON.stringify(p.saves.auto.run));
    show('game');
    renderGame();
    notice('Save carregado. A maré continua de onde parou.');
  }

  function handleEvents(events) {
    var notes = [];
    var whisper = null;
    (events || []).forEach(function (ev) {
      if (ev.type === 'clue') notes.push('Pista: ' + nameOf(state.index.clues, ev.id));
      else if (ev.type === 'item') notes.push('Item: ' + nameOf(state.index.items, ev.id));
      else if (ev.type === 'itemLost') notes.push('Você perdeu: ' + nameOf(state.index.items, ev.id));
      else if (ev.type === 'codex') notes.push('Codex: ' + (state.index.codex[ev.id] ? state.index.codex[ev.id].title : ev.id));
      else if (ev.type === 'achievement') notes.push('Conquista: ' + (state.index.achievements[ev.id] ? state.index.achievements[ev.id].title : ev.id));
      else if (ev.type === 'place') notes.push('Lugar no álbum: ' + placeName(ev.id));
      else if (ev.type === 'slept') notes.push('Você dormiu ' + ev.hours + 'h em ' + ev.place + '.');
      else if (ev.type === 'sleepEvent') notes.push('Algo aconteceu durante o sono…');
      else if (ev.type === 'ritual') notes.push('Ritual realizado: ' + (state.index.rituals[ev.id] ? state.index.rituals[ev.id].name : ev.id));
      else if (ev.type === 'faint') notes.push('Sua clareza se apagou por um instante.');
      else if (ev.type === 'microsleep') notes.push('Um microssono roubou alguns minutos.');
      else if (ev.type === 'whisper') whisper = ev.text;
      else if (ev.type === 'blocked') notes.push(ev.reason);
    });
    var w = $('whisper');
    if (whisper) {
      w.hidden = false;
      w.textContent = '“' + whisper.split('{nome}').join(state.profile.name) + '”';
    } else {
      w.hidden = true;
    }
    if (notes.length) notice(notes.join(' · '));
  }

  function nameOf(map, id) { return map[id] ? (map[id].name || map[id].title || id) : id; }
  function placeName(id) {
    var pl = (state.index.catalog.places || []).find(function (x) { return x.id === id; });
    return pl ? pl.name : id;
  }

  var noticeTimer = null;
  function notice(text) {
    var n = $('notice');
    n.hidden = false;
    n.textContent = text;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(function () { n.hidden = true; }, 6500);
  }

  function renderGame() {
    var run = state.run, profile = state.profile;
    if (!run) return;
    var node = state.index.nodes[run.nodeId];
    var clock = E.clockOf(run);
    $('clock-digital').textContent = clock.label;
    $('clock-day').textContent = 'Dia ' + clock.day + ' · ' + clock.period;
    $('clock-tide').textContent = clock.tide;
    $('clock-moon').textContent = clock.moon;
    $('hand-hour').setAttribute('transform', 'rotate(' + ((clock.hour % 12) * 30 + clock.minute * 0.5) + ' 50 50)');
    $('hand-minute').setAttribute('transform', 'rotate(' + (clock.minute * 6) + ' 50 50)');

    var clarity = E.clarityOf(run);
    $('clarity-bar').style.width = clarity + '%';
    $('clarity-value').textContent = clarity;
    $('clarity-wrap').setAttribute('aria-valuenow', clarity);
    var fatigue = Math.round(run.fatigue);
    $('tired-bar').style.width = fatigue + '%';
    $('tired-value').textContent = fatigue;
    $('tired-wrap').setAttribute('aria-valuenow', fatigue);
    var level = E.hallucinationLevel(state.index, profile, run);
    var labels = (state.index.catalog.hallucinations || {}).labels || [];
    $('hud-awake').textContent = 'Acordado há ' + Math.floor(run.awakeMinutes / 60) + 'h · ' + (labels[level] || '');
    $('hud-knowledge').textContent = 'Conhecimento ' + run.knowledge + ' · Dívida de sono ' + run.sleepDebt.toFixed(1) + 'h';
    $('hud-place').textContent = node.location || '';

    var art = $('scene-art');
    art.src = sceneImage(node.scene);
    art.alt = 'Ilustração em nanquim: ' + (node.location || node.scene);

    var rendered = E.nodeText(profile, run, node);
    var portrait = portraitFor(rendered.speaker);
    var pimg = $('portrait');
    if (portrait) { pimg.src = portrait.src; pimg.alt = portrait.alt; pimg.hidden = false; }
    else pimg.hidden = true;

    $('scene-speaker').textContent = rendered.speaker || 'Narrador';
    $('scene-text').textContent = rendered.text;

    var chips = [];
    run.items.forEach(function (id) { chips.push('<span class="chip">Item · <strong>' + esc(nameOf(state.index.items, id)) + '</strong></span>'); });
    run.clues.forEach(function (id) { chips.push('<span class="chip">Pista · <strong>' + esc(nameOf(state.index.clues, id)) + '</strong></span>'); });
    $('scene-chips').innerHTML = chips.join('');

    var choicesBox = $('choices');
    choicesBox.innerHTML = '';
    var endingBox = $('ending-box');
    if (node.ending) {
      endingBox.hidden = false;
      $('ending-title').textContent = node.ending.title;
      $('ending-subtitle').textContent = node.ending.subtitle;
      var special = node.ending.id === 'loucura-vigilia-120';
      var nextBtn = $('btn-next-chapter');
      nextBtn.hidden = special || run.chapter >= 6;
      nextBtn.textContent = 'Próximo capítulo';
      $('btn-ngplus').hidden = !(run.chapter === 6 && !special);
      choicesBox.hidden = true;
    } else {
      endingBox.hidden = true;
      choicesBox.hidden = false;
      if (node.choices) {
        E.visibleChoices(state.index, profile, run).forEach(function (vc) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'btn choice' + (vc.choice.sleep ? ' choice-sleep' : '');
          b.disabled = !vc.available;
          var html = '<span class="choice-main"><span>' + esc(vc.choice.label) + '</span>' +
            '<span class="choice-time">' + esc(E.formatMinutes(vc.choice.minutes)) + '</span></span>';
          if (vc.choice.hint) html += '<span class="choice-hint">' + esc(vc.choice.hint) + '</span>';
          if (!vc.available && vc.reason) html += '<span class="choice-reason">' + esc(vc.reason) + '</span>';
          b.innerHTML = html;
          b.addEventListener('click', function () {
            var events = E.choose(state.index, profile, run, vc.index);
            afterAction(events);
          });
          choicesBox.appendChild(b);
        });
      } else if (node.next) {
        var b2 = document.createElement('button');
        b2.type = 'button';
        b2.className = 'btn choice';
        b2.innerHTML = '<span class="choice-main"><span>Continuar</span><span class="choice-time">' +
          esc(E.formatMinutes(node.minutes)) + '</span></span>';
        b2.addEventListener('click', function () {
          afterAction(E.advance(state.index, profile, run));
        });
        choicesBox.appendChild(b2);
      }
    }

    if (window.MareSoundscape) window.MareSoundscape.setScene(node.scene, level, true);
    scheduleAuto();
  }

  function afterAction(events) {
    handleEvents(events);
    renderGame();
    persistRun();
  }

  // ---------- QoL: automático e pular lidos ----------
  function scheduleAuto() {
    clearTimeout(state.autoTimer);
    if (!state.auto || state.screen !== 'game') return;
    var node = state.index.nodes[state.run.nodeId];
    if (!node || node.choices || node.ending) return; // pausa nas escolhas e finais
    state.autoTimer = setTimeout(function () {
      afterAction(E.advance(state.index, state.profile, state.run));
    }, state.store.settings.autoDelayMs || 3500);
  }

  function stopAuto() {
    state.auto = false;
    clearTimeout(state.autoTimer);
    var b = $('btn-auto');
    if (b) b.setAttribute('aria-pressed', 'false');
  }

  function skipRead() {
    var steps = 0;
    var allEvents = [];
    while (steps < 250) {
      var node = state.index.nodes[state.run.nodeId];
      if (!node || node.choices || node.ending || !node.next) break;
      if (!state.profile.progress.readNodes[node.id]) break;
      allEvents = E.advance(state.index, state.profile, state.run).concat(allEvents);
      steps++;
    }
    if (steps === 0) notice('Nada já lido para pular daqui.');
    afterAction(allEvents);
  }

  // ---------- painéis ----------
  function openPanel(title, html, returnTo) {
    state.panelReturn = returnTo || state.screen;
    $('panel-title').textContent = title;
    $('panel-body').innerHTML = html;
    show('panel');
  }

  function progressLine() {
    var p = state.profile;
    if (!p) return '<p class="progress-line">Nenhum jogador selecionado.</p>';
    return '<p class="progress-line">Jogador: <strong>' + esc(p.name) + '</strong> · Finais: <strong>' +
      Object.keys(p.progress.endings).length + '/22</strong> · Lugares: <strong>' + p.progress.places.length +
      '/22</strong> · Codex: <strong>' + p.progress.codex.length + '/29</strong> · Conquistas: <strong>' +
      p.progress.achievements.length + '/31</strong></p>';
  }

  function openChapters() {
    var p = state.profile;
    if (!p) { openProfiles(); return; }
    var html = progressLine();
    state.index.catalog.chapters.forEach(function (ch) {
      var unlocked = ch.number <= p.progress.unlockedChapter;
      var done = p.progress.chaptersCompleted.indexOf(ch.number) >= 0;
      if (!unlocked) {
        html += '<div class="card locked"><h3>Capítulo bloqueado</h3>' +
          '<p>Conclua o capítulo anterior para abrir esta porta. Sem título, sem spoiler — como a maré prefere.</p></div>';
      } else {
        html += '<div class="card"><h3>' + esc(ch.numeral) + ' — ' + esc(ch.title) + (done ? ' ✓' : '') + '</h3>' +
          '<p>' + esc(ch.description) + '</p>' +
          '<p class="meta">' + ch.endingIds.length + ' finais neste capítulo</p>' +
          '<div class="row"><button type="button" class="btn btn-small" data-chapter="' + ch.number + '">' +
          (done ? 'Jogar de novo' : 'Começar') + '</button></div></div>';
      }
    });
    openPanel('Capítulos', html, 'menu');
    document.querySelectorAll('[data-chapter]').forEach(function (b) {
      b.addEventListener('click', function () { startChapter(parseInt(b.getAttribute('data-chapter'), 10)); });
    });
  }

  function openProfiles() {
    var html = '<p class="progress-line">Até ' + MAX_PROFILES + ' jogadores neste aparelho. Cada um tem saves, Codex, álbum, conquistas e finais próprios. Os perfis são locais a este navegador (não é login).</p>';
    state.store.profiles.forEach(function (p) {
      var active = state.profile && p.id === state.profile.id;
      var diff = state.index.difficulties[p.difficulty];
      html += '<div class="card' + (active ? ' active-profile' : '') + '"><h3>' + esc(p.name) + (active ? ' (atual)' : '') + '</h3>' +
        '<p class="meta">Dificuldade: ' + esc(diff ? diff.label : p.difficulty) + ' · Finais: ' + Object.keys(p.progress.endings).length +
        '/22 · Capítulos liberados: até ' + p.progress.unlockedChapter + (p.progress.ngPlus ? ' · New Game+ ×' + p.progress.ngPlus : '') + '</p>' +
        '<div class="row">' +
        (active ? '' : '<button type="button" class="btn btn-small" data-select="' + p.id + '">Usar este jogador</button>') +
        '<button type="button" class="btn btn-small" data-diff="' + p.id + '">Dificuldade</button>' +
        '<button type="button" class="btn btn-small" data-delete="' + p.id + '">Apagar jogador</button></div></div>';
    });
    if (state.store.profiles.length < MAX_PROFILES) {
      html += '<div class="card"><h3>Novo jogador</h3>' +
        '<label class="field">Nome do jogador<input type="text" id="new-name" maxlength="24" placeholder="Ex.: Marina"></label>' +
        '<label class="field">Dificuldade<select id="new-diff">' +
        state.index.catalog.difficulties.map(function (d) {
          return '<option value="' + d.id + '"' + (d.id === 'mare' ? ' selected' : '') + '>' + esc(d.label) + ' — ' + esc(d.description) + '</option>';
        }).join('') + '</select></label>' +
        '<div class="row"><button type="button" class="btn btn-play" id="btn-create-profile">Criar e jogar</button></div></div>';
    }
    openPanel('Jogadores', html, 'menu');
    document.querySelectorAll('[data-select]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.store.activeProfileId = b.getAttribute('data-select');
        state.profile = activeProfile();
        state.run = null;
        saveStore();
        show('menu');
      });
    });
    document.querySelectorAll('[data-delete]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-delete');
        var p = state.store.profiles.find(function (x) { return x.id === id; });
        if (!window.confirm('Apagar o jogador "' + (p ? p.name : '') + '" e todos os saves dele?')) return;
        state.store.profiles = state.store.profiles.filter(function (x) { return x.id !== id; });
        if (state.store.activeProfileId === id) {
          state.store.activeProfileId = state.store.profiles.length ? state.store.profiles[0].id : null;
          state.profile = activeProfile();
          state.run = null;
        }
        saveStore();
        openProfiles();
      });
    });
    document.querySelectorAll('[data-diff]').forEach(function (b) {
      b.addEventListener('click', function () { openDifficulty(b.getAttribute('data-diff')); });
    });
    var create = $('btn-create-profile');
    if (create) create.addEventListener('click', function () {
      var name = $('new-name').value.trim();
      if (!name) { window.alert('Escolha um nome para o jogador.'); return; }
      var p = E.newProfile(name, $('new-diff').value);
      state.store.profiles.push(p);
      state.store.activeProfileId = p.id;
      state.profile = p;
      saveStore();
      startChapter(1);
    });
  }

  function openDifficulty(profileId) {
    var p = state.store.profiles.find(function (x) { return x.id === profileId; });
    if (!p) return;
    var html = state.index.catalog.difficulties.map(function (d) {
      return '<div class="card' + (p.difficulty === d.id ? ' active-profile' : '') + '"><h3>' + esc(d.label) + '</h3><p>' +
        esc(d.description) + '</p><div class="row"><button type="button" class="btn btn-small" data-setdiff="' + d.id + '">Usar ' +
        esc(d.label) + '</button></div></div>';
    }).join('');
    openPanel('Dificuldade — ' + p.name, html, 'panel');
    document.querySelectorAll('[data-setdiff]').forEach(function (b) {
      b.addEventListener('click', function () {
        p.difficulty = b.getAttribute('data-setdiff');
        saveStore();
        openProfiles();
      });
    });
  }

  function openCodex() {
    var p = state.profile;
    if (!p) { openProfiles(); return; }
    var html = progressLine();
    var cats = {};
    state.index.catalog.codex.forEach(function (c) {
      if (!cats[c.category]) cats[c.category] = [];
      cats[c.category].push(c);
    });
    Object.keys(cats).forEach(function (cat) {
      html += '<div class="card"><h3>' + esc(cat) + '</h3>';
      cats[cat].forEach(function (c) {
        if (p.progress.codex.indexOf(c.id) >= 0) {
          html += '<p><strong style="color:var(--ink)">' + esc(c.title) + '</strong><br>' + esc(c.body) + '</p>';
        } else {
          html += '<p class="meta">Entrada ainda não descoberta.</p>';
        }
      });
      html += '</div>';
    });
    openPanel('Codex', html, 'menu');
  }

  function openAlbum() {
    var p = state.profile;
    if (!p) { openProfiles(); return; }
    var html = progressLine() + '<div class="grid">';
    state.index.catalog.places.forEach(function (pl) {
      if (p.progress.places.indexOf(pl.id) >= 0) {
        html += '<div class="card place-card"><img src="' + sceneImage(pl.scene) + '" alt="Ilustração em nanquim de ' + esc(pl.name) + '">' +
          '<h3>' + esc(pl.name) + '</h3><p class="meta">' + esc(pl.chapter) + '</p><p>' + esc(pl.description) + '</p></div>';
      } else {
        html += '<div class="card place-card locked"><div class="locked-art" aria-hidden="true">?</div>' +
          '<h3>Lugar não visitado</h3><p>Continue jogando para revelar este desenho.</p></div>';
      }
    });
    html += '</div>';
    openPanel('Álbum de lugares', html, 'menu');
  }

  function openEndings() {
    var p = state.profile;
    if (!p) { openProfiles(); return; }
    var html = progressLine() + '<p class="progress-line">Finais não descobertos aparecem sem título nem descrição — sem spoiler.</p>';
    state.index.catalog.endings.forEach(function (e) {
      var got = p.progress.endings[e.endingId];
      if (got) {
        html += '<div class="card"><h3>' + esc(e.title) + '</h3><p><em>' + esc(e.subtitle) + '</em></p>' +
          '<p class="meta">Descoberto em ' + esc(new Date(got).toLocaleDateString('pt-BR')) + '</p></div>';
      } else {
        html += '<div class="card locked"><h3>Final não descoberto</h3><p class="meta">Capítulo ' +
          ['I', 'II', 'III', 'IV', 'V', 'VI'][e.chapter - 1] + '</p></div>';
      }
    });
    openPanel('Galeria de finais', html, 'menu');
  }

  function openAchievements() {
    var p = state.profile;
    if (!p) { openProfiles(); return; }
    var html = progressLine() + '<div class="grid">';
    state.index.catalog.achievements.forEach(function (a) {
      var got = p.progress.achievements.indexOf(a.id) >= 0;
      html += '<div class="card' + (got ? '' : ' locked') + '"><h3>' + (got ? '★ ' : '') + esc(a.title) + '</h3><p>' + esc(a.description) + '</p></div>';
    });
    html += '</div>';
    openPanel('Conquistas', html, 'menu');
  }

  function openSaves() {
    var p = state.profile;
    if (!p) return;
    var html = '<p class="progress-line">O jogo salva automaticamente neste aparelho a cada ação. Use os espaços manuais para guardar momentos importantes.</p>';
    if (p.saves.auto) {
      html += '<div class="card"><h3>Continuar (automático)</h3><p class="meta">Capítulo ' + p.saves.auto.chapter +
        ' · ' + esc(new Date(p.saves.auto.savedAt).toLocaleString('pt-BR')) + '</p></div>';
    }
    p.saves.slots.forEach(function (slot, i) {
      html += '<div class="card"><h3>Espaço ' + (i + 1) + (slot ? ' — ' + esc(slot.name) : ' (vazio)') + '</h3>';
      if (slot) html += '<p class="meta">Capítulo ' + slot.chapter + ' · ' + esc(new Date(slot.savedAt).toLocaleString('pt-BR')) + '</p>';
      html += '<div class="row">' +
        '<button type="button" class="btn btn-small" data-save-slot="' + i + '">Salvar aqui</button>' +
        (slot ? '<button type="button" class="btn btn-small" data-load-slot="' + i + '">Carregar</button>' +
          '<button type="button" class="btn btn-small" data-del-slot="' + i + '">Apagar</button>' : '') +
        '</div></div>';
    });
    openPanel('Salvar / carregar', html, 'game');
    document.querySelectorAll('[data-save-slot]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = parseInt(b.getAttribute('data-save-slot'), 10);
        var name = window.prompt('Nome deste save:', 'Capítulo ' + state.run.chapter);
        if (name === null) return;
        p.saves.slots[i] = {
          name: name || ('Save ' + (i + 1)),
          savedAt: new Date().toISOString(),
          chapter: state.run.chapter,
          run: JSON.parse(JSON.stringify(state.run))
        };
        saveStore();
        openSaves();
      });
    });
    document.querySelectorAll('[data-load-slot]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = parseInt(b.getAttribute('data-load-slot'), 10);
        state.run = JSON.parse(JSON.stringify(p.saves.slots[i].run));
        show('game');
        renderGame();
        persistRun();
        notice('Save "' + p.saves.slots[i].name + '" carregado.');
      });
    });
    document.querySelectorAll('[data-del-slot]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = parseInt(b.getAttribute('data-del-slot'), 10);
        if (!window.confirm('Apagar este save?')) return;
        p.saves.slots[i] = null;
        saveStore();
        openSaves();
      });
    });
  }

  function openRituals() {
    var html = '<p class="progress-line">Rituais usam itens do inventário e custam tempo. Alguns só funcionam à noite ou uma única vez.</p>';
    state.index.catalog.rituals.forEach(function (r) {
      var st = E.ritualStatus(state.index, state.profile, state.run, r);
      html += '<div class="card' + (st.available ? '' : ' locked') + '"><h3>' + esc(r.name) + ' · ' + esc(E.formatMinutes(r.minutes)) + '</h3>' +
        '<p>' + esc(r.description) + '</p>' +
        (st.available ? '' : '<p class="meta">' + esc(st.reason) + '</p>') +
        '<div class="row"><button type="button" class="btn btn-small" data-ritual="' + r.id + '"' + (st.available ? '' : ' disabled') + '>Realizar ritual</button></div></div>';
    });
    openPanel('Rituais', html, 'game');
    document.querySelectorAll('[data-ritual]').forEach(function (b) {
      b.addEventListener('click', function () {
        var events = E.performRitual(state.index, state.profile, state.run, b.getAttribute('data-ritual'));
        show('game');
        afterAction(events);
      });
    });
  }

  function openDiary() {
    var run = state.run;
    var html = '<div class="card"><h3>Objetivo</h3><p>' + esc(OBJECTIVES[run.chapter] || '') + '</p></div>';
    html += '<div class="card"><h3>Pistas (' + run.clues.length + ')</h3>';
    if (!run.clues.length) html += '<p>Nenhuma pista ainda. Converse, explore e leia com calma — cada ação tem seu tempo.</p>';
    run.clues.forEach(function (id) {
      var c = state.index.clues[id];
      if (c) html += '<p><strong style="color:var(--ink)">' + esc(c.name) + '</strong><br>' + esc(c.detail) + '</p>';
    });
    html += '</div><div class="card"><h3>O que a vila lembra</h3>';
    var memories = (state.index.catalog.memories || []).filter(function (m) { return run.flags[m.flag]; });
    if (!memories.length) html += '<p>A vila ainda está formando opinião sobre você.</p>';
    memories.forEach(function (m) { html += '<p>' + esc(m.text) + '</p>'; });
    html += '<p class="meta">Reputação — Pescadores: ' + run.reputation.pescadores + ' · Arquivo: ' + run.reputation.arquivo + ' · Culto: ' + run.reputation.culto + '</p></div>';
    openPanel('Diário', html, 'game');
  }

  function openHistory() {
    var html = '<div class="history-list">';
    var seen = {};
    state.run.history.slice().reverse().forEach(function (h) {
      var node = state.index.nodes[h.nodeId];
      if (!node) return;
      var key = h.nodeId + '@' + h.at;
      if (seen[key]) return;
      seen[key] = true;
      var rendered = E.nodeText(state.profile, state.run, node);
      var clock = E.clockOf({ absMinutes: h.at });
      html += '<div class="card"><p class="who">' + esc(rendered.speaker || 'Narrador') + ' · Dia ' + clock.day + ' ' + clock.label + '</p><p>' + esc(rendered.text) + '</p></div>';
    });
    html += '</div>';
    openPanel('Histórico de diálogos', html, 'game');
  }

  function openRecap() {
    var last = state.run.history.slice(-4, -1);
    var html = '<div class="card"><h3>Anteriormente…</h3>';
    if (!last.length) html += '<p>A história está apenas começando.</p>';
    last.forEach(function (h) {
      var node = state.index.nodes[h.nodeId];
      if (!node) return;
      var rendered = E.nodeText(state.profile, state.run, node);
      html += '<p>' + esc(rendered.text) + '</p>';
    });
    html += '<p class="meta">Objetivo: ' + esc(OBJECTIVES[state.run.chapter] || '') + '</p></div>';
    openPanel('Anteriormente…', html, 'game');
  }

  function openSettings() {
    var s = state.store.settings;
    var snd = s.sound;
    var html =
      '<div class="card"><h3>Leitura</h3>' +
      '<label class="field">Tamanho da fonte<input type="range" id="set-font" min="0.85" max="1.35" step="0.05" value="' + s.fontScale + '"></label>' +
      '<label class="field">Intervalo do modo automático (segundos)<input type="range" id="set-auto" min="1.5" max="8" step="0.5" value="' + (s.autoDelayMs / 1000) + '"></label></div>' +
      '<div class="card"><h3>Som (paisagem sonora sintetizada)</h3>' +
      '<p>Mar, vento, zumbido do abismo e sussurros que crescem com a privação de sono. Sem arquivos de áudio.</p>' +
      '<div class="row"><button type="button" class="btn btn-small" id="set-sound-toggle">' + (snd.enabled ? 'Desligar som' : 'Ligar som') + '</button>' +
      '<button type="button" class="btn btn-small" id="set-mute">' + (snd.muted ? 'Desmutar' : 'Mutar') + '</button></div>' +
      '<label class="field">Volume geral<input type="range" id="set-vol-master" min="0" max="100" value="' + snd.master + '"></label>' +
      '<label class="field">Ambiente<input type="range" id="set-vol-ambient" min="0" max="100" value="' + snd.ambient + '"></label>' +
      '<label class="field">Efeitos<input type="range" id="set-vol-effects" min="0" max="100" value="' + snd.effects + '"></label></div>' +
      '<div class="card"><h3>Acessibilidade</h3><p>Foco visível para navegação por teclado, textos anunciados para leitores de tela e respeito a “reduzir movimento” do aparelho. Dificuldades História/Maré/Abismo ficam no perfil de cada jogador.</p></div>';
    openPanel('Configurações', html, 'menu');
    $('set-font').addEventListener('input', function (ev) {
      s.fontScale = parseFloat(ev.target.value);
      applySettings();
      saveStore();
    });
    $('set-auto').addEventListener('input', function (ev) {
      s.autoDelayMs = parseFloat(ev.target.value) * 1000;
      saveStore();
    });
    $('set-sound-toggle').addEventListener('click', function () {
      snd.enabled = !snd.enabled;
      applySound();
      saveStore();
      openSettings();
    });
    $('set-mute').addEventListener('click', function () {
      snd.muted = !snd.muted;
      applySound();
      saveStore();
      openSettings();
    });
    [['set-vol-master', 'master'], ['set-vol-ambient', 'ambient'], ['set-vol-effects', 'effects']].forEach(function (pair) {
      $(pair[0]).addEventListener('input', function (ev) {
        snd[pair[1]] = parseInt(ev.target.value, 10);
        applySound();
        saveStore();
      });
    });
  }

  function openHow() {
    var html =
      '<div class="card"><h3>Como jogar</h3>' +
      '<p>Você é o sobrinho de Tobias, faroleiro de Pedra Negra. Leia, converse e escolha — cada ação custa minutos de verdade, mostrados no botão, e o relógio nunca para.</p>' +
      '<p><strong style="color:var(--ink)">Sono:</strong> dormir exige cansaço real e tem recarga. Lugares seguros recuperam melhor; lugares perigosos podem trazer visitas. Ficar acordado por dias causa alucinações — e 120 horas contínuas acordado têm um preço final.</p>' +
      '<p><strong style="color:var(--ink)">A vila lembra:</strong> favores, mentiras e promessas ficam registrados e mudam conversas futuras. Rituais usam itens do inventário.</p>' +
      '<p><strong style="color:var(--ink)">Capítulos:</strong> cada capítulo libera o seguinte ao ser concluído, sem spoiler dos bloqueados. São 6 capítulos e 22 finais.</p>' +
      '<p><strong style="color:var(--ink)">Saves:</strong> perfis e saves ficam neste navegador, neste aparelho. Trocar de aparelho não leva o save junto nesta versão.</p></div>';
    openPanel('Como jogar', html, 'menu');
  }

  // ---------- configurações aplicadas ----------
  function applySettings() {
    document.documentElement.style.setProperty('--font-scale', state.store.settings.fontScale);
    applySound();
  }

  function applySound() {
    if (!window.MareSoundscape) return;
    var snd = window.MareSoundscape.setSettings(state.store.settings.sound);
    var b = $('btn-sound');
    b.setAttribute('aria-pressed', snd.enabled && !snd.muted ? 'true' : 'false');
    b.textContent = snd.enabled ? (snd.muted ? 'Som: mudo' : 'Som: sim') : 'Som: não';
  }

  // ---------- ligação de botões ----------
  function wire() {
    $('btn-play').addEventListener('click', function () {
      if (!state.profile) { openProfiles(); return; }
      openChapters();
    });
    $('btn-continue').addEventListener('click', continueGame);
    $('btn-chapters').addEventListener('click', openChapters);
    $('btn-profiles').addEventListener('click', openProfiles);
    $('btn-codex').addEventListener('click', openCodex);
    $('btn-album').addEventListener('click', openAlbum);
    $('btn-endings').addEventListener('click', openEndings);
    $('btn-achievements').addEventListener('click', openAchievements);
    $('btn-settings').addEventListener('click', openSettings);
    $('btn-how').addEventListener('click', openHow);
    $('btn-panel-back').addEventListener('click', function () {
      if (state.panelReturn === 'game' && state.run) { show('game'); renderGame(); }
      else show('menu');
    });
    $('btn-menu').addEventListener('click', function () { persistRun(); show('menu'); });
    $('btn-save').addEventListener('click', openSaves);
    $('btn-rituals').addEventListener('click', openRituals);
    $('btn-diary').addEventListener('click', openDiary);
    $('btn-history').addEventListener('click', openHistory);
    $('btn-recap').addEventListener('click', openRecap);
    $('btn-skip').addEventListener('click', skipRead);
    $('btn-auto').addEventListener('click', function () {
      state.auto = !state.auto;
      $('btn-auto').setAttribute('aria-pressed', state.auto ? 'true' : 'false');
      if (state.auto) scheduleAuto(); else clearTimeout(state.autoTimer);
    });
    $('btn-restart').addEventListener('click', function () {
      if (!window.confirm('Reiniciar este capítulo do começo? O progresso permanente (Codex, álbum, finais) é mantido.')) return;
      startChapter(state.run.chapter);
    });
    $('btn-next-chapter').addEventListener('click', function () { startChapter(state.run.chapter + 1); });
    $('btn-replay-chapter').addEventListener('click', function () { startChapter(state.run.chapter); });
    $('btn-ngplus').addEventListener('click', function () {
      state.profile.progress.ngPlus += 1;
      saveStore();
      notice('New Game+ iniciado. Codex, álbum, conquistas e galeria foram mantidos.');
      startChapter(1);
    });
    $('btn-ending-menu').addEventListener('click', function () { show('menu'); });
    $('btn-font').addEventListener('click', function () {
      var s = state.store.settings;
      s.fontScale = s.fontScale >= 1.3 ? 0.9 : Math.round((s.fontScale + 0.1) * 100) / 100;
      applySettings();
      saveStore();
    });
    $('btn-sound').addEventListener('click', function () {
      var snd = state.store.settings.sound;
      snd.enabled = !snd.enabled;
      if (snd.enabled) snd.muted = false;
      applySound();
      saveStore();
    });
  }

  // ---------- início ----------
  function init() {
    state.store = loadStore();
    var paths = ['data/catalog.json'];
    for (var i = 1; i <= 6; i++) paths.push('data/chapter-' + i + '.json');
    Promise.all(paths.map(fetchJson)).then(function (results) {
      var catalog = results[0];
      var chapters = results.slice(1);
      state.index = E.buildIndex(catalog, chapters);
      state.profile = activeProfile();
      if (window.MareSoundscape) window.MareSoundscape.init(state.store.settings.sound);
      applySettings();
      wire();
      $('loading').hidden = true;
      show('menu');
    }).catch(function (err) {
      $('loading').textContent = 'Não foi possível carregar os dados do jogo (' + err.message + '). ' +
        'Se você abriu o arquivo direto do disco, sirva a pasta por HTTP (ex.: python3 -m http.server) ou abra pelo site publicado.';
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
