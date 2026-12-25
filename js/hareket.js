// 3B modelin oynattığı hareketler. Poz harfleri js/iskelet.js başında.
// Tedavi hareketleri yönü gösterir, açı hedefi ya da doz değildir. Fizyoterapist onayı bekler.
import EK from './konu-ek.mjs?v=44b7054352';
import KARTLAR from './hareket-kart.js?v=44b7054352';
import { AYAK_YERI, TARAFLI } from './iskelet.js?v=44b7054352';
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
const iki = (p) => Object.fromEntries(Object.entries(p).flatMap(([a, x]) => (TARAFLI.includes(a) || AYAK_YERI.includes(a) ? [[a, x], [a + '2', x]] : [[a, x]])));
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
  dizGogus: sirt('Dizleri göğse çekme', iki({ d: 90, k: 45 }), iki({ d: 135, k: 125, om: 26, oa: -13, or: -17, di: 38, on: 148 }), { vurgu: ['bel'] }),
  basKaldir: sirt('Gövde fleksiyonu (curl-up)', { ...iki({ d: 95, k: 50 }), gf: 0 }, { ...iki({ d: 95, k: 50, om: 40 }), gf: 25, bf: 10 }, { vurgu: ['karin'] }),
  pressUp: { ad: 'Yüzüstü press-up: bel ekstansiyonu', poz: [iki({ om: -25, di: 145 }), { ...iki({ om: 70, di: 8 }), gf: -34, bf: -10 }], yon: 'yan', yuz: 1, yakin: 'tum', vurgu: ['bel'] },
  quadruped: { ad: 'Dört ayakta karşı kol ve bacak uzatma', poz: [{ gf: 97, om: 97, om2: 97, d: 90, d2: 90, bf: -25 }, { gf: 97, om: 97, om2: 180, k: -80, d2: 90, bf: -25 }], yon: 'yan', yakin: 'tum', vurgu: ['bel', 'kalca'] },
  kediDeve: { ad: 'Dört ayakta kedi-deve', poz: [{ gf: 90, ...iki({ om: 90, d: 90 }), bf: -30 }, { gf: 104, ...iki({ om: 104, d: 90 }), bf: 30 }], yon: 'yan', yakin: 'tum', vurgu: ['bel', 'sirt'] },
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
  tekAyakKalca: ayak('Tek ayakta pelvis kontrolü', { gy: 0 }, { k2: 45, d2: 85, oa: 20, oa2: 20 }, { yon: 'arka', yakin: 'tum', zemin: 1, vurgu: ['kalca'], vurguTek: 1 }),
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
  yanKonum: sabit(yanY, 'Yan yatışta destekli konum', { d: 50, k: 35, d2: 30, k2: 20, om: 30, di: 50, om2: 55, di2: 120 }),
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
  boyunIzo: otur('Boynu oynatmadan elle dirence bastırma', { oa: 80, om: 47, or: 28, di: 129 }, { oa: 80, om: 47, or: 28, di: 131, by: 3 }, { yakin: 'ust', vurgu: ['boyun'] }),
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
// Ayağı ya da eli yerinde kalan, bütün bedeni dönen hareketler. Harfler js/iskelet.js başında: ik ayağın yerini sabitler, ty yuvarlanma, tv yana devrilme, tg kalça kalkışı.
const YATTABAN = (iy = 270) => iki({ ix: 22, iy, it: -90 }), YERDE = iki({ ix: 74, iy: -8, it: 0 }), OTYERDE = { ...OT, ...iki({ ix: 498, iy: 416, it: 0 }) };
const KARINDA = { om: 6, oa: 22, or: -59, di: 89, on: 70, el: -33, om2: 25, oa2: 24, or2: -66, di2: 116, on2: 58, el2: -5 }, CAPRAZ = { om: 37, oa: -15, or: -84, di: 89, on: 59, el: -32, om2: 48, oa2: -9, or2: -92, di2: 81, on2: 40, el2: -38 }; // eller karında ve göğüste; kollar göğüste çapraz
const YANOTUR = { ...iki({ k: 90, d: 90 }), ...CAPRAZ }, YANYAT = iki({ k: 45, d: 65, om: 75, di: 108 }); // yan yatışta eller yüzün önünde
const taban = (ad, a, b, ek = {}) => ({ ad, poz: [{ ...YATTABAN(), ...a }, { ...YATTABAN(), ...b }], yon: 'yan', yat: 1, ik: 'iki', yakin: 'tum', ...ek });
const dik = (ad, a, b, ek = {}) => ({ ad, poz: [{ ...YERDE, ...a }, { ...YERDE, ...b }], yon: 'yan', ik: 'iki', yakin: 'tum', ...ek });
const KOL_AYAK = { om: 35, or: -60, di: 62, oa: 8, om2: 8, or2: -38, di2: 85, oa2: 20 };
const PARMAK = { yon: 'yan', yakin: 'el', vurgu: ['el'] }, KANCA = { pi: 90, du: 55 }, MASA = { pa: 85 }, DUZYUMRUK = { pa: 80, pi: 90 }, YUMRUK = { pa: 80, pi: 95, du: 55 };
Object.assign(HAZIR, {
  // sırtüstü, ayak tabanı yatakta
  bridge: taban('Köprü (bridge)', { tg: 0 }, { tg: 17 }, { vurgu: ['kalca', 'bel'], sus: ['b', 'd'] }),
  pelvikTilt: taban('Pelvik tilt', { gf: -5, tg: -5 }, { gf: 9, tg: 9 }, { vurgu: ['bel', 'karin'], sus: ['b', 'd', 'k', 'gf'] }),
  basKaldir: taban('Gövde fleksiyonu (curl-up)', { gf: 0 }, { gf: 25, bf: 10, ...iki({ om: 40 }) }, { vurgu: ['karin'] }),
  dizYuvarla: taban('Dizler bükük, ayak tabanları yatakta, dizleri sağa sola sallama', { kr: 32, kr2: -32 }, { kr: -32, kr2: 32 }, { yon: 'on', vurgu: ['bel'] }),
  // yatakta dönme ve kenara oturma
  yuvarlan: { ad: 'Yatakta yan yatışa dönme: omuz ve leğen birlikte', poz: [{ ...iki({ d: 60, k: 35 }), ...CAPRAZ }, { ...YANYAT, ty: 90 }], yon: 'on', yat: 1, yakin: 'tum', sus: ['k', 'd', 'b', 'om', 'or', 'oa', 'di'], oyna: 1 },
  yataktanKalk: { ad: 'Yan dönüp yatak kenarına oturma', poz: [{ ...iki({ d: 60, k: 35 }), ...CAPRAZ }, { ...YANYAT, ty: 90 }, { ...iki({ d: 90, k: 90 }), ...iki({ om: 5, oa: 12, di: 15 }), ty: 90, tv: -90 }], yon: 'yan', yat: 1, yakin: 'tum', sus: ['om', 'oa', 'or', 'di', 'k', 'd'], oyna: 1 },
  yatakBasi: sirt('Yatak başını basamakla yükseltme', iki({ om: 0, di: 10 }), { ...iki({ om: 0, di: 25 }), gf: 50 }, { basli: 1 }),
  bakisYat: sirt('Bakış sabitleme: yatak başı yüksek, baş küçük açıda döner', { bd: -22, om: 60, gf: 40 }, { bd: 22, om: 60, gf: 40 }, { basli: 1, vurgu: ['boyun'] }),
  bukuluDon: sirt('Boyun tam fleksiyondayken rotasyon', { bf: 45, bd: -40 }, { bf: 45, bd: 40 }, { yon: 'capraz', yakin: 'boyun', vurgu: ['boyun'] }),
  yatSolunum: sirt('Sırtüstü solunum: bir el karında, bir el göğüste', { ...KARINDA, ...iki({ d: 25, k: 15 }), nf: 0 }, { ...KARINDA, ...iki({ d: 25, k: 15 }), nf: 45, om: -16 }, { vurgu: ['karin', 'gogus'], sus: ['om'] }),
  diyafram: otur('Karın solunumu: bir el karında, bir el göğüste', { ...KARINDA, nf: 0 }, { ...KARINDA, nf: 45, om: 12, di: 86 }, { yakin: 'ust', vurgu: ['karin', 'gogus'], sus: ['om'] }),
  solunumOne: otur('Öne eğik rahatlama pozisyonu: dirsekler uylukta', { gf: 5, ...iki({ om: 27, di: 56 }) }, { gf: 66, bf: 0, ...iki({ om: 91, di: 30 }) }, { yon: 'yan', vurgu: ['sirt'], sus: ['om', 'di'] }),
  solunumMasa: otur('Masaya öne eğik rahatlama: baş ve ön kollar yastıkta', { gf: 5, ...iki({ om: 61, di: 22, on: 170 }) }, { gf: 38, bf: 25, ...iki({ om: 109, di: 8, on: 170 }) }, { yon: 'yan', masa: [[430, 1000], 1125], vurgu: ['sirt'], sus: ['om', 'di'] }),
  yatOmuzIc: sirt('Sırtüstü, kol 90 derece açık: omuz iç rotasyonu', { oa: 90, di: 90, or: 0 }, { oa: 90, di: 90, or: -60 }, { yon: 'capraz', vurgu: ['omuz'] }),
  yatOmuzDisAcik: sirt('Sırtüstü, kol açık: omuz dış rotasyonu', { oa: 80, di: 90, or: 0 }, { oa: 80, di: 90, or: 75 }, { yon: 'capraz', vurgu: ['omuz'] }),
  otOmuzIt: otur('Dirsek gövdede, ön kolu dirence karşı dışa itme', { di: 90, or: 0 }, { di: 90, or: 12 }, { yon: 'on', vurgu: ['omuz'] }),
  // sinir kaydırma: bir uç gerilirken öbürü gevşer
  yatSinir: sirt('Sırtüstü median sinir kaydırma: dirsek açılırken bilek bükülür', { oa: 85, or: 80, di: 95, el: 40 }, { oa: 85, or: 80, di: 10, el: -30 }, { yon: 'on', vurgu: ['dirsek', 'bilek'] }),
  sinirKaydir: otur('Median sinir kaydırma, kol gövde yanında: dirsek açılırken bilek bükülür', { di: 90, el: 35 }, { di: 45, el: -25 }, { yakin: 'kol', vurgu: ['dirsek', 'bilek'] }),
  yatUlnt: sirt('Median sinir germe testi: bilek geride, dirsek açılır', { oa: 90, or: 85, di: 95, el: 55 }, { oa: 90, or: 85, di: 5, el: 55 }, { yon: 'on', vurgu: ['dirsek', 'bilek'] }),
  slumpTest: otur('Slump testi: sırt ve boyun bükülü, diz açılır, sonra baş kalkar', { gf: 34, bf: 35 }, { gf: 34, bf: 35, d: 12, b: 12 }, { yon: 'yan', vurgu: ['bel'], sus: ['gf'] }),
  // boyun germe: kısa yandan karşı yana, son açıda durur
  boyunYanGer: otur('Boynu kısa kasın karşı yanına eğerek germe', { by: 15, bd: -8 }, { by: -32, bd: 0 }, { yon: 'on', yakin: 'boyun', vurgu: ['boyun'] }),
  yatBoyunYanGer: sirt('Sırtüstü boynu kısa kasın karşı yanına eğerek germe', { by: 15, bd: -8 }, { by: -32, bd: 0 }, { yon: 'on', yakin: 'boyun', vurgu: ['boyun'] }),
  yatBoyunDonGer: sirt('Sırtüstü çeneyi kısa kasın yanına döndürme', { bd: -20 }, { bd: 65 }, { yon: 'capraz', yakin: 'boyun', vurgu: ['boyun'] }),
  boyunDogrult: otur('Gövde kısa kas yanına eğilirken başı dik tutma', { gy: 0, by: 0 }, { gy: 22, by: -22 }, { yon: 'on', vurgu: ['boyun'] }),
  // gövdeyi yana kaydırma ve leğeni yükseltme (eğrinin konveks yanı sağ kabul edilir)
  yanKay: dur('Leğen sabit, göğüs kafesini yana kaydırarak düzeltme', { gk: 55 }, { gk: -20 }, { yon: 'arka', vurgu: ['sirt'], oyna: 1 }),
  otKay: otur('Oturarak göğüs kafesini yana kaydırma, omuzlar düz', { gk: 55 }, { gk: -20 }, { yon: 'arka', vurgu: ['sirt'], oyna: 1 }),
  yatKayma: sirt('Sırtüstü göğüs kafesini yana kaydırma, baş ve kalça sabit', { gk: 55 }, { gk: -20 }, { yon: 'on', vurgu: ['sirt'], oyna: 1 }),
  tekTopuk: dur('Topuğu kaldırıp o yan leğeni yükseltme', { lp: 0, b: 0 }, { lp: 9, b: -26 }, { yon: 'arka', vurgu: ['bel', 'kalca'] }),
  otLegen: otur('Oturarak bir kalçayı hafif kaldırma, omuzlar düz', { lp: 0 }, { lp: 10 }, { yon: 'arka', vurgu: ['bel', 'kalca'], oyna: 1 }),
  yatLegen: sirt('Sırtüstü bir kalçayı omza doğru çekme, diz düz', { lp: 0 }, { lp: 10 }, { yon: 'on', vurgu: ['bel', 'kalca'], oyna: 1 }),
  kaymaTopuk: dur('Karşı topuğu kaldırırken göğsü yana kaydırma', { gk: 45, lp: 0, b2: 0 }, { gk: -20, lp: -9, b2: -26 }, { yon: 'arka', vurgu: ['sirt', 'bel'], oyna: 1 }),
  otKaymaLegen: otur('Oturarak karşı kalçayı kaldırırken göğsü yana kaydırma', { gk: 45, lp: 0 }, { gk: -20, lp: -10 }, { yon: 'arka', vurgu: ['sirt', 'bel'], oyna: 1 }),
  yatKaymaLegen: sirt('Sırtüstü karşı kalçayı çekerken göğsü yana kaydırma', { gk: 45, lp: 0 }, { gk: -20, lp: -10 }, { yon: 'on', vurgu: ['sirt', 'bel'], oyna: 1 }),
  yatKonkav: sirt('Göğüs kafesini konveks yana hafif eğerek konkav yanı açma', { gy: 0 }, { gy: 14 }, { yon: 'on', vurgu: ['sirt'] }),
  ortaHat: otur('Etkilenen yandan orta hatta, sonra öbür yana ağırlık aktarma', { gy: 16 }, { gy: -10 }, { yon: 'on', vurgu: ['sirt'] }),
  // yüzüstü
  pressUp: yuz('Yüzüstü press-up: eller iterken göğüs kalkar', iki({ om: -20, oa: 16, or: -12, di: 138, on: 175, el: 38, b: -50 }), { ...iki({ om: -43, oa: 10, or: -13, di: 111, on: 175, el: 55, b: -50 }), gf: -45, bf: -8 }, { vurgu: ['bel'], sus: ['om', 'di', 'el'] }),
  yuzGogus: yuz('Yüzüstü göğüs kaldırma', { ...EL_YAN, ...iki({ b: -50 }) }, { ...iki({ b: -50, om: -20, di: 5 }), gf: -16, bf: -6 }, { vurgu: ['sirt'] }),
  instabilite: yuz('Gövde masada, ayakları yerden hafif kaldırma', { ...iki({ k: 62, d: 8, om: 35, di: 60 }) }, { ...iki({ k: 4, d: 0, b: -20, om: 35, di: 60 }) }, { vurgu: ['bel'], yatakAlt: 760, yatakEn: 165 }),
  yanKopru: { ad: 'Yan köprü: ön kol ve ayak kenarında, kalça kalkar', poz: [{ gy: 36, kk: -25, oa2: 70, om2: 12, di2: 78, om: 0 }, { gy: 0, tv: 15.5, kk: 132, oa2: 91, om2: 11, di2: 78 }], yanyatis: 1, serbest: 1, yakin: 'tum', vurgu: ['karin', 'kalca'], sus: ['gy'] },
  // oturarak
  otTopuk: otur('Oturarak topuk yükseltme: ayak ucu yerde', OTYERDE, { ...OTYERDE, ...iki({ ix: 537, iy: 449, it: -28 }) }, { ik: 'iki', yon: 'yan', vurgu: ['baldir'], sus: ['k', 'd'] }),
  otElTopuk: otur('Ayak öteki dizin üstünde, parmakları ve ayağı yukarı çekme', { k: 104, d: 95, kd: 90, y: -6, b: -12, gf: 22, ...KOL_AYAK }, { k: 104, d: 95, kd: 90, y: -6, b: 16, gf: 22, ...KOL_AYAK }, { yon: 'on', vurgu: ['ayak'] }),
  geriyeYatir: otur('Sandalyeyi bütün hâlinde geriye yatırıp basınç alma', { tg: 0, ...iki({ om: 10, di: 70 }) }, { tg: 35, ...iki({ om: 10, di: 70 }) }, { yon: 'yan', arkalik: 1, yatarSandalye: 1, havada: 1, vurgu: ['kalca'], oyna: 1 }),
  dizSabit60: { ad: 'Oturarak, diz 60 derecede sabit', poz: [{ ...OT, d: 60 }, { ...OT, d: 60, cn: 1.5 }], yon: 'capraz', koltuk: 1, arkalik: 1, sabit: 1, yakin: 'bacak' },
  aynaKol: otur('Ayna çalışması: sağlam ön kol döner, etkilenen kol durur', { ...iki({ om: 27, di: 76 }), on2: -10 }, { ...iki({ om: 27, di: 76 }), on2: 150 }, { yakin: 'ust', masa: [[210, 700], 1040], oyna: 1 }),
  parmakBurun: otur('Parmak-burun: koordinasyon', { om: 85, di: 5 }, { om: 42, or: -64, di: 120, oa: -11 }, { yakin: 'ust', sus: ['or', 'oa'] }),
  // yakın el
  yumruk: { ad: 'Tam yumruk ve açma', poz: [{ pa: 0 }, YUMRUK], ...PARMAK }, tendon: { ad: 'Tendon kaydırma: masa üstü, düz yumruk, kanca, tam yumruk', poz: [{ pa: 0 }, MASA, DUZYUMRUK, KANCA, YUMRUK], ...PARMAK },
  kademeYumruk: { ad: 'Masa, kanca, tam yumruk', poz: [{ pa: 0 }, MASA, KANCA, YUMRUK], ...PARMAK }, kancaMasa: { ad: 'Kanca, masa üstü, gevşek yumruk', poz: [{ pa: 0 }, KANCA, MASA, { pa: 60, pi: 70, du: 35 }], ...PARMAK },
  difBuk: { ad: 'Orta boğum düz, yalnız uç boğum fleksiyonu (DIF)', poz: [{ du: 0 }, { du: 55 }], ...PARMAK }, difAz: { ad: 'Uç boğumu küçük açıda bükme (DIF)', poz: [{ du: 0 }, { du: 12 }], ...PARMAK },
  blok: { ad: 'Bloklama: önce uç boğum (DIF), sonra orta boğum (PIF)', poz: [{ du: 0 }, { du: 50 }, { du: 0 }, { pi: 80 }], ...PARMAK },
  parmakPasif: { ad: 'Atel içinde orta ve uç boğum fleksiyonu, kök boğum bükülü', poz: [{ pa: 50 }, { pa: 60, pi: 80, du: 45 }], ...PARMAK }, atelKullan: { ad: 'Atel takılıyken parmakları hafif bükme ve açma', poz: [{ pa: 5 }, { pa: 35, pi: 55, du: 30 }], ...PARMAK },
  pifAc: { ad: 'Kök boğum bükülü, orta boğumu düzeltme (PIF ekstansiyonu)', poz: [{ pa: 50, pi: 50 }, { pa: 50, pi: 0 }], ...PARMAK }, parmakAc: { ad: 'Parmak ekstansiyonu', poz: [{ pa: 40, pi: 60, du: 30 }, { pa: -5, pi: 0, du: 0 }], ...PARMAK },
  eksAktif: { ad: 'Bilek atelde geride: parmakları kaldırma, sonra uç boğumları bükme', poz: [{ el: 35, pa: 40 }, { el: 35, pa: 0 }, { el: 35, pa: 0, pi: 70, du: 40 }], ...PARMAK },
  tenodez: { ad: 'Tenodez: bilek kalkınca parmaklar kapanır', poz: [{ el: -30, pa: 5, pi: 5 }, { el: 40, pa: 45, pi: 55, du: 25 }], yon: 'yan', yakin: 'el', vurgu: ['bilek'] },
  kavra: otur('Kavrama', { om: 25, di: 70 }, { om: 25, di: 70, pa: 65, pi: 75, du: 35 }, { yakin: 'kol', vurgu: ['el'] }), elKaldir: otur('Eli yukarıda tutup pompalama (ödem)', { om: 95, di: 75 }, { om: 95, di: 75, pa: 75, pi: 90, du: 45 }, { yakin: 'kol', vurgu: ['el'] }),
  // ayakta, ayaklar yerde
  mentese: dik('Kalçadan eğilme (kalça menteşesi)', {}, { xk: -115, yk: -22, gf: 55, ...iki({ om: 55 }) }, { vurgu: ['kalca'], sus: ['d', 'b', 'om'] }),
  ayaktaOne: dik('Ayakta öne eğilme', iki({ om: 5 }), { xk: -75, gf: 75, bf: 10, ...iki({ om: 75 }) }, { vurgu: ['bel'], sus: ['b', 'd', 'om'] }),
  agirlik: dur('Ayakta ağırlık aktarma', { y: -7, y2: 7 }, { y: 7, y2: -7 }, { yon: 'on', oyna: 1, sus: ['y'] }),
  dizOne: dik('Ayak basamakta, topuk kalkmadan dizi öne götürme', { ix: 330, iy: 142, ix2: -60 }, { ix: 330, iy: 142, ix2: -60, iy2: 10, it2: -18, xk: 110, yk: -30 }, { basamak: [[240, 620], 72], vurgu: ['ayak'], sus: ['k', 'd'] }),
  dizDuvar: dik('Topuk yerde, dizi duvara yaklaştırma', { ix: 90, ix2: -160 }, { ix: 90, ix2: -160, iy2: 25, it2: -30, xk: 30, yk: -95 }, { duvar: 274, vurgu: ['ayak'], sus: ['k', 'd'] }),
  merdiven: dik('Basamağa çıkma: önce sağlam bacak', {}, { ix2: 374, iy2: 152, xk: 90, yk: -12 }, { basamak: [[250, 700], 82], yon: 'yan', sus: ['b'], sonra: [{ ...YERDE, ix2: 374, iy2: 152, ix: 150, iy: 215, it: -20, xk: 270, yk: 130 }, { ...YERDE, ix2: 374, iy2: 152, ix: 374, iy: 152, xk: 300, yk: 160 }] }),
  // vestibüler manevralar: tedavi edilecek kulak sağ kabul edilir, sol hastada ayna görüntüsü
  dixTest: { ad: 'Dix-Hallpike: uzun oturuştan sırtüstüne, baş 45 derece dönük', poz: [{ gf: 85, bd: 45, ...CAPRAZ }, { bd: 45, bf: -20, ...CAPRAZ }], yon: 'capraz', yat: 1, yatakUst: 1430, yakin: 'tum', vurgu: ['boyun'], sus: ['om', 'di'] },
  dixEpley: { ad: 'Epley: sırtüstü, baş karşı yana, beden yana, oturma', poz: [{ gf: 85, bd: 45, ...CAPRAZ }, { bd: 45, bf: -20, ...CAPRAZ }, { bd: -45, bf: -20, ...CAPRAZ }, { ty: -90, bd: -45, ...YANYAT }, { ty: -90, tv: 90, bf: 20, ...YANOTUR }], yon: 'karsi', yat: 1, yatakUst: 1430, yakin: 'tum', vurgu: ['boyun'], sus: ['k', 'd', 'om', 'or', 'oa', 'di', 'gf'] },
  epleyYat: { ad: 'Epley, blok: sırtüstünden baş ve gövde birlikte döner', poz: [{ ty: 40, bf: -10, ...CAPRAZ }, { ty: -45, bf: -10, ...CAPRAZ }, { ty: -130, ...YANYAT }], yon: 'karsi', yat: 1, yakin: 'tum', vurgu: ['boyun'], sus: ['k', 'd', 'om', 'or', 'oa', 'di'], oyna: 1 },
  barbeku: { ad: 'Lempert: baş ve gövde birlikte, çeyrek çeyrek sağlam yana döner', poz: [{ bf: 25 }, { ty: -90, bf: 20 }, { ty: -180, bf: 5 }, { ty: -270, bf: 20 }], yon: 'karsi', yat: 1, yakin: 'tum', vurgu: ['boyun'], oyna: 1 },
  semont: { ad: 'Semont: baş 45 derece dönük, bir yana, sonra tek harekette öbür yana', poz: [{ ...YANOTUR, bd: -45 }, { ...YANYAT, tv: 90, bd: -45 }, { ...YANYAT, tv: -90, bd: -45 }, YANOTUR], yon: 'on', koltuk: 1, devril: 1, yakin: 'tum', vurgu: ['boyun'], sus: ['k', 'd', 'om', 'or', 'oa', 'di'] },
  gufoni: { ad: 'Gufoni: sağlam yana yat, sonra burnu yere çevir', poz: [YANOTUR, { ...YANYAT, tv: -90 }, { ...YANYAT, tv: -90, bd: -45 }, YANOTUR], yon: 'on', koltuk: 1, devril: 1, yakin: 'tum', vurgu: ['boyun'], sus: ['k', 'd', 'om', 'or', 'oa', 'di'], oyna: 1 },
  gufoniHasta: { ad: 'Gufoni: hasta yana yat, sonra burnu tavana çevir', poz: [YANOTUR, { ...YANYAT, tv: 90 }, { ...YANYAT, tv: 90, bd: -45 }, YANOTUR], yon: 'on', koltuk: 1, devril: 1, yakin: 'tum', vurgu: ['boyun'], sus: ['k', 'd', 'om', 'or', 'oa', 'di'], oyna: 1 },
  zuma: { ad: 'Zuma: hasta yana yat, başı tavana çevir, sırtüstü baş sağlam yana, otur', poz: [{ ty: 90, tv: -90, ...YANOTUR }, { ty: 90, ...YANYAT }, { ty: 90, bd: -80, ...YANYAT }, { bd: -80, ...iki({ d: 20, k: 10 }), ...CAPRAZ }, { ty: 90, tv: -90, bf: 20, ...YANOTUR }], yon: 'yan', yat: 1, yakin: 'tum', vurgu: ['boyun'], sus: ['k', 'd', 'om', 'or', 'oa', 'di'] },
});
// ikinci denetimin bulguları: yazının sınırını aşmayan, duruşu yazıyla aynı hareketler
Object.assign(HAZIR, {
  destekliAbd45: otur('Destekli omuz abdüksiyonu, yaklaşık 45 dereceye kadar', { oa: 5, di: 85, or: 0 }, { oa: 45, di: 85, or: 15 }, { yon: 'on', yakin: 'ust', vurgu: ['omuz'], sus: ['or'] }),
  bitisik: { ad: 'Ayaklar bitişik duruş, eller tezgâhta', poz: [0, 1].map(() => ({ ...iki({ y: -2, om: 39, di: 33 }) })), yon: 'capraz', zemin: 1, sabit: 1, yakin: 'tum', masa: [[290, 640], 990] },
  elIzo: { ad: 'Dirence karşı izometrik tutma: el kımıldamaz', poz: [{ pa: 12, pi: 10 }, { pa: 12, pi: 10 }], yon: 'yan', yakin: 'el', sabit: 1, vurgu: ['el'] },
  yatOmuzDisBuk: taban('Sırtüstü, dizler bükük: omuz dış rotasyonu, dirsek gövdede', { ...iki({ di: 90, or: -20 }) }, { ...iki({ di: 90, or: 45 }) }, { yon: 'capraz', yakin: 'ust', vurgu: ['omuz'] }),
  postur: dur('Öne eğik gövdeyi doğrultma', { gf: 24, bf: 6, ...iki({ om: 12, di: 20 }) }, { gf: -2, bf: 0, cn: 6, ...iki({ om: 0, di: 5 }) }, { vurgu: ['sirt'], sus: ['om', 'di'] }),
  ikiKisi: sabit(otur, 'İki kişi kaldırır: kollar göğüste çapraz', CAPRAZ, { yon: 'capraz' }),
  yatOmuzFleks85: sirt('Sırtüstü omuz fleksiyonu, 90 derecenin altında', { om: 5, di: 10 }, { om: 80, di: 10 }, { vurgu: ['omuz'] }),
  dizac45: otur('Oturarak diz ekstansiyonu, 90 ile 45 derece arası', {}, { d: 45 }, { yakin: 'bacak' }),
  ruloUzat45: sirt('Rulo üstünde diz ekstansiyonu, 90 ile 45 derece arası', { k: 45, d: 90 }, { k: 45, d: 45 }, { yakin: 'bacak', vurgu: ['uyluk'] }),
  otDizCek: otur('Dizi düz sıkma, sonra göğse çekme', { d: 5, k: 90 }, { d: 85, k: 108 }, { yakin: 'bacak' }),
  otOmuzDisGer: otur('Oturarak omuz dış rotasyonu, dirsek gövdede', { di: 90, or: 0 }, { di: 90, or: 40 }, { yon: 'on', vurgu: ['omuz'] }),
});
// Alttaki yan çalışır: beden etkilenen yanın üstüne yatar. altta: 1 ile app modeli ayna görüntüsüne çevirir.
for (const [y, e] of [['konkavAcAlt', 'konkavAc'], ['yanSolunumAlt', 'yanSolunum'], ['yanKonumAlt', 'yanKonum'], ['yanAyakCekAlt', 'yanAyakCek']]) HAZIR[y] = { ...HAZIR[e], altta: 1 };
HAZIR.konkavPasif = { ...HAZIR.konkavAcAlt, ad: 'Yan yatışta üst kaburgaları başa doğru taşıma', poz: [{ ...HAZIR.konkavAc.poz[0], gy: 2 }, { ...HAZIR.konkavAc.poz[0], gy: -14 }] };
HAZIR.yanAyakCekAlt = { ...HAZIR.yanAyakCekAlt, poz: HAZIR.yanAyakCek.poz.map(({ b, b2 = 0, ...p }) => ({ ...p, b: b2, b2: b })) };
HAZIR.slumpTest.poz.push({ ...HAZIR.slumpTest.poz[1], bf: -5 });
// Ayağı yerde kalan işler: beden kayar, ayak ve el yerinde durur.
Object.assign(HAZIR, {
  duvarGerme: dik('Duvarda baldır germe', { ix: -190, ix2: 230, xk: -20, yk: -31, gf: 4, ...iki({ om: 80, di: 2, on: 175, el: 62 }) }, { ix: -190, ix2: 230, xk: 80, yk: -62, gf: 6, ...iki({ om: 62, oa: 8, di: 45, on: 175, el: 65 }) }, { duvar: 645, vurgu: ['baldir'], sus: ['k', 'd', 'om', 'di', 'on', 'el'] }),
  yerdenKalk: dik('Yarım diz çökmeden ayağa kalkma', { ix: -302, iy: 90, it: -68, ix2: 502, yk: -408, gf: 8 }, { ix: -302, iy: 120, it: -70, ix2: 502, xk: 250, yk: -190, gf: 30, ...iki({ om: 25 }) }, { sus: ['b', 'om'], sonra: [{ ...YERDE, ix: 502, ix2: 502, xk: 424 }] }),
  transfer: { ad: 'Öne eğilip kalçayı kaldırma, yana geçiş', poz: [OTYERDE, { ...OTYERDE, xk: 70, yk: 90, gf: 45, ...iki({ om: 30 }) }], yon: 'yan', koltuk: 1, ik: 'iki', yakin: 'tum', vurgu: ['kalca'], sus: ['b', 'd', 'om'] },
  basinc: { ad: 'Kollarla yükselip basınç kaldırma', poz: [{ ...OTYERDE, ...iki({ om: -32, oa: 8, or: -17, di: 49, on: 54 }) }, { ...OTYERDE, yk: 70, gf: 8, ...iki({ om: -11, oa: 3, or: -17, di: 18, on: 54 }) }], yon: 'yan', koltuk: 1, ik: 'iki', yakin: 'tum', vurgu: ['omuz', 'dirsek'], sus: ['b', 'd', 'k', 'on'] },
});
// Muayene testleri ve duruşları. dursun(): yalnız konum gösterilir, oynatılmaz. Elle bası modelde çizilmez, basılan yer boyanır.
const dursun = (yap, ad, p, ek = {}) => { const h = yap(ad, p, { ...p }, ek); return { ...h, sabit: 1 }; };
const avuc = (ad, vurgu, p = {}, ek = {}) => dursun((a, x, y, g) => ({ ad: a, poz: [x, y], ...g }), ad, { di: 90, on: 0, ...p }, { yon: 'ust', yakin: 'el', vurgu, ...ek });
const KOL_ONDE = iki({ om: 90, di: 0, on: 0 }), GEVSEK = iki({ om: 8, di: 25, on: 60 });
Object.assign(HAZIR, {
  // boyun
  boyunHepsi: { ad: 'Boynu öne, arkaya, yanlara eğme ve döndürme', poz: [{}, { bf: 45 }, { bf: -40 }, { by: 35 }, { by: -35 }, { bd: 65 }, { bd: -65 }].map((p) => ({ ...OT, ...p })), yon: 'capraz', koltuk: 1, yakin: 'boyun', vurgu: ['boyun'], tekYaz: 1 },
  spurling: otur('Spurling: baş ağrılı yana eğik ve hafif dönük, tepeden bası', {}, { by: 30, bd: 15 }, { yon: 'on', yakin: 'boyun', vurgu: ['boyun'] }),
  boyunCekme: dursun(sirt, 'Boyun çekme testi: sırtüstü, çekiş baş yönünde', {}, { yon: 'capraz', yakin: 'boyun', vurgu: ['boyun'] }),
  boyunSegment: dursun(yuz, 'Yüzüstü, boyun omurlarına arkadan bası', EL_YAN, { yakin: 'ust', yon: 'capraz', vurgu: ['boyun'] }),
  belSegment: dursun(yuz, 'Yüzüstü, bel omurlarına arkadan bası', { ...EL_YAN, ...iki({ b: -50 }) }, { yon: 'capraz', yakin: 'govde', vurgu: ['bel'] }),
  boyunTut: otur('Baş 45 derece dönük ve hafif geride, bekleme', {}, { bd: 45, bf: -15 }, { yakin: 'boyun', vurgu: ['boyun'] }),
  rollTest: sirt('Supin roll testi: baş 30 derece fleksiyonda, iki yana hızla döner', { bf: 30 }, { bf: 30, bd: 85 }, { yon: 'on', yakin: 'boyun', vurgu: ['boyun'], sonra: [{ bf: 30 }, { bf: 30, bd: -85 }] }),
  basEgme: otur('Başı 90 derece öne eğme: boyun ve üst gövde birlikte', GEVSEK, { ...iki({ om: 30, di: 30, on: 60 }), gf: 35, bf: 55 }, { yon: 'yan', yakin: 'ust', vurgu: ['boyun'] }),
  tilt: dursun(otur, 'Kısa SKM: baş kısa yana eğik, çene karşı yana dönük', { by: 18, bd: -18 }, { yon: 'on', yakin: 'boyun', vurgu: ['boyun'] }),
  yatTilt: dursun(sirt, 'Sırtüstü, baş kısa yana hafif eğik, kas gevşek', { by: 10 }, { yon: 'on', yakin: 'boyun', vurgu: ['boyun'] }),
  // kol ve omuz
  kolGucu: { ad: 'Kol kasları: omuz açma, dirsek bükme, bilek kaldırma, dirsek açma, parmak bükme', poz: [{ di: 15 }, { oa: 80, di: 15 }, { oa: 8, di: 95, on: 10 }, { oa: 8, di: 95, on: 165, el: 45 }, { oa: 8, di: 20, on: 90 }, { oa: 8, di: 80, on: 10, pa: 65, pi: 75, du: 35 }].map((p) => ({ ...OT, ...p })), yon: 'capraz', koltuk: 1, yakin: 'ust', vurgu: ['omuz', 'dirsek', 'bilek'] },
  yatKolGucu: { ad: 'Sırtüstü kol kasları: dirsek bükme, bilek kaldırma, dirsek açma, parmak bükme', poz: [{ om: 10, di: 15 }, { om: 10, di: 100 }, { om: 10, di: 60, on: 170, el: 50 }, { om: 10, di: 15, on: 90 }, { om: 10, di: 60, on: 10, pa: 65, pi: 75, du: 45 }], yon: 'yan', yat: 1, yakin: 'ust', vurgu: ['dirsek', 'bilek', 'el'] },
  kolDuyu: dursun(otur, 'Dokunulan yerler: omuz yanı, ön kol ve parmaklar', iki({ om: 20, oa: 12, di: 55, on: 0 }), { yakin: 'ust', vurgu: ['omuz', 'onkol', 'el'] }),
  kolSikma: { ad: 'Boynu çevirme, sonra kolu kaldırma: hangisi ağrıyı çıkarıyor', poz: [{}, { bd: 60 }, { bd: -60 }, {}, { om: 140 }].map((p) => ({ ...OT, ...p })), yon: 'capraz', koltuk: 1, yakin: 'ust', vurgu: ['boyun', 'omuz'] },
  hawkins: otur('Hawkins-Kennedy: kol önde 90 derece, dirsek 90 derece, içe döndürme', { om: 90, di: 90, or: -90 }, { om: 90, di: 90, or: -135 }, { yakin: 'ust', vurgu: ['omuz'] }),
  omuzPasif: { ad: 'Elle dışa döndürme, yana açma, öne kaldırma, içe döndürme', poz: [{ di: 90 }, { di: 90, or: 45 }, { oa: 80 }, { om: 120 }, { oa: 80, di: 90 }, { oa: 80, di: 90, or: -50 }], yon: 'capraz', yat: 1, yakin: 'ust', vurgu: ['omuz'] },
  direncliAcma: { ad: 'Dirence karşı: kol 30 derece açık yana itme, sonra dirsek gövdede dışa itme', poz: [{ oa: 5 }, { oa: 30 }, { di: 90 }, { di: 90, or: 15 }].map((p) => ({ ...OT, ...p })), yon: 'on', koltuk: 1, yakin: 'ust', vurgu: ['omuz'] },
  dirsekUzat: otur('Omuzlar 90 derece önde, avuçlar yukarı: iki dirseği tam uzatma', { ...KOL_ONDE, ...iki({ di: 70 }) }, KOL_ONDE, { yon: 'yan', yakin: 'ust', vurgu: ['dirsek'] }),
  dirsek20: dursun(otur, 'Dirsek 20 derece bükülü, avuç yukarı: valgus testinin konumu', { om: 45, di: 20, on: 0 }, { yakin: 'kol', vurgu: ['dirsek'], vurguTek: 1 }),
  dirsekDis: dursun(otur, 'Dış epikondil: dirsek 90 derece bükülü', { om: 25, di: 90, on: 90 }, { yakin: 'kol', vurgu: ['disDirsek'], vurguTek: 1 }),
  dirsekIc: dursun(otur, 'İç epikondil: dirsek hafif bükülü, avuç yukarı', { om: 20, oa: 45, or: 50, di: 30, on: 0 }, { yakin: 'kol', yon: 'on', vurgu: ['icDirsek'], vurguTek: 1 }),
  ikiKolOnde: otur('İki kolu önde kaldırıp tutma', GEVSEK, KOL_ONDE, { yakin: 'ust', vurgu: ['omuz'] }),
  kolBurun: { ad: 'İki kolu kaldırma, sonra parmak-burun', poz: [GEVSEK, KOL_ONDE, { ...GEVSEK, ...HAZIR.parmakBurun.poz[0] }, { ...GEVSEK, ...HAZIR.parmakBurun.poz[1] }].map((p) => ({ ...OT, ...p })), yon: 'capraz', koltuk: 1, yakin: 'ust' },
  // inme: etkilenen kol elle tutulur
  omuzBak: dursun(otur, 'İki omzun biçimi karşılaştırılır, kol oynatılmaz', iki({ om: -2, or: -25, di: 66, on: 160 }), { yon: 'on', yakin: 'ust', vurgu: ['omuz'] }),
  omuzBosluk: dursun(otur, 'Otururken ön kol uylukta: omuz çıkıntısı ile kol başı arası', iki({ om: -2, or: -25, di: 66, on: 160 }), { yakin: 'ust', vurgu: ['omuz'], vurguTek: 1 }),
  kolBirak: otur('Kolu destekleyip yavaşça bırakma', { om: 65, di: 25, on: 90 }, { om: 10, di: 20, on: 90 }, { yon: 'yan', yakin: 'ust', vurgu: ['omuz'] }),
  kolAc: { ad: 'Elle dirseği, bileği ve parmakları açma', poz: [{ di: 110, el: -45, pa: 60, pi: 70, du: 30 }, { di: 15, el: -45, pa: 60, pi: 70, du: 30 }, { di: 15, el: 35, pa: 60, pi: 70, du: 30 }, { di: 15, el: 35 }].map((p) => ({ ...OT, om: 25, on: 90, ...p })), yon: 'capraz', koltuk: 1, yakin: 'kol', vurgu: ['dirsek', 'bilek', 'el'] },
  ortaHatGetir: otur('Yana yatık gövdeyi orta hatta getirme', { gy: 20 }, { gy: 0 }, { yon: 'on', vurgu: ['sirt'] }),
  ellerMasada: { ...HAZIR.aynaKol, ad: 'İki el yan yana, avuç aşağı', poz: [0, 1].map(() => ({ ...OT, ...iki({ om: 27, di: 76, on: 170 }) })), vurgu: ['el'], sabit: 1 },
  // el: avuç yukarı, bakılan ya da basılan yer boyanır
  elKarpal: avuc('Bilek çizgisinin hemen ilerisi: karpal tünel', ['karpal']), elTenar: avuc('Başparmak kabarıklığı (tenar)', ['tenar']), elSkar: avuc('Avuç kökü: skar, tenar ve hipotenar kenar', ['karpal', 'tenar', 'hipotenar']),
  elUclar: avuc('Parmak uçları', ['isaretUcu', 'ortaUcu', 'yuzukUcu', 'serceUcu']), elIsaretSerce: avuc('İşaret parmağı ucu, serçe parmak ucuyla karşılaştırılır', ['isaretUcu', 'serceUcu']),
  elDinlenme: dursun((ad, a, b, g) => ({ ad, poz: [a, b], ...PARMAK, ...g }), 'Elin dinlenme duruşu: parmaklar hafif bükülü', { di: 90, on: 170, el: 15, pa: 25, pi: 30, du: 15 }), elEklem: dursun((ad, a, b, g) => ({ ad, poz: [a, b], ...PARMAK, ...g }), 'Bilek, MKF ve PIF eklemleri', { di: 90, on: 170 }, { vurgu: ['bilek', 'el'] }),
  elBilek: dursun((ad, a, b, g) => ({ ad, poz: [a, b], ...PARMAK, ...g }), 'El kenardan dışarıda, bilek kemikleri kaydırılır', { di: 90, on: 175 }, { vurgu: ['bilek'] }),
  // bacak ve bütün beden
  otMiyotom: { ad: 'Dirence karşı: omuz açma, kalça bükme, diz açma, ayak kaldırma', poz: [{}, { oa: 80 }, { k: 112 }, { d: 20 }, { b: 20 }].map((p) => ({ ...OT, ...p })), yon: 'capraz', koltuk: 1, yakin: 'tum', vurgu: ['omuz', 'uyluk', 'baldir'] },
  mcmurray: sirt('McMurray: diz tam bükülü, kaval kemiği dışa sonra içe döndürülüp diz açılır', { k: 100, d: 130, ti: 25 }, { k: 55, d: 35, ti: 25 }, { yakin: 'bacak', vurgu: ['diz'], sonra: [{ k: 100, d: 130, ti: -25 }, { k: 55, d: 35, ti: -25 }] }),
  ayakUc: dursun(otur, 'İki ayak başparmağı', { ...OT }, { yakin: 'ayak', yon: 'capraz', vurgu: ['ayakBas'] }),
  baldirBak: dursun(otur, 'İki baldır ve kaval kemiği önü', { ...OT, ...iki({ d: 80 }) }, { yakin: 'bacak', vurgu: ['baldir'] }),
  basiNokta: dursun(yuz, 'Bası noktaları: kuyruk sokumu, kalça yanları, topuklar', { ...EL_YAN, ...iki({ b: -50 }) }, { yon: 'capraz', vurgu: ['sakrum', 'kalca', 'topuk'] }),
  topukUcu: dur('Topuklarda, sonra parmak uçlarında yürüme', iki({ b: 0 }), { ...iki({ b: 18 }), yk: 48 }, { yakin: 'bacak', vurgu: ['baldir'], sonra: [iki({ b: -28 })] }),
  kalcaAc90: sirt('Kalça ve dizler 90 derece bükülü, iki uyluğu birlikte dışa açma', iki({ k: 90, d: 90 }), iki({ k: 90, d: 90, kr: 50 }), { yon: 'capraz', yakin: 'bacak', vurgu: ['kalca'] }),
  mfs: { ad: 'Gövde yana yatırılırken başın yatay çizgiye göre kalkışı', poz: [{ tv: 0, by: 0 }, { tv: -75, by: 40 }], yon: 'on', yakin: 'tum', vurgu: ['boyun'], oyna: 1 },
  yerdenAl: dik('Yerden hafif bir şey alma', {}, { xk: -120, yk: -360, gf: 72, bf: -10, ...iki({ om: 82, di: 5 }) }, { vurgu: ['bel', 'kalca'], sus: ['b'] }),
  geriAdim: dik('Geriye yaslanıp bırakılınca geri adımla denge bulma', {}, { xk: -70, gf: -14, bf: 8 }, { oyna: 1, sonra: [{ ...YERDE, ix: -190, xk: -150, yk: -22, gf: 4 }] }),
  ayakBitisik: { ad: 'Ayaklar bitişik, kollar gövdede', poz: [0, 1].map(() => iki({ y: -2 })), yon: 'capraz', zemin: 1, sabit: 1, yakin: 'tum' },
  sirtBak: { ad: 'Arkadan bakış: kaburga ve bel çıkıntısı', poz: [0, 1].map(() => iki({ om: -2 })), yon: 'arka', yakin: 'govde', sabit: 1, vurgu: ['sirt', 'bel'] },
  // korse
  korseDur: { ad: 'Korse takılı', poz: [0, 1].map(() => iki({ oa: 14, di: 12 })), yon: 'capraz', yakin: 'govde', sabit: 1, korse: 0.8 },
  korseYat: { ...HAZIR.yatKonum, ad: 'Sırtüstü, gövde orta hatta, korse takılı', korse: 0.8 },
  korseKarin: { ad: 'Korse içinde karnı ön pedden geriye çekme', poz: [iki({ om: 60, di: 75 }), { ...iki({ om: 60, di: 75 }), nf: -55 }], yon: 'yan', yakin: 'govde', korse: 0.35, oyna: 1, sus: ['oa', 'om', 'di'] },
  korseOt: otur('Oturarak korse içinde pedden uzaklaşma', { ...iki({ oa: 14, di: 40 }), gk: 14 }, { ...iki({ oa: 14, di: 40 }), gk: -14 }, { yon: 'arka', yakin: 'govde', korse: 0.35, oyna: 1 }),
  korseYatKay: sirt('Sırtüstü korse içinde pedden uzaklaşma', { ...iki({ oa: 14 }), gk: 14 }, { ...iki({ oa: 14 }), gk: -14 }, { yon: 'on', yakin: 'govde', korse: 0.35, oyna: 1 }),
});
for (const h of Object.values(HAZIR)) if (h.sonra) { h.poz.push(...h.sonra); delete h.sonra; }
// Yakın el görünümünde kol sarkarsa el ayak gibi okunuyor: dirsek 90 derece, ön kol yatay, avuç aşağı. Böylece bilek ve boğumlar görüntü düzleminde bükülür.
for (const h of Object.values(HAZIR)) if (h.yakin === 'el' && h.poz.every((p) => p.di == null)) h.poz = h.poz.map((p) => ({ di: 90, on: 170, ...p }));
// Pasif bilek hareketinin sonu: ön kol yatay, dirsek 90 derece. Yön hastanın en çok eksik yönüdür.
for (const [a, ad, p, q, ek] of [['bilekGeriSon', 'El bileğini pasif ekstansiyonun sonuna götürme', { el: 0 }, { el: 55 }], ['bilekBukSon', 'El bileğini pasif fleksiyonun sonuna götürme', { el: 0 }, { el: -60 }], ['supSon', 'Ön kolu pasif supinasyonun sonuna götürme', { on: 90 }, { on: 10 }, 1], ['proSon', 'Ön kolu pasif pronasyonun sonuna götürme', { on: 90 }, { on: 170 }, 1]])
  HAZIR[a] = { ad, poz: [p, q].map((x) => ({ di: 90, on: 180, ...x })), ...(ek ? { yon: 'on', yakin: 'kol', vurgu: ['onkol'] } : { yon: 'yan', yakin: 'el', vurgu: ['bilek'] }) };
