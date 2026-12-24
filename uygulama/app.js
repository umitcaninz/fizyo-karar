import { durum, kararHasta, hastaYap, metinSuz } from '../js/karar.js?v=8b2993d6bd';
import { ILETISIM, ILETISIM_NOT, TEDAVI, gozlem, gozlemGoster, iletisimDurum, iletisimSorulur, iletisimYaz, komutGirdisi, muayeneNot } from '../js/iletisim.js?v=8b2993d6bd';
import { TARAF, taraflar, ikiYanli, nesne, oku, yaz, yeniHasta, sayiOku, bant, deger, yetiYanlari, hamHesapla, sirada, kosulTutar, tarafGirdi, tarafYaz, formAlanlari, hesaplananlar, celiski, tuhafSayi, yeniSeans } from '../js/hasta.js?v=8b2993d6bd';
import { YETI, KAS, EKIPMAN, BOLGE, SONUCLAR, SOZLUK } from '../kaynak/ortak.mjs?v=8b2993d6bd';
import { Sahne, modeldeVar } from '../js/uc.js?v=8b2993d6bd';
import * as depo from '../js/depo.js?v=8b2993d6bd';
import { anlat, sorular, adi, nerede, acan, ilkPlan } from '../js/pratik.js?v=8b2993d6bd';
import { latince, latinceYap, EK_SOZLUK } from '../js/terim.mjs?v=8b2993d6bd'; import { kartAdla } from '../js/kart-ad.mjs?v=8b2993d6bd';
import { seslendir } from '../js/ses.js?v=8b2993d6bd'; import { RESIM } from '../js/figur.js?v=8b2993d6bd'; import KONU_EK from '../js/konu-ek.mjs?v=8b2993d6bd';
import { tedaviHareketi, muayeneHareketi, adimHareketi, eklemYazi } from '../js/hareket.js?v=8b2993d6bd';
import { notYap, sema } from '../js/not.js?v=8b2993d6bd';
import { LISTE, notOku } from '../kaynak/notlar.mjs?v=8b2993d6bd';

const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)], ana = $('#ana');
const e = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
// [ad, giriş grubu, hasta bul: kim, hasta bul: nerede]
const KI = 'Kas ve iskelet', SS = 'Sinir sistemi', AK = 'Ameliyat ve kırık';
const KONU = {
  bel: ['Bel ağrısı', KI, 'yetiskin', 'Bel, sırt'], boyun: ['Boyun ağrısı', KI, 'yetiskin', 'Boyun, baş'], omuz: ['Omuz ağrısı', KI, 'yetiskin', 'Omuz, dirsek, el'], dirsek: ['Dirsek ağrısı', KI, 'yetiskin', 'Omuz, dirsek, el'], 'karpal-tunel': ['Karpal tünel sendromu', KI, 'yetiskin', 'Omuz, dirsek, el'],
  'diz-kireclenme': ['Diz kireçlenmesi', KI, 'yetiskin', 'Diz'], meniskus: ['Menisküs sorunu', KI, 'yetiskin', 'Diz'], topuk: ['Topuk ağrısı', KI, 'yetiskin', 'Ayak'], 'ayak-bilegi': ['Ayak bileği burkulması', KI, 'yetiskin', 'Ayak'], fibromiyalji: ['Fibromiyalji', KI, 'yetiskin', 'Yaygın ağrı'], skolyoz: ['Skolyoz', KI, 'cocuk', 'Omurga'],
  inme: ['İnme', SS, 'yetiskin', 'Denge, yürüme, kuvvet'], parkinson: ['Parkinson hastalığı', SS, 'yetiskin', 'Denge, yürüme, kuvvet'], ms: ['Multipl skleroz', SS, 'yetiskin', 'Denge, yürüme, kuvvet'], omurilik: ['Omurilik yaralanması', SS, 'yetiskin', 'Denge, yürüme, kuvvet'], vestibuler: ['Baş dönmesi, vestibüler', SS, 'yetiskin', 'Boyun, baş'],
  cp: ['Serebral palsi', 'Çocuk', 'cocuk', 'Yürüme'], tortikolis: ['Konjenital tortikolis', 'Çocuk', 'cocuk', 'Bebekte boyun'],
  'kirik-sonrasi': ['Kırık sonrası', AK, 'yetiskin', 'Yeni ameliyat ya da kırık'], 'on-capraz': ['Ön çapraz bağ ameliyatı sonrası', AK, 'yetiskin', 'Yeni ameliyat ya da kırık'], 'diz-protezi': ['Diz protezi sonrası', AK, 'yetiskin', 'Yeni ameliyat ya da kırık'], 'el-tendon': ['El tendon onarımı sonrası', AK, 'yetiskin', 'Yeni ameliyat ya da kırık'],
  koah: ['KOAH', 'Solunum', 'yetiskin', 'Nefes darlığı'], dusme: ['Yaşlıda düşme', 'Yaşlı sağlığı', 'yetiskin', 'Denge, yürüme, kuvvet'],
};
for (const [k, x] of Object.entries(KONU_EK)) if (x.konu) KONU[k] ??= x.konu;
const tarafsiz = (konu) => KONU_EK[konu]?.taraf === false; // sağ-sol ayrımı kararı değiştirmeyen konu
const D = { konular: [], v: {}, h: null, sahne: null, gorulen: new Set(), secili: null, taraf: null, tumu: false, bul: {} };

// ---------- metin, terim, dayanak ----------
const terimler = (v) => ({ ...SOZLUK, ...EK_SOZLUK, ...(v?.sozluk || {}) });
let desen = null, desenV = null;
function terimDeseni() {
  const v = D.h && D.v[D.h.konu]?.v; if (desen && desenV === v) return desen; desenV = v; const m = new Map();
  for (const [t, x] of Object.entries(terimler(v))) for (const y of [t, ...(x[1] || [])]) m.set(y, t);
  const l = [...m.keys()].sort((a, b) => b.length - a.length).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return (desen = { m, r: new RegExp(`(?<![\\p{L}\\p{N}])(${l.join('|')})(?![\\p{L}\\p{N}])`, 'gu') });
}
const soruIsareti = (t) => `<button class="s" type="button" data-terim="${e(t)}" aria-label="${e(t)} nedir" aria-expanded="false">?</button>`;
// Metindeki her terimin yanına ? koyar. Bir bölümde aynı terim bir kez işaretlenir.
function m(s) {
  const { r, m: harita } = terimDeseni(); let son = 0, c = ''; const y = String(s ?? '');
  for (const x of y.matchAll(r)) { const t = harita.get(x[0]); c += e(y.slice(son, x.index)) + e(x[0]); son = x.index + x[0].length; if (!D.gorulen.has(t)) { D.gorulen.add(t); c += soruIsareti(t); } }
  return c + e(y.slice(son));
}
const bolum = (f) => { D.gorulen = new Set(); return f(); };
const DAY = { kaynak: 'kaynak', bizim: 'bizim öneri', genel: 'genel bilgi', yok: 'kaynakta yok' };
const day = (p) => (p.dayanak && p.dayanak !== 'yok' ? `<button type="button" class="day ${p.dayanak}" data-day="${e(JSON.stringify({ d: p.dayanak, k: p.kaynak || [], z: p.dogrulandi === false }))}">${DAY[p.dayanak]}</button>` : '');
const parca = (p) => (p.metin ? m(p.metin) + day(p) : '<span class="yok">Kaynakta yok</span>');
const tirnak = (s) => (/"/.test(s) ? e(s) : `“${e(s)}”`);
const cumle = (l) => (l || []).filter((p) => p.metin).map((p) => m(p.metin) + (/[.!?…]$/.test(p.metin.trim()) ? '' : '.') + day(p)).join(' ');
const liste = (l) => ((l || []).some((p) => p.metin) ? `<ul>${l.filter((p) => p.metin).map((p) => `<li>${parca(p)}</li>`).join('')}</ul>` : '');

// ---------- veri ----------
async function konuYukle(k) {
  if (D.v[k]) return D.v[k]; const b = D.konular.find((x) => x.id === k); if (!b) throw new Error('Konu yok');
  let [v, hesap] = await Promise.all([fetch(depo.adres(`agac/v2/${k}.json`)).then((r) => r.json()), b.hesap ? import(depo.adres(`kaynak/${k}/hesap.mjs`)) : null]);
  v = kartAdla(latinceYap(v, k), k); if (hesap?.HAM) hesap = { ...hesap, HAM: latinceYap(hesap.HAM, k) };
  v.sonuclar = { ...SONUCLAR, ...v.sonuclar }; for (const [id, x] of Object.entries(v.ortakSonuc || {})) v.sonuclar[id] = { ...v.sonuclar[id], ...x }; return (D.v[k] = { v, hesap });
}
let zaman = null; const bekleyen = new Set();
function kaydet() {
  if (D.h.vaka) return; const h = D.h; bekleyen.add(h); clearTimeout(zaman); zaman = setTimeout(() => gonder(), 250);
}
async function gonder(kapanis = false) {
  clearTimeout(zaman); const l = [...bekleyen]; bekleyen.clear();
  for (const h of l) try { await depo.koy(h, kapanis); } catch { bekleyen.add(h); duyur('Kayıt yazılamadı. Program açık mı?', 6000); }
}
addEventListener('pagehide', () => { if (bekleyen.size) gonder(true); });
let dz; function duyur(s, sure = 2600) { $('#duyuru').textContent = s; clearTimeout(dz); dz = setTimeout(() => { $('#duyuru').textContent = ''; }, sure); }
const git = (h) => { if (location.hash === h) ciz(); else location.hash = h; };
const yol = (x = '') => `#h/${D.h.id}${x ? '/' + x : ''}`;

// ---------- yönlendirme ----------
async function ciz() {
  kutuKapat(); D.sahne?.kapat(); D.sahne = null; const [a, b, c, d] = decodeURIComponent(location.hash.slice(1) || 'giris').split('/');
  $$('.ust nav a').forEach((x) => { if (x.getAttribute('href') === '#' + a) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
  try {
    if (a !== 'h') { D.h = null; $('#kim').textContent = ''; }
    if (a === 'yeni' && KONU[b]) { await konuYukle(b); D.h = { ...yeniHasta(b, crypto.randomUUID(), ''), akis: true, ...(tarafsiz(b) ? { taraf: 'sag' } : {}) }; await gonder(); D.h.taslak = true; history.replaceState(null, '', yol('form')); D.bellek = D.h; return cizHasta('form'); }
    if (a === 'h') {
      if (D.bellek?.id === b) D.h = D.bellek; else { await gonder(); const r = await depo.getir(b); if (!r) { duyur('Bu kayıt bulunamadı', 4000); return git('#giris'); } D.h = r; D.bellek = D.h; }
      await konuYukle(D.h.konu); if (!D.h.akis) { D.h.akis = true; D.h.guvenlik = {}; hamHesapla(D.v[D.h.konu].v, D.v[D.h.konu].hesap, D.h); } // eski kayıt: kaldırılan güvenlik ekranının yanıtları kararı kilitlemesin
      return cizHasta(c, d);
    }
    if (a === 'vaka') return c !== undefined ? await cizPratik(b, Number(c)) : await cizVaka(b);
    if (a === 'not') { cizNotlar(); if (LISTE.some((x) => x[0] === b)) await notAc(b); return; }
    if (a === 'kayit') return await cizKayit();
    cizGiris(); if (a === 'bul') $('#bulkutu').scrollIntoView();
  } catch (x) { console.error(x); ana.innerHTML = `<div class="iki"><div class="sol"><h1>Açılmadı</h1><p>${e(x.message)}</p><p><a class="alt" href="#giris">Hastalıklara dön</a></p></div><div class="sag"></div></div>`; }
}
function sayfa(html, baslik) { ana.innerHTML = html; document.title = (baslik ? baslik + ' - ' : '') + 'Fizyo Karar'; }

// ---------- giriş ----------
function cizGiris() {
  const grup = {}; for (const k of D.konular) if (KONU[k.id]) (grup[KONU[k.id][1]] ??= []).push(k.id); for (const g of Object.values(grup)) g.sort((a, b) => KONU[a][0].localeCompare(KONU[b][0], 'tr'));
  const G = (l) => l.filter((x) => grup[x]).map((x) => `<h2>${x}</h2><ul>${grup[x].map((k) => `<li><a href="#yeni/${k}" data-ad="${e(KONU[k][0])}">${e(KONU[k][0])}</a></li>`).join('')}</ul>`);
  sayfa(`<div class="giris"><div class="kapiA"><h1>Hastalıklar</h1><p class="ithaf">Fizyoterapist Öznur Yıldırım’a <span aria-hidden="true">♥</span></p>
    <div class="ara"><input id="ara" type="search" placeholder="Tanı yaz" aria-label="Hastalık ara" autocomplete="off" spellcheck="false"><span id="arasay" aria-live="polite">${D.konular.length} hastalık</span></div>
    <div class="liste"><div>${G([KI]).join('')}</div><div>${G(['Sinir sistemi', 'Çocuk']).join('<br>')}</div><div>${G([AK, 'Solunum', 'Yaşlı sağlığı']).join('<br>')}</div></div></div>
    <div class="kapiB" id="bulkutu"><div><h2 class="buyuk">Hastalık bul</h2><p>Hangi ağacı açacağını iki soruyla bul. Tanı koymaz.</p></div><div class="soru" id="soru" aria-live="polite"></div></div>
    <div class="kapiC"><img class="fig" src="${depo.adres('tasarim/img/govde.png')}" alt=""><h2>Vaka pratiği</h2><p>Kurgu hastayı oku. "Böyle olsaydı ne yapardın?" sorularını yanıtla.</p><a class="dugme" href="#vaka">Vaka seç</a></div></div>`);
  cizBul();
}
function cizBul() {
  const b = D.bul, l = D.konular.map((k) => k.id).filter((k) => KONU[k]), uyan = l.filter((k) => (!b.kim || KONU[k][2] === b.kim) && (!b.yer || KONU[k][3] === b.yer)), sat = (ad, deg, n) => `<button class="sat" type="button" data-bul="${deg}">${ad}<span>${n} hastalık</span></button>`;
  let h;
  if (!b.kim) h = `<h3>Hasta kim?</h3>${sat('Çocuk ya da ergen', 'kim:cocuk', l.filter((k) => KONU[k][2] === 'cocuk').length)}${sat('Yetişkin', 'kim:yetiskin', l.filter((k) => KONU[k][2] === 'yetiskin').length)}`;
  else if (!b.yer && uyan.length > 2) h = `<h3>Sorun nerede?</h3>${[...new Set(uyan.map((k) => KONU[k][3]))].map((y) => sat(y, 'yer:' + y, uyan.filter((k) => KONU[k][3] === y).length)).join('')}`;
  else h = `<h3>Açabileceğin ağaç</h3><ul>${uyan.map((k) => `<li><a class="alt" href="#yeni/${k}">${KONU[k][0]}</a></li>`).join('')}</ul>`;
  $('#soru').innerHTML = h + (b.kim ? `<p><button class="alt" type="button" data-bul="bas">Baştan</button> &nbsp; Listede yoksa bu uygulama o hasta için iş önermez. Hekim tanısıyla ilerle.</p>` : '');
}

// ---------- hasta sayfaları ----------
function cizHasta(ekran, alt) {
  const { v } = D.v[D.h.konu], s = sira(v, D.h); 
  if (!ekran) { ekran = s.ekran; alt = s.adim; }
  if (ekran === 'tedavi' && s.ekran !== 'tedavi') { if (D.h.vaka) { ekran = s.ekran; alt = s.adim; } else { sekmeler(v, s, ekran); D.s = s; scrollTo(0, 0); return cizEksik(v, s); } }
  if (!['form', 'muayene', 'tedavi'].includes(ekran)) { ekran = s.ekran; alt = s.adim; }
  if (ekran === 'muayene' && s.ekran === 'form') ekran = 'form';
  sekmeler(v, s, ekran);
  D.s = s; const h = yol(ekran + (ekran === 'muayene' && alt ? '/' + alt : '')); if (location.hash !== h) history.replaceState(null, '', h);
  scrollTo(0, 0); ({ form: cizForm, muayene: cizMuayene, tedavi: cizTedavi })[ekran]?.(v, s, alt) ?? null;
}
// Hangi ekranda olursan ol hastanın üç bölümü üstte: bilgi, muayene, tedavi
function sekmeler(v, s, ekran) {
  const h = D.h, ad = h.takma || (h.vaka ? 'Vaka' : 'Yeni hasta'), ilk = s.ekran === 'muayene' ? s.adim : v.adimlar.find((a) => adimBulgu(v, a).length)?.id || v.adimlar[0].id;
  const l = [['form', 'Hasta bilgisi', 'form', true], ['muayene', 'Muayene', 'muayene/' + ilk, s.ekran !== 'form'], ['tedavi', 'Tedavi', 'tedavi', s.ekran === 'tedavi' || !h.vaka]];
  $('#kim').innerHTML = `<b title="${e(v.ad || KONU[h.konu][0])}">${e(ad)}</b>${l.map(([id, a, y, acik]) => (acik ? `<a href="${yol(y)}" ${id === ekran ? 'aria-current="step"' : ''}>${a}</a>` : `<span>${a}</span>`)).join('')}`;
}
// Yarım kalan hasta: tedavi neden çıkmadı, ne eksik, kalan ölçümlere göre ne çıkabilir
function eksikler(v, h, s) {
  if (s.ekran === 'form') return [...(h.taraf ? [] : ['Etkilenen taraf']), ...formAlanlari(v, h).filter((g) => !g.yalnizNot && durum(h.girdiler[g.id]) === 'bakilmadi').map((g) => g.ad)];
  const a = s.adim === 'yeti' ? null : v.adimlar.find((x) => x.id === s.adim), yan = v.ikiTaraf && taraflar(h).length > 1 && s.taraf && a?.girdiler.some((x) => ikiYanli(v.girdiler.find((g) => g.id === x))) ? `, ${TARAF[s.taraf].toLocaleLowerCase('tr')}` : '';
  return a ? [a.ad + yan] : (s.yetiler || []).map((y) => yetiAd(y)[0]);
}
function cikabilir(v, h) {
  const say = {}; let c = 11; const r = () => (c = (c * 48271) % 2147483647) / 2147483647, val = (g) => (g.tur === 'sayi' ? Math.round(g.enaz + r() * (g.encok - g.enaz)) : g.secenekler[Math.floor(r() * g.secenekler.length)]);
  for (let n = 0; n < 60; n++) { const k = structuredClone(h); let s; for (let i = 0; i < 60; i++) { s = sirada(v, k); if (s.ekran !== 'muayene') break; if (s.adim === 'yeti') for (const y of s.yetiler) k.yetiler[y] = r() < 0.7 ? 'var' : 'yok'; else for (const id of s.girdiler) { const g = v.girdiler.find((x) => x.id === id); yaz(k, g, s.taraf, val(g)); } } if (v.kartlar[s.r?.sonuc]?.tur === 'tedavi') say[s.r.sonuc] = (say[s.r.sonuc] || 0) + 1; }
  return Object.entries(say).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id]) => v.kartlar[id].baslik);
}
function cizEksik(v, s) {
  const h = D.h, l = eksikler(v, h, s), form = s.ekran === 'form', ol = form ? [] : cikabilir(v, h);
  sayfa(bolum(() => `<div class="iki"><div class="sol"><h1>${form ? 'Hasta bilgisi eksik' : 'Muayene yarım'}</h1><p>Tedavi, kararı değiştiren ölçümler tamamlanınca çıkar.</p><div class="son"><a class="dugme" href="${yol(s.ekran + (s.adim ? '/' + s.adim : ''))}">Kaldığım yerden sürdür</a></div></div><div class="sag"><h2>${form ? 'Boş kalanlar' : 'Sıradaki ölçüm'}</h2><ul class="eksik">${l.map((x) => `<li>${m(x)}</li>`).join('')}</ul>${ol.length ? `<h2>${ol.length === 1 ? 'Bu bulgularla çıkacak tedavi' : 'Kalan ölçümlere göre çıkabilecek tedaviler'}</h2><ul class="eksik">${ol.map((x) => `<li>${m(x)}</li>`).join('')}</ul><p>Kesin seçim, yapılış ve doz son ölçümden sonra yazılır.</p>` : ''}${bulguListe(v) ? `<h2>Girdiğin bulgular</h2>${bulguListe(v)}` : ''}</div></div>`), form ? 'Hasta bilgisi eksik' : 'Muayene yarım');
}
// Kayıt listesinde her hastanın nerede kaldığı
async function kayitDurum(x) {
  try { const h = await depo.getir(x.id); if (!h || !KONU[h.konu]) return ''; const { v } = await konuYukle(h.konu); if (!h.akis) { h.akis = true; h.guvenlik = {}; } const s = sira(v, h), eski = D.h; D.h = h; const l = s.ekran === 'tedavi' ? [] : eksikler(v, h, s); D.h = eski;
    return s.ekran === 'tedavi' ? `${e((v.kartlar[s.r.sonuc] || v.sonuclar[s.r.sonuc]).baslik)}` : `${s.ekran === 'form' ? 'Bilgi eksik' : 'Muayene yarım'}: ${e(l.slice(0, 2).join(', '))}${l.length > 2 ? ` ve ${l.length - 2} soru daha` : ''}`; } catch { return ''; }
}
// Bir adımda girilmiş bulgular: [{ g, metin }]
const adimBulgu = (v, a) => a.girdiler.map((id) => v.girdiler.find((g) => g.id === id)).filter(Boolean).map((g) => ({ g, metin: taraflar(D.h).filter((t) => durum(oku(D.h, g, t)) !== 'bakilmadi').map((t) => `${ikiYanli(g) && taraflar(D.h).length > 1 ? TARAF[t] + ' ' : ''}${yazi(D.h, g, oku(D.h, g, t), t)}`).filter((x, i, l) => l.indexOf(x) === i).join(', ') })).filter((x) => x.metin);
const bulguListe = (v) => { const l = v.adimlar.map((a) => [a, adimBulgu(v, a)]).filter(([, b]) => b.length); return l.length ? `<ul class="bulgular">${l.map(([a, b]) => `<li><div><b>${e(a.ad)}</b><p>${b.map((x) => `${b.length > 1 || x.g.ad !== a.ad ? e(x.g.ad) + ': ' : ''}${e(x.metin)}`).join('<br>')}</p></div><a class="alt" href="${yol('muayene/' + a.id)}">Değiştir</a></li>`).join('')}</ul>` : ''; };
const bulguKesit = (v) => { const l = bulguListe(v); return l ? `<section class="girilen"><h2>Girdiğin bulgular</h2>${l}</section>` : ''; };
// Aralık olarak seçilen ölçüm sayı gibi yazılmaz: "Sarı bant (1-9°)"
const yaklasik = (h, id, t) => !!h.yaklasik?.[id]?.[t], birimKisa = (g) => (g.birim === 'derece' ? '°' : !g.birim || /puan|sayı|0-\d+$/.test(g.birim) ? '' : ' ' + g.birim);
const aralikAd = (g, s) => `${s.enaz === g.enaz && s.encok === 0 && /eksigi|kaybi/.test(g.id) ? `0${birimKisa(g)}` : s.enaz === g.enaz ? `${s.encok}${birimKisa(g)} ve altı` : s.encok === g.encok ? `${s.enaz}${birimKisa(g)} ve üstü` : s.enaz === s.encok ? `${s.enaz}${birimKisa(g)}` : `${s.enaz} ile ${s.encok}${birimKisa(g)}`}`;
const yazi = (h, g, x, t) => { const s = typeof x === 'number' && yaklasik(h, g.id, ikiYanli(g) ? t : 'tek') && araliklar(g)?.find((q) => x >= q.enaz && x <= q.encok); return s ? `${s.ad}, ${aralikAd(g, s)}` : deger(g, x); };
// Ağacın bantları, ağaçta bandı bölen bir eşik varsa oradan ikiye ayrılır. temsil: motora giden değer, ekranda sayı olarak gösterilmez.
const BOLEN = { 'ortak.girdi.ayak-bilegi-yukari-diz-duz': [5] };
function araliklar(g) {
  if (D.h?.konu !== 'cp' || g.tur !== 'sayi' || !(g.bantlar?.length > 1) || /yas$|kilo$|boy$/.test(g.id)) return null;
  const l = g.bantlar.flatMap((b) => { const k = (BOLEN[g.id] || []).find((x) => x > b.enaz && x <= b.encok); return k ? [{ ...b, encok: k - 1 }, { ...b, ad: b.ad === 'Kısıtlı' ? 'Hafif kısıtlı' : b.ad, enaz: k }] : [b]; });
  return l.map((b) => ({ ...b, temsil: b.enaz === b.encok ? b.enaz : b.enaz === g.enaz ? Math.max(b.enaz, b.encok - 10) : b.encok === g.encok ? Math.min(b.encok, b.enaz + 10) : Math.round((b.enaz + b.encok) / 2) }));
}
// Kart çizimleri hareketlidir. Hareketi azalt ayarında durur.
const cizimler = [], kartResmi = (f) => { let n = cizimler.indexOf(f); if (n < 0) n = cizimler.push(f) - 1; return `<svg viewBox="0 0 200 200" aria-hidden="true" data-cizim="${n}">${f(1.2)}</svg>`; };
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) setInterval(() => { if (!document.hidden) for (const x of $$('[data-cizim]')) x.innerHTML = cizimler[x.dataset.cizim](performance.now() / 1000); }, 50);
const sira = (v, h) => (h.vaka ? null : celiskiEkle(v, h)) || sirada(v, h);
const celiskiEkle = (v, h) => { const c = h.taraf && celiski(v, h); return c ? { ...c, r: kararHasta(v, h) } : null; };
function devam() { kaydet(); const s = sira(D.v[D.h.konu].v, D.h); if (s.taraf) D.taraf = s.taraf; D.tumu = false; D.secili = null; D.yetiler = null; git(yol(s.ekran + (s.adim ? '/' + s.adim : ''))); }

