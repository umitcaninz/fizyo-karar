// Vaka pratiği: kurgu hastayı anlatır, "ne yapardın" ve "böyle olsaydı ne yapardın" sorularını ağacın kendisinden üretir.
// Hiçbir yanıt elle yazılmaz: hastada tek şey değiştirilir, doğru yanıt karar motorundan okunur.
import { durum, hastaYap, kararHasta, kosul } from './karar.js';
import { celiski, hesaplananlar, nesne } from './hasta.js';
const EKSIK = 'ortak.sonuc.eksik-bulgu', EKIP = 'ortak.sonuc.ekip-karar';
export const adi = (v, id) => v.kartlar[id]?.baslik || v.sonuclar[id]?.baslik || id;
const karar = (v, h) => kararHasta(v, { ...h, taraf: h.hastaTaraf || 'sag' });
const ozet = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const karistir = (l, t, f = (x) => x) => [...l].sort((a, b) => ozet(t + f(a)) - ozet(t + f(b)));
const girdileri = (x) => { const s = new Set(); JSON.stringify(x, (k, y) => { if (y?.girdi) s.add(y.girdi); return y; }); return s; };
const yolGirdileri = (v, r) => [...new Set(r.yol.flatMap((y) => (v.dugumler[y.dugum].satirlar.length > 1 ? [...girdileri(v.dugumler[y.dugum].satirlar)] : [])))];

// Hastayı anlatan satırlar: vakayı ötekilerden ayıranlar öne, kararda bakılan ötekiler arkaya
export function anlat(v, i) {
  const t = v.testler[i], h = hastaYap(v, t), r = karar(v, h), bul = (id) => v.girdiler.find((g) => g.id === id), gor = (id) => { const g = bul(id); return g && !g.yalnizNot && !/taraf$|yonlendirme$|\.boy$/.test(id) && durum(h.girdiler[id]) !== 'bakilmadi' && !nesne(h.girdiler[id]) && (!g.sorKosul || kosul(g.sorKosul, r.h) === true); };
  const kim = v.form.filter((id) => bul(id)?.tur === 'secim' && !/^(yok|hayir|evet|var|ayni|iki|sag|sol)$/.test(h.girdiler[id])).slice(0, 3);
  const on = [...new Set(['ortak.girdi.yas', ...kim, ...Object.keys(t.degisen.girdiler || {})])].filter(gor), arka = yolGirdileri(v, r).filter((id) => gor(id) && !on.includes(id));
  if (on.length < 4) on.push(...arka.splice(-(4 - on.length)));
  return { h, r, on, arka, yeti: Object.keys(t.degisen.yetiler || {}).filter((id) => ['yok', 'destekle', 'var'].includes(h.yetiler[id]) || nesne(h.yetiler[id])), evet: v.guvenlik.filter((g) => h.guvenlik[g.id] === 'evet') };
}

