// Semua suara dibuat langsung dengan WebAudio.
const Bunyi = (() => {
  let ac, master, noise, on = true, timer, step = 0, next = 0, tense = false;
  function init() {
    if (ac) { ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); master = ac.createGain(); master.gain.value = on ? .5 : 0; const c = ac.createDynamicsCompressor(); master.connect(c); c.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    next = ac.currentTime + .1; timer = setInterval(music, 60);
  }
  function tone(f, f2, dur, vol, type = 'sine', t = ac.currentTime) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
  }
  function hiss(fr, dur, vol, type = 'bandpass', t = ac.currentTime, f2 = fr) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = type; f.frequency.setValueAtTime(fr, t); f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * .5, dur + .02);
  }
  const PEL = [220, 233.1, 261.6, 329.6, 349.2, 440, 466.2]; // rasa pelog

  // --- musik: lagu dance 32 bar yang berulang, dengan versi bos yang lebih cepat dan tegang ---
  const hz = n => 220 * 2 ** (n / 12); // n = jarak setengah nada dari A3
  const CHORD = { Am: [0, 3, 7], F: [-4, 0, 3], C: [3, 7, 10], G: [-2, 2, 5], Dm: [5, 8, 12], E: [-5, -1, 2] };
  const PROG = { biasa: ['Am', 'F', 'C', 'G'], bos: ['Am', 'Am', 'Dm', 'E'] };
  const HOOK = { // langkah 1/16 -> nada
    biasa: [{ 0: 7, 3: 7, 6: 10, 8: 12, 11: 10, 14: 7 }, { 0: 8, 3: 8, 6: 7, 8: 3, 11: 5, 14: 7 }, { 0: 7, 3: 7, 6: 10, 8: 15, 11: 12, 14: 10 }, { 0: 10, 3: 10, 6: 5, 8: 2, 11: 3, 14: 5 }],
    bos: [{ 0: 0, 2: 0, 4: 3, 6: 0, 8: 7, 10: 6, 12: 3 }, { 0: 0, 2: 0, 4: 3, 6: 0, 8: 10, 10: 7, 12: 6, 14: 3 }, { 0: 5, 2: 5, 4: 8, 6: 5, 8: 12, 10: 11, 12: 8 }, { 0: 7, 3: 11, 6: 14, 8: 11, 11: 8, 14: 7 }],
  };
  let bus, duck, echo;
  function busInit() {
    bus = ac.createGain(); bus.gain.value = .62; bus.connect(master);
    duck = ac.createGain(); const naik = ac.createGain(); naik.gain.value = 1.9; duck.connect(naik); naik.connect(bus); // semua synth merunduk tiap kick
    echo = ac.createDelay(1); echo.delayTime.value = .34; const fb = ac.createGain(), wet = ac.createGain(); fb.gain.value = .35; wet.gain.value = .3;
    echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(duck);
  }
  function synth(f, t, dur, vol, cut, type = 'sawtooth', wide = 7, send = false) {
    const lp = ac.createBiquadFilter(), g = ac.createGain(); lp.type = 'lowpass'; lp.Q.value = 3;
    lp.frequency.setValueAtTime(cut, t); lp.frequency.exponentialRampToValueAtTime(Math.max(120, cut * .3), t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    for (const d of wide ? [-wide, wide] : [0]) { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = d; o.connect(lp); o.start(t); o.stop(t + dur + .02); }
    lp.connect(g); g.connect(duck); if (send) g.connect(echo);
  }
  function drum(kind, t, vol) {
    const g = ac.createGain(); g.connect(bus); g.gain.setValueAtTime(vol, t);
    if (kind === 'kick') {
      const o = ac.createOscillator(); o.frequency.setValueAtTime(165, t); o.frequency.exponentialRampToValueAtTime(46, t + .09); g.gain.exponentialRampToValueAtTime(.001, t + .26); o.connect(g); o.start(t); o.stop(t + .28);
      duck.gain.cancelScheduledValues(t); duck.gain.setValueAtTime(.3, t); duck.gain.linearRampToValueAtTime(1, t + .2); return;
    }
    const [type, fr, len] = { clap: ['bandpass', 1700, .16], hat: ['highpass', 9000, .035], open: ['highpass', 7000, .13] }[kind];
    const n = ac.createBufferSource(), f = ac.createBiquadFilter(); n.buffer = noise; f.type = type; f.frequency.value = fr; g.gain.exponentialRampToValueAtTime(.001, t + len);
    n.connect(f); f.connect(g); n.start(t, Math.random() * .5, len + .02);
  }
  function music() {
    if (document.hidden) { next = ac.currentTime + .1; return; }
    if (!bus) busInit();
    if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .18) {
      const mode = tense ? 'bos' : 'biasa', d = 60 / (tense ? 148 : 134) / 4, s = step % 16, bar = Math.floor(step / 16) % 32, part = bar >> 3, t = next;
      const chord = CHORD[PROG[mode][bar % 4]], rest = part === 3 && bar < 28, fill = bar % 8 === 7 && s >= 12;
      // ketukan
      if (s % 4 === 0 && !rest) drum('kick', t, .7);
      if (s % 8 === 4 && !rest) drum('clap', t, .42);
      if (s % 4 === 2) drum('open', t, .13); else if (!rest) drum('hat', t, s % 2 ? .05 : .09);
      if (fill || (bar === 31 && s % 2 === 0)) drum('clap', t, .16 + s * .014);
      // bass memantul di antara kick
      if (!rest && s % 4) synth(hz(chord[0] - 12 - (chord[0] > 0 ? 12 : 0)) / (s % 4 === 2 ? 1 : 2), t, d * 1.1, .26, tense ? 900 : 650, 'sawtooth', 0);
      // akor
      if (s === 0 || s === 6 || s === 12) for (const n of chord) synth(hz(n + 12), t, rest ? .7 : .24, .05, rest ? 1500 : 2600);
      // arpeggio
      if (part !== 1 || tense) synth(hz(chord[[0, 1, 2, 1][s % 4]] + (s % 8 > 3 ? 24 : 12)), t, .13, .045, 3200, 'square', 0, true);
      // melodi utama
      const m = HOOK[mode][bar % 4][s]; if (m !== undefined && part) synth(hz(m + 12), t, rest ? .4 : .26, .12, 4200, 'sawtooth', 9, true);
      next += d; step++;
    }
  }
  const S = {
    benar: () => { tone(660, 660, .09, .12, 'triangle'); tone(990, 990, .16, .12, 'triangle', ac.currentTime + .06); },
    salah: () => { tone(190, 90, .32, .2, 'sawtooth'); },
    ketik: () => tone(520, 480, .03, .05, 'square'),
    ayun: () => hiss(900, .14, .16, 'bandpass', ac.currentTime, 2600),
    pukul: () => { hiss(1400, .1, .5, 'lowpass'); tone(190, 55, .13, .5); },
    berat: () => { hiss(900, .22, .7, 'lowpass'); tone(150, 32, .3, .8); hiss(3000, .06, .3, 'highpass'); },
    tangkis: () => { tone(1250, 1150, .22, .14, 'triangle'); tone(1870, 1800, .16, .08); hiss(4000, .05, .2, 'highpass'); },
    siap: () => { [0, 3, 5].forEach((n, i) => tone(PEL[n] * 3, PEL[n] * 3, .3, .11, 'triangle', ac.currentTime + i * .08)); },
    isi: () => { tone(90, 900, 1, .16, 'sawtooth'); hiss(300, 1, .25, 'bandpass', ac.currentTime, 5000); },
    sinar: () => { tone(700, 130, 1, .16, 'sawtooth'); hiss(2500, 1, .3, 'lowpass', ac.currentTime, 400); },
    gong: () => { [110, 164, 221, 297, 370].forEach((f, i) => tone(f, f * .985, 2.2 - i * .3, .17 / (i * .5 + 1))); },
    awas: () => { tone(880, 880, .07, .1, 'square'); tone(880, 880, .07, .1, 'square', ac.currentTime + .11); },
    menang: () => { [0, 2, 3, 5].forEach((n, i) => tone(PEL[n] * 2, PEL[n] * 2, .45, .13, 'triangle', ac.currentTime + i * .13)); },
  };
  return { init, main: n => { if (ac && on) S[n](); }, toggle: () => { on = !on; if (ac) master.gain.value = on ? .5 : 0; return on; }, tense: v => { tense = v; } };
})();
