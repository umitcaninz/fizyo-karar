// Vaka pratiğinin 3B sahnesi: hangi ölçümler, hangi sırayla gösterilir.
// Ölçü kararı veren bulgudur. Modelde hareketi olmayan ölçümde (ağrı yeri, tonus, soru) model o ölçümün bölgesini boyar.
import { durum } from './karar.js?v=7bbdb675c3';
import { nesne } from './hasta.js?v=7bbdb675c3';
import { acan } from './pratik.js?v=7bbdb675c3';

// Bölgenin duruşu ve kadrajı. vurgu adları js/uc.js içindeki VURGU listesindendir.
const S = { siki: true };
export const BOLGE_GORUNUM = {
  boyun: { ...S, yakin: 'boyun', don: 0.5, vurgu: ['boyun'] }, bas: { ...S, yakin: 'boyun', yon: 'on' }, omuz: { ...S, yakin: 'boyun', don: 0.2, vurgu: ['omuz'] },
  dirsek: { ...S, yakin: 'kol', don: 0.25, vurgu: ['dirsek'] }, kol: { ...S, yakin: 'kol', don: 0.25, vurgu: ['dirsek', 'onkol', 'bilek'] }, bilek: { ...S, yakin: 'el', vurgu: ['bilek'] }, el: { ...S, yakin: 'el', yon: 'capraz', vurgu: ['el'] },
  gogus: { ...S, yakin: 'govde', yon: 'on', vurgu: ['gogus'] }, sirt: { ...S, yakin: 'govde', yon: 'arka', vurgu: ['sirt'] }, bel: { ...S, yakin: 'govde', yon: 'arka', vurgu: ['bel'] },
  kalca: { ...S, yakin: 'bacak', don: 0.3, vurgu: ['kalca'] }, diz: { ...S, yakin: 'bacak', don: 0.3, vurgu: ['diz'] }, ayak: { ...S, yakin: 'alt', don: 0.4, vurgu: ['ayak'] }, beden: { ...S, yakin: 'tum', yon: 'capraz' },
};
// Konunun kendi bölgesi: adımın özel bölgesi yazılı değilse bu gösterilir
export const KONU_BOLGE = {
  'ayak-bilegi': 'ayak', bel: 'bel', boyun: 'boyun', cp: 'beden', dirsek: 'dirsek', 'diz-kireclenme': 'diz', 'diz-protezi': 'diz', dusme: 'beden', 'el-tendon': 'el', fibromiyalji: 'beden', inme: 'beden', 'karpal-tunel': 'bilek',
  'kirik-sonrasi': 'beden', koah: 'gogus', meniskus: 'diz', ms: 'beden', omurilik: 'beden', omuz: 'omuz', 'on-capraz': 'diz', parkinson: 'beden', skolyoz: 'sirt', topuk: 'ayak', tortikolis: 'boyun', vestibuler: 'bas',
};
// Bölgesi konununkinden ayrı olan adımlar. Modelde kendi hareketi olan da yazılır: ağrılı omuzda el açma hareketi listeye girmesin.
export const ADIM_BOLGE = {
  boyun: { 'kol-kuvveti': 'kol', 'kol-duyu': 'kol', 'kol-sikma': 'kol' }, dirsek: { boyun: 'boyun', 'onkol-cilt': 'kol' },
  'diz-kireclenme': { komut: 'beden', bel: 'bel', 'boy-kilo': 'beden' }, 'diz-protezi': { dusme: 'beden', hedef: 'beden' }, fibromiyalji: { gogus: 'gogus' },
  inme: { eller: 'el', 'obur-kol': 'kol', 'omuz-oyku': 'omuz', 'el-sislik': 'el', 'omuz-agrisi': 'omuz', 'omuz-tonusu': 'omuz', 'omuz-boslugu': 'omuz', 'omuz-hiz': 'omuz', 'omuz-aciklik': 'omuz', 'kol-hiz': 'kol', kisitlayici: 'el' },
  'karpal-tunel': { tenar: 'el', 'uyusma-yeri': 'el', monofilament: 'el', 'iki-nokta': 'el', boyun: 'boyun', ayak: 'ayak', gebe: 'beden', 'sinir-testi': 'kol' },
  'kirik-sonrasi': { 'kalca-onlemi': 'kalca', serce: 'el' }, koah: { 'zor-is': 'beden', adim: 'beden' }, meniskus: { anlama: 'beden', 'efor-izni': 'beden' },
  omurilik: { omuz: 'omuz', tenodez: 'el', 'karin-gogus': 'gogus' }, topuk: { bel: 'bel' }, tortikolis: { kalca: 'kalca', goz: 'bas', 'bas-sekli': 'bas', gelisim: 'beden', noroloji: 'beden' }, vestibuler: { ortostatik: 'beden' },
};
const KEMIK = { 'el-bilegi': 'bilek', 'ayak-bilegi': 'ayak', kalca: 'kalca' };
export const adimBolge = (konu, adim, h) => ADIM_BOLGE[konu]?.[adim] || KEMIK[h?.girdiler?.[`${konu}.girdi.kemik`]] || KONU_BOLGE[konu] || 'beden';

const girdileri = (x) => { const s = new Set(); JSON.stringify(x, (k, y) => { if (y?.girdi) s.add(y.girdi); return y; }); return s; };
// a: anlat(v, i). hareketli(adim): modelin bu ölçümde kendi hareketi var mı.
// Sıra: değişen bulgu, kararı veren bulgu, sonra karar yolunda bakılan ve hastada açık yazan bulgular (karara en yakını önce).
// Yalnız bölge boyayan ya da başka bölgeyi oynatan ölçüm, bölgesi öndekilerle aynıysa eklenir: ağrılı omuzda el, bacakta omuz sorusu listeye girmez.
export function vakaAdimlari(v, s, a, hareketli) {
  const h = s.h, t = h.hastaTaraf || 'sag', var_ = (id) => { const x = h.girdiler[id]; return durum(nesne(x) ? x[t] : x) === 'deger'; }, l = [];
  const ekle = (ids, hepsi) => { for (const id of ids) for (const q of v.adimlar) if (!l.includes(q) && q.girdiler.includes(id) && var_(id) && (hepsi || (hareketli(q) && (!ADIM_BOLGE[v.konu]?.[q.id] || !l.length || adimBolge(v.konu, l[0].id, h) === adimBolge(v.konu, q.id, h))) || l.some((x) => !hareketli(x) && adimBolge(v.konu, x.id, h) === adimBolge(v.konu, q.id, h)))) l.push(q); };
  if (s.tur === 'belirleyen') { ekle(s.secenekler.map((x) => x.girdi), true); l.sort((x, y) => v.adimlar.indexOf(x) - v.adimlar.indexOf(y)); } // yanıtı ele vermesin: muayene sırası
  else {
    if (s.tur === 'bulgu') ekle([s.id], true);
    ekle(acan(v, a.r), true);
    ekle([...a.r.yol].reverse().flatMap((y) => [...girdileri(v.dugumler[y.dugum].satirlar)]).filter((id) => a.acikta.includes(id)));
  }
  return l.slice(0, 4);
}
