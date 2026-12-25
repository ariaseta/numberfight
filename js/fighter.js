// Petarung: data karakter, pose, animasi, dan bentuk tubuh.
// Koordinat lokal: x = maju, y = atas, z = kanan.
const CHARS = [
  { id: 'raka', name: 'RAKA', desc: 'Pesilat api dari Yogya', sup: { name: 'Seribu Pukulan', type: 'flurry' }, aura: '#ff6a1f',
    skin: '#d9995f', hair: '#1c1412', top: '#d8321c', pants: '#f3ead9', belt: '#1b1b1f', glove: '#f3ead9', boot: '#d9995f', style: 'spike', band: '#f3ead9', h: 1, b: 1 },
  { id: 'sari', name: 'SARI', desc: 'Penari badai dari Bali', sup: { name: 'Tendangan Topan', type: 'cyclone' }, aura: '#27d8b4',
    skin: '#e0a878', hair: '#2a1420', top: '#0f8f86', pants: '#123a4a', belt: '#f2b705', glove: '#f2b705', boot: '#f2b705', style: 'pony', band: '#f2b705', h: .95, b: .86 },
  { id: 'bima', name: 'BIMA', desc: 'Raksasa baik hati dari Flores', sup: { name: 'Gempa Bumi', type: 'slam' }, aura: '#ffc51f',
    skin: '#a86a40', hair: '#15100e', top: '#a86a40', pants: '#e07a12', belt: '#5b2412', glove: '#5b2412', boot: '#5b2412', style: 'beard', h: 1.06, b: 1.3 },
  { id: 'nira', name: 'NIRA', desc: 'Bayangan malam dari Banda', sup: { name: 'Meriam Cahaya', type: 'beam' }, aura: '#4da3ff',
    skin: '#e3b083', hair: '#1d2547', top: '#26315f', pants: '#1b2347', belt: '#e8edf7', glove: '#e8edf7', boot: '#10152e', style: 'hood', h: .98, b: .92 },
];
const BOSS = { id: 'nol', name: 'PROFESOR NOL', desc: 'Pembenci semua angka', sup: { name: 'Bagi Dengan Nol', type: 'beam' }, aura: '#ff2f6d',
  skin: '#cfc0b4', hair: '#f4f4f4', top: '#2b2430', pants: '#17131c', belt: '#ff2f6d', glove: '#ff2f6d', boot: '#0c0a10', style: 'prof', h: 1.05, b: 1.08 };

