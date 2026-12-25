// Vaka pratiği: kurgu hastayı anlatır, "ne yapardın" ve "böyle olsaydı ne yapardın" sorularını ağacın kendisinden üretir.
// Hiçbir yanıt elle yazılmaz: hastada tek şey değiştirilir, doğru yanıt karar motorundan okunur.
// Tek istisna iletişim sorusu (js/iletisim.js): orada tedavi değişmez, öğretme ve ağrı izleme yolu sorulur.
import { durum, hastaYap, kapi, kararHasta, kosul, metinSuz } from './karar.js?v=cf6b0bc5bb';
import { BOLGE, EKIPMAN, KAS, YETI } from '../kaynak/ortak.mjs?v=cf6b0bc5bb';
import { celiski, deger, hesaplananlar, nesne, tarafGirdi } from './hasta.js?v=cf6b0bc5bb';
import { klinikDoz, planSatiri } from './klinik-plan.mjs?v=cf6b0bc5bb';
import { iletisimSorulur, iletisimSorusu } from './iletisim.js?v=cf6b0bc5bb';
import KONU_EK from './konu-ek.mjs?v=cf6b0bc5bb';
const EKSIK = 'ortak.sonuc.eksik-bulgu';
export const acan = (v, r) => { // Kararı açan son satırın bulguları
  const l = [], al = (x) => { for (const id of girdileri(x)) if (!/yonlendirme$/.test(id) && !l.includes(id)) l.push(id); };
  for (const y of [...r.yol].reverse()) { if ((r.notlar || []).some((n) => n.dugum === y.dugum)) continue; const s = v.dugumler[y.dugum].satirlar[y.satir]; if (s) al([s.eger]); if (l.length) break; }
  return l;
};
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
  // Ekranda kararı açan bulgular ve normal olmayan her bulgu açık durur, yalnız "Yok" ve normal çıkanlar kapalı listede kalır.
  const ac = acan(v, r), olagan = (id) => { const g = bul(id), x = h.girdiler[id]; return OLUMSUZ.test(x) || (typeof x === 'number' && (g.bantlar || []).find((b) => x >= b.enaz && x <= b.encok)?.renk === 'y'); };
  // "İlk seans", "Hiç çekilmedi", "Başlamadı" gibi boş geçmiş, kararı o açmadıysa kapalı listeye iner.
  const bosGecmis = (id) => v.form.includes(id) && !ac.includes(id) && !(id in (t.degisen.girdiler || {})) && (olagan(id) || /^(ilk-seans|baslamadi|cekilmedi|yapilmadi|gorus-istenmedi|sinirsiz|saglam|yuruyordu)$/.test(h.girdiler[id]));
  const acikta = [...new Set([...on, ...ac.filter((id) => gor(id) && !v.form.includes(id)), ...arka.filter((id) => !olagan(id))])].filter((id) => id === 'ortak.girdi.yas' || !bosGecmis(id)), kapali = [...new Set([...on, ...arka])].filter((id) => !acikta.includes(id));
  return { h, r, on, arka, acikta, kapali, yeti: Object.keys(t.degisen.yetiler || {}).filter((id) => ['yok', 'destekle', 'var'].includes(h.yetiler[id]) || nesne(h.yetiler[id])), evet: v.guvenlik.filter((g) => h.guvenlik[g.id] === 'evet') };
}

