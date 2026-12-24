// Vücudun eklemleri ve poz hesabı. Model koordinatı: x öne, y yukarı, z sağa. Açılar derece. Yönler anatomiktir, ölçü değildir.
// Sağ: om omuz fleksiyonu, oa omuz abdüksiyonu, or omuz dış rotasyonu, di dirsek fleksiyonu, on ön kol pronasyonu, el el bileği ekstansiyonu,
// pa parmak fleksiyonu, k kalça fleksiyonu, y kalça abdüksiyonu, d diz fleksiyonu, b ayak bileği dorsifleksiyonu. Sol için aynı harf + '2'.
// pi orta boğum (PIF), du uç boğum (DIF) fleksiyonu. Orta hat: bf boyun fleksiyonu, by sağa yana eğme, bd sağa dönme, cn çene geri, gf gövde fleksiyonu, gy sağa yana eğme, gd sağa dönme,
// gk göğüs kafesinin sağa kayması (mm), lp sağ leğenin yükselmesi. Bütün beden: tg kalçayı yataktan kaldıran eğim (omuz sabit), tv sağa devrilme, ty uzun eksende sağa yuvarlanma, xk ve yk bedenin öne ve yukarı kayması (mm),
// kk yataktan kalkış (mm), nf karnın nefesle öne çıkması (mm). kd kalça dış rotasyonu, kr ayak yerindeyken dizin dışa yatması (ka bu dönüşün ekseni, bacakKoy yazar), ti kaval kemiğinin dışa burulması (ayak uyluğa göre dışa döner).
export const TARAFLI = ['om', 'oa', 'or', 'di', 'on', 'el', 'pa', 'pi', 'du', 'k', 'y', 'd', 'b', 'kd', 'kr', 'ka', 'ti'];
export const ORTA = ['bf', 'by', 'bd', 'cn', 'gf', 'gy', 'gd', 'gk', 'lp', 'tg', 'tv', 'ty', 'xk', 'yk', 'kk', 'nf'];
// Ayağın yeri: ix, iy bileğin öne ve yukarı konumu, it ayağın açısı. Yalnız gor.ik olan harekette kullanılır; kalça, diz ve bilek açısı buradan çözülür.
export const AYAK_YERI = ['ix', 'iy', 'it'];
export const DUZ = Object.fromEntries([...TARAFLI, ...AYAK_YERI, ...AYAK_YERI.map((a) => a + '2'), ...TARAFLI.map((a) => a + '2'), ...ORTA].map((a) => [a, 0]));
export const EKLEM = { omuz: [62, 1385, 172], dirsek: [62, 1095, 222], bilek: [105, 848, 248], parmak: [140, 752, 268], pif: [152, 712, 268], dif: [168, 681, 268], kalca: [78, 812, 71], diz: [74, 388, 74], ayak: [74, -8, 74], boyun: [62, 1488, 0], bel: [55, 1045, 0] };
const RAD = Math.PI / 180;
export const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Üç eksen: ileri-geri (z ekseni), yana (x ekseni), kendi çevresinde (y ekseni).
const one = (v, c, a) => { const x = v[0] - c[0], y = v[1] - c[1], s = Math.sin(a), k = Math.cos(a); v[0] = c[0] + x * k - y * s; v[1] = c[1] + x * s + y * k; };
const yana = (v, c, a) => { const y = v[1] - c[1], z = v[2] - c[2], s = Math.sin(a), k = Math.cos(a); v[1] = c[1] + y * k + z * s; v[2] = c[2] - y * s + z * k; };
const don = (v, c, a) => { const x = v[0] - c[0], z = v[2] - c[2], s = Math.sin(a), k = Math.cos(a); v[0] = c[0] + x * k - z * s; v[2] = c[2] + x * s + z * k; };
// Ağırlık sırası: 0 ayak, 1 diz altı, 2 kalça altı, 3 parmak, 4 el, 5 ön kol dönmesi, 6 dirsek altı, 7 omuz (kol), 8 boyun-baş, 9 gövde
export const N = 10;
export const sinirZ = (y) => (y < 700 ? 188 : y < 900 ? 186 : y < 1000 ? 172 : y < 1100 ? 164 : y < 1300 ? 166 : 160);
export function agirlik(x, y, z, w, o) {
  const az = Math.abs(z);
  const kol = y > 560 && y < 1460 ? (y > 1300 ? ss(150, 192, az) * (1 - ss(1370, 1455, y)) : ss(sinirZ(y) - (y < 1270 ? 2 : 2 + (y - 1270)), sinirZ(y) + (y < 1270 ? 2 : 2 + (y - 1270)), az)) : 0;
  if (kol > 0) {
    w[o + 7] = kol; w[o + 6] = kol * (1 - ss(1065, 1125, y)); w[o + 5] = kol * (1 - ss(860, 1060, y)); w[o + 4] = kol * (1 - ss(815, 880, y));
    w[o + 3] = kol * (1 - ss(735, 762, y)); // başparmak ayrılmaz: ayrı bükülünce arada deri zarı geriliyordu
  }
  const govde = 1 - kol;
  if (y < 950) { // bacak
    const s = govde; w[o + 0] = s * (1 - ss(-34, 34, y - (x < 60 ? 0 : 6))); w[o + 1] = s * (1 - ss(345, 431, y)); w[o + 2] = s * (1 - ss(735, 890, y + Math.max(0, x - 80) * 0.3)) * (y > 640 ? ss(2, 34, az) : 1);
  }
  w[o + 8] = ss(1385, 1455, y + (x - 80) * 0.35) * (1 - ss(85, 125, az)); // eğik sınır: çene ucu (y 1415, x 180) başla birlikte döner, yoksa yüz burkuluyor
  w[o + 9] = Math.max(ss(975, 1130, y), kol);
}
const PARCALI = ['b', 'd', 'k', 'y'];
// v yerinde değişir. w: ağırlık dizisi, o: başlangıç, yan: +1 sağ, -1 sol, p: poz.
export function uygula(v, w, o, yan, p) {
  const y0 = v[1], s = yan < 0 ? '2' : '', c = (e) => [EKLEM[e][0], EKLEM[e][1], EKLEM[e][2] * yan];
  if (w[o + 0] && p['b' + s]) one(v, c('ayak'), p['b' + s] * RAD * w[o + 0]);
  if (w[o + 1] && p['ti' + s]) don(v, c('ayak'), yan * p['ti' + s] * RAD * w[o + 1] * (1 - ss(20, 360, y0)));
  if (w[o + 1] && p['d' + s]) one(v, c('diz'), -p['d' + s] * RAD * w[o + 1]);
  if (w[o + 2] && p['kd' + s]) don(v, c('kalca'), yan * p['kd' + s] * RAD * (w[o + 1] + (w[o + 2] - w[o + 1]) * ss(812, 388, y0)));
  if (w[o + 2]) { if (p['k' + s]) one(v, c('kalca'), p['k' + s] * RAD * w[o + 2]); if (p['kr' + s]) { const e = c('kalca'), a = p['ka' + s] * RAD; one(v, e, -a); don(v, e, yan * p['kr' + s] * RAD * w[o + 2]); one(v, e, a); } if (p['y' + s]) yana(v, c('kalca'), yan * p['y' + s] * RAD * w[o + 2]); }
  if (w[o + 7]) {
    if (w[o + 3] && p['du' + s]) one(v, c('dif'), p['du' + s] * RAD * w[o + 3] * (1 - ss(674, 688, y0)));
    if (w[o + 3] && p['pi' + s]) one(v, c('pif'), p['pi' + s] * RAD * w[o + 3] * (1 - ss(704, 720, y0)));
    if (w[o + 3] && p['pa' + s]) one(v, c('parmak'), p['pa' + s] * RAD * w[o + 3]);
    if (w[o + 4] && p['el' + s]) one(v, c('bilek'), -p['el' + s] * RAD * w[o + 4]);
    if (w[o + 5] && p['on' + s]) don(v, c('bilek'), -yan * p['on' + s] * RAD * w[o + 5]);
    if (w[o + 6] && p['di' + s]) one(v, c('dirsek'), p['di' + s] * RAD * w[o + 6]);
    if (p['or' + s]) don(v, c('omuz'), yan * p['or' + s] * RAD * w[o + 7]);
    if (p['om' + s]) one(v, c('omuz'), p['om' + s] * RAD * w[o + 7]);
    if (p['oa' + s]) yana(v, c('omuz'), yan * p['oa' + s] * RAD * w[o + 7]);
  }
  if (p.nf && w[o + 7] < 0.5) v[0] += p.nf * ss(960, 1070, y0) * (1 - ss(1110, 1230, y0)) * ss(70, 190, v[0]);
  if (w[o + 8]) {
    const n = EKLEM.boyun; if (p.cn) v[0] -= p.cn * 2 * w[o + 8];
    if (p.bd) don(v, n, p.bd * RAD * w[o + 8]); if (p.bf) one(v, n, -p.bf * RAD * w[o + 8]); if (p.by) yana(v, n, -p.by * RAD * w[o + 8]);
  }
  if (w[o + 9]) { const n = EKLEM.bel; if (p.gd) don(v, n, p.gd * RAD * w[o + 9]); if (p.gf) one(v, n, -p.gf * RAD * w[o + 9]); if (p.gy) yana(v, n, -p.gy * RAD * w[o + 9]); if (p.gk) v[2] += p.gk * w[o + 9]; }
  if (p.lp) yana(v, [40, 930, 0], p.lp * RAD * (1 - w[o + 9])); // leğen ve bacaklar bir bütün eğilir, göğüs yerinde kalır
  return butun(v, p);
}
// Bütün bedenin katı dönüşü. Köprüde omuz, öbürlerinde leğen eksendir.
const OMUZ_EKSEN = [0, 1400, 0], LEGEN = [40, 812, 0];
export function butun(v, p) {
  if (p.tg) one(v, OMUZ_EKSEN, p.tg * RAD); if (p.tv) yana(v, LEGEN, -p.tv * RAD); if (p.ty) don(v, LEGEN, p.ty * RAD);
  return v;
}
// Bacağı bilek hedefe gelecek biçimde bükerek yerleştirir: ayak yatakta ya da yerde kalır. hedef: [x, y] bedenin kendi ekseninde (dönüşsüz), taban: ayağın açısı (0 ayakta, -90 sırtüstü tabanı yatakta).
export function bacakKoy(p, hedef, taban = 0, yan = 1) {
  const s = yan < 0 ? '2' : '', q = [hedef[0], hedef[1], 0], g = p.tg || 0; if (g) one(q, OMUZ_EKSEN, -g * RAD);
  const [hx, hy] = EKLEM.kalca, u = 424, a = 396, x = q[0] - hx, y = hy - q[1], D = Math.min(Math.hypot(x, y), u + a - 0.5), ac = (z) => Math.acos(Math.max(-1, Math.min(1, z))) / RAD;
  const d = 180 - ac((u * u + a * a - D * D) / (2 * u * a)), k = Math.atan2(x, y) / RAD + ac((u * u + D * D - a * a) / (2 * u * D));
  return { ...p, ['k' + s]: k, ['d' + s]: d, ['b' + s]: taban - g - k + d, ['ka' + s]: Math.atan2(x, y) / RAD };
}
// Bir noktanın poz sonrası yeri (eklem yazıları ve kamera için).
export function nokta(yer, yan, p) { const w = new Float32Array(N); agirlik(yer[0], yer[1], Math.abs(yer[2]), w, 0); return uygula([yer[0], yer[1], yer[2] * yan], w, 0, yan, p); }