// Urutan nilai pose: pinggul, tangan kiri, tangan kanan, kaki kiri, kaki kanan, [condong, puntir, putar]
const P = (() => {
  const mk = (o, b) => { const g = k => o[k] || b[k]; return { hip: g('hip'), hL: g('hL'), hR: g('hR'), fL: g('fL'), fR: g('fR'), r: g('r') }; };
  const idle = { hip: [0, .88, 0], hL: [.45, 1.38, -.05], hR: [.24, 1.27, .2], fL: [.27, .08, -.1], fR: [-.27, .08, .14], r: [.12, .62, 0] };
  const S = 6.2832;
  const raw = {
    idle,
    guard: { hip: [-.04, .84, 0], hL: [.33, 1.56, .0], hR: [.29, 1.42, .14], r: [.05, .55, 0] },
    jab: { hip: [.24, .86, 0], hL: [1.12, 1.47, 0], hR: [.36, 1.38, .22], fL: [.52, .08, -.1], r: [.2, 1.15, 0] },
    cross0: { hip: [-.04, .84, 0], hR: [-.12, 1.25, .3], r: [.08, .95, 0] },
    cross: { hip: [.32, .85, 0], hL: [.42, 1.32, -.25], hR: [1.2, 1.45, 0], fL: [.52, .08, -.1], fR: [-.26, .12, .12], r: [.25, -.65, 0] },
    upper0: { hip: [.12, .66, 0], hR: [.12, .75, .28], fL: [.45, .08, -.1], r: [.35, .8, 0] },
    upper: { hip: [.38, 1.0, 0], hL: [.45, 1.2, -.25], hR: [.86, 2.0, 0], fL: [.52, .08, -.1], fR: [.05, .16, .12], r: [-.12, -.7, 0] },
    kick0: { hip: [.12, .92, 0], hL: [.4, 1.35, -.2], hR: [.1, 1.2, .3], fL: [.15, .08, -.05], fR: [.2, .62, .3], r: [-.1, -.1, 0] },
    kickH: { hip: [.26, .96, 0], hL: [.1, 1.2, -.35], hR: [-.25, 1.15, .3], fL: [.18, .08, 0], fR: [1.22, 1.52, 0], r: [-.5, -.75, 0] },
    kickM: { hip: [.28, .92, 0], hL: [.3, 1.35, -.2], hR: [.0, 1.25, .3], fL: [.18, .08, 0], fR: [1.24, 1.12, 0], r: [-.32, -.2, 0] },
    spin0: { hip: [.05, .78, 0], hL: [.3, 1.1, -.3], hR: [.1, 1.1, .3], r: [.2, 1.0, 0] },
    spin1: { hip: [.2, 1.3, 0], hL: [.2, 1.6, -.35], hR: [0, 1.6, .35], fL: [.1, .62, -.1], fR: [.4, .9, .2], r: [-.1, .3, S * .6] },
    spin2: { hip: [.3, 1.3, 0], hL: [.2, 1.6, -.4], hR: [0, 1.5, .4], fL: [.1, .6, -.1], fR: [1.26, 1.5, 0], r: [-.4, -.6, S] },
    spin3: { r: [.15, .5, S] },
    headHit: { hip: [-.14, .87, 0], hL: [.25, 1.15, -.25], hR: [-.1, 1.1, .3], fL: [.2, .08, -.1], fR: [-.42, .08, .14], r: [-.45, .1, 0] },
    bodyHit: { hip: [-.2, .84, 0], hL: [.35, 1.05, -.1], hR: [.25, .95, .12], fL: [.15, .08, -.1], fR: [-.42, .08, .14], r: [.62, .4, 0] },
    blockHit: { hip: [-.14, .82, 0], hL: [.2, 1.52, .0], hR: [.17, 1.4, .14], r: [-.05, .5, 0] },
    slip: { hip: [.1, .8, 0], hL: [.6, 1.1, -.4], hR: [.2, 1.0, .5], fL: [.55, .1, -.15], fR: [-.3, .08, .3], r: [.7, .3, 0] },
    air: { hip: [-.45, 1.15, 0], hL: [.05, 1.5, -.4], hR: [-.2, 1.55, .4], fL: [.3, 1.05, -.12], fR: [.2, .8, .15], r: [-1.05, .3, 0] },
    down: { hip: [-.55, .15, 0], hL: [-1.15, .1, -.55], hR: [-.9, .1, .55], fL: [.3, .09, -.18], fR: [.05, .1, .22], r: [-1.5, .25, 0] },
    rise: { hip: [-.3, .5, 0], hL: [.1, .55, -.15], hR: [-.2, .35, .3], fL: [.1, .08, -.12], fR: [-.45, .08, .15], r: [.65, .5, 0] },
    power: { hip: [0, .76, 0], hL: [.18, .95, -.42], hR: [.1, .95, .42], fL: [.32, .08, -.2], fR: [-.32, .08, .24], r: [.02, .75, 0] },
    ball: { hip: [-.08, .78, 0], hL: [-.12, 1.0, .3], hR: [-.2, 1.02, .4], fL: [.35, .08, -.15], fR: [-.36, .08, .2], r: [.18, 1.3, 0] },
    beam: { hip: [.14, .82, 0], hL: [1.0, 1.32, -.06], hR: [1.0, 1.28, .08], fL: [.5, .08, -.15], fR: [-.34, .08, .18], r: [.22, .2, 0] },
    leap: { hip: [.1, 1.5, 0], hL: [.1, 2.6, -.1], hR: [.05, 2.6, .1], fL: [.1, .85, -.12], fR: [-.3, .7, .14], r: [-.35, .3, 0] },
    slam: { hip: [.25, .6, 0], hL: [.85, .2, -.1], hR: [.85, .2, .1], fL: [.45, .08, -.2], fR: [-.35, .08, .22], r: [.95, .2, 0] },
    whirl: { hip: [.1, 1.12, 0], hL: [.0, 1.5, -.5], hR: [.0, 1.5, .5], fL: [.02, .3, 0], fR: [1.1, 1.2, 0], r: [-.2, -.3, 0] },
    win: { hip: [0, .94, 0], hL: [.12, 1.0, -.3], hR: [.12, 2.1, .2], fL: [.12, .08, -.12], fR: [-.12, .08, .14], r: [-.05, 1.0, 0] },
    pose: { hip: [0, .93, 0], hL: [.2, 1.0, -.25], hR: [.3, 1.22, .1], fL: [.18, .08, -.14], fR: [-.16, .08, .16], r: [0, .85, 0] },
  };
  const out = {};
  for (const k in raw) out[k] = mk(raw[k], idle);
  return out;
})();
const KEYS = ['hip', 'hL', 'hR', 'fL', 'fR', 'r'];
const clonePose = p => { const o = {}; for (const k of KEYS) o[k] = p[k].slice(); return o; };
const mixPose = (a, b, t) => { const o = {}; for (const k of KEYS) o[k] = V.mix(a[k], b[k], t); return o; };

