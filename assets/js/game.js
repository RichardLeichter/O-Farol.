/*
 * A Maré que Sussurra — motor da fundação pública
 * Sem dependências. Saves locais por perfil via localStorage.
 * NÃO é login: perfis são locais a este navegador (ver docs/ARQUITETURA.md).
 */
(function () {
  "use strict";

  var STORY = window.STORY;
  var STORAGE_KEY = "o-farol-profiles-v1";

  /* ---------------- Arte em nanquim (SVG inline) ---------------- */
  function svg(inner) {
    return '<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" role="presentation">' +
      '<rect width="640" height="360" fill="#e8ddc4"/>' +
      '<g fill="none" stroke="#141210" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">' +
      inner + "</g></svg>";
  }
  var WAVES = '<path d="M0 300 q40 -22 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0"/>' +
    '<path d="M0 332 q40 -22 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0"/>';
  var MOON = '<circle cx="540" cy="70" r="34"/><circle cx="524" cy="60" r="6"/><circle cx="552" cy="84" r="4"/>';
  var ART = {
    farol: svg(MOON +
      '<path d="M300 300 L322 110 h36 l22 190 Z"/><path d="M314 210 h52 M308 258 h64"/>' +
      '<rect x="318" y="76" width="44" height="34"/><path d="M310 76 L340 48 L370 76"/>' +
      '<path d="M362 92 L520 60 M362 100 L520 128" stroke-dasharray="2 10"/>' +
      '<path d="M180 310 q30 -60 70 -34 M460 312 q-26 -54 -66 -30"/>' + WAVES),
    cais: svg(MOON +
      '<path d="M60 250 h220 l-34 44 H96 Z"/><path d="M170 250 V120 M170 128 L246 226 M170 128 L104 226"/>' +
      '<path d="M380 262 h190 l-28 36 H404 Z"/><path d="M470 262 V160"/>' +
      '<path d="M90 120 q60 26 120 0 M90 150 q60 26 120 0" stroke-width="3"/>' + WAVES),
    pensao: svg(MOON +
      '<path d="M180 300 V150 h280 v150"/><path d="M160 152 L320 70 L480 152"/>' +
      '<rect x="296" y="222" width="48" height="78"/><rect x="212" y="180" width="44" height="44"/>' +
      '<rect x="388" y="180" width="44" height="44"/><path d="M212 202 h44 M234 180 v44 M388 202 h44 M410 180 v44" stroke-width="3"/>' +
      '<path d="M120 300 h400"/>'),
    capela: svg(MOON +
      '<path d="M220 300 V170 h200 v130"/><path d="M200 172 L320 96 L440 172"/>' +
      '<path d="M320 96 V56 M302 72 h36"/><rect x="292" y="222" width="56" height="78"/>' +
      '<path d="M320 222 v78" stroke-width="3"/><circle cx="320" cy="182" r="20"/>' +
      '<path d="M120 300 h400 M150 322 h340" stroke-dasharray="3 9"/>'),
    praia: svg(MOON +
      '<path d="M0 210 q80 -30 160 0 t160 0 t160 0 t160 0"/>' +
      '<ellipse cx="180" cy="272" rx="16" ry="24"/><ellipse cx="238" cy="300" rx="16" ry="24"/>' +
      '<ellipse cx="300" cy="268" rx="16" ry="24"/><ellipse cx="362" cy="296" rx="16" ry="24"/>' +
      '<path d="M470 250 h130 l-24 34 h-86 Z"/>' + WAVES),
    arquivo: svg(
      '<path d="M110 320 V60 M530 320 V60 M110 120 h420 M110 200 h420 M110 280 h420"/>' +
      '<rect x="140" y="76" width="70" height="42"/><rect x="240" y="76" width="70" height="42"/>' +
      '<rect x="370" y="156" width="70" height="42"/><rect x="170" y="236" width="70" height="42"/>' +
      '<rect x="400" y="236" width="70" height="42"/><path d="M155 97 h40 M255 97 h40 M385 177 h40" stroke-width="3"/>'),
    lente: svg(
      '<circle cx="320" cy="180" r="118"/><circle cx="320" cy="180" r="82"/><circle cx="320" cy="180" r="34"/>' +
      '<path d="M320 62 v236 M202 180 h236 M237 97 l166 166 M403 97 L237 263" stroke-width="3"/>' +
      '<path d="M438 140 L600 96 M438 220 L600 264" stroke-dasharray="2 10"/>')
  };

  /* ---------------- Estado e saves locais ---------------- */
  function loadStore() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.profiles) return parsed;
      }
    } catch (e) { /* armazenamento indisponível: segue em memória */ }
    return { profiles: {}, activeId: null };
  }
  var store = loadStore();
  var memoryOnly = false;

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (e) {
      memoryOnly = true;
    }
  }

  function newProfile(name) {
    return {
      id: "p" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36),
      name: name,
      nodeId: STORY.startNode,
      day: 1,
      minutes: STORY.startMinutes,
      tired: 20,
      clues: [],
      items: [],
      placesVisited: [],
      endings: [],
      finished: false,
      updatedAt: new Date().toISOString()
    };
  }

  function activeProfile() {
    return store.activeId ? store.profiles[store.activeId] || null : null;
  }

  /* ---------------- Utilidades de tempo ---------------- */
  function fmtTime(minutes) {
    var m = ((minutes % 1440) + 1440) % 1440;
    var h = Math.floor(m / 60);
    var mm = m % 60;
    return (h < 10 ? "0" : "") + h + ":" + (mm < 10 ? "0" : "") + mm;
  }
  function periodName(minutes) {
    var h = Math.floor((((minutes % 1440) + 1440) % 1440) / 60);
    if (h < 5) return "madrugada";
    if (h < 12) return "manhã";
    if (h < 18) return "tarde";
    return "noite";
  }
  function tideName(minutes) {
    var h = Math.floor((((minutes % 1440) + 1440) % 1440) / 60);
    if (h >= 19 && h < 23) return "Maré alta";
    if (h >= 15 && h < 19) return "Maré subindo";
    if (h >= 5 && h < 9) return "Maré baixa";
    return "Maré vazando";
  }
  function fmtDuration(minutes) {
    if (minutes < 60) return minutes + " min";
    var h = Math.floor(minutes / 60);
    var m = minutes % 60;
    return m ? h + "h" + (m < 10 ? "0" : "") + m : h + "h";
  }
  function hallucinationLevel(tired) {
    if (tired >= 85) return 3;
    if (tired >= 65) return 2;
    if (tired >= 45) return 1;
    return 0;
  }

  /* ---------------- DOM ---------------- */
  function $(id) { return document.getElementById(id); }
  var screens = { menu: $("screen-menu"), game: $("screen-game"), panel: $("screen-panel") };

  function show(name) {
    Object.keys(screens).forEach(function (key) {
      screens[key].hidden = key !== name;
    });
    window.scrollTo(0, 0);
  }

  function fillName(text, profile) {
    return String(text || "").split("{name}").join(profile ? profile.name : "viajante");
  }

  /* ---------------- Menu ---------------- */
  function renderMenu(note) {
    var profile = activeProfile();
    $("hero-art").innerHTML = ART.farol;
    var welcome = $("welcome");
    if (profile) {
      welcome.hidden = false;
      welcome.textContent = "Bem-vindo de volta, " + profile.name + ".";
    } else {
      welcome.hidden = true;
    }
    $("btn-continue").disabled = !profile;
    $("menu-note").textContent = note || (profile
      ? "Perfil ativo: " + profile.name + " · Dia " + profile.day + ", " + fmtTime(profile.minutes) + "."
      : "Crie um perfil de jogador para começar. O save fica neste navegador.");
    show("menu");
  }

  /* ---------------- Jogo ---------------- */
  function enterNode(profile, nodeId) {
    profile.nodeId = nodeId;
    var node = STORY.nodes[nodeId];
    if (node && node.place && profile.placesVisited.indexOf(node.place) === -1) {
      profile.placesVisited.push(node.place);
    }
    if (node && node.ending) {
      profile.finished = true;
      if (profile.endings.indexOf(node.ending) === -1) profile.endings.push(node.ending);
    }
    profile.updatedAt = new Date().toISOString();
    saveStore();
  }

  function renderGame(notice) {
    var profile = activeProfile();
    if (!profile) { renderMenu("Crie ou selecione um perfil primeiro."); return; }
    var node = STORY.nodes[profile.nodeId] || STORY.nodes[STORY.startNode];

    // Relógio analógico + digital
    var hourAngle = ((profile.minutes % 720) / 720) * 360;
    var minuteAngle = ((profile.minutes % 60) / 60) * 360;
    $("hand-hour").setAttribute("transform", "rotate(" + hourAngle + " 50 50)");
    $("hand-minute").setAttribute("transform", "rotate(" + minuteAngle + " 50 50)");
    $("clock-digital").textContent = fmtTime(profile.minutes);
    $("clock-day").textContent = "Dia " + profile.day + " · " + periodName(profile.minutes);
    $("clock-tide").textContent = tideName(profile.minutes);

    // Cansaço
    $("tired-bar").style.width = profile.tired + "%";
    $("tired-bar-wrap").setAttribute("aria-valuenow", String(profile.tired));
    $("tired-value").textContent = String(profile.tired);

    var place = node.place ? STORY.places[node.place] : null;
    $("hud-place").textContent = place ? place.name : "A Maré que Sussurra";
    $("hud-items").textContent = profile.items.length
      ? "Inventário: " + profile.items.join(", ")
      : "Inventário vazio";

    $("scene-art").innerHTML = ART[node.art] || ART.farol;
    $("scene-speaker").textContent = node.speaker || "Narrador";
    $("scene-text").textContent = fillName(node.text, profile);

    var cluesEl = $("scene-clues");
    cluesEl.innerHTML = "";
    profile.clues.slice(-3).forEach(function (clue) {
      var li = document.createElement("li");
      li.textContent = "Pista: " + clue;
      cluesEl.appendChild(li);
    });

    // Alucinação por privação de sono
    var level = hallucinationLevel(profile.tired);
    var hall = $("hallucination");
    if (level === 0) {
      hall.hidden = true;
    } else {
      hall.hidden = false;
      hall.textContent = [
        "",
        "Você ouve sussurros no ritmo da maré. Provavelmente é só o cansaço.",
        "Uma figura molhada observa você da porta — e some quando você pisca.",
        "A voz da maré chama o seu nome inteiro. Nem tudo que aparece é real."
      ][level];
    }

    var noticeEl = $("notice");
    if (notice) {
      noticeEl.hidden = false;
      noticeEl.textContent = notice;
    } else {
      noticeEl.hidden = true;
    }

    // Escolhas
    var box = $("choices");
    box.innerHTML = "";

    if (node.ending) {
      box.appendChild(actionButton("Jogar o Capítulo I de novo", function () {
        restartChapter(profile);
      }));
      box.appendChild(actionButton("Voltar ao menu", function () { renderMenu(); }));
    } else {
      (node.choices || []).forEach(function (choice) {
        box.appendChild(choiceButton(profile, choice));
      });
      if (level >= 3) {
        var fake = document.createElement("button");
        fake.type = "button";
        fake.className = "btn choice choice-false";
        fake.innerHTML = '<span class="choice-label">Seguir a voz que chama seu nome…</span>' +
          '<span class="time-chip">10 min</span>';
        fake.addEventListener("click", function () {
          advanceTime(profile, 10);
          profile.tired = Math.min(100, profile.tired + 5);
          saveStore();
          renderGame("Não havia voz nenhuma. Só o cansaço pregando peças — 10 minutos perdidos.");
        });
        box.appendChild(fake);
      }
    }

    $("save-note").textContent = memoryOnly
      ? "Atenção: este navegador não permitiu salvar; o progresso fica só nesta sessão."
      : "Save automático por perfil neste navegador.";
    show("game");
  }

  function actionButton(label, onClick) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn choice";
    btn.innerHTML = '<span class="choice-label"></span>';
    btn.querySelector(".choice-label").textContent = label;
    btn.addEventListener("click", onClick);
    return btn;
  }

  function choiceButton(profile, choice) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn choice";
    var missing = choice.requires && choice.requires.item &&
      profile.items.indexOf(choice.requires.item) === -1;
    var label = document.createElement("span");
    label.className = "choice-label";
    label.textContent = choice.label + (missing ? " (requer: " + choice.requires.item + ")" : "");
    var chip = document.createElement("span");
    chip.className = "time-chip";
    chip.textContent = fmtDuration(choice.minutes);
    btn.appendChild(label);
    btn.appendChild(chip);
    btn.disabled = !!missing;
    if (!missing) {
      btn.addEventListener("click", function () { applyChoice(profile, choice); });
    }
    return btn;
  }

  function advanceTime(profile, minutes) {
    profile.minutes += minutes;
    while (profile.minutes >= 1440) {
      profile.minutes -= 1440;
      profile.day += 1;
    }
  }

  function applyChoice(profile, choice) {
    var effects = choice.effects || {};
    var notice = null;

    advanceTime(profile, choice.minutes);

    if (effects.sleep) {
      var recovery = effects.sleep.hours * 13;
      if (!effects.sleep.safe) {
        recovery -= 18;
        if (Math.random() < 0.55) {
          profile.tired = Math.min(100, profile.tired + 12);
          notice = "Evento da noite: algo mexeu nas suas coisas enquanto você dormia em lugar inseguro. Você acorda mais cansado do que deveria.";
          if (profile.clues.indexOf("Pegadas molhadas cercaram o lugar onde você dormiu.") === -1) {
            profile.clues.push("Pegadas molhadas cercaram o lugar onde você dormiu.");
          }
        } else {
          notice = "Você dormiu em lugar inseguro e, desta vez, a maré não cobrou nada.";
        }
      } else {
        notice = "Você dormiu em segurança e acordou às " + fmtTime(profile.minutes) + ".";
      }
      profile.tired = Math.max(0, profile.tired - recovery);
    } else {
      profile.tired = Math.min(100, profile.tired + Math.round(choice.minutes / 9) + (effects.tired || 0));
    }

    if (effects.clue && profile.clues.indexOf(effects.clue) === -1) {
      profile.clues.push(effects.clue);
      notice = (notice ? notice + " " : "") + "Nova pista registrada.";
    }
    if (effects.item && profile.items.indexOf(effects.item) === -1) {
      profile.items.push(effects.item);
      notice = (notice ? notice + " " : "") + "Item obtido: " + effects.item + ".";
    }

    enterNode(profile, choice.to);
    renderGame(notice);
  }

  function restartChapter(profile) {
    var keep = {
      id: profile.id,
      name: profile.name,
      placesVisited: profile.placesVisited,
      endings: profile.endings
    };
    var fresh = newProfile(profile.name);
    fresh.id = keep.id;
    fresh.placesVisited = keep.placesVisited;
    fresh.endings = keep.endings;
    store.profiles[profile.id] = fresh;
    enterNode(fresh, STORY.startNode);
    renderGame("Capítulo I reiniciado. Álbum e finais descobertos foram mantidos.");
  }

  /* ---------------- Painéis ---------------- */
  function openPanel(title, buildBody) {
    $("panel-title").textContent = title;
    var body = $("panel-body");
    body.innerHTML = "";
    buildBody(body);
    show("panel");
  }

  function card(title, text) {
    var el = document.createElement("div");
    el.className = "card";
    var h = document.createElement("h3");
    h.textContent = title;
    el.appendChild(h);
    if (text) {
      var p = document.createElement("p");
      p.textContent = text;
      el.appendChild(p);
    }
    return el;
  }

  function profilesPanel() {
    openPanel("Jogadores", function (body) {
      var create = card("Novo jogador",
        "Perfis são locais a este navegador — ainda não há login nem verificação pelo WhatsApp nesta fundação.");
      var label = document.createElement("label");
      label.textContent = "Nome do jogador";
      var input = document.createElement("input");
      input.type = "text";
      input.maxLength = 32;
      input.placeholder = "Ex.: Richard";
      input.autocomplete = "off";
      label.appendChild(input);
      create.appendChild(label);
      var createBtn = document.createElement("button");
      createBtn.type = "button";
      createBtn.className = "btn";
      createBtn.textContent = "Criar perfil e jogar";
      createBtn.addEventListener("click", function () {
        var name = input.value.trim();
        if (!name) { input.focus(); return; }
        var profile = newProfile(name);
        store.profiles[profile.id] = profile;
        store.activeId = profile.id;
        enterNode(profile, STORY.startNode);
        renderGame("Bem-vindo, " + name + ". A maré já sabe o seu nome.");
      });
      create.appendChild(createBtn);
      body.appendChild(create);

      Object.keys(store.profiles).forEach(function (id) {
        var profile = store.profiles[id];
        var el = card(profile.name,
          "Dia " + profile.day + ", " + fmtTime(profile.minutes) +
          " · Lugares visitados: " + profile.placesVisited.length +
          " · Finais: " + profile.endings.length +
          (store.activeId === id ? " · perfil ativo" : ""));
        var row = document.createElement("div");
        row.className = "profile-row";
        var select = document.createElement("button");
        select.type = "button";
        select.className = "btn btn-small";
        select.textContent = "Selecionar e continuar";
        select.addEventListener("click", function () {
          store.activeId = id;
          saveStore();
          renderGame();
        });
        var remove = document.createElement("button");
        remove.type = "button";
        remove.className = "btn btn-small";
        remove.textContent = "Apagar perfil";
        remove.addEventListener("click", function () {
          delete store.profiles[id];
          if (store.activeId === id) store.activeId = null;
          saveStore();
          profilesPanel();
        });
        row.appendChild(select);
        row.appendChild(remove);
        el.appendChild(row);
        body.appendChild(el);
      });
    });
  }

  function chaptersPanel() {
    openPanel("Capítulos", function (body) {
      STORY.chapters.forEach(function (chapter) {
        if (chapter.playable) {
          var el = card(chapter.title,
            "Jogável nesta fundação da versão pública, com dois finais.");
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "btn";
          btn.textContent = activeProfile() ? "Jogar / continuar" : "Criar perfil para jogar";
          btn.addEventListener("click", function () {
            if (activeProfile()) renderGame();
            else profilesPanel();
          });
          el.appendChild(btn);
          body.appendChild(el);
        } else {
          var locked = card("Capítulo bloqueado",
            "Conclua o capítulo anterior. Sem spoilers por aqui.");
          locked.classList.add("locked");
          body.appendChild(locked);
        }
      });
    });
  }

  function albumPanel() {
    var profile = activeProfile();
    openPanel("Álbum de lugares", function (body) {
      if (!profile) {
        body.appendChild(card("Nenhum perfil ativo",
          "Crie ou selecione um jogador para ver os lugares que ele já visitou."));
        return;
      }
      var grid = document.createElement("div");
      grid.className = "album-grid";
      Object.keys(STORY.places).forEach(function (key) {
        var place = STORY.places[key];
        var visited = profile.placesVisited.indexOf(key) !== -1;
        var el = card(visited ? place.name : "Lugar não visitado",
          visited ? place.description : "Continue jogando para descobrir este lugar.");
        if (!visited) el.classList.add("locked");
        var art = document.createElement("div");
        art.className = "album-art";
        art.innerHTML = ART[place.art] || ART.farol;
        el.insertBefore(art, el.children[1] || null);
        grid.appendChild(el);
      });
      body.appendChild(grid);
    });
  }

  function howPanel() {
    openPanel("Como jogar", function (body) {
      body.appendChild(card("Escolhas e tempo",
        "Cada escolha mostra quanto tempo ela custa — conversar sobre o clima leva 5 minutos; ler um texto antigo, 20. O relógio analógico e digital avança de verdade, e a maré muda com as horas."));
      body.appendChild(card("Sono e alucinações",
        "Ficar acordado aumenta o cansaço. Cansado demais, você ouve sussurros, vê figuras e pode até enxergar escolhas que não existem. Dormir em lugar inseguro pode disparar eventos da noite."));
      body.appendChild(card("Perfis e saves",
        "Cada jogador tem perfil e save próprios, guardados neste navegador. Ainda não há conta, login ou verificação pelo WhatsApp — isso entra na etapa do backend (ver docs/ARQUITETURA.md)."));
      body.appendChild(card("Álbum e capítulos",
        "Lugares visitados entram no álbum com descrição. Capítulos futuros aparecem bloqueados, sem título nem spoiler."));
    });
  }

  /* ---------------- Ligações ---------------- */
  $("btn-play").addEventListener("click", function () {
    if (activeProfile()) renderGame();
    else profilesPanel();
  });
  $("btn-continue").addEventListener("click", function () { renderGame(); });
  $("btn-profiles").addEventListener("click", profilesPanel);
  $("btn-chapters").addEventListener("click", chaptersPanel);
  $("btn-album").addEventListener("click", albumPanel);
  $("btn-how").addEventListener("click", howPanel);
  $("btn-panel-back").addEventListener("click", function () { renderMenu(); });
  $("btn-menu").addEventListener("click", function () { renderMenu(); });
  $("btn-save").addEventListener("click", function () {
    var profile = activeProfile();
    if (profile) {
      profile.updatedAt = new Date().toISOString();
      saveStore();
      $("save-note").textContent = "Progresso de " + profile.name + " salvo às " +
        fmtTime(profile.minutes) + " do Dia " + profile.day + " (neste navegador).";
    }
  });
  $("btn-restart").addEventListener("click", function () {
    var profile = activeProfile();
    if (profile) restartChapter(profile);
  });
  $("btn-font").addEventListener("click", function () {
    document.body.classList.toggle("font-large");
  });

  renderMenu();
})();
