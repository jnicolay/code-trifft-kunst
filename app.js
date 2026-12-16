'use strict';

// 01 · Startcode im Editor
// Ich zeige den Inhalt dieser Zeichenkette direkt im Workshop. Auch die Kommentare darin sehen die Teilnehmenden.
const starter = `// Dein klingendes Bild! 0, 1 und 2 sind die drei Flächen.
// Der Klang von Fläche 1 läuft nur, solange du drückst.
function beruehrungStart(flaeche) {
  if (flaeche === 0) {
    sampleReverb(0, 0.4);
    sampleLoop(0);
  }
  if (flaeche === 1) {
    sampleRandomPitch(1);
  }
  if (flaeche === 2) {
    sampleDelay(2, 0.3, 0.4);
    sampleStart(2);
  }
}
function beruehrungEnde(flaeche) {
  if (flaeche === 0) {
    sampleFadeOut(0, 0.25);
  }
}
`;

// 02 · Eingebaute Sounds
// Ich zähle die drei Flächen im Code ab 0. Die Oberfläche zeigt dafür 1, 2 und 3.
let context = null,
  onDown = () => {},
  onUp = () => {};
const defaults = [],
  names = ['Beat', 'Melodie', 'Bass'];

// Ich erzeuge einen Takt mit 16 Schritten bei 96 BPM. Pro Fläche berechne ich den Puffer erst beim ersten Aufruf.
function groove(i) {
  if (defaults[i]) return defaults[i];
  const rate = 24000,
    b = context.createBuffer(1, rate * 2.5, rate),
    out = b.getChannelData(0),
    T = 2 * Math.PI;
  function note(n, d, f) {
    const k = Math.round((n * rate * 2.5) / 16);
    for (let j = 0; j < rate * d && j + k < out.length; j++) {
      let t = j / rate;
      out[k + j] += f(t) * Math.min(1, t * 500, (d - t) * 100);
    }
  }
  if (!i) {
    for (const n of [0, 6, 8, 11])
      note(
        n,
        0.28,
        (t) => 0.62 * Math.sin(T * (51 * t + 2.7 * (1 - Math.exp(-45 * t)))) * Math.exp(-13 * t)
      );
    for (const n of [4, 12])
      note(
        n,
        0.19,
        (t) => (0.39 * (Math.random() * 2 - 1) + 0.19 * Math.sin(T * 183 * t)) * Math.exp(-21 * t)
      );
    for (let n = 0; n < 16; n += 2)
      note(
        n,
        0.09,
        (t) =>
          (n % 4 ? 0.14 : 0.07) *
          Math.sign(Math.sin(T * 6420 * t)) *
          Math.sin(T * 3471 * t) *
          Math.exp(-41 * t)
      );
  } else {
    const seq =
      i === 1
        ? [
            [0, 72],
            [3, 75],
            [6, 79],
            [9, 82],
            [10, 79],
            [14, 75],
          ]
        : [
            [0, 36],
            [6, 43],
            [8, 32],
            [12, 39],
            [14, 43],
          ];
    for (const [n, m] of seq) {
      const w = T * 440 * 2 ** ((m - 69) / 12);
      note(n, i === 1 ? 0.44 : 0.31, (t) =>
        i === 1
          ? 0.25 *
            Math.sin(w * t + 1.6 * Math.sin(2 * w * t) * Math.exp(-13 * t)) *
            Math.exp(-7 * t)
          : (0.34 * Math.sin(w * t) + 0.13 * Math.sin(2 * w * t) + 0.07 * Math.sin(3 * w * t)) *
            Math.exp(-4 * t)
      );
    }
  }
  return (defaults[i] = b);
}

// Pro Fläche trenne ich die Originaldatei (sounds), die dekodierten Daten (buffers) und die laufenden Stimmen (voices).
const sounds = [null, null, null],
  frequencies = [330, 660, 165];
const buffers = [null, null, null],
  voices = [[], [], []];
const settings = Array.from({ length: 3 }, () => ({
  volume: 0.75,
  delay: 0,
  feedback: 0,
  reverb: 0,
  pitch: 1,
  filter: 18000,
  mode: 'one',
}));
const graphs = [null, null, null];
const pressedPads = [false, false, false];
const $ = window.$ || ((id) => document.getElementById(id));
function message(s) {
  $('message').textContent = s;
}

