// 3B modelin oynattığı hareketler. Poz harfleri js/iskelet.js başında.
// Tedavi hareketleri yönü gösterir, açı hedefi ya da doz değildir. Fizyoterapist onayı bekler.
import EK from './konu-ek.mjs?v=3ee0bae1aa';
import KARTLAR from './hareket-kart.js?v=3ee0bae1aa';
import { TARAFLI } from './iskelet.js?v=3ee0bae1aa';
const OTUR = { b: 10, d: 90, k: 90 }, AYAKTA = { b: 0, d: 0, k: 0 };
export const YURUYUS = [{ k: 28, d: 3, b: 0 }, { k: 22, d: 14, b: -6 }, { k: 8, d: 6, b: 5 }, { k: -10, d: 5, b: 11 }, { k: -4, d: 34, b: -14 }, { k: 20, d: 58, b: -4 }, { k: 30, d: 28, b: 0 }];
const ikiB = (p) => ({ ...p, ...Object.fromEntries(Object.entries(p).map(([a, x]) => [a + '2', x])) });
// Yürüyüşte sol bacak yarım adım geriden gelir, kollar ters salınır.
const ADIMLAR = YURUYUS.map((p, i) => { const q = YURUYUS[(i + 3) % YURUYUS.length]; return { ...p, k2: q.k, d2: q.d, b2: q.b, om: -q.k * 0.7, om2: -p.k * 0.7, di: 20, di2: 20 }; });
const HAZIR = {
  kalk: { ad: 'Otur-kalk', poz: [ikiB(OTUR), ikiB(AYAKTA)], yon: 'yan', zemin: 1, koltuk: 1, yakin: 'tum' }, topuk: { ad: 'Heel raise: plantar fleksiyon', poz: [ikiB({ b: 0 }), ikiB({ b: -28 })], yon: 'yan', zemin: 1 },
  itme: { ad: 'Dirence karşı plantar fleksiyon', poz: [{ ...AYAKTA, b: 5 }, { ...AYAKTA, b: -25 }], yon: 'yan', yat: 1, yakin: 'alt' }, cekme: { ad: 'Aktif dorsifleksiyon', poz: [{ ...ikiB(OTUR), b: -20 }, { ...ikiB(OTUR), b: 15 }], yon: 'capraz', koltuk: 1, yakin: 'alt90' },
  germe: { ad: 'Pasif dorsifleksiyon: germe', poz: [{ ...AYAKTA, b: -15 }, { ...AYAKTA, b: 5 }], yon: 'yan', yat: 1, yakin: 'alt' }, dizac: { ad: 'Oturarak diz ekstansiyonu', poz: [ikiB({ b: 0, d: 90, k: 90 }), { ...ikiB({ b: 0, d: 90, k: 90 }), d: 5 }], yon: 'capraz', koltuk: 1, yakin: 'bacak' },
  slr: { ad: 'Diz ekstansiyonda, bacağı kaldırma (SLR)', poz: [{ b: 0, d: 0, k: 0 }, { b: 0, d: 0, k: 35 }], yon: 'yan', yat: 1 }, uzat: { ad: 'Diz ekstansiyonu', poz: [{ b: 0, d: 20, k: 10 }, AYAKTA], yon: 'yan', yat: 1 },
  buk: { ad: 'Topuk kaydırma: diz fleksiyonu', poz: [AYAKTA, { b: 0, d: 80, k: 45 }], yon: 'yan', yat: 1 }, squat: { ad: 'Squat', poz: [ikiB(AYAKTA), { ...ikiB({ b: 14, d: 78, k: 64, om: 60 }), gf: 24 }], yon: 'yan', zemin: 1, yakin: 'tum' }, adim: { ad: 'Kalça ve diz fleksiyonuyla adım alma', poz: [AYAKTA, { b: 5, d: 65, k: 55 }], yon: 'capraz', zemin: 1 },
  yuru: { ad: 'Yürüyüş döngüsü', poz: ADIMLAR, yon: 'yan', dongu: 1, zemin: 1, yakin: 'tum' }, dizkilit: { ad: 'Dizi geriye kaçırmadan ekstansiyon', poz: [{ b: 5, d: 20, k: 10 }, { b: 0, d: 2, k: 0 }], yon: 'yan', zemin: 1 }, sehpa: { ad: 'Ayakta, kalça abdüksiyonu', poz: [{ ...AYAKTA, y: 0 }, { ...AYAKTA, y: 25 }], yon: 'on', zemin: 1 }, abd: { ad: 'Kalça abdüksiyonu', poz: [{ ...AYAKTA, y: 0 }, { ...AYAKTA, y: 25 }], yon: 'on', zemin: 1 },
};
// Üst beden ve bütün vücut. iki(): aynı hareket iki yanda birden.
const iki = (p) => Object.fromEntries(Object.entries(p).flatMap(([a, x]) => (TARAFLI.includes(a) ? [[a, x], [a + '2', x]] : [[a, x]])));
const sirt = (ad, a, b, ek = {}) => ({ ad, poz: [a, b], yon: 'yan', yat: 1, yakin: 'tum', ...ek }), ayak = (ad, a, b, ek = {}) => ({ ad, poz: [a, b], yon: 'capraz', yakin: 'ust', ...ek });
const OT = iki({ d: 90, k: 90 }), otur = (ad, a, b, ek = {}) => ({ ad, poz: [{ ...OT, ...a }, { ...OT, ...b }], yon: 'capraz', koltuk: 1, yakin: 'tum', ...ek }), K90 = { om: 0, di: 90 };
Object.assign(HAZIR, {
  // boyun
  ceneGeri: otur('Çene geri alma (boyun retraksiyonu)', { cn: 0 }, { cn: 24 }, { yon: 'yan', yakin: 'boyun', vurgu: ['boyun'] }),
  boyunDon: otur('Boyun rotasyonu', { bd: -55 }, { bd: 55 }, { yon: 'on', yakin: 'boyun', vurgu: ['boyun'] }),
  boyunYan: otur('Boyun lateral fleksiyonu', { by: -30 }, { by: 30 }, { yon: 'on', yakin: 'boyun', vurgu: ['boyun'] }),
  boyunOne: otur('Boyun fleksiyon ve ekstansiyonu', { bf: -25 }, { bf: 35 }, { yon: 'yan', yakin: 'boyun', vurgu: ['boyun'] }),
  derinBoyun: sirt('Kraniyoservikal fleksiyon (çene tuck)', { bf: 0 }, { bf: 14, cn: 8 }, { yakin: 'boyun', vurgu: ['boyun'] }),
  // omuz ve kürek
  kurek: ayak('Skapular retraksiyon', iki({ om: 12, di: 90 }), iki({ om: -22, di: 90 }), { yon: 'yan', vurgu: ['kurek'] }),
  omuzDis: ayak('Omuz dış rotasyonu, dirsek gövdede', { di: 90, or: -15 }, { di: 90, or: 55 }, { yon: 'on', vurgu: ['omuz'] }),
  omuzIc: ayak('Omuz iç rotasyonu, dirsek gövdede', { di: 90, or: 40 }, { di: 90, or: -45 }, { yon: 'on', vurgu: ['omuz'] }),
  omuzAbd: ayak('Omuz abdüksiyonu', { oa: 5 }, { oa: 90 }, { yon: 'on', vurgu: ['omuz'] }),
  omuzFleks: ayak('Omuz fleksiyonu', { om: 0 }, { om: 130 }, { yon: 'yan', vurgu: ['omuz'] }),
  uzan: otur('Öne uzanma görevi', { om: 10, di: 90, gf: 0 }, { om: 80, di: 10, gf: 12, el: 10 }, { vurgu: ['omuz'] }),
  pendulum: ayak('Sarkaç (pendulum): kol gevşek salınır', { gf: 55, om: 35 }, { gf: 55, om: 75 }, { yon: 'yan', vurgu: ['omuz'] }),
  duvarSinav: ayak('Duvarda şınav', iki({ om: 85, di: 5 }), { ...iki({ om: 55, di: 95 }), gf: 8 }, { yon: 'yan', vurgu: ['omuz', 'kurek'] }),
  elBas: sirt('Elleri kenetleyip baş üstüne kaldırma', iki({ om: 20, di: 10 }), iki({ om: 145, di: 5 }), { vurgu: ['omuz'] }),
  lastikCek: ayak('Dirence karşı kürek çekişi (row)', iki({ om: 60, di: 20 }), iki({ om: -15, di: 95 }), { vurgu: ['kurek'] }),
  kolIt: otur('Kolu dirence karşı itme', iki({ om: 5, di: 100 }), iki({ om: 60, di: 20 }), { vurgu: ['omuz', 'dirsek'] }),
  kolBisiklet: otur('Kol ergometresi', { om: 70, di: 30, om2: 35, di2: 90 }, { om: 35, di: 90, om2: 70, di2: 30 }, { vurgu: ['omuz'] }),
  // dirsek, ön kol, el bileği, parmak
  dirsek: otur('Dirsek fleksiyon ve ekstansiyonu', { om: 15, di: 15 }, { om: 15, di: 125 }, { yakin: 'kol', vurgu: ['dirsek'] }),
  onkol: otur('Pronasyon ve supinasyon', { ...K90, on: -10 }, { ...K90, on: 150 }, { yakin: 'kol', vurgu: ['onkol'] }),
  bilekEks: { ad: 'El bileği ekstansiyonu', poz: [{ el: -25 }, { el: 55 }], yon: 'yan', yakin: 'el', vurgu: ['bilek'] },
  bilekFleks: { ad: 'El bileği fleksiyonu', poz: [{ el: 25 }, { el: -60 }], yon: 'yan', yakin: 'el', vurgu: ['bilek'] },
  bilekNotr: { ad: 'El bileği nötr konumda (atel)', poz: [{ el: -35 }, { el: 0 }], yon: 'yan', yakin: 'el', vurgu: ['bilek'] },
  yumruk: { ad: 'Parmak fleksiyonu (yumruk ve açma)', poz: [{ pa: 0 }, { pa: 95 }], yon: 'capraz', yakin: 'el', vurgu: ['el'] },
  parmakPasif: { ad: 'Atel içinde parmak fleksiyonu', poz: [{ el: -20, pa: 0 }, { el: -20, pa: 80 }], yon: 'yan', yakin: 'el', vurgu: ['el'] },
  parmakAc: { ad: 'Parmak ekstansiyonu', poz: [{ pa: 70 }, { pa: -5 }], yon: 'yan', yakin: 'el', vurgu: ['el'] },
  tenodez: { ad: 'Tenodez: bilek kalkınca parmaklar kapanır', poz: [{ el: -30, pa: 5 }, { el: 40, pa: 75 }], yon: 'yan', yakin: 'el', vurgu: ['bilek'] },
  kavra: otur('Kavrama', { om: 25, di: 70, pa: 0 }, { om: 25, di: 70, pa: 90 }, { yakin: 'kol', vurgu: ['el'] }),
  elKaldir: otur('Eli yukarıda tutup pompalama (ödem)', { om: 120, di: 40, pa: 0 }, { om: 120, di: 40, pa: 90 }, { vurgu: ['el'] }),
  sinirKaydir: otur('Median sinir kaydırma', { oa: 75, di: 100, el: -20 }, { oa: 75, di: 5, el: 55 }, { yon: 'on', vurgu: ['dirsek', 'bilek'] }),
  // gövde ve bel
  bridge: { ad: 'Köprü (bridge)', poz: [iki({ d: 100, k: 55 }), iki({ d: 78, k: 2 })], yon: 'yan', yat: 1, yakin: 'tum', vurgu: ['kalca', 'bel'] },
  pelvikTilt: sirt('Pelvik tilt', iki({ d: 95, k: 50 }), { ...iki({ d: 102, k: 60 }) }, { vurgu: ['bel', 'karin'] }),
  dizGogus: sirt('Dizleri göğse çekme', iki({ d: 90, k: 45 }), iki({ d: 135, k: 125, om: 45, di: 55 }), { vurgu: ['bel'] }),
  basKaldir: sirt('Gövde fleksiyonu (curl-up)', { ...iki({ d: 95, k: 50 }), gf: 0 }, { ...iki({ d: 95, k: 50, om: 40 }), gf: 25, bf: 10 }, { vurgu: ['karin'] }),
  pressUp: { ad: 'Yüzüstü press-up: bel ekstansiyonu', poz: [iki({ om: -25, di: 145 }), { ...iki({ om: 70, di: 8 }), gf: -34, bf: -10 }], yon: 'yan', yuz: 1, yakin: 'tum', vurgu: ['bel'] },
  quadruped: { ad: 'Dört ayakta karşı kol ve bacak uzatma', poz: [{ gf: 85, om: 85, om2: 85, d: 90, d2: 90, bf: -15 }, { gf: 85, om: 85, om2: 175, k: -80, d2: 90, bf: -15 }], yon: 'yan', yakin: 'tum', vurgu: ['bel', 'kalca'] },
  kediDeve: { ad: 'Dört ayakta kedi-deve', poz: [{ gf: 74, ...iki({ om: 74, d: 90 }), bf: -30 }, { gf: 96, ...iki({ om: 96, d: 90 }), bf: 30 }], yon: 'yan', yakin: 'tum', vurgu: ['bel', 'sirt'] },
  yanKopru: { ad: 'Yan yatışta yan köprü', poz: [iki({ d: 45, k: 10 }), { ...iki({ d: 45, k: 0 }), gy: -14 }], yanyatis: 1, yakin: 'tum', vurgu: ['karin', 'kalca'] },
  govdeDon: otur('Gövde rotasyonu', { gd: -40, om: 70, om2: 70 }, { gd: 40, om: 70, om2: 70 }, { vurgu: ['sirt'] }),
  govdeYan: otur('Gövde lateral fleksiyonu', { gy: -18 }, { gy: 18 }, { yon: 'on', vurgu: ['sirt'] }),
  govdeDik: otur('Oturmada gövdeyi dikleştirme', { gf: 28, bf: 18 }, { gf: -3, bf: 0 }, { yon: 'yan', vurgu: ['sirt', 'karin'] }),
  uzanOtur: otur('Oturmada ağırlık aktarıp uzanma', { gf: 0, om: 40 }, { gf: 30, om: 95, di: 0 }, { vurgu: ['karin'] }),
  elUzama: ayak('Aktif uzama (auto-elongation)', { gf: 6, gy: 6, cn: 0, bf: 8 }, { gf: -2, gy: -3, cn: 14, bf: 0 }, { yon: 'arka', yakin: 'govde', vurgu: ['sirt'] }),
  yanKay: ayak('Gövdeyi yana kaydırarak düzeltme', { gy: 9 }, { gy: -9 }, { yon: 'arka', yakin: 'govde', vurgu: ['sirt'] }),
  konkavAc: { ad: 'Yan yatışta üst yanı açma', poz: [{ om: 20, om2: 0 }, { oa: 165, gy: -14 }], yanyatis: 1, yakin: 'tum', vurgu: ['sirt'] },
  // solunum
  diyafram: otur('Karın solunumu: el karında', { om: 25, di: 100, om2: 25, di2: 100, gf: 2 }, { om: 29, di: 100, om2: 29, di2: 100, gf: -3 }, { yakin: 'ust', vurgu: ['karin', 'gogus'] }),
  solunumOne: otur('Öne eğik rahatlama pozisyonu', iki({ om: 20, di: 60 }), { ...iki({ om: 38, di: 75 }), gf: 32 }, { yon: 'yan', vurgu: ['sirt'] }),
  oksur: otur('Huff / destekli öksürme', { ...iki({ om: 15, di: 95 }), gf: -5 }, { ...iki({ om: 30, di: 95 }), gf: 30, bf: 15 }, { yon: 'yan', vurgu: ['karin', 'gogus'] }),
  // transfer, denge, vestibüler
  otur: { ad: 'Sandalyede oturma düzeni', poz: [{ ...OT, gf: 22, bf: 15 }, { ...OT, gf: 0 }], yon: 'yan', koltuk: 1, yakin: 'tum', vurgu: ['bel'] },
  basinc: otur('Kollarla yükselip basınç kaldırma', iki({ om: -25, di: 70 }), { ...iki({ om: -5, di: 5, k: 75 }), gf: 12 }, { yon: 'yan', vurgu: ['omuz', 'dirsek'] }),
  transfer: { ad: 'Öne eğilip yan transfer', poz: [{ ...OT }, { ...iki({ k: 75, d: 90 }), gf: 40, ...iki({ om: 30 }) }], yon: 'yan', koltuk: 1, yakin: 'tum', vurgu: ['kalca'] },
  tekAyak: ayak('Tek ayak üstünde denge', { gy: 0 }, { k2: 45, d2: 85, oa: 20, oa2: 20 }, { yon: 'capraz', yakin: 'tum', zemin: 1, vurgu: ['ayak'] }),
  agirlik: ayak('Ayakta ağırlık aktarma', { gy: -6, y: 6, y2: -2 }, { gy: 6, y: -2, y2: 6 }, { yon: 'on', yakin: 'tum', zemin: 1 }),
  tandem: ayak('Tandem duruş', { k: 14, d: 4, y: -5 }, { k: 14, d: 4, y: -5, oa: 12, oa2: 12 }, { yon: 'capraz', yakin: 'tum', zemin: 1, sabit: 1 }),
  bakisSabit: otur('Bakış sabitleme: göz hedefte, baş döner (VOR x1)', { bd: -25, om: 75, om2: 0 }, { bd: 25, om: 75 }, { yakin: 'ust', vurgu: ['boyun'] }),
  dixEpley: { ad: 'Yeniden konumlandırma manevrası: uzun oturuştan sırtüstü', poz: [{ gf: 85, bd: 45, om: 40, om2: 40, di: 60, di2: 60 }, { bd: 45, bf: -20, om: 15, om2: 15, di: 60, di2: 60 }, { bd: -45, bf: -20, om: 15, om2: 15, di: 60, di2: 60 }, { bd: -80, gd: -30, om: 15, om2: 15, di: 60, di2: 60 }, { gf: 85, bf: 20, om: 40, om2: 40, di: 60, di2: 60 }], yon: 'capraz', yat: 1, yakin: 'tum', vurgu: ['boyun'] },
  semont: { ad: 'Oturmadan yana hızla yatma manevrası', poz: [{ ...iki({ k: 90, d: 90 }), bd: -45 }, { ...iki({ k: 90, d: 90 }), gy: 80, bd: -45 }, { ...iki({ k: 90, d: 90 }), gy: -80, bd: -45 }, { ...iki({ k: 90, d: 90 }) }], yon: 'on', koltuk: 1, yakin: 'tum', vurgu: ['boyun'] },
  yuvarlan: sirt('Yatakta yana dönme', iki({ d: 50, k: 30 }), { ...iki({ d: 60, k: 50 }), gd: 40, bd: 40, om: 80 }),
  yataktanKalk: sirt('Yatar durumdan doğrulma', iki({ d: 20, k: 10 }), { ...iki({ d: 20, k: 80 }), gf: 45, om: 40 }),
  // konum ve pasif işler
  elevasyon: sirt('Bacağı kalp üstünde tutma, ayak pompası', { k: 30, d: 20, b: 10 }, { k: 30, d: 20, b: -25 }, { yakin: 'bacak', vurgu: ['ayak'] }),
  ayakPompa: sirt('Ayak pompası', { b: 15 }, { b: -30 }, { yakin: 'alt', vurgu: ['ayak', 'baldir'] }),
  yuzustu: { ad: 'Yüzüstü, baş kaldırma (tummy time)', poz: [{ ...iki({ om: 150, di: 40 }), bf: 10 }, { ...iki({ om: 110, di: 90 }), gf: -15, bf: -30 }], yon: 'capraz', yuz: 1, yakin: 'tum', vurgu: ['boyun', 'sirt'] },
  kalcaAbdYan: { ad: 'Yan yatışta kalça abdüksiyonu', poz: [{ y: 0, k2: 30, d2: 60 }, { y: 35, k2: 30, d2: 60 }], yanyatis: 1, yakin: 'tum', vurgu: ['kalca'] },
});
// Tedavi biçimlerinin kalan duruşları. Aynı iş yatarak, oturarak ya da ayakta yapılıyorsa her duruşun ayrı hareketi var.
const sabit = (yap, ad, p, ek = {}) => yap(ad, p, { ...p, ...Object.fromEntries(['cn'].map((a) => [a, (p[a] || 0) + 1.5])) }, ek); // yalnız duruş: konumlama, atel, koruma
const yuz = (ad, a, b, ek = {}) => ({ ad, poz: [a, b], yuz: 1, yon: 'yan', yakin: 'tum', ...ek }), yanY = (ad, a, b, ek = {}) => ({ ad, poz: [a, b], yanyatis: 1, yakin: 'tum', ...ek });
const dur = (ad, a, b, ek = {}) => ({ ad, poz: [a, b], yon: 'yan', yakin: 'tum', zemin: 1, ...ek });
const EL_YAN = iki({ om: -5, di: 5 }), BUK = iki({ d: 90, k: 45 });
Object.assign(HAZIR, {
  // sırtüstü
  yatKonum: sabit(sirt, 'Sırtüstü destekli konum', iki({ d: 25, k: 15, di: 20, om: 10 })),
  yukseltKonum: sabit(sirt, 'Bacak yükseltilmiş, destekli konum', iki({ d: 35, k: 25, di: 20, om: 10 }), { yakin: 'bacak' }),
  yatKolKonum: sabit(sirt, 'Kol ve el yastıkta yüksekte, koruma konumu', { om: 35, di: 60, k: 20, d: 30, k2: 20, d2: 30 }, { yakin: 'tum', vurgu: ['el'] }),
  yatOmuzFleks: sirt('Sırtüstü omuz fleksiyonu', { om: 10, di: 10 }, { om: 120, di: 10 }, { vurgu: ['omuz'] }),
  yatOmuzDis: sirt('Sırtüstü omuz dış rotasyonu, dirsek gövdede', { di: 90, or: -20 }, { di: 90, or: 45 }, { yon: 'capraz', vurgu: ['omuz'] }),
  yatOmuzAbd: sirt('Sırtüstü omuz abdüksiyonu', { oa: 10 }, { oa: 85 }, { yon: 'on', vurgu: ['omuz'] }),
  yatDirsek: sirt('Sırtüstü dirsek bükme ve açma', { om: 10, di: 10 }, { om: 10, di: 120 }, { vurgu: ['dirsek'] }),
  yatBoyunDon: sirt('Sırtüstü boyun rotasyonu', { bd: -55 }, { bd: 55 }, { yon: 'capraz', yakin: 'boyun', vurgu: ['boyun'] }),
  yatBoyunYan: sirt('Sırtüstü boyun lateral fleksiyonu', { by: -28 }, { by: 28 }, { yon: 'on', yakin: 'boyun', vurgu: ['boyun'] }),
  yatKurek: sirt('Sırtüstü kürekleri yatağa bastırma', iki({ om: 14, di: 80 }), iki({ om: -12, di: 90 }), { vurgu: ['kurek'] }),
  yatSolunum: sirt('Sırtüstü solunum: eller karında', iki({ om: 12, di: 90 }), { ...iki({ om: 17, di: 92 }), gf: -4 }, { yakin: 'tum', vurgu: ['karin', 'gogus'] }),
  yatOksur: sirt('Sırtüstü destekli öksürme', iki({ om: 20, di: 90, d: 60, k: 30 }), { ...iki({ om: 28, di: 95, d: 60, k: 30 }), gf: 22, bf: 15 }, { vurgu: ['karin', 'gogus'] }),
  yatakBasi: sirt('Başı ve gövdeyi basamakla yükseltme', iki({ om: 10, di: 15 }), { ...iki({ om: 25, di: 20 }), gf: 50 }),
  yatYuruyus: sirt('Yatarak dönüşümlü kalça ve diz bükme', { d: 90, k: 55, d2: 25, k2: 15 }, { d: 25, k: 15, d2: 90, k2: 55 }, { vurgu: ['kalca'] }),
  dizYuvarla: sirt('Dizler bükük, leğeni ve dizleri küçük aralıkta yuvarlama', { ...BUK, y: 14, y2: -10 }, { ...BUK, y: -10, y2: 14 }, { yon: 'on', yakin: 'bacak', vurgu: ['bel'] }),
  ciftBacak: sirt('Bel yerdeyken iki bacağı birlikte indirme', iki({ k: 75 }), iki({ k: 15 }), { vurgu: ['karin'] }),
  yatKalcaAc: sirt('Sırtüstü kalça abdüksiyonu', { y: 0 }, { y: 30 }, { yon: 'on', yakin: 'bacak', vurgu: ['kalca'] }),
  yatSinir: sirt('Sırtüstü median sinir kaydırma', { oa: 75, di: 100, el: -20 }, { oa: 75, di: 5, el: 55 }, { yon: 'on', vurgu: ['dirsek', 'bilek'] }),
  germeOtur: sirt('Uzun oturuşta havlu ya da kayışla baldır germe', { gf: 72, b: -12, om: 55, om2: 55, di: 25, di2: 25 }, { gf: 78, b: 14, om: 30, om2: 30, di: 80, di2: 80 }, { vurgu: ['baldir'] }),
  kolItBacak: otur('Bacak itme: kalça ve dizi birlikte açma', iki({ k: 100, d: 100, gf: -25 }), iki({ k: 80, d: 15, gf: -25 }), { yon: 'yan', vurgu: ['kalca'] }),
  yatKayma: sirt('Sırtüstü gövdeyi yana kaydırma', { gy: 9 }, { gy: -9 }, { yon: 'on', vurgu: ['sirt'] }),
  yatOnkol: sirt('Sırtüstü ön kol çevirme (pronasyon ve supinasyon)', { om: 10, di: 90, on: -10 }, { om: 10, di: 90, on: 150 }, { yakin: 'kol', vurgu: ['onkol'] }),
  // yüzüstü
  yuzKonum: sabit(yuz, 'Yüzüstü destekli konum', iki({ om: -5, di: 5 }), { yon: 'capraz' }),
  yuzGogus: yuz('Yüzüstü göğüs kaldırma', EL_YAN, { ...EL_YAN, gf: -16, bf: -6 }, { vurgu: ['sirt'] }),
  yuzDizBuk: yuz('Yüzüstü diz fleksiyonu', { d: 0 }, { d: 95 }, { yakin: 'bacak' }),
  yuzDizUzat: yuz('Yüzüstü bacağı ağırlığıyla ekstansiyona bırakma', { d: 35 }, { d: 0 }, { yakin: 'bacak' }),
  yuzKalca: yuz('Yüzüstü kalça ekstansiyonu', { k: 0 }, { k: -18 }, { yakin: 'bacak', vurgu: ['kalca'] }),
  instabilite: yuz('Yüzüstü ayakları yerden hafif kaldırma', iki({ k: 0 }), iki({ k: -10 }), { vurgu: ['bel'] }),
  // yan yatış
  yanKonum: sabit(yanY, 'Yan yatışta destekli konum', { d: 50, k: 35, d2: 30, k2: 20, om: 30, di: 50, om2: 20, di2: 60 }),
  yanKalcaDiz: yanY('Yan yatışta kalça ve diz bükme-açma', { k: 5, d: 10, k2: 30, d2: 45 }, { k: 70, d: 80, k2: 30, d2: 45 }),
  yanAyakCek: yanY('Yan yatışta ayağı yukarı çekme (dorsifleksiyon)', { b: -25, k: 20, d: 30 }, { b: 15, k: 20, d: 30 }, { yakin: 'bacak', vurgu: ['ayak'] }),
  yanSolunum: yanY('Yan yatışta solunum', { k: 40, d: 60, k2: 40, d2: 60, om: 25, di: 80 }, { k: 40, d: 60, k2: 40, d2: 60, om: 34, di: 84, gy: -3 }, { vurgu: ['gogus'] }),
  yanOmuzDis: yanY('Yan yatışta omuz dış rotasyonu', { di: 90, or: -25, k: 30, d: 45, k2: 30, d2: 45 }, { di: 90, or: 45, k: 30, d: 45, k2: 30, d2: 45 }, { vurgu: ['omuz'] }),
  // oturarak
  otKonum: sabit(otur, 'Oturarak destekli konum', iki({ om: 15, di: 70 })),
  otElYuk: sabit(otur, 'Dirsek masada, el yukarıda (koruma konumu)', { om: 70, di: 100, om2: 15, di2: 70 }, { yakin: 'ust', vurgu: ['el'] }),
  otTopuk: otur('Oturarak topuk yükseltme', iki({ b: 0 }), iki({ b: -28 }), { yakin: 'bacak', vurgu: ['baldir'] }),
  otBuk: otur('Oturarak ayağı geriye kaydırıp diz bükme', { d: 75 }, { d: 115 }, { yon: 'yan' }),
  otYuruyus: otur('Oturarak yürüyüş: dönüşümlü diz kaldırma', { k: 112, om2: 40, om: -10, di: 60, di2: 60 }, { k2: 112, om: 40, om2: -10, di: 60, di2: 60 }),
  otBisiklet: otur('Pedal çevirme (bisiklet)', { k: 115, d: 110, k2: 80, d2: 50, gf: 8, ...iki({ om: 45, di: 40 }) }, { k: 80, d: 50, k2: 115, d2: 110, gf: 8, ...iki({ om: 45, di: 40 }) }, { yon: 'yan' }),
  otOne: otur('Oturarak öne eğilme', { gf: 0, ...iki({ om: 20 }) }, { gf: 45, bf: 15, ...iki({ om: 55 }) }, { yon: 'yan', vurgu: ['bel'] }),
  otKalcaAc: otur('Oturarak dizleri dirence karşı ayırma', { y: 0, y2: 0 }, { y: 22, y2: 22 }, { yon: 'on', vurgu: ['kalca'] }),
  otOmuzFleks: otur('Oturarak kolları öne kaldırma', iki({ om: 5 }), iki({ om: 90, di: 5 }), { vurgu: ['omuz'] }),
  otOmuzAbd: otur('Oturarak kolu yana, omuz hizasına kaldırma', { oa: 5 }, { oa: 88 }, { yon: 'on', vurgu: ['omuz'] }),
  otOmuzDis: otur('Oturarak omuz dış rotasyonu, dirsek gövdede', { di: 90, or: -15 }, { di: 90, or: 50 }, { yon: 'on', vurgu: ['omuz'] }),
  otKurek: otur('Oturarak kürekleri geri alma', iki({ om: 12, di: 90 }), iki({ om: -22, di: 90 }), { yon: 'yan', vurgu: ['kurek'] }),
  otCek: otur('Oturarak dirence karşı kürek çekişi', iki({ om: 60, di: 20 }), iki({ om: -15, di: 95 }), { yon: 'yan', vurgu: ['kurek'] }),
  masaKaydir: otur('Masada kolu destekli öne kaydırma', { om: 40, di: 75, gf: 0, om2: 25, di2: 80 }, { om: 70, di: 20, gf: 22, om2: 25, di2: 80 }, { yon: 'yan', vurgu: ['omuz'] }),
  otGeriGerme: otur('Başı yana eğip germe', { by: 0, om: -10 }, { by: -30, om: -10 }, { yon: 'on', yakin: 'boyun', vurgu: ['boyun'] }),
  boyunIzo: otur('Boynu oynatmadan elle dirence bastırma', { oa: 55, om: 25, di: 148 }, { oa: 55, om: 25, di: 150, by: 3 }, { yakin: 'ust', vurgu: ['boyun'] }),
  otEsDuzen: otur('Oturarak uzanıp yerine koyma', { om: 30, di: 80 }, { om: 80, di: 15, gf: 15, gd: 25 }),
  tekerlek: otur('Tekerlekli sandalyeyi itme', iki({ om: -30, di: 85 }), { ...iki({ om: 35, di: 30 }), gf: 14 }, { yon: 'yan', vurgu: ['omuz', 'dirsek'] }),
  geriyeYatir: otur('Sandalyeyi geriye yatırıp basınç alma', { gf: 0 }, { gf: -35 }, { yon: 'yan', vurgu: ['kalca'] }),
  otElTopuk: otur('Oturarak öne eğilip ayağı ve parmakları yukarı çekme', { k: 110, d: 100, b: 0, gf: 30, ...iki({ om: 45, di: 30 }) }, { k: 110, d: 100, b: 18, gf: 30, ...iki({ om: 45, di: 30 }) }, { yon: 'capraz', vurgu: ['ayak'] }),
  slumpKaydir: otur('Oturarak sinir kaydırma: diz açılırken baş geriye', { bf: 30, d: 90 }, { bf: -20, d: 15 }, { yon: 'yan', vurgu: ['bel'] }),
  otSarkac: otur('Gövde destekli, kolu gevşek sallama', { gf: 35, om: 20 }, { gf: 35, om: 55 }, { yon: 'yan', vurgu: ['omuz'] }),
  ulnarKaydir: otur('Ulnar sinir kaydırma', { oa: 90, di: 25, el: 0 }, { oa: 90, di: 130, el: 45 }, { yon: 'on', vurgu: ['dirsek', 'bilek'] }),
  parmakBurun: otur('Parmak-burun: koordinasyon', { om: 85, di: 5 }, { om: 70, di: 140 }, { yakin: 'ust' }),
  // yakın el
  parmakDuz: { ad: 'Parmak düz tutulur (atel)', poz: [{ pa: 12 }, { pa: 0 }], yon: 'yan', yakin: 'el', vurgu: ['el'] },
  tendon: { ad: 'Tendon kaydırma: çengel, yumruk, açma', poz: [{ pa: 0 }, { pa: 45 }, { pa: 95 }], yon: 'yan', yakin: 'el', vurgu: ['el'] },
  // ayakta
  dikDur: dur('Destekli dik ayakta durma', iki({ om: 8, di: 15 }), { ...iki({ om: 8, di: 15 }), gf: 1.5 }),
  duvarGerme: dur('Duvarda baldır germe', { k: -12, d: 0, b: 2, k2: 22, d2: 25, b2: 3, om: 80, om2: 80, di: 15, di2: 15 }, { k: -18, d: 0, b: 18, k2: 35, d2: 45, b2: 10, om: 80, om2: 80, di: 25, di2: 25, gf: 6 }, { vurgu: ['baldir'] }),
  dizOne: dur('Ayağı basamakta, dizi ayak ucuna doğru götürme', { k: 40, d: 40, b: 0, k2: 0, d2: 0 }, { k: 60, d: 75, b: 18, k2: -5, d2: 0, gf: 8 }, { vurgu: ['ayak'] }),
  ayaktaEks: dur('Ayakta geriye eğilme', iki({ om: -5, di: 80 }), { ...iki({ om: -15, di: 90 }), gf: -22, bf: -8 }, { vurgu: ['bel'] }),
  ayaktaOne: dur('Ayakta öne eğilme', iki({ om: 5 }), { ...iki({ om: 70, k: 8 }), gf: 70, bf: 10 }, { vurgu: ['bel'] }),
  ayaktaYan: dur('Ayakta yana eğilme', { gy: -20 }, { gy: 20 }, { yon: 'on', vurgu: ['sirt'] }),
  yanAdim: dur('Yana adım alma', { y: 0, y2: 0 }, { y: 22, y2: 4 }, { yon: 'on' }),
  tekTopuk: dur('Tek topuğu kaldırıp o yan leğeni yükseltme', { b: 0 }, { b: -28 }, { yon: 'arka', vurgu: ['bel', 'kalca'] }),
  mentese: dur('Kalçadan eğilme (kalça menteşesi)', iki({ om: 0 }), { ...iki({ d: 25, k: 45, om: 40 }), gf: 40 }, { vurgu: ['kalca'] }),
  duvarKaydir: dur('Duvarda elleri yukarı kaydırma', iki({ om: 60, di: 90 }), iki({ om: 140, di: 15 }), { vurgu: ['omuz'] }),
  govdeyleUzan: dur('Ayakta uzanma ve ağırlık aktarma', { om: 20, di: 60, gf: 0 }, { om: 90, di: 5, gf: 20, gd: 20 }, { yon: 'capraz' }),
  akis: dur('Ağırlık aktarırken kolları yükseltip indirme', { gy: -5, y: 6, y2: -2, ...iki({ om: 15, di: 25, d: 15, k: 10 }) }, { gy: 5, y: -2, y2: 6, ...iki({ om: 80, di: 25, d: 15, k: 10 }) }, { yon: 'capraz' }),
  sicra: { ad: 'Sıçrama ve yumuşak iniş', poz: [ikiB({ b: 12, d: 55, k: 45, om: -20 }), ikiB({ b: -30, d: 5, k: 0, om: 90 })], yon: 'yan', zemin: 1, yakin: 'tum' },
  kosu: { ad: 'Koşu döngüsü', poz: ADIMLAR.map((p) => ({ ...p, d: p.d * 1.5, d2: p.d2 * 1.5, k: p.k * 1.3, k2: p.k2 * 1.3, di: 85, di2: 85, gf: 8 })), yon: 'yan', dongu: 1, zemin: 1, yakin: 'tum' },
  yuruBas: { ad: 'Başı iki yana çevirerek yürüme', poz: ADIMLAR.map((p, i) => ({ ...p, bd: [0, 30, 50, 30, 0, -30, -50][i] })), yon: 'capraz', dongu: 1, zemin: 1, yakin: 'tum', vurgu: ['boyun'] },
  merdiven: dur('Basamağa çıkma', { k: 55, d: 65, b: 8, om: 30 }, { k: 0, d: 0, k2: 35, d2: 70, om: 30 }, { yon: 'capraz' }),
  yerdenKalk: dur('Yarım diz çökmeden ayağa kalkma', { k: 0, d: 90, k2: 90, d2: 90, gf: 8 }, iki({ d: 0 })),
  bakisAyak: dur('Bakış sabitleme: ayakta, göz hedefte, baş döner', { bd: -25, om: 75 }, { bd: 25, om: 75 }, { yon: 'capraz', yakin: 'ust', vurgu: ['boyun'] }),
  bakisYat: sirt('Bakış sabitleme: baş destekli, küçük açıda dönme', { bd: -22, om: 60, gf: 40, bf: 10 }, { bd: 22, om: 60, gf: 40, bf: 10 }, { yakin: 'tum', vurgu: ['boyun'] }),
  // vestibüler manevralar ve bebek konumları
  barbeku: sirt('Baş ve gövdeyi basamak basamak çevirme (barbekü)', { bf: 30 }, { bd: -85, bf: 20 }),
  gufoni: { ad: 'Oturmadan yana yatıp başı çevirme', poz: [iki({ k: 90, d: 90 }), { ...iki({ k: 90, d: 90 }), gy: -80 }, { ...iki({ k: 90, d: 90 }), gy: -80, bd: -45, bf: 15 }, iki({ k: 90, d: 90 })], yon: 'on', koltuk: 1, yakin: 'tum', vurgu: ['boyun'] },
});
HAZIR.epleyYat = { ...HAZIR.barbeku, ad: 'Sırtüstü baş ve gövdeyi birlikte çevirme (Epley)' };
HAZIR.barbeku.poz = [{ bf: 30 }, { bd: -85, bf: 20 }, { gd: -60, bd: -85 }, { gd: -85, bd: -85, bf: -20 }];
HAZIR.epleyYat.poz = [{ bd: 45, bf: -20 }, { bd: -45, bf: -20 }, { gd: -45, bd: -80 }];
// "konu.kart/biçim" ya da "konu.kart"
const KART = {
  'cp.ayakta-program': 'sehpa',
  'cp.secici-ayak': 'cekme', 'cp.ayak-kaldirma': 'cekme', 'cp.ayak-kaldirma-yan': 'cekme', 'cp.baldir-gucu/basamakta': 'topuk', 'cp.baldir-gucu/masa-onunde': 'topuk', 'cp.baldir-gucu': 'itme', 'cp.secici-diz': 'dizac', 'cp.otur-kalk': 'kalk', 'cp.destekli-kalkma/oturarak-diz-acma': 'dizac', 'cp.destekli-kalkma': 'kalk', 'cp.baldir-boyu': 'germe', 'cp.baldir-konum': 'germe', 'cp.diz-geriye-kacma': 'dizkilit', 'cp.hedefe-yurume': 'yuru', 'cp.ortez-ve-yurume': 'yuru', 'cp.denge': 'adim', 'cp.sert-diz/engel': 'adim', 'cp.oyunla-gorev': 'kalk',
  'diz-kireclenme.uzatma': 'uzat', 'diz-kireclenme.kuad': 'slr', 'diz-kireclenme.otur': 'dizac', 'diz-kireclenme.guc-0': 'kalk', 'diz-kireclenme.guc-1': 'kalk', 'diz-kireclenme.guc-2': 'kalk', 'diz-kireclenme.ev': 'kalk', 'diz-kireclenme.ondiz': 'squat', 'diz-kireclenme.baston': 'yuru', 'diz-kireclenme.denge': 'adim',
  'meniskus.uzatma': 'uzat', 'meniskus.kuad': 'slr', 'meniskus.bukme': 'buk', 'meniskus.yuruyus': 'yuru', 'meniskus.yuruyus-aracli': 'yuru', 'meniskus.guc-op': 'squat', 'meniskus.program-dej': 'squat', 'meniskus.program-trav': 'squat', 'meniskus.donus': 'squat', 'meniskus.donus-ev': 'squat',
  'inme.kalkma': 'kalk', 'inme.cihazla-ayakta': 'kalk', 'inme.baldir-kisa': 'germe', 'inme.dusuk-ayak': 'cekme', 'inme.bacak-gucu-oturarak': 'dizac', 'inme.bacak-gucu-ayakta': 'adim', 'inme.destekli-yurume': 'yuru', 'inme.yurume-hizi': 'yuru', 'inme.denge': 'adim', 'inme.kondisyon': 'yuru',
  'topuk.baldir-germe': 'germe', 'topuk.kuvvet': 'topuk', 'topuk.asil-yukle': 'topuk', 'topuk.spastik': 'germe',
  'kirik-sonrasi.baldir-kuvvet': 'topuk', 'kirik-sonrasi.ayak-bilegi-hareket': 'germe', 'kirik-sonrasi.yurume': 'yuru', 'kirik-sonrasi.yuruyus-hedefi': 'yuru', 'kirik-sonrasi.kalca-kalkma': 'kalk', 'kirik-sonrasi.kalca-yurume': 'yuru', 'kirik-sonrasi.kalca-direnc': 'dizac',
};
for (const [k, x] of [...Object.entries(EK), ['', { hareket: KARTLAR }]]) for (const [a, y] of Object.entries(x.hareket || {})) { if (!HAZIR[y]) throw new Error(`hareket yok: ${k} ${y}`); KART[k ? `${k}.${a}` : a] = y; }
export const HAREKETLER = HAZIR;
// Yalnız duruş (konumlama, atel, dik durma) oynatılmaz: gözle görülür fark yoktur, düğme de çıkmaz.
export const oynar = (h) => !!h && !h.sabit && [...new Set(h.poz.flatMap(Object.keys))].some((a) => { const l = h.poz.map((p) => p[a] || 0); return Math.max(...l) - Math.min(...l) >= 4; });
// Hareketi adım sahnesinden çıkmayan bacak muayeneleri. Görünüm ve kas boyaması sahneninkidir, yön gösterir, derece yazmaz.
const DF = [{ b: -20 }, { b: 18 }], PF = [{ b: 5 }, { b: -30 }], DIZ_IT = [{ d: 90, k: 90 }, { d: 20, k: 90 }], DUVAR = [{ b: 0, d: 10, k: 10 }, { b: 25, d: 45, k: 30 }];
const POZ = {
  'ayak-bilegi.ayak-bakisi': DF, 'ayak-bilegi.thompson': PF, 'ayak-bilegi.duvar': DUVAR, 'ayak-bilegi.topuk-yukseltme': PF,
  'bel.bacak-kuvveti': [{ b: -20, d: 90, k: 90 }, { b: 18, d: 40, k: 90 }], 'cp.distoni': [{ d: 10 }, { d: 70, k: 45 }], 'cp.komut': [{ b: -20, d: 90, k: 90 }, { b: 18, d: 90, k: 90 }],
  'diz-kireclenme.agri-yeri': [{}, { b: 10, d: 35, k: 30 }], 'diz-protezi.ayak-kaldirma': DF, 'meniskus.guc': DIZ_IT, 'omurilik.aciklik': [{}, { b: 12, d: 85, k: 65 }],
  'on-capraz.uyari': DF, 'on-capraz.kuvvet': DIZ_IT, 'topuk.sinir': DF, 'topuk.thompson': PF, 'topuk.yakalama': DF, 'topuk.duvar-testi': DUVAR,
};
// Sahnede yürüme çizilse de adımda yapılan iş soru sormaktır.
const SORU = ['cp.hedef', 'kirik-sonrasi.onceki-yurume', 'kirik-sonrasi.kosu'];
// Sahnesi olmayan muayene adımı: "konu.muayene.adım"
export const adimHareketi = (konu, adim) => HAZIR[KART[`${konu}.muayene.${adim}`]] || null;
export function tedaviHareketi(kart, bicim) { const a = String(kart).replace('.kart.', '.'); return HAZIR[KART[`${a}/${bicim}`] || KART[a]] || null; }
// Muayene adımında modelin yaptığı hareket: başlangıç pozundan sahnenin kendi pozuna (hastanın ölçümüne).
const BAS = { scale: { b: -20, d: 90 }, 'ayak-kaldiran': { b: -25 }, 'baldir-guc': { b: 5 }, 'topuk-yukselt': { b: 5 }, 'diz-kalca-guc': { d: 90 }, 'bacak-gucu': { d: 90 }, 'diz-guc': { d: 90 }, kalkma: { b: 0, d: 0, k: 0 }, 'otur-kalk': { b: 0, d: 0, k: 0 }, comelme: { b: 0, d: 0, k: 0 }, uyarim: { k: 0 }, 'on-uyluk': { k: 0 }, 'duz-bacak': { k: 0 } };
const EL = { b: 'Ayak bileği', d: 'Diz', k: 'Kalça', y: 'Abdüksiyon' };
const YURU_ADIM = /^(yuruyus|salinim|fac|hiz|yurume-hizi|onceki-yurume|hedef|tug|kosu)$/, ORNEK = { b: 8, d: 90, k: 60, y: 30 };
// Dönen: { poz, dongu, yazisiz }. Ölçüm girilmediyse örnek hareket oynar ve derece yazmaz.
export function muayeneHareketi(adim, o, olculdu = true, konu = '') {
  const ad = `${konu}.${adim.id}`; if (SORU.includes(ad)) return null; if (POZ[ad]) return { poz: POZ[ad], yazisiz: true };
  const s = adim.sahne, olcum = (x) => typeof x === 'string', son = {}, bas = {};
  if (YURU_ADIM.test(adim.id)) { const p = YURUYUS.map((x) => ({ ...x })); if (olculdu && olcum(s.b)) { const n = adim.id === 'salinim' ? 5 : 2; p[n] = { ...p[n], b: o.b, d: o.d }; } return { poz: p, dongu: true, yazisiz: true }; }
  for (const a of ['b', 'd', 'k', 'y']) { const eksik = olcum(s[a]) && /uzatma-eksigi/.test(s[a]); son[a] = olcum(s[a]) && !olculdu ? (eksik ? 5 : ORNEK[a]) : o[a] || 0; bas[a] = !olcum(s[a]) ? son[a] : eksik ? son[a] + 40 : a === 'b' ? -30 : 0; }
  Object.assign(bas, BAS[adim.id]);
  if (['b', 'd', 'k', 'y'].some((a) => Math.abs(bas[a] - son[a]) >= 8)) return { poz: [bas, son], yazisiz: !olculdu };
  return olculdu ? muayeneHareketi(adim, o, false, konu) : null; // ölçülen açı başlangıca çok yakınsa hareket görünmez: örnek hareket oynar, derece yazmaz
}
// Muayene adımında 'Hareketi oynat' düğmesi çıkar mı: soru, gözlem ve duruş adımında çıkmaz.
export function adimOynar(konu, a) {
  const mh = adimHareketi(konu, a.id); if (mh) return oynar(mh); if (a.sahne.yok) return false;
  return !!muayeneHareketi(a, Object.fromEntries(['b', 'd', 'k', 'y'].map((x) => [x, Number(a.sahne[x]) || 0])), false, konu);
}
// Hareket ederken eklemin yanında duran derece yazısı: 0'ın altı ve üstü klinik adıyla. Ölçülmeyen yönlerde yazı yok.
const IKI_AD = { om: ['Omuz ekstansiyonu', 'Omuz fleksiyonu'], oa: ['Omuz addüksiyonu', 'Omuz abdüksiyonu'], or: ['Omuz iç rotasyonu', 'Omuz dış rotasyonu'], di: ['Dirsek ekstansiyonu', 'Dirsek fleksiyonu'], el: ['El bileği fleksiyonu', 'El bileği ekstansiyonu'], pa: ['Parmak ekstansiyonu', 'Parmak fleksiyonu'], bf: ['Boyun ekstansiyonu', 'Boyun fleksiyonu'], bd: ['Sola rotasyon', 'Sağa rotasyon'], by: ['Sola eğme', 'Sağa eğme'], gf: ['Gövde ekstansiyonu', 'Gövde fleksiyonu'], gy: ['Sola eğme', 'Sağa eğme'], gd: ['Sola dönme', 'Sağa dönme'] };
export function eklemYazi(a, x) {
  const n = Math.round(x); if (IKI_AD[a]) return `${IKI_AD[a][n < 0 ? 0 : 1]} ${Math.abs(n)}°`; if (!EL[a]) return '';
  return a === 'b' ? (n < 0 ? `Plantar fleksiyon ${-n}°` : `Dorsifleksiyon ${n}°`) : a === 'y' ? `Kalça abdüksiyonu ${n}°` : `${EL[a]} ${n < 0 ? (a === 'd' ? 'hiperekstansiyonu' : 'ekstansiyonu') : 'fleksiyonu'} ${Math.abs(n)}°`;
}
