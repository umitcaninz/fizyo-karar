// Ekrandan açı seçme: açı sorulan her yerde uzuv 3B modelin üstünde tutulup çevrilir, değer kutuya yazılır.
// Kadran modelin kendisinden üretilir: enaz..encok her derece için poz hesaplanır, uzvun ucu ekrana izdüşürülür.
// İşaretler js/iskelet.js geometrisinden ölçülerek seçildi (x öne, y yukarı, z sağa). Yönler anatomiktir (test/aci-model.test.js).
import { EKLEM } from './iskelet.js?v=257684bf2e';
import { eklemYazi } from './hareket.js?v=257684bf2e';

const FARK = (sahne, sifir, arti, eksi = '') => ({ sahne, sifir, arti, eksi, fark: true });

// ---------- girdi -> sahne. Sıra önemlidir, ilk uyan alınır. [desen, sahne ya da fark, taraf: 'oteki' | 'karsi' | 'sag' | 'sol'] ----------
export const ESLEME = [
  // farklar
  [/cp\.girdi\.baldir-germe-farki|germe-farki-baldir/, FARK('ayakDuz', 'Yavaş germe', 'iki germe arasındaki fark')],
  [/germe-farki-omuz/, FARK('omuzDis', 'Yavaş germe', 'iki germe arasındaki fark')],
  [/germe-farki-dirsek/, FARK('dirsek', 'Yavaş germe', 'iki germe arasındaki fark')],
  [/germe-farki-bilek-parmak/, FARK('bilekGeri', 'Yavaş germe', 'iki germe arasındaki fark')],
  [/pas-akt-fark/, FARK('parmakToplam', 'Pasif', 'pasif ile aktif fark')],
  [/rot-fark/, FARK('boyunDon', 'Öbür yan', 'iki yan farkı'), 'sag'],
  [/lat-fark/, FARK('boyunEg', 'Öbür yan', 'iki yan farkı'), 'sag'],
  [/frt-fark/, FARK('boyunDon', 'Öbür yan', 'iki yan farkı'), 'sag'],
  [/etkin-edilgen-fark/, FARK('omuzYana', 'Kendi açtığı', 'elle daha fazla açılan')],
  [/omuz-disa-donus-farki/, FARK('omuzDis', 'Öbür omuz', 'öbür omuzdan eksik')],
  [/diz-bukme-farki/, FARK('dizBukme', 'Öbür diz', 'iki diz farkı')],
  [/pasif-aktif-fark/, FARK('yonAci', 'Aktif açı', 'pasif daha fazla', 'aktif daha fazla')],
  // ayak bileği
  [/basma-ayak|salinim-ayak/, 'ayakAyakta'],
  [/yukari-diz-bukuk|^bukuk-/, 'ayakBukuk'],
  [/yukari-diz-duz|^duz-|^r1-|baldir-hizli|ms\.girdi\.bilek-acisi|ayak-yukari/, 'ayakDuz'],
  // diz ve kalça
  [/basma-diz|salinim-diz/, 'dizAyakta'],
  [/bukme-oteki/, 'dizBukme', 'oteki'],
  [/diz-bukme|girdi\.bukme$|^bukme-\d|cerrah-bukme/, 'dizBukme'],
  [/acilma-oteki/, 'dizEksik', 'oteki'],
  [/diz-uzatma-eksigi|protezi\.girdi\.uzatma-eksigi|^uzatma-\d|^acilma-hasta/, 'dizEksik'],
  [/kalca-uzatma-eksigi/, 'kalcaEksik'],
  [/kalca-yana-acma/, 'kalcaYana'],
  [/bel\.girdi\.kalca-ic-donme/, 'kalcaIcYuzustu'],
  [/kalca-ic-donus/, 'kalcaIcSirtustu'],
  [/uyluk-ayak/, 'uylukAyak'],
  [/duz-bacak-kaldirma|bacak-acikligi-ortalama/, 'bacakKaldir'],
  [/bacak-acikligi-sag/, 'bacakKaldir', 'sag'],
  [/bacak-acikligi-sol/, 'bacakKaldir', 'sol'],
  [/cift-bacak-indirme/, 'bacakIndir'],
  // dirsek
  [/uzatma-karsi/, 'dirsek', 'karsi'],
  [/dirsek-uzatma-kaybi|uzatma-hasta|^dirsek-(yavas|hizli)/, 'dirsek'],
  // omuz
  [/yana-oteki/, 'omuzYanaYat', 'oteki'],
  [/yana-bakilan|edilgen-yana/, 'omuzYanaYat'],
  [/omuz-aktif-acma/, 'omuzYana'],
  [/one-oteki/, 'omuzOneYat', 'oteki'],
  [/one-bakilan|one-kaldirma/, 'omuzOneYat'],
  [/dis-oteki|disa-donus-obur/, 'omuzDis', 'oteki'],
  [/omuz-edilgen-dis-donus|omuz-disa-donus$|disa-donus-etkilenen|^omuz-(yavas|hizli)/, 'omuzDis'],
  [/ic-oteki/, 'omuzIc', 'oteki'],
  [/ic-bakilan/, 'omuzIc'],
  [/^acik-45/, 'omuzDisAcik45'],
  [/^acik-90/, 'omuzDisAcik'],
  // önkol, bilek, parmak
  [/avuc-yukari|aci-yukari/, 'onkolSup'],
  [/avuc-asagi|aci-asagi/, 'onkolPro'],
  [/bilek-bukme|aci-bukme/, 'bilekBuk'],
  [/geri-bukme|aci-geri|bilek-acma|^bilek-parmak-(yavas|hizli)/, 'bilekGeri'],
  [/pasif-aci|germe-ilk|germe-simdi/, 'yonAci'],
  [/pasif-pif|aktif-pif/, 'pif'],
  [/pasif-dif|aktif-dif/, 'dif'],
  [/pif-kayip/, 'pif'],
  [/eks-lag/, 'mkfLag'],
  [/parmak-acma/, 'parmakAc'],
  [/^tam-karsi/, 'parmakToplam', 'karsi'],
  [/^tam-hasta/, 'parmakToplam'],
  // boyun, gövde, omurga
  [/donme-agrili-yan/, 'boyunDon'],
  [/frt-kucuk-yan/, 'boyunDonBuk'],
  [/^frt-sag/, 'boyunDonBuk', 'sag'],
  [/^frt-sol/, 'boyunDonBuk', 'sol'],
  [/^rot-kisa/, 'boyunDonYat'],
  [/^rot-karsi/, 'boyunDonYat', 'karsi'],
  [/^lat-kisa/, 'boyunEgYat'],
  [/^lat-karsi/, 'boyunEgYat', 'karsi'],
  [/one-egilme/, 'govde'],
  [/girdi\.atr/, 'atr'],
];