// 03 · Audio starten
// Ich rufe resume() direkt in der Nutzeraktion auf. Bitte setzt davor keine asynchrone Arbeit, damit das Entsperren auf dem Handy funktioniert.
function unlockAudio() {
  try {
    if (!context || context.state === 'closed') {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) throw Error('Web Audio wird von diesem Browser nicht unterstützt');
      context = new AudioCtor();
    }
    // Direkt innerhalb des Klick-Events anstoßen (iOS User Activation).
    const resumePromise = context.resume();
    // Ein sehr kurzer, stummer Impuls startet die Audio-Pipeline bei älteren iOS-Versionen.
    const source = context.createOscillator();
    const gain = context.createGain();
    gain.gain.value = 0;
    source.connect(gain);
    gain.connect(context.destination);
    source.start();
    source.stop(context.currentTime + 0.015);
    return Promise.resolve(resumePromise);
  } catch (error) {
    return Promise.reject(error);
  }
}
async function startAudio() {
  try {
    const task = unlockAudio();
    $('status').textContent = 'Audio wird aktiviert …';
    await task;
    $('status').textContent = 'Audio: ' + context.state + ' (running = bereit)';
    for (let i = 0; i < 3; i++) if (sounds[i] && !buffers[i]) await decodeSound(i);
  } catch (e) {
    $('status').textContent = 'Audio-Fehler: ' + e.message;
  }
}
function iphoneTestTone() {
  // Tone-Start sofort in derselben realen User-Geste; keine asynchrone Wartephase.
  const task = unlockAudio();
  try {
    const o = context.createOscillator(),
      g = context.createGain(),
      t = context.currentTime;
    o.type = 'sine';
    o.frequency.setValueAtTime(440, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.04);
    g.gain.setValueAtTime(0.22, t + 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
    o.connect(g).connect(context.destination);
    o.start(t);
    o.stop(t + 0.77);
    $('status').textContent = 'iPhone-Test: 440 Hz gestartet · Audio ' + context.state;
    Promise.resolve(task)
      .then(() => ($('status').textContent = 'iPhone-Test beendet · Audio ' + context.state))
      .catch((e) => ($('status').textContent = 'Audio-Fehler: ' + e.message));
  } catch (e) {
    $('status').textContent = 'Tontest-Fehler: ' + e.message;
  }
}

function ensureAudio() {
  if (!context || context.state !== 'running') {
    message('Erst Audio einschalten.');
    return false;
  }
  return true;
}
function spieleTon(hz, duration = 0.35) {
  if (!ensureAudio()) return;
  hz = Number(hz);
  duration = Number(duration);
  if (
    !Number.isFinite(hz) ||
    !Number.isFinite(duration) ||
    hz < 40 ||
    hz > 5000 ||
    duration <= 0 ||
    duration > 10
  )
    return;
  const o = context.createOscillator(),
    g = context.createGain(),
    t = context.currentTime;
  o.frequency.value = hz;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  o.connect(g).connect(context.destination);
  o.start(t);
  o.stop(t + duration + 0.02);
}
function validPad(i) {
  return Number.isInteger(Number(i)) && Number(i) >= 0 && Number(i) < 3;
}
function clamp(v, min, max, fallback) {
  v = Number(v);
  return Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fallback;
}

// 04 · Effekte und Wiedergabe
// Über setFX() halte ich den Klang und die angezeigten Reglerwerte synchron.
function setFX(i, key, value) {
  i = Number(i);
  if (!validPad(i)) return;
  const s = settings[i];
  s[key] = value;
  updateGraph(i);
  syncFX(i);
}
function sampleLautstaerke(i, v) {
  setFX(i, 'volume', clamp(v, 0, 1, 0.75));
}
function sampleDelay(i, seconds = 0.3, feedback = 0.35) {
  setFX(i, 'delay', clamp(seconds, 0, 1.5, 0));
  setFX(i, 'feedback', clamp(feedback, 0, 0.85, 0));
}
function sampleReverb(i, mix = 0.5) {
  setFX(i, 'reverb', clamp(mix, 0, 1, 0));
}
function samplePitch(i, rate = 1) {
  setFX(i, 'pitch', clamp(rate, 0.25, 4, 1));
}
function sampleFilter(i, hz = 18000) {
  setFX(i, 'filter', clamp(hz, 100, 18000, 18000));
}
function updateGraph(i) {
  if (!context) return;
  const g = graphs[i],
    s = settings[i];
  if (g) {
    const t = context.currentTime;
    g.volume.gain.setTargetAtTime(s.volume, t, 0.025);
    g.filter.frequency.setTargetAtTime(s.filter, t, 0.035);
    g.delay.delayTime.setTargetAtTime(s.delay, t, 0.035);
    g.feedback.gain.setTargetAtTime(s.feedback, t, 0.035);
    g.delayWet.gain.setTargetAtTime(s.delay > 0 ? 0.45 : 0, t, 0.03);
    g.reverbWet.gain.setTargetAtTime(s.reverb * 0.6, t, 0.03);
    g.dry.gain.setTargetAtTime(1 - s.reverb * 0.5, t, 0.03);
  }
  voices[i].forEach((v) => {
    try {
      v.src.playbackRate.setTargetAtTime(v.baseRate * s.pitch, context.currentTime, 0.035);
    } catch (e) {}
  });
}
let impulse = null;
function reverbImpulse() {
  if (impulse) return impulse;
  const rate = context.sampleRate,
    len = Math.floor(rate * 1.7);
  impulse = context.createBuffer(2, len, rate);
  for (let ch = 0; ch < 2; ch++) {
    const a = impulse.getChannelData(ch);
    for (let j = 0; j < len; j++) a[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / len, 3);
  }
  return impulse;
}

// Ich verwende pro Fläche denselben Signalweg für alle Stimmen. So wirken Änderungen auch auf laufende Sounds.
function audioGraph(i) {
  if (graphs[i]) {
    updateGraph(i);
    return graphs[i];
  }
  const s = settings[i];
  const input = context.createGain(),
    volume = context.createGain(),
    filter = context.createBiquadFilter(),
    dry = context.createGain(),
    delay = context.createDelay(2),
    feedback = context.createGain(),
    delayWet = context.createGain(),
    conv = context.createConvolver(),
    reverbWet = context.createGain();
  filter.type = 'lowpass';
  conv.buffer = reverbImpulse();
  input.connect(volume);
  volume.connect(filter);
  filter.connect(dry).connect(context.destination);
  filter.connect(delay);
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(delayWet).connect(context.destination);
  filter.connect(conv);
  conv.connect(reverbWet).connect(context.destination);
  graphs[i] = { input, volume, filter, dry, delay, feedback, delayWet, reverbWet };
  updateGraph(i);
  return graphs[i];
}
function sampleStart(i, pitch = 1, loop = false) {
  i = Number(i);
  if (!validPad(i) || !ensureAudio()) return;
  pitch = clamp(pitch, 0.25, 4, 1);
  const buffer = buffers[i] || (!sounds[i] && groove(i));
  if (!buffer) {
    spieleTon(frequencies[i] * pitch * settings[i].pitch, loop ? 1.2 : 0.5);
    return;
  }
  const src = context.createBufferSource(),
    gain = context.createGain();
  src.buffer = buffer;
  src.loop = !!loop;
  src.playbackRate.value = pitch * settings[i].pitch;
  gain.gain.value = 1;
  src.connect(gain).connect(audioGraph(i).input);
  const voice = { src, gain, baseRate: pitch };
  voices[i].push(voice);
  src.onended = () => {
    voices[i] = voices[i].filter((x) => x !== voice);
    try {
      src.disconnect();
      gain.disconnect();
    } catch (e) {}
  };
  src.start();
  return voice;
}
function sampleStop(i) {
  i = Number(i);
  if (!validPad(i) || !context) return;
  const now = context.currentTime;
  voices[i].slice().forEach((v) => {
    try {
      v.gain.gain.cancelScheduledValues(now);
      v.gain.gain.setValueAtTime(v.gain.gain.value, now);
      v.gain.gain.linearRampToValueAtTime(0, now + 0.035);
      v.src.stop(now + 0.045);
    } catch (e) {}
  });
}
function sampleFadeOut(i, seconds = 1) {
  i = Number(i);
  if (!validPad(i) || !context) return;
  const now = context.currentTime,
    d = clamp(seconds, 0.02, 10, 1);
  voices[i].slice().forEach((v) => {
    try {
      v.gain.gain.cancelScheduledValues(now);
      v.gain.gain.setValueAtTime(v.gain.gain.value, now);
      v.gain.gain.linearRampToValueAtTime(0, now + d);
      v.src.stop(now + d + 0.02);
    } catch (e) {}
  });
}
function sampleLoop(i, pitch = 1) {
  return sampleStart(i, pitch, true);
}
function sampleRandomPitch(i, min = 0.5, max = 1.7) {
  min = Number(min);
  max = Number(max);
  if (!Number.isFinite(min) || !Number.isFinite(max)) return;
  return sampleStart(i, Math.min(min, max) + Math.random() * Math.abs(max - min));
}
function spieleSample(i) {
  return sampleStart(i);
} // Kompatibilität mit alten Projekten

// 05 · Eigene Audiodateien laden
async function decodeSound(i) {
  buffers[i] = null;
  if (!sounds[i] || !context) return;
  try {
    const raw = await sounds[i].file.arrayBuffer();
    buffers[i] = await context.decodeAudioData(raw);
    $('filename' + i).textContent = sounds[i].name + ' · bereit';
  } catch (e) {
    $('filename' + i).textContent = sounds[i].name + ' · Format nicht abspielbar';
    message(
      'Dieser Browser kann ' + sounds[i].name + ' nicht dekodieren. Bitte MP3 oder WAV versuchen.'
    );
  }
}
async function addFile(i, file) {
  if (!file) return;
  if (sounds[i]) URL.revokeObjectURL(sounds[i].url);
  const url = URL.createObjectURL(file);
  sounds[i] = { url, name: file.name, file };
  $('filename' + i).textContent = file.name + ' · bereit';
  message('Datei geladen: ' + file.name + ' (Audio aktivieren, dann testen)');
  await decodeSound(i);
  labels();
}

// 06 · JavaScript-Editor und Berührungen
// Hier führe ich den Inhalt des Editors als JavaScript aus. Die Liste names macht unsere Klangfunktionen verfügbar. Sie ist keine Sandbox.
function runCode() {
  try {
    const names = [
      'spieleTon',
      'spieleSample',
      'sampleStart',
      'sampleStop',
      'sampleLoop',
      'sampleRandomPitch',
      'sampleLautstaerke',
      'sampleFadeOut',
      'sampleDelay',
      'sampleReverb',
      'samplePitch',
      'sampleFilter',
      'sampleSegment',
    ];
    const f = new Function(
      ...names,
      $('editor').value +
        '\nreturn {start:typeof beruehrungStart==="function"?beruehrungStart:(typeof beruehrung==="function"?beruehrung:null),end:typeof beruehrungEnde==="function"?beruehrungEnde:null};'
    );
    const r = f(
      ...names.map(
        (n) =>
          ({
            spieleTon,
            spieleSample,
            sampleStart,
            sampleStop,
            sampleLoop,
            sampleRandomPitch,
            sampleLautstaerke,
            sampleFadeOut,
            sampleDelay,
            sampleReverb,
            samplePitch,
            sampleFilter,
            sampleSegment,
          })[n]
      )
    );
    if (!r.start) throw Error('Funktion beruehrungStart(flaeche) oder beruehrung(flaeche) fehlt');
    onDown = r.start;
    onUp = r.end || (() => {});
    message('Programm läuft: Berühren und Loslassen testen.');
    return true;
  } catch (e) {
    message('Codefehler: ' + e.message);
  }
}

// Hier treffen Bildschirmtasten und Board-Signale zusammen. Das Argument hardware brauche ich für die getrennten Tests im Lernpfad.
function padDown(i, hardware = false) {
  if (![3, 6, 7, 8].includes(step)) return;
  hit(i, hardware);
  if (!validPad(i) || pressedPads[i]) return;
  pressedPads[i] = true;
  document.querySelectorAll('.pad')[i].classList.add('lit');
  try {
    if (settings[i].mode === 'code') onDown(i);
    else if (settings[i].mode === 'hold') sampleLoop(i);
    else if (settings[i].mode === 'loop') {
      if (voices[i].length) sampleStop(i);
      else sampleLoop(i);
    } else sampleStart(i);
  } catch (e) {
    message('Codefehler: ' + e.message);
  }
}
function padUp(i) {
  if (!validPad(i) || !pressedPads[i]) return;
  pressedPads[i] = false;
  document.querySelectorAll('.pad')[i].classList.remove('lit');
  try {
    if (settings[i].mode === 'code') onUp(i);
    else if (settings[i].mode === 'hold') sampleStop(i);
  } catch (e) {
    message('Codefehler: ' + e.message);
  }
}

// 07 · Mischpult
// Pro Regler definiere ich Schlüssel, Beschriftung, Minimum, Maximum, Schrittweite und Anzeigeformat.
const FX_FIELDS = [
  ['pitch', 'Pitch / Speed', 0.5, 2, 0.05, (v) => v.toFixed(2) + '×'],
  ['volume', 'Lautstärke', 0, 1, 0.01, (v) => Math.round(v * 100) + ' %'],
  ['filter', 'Lowpass-Filter', 100, 18000, 100, (v) => Math.round(v) + ' Hz'],
  ['delay', 'Delay-Zeit', 0, 1.5, 0.05, (v) => Math.round(v * 1000) + ' ms'],
  ['feedback', 'Delay-Feedback', 0, 0.8, 0.05, (v) => Math.round(v * 100) + ' %'],
  ['reverb', 'Hall', 0, 1, 0.05, (v) => Math.round(v * 100) + ' %'],
];
function buildFX() {
  const root = $('fxgrid');
  for (let i = 0; i < 3; i++) {
    const card = document.createElement('div');
    card.className = 'fxchannel';
    card.innerHTML =
      '<h3>🎚️ Fläche ' +
      (i + 1) +
      '</h3><label for="mode' +
      i +
      '">Spielmodus</label><select id="mode' +
      i +
      '"><option value="code">JavaScript-Code</option><option value="hold">Hold · nur bei Berührung</option><option value="loop">Loop · ein/aus</option><option value="one">Einmal abspielen</option></select><div id="sliders' +
      i +
      '"></div><button class="secondary" type="button" data-test="' +
      i +
      '">▶ Testen</button>';
    root.append(card);
    const mode = $('mode' + i);
    mode.value = settings[i].mode;
    mode.onchange = () => {
      settings[i].mode = mode.value;
      sampleStop(i);
    };
    card.querySelector('[data-test]').onclick = () => {
      if (!ensureAudio()) return;
      sampleStart(i);
    };
    for (const [key, label, min, max, step, fmt] of FX_FIELDS) {
      const row = document.createElement('div');
      const id = 'fx' + i + key;
      row.innerHTML =
        '<label for="' +
        id +
        '"><span>' +
        label +
        '</span><output id="val' +
        i +
        key +
        '"></output></label><input id="' +
        id +
        '" type="range" min="' +
        min +
        '" max="' +
        max +
        '" step="' +
        step +
        '">';
      $('sliders' + i).append(row);
      $(id).addEventListener('input', (e) => {
        setFX(i, key, Number(e.target.value));
      });
    }
  }
  for (let i = 0; i < 3; i++) syncFX(i);
}
function syncFX(i) {
  if (!$('mode' + i)) return;
  $('mode' + i).value = settings[i].mode;
  for (const [key, label, min, max, step, fmt] of FX_FIELDS) {
    const input = $('fx' + i + key);
    if (document.activeElement !== input) input.value = settings[i][key];
    $('val' + i + key).textContent = fmt(settings[i][key]);
  }
  if (typeof updateFXSummary === 'function') updateFXSummary();
}
$('fxreset').onclick = () => {
  for (let i = 0; i < 3; i++) {
    Object.assign(settings[i], {
      volume: 0.75,
      delay: 0,
      feedback: 0,
      reverb: 0,
      pitch: 1,
      filter: 18000,
      mode: 'one',
    });
    updateGraph(i);
    syncFX(i);
  }
  message('Live-FX zurückgesetzt.');
};
buildFX();

$('enable').addEventListener('click', startAudio);

// 08 · Bildschirmtasten und Eingaben
function activatePad(i) {
  if (sounds[i] && !buffers[i]) {
    startAudio().then(() => {
      if (buffers[i]) {
        padDown(i);
        setTimeout(() => padUp(i), 180);
      }
    });
    return;
  }
  if (context && context.state === 'running') {
    padDown(i);
    return;
  }
  const pending = unlockAudio();
  Promise.resolve(pending)
    .then(() => {
      if (context && context.state === 'running') {
        padDown(i);
        setTimeout(() => padUp(i), 180);
      } else $('status').textContent = 'Audio ist ' + (context ? context.state : 'nicht verfügbar');
    })
    .catch((e) => ($('status').textContent = 'Audio-Fehler: ' + e.message));
}

document.querySelectorAll('[data-pad]').forEach((b) => {
  const i = Number(b.dataset.pad);
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    activatePad(i);
  });
  b.addEventListener('pointerup', () => padUp(i));
  b.addEventListener('pointercancel', () => padUp(i));
  b.addEventListener('lostpointercapture', () => padUp(i));
});
document
  .querySelectorAll('[data-file]')
  .forEach((el) =>
    el.addEventListener('change', () => addFile(Number(el.dataset.file), el.files[0]))
  );