// Tek bulgu değişince hastanın öteki bulgularıyla çelişen hâl sorulmaz:
// 1) değişen ölçümden hesaplanan bir değer (kayıp yüzdesi, fark) eski hâliyle kalıyorsa, 2) konunun kendi çelişki listesi tutuyorsa (kaynak/<konu>/uygulama.mjs, pratikCeliski).
const BAGLI = new WeakMap(), SERBEST = /germe-farki|dusus-(ust|alt)$|ilk-adim-azalma$/; // farkın öbür ölçümü ekranda yazmıyor: tek ölçüm değişince görünen bir çelişki doğmaz
function bagli(v, hesap) {
  if (!hesap?.hesapla) return {}; if (BAGLI.has(hesap)) return BAGLI.get(hesap);
  const c = {}, cikan = hesaplananlar(v, hesap); let k = 7; const r = () => (k = (k * 48271) % 2147483647) / 2147483647, deg = (g) => (g.tur === 'sayi' ? Math.round(g.enaz + r() * (g.encok - g.enaz)) : g.secenekler[Math.floor(r() * g.secenekler.length)]);
  for (let n = 0; n < 25; n++) {
    const g = Object.fromEntries(v.girdiler.map((x) => [x.id, deg(x)])), h = Object.fromEntries((hesap.HAM || []).map((x) => { const a = x.enaz ?? 0, b = Math.min(x.encok ?? 100, a + 400); return [x.id, Math.round(a + r() * (b - a))]; })), once = hesap.hesapla(h, g) || {};
    for (const x of v.girdiler) if (!cikan.has(x.id)) { const son = hesap.hesapla(h, { ...g, [x.id]: deg(x) }) || {}; for (const id of cikan) if (id !== x.id && son[id] !== once[id] && !(c[x.id] ??= []).includes(id)) c[x.id].push(id); }
  }
  BAGLI.set(hesap, c); return c;
}
export function uyumsuz(v, hesap, h, y, id) {
  const yeniden = hesap?.hesapla?.({}, y.girdiler) || {}; if ((bagli(v, hesap)[id] || []).some((o) => !SERBEST.test(o) && durum(h.girdiler[o]) === 'deger' && !(o in yeniden))) return true;
  return (KONU_EK[v.konu]?.pratikCeliski || []).some((k) => kosul(k, y) === true && kosul(k, h) !== true);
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
    if (!yol.has(g.id) || turemis.has(g.id) || g.yalnizNot || v.form.includes(g.id) || /celiski|ikinci-ziyaret/.test(g.id) || nesne(h.girdiler[g.id]) || durum(h.girdiler[g.id]) !== 'deger' || (g.sorKosul && kosul(g.sorKosul, r.h) !== true)) continue;
    const d = [...new Set([...(g.secenekler || []), ...v.testler.map((t) => t.degisen.girdiler?.[g.id]).filter((x) => durum(x) === 'deger' && !nesne(x))])].filter((x) => x !== h.girdiler[g.id]);
    for (const x of d) { const s = dene({ tur: 'bulgu', id: g.id, eski: h.girdiler[g.id], yeni: x }, (y) => { y.girdiler[g.id] = x; hesapla(y); }); if (s && !uyumsuz(v, hesap, h, s.h, g.id)) (s.r.sonuc === r.sonuc ? ayni : bulgu).push(s); }
  }
  const sec = [], gorulen = new Set([r.sonuc]);
  // Tedaviyi değiştiren fark önce, yönlendirme en çok bir kez sorulur.
  const tdv = (s) => v.kartlar[s.r.sonuc]?.tur === 'tedavi'; for (const s of karistir(bulgu, tohum, (x) => x.id + x.yeni).sort((a, b) => tdv(b) - tdv(a))) if (sec.length < 4 && (tdv(s) || !sec.some((x) => !tdv(x))) && !gorulen.has(s.r.sonuc) && !sec.some((x) => x.id === s.id)) { gorulen.add(s.r.sonuc); sec.push(s); }
  if (tedavi) {
    // Her ikinci vakada komut izleyemeyen hasta sorulur, ötekilerde konuşamayan ya da sözü anlamayan hasta.
    const anlar = i % 2 === 0 ? ['anlama-komut'] : [], y = [...anlar.filter((x) => x in h.yetiler), ...karistir(Object.keys(h.yetiler), tohum).filter((x) => !anlar.includes(x))].flatMap((id) => (h.yetiler[id] === 'var' || (nesne(h.yetiler[id]) && Object.values(h.yetiler[id]).every((x) => x === 'var')) ? [dene({ tur: 'yeti', id }, (z) => { z.yetiler[id] = nesne(z.yetiler[id]) ? { sag: 'yok', sol: 'yok' } : 'yok'; })] : [])).filter(Boolean);
    const b = y.find((s) => s.r.sonuc === r.sonuc && s.r.bicim !== r.bicim && s.r.bicim && v.kartlar[r.sonuc].bicimler.length > 2), k = y.find((s) => s.r.sonuc !== r.sonuc && tdv(s) && !gorulen.has(s.r.sonuc)); // yetiyi kaldırınca yalnız "ekibe sor" çıkıyorsa sorulmaz: öğretmez
    if (b) sec.push({ ...b, bicimSor: true }); else if (k) { gorulen.add(k.r.sonuc); sec.push(k); }
    const a = karistir(ayni, tohum, (x) => x.id + x.yeni).find((s) => s.r.bicim === r.bicim && !sec.some((x) => x.id === s.id)); if (a) sec.push(a);
  }
  if (guvenli) { const g = karistir(v.guvenlik.filter((x) => x.sinif !== 'bildir'), tohum, (x) => x.id).map((x) => dene({ tur: 'guvenlik', id: x.id }, (y) => { y.guvenlik[x.id] = 'evet'; })).find((s) => s && s.r.sonuc !== r.sonuc); if (g) sec.push(g); }
  const l = [ilk, belirleyen(v, hesap, { h, r }, yol, tohum), ...sec].filter(Boolean);
  if (tedavi && guvenli && i % 2 && iletisimSorulur(v.konu) && h.yetiler['anlama-komut'] !== 'yok') l.push({ ...iletisimSorusu(tohum, (i - 1) / 2), h, r });
  return l.map((s, n) => (s.secenekler ? s : { ...s, ...secenekYap(v, { h, r, bulgu }, s, tohum + n) }));
}

