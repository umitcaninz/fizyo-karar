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
// Omuz humerus başının ortası (derinin 40 mm altı), dirsek ve bilek kolun kesitinden ölçüldü. Omuz derinin üstüne konursa kol kalkarken gövdeden kopuyor.
export const EKLEM = { omuz: [60, 1312, 186], dirsek: [62, 1048, 218], bilek: [108, 828, 252], parmak: [140, 752, 268], pif: [152, 712, 268], dif: [168, 681, 268], kalca: [78, 812, 71], diz: [74, 388, 74], ayak: [74, -8, 74], boyun: [62, 1488, 0], bel: [55, 1045, 0] };
const RAD = Math.PI / 180;
export const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Üç eksen: ileri-geri (z ekseni), yana (x ekseni), kendi çevresinde (y ekseni).
const one = (v, c, a) => { const x = v[0] - c[0], y = v[1] - c[1], s = Math.sin(a), k = Math.cos(a); v[0] = c[0] + x * k - y * s; v[1] = c[1] + x * s + y * k; };
const yana = (v, c, a) => { const y = v[1] - c[1], z = v[2] - c[2], s = Math.sin(a), k = Math.cos(a); v[1] = c[1] + y * k + z * s; v[2] = c[2] - y * s + z * k; };
const don = (v, c, a) => { const x = v[0] - c[0], z = v[2] - c[2], s = Math.sin(a), k = Math.cos(a); v[0] = c[0] + x * k - z * s; v[2] = c[2] + x * s + z * k; };
// Ağırlık sırası: 0 ayak, 1 diz altı, 2 kalça altı, 3 parmak, 4 el, 5 ön kol dönmesi, 6 dirsek altı, 7 omuz (kol), 8 boyun-baş, 9 gövde
export const N = 10;
// Verilen eksen (birim vektör u) çevresinde dönme.
const eksen = (v, c, u, a) => { const x = v[0] - c[0], y = v[1] - c[1], z = v[2] - c[2], k = Math.cos(a), s = Math.sin(a), n = (u[0] * x + u[1] * y + u[2] * z) * (1 - k); v[0] = c[0] + x * k + (u[1] * z - u[2] * y) * s + u[0] * n; v[1] = c[1] + y * k + (u[2] * x - u[0] * z) * s + u[1] * n; v[2] = c[2] + z * k + (u[0] * y - u[1] * x) * s + u[2] * n; };
const ONKOL = (() => { const u = EKLEM.dirsek.map((x, i) => x - EKLEM.bilek[i]), n = Math.hypot(...u); return u.map((x) => x / n); })(), ONKOL_SOL = [ONKOL[0], ONKOL[1], -ONKOL[2]]; // ön kolun kendi ekseni, bilekten dirseğe
// Model ayakta dururken üst kol gövdeden 7 derece açıktır. Abdüksiyon açısı gövdeyle üst kol arasındadır: 90 derecede kol yatay olmalı.
const ACIK = 7, acma = (a) => (a > 0 ? a - ACIK * Math.min(1, a / 60) : a);
// Skapulohumeral ritim: kol 30 dereceyi geçince kürek kemiği ve köprücük sternoklaviküler eklem çevresinde yükselir. Kolun gövdeyle açısı değişmez, omuz yukarı taşınır.
const SK = [100, 1345, 22], KUSAK = 26, son = [{}, {}]; // son: iki yanda en son hesaplanan açı, her köşede yeniden hesaplanmasın
function kusak(om, oa, yan) {
  const q = son[yan < 0 ? 1 : 0]; if (q.om === om && q.oa === oa) return q; q.om = om; q.oa = oa;
  const t = Math.acos(Math.max(-1, Math.min(1, Math.cos(om * RAD) * Math.cos(acma(oa) * RAD)))) / RAD; q.g = KUSAK * Math.max(0, t - 30) / 150;
  const m = [0, EKLEM.omuz[1], EKLEM.omuz[2] * yan]; yana(m, [0, SK[1], SK[2] * yan], yan * q.g * RAD); q.y = m[1] - EKLEM.omuz[1]; q.z = m[2] - EKLEM.omuz[2] * yan; return q;
}
export const sinirZ = (y) => (y < 700 ? 188 : y < 900 ? 186 : y < 1000 ? 172 : y < 1100 ? 164 : y < 1300 ? 166 : 160);
// ince: yakın el modeli. Orada başparmak ayrı bir parçadır ve parmaklarla bükülmez; kaba beden modelinde işaret parmağına yapışıktır, ayrılırsa arada deri zarı gerilir.
const basparmak = (y, az) => (y > 706 ? ss(706, 713, y) * (y < 734 ? ss(309, 313, az) : ss(299, 313, az)) : 0);
export function agirlik(x, y, z, w, o, ince) {
  const az = Math.abs(z);
  const kol = y > 560 && y < 1460 ? (y > 1300 ? ss(178 - 26 * ss(1335, 1300, y), 232, az) : ss(sinirZ(y) - (y < 1270 ? 2 : 2 + (y - 1270)), sinirZ(y) + (y < 1270 ? 2 : 2 + (y - 1270)), az)) : 0;
  if (kol > 0) {
    w[o + 7] = kol; w[o + 6] = kol * (1 - ss(1012, 1084, y)); w[o + 5] = kol * (1 - ss(845, 1020, y)); w[o + 4] = kol * (1 - ss(798, 858, y));
    w[o + 3] = kol * (1 - ss(735, 762, y)) * (ince ? 1 - basparmak(y, az) : 1);
  }
  const govde = 1 - kol;
  if (y < 950) { // bacak
    const s = govde; w[o + 0] = s * (1 - ss(-34, 34, y - (x < 60 ? 0 : 6))); w[o + 1] = s * (1 - ss(345, 431, y)); w[o + 2] = s * (1 - ss(735, 890, y + Math.max(0, x - 80) * 0.3)) * (y > 640 ? ss(2, 34, az) : 1);
  }
  w[o + 8] = ss(1385, 1455, y + (x - 80) * 0.35) * (1 - ss(85, 125, az)); // eğik sınır: çene ucu (y 1415, x 180) başla birlikte döner, yoksa yüz burkuluyor
  w[o + 9] = Math.max(ss(975, 1130, y), kol);
}
const PARCALI = ['b', 'd', 'k', 'y'];
const SAG = Object.fromEntries(TARAFLI.map((a) => [a, a])), SOL = Object.fromEntries(TARAFLI.map((a) => [a, a + '2'])); // her köşede ad birleştirmek ve dizi kurmak yavaş
const MERKEZ_SOL = Object.fromEntries(Object.entries(EKLEM).map(([a, m]) => [a, [m[0], m[1], -m[2]]]));
// v yerinde değişir. w: ağırlık dizisi, o: başlangıç, yan: +1 sağ, -1 sol, p: poz.
export function uygula(v, w, o, yan, p) {
  const y0 = v[1], z0 = v[2], az = Math.abs(z0), s = yan < 0 ? SOL : SAG, c = yan < 0 ? MERKEZ_SOL : EKLEM;
  if (w[o + 0] && p[s.b]) one(v, c.ayak, p[s.b] * RAD * w[o + 0]);
  if (w[o + 1] && p[s.ti]) don(v, c.ayak, yan * p[s.ti] * RAD * w[o + 1] * (1 - ss(20, 360, y0)));
  if (w[o + 1] && p[s.d]) one(v, c.diz, -p[s.d] * RAD * w[o + 1]);
  if (w[o + 2] && p[s.kd]) don(v, c.kalca, yan * p[s.kd] * RAD * (w[o + 1] + (w[o + 2] - w[o + 1]) * ss(812, 388, y0)));
  if (w[o + 2]) { if (p[s.k]) one(v, c.kalca, p[s.k] * RAD * w[o + 2]); if (p[s.kr]) { const e = c.kalca, a = p[s.ka] * RAD; one(v, e, -a); don(v, e, yan * p[s.kr] * RAD * w[o + 2]); one(v, e, a); } if (p[s.y]) yana(v, c.kalca, yan * p[s.y] * RAD * w[o + 2]); }
  if (w[o + 7]) {
    if (w[o + 3] && p[s.du]) one(v, c.dif, p[s.du] * RAD * w[o + 3] * (1 - ss(674, 688, y0)));
    if (w[o + 3] && p[s.pi]) one(v, c.pif, p[s.pi] * RAD * w[o + 3] * (1 - ss(704, 720, y0)));
    if (w[o + 3] && p[s.pa]) one(v, c.parmak, p[s.pa] * RAD * w[o + 3]);
    if (w[o + 4] && p[s.el]) one(v, c.bilek, -p[s.el] * RAD * w[o + 4]);
    if (w[o + 5] && p[s.on]) eksen(v, c.bilek, yan < 0 ? ONKOL_SOL : ONKOL, yan * p[s.on] * RAD * w[o + 5]);
    if (w[o + 6] && p[s.di]) one(v, c.dirsek, p[s.di] * RAD * w[o + 6]);
    if (p[s.or]) don(v, c.omuz, yan * p[s.or] * RAD * w[o + 7]);
    if (p[s.om]) one(v, c.omuz, p[s.om] * RAD * w[o + 7]);
    if (p[s.oa]) yana(v, c.omuz, yan * acma(p[s.oa]) * RAD * w[o + 7]);
  }
  const kol = w[o + 7];
  if ((kol || (y0 > 1130 && az > 25)) && (p[s.om] || p[s.oa])) {
    const q = kusak(p[s.om], p[s.oa], yan);
    if (q.g) {
      if (kol < 1 && y0 > 1130) { const a = yan * q.g * RAD * ss(25, 150, az) * ss(1130, 1290, y0) * (1 - w[o + 8]); if (a) { const y = y0 - SK[1], z = z0 - SK[2] * yan, n = Math.sin(a), k = Math.cos(a) - 1; v[1] += (1 - kol) * (y * k + z * n); v[2] += (1 - kol) * (z * k - y * n); } }
      v[1] += kol * q.y; v[2] += kol * q.z;
    }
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

export function agirliklar(v, ince) { const w = new Float32Array(v.length / 3 * N); for (let i = 0; i < v.length / 3; i++) agirlik(v[i * 3], v[i * 3 + 1], v[i * 3 + 2], w, i * N, ince); return w; }
// Ağırlıklar komşulara yayılır: eklemde kırılma olmaz.
export function yay(w, sira, n, kez) {
  const derece = new Uint16Array(n); for (const a of sira) derece[a] += 2;
  for (let k = 0; k < kez; k++) { const t = new Float32Array(w.length); for (let i = 0; i < sira.length; i += 3) for (let e = 0; e < 3; e++) { const a = sira[i + e], b = sira[i + (e + 1) % 3]; for (let j = 0; j < N; j++) { t[a * N + j] += w[b * N + j]; t[b * N + j] += w[a * N + j]; } } for (let a = 0; a < n; a++) if (derece[a]) for (let j = 0; j < N; j++) if (j !== 8) w[a * N + j] = (w[a * N + j] + t[a * N + j] / derece[a]) / 2; }
  return w;
}
// Koltuk altında deri gerilirken yırtılmasın: omuz çevresinde kol ağırlığı daha geniş yayılır.
export function yumusakOmuz(w, p) {
  if (p.tur === 'el') return w; const yakin = new Uint8Array(p.n); for (let i = 0; i < p.n; i++) if (p.ilk[i * 3 + 1] > 1185 && p.ilk[i * 3 + 1] < 1440 && Math.abs(p.ilk[i * 3 + 2]) > 95) yakin[i] = 1;
  const t = new Float32Array(p.n * 2), d = new Uint16Array(p.n);
  for (let k = 0; k < 80; k++) { t.fill(0); d.fill(0); for (let i = 0; i < p.sira.length; i += 3) for (let e = 0; e < 3; e++) { const a = p.sira[i + e], b = p.sira[i + (e + 1) % 3]; if (yakin[a]) { t[a * 2] += w[b * N + 7]; t[a * 2 + 1] += w[b * N + 9]; d[a]++; } if (yakin[b]) { t[b * 2] += w[a * N + 7]; t[b * 2 + 1] += w[a * N + 9]; d[b]++; } } for (let a = 0; a < p.n; a++) if (d[a]) { w[a * N + 7] = t[a * 2] / d[a]; w[a * N + 9] = t[a * 2 + 1] / d[a]; } }
  return w;
}
// ik: 'iki' iki ayak, 'sag' ya da 'sol' tek ayak yerinde kalır. f: bedenin kayması (js/uc.js ofset).
export function ayakCoz(p, ik, f = [p.xk || 0, p.yk || 0]) {
  if (!ik) return p; let q = p;
  if (ik !== 'sol') q = bacakKoy(q, [p.ix - f[0], p.iy - f[1]], p.it, 1); if (ik !== 'sag') q = bacakKoy(q, [p.ix2 - f[0], p.iy2 - f[1]], p.it2, -1);
  return q;
}
