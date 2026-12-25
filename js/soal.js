// Pembuat soal. Tiap tingkat punya 3 bobot: 1 = ringan, 2 = sedang, 3 = berat (jurus super).
const Soal = (() => {
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[r(0, a.length - 1)];
  const plus = (a, b) => ({ q: `${a} + ${b}`, a: a + b });
  const min = (a, b) => ({ q: `${a} − ${b}`, a: a - b });
  const kali = (a, b) => ({ q: `${a} × ${b}`, a: a * b });
  const bagi = (a, b) => ({ q: `${a * b} ÷ ${b}`, a });

  const kosong = (q, a) => ({ q, a }); // soal isian, "?" adalah jawabannya
  // Semua jawaban harus 0 sampai 9 supaya cukup satu ketukan.
  const satu = f => () => { let s; do s = f(); while (s.a < 0 || s.a > 9 || s.a % 1); return s; };
  const salahSatu = (...f) => satu(() => pick(f)());

  const GEN = {
    1: { // angka kecil, dijawab cepat
      1: salahSatu(() => plus(r(1, 3), r(1, 2)), () => { const a = r(2, 4); return min(a, r(1, a - 1)); }),
      2: salahSatu(() => plus(r(1, 5), r(1, 3)), () => { const a = r(3, 6); return min(a, r(1, 3)); }),
      3: satu(() => { const a = r(1, 3), b = r(1, 3), c = r(1, 2); return { q: `${a} + ${b} + ${c}`, a: a + b + c }; }),
    },
    2: {
      1: salahSatu(() => bagi(r(2, 9), r(2, 5)), () => { const b = r(12, 49); return min(b + r(2, 9), b); }, () => kali(r(2, 4), r(2, 4))),
      2: salahSatu(() => bagi(r(2, 9), r(4, 9)), () => { const a = r(2, 9), b = r(3, 9); return kosong(`${b} × ? = ${a * b}`, a); }, () => { const b = r(36, 88); return min(b + r(3, 9), b); }),
      3: salahSatu(() => { const a = r(3, 9), b = r(3, 9), h = r(1, 9), c = a * b - h; return { q: `${a} × ${b} − ${c}`, a: c > 0 ? h : -1 }; }, () => { const c = r(2, 9), h = r(2, 9), a = r(1, c * h - 1); return { q: `(${a} + ${c * h - a}) ÷ ${c}`, a: h }; }),
    },
    3: {
      1: salahSatu(() => bagi(r(3, 9), r(6, 12)), () => { const a = r(3, 9), b = r(6, 12); return kosong(`${b} × ? = ${a * b}`, a); }, () => { const b = r(105, 390); return min(b + r(3, 9), b); }),
      2: salahSatu(() => bagi(r(3, 9), r(12, 25)), () => { const a = r(3, 9), b = r(12, 19); return kosong(`${b} × ? = ${a * b}`, a); }, () => { const a = r(6, 9), b = r(6, 9), h = r(1, 9); return { q: `${a} × ${b} − ${a * b - h}`, a: h }; }),
      3: salahSatu(() => { const a = r(4, 12), b = r(4, 12), c = r(3, 12); return { q: `${a} × ${b} ÷ ${c}`, a: a * b / c }; }, () => { const c = r(6, 12), h = r(3, 9), a = r(11, c * h - 5); return { q: `(${a} + ${c * h - a}) ÷ ${c}`, a: c * h - a > 0 ? h : -1 }; }, () => { const b = r(3, 9), h = r(2, 9), k = r(5, 12); return { q: `${k * b} ÷ ${b} − ${k - h}`, a: k - h > 0 ? h : -1 }; }),
    },
  };

  // Soal baru yang berbeda dari soal sebelumnya
  function next(level, bobot, sebelum) { let s; do s = GEN[level][bobot](); while (s.q === sebelum); return s; }
  // 4 pilihan acak dan berbeda, salah satunya jawaban benar; pengecohnya angka yang berdekatan
  function pilihan(a) {
    const dekat = [...Array(10).keys()].filter(x => x !== a).map(x => [Math.abs(x - a) + Math.random() * 3, x]).sort((p, q) => p[0] - q[0]).slice(0, 3).map(p => p[1]);
    const out = [a, ...dekat];
    for (let i = 3; i > 0; i--) { const j = r(0, i); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  return { next, pilihan };
})();
if (typeof module !== 'undefined') module.exports = Soal;