// ---------- vaka listesi ve kartları ----------
// Listeye giren vakalar: kararı çıkan, üçten çok soru üreten, formu dolu olanlar
export function vakaListesi(v, hesap, say = {}) {
  const gorulen = new Set();
  return v.testler.map((t, i) => i).filter((i) => {
    const veri = JSON.stringify(v.testler[i].degisen); if (gorulen.has(veri)) return false; gorulen.add(veri); // aynı hasta iki kez listelenmez
    const h = hastaYap(v, v.testler[i]), r = karar(v, h);
    return r.sonuc !== EKSIK && (say[i] ??= sorular(v, hesap, i).length) > 3 && !v.guvenlik.some((g) => durum(h.guvenlik[g.id]) === 'bakilmadi') && !v.form.some((id) => { const g = v.girdiler.find((q) => q.id === id); return g && !g.ekDurum && !g.yalnizNot && !g.sorKosul && durum(h.girdiler[id]) === 'bakilmadi' && g !== tarafGirdi(v); });
  });
}
export function yetiBaslik(id) {
  const [a, b] = id.split(':');
  return YETI[id]?.[0] || (a === 'istemli-kas' ? `İstemli kasılma: ${KAS[b] || b}` : a === 'ekipman' ? EKIPMAN[b] || b : a === 'duyu' ? `Duyu: ${BOLGE[b] || b}` : a === 'eklem-acikligi' ? `Hareket açıklığı: ${BOLGE[b] || b}` : id);
}
// Kartta parantezli açıklama gösterilmez. Yalnız ölçümü ayıran kısa parantez (pasif, ameliyatlı) kalır.
const kartAd = (g) => (g.uzunAd || g.ad).replace(/\s*\((?![^)]{0,12}(pasif|aktif|ameliyat))[^)]*\)/g, '');
const OLUMSUZ = /^(yok|hayir|normal|negatif|uygun|oynuyor|sozle|komutla|aciliyor|iki-basamak|kendi-elsiz|simetrik-desteksiz)$/;
// Bir vakanın karta yazılabilecek bulguları, hepsi adıyla. Önce kararı açanlar, sonra o vakada değişenler, sonra ötekiler.
function kartAday(v, i, yetiAdi) {
  const { h, r, on, arka, evet } = anlat(v, i), t = h.hastaTaraf || 'sag', yan = (x) => (nesne(x) && !('durum' in x) ? x[t] : x), oku = (id) => yan(r.h.girdiler?.[id] ?? h.girdiler[id]);
  const metin = (id) => { const g = v.girdiler.find((q) => q.id === id); if (!g || (g.yalnizNot && !g.ekDurum) || /yonlendirme$|taraf$|\.boy$|\.yas$|tortikolis\.girdi\.ay$/.test(id) || (g.sorKosul && kosul(g.sorKosul, r.h) !== true)) return ''; const x = oku(id); return durum(x) === 'bakilmadi' || (g.ekDurum && x !== 'var') ? '' : `${kartAd(g)}: ${deger(g, x).replace(' MRC 0-5', '/5').replace(' puan', '')}`; };
  const ac = acan(v, r), acik = ac.filter((id) => !/komut|anlama|izni|izin|uygun|thompson/.test(id) && !OLUMSUZ.test(oku(id))), degisen = v.testler[i].degisen;
  // Yeti iki yanlı tutuluyorsa öbür yan da yazılır: iki vaka yalnız onda ayrılabilir
  const yap = (d) => (d === 'yok' ? 'yapamıyor' : 'kısmen'), yeti = (id) => { const x = h.yetiler[id], d = yan(x), o = nesne(x) ? x[t === 'sag' ? 'sol' : 'sag'] : undefined, ad = yetiAdi(id), l = []; if (d && d !== 'var') l.push(o === d ? `${ad}, iki yan: ${yap(d)}` : `${ad}: ${yap(d)}`); if (o && o !== 'var' && o !== d) l.push(`${ad}, öbür yan: ${yap(o)}`); return l; };
  const gecmis = Object.entries(h.izlem || {}).filter(([, d]) => d === 'iki-kez-degismedi').map(([id]) => `İki seansta sonuç vermeyen: ${v.kartlar[id]?.baslik || 'başka bir tedavi'}`);
  const l = [...acik.map(metin), ...Object.keys(degisen.girdiler || {}).map(metin), ...gecmis, ...Object.keys(degisen.yetiler || {}).flatMap(yeti), ...[...ac, ...on, ...arka.toReversed()].map(metin), ...evet.map((g) => `Uyarı sorusuna evet: ${g.soru.replace(/( var)? m[ıiuü]?\?$|\?$/, '')}`), ...Object.keys(h.girdiler).map(metin), ...Object.keys(h.yetiler).flatMap(yeti)];
  const ay = oku('tortikolis.girdi.ay'), yas = oku('ortak.girdi.yas');
  return { form: v.form.map(metin).filter((x) => x && !/: (Yok|Hayır)\b/.test(x)), yas: typeof ay === 'number' ? `${ay} aylık` : typeof yas === 'number' ? `${yas} yaşında` : '', acik: acik.map(metin).filter(Boolean), l: [...new Set(l.filter(Boolean))] };
}
// Kartta yaş ve o vakayı kendi yoluna götüren 1-2 bulgu yazar. Bir konuda iki kart aynı metni taşımaz: aynıysa ayıran bulgu eklenir.
export function kartMetinleri(v, liste, yetiAdi) {
  const k = liste.map((i) => kartAday(v, i, yetiAdi)), ortak = k.length > 1 ? k[0].l.filter((x) => k.every((q) => q.l.includes(x))) : [];
  const bulgu = k.map((q) => { const acik = q.acik.filter((x) => !ortak.includes(x)); return acik.length ? acik.slice(0, 2) : q.l.filter((x) => !ortak.includes(x)).slice(0, 1); }), ek = k.map(() => []);
  const yazi = (n) => JSON.stringify([k[n].yas, ...bulgu[n], ...ek[n]].sort());
  for (let tur = 0; tur < 30; tur++) {
    const g = {}; k.forEach((q, n) => (g[yazi(n)] ??= []).push(n));
    let degisti = false;
    for (const ayni of Object.values(g).filter((x) => x.length > 1)) for (const n of ayni) { const f = k[n].l.find((x) => !bulgu[n].includes(x) && !ek[n].includes(x) && !ayni.every((m) => k[m].l.includes(x))); if (f) { ek[n].push(f); degisti = true; } }
    if (!degisti) break;
  }
  // Ayıran bulgu başlığa geçer, başlıkta en çok iki bulgu durur. Üstteki "hepsinde aynı" satırında yalnız form bilgisi yazar.
  return { ortak: k.length > 1 ? k[0].form.filter((x) => ortak.includes(x)) : [], kartlar: k.map((q, n) => { const l = [...ek[n], ...bulgu[n]]; return { yas: q.yas, bulgu: l.slice(0, 2), ek: l.slice(2) }; }) };
}

