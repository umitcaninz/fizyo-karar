// Hasta kaydı ile ağaç arasındaki saf yardımcılar. Ekran bilmez, test edilir.
import { durum, kararHasta, kosul } from './karar.js?v=257684bf2e';
export const TARAF = { sag: 'Sağ', sol: 'Sol' };
export const taraflar = (h) => (h.taraf === 'iki' ? ['sag', 'sol'] : [h.taraf || 'sag']);
export const ikiYanli = (g) => g?.taraf === 'bakilan-bacak' || g?.taraf === true;
export const nesne = (d) => d && typeof d === 'object' && !('durum' in d);
export const oku = (h, g, t) => { const d = h.girdiler[g.id]; return ikiYanli(g) ? (nesne(d) ? d[t] : undefined) : d; };
export function yaz(h, g, t, x) {
  if (ikiYanli(g)) { const d = nesne(h.girdiler[g.id]) ? h.girdiler[g.id] : {}; if (x === undefined) delete d[t]; else d[t] = x; h.girdiler[g.id] = d; }
  else if (x === undefined) delete h.girdiler[g.id]; else h.girdiler[g.id] = x;
}
export const tarafGirdi = (v) => v.girdiler.find((g) => /\.girdi\.taraf$/.test(g.id));
export function tarafYaz(v, h, x) { // "iki:sag": iki yan da yakınmalı, sağ daha ağrılı
  const g = tarafGirdi(v), [a, b] = x.split(':'); h.taraf = b || a; if (g) h.girdiler[g.id] = a;
}
// Formda sorulanlar: yanlı ölçümler, taraf sorusu ve koşulu tutmayanlar dışında
export function formAlanlari(v, h) {
  const t = h.taraf || 'sag'; let istenen;
  // Koşulu ölçülemeyen soru (ameliyatı bilinmeyen hastada hekim izni) yalnız ağaç onu isterse görünür; yoksa form kaydedilmez ve nedeni görünmezdi.
  const ister = (g) => durum(h.girdiler[g.id]) !== 'bakilmadi' || (istenen ??= new Set(h.taraf ? kararHasta(v, h).taraflar.flatMap((x) => x.sorulacak || []) : [])).has(g.id);
  return v.form.map((id) => v.girdiler.find((g) => g.id === id)).filter((g) => { if (!g || ikiYanli(g) || g === tarafGirdi(v)) return false; const s = sorulur(g, h, t); return s === true || (s === 'belirsiz' && ister(g)); });
}
export const yeniHasta = (konu, id, takma) => ({ id, takma, konu, surum: 1, taraf: null, guvenlik: {}, girdiler: {}, yetiler: {}, tanilar: [konu], ham: {}, seanslar: [] });

// Sayı sınırını ve yuvarlamayı uygular. Dönen: { deger } ya da { hata }
export function sayiOku(g, s) {
  if (String(s).trim() === '') return { deger: undefined };
  const x = Number(String(s).trim().replace(',', '.').replace('−', '-'));
  if (!Number.isFinite(x)) return { hata: 'Sayı yaz' };
  if (x < g.enaz || x > g.encok) return { hata: `${g.enaz} ile ${g.encok} arasında olmalı` };
  if (typeof g.adim === 'string') return { deger: x }; // ham ölçümde adim muayene adımının adıdır, yuvarlanmaz
  const a = g.adim || 1, y = { asagi: Math.floor, yukari: Math.ceil }[g.yuvarla] || Math.round;
  return { deger: Number((y(Number((x / a).toFixed(6))) * a).toFixed(4)) };
}
export const bant = (g, x) => (typeof x === 'number' ? g.bantlar?.find((b) => x >= b.enaz && x <= b.encok) : null);
export const deger = (g, x) => { const s = durum(x); return s === 'bakilmadi' ? 'boş' : s === 'yapamiyor' ? 'yapamıyor' : s !== 'deger' ? 'bilinmiyor' : g.tur === 'sayi' ? `${g.birim === 'yüzde' || g.birim === '%' ? '%' : ''}${x}${/^(MRC )?0-\d+$/.test(g.birim) ? '/' + g.birim.split('-')[1] : g.birim === 'derece' ? '°' : g.birim && !['puan', 'sayı', 'yüzde', '%'].includes(g.birim) ? ' ' + g.birim : ''}` : g.secenekAd?.[x] || String(x); };

