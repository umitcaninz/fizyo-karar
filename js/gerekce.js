// Vaka pratiğinde yanlış şıkkın tek cümlelik gerekçesi. Cümle ağacın satırlarından ve hastanın kendi bulgusundan kurulur, elle klinik bilgi eklenmez.
// Tek istisna iletişim sorusu: gerekçesi şıkkın yanında yazılıdır (js/iletisim.js).
import { durum, kapi, kosul, yan, yetiVar } from './karar.js?v=f3c2591a0a';
import { deger, nesne } from './hasta.js?v=f3c2591a0a';
import { latince } from './terim.mjs?v=f3c2591a0a';
import { nerede, yetiBaslik } from './pratik.js?v=f3c2591a0a';
import KONU_EK from './konu-ek.mjs?v=f3c2591a0a';
import { BOLGE, KAS } from '../kaynak/ortak.mjs?v=f3c2591a0a';

// Bulgunun ekrandaki adı ve değeri
export const bulguAd = (g) => (g.id === 'ortak.girdi.yas' ? 'Yaş' : g.uzunAd || g.ad);
export const bulguDeger = (g, x) => (g.id === 'ortak.girdi.yas' && typeof x === 'number' ? String(x) : deger(g, x).replace(' MRC 0-5', '/5').replace(' puan', ''));
const kucuk = (s) => s && s[0].toLocaleLowerCase('tr') + s.slice(1), buyut = (s) => s && s[0].toLocaleUpperCase('tr') + s.slice(1), tek = (l) => [...new Set(l)];
// Cümlede değer: uzun açıklama kısalır, sayı olmayan yanıt tırnak içinde durur
const kisa = (s) => (s.length > 42 && s.includes(': ') ? s.split(': ')[0] : s.length > 42 ? s.replace(/\s*\([^)]*\)$/, '') : s);
const im = (s) => (/^[-%\d][\d.,/%°]*( \S+){0,2}$/.test(s) || /^(yok|kısmen|var|bakılmadı)$/.test(s) ? s : `"${kisa(s)}"`); // ölçü ve yeti düzeyi tırnaksız

const DUZEY = { yok: 'yok', destekle: 'kısmen', var: 'var' };
const YETI_AD = { 'tansiyon-dik': 'Ayağa kalkınca düşmeyen tansiyon', 'agri-tahammul': 'Ağrının sınırın altında kalması', 'efor-nefes': 'Efor izni ve işi konuşarak sürdürebilme' };
function yetiCumle(id, konu) { // "Triseps gücü gerekir" gibi cümle içinde duran ad
  const [a, b] = id.split(':'), ad = YETI_AD[id] || (a === 'istemli-kas' ? `İstemli kasılma (${KAS[b] || b})` : a === 'eklem-acikligi' ? `Yeterli ${kucuk(BOLGE[b] || b)} hareket açıklığı` : a === 'duyu' ? `${buyut(BOLGE[b] || b)} duyusu` : yetiBaslik(id));
  return latince(ad, konu);
}
const yetiler = (i, konu) => tek((i.biri || [i]).map((x) => yetiCumle(x.yeti, konu))).join(' ya da ');