const secim = (ad, secenekler, x, ek = '') => `<div class="secim" role="group" aria-label="${e(ad)}">${secenekler.map(([d, a]) => `<button type="button" aria-pressed="${JSON.stringify(x) === JSON.stringify(d)}" ${ek} data-deger="${e(d)}">${e(a)}</button>`).join('')}</div>`;
const tuhafMetin = (h) => { const l = tuhafSayi(h); return l.length ? `${e(l.join(' '))} Yazımı bir daha kontrol et.` : ''; };
const formNe = (l, ek) => { const s = [['yas', 'yaş'], ['kilo', 'kilo'], ['boy', 'boy']].filter(([a]) => l.some((g) => g.id === 'ortak.girdi.' + a)).map(([, a]) => a); if (ek.length) s.push('ek hastalık'); const t = s.length > 1 ? `${s.slice(0, -1).join(', ')} ve ${s.at(-1)}` : s[0] || 'buradaki yanıtlar'; return t[0].toLocaleUpperCase('tr') + t.slice(1); };
const iletisimAlan = (h) => { if (!iletisimSorulur(h.konu)) return ''; const x = iletisimDurum(h); return `<div class="alan genis" data-g="iletisim"><span class="et">İletişim</span>${secim('İletişim', ILETISIM, x)}<p class="isa">${e(ILETISIM_NOT)}</p></div>`; };
function cizForm(v) {
  const h = D.h, tg = tarafGirdi(v), T = v.ikiTaraf ? [['iki', 'İki yan'], ['sag', 'Sağ'], ['sol', 'Sol']] : [['sag', 'Sağ'], ['sol', 'Sol'], ...(tg?.secenekler.includes('iki') ? [['iki:sag', 'İkisi de, sağ daha ağrılı'], ['iki:sol', 'İkisi de, sol daha ağrılı']] : [])], tx = tg && h.girdiler[tg.id] === 'iki' ? `iki:${h.taraf}` : h.taraf;
  const alan = (g) => { const x = h.girdiler[g.id]; return `<div class="alan" data-g="${g.id}"><span class="et" id="l-${g.id}">${m(g.ad)}</span>${g.tur === 'sayi' ? `<div class="sayi"><input type="number" inputmode="decimal" step="any" aria-labelledby="l-${g.id}" min="${g.enaz}" max="${g.encok}" value="${durum(x) === 'deger' ? x : ''}"><span>${e(g.birim === 'puan' ? '' : g.birim || '')}</span></div><p class="hata" hidden></p>` : secim(g.ad, g.secenekler.map((s) => [s, g.secenekAd?.[s] || s]), x)}${/yas$|kilo$|boy$|gmfcs|yonlendirme/.test(g.id) ? '' : `<div class="olmadi"><button type="button" data-durum="bilinmiyor" aria-pressed="${durum(x) === 'bilinmiyor'}">Bilinmiyor</button></div>`}</div>`; };
  const ek = v.girdiler.filter((g) => g.ekDurum), yanli = formAlanlari(v, h).filter((g) => g.id !== komutGirdisi(h.konu));
  sayfa(bolum(() => `<div class="iki"><div class="sol"><h1>${h.takma ? 'Hasta bilgisi' : 'Hasta oluştur'}</h1><p>${e(v.ad || KONU[h.konu][0])}. ${e(formNe(yanli, ek))} çıkacak işi ve dozunu değiştirir. Değişiklik kendiliğinden kaydedilir.</p><p>Gerçek ad yazma. Kayıt yalnız bu ${depo.yerel ? 'bilgisayarda' : 'tarayıcıda'} durur.</p><div class="son"><button class="dugme" type="button" data-is="form-bitti">${D.s?.ekran === 'tedavi' ? 'Tedaviye dön' : 'Muayeneye geç'}</button></div><p class="hata" id="eksik" role="alert"></p><p class="notk" id="tuhaf" role="status" ${tuhafSayi(h).length ? '' : 'hidden'}>${tuhafMetin(h)}</p></div>
    <div class="sag"><h2>Hasta</h2><div class="alanlar"><div class="alan"><label for="takma">Takma ad</label><input type="text" id="takma" maxlength="40" autocomplete="off" value="${e(h.takma)}" ${h.vaka ? 'disabled' : ''}></div>
    ${tarafsiz(h.konu) ? '' : `<div class="alan" data-g="taraf"><span class="et">${v.ikiTaraf ? 'Etkilenen bacak' : e(tg?.ad || 'Yakınmanın olduğu taraf')}</span>${secim('Taraf', T, tx)}</div>`}${iletisimAlan(h)}${yanli.map(alan).join('')}</div>
    ${ek.length ? `<h2>Bunların yanında ne var?</h2><p>Yalnız olanları işaretle. İşaretlemediğin yok sayılır.</p><div class="secim ekler">${ek.map((g) => `<button type="button" data-ek="${g.id}" aria-pressed="${h.girdiler[g.id] === 'var'}">${e(g.ad)}</button>`).join('')}</div>` : ''}${bulguListe(v) ? `<h2>Muayene bulguları</h2>${bulguListe(v)}` : ''}</div></div>`), 'Hasta oluştur');
}

