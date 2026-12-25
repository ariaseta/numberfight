// Aturan main, kamera, efek, dan tampilan.
(() => {
  const $ = s => document.querySelector(s);
  if (!R) { document.body.innerHTML = '<p style="padding:40px">Game ini perlu WebGL2. Coba buka dengan Chrome, Edge, Firefox, atau Safari versi terbaru.</p>'; return; }
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // ---------- pengaturan ----------
  const LEVELS = [['Mudah', '1 + 1, 3 − 1'], ['Sedang', '42 ÷ 6, 45 − 38'], ['Sulit', '96 ÷ 12, 14 × ?']];
  const SPEEDS = [['Santai', 'waktu lapang'], ['Normal', 'seimbang'], ['Ganas', 'serba cepat']];
  const FOES = [{ rate: .25, dmg: 10 }, { rate: .33, dmg: 11 }, { rate: .42, dmg: 12 }, { rate: .5, dmg: 13 }];
  const NEED = 5, ROUND_TIME = 99;
  const KIND = { tinju: { label: 'Tinju', w: 1 }, tendang: { label: 'Tendang', w: 2 }, tangkis: { label: 'Tangkis!', w: 1 }, awas: { label: 'Tangkis super!', w: 2 }, super: { label: 'Super', w: 3 } };
  const store = { get: k => { try { return JSON.parse(localStorage.getItem('jurushitung.' + k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('jurushitung.' + k, JSON.stringify(v)); } catch {} } };
  const opt = Object.assign({ char: 0, level: 0, speed: 0 }, store.get('opt'));

  // ---------- arena ----------
  const pal = (top, mid, fog, sun, key, amb, fa, fb, stars) => ({ top: hex(top), mid: hex(mid), fog: hex(fog), sun: hex(sun), key: hex(key), amb: hex(amb), floorA: hex(fa), floorB: hex(fb), stars });
  const STAGES = [
    pal('#3a2a66', '#d9583f', '#f2a35e', '#fff0b8', '#ffdcae', '#76628f', '#8f7468', '#6f5a5c', 0),
    pal('#1d6fa8', '#7cc4d6', '#d8ecdc', '#ffffff', '#fff3d6', '#7c93a6', '#a59f8a', '#7f8576', 0),
    pal('#070b26', '#1c2c62', '#46609c', '#f3f6ff', '#b9ccff', '#4c578f', '#5b638a', '#41486f', 1),
    pal('#12040d', '#5a0c22', '#c8321e', '#ffb545', '#ffb08a', '#6a3350', '#5a4046', '#3a2930', .5),
  ];
  const props = (() => {
    const o = [{ ...R.cube([0, -.5, 0], [70, 1, 70], [.5, .5, .5]), floor: true }], b1 = [.52, .27, .2], b2 = [.66, .6, .54], gold = [.85, .62, .2];
    for (const s of [-1, 1]) { // candi bentar
      const st = [[1.9, .5], [1.6, .55], [1.34, .5], [1.1, .5], [.86, .45], [.64, .45], [.42, .4], [.22, .5]];
      let y = 0;
      st.forEach(([w, h], i) => { const x = s * (1.05 + w / 2); o.push(R.cube([x, y + h / 2, -7.5], [w, h, 1.5 - i * .12], i % 2 ? b1 : b2)); o.push(R.cube([x + s * .05, y + h, -7.5], [w + .16, .09, 1.6 - i * .12], i % 2 ? b2 : gold)); y += h; });
      for (let i = 0; i < 5; i++) { const x = s * (3.7 + i * 1.7); o.push(R.cube([x, .5, -7.6], [1.6, 1, .5], b1)); o.push(R.cube([x, 1.06, -7.6], [1.72, .13, .66], b2)); o.push(R.cube([x + s * .85, .72, -7.55], [.34, 1.45, .66], b2)); }
      for (const [x, z] of [[2.7, -5.4], [6.4, -4.2]]) { // lampu batu
        o.push(R.cube([s * x, .12, z], [.6, .24, .6], b2), R.seg([s * x, .2, z], [s * x, .95, z], .13, .1, b2), R.cube([s * x, 1.0, z], [.46, .1, .46], b2),
          { ...R.cube([s * x, 1.2, z], [.27, .32, .27], [1, .75, .35]), lamp: .55 }, R.seg([s * x, 1.36, z], [s * x, 1.68, z], .36, .03, b1));
      }
    }
    return o;
  })();
  const FLAG = [[.89, .2, .12], [.96, .93, .86], [.97, .72, .1]];
  function flags(t, out) { // umbul-umbul
    let n = 0;
    for (const s of [-1, 1]) for (const x of [4.3, 7.4, 10.4]) {
      const c = FLAG[n % 3], z = -6.4, bend = u => [s * x - s * u * u * .75, u * 4.4, z]; n++;
      for (let i = 0; i < 6; i++) {
        const a = bend(i / 6), b = bend((i + 1) / 6); out.push(R.seg(a, b, .03, .026, [.3, .2, .12]));
        if (i) { const w = .5 - i * .06, m = V.mix(a, b, .5), sw = Math.sin(t * 2.4 + i * .7 + x) * .07; out.push(R.cube([m[0] + s * (w / 2 + .03), m[1], z + sw], [w, .74, .02], c, Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2)); }
      }
    }
  }

  // ---------- keadaan ----------
  let mode = 'menu', stage = STAGES[0], A, B, rung = 0, roundNo = 1, clock = ROUND_TIME, live = false, cine = false, paused = false;
  let notes = [], spawnT = 0, grace = 0, lastQ = '', sinceBlock = 0, streak = 0, meter = 0, queue = [], foeSupers = 0;
  let stats, parts = [], fx = [], tasks = [], ts = 1, freeze = 0, shake = 0, dim = 0, dimTo = 0, camMode = 'menu', T = 0, camFocus = null;
  const after = (s, fn) => tasks.push({ t: s, fn });
  const rnd = (a, b) => a + Math.random() * (b - a);
  const other = f => f === A ? B : A;
  const ladder = () => [...CHARS.filter((_, i) => i !== opt.char), BOSS];

  // ---------- efek ----------
  function burst(p, n, c, sp = 3, size = .16, life = .5, g = -4) {
    for (let i = 0; i < n && parts.length < 850; i++) { const a = rnd(0, 6.28), y = rnd(-1, 1), k = Math.sqrt(1 - y * y), v = rnd(.3, 1) * sp; parts.push({ p: p.slice(), v: [Math.cos(a) * k * v, y * v + .6, Math.sin(a) * k * v], c, size: size * rnd(.5, 1.3), life: life * rnd(.5, 1.2), max: life, g }); }
  }
  const ringFx = (p, axis, c, r = 1.2, life = .35) => fx.push({ t: 0, life, make: k => ({ ...R.ring(p, .1 + r * (1 - (1 - k) * (1 - k)), axis, c), a: (1 - k) * .8 }) });
  function num(p, txt, cls = '') { const [x, y] = R.project(p), e = document.createElement('div'); e.className = 'num ' + cls; e.textContent = txt; e.style.left = x + rnd(-14, 14) + 'px'; e.style.top = y + 'px'; $('#fx').append(e); setTimeout(() => e.remove(), 800); }
  let banT;
  function banner(big, small = '', ms = 1000, gold = false) { const b = $('#banner'); b.className = ''; void b.offsetWidth; b.children[0].textContent = small; b.children[1].textContent = big; b.className = 'on' + (gold ? ' gold' : ''); clearTimeout(banT); banT = setTimeout(() => b.className = '', ms); }

  // ---------- pukulan ----------
  const MOVES = {
    tinju: [{ a: 'jab', at: .09, limb: 'wL', re: 'headHit' }, { a: 'cross', at: .15, limb: 'wR', re: 'headHit' }, { a: 'upper', at: .21, limb: 'wR', re: 'headHit' }],
    tendang: [{ a: 'kickM', at: .19, limb: 'wfR', re: 'bodyHit' }, { a: 'kickH', at: .21, limb: 'wfR', re: 'headHit' }, { a: 'spin', at: .39, limb: 'wfR', re: 'headHit' }],
  };
  function strike(att, kind, dmg, slow = 1) {
    const def = other(att), i = att.moveN = ((att.moveN ?? -1) + 1) % 3, m = MOVES[kind][i], tok = att.token;
    att.busy = att.play(m.a, slow) * .82; att.dash = def.x - att.face * 1.2;
    Bunyi.main('ayun');
    after(m.at / slow, () => { if (att.token === tok && mode === 'fight') hit(att, def, { dmg, re: m.re, at: att[m.limb], heavy: kind === 'tendang' }); });
  }
  function hit(att, def, { dmg, re, at, heavy, knock, multi, sup }) {
    const p = at ? V.mix(at, re === 'bodyHit' ? def.wChest : def.wHead, .35) : def.wChest, blocked = def.guard > 0;
    if (blocked) {
      dmg = sup ? dmg * .25 : 0; if (!multi) def.guard = 0;
      Bunyi.main('tangkis'); burst(p, 16, [.3, 1, .85], 3, .13); ringFx(p, [1, 0, 0], [.2, .9, .8], .7);
      def.play('blockHit'); def.busy = Math.max(def.busy, .3); def.vx = att.face * 1.4;
      if (!multi) num(def.wHead, 'TERTANGKIS', 'say');
      if (!sup) { att.play('headHit'); att.busy = .75; att.vx = -att.face * 2.2; att.token++; }
    } else {
      Bunyi.main(heavy || knock ? 'berat' : 'pukul');
      burst(p, heavy || knock ? 34 : 18, V.mix(hex(att.ch.aura), [1, .9, .6], .4), heavy ? 4.4 : 3.2, .17);
      ringFx(p, [1, .15, .2], hex(att.ch.aura), knock ? 1.7 : heavy ? .85 : .5);
      def.flash = 1; freeze = Math.max(freeze, multi ? .025 : heavy ? .085 : .055); if (!calm) shake = Math.max(shake, knock ? .16 : heavy ? .07 : .04);
      if (!def.armor) {
        def.token++; def.dash = null;
        if (knock) { def.busy = def.play('knock'); def.vx = att.face * 8; }
        else { def.play(re, multi ? 1.6 : 1); def.busy = Math.max(def.busy, .3); def.vx = att.face * (multi ? .8 : heavy ? 3.2 : 2); }
      }
    }
    dmg = Math.round(dmg);
    if (dmg) { def.hp -= dmg; if (multi) def.hp = Math.max(1, def.hp); num(V.add(def.wHead, [0, .2, 0]), dmg, knock ? 'big' : def === A ? 'bad' : ''); }
    hudHp();
    if (def.hp <= 0) { def.hp = 0; ko(att, def); }
  }

  // ---------- jurus super ----------
  function superMove(att, total) {
    const def = other(att), type = att.ch.sup.type, c = hex(att.ch.aura), tok = ++att.token, ok = () => mode === 'fight' && live && att.token === tok;
    cine = true; att.vx = 0; att.dash = null; att.busy = 9; def.busy = 9; def.token++; def.armor = false; def.dash = null;
    if (def.anim) { def.anim = null; } def.rest = 'idle';
    camMode = 'super'; camFocus = att; dimTo = .72; att.glow = 1; Bunyi.main('isi');
    att.play(type === 'beam' ? [[.2, 'ball'], [9, 'ball']] : 'power');
    banner(att.ch.sup.name, att.ch.name, 1150, true);
    for (let i = 0; i < 22; i++) after(i * .045, () => { const a = rnd(0, 6.28); parts.push({ p: [att.x + Math.cos(a) * .6, .05, Math.sin(a) * .6], v: [0, rnd(1.5, 4), 0], c, size: .22, life: .7, max: .7, g: 0 }); });
    const orb = () => V.mix(att.wL, att.wR, .5);
    if (type === 'beam') fx.push({ t: 0, life: 1.05, make: k => ({ ...R.ball(orb(), .05 + k * .17, c), a: .9 }) });
    const H = (t, o) => after(t, () => { if (ok()) hit(att, def, { sup: true, ...o }); });
    const end = t => after(t, () => { if (!ok()) return; cine = false; dimTo = 0; camMode = 'fight'; att.busy = Math.min(att.busy, .3); if (def.busy > 3) def.busy = 0; att.glow = 0; def.guard = 0; });
    after(1.05, () => { if (!ok()) return; camMode = 'action'; att.dash = type === 'beam' ? def.x - att.face * 2.7 : def.x - att.face * 1.2; });
    if (type === 'flurry') {
      const N = 10;
      for (let i = 0; i < N; i++) after(1.1 + i * .115, () => { if (!ok()) return; att.dash = def.x - att.face * 1.15; att.play(i % 2 ? [[.045, 'cross'], [.3, 'cross']] : [[.045, 'jab'], [.3, 'jab']]); Bunyi.main('ayun'); });
      for (let i = 0; i < N; i++) H(1.155 + i * .115, { dmg: total * .05, re: i % 3 === 2 ? 'bodyHit' : 'headHit', multi: true });
      after(2.35, () => { if (ok()) { att.dash = def.x - att.face * 1.1; att.play('upper'); } });
      H(2.56, { dmg: total * .5, re: 'headHit', knock: true, heavy: true }); end(3.3);
    } else if (type === 'cyclone') {
      after(1.1, () => { if (!ok()) return; const k = [[.15, 'whirl']]; att.play(k); att.whirl = 1.35; Bunyi.main('sinar'); });
      for (let i = 0; i < 6; i++) { H(1.35 + i * .2, { dmg: total * .09, re: i % 2 ? 'bodyHit' : 'headHit', multi: true }); after(1.3 + i * .2, () => { if (ok()) { att.dash = def.x - att.face * 1.1; ringFx([att.x, .3 + i * .28, 0], [0, 1, 0], c, 1.3, .5); } }); }
      after(2.6, () => { if (ok()) { att.whirl = 0; att.play('kickH'); } });
      H(2.81, { dmg: total * .46, re: 'headHit', knock: true, heavy: true }); end(3.5);
    } else if (type === 'slam') {
      after(1.05, () => { if (ok()) { att.play([[.38, 'leap'], [.62, 'leap'], [.74, 'slam'], [1.3, 'slam'], [1.6, 'idle']]); Bunyi.main('ayun'); } });
      after(1.77, () => { if (!ok()) return; for (const r of [1.4, 2.4, 3.6]) ringFx([att.x + att.face * .8, .06, 0], [0, 1, 0], c, r, .4 + r * .12); for (let i = 0; i < 60; i++) { const a = rnd(0, 6.28), r = rnd(.3, 1.8); parts.push({ p: [att.x + att.face * .8 + Math.cos(a) * r, .05, Math.sin(a) * r], v: [Math.cos(a) * 1.5, rnd(2, 6), Math.sin(a) * 1.5], c: [1, .6, .25], size: .2, life: .8, max: .8, g: -9 }); } });
      H(1.78, { dmg: total, re: 'bodyHit', knock: true, heavy: true }); end(2.9);
    } else {
      after(1.15, () => { if (!ok()) return; att.play([[.08, 'beam'], [1.1, 'beam'], [1.4, 'idle']]); Bunyi.main('sinar'); });
      const beam = (r, col, al) => fx.push({ t: 0, life: .95, make: k => { const a = orb(), w = r * Math.min(1, k * 9) * Math.min(1, (1 - k) * 7) * (1 + .15 * Math.sin(T * 60)); return { ...R.seg(V.add(a, [att.face * .1, 0, 0]), [def.x + att.face * (k < .75 ? .1 : 6), a[1], 0], w + .001, w * 1.25 + .001, col), a: al }; } });
      after(1.24, () => { if (ok()) { beam(.24, c, .45); beam(.15, c, .7); beam(.075, [1, 1, 1], .9); } });
      for (let i = 0; i < 6; i++) H(1.32 + i * .11, { dmg: total * .08, re: 'bodyHit', multi: true });
      H(2.0, { dmg: total * .52, re: 'headHit', knock: true, heavy: true }); end(2.9);
    }
  }

  // ---------- lintasan soal ----------
  // Soal meluncur dari kanan ke kiri. Hanya soal terdepan yang bisa dijawab; lewat garis = gagal.
  const WAKTU = [[3, 2.4, 1.9], [7.8, 6, 4.3], [9.7, 7.5, 5.4]]; // detik per soal: [tingkat][kecepatan]
  const travel = () => WAKTU[opt.level][opt.speed] * .95 ** rung;
  const imbang = () => opt.level === 0 ? .65 : 1; // soal Mudah datang lebih rapat, jadi tiap pukulan lebih ringan
  const JUDGE = [[.55, 'Perfect', 1.3], [.25, 'Great', 1.15], [-1, 'Cool', 1]];
  const lane = $('#lane');
  function pickKind() {
    if (meter >= NEED && !notes.some(n => n.kind === 'super')) return 'super';
    if (!foeSupers && B.hp < 45) { foeSupers++; sinceBlock = 0; return 'awas'; }
    if (sinceBlock >= 5 || (sinceBlock >= 2 && Math.random() < FOES[rung].rate)) { sinceBlock = 0; return 'tangkis'; }
    sinceBlock++; return Math.random() < .6 ? 'tinju' : 'tendang';
  }
  function spawn() {
    const kind = pickKind(), s = Soal.next(opt.level + 1, KIND[kind].w, lastQ), el = document.createElement('div'); lastQ = s.q;
    el.className = 'note ' + kind; el.innerHTML = '<small></small><b></b>'; el.children[0].textContent = kind === 'super' ? A.ch.sup.name : KIND[kind].label; el.children[1].textContent = s.q;
    lane.append(el); const t = travel(); notes.push({ kind, s, el, t, left: t, opsi: Soal.pilihan(s.a) });
  }
  let padFor = null;
  function showPad() { // tombol selalu mengikuti soal terdepan
    const n = notes[0] || null; if (n === padFor) return; padFor = n;
    [...$('#pad').children].forEach((b, i) => { b.textContent = n ? n.opsi[i] : ''; b.disabled = !n; });
  }
  function clearNotes() { notes = []; lane.querySelectorAll('.note').forEach(e => e.remove()); showPad(); if (B) { B.rest = 'idle'; B.glow = 0; } }
  function moveNotes(dt) {
    grace -= dt; spawnT -= dt; if (spawnT <= 0) { spawn(); spawnT = notes[notes.length - 1].t * .56; }
    for (const n of notes) n.left -= dt;
    if (notes[0] && notes[0].left <= 0) fail(notes[0], 'Miss');
    showPad();
    const w = lane.clientWidth, nw = notes.length ? notes[0].el.offsetWidth : 0;
    notes.forEach((n, i) => { n.el.style.transform = `translateX(${n.left / n.t * (w - nw)}px)`; n.el.classList.toggle('front', i === 0); });
    const danger = notes[0] && (notes[0].kind === 'tangkis' || notes[0].kind === 'awas'); // musuh pasang kuda-kuda saat serangannya datang
    B.rest = danger ? (notes[0].kind === 'awas' ? 'power' : 'cross0') : 'idle'; B.glow = danger ? .7 : 0;
  }
  const canType = () => mode === 'fight' && live && !cine && !paused && grace <= 0 && notes.length;
  let judT;
  function say(txt) { const j = $('#judge'); j.className = ''; void j.offsetWidth; j.textContent = txt; j.className = 'on ' + txt.toLowerCase(); clearTimeout(judT); judT = setTimeout(() => j.className = '', 750); }
  function leave(n, cls) { notes.splice(notes.indexOf(n), 1); n.el.classList.remove('front'); n.el.classList.add(cls); setTimeout(() => n.el.remove(), cls === 'ok' ? 260 : 1100); }
  function type(d) {
    if (!canType()) return;
    const n = notes[0]; if (+d !== n.s.a) return fail(n, 'Salah');
    const [, word, mult] = JUDGE.find(j => n.left / n.t > j[0]);
    stats.ok++; stats[word]++; stats.t += n.t - n.left; streak++; stats.best = Math.max(stats.best, streak); Bunyi.main('benar'); say(word); leave(n, 'ok'); grace = .12;
    if (n.kind === 'super') meter = 0; else if (meter < NEED && ++meter === NEED) { Bunyi.main('siap'); num(A.wHead, 'SUPER SIAP', 'say'); }
    queue.push({ n: n.kind, ok: true, mult: mult * (1 + Math.min(streak - 1, 10) * .03) }); hudCombo();
  }
  function fail(n, word) {
    stats[word]++; Bunyi.main('salah'); say(word); streak = 0; meter = 0; grace = .4;
    const b = n.el.children[1]; b.textContent = n.s.q.includes('?') ? n.s.q.replace('?', n.s.a) : `${n.s.q} = ${n.s.a}`; leave(n, 'bad');
    for (const m of notes) if (m.kind === 'super') { m.kind = 'tinju'; m.el.className = 'note tinju'; m.el.children[0].textContent = KIND.tinju.label; } // super hangus
    queue.push({ n: n.kind, ok: false }); hudCombo();
  }

  // ---------- giliran aksi ----------
  function act() {
    if (!queue.length || A.busy > 0 || cine) return;
    const q = queue[0], foe = { dmg: FOES[rung].dmg * [1, 1.25, 1.5][opt.speed] * imbang() }, defend = q.n === 'tangkis' || q.n === 'awas';
    if (B.anim && B.anim.keys === ANIM.knock) return;
    if (q.ok && !defend) { queue.shift(); if (q.n === 'super') superMove(A, 25 * q.mult * imbang()); else strike(A, q.n, (q.n === 'tinju' ? 5 : 8) * q.mult * imbang()); return; }
    if (B.busy > 0) return;
    queue.shift(); B.rest = 'idle';
    if (defend && q.ok) { A.guard = 1; ringFx(A.wChest, [1, 0, 0], [.2, .9, .8], .8); }
    if (q.n === 'awas') return superMove(B, foe.dmg * 3);
    // Soal serangan yang gagal: pemain tidak memukul dan kena balasan ringan.
    const kick = defend && Math.random() < .5; A.busy = .55; strike(B, kick ? 'tendang' : 'tinju', defend ? foe.dmg * (kick ? 1.3 : 1) : foe.dmg * .5);
  }

  // ---------- ronde ----------
  function startMatch() {
    const foes = ladder(); stage = STAGES[rung]; A = new Fighter(CHARS[opt.char], -.7, 1); B = new Fighter(foes[rung], .7, -1);
    stats = { ok: 0, Perfect: 0, Great: 0, Cool: 0, Miss: 0, Salah: 0, best: 0, t: 0 }; roundNo = 1; streak = 0; meter = 0; mode = 'fight';
    $('#menu').hidden = $('#modal').hidden = true; $('#hud').hidden = false; $('.p1 .nm').textContent = A.ch.name; $('.p2 .nm').textContent = B.ch.name;
    startRound();
  }
  function startRound() {
    tasks = []; fx = []; parts = []; queue = []; clearNotes(); A.reset(-.7); B.reset(.7); A.whirl = B.whirl = 0;
    clock = ROUND_TIME; live = false; cine = false; foeSupers = 0; spawnT = 0; grace = 0; sinceBlock = 0; ts = 1; dimTo = 0; camMode = 'intro'; T0 = T;
    hudHp(true); hudCombo(); hudWins(); $('#clock').textContent = clock; $('#hud').className = 'quiet'; Bunyi.tense(rung === 3);
    banner('Ronde ' + roundNo, `Lawan ${rung + 1} dari 4: ${B.ch.name}`, 1300); Bunyi.main('gong');
    after(1.6, () => { banner('Mulai!', '', 700); camMode = 'fight'; live = true; $('#hud').className = ''; });
  }
  function ko(win, lose) {
    if (!live) return;
    live = false; cine = false; win.wins++; hudWins(); clearNotes(); queue = []; lose.token++; win.token++;
    lose.armor = false; lose.play('fall'); lose.busy = 99; lose.down = true; lose.vx = win.face * 6; A.glow = B.glow = 0; A.whirl = B.whirl = 0; A.guard = B.guard = 0;
    ts = .28; dimTo = .25; camMode = 'ko'; camFocus = lose; banner('K.O.', '', 1700); Bunyi.main('berat'); Bunyi.main('gong');
    after(.42, () => { ts = 1; dimTo = 0; }); finish(win, 1.3);
  }
  function timeUp() {
    live = false; queue = []; clearNotes(); A.token++; B.token++; B.armor = false; B.glow = 0; Bunyi.main('gong');
    const w = A.hp >= B.hp ? A : B; w.wins++; hudWins(); banner('Waktu habis', '', 1400); A.guard = B.guard = 0; if (B.anim) { B.anim = null; B.busy = 0; } finish(w, 1.2);
  }
  function finish(win, t) {
    $('#hud').className = 'quiet';
    after(t, () => { win.busy = 99; win.play('win'); camMode = 'win'; camFocus = win; banner(win.ch.name + ' menang', '', 1500, true); if (win === A) Bunyi.main('menang'); });
    after(t + 2.1, () => { if (win.wins >= 2) result(win === A); else { roundNo++; startRound(); } });
  }
  function result(won) {
    mode = 'result'; const n = stats.ok + stats.Miss + stats.Salah, best = Math.max(store.get('best') || 0, stats.best); store.set('best', best);
    const last = won && rung === 3;
    modal(last ? 'Juara!' : won ? 'Menang!' : 'Kalah', last ? 'Profesor Nol tumbang. Semua lawan sudah kamu kalahkan.' : won ? `Lawan berikutnya: ${ladder()[rung + 1].name}.` : `${B.ch.name} masih menunggu. Jawab soal hijau tepat waktu untuk menangkis.`,
      [['Perfect / Great / Cool', `${stats.Perfect} / ${stats.Great} / ${stats.Cool}`], ['Terlewat', stats.Miss], ['Salah', stats.Salah], ['Ketepatan', n ? Math.round(stats.ok / n * 100) + '%' : '0%'], ['Rata-rata waktu menjawab', stats.ok ? (stats.t / stats.ok).toFixed(1).replace('.', ',') + ' dtk' : 'belum ada'], ['Beruntun terpanjang', stats.best], ['Rekor beruntun', best]],
      last ? 'Main lagi' : won ? 'Lawan berikutnya' : 'Coba lagi', () => { if (last) toMenu(); else { if (won) rung++; startMatch(); } });
  }
  let primary = null;
  function modal(title, text, rows, btn, fn) {
    $('#modalBox').innerHTML = `<h3></h3><p class="lead"></p><div class="stats">${rows.map(r => `<span>${r[0]}</span><b>${r[1]}</b>`).join('')}</div><div class="row"><button class="go"></button><button class="alt">Kembali ke menu</button></div>`;
    $('#modalBox h3').textContent = title; $('#modalBox .lead').textContent = text; const g = $('#modalBox .go'); g.textContent = btn; g.onclick = primary = () => { primary = null; $('#modal').hidden = true; fn(); };
    $('#modalBox .alt').onclick = toMenu; $('#modal').hidden = false; g.focus();
  }
  function pause() { if (mode !== 'fight' || paused) return; paused = true; modal('Jeda', 'Pertarungan berhenti sementara.', [], 'Lanjutkan', () => { paused = false; last = performance.now(); }); }
  function toMenu() { paused = false; primary = null; mode = 'menu'; live = cine = false; tasks = []; fx = []; parts = []; clearNotes(); ts = 1; freeze = 0; dimTo = 0; rung = 0; stage = STAGES[0]; $('#banner').className = ''; $('#hud').hidden = $('#modal').hidden = true; $('#menu').hidden = false; menuChar(); }
  function menuChar() { A = new Fighter(CHARS[opt.char], 0, 1); A.rest = 'pose'; A.pose = clonePose(P.pose); B = null; camMode = 'menu'; }

  // ---------- tampilan ----------
  function hudHp(now) { for (const [f, s] of [[A, '.p1'], [B, '.p2']]) { const k = `scaleX(${f.hp / 100})`, b = $(s + ' .bar'); b.classList.toggle('low', f.hp < 30); b.children[1].style.transform = k; const l = b.children[0]; if (now) { l.style.transition = 'none'; l.style.transform = k; void l.offsetWidth; l.style.transition = ''; } else l.style.transform = k; } }
  function hudWins() { for (const [f, s] of [[A, '.p1'], [B, '.p2']]) $(s + ' .wins').innerHTML = [0, 1].map(i => `<i class="${i < f.wins ? 'on' : ''}"></i>`).join(''); }
  function hudCombo() { $('#pips').innerHTML = Array.from({ length: NEED }, (_, i) => `<i class="${i < meter ? 'on' : ''}"></i>`).join(''); $('#meter').classList.toggle('full', meter >= NEED); const c = $('#combo'); c.className = streak > 1 ? 'on' : ''; if (streak > 1) { void c.offsetWidth; c.className = 'on pop'; c.children[0].textContent = streak; } }
  $('#pad').innerHTML = '<button></button>'.repeat(4);
  $('#pad').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b && b.textContent) { e.preventDefault(); type(b.textContent); } });
  function options(id, list, key, cb) {
    const el = $(id); el.innerHTML = ''; list.forEach((x, i) => { const b = document.createElement('button'); b.innerHTML = x[1] ? `${x[0]}<small>${x[1]}</small>` : x[0]; if (x[3]) b.style.setProperty('--c', x[3]); b.setAttribute('aria-pressed', opt[key] === i); b.onclick = () => { opt[key] = i; store.set('opt', opt);[...el.children].forEach((c, j) => c.setAttribute('aria-pressed', j === i)); cb && cb(); }; el.append(b); });
  }
  const info = () => { const c = CHARS[opt.char]; $('#charInfo').textContent = `${c.desc}. Jurus super: ${c.sup.name}.`; };
  options('#optChar', CHARS.map(c => [c.name, '', 0, c.aura]), 'char', () => { info(); menuChar(); }); options('#optLevel', LEVELS, 'level'); options('#optSpeed', SPEEDS.map(s => [s[0], s[1]]), 'speed'); info();
  const begin = () => { Bunyi.init(); rung = 0; startMatch(); };
  $('#btnStart').onclick = begin; $('#btnPause').onclick = pause;
  const mute = () => { $('#btnMute').textContent = Bunyi.toggle() ? 'Suara: nyala' : 'Suara: mati'; }; $('#btnMute').onclick = e => { mute(); e.target.blur(); };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (/^[0-9]$/.test(e.key)) { type(e.key); e.preventDefault(); }
    else if (e.key === 'Escape') { if (paused) primary && primary(); else pause(); }
    else if (e.key.toLowerCase() === 'm') mute();
    else if (e.key === 'Enter' && document.activeElement.tagName !== 'BUTTON') { if (primary) primary(); else if (mode === 'menu') begin(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  // ---------- kamera ----------
  let T0 = 0;
  const cur = { pos: [0, 1.2, 6], look: [0, 1, 0], fov: 36 };
  function camera(dt) {
    const asp = R.canvas.clientWidth / R.canvas.clientHeight, narrow = asp < 1, mid = B ? (A.x + B.x) / 2 : 0, gap = B ? Math.abs(A.x - B.x) : 0;
    const wide = Math.max(narrow ? 5.3 : 5.1, (gap + 1.7) / (2 * Math.tan(18 * Math.PI / 180) * asp)), low = narrow ? .5 : .6, k = 1 - Math.exp(-dt * 6);
    let pos, look, fov = 36, snap = k; const f = camFocus, sh = [0, 0];
    if (camMode === 'menu') { const a = .75 + Math.sin(T * .35) * .25, d = narrow ? 4.6 : 3.5; pos = [Math.sin(a) * d, 1.35, Math.cos(a) * d]; look = [0, narrow ? .95 : 1.0, 0]; sh[0] = narrow ? 0 : -.42; sh[1] = narrow ? -.5 : 0; }
    else if (camMode === 'intro') { const q = clamp((T - T0) / 1.6, 0, 1), e = 1 - (1 - q) ** 3; pos = [mid + (1 - e) * 4.2, 1.1 + (1 - e) * 1.6, wide + .4 - (1 - e) * 1.2]; look = [mid, low + .1, 0]; snap = 1; }
    else if (camMode === 'super') { pos = [f.x + f.face * 1.1, .9, 2.9]; look = [f.x + f.face * .15, 1.05, 0]; fov = 38; snap = 1 - Math.exp(-dt * 11); }
    else if (camMode === 'action') { pos = [mid + Math.sin(T * 1.3) * .9, 1.05, wide * .86]; look = [mid, .95, 0]; }
    else if (camMode === 'ko') { pos = [mid + .9, .8, wide * .74]; look = [mid + (f.x - mid) * .5, .85, 0]; }
    else if (camMode === 'win') { pos = [f.x + f.face * 1.5, 1.15, 3.6]; look = [f.x, 1.15, 0]; }
    else { pos = [mid * .9 + Math.sin(T * .5) * .16, 1.25, wide]; look = [mid, low, 0]; }
    cur.pos = V.mix(cur.pos, pos, snap); cur.look = V.mix(cur.look, look, snap); cur.fov += (fov - cur.fov) * snap;
    if (camMode === 'menu') { cur.pos = pos; cur.look = look; }
    const j = () => rnd(-shake, shake); R.cam.pos = V.add(cur.pos, [j(), j(), 0]); R.cam.look = V.add(cur.look, [j(), j(), 0]); R.cam.fov = cur.fov; R.cam.shift = sh;
    shake *= Math.exp(-dt * 9);
  }

  // ---------- putaran utama ----------
  function step(dt) {
    for (const t of tasks) t.t -= dt; const due = tasks.filter(t => t.t <= 0).sort((a, b) => a.t - b.t); tasks = tasks.filter(t => t.t > 0); for (const t of due) t.fn();
    if (mode === 'fight' && live && !cine) {
      clock -= dt; $('#clock').textContent = Math.max(0, Math.ceil(clock));
      moveNotes(dt); act(); if (clock <= 0 && live) timeUp();
    }
    $('#hud').classList.toggle('cine', cine);
    for (const f of [A, B]) if (f) {
      f.update(dt);
      if (f.whirl > 0) { f.pose = mixPose(f.pose, P.whirl, .5); f.spinT = (f.spinT || 0) + dt * 15; f.pose.r[2] = f.spinT % 6.2832; } else f.spinT = 0;
    }
    if (B && mode !== 'menu') {
      const gap = B.x - A.x, idle = A.busy <= 0 && B.busy <= 0; A.walk = B.walk = 0;
      if (gap < 1.02) { const m = (1.02 - gap) / 2; A.x -= m; B.x += m; }
      else if (gap > 1.42 && idle && live) { const v = Math.min(2.4 * dt, (gap - 1.4) / 2); A.x += v; B.x -= v; A.walk = B.walk = 1; }
      A.x = clamp(A.x, -4.6, 3.6); B.x = clamp(B.x, -3.6, 4.6);
    }
    for (const p of parts) { p.life -= dt; p.v[1] += p.g * dt; p.p = V.add(p.p, V.mul(p.v, dt)); if (p.p[1] < .03) { p.p[1] = .03; p.v[1] *= -.4; } } parts = parts.filter(p => p.life > 0);
    for (const f of fx) f.t += dt; fx = fx.filter(f => f.t < f.life);
    dim += (dimTo - dim) * (1 - Math.exp(-dt * 7));
  }
  function render() {
    const casters = [], solids = props.slice(), glows = []; flags(T, solids);
    for (const f of [A, B]) if (f) f.build(casters);
    if (A && A.guard > 0 && mode === 'fight' && !(cine && camFocus === A)) { const p = V.add(A.wChest, [.42, .05, 0]), c = [.15, .8, .7]; for (const r of [.5, .36, .2]) glows.push({ ...R.ring(p, r + Math.sin(T * 6 + r * 9) * .02, [1, 0, .25], c), a: .65 }); }
    for (const f of [A, B]) if (f && f.glow > .3 && Math.random() < .7) parts.push({ p: [f.x + rnd(-.35, .35), rnd(.1, 1.2), rnd(-.3, .3)], v: [0, rnd(1, 2.4), 0], c: hex(f.ch.aura), size: .2, life: .45, max: .45, g: 0 });
    for (const f of fx) glows.push(f.make(f.t / f.life));
    R.draw({ stage, solids, casters, glows, parts, dim, t: T });
  }
  let last = performance.now();
  function frame(now) {
    const raw = clamp((now - last) / 1000, 0, .05); last = now; requestAnimationFrame(frame);
    if (!paused) { T += raw; if (freeze > 0) freeze -= raw; else step(raw * ts); camera(raw); }
    render();
  }
  menuChar(); A.build([]); requestAnimationFrame(frame);
  window.__game = { get s() { return { mode, live, cine, notes, streak, meter, clock, rung, roundNo, camMode, hpA: A.hp, hpB: B && B.hp, busyA: A.busy, busyB: B && B.busy, q: queue.length, stats }; }, type, frame };
})();