$('run').addEventListener('click', () => {
  if (runCode()) credit('editor');
});
$('save').addEventListener('click', () => {
  try {
    localStorage.setItem('klangbilder.github.code', $('editor').value);
    message('Code auf diesem Gerät gespeichert. Audio-Dateien bitte später erneut auswählen.');
  } catch (e) {
    message('Speichern hier nicht möglich. Bitte Code herunterladen.');
  }
});

// 09 · Projektdateien
// Ich speichere Code, Effekte und eigene Sounds zusammen. Bitte berücksichtigt beim Ändern des Formats auch bereits exportierte Projekte.
function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || Error('Datei nicht lesbar'));
    reader.readAsDataURL(file);
  });
}
async function exportProject() {
  try {
    const enteredName = $('projectName').value.trim();
    if (!enteredName) {
      $('projectName').focus();
      message('Gib zuerst deinem Programm einen Namen.');
      return;
    }
    const safeName =
      enteredName
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9_-]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 65) || 'Projekt';
    message('Projekt wird zusammengestellt …');
    const audio = [];
    for (let i = 0; i < 3; i++) {
      const s = sounds[i];
      audio.push(s ? { name: s.name, data: await readAsDataURL(s.file) } : null);
    }
    const project = {
      format: 'klingende-bilder',
      version: 1,
      name: enteredName,
      code: $('editor').value,
      audio,
      fx: settings.map((s) => ({ ...s })),
    };
    const blob = new Blob([JSON.stringify(project)], { type: 'application/json' });
    const url = URL.createObjectURL(blob),
      a = document.createElement('a');
    a.href = url;
    a.download = 'Klingendes_Bild_' + safeName + '.json';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    message('Projekt heruntergeladen – JavaScript und Sounds in einer Datei.');
  } catch (e) {
    message('Export fehlgeschlagen: ' + e.message);
  }
}