// Koşulun tek yaprağı neyi soruyor: { ad, deger (hastada), istenen }
function yaprak(v, k, h) {
  if ('yeti' in k) {
    let x = h.yetiler[k.yeti]; if (nesne(x)) x = x[yan(k.taraf, h)[0]];
    return { ad: yetiCumle(k.yeti, v.konu), deger: DUZEY[x] || 'bakılmadı', istenen: (k.deger || []).map((d) => im(DUZEY[d] || d)).join(' ya da ') };
  }
  if ('guvenlik' in k) { const g = [...v.guvenlik, ...(v.guvenlikAgacta || [])].find((x) => x.id === k.guvenlik); return g?.soru ? { ad: g.soru.replace(/\?$/, ''), deger: h.guvenlik[k.guvenlik] === 'evet' ? 'Evet' : 'Hayır', istenen: im(k.deger?.includes('evet') ? 'Evet' : 'Hayır') } : null; }
  const g = v.girdiler.find((x) => x.id === k.girdi); if (!g || /\.girdi\.taraf$/.test(g.id)) return null; // hangi yanın ağrıdığı tek başına gerekçe olmaz
  const d = h.girdiler[g.id], s = (x) => bulguDeger(g, x), a = k.enaz != null && k.enaz > (g.enaz ?? -Infinity) ? k.enaz : null, b = k.encok != null && k.encok < (g.encok ?? Infinity) ? k.encok : null;
  const istenen = 'durum' in k ? '"ölçülemedi"' : 'deger' in k ? tek(k.deger.map((x) => im(s(x)))).slice(0, 3).join(' ya da ') : a != null && b != null ? (a === b ? s(a) : `${s(a)} ile ${s(b)} arası`) : a != null ? `en az ${s(a)}` : b != null ? `en çok ${s(b)}` : '"ölçüldü"';
  return { ad: bulguAd(g), deger: durum(d) === 'deger' ? s(d) : 'ölçülmedi', istenen, bilinmez: 'durum' in k, cok: k.deger?.length > 3 };
}
// Tutmayan koşulun nedeni: { l: [yaprak], biri: hiçbiri tutmuyor, varken: yaprak tuttuğu için kapanıyor }
function tutmayan(v, k, h) {
  if (k.hepsi) { const l = k.hepsi.filter((x) => kosul(x, h) !== true).map((x) => tutmayan(v, x, h)).filter(Boolean); return l.find((x) => !x.varken && !x.l.some((y) => y.bilinmez)) || l.find((x) => !x.varken) || l[0] || null; }
  if (k.biri) { const l = k.biri.map((x) => tutmayan(v, x, h)).filter((x) => x && !x.varken && !x.l.some((y) => y.bilinmez)).flatMap((x) => (x.biri ? x.l : x.l.slice(0, 1))), t = l.filter((x, i) => l.findIndex((z) => z.ad === x.ad) === i); return t.length ? { l: t, biri: t.length > 1 } : null; }
  if (k.degil && 'girdi' in k.degil && !('deger' in k.degil) && !('durum' in k.degil) && (k.degil.enaz == null) !== (k.degil.encok == null)) { // "en çok 25 değil" demek 25'in üstü demektir
    const y = yaprak(v, k.degil, h), g = v.girdiler.find((x) => x.id === k.degil.girdi); return y ? { l: [{ ...y, istenen: k.degil.encok != null ? `${bulguDeger(g, k.degil.encok)} üstünde` : `${bulguDeger(g, k.degil.enaz)} altında` }] } : null;
  }
  if (k.degil) { const t = tutan(v, k.degil, h); return t ? { l: t.l, varken: true } : null; }
  const y = yaprak(v, k, h); return y ? { l: [y] } : null;
}
// Tutan koşulun hastadaki karşılığı: ölçülmüş klinik bulgu önce
function tutan(v, k, h) {
  if (k.hepsi || k.biri) { const l = (k.hepsi || k.biri).filter((x) => kosul(x, h) === true).map((x) => tutan(v, x, h)).filter(Boolean); return l.find((x) => !x.zayif) || l[0] || null; }
  if (k.degil) { const t = tutmayan(v, k.degil, h); return t && !t.varken ? { l: t.l.slice(0, 1), zayif: true } : null; }
  const y = yaprak(v, k, h); return y ? { l: [y], zayif: !!y.bilinmez || k.girdi === 'ortak.girdi.yas' } : null; // yaş ancak başka bulgu yoksa söylenir
}
const ULAS = new WeakMap();
function ulasir(v, id, hedef) { // bu düğümden o işe yol var mı
  if (id === hedef) return true; if (!v.dugumler[id]) return false;
  const c = ULAS.get(v) || ULAS.set(v, new Map()).get(v), a = id + '>' + hedef; if (c.has(a)) return c.get(a);
  c.set(a, false); const x = v.dugumler[id].satirlar.some((s) => ulasir(v, s.git, hedef)); c.set(a, x); return x;
}
const dolu = (k) => Object.keys(k).length > 0;
// Hastanın yolunun o işe giden yoldan ayrıldığı son yer. Satırlar sırayla okunur: iş hastanın satırından önceyse istediği bulgu yoktur,
// sonraysa hastanın satırındaki bulgu öne geçmiştir. "Ölçülemedi" isteyen satır gerekçe olmaz.
function ayrilma(v, r, hedef) {
  for (const y of [...r.yol].reverse()) {
    const l = v.dugumler[y.dugum].satirlar, aday = l.map((s, i) => [s, i]).filter(([s, i]) => i !== y.satir && ulasir(v, s.git, hedef)); if (!aday.length) continue;
    const t = aday.filter(([s]) => dolu(s.eger) && kosul(s.eger, r.h) !== true).map(([s, i]) => [tutmayan(v, s.eger, r.h), i]).filter(([x]) => x), bilinmez = (x) => x.l.every((y) => y.bilinmez), iyi = t.filter(([x]) => !x.varken && !bilinmez(x)), sira = typeof y.satir === 'number' ? y.satir : Infinity, on = iyi.find(([, i]) => i < sira); if (on) return on[0];
    const s = l[y.satir], o = s && dolu(s.eger) ? tutan(v, s.eger, r.h) : null; if (o) return { ...o, once: true }; const son = iyi[0] || t.find(([x]) => !bilinmez(x)); if (son) return son[0];
  }
  return null;
}
const once = (y) => (y.ad.startsWith('Yaş') ? `Yaş ${y.deger}: bu yaşta önce başka plan gelir.` : `Bu hastada önce gelen bulgu ${y.ad}: ${im(y.deger)}.`);
function ayrilmaYaz(t) {
  const y = t.l[0]; if (t.once) return once(y);
  if (t.varken || (y.cok && !t.biri)) return `${y.ad}: ${im(y.deger)} iken seçilmez.`;
  if (t.biri) return `Şunlardan biri gerekir, bu hastada yok: ${t.l.slice(0, 3).map((x) => `${x.ad} ${x.istenen}`).join('; ')}.`;
  return `Bunu seçtiren bulgu ${y.ad}: ${y.istenen}; bu hastada ${im(y.deger)}.`;
}
const yetiDuzey = (i, h) => { const l = (i.biri || [i]).map((q) => { const x = h.yetiler[q.yeti]; return nesne(x) ? x[yan(q.taraf, h)[0]] : x; }); return l.includes('var') ? 'var' : l.includes('destekle') ? 'destekle' : 'yok'; };
// Kartın ya da biçimin istediği ama hastada olmayan yeti
function eksikYeti(v, k, h) {
  const eks = (l) => l.filter((i) => yetiVar(i, h) === false), hep = eks(k.herZamanIster || []), l = k.bicimler.map((b) => eks(b.ister)); if (!hep.length && l.some((x) => !x.length)) return '';
  const ayni = (i, j) => JSON.stringify(i) === JSON.stringify(j), i = hep[0] || l[0].find((x) => l.every((q) => q.some((j) => ayni(x, j)))) || l[0][0];
  return `${yetiler(i, v.konu)} gerekir; bu hastada ${yetiDuzey(i, h) === 'destekle' ? 'kısmen var' : 'yok'}.`;
}
// İşi ya da biçimini kapatan etkileşim kuralının kendi cümlesi
const kapatan = (v, r, id) => { const e = r.kapali?.has?.(id) && (v.etkilesimler || []).find((q) => q.etki === 'kapat' && q.metin && q.hedef.includes(id) && kosul(q.eger, r.h) === true); return e ? e.metin.split(/(?<=[^\d\s]{2}[.!?])\s/)[0].replace(/\.?$/, '.') : ''; };
// Hastanın yapabildiği daha ileri uygulama varken seçilen hafif uygulama
function hafifBicim(v, d, b, h) {
  const ids = (i) => JSON.stringify((i.biri || [i]).map((x) => x.yeti)), i = d.ister.find((x) => !b.ister.some((j) => ids(j) === ids(x))); if (i) return `Bu hastada ${kucuk(yetiler(i, v.konu))} ${yetiDuzey(i, h) === 'destekle' ? 'kısmen ' : ''}var; bu uygulama yokluğunda seçilir.`;
  const f = d.ister.find((x) => b.ister.some((j) => ids(j) === ids(x) && (j.enaz || 'var') !== (x.enaz || 'var'))); return f ? `Bu hastada ${kucuk(yetiler(f, v.konu))} tam; bu uygulama kısmen olduğunda seçilir.` : '';
}
// İki uygulamanın da istediği yeti yoksa ikincisi, birinciyi kapatan durum (açık yara gibi) olunca seçilir
function digerKapali(v, r, d) {
  const ad = `${r.sonuc}/${d.id}`, sart = (t) => (t && !t.varken && !t.once ? ayrilmaYaz(t) : '');
  for (const q of v.etkilesimler || []) if (q.etki === 'kapat' && q.hedef.includes(ad) && kosul(q.eger, r.h) !== true) { const y = sart(tutmayan(v, q.eger, r.h)); if (y) return y; }
  for (const [id, x] of Object.entries(KONU_EK[v.konu]?.surer || {})) if (JSON.stringify(x).includes(`"${ad}"`)) { const y = sart(ayrilma(v, r, id)); if (y) return y; }
  return '';
}
const SINIF = { 'ortak.sonuc.acil': 0, 'ortak.sonuc.bugun-hekim': 1, 'ortak.sonuc.beklet': 2 }, GSINIF = { acil: 0, bugun: 1, beklet: 2, bildir: 3 };
const UYARI = { 'ortak.sonuc.acil': 'Acil servis', 'ortak.sonuc.bugun-hekim': 'Aynı gün hekim', 'ortak.sonuc.beklet': 'Yükü bekletmeyi' };
const guvenlikBul = (v, id) => [...v.guvenlik, ...(v.guvenlikAgacta || [])].find((x) => x.id === id && x.sinif);

