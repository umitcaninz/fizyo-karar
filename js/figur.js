// Muayene kartlarındaki hareketli çizimler (deneme/figur.js'ten). Eklem açılarından hesaplanır, hepsini biz çizdik.
const R = Math.PI / 180, UYLUK = 40, BALDIR = 38, AYAK = 25, GOVDE = 46;
const git = (p, a, u) => [p[0] + Math.sin(a * R) * u, p[1] + Math.cos(a * R) * u]; // 0 = aşağı, + = öne
const f1 = (x) => x.toFixed(1);
// İki ucu yuvarlak, ucu incelen parça.
function parca(a, ra, b, rb, s) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / d, y = (b[0] - a[0]) / d;
  const daire = (p, r) => `M${f1(p[0] - r)} ${f1(p[1])}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
  return `<path class="${s}" d="M${f1(a[0] + x * ra)} ${f1(a[1] + y * ra)}L${f1(b[0] + x * rb)} ${f1(b[1] + y * rb)}L${f1(b[0] - x * rb)} ${f1(b[1] - y * rb)}L${f1(a[0] - x * ra)} ${f1(a[1] - y * ra)}z"/><path class="${s}" d="${daire(a, ra)}${daire(b, rb)}"/>`;
}
const yer = (y, kay = 0) => `<path class="yer" d="M0 ${y}H200"/><path class="cizgi" stroke-dasharray="14 26" stroke-dashoffset="${f1(kay)}" d="M0 ${y + 6}H200"/>`;
const ara = (t, l) => { let i = 1; while (i < l.length - 1 && t > l[i][0]) i++; const [a, x] = l[i - 1], [b, y] = l[i], k = Math.min(1, Math.max(0, (t - a) / (b - a || 1))); return x + (y - x) * (k * k * (3 - 2 * k)); };

const P = [0, .15, .3, .5, .6, .75, .87, 1], egri = (l) => (p) => ara(p, l.map((y, i) => [P[i], y]));
const NORMAL = { kalca: egri([28, 22, 8, -10, -4, 20, 30, 28]), diz: egri([3, 14, 6, 5, 34, 58, 28, 3]), bilek: egri([0, -6, 5, 11, -14, -4, 0, 0]) };
const YURU = {
  duz: NORMAL,
  kacan: { ...NORMAL, diz: egri([3, 40, 44, 8, 34, 58, 28, 3]), kalca: egri([28, 32, 22, -8, -4, 20, 30, 28]), bilek: egri([0, 10, 20, 11, -14, -4, 0, 0]) },
  comelik: { kalca: egri([44, 42, 32, 18, 24, 40, 47, 44]), diz: egri([44, 50, 48, 46, 58, 68, 54, 44]), bilek: egri([4, 14, 20, 22, 2, 4, 6, 4]) },
  sarkan: { kalca: egri([28, 22, 8, -10, -2, 34, 38, 28]), diz: egri([10, 14, 6, 5, 38, 74, 44, 10]), bilek: egri([-20, -10, 5, 11, -26, -34, -34, -20]) },
  gec: { ...NORMAL, diz: egri([14, 16, 6, 6, 36, 58, 34, 14]), bilek: egri([-30, -24, -4, -20, -32, -28, -28, -30]) },
  hic: { ...NORMAL, diz: egri([14, 18, 12, 10, 38, 58, 34, 14]), bilek: egri([-34, -32, -30, -34, -38, -34, -34, -34]) },
};
function bacak(kok, tur, p) {
  const k = tur.kalca(p), z = tur.diz(p), b = tur.bilek(p), d = git(kok, k, UYLUK), a = git(d, k - z, BALDIR), e = k - z + b;
  const yon = (u, dik) => [a[0] + Math.cos(e * R) * u + Math.sin(e * R) * dik, a[1] - Math.sin(e * R) * u + Math.cos(e * R) * dik];
  return { d, a, topuk: yon(-7, 7), uc: yon(AYAK - 5, 8) };
}
const ciz = (kok, b, s, odak) => parca(b.topuk, 4.2, b.uc, 3.2, odak === 'ayak' ? 'od' : s) + parca(b.d, 7.5, b.a, 5, s) + parca(kok, 10.5, b.d, 7.5, s) + (odak === 'diz' ? `<circle class="od" cx="${f1(b.d[0])}" cy="${f1(b.d[1])}" r="8.5"/>` : '');
function yuruyen(tur, t, odak, zemin = 184, x = 98) {
  const p = (t / 1.5) % 1, T = YURU[tur], o = bacak([x, 0], T, p), u = bacak([x, 0], T, (p + .5) % 1);
  const y = zemin - 4 - Math.max(...[o, u].flatMap((b) => [b.topuk[1], b.uc[1]])), kok = [x, y], kay = (b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, [v[0], v[1] + y]]));
  const g = tur === 'comelik' ? 16 : 4, omuz = [kok[0] + Math.sin(g * R) * GOVDE, kok[1] - Math.cos(g * R) * GOVDE], bas = [omuz[0] + 3, omuz[1] - 22];
  const kol = (s, c) => { const d = git(omuz, 24 * s, 22); return parca(omuz, 5, d, 4, c) + parca(d, 4, git(d, 24 * s + 22, 20), 3, c); }, s = Math.cos(p * 2 * Math.PI);
  return yer(zemin, t * 48) + kol(s, 'uz') + ciz(kok, kay(u), 'uz') + parca(kok, 11.5, omuz, 11, 'vu') + `<circle class="vu" cx="${f1(bas[0])}" cy="${f1(bas[1])}" r="13.5"/>` + ciz(kok, kay(o), 'vu', odak) + kol(-s, 'ko');
}
const el = (x, y, a) => `<g class="el" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)})"><rect x="-6" y="-15" width="12" height="30" rx="6"/><rect x="0" y="-6" width="60" height="13" rx="6.5"/></g>`;
// Yatan çocuk, diz düz: ayak yukarı bakar; bileği muayene eden el götürür.
function yatanAyak(b, iz) {
  const a = [118, 128], e = -b, yon = (u, dik) => [a[0] + Math.sin(e * R) * u + Math.cos(e * R) * dik, a[1] - Math.cos(e * R) * u + Math.sin(e * R) * dik];
  const isin = (d, u) => [a[0] - Math.sin(d * R) * u, a[1] - Math.cos(d * R) * u], c = (d, s) => { const x = isin(d, 34), y = isin(d, 84); return `<path class="${s}" d="M${f1(x[0])} ${f1(x[1])}L${f1(y[0])} ${f1(y[1])}"/>`; };
  const orta = yon(40, 14);
  return `<path class="yer" d="M0 147H200"/>` + c(0, 'aci') + c(10, 'aci son') + parca([-20, 128], 17, [a[0] - 6, a[1]], 10, 'vu') + parca(yon(-12, 6), 8, yon(52, 5), 5.5, 'od') + el(orta[0] + 3, orta[1], -b * .6) + (iz || '');
}
const parla = (x, y) => [0, 60, -60].map((d) => `<path class="iz" d="M${f1(x + Math.cos((d - 90) * R) * 9)} ${f1(y + Math.sin((d - 90) * R) * 9)}L${f1(x + Math.cos((d - 90) * R) * 19)} ${f1(y + Math.sin((d - 90) * R) * 19)}"/>`).join('');
export const F = {
  diz: [(t) => yuruyen('duz', t, 'diz'), (t) => yuruyen('kacan', t, 'diz'), (t) => comelik(t, true), (t) => comelik(t, false)],
  topuk: ['duz', 'sarkan', 'gec', 'hic'].map((k) => (t) => `<g transform="translate(-62 -128) scale(1.65)">${yuruyen(k, t, 'ayak')}</g>`),
  kisalik: [[14], [5], [-9, 1], [-9, 2]].map(([son, tip]) => (t) => {
    const u = t % 4.4; let b = ara(u, [[0, -34], [.3, -34], [tip === 2 ? 2 : 2.8, son], [3.7, son], [4.3, -34]]);
    if (tip === 1 && u > 2.6 && u < 3.8) b += Math.sin((u - 2.6) * 11) * 3.6;
    return yatanAyak(b, tip === 2 && u > 1.9 && u < 3.7 ? '<path class="set" d="M92 96l16 -14M86 88l16 -14"/>' : '');
  }),
  sertlik: [0, 1, 2, 3].map((d) => (t) => {
    const u = t % 3.4, yol = [[[0, -34], [.5, -34], [.85, 14], [2.6, 14], [3.3, -34]], [[0, -34], [.5, -34], [1.5, 13], [2.6, 13], [3.3, -34]], [[0, -34], [.5, -34], [.72, -10], [1.6, -10], [2.3, 12], [2.7, 12], [3.3, -34]], [[0, -34], [.5, -34], [.72, -10], [2.8, -10], [3.3, -34]]][d];
    const b = ara(u, yol) + (d === 3 && u > .72 && u < 2.8 ? Math.sin((u - .72) * 32) * 6 : 0);
    return yatanAyak(b, d > 1 && u > .7 && u < (d === 3 ? 2.8 : 1.6) ? parla(84, 60) : '');
  }),
  kaldirma: [0, 1, 2, 3].map((d) => (t) => {
    const u = t % 3.2, h = ara(u, [[0, 0], [.4, 0], [d === 1 ? 2 : 1.1, 1], [d === 1 ? 2.3 : 1.7, 1], [d === 1 ? 3.2 : 2.4, 0], [3.2, 0]]), kok = [44, 112];
    const kalca = 90 + (d === 2 ? h * 26 : 0), diz = 12 + (d === 2 ? h * 58 : 0), b = -34 + h * [46, 17, 40, 0][d] + (d === 3 ? Math.sin(t * 9) * .8 : 0);
    const D = git(kok, kalca, UYLUK * 1.25), A = git(D, kalca - diz, BALDIR * 1.35), e = kalca - diz + b, yon = (x, dik) => [A[0] + Math.cos(e * R) * x + Math.sin(e * R) * dik, A[1] - Math.sin(e * R) * x + Math.cos(e * R) * dik];
    return `<path class="yer" d="M0 184H200"/><path class="esya" d="M14 126h62v10H14zM20 136h7v48h-7zM62 136h7v48h-7z"/>` + (d === 2 ? '' : el((D[0] + A[0]) / 2 + 6, (D[1] + A[1]) / 2 + 13, 62)) + parca(kok, 13, [40, 58], 12, 'vu') + '<circle class="vu" cx="42" cy="31" r="15"/>' + parca([40, 62], 5, [62, 84], 4, 'ko') + parca(yon(-8, 8), 5, yon(27, 9), 3.8, 'od') + parca(D, 9, A, 6, 'vu') + parca(kok, 12, D, 9, 'vu');
  }),
  kuvvet: [0, 1, 2, 3].map((d) => (t) => {
    const u = t % 4, s = ara(u, [[[0, 0], [.4, 0], [1.4, 1], [2.4, 1], [3.4, 0], [4, 0]], [[0, 0], [.2, 0], [.7, .28], [1.1, 0], [2.3, 1], [3, 1], [3.8, 0], [4, 0]], [[0, 0], [.3, 0], [2.2, 1], [2.8, 1], [3.7, 0], [4, 0]], [[0, 0], [.3, 0], [1.2, .36], [1.8, .3], [2.3, 0], [4, 0]]][d]);
    const A = [112, 172], egim = Math.sin(Math.min(1, s * 1.15) * Math.PI) * [26, 48, 40, 44][d] + 3, on = 16 * Math.sin(s * Math.PI) + 4 * (1 - s), D = [A[0] + Math.sin(on * R) * BALDIR * 1.1, A[1] - Math.cos(on * R) * BALDIR * 1.1], th = 88 * (1 - s), K = [D[0] - Math.sin(th * R) * UYLUK * 1.1, D[1] - Math.cos(th * R) * UYLUK * 1.1], O = [K[0] + Math.sin(egim * R) * GOVDE, K[1] - Math.cos(egim * R) * GOVDE], B = [O[0] + Math.sin(egim * R) * 20 + 2, O[1] - Math.cos(egim * R) * 20];
    const kol = d === 2 && s < .85 ? parca(O, 5, [(O[0] + D[0]) / 2 - 9, (O[1] + D[1]) / 2 + 2], 4, 'od') + parca([(O[0] + D[0]) / 2 - 9, (O[1] + D[1]) / 2 + 2], 4, [D[0], D[1] - 8], 3.5, 'od') : parca(O, 5, [O[0] + 9, O[1] + 18], 4, 'ko') + parca([O[0] + 9, O[1] + 18], 4, [O[0] + 6, O[1] + 4], 3.5, 'ko');
    return `<path class="yer" d="M0 184H200"/><path class="esya" d="M44 143h52v9H44zM49 152h7v32h-7zM84 152h7v32h-7z"/>` + parca([A[0] - 7, 179], 4.5, [A[0] + 20, 180], 3.4, 'vu') + parca(D, 8, A, 5.5, 'vu') + parca(K, 11.5, O, 11, 'vu') + `<circle class="vu" cx="${f1(B[0])}" cy="${f1(B[1])}" r="13.5"/>` + parca(K, 11, D, 8, d === 2 ? 'vu' : 'od') + kol;
  }),
  denge: [0, 1, 2, 3].map((d) => (t) => {
    const u = t % 4, don = d < 2 ? ara(u, [[0, 0], [1.6, 0], [2.1, 1], [2.9, 1], [3.4, 0], [4, 0]]) : 0, sal = [1.5 * Math.sin(t * 4), 1.5 * Math.sin(t * 4) + don * 15 * Math.sin(t * 5), 13 * Math.sin(t * 2.9), 7 + 4 * Math.sin(t * 3.4)][d], ad = d === 3 ? 0 : Math.sin(t * 5), en = 1 - don * .62;
    const k = [100, 112], X = (x) => x * en, bac = (y, kalk) => { const h = [k[0] + X(y * 8), k[1]], a = [k[0] + X(y * (d === 0 ? 9 : 15)), 176 - Math.max(0, kalk) * 13], z = [(h[0] + a[0]) / 2 + X(y * 2), (h[1] + a[1]) / 2]; return parca(h, 9, z, 7.5, 'vu') + parca(z, 7.5, a, 5, 'vu') + parca([a[0], a[1] + 4], 5, [a[0] + X(y * 5), a[1] + 5], 4, 'vu'); };
    const kol = (y) => { const o = [k[0] + X(y * 13), 72]; if (d === 3) return y > 0 ? parca(o, 5, [138, 92], 4, 'od') + parca([138, 92], 4, [158, 84], 4, 'od') : parca(o, 5, [k[0] - 30, 92], 4, 'ko'); if (d === 2 || (d === 1 && don > .3)) return parca(o, 5, [o[0] + y * 27, 60 + 7 * Math.sin(t * 5) * y], 4, 'ko'); return parca(o, 5, [k[0] + X(y * 20), 92], 4, 'ko') + parca([k[0] + X(y * 20), 92], 4, [k[0] + X(y * 7), 98], 3.5, 'ko'); };
    return `<path class="yer" d="M0 184H200"/>` + (d === 3 ? '<path class="esya" d="M146 80h54v7h-54zM168 87h6v97h-6z"/>' : '') + bac(-1, ad) + bac(1, -ad) + `<g transform="rotate(${f1(sal)} 100 118)">` + parca(k, 13, [100, 74], 14, 'vu') + '<circle class="vu" cx="100" cy="42" r="15"/>' + kol(-1) + kol(1) + (d < 2 && don < .3 ? '<circle class="od" cx="100" cy="98" r="10"/>' : '') + '</g>';
  }),
};
// Çömelik yürüyüşte ayrımı yatarken bakmak gösterir: üstte yürüyüş, altta yatan bacak.
function comelik(t, acilir) {
  const u = t % 3.6, s = ara(u, [[0, 0], [.5, 0], [1.8, 1], [2.7, 1], [3.4, 0], [3.6, 0]]), b = acilir ? 46 * (1 - s) : 46 - 7 * s, k = [38, 180], D = [k[0] + Math.cos(b / 2 * R) * 58, k[1] - Math.sin(b / 2 * R) * 58], A = [D[0] + Math.cos(b / 2 * R) * 56, D[1] + Math.sin(b / 2 * R) * 56];
  return `<g transform="translate(32 -4) scale(.7)">${yuruyen('comelik', t, 'diz')}</g><path class="yer" d="M0 192H200"/>` + parca(k, 9, D, 7, 'vu') + parca(D, 7, A, 5, 'vu') + parca([A[0] + 3, A[1] + 3], 4, [A[0] + 6, A[1] - 18], 3.4, 'vu') + `<circle class="od" cx="${f1(D[0])}" cy="${f1(D[1])}" r="7.5"/>` + `<g class="el" transform="translate(${f1(D[0])} ${f1(D[1] - 15)})"><rect x="-15" y="-6" width="30" height="11" rx="5.5"/><rect x="-6" y="-34" width="12" height="32" rx="6"/></g>`;
}
export const figur = (id, d, t) => F[id][d](t);