// Animasi: daftar [waktu, pose]
const ANIM = {
  jab: [[.09, 'jab'], [.17, 'jab'], [.34, 'idle']],
  cross: [[.07, 'cross0'], [.15, 'cross'], [.24, 'cross'], [.42, 'idle']],
  upper: [[.12, 'upper0'], [.21, 'upper'], [.33, 'upper'], [.52, 'idle']],
  kickM: [[.1, 'kick0'], [.19, 'kickM'], [.29, 'kickM'], [.5, 'idle']],
  kickH: [[.11, 'kick0'], [.21, 'kickH'], [.32, 'kickH'], [.54, 'idle']],
  spin: [[.12, 'spin0'], [.28, 'spin1'], [.4, 'spin2'], [.48, 'spin2'], [.66, 'spin3']],
  headHit: [[.06, 'headHit'], [.16, 'headHit'], [.36, 'idle']],
  bodyHit: [[.06, 'bodyHit'], [.18, 'bodyHit'], [.38, 'idle']],
  blockHit: [[.05, 'blockHit'], [.16, 'blockHit'], [.32, 'idle']],
  slip: [[.14, 'slip'], [.55, 'slip'], [.9, 'idle']],
  fall: [[.2, 'air'], [.5, 'down'], [60, 'down']],
  knock: [[.2, 'air'], [.5, 'down'], [1.15, 'down'], [1.45, 'rise'], [1.75, 'idle']],
  power: [[.15, 'power'], [9, 'power']],
  win: [[.3, 'win'], [60, 'win']],
};

function limb(a, b, l1, l2, pole) {
  const d = V.sub(b, a), n = V.norm(d), L = clamp(V.len(d), .06, (l1 + l2) * .998);
  const c = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1);
  const p = V.norm(V.sub(pole, V.mul(n, V.dot(pole, n))));
  return [V.add(V.add(a, V.mul(n, l1 * c)), V.mul(p, l1 * Math.sqrt(1 - c * c))), V.add(a, V.mul(n, L))];
}