// ---------- muayene ----------
const yetiAd = (id) => { const [a, b, ...q] = yetiHam(id); return [latince(a, D.h?.konu), latince(b, D.h?.konu), ...q]; };
function yetiHam(id) {
  if (YETI[id]) return YETI[id]; const [a, b] = id.split(':');
  if (a === 'istemli-kas') return ['İstemli kasılma: ' + (KAS[b] || b), 'Yer çekimine karşı kaldırıyorsa "var", yalnız kıpırdatıyorsa "kısmen".']; if (a === 'ekipman') return [EKIPMAN[b] || b, 'Bugün kullanabileceğin yerde var mı?', 0, 1];
  if (a === 'duyu') return ['Duyu: ' + (BOLGE[b] || b), 'Gözü kapalıyken hafif dokunmayı ayırt ediyor mu?']; if (a === 'eklem-acikligi') return ['Hareket açıklığı: ' + (BOLGE[b] || b), 'Eklem bu iş için yeterince, zorlamadan hareket ediyor mu?']; return [id, ''];
}
const girdilerinden = (d) => { const s = new Set(); JSON.stringify(d.satirlar, (k, x) => { if (x?.girdi) s.add(x.girdi); return x; }); return [...s]; };
function cizYol(v, r, simdi) {
  const h = D.h, bul = (id) => v.girdiler.find((x) => x.id === id), l = [], t = r.taraf;
  const y = (r.taraflar.find((x) => x.taraf === D.taraf) || r).yol;
  for (const x of y) { const d = v.dugumler[x.dugum]; if (d.satirlar.length < 2) continue; const g = girdilerinden(d).map(bul).filter(Boolean), dolu = g.filter((q) => durum(oku(h, q, D.taraf || t)) !== 'bakilmadi'); if (!dolu.length) continue; l.push({ ad: d.ad, n: d.satirlar.length, i: typeof x.satir === 'number' ? x.satir : 0, adim: v.adimlar.find((a) => g.some((q) => a.girdiler.includes(q.id)))?.id, form: g.some((q) => v.form.includes(q.id)), son: dolu.slice(0, 2).map((q) => `${q.ad.split(',')[0]}: ${yazi(h, q, oku(h, q, D.taraf || t), D.taraf || t)}`).join('. ') }); }
  const X = 50, R = 34, H = 82, yer = (n, i) => (n === 1 ? X : X - R + (2 * R * i) / (n - 1)), egri = (x) => `M${X} 11C${X} 30 ${x} 28 ${x} 46S${X} 74 ${X} ${H + 11}`;
  const dal = (n, i) => { const g = Math.min(n, 5), s = Math.min(i, g - 1); return `<svg viewBox="0 0 100 ${H}" preserveAspectRatio="xMidYMin meet" style="height:${H}px" aria-hidden="true">${[...Array(g)].map((_, k) => `<path d="${egri(yer(g, k))}" fill="none" stroke="#a3bccd"/><circle cx="${yer(g, k)}" cy="46" r="3.4" fill="#fff" stroke="#a3bccd"/>`).join('')}${i >= 0 ? `<path d="${egri(yer(g, s))}" fill="none" stroke="#430b22" stroke-width="3"/><circle cx="${yer(g, s)}" cy="46" r="6" fill="#430b22"/>` : ''}<circle cx="${X}" cy="11" r="7" fill="${i >= 0 ? '#430b22' : '#fff'}" stroke="#430b22" stroke-width="2"/></svg>`; };
  return `<aside class="yol" aria-label="Karar yolu"><h2>Karar yolu</h2><ol>${l.map((x) => `<li>${dal(x.n, x.i)}${x.adim || x.form ? `<button type="button" data-git="${x.adim ? 'muayene/' + x.adim : 'form'}">${e(x.ad)}</button>` : `<b>${e(x.ad)}</b>`}<p>${e(x.son)}</p></li>`).join('')}<li class="simdi">${dal(3, -1)}<b>${e(simdi)}</b><p>Şimdi bakılıyor</p></li><li><svg viewBox="0 0 100 52" style="height:52px" aria-hidden="true"><rect x="42" y="4" width="16" height="16" fill="#fff" stroke="#1b5a86" stroke-width="2"/></svg><b>İlk iş</b><p>Yol bitince çıkar</p></li></ol></aside>`;
}
function sahneAyar(a) {
  const h = D.h, v = D.v[h.konu].v, s = a.sahne, t = D.taraf, ham = (id) => { const x = h.ham[id]; return nesne(x) ? x[t] : x; }, d = (x) => (typeof x === 'number' ? x : 0);
  const al = (x) => { if (typeof x === 'number') return x; if (x === 'diz/2') return al(s.d) / 2; if (x === '@secili') { const g = v.girdiler.find((q) => q.id === (D.secili && a.girdiler.includes(D.secili) ? D.secili : a.girdiler[0])); return d(oku(h, g, t)); } if (x === '@r1') return d(ham('r1-1')); if (typeof x === 'string' && x[0] === '@') return d(oku(h, v.girdiler.find((q) => q.id === x.slice(1)) || {}, t)); return 0; };
  const bukuk = s.b === '@secili' && /diz-bukuk$/.test(D.secili || ''), o = { ...s, b: al(s.b), d: bukuk ? 90 : al(s.d), k: bukuk ? 90 : al(s.k), y: al(s.y), taraf: t, etiket: [], cizgi: [] }; if (bukuk) o.yakin = 'alt';
  const yk = (id) => yaklasik(h, id, t); if (s.yay) { const r2 = oku(h, v.girdiler.find((q) => q.id === 'ortak.girdi.ayak-bilegi-yukari-diz-duz') || {}, t); if (s.b === '@r1') { if (typeof r2 === 'number') o.cizgi.push({ b: r2, metin: yk('ortak.girdi.ayak-bilegi-yukari-diz-duz') ? 'R2, aralık olarak' : `R2 ${r2}°`, renk: '#430b22', kesik: 1 }); if (typeof ham('r1-1') === 'number') o.cizgi.push({ b: ham('r1-1'), metin: `R1 ${ham('r1-1')}°`, renk: '#1b5a86' }); } else if (typeof oku(h, v.girdiler.find((q) => q.id === (D.secili && a.girdiler.includes(D.secili) ? D.secili : a.girdiler[0])), t) === 'number') o.cizgi.push({ b: o.b, metin: yk(D.secili) ? yazi(h, v.girdiler.find((q) => q.id === D.secili), o.b, t) : `${o.b}°`, renk: '#430b22' }); }
  else for (const [ek, alan] of [['b', s.b], ['d', s.d], ['k', s.k ?? s.y]]) { const kay = typeof alan === 'string' && alan[0] === '@' ? alan : ek === 'k' && typeof s.y === 'string' ? s.y : null; if (!kay) continue; const g = v.girdiler.find((q) => q.id === kay.slice(1)), x = g && oku(h, g, t); if (typeof x === 'number') o.etiket.push({ yer: ek, metin: yk(g.id) ? yazi(h, g, x, t) : `${/uzatma-eksigi/.test(g.id) ? `${ek === 'd' ? 'Diz' : 'Kalça'} ekstansiyon kısıtlılığı ${x}°` : eklemYazi(s.y && ek === 'k' ? 'y' : ek, x)}` }); }
  return o;
}
function cizMuayene(v, s, alt, tazele) {
  const h = D.h, r = s.r; if (alt !== 'yeti') D.yetiler = null; if (alt === 'yeti' || (!alt && s.adim === 'yeti')) return cizYeti(v, s);
  const a = v.adimlar.find((x) => x.id === alt) || v.adimlar.find((x) => x.id === s.adim); if (!a) return devam();
  if (!taraflar(h).includes(D.taraf)) D.taraf = s.taraf && s.adim === a.id ? s.taraf : taraflar(h)[0];
  const bul = (id) => v.girdiler.find((x) => x.id === id), hepsi = a.girdiler.map(bul).filter((g) => g && (!g.sorKosul || kosulTutar(g.sorKosul, h, D.taraf))), sor = r.taraflar.flatMap((x) => x.sorulacak || []).concat(s.adim === a.id ? s.girdiler || [] : []);
  const HAM = (D.v[h.konu].hesap?.HAM || []).filter((x) => x.adim === a.id), hes = new Set(HAM.length ? v.girdiler.filter((g) => a.girdiler.includes(g.id) && (h.turetti?.[D.taraf]?.includes(g.id) || (g.tur === 'sayi' && (D.v[h.konu].uretir ??= hesaplananlar(v, D.v[h.konu].hesap)).has(g.id)))).map((g) => g.id) : []);
  let gos = hepsi.filter((g) => !hes.has(g.id)); const ger = gos.filter((g) => sor.includes(g.id) || durum(oku(h, g, D.taraf)) !== 'bakilmadi'), gizli = gos.length - ger.length; if (!D.tumu && ger.length) gos = ger;
  const dogru = HAM.length ? gos.filter((g) => g.tur === 'sayi') : []; // elle girilen asıl ölçüm, hesaba giren öteki ölçümlerden önce durur
  D.a = a; D.gos = gos; if (!D.secili || !a.girdiler.includes(D.secili)) D.secili = gos[0]?.id || null;
  const yanli = taraflar(h).length > 1 && (a.girdiler.some((x) => ikiYanli(bul(x))) || HAM.some((x) => x.taraf)), ekg = (a.ek || []).map(bul).filter(Boolean), sonra = !s.adim || s.ekran === 'tedavi';
  const not = (s.taraf === D.taraf && s.not) || r.taraflar.find((x) => x.taraf === D.taraf)?.not, notVar = s.adim === a.id && not;
  const r2yak = a.id === 'hizli-germe' && yaklasik(h, 'ortak.girdi.ayak-bilegi-yukari-diz-duz', D.taraf), bosHam = h.vaka && [...hes, ...dogru.map((g) => g.id)].some((id) => durum(oku(h, bul(id), D.taraf)) === 'deger'), hamG = r2yak ? [] : bosHam ? HAM.filter((x) => { const q = h.ham[x.id]; return durum(nesne(q) ? q[D.taraf] : q) === 'deger'; }) : HAM;
  const il = iletisimDurum(h), ilNot = muayeneNot(il, a), soyle = il === 'yapamiyor' ? (/\?/.test(a.komut || '') ? 'Hastaya sorulmaz, yanıtını gözle ve yakınından al' : 'Komut verilmez, hareketi sen yaptır ya da gözle') : il === 'gostererek' ? 'Göster, kısaca söyle' : 'Hastaya söyle';
  const mh = a.sahne.yok ? adimHareketi(h.konu, a.id) : null, yok = a.sahne.yok && !mh; // bacak dışı adımlar hazır hareketle gösterilir
  const html = `<div class="muayene${yok ? ' yazisi' : ''}">${bolum(() => cizYol(v, r, a.ad))}<section class="orta">${bolum(() => `<div class="adimbas"><h1>${m(a.ad)}${yanli && taraflar(h).length > 1 ? `, ${TARAF[D.taraf].toLocaleLowerCase('tr')}` : ''}</h1><p>${m(a.nasil)}${day({ dayanak: a.dayanak, kaynak: a.kaynak })}</p></div>`)}
    <div class="sahne${yok ? ' yazili' : ''}" id="sahne">${bolum(() => yok ? `${a.komut ? `<p class="hedefyazi">${soyle}</p><p class="tirnak">${tirnak(a.komut)}</p>` : ''}${a.sahne.hedef ? `<p class="${a.komut ? 'hedefyazi' : 'tirnak'}">${a.komut ? 'Bakılan yapı: ' : ''}${m(a.sahne.hedef)}</p>` : ''}` : a.komut ? `<div class="soz"><span>${soyle}</span><p class="tirnak">${tirnak(a.komut)}</p></div>` : '')}
    <div class="dikkat"><p>${a.yanilt ? '<b>Yanıltır:</b> ' + bolum(() => m(a.yanilt)) : ''}</p>${yok ? '' : '<p><button type="button" class="dugme bos kucuk" data-is="oynat">Hareketi oynat</button><br>Yetişkin modeli, gösterim içindir. Sürükleyip çevir.<br>BodyParts3D, © The Database Center for Life Science, CC BY 4.0</p>'}</div></div></section>
    <section class="olcum" aria-label="Ölçüm"><div class="ic"><div class="bas2"><h2>Ölçüm</h2>${yanli ? `<div class="taraf" role="group" aria-label="Bacak">${['sag', 'sol'].map((t) => `<button type="button" data-taraf="${t}" aria-pressed="${D.taraf === t}">${TARAF[t]}</button>`).join('')}</div>` : ''}</div>
    ${ilNot ? `<p class="notk ilet"><b>${e(ILETISIM.find((x) => x[0] === il)[1])}.</b> ${e(ilNot)}</p>` : ''}${notVar ? `<p class="notk" role="alert">${e(not)}</p>` : ''}${s.beklerken && s.adim === a.id ? '<p class="notk">İlk iş belli. Beklerken ne çalışılacağını seçmek için bunu da ölç.</p>' : ''}
    ${bolum(() => dogru.map((g) => girdiHTML(g, oku(h, g, D.taraf), a.isaret?.[g.id])).join('') + (r2yak ? '<p class="notk">R2 aralık olarak seçildi, bu yüzden fark sayıyla hesaplanmaz. Hızlı germede gördüğünü seç.</p>' : '') + hamG.map((x) => girdiHTML({ ...x, tur: 'sayi', ham: true, taraf: x.taraf ? true : undefined }, nesne(h.ham[x.id]) ? h.ham[x.id][D.taraf] : h.ham[x.id])).join('') + [...hes].map((id) => { const g = bul(id), x = oku(h, g, D.taraf); const elle = RESIM[id] && !taraflar(h).some((t) => t === D.taraf && h.turetti?.[t]?.includes(id)); return elle ? girdiHTML({ ...g, yalnizAralik: true }, x) : g.tur === 'sayi' ? `<div class="fark"><b>${m(g.ad)}</b><output data-out="${id}">${durum(x) === 'deger' ? deger(g, x) : '-'}</output></div><p class="bantad" data-bant="${id}">${e(bant(g, x)?.ad || '')}</p>${durum(x) === 'deger' ? '' : `<div class="gir" data-g="${id}">${olmazHTML(g, x)}</div>`}` : ''; }).join('') + gos.filter((g) => !dogru.includes(g)).map((g) => girdiHTML(g, oku(h, g, D.taraf), a.isaret?.[g.id])).join('') + ekg.map((g) => girdiHTML(g, h.girdiler[g.id])).join(''))}
    ${gizli > 0 && !D.tumu ? `<p style="padding-top:12px"><button type="button" class="alt" data-is="tumu">Öteki ölçümler bu hastada gerekmedi, yine de göster</button></p>` : ''}
    ${yanli ? `<table class="mini"><tr><th></th><th>Sağ</th><th>Sol</th></tr>${[...hepsi, ...HAM.map((x) => ({ ...x, tur: 'sayi', ham: true }))].filter((g) => !hes.has(g.id) || g.tur === 'sayi').filter((g) => ['sag', 'sol'].some((t) => durum(g.ham ? h.ham[g.id]?.[t] : oku(h, g, t)) !== 'bakilmadi')).map((g) => `<tr><td>${e(g.ad)}</td>${['sag', 'sol'].map((t) => `<td>${e(g.ham ? deger(g, h.ham[g.id]?.[t]) : yazi(h, g, oku(h, g, t), t))}</td>`).join('')}</tr>`).join('')}</table>` : ''}
    <details class="oteki"><summary class="alt">Öteki muayene adımları</summary><ul>${v.adimlar.filter((x) => x.id !== a.id && x.girdiler.length).map((x) => `<li><button type="button" data-git="muayene/${x.id}">${e(x.ad)}</button></li>`).join('')}</ul></details></div>
    <div class="alt2">${h.vaka ? '<button class="dugme bos" type="button" data-is="vaka-olc">Hastayı ölç</button>' : ''}<button class="dugme" type="button" data-is="ilerle">${sonra ? 'Sonucu aç' : 'Kaydet ve ilerle'}</button></div></section></div>`;
  if (tazele) { // sahneyi yeniden kurmadan yalnız sağ ve sol sütunu tazeler
    const k = document.createElement('template'); k.innerHTML = html; const kay = $('.olcum').scrollTop, od = document.activeElement?.closest?.('.olcum [data-g]')?.dataset.g;
    $('.yol').replaceWith($('.yol', k.content)); yolKaydir(); $('.olcum').replaceWith($('.olcum', k.content)); $('.olcum').scrollTop = kay;
    if (od) { const q = $(`.olcum [data-g="${CSS.escape(od)}"]`); (q && ($('[aria-pressed=true]', q) || $('button,input', q)))?.focus({ preventScroll: true }); }
    if (D.sahne && !a.sahne.yok) D.sahne.goster(sahneAyar(a)); return;
  }
  sayfa(html, a.ad); yolKaydir();
  const acilmadi = (x) => { console.error(x); duyur('Üç boyutlu model açılamadı', 5000); };
  if (!a.sahne.yok) { D.sahne = new Sahne($('#sahne')); D.oynat = () => oynatAdim(D.sahne, a); D.sahne.goster(sahneAyar(a)).catch(acilmadi); }
  else if (mh) { D.sahne = new Sahne($('#sahne')); D.oynat = () => oynatHareket(D.sahne, mh, [], D.taraf); D.oynat().catch(acilmadi); }
}
const olmazHTML = (g, x) => { const s = durum(x); return `<div class="olmadi">${g.ister || g.tur === 'sayi' || s === 'yapamiyor' ? `<button type="button" data-durum="yapamiyor" aria-pressed="${s === 'yapamiyor'}">Yapamıyor</button>` : ''}<button type="button" data-durum="bilinmiyor" aria-pressed="${s === 'bilinmiyor'}">Ölçemedim</button></div>${s === 'yapamiyor' ? `<input class="neden" type="text" maxlength="120" aria-label="Neden yapamıyor" placeholder="Neden yapamıyor?" value="${e(x.neden || '')}">${gozlem(g) ? `<p class="isa">${m(gozlem(g))}</p>` : ''}` : gozlemGoster(iletisimDurum(D.h), g) ? `<p class="isa"><b>Bu hastada:</b> ${m(gozlem(g))}</p>` : ''}`; };
function girdiHTML(g, x, isaret) {
  const s = durum(x), dg = s === 'deger', b = bant(g, x), ad = `<div class="et" id="l-${g.id}">${m(g.ad)}</div>${isaret ? `<div class="isa">${e(isaret)}</div>` : ''}`;
  const olmaz = g.ham || g.yalnizNot ? '' : olmazHTML(g, x);
  const ar = g.ham ? null : araliklar(g), rs = RESIM[g.id], secili = ar && dg && ikiYanli(g) !== undefined && yaklasik(D.h, g.id, ikiYanli(g) ? D.taraf : 'tek');
  const arHTML = ar ? `<p class="isa arb">${g.yalnizAralik ? 'Gördüğünü seç' : 'Açıyı ölçmediysen gördüğünü seç'}</p><div class="kartlar${rs ? '' : ' duz'}">${ar.map((q, i) => `<button type="button" data-aralik="${i}" aria-pressed="${!!(dg && x >= q.enaz && x <= q.encok)}">${rs ? kartResmi(rs[i]) : ''}<b>${e(q.ad)}</b><small>${e(aralikAd(g, q))}</small></button>`).join('')}</div>` : '';
  const resimli = rs && !Array.isArray(rs) && g.secenekler ? `<div class="kartlar">${g.secenekler.map((q) => `<button type="button" data-deger="${e(q)}" aria-pressed="${x === q}">${rs[q] ? kartResmi(rs[q]) : ''}<b>${e(g.secenekAd?.[q] || q)}</b></button>`).join('')}</div>` : '';
  const ic = resimli || (g.yalnizAralik ? arHTML : '') || (g.puanlar ? `<div class="puan" role="group" aria-labelledby="l-${g.id}">${g.puanlar.map(([a, n], i) => `<button type="button" data-sayi="${g.enaz + i}" aria-pressed="${dg && x === g.enaz + i}"><i>${g.enaz + i}</i><span><b>${m(a)}</b><small>${e(n)}</small></span></button>`).join('')}</div>`
    : g.tur === 'sayi' ? `<div class="adet"><button type="button" data-ad="-1" aria-label="Azalt">−</button><div><input type="number" step="any" inputmode="decimal" min="${g.enaz}" max="${g.encok}" aria-labelledby="l-${g.id}" value="${dg ? x : ''}"><span>${e(g.birim === 'puan' ? '' : g.birim || '')}</span></div><button type="button" data-ad="1" aria-label="Artır">+</button></div>${ar ? arHTML : g.bantlar ? `<div class="bant">${g.bantlar.map((q) => `<i class="b${q.renk || ''}${q === b ? ' var' : ''}"></i>`).join('')}</div><p class="bantad">${e(b?.ad || '')}</p>` : ''}<p class="hata" hidden></p>`
      : secim(g.ad, g.secenekler.map((q) => [q, g.secenekAd?.[q] || q]), x));
  const yak = secili && g.tur === 'sayi' && !g.yalnizAralik ? `<p class="isa">Kutudaki ${e(deger(g, x))} seçtiğin aralıktan yazıldı, yaklaşıktır. Ölçtüysen düzelt.</p>` : '';
  return `<div class="gir${D.secili === g.id ? ' etkin' : ''}" data-g="${g.id}" ${g.ham ? 'data-ham="1"' : ''}>${ad}${ic}${yak}${olmaz}</div>`;
}
const yolKaydir = () => { const y = $('.yol'), s = $('.yol .simdi'); if (y && s) y.scrollTop = Math.max(0, s.offsetTop - y.clientHeight + s.offsetHeight + 90); };
const kismi = (v, id) => { let q = false; JSON.stringify(v.kartlar, (k, y) => { if (y?.yeti === id && y.enaz === 'destekle') q = true; return y; }); return q; };
function cizYeti(v, s) {
  const h = D.h; D.yetiler = [...new Set([...(D.yetiler || []), ...(s.yetiler || [])])]; if (!D.yetiler.length) return devam();
  D.taraf = s.taraf || D.taraf; const satir = (id) => { const [ad, nasil, , ek] = yetiAd(id), yn = yetiYanlari(v, h, id); return (yn || [null]).map((t) => { const x = t ? (nesne(h.yetiler[id]) ? h.yetiler[id][t] : h.yetiler[id]) : h.yetiler[id]; return `<li data-yeti="${e(id)}" ${t ? `data-yan="${t}"` : ''}><div><p>${m(ad)}${t ? `, ${TARAF[t].toLocaleLowerCase('tr')}` : ''}</p><p class="isa">${e(nasil)}</p></div>${secim(ad, !ek && (/kısmen/.test(nasil) || kismi(v, id)) ? [['var', 'Var'], ['destekle', 'Kısmen'], ['yok', 'Yok']] : [['var', 'Var'], ['yok', 'Yok']], x)}</li>`; }).join(''); };
  sayfa(`<div class="muayene" style="grid-template-columns:clamp(270px,21.4vw,360px) minmax(0,1fr)">${bolum(() => cizYol(v, s.r, 'Neyi yapabiliyor?'))}<section class="olcum"><div class="ic" style="padding:3vh 5vw">${bolum(() => `<div class="iki2"><h1 style="font-size:clamp(44px,4.4vw,80px);letter-spacing:-.055em;margin-bottom:.35em">Bunu yapabilir mi?</h1><p style="max-width:40em;margin-bottom:1.6em;font-size:1.1rem">Çıkan iş bunları istiyor. Yapamadığı bir şey varsa program o işi vermez, yapabileceği biçime geçer.</p><ul class="satirlar">${D.yetiler.map(satir).join('')}</ul></div>`)}</div>
    <div class="alt2" style="grid-template-columns:auto auto 1fr;padding:12px 5vw">${h.vaka ? '<button class="dugme bos" type="button" data-is="vaka-olc">Hastayı ölç</button>' : ''}<button class="dugme" type="button" data-is="ilerle">Kaydet ve ilerle</button></div></section></div>`, 'Yapabildikleri'); yolKaydir();
}