// ---------- model karşılıkları: poz(değer, yön), görünüm, uzvun ucu, ekleminin merkezi, ipucu ----------
const { ayak, diz, kalca, omuz, dirsek, bilek, parmak, pif, dif, boyun, bel } = EKLEM;
const AYAK = [235, -70, 74], EL = [150, 640, 265], YAN = { yon: 'yan' }, YAT = { yon: 'yan', yat: true }, ON = { yon: 'on' }, YUZ = { yon: 'yan', yuz: true }, UST = { yat: true, yon: 'yan', don: -1.15, egim: 0.45 }, UST_BOYUN = { yat: true, yon: 'yan', don: -0.7, egim: 0.75 }; // UST: sırtüstü, baş ucundan bakış. UST_BOYUN: baş ucundan çapraz, tutamak burnun önünde
const UC = [180, 655, 268]; // parmak ucu
const m = (poz, goru, yakin, uc, kok, ipucu, ek = {}) => ({ poz, goru: { ...goru, yakin }, uc, kok, ipucu, ...ek });
// Adams testi: kollar aşağı sarkar, avuçlar orta hatta birleşik. a: göğüs kafesinin o yandaki yükselmesi (derece). Gövde dönünce eller ortada kalsın diye iki kol ayrı düzeltilir.
const adamsKol = (a) => ({ oa: 90, ...(a >= 0 ? { om: 87 + 1.3 * a, or: Math.max(-95, -45 - 1.6 * a), di: Math.max(0, 17 - 1.4 * a) } : { om: 87 + 1.8 * a, or: -45 - a, di: 17 - 1.6 * a }) }), ikinci = (p) => Object.fromEntries(Object.entries(p).map(([a, x]) => [a + '2', x]));
export const MODEL = {
  ayakAyakta: m((v) => ({ b: v }), YAN, 'alt', AYAK, ayak, 'Ayağı tutup çevir'),
  ayakDuz: m((v) => ({ b: v }), YAT, 'alt', AYAK, ayak, 'Ayağı tutup çevir'),
  ayakBukuk: m((v) => ({ b: v, d: 90, k: 90 }), YAT, 'alt', AYAK, ayak, 'Ayağı tutup çevir'),
  dizAyakta: m((v) => ({ d: v }), YAN, 'bacak', ayak, diz, 'Alt bacağı tutup bük'),
  dizEksik: m((v) => ({ d: v, k: v / 2 }), YAT, 'alt', diz, kalca, 'Dizi tutup kaldır'),
  dizBukme: m((v) => ({ d: v, k: 90 }), YAT, 'bacak', ayak, diz, 'Alt bacağı tutup bük'),
  kalcaEksik: m((v) => ({ k: v, k2: 80, d2: 80 }), { ...YUZ, yatakAlt: 790 }, 'bacak', diz, kalca, 'Uyluğu tutup getir'),
  bacakKaldir: m((v) => ({ k: v }), YAT, 'bacak', ayak, kalca, 'Bacağı tutup kaldır'),
  bacakIndir: m((v) => ({ k: v, k2: v }), YAT, 'bacak', ayak, kalca, 'Bacakları tutup indir'),
  kalcaYana: m((v) => ({ y: v }), { ...YAT, yon: 'on' }, 'bacak', ayak, kalca, 'Bacağı tutup yana aç'),
  dirsek: m((v) => ({ di: v }), YAN, 'kol', bilek, dirsek, 'Ön kolu tutup bük'),
  omuzYana: m((v) => ({ oa: v }), ON, 'ust', bilek, omuz, 'Kolu tutup yana kaldır'),
  omuzYanaYat: m((v) => ({ oa: v }), { ...YAT, yon: 'on' }, 'ust', bilek, omuz, 'Kolu tutup yana aç'),
  omuzOneYat: m((v) => ({ om: v }), YAT, 'ust', bilek, omuz, 'Kolu tutup öne kaldır'),
  omuzOne: m((v) => ({ om: v }), YAN, 'ust', bilek, omuz, 'Kolu tutup öne kaldır'),
  omuzDis: m((v) => ({ di: 90, or: v }), UST, 'ust', bilek, dirsek, 'Ön kolu tutup dışa çevir'),
  omuzIc: m((v) => ({ oa: 85, di: 90, or: -v }), YAT, 'ust', bilek, dirsek, 'Ön kolu tutup içe çevir'),
  omuzDisAcik: m((v) => ({ oa: 90, di: 90, or: v }), YAT, 'ust', bilek, dirsek, 'Ön kolu tutup çevir'),
  omuzDisAcik45: m((v) => ({ oa: 45, di: 90, or: v }), { ...YAT, don: -0.7, egim: 0.25 }, 'ust', bilek, dirsek, 'Ön kolu tutup çevir'),
  kalcaIcYuzustu: m((v) => ({ d: 90, kd: -v }), { ...YUZ, don: -1.3, egim: 0.35 }, 'bacak', ayak, diz, 'Alt bacağı tutup dışa devir'),
  kalcaIcSirtustu: m((v) => ({ k: 90, d: 90, kd: -v }), { ...YAT, yon: 'on' }, 'bacak', ayak, diz, 'Alt bacağı tutup dışa çevir'),
  pif: m((v) => ({ di: 90, on: 180, pa: 45, pi: v }), YAN, 'el', UC, pif, 'Parmak ucunu tutup götür'),
  dif: m((v) => ({ di: 90, on: 180, du: v }), YAN, 'el', UC, dif, 'Parmak ucunu tutup götür'),
  parmakToplam: m((v) => ({ di: 90, on: 180, pa: v * 85 / 260, pi: v * 105 / 260, du: v * 70 / 260 }), YAN, 'el', UC, parmak, 'Parmak ucunu tutup kapat'),
  onkolSup: m((v) => ({ di: 90, on: 90 - v }), ON, 'kol', [140, 750, 322], [124, 750, 264], 'Başparmağı tutup çevir', { buyut: 2.4 }),
  onkolPro: m((v) => ({ di: 90, on: 90 + v }), ON, 'kol', [140, 750, 322], [124, 750, 264], 'Başparmağı tutup çevir', { buyut: 2.4 }),
  bilekBuk: m((v) => ({ di: 90, on: 180, el: -v }), YAN, 'el', EL, bilek, 'Eli tutup bük'),
  bilekGeri: m((v) => ({ di: 90, on: 180, el: v }), YAN, 'el', EL, bilek, 'Eli tutup kaldır'),
  mkfLag: m((v) => ({ di: 90, on: 180, pa: v }), YAN, 'el', EL, parmak, 'Parmakları tutup götür'),
  parmakAc: m((v) => ({ di: 90, on: 180, pa: -v }), YAN, 'el', EL, parmak, 'Parmakları tutup kaldır'),
  boyunDon: m((v, y) => ({ bd: v * y }), { yon: 'on', egim: 0.55 }, 'boyun', [200, 1540, 0], [0, 1540, 0], 'Başı tutup çevir', { eksen: true }),
  boyunEg: m((v, y) => ({ by: v * y }), ON, 'boyun', [40, 1660, 0], boyun, 'Başı tutup eğ', { eksen: true }),
  // Sırtüstü ölçülenler: dönme baş ucundan, eğme yukarıdan görünür. Buk: fleksiyon-rotasyon testi, boyun tam bükülü.
  boyunDonBuk: m((v, y) => ({ bf: 45, bd: v * y }), UST_BOYUN, 'boyun', [320, 1540, 0], [0, 1540, 0], 'Başı tutup çevir', { eksen: true }),
  boyunDonYat: m((v, y) => ({ bd: v * y }), UST_BOYUN, 'boyun', [320, 1540, 0], [0, 1540, 0], 'Başı tutup çevir', { eksen: true }),
  boyunEgYat: m((v, y) => ({ by: v * y }), { ...ON, yat: true }, 'boyun', [40, 1660, 0], boyun, 'Başı tutup eğ', { eksen: true }),
  uylukAyak: m((v) => ({ d: 90, ti: v }), { ...YUZ, yon: 'arka' }, 'bacak', AYAK, ayak, 'Ayak ucunu tutup çevir'),
  atr: m((v, y) => ({ gf: 85, bf: 20, ...adamsKol(v * y), ...ikinci(adamsKol(-v * y)), gd: v * y }), { yon: 'on', egim: 0.35 }, 'ust', [0, 1250, 165], [0, 1250, 0], 'Sırtın yükselen yanını tutup kaldır', { eksen: true, ayna: true, buyut: 1.7 }),
  govde: m((v) => ({ gf: v }), YAN, 'tum', [95, 1640, 0], bel, 'Gövdeyi tutup öne eğ', { eksen: true }),
};
const YONU = { 'geri-bukme': 'bilekGeri', bukme: 'bilekBuk', 'avuc-yukari': 'onkolSup', 'avuc-asagi': 'onkolPro' };
// Sorunun modeldeki karşılığı. Farklar hesaplanır, Cobb filmden okunur: ikisi de null, yalnız kutu. yonu: 'en çok eksik yön' sorularında hangi hareket olduğu.
export function sahneBul(id, taraf = 'sag', yonu) {
  const e = ESLEME.find(([d]) => d.test(id)); if (!e) return null;
  const [, ad0, t] = e, ad = ad0 === 'yonAci' ? YONU[yonu] : ad0; if (typeof ad === 'object' || !MODEL[ad]) return null;
  const yan = t === 'sag' || t === 'sol' ? t : t ? (taraf === 'sol' ? 'sag' : 'sol') : taraf, md = MODEL[ad], isaret = md.eksen && yan === 'sol' ? -1 : 1;
  return { ...md, ...(md.ayna && yan === 'sol' ? { uc: [md.uc[0], md.uc[1], -md.uc[2]] } : {}), ad, yan, poz: (v) => md.poz(v, isaret), taraf: md.eksen ? 'sag' : yan };
}
// 'Hareketi oynat': kutuda değer varsa hareket ölçülen açıda biter. Eksik ölçülen eklem önce bükülür, sonra kaldığı yere açılır (sayı: ne kadar bükükten başlar).
const ACILAN = { dizEksik: 45, kalcaEksik: 35, dirsek: 70, mkfLag: 50, bacakIndir: 60 }, KAYIP = /kayip/;
const TERS = { omuzDis: 40, omuzIc: 40, omuzDisAcik: 40, omuzDisAcik45: 40, bilekGeri: 40, bilekBuk: 40, onkolSup: 40, onkolPro: 40, boyunDon: 40, boyunDonBuk: 40, boyunDonYat: 40, boyunEg: 20, boyunEgYat: 20, kalcaIcYuzustu: 25, kalcaIcSirtustu: 25, uylukAyak: 20 }; // ölçüm sıfıra yakınsa öteki yönden başlar
const ORNEK = { dizEksik: 5, kalcaEksik: 5, dirsek: 5, mkfLag: 5, parmakAc: 15 };
// Derece yazısı: [pozdaki harf, yazı]. Burada yoksa js/hareket.js eklemYazi.
const ONKOL = ['on', (x) => `${x > 90 ? 'Pronasyon' : 'Supinasyon'} ${Math.round(Math.abs(90 - x))}°`], IC_KALCA = ['kd', (x) => `Kalça ${x > 0 ? 'dış' : 'iç'} rotasyonu ${Math.round(Math.abs(x))}°`];
const YAZISI = {
  dizEksik: ['d', (x) => `Diz ekstansiyon kısıtlılığı ${Math.round(x)}°`], kalcaEksik: ['k', (x) => `Kalça ekstansiyon kısıtlılığı ${Math.round(x)}°`], onkolSup: ONKOL, onkolPro: ONKOL, kalcaIcYuzustu: IC_KALCA, kalcaIcSirtustu: IC_KALCA,
  mkfLag: ['pa', (x) => `MKF ekstansiyon kaybı ${Math.round(x)}°`], parmakToplam: ['pa', (x) => `Toplam ${Math.round(x * 260 / 85)}°`], uylukAyak: ['ti', (x) => `Uyluk ile ayak açısı ${Math.round(x)}°`], atr: ['gd', (x) => `ATR ${Math.round(Math.abs(x))}°`],
};
// b: { s: sahneBul sonucu, v: kutudaki değer, bos, enaz, encok, id }. Dönen: { bas, son } derece, pozlar ve yazı. bos: örnek hareket, derece yazmaz.
export function olculenOynatma({ s, v, bos, enaz, encok, id = '' }) {
  const son = bos ? ORNEK[s.ad] ?? Math.round(Math.min(encok, 100) / 2) : v, ac = KAYIP.test(id) && s.ad === 'pif' ? 50 : ACILAN[s.ad];
  const bas = ac ? son + ac : Math.abs(son) < 8 && TERS[s.ad] ? -TERS[s.ad] : 0, p = [s.poz(bas), s.poz(son)];
  if (s.ad === 'atr') p[0] = { ...s.poz(0), gf: 5, bf: 0 }; // Adams testi: ayakta, avuçlar birleşik; öne eğilir, ölçülen dönmede durur
  const degisen = Object.keys(p[1]).filter((a) => !a.endsWith('2')).sort((a, b) => Math.abs(p[1][b] - p[0][b]) - Math.abs(p[1][a] - p[0][a])), [harf, yaz] = YAZISI[s.ad] || [degisen[0], null];
  return { bas, son, poz: p, harf, yazi: bos ? null : (a, x, t) => (yaz && (!ac || Math.abs(x - p[1][harf]) < 0.5) ? yaz(x) : eklemYazi(a, x, t)) }; // yolda eklemin açısı, sonda ölçülen kısıtlılık
}
export const sinirla = (v, enaz, encok) => Math.max(enaz, Math.min(encok, Math.round(v))) || 0; // || 0: eksi sıfır yazılmasın
// Fareye en yakın derece; önceki değere yakın olan hafifçe kayrılır, kapalı yolda sıçramasın.
export const enYakin = (yol, x, y, onceki) => yol.reduce((s, [d, px, py]) => { const u = Math.hypot(px - x, py - y) + Math.abs(d - onceki) * 0.15; return u < s[0] ? [u, d] : s; }, [Infinity, onceki])[1];