// Beim Import prüfe ich die Datei und frage nach, bevor ich den enthaltenen Code ausführe.
async function importProject(file) {
  if (!file) return;
  try {
    if (file.size > 80 * 1024 * 1024) throw Error('Projektdatei zu groß (maximal 80 MB)');
    const project = JSON.parse(await file.text());
    if (
      project.format !== 'klingende-bilder' ||
      project.version !== 1 ||
      typeof project.code !== 'string' ||
      !Array.isArray(project.audio) ||
      project.audio.length !== 3
    )
      throw Error('Keine gültige Klangbilder-Projektdatei');
    const restored = [];
    for (let i = 0; i < 3; i++) {
      const item = project.audio[i];
      if (item === null) {
        restored.push(null);
        continue;
      }
      if (
        !item ||
        typeof item.name !== 'string' ||
        typeof item.data !== 'string' ||
        !/^data:(audio\/|application\/octet-stream)/.test(item.data)
      )
        throw Error('Ungültiger Sound bei Fläche ' + (i + 1));
      const response = await fetch(item.data);
      const blob = await response.blob();
      if (blob.size > 20 * 1024 * 1024) throw Error('Sound zu groß bei Fläche ' + (i + 1));
      restored.push(new File([blob], item.name, { type: blob.type }));
    }
    delete baseline.editor;
    $('editor').value = project.code;
    $('projectName').value = typeof project.name === 'string' ? project.name : '';
    for (let i = 0; i < 3; i++) {
      if (sounds[i]) URL.revokeObjectURL(sounds[i].url);
      buffers[i] = null;
      sampleStop(i);
      if (restored[i]) {
        const f = restored[i];
        sounds[i] = { url: URL.createObjectURL(f), name: f.name, file: f };
        $('filename' + i).textContent = f.name + ' · importiert';
      } else {
        sounds[i] = null;
        $('filename' + i).textContent = 'Workshop-Sound';
      }
    }
    labels();
    if (Array.isArray(project.fx)) {
      for (let i = 0; i < 3; i++) {
        const p = project.fx[i] || {};
        for (const [key, label, min, max] of FX_FIELDS) {
          if (p[key] !== undefined) settings[i][key] = clamp(p[key], min, max, settings[i][key]);
        }
        settings[i].mode = ['code', 'hold', 'loop', 'one'].includes(p.mode) ? p.mode : 'one';
        updateGraph(i);
        syncFX(i);
      }
    }
    for (let i = 0; i < 3; i++) if (context && sounds[i]) await decodeSound(i);
    if (confirm('Nur für vertrauenswürdige Projekte. Mitgelieferten JavaScript-Code ausführen?'))
      runCode();
    else {
      onDown = onUp = () => {};
      message('Klänge geladen. Code inaktiv.');
      return;
    }
    message('Projekt importiert: Code, Sounds und Live-FX bereit. Audio einschalten und testen.');
  } catch (e) {
    message('Import fehlgeschlagen: ' + e.message);
  }
}
$('export').addEventListener('click', exportProject);
$('import').addEventListener('change', (e) => importProject(e.target.files[0]));
$('reset').addEventListener('click', () => {
  if (confirm('Code zurücksetzen?')) {
    $('editor').value = starter;
    runCode();
  }
});
try {
  $('editor').value = localStorage.getItem('klangbilder.github.code') || starter;
} catch (e) {
  $('editor').value = starter;
}
runCode();

// 10 · ESP32 über Bluetooth
// Die beiden UUIDs müssen zur Firmware passen. Ich frage den Service erst nach der Geräteauswahl ab.
// BLE-Verbindung für HTTPS-Webseite (Chrome/Edge unter Android, Windows, macOS).
const BLE_SERVICE = '1d94a1b0-bac0-4c32-a221-54d4d917f110';
const BLE_TOUCH = '1d94a1b1-bac0-4c32-a221-54d4d917f110';
let bleDevice = null,
  bleChar = null;
function bleStatus(s) {
  $('bleStatus').textContent = s;
}
function disconnected() {
  connection(false);
  $('stopAll').click();
  bleChar = null;
  bleDevice = null;
  $('bleConnect').hidden = false;
  $('bleDisconnect').hidden = true;
  bleStatus('Bluetooth getrennt. WLAN oder Simulation weiterhin möglich.');
}

// D:0 und U:0 stehen für Drücken und Loslassen der ersten Fläche. Einzelne Ziffern behandle ich als kurze Berührung.
function onBleTouch(e) {
  if (!connected) return;
  const value = new TextDecoder().decode(e.target.value);
  if (!value.trim()) return;
  const pad = Number(value.trim());
  if (/^D:[012]$/.test(value.trim())) padDown(Number(value.trim().slice(2)), true);
  else if (/^U:[012]$/.test(value.trim())) padUp(Number(value.trim().slice(2)));
  else if (Number.isInteger(pad) && pad >= 0 && pad < 3) {
    padDown(pad, true);
    setTimeout(() => padUp(pad), 120);
  }
}
$('bleConnect').addEventListener('click', async () => {
  if (!navigator.bluetooth) {
    bleStatus(
      'Web Bluetooth nicht verfügbar. Android Chrome / Desktop Chrome oder Edge über HTTPS benutzen; iPhone Safari: ESP-WLAN.'
    );
    return;
  }
  $('bleConnect').disabled = true;
  let phase = 'Geräteauswahl';
  try {
    bleStatus('Wähle nur dein Klangbild aus.');
    const device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [BLE_SERVICE],
    });
    const digits = device.name?.match(/\d+/g) || [];
    if (
      $('num').value &&
      !digits.includes($('num').value) &&
      !confirm(
        'Du suchst Board ' +
          $('num').value +
          '. Gewählt ist ' +
          (device.name || 'ein Gerät ohne Namen') +
          '. Ist das dein Board?'
      )
    )
      return;
    bleDevice = device;
    device.addEventListener('gattserverdisconnected', disconnected);
    phase = 'Verbindung';
    bleStatus(phase + ' …');
    const gatt = await device.gatt.connect();
    phase = 'Klangbild-Service';
    bleStatus(phase + ' …');
    const service = await gatt.getPrimaryService(BLE_SERVICE);
    phase = 'Touch-Kanal';
    bleStatus(phase + ' …');
    bleChar = await service.getCharacteristic(BLE_TOUCH);
    phase = 'Touch-Benachrichtigungen';
    bleStatus(phase + ' …');
    await bleChar.startNotifications();
    bleChar.addEventListener('characteristicvaluechanged', onBleTouch);
    $('bleConnect').hidden = true;
    $('bleDisconnect').hidden = false;
    connection(true);
    bleStatus(
      'Bluetooth verbunden: ' + (device.name || 'Klangbild') + '. Jetzt die Touchflächen berühren.'
    );
  } catch (e) {
    if (bleDevice) {
      bleDevice.removeEventListener('gattserverdisconnected', disconnected);
      bleDevice.gatt?.disconnect();
      bleDevice = null;
      bleChar = null;
    }
    bleStatus(phase + ' · ' + e.name + ' · ' + e.message);
  } finally {
    $('bleConnect').disabled = false;
  }
});
$('bleDisconnect').addEventListener('click', () => {
  if (bleDevice && bleDevice.gatt.connected) bleDevice.gatt.disconnect();
  else disconnected();
});