// Dizin geriye kaçtığı (genu rekurvatum) yürüyüş
YURU.geri = { ...NORMAL, diz: egri([3, -4, -14, -15, 30, 58, 28, 3]), bilek: egri([-8, -14, -12, -8, -16, -6, -4, -8]) };
const yuru = (k, odak) => (t) => yuruyen(k, t, odak), ayak = (k) => (t) => `<g transform="translate(-62 -128) scale(1.65)">${yuruyen(k, t, 'ayak')}</g>`;
// Girdi -> seçenek ya da aralık sırasına göre çizim. Aralıklar ağacın kendi bantlarıdır.
export const RESIM = {
  'cp.girdi.basma-ayak': [ayak('hic'), ayak('duz'), ayak('comelik')], 'cp.girdi.basma-diz': [yuru('geri', 'diz'), yuru('duz', 'diz'), yuru('comelik', 'diz')],
  'ortak.girdi.ayak-bilegi-yukari-diz-duz': [F.kisalik[2], F.kisalik[1], F.kisalik[1], F.kisalik[0]], 'cp.girdi.son-his': { yayli: F.kisalik[2], sert: F.kisalik[3] },
  'cp.girdi.baldir-germe-farki': [F.sertlik[0], F.sertlik[2]], 'cp.girdi.salinim-ayak-ucu-takiliyor': { hayir: yuru('duz', 'ayak'), evet: yuru('sarkan', 'ayak') },
  'cp.girdi.salinim-ayak': [ayak('sarkan'), ayak('duz')], 'cp.girdi.elsiz-kalkma-20cm': { evet: F.kuvvet[0], hayir: F.kuvvet[2] },
  'cp.girdi.tutunmadan-durma': [F.denge[3], F.denge[2], F.denge[0]], 'cp.girdi.ayak-yercekimine-karsi': { evet: F.kaldirma[0], hayir: F.kaldirma[3] },
};