// Hangi yetinin hangi yanı sorulur: ağaçta yalnız hastanın yanı isteniyorsa öteki yan sorulmaz.
const yanBellek = new WeakMap();
export function yetiYanlari(v, h, id) {
  let b = yanBellek.get(v); if (!b) yanBellek.set(v, b = {}); let s = b[id]; if (!s) { s = b[id] = new Set(); JSON.stringify([v.kartlar, v.dugumler, v.girdiler, v.etkilesimler], (k, x) => { if (x?.yeti === id && x.taraf) s.add(x.taraf); return x; }); }
  if (!s.size) return null;
  return [...s].every((t) => t === 'hasta') ? taraflar(h) : ['sag', 'sol'];
}
// Hesabın üretebildiği girdiler. Ağaç yazarına sorulmaz, hesap örnek sayılarla çalıştırılıp bakılır.
export function hesaplananlar(v, hesap) {
  const s = new Set(); if (!hesap?.hesapla) return s; let c = 1; const r = () => (c = (c * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 150; i++) {
    const g = Object.fromEntries(v.girdiler.map((x) => [x.id, x.tur === 'sayi' ? Math.round(x.enaz + r() * (x.encok - x.enaz)) : x.secenekler[Math.floor(r() * x.secenekler.length)]]));
    const h = Object.fromEntries((hesap.HAM || []).map((x) => { const a = x.enaz ?? 0, b = Math.min(x.encok ?? 100, a + 400); return [x.id, Math.round(a + r() * (b - a))]; }));
    for (const id of Object.keys(hesap.hesapla(h, g) || {})) s.add(id);
  }
  return s;
}
// Birbiriyle çelişen ham ölçümler (elle açılan, kendi açtığından küçük): bakılan taraf için uyarı listesi.
export function terslikler(hesap, h, t) {
  const al = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, d]) => [k, nesne(d) ? d[t] : d]));
  return hesap?.terslik?.(al(h.ham), al(h.girdiler)) || [];
}
// Ham ölçümden bulunan değerleri yazar. Ham ölçüm silinirse ondan bulunan değer de silinir.
export function hamHesapla(v, hesap, h) {
  if (!hesap?.hesapla) return;
  h.turetti ??= {};
  for (const t of taraflar(h)) {
    const al = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, d]) => [k, nesne(d) ? d[t] : d])), son = hesap.hesapla(al(h.ham), al(h.girdiler)) || {}, bul = (id) => v.girdiler.find((x) => x.id === id);
    for (const id of h.turetti[t] || []) if (!(id in son) && bul(id)) yaz(h, bul(id), t, undefined);
    for (const [id, x] of Object.entries(son)) if (bul(id)) yaz(h, bul(id), t, x);
    h.turetti[t] = Object.keys(son);
    for (const [id, x] of Object.entries(hesap.guvenlikHesapla?.(al(h.girdiler)) || {})) if (x === 'evet' || (x === 'hayir' && durum(h.guvenlik[id]) === 'bakilmadi')) h.guvenlik[id] = x;
  }
}