$('calibrateButton').addEventListener('click', async () => {
  if (location.hostname !== '192.168.4.1') {
    $('calibrationStatus').textContent =
      'Bitte zuerst das ESP-WLAN verbinden und http://192.168.4.1 öffnen.';
    return;
  }
  if (!confirm('Sind alle Kabel und Farbflächen angeschlossen und werden gerade NICHT berührt?'))
    return;
  $('calibrateButton').disabled = true;
  $('calibrationStatus').textContent = 'Kalibriere… bitte nichts berühren.';
  try {
    const r = await fetch('/calibrate', { method: 'POST' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    [0, 1, 2].forEach(padUp);
    $('calibrationStatus').textContent =
      'Kalibrierung abgeschlossen. Flächen jetzt einzeln testen.';
  } catch (e) {
    $('calibrationStatus').textContent = 'Kalibrierung fehlgeschlagen: ' + e.message;
  } finally {
    $('calibrateButton').disabled = false;
  }
});

// 11 · Direkte WLAN-Verbindung
// Das regelmäßige Abfragen aktiviere ich nur auf der lokalen Adresse des Boards.
let lastTouchEvent = null;
let espOnline = false;
async function readTouch() {
  try {
    const r = await fetch('/touch', { cache: 'no-store' });
    if (!r.ok) return;
    const d = await r.json();
    if (!espOnline) {
      espOnline = true;
      $('status').textContent = 'ESP32 verbunden · Audio auf diesem Laptop';
    }
    if (Array.isArray(d.raw) && Array.isArray(d.baseline)) {
      $('touchValues').textContent =
        'Gerät: ' +
        (d.device || 'ESP32') +
        '\n' +
        d.raw
          .map(
            (v, i) =>
              'Fläche ' +
              (i + 1) +
              ' (GPIO ' +
              [4, 27, 32][i] +
              '): Rohwert ' +
              v +
              ' · Basis ' +
              d.baseline[i] +
              ' · Schwellwert ' +
              d.threshold[i]
          )
          .join('\n');
    }
    if (Array.isArray(d.pressed)) {
      d.pressed.forEach((on, i) => (on ? padDown(i, true) : padUp(i)));
    } else if (lastTouchEvent !== null && d.event !== lastTouchEvent && validPad(d.flaeche)) {
      padDown(d.flaeche, true);
      setTimeout(() => padUp(d.flaeche), 150);
    }
    lastTouchEvent = d.event;
  } catch (e) {}
}
if (location.hostname === '192.168.4.1') setInterval(readTouch, 70);

// 12 · Sample-Ausschnitte und Effektwerte für den Editor
function sampleSegment(i, start = 0, duration = 1, pitch = 1) {
  i = Number(i);
  if (!validPad(i) || !ensureAudio()) return;
  const buffer = buffers[i] || (!sounds[i] && groove(i));
  if (!buffer) {
    spieleTon(frequencies[i], duration);
    return;
  }
  const offset = clamp(start, 0, Math.max(0, buffer.duration - 0.01), 0);
  const span = clamp(duration, 0.02, Math.max(0.02, buffer.duration - offset), 1);
  const src = context.createBufferSource(),
    gain = context.createGain();
  src.buffer = buffer;
  src.playbackRate.value = clamp(pitch, 0.25, 4, 1) * settings[i].pitch;
  src.connect(gain).connect(audioGraph(i).input);
  const voice = { src, gain, baseRate: pitch };
  voices[i].push(voice);
  src.onended = () => {
    voices[i] = voices[i].filter((v) => v !== voice);
    try {
      src.disconnect();
      gain.disconnect();
    } catch (e) {}
  };
  src.start(context.currentTime, offset, span);
  return voice;
}
function updateFXSummary() {
  const el = $('fxCodeSummary');
  if (!el) return;
  el.textContent = settings
    .map(
      (s, i) =>
        `Fläche ${i + 1} · ${s.mode}\nsamplePitch(${i}, ${s.pitch});  sampleLautstaerke(${i}, ${s.volume});\nsampleFilter(${i}, ${s.filter});  sampleDelay(${i}, ${s.delay}, ${s.feedback});\nsampleReverb(${i}, ${s.reverb});`
    )
    .join('\n\n');
}
$('copyFX').onclick = () => {
  delete baseline.editor;
  $('editor').value +=
    '\n\n// Aktuelle Effekte\n' +
    settings
      .map(
        (s, i) =>
          `samplePitch(${i},${s.pitch});\nsampleLautstaerke(${i},${s.volume});\nsampleFilter(${i},${s.filter});\nsampleDelay(${i},${s.delay},${s.feedback});\nsampleReverb(${i},${s.reverb});`
      )
      .join('\n');
  message('Effektwerte in den Editor kopiert.');
};
$('stopAll').onclick = () => {
  for (let i = 0; i < 3; i++) {
    sampleStop(i);
    pressedPads[i] = false;
    document.querySelectorAll('.pad')[i].classList.remove('lit');
  }
  if (context) {
    for (const g of graphs)
      if (g) {
        g.feedback.gain.setValueAtTime(0, context.currentTime);
        g.delayWet.gain.setValueAtTime(0, context.currentTime);
        g.reverbWet.gain.setValueAtTime(0, context.currentTime);
      }
  }
  message('Alle Samples gestoppt (Effektschwänze können kurz ausklingen).');
};
$('clearSamples').onclick = () => {
  if (!confirm('Alle hochgeladenen Samples löschen?')) return;
  for (let i = 0; i < 3; i++) {
    sampleStop(i);
    if (sounds[i]) URL.revokeObjectURL(sounds[i].url);
    sounds[i] = null;
    buffers[i] = null;
    $('filename' + i).textContent = 'Workshop-Sound';
    const el = document.querySelector(`[data-file="${i}"]`);
    if (el) el.value = '';
  }
  labels();
  message('Samples gelöscht.');
};

// 13 · Mikrofon
// Ich lasse nur eine Aufnahme gleichzeitig zu. Nach der Aufnahme gebe ich die Mikrofonspuren wieder frei.
let activeRecording = null;
async function startRecording(i) {
  if (activeRecording) {
    message('Bitte zuerst die laufende Aufnahme stoppen.');
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
    message(
      'Mikrofonaufnahme in diesem Browser nicht verfügbar. Auf dem iPhone Sprachmemos verwenden und über Dateien auswählen.'
    );
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const supported = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((t) =>
      MediaRecorder.isTypeSupported(t)
    );
    const rec = supported
      ? new MediaRecorder(stream, { mimeType: supported })
      : new MediaRecorder(stream);
    const chunks = [];
    activeRecording = { rec, stream, i };
    rec.ondataavailable = (e) => {
      if (e.data?.size) chunks.push(e.data);
    };
    rec.onstop = async () => {
      try {
        const type = rec.mimeType || 'audio/webm';
        const ext = type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm';
        const file = new File([new Blob(chunks, { type })], `aufnahme-flaeche-${i + 1}.${ext}`, {
          type,
        });
        await addFile(i, file);
        message('Mikrofonaufnahme geladen: Fläche ' + (i + 1));
      } catch (e) {
        message('Aufnahmefehler: ' + e.message);
      } finally {
        stream.getTracks().forEach((t) => t.stop());
        activeRecording = null;
        document.querySelectorAll('.recButton').forEach((b) => (b.disabled = false));
        document.querySelector(`[data-rec-stop="${i}"]`).disabled = true;
      }
    };
    rec.start();
    document.querySelectorAll('.recButton').forEach((b) => (b.disabled = true));
    document.querySelector(`[data-rec-stop="${i}"]`).disabled = false;
    message('Aufnahme läuft · Fläche ' + (i + 1));
  } catch (e) {
    message(
      'Mikrofon nicht verfügbar: ' +
        e.message +
        ' – alternativ iPhone-Sprachmemo in Dateien sichern.'
    );
  }
}
document
  .querySelectorAll('[data-rec]')
  .forEach((b) => (b.onclick = () => startRecording(Number(b.dataset.rec))));
document.querySelectorAll('[data-rec-stop]').forEach(
  (b) =>
    (b.onclick = () => {
      if (
        activeRecording?.i === Number(b.dataset.recStop) &&
        activeRecording.rec.state === 'recording'
      )
        activeRecording.rec.stop();
    })
);
updateFXSummary();

// 14 · Kurswahl und Texte
// Über STANDARDKURS wähle ich die Vorgabe. Mit ?kurs=kinder öffnet ihr den Kurs mit aufklappbarem Mischpult.
// Kurswahl für die ganze Webseite: 'code' oder 'kinder'. Ein Kurslink hat Vorrang.
const STANDARDKURS = 'code';
const kinder = (new URLSearchParams(location.search).get('kurs') || STANDARDKURS) === 'kinder';
const kursURL = kinder
  ? 'https://jnicolay.github.io/code-trifft-kunst/?kurs=kinder'
  : 'https://ogy.de/ada-sound';
if (kinder) {
  const link = document.querySelector('.url');
  link.href = kursURL;
  link.textContent = kursURL;
}

// Je Schritt verwende ich drei Texte für Navigation, Überschrift und Unterzeile. Die Aufgaben selbst findet ihr im HTML unter #pages.
const lessons = [
  ['Check-in', 'Bist du am Start?', 'Erst einchecken, dann aufdrehen.'],
  ['Browser', 'Bluefy, wer?', 'Dein Handy lernt heute Bluetooth.'],
  ['Board', 'Finde dein Board', 'Klein, grün oder schwarz und ziemlich sensibel.'],
  ['Soundcheck', 'Mach mal Lärm!', 'Beat + Melodie + Bass • 96 BPM'],
  ['Skizze', 'Dein Bild hat fünf Minuten', 'Ein Stift und eine grobe Idee reichen.'],
  ['Atelier', 'Farbe bekennen', 'Jetzt wird die Skizze zur Leinwand.'],
  ['Samples', 'Sammle Sounds', 'Was, wenn die Sonne plötzlich miaut?'],
  ['Kabel', 'Strippen ziehen', 'Vorne Kunst, hinten Technik.'],
  ['Code', 'Code-Takeover!', 'Hack deinen Sound und spiel dein erstes Set.'],
  ['Abschluss', 'Deine Premiere!', 'Vom ersten Beat zum eigenen Instrument.'],
];
let hacked = false;
const shortLinks = ['Bootcamps ↗', 'Workshops ↗', 'Spenden ↗'];
const links = [...document.querySelectorAll('.offers b')];
const longLinks = links.map((el) => el.textContent);
function alignBrand() {
  const title = document.querySelector('header>div');
  document.querySelector('header').style.setProperty('--brandHeight', title.offsetHeight + 'px');
}
new ResizeObserver(alignBrand).observe(document.querySelector('header>div'));

// 15 · Eigene Codeänderungen
// Ich merke mir den Zustand vor der ersten Eingabe. credit() prüft nach dem Ausführen, ob sich der Code verändert hat.
let baseline = {};
const canonical = (v) => v.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '').replace(/[\s;]/g, '');
function trackEdit(e) {
  const el = e.target;
  if (step === 8 && e.isTrusted && !(el.id in baseline)) baseline[el.id] = canonical(el.value);
}
for (const id of ['editor', 'live'])
  document.addEventListener('beforeinput', (e) => {
    if (e.target.id === id) trackEdit(e);
  });
function credit(id) {
  const value = canonical($(id).value);
  if (step !== 8 || !value || !(id in baseline) || baseline[id] === value) return;
  if (id === 'live' && tricks.some((t) => canonical(t[1]) === value)) return;
  if (id === 'editor' && value === canonical(starter)) return;
  hacked = true;
  refresh();
}

// 16 · Zustand und Aufbau der Oberfläche
// step ist die aktuelle Seite. max ist der höchste erreichte Schritt, damit beim Zurückgehen die Navigation erhalten bleibt.
let step = 0,
  max = 0,
  connected = false,
  demo = false,
  deadline = 0;

// Mit Sets zähle ich jede Fläche nur einmal. Tasten, Pins und fertiges Bild prüfe ich getrennt.
const taps = new Set(),
  pins = new Set(),
  canvasPins = new Set();
const [base, pads, soundsUI, fx, code, save, help] = document.querySelectorAll('main>section');
const pages = [...$('pages').children],
  nav = document.querySelector('nav');
const ok = (id) => $(id).checked;
const show = (id, yes) => ($(id).hidden = !yes);
base.querySelector('h2').remove();
base.querySelector('.notice').remove();
$('connect').append($('bleConnect'), $('bleDisconnect'), $('bleStatus'));
$('stage').append(base, pads, soundsUI, code, fx, save, help);
if (kinder) {
  const drawer = document.createElement('details');
  drawer.id = 'mixer';
  drawer.innerHTML = '<summary>🎚️ Extra · Live-FX-Mischpult</summary>';
  fx.querySelector('h2').remove();
  drawer.append(...fx.childNodes);
  fx.append(drawer);
  $('codeDetails')
    .querySelector('p')
    .append(' Den Spielmodus findest du unten im Live-FX-Mischpult.');
} else {
  const choices = document.createElement('div');
  choices.className = 'soft';
  choices.innerHTML = '<strong>Welche Fläche hört auf deinen Code?</strong>';
  for (let i = 0; i < 3; i++) {
    const mode = $('mode' + i),
      label = mode.previousElementSibling;
    label.textContent = 'Fläche ' + (i + 1) + ' · Spielmodus';
    choices.append(label, mode);
  }
  $('run').parentElement.after(choices);
  $('copyFX').after($('fxreset'));
}

base.append($('message'));
for (const target of [soundsUI, save, code]) {
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  target.append(status);
  new MutationObserver(() => {
    status.textContent = $('message').textContent;
  }).observe($('message'), { childList: true });
}
pads.querySelector('h2').textContent = 'Deine drei Flächen';
$('enable').textContent = 'Ton aktivieren';
const keys = [...pads.querySelectorAll('[data-pad]')];
keys.forEach((b, i) => {
  b.onkeydown = (e) => {
    if ([' ', 'Enter'].includes(e.key)) {
      e.preventDefault();
      if (!e.repeat) activatePad(i);
    }
  };
  b.onkeyup = b.onblur = () => padUp(i);
});
function labels() {
  keys.forEach((b, i) => {
    b.innerHTML = '0' + (i + 1) + '<br>' + (sounds[i] ? 'Sample' : names[i]);
    if (!sounds[i]) $('filename' + i).textContent = names[i] + ' · eingebaut';
  });
}
function hit(i, hardware) {
  if (step === 3) (hardware ? pins : taps).add(i);
  if (step === 7 && hardware && ok('wired')) canvasPins.add(i);
  refresh();
}
function connection(state) {
  connected = state;
  if (state) demo = false;
  if (!state) canvasPins.clear();
  refresh();
}
function report(set) {
  return [0, 1, 2].map((n) => (set.has(n) ? '✓' : '○') + (n + 1)).join('  ');
}

// 17 · Freigabe der nächsten Aufgabe
// Ich aktualisiere hier Hinweise und Häkchen. Für einen Seitenwechsel verwende ich go().
// Die Bestätigung steht direkt bei „Weiter“. So bleibt sie auch auf kleinen Displays sichtbar.
const soundCheck = $('heard').closest('label');
$('done').before(soundCheck);
soundCheck.className = 'box';
soundCheck.style.display = 'block';
soundCheck.style.cursor = 'pointer';
$('heard').addEventListener('change', refresh);
$('next').setAttribute('aria-describedby', 'done');

function refresh() {
  soundCheck.hidden = step !== 3;
  const correct = document.querySelector('[name=quiz]:checked')?.value === 'a';
  const number = /^[0-9]+$/.test($('num').value);
  const ready = number && ok('power'),
    linked = connected || demo;
  show('skip', !connected && !demo);
  show('wire', number);
  $('number').textContent = $('num').value;
  show('pair', ready);
  $('num').disabled = connected;
  pages[1].querySelector('.win').hidden = !ok('browserOK');
  show('art', ok('paint'));
  show('drying', ok('ink') && ok('apart'));
  show('simLine', demo);
  show('assembly', ok('dry'));
  show('rejoin', ok('wired'));
  $('linked').checked = connected;
  $('bleWin').textContent = connected
    ? 'Hacker-Skill! Dein Board ist verbunden.'
    : demo
      ? 'Demo aktiv · Du spielst auf dem Bildschirm.'
      : '';
  show('demo', !connected && !demo);
  $('report').innerText =
    'Tasten   ' + report(taps) + (demo ? '' : '\nTouch-Pins   ' + report(pins));
  $('real').textContent = demo
    ? 'Demo · Teste die Tasten am Bildschirm.'
    : 'Bildkontakte   ' + report(canvasPins);
  // Jeder Eintrag gehört zum gleich nummerierten Schritt. Der letzte hat keinen Weiter-Button.
  const pass = [
    correct,
    ok('browserOK'),
    (ready && connected) || demo,
    // Die Testreihen dienen zur Diagnose. Ein verpasstes Bluetooth-Signal soll niemanden blockieren.
    ok('heard'),
    ok('plan'),
    ok('paint') && ok('ink') && ok('apart'),
    true,
    demo
      ? ok('simDone')
      : ok('dry') && ok('wired') && connected && canvasPins.size === 3 && ok('tested'),
    hacked,
    false,
  ][step];
  $('next').disabled = !pass;
  $('done').textContent = pass
    ? [
        '',
        '',
        demo
          ? 'Deine virtuelle Band wartet.'
          : 'Hacker-Skill freigeschaltet! Weiter zum Soundcheck.',
        'Soundcheck bestanden. Die Nachbarn kennen den Beat jetzt auch.',
        'Skizze im Gepäck? Ab nach vorne!',
        '',
        'Speicher dein Projekt, damit die Sounds morgen noch da sind.',
        demo
          ? 'Deine virtuelle Bühne steht.'
          : 'Gandalf-Skill freigeschaltet! Du kannst jetzt mit Farbe zaubern.',
        'Code geändert und ausgeführt! Dein Abschluss wartet.',
      ][step]
    : step === 8
      ? 'Ändere einen Wert in der Code-Bar und tippe auf Play. Oder bearbeite das JavaScript und starte dein Programm.'
      : '';
  if (step === 3) {
    const missing = [0, 1, 2].filter((i) => !pins.has(i)).map((i) => i + 1);
    const note = demo || !missing.length ? '' : ' Noch kein Signal von Pin ' + missing.join(', ') + '. Du kannst trotzdem weiter.';
    $('pinHint').textContent = demo ? 'Demo · Die Pin-Prüfung entfällt.' :
      missing.length ? 'Teste die Pins einzeln. Der Pin-Test ist freiwillig.' : 'Pin-Check geschafft!';
    $('done').textContent = (pass ? 'Soundcheck bestätigt!' :
      'Teste die Sounds und setze das Häkchen direkt hier oben.') + note;
  }
  if (step === 7 && !pass) {
    $('done').textContent = demo ? 'Bestätige oben den Demo-Test.' :
      !ok('dry') ? 'Bestätige oben, dass dein Bild trocken ist.' :
      !ok('wired') ? 'Bestätige die Verkabelung.' :
      !connected ? 'Verbinde dein Board oder wähle den Demo-Modus.' :
      canvasPins.size < 3 ? 'Berühre am Bild noch Fläche ' +
        [0, 1, 2].filter((i) => !canvasPins.has(i)).map((i) => i + 1).join(', ') + '.' :
      'Setze das Häkchen bei „Jede Fläche spielt ihren eigenen Sound“.';
  }
  labels();
}

// 18 · Skizzentimer
// Ich rechne mit einer festen Endzeit, damit die Anzeige nach einem Tabwechsel wieder stimmt.
function tick() {
  if (!deadline) return;
  const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  $('time').textContent =
    String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
  show('timeout', seconds === 0);
}
$('again').onclick = () => {
  deadline = Date.now() + 300000;
  tick();
};
setInterval(tick, 400);

// 19 · Seitenwechsel
// Hier entscheide ich, welche Werkzeuge im jeweiligen Schritt sichtbar sind. Die Audioelemente bleiben beim Wechsel erhalten.
function go(n) {
  if (n === 9 && !hacked) return;
  if (n !== 9) $('preview').querySelector('video')?.pause();
  if (activeRecording) {
    alert('Stoppe zuerst deine Aufnahme.');
    return;
  }
  if (step !== n && context) $('stopAll').click();
  const compact = n > 0 && n < 9;
  document.body.classList.toggle('compact', compact);
  links.forEach((b, i) => (b.textContent = (compact ? shortLinks : longLinks)[i]));
  alignBrand();
  step = n;
  max = Math.max(n, max);
  pages.forEach((p, i) => (p.hidden = i !== n));
  $('count').textContent = n + ' / 9';
  $('tag').textContent = 'STEP 0' + n + ' ✦ ' + lessons[n][0].toUpperCase();
  $('title').textContent = lessons[n][1];
  $('subtitle').textContent = lessons[n][2];
  nav.replaceChildren();
  lessons.slice(0, max + 1).forEach(([name], i) => {
    let b = document.createElement('button');
    b.textContent = i + ' ' + name;
    b.onclick = () => go(i);
    if (i === n) b.setAttribute('aria-current', 'step');
    nav.append(b);
  });
  nav.hidden = max === 0;
  $('back').hidden = !n;
  $('next').hidden = n === 9;
  $('next').textContent = n === 8 ? 'Zum Abschluss →' : 'Weiter →';
  const play = [3, 6, 7, 8].includes(n);
  base.hidden = pads.hidden = !play;
  soundsUI.hidden = n !== 6;
  code.hidden = n !== 8;
  fx.hidden = n !== 8 || !kinder;
  save.hidden = n < 6 || n === 9;
  help.hidden = ![2, 3, 7, 8].includes(n);
  $('linkbox').hidden = !(play || n === 2);
  $('linkbox').className = n === 2 || n === 7 ? '' : 'box';
  if (n === 2 || n === 7) $(n === 2 ? 'socket' : 'socket2').append($('linkbox'));
  else pads.after($('linkbox'));
  if (n === 4 && !deadline) $('again').click();
  if (n === 7 && !connected && !demo) $('tested').checked = false;
  if (play) startAudio();
  refresh();
  window.scrollTo(0, 0);
}
$('pages').oninput = (e) => {
  if (e.target.name === 'quiz')
    $('answer').textContent =
      e.target.value === 'a'
        ? 'Bingo! Check-in geschafft.'
        : 'Fast! Denk noch mal an die zwei Fragen beim Einchecken.';
  refresh();
};
$('next').onclick = () => go(step + 1);
$('back').onclick = () => go(step - 1);
$('skip').onclick = $('demo').onclick = () => {
  demo = true;
  refresh();
};
$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(kursURL);
    $('copy').textContent = 'Kopiert ✓';
  } catch {
    prompt('Adresse kopieren', kursURL);
  }
};
if (!navigator.bluetooth) {
  $('bleConnect').disabled = true;
  bleStatus(
    'Web Bluetooth fehlt. Öffne die HTTPS-Seite in Bluefy auf dem iPhone oder in Chrome auf Android.'
  );
}