// ---------- seçenekler: her biri uygulanabilir bir plan ----------
const metinler = (x) => [x].flat().filter(Boolean).map((p) => (typeof p === 'string' ? p : p.metin)).filter(Boolean);
const buyut = (s) => s && s[0].toLocaleUpperCase('tr') + s.slice(1), sade = (s) => s.toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}]/gu, '');
// Uygulama satırı: pozisyon ve kartın "yap" metni, tam cümlelerle, en çok 190 harf
function uygulama(b, id) {
  const p = planSatiri(id, b.id); if (p) return p;
  const durus = tekParca(b.durus), yap = metinler(b.yap).flatMap((x) => x.split(/(?<=[^\d\s][.!?])\s+(?=[\p{Lu}\d])/u)).map((x) => x.replace(/\.$/, '')).filter((x) => !/^(Rehber|Bunlar genel)/.test(x)), l = [];
  for (const c of [durus, ...(yap.join('').length < 25 ? [b.ad] : []), ...yap]) { const t = sade(c || ''); if (!t || l.some((x) => sade(x).includes(t))) continue; if (l.length && [...l, c].join('. ').length > 190) break; for (let i = l.length; i--;) if (t.includes(sade(l[i]))) l.splice(i, 1); l.push(buyut(c)); }
  return l.join('. ');
}
const ilkCumle = (s) => s.split(/(?<=[^\d\s]{2}[.!?])\s/)[0].replace(/\.$/, '');
const tekParca = (x) => (metinler(x)[0] ? ilkCumle(metinler(x)[0]) : '');
// Doz satırında rakam taşıyan ilk cümle yazılır, yoksa ilk cümle
const rakamli = (x) => { const l = metinler(x).flatMap((y) => y.split(/(?<=[^\d\s]{2}[.!?])\s/)).map((y) => y.replace(/\.$/, '')); return l.find((y) => /\d/.test(y)) || l[0] || ''; };
export function dozYaz(k, bicim, h) {
  for (const d of k.dozlar || []) {
    if ((d.bicimler && !d.bicimler.includes(bicim)) || (d.eger && kosul(d.eger, h) !== true)) continue;
    const q = Object.fromEntries(['set', 'tekrar', 'siklik', 'sure'].map((a) => [a, rakamli(d[a])])), sayi = (x, ad) => (/^[\d\s,-]+$/.test(x) ? `${x} ${ad}` : x.replace(/^(\d+(?:-\d+)?)(?=, )/, `$1 ${ad}`));
    const l = [q.set && sayi(q.set, 'set'), q.tekrar && sayi(q.tekrar, 'tekrar'), q.siklik, q.sure].filter((x) => x && !/kaynakta yok/i.test(x)); if (l.length) return klinikDoz(l.join('; '));
  }
  return '';
}
const UYARI = { 'ortak.sonuc.acil': ['Acil servise gönder', 'Tedavi yapılmaz. Hasta yalnız bırakılmaz.'], 'ortak.sonuc.bugun-hekim': ['Aynı gün hekime ulaştır', 'Bugün yük, germe ya da mobilizasyon yok. Yeni bulgu yazılıp hekime iletilir.'], 'ortak.sonuc.beklet': ['Yeni yükü beklet, hekime yaz', 'Yalnız oturarak ya da yatarak, ağrısız ve zaten güvenle yaptığı hareket sürer.'] };
// Bir işi teknik satırlarıyla yazar: hedef yapı, uygulama, doz. Yönlendirmede kime, ne zaman, bu arada ne yapılır.
export function plan(v, id, h, bicim) {
  if (UYARI[id]) return { ad: UYARI[id][0], satir: [['', UYARI[id][1]]] };
  const o = v.sonuclar[id], k = v.kartlar[id] && metinSuz(v.kartlar[id], h, bicim);
  if (k) {
    const b = k.bicimler.find((x) => x.id === bicim) || k.bicimler[0], ad = b.baslik || k.baslik;
    return { ad, satir: [['Hedef', tekParca(k.hedefYapi)], ['Uygulama', uygulama(b, id)], ['Doz', dozYaz(k, b.id, h)]].filter((x) => x[1]) };
  }
  if (!o) return null;
  const kime = tekParca(o.kime), sure = tekParca(o.sure);
  return { ad: kime ? `Yönlendir: ${kime}` : o.baslik, satir: [['Ne zaman', sure], ['Bu arada', tekParca(o.bugun)]].filter((x) => x[1]) };
}
const uygun = (v, id, h) => { const k = kapi(v, id, h, new Set(), false); return k.sonuc === id ? k.bicim : null; };
const tedaviMi = (v, id) => v.kartlar[id]?.tur === 'tedavi';
function secenekYap(v, { h, r, bulgu }, s, tohum) {
  if (s.bicimSor) {
    const k = metinSuz(v.kartlar[r.sonuc], s.r.h), l = [s.r.bicim, r.bicim]; for (const b of karistir(k.bicimler.map((x) => x.id), tohum)) if (l.length < 4 && !l.includes(b)) l.push(b);
    // Başlık pozisyon ve teknik, altı uygulama ayrıntısı. İki seçenek aynı başlıyorsa ayırt eden bölüm başlığa geçer.
    const ham = karistir(l, tohum).map((id) => { const t = uygulama(k.bicimler.find((x) => x.id === id), r.sonuc), [ad, ...ek] = t.split(/(?<=[^\d\s][.;]) /); return { id, t: t.replace(/[.;]$/, ''), ad: ad.replace(/[.;]$/, ''), ek: buyut(ek.join(' ')) || '', doz: dozYaz(k, id, s.r.h) }; });
    const ayniAd = (x) => ham.some((y) => y !== x && y.ad === x.ad), ayniDoz = ham.every((y) => y.doz === ham[0].doz);
    return { dogru: s.r.bicim, secenekler: ham.map((x) => ({ id: x.id, bicim: x.id, ad: !ayniAd(x) ? x.ad : ham.filter((y) => y.ek === x.ek).length === 1 && x.ek ? x.ek.replace(/[.;]$/, '') : x.t, satir: [ayniAd(x) ? (ham.filter((y) => y.ek === x.ek).length === 1 && x.ek ? ['Uygulama', x.ad] : null) : x.ek.startsWith('Yük: ') ? ['Yük', buyut(x.ek.slice(5))] : ['Uygulama', x.ek], ['Doz', ayniDoz ? '' : x.doz]].filter((y) => y?.[1]) })) };
  }
  const dogru = s.r.sonuc, l = [], ekle = (id, bicim) => { const p = l.length < 4 && !l.some((x) => x.id === id) && plan(v, id, s.r.h, bicim); if (p && !l.some((x) => x.ad === p.ad)) l.push({ id, bicim, ...p }); };
  ekle(dogru, s.r.bicim);
  // Yakın tedaviler önce: tek bulgu değişse ilk iş olacak olanlar. Hastanın yapamayacağı iş ancak başka tedavi kalmayınca çeldirici olur, yanıttan sonra öyle yazılır.
  const yakin = [...new Set([r.sonuc, ...karistir(bulgu, tohum, (x) => x.id + x.yeni).map((x) => x.r.sonuc)])], hepsi = [...yakin, ...karistir(Object.keys(v.kartlar), tohum)];
  const tedavi = (n) => { for (const zorla of [false, true]) for (const id of hepsi) if (n > 0 && tedaviMi(v, id) && !l.some((x) => x.id === id)) { const b = uygun(v, id, s.r.h), once = l.length; if (b || zorla) ekle(id, b || undefined); if (l.length > once) { n--; if (!b) l.at(-1).yapamaz = true; } } };
  if (UYARI[dogru]) { for (const id of Object.keys(UYARI)) if (l.length < 4) ekle(id); tedavi(1); } else if (!tedaviMi(v, dogru)) { tedavi(2); for (const id of [...yakin, ...karistir(Object.keys(v.sonuclar), tohum), 'ortak.sonuc.bugun-hekim', 'ortak.sonuc.beklet']) if (!tedaviMi(v, id) && id !== EKSIK && !/kapsam-disi|tani-bekle/.test(id) && (UYARI[id] || v.kartlar[id] || v.sonuclar[id]?.kime)) ekle(id); } else tedavi(3);
  for (const id of [...hepsi, ...Object.keys(UYARI)]) if (l.length < 4 && !/\.ek-|izlem$/.test(id) && v.kartlar[id]?.tur !== 'ek') ekle(id, tedaviMi(v, id) ? uygun(v, id, s.r.h) || undefined : undefined);
  return { dogru, secenekler: karistir(l, tohum, (x) => x.id) };
}