// Yanıtı ölçümden bulunan güvenlik sorusu ya da yeti beklemedeyse önce o ölçüm istenir.
const olcumden = (v, h, sor, t) => {
  const s = new Set();
  for (const x of v.turetilen || []) if ((x.alan === 'guvenlik' || (x.alan === 'yetiler' && !x.yalnizBosken)) && sor.includes(x.id)) JSON.stringify(x.satirlar, (k, y) => { if (y?.girdi) s.add(y.girdi); return y; });
  return [...s].filter((id) => { const q = v.girdiler.find((x) => x.id === id); return q && durum(oku(h, q, t)) === 'bakilmadi' && !(q.sorKosul && !kosulTutar(q.sorKosul, h, t)); });
};
// Formda yanıtlanması gereken sorular. Karara girmeyen not sorusu, ötekiler dolduktan sonra ağaç yine de isterse zorunlu olur (belde boy kısalması).
export function formZorunlu(v, h) {
  const l = formAlanlari(v, h), z = l.filter((g) => !g.yalnizNot); if (!h.taraf || z.length === l.length || z.some((g) => durum(h.girdiler[g.id]) === 'bakilmadi')) return z;
  const s = new Set(kararHasta(v, h).taraflar.flatMap((x) => x.sorulacak || [])); return l.filter((g) => !g.yalnizNot || s.has(g.id));
}
// Sırada ne var? { ekran: 'form'|'guvenlik'|'muayene'|'tedavi', adim, taraf, yetiler, girdiler, r }
// Çelişki teyidi ("ikinci ölçümde de aynı mı"): ancak çelişkiyi doğuran ölçümlerin hepsi girilince ekrana gelir.
export const teyit = (g) => /-yinelendi$/.test(g.id) && !g.sorKosul;
export const celiskiSorusu = (v, h, g, t) => { const q = structuredClone(h); delete q.girdiler[g.id]; return kararHasta(v, q).taraflar.some((x) => x.taraf === t && x.sorulacak?.includes(g.id) && !x.sorulacak.some((id) => id !== g.id && v.girdiler.some((y) => y.id === id && !teyit(y)))); };
export function sirada(v, h) {
  const g = (id) => v.girdiler.find((x) => x.id === id), dolu = (id) => durum(h.girdiler[id]) !== 'bakilmadi';
  const r = h.taraf ? kararHasta(v, h) : null, acil = r && v.guvenlik.some((x) => ['acil', 'bugun', 'beklet'].includes(x.sinif) && h.guvenlik[x.id] === 'evet');
  if (acil && !r.sorulacak?.length) return { ekran: 'tedavi', r };
  if (!acil && (!h.taraf || formAlanlari(v, h).some((x) => !x.yalnizNot && !dolu(x.id)) || (!h.akis && v.girdiler.some((x) => x.ekDurum && !dolu(x.id))))) return { ekran: 'form', r };
  if (!h.akis && v.guvenlik.some((x) => durum(h.guvenlik[x.id]) === 'bakilmadi')) return { ekran: 'guvenlik', r };
  for (const t of [r, ...r.taraflar.filter((x) => x.taraf !== r.taraf)]) {
    if (t.sonuc !== 'ortak.sonuc.eksik-bulgu') continue;
    const sor = t.sorulacak || [], hepsi = [...sor.filter(g), ...olcumden(v, h, sor, t.taraf)], olcum = hepsi.filter((x) => !teyit(g(x))), gi = olcum.length ? olcum : hepsi, ye = sor.filter((x) => !g(x) && !v.guvenlik.some((y) => y.id === x));
    const ad = v.adimlar.find((a) => gi.some((x) => a.girdiler.includes(x)));
    if (ad) return { ekran: 'muayene', adim: ad.id, taraf: t.taraf, girdiler: gi, not: t.not, r };
    if (gi.some((x) => v.form.includes(x) && x !== tarafGirdi(v)?.id)) return { ekran: 'form', r };
    if (ye.length) return { ekran: 'muayene', adim: 'yeti', taraf: t.taraf, yetiler: ye, r };
    return { ekran: 'tedavi', r };
  }
  // Yeni seansta, geçen işin ölçümleri karşılaştırma için bir kez daha alınır.
  for (const id of h.yineleOlc || []) for (const t of taraflar(h)) { const q = g(id), a = v.adimlar.find((x) => x.girdiler.includes(id)); if (q && a && !q.yalnizNot && !(q.sorKosul && !kosulTutar(q.sorKosul, h, t)) && durum(oku(h, q, t)) === 'bakilmadi') return { ekran: 'muayene', adim: a.id, taraf: t, girdiler: [id], not: 'Geçen seansla karşılaştırmak için yeniden ölç.', r }; }
  // "Beklerken" işi seçilmeden önce gereken ek ölçümler
  const bak = (v.kartlar[r.sonuc] || v.sonuclar?.[r.sonuc])?.beklerkenBak || [];
  for (const id of bak) for (const t of r.taraflar) { const a = v.adimlar.find((x) => x.id === id), bos = (a?.girdiler || []).filter((x) => { const q = g(x); return q && !q.yalnizNot && !(q.sorKosul && !kosulTutar(q.sorKosul, h, t.taraf)) && durum(oku(h, q, t.taraf)) === 'bakilmadi'; }); if (bos.length && !h.beklerkenAtla?.includes(id)) return { ekran: 'muayene', adim: id, taraf: t.taraf, girdiler: bos, beklerken: true, r }; }
  return { ekran: 'tedavi', r };
}
// Aynı hastada birbirini yalanlayan iki yanıt: bulgu var ama seyri "Bulgu yok". Ağaç bununla işletilmez, önce düzeltilir.
export function celiski(v, h) {
  if (v.guvenlik.some((x) => ['acil', 'bugun', 'beklet'].includes(x.sinif) && h.guvenlik[x.id] === 'evet')) return null;
  for (const c of v.celiskiler || []) for (const t of taraflar(h)) if (kosulTutar(c.eger, h, t)) { const a = v.adimlar.find((x) => x.girdiler.includes(c.girdi)); if (a) return { ekran: 'muayene', adim: a.id, taraf: t, girdiler: [c.girdi], not: c.metin }; }
  return null;
}
// Yazım yanlışı olabilecek sayılar. Engellemez, yalnız "bir daha bak" der.
export function tuhafSayi(h, yil = new Date().getFullYear()) {
  const s = (id) => (typeof h.girdiler[id] === 'number' ? h.girdiler[id] : null), yas = s('ortak.girdi.yas'), boy = s('ortak.girdi.boy'), kilo = s('ortak.girdi.kilo'), l = [];
  if (yas !== null && boy !== null) { if (yas < 16 && yas >= 2 && Math.abs(boy - (77 + 6 * yas)) > 32) l.push(`${yas} yaş için ${boy} cm boy beklenmedik.`); if (yas >= 16 && (boy < 120 || boy > 215)) l.push(`${boy} cm boy beklenmedik.`); }
  if (boy && kilo) { const b = kilo / (boy / 100) ** 2; if (b < (yas !== null && yas < 18 ? 11 : 14) || b > 60) l.push(`${kilo} kg ve ${boy} cm birlikte beklenmedik.`); }
  for (const [id, d] of Object.entries(h.ham || {})) { const y = nesne(d) ? d.sag ?? d.sol : d; if (/yil/.test(id) && typeof y === 'number' && (y > yil || (yas !== null && y < yil - yas - 1))) l.push(`${y} yılı hastanın yaşıyla uyuşmuyor.`); }
  return l;
}
// Yeni seans: güvenlik ve son işin ölçümleri boşalır, eski sayı yeni ölçümmüş gibi karşılaştırılmaz.
// O gün hiç ölçülmemiş (ya da ölçülememiş) olan yeniden sorulmaz: karşılaştıracak değeri yok.
// Aynı adımdaki eşlik eden sorular da (ağrı yüzünden erken mi durdu) boşalır: eski yanıt seçili gelmez, yeniden sorulur.
export function yeniSeans(v, hesap, h) {
  const son = h.seanslar.at(-1), k = v.kartlar[son?.kart], olculmus = (x) => [son.olcumler?.[x], h.girdiler[x]].some((d) => (nesne(d) ? [d.sag, d.sol] : [d]).some((y) => ['deger', 'yapamiyor'].includes(durum(y)))), id = (k?.yenidenOlc || []).map((q) => q.girdi).filter((x) => olculmus(x) && v.adimlar.some((a) => a.girdiler.includes(x)) && !v.girdiler.find((g) => g.id === x)?.yalnizNot);
  const g = (x) => v.girdiler.find((q) => q.id === x), adim = v.adimlar.filter((a) => id.some((x) => v.adimlar.find((y) => y.girdiler.includes(x)) === a)), eslik = [...new Set(adim.flatMap((a) => a.girdiler))].filter((x) => !id.includes(x) && g(x) && !v.form.includes(x) && !g(x).ekDurum && x !== tarafGirdi(v)?.id && h.girdiler[x] !== undefined), turetilen = new Set(Object.values(h.turetti || {}).flat());
  for (const q of hesap?.HAM || []) if (adim.some((a) => a.id === q.adim)) delete h.ham[q.id];
  for (const x of [...id, ...eslik]) { delete h.girdiler[x]; delete h.yaklasik?.[x]; }
  h.guvenlik = {}; h.beklerkenAtla = []; delete h.gecilen; h.yineleOlc = [...id, ...eslik.filter((x) => !g(x).yalnizNot && !turetilen.has(x))]; h.yeniSeans = true; hamHesapla(v, hesap, h);
}
// Koşullu soru: koşulu tutmuyorsa ekranda sorulmaz.
const kosulSonuc = (k, h, t) => {
  const y = {}; for (const [id, d] of Object.entries(h.girdiler)) y[id] = nesne(d) ? d[t] : d;
  return kosul(k, { girdiler: y, yetiler: h.yetiler, guvenlik: h.guvenlik, hastaTaraf: t, tanilar: h.tanilar });
};
export const kosulTutar = (k, h, t) => kosulSonuc(k, h, t) === true;
// true: sorulur. 'belirsiz': koşulun baktığı bulgu ölçülemedi, soru yalnız ağaç isterse sorulur. false: bu hastada sorulmaz.
export function sorulur(g, h, t) { if (!g.sorKosul) return true; const r = kosulSonuc(g.sorKosul, h, t); return r === true || (r !== false && !r.bakilmadi.length && 'belirsiz'); }
// Koşulun bu hastada tutan parçaları: "ya da" seçeneklerinden tutmayanlar ve "değilse" koşulları gerekçe sayılmaz
export const tutan = (k, h, t) => (!k ? [] : k.hepsi ? k.hepsi.flatMap((x) => tutan(x, h, t)) : k.biri ? k.biri.filter((x) => kosulTutar(x, h, t)).flatMap((x) => tutan(x, h, t)) : k.degil || !(k.girdi || k.yeti) ? [] : [k]);
// Kararı "acil" ya da "bugün hekim" diye bitiren muayene bulgusunun yapılacak işi, kime ve ne zaman (kaynak/bayrak.mjs)
export function bayrakIsleri(v, r) {
  const y = r.yol?.at(-1), s = y && v.dugumler[y.dugum]?.satirlar[y.satir], l = [];
  if (!v.bayrak || !/\.(acil|bugun-hekim|beklet)$/.test(r.sonuc)) return l;
  for (const k of tutan(s?.eger, r.h, r.taraf)) { const b = v.bayrak[k.girdi || 'yeti:' + k.yeti], d = k.yeti ? r.h.yetiler[k.yeti] : r.h.girdiler[k.girdi], x = b && (b[d && typeof d === 'object' ? d[r.taraf] : d] ?? b['*']), is = typeof x === 'string' ? v.guvenlik.find((q) => q.id === x) : x; if (is && !l.some((q) => q.yap === is.yap)) l.push(is); }
  return l.slice(0, 2);
}