// 20 · Hack deinen Sound
// Für die Code-Bar verwende ich eine begrenzte Auswahl an Befehlen. Den freien JavaScript-Editor findet ihr bei runCode().
code.insertAdjacentHTML(
  'afterbegin',
  '<h2>Hack deinen Sound!</h2><p>Wähle einen Trick. Ändere die Zahl und drück auf Play. Die erste Zahl steht für die Fläche, gezählt ab 0. Mit samplePitch(1, 1) klingt die Melodie wieder wie vorher.</p><div class="actions" id="tricks"></div><textarea aria-label="Live-Code" id="live" spellcheck="false"></textarea><button id="fire">▶ Play · Code ausführen</button><p role="status" id="feedback"></p>'
);
const tricks = [
  ['🐿 Chipmunk', 'samplePitch(1, 1.8);\nsampleStart(1);'],
  ['🛁 Badewanne', 'sampleReverb(2, 0.9);\nsampleFilter(2, 550);\nsampleStart(2);'],
  ['🦜 Papagei', 'sampleDelay(0, 0.31, 0.5);\nsampleStart(0);'],
  ['🎲 Würfel', 'sampleRandomPitch(1, 0.5, 1.8);'],
];
for (const [name, src] of tricks) {
  const b = document.createElement('button');
  b.textContent = name;
  b.onclick = () => {
    delete baseline.live;
    $('live').value = src;
  };
  $('tricks').append(b);
}
$('live').value = tricks[0][1];
$('fire').onclick = async () => {
  const api = {
    sampleStart,
    sampleStop,
    sampleLoop,
    samplePitch,
    sampleDelay,
    sampleFilter,
    sampleReverb,
    sampleRandomPitch,
    sampleFadeOut,
    sampleLautstaerke,
    sampleSegment,
  };
  try {
    await startAudio();
    const list = $('live')
      .value.split(/[;\n]/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => {
        const m = s.match(/^(\w+)\(([\d.,\s]+)\)$/);
        if (!m || !Object.hasOwn(api, m[1]))
          throw Error('Nutze einen Sample-Befehl wie sampleStart(0).');
        const a = m[2].split(',').map((x) => (x.trim() ? Number(x) : NaN));
        if (!a.every(Number.isFinite) || !validPad(a[0]))
          throw Error('Wähle Fläche 0, 1 oder 2 und schreibe Dezimalzahlen mit Punkt.');
        return () => api[m[1]](...a);
      });
    list.forEach((f) => f());
    if (list.length) credit('live');
    $('feedback').textContent = 'Läuft! Für dauerhafte Regeln nutze den Editor unten.';
  } catch (e) {
    $('feedback').textContent = e.message;
  }
};