// Metinde kollar göğüste ise modelde de öyle; taraf sormayan konuda (KOAH) adında taraf sözü geçmeyen basamak.
HAZIR.kalkCapraz = { ...HAZIR.kalk, ad: 'Otur-kalk, kollar göğüste çapraz', poz: HAZIR.kalk.poz.map((p) => ({ ...p, ...CAPRAZ })) };
HAZIR.merdivenDuz = { ...HAZIR.merdiven, ad: 'Basamağa çıkma' };
// Oynarken derecesi yazılan eklemler: yalnız hareketin anlattığı eklem. Eşlik eden kol, gövde ve duruş açısı yazılmaz.
// Burada olmayan harekette en az 5 derece değişen eklemler yazılır (js/uc.js). '' : derecenin anlamı olmayan duruş, görev ve ağırlık aktarma.
const YAZ = {
  'kalk kalkCapraz squat adim yuru kosu sicra kolItBacak': 'k d', 'uzat dizkilit': 'd', dizGogus: 'k', otYuruyus: 'k', yuruBas: 'bd', 'germeOtur duvarGerme': 'b',
  'elBas lastikCek otCek otOmuzFleks masaKaydir duvarKaydir': 'om', 'uzan kolIt': 'om di', 'duvarSinav basinc': 'di', tenodez: 'el pa',
  'basKaldir pressUp govdeDik uzanOtur solunumOne solunumMasa otur transfer yuzGogus otOne ayaktaEks ayaktaOne postur': 'gf', yuzustu: 'bf', 'konkavAc konkavAcAlt': 'gy',
  'dixTest dixEpley': 'bd bf', 'zuma semont gufoni gufoniHasta': 'bd', 'yuvarlan yataktanKalk': '', 'boyunYanGer yatBoyunYanGer': 'by',
  'kolBisiklet quadruped kediDeve mentese elUzama oksur yatOksur yatakBasi instabilite yanSolunum yanSolunumAlt yatKurek kurek otKurek otEsDuzen tekerlek parmakBurun parmakDuz tekAyak tandem dikDur boyunIzo': '',
  boyunHepsi: 'bf by bd', 'spurling': 'by', boyunTut: 'bd', rollTest: 'bd', basEgme: 'bf', 'dirsekUzat': 'di', 'mcmurray': 'd', kolAc: 'di el',
  'kolGucu yatKolGucu kolSikma hawkins omuzPasif direncliAcma ikiKolOnde kolBurun kolBirak ortaHatGetir otMiyotom topukUcu kalcaAc90 mfs yerdenAl geriAdim korseKarin korseOt korseYatKay': '',
  'tekTopuk govdeyleUzan akis merdiven merdivenDuz yerdenKalk epleyYat barbeku agirlik': '',
};
for (const [l, y] of Object.entries(YAZ)) for (const a of l.split(' ')) HAZIR[a].yaz = y ? y.split(' ') : [];
for (const h of Object.values(HAZIR)) if (h.sabit) h.yaz = [];
for (const a of ['tekAyak', 'duvarGerme', 'dizOne', 'dizDuvar']) HAZIR[a].vurguTek = 1; // öteki bacak da kımıldar ama çalışan yan etkilenen yandır
// "konu.kart/biçim" ya da "konu.kart"
const KART = {
  'cp.ayakta-program': 'sehpa',
  'cp.secici-ayak': 'cekme', 'cp.ayak-kaldirma': 'cekme', 'cp.ayak-kaldirma-yan': 'cekme', 'cp.baldir-gucu/basamakta': 'topuk', 'cp.baldir-gucu/masa-onunde': 'topuk', 'cp.baldir-gucu': 'itme', 'cp.secici-diz': 'dizac', 'cp.otur-kalk': 'kalk', 'cp.destekli-kalkma/oturarak-diz-acma': 'dizac', 'cp.destekli-kalkma': 'kalk', 'cp.baldir-boyu': 'germe', 'cp.baldir-konum': 'germe', 'cp.diz-geriye-kacma': 'dizkilit', 'cp.hedefe-yurume': 'yuru', 'cp.ortez-ve-yurume': 'yuru', 'cp.denge': 'adim', 'cp.sert-diz/engel': 'adim', 'cp.oyunla-gorev': 'kalk',
  'diz-kireclenme.uzatma': 'uzat', 'diz-kireclenme.kuad': 'slr', 'diz-kireclenme.otur': 'dizac', 'diz-kireclenme.guc-0': 'kalk', 'diz-kireclenme.guc-1': 'kalk', 'diz-kireclenme.guc-2': 'kalk', 'diz-kireclenme.ev': 'kalk', 'diz-kireclenme.ondiz': 'squat', 'diz-kireclenme.baston': 'yuru', 'diz-kireclenme.denge': 'adim',
  'meniskus.uzatma': 'uzat', 'meniskus.kuad': 'slr', 'meniskus.bukme': 'buk', 'meniskus.yuruyus': 'yuru', 'meniskus.yuruyus-aracli': 'yuru', 'meniskus.guc-op': 'squat', 'meniskus.program-dej': 'squat', 'meniskus.program-trav': 'squat', 'meniskus.donus': 'kosu', 'meniskus.donus-ev': 'squat',
  'inme.kalkma': 'kalk', 'inme.cihazla-ayakta': 'kalk', 'inme.baldir-kisa': 'germe', 'inme.dusuk-ayak': 'cekme', 'inme.bacak-gucu-oturarak': 'dizac', 'inme.bacak-gucu-ayakta': 'adim', 'inme.destekli-yurume': 'yuru', 'inme.yurume-hizi': 'yuru', 'inme.denge': 'adim', 'inme.kondisyon': 'yuru',
  'topuk.baldir-germe': 'germe', 'topuk.kuvvet': 'topuk', 'topuk.asil-yukle': 'topuk', 'topuk.spastik': 'germe',
  'kirik-sonrasi.baldir-kuvvet': 'topuk', 'kirik-sonrasi.ayak-bilegi-hareket': 'germe', 'kirik-sonrasi.yurume': 'yuru', 'kirik-sonrasi.yuruyus-hedefi': 'yuru', 'kirik-sonrasi.kalca-kalkma': 'kalk', 'kirik-sonrasi.kalca-yurume': 'yuru', 'kirik-sonrasi.kalca-direnc': 'dizac',
};
for (const [k, x] of [...Object.entries(EK), ['', { hareket: KARTLAR }]]) for (const [a, y] of Object.entries(x.hareket || {})) { if (!HAZIR[y]) throw new Error(`hareket yok: ${k} ${y}`); KART[k ? `${k}.${a}` : a] = y; }
export const HAREKETLER = HAZIR;
// Yalnız duruş (konumlama, atel, dik durma) oynatılmaz: gözle görülür fark yoktur, düğme de çıkmaz.
export const oynar = (h) => !!h && !h.sabit && (h.oyna || !!h.ik) || !!h && !h.sabit && [...new Set(h.poz.flatMap(Object.keys))].some((a) => { const l = h.poz.map((p) => p[a] || 0); return Math.max(...l) - Math.min(...l) >= 4; });
// Hareketi adım sahnesinden çıkmayan bacak muayeneleri. Görünüm ve kas boyaması sahneninkidir, yön gösterir, derece yazmaz.
const DF = [{ b: -20 }, { b: 18 }], PF = [{ b: 5 }, { b: -30 }], DIZ_IT = [{ d: 90, k: 90 }, { d: 20, k: 90 }];
const POZ = {
  'ayak-bilegi.ayak-bakisi': DF, 'ayak-bilegi.thompson': PF, 'ayak-bilegi.topuk-yukseltme': PF,
  'bel.bacak-kuvveti': [{ b: -20, d: 90, k: 90 }, { b: 18, d: 40, k: 90 }], 'cp.distoni': [{ d: 10 }, { d: 70, k: 45 }], 'cp.komut': [{ b: -20, d: 90, k: 90 }, { b: 18, d: 90, k: 90 }],
  'diz-kireclenme.agri-yeri': [{}, { b: 10, d: 35, k: 30 }], 'diz-protezi.ayak-kaldirma': DF, 'meniskus.guc': DIZ_IT, 'omurilik.aciklik': [{}, { b: 12, d: 85, k: 65 }],
  'bel.kalca-ic-donme': [{ d: 90, kd: 0 }, { d: 90, kd: -35 }], 'diz-kireclenme.kalca': [{ d: 90, k: 90, kd: 0 }, { d: 90, k: 90, kd: -30 }], 'cp.uyluk-ayak': [{ d: 90, ti: -15 }, { d: 90, ti: 20 }],
  'on-capraz.uyari': DF, 'on-capraz.kuvvet': DIZ_IT, 'topuk.sinir': DF, 'topuk.thompson': PF, 'topuk.yakalama': DF,
};
// Sahnede yürüme çizilse de adımda yapılan iş soru sormaktır.
const SORU = ['cp.hedef', 'kirik-sonrasi.onceki-yurume', 'kirik-sonrasi.kosu'];
// Sahnesi olmayan muayene adımı: "konu.muayene.adım"
export const adimHareketi = (konu, adim) => HAZIR[KART[`${konu}.muayene.${adim}`]] || null;
// Hastanın bulgusuna göre değişen hareketler. r: karar sonucu.
const OMUZ_YON = { one: ['yatOmuzFleks', 'otOmuzFleks'], yana: ['yatOmuzAbd', 'otOmuzAbd'], dis: ['yatOmuzDis', 'otOmuzDisGer'], ic: ['yatOmuzIc', 'yatOmuzIc'] };
// Kırık hangi kemikteyse çalışan eklem ondan uzakta olmalı. Kemik başka ya da boşsa eklem seçilmez, yalnız destekli duruş gösterilir.
const UZAK = { 'el-bilegi': ['ayakPompa', 'yatKolKonum'], 'ayak-bilegi': ['yatDirsek', 'yukseltKonum'], kalca: ['yatDirsek', 'yukseltKonum'] };
const SEC = {
  'kirik-sonrasi.uzak-eklem': (g, bicim) => (UZAK[g['kirik-sonrasi.girdi.kemik']] || ['yatKonum', 'yatKonum'])[bicim === 'konum' ? 1 : 0],
  'vestibuler.uzun-yatis': (g) => (g['vestibuler.girdi.roll'] === 'ageotropik' ? 'yanKonumAlt' : null),
  'omuz.kismi-kisitli': (g, bicim) => (bicim === 'c' && g['omuz.turetilen.kisitli-yon'] === 'one' ? null : OMUZ_YON[g['omuz.turetilen.kisitli-yon']]?.[bicim === 'c' ? 1 : 0]),
};
export function tedaviHareketi(kart, bicim, r) { const a = String(kart).replace('.kart.', '.'), s = r?.h && SEC[a]?.(r.h.girdiler || {}, bicim); return HAZIR[s || KART[`${a}/${bicim}`] || KART[a]] || null; }
// Muayene adımında modelin yaptığı hareket: başlangıç pozundan sahnenin kendi pozuna (hastanın ölçümüne).
const BAS = { scale: { b: -20, d: 90 }, 'ayak-kaldiran': { b: -25 }, 'baldir-guc': { b: 5 }, 'topuk-yukselt': { b: 5 }, 'diz-kalca-guc': { d: 90 }, 'bacak-gucu': { d: 90 }, 'diz-guc': { d: 90 }, kalkma: { b: 0, d: 0, k: 0 }, 'otur-kalk': { b: 0, d: 0, k: 0 }, comelme: { b: 0, d: 0, k: 0 }, uyarim: { k: 0 }, 'on-uyluk': { k: 0 }, 'duz-bacak': { k: 0 } };
const EL = { b: 'Ayak bileği', d: 'Diz', k: 'Kalça', y: 'Abdüksiyon' };
const YURU_ADIM = /^(yuruyus|salinim|fac|hiz|yurume-hizi|onceki-yurume|hedef|tug|kosu)$/, ORNEK = { b: 8, d: 90, k: 60, y: 30 };
// Dönen: { poz, dongu, yazisiz }. Ölçüm girilmediyse örnek hareket oynar ve derece yazmaz.
export function muayeneHareketi(adim, o, olculdu = true, konu = '') {
  const ad = `${konu}.${adim.id}`, ek = Object.fromEntries(OTEKI.filter((a) => o[a]).map((a) => [a, o[a]])); if (SORU.includes(ad)) return null; if (POZ[ad]) return { poz: POZ[ad].map((p) => ({ ...ek, ...p })), yazisiz: true };
  if (o.hareket) return { poz: o.hareket.poz, yazisiz: true }; if (KALKMA.test(adim.id)) return { poz: kalkis(adim).poz, yazisiz: true }; if (COMEL[ad]) return { poz: [{}, COMEL[ad]], yazisiz: true };
  const s = adim.sahne, olcum = (x) => typeof x === 'string', son = {}, bas = {};
  if (YURU_ADIM.test(adim.id)) { const p = YURUYUS.map((x) => ({ ...x })); if (olculdu && olcum(s.b)) { const n = adim.id === 'salinim' ? 5 : 2; p[n] = { ...p[n], b: o.b, d: o.d }; } return { poz: p, dongu: true, yazisiz: true }; }
  for (const a of ['b', 'd', 'k', 'y']) { const eksik = olcum(s[a]) && /uzatma-eksigi/.test(s[a]); son[a] = olcum(s[a]) && !olculdu ? (eksik ? 5 : ORNEK[a]) : o[a] || 0; bas[a] = !olcum(s[a]) ? son[a] : eksik ? son[a] + 40 : a === 'b' ? -30 : 0; }
  Object.assign(bas, BAS[adim.id]);
  if (['b', 'd', 'k', 'y'].some((a) => Math.abs(bas[a] - son[a]) >= 8)) return { poz: [{ ...ek, ...bas }, { ...ek, ...son }], yazisiz: !olculdu };
  return olculdu ? muayeneHareketi(adim, o, false, konu) : null; // ölçülen açı başlangıca çok yakınsa hareket görünmez: örnek hareket oynar, derece yazmaz
}
// Muayene sahnesinin eksik yarısı: öteki bacak, oturak, duvar, basamak. Sahne yalnız etkilenen bacağın açısını verir.
const KALKMA = /^(kalkma|otur-kalk|bes-kalk|bes-kalkma|kalk-yuru|cas)$/, OTEKI = ['b2', 'd2', 'k2', 'gf', 'om', 'om2'];
// Metin kolları göğüste istiyorsa model de öyle durur.
const kalkis = (adim) => (/göğ(üs|s)/i.test(`${adim.nasil || ''} ${adim.komut || ''}`) ? HAZIR.kalkCapraz : HAZIR.kalk);
// Bakılan yer hastanın sorunlu bölgesine göre değişen adımlar: kırık hangi kemikteyse o gösterilir. Kemik seçilmemişse kaynaktaki sahne kalır.
const EL_DUZ = { di: 90, on: 180, vurguTek: 1 }, EL_SAHNE = { yon: 'yan', yat: 0, yakin: 'el', egim: 0.45, b: 0, d: 0, k: 0, odak: [], vurgu: ['bilek', 'el'] };
const KIRIK_YER = {
  'el-bilegi': { ...EL_SAHNE, ...EL_DUZ, hedef: 'Bilek ve parmak sırtı' },
  kalca: { yon: 'capraz', yakin: 'bacak', odak: [], vurgu: ['kalca', 'uyluk'], vurguTek: 1, hedef: 'Kalça ve uyluk', hedefYer: [[120, 830, 150]] },
  baska: { yon: 'capraz', yakin: 'tum', odak: [], vurgu: [], hedef: 'Kırığın çevresi, iki yan' },
};
const BILEK_YON = { 'geri-bukme': ['bilekGeriSon', 'El bileği ekstansiyonunun sonu'], bukme: ['bilekBukSon', 'El bileği fleksiyonunun sonu'], 'avuc-yukari': ['supSon', 'Supinasyonun sonu'], 'avuc-asagi': ['proSon', 'Pronasyonun sonu'] };
const girdisi = (h, id, taraf) => { const x = h?.girdiler?.[id]; return x && typeof x === 'object' ? x[taraf] ?? x.deger : x; };
function bolgeSahne(ad, h, taraf) {
  const kemik = girdisi(h, 'kirik-sonrasi.girdi.kemik', taraf) || 'baska';
  if (ad === 'kirik-sonrasi.odem') return KIRIK_YER[kemik]; if (ad === 'kirik-sonrasi.crps') return KIRIK_YER[kemik] && { ...KIRIK_YER[kemik], hedef: 'Kırık uzvun derisi, rengi, ısısı ve teri' };
  if (ad === 'kirik-sonrasi.son-his' && kemik === 'el-bilegi') { const [x, hedef] = BILEK_YON[girdisi(h, 'kirik-sonrasi.girdi.en-eksik-yon', taraf)] || BILEK_YON['geri-bukme'], { poz, ad: _, yaz, ...gor } = HAZIR[x]; return { yat: 0, b: 0, d: 0, k: 0, odak: [], ...gor, ...poz.at(-1), vurguTek: 1, hedef, hareket: HAZIR[x] }; }
  return null;
}
const COMEL = { 'on-capraz.comelme': { ...ikiB({ b: 20, d: 60, k: 50 }), gf: 18, ...iki({ om: 50 }) }, 'meniskus.comelme': { b: 20, d: 60, k: 50, d2: 80, k2: 30, gf: 14, ...iki({ om: 45 }) } };
const HEDEF_YER = { 'topuk.arka-baslangic': [[18, 25, 74]], 'topuk.ayak-durusu': [[40, -55, 74], [130, -45, 60]], 'diz-kireclenme.sislik': [[105, 388, 74]], 'dusme.denge-durusu': [[20, 850, 140], [5, 200, 74]] };
export function sahneTam(konu, adim, o, h) {
  const ad = `${konu}.${adim.id}`, s = adim.sahne; if (HEDEF_YER[ad]) o.hedefYer = HEDEF_YER[ad]; const yer = bolgeSahne(ad, h, o.taraf); if (yer) return Object.assign(o, yer, { etiket: [], cizgi: [] }); if (s.yat || s.yuz) return o;
  if (KALKMA.test(adim.id)) return Object.assign(o, kalkis(adim).poz[0], { koltuk: 1, zemin: 1, yakin: 'tum' });
  if (COMEL[ad]) return Object.assign(o, COMEL[ad], { zemin: 1, yakin: 'tum' });
  if (/duvar/.test(adim.id)) return Object.assign(o, HAZIR.dizDuvar.poz[1], { ik: 'iki', duvar: HAZIR.dizDuvar.duvar, yakin: 'tum' });
  if (ad === 'diz-protezi.merdiven') return Object.assign(o, HAZIR.merdiven.poz[1], { ik: 'iki', basamak: HAZIR.merdiven.basamak, yakin: 'tum' });
  if (/sicrama/.test(adim.id)) return Object.assign(o, { d2: 75, k2: 25, zemin: 1 });
  if (s.k === 90) return Object.assign(o, { k2: 90, d2: 90, koltuk: 1 });
  return o;
}
// Muayene adımında 'Hareketi oynat' düğmesi çıkar mı: soru, gözlem ve duruş adımında çıkmaz.
export function adimOynar(konu, a) {
  const mh = adimHareketi(konu, a.id); if (mh) return oynar(mh); if (a.sahne.yok) return false;
  return !!muayeneHareketi(a, Object.fromEntries(['b', 'd', 'k', 'y'].map((x) => [x, Number(a.sahne[x]) || 0])), false, konu);
}
// Hareket ederken eklemin yanında duran derece yazısı: 0'ın altı ve üstü klinik adıyla. Ölçülmeyen yönlerde yazı yok.
const IKI_AD = { om: ['Omuz ekstansiyonu', 'Omuz fleksiyonu'], oa: ['Omuz addüksiyonu', 'Omuz abdüksiyonu'], or: ['Omuz iç rotasyonu', 'Omuz dış rotasyonu'], di: ['Dirsek ekstansiyonu', 'Dirsek fleksiyonu'], el: ['El bileği fleksiyonu', 'El bileği ekstansiyonu'], pa: ['MKF ekstansiyonu', 'MKF fleksiyonu'], pi: ['PIF ekstansiyonu', 'PIF fleksiyonu'], du: ['DIF ekstansiyonu', 'DIF fleksiyonu'], bf: ['Boyun ekstansiyonu', 'Boyun fleksiyonu'], bd: ['Sola rotasyon', 'Sağa rotasyon'], by: ['Sola eğme', 'Sağa eğme'], gf: ['Gövde ekstansiyonu', 'Gövde fleksiyonu'], gy: ['Gövde sola eğme', 'Gövde sağa eğme'], gd: ['Gövde sola dönme', 'Gövde sağa dönme'] };
const AYNA = new Set(['bd', 'by', 'gd', 'gy']); // sol hastada model ayna görüntüsüdür, sağ ve sol yazısı yer değiştirir
export function eklemYazi(a, x, taraf) {
  if (taraf === 'sol' && AYNA.has(a)) x = -x;
  const n = Math.round(x); if (IKI_AD[a]) return `${IKI_AD[a][n < 0 ? 0 : 1]} ${Math.abs(n)}°`; if (!EL[a]) return '';
  return a === 'b' ? (n < 0 ? `Plantar fleksiyon ${-n}°` : `Dorsifleksiyon ${n}°`) : a === 'y' ? `Kalça abdüksiyonu ${n}°` : `${EL[a]} ${n < 0 ? (a === 'd' ? 'hiperekstansiyonu' : 'ekstansiyonu') : 'fleksiyonu'} ${Math.abs(n)}°`;
}
