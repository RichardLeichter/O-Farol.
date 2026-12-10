/*
 * A Maré que Sussurra — paisagem sonora WebAudio (sem arquivos de áudio)
 * Criado por r_leichter
 *
 * Recriação fiel das receitas exportadas em data/assets.json:
 *  - buffer de ruído branco compartilhado (2 s, loop)
 *  - mar: lowpass 440 Hz (240 Hz submerso), LFO 0,07 Hz ±0,28 sobre ganho 0,5
 *  - vento: bandpass 620 Hz Q 0,7, LFO 0,045 Hz ±180 Hz, ganho 0,018 (0,05 no vento)
 *  - zumbido do abismo: senos 55 Hz + 58,27 Hz, ganho 0,16
 *  - sussurros: bandpass 1500 Hz Q 6, LFO 0,23 Hz ±500 Hz,
 *    ganho por nível de privação [0, 0,004, 0,012, 0,026]
 *  - clique de UI: seno 620 Hz, envelope 0,05 → 0,0001 em 0,09 s
 *  - tema do menu: triangle [110, 130,81, 164,81, 98] Hz a cada 2600 ms
 * Cadeia: master (vol/100 × 0,9) ← ambient (vol/100 × 0,16) + effects (vol/100 × 0,5)
 * Se WebAudio falhar, o jogo segue em silêncio.
 */
(function (global) {
  'use strict';

  var WIND_SCENES = { farol: 1, lente: 1, mecanismo: 1, capela: 1 };
  var SUBMERGED_SCENES = { cidade: 1, casa: 1, 'rua-final': 1, caverna: 1 };
  var WHISPER_GAINS = [0, 0.004, 0.012, 0.026];

  var ctx = null, master = null, ambient = null, effects = null;
  var seaFilter = null, windGain = null, whisperGain = null;
  var settings = { enabled: false, muted: false, master: 70, ambient: 70, effects: 60 };
  var menuTimer = null, noteIdx = 0, inGame = false;

  function noiseBuffer() {
    var len = ctx.sampleRate * 2;
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function noiseSource(buf) {
    var src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    return src;
  }

  function build() {
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.connect(ctx.destination);
    ambient = ctx.createGain(); ambient.connect(master);
    effects = ctx.createGain(); effects.connect(master);
    var buf = noiseBuffer();

    // Mar
    var sea = noiseSource(buf);
    seaFilter = ctx.createBiquadFilter(); seaFilter.type = 'lowpass'; seaFilter.frequency.value = 440;
    var seaGain = ctx.createGain(); seaGain.gain.value = 0.5;
    sea.connect(seaFilter); seaFilter.connect(seaGain); seaGain.connect(ambient);
    var seaLfo = ctx.createOscillator(); seaLfo.frequency.value = 0.07;
    var seaLfoGain = ctx.createGain(); seaLfoGain.gain.value = 0.28;
    seaLfo.connect(seaLfoGain); seaLfoGain.connect(seaGain.gain);
    sea.start(); seaLfo.start();

    // Vento
    var wind = noiseSource(buf);
    var windFilter = ctx.createBiquadFilter(); windFilter.type = 'bandpass';
    windFilter.frequency.value = 620; windFilter.Q.value = 0.7;
    windGain = ctx.createGain(); windGain.gain.value = 0.018;
    wind.connect(windFilter); windFilter.connect(windGain); windGain.connect(ambient);
    var windLfo = ctx.createOscillator(); windLfo.frequency.value = 0.045;
    var windLfoGain = ctx.createGain(); windLfoGain.gain.value = 180;
    windLfo.connect(windLfoGain); windLfoGain.connect(windFilter.frequency);
    wind.start(); windLfo.start();

    // Zumbido do abismo
    var droneGain = ctx.createGain(); droneGain.gain.value = 0.16; droneGain.connect(ambient);
    [55, 58.27].forEach(function (f) {
      var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      o.connect(droneGain); o.start();
    });

    // Sussurros
    var wh = noiseSource(buf);
    var whFilter = ctx.createBiquadFilter(); whFilter.type = 'bandpass';
    whFilter.frequency.value = 1500; whFilter.Q.value = 6;
    whisperGain = ctx.createGain(); whisperGain.gain.value = 0;
    wh.connect(whFilter); whFilter.connect(whisperGain); whisperGain.connect(ambient);
    var whLfo = ctx.createOscillator(); whLfo.frequency.value = 0.23;
    var whLfoGain = ctx.createGain(); whLfoGain.gain.value = 500;
    whLfo.connect(whLfoGain); whLfoGain.connect(whFilter.frequency);
    wh.start(); whLfo.start();
    return true;
  }

  function applyVolumes() {
    if (!ctx) return;
    var t = ctx.currentTime;
    var on = settings.enabled && !settings.muted;
    master.gain.setTargetAtTime(on ? (settings.master / 100) * 0.9 : 0, t, 0.15);
    ambient.gain.setTargetAtTime((settings.ambient / 100) * 0.16, t, 0.2);
    effects.gain.setTargetAtTime((settings.effects / 100) * 0.5, t, 0.1);
  }

  function menuNote() {
    if (!ctx || !settings.enabled || settings.muted || inGame) return;
    var notes = [110, 130.81, 164.81, 98];
    var o = ctx.createOscillator(); o.type = 'triangle';
    o.frequency.value = notes[noteIdx % notes.length]; noteIdx++;
    var g = ctx.createGain();
    var t = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05, t + 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    o.connect(g); g.connect(ambient);
    o.start(t); o.stop(t + 2.3);
  }

  var api = {
    init: function (saved) {
      if (saved) settings = Object.assign(settings, saved);
      document.addEventListener('pointerdown', function (ev) {
        if (settings.enabled && !ctx) { try { if (build()) { ctx.resume(); applyVolumes(); } } catch (e) { /* silêncio */ } }
        else if (ctx && ctx.state === 'suspended') ctx.resume();
        if (ev.target && ev.target.closest && ev.target.closest('button')) api.click();
      }, { passive: true });
      menuTimer = setInterval(menuNote, 2600);
    },
    getSettings: function () { return Object.assign({}, settings); },
    setSettings: function (next) {
      settings = Object.assign(settings, next);
      if (settings.enabled && !ctx) { try { if (build()) ctx.resume(); } catch (e) { /* silêncio */ } }
      applyVolumes();
      return api.getSettings();
    },
    setScene: function (sceneKey, hallucinationLevel, playing) {
      inGame = !!playing;
      if (!ctx) return;
      var t = ctx.currentTime;
      windGain.gain.setTargetAtTime(WIND_SCENES[sceneKey] ? 0.05 : 0.018, t, 0.8);
      seaFilter.frequency.setTargetAtTime(SUBMERGED_SCENES[sceneKey] ? 240 : 440, t, 0.6);
      var lvl = playing ? Math.max(0, Math.min(3, hallucinationLevel || 0)) : 0;
      whisperGain.gain.setTargetAtTime(WHISPER_GAINS[lvl], t, 1.2);
    },
    click: function () {
      if (!ctx || !settings.enabled || settings.muted || settings.effects <= 0) return;
      try {
        var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 620;
        var g = ctx.createGain();
        var t = ctx.currentTime;
        g.gain.setValueAtTime(0.05, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
        o.connect(g); g.connect(effects);
        o.start(t); o.stop(t + 0.1);
      } catch (e) { /* silêncio */ }
    }
  };

  global.MareSoundscape = api;
})(window);