class Fighter {
  constructor(ch, x, face) {
    this.ch = ch; this.x = x; this.face = face;
    this.col = {}; for (const k of ['aura', 'skin', 'hair', 'top', 'pants', 'belt', 'glove', 'boot', 'band']) this.col[k] = hex(ch[k] || '#000000');
    this.hp = 100; this.wins = 0; this.pose = clonePose(P.idle); this.rest = 'idle';
    this.t = Math.random() * 9; this.reset(x);
  }
  reset(x) {
    Object.assign(this, { x, vx: 0, hp: 100, busy: 0, guard: 0, token: 0, anim: null, flash: 0, glow: 0, dash: null, walk: 0, down: false, armor: false, rest: 'idle', w: null });
    this.pose = clonePose(P.idle);
  }
  play(a, speed = 1) {
    const keys = typeof a === 'string' ? ANIM[a] : a;
    this.pose.r[2] %= 6.2832; if (Math.abs(this.pose.r[2]) < .01 || this.pose.r[2] > 6.27) this.pose.r[2] = 0;
    this.anim = { keys, t: 0, from: clonePose(this.pose), speed };
    return keys[keys.length - 1][0] / speed;
  }
  update(dt) {
    this.t += dt; this.busy = Math.max(0, this.busy - dt); this.flash = Math.max(0, this.flash - dt * 7);
    if (this.dash !== null) { this.x += (this.dash - this.x) * (1 - Math.exp(-dt * 16)); if (this.busy <= 0) this.dash = null; }
    this.x += this.vx * dt; this.vx *= Math.exp(-dt * 7);
    if (this.anim) {
      const A = this.anim; A.t += dt * A.speed;
      let a = A.from, t0 = 0, i = 0;
      while (i < A.keys.length && A.t >= A.keys[i][0]) { a = P[A.keys[i][1]]; t0 = A.keys[i][0]; i++; }
      if (i >= A.keys.length) { this.pose = clonePose(a); this.pose.r[2] = 0; this.anim = null; }
      else { let k = (A.t - t0) / (A.keys[i][0] - t0); k = k * k * (3 - 2 * k); this.pose = mixPose(a, P[A.keys[i][1]], k); }
    } else {
      const base = clonePose(P[this.guard > 0 ? 'guard' : this.rest]), b = Math.sin(this.t * 4.2), c = Math.cos(this.t * 4.2);
      base.hip[1] += b * .016; base.hL[1] += b * .03; base.hR[1] += c * .025; base.hL[0] += c * .02;
      if (Math.abs(this.walk) > .05) {
        const s = Math.sin(this.t * 13), k = Math.cos(this.t * 13);
        base.fL[0] += s * .16; base.fR[0] -= s * .16; base.fL[1] += Math.max(0, k) * .1; base.fR[1] += Math.max(0, -k) * .1;
      }
      this.pose = mixPose(this.pose, base, 1 - Math.exp(-dt * 13));
    }
  }