export function sorular(v, hesap, i) {
  const { h, r } = anlat(v, i), tohum = v.konu + v.testler[i].id, ilk = { tur: 'ilk', h, r }, tedavi = v.kartlar[r.sonuc]?.tur === 'tedavi';
  if (r.sonuc === EKSIK) return [];
  const turemis = new Set([...hesaplananlar(v, hesap), ...(v.turetilen || []).map((x) => x.id)]), guvenli = v.guvenlik.every((g) => h.guvenlik[g.id] === 'hayir');
  const dene = (ek, degis) => { const y = structuredClone(h); degis(y); if (celiski(v, { ...y, taraf: h.hastaTaraf || 'sag' })) return null; let s; try { s = karar(v, y); } catch { return null; } return s.sonuc === EKSIK ? null : { ...ek, h: y, r: s }; };
  // Hesaplanan değere giren bir ölçüm değişirse hesap da yeniden yapılır, eski sonuç kalmaz.
  const hesapla = (y) => { if (!hesap?.hesapla) return; const once = hesap.hesapla({}, h.girdiler) || {}, son = hesap.hesapla({}, y.girdiler) || {}; for (const k of Object.keys(son)) if (son[k] !== once[k]) y.girdiler[k] = son[k]; };
  const yol = new Set(yolGirdileri(v, r)), bulgu = [], ayni = [];
  if (guvenli) for (const g of v.girdiler) {
    if (!yol.has(g.id) || turemis.has(g.id) || g.yalnizNot || v.form.includes(g.id) || nesne(h.girdiler[g.id]) || durum(h.girdiler[g.id]) !== 'deger' || (g.sorKosul && kosul(g.sorKosul, r.h) !== true)) continue;
    const d = [...new Set([...(g.secenekler || []), ...v.testler.map((t) => t.degisen.girdiler?.[g.id]).filter((x) => durum(x) === 'deger' && !nesne(x))])].filter((x) => x !== h.girdiler[g.id]);
    for (const x of d) { const s = dene({ tur: 'bulgu', id: g.id, eski: h.girdiler[g.id], yeni: x }, (y) => { y.girdiler[g.id] = x; hesapla(y); }); if (s) (s.r.sonuc === r.sonuc ? ayni : bulgu).push(s); }
  }
  const sec = [], gorulen = new Set([r.sonuc]);
  for (const s of karistir(bulgu, tohum, (x) => x.id + x.yeni)) if (sec.length < 3 && !gorulen.has(s.r.sonuc) && !sec.some((x) => x.id === s.id)) { gorulen.add(s.r.sonuc); sec.push(s); }
  if (tedavi) {
    const y = karistir(Object.keys(h.yetiler), tohum).flatMap((id) => (h.yetiler[id] === 'var' || (nesne(h.yetiler[id]) && Object.values(h.yetiler[id]).every((x) => x === 'var')) ? [dene({ tur: 'yeti', id }, (z) => { z.yetiler[id] = nesne(z.yetiler[id]) ? { sag: 'yok', sol: 'yok' } : 'yok'; })] : [])).filter(Boolean);
    const b = y.find((s) => s.r.sonuc === r.sonuc && s.r.bicim !== r.bicim && s.r.bicim && v.kartlar[r.sonuc].bicimler.length > 2), k = y.find((s) => s.r.sonuc !== r.sonuc && !gorulen.has(s.r.sonuc));
    if (b) sec.push({ ...b, bicimSor: true }); else if (k) { gorulen.add(k.r.sonuc); sec.push(k); }
    const a = karistir(ayni, tohum, (x) => x.id + x.yeni).find((s) => s.r.bicim === r.bicim && !sec.some((x) => x.id === s.id)); if (a) sec.push(a);
  }
  if (guvenli) { const g = karistir(v.guvenlik.filter((x) => x.sinif !== 'bildir'), tohum, (x) => x.id).map((x) => dene({ tur: 'guvenlik', id: x.id }, (y) => { y.guvenlik[x.id] = 'evet'; })).find((s) => s && s.r.sonuc !== r.sonuc); if (g) sec.push(g); }
  if (tedavi) { const s = dene({ tur: 'izlem' }, (y) => { y.izlem = { ...y.izlem, [r.sonuc]: 'iki-kez-degismedi' }; }); if (s?.r.sonuc === EKIP) sec.push(s); }
  // Yanlış seçenekler: önce bu hastanın yakın hâllerinde çıkan işler, sonra ağacın kendi vakalarında çıkanlar
  const yakin = [r.sonuc, ...bulgu.map((s) => s.r.sonuc), ...sec.map((s) => s.r.sonuc), ...karistir(v.testler.map((t) => t.beklenen?.sonuc).filter((x) => x && x !== EKSIK && (v.kartlar[x] || v.sonuclar[x])), tohum), ...Object.keys(v.kartlar)];
  return [ilk, ...sec].map((s, n) => {
    const dogru = s.bicimSor ? s.r.bicim : s.r.sonuc, ad = s.bicimSor ? (x) => v.kartlar[r.sonuc].bicimler.find((b) => b.id === x)?.ad : (x) => adi(v, x), l = [dogru];
    for (const x of s.bicimSor ? [r.bicim, ...karistir(v.kartlar[r.sonuc].bicimler.map((b) => b.id), tohum + n)] : s.tur === 'ilk' ? yakin.slice(1) : yakin) if (l.length < 4 && ad(x) && !l.some((y) => ad(y) === ad(x))) l.push(x);
    return { ...s, dogru, secenekler: karistir(l, tohum + n).map((id) => ({ id, ad: ad(id) })) };
  });
}