// ---------- tedavi ----------
const bh1 = (s) => s[0].toLocaleUpperCase('tr') + s.slice(1);
const sureli = (s) => /\d+ (hafta|gün|saat)|birkaç gün|bugün|hemen/i.test(s);
// "Hekim. Hekim, 2 hafta içinde" yinelemesini ve çift noktayı önler
const kimeSure = (yap, kime, sure) => { const k = (x) => x.toLocaleLowerCase('tr'), y = String(yap || '').trim().replace(/\.$/, ''), a = kime && !k(y).includes(k(kime)) ? kime : '', b = sure && !k(y).includes(k(sure)) ? sure : ''; return [y, [a, b && a ? k(b) : b].filter(Boolean).join(', ')].filter(Boolean).join('. '); };
// Kararı veren son bulgular, bu hastanın kendi sayılarıyla
const OLAGAN = /^(yok|hayir|normal|negatif|uygun|oynuyor|sozle|komutla|iki-basamak|tutunmadan|simetrik-desteksiz|olagan)$/;
function bulgular(v, r) {
  const l = [], ekle = (d) => { for (const id of girdilerinden(d)) { if (/yonlendirme$/.test(id)) continue; const g = v.girdiler.find((x) => x.id === id), x = r.h.girdiler[id]; if (g && durum(x) === 'deger' && !l.some((q) => q.g === g)) l.push({ g, x }); } };
  // Önce kararı açan satırların bulguları, yoksa son düğümün baktıkları. Ölçülen sayı öne, formdan gelen arkaya.
  for (const y of [...r.yol].reverse()) { if ((r.notlar || []).some((n) => n.dugum === y.dugum)) continue; const s = v.dugumler[y.dugum].satirlar[y.satir]; if (s && l.length < 8) ekle({ satirlar: [s.eger] }); }
  if (!l.length) for (const y of [...r.yol].reverse()) if (!l.length) ekle(v.dugumler[y.dugum]);
  // Normal çıkan bulgu tedaviyi seçtirmez: başka bulgu varken yazılmaz.
  const normal = ({ g, x }) => OLAGAN.test(x) || (typeof x === 'number' && bant(g, x)?.renk === 'y'), anlamli = l.filter((x) => !normal(x)); if (anlamli.length) l.splice(0, l.length, ...anlamli);
  const puan = ({ g }) => (v.form.includes(g.id) ? 1 : 0); l.sort((a, b) => puan(a) - puan(b)); l.length = Math.min(l.length, 3);
  return l.length ? `<p class="bulgu"><b>Bu hastada:</b> ${l.map(({ g, x }) => `${m(g.ad)}: ${e(yazi(D.h, g, x, r.taraf))}`).join('; ')}</p>` : '';
}
const kisa = (p) => (p?.metin || '').length <= 7;
function yanIs(v, x) { const k = metinSuz(v.kartlar[x.kart], D.s.r.h, x.bicim), b = k.bicimler.find((y) => y.id === x.bicim); return `<b>${m(b?.baslik || k.baslik)}</b>${b && b.ad !== k.baslik ? `${m(b.ad)}. ` : ''}${x.metin ? m(x.metin) : ''} ${(k.dozlar || []).filter((d) => (!d.eger || kosulTutar(d.eger, D.h, D.taraf || 'sag')) && (!d.bicimler || d.bicimler.includes(b?.id))).slice(0, 1).map((d) => [cumle(d.set) && `Set: ${cumle(d.set)}`, cumle(d.tekrar) && `Tekrar: ${cumle(d.tekrar)}`, cumle(d.siklik)].filter(Boolean).join(' ')).join('')}<details><summary class="alt">Yapılışı</summary>${['durus', 'el', 'yap'].map((a) => cumle(b?.[a])).filter(Boolean).map((q) => `<p>${q}</p>`).join('')}</details>`; }
function cizTedavi(v, s) {
  const h = D.h, r = s.r; if (h.vaka && !h.vaka.tahmin) return cizTahmin(v, r);
  D.taraf = r.taraf; const k = v.kartlar[r.sonuc] && metinSuz(v.kartlar[r.sonuc], r.h, r.bicim), son = v.sonuclar[r.sonuc], tahmin = h.vaka ? vakaSonuc(v, r) : '';
  const ekip = [...new Set([...(r.ekibeIlet || []).map((x) => `${m(kimeSure(x.metin, x.kime, x.sure))}${day(x)}`), ...(k?.ekip || []).filter((p) => p.metin).map(parca)])];
  const oteki = r.oteki?.length ? r.oteki.map((o) => { const ok = v.kartlar[o.sonuc] && metinSuz(v.kartlar[o.sonuc], o.h, o.bicim), os = v.sonuclar[o.sonuc]; return `<div class="${k ? 'notk' : 'oteki2'}" role="note"><h2>Öteki bacak, ${TARAF[o.taraf].toLocaleLowerCase('tr')}: ${m(ok?.baslik || os?.baslik || '')}</h2><p>${ok ? cumle(ok.neden) : `${o.ekMetin ? m(o.ekMetin) + ' ' : cumle([os?.neden].flat().filter((q) => q?.metin))} ${o.ekMetin && sureli(o.ekMetin) ? '' : m(kimeSure('', os?.kime, os?.sure))}`}</p></div>`; }).join('') : '';
  const sir = r.siradakiler.length ? `<section class="sir"><h2>Sıradakiler</h2><ul>${r.siradakiler.map((x) => `<li><b>${m(x.metin)}${x.taraf && r.taraflar.length > 1 ? ', ' + TARAF[x.taraf].toLocaleLowerCase('tr') : ''}</b>${m(x.neden)}${day(x)}</li>`).join('')}</ul></section>` : '', bek = r.beklerken.length ? `<section class="sir"><h2>Beklerken</h2><ul>${r.beklerken.map((x) => `<li>${yanIs(v, x)}</li>`).join('')}</ul></section>` : '';
  const kap = [...new Set((r.kapaliIs || []).map((x) => { const [a, b] = x.split('/'), q = v.kartlar[a]; return q && (b ? `${q.baslik}: ${q.bicimler.find((y) => y.id === b)?.ad || b}` : q.baslik); }).filter(Boolean))], yapma = `${(k?.yapma || son?.yapma || []).filter((p) => p.metin).map((p) => `<li>${parca(p)}</li>`).join('')}${kap.map((x) => `<li>Bugün kapalı: ${m(x)}</li>`).join('')}`;
  const uy = r.uyarilar.length ? `<section class="kirmizi"><h2>Bu hastada dikkat</h2><ul>${r.uyarilar.map((x) => `<li>${m(x)}</li>`).join('')}</ul></section>` : '', kesit = (ad, ic) => (ic ? `<section><h2>${ad}</h2>${ic}</section>` : '');
  const kay = `<div class="kaynaklar"><p><button type="button" class="alt" data-is="dayanak">${document.body.classList.contains('dayanakli') ? 'Dayanakları gizle' : 'Hangi bilgi nereden geliyor, göster'}</button></p><details><summary>Kaynaklar</summary><ul>${kaynakListe(v, k || son, r)}</ul></details>${v.kaynaklar.some((x) => /OGL|Open Government/.test(x.lisans || '')) ? '<p>NHS ve öteki İngiltere kamu kaynakları: Contains public sector information licensed under the Open Government Licence v3.0.</p>' : ''}<p>Acil durum soruları bu akışta sorulmaz. Yeni güçsüzlük, kırık kuşkusu, nöbet ya da ateş gibi bir durum varsa önce hekim.</p><p>Bu içeriği henüz hiçbir fizyoterapist onaylamadı. Kurgu hasta dışında kullanılmaz.</p></div>`;
  const notlar = (r.notlar || []).map((n) => ({ n, o: v.sonuclar[n.sonuc] || v.kartlar[n.sonuc] || {} })), dz1 = (x) => (typeof x === 'string' ? m(x) : cumle([x].flat().filter((p) => p?.metin)));
  const gorus = notlar.length ? `<div class="notk gorus" role="note"><h2>Ayrıca görüş iste</h2><ul>${notlar.map(({ n, o }) => (n.sonuc === 'ortak.sonuc.ekip-karar' ? `<li><b>${m(v.dugumler[n.dugum]?.ad || 'Bir bulgu')}</b> kesin sonuç vermedi, ağaç genel yoldan sürdü.</li>` : n.sonuc === 'ortak.sonuc.kapsam-disi' ? '<li><b>Yaş ağacın kaynaklarının dışında.</b> İş aynı ağaçtan seçildi, dozu yaşa göre sen ayarla.</li>' : v.kartlar[n.sonuc] ? `<li><b>${m(o.baslik)}.</b> ${cumle(o.bicimler.at(-1).yap)} ${cumle(o.dozlar.filter((q) => !q.bicimler).flatMap((q) => [...(q.siklik || []), ...(q.sure || []), ...(q.not || [])]).filter((p) => p.dayanak === 'kaynak'))}</li>` : `<li><b>${m(o.baslik || '')}</b> ${m(kimeSure('', o.kime, o.sure))}. ${o.yapma ? `Yapma: ${dz1(o.yapma)}` : ''}</li>`)).join('')}</ul></div>` : '';
  if (!k) {
    const g = (r.nedenler || []).map((id) => v.guvenlik.find((x) => x.id === id)).filter(Boolean), dz2 = (x) => (typeof x === 'string' ? `<p>${m(x)}</p>` : Array.isArray(x) ? x.filter((p) => p.metin).map((p) => `<p>${parca(p)}</p>`).join('') : ''), uyarili = son.tur === 'uyari';
    sayfa(bolum(() => `<div class="tedavi sonuc${uyarili ? ' uyarili' : ''}"><div class="tust"><h1 style="--bh:8vw">${m(son.baslik)}</h1><div class="ozet">${g.length ? g.map((x) => `<p class="engel">${e(kimeSure(x.yap, x.kime, x.sure))}</p><p>Neden: ${e(x.soru.replace(/ var mı\?.*$| mı\?.*$/, ''))}</p>`).join('') : dz2(son.neden)}${r.ekMetin ? `<p>${m(r.ekMetin)}</p>` : ''}${r.not ? `<p>${m(r.not)}</p>` : ''}${v.kartlar[r.nedenler?.[0]] ? `<p>"${m(v.kartlar[r.nedenler[0]].baslik)}" iki kez denendi, değişim olmadı. ${cumle(v.kartlar[r.nedenler[0]].degismezse.map((p) => (p.metin ? { ...p, metin: p.metin.split(/(?<=\.) /).filter((c) => !/[İi]lk kez|aynı iş çıkarsa/.test(c)).join(' ') } : p)))}</p>` : ''}${dz2(son.bugun)}${son.kime ? `<p>${m(son.kime)}${sureli(r.ekMetin || '') ? '' : son.sure ? ', ' + e(son.sure) : r.sure ? ', ' + e(r.sure.toLocaleLowerCase('tr')) : ''}</p>` : ''}</div></div>
      <div class="olc2"><p>${e(h.takma || 'Hasta')}, ${e(v.ad || '')}</p><div class="dgm"><a class="dugme bos" href="${yol('muayene/' + (sonAdim(v, r) || ''))}">Bulguyu değiştir</a><a class="dugme bos" href="${yol('form')}">Hasta bilgisi</a>${!h.vaka && v.kartlar[r.nedenler?.[0]] ? `<button class="dugme" type="button" data-is="ekip-gordu" data-kart="${e(r.nedenler[0])}">Ekip karar verdi, yeniden başla</button>` : ''}</div></div>${oteki}${tahmin}
      <div class="det">${bek}${kesit('Beklerken yapılabilir', dz2(son.beklerken))}${kesit('Ekibe ilet', [dz2(son.ekip), ekip.length ? `<ul>${ekip.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''].join(''))}${yapma ? `<section class="kirmizi"><h2>Şimdilik yapma</h2><ul>${yapma}</ul></section>` : ''}${kesit('Sonra', dz2(son.sonra))}${uy}${kesit('Bulgu değişseydi', yaOlsaydi(v, r))}</div>${bulguKesit(v)}${kay}</div>`), son.baslik); return;
  }
  const b = k.bicimler.find((x) => x.id === r.bicim), hd = r.h, dozlar = (k.dozlar || []).filter((d) => (!d.eger || kosulTutar(d.eger, h, r.taraf)) && (!d.bicimler || d.bicimler.includes(b.id))), doz = dozlar[0] || {};
  const hes = D.v[h.konu].hesap, yk = doz.yukHesap && hes?.yuk?.(doz.yukHesap, hd.girdiler, b.id), gr = k.kiloGerec && hes?.gerec?.(hd.girdiler), tab = k.ekTablo?.satirlar.find((x) => kosulTutar(x.eger, h, r.taraf));
  const setsiz = (d) => !['set', 'tekrar'].some((a) => (d[a] || []).some((x) => x.metin)), bosDoz = (d) => !['set', 'tekrar', 'siklik'].some((a) => (d[a] || []).some((x) => x.metin)), buyuk = (d) => bosDoz(d) ? (['sure', 'yuk'].some((a) => (d[a] || []).some((x) => x.metin)) ? '' : '<span class="uzun yok" style="font-size:1.25rem">Sayıyı sen belirle, kaynaklarda bu iş için doz yok</span>') : [['set', 'set'], ['tekrar', 'tekrar'], ['siklik', '']].map(([a, ad]) => { const p = (d[a] || []).find((x) => x.metin); if (!p) return ''; const nk = /^(\d[\d-]*)\. (.+)$/.exec(p.metin); if (nk) return `<span><span style="display:block">${e(nk[1])}</span><span class="b">${ad}. ${e(nk[2])}${day(p)}</span></span>`; return `<span><span class="${kisa(p) ? '' : 'uzun'}" style="display:block">${e(p.metin)}</span><span class="b">${ad}${day(p)}</span></span>`; }).join('');
  const satir = (ad, l) => (l?.some((p) => p.metin) ? `<dt>${ad}</dt><dd>${cumle(l)}</dd>` : ''), eksikSatir = (d) => { const y = [...(bosDoz(d) ? [] : setsiz(d) ? [['set', d.set], ['tekrar', d.tekrar]] : [['sıklık', d.siklik]]), ['yük', d.yuk], ['süre', d.sure], ['dinlenme', d.dinlenme]].filter(([, l]) => l?.length && !l.some((p) => p.metin)).map(([a]) => a); return y.length ? `<dt class="eksikdoz">Kaynakta yok</dt><dd class="yok eksikdoz">${y.join(', ')}</dd>` : ''; }, onceki = h.seanslar.at(-1), acik = onceki && !onceki.hedefSonuc;
  const olc = k.yenidenOlc.map((o) => ({ ...o, g: v.girdiler.find((x) => x.id === o.girdi) })).filter((o) => o.g), bas = b.baslik || k.baslik, bh = bas.length > 26 ? '5.3vw' : bas.length > 18 ? '6.6vw' : '8.1vw';
  const hedefAd = ((x) => (x.length <= 40 && !/yük|yürü|hız/i.test(x) ? x : ''))((k.hedefYapi || []).find((q) => q.metin)?.metin.split(/[.,;(]/)[0] || '');
  const hr0 = tedaviHareketi(r.sonuc, r.bicim), sahneli = k.kas?.length || hr0, sozler = (b.komut || []).filter((p) => p.metin && iletisimDurum(h) !== 'yapamiyor'), ilT = TEDAVI[iletisimDurum(h)];
  sayfa(`<div class="tedavi"><div class="tust">${bolum(() => `<h1 style="--bh:${bh}">${m(bas)}</h1>`)}<div class="doz">${bolum(() => `<div><h2>Neden bu iş${r.taraflar.length > 1 && k.kas?.length ? `, ${TARAF[r.taraf].toLocaleLowerCase('tr')} bacak` : ''}</h2><p class="engel">${r.asilIs ? 'Hasta komutu izleyemiyor. Komut istemeyen en yakın iş seçildi.' : cumle(k.neden)}</p>${bulgular(v, r)}${b.baslik ? `<p>Asıl iş "${m(k.baslik)}". Bu hastada yapılamıyor, yerine bu biçim geçti.</p>` : ''}${r.asilIs ? `<p>Bulguların seçtiği iş: <b>${m(v.kartlar[r.asilIs].baslik)}</b>. Komut izlemeyi istediği için bugün verilmedi, hasta gösterileni yapmaya başlarsa yeniden denenir. Bu geçiş programın önerisidir.</p>` : ''}${oteki}</div>
    <div><h2>Doz${doz.ad && doz.ad !== 'Doz' ? ', ' + e(doz.ad) : ''}</h2><div class="rakam">${buyuk(doz)}</div></div><dl class="dozsat">${satir('Yük', doz.yuk)}${yk ? `<dd>${m(yk.metin)}${day(yk)}</dd>` : ''}${satir('Süre', doz.sure)}${satir('Dinlenme', doz.dinlenme)}${eksikSatir(doz)}${satir('Alıştırma dönemi', doz.alisma)}${doz.not?.some((p) => p.metin) ? `<dt>Not</dt><dd>${cumle(doz.not)}</dd>` : ''}${doz.basamak ? `<dt>Basamak</dt><dd>${m(typeof doz.basamak === 'string' ? doz.basamak : cumle(doz.basamak))}</dd>` : ''}</dl>
    ${dozlar.slice(1).map((d) => `<details ${dozlar.length === 2 ? 'open' : ''}><summary class="alt">${e(bh1(d.ad || d.secenek || 'Öteki doz'))}</summary><div class="rakam" style="font-size:2rem">${buyuk(d)}</div><dl class="dozsat">${satir('Yük', d.yuk)}${satir('Süre', d.sure)}${satir('Dinlenme', d.dinlenme)}${eksikSatir(d)}${d.not?.some((p) => p.metin) ? satir('Not', d.not) : ''}</dl></details>`).join('')}`)}</div>
    <div class="tsahne"><div class="yapilis" ${sahneli ? '' : 'style="grid-column:1/-1;align-self:start;margin:0 var(--pay) 0 0"'}>${bolum(() => `<h2>${m(b.ad)}</h2><dl>${satir('Duruş', b.durus)}${satir('Elin', b.el)}${satir('Yap', b.yap)}</dl>${sozler.length ? `<div><p class="tirnak">${tirnak(sozler.map((p) => p.metin.replace(/\.$/, '')).join('. '))}</p></div>` : ''}${ilT ? `<p class="ilet"><b>İletişim:</b> ${e(ilT)}</p>` : ''}<p><button type="button" class="alt" data-is="dinle">Yapılışı dinle</button></p>${cumle(k.hile) ? `<p><b>İzle:</b> ${cumle(k.hile)}</p>` : ''}${cumle(k.durdur) ? `<p><b>Dur:</b> ${cumle(k.durdur)}</p>` : ''}${tab ? `<p><b>${e(k.ekTablo.ad)}:</b> ${m(tab.metin)}${day(tab)}</p>` : ''}${gr ? `<p><b>Gereç:</b> ${m(gr.metin)}${day(gr)}</p>` : ''}`)}</div>
    ${sahneli ? `<div class="sahne" id="sahne"><p class="cizim">${hedefAd ? `Hedef: ${m(hedefAd)}. ` : k.kas?.length ? 'Hedef kas. ' : ''}${tedaviHareketi(r.sonuc, r.bicim) ? `<b>${e(tedaviHareketi(r.sonuc, r.bicim).ad)}</b>. Yönü gösterir, açı hedefi değildir. <button type="button" class="dugme bos kucuk" data-is="oynat">Hareketi oynat</button>` : 'Bu işin canlandırması yok.'}<br>BodyParts3D, © The Database Center for Life Science, CC BY 4.0</p></div>` : ''}</div></div>
    <div class="olc2">${olc.length ? bolum(() => `<div><b>Yeniden ölç</b><div class="olculer">${olc.map((o) => `<span>${m(o.g.ad)} <small>${e(o.neZaman)}</small></span>`).join('')}</div></div>`) : '<div></div>'}<div class="dgm"><a class="dugme bos" href="${yol('muayene/' + (sonAdim(v, r) || ''))}">Muayeneye dön</a>${h.vaka ? '<a class="dugme" href="#vaka">Başka vaka</a>' : acik ? (h.yeniSeans ? '' : '<button class="dugme" type="button" data-is="yeni-seans">Yeni seansa başla</button>') : '<button class="dugme" type="button" data-is="seans">Seansı kaydet</button>'}</div></div>
    ${gorus}${tahmin}${acik && !h.vaka ? (h.yeniSeans ? karsilastir(v, onceki) : '<div class="karsila"><b>Bu seans kaydedildi.</b> Hasta yeniden gelince "Yeni seansa başla" de. Güvenlik soruları ve bu işin ölçümleri yeniden sorulur, sonra değişim yazılır.</div>') : ''}${h.seanslar.length && r.h.izlem?.[r.sonuc] === 'bir-kez-degismedi' ? `<div class="karsila"><b>Bu iş geçen seferde değiştirmedi.</b> Aynı işi sürdürmeden önce dozu, yapılışı ve evde devamı denetle. Yine değişmezse ekiple karar verilir.</div>` : ''}
    ${bolum(() => `<div class="det">${uy}${kesit('Amaç', `<p>${cumle(k.amac)}</p><p>${cumle(k.hedefYapi)}</p>`)}${kesit('İlerletme', liste(k.ilerlet))}${kesit('Aynı işin başka araçları', liste(k.istasyon))}${kesit('Evde', liste(k.ev))}${yapma ? `<section class="kirmizi"><h2>Şimdilik yapma</h2><ul>${yapma}</ul></section>` : ''}${kesit('Ne beklenir', liste(k.beklenti))}${kesit('Değişmezse', liste(k.degismezse))}${kesit('Önce sor', liste(k.onceSor))}${bek}${sir}${kesit('Ekibe ilet', ekip.length ? `<ul>${ekip.map((x) => `<li>${x}</li>`).join('')}</ul>` : '')}${kesit('Sonra', liste(k.sonra))}${kesit('Bulgu değişseydi', yaOlsaydi(v, r))}</div>${bulguKesit(v)}`)}${kay}</div>`, bas);
  if (sahneli) modeldeVar(k.kas || []).then((var_) => { const q = $('#sahne'); if (!q) return; if (!var_ && !hr0) { q.innerHTML = ''; return; } D.sahne = new Sahne(q); const hr = tedaviHareketi(r.sonuc, r.bicim); if (hr) { D.oynat = () => oynatHareket(D.sahne, hr, k.kas || [], r.taraf); return D.oynat(); } return D.sahne.goster({ yon: 'yan', b: 0, d: 0, k: 0, odak: k.kas, taraf: r.taraf, yakin: k.kas.every((x) => /gastro|soleus|tibialis|fibularis|digitorum|hallucis/.test(x)) ? 'alt' : undefined }); }).catch((x) => { console.error(x); duyur('Üç boyutlu model açılamadı', 5000); });
}
// Muayene adımını oynatır, bitince hastanın ölçtüğü pozda durur
const oynatAdim = (sahne, a) => { const o = sahneAyar(a), hr = muayeneHareketi(a, o, o.etiket.length + o.cizgi.length > 0 || !['b', 'd', 'k', 'y'].some((x) => typeof a.sahne[x] === 'string')); return hr ? sahne.oynat({ ...o, etiket: [] , sabit: o.cizgi.filter((x) => x.kesik) }, hr.poz, { yazi: hr.yazisiz ? null : eklemYazi, dongu: !!hr.dongu, tur: hr.dongu ? 3 : 2, bitince: () => sahne.goster(sahneAyar(a)) }) : sahne.goster(o); };
const oynatHareket = (sahne, { poz, dongu, ad, ...gorunum }, kas, taraf) => sahne.oynat({ ...gorunum, odak: kas || [], taraf, etiket: [], cizgi: [] }, poz, { yazi: eklemYazi, dongu: !!dongu, tur: dongu ? 4 : 3 });
const sonAdim = (v, r) => { for (const y of [...r.yol].reverse()) { const g = girdilerinden(v.dugumler[y.dugum]), a = v.adimlar.find((x) => x.girdiler.some((q) => g.includes(q))); if (a) return a.id; } return v.adimlar[0]?.id; };
function kaynakListe(v, k, r) {
  const s = new Set(); JSON.stringify([k, r.siradakiler, r.ekibeIlet], (a, x) => { if (a === 'kaynak' && Array.isArray(x)) x.forEach((y) => s.add(y)); return x; });
  return [...s].map((id) => v.kaynaklar.find((x) => x.id === id)).filter(Boolean).map((q) => `<li>${e(q.kunye)}, ${e(q.yil)}.${/^https?:/.test(q.baglanti || '') ? ` <a href="${e(q.baglanti)}" target="_blank" rel="noopener">Aç</a>` : ''}</li>`).join('') || '<li>Bu kartta kaynaklı cümle yok.</li>';
}
// Kararda bakılan tek bulgu değişse ilk iş ne olurdu? Motordan okunur, elle yazılmaz.
function yaOlsaydi(v, r) {
  const h = D.h, l = [], t = r.taraf, g2 = [...new Set([...r.yol].reverse().flatMap((y) => girdilerinden(v.dugumler[y.dugum])))].map((id) => v.girdiler.find((g) => g.id === id)).filter((g) => g && !g.yalnizNot && !v.form.includes(g.id) && durum(oku(h, g, t)) === 'deger');
  for (const g of g2) { if (l.length > 3) break; const x = oku(h, g, t), sec = g.tur === 'sayi' ? (g.bantlar || []).filter((b) => !(x >= b.enaz && x <= b.encok)).map((b) => [b.enaz === g.enaz ? b.encok : b.enaz, b.ad]) : g.secenekler.filter((q) => q !== x).map((q) => [q, g.secenekAd?.[q] || q]);
    for (const [y, ad] of sec) { const z = structuredClone(h); yaz(z, g, t, y); let q; try { q = kararHasta(v, z); } catch { continue; } if (/eksik-bulgu/.test(q.sonuc) || q.sonuc === r.sonuc || l.some((a) => a.sonuc === q.sonuc)) continue; l.push({ sonuc: q.sonuc, g, ad }); break; } }
  return l.length ? `<ul>${l.map((x) => `<li>${e(x.g.ad)}: ${e(x.ad)}<br><b>${e(ad2(v, x.sonuc))}</b></li>`).join('')}</ul>` : '';
}
function karsilastir(v, o) {
  const l = (v.kartlar[o.kart]?.yenidenOlc || []).map((q) => ({ ...q, g: v.girdiler.find((x) => x.id === q.girdi) })).filter((x) => x.g && o.olcumler?.[x.girdi] !== undefined), t = (x, d, y) => { const f = { yaklasik: y }; return nesne(d) ? ['sag', 'sol'].filter((q) => d[q] !== undefined).map((q) => `${TARAF[q]} ${yazi(f, x.g, d[q], q)}`).join(', ') : yazi(f, x.g, d, 'tek'); };
  return `<div class="karsila"><b>${new Date(o.tarih).toLocaleDateString('tr-TR')} seansından bu yana ne değişti?</b>${l.length ? `<table><tr><th>Ölçüm</th><th>O gün</th><th>Şimdi</th></tr>${l.map((x) => `<tr><td>${e(x.g.ad)}</td><td>${e(t(x, o.olcumler[x.girdi], o.yaklasik))}</td><td>${e(t(x, D.h.girdiler[x.girdi], D.h.yaklasik))}</td></tr>`).join('')}</table>` : '<p>Bu işin ölçümü o gün yapılmamış.</p>'}<div class="secim">${[['degisti', 'Değişti'], ['degismedi', 'Değişmedi'], ['kotulesti', 'Kötüleşti']].map(([d, a]) => `<button type="button" data-seansSonuc="${d}">${a}</button>`).join('')}</div></div>`;
}

// ---------- vaka ----------
async function cizVaka(konu) {
  const k = konu && D.konular.some((x) => x.id === konu) ? konu : D.konular.some((x) => x.id === 'cp') ? 'cp' : D.konular[0].id, { v } = await konuYukle(k); D.vakaKonu = k;
  const l = v.testler.map((t, i) => ({ t, i, h: hastaYap(v, t) })).filter((x) => { const r = kararHasta(v, { ...x.h, taraf: x.h.hastaTaraf || 'sag' }); return r.sonuc !== 'ortak.sonuc.eksik-bulgu' && ((D.v[k].say ??= {})[x.i] ??= sorular(v, D.v[k].hesap, x.i).length) > 3 && !v.guvenlik.some((g) => durum(x.h.guvenlik[g.id]) === 'bakilmadi') && !v.form.some((id) => { const g = v.girdiler.find((q) => q.id === id); return g && !g.ekDurum && !g.yalnizNot && !g.sorKosul && durum(x.h.girdiler[id]) === 'bakilmadi' && g !== tarafGirdi(v); }); }), sat = (h) => v.form.map((id) => v.girdiler.find((g) => g.id === id)).filter((g) => g && !/yonlendirme|boy$|taraf$/.test(g.id) && !/^(yok|hayir|evet|var|ayni|iki)$/.test(h.girdiler[g.id]) && durum(h.girdiler[g.id]) === 'deger').slice(0, 4).map((g) => (g.id === 'ortak.girdi.yas' ? `${h.girdiler[g.id]} yaşında` : g.id === 'ortak.girdi.kilo' ? `${deger(g, h.girdiler[g.id])}` : deger(g, h.girdiler[g.id]))).join(', ');
  const fark = (i) => { const a = anlat(v, i), o = [...a.on, ...a.arka.toReversed()].filter((id) => !v.form.includes(id)); return o.slice(0, 2).map((id) => { const g = v.girdiler.find((q) => q.id === id); return `${g.ad}: ${deger(g, a.h.girdiler[id])}`; }); };
  sayfa(`<div class="iki"><div class="sol"><h1>Vaka pratiği</h1><p>Hepsi kurgu hasta. Birini seç. Önce ne yapacağın, sonra "böyle olsaydı ne yapardın" sorulur.</p><div class="secim">${D.konular.filter((x) => KONU[x.id]).map((x) => `<button type="button" data-vakakonu="${x.id}" aria-pressed="${x.id === k}">${KONU[x.id][0]}</button>`).join('')}</div><div class="son"><button class="dugme bos" type="button" data-not="${k}">Çalışma notu</button></div></div><div class="sag"><h2>${KONU[k][0]}, ${l.length} vaka</h2><div class="vakalar">${l.map((x, n) => `<button type="button" data-vaka="${x.i}"><b>Vaka ${n + 1}</b>${e(sat(x.h))}${fark(x.i).map((t) => `<span class="vf">${e(t)}</span>`).join('')}</button>`).join('')}</div></div></div>`, 'Vaka pratiği');
}
function vakaAc(i) {
  const k = D.vakaKonu, v = D.v[k].v, g = hastaYap(v, v.testler[i]), h = yeniHasta(k, crypto.randomUUID(), 'Vaka'); h.taraf = g.hastaTaraf || 'sag'; if (tarafGirdi(v)) h.girdiler[tarafGirdi(v).id] = g.girdiler[tarafGirdi(v).id] ?? h.taraf; h.tanilar = g.tanilar || [k]; h.izlem = g.izlem; h.vaka = { gizli: g }; h.akis = true;
  for (const x of v.girdiler) if (v.form.includes(x.id) || x.ekDurum) { const d = g.girdiler[x.id]; if (durum(d) !== 'bakilmadi') yaz(h, x, h.taraf, d); else if (x.ekDurum) h.girdiler[x.id] = 'yok'; }
  D.h = D.bellek = h; D.taraf = h.taraf; location.hash = `#h/${h.id}`;
}
function vakaOlc(v) {
  const h = D.h, g = h.vaka.gizli; if (D.yetiler?.length && location.hash.endsWith('/yeti')) for (const id of D.yetiler) h.yetiler[id] = g.yetiler[id] ?? 'var';
  else for (const id of [...D.a.girdiler, ...(D.a.ek || [])]) { const q = v.girdiler.find((x) => x.id === id), d = g.girdiler[id]; if (q && durum(d) !== 'bakilmadi') yaz(h, q, D.taraf, nesne(d) ? d[D.taraf] : d); }
}
// ---------- vaka pratiği: ne yapardın, böyle olsaydı ne yapardın ----------
async function cizPratik(k, i) {
  const { v, hesap } = await konuYukle(k); if (!v.testler[i]) return git('#vaka/' + k); D.vakaKonu = k;
  D.pr = { k, i, v, n: 0, yanit: [], a: anlat(v, i), l: sorular(v, hesap, i) }; if (!D.pr.l.length) return git('#vaka/' + k); cizSoru();
}
const prDeger = (g, x) => deger(g, x).replace(' MRC 0-5', '/5').replace(' puan', '');
// Uzun ad iç kod taşıyorsa (A travmatik, E2 iki el) kısa ad yazılır
const prBas = (g) => (g.uzunAd && !/\(A |\b[A-Z]\d /.test(g.uzunAd) ? g.uzunAd : g.ad);
const prAd = (v, id) => v.girdiler.find((g) => g.id === id), yetiDurum = (x) => (nesne(x) ? ['sag', 'sol'].map((t) => `${TARAF[t].toLocaleLowerCase('tr')} ${yetiDurum(x[t])}`).join(', ') : { yok: 'yok', destekle: 'kısmen', var: 'var' }[x] || 'bilinmiyor');
function prDegisen(v, s) {
  if (s.tur === 'belirleyen') return '<b>Kararı belirleyen bulgu</b>';
  if (s.tur === 'bulgu') { const g = prAd(v, s.id); return `<b>${e(prBas(g))}</b><span><s>${e(prDeger(g, s.eski))}</s> ${e(prDeger(g, s.yeni))}</span>`; }
  if (s.tur === 'yeti') return `<b>${e(yetiAd(s.id)[0])}</b><span><s>var</s> yok</span>`;
  if (s.tur === 'iletisim') return `<b>İletişim</b><span>${e(s.hasta)}</span>`;
  if (s.tur === 'guvenlik') return `<b>Aile ya da hasta "evet" dedi</b><span>${e(v.guvenlik.find((g) => g.id === s.id).soru)}</span>`;
}
// Yanıtın nedeni ve yapılışı, o hastanın kendi hâliyle
function prNeden(v, s) {
  if (s.tur === 'iletisim') return `<p>${e(s.neden)}</p><p>${e(TEDAVI[s.id])}</p>`;
  if (s.tur === 'belirleyen') { const g = prAd(v, s.dogru), f = s.olurdu; return `<p><b>${e(prBas(g))}</b>, bu hastada: ${e(prDeger(g, f.eski))}. ${e(prDeger(g, f.yeni))} olsaydı ilk tedavi değişirdi: <b>${e(adi(v, f.r.sonuc))}</b>.</p><p>Öteki üç bulgu tek başına değişince ilk tedavi aynı kalıyor.</p>`; }
  const r = s.r; D.s = { r }; D.h = { ...s.h, konu: D.pr.k, vaka: {}, taraf: s.h.hastaTaraf || 'sag' }; D.taraf = r.taraf;
  const k = v.kartlar[r.sonuc] && metinSuz(v.kartlar[r.sonuc], r.h, r.bicim), o = v.sonuclar[r.sonuc], g = (r.nedenler || []).map((id) => v.guvenlik.find((x) => x.id === id)).filter(Boolean);
  const eski = s.tur === 'bulgu' && s.r.sonuc === D.pr.a.r.sonuc ? '<p>Bu bulgu değişse de ilk iş değişmiyor. Kararı başka bulgular veriyor.</p>' : '';
  const son = !k ? g.map((x) => `<p>${m(kimeSure(x.yap, x.kime, x.sure))}</p>`).join('') + (g.length ? '' : (!o?.neden && o?.bugun ? `<p>${typeof o.bugun === 'string' ? m(o.bugun) : cumle(o.bugun)}</p>` : typeof o?.neden === 'string' ? `<p>${m(o.neden)}</p>` : `<p>${cumle([o?.neden].flat().filter(Boolean))}</p>`)) + (r.ekMetin ? `<p>${m(r.ekMetin)}</p>` : '') + (!g.length && o?.kime ? `<p>${m(kimeSure('', o.kime, o.sure))}</p>` : '') : `<p>${cumle(k.neden)}</p>`;
  return bolum(() => `${eski}${s.tur === 'yeti' && r.sonuc === D.pr.a.r.sonuc ? `<p>İş aynı kalıyor, yapılışı hastanın yapabildiğine göre değişiyor.</p>` : son}${k ? `${bulgular(v, r)}<div class="prnasil">${yanIs(v, { kart: r.sonuc, bicim: r.bicim })}</div>` : ''}`);
}
// Vaka pratiğinin 3B sahnesi: bu hastada ölçülen hareket kaç derece, nasıl ölçülüyor. Yanıttan sonra yapılacak işin hareketi.
function prAdimlar(v, s) {
  const h = s.h, t = h.hastaTaraf || 'sag', ham = structuredClone(h.ham || {}), al = (id) => { const x = h.girdiler[id]; return nesne(x) ? x[t] : x; }, r2 = al('ortak.girdi.ayak-bilegi-yukari-diz-duz'), f = al('cp.girdi.baldir-germe-farki'); if (typeof r2 === 'number' && typeof f === 'number') ham['r1-1'] = r2 - f;
  const gd = { ...h.girdiler }; for (const g of v.girdiler) if (ikiYanli(g) && gd[g.id] !== undefined && !nesne(gd[g.id])) gd[g.id] = { sag: gd[g.id], sol: gd[g.id] };
  D.h = { ...h, girdiler: gd, ham, konu: D.pr.k, vaka: {}, taraf: t }; D.taraf = t; D.secili = null;
  const var_ = (id) => durum(al(id)) === 'deger', l = v.adimlar.filter((a) => !a.sahne.yok && a.girdiler.some(var_)).filter((a) => { const o = sahneAyar(a); return muayeneHareketi(a, o, true) && (o.etiket.length || o.cizgi.length || !['b', 'd', 'k', 'y'].some((x) => typeof a.sahne[x] === 'string')); });
  const olculen = (a) => ['b', 'd', 'k', 'y'].some((x) => typeof a.sahne[x] === 'string') || /^(yuruyus|salinim)$/.test(a.id); // derecesi olan adımlar önde
  const ac = acan(v, D.pr.a.r), one = (a) => a.girdiler.some((id) => ac.includes(id)) || (f != null && ac.includes('cp.girdi.baldir-germe-farki') && a.girdiler.includes('ortak.girdi.ayak-bilegi-yukari-diz-duz')); l.sort((a, b) => one(b) - one(a)); // tedaviyi seçtiren ölçüm önde
  return [...l.filter((a) => a.girdiler.includes(s.id)), ...l.filter((a) => !a.girdiler.includes(s.id) && olculen(a)), ...l.filter((a) => !a.girdiler.includes(s.id) && !olculen(a))].slice(0, 5);
}
function prSahne(v, s, y) {
  D.pr.adim = prAdimlar(v, s); const hr = y && v.kartlar[s.r.sonuc] && tedaviHareketi(s.r.sonuc, s.r.bicim); D.pr.hr = hr; if (!D.pr.adim.length && !hr) return '';
  return `<div class="prsahne"><div class="secim">${hr ? '<button type="button" data-prsahne="t">Yapılacak iş</button>' : ''}${D.pr.adim.map((a, i) => `<button type="button" data-prsahne="${i}">${e(a.ad)}</button>`).join('')}</div><div class="sahne" id="sahne"></div><div class="prnasil2" id="prnasil2" aria-live="polite"></div></div>`;
}
async function prSahneAc(v) { if (!$('#sahne')) return; D.sahne = new Sahne($('#sahne')); await prSahneSec(v, D.pr.hr ? 't' : 0); }
async function prSahneSec(v, n) {
  const s = D.pr.l[D.pr.n], a = n === 't' ? null : D.pr.adim[n], sahne = D.sahne; $$('[data-prsahne]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.prsahne === String(n))); prAdimlar(v, s);
  const olc = a ? adimBulgu(v, a).map((x) => `<li><span>${m(x.g.ad)}</span><b>${e(x.metin)}</b></li>`).join('') : '', k = v.kartlar[s.r.sonuc];
  $('#prnasil2').innerHTML = `${a ? `<ul class="prhasta">${olc}</ul><p><b>Nasıl ölçülür.</b> ${m(a.nasil)}</p>${a.komut ? `<p><b>Hastaya de:</b> "${e(a.komut)}"</p>` : ''}` : `<p><b>${e(D.pr.hr.ad)}</b>. Yönü gösterir, açı hedefi değildir.</p>`}<button type="button" class="dugme bos kucuk" data-is="oynat">Yeniden oynat</button>`;
  D.oynat = () => (a ? oynatAdim(sahne, a) : oynatHareket(sahne, D.pr.hr, k.kas, s.r.taraf)); return D.oynat().catch((x) => { console.error(x); duyur('Üç boyutlu model açılamadı', 5000); });
}
// Bir seçenek: planın adı, altında hedef, uygulama ve doz. Yanıttan sonra yanlış planın hangi bulguda doğru olacağı yazar.
function prSecenek(v, s, x, y) {
  const n = y && x.id !== s.dogru ? (s.yer ??= nerede(v, D.v[D.pr.k].hesap, s))[x.id] : null, g = n && prAd(v, n.id), b = x.girdi && prAd(v, x.girdi);
  return `<button type="button" data-prs="${e(x.id)}" ${y ? 'disabled' : ''} class="${y ? (x.id === s.dogru ? 'prdogru' : x.id === y ? 'prsecilen' : 'proteki') : ''}">${y && x.id === s.dogru ? '<small>Doğru yanıt</small>' : y === x.id ? '<small>Senin yanıtın</small>' : ''}<b>${e(x.ad)}</b>${b ? `<span class="pl"><i>Bu hastada</i>${e(prDeger(b, s.h.girdiler[x.girdi]))}</span>` : ''}${(y && x.id !== s.dogru && x.id !== y ? [] : x.satir || []).map(([ad, t]) => `<span class="pl">${ad ? `<i>${ad}</i>` : ''}${e(t)}</span>`).join('')}${g ? `<span class="pl prneder">Bunu seçtirecek bulgu: ${e(prBas(g))}: ${e(prDeger(g, n.yeni))}</span>` : y && x.yapamaz && x.id !== s.dogru ? '<span class="pl prneder">Bu hasta bunu yapamaz.</span>' : ''}</button>`;
}
function cizSoru() {
  const { v, k, i, l, n, yanit, a } = D.pr, s = l[n]; D.gorulen = new Set(); $('#kim').textContent = `Vaka pratiği, ${KONU[k][0]}`;
  if (!s) {
    const d = l.filter((x, q) => yanit[q] === x.dogru).length;
    return sayfa(`<div class="iki"><div class="sol"><h1>${d} / ${l.length}</h1><p>Yanıtların ağacın yoluyla karşılaştırıldı. Ağaç taslak, fizyoterapist onayı yok.</p><div class="son"><a class="dugme" href="#vaka/${k}">Başka hasta</a><button class="dugme bos" type="button" data-vakamuayene="${i}">Bu hastayı kendin muayene et</button><button class="dugme bos" type="button" data-not="${k}">Çalışma notu</button></div></div><div class="sag"><h2>Bu hastada ne değişti, ne yapıldı</h2><ul class="prozet">${l.map((x, q) => `<li class="${yanit[q] === x.dogru ? '' : 'yanlis'}"><div class="prd">${x.tur === 'ilk' ? '<b>Hastanın ilk hâli</b>' : prDegisen(v, x)}</div><div><b>${e(x.secenekler.find((y) => y.id === x.dogru).ad)}</b>${yanit[q] === x.dogru ? '' : `<p>Sen: ${e(x.secenekler.find((y) => y.id === yanit[q])?.ad)}</p>`}</div></li>`).join('')}</ul></div></div>`, 'Vaka bitti');
  }
  const y = yanit[n], sat = (id) => { const g = prAd(v, id), dg = s.tur === 'bulgu' && s.id === id; return `<li${dg ? ' class="deg"' : ''}><span>${e(id === 'ortak.girdi.yas' ? 'Yaş' : prBas(g))}</span><b>${dg ? `<s>${e(prDeger(g, s.eski))}</s> ${e(prDeger(g, s.yeni))}` : e(id === 'ortak.girdi.yas' ? a.h.girdiler[id] : prDeger(g, a.h.girdiler[id]))}</b></li>`; }, ek = s.tur === 'bulgu' && !a.on.includes(s.id) ? sat(s.id) : '';
  sayfa(`<div class="iki pratik"><div class="sol"><h1>Hasta</h1><ul class="prhasta">${ek}${a.on.map(sat).join('')}${a.yeti.map((id) => `<li><span>${e(yetiAd(id)[0])}</span><b>${yetiDurum(a.h.yetiler[id])}</b></li>`).join('')}${a.evet.length ? `<li><span>Uyarı bulgusu</span><b>${e(a.evet.map((g) => g.soru).join(' '))} Evet</b></li>` : ''}</ul>${a.arka.length ? `<details><summary class="alt">Öteki bulgular, ${a.arka.length}</summary><ul class="prhasta">${a.arka.filter((x) => x !== s.id).map(sat).join('')}</ul></details>` : ''}${v.adimlar.some((x) => !x.sahne.yok) ? '' : '<p class="isa">3B model yalnız bacak. Bu hastalıkta hareket gösterimi yok.</p>'}</div>
    ${prSahne(v, s, y)}<div class="sag"><p class="prsay">Soru ${n + 1} / ${l.length}</p>${s.tur === 'ilk' ? '<h2 class="prsoru">Bu hastada ilk tedavi planın hangisi?</h2>' : s.tur === 'belirleyen' ? `<h2 class="prsoru">Bu tedaviyi hangi bulgu seçtirdi?</h2><p class="pralt">İlk tedavi: ${e(adi(v, s.r.sonuc))}</p>` : `<div class="prdeg"><p>Aynı hasta, tek fark:</p>${prDegisen(v, s)}</div><h2 class="prsoru">${s.tur === 'iletisim' ? e(s.soru) : s.bicimSor ? `${e(adi(v, a.r.sonuc))}: hangi uygulama?` : 'Böyle olsaydı planın ne olurdu?'}</h2>`}
    <div class="tahmin plan">${s.secenekler.map((x) => prSecenek(v, s, x, y)).join('')}</div>
    <div id="prsonuc" aria-live="polite">${y ? `<h2>${y === s.dogru ? 'Doğru' : 'Yanlış'}</h2>${prNeden(v, s)}<button class="dugme" type="button" data-is="pr-ileri">${n + 1 < l.length ? 'Sonraki soru' : 'Bitir'}</button>` : ''}</div></div></div>`, 'Vaka pratiği'); prSahneAc(v);
}

// ---------- ders notu ----------
function cizNotlar() {
  const grup = {}; for (const [id, ad, g] of LISTE) (grup[g] ??= []).push([id, ad]);
  sayfa(`<div class="iki"><div class="sol"><h1>Notlar</h1><p>Her hastalık için A4 çalışma notu. Aç, oku, PDF olarak indir.</p><p>${LISTE.length} not. Satır sonundaki sayı kaynağı gösterir, sayısız satır genel bilgi ya da programın önerisidir. Henüz hiçbir fizyoterapist onaylamadı.</p></div><div class="sag notliste">${Object.entries(grup).map(([g, l]) => `<h2>${g}</h2><ul>${l.map(([id, ad]) => `<li class="g-${GR[g]}"><button type="button" data-not="${id}">${sema(id)}<span>${e(ad)}</span></button><a href="notlar/${id}.pdf" download="${e(ad)} notu.pdf" aria-label="${e(ad)} notunu indir">PDF indir</a></li>`).join('')}</ul>`).join('')}</div></div>`, 'Notlar');
}
const GR = { 'Kas ve iskelet': 'kas', 'Sinir sistemi': 'sinir', Çocuk: 'cocuk', 'Ameliyat ve kırık': 'kirik', Solunum: 'solunum', 'Yaşlı sağlığı': 'yasli' };
async function notAc(k) {
  const [, ad, grup] = LISTE.find((x) => x[0] === k), v = D.konular.some((x) => x.id === k) ? (await konuYukle(k)).v : null, l = notYap(v, await notOku(k)); await document.fonts?.ready; $('#dersnotu')?.remove();
  const p = document.createElement('dialog'); p.id = 'dersnotu'; p.setAttribute('aria-label', `${ad} notu`);
  p.innerHTML = `<style>@page{size:A4;margin:0}</style><div class="notust"><b>${e(ad)}</b><span></span><button class="alt" type="button" data-is="not-yazdir">Yazdır</button><a class="dugme" href="notlar/${k}.pdf" download="${e(ad)} notu.pdf">PDF indir</a><button class="dugme bos" type="button" data-is="not-kapat">Kapat</button></div><div class="kagitlar"></div>`; document.body.append(p); p.addEventListener('close', () => p.remove()); p.showModal();
  const kalin = (t) => { const q = /^([^:]{2,42}): (.+)$/.exec(t); return q ? `<b>${e(q[1])}:</b> ${e(q[2])}` : e(t); }, us = (n) => (n.length ? `<sup>${n.join(',')}</sup>` : ''), yer = $('.kagitlar', p); let sayfaNo = 0, su = null, sutun = null;
  const yeniSayfa = () => { const s = document.createElement('section'); s.className = 'kagit'; s.innerHTML = `${sayfaNo++ ? '' : `<header class="g-${GR[grup]}"><div><p>${e(grup)}</p><h1>${e(ad)}</h1><p>Fizyoterapi çalışma notu</p></div>${sema(k)}</header>`}<div class="sutunlar"><div></div><div></div></div><footer><span>Taslak. Fizyoterapist onayı yok. Çalışma notu, tedavi kararı için kullanılmaz.</span><span class="no"></span></footer>`; yer.append(s); su = [...$$('.sutunlar>div', s)]; sutun = su.shift(); };
  const tasti = () => sutun.scrollHeight > sutun.clientHeight + 1, ileri = () => { if (su.length) sutun = su.shift(); else yeniSayfa(); };
  yeniSayfa();
  // Bölüm sığmazsa madde madde bölünür. Başlık en az bir maddesiyle birlikte kalır.
  for (const b of l) {
    const ikili = b.tur === 'kaynakca' || b.madde.length >= 8 && b.madde.every((y) => y.t.length <= 30 && !y.n.length);
    const kur = (ilk) => { const x = document.createElement('div'); x.className = `nb ${b.tur} r-${b.renk}${ilk ? '' : ' devam'}${ikili ? ' ikili' : ''}`; x.innerHTML = ilk ? `${b.ust ? `<h2 class="buyuk">${e(b.ust)}</h2>` : ''}<h2>${e(b.baslik)}</h2>${b.giris.t ? `<p>${kalin(b.giris.t)}${us(b.giris.n)}</p>` : ''}<ul></ul>` : '<ul></ul>'; sutun.append(x); return x; };
    const ekle = (x, l) => { const u = $('ul', x); for (const y of l) { const s = document.createElement('li'); s.innerHTML = (b.tur === 'kaynakca' ? e : kalin)(y.t) + us(y.n); u.append(s); } }, sil = (x) => { x.remove(); };
    const bos = !sutun.children.length, dolu = bos ? 0 : sutun.lastElementChild.getBoundingClientRect().bottom - sutun.getBoundingClientRect().top, kalan = 1 - dolu / sutun.clientHeight;
    let x = kur(true); ekle(x, b.madde); if (!tasti()) continue; sil(x);
    // Kısa bölüm ve sütunun sonu: bütünüyle yeni sütuna geçer. Uzun bölüm bölünür, iki yanda da en az iki madde kalır.
    if (!bos && (kalan < 0.16 || (b.madde.length <= 7 && b.tur !== 'kaynakca' && kalan < 0.3))) { ileri(); x = kur(true); ekle(x, b.madde); if (!tasti()) continue; sil(x); }
    let kal = b.madde, ilk = true;
    while (kal.length || ilk) {
      let n = kal.length; x = kur(ilk); ekle(x, kal); while (tasti() && n > 0) { $('ul', x).lastElementChild.remove(); n--; }
      if (n < kal.length && kal.length - n === 1 && n > 2) { $('ul', x).lastElementChild.remove(); n--; }
      if (n < Math.min(2, kal.length) && sutun.children.length > 1) { sil(x); ileri(); continue; }
      if (!n && kal.length) { ekle(x, kal.slice(0, 1)); n = 1; }
      kal = kal.slice(n); ilk = false; if (kal.length) ileri();
    }
  }
  $$('.no', p).forEach((x, i) => { x.textContent = `${i + 1} / ${sayfaNo}`; }); yer.scrollTop = 0; p.scrollTop = 0;
}
const ad2 = (v, id) => v.kartlar[id]?.baslik || v.sonuclar[id]?.baslik || id;
function cizTahmin(v, r) {
  const { secenekler } = ilkPlan(v, D.v[D.h.konu].hesap, { ...D.h, hastaTaraf: r.taraf }, r, D.h.id);
  sayfa(`<div class="iki"><div class="sol"><h1>İlk iş ne?</h1><p>Muayene bitti. Ağaca bakmadan önce kararını ver.</p><div class="son"><a class="dugme bos" href="${yol('muayene/' + sonAdim(v, r))}">Bulgulara dön</a></div></div><div class="sag"><h2>Bu hastada ilk tedavi planın hangisi?</h2><div class="tahmin plan">${secenekler.map((x) => `<button type="button" data-tahmin="${e(x.id)}"><b>${e(x.ad)}</b>${(x.satir || []).map(([a, t]) => `<span class="pl">${a ? `<i>${a}</i>` : ''}${e(t)}</span>`).join('')}</button>`).join('')}</div></div></div>`, 'İlk iş ne?');
}
function vakaSonuc(v, r) { const t = D.h.vaka.tahmin; return `<div class="karsila"><b>${t === r.sonuc ? 'Doğru plan.' : `Senin planın: ${e(ad2(v, t))}. Doğru plan: ${e(ad2(v, r.sonuc))}.`}</b><p>Ağacın yolu: ${r.yol.map((y) => v.dugumler[y.dugum]).filter((d) => d.satirlar.length > 1).slice(-4).map((d) => e(d.ad)).join(', ') || 'güvenlik sorusu'}.</p></div>`; }

// ---------- kayıtlar ----------
async function cizKayit() {
  await gonder(); const l = await depo.liste(), nerde = await Promise.all(l.map(kayitDurum));
  sayfa(`<div class="iki"><div class="sol"><h1>Kayıtlı hastalar</h1><p>Kayıtlar yalnız bu ${depo.yerel ? 'bilgisayarda' : 'tarayıcıda'} durur. Gerçek hasta bilgisi yazma.</p></div><div class="sag">${l.length ? `<table class="kayitlar"><tr><th>Takma ad</th><th>Hastalık</th><th>Tedavi</th><th>Seans</th><th>Son değişiklik</th><th></th></tr>${l.map((h, i) => `<tr><td><a href="#h/${e(h.id)}">${e(h.takma || 'Adsız')}</a></td><td>${e(KONU[h.konu]?.[0] || h.konu)}</td><td>${nerde[i]}</td><td>${h.seans}</td><td>${new Date(h.degisme).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })}</td><td class="kis"><a class="dugme bos kucuk" href="#h/${e(h.id)}/form">Düzenle</a> <a class="dugme bos kucuk" href="#h/${e(h.id)}">Aç</a> <button type="button" class="alt" data-sil="${e(h.id)}" data-ad="${e(h.takma || 'Adsız')}">Sil</button></td></tr>`).join('')}</table>` : '<h2>Kayıt yok</h2><p>Bir hastalık seçip hasta oluşturunca burada durur.</p><p style="margin-top:1em"><a class="dugme" href="#giris">Hastalık seç</a></p>'}</div></div>`, 'Kayıtlı hastalar');
}

// ---------- kutu ----------
function kutuKapat() { $('#kutu')?.remove(); $$('[aria-expanded=true]').forEach((x) => x.setAttribute('aria-expanded', 'false')); }
function kutuAc(d, html) {
  const acik = d.getAttribute('aria-expanded') === 'true'; kutuKapat(); if (acik) return; d.setAttribute('aria-expanded', 'true'); const k = document.createElement('div'); k.id = 'kutu'; k.setAttribute('role', 'dialog'); k.tabIndex = -1; k.innerHTML = html; document.body.append(k);
  const r = d.getBoundingClientRect(), y = r.bottom + 8 + k.offsetHeight > innerHeight ? r.top - k.offsetHeight - 8 : r.bottom + 8; k.style.left = Math.max(12, Math.min(innerWidth - k.offsetWidth - 16, r.left - 20)) + scrollX + 'px'; k.style.top = Math.max(8, y) + scrollY + 'px'; k.geri = d; k.focus({ preventScroll: true });
}

// ---------- olaylar ----------
function girdiYaz(el, x, aralik) {
  const k = el.closest('[data-g]'), h = D.h, { v, hesap } = D.v[h.konu];
  if (k.dataset.ham) { const q = hesap.HAM.find((y) => y.id === k.dataset.g); if (q.taraf) { const n = nesne(h.ham[q.id]) ? h.ham[q.id] : {}; if (x === undefined) delete n[D.taraf]; else n[D.taraf] = x; h.ham[q.id] = n; } else h.ham[q.id] = x; } else yaz(h, v.girdiler.find((y) => y.id === k.dataset.g), D.taraf || taraflar(h)[0], x);
  if (!k.dataset.ham) { const q = v.girdiler.find((y) => y.id === k.dataset.g), t = ikiYanli(q) ? D.taraf || taraflar(h)[0] : 'tek', y = ((h.yaklasik ??= {})[q.id] ??= {}); if (aralik) { y[t] = 1; if (/yukari-diz-duz$/.test(q.id)) for (const z of hesap?.HAM || []) if (nesne(h.ham[z.id])) delete h.ham[z.id][t]; } else delete y[t]; }
  D.secili = k.dataset.g; hamHesapla(v, hesap, h); kaydet();
}
const tazele = () => { const { v } = D.v[D.h.konu], s = sira(v, D.h); D.s = s; if (location.hash.endsWith('/yeti')) { const y = $('.olcum .ic').scrollTop; cizYeti(v, s); $('.olcum .ic').scrollTop = y; } else cizMuayene(v, s, D.a.id, true); };
const ekranAdi = () => location.hash.split('/')[2];

document.addEventListener('click', (o) => {
  const x = (s) => o.target.closest(s); let d;
  if ((d = x('.s'))) { const t = d.dataset.terim, v = D.h && D.v[D.h.konu]?.v; return kutuAc(d, `<b>${e(bh1(t))}</b>${e(terimler(v)[t]?.[0] || '')}`); }
  if ((d = x('.day'))) { const q = JSON.parse(d.dataset.day), v = D.v[D.h.konu].v; return kutuAc(d, q.d === 'kaynak' ? `<b>Kaynak${q.z ? ', doğrulanmadı' : ''}</b>${q.k.map((id) => v.kaynaklar.find((y) => y.id === id)).filter(Boolean).map((k) => `${e(k.kunye)}, ${e(k.yil)}.${/^https?:/.test(k.baglanti || '') ? ` <a href="${e(k.baglanti)}" target="_blank" rel="noopener">Aç</a>` : ''}`).join('<br>') || 'Künyesi eksik.'}` : `<b>${DAY[q.d][0].toLocaleUpperCase('tr') + DAY[q.d].slice(1)}</b>${q.d === 'bizim' ? 'Kaynakta bu haliyle yazmıyor. Bizim önerimiz, fizyoterapist onayı bekliyor.' : 'Yaygın mesleki bilgi. Belirli bir kaynağa bağlanmadı, fizyoterapist onayı bekliyor.'}`); }
  if (!x('#kutu')) kutuKapat();
  if ((d = x('[data-bul]'))) { const [a, ...b] = d.dataset.bul.split(':'); if (a === 'bas') D.bul = {}; else D.bul[a] = b.join(':'); return cizBul(); }
  if ((d = x('[data-vakakonu]'))) return git('#vaka/' + d.dataset.vakakonu);
  if ((d = x('[data-vaka]'))) return git(`#vaka/${D.vakaKonu}/${d.dataset.vaka}`);
  if ((d = x('[data-vakamuayene]'))) return vakaAc(Number(d.dataset.vakamuayene));
  if ((d = x('[data-prs]'))) { const P = D.pr; P.yanit[P.n] = d.dataset.prs; cizSoru(); $('#prsonuc').scrollIntoView({ block: 'nearest' }); return $('[data-is=pr-ileri]').focus({ preventScroll: true }); }
  if (x('[data-is=pr-ileri]')) { D.pr.n++; cizSoru(); scrollTo(0, 0); return; }
  if ((d = x('[data-not]'))) return notAc(d.dataset.not);
  if (x('[data-is=not-kapat]')) return $('#dersnotu').close();
  if (x('[data-is=not-yazdir]')) return print();
  if ((d = x('[data-tahmin]'))) { D.h.vaka.tahmin = d.dataset.tahmin; return ciz(); }
  if ((d = x('[data-sil]'))) { if (confirm(`"${d.dataset.ad}" kaydı listeden kalksın mı?${depo.yerel ? ' Dosyası kayitlar/silinen klasörüne taşınır.' : ''}`)) depo.sil(d.dataset.sil).then(() => { if (D.bellek?.id === d.dataset.sil) D.bellek = null; ciz(); }); return; }
  if (!D.h) return; const h = D.h, { v } = D.v[h.konu], ek = ekranAdi();
  if ((d = x('[data-git]'))) { D.secili = null; return git(yol(d.dataset.git)); }
  if ((d = x('[data-taraf]'))) { D.taraf = d.dataset.taraf; return tazele(); }
  if ((d = x('.gir [data-aralik]'))) { const q = araliklar(gBul(d))[Number(d.dataset.aralik)]; girdiYaz(d, q.temsil, true); return tazele(); }
  if ((d = x('[data-prsahne]'))) return prSahneSec(D.pr.v, d.dataset.prsahne === 't' ? 't' : Number(d.dataset.prsahne));
  if ((d = x('[data-ek]'))) { const id = d.dataset.ek, y = h.girdiler[id] === 'var'; h.girdiler[id] = y ? 'yok' : 'var'; d.setAttribute('aria-pressed', !y); return kaydet(); }
  if ((d = x('[data-yeti] [data-deger]'))) { const l = d.closest('[data-yeti]'), id = l.dataset.yeti, y = d.dataset.deger; if (l.dataset.yan) h.yetiler[id] = { ...(nesne(h.yetiler[id]) ? h.yetiler[id] : {}), [l.dataset.yan]: y }; else h.yetiler[id] = y; $$('[data-deger]', l).forEach((q) => q.setAttribute('aria-pressed', q === d)); return kaydet(); }
  if ((d = x('[data-seansSonuc]'))) { h.seanslar.at(-1).hedefSonuc = d.dataset.seanssonuc; h.seanslar.at(-1).kapanis = new Date().toISOString(); delete h.yeniSeans; delete h.yineleOlc; kaydet(); return ciz(); }
  if ((d = x('.gir [data-sayi]'))) { girdiYaz(d, Number(d.dataset.sayi)); return tazele(); }
  if ((d = x('.gir [data-ad]'))) { const i = $('input[type=number]', d.closest('.adet')), k = gBul(d), a = Number(k.adim) || 1, y = i.value === '' ? (k.enaz <= 0 && k.encok >= 0 ? 0 : k.enaz) : Number(i.value) + a * Number(d.dataset.ad); girdiYaz(d, Math.max(k.enaz, Math.min(k.encok, Number(y.toFixed(4))))); tazele(); return; }
  if ((d = x('.gir [data-durum]'))) { const q = d.getAttribute('aria-pressed') === 'true'; girdiYaz(d, q ? undefined : d.dataset.durum === 'yapamiyor' ? { durum: 'yapamiyor', neden: '' } : { durum: 'bilinmiyor' }); tazele(); if (!q) $(`[data-g="${CSS.escape(D.secili)}"] .neden`)?.focus(); return; }
  if ((d = x('.gir [data-deger]'))) { girdiYaz(d, d.dataset.deger); return tazele(); }
  if (ek === 'form' && (d = x('[data-g] [data-deger]'))) { const l = d.closest('[data-g]'), id = l.dataset.g; if (id === 'taraf') { tarafYaz(v, h, d.dataset.deger); D.taraf = null; } else if (id === 'iletisim') iletisimYaz(h, d.dataset.deger); else h.girdiler[id] = d.dataset.deger; hamHesapla(v, D.v[h.konu].hesap, h); kaydet(); if (l.tagName !== 'LI') return formYenile(v, id); $$('[data-deger]', l).forEach((q) => q.setAttribute('aria-pressed', q === d)); return l.classList.toggle('evet', d.dataset.deger === 'var'); }
  if (ek === 'form' && (d = x('[data-g] [data-durum]'))) { const id = d.closest('[data-g]').dataset.g; if (d.getAttribute('aria-pressed') === 'true') delete h.girdiler[id]; else h.girdiler[id] = { durum: 'bilinmiyor' }; kaydet(); return formYenile(v, id); }
  if (!(d = x('[data-is]'))) return;
  const is = d.dataset.is;
  if (is === 'oynat') D.oynat?.();
  else if (is === 'form-bitti') {
    const bos = [...(h.taraf ? [] : ['taraf']), ...(iletisimDurum(h) || !iletisimSorulur(h.konu) ? [] : ['iletisim']), ...formAlanlari(v, h).filter((g) => g.id !== komutGirdisi(h.konu) && !g.yalnizNot && durum(h.girdiler[g.id]) === 'bakilmadi').map((g) => g.id)];
    for (const g of v.girdiler) if (g.ekDurum && durum(h.girdiler[g.id]) === 'bakilmadi') h.girdiler[g.id] = 'yok';
    if (!h.takma.trim()) { $('#eksik').textContent = 'Takma ad yaz.'; return $('#takma').focus(); }
    if (bos.length) { $('#eksik').textContent = `${bos.length} soru boş. İlkine götürdüm.`; const q = $(`[data-g="${CSS.escape(bos[0])}"]`); q.scrollIntoView({ block: 'center' }); return $('input,button', q).focus({ preventScroll: true }); }
    devam();
  } else if (is === 'ilerle') {
    if ($('.olcum .hata:not([hidden])')) return $('.olcum .hata:not([hidden])').closest('.gir').querySelector('input').focus();
    const n = [...document.querySelectorAll('.gir .neden')].find((q) => !q.value.trim()); if (n) { duyur('Neden yapamadığını yaz'); return n.focus(); }
    const once = location.hash, s = sira(v, h); if (is === 'ilerle' && s.ekran === 'muayene' && once === yol('muayene/' + s.adim)) { const kal = s.adim === 'yeti' ? s.yetiler.length : (s.girdiler || []).filter((id) => D.a.girdiler.includes(id)).length || 1; if (s.taraf !== D.taraf) { D.taraf = s.taraf; D.secili = null; duyur(`Şimdi ${TARAF[s.taraf].toLocaleLowerCase('tr')} taraf`); } else duyur(s.not ? 'Ölçüm bölümündeki notu oku' : `${kal} yanıt boş. Ölçülemiyorsa "Ölçemedim" seç`); return tazele(); }
    devam();
  } else if (is === 'tumu') { D.tumu = true; tazele(); }
  else if (is === 'dayanak') { document.body.classList.toggle('dayanakli'); d.textContent = document.body.classList.contains('dayanakli') ? 'Dayanakları gizle' : 'Hangi bilgi nereden geliyor, göster'; }
  else if (is === 'vaka-olc') { vakaOlc(v); tazele(); }
  else if (is === 'dinle') dinle();
  else if (is === 'seans') { const r = D.s.r, k = v.kartlar[r.sonuc]; delete h.yeniSeans; delete h.yineleOlc; h.seanslar.push({ tarih: new Date().toISOString(), kart: r.sonuc, bicim: r.bicim, taraf: r.taraf, yaklasik: structuredClone(h.yaklasik || {}), olcumler: Object.fromEntries(k.yenidenOlc.filter((q) => h.girdiler[q.girdi] !== undefined).map((q) => [q.girdi, structuredClone(h.girdiler[q.girdi])])) }); kaydet(); duyur('Seans kaydedildi'); ciz(); }
  else if (is === 'yeni-seans') { yeniSeans(v, D.v[h.konu].hesap, h); devam(); }
  else if (is === 'ekip-gordu') { h.seanslar.push({ tarih: new Date().toISOString(), kart: d.dataset.kart, hedefSonuc: 'ekip-gordu', olcumler: {} }); h.guvenlik = {}; devam(); }
});
// Tarayıcı ses listesini geç doldurur, ilk basışta boş gelebilir.
// Yapılışı satır satır okur; okunan satır belli olur, düğme durdurmaya döner
function dinle() {
  const l = $$('.yapilis dt, .yapilis dd, .yapilis .tirnak').filter((q) => q.offsetParent), blok = [];
  const metin = (q) => { const c = q.cloneNode(true); c.querySelectorAll('.s,.day').forEach((z) => z.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
  for (let i = 0; i < l.length; i++) { const es = l[i].tagName === 'DT' && l[i + 1]?.tagName === 'DD' ? l[++i] : null, t = es ? `${metin(l[i - 1])}. ${metin(es)}` : metin(l[i]); if (t) blok.push([es || l[i], t]); }
  seslendir(blok.map((q) => q[1]), (d, n) => {
    for (const q of $$('.okunuyor')) q.classList.remove('okunuyor');
    if (d === 'okuyor') blok[n]?.[0].classList.add('okunuyor');
    for (const q of $$('[data-is=dinle]')) { q.textContent = d === 'okuyor' ? 'Okumayı durdur' : 'Yapılışı dinle'; q.setAttribute('aria-pressed', d === 'okuyor'); }
    if (d === 'ses-yok') duyur('Bu bilgisayarda Türkçe ses yüklü değil. Sistem ayarlarından Türkçe ses ekle.', 6000);
    if (d === 'baslamadi') duyur('Ses başlamadı. Tarayıcının sesi kapalı olabilir, yeniden dene.', 6000);
  });
}
const formYenile = (v, id) => { const y = scrollY; cizForm(v); scrollTo(0, y); ($(`[data-g="${CSS.escape(id)}"] [aria-pressed=true]`) || $(`[data-g="${CSS.escape(id)}"] button`))?.focus({ preventScroll: true }); };
const gBul = (d) => { const k = d.closest('[data-g]'), { v, hesap } = D.v[D.h.konu]; return k.dataset.ham ? hesap.HAM.find((q) => q.id === k.dataset.g) : v.girdiler.find((q) => q.id === k.dataset.g); };
document.addEventListener('input', (o) => {
  const i = o.target;
  if (i.id === 'ara') { const q = i.value.trim().toLocaleLowerCase('tr'); let n = 0; $$('.liste a').forEach((a) => { const u = a.dataset.ad.toLocaleLowerCase('tr').includes(q); a.classList.toggle('dis', !u); n += u; }); $('#arasay').textContent = n ? `${n} hastalık` : 'Listede yok'; return; }
  if (!D.h) return; if (i.id === 'takma') { D.h.takma = i.value.slice(0, 40); return kaydet(); }
  if (i.classList.contains('neden')) { girdiYaz(i, { durum: 'yapamiyor', neden: i.value }); return; }
  const k = i.closest('[data-g]'); if (!k || i.type !== 'number') return; const g = gBul(i), r = i.validity.badInput ? { hata: 'Sayı yaz' } : sayiOku(g, i.value), ht = $('.hata', k); ht.hidden = !r.hata; ht.textContent = r.hata || ''; girdiYaz(i, r.deger); const tf = $('#tuhaf'); if (tf) { tf.innerHTML = tuhafMetin(D.h); tf.hidden = !tf.innerHTML; } else if (k.dataset.ham && !r.hata) { const y = tuhafSayi(D.h).at(-1); if (y && /yil/.test(k.dataset.g)) duyur(y, 5000); }
  const b = bant(g, r.deger), ad = $('.bantad', k); if (ad) { ad.textContent = b?.ad || ''; $$('.bant i', k).forEach((q, n) => q.classList.toggle('var', g.bantlar[n] === b)); }
  if (ekranAdi() === 'muayene') { for (const q of $$('[data-out]')) { const y = D.v[D.h.konu].v.girdiler.find((z) => z.id === q.dataset.out), x = oku(D.h, y, D.taraf); q.textContent = durum(x) === 'deger' ? deger(y, x) : '-'; const z = $(`[data-bant="${CSS.escape(y.id)}"]`); if (z) z.textContent = bant(y, x)?.ad || ''; } if (D.sahne) D.sahne.goster(sahneAyar(D.a)); }
});
document.addEventListener('change', (o) => { if (D.h && ekranAdi() === 'muayene' && o.target.type === 'number' && !$('.olcum .hata:not([hidden])')) setTimeout(() => { if (ekranAdi() === 'muayene' && document.activeElement?.type !== 'number' && $('.gir')) tazele(); }, 0); });
document.addEventListener('focusin', (o) => { const k = o.target.closest?.('.gir'); if (k && !k.dataset.ham && k.dataset.g !== D.secili && ekranAdi() === 'muayene') { D.secili = k.dataset.g; $$('.gir').forEach((q) => q.classList.toggle('etkin', q === k)); if (D.sahne && !D.a.sahne.yok) D.sahne.goster(sahneAyar(D.a)); } });
document.addEventListener('keydown', (o) => { if (o.key === 'Escape') { const k = $('#kutu'); if (k) { const g = k.geri; kutuKapat(); g?.focus(); } } if (o.key === 'Enter' && o.target.type === 'number' && ekranAdi() === 'muayene') $('[data-is=ilerle]')?.click(); });
addEventListener('hashchange', ciz);
depo.konular().then((l) => { D.konular = l; return ciz(); }).catch(() => { ana.innerHTML = '<div class="iki"><div class="sol"><h1>Program kapalı</h1><p>"Fizyo Karar" dosyasına çift tıkla, sonra sayfayı yenile.</p></div><div class="sag"></div></div>'; });