  // Menghasilkan daftar bentuk 3D untuk digambar
  build(out) {
    const p = this.pose, C = this.col, ch = this.ch, B = ch.b, [lean, tw, sp] = p.r;
    const cs = Math.cos(sp), sn = Math.sin(sp), hx = p.hip[0], hz = p.hip[2], h = ch.h;
    const D = v => [(v[0] * cs - v[2] * sn) * this.face, v[1], v[0] * sn + v[2] * cs];
    const W = q => { const d = D([q[0] - hx, q[1], q[2] - hz]); return [this.x + (hx * this.face + d[0]) * h, d[1] * h, (hz + d[2]) * h]; };
    const glow = this.glow, rim = V.add([.16, .15, .2], V.mul(C.aura, glow * 1.6 + .12)), o = { rim, flash: this.flash * .45 };
    const add = d => out.push(d);
    const S = (a, b, r1, r2, c) => add(R.seg(W(a), W(b), r1 * h, r2 * h, c, o));
    const O = (q, r, c) => add(R.ball(W(q), r * h, c, o));
    const E = (q, ax, ay, az, sx, sy, sz, c) => add(R.ell(W(q), V.mul(D(ax), sx * h), V.mul(D(ay), sy * h), V.mul(D(az), sz * h), c, o));

    const u = [Math.sin(lean), Math.cos(lean), 0], f0 = [Math.cos(lean), -Math.sin(lean), 0], z = [0, 0, 1];
    const rot = a => [V.add(V.mul(f0, Math.cos(a)), V.mul(z, Math.sin(a))), V.sub(V.mul(z, Math.cos(a)), V.mul(f0, Math.sin(a)))];
    const [f, r] = rot(tw), [pf, pr] = rot(tw * .55), hip = p.hip;
    const at = (base, a, b, c, ff = f, rr = r) => V.add(V.add(base, V.mul(ff, a)), V.add(V.mul(u, b), V.mul(rr, c)));
    const bare = ch.style === 'beard';

    // badan
    E(at(hip, 0, .0, 0), pf, u, pr, .125 * B, .12, .16 * B, C.pants);
    E(at(hip, .005, .17, 0), f, u, r, .115 * B, .17, .15 * B, C.top);
    E(at(hip, .012, .33, 0), f, u, r, .135 * B, .17, .2 * B, C.top);
    E(at(hip, 0, .42, 0), f, u, r, .1 * B, .09, .2 * B, C.top);
    E(at(hip, 0, .075, 0), pf, u, pr, .134 * B, .042, .166 * B, C.belt);
    S(at(hip, .125 * B, .07, .02, pf, pr), at(hip, .15 * B, -.14, .06, pf, pr), .022, .03, C.belt);
    if (bare) { for (const s of [-1, 1]) E(at(hip, .085 * B, .36, .085 * B * s), f, u, r, .06 * B, .065, .085 * B, V.mul(C.skin, 1.06)); }
    else { E(at(hip, .075 * B, .41, 0), f, u, r, .07 * B, .09, .06 * B, C.skin); for (const s of [-1, 1]) S(at(hip, .09 * B, .48, .085 * B * s), at(hip, .13 * B, .22, -.03 * s), .022, .02, ch.style === 'prof' ? [.95, .95, .95] : C.belt); }

    // lengan
    for (const s of [-1, 1]) {
      const sh = at(hip, 0, .43, .2 * B * s), tgt = s < 0 ? p.hL : p.hR;
      const pole = V.add(V.add(V.mul(u, -.9), V.mul(f, -.25)), V.mul(r, .55 * s));
      const [el, ha] = limb(sh, tgt, .3, .29, pole), sleeve = bare ? C.skin : C.top;
      O(sh, .078 * B, sleeve); S(sh, el, .072 * B, .05 * B, sleeve); O(el, .051 * B, bare ? C.skin : C.top);
      S(el, ha, .05 * B, .037 * B, C.skin);
      const dir = V.norm(V.sub(ha, el)), wr = V.sub(ha, V.mul(dir, .075));
      S(wr, ha, .046 * B, .05 * B, C.glove); O(V.add(ha, V.mul(dir, .035)), .064 * (B * .5 + .5), C.glove);
      this[s < 0 ? 'wL' : 'wR'] = W(ha);
    }
    // kaki
    for (const s of [-1, 1]) {
      const hp = at(hip, 0, -.05, .095 * B * s, pf, pr), tgt = s < 0 ? p.fL : p.fR;
      const [kn, an] = limb(hp, tgt, .46, .45, V.add(V.mul(pf, 1), [0, .1, .28 * s]));
      O(hp, .095 * B, C.pants); S(hp, kn, .098 * B, .066 * B, C.pants); O(kn, .067 * B, C.pants); S(kn, an, .068 * B, .05 * B, C.pants);
      const sd = V.norm(V.sub(an, kn)); let fw = V.add(V.mul(pf, .9), [0, .35, 0]);
      if (an[1] < .2 && sd[1] < -.3) fw = [pf[0], 0, pf[2]]; else fw = V.sub(fw, V.mul(sd, V.dot(fw, sd)));
      fw = V.norm(fw); const side = V.norm(V.cross(fw, Math.abs(V.dot(fw, sd)) > .95 ? [0, 1, 0] : sd)), up = V.cross(side, fw);
      O(an, .054 * B, C.boot); E(V.add(V.add(an, V.mul(fw, .065)), V.mul(sd, .02)), fw, up, side, .125, .05, .056 * B, C.boot);
      this[s < 0 ? 'wfL' : 'wfR'] = W(an);
    }
    // kepala
    const nk = at(hip, .01, .47, 0), hu = V.norm(V.add(u, [.02, .55, 0])), hy = .3 + tw * .2;
    let hf = V.norm(V.sub(V.add(V.mul(f0, Math.cos(hy)), V.mul(z, Math.sin(hy))), V.mul(hu, V.dot(f0, hu) * Math.cos(hy)))), hr = V.cross(hf, hu);
    const hc = V.add(nk, V.mul(hu, .19)), H = (a, b, c) => at2(a, b, c), at2 = (a, b, c) => V.add(V.add(hc, V.mul(hf, a)), V.add(V.mul(hu, b), V.mul(hr, c)));
    S(V.sub(nk, V.mul(u, .03)), H(0, -.08, 0), .056 * B, .05 * B, C.skin);
    const he = (a, b, c, sx, sy, sz, col) => E(H(a, b, c), hf, hu, hr, sx, sy, sz, col);
    he(0, 0, 0, .118, .142, .108, C.skin); he(.022, -.07, 0, .084, .068, .078, C.skin);
    he(.118, -.012, 0, .022, .028, .017, C.skin);
    const white = [.98, .98, .96], dark = [.06, .05, .07];
    for (const s of [-1, 1]) {
      he(.096, .022, .043 * s, .022, .024, .025, white); he(.114, .02, .045 * s, .009, .017, .013, dark);
      S(H(.115, .052, .018 * s), H(.098, .066, .072 * s), .009, .007, C.hair);
      if (ch.style !== 'hood') he(-.005, -.005, .108 * s, .024, .034, .014, C.skin);
    }
    if (ch.style !== 'hood' && ch.style !== 'beard') he(.1, -.066, 0, .014, .009, .032, [.5, .16, .12]);
    const sway = Math.sin(this.t * 5) * .03, spike = (a, b, c, len, rad, dx, dy, dz) => S(H(a, b, c), H(a + dx * len, b + dy * len, c + dz * len), rad, .004, C.hair);
    if (ch.style === 'spike' || ch.style === 'pony') { he(-.022, .035, 0, .117, .13, .116, C.hair); }
    if (ch.style === 'spike') {
      for (const [a, b, c, l, x, y, w] of [[.06, .11, 0, .13, .5, .85, 0], [.05, .1, .05, .12, .45, .8, .4], [.05, .1, -.05, .12, .45, .8, -.4], [0, .13, .03, .16, -.1, 1, .15], [0, .13, -.04, .16, -.1, 1, -.2], [-.06, .1, .05, .16, -.6, .75, .3], [-.06, .1, -.05, .16, -.6, .75, -.3], [-.1, .03, .04, .15, -.95, .25, .2], [-.1, .03, -.04, .15, -.95, .25, -.2]]) spike(a, b, c, l, .05, x, y, w);
    }
    if (ch.style === 'pony') {
      let a = H(-.1, .1, 0); O(a, .035, C.band);
      for (const [x, y, rr] of [[-.2, .12, .05], [-.29, .03, .052], [-.34, -.1, .045], [-.35, -.23, .03]]) { const b = H(x, y + sway * .4, sway * 2 * (x / -.2)); O(b, rr, C.hair); S(a, b, rr * .95, rr, C.hair); a = b; }
      for (const s of [-1, 1]) S(H(.06, .1, .07 * s), H(.07, -.06, .105 * s), .026, .01, C.hair);
      he(.05, .115, 0, .06, .035, .075, C.hair);
    }
    if (ch.band) {
      add({ ...R.ring(W(H(-.008, .068, 0)), .116 * h, D(hu), C.band, o) }); add({ ...R.ring(W(H(-.008, .055, 0)), .118 * h, D(hu), C.band, o) });
      if (ch.style === 'spike') for (const s of [-1, 1]) S(H(-.12, .06, .01 * s), H(-.3, .0 + sway, .05 * s + sway), .014, .022, C.band);
    }
    if (ch.style === 'beard') {
      he(.045, -.095, 0, .085, .075, .085, C.hair); he(.105, -.05, 0, .025, .014, .045, C.hair);
      for (const s of [-1, 1]) S(H(.02, .0, .1 * s), H(.03, -.09, .075 * s), .022, .035, C.hair);
      he(-.03, .125, 0, .05, .035, .035, C.hair); O(H(-.05, .175, 0), .042, C.hair);
    }
    if (ch.style === 'hood') {
      he(-.018, .035, 0, .124, .135, .121, C.hair); he(.038, -.062, 0, .098, .072, .094, C.hair);
      add({ ...R.ring(W(H(-.004, .078, 0)), .12 * h, D(hu), C.belt, o) });
      for (const s of [-1, 1]) S(H(-.12, .03, .02 * s), H(-.36, -.04 + sway, .07 * s + sway), .016, .034, C.belt);
    }
    if (ch.style === 'prof') {
      for (const s of [-1, 1]) {
        he(-.03, .03, .105 * s, .07, .07, .045, C.hair); he(-.07, .07, .1 * s, .06, .05, .045, C.hair); he(-.09, -.01, .08 * s, .05, .06, .05, C.hair);
        add({ ...R.ring(W(H(.12, .02, .045 * s)), .034 * h, D(hf), C.belt, o) });
        S(H(.115, -.045, .0), H(.1, -.055, .065 * s), .014, .006, C.hair);
      }
      S(H(.03, -.12, 0), H(.05, -.24, 0), .03, .004, C.hair);
      for (const s of [-1, 1]) S(at(hip, -.06, -.02, .1 * s, pf, pr), at(hip, -.16, -.45, .12 * s, pf, pr), .07, .08, C.top);
    }
    this.wHead = W(hc); this.wChest = W(at(hip, 0, .32, 0)); this.wHip = W(hip);
  }
}