export function agirliklar(v) { const w = new Float32Array(v.length / 3 * N); for (let i = 0; i < v.length / 3; i++) agirlik(v[i * 3], v[i * 3 + 1], v[i * 3 + 2], w, i * N); return w; }
// Ağırlıklar komşulara yayılır: eklemde kırılma olmaz.
export function yay(w, sira, n, kez) {
  const derece = new Uint16Array(n); for (const a of sira) derece[a] += 2;
  for (let k = 0; k < kez; k++) { const t = new Float32Array(w.length); for (let i = 0; i < sira.length; i += 3) for (let e = 0; e < 3; e++) { const a = sira[i + e], b = sira[i + (e + 1) % 3]; for (let j = 0; j < N; j++) { t[a * N + j] += w[b * N + j]; t[b * N + j] += w[a * N + j]; } } for (let a = 0; a < n; a++) if (derece[a]) for (let j = 0; j < N; j++) if (j !== 8) w[a * N + j] = (w[a * N + j] + t[a * N + j] / derece[a]) / 2; }
  return w;
}
// Koltuk altında deri gerilirken yırtılmasın: omuz çevresinde kol ağırlığı daha geniş yayılır.
export function yumusakOmuz(w, p) {
  if (p.tur === 'el') return w; const yakin = new Uint8Array(p.n); for (let i = 0; i < p.n; i++) if (p.ilk[i * 3 + 1] > 1255 && p.ilk[i * 3 + 1] < 1440 && Math.abs(p.ilk[i * 3 + 2]) > 95) yakin[i] = 1;
  const t = new Float32Array(p.n * 2), d = new Uint16Array(p.n);
  for (let k = 0; k < 30; k++) { t.fill(0); d.fill(0); for (let i = 0; i < p.sira.length; i += 3) for (let e = 0; e < 3; e++) { const a = p.sira[i + e], b = p.sira[i + (e + 1) % 3]; if (yakin[a]) { t[a * 2] += w[b * N + 7]; t[a * 2 + 1] += w[b * N + 9]; d[a]++; } if (yakin[b]) { t[b * 2] += w[a * N + 7]; t[b * 2 + 1] += w[a * N + 9]; d[b]++; } } for (let a = 0; a < p.n; a++) if (d[a]) { w[a * N + 7] = t[a * 2] / d[a]; w[a * N + 9] = t[a * 2 + 1] / d[a]; } }
  return w;
}
// ik: 'iki' iki ayak, 'sag' ya da 'sol' tek ayak yerinde kalır. f: bedenin kayması (js/uc.js ofset).
export function ayakCoz(p, ik, f = [p.xk || 0, p.yk || 0]) {
  if (!ik) return p; let q = p;
  if (ik !== 'sol') q = bacakKoy(q, [p.ix - f[0], p.iy - f[1]], p.it, 1); if (ik !== 'sag') q = bacakKoy(q, [p.ix2 - f[0], p.iy2 - f[1]], p.it2, -1);
  return q;
}