// ilk: hastanın değişmeden önceki planı. Dönen: { şık kimliği: { metin, tur } }. Her yanlış şıkta bir gerekçe vardır (test/vaka-gerekce.test.js).
export function gerekceler(v, hesap, s, ilk) {
  const o = {}, r = s.r, h = r.h, yanlis = s.secenekler.filter((x) => x.id !== s.dogru), koy = (x, tur, metin) => { if (metin && !o[x.id]) o[x.id] = { tur, metin }; };
  if (s.tur === 'iletisim') { for (const x of yanlis) koy(x, 'iletisim', x.neden); return o; }
  if (s.tur === 'belirleyen') { for (const x of yanlis) koy(x, 'belirleyen', `${im(bulguDeger(v.girdiler.find((g) => g.id === x.girdi), x.olsa))} olsaydı da ilk tedavi aynı kalırdı.`); return o; }
  if (s.bicimSor) { const l = v.kartlar[r.sonuc].bicimler, d = l.find((b) => b.id === s.dogru); for (const x of yanlis) { const b = l.find((q) => q.id === x.id); koy(x, 'kapali', kapatan(v, r, `${r.sonuc}/${b.id}`)); koy(x, 'yeti', eksikYeti(v, { bicimler: [b] }, h)); koy(x, 'hafif', hafifBicim(v, d, b, h)); koy(x, 'tutmayan', digerKapali(v, r, d)); } return o; }
  const g = (r.nedenler || []).map((id) => guvenlikBul(v, id)).find(Boolean);
  if (g) { // uyarı bulgusuna "Evet" dendi: başvuru yeri ve süre güvenlik sorusunun kendisinden
    const sure = kucuk(g.sure || 'bugün'), kime = kucuk(g.kime || 'hekim');
    for (const x of yanlis) koy(x, 'guvenlik', !(x.id in SINIF) ? 'Uyarı bulgusu varken tedaviye başlanmaz.' : SINIF[x.id] < GSINIF[g.sinif] ? `Bu bulguda süre ${sure}, başvuru yeri ${kime}.` : x.id === 'ortak.sonuc.beklet' ? `Yalnız yükü bekletmek yetmez: süre ${sure}, başvuru yeri ${kime}.` : `Geç kalır: bu bulguda süre ${sure}, başvuru yeri ${kime}.`);
    return o;
  }
  if (s.tur === 'bulgu') { const x = yanlis.find((q) => q.id === ilk), q = v.girdiler.find((z) => z.id === s.id); if (x) koy(x, 'ilk', `${bulguAd(q)}: ${im(bulguDeger(q, s.eski))} iken plan buydu, ${im(bulguDeger(q, s.yeni))} olunca değişir.`); }
  const n = nerede(v, hesap, s), acan = () => { const y = r.yol.at(-1), q = y && v.dugumler[y.dugum].satirlar[y.satir], t = q && dolu(q.eger) ? tutan(v, q.eger, h) : null; return t ? once(t.l[0]) : ''; };
  for (const x of yanlis) {
    const k = v.kartlar[x.id], y = n[x.id], b = y && v.girdiler.find((q) => q.id === y.id);
    if (b) koy(x, 'tek', `${bulguAd(b)}: ${im(bulguDeger(b, y.yeni))} olsaydı ilk seçenek bu olurdu; bu hastada ${im(bulguDeger(b, y.eski))}.`);
    if (k) {
      if (h.izlem?.[x.id] === 'iki-kez-degismedi') koy(x, 'izlem', 'Bu hastada iki seansta sonuç vermedi.');
      koy(x, 'kapali', kapatan(v, r, x.id));
      if (kapi(v, x.id, h, r.kapali || new Set(), false).sonuc !== x.id) koy(x, 'yeti', eksikYeti(v, k, h));
    }
    if (x.id === 'ortak.sonuc.beklet' && r.sonuc in SINIF) koy(x, 'once', acan());
    // Ağaçta doğrudan yolu olmayan iş, başka bir işin yedeğidir: o işin yoluna bakılır
    for (const id of [x.id, ...Object.keys(v.kartlar).filter((q) => v.kartlar[q].yedekKart === x.id)]) { const t = ayrilma(v, r, id); if (t) koy(x, t.once ? 'once' : t.biri ? 'biri' : t.varken ? 'varken' : 'tutmayan', ayrilmaYaz(t)); }
    if (UYARI[x.id]) koy(x, 'uyari', `${UYARI[x.id]} gerektiren uyarı bulgusu yok.`);
  }
  return o;
}