// ---------- sayfa ----------
function baglan() {
  const css = document.createElement('style');
  css.textContent = `.acikadran{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;overflow:hidden;outline:0;user-select:none}.acikadran .tut{pointer-events:all;cursor:grab;touch-action:none}.acikadran .kol{pointer-events:stroke;stroke:transparent;stroke-width:46;stroke-linecap:round}
.acikadran .yol{fill:none;stroke:#430b22;stroke-width:3;stroke-dasharray:1 7;stroke-linecap:round}.acikadran .cent{fill:#fff;stroke:#430b22;stroke-width:2.5}.acikadran .sifirc{stroke:#1b5a86}
.acikadran text{paint-order:stroke;stroke:#fff;stroke-width:5px;fill:#430b22;text-anchor:middle;font-weight:600;font-size:15px}.acikadran .sifirt{fill:#1b5a86}.acikadran .deger{font-size:34px;font-weight:700}.acikadran .ipucu{font-size:17px}
.acikadran .tutamac{fill:#430b22;stroke:#fff;stroke-width:3}.acikadran:focus-visible .tutamac{stroke:#1b5a86;stroke-width:5}
.sahne.yazili.aci-model{display:flex;flex-direction:column;padding:14px 24px 76px;gap:.4rem}.sahne.yazili.aci-model .tirnak{font-size:1.5rem}.aciuc{position:relative;flex:1;min-height:240px;margin:0 -24px}
.olcum .gir.aci-etkin{box-shadow:inset 4px 0 0 var(--bordo);padding-left:12px}`;
  document.head.append(css);

  let secili = null, gizli = false, sur = null, ogrendi = false, sahne = null, svg = null, bizim = null, simdi = null, son = '', bekliyor = false, kuruluyor = false;
  const $ = (q, k = document) => k.querySelector(q);
  const tara = (g) => sahneBul(g.dataset.g, g.dataset.yan || 'sag', g.dataset.yonu);
  const girler = () => [...document.querySelectorAll('.muayene .olcum .gir[data-g]')].filter((g) => $('input[type=number]', g));
  const etkin = () => { const l = girler(); return l.find((g) => g.dataset.g === secili) || l.find((g) => tara(g) && $('input[type=number]', g).value === '') || l.find(tara); };
  const bilgi = () => {
    const g = etkin(), s = g && tara(g); if (!s) return null;
    const i = $('input[type=number]', g), enaz = Number(i.min), encok = Number(i.max); if (i.min === '' || i.max === '' || !(encok > enaz)) return null;
    const ham = i.value === '' ? NaN : Number(i.value), bos = !Number.isFinite(ham);
    return { g, i, s, enaz, encok, bos, v: sinirla(bos ? 0 : ham, enaz, encok) };
  };
  const secenek = (b) => {
    const s = b.s, tam = (v) => sahne.tam(s.poz(v)), o = { ...s.goru, ...s.poz(b.v), taraf: s.taraf, etiket: [], cizgi: [], aninda: true };
    o.sinir = [sinirla(0, b.enaz, b.encok), b.enaz, b.encok, Math.round((b.enaz + b.encok) / 2)].map(tam); return o;
  };
  // Uzvun ucunun ve eklemin ekrandaki yeri
  const P = (b, v, q = b.s.uc) => {
    const p = sahne.tam(b.s.poz(v)), u = sahne.ekran(sahne.yer(q, 1, p)), k = q === b.s.uc && b.s.buyut; if (!k) return u;
    const c = sahne.ekran(sahne.yer(b.s.kok, 1, p)); return [c[0] + (u[0] - c[0]) * k, c[1] + (u[1] - c[1]) * k]; // ucu eksene yakın açılarda kadran büyütülür
  };
  function kadran() {
    const b = simdi && bilgi(); if (gizli || !b || !sahne?.w || !sahne.parca.length) { if (svg) svg.style.display = 'none'; return; }
    if (!svg || svg.parentNode !== sahne.kutu) { svg?.remove(); svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'acikadran'); svg.setAttribute('tabindex', '0'); svg.setAttribute('role', 'slider'); sahne.kutu.append(svg); }
    svg.style.display = ''; const W = sahne.w, H = sahne.h; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('aria-label', b.s.ipucu); svg.setAttribute('aria-valuemin', b.enaz); svg.setAttribute('aria-valuemax', b.encok); svg.setAttribute('aria-valuenow', b.v);
    const yol = []; for (let d = b.enaz; d <= b.encok; d++) yol.push([d, ...P(b, d)]);
    svg.yol = yol; svg.piv = P(b, b.v, b.s.kok); svg.uc = P(b, b.v);
    const ic = (x, a, z) => Math.max(a, Math.min(z, x)), dis = ([x, y], r) => { const dx = x - svg.piv[0], dy = y - svg.piv[1], l = Math.hypot(dx, dy) || 1; return [ic(x + dx / l * r, 34, W - 34), ic(y + dy / l * r, 30, H - 14)]; };
    let k = `<polyline class="yol" points="${yol.map(([, x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}"/>`;
    const [ux, uy] = svg.uc, [tx, ty] = dis(svg.uc, 46);
    for (const d of [...new Set([b.enaz, sinirla(0, b.enaz, b.encok), b.encok])]) { const [, x, y] = yol[d - b.enaz], [a, c] = dis([x, y], 20); k += `<circle class="cent${d ? '' : ' sifirc'}" cx="${x}" cy="${y}" r="5"/>`; if (Math.hypot(a - tx, c - ty) > 48 && Math.hypot(x - ux, y - uy) > 34) k += `<text class="${d ? '' : 'sifirt'}" x="${a}" y="${c + 5}">${d}°</text>`; }
    k += `<line class="tut kol" x1="${svg.piv[0]}" y1="${svg.piv[1]}" x2="${ux}" y2="${uy}"/><circle class="tut tutamac" cx="${ux}" cy="${uy}" r="15"/><text class="deger" x="${tx}" y="${ty + 10}">${b.bos ? '?' : b.v + '°'}</text>`;
    if (!ogrendi) { const ust = [[ux, uy], [tx, ty], ...yol.filter(([d]) => !d || d === b.enaz || d === b.encok).map(([, x, y]) => [x, y])].some(([x, y]) => Math.abs(x - W / 2) < 170 && y > H - 62); k += `<text class="ipucu" x="${W / 2}" y="${ust ? 24 : H - 14}">${b.s.ipucu}</text>`; } // ipucu sabit yerde: tutamacın üstüne binmez
    svg.innerHTML = k;
  }
  const bagla = (sh) => {
    sahne = sh; if (sh.acibagli) return; sh.acibagli = true;
    sh.cizildi = () => { if (sh === sahne) kadran(); };
    // app.js'in her goster çağrısında (yazma, kart, oynatma sonu) etkin sorunun pozu gösterilir
    sh.donustur = (o) => { if (!o.aninda) sh.appO = o; if (sh !== sahne) return null; gizli = false; const b = bilgi(); simdi = b && secenek(b); return simdi; };
    // Ayak bileği ve yürüyüş sahnesi zaten hastanın ölçümüne oynar (js/hareket.js muayeneHareketi). Kutu boşsa adımın kendi hareketi oynar;
    // adımda birden çok yön soruluyorsa etkin sorunun yönü örnek olarak, derecesiz gösterilir.
    sh.oynatDonustur = (o, poz, ek) => {
      const b = sh === sahne && bilgi(); if (!b || /^(ayak|dizAyakta)/.test(b.s.ad)) return null;
      if (b.bos && new Set(girler().map(tara).filter(Boolean).map((s) => s.ad)).size < 2 && !b.g.dataset.yonu) return null;
      const h = olculenOynatma({ ...b, id: b.g.dataset.g }), g = secenek(b), bitince = () => { const q = bilgi(); gizli = false; if (sh === sahne && q) sh.goster(secenek(q)).catch(console.error); };
      return [{ ...g, aninda: false, sinir: [...g.sinir, ...h.poz.map((p) => sh.tam(p, g))], yaz: [h.harf] }, h.poz, { ...ek, dongu: false, tur: 2, yazi: h.yazi, bitince: b.bos ? ek.bitince : bitince }];
    };
  };
  async function ciz() {
    const kutu = $('.muayene #sahne'); if (bizim && !bizim.kutu.isConnected) { bizim.kapat(); bizim = null; }
    if (!kutu) { sahne = null; simdi = null; son = ''; return; }
    const l = girler(), g = etkin(), aktif = g && tara(g) ? g : null;
    for (const q of l) q.classList.toggle('aci-etkin', q === aktif && l.filter(tara).length > 1);
    if (gizli) return;
    let sh = kutu.sahne || (bizim?.kutu.parentNode === kutu ? bizim : null);
    if (!sh) {
      if (!aktif || kuruluyor) return; kuruluyor = true; // modeli olmayan yazılı adım: kendi sahnemiz
      const { Sahne } = await import('./uc.js'); kuruluyor = false; if (!kutu.isConnected) return;
      const ic = document.createElement('div'); ic.className = 'aciuc'; kutu.classList.add('aci-model'); kutu.querySelector('.dikkat')?.before(ic); if (!ic.parentNode) kutu.append(ic);
      sh = bizim = new Sahne(ic);
    }
    bagla(sh); const b = bilgi(), anahtar = b ? `${b.g.dataset.g}|${b.s.yan}|${b.v}` : '';
    if (anahtar === son && sh.kutu.acison === anahtar) return kadran();
    son = anahtar; sh.kutu.acison = anahtar;
    if (b) sh.goster(secenek(b)).catch(console.error);
    else { simdi = null; kadran(); if (sh.appO) sh.goster(sh.appO).catch(console.error); }
  }
  const planla = () => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(() => { bekliyor = false; ciz(); }); } };

  // Kutuya elle yazılmış gibi: app.js'in input dinleyicisi kaydeder, bandı ve kartı günceller.
  function koy(v) {
    const b = bilgi(); if (!b) return; const n = sinirla(v, b.enaz, b.encok); if (!b.bos && Number(b.i.value) === n) return;
    b.i.value = String(n); b.i.dispatchEvent(new Event('input', { bubbles: true })); gizli = false; ciz();
  }
  const bitir = () => bilgi()?.i.dispatchEvent(new Event('change', { bubbles: true }));
  const yeri = (e) => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * sahne.w, (e.clientY - r.top) / r.height * sahne.h]; };
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest?.('.acikadran .tut') || e.button) return; e.preventDefault(); svg.focus({ preventScroll: true });
    const [x, y] = yeri(e), [px, py] = svg.piv, r = Math.hypot(svg.uc[0] - px, svg.uc[1] - py), r0 = Math.hypot(x - px, y - py);
    sur = { olcek: e.target.classList.contains('kol') && r0 > 20 ? r / r0 : 1 };
  });
  document.addEventListener('pointermove', (e) => {
    if (!sur) return; if (!(e.buttons & 1)) { sur = null; return; }
    const b = bilgi(); if (!b || !svg.yol) return; const [x, y] = yeri(e), [px, py] = svg.piv; ogrendi = true;
    koy(enYakin(svg.yol, px + (x - px) * sur.olcek, py + (y - py) * sur.olcek, b.v));
  });
  const birak = () => { if (!sur) return; sur = null; bitir(); };
  document.addEventListener('pointerup', birak); document.addEventListener('pointercancel', birak);
  const TUS = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 };
  document.addEventListener('keydown', (e) => { if (!e.target.closest?.('.acikadran') || !(e.key in TUS)) return; e.preventDefault(); ogrendi = true; koy(bilgi().v + TUS[e.key]); });
  document.addEventListener('keyup', (e) => { if (e.target.closest?.('.acikadran') && e.key in TUS) bitir(); });
  // Sağdaki soruya tıklayınca (ya da kutuya odaklanınca) o ekleme geçilir.
  const sec = (e) => { const g = e.target.closest?.('.muayene .olcum .gir[data-g]'); if (g && $('input[type=number]', g)) { secili = g.dataset.g; gizli = false; planla(); } };
  document.addEventListener('click', (e) => { if (e.target.closest?.('[data-is=oynat]')) { gizli = true; son = ''; kadran(); } else sec(e); }, true);
  document.addEventListener('focusin', sec); document.addEventListener('input', sec);
  // Sahne içindeki değişiklikler (yazılar, düğme adı, kadran) yeniden çizdirmez. rAF: döngü olsa bile sayfa kilitlenmez.
  new MutationObserver((l) => { if (!l.every((q) => q.target instanceof SVGElement || q.target.closest?.('.sahne'))) planla(); }).observe(document.body, { childList: true, subtree: true });
  addEventListener('hashchange', () => { secili = null; gizli = false; son = ''; planla(); });
  planla();
}
if (typeof document !== 'undefined') baglan();