// 21 · Abschluss und Badge
// Ich verwende für die Vorschau eine lokale Objekt-URL. Die Aufnahme bleibt auf dem Gerät und gehört nicht zur Projektdatei.
let mediaURL = '';
function clearProof() {
  if (mediaURL) URL.revokeObjectURL(mediaURL);
  mediaURL = '';
  $('preview').replaceChildren();
  $('reward').hidden = $('removeProof').hidden = true;
  $('download').removeAttribute('href');
  $('proofStatus').textContent = '';
}
$('removeProof').onclick = () => {
  clearProof();
  $('proof').value = '';
};

// Ich zeichne das Badge mit dem Maskottchen auf ein Canvas. Vor dem Zeichnen prüfe ich, ob noch dieselbe Aufnahme ausgewählt ist.
async function award(url) {
  const mascot = document.querySelector('article img');
  try {
    await mascot.decode();
  } catch {}
  if (!hacked || url !== mediaURL) return;
  const c = $('award'),
    g = c.getContext('2d');
  g.resetTransform();
  g.clearRect(0, 0, 900, 900);
  g.translate(450, 450);
  g.beginPath();
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30,
      r = i % 2 ? 406 : 444;
    g.lineTo(r * Math.cos(a), r * Math.sin(a));
  }
  g.closePath();
  g.fillStyle = '#ffda50';
  g.fill();
  g.strokeStyle = '#191634';
  g.lineWidth = 7;
  g.stroke();
  for (const [r, color] of [
    [393, '#191634'],
    [379, '#0b66e6'],
    [353, '#191634'],
  ]) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fill();
  }
  function textRow(t, y, size, color) {
    g.textAlign = 'center';
    g.fillStyle = color;
    g.font = '900 ' + size + 'px system-ui';
    g.fillText(t, 0, y, 610);
  }
  textRow('✦  A D A  ✦', -244, 50, '#72f1c1');
  if (mascot.naturalWidth) g.drawImage(mascot, -178, -216, 356, 349);
  textRow('SOUND HACKER', 210, 72, 'white');
  textRow('Klingende Bilder', 272, 40, '#ffda50');
  $('download').href = c.toDataURL('image/png');
  $('reward').hidden = false;
  $('proofStatus').textContent = 'Geschafft! Dein Badge ist freigeschaltet.';
}
$('proof').onchange = () => {
  clearProof();
  const f = $('proof').files[0];
  if (!f || !hacked) return;
  const video = f.type.startsWith('video/');
  function fail(msg) {
    $('removeProof').click();
    $('proofStatus').textContent = msg;
  }
  if (
    !video &&
    !['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/heic', 'image/heif'].includes(
      f.type
    )
  )
    return fail('Bitte wähle ein Foto (z. B. JPG) oder ein kurzes Video.');
  const url = (mediaURL = URL.createObjectURL(f));
  const el = document.createElement(video ? 'video' : 'img');
  $('proofStatus').textContent = 'Deine Aufnahme wird geprüft …';
  $('removeProof').hidden = false;
  $('preview').append(el);
  el.onerror = () => {
    if (mediaURL === url)
      fail('Diese Datei lässt sich hier nicht öffnen. Versuch ein JPG oder ein MP4-Video.');
  };
  if (video) {
    el.controls = true;
    el.playsInline = true;
    el.preload = 'metadata';
    el.onloadedmetadata = () => {
      if (mediaURL !== url) return;
      if (!el.videoWidth || !Number.isFinite(el.duration) || el.duration <= 0 || el.duration > 30)
        return fail('Bitte wähle ein abspielbares Video mit Bild und höchstens 30 Sekunden Länge.');
      award(url);
    };
  } else {
    el.alt = 'Vorschau deines Klangbilds';
    el.onload = () => {
      if (el.naturalWidth) award(url);
    };
  }
  el.src = url;
};

// 22 · Einstieg in den Lernpfad
go(0);