// Muayenesi biten vaka için aynı soru: plan seçenekleri, doğru yanıt motordan
export function ilkPlan(v, hesap, h, r, tohum = '') {
  const x = { ...h, girdiler: h.girdiler }, yol = new Set(yolGirdileri(v, r)), bulgu = olculen(v, hesap, x, r).filter((g) => yol.has(g.id)).flatMap((g) => degistir(v, hesap, { h: x, r }, g)).filter((y) => !y.eksik && y.r.sonuc !== r.sonuc);
  return secenekYap(v, { h: x, r, bulgu }, { h: x, r }, v.konu + tohum);
}

// Tek bulgu değişince karar ne oluyor. EKSIK ya da çelişkili hâller sayılmaz.
function degistir(v, hesap, { h, r }, g) {
  const d = [...new Set([...(g.secenekler || [g.enaz, g.encok, ...(g.bantlar || []).flatMap((b) => [b.enaz, b.encok])]), ...v.testler.map((t) => t.degisen.girdiler?.[g.id])])].filter((x) => x != null && !nesne(x) && durum(x) === 'deger' && x !== h.girdiler[g.id]), l = []; if (g.tur === 'sayi') d.sort((a, b) => Math.abs(a - h.girdiler[g.id]) - Math.abs(b - h.girdiler[g.id])); // en yakın değer önce
  for (const x of d) {
    const y = structuredClone(h), once = hesap?.hesapla?.({}, h.girdiler) || {}; y.girdiler[g.id] = x; const son = hesap?.hesapla?.({}, y.girdiler) || {}; for (const k of Object.keys(son)) if (son[k] !== once[k]) y.girdiler[k] = son[k];
    if (celiski(v, { ...y, taraf: h.hastaTaraf || 'sag' }) || uyumsuz(v, hesap, h, y, g.id)) continue; try { const q = karar(v, y); l.push({ id: g.id, eski: h.girdiler[g.id], yeni: x, r: q, eksik: q.sonuc === EKSIK, ayni: q.sonuc === r.sonuc && q.bicim === r.bicim }); } catch { l.push({ eksik: true }); }
  }
  return l;
}
const olculen = (v, hesap, h, r) => { const t = new Set([...hesaplananlar(v, hesap), ...(v.turetilen || []).map((x) => x.id)]); return v.girdiler.filter((g) => !t.has(g.id) && !g.yalnizNot && !v.form.includes(g.id) && !g.ekDurum && !/celiski|ikinci-ziyaret/.test(g.id) && !nesne(h.girdiler[g.id]) && durum(h.girdiler[g.id]) === 'deger' && !(g.sorKosul && kosul(g.sorKosul, r.h) !== true)); };
// "Kararı hangi bulgu belirledi?" Doğru: değişince ilk işi değiştiren tek bulgu. Ötekiler hangi değeri alırsa alsın karar aynı kalır.
function belirleyen(v, hesap, x, yol, tohum) {
  if (!tedaviMi(v, x.r.sonuc) || !v.guvenlik.every((g) => x.h.guvenlik[g.id] === 'hayir')) return null;
  const l = karistir(olculen(v, hesap, x.h, x.r), tohum + 'b', (g) => g.id).sort((a, b) => yol.has(b.id) - yol.has(a.id)); let dogru = null; const yanlis = [];
  // Yalnız olumlu bulgu kararı belirler: eleme sorusu, izin ve komut anlama doğru yanıt olmaz.
  const ac = acan(v, x.r), olumsuz = (g) => /komut|anlama|izni|izin|uygun|thompson/.test(g.id) || /^(yok|hayir|normal|negatif|uygun|oynuyor|sozle|komutla|aciliyor|iki-basamak|kendi-elsiz|simetrik-desteksiz)$/.test(x.h.girdiler[g.id]), aday = ac.map((id) => l.find((g) => g.id === id)).filter((g) => g && !olumsuz(g)); if (!aday.length) return null;
  for (const g of [...aday, ...l.filter((g) => !aday.includes(g))]) {
    if (dogru && yanlis.length === 3) break; if (!dogru && !aday.includes(g)) return null; if (dogru && ac.includes(g.id)) continue; const d = degistir(v, hesap, x, g), f = d.filter((y) => !y.eksik && !y.ayni && y.r.sonuc !== x.r.sonuc);
    if (f.length && !dogru) dogru = { g, f: f.find((y) => tedaviMi(v, y.r.sonuc)) || f[0] }; else if (d.length && d.every((y) => !y.eksik && y.ayni) && yanlis.length < 3) yanlis.push({ ...g, olsa: (d.filter((y) => y.yeni !== g.enaz && y.yeni !== g.encok).at(-1) || d.at(-1)).yeni });
  }
  if (!dogru || yanlis.length < 2) return null;
  return { tur: 'belirleyen', h: x.h, r: x.r, dogru: dogru.g.id, olurdu: dogru.f, secenekler: karistir([dogru.g, ...yanlis], tohum + 'c', (g) => g.id).map((g) => ({ id: g.id, ad: g.uzunAd || g.ad, girdi: g.id, ...('olsa' in g ? { olsa: g.olsa } : {}) })) }; // olsa: denenip kararı değiştirmediği görülen başka yanıt
}
// Yanlış seçeneğin yeri: bu hastada hangi tek bulgu farklı olsaydı ilk iş o olurdu. Yanıttan sonra hesaplanır.
export function nerede(v, hesap, s) {
  const c = {}, aranan = new Set(s.secenekler.map((x) => x.id).filter((x) => x !== s.dogru)); if (s.bicimSor || s.tur === 'iletisim' || s.tur === 'belirleyen' || s.tur === 'guvenlik') return c;
  const ac = acan(v, s.r), l = olculen(v, hesap, s.h, s.r); // kararı açan bulgu önce denenir
  for (const g of [...l.filter((x) => ac.includes(x.id)), ...l.filter((x) => !ac.includes(x.id))]) for (const y of degistir(v, hesap, s, g)) if (!y.eksik && aranan.has(y.r.sonuc) && !c[y.r.sonuc]) c[y.r.sonuc] = { id: y.id, eski: y.eski, yeni: y.yeni };
  return c;
}
