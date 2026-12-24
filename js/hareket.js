// 3B modelin oynattığı hareketler. Poz: b ayak bileği (dorsifleksiyon artı), d diz fleksiyonu, k kalça fleksiyonu, y abdüksiyon.
// Tedavi hareketleri yönü gösterir, açı hedefi ya da doz değildir. Fizyoterapist onayı bekler.
import EK from './konu-ek.mjs?v=4f1a2bbb99';
const OTUR = { b: 10, d: 90, k: 90 }, AYAKTA = { b: 0, d: 0, k: 0 };
export const YURUYUS = [{ k: 28, d: 3, b: 0 }, { k: 22, d: 14, b: -6 }, { k: 8, d: 6, b: 5 }, { k: -10, d: 5, b: 11 }, { k: -4, d: 34, b: -14 }, { k: 20, d: 58, b: -4 }, { k: 30, d: 28, b: 0 }];
const HAZIR = {
  kalk: { ad: 'Otur-kalk', poz: [OTUR, AYAKTA], yon: 'yan' }, topuk: { ad: 'Heel raise: plantar fleksiyon', poz: [{ ...AYAKTA, b: 5 }, { ...AYAKTA, b: -25 }], yon: 'yan' },
  itme: { ad: 'Dirence karşı plantar fleksiyon', poz: [{ ...AYAKTA, b: 5 }, { ...AYAKTA, b: -25 }], yon: 'yan', yat: 1, yakin: 'alt' }, cekme: { ad: 'Aktif dorsifleksiyon', poz: [{ ...OTUR, b: -20 }, { ...OTUR, b: 10 }], yon: 'yan', yakin: 'alt90' },
  germe: { ad: 'Pasif dorsifleksiyon: germe', poz: [{ ...AYAKTA, b: -15 }, { ...AYAKTA, b: 5 }], yon: 'yan', yat: 1, yakin: 'alt' }, dizac: { ad: 'Oturarak diz ekstansiyonu', poz: [{ b: 0, d: 90, k: 90 }, { b: 0, d: 5, k: 90 }], yon: 'yan' },
  slr: { ad: 'Diz ekstansiyonda, bacağı kaldırma (SLR)', poz: [{ b: 0, d: 0, k: 0 }, { b: 0, d: 0, k: 35 }], yon: 'yan', yat: 1 }, uzat: { ad: 'Diz ekstansiyonu', poz: [{ b: 0, d: 20, k: 10 }, AYAKTA], yon: 'yan', yat: 1 },
  buk: { ad: 'Topuk kaydırma: diz fleksiyonu', poz: [AYAKTA, { b: 0, d: 80, k: 45 }], yon: 'yan', yat: 1 }, squat: { ad: 'Squat', poz: [AYAKTA, { b: 20, d: 60, k: 55 }], yon: 'yan' }, adim: { ad: 'Kalça ve diz fleksiyonuyla adım alma', poz: [AYAKTA, { b: 5, d: 65, k: 55 }], yon: 'yan' },
  yuru: { ad: 'Yürüyüş döngüsü', poz: YURUYUS, yon: 'yan', dongu: 1 }, dizkilit: { ad: 'Dizi geriye kaçırmadan ekstansiyon', poz: [{ b: 5, d: 20, k: 10 }, { b: 0, d: 2, k: 0 }], yon: 'yan' }, sehpa: { ad: 'Ayakta, kalça abdüksiyonu', poz: [{ ...AYAKTA, y: 0 }, { ...AYAKTA, y: 25 }], yon: 'on' }, abd: { ad: 'Kalça abdüksiyonu', poz: [{ ...AYAKTA, y: 0 }, { ...AYAKTA, y: 25 }], yon: 'on' },
};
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
for (const [k, x] of Object.entries(EK)) for (const [a, y] of Object.entries(x.hareket || {})) { if (!HAZIR[y]) throw new Error(`hareket yok: ${k} ${y}`); KART[`${k}.${a}`] = y; }
export function tedaviHareketi(kart, bicim) { const a = String(kart).replace('.kart.', '.'); return HAZIR[KART[`${a}/${bicim}`] || KART[a]] || null; }
// Muayene adımında modelin yaptığı hareket: başlangıç pozundan sahnenin kendi pozuna (hastanın ölçümüne).
const BAS = { scale: { b: -20, d: 90 }, 'ayak-kaldiran': { b: -25 }, 'baldir-guc': { b: 5 }, 'topuk-yukselt': { b: 5 }, 'diz-kalca-guc': { d: 90 }, 'bacak-gucu': { d: 90 }, 'diz-guc': { d: 90 }, kalkma: { b: 0, d: 0, k: 0 }, 'otur-kalk': { b: 0, d: 0, k: 0 }, comelme: { b: 0, d: 0, k: 0 }, uyarim: { k: 0 }, 'on-uyluk': { k: 0 }, 'duz-bacak': { k: 0 } };
const EL = { b: 'Ayak bileği', d: 'Diz', k: 'Kalça', y: 'Abdüksiyon' };
const YURU_ADIM = /^(yuruyus|salinim|fac|hiz|yurume-hizi|onceki-yurume|hedef|tug|kosu)$/, ORNEK = { b: 8, d: 90, k: 60, y: 30 };
// Dönen: { poz, dongu, yazisiz }. Ölçüm girilmediyse örnek hareket oynar ve derece yazmaz.
export function muayeneHareketi(adim, o, olculdu = true) {
  const s = adim.sahne, olcum = (x) => typeof x === 'string', son = {}, bas = {};
  if (YURU_ADIM.test(adim.id)) { const p = YURUYUS.map((x) => ({ ...x })); if (olculdu && olcum(s.b)) { const n = adim.id === 'salinim' ? 5 : 2; p[n] = { ...p[n], b: o.b, d: o.d }; } return { poz: p, dongu: true, yazisiz: true }; }
  for (const a of ['b', 'd', 'k', 'y']) { const eksik = olcum(s[a]) && /uzatma-eksigi/.test(s[a]); son[a] = olcum(s[a]) && !olculdu ? (eksik ? 5 : ORNEK[a]) : o[a] || 0; bas[a] = !olcum(s[a]) ? son[a] : eksik ? son[a] + 40 : a === 'b' ? -30 : 0; }
  Object.assign(bas, BAS[adim.id]);
  return ['b', 'd', 'k', 'y'].some((a) => Math.abs(bas[a] - son[a]) > 1) ? { poz: [bas, son], yazisiz: !olculdu } : null;
}
// Hareket ederken eklemin yanında duran derece yazısı: 0'ın altı ve üstü klinik adıyla
export function eklemYazi(a, x) { const n = Math.round(x); return a === 'b' ? (n < 0 ? `Plantar fleksiyon ${-n}°` : `Dorsifleksiyon ${n}°`) : a === 'y' ? `Kalça abdüksiyonu ${n}°` : `${EL[a]} ${n < 0 ? (a === 'd' ? 'hiperekstansiyonu' : 'ekstansiyonu') : 'fleksiyonu'} ${Math.abs(n)}°`; }
