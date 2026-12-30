import { durum, kararHasta, hastaYap, metinSuz } from '../js/karar.js?v=20f03492d7';
import { ILETISIM, ILETISIM_NOT, TEDAVI, gozlem, gozlemGoster, iletisimDurum, iletisimSorulur, iletisimYaz, komutGirdisi, muayeneNot } from '../js/iletisim.js?v=20f03492d7';
import { TARAF, taraflar, ikiYanli, nesne, oku, yaz, yeniHasta, sayiOku, bant, deger, yetiYanlari, hamHesapla, sirada, kosulTutar, sorulur, teyit, celiskiSorusu, formZorunlu, tutan, bayrakIsleri, tarafGirdi, tarafYaz, formAlanlari, hesaplananlar, celiski, tuhafSayi, yeniSeans, terslikler } from '../js/hasta.js?v=20f03492d7';
import { YETI, KAS, EKIPMAN, BOLGE, SONUCLAR, SOZLUK, ESANLAM } from '../kaynak/ortak.mjs?v=20f03492d7';
import { Sahne, modeldeVar } from '../js/uc.js?v=20f03492d7';
import * as depo from '../js/depo.js?v=20f03492d7';
import { anlat, sorular, adi, ilkPlan, vakaListesi, kartMetinleri, yetiBaslik } from '../js/pratik.js?v=20f03492d7';
import { bulguAd, bulguDeger, gerekceler } from '../js/gerekce.js?v=20f03492d7'; import { BOLGE_GORUNUM, adimBolge, vakaAdimlari } from '../js/vaka-sahne.js?v=20f03492d7';
import { latince, latinceYap, EK_SOZLUK, isaretle, basIsaretle, kacis as e } from '../js/terim.mjs?v=20f03492d7'; import { kartAdla } from '../js/kart-ad.mjs?v=20f03492d7';
import { seslendir } from '../js/ses.js?v=20f03492d7'; import { RESIM } from '../js/figur.js?v=20f03492d7'; import KONU_EK from '../js/konu-ek.mjs?v=20f03492d7';
import { tedaviHareketi, muayeneHareketi, adimHareketi, adimOynar, eklemYazi, oynar, sahneTam } from '../js/hareket.js?v=20f03492d7';
import { notYap, sema } from '../js/not.js?v=20f03492d7';
import { LISTE, notOku } from '../kaynak/notlar.mjs?v=20f03492d7';
import { olcumler, seriler, agriSerisi, uyarilar, hedefDurum, olcumSeansi } from '../js/takip.js?v=20f03492d7';
import { sahneBul } from '../js/aci-sec.js?v=20f03492d7'; // açıyı ekrandan sürükleyerek seçme

const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)], ana = $('#ana');
// [ad, giriş grubu, hasta bul: kim (ikisi: çocukta da yetişkinde de), hasta bul: nerede]
const KI = 'Kas ve iskelet', SS = 'Sinir sistemi', AK = 'Ameliyat ve kırık';
const KONU = {
  bel: ['Bel ağrısı', KI, 'yetiskin', 'Bel, sırt'], boyun: ['Boyun ağrısı', KI, 'yetiskin', 'Boyun, baş'], omuz: ['Omuz ağrısı', KI, 'yetiskin', 'Omuz, dirsek, el'], dirsek: ['Dirsek ağrısı', KI, 'yetiskin', 'Omuz, dirsek, el'], 'karpal-tunel': ['Karpal tünel sendromu', KI, 'yetiskin', 'Omuz, dirsek, el'],
  'diz-kireclenme': ['Diz kireçlenmesi', KI, 'yetiskin', 'Diz'], meniskus: ['Menisküs sorunu', KI, 'yetiskin', 'Diz'], topuk: ['Topuk ağrısı', KI, 'yetiskin', 'Ayak'], 'ayak-bilegi': ['Ayak bileği burkulması', KI, 'ikisi', 'Ayak'], fibromiyalji: ['Fibromiyalji', KI, 'yetiskin', 'Yaygın ağrı'], skolyoz: ['Skolyoz', KI, 'cocuk', 'Omurga'],
  inme: ['İnme', SS, 'yetiskin', 'Denge, yürüme, kuvvet'], parkinson: ['Parkinson hastalığı', SS, 'yetiskin', 'Denge, yürüme, kuvvet'], ms: ['Multipl skleroz', SS, 'yetiskin', 'Denge, yürüme, kuvvet'], omurilik: ['Omurilik yaralanması', SS, 'yetiskin', 'Denge, yürüme, kuvvet'], vestibuler: ['Baş dönmesi, vestibüler', SS, 'yetiskin', 'Boyun, baş'],
  cp: ['Serebral palsi', 'Çocuk', 'cocuk', 'Yürüme'], tortikolis: ['Konjenital tortikolis', 'Çocuk', 'cocuk', 'Bebekte boyun'],
  'kirik-sonrasi': ['Kırık sonrası', AK, 'yetiskin', 'Yeni ameliyat ya da kırık'], 'on-capraz': ['Ön çapraz bağ ameliyatı sonrası', AK, 'ikisi', 'Yeni ameliyat ya da kırık'], 'diz-protezi': ['Diz protezi sonrası', AK, 'yetiskin', 'Yeni ameliyat ya da kırık'], 'el-tendon': ['El tendon onarımı sonrası', AK, 'ikisi', 'Yeni ameliyat ya da kırık'],
  koah: ['KOAH', 'Solunum', 'yetiskin', 'Nefes darlığı'], dusme: ['Yaşlıda düşme', 'Yaşlı sağlığı', 'yetiskin', 'Denge, yürüme, kuvvet'],
};
// Hastalık bul, çocuk: ağacın kapsam düğümündeki yaş sınırı adın yanında yazar
const COCUK_YAS = { cp: '2-18 yaş', skolyoz: '10 yaş ve üstü', 'ayak-bilegi': '12 yaş ve üstü', 'on-capraz': '10 yaş ve üstü' }, kimde = (k, kim) => [kim, 'ikisi'].includes(KONU[k][2]);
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
// Metindeki her terimin yanına ? koyar. Bir bölümde aynı terim bir kez işaretlenir.
const m = (s) => isaretle(s, terimDeseni(), D.gorulen);
// Başlıkta tek terim varsa "?" sonda durur, son sözcükten ayrılmaz.
const mBas = (s, ek = '') => basIsaretle(m(s), ek);
const bolum = (f) => { D.gorulen = new Set(); return f(); };
const DAY = { kaynak: 'kaynak', bizim: 'bizim öneri', genel: 'genel bilgi', yok: 'kaynakta yok' };
const day = (p) => (p.dayanak && p.dayanak !== 'yok' ? `<button type="button" class="day ${p.dayanak}" data-day="${e(JSON.stringify({ d: p.dayanak, k: p.kaynak || [], z: p.dogrulandi === false }))}">${DAY[p.dayanak]}</button>` : '');
const parca = (p) => (p.metin ? m(p.metin) + day(p) : '<span class="yok">Kaynakta yok</span>');
const tirnak = (s) => (/"/.test(s) ? e(s) : `“${e(s)}”`);
const cumle = (l) => (l || []).filter((p) => p.metin).map((p) => m(p.metin + (/[.!?…]$/.test(p.metin.trim()) ? '' : '.')) + day(p)).join(' ');
const liste = (l) => ((l || []).some((p) => p.metin) ? `<ul>${l.filter((p) => p.metin).map((p) => `<li>${parca(p)}</li>`).join('')}</ul>` : '');

// ---------- veri ----------
async function konuYukle(k) {
  if (D.v[k]) return D.v[k]; const b = D.konular.find((x) => x.id === k); if (!b) throw new Error('Konu yok');
  let [v, hesap] = await Promise.all([fetch(depo.adres(`agac/v2/${k}.json`)).then((r) => r.json()), b.hesap ? import(depo.adres(`kaynak/${k}/hesap.mjs`)) : null]);
  v = kartAdla(latinceYap(v, k), k); if (hesap?.HAM) hesap = { ...hesap, HAM: latinceYap(hesap.HAM, k) };
  v.sonuclar = { ...SONUCLAR, ...v.sonuclar }; for (const [id, x] of Object.entries(v.ortakSonuc || {})) v.sonuclar[id] = { ...v.sonuclar[id], ...x }; return (D.v[k] = { v, hesap });
}
let zaman = null; const bekleyen = new Set();
// Vaka hastası kayda girmez. Sayfa yenilenince sürsün diye yalnız bu sekmede tutulur, sekme kapanınca silinir.
const sekme = { koy(k, x) { try { sessionStorage.setItem('fizyo-karar-' + k, JSON.stringify(x)); } catch { /* yer yoksa yenilemede baştan başlar */ } }, al(k) { try { return JSON.parse(sessionStorage.getItem('fizyo-karar-' + k)); } catch { return null; } } };
function kaydet() {
  if (D.h.vaka) return sekme.koy('vaka', D.h); const h = D.h; bekleyen.add(h); clearTimeout(zaman); zaman = setTimeout(() => gonder(), 250);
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
  kutuKapat(); $('#dersnotu')?.remove(); D.sahne?.kapat(); D.sahne = null;
  let adres = location.hash.slice(1) || 'giris'; try { adres = decodeURIComponent(adres); } catch { /* bozuk adres olduğu gibi okunur */ }
  const [a, b, c, d] = adres.split('/');
  $$('.ust nav a').forEach((x) => { if (x.getAttribute('href') === '#' + a) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
  try {
    if (a !== 'h') { D.h = null; $('#kim').textContent = ''; scrollTo(0, 0); } // önceki ekranın kaydırması taşınmaz
    if (a === 'yeni' && Object.hasOwn(KONU, b)) { await konuYukle(b); D.h = { ...yeniHasta(b, crypto.randomUUID(), ''), akis: true, ...(tarafsiz(b) ? { taraf: 'sag' } : {}) }; await gonder(); D.h.taslak = true; history.replaceState(null, '', yol('form')); D.bellek = D.h; return cizHasta('form'); }
    if (a === 'h') {
      if (b && D.bellek?.id !== b) { const x = sekme.al('vaka'); if (x?.id === b) D.bellek = x; } if (b && D.bellek?.id === b) D.h = D.bellek; else { await gonder(); const r = await depo.getir(b); if (!r) { duyur('Bu kayıt bulunamadı', 4000); return location.replace('#giris'); /* replace: geri tuşu döngüye girmez */ } D.h = r; D.bellek = D.h; }
      await konuYukle(D.h.konu); if (!D.h.akis) { D.h.akis = true; D.h.guvenlik = {}; hamHesapla(D.v[D.h.konu].v, D.v[D.h.konu].hesap, D.h); } // eski kayıt: kaldırılan güvenlik ekranının yanıtları kararı kilitlemesin
      return cizHasta(c, d);
    }
    if (a === 'vaka') return c !== undefined ? await cizPratik(b, Number(c)) : await cizVaka(b);
    if (a === 'not') { cizNotlar(); if (LISTE.some((x) => x[0] === b)) await notAc(b); return; }
    if (a === 'kayit') return await cizKayit();
    if (a === 'sinav') return await cizSinav(b);
    if (a === 'bul') return cizBulSayfa(); cizGiris();
  } catch (x) { console.error(x); ana.innerHTML = `<div class="iki"><div class="sol"><h1>Açılmadı</h1><p>${e(x.message)}</p><p><a class="alt" href="#giris">Hastalıklara dön</a></p></div><div class="sag"></div></div>`; }
}
function sayfa(html, baslik) { ana.innerHTML = html; document.title = (baslik ? baslik + ' - ' : '') + 'Fizyo Karar'; }

// ---------- giriş ----------
const sade = (t) => t.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '').trim(); // "kirik" yazan "Kırık"ı bulur
const adSirasi = (a, b) => KONU[a][0].localeCompare(KONU[b][0], 'tr'), GRUPLAR = [KI, SS, 'Çocuk', AK, 'Solunum', 'Yaşlı sağlığı'];
const konuGrup = () => { const grup = {}; for (const k of D.konular) if (KONU[k.id]) (grup[KONU[k.id][1]] ??= []).push(k.id); for (const g of Object.values(grup)) g.sort(adSirasi); return grup; };
function cizGiris() {
  const grup = konuGrup(), G = (l) => `<div>${l.filter((x) => grup[x]).map((x) => `<h2>${x}</h2><ul>${grup[x].map((k) => `<li><a href="#yeni/${k}" data-ad="${e(KONU[k][0])}" data-es="${e(ESANLAM[k] || '')}">${e(KONU[k][0])}</a></li>`).join('')}</ul>`).join('')}</div>`;
  sayfa(`<div class="giris"><div class="kapiA"><h1>Hastalıklar</h1><p class="ithaf">Fizyoterapist Öznur Yıldırım’a <span aria-hidden="true">♥</span></p>
    <div class="ara"><input id="ara" type="search" placeholder="Tanı yaz" aria-label="Hastalık ara" autocomplete="off" spellcheck="false"><span id="arasay" aria-live="polite">${D.konular.length} hastalık</span></div>
    <div class="liste">${G([KI])}${G([SS, 'Çocuk'])}${G([AK, 'Solunum', 'Yaşlı sağlığı'])}</div></div>
    <div class="kapiB" id="bulkutu"><div><h2 class="buyuk">Hastalık bul</h2><p>Hangi ağacı açacağını iki soruyla bul. Tanı koymaz.</p></div><div class="soru" id="soru" aria-live="polite"></div></div>
    <div class="kapiC"><img class="fig" src="${depo.adres('tasarim/img/anatomi.webp')}" alt=""><span class="ad">Ben Ümit</span><small class="atif">Model: BodyParts3D, © DBCLS, CC BY 4.0, uyarlanmıştır</small><h2>Vaka pratiği</h2><p>Kurgu hastayı oku. "Böyle olsaydı ne yapardın?" sorularını yanıtla.</p><a class="dugme" href="#vaka">Vaka seç</a></div></div>`);
  cizBul();
}
function cizBulSayfa() {
  sayfa(`<div class="iki ek"><div class="sol"><h1>Hastalık bul</h1><p>İki soruyla hangi hastalığı açacağını bul. Tanı koymaz.</p><p>Listede yoksa bu uygulama o hasta için iş önermez. Hekim tanısıyla ilerle.</p></div><div class="sag"><div class="soru" id="soru" aria-live="polite"></div></div></div>`, 'Hastalık bul');
  cizBul();
}
// Seçenekler ameliyat/kırıktan başlayıp baştan ayağa sıralanır
const YERSIRA = ['Yeni ameliyat ya da kırık', 'Boyun, baş', 'Bel, sırt', 'Omurga', 'Omuz, dirsek, el', 'Diz', 'Ayak', 'Bebekte boyun', 'Yürüme', 'Denge, yürüme, kuvvet', 'Yaygın ağrı', 'Nefes darlığı'];
function cizBul() {
  const b = D.bul, l = D.konular.map((k) => k.id).filter((k) => KONU[k]), uyan = l.filter((k) => (!b.kim || kimde(k, b.kim)) && (!b.yer || KONU[k][3] === b.yer)).sort(adSirasi), sat = (ad, deg, n) => `<button class="sat" type="button" data-bul="${deg}">${ad}<span>${n} hastalık</span></button>`;
  let h;
  if (!b.kim) h = `<h2>Hasta kim?</h2>${sat('Çocuk ya da ergen', 'kim:cocuk', l.filter((k) => kimde(k, 'cocuk')).length)}${sat('Yetişkin', 'kim:yetiskin', l.filter((k) => kimde(k, 'yetiskin')).length)}`;
  else if (!b.yer && uyan.length > 2) h = `<h2>Sorun nerede?</h2>${[...new Set(uyan.map((k) => KONU[k][3]))].sort((x, y) => YERSIRA.indexOf(x) - YERSIRA.indexOf(y)).map((y) => sat(y, 'yer:' + y, uyan.filter((k) => KONU[k][3] === y).length)).join('')}`;
  else h = `<h2>Hangisi?</h2>${uyan.map((k) => `<a class="sat" href="#yeni/${k}">${KONU[k][0]}<span>${b.kim === 'cocuk' && COCUK_YAS[k] ? COCUK_YAS[k] : 'Aç'}</span></a>`).join('')}`;
  $('#soru').innerHTML = h + (b.kim ? '<p><button class="alt" type="button" data-bul="bas">Baştan</button></p>' : '');
}

// ---------- hasta sayfaları ----------
function cizHasta(ekran, alt) {
  const { v } = D.v[D.h.konu], s = sira(v, D.h); 
  if (ekran === 'takip' && !D.h.vaka) { sekmeler(v, s, ekran); D.s = s; D.yetiler = null; return cizTakip(v); }
  if (!ekran) { ekran = s.ekran; alt = s.adim; }
  if (ekran === 'tedavi' && s.ekran !== 'tedavi') { if (D.h.vaka) { ekran = s.ekran; alt = s.adim; } else { sekmeler(v, s, ekran); D.s = s; scrollTo(0, 0); return cizEksik(v, s); } }
  if (!['form', 'muayene', 'tedavi'].includes(ekran)) { ekran = s.ekran; alt = s.adim; } if (ekran !== 'muayene') D.yetiler = null;
  if (ekran === 'muayene' && s.ekran === 'form') ekran = 'form';
  sekmeler(v, s, ekran);
  D.s = s; const h = yol(ekran + (ekran === 'muayene' && alt ? '/' + alt : '')); if (location.hash !== h) history.replaceState(null, '', h);
  scrollTo(0, 0); ({ form: cizForm, muayene: cizMuayene, tedavi: cizTedavi })[ekran]?.(v, s, alt) ?? null;
}
// Hangi ekranda olursan ol hastanın üç bölümü üstte: bilgi, muayene, tedavi
function sekmeler(v, s, ekran) {
  const h = D.h, ad = h.takma || (h.vaka ? 'Vaka' : 'Yeni hasta'), ilk = s.ekran === 'muayene' ? s.adim : v.adimlar.find((a) => adimBulgu(v, a).length)?.id || v.adimlar[0].id;
  const l = [['form', 'Hasta bilgisi', 'form', true], ['muayene', 'Muayene', 'muayene/' + ilk, s.ekran !== 'form' && (h.vaka || ekran !== 'form' || (h.takma.trim() !== '' && !formBos(v, h).length))], ['tedavi', 'Tedavi', 'tedavi', s.ekran === 'tedavi' || !h.vaka], ...(h.vaka || !h.seanslar.length && ekran !== 'takip' ? [] : [['takip', 'Takip', 'takip', true]])];
  $('#kim').innerHTML = `<b title="${e(v.ad || KONU[h.konu][0])}">${e(ad)}</b>${l.map(([id, a, y, acik]) => (acik ? `<a href="${yol(y)}" ${id === ekran ? 'aria-current="step"' : ''}>${a}</a>` : `<a class="kapali" href="${yol('form')}" ${ekran === 'form' ? 'data-is="sekme-form"' : ''} title="Önce boş soruları yanıtla">${a}</a>`)).join('')}`;
}
// Yarım kalan hasta: tedavi neden çıkmadı, ne eksik, kalan ölçümlere göre ne çıkabilir
function eksikler(v, h, s) {
  if (s.ekran === 'form') return [...(h.takma.trim() ? [] : ['Takma ad']), ...formBos(v, h).map((id) => (id === 'taraf' ? 'Etkilenen taraf' : id === 'iletisim' ? 'İletişim' : v.girdiler.find((g) => g.id === id).ad))];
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
  sayfa(bolum(() => `<div class="iki"><div class="sol"><h1>${form ? 'Hasta bilgisi eksik' : 'Muayene yarım'}</h1><p>Tedavi, kararı değiştiren ölçümler tamamlanınca çıkar.</p><div class="son"><a class="dugme" href="${yol(s.ekran + (s.adim ? '/' + s.adim : ''))}">Kaldığım yerden sürdür</a></div></div><div class="sag"><h2>${form ? 'Boş kalanlar' : 'Sıradaki ölçüm'}</h2><ul class="eksik">${l.map((x) => `<li>${m(x)}</li>`).join('')}</ul>${ol.length ? `<h2>${ol.length === 1 ? 'Bu bulgularla çıkacak tedavi' : 'Kalan ölçümlere göre çıkabilecek tedaviler'}</h2><ul class="eksik">${ol.map((x) => `<li>${m(x)}</li>`).join('')}</ul><p>Kesin seçim, yapılış ve doz son ölçümden sonra yazılır.</p>` : ''}${bulguListe(v) ? `<details class="bolumce"><summary>Girdiğin bulgular</summary>${bulguListe(v)}</details>` : ''}</div></div>`), form ? 'Hasta bilgisi eksik' : 'Muayene yarım');
}
// Kayıt listesinde her hastanın nerede kaldığı
async function kayitDurum(x) {
  try { const h = await depo.getir(x.id); if (!h || !KONU[h.konu]) return ''; const { v } = await konuYukle(h.konu); if (!h.akis) { h.akis = true; h.guvenlik = {}; } const s = sira(v, h), eski = D.h; D.h = h; const l = s.ekran === 'tedavi' ? [] : eksikler(v, h, s); D.h = eski;
    return s.ekran === 'tedavi' ? `${e((v.kartlar[s.r.sonuc] || v.sonuclar[s.r.sonuc]).baslik)}` : `${s.ekran === 'form' ? 'Bilgi eksik' : 'Muayene yarım'}: ${e(l.slice(0, 2).join(', '))}${l.length > 2 ? ` ve ${l.length - 2} soru daha` : ''}`; } catch { return ''; }
}
// Bir adımda girilmiş bulgular: [{ g, metin }]
// "...-yinelendi" sorusu bir ölçüm çelişkisinin teyididir: yalnız motor çelişki bildirdiğinde sorulur (yalnız gösterim, karar değişmez).
const adimBulgu = (v, a) => a.girdiler.map((id) => v.girdiler.find((g) => g.id === id)).filter((g) => g && !(teyit(g) && D.h.girdiler[g.id] !== 'evet')).map((g) => ({ g, metin: taraflar(D.h).filter((t) => durum(oku(D.h, g, t)) !== 'bakilmadi').map((t) => `${ikiYanli(g) && taraflar(D.h).length > 1 ? TARAF[t] + ' ' : ''}${yazi(D.h, g, oku(D.h, g, t), t)}`).filter((x, i, l) => l.indexOf(x) === i).join(', ') })).filter((x) => x.metin);
const yetiYanit = (v, h, id) => { const x = h.yetiler[id], [, , , , sik] = yetiAd(id), soz = (d) => sik?.[d] || { var: 'Var', destekle: 'Kısmen', yok: 'Yok' }[d], yn = yetiYanlari(v, h, id); return yn && nesne(x) ? (new Set(yn.map((t) => x[t])).size === 1 ? soz(x[yn[0]]) : yn.filter((t) => x[t]).map((t) => `${TARAF[t]} ${soz(x[t])}`).join(', ')) : soz(nesne(x) ? Object.values(x)[0] : x); };
// Yapamadıkları tek tek, yapabildikleri tek satırda yazılır.
const yetiBulgu = (v, kisa) => { const l = Object.keys(D.h.yetiler).map((id) => [yetiAd(id)[0].replace(/ mu?$| mı$/, ''), yetiYanit(v, D.h, id), D.h.yetiler[id]]).filter(([, y]) => y), iyi = l.filter(([, , x]) => (nesne(x) ? Object.values(x) : [x]).every((d) => d === 'var')), kotu = l.filter((x) => !iyi.includes(x)); return [...kotu.map(([a, y]) => `${a}: ${y}`), ...(iyi.length ? [kisa ? `${kotu.length ? 'Öteki ' : ''}${iyi.length} soruda engel yok` : `Engel yok: ${iyi.map(([a]) => a).join(', ')}`] : [])]; };
const bulguListe = (v) => { const l = v.adimlar.map((a) => [a, adimBulgu(v, a)]).filter(([, b]) => b.length), y = yetiBulgu(v), bir = (ad, ic, git) => `<li><div><b>${e(ad)}</b><p>${ic}</p></div><a class="alt" href="${yol('muayene/' + git)}" aria-label="${e(ad)}, değiştir">Değiştir</a></li>`; return l.length || y.length ? `<ul class="bulgular">${l.map(([a, b]) => bir(a.ad, b.map((x) => `${b.length > 1 || x.g.ad !== a.ad ? e(x.g.ad) + ': ' : ''}${e(x.metin)}`).join('<br>'), a.id)).join('')}${y.length ? bir('Yapabildikleri', y.map(e).join('<br>'), 'yeti') : ''}</ul>` : ''; };
const bulguKesit = (v) => { const l = bulguListe(v); return l ? `<section class="girilen"><h2>Girdiğin bulgular</h2>${l}</section>` : ''; };
// Aralık olarak seçilen ölçüm sayı gibi yazılmaz: "Sarı bant (1-9°)"
const yaklasik = (h, id, t) => !!h.yaklasik?.[id]?.[t], birimKisa = (g) => (g.birim === 'derece' ? '°' : !g.birim || /puan|sayı|0-\d+$/.test(g.birim) ? '' : ' ' + g.birim);
const aralikAd = (g, s) => `${(s.enaz === g.enaz && s.encok === 0 && /eksigi|kaybi/.test(g.id)) || s.enaz === s.encok ? `${s.encok}${birimKisa(g)}` : s.enaz === g.enaz ? `${s.encok}${birimKisa(g)} ve altı` : s.encok === g.encok ? `${s.enaz}${birimKisa(g)} ve üstü` : `${s.enaz} ile ${s.encok}${birimKisa(g)}`}`;
// Hastanın seçtiği işin adı puanla birlikte saklanır; ikinci seansta aynı iş yeniden puanlanır.
const IS_ADI = { 'psfs-1': '1. iş', 'psfs-2': '2. iş', 'psfs-3': '3. iş', 'boyun.girdi.secilmis-is': 'İşin adı' };
const isEki = (h, g) => { if (!/\.secilmis-is$/.test(g.id) || !h.isAdlari) return ''; const p = ['psfs-1', 'psfs-2', 'psfs-3'].filter((k) => typeof h.ham?.[k] === 'number').sort((a, b) => h.ham[a] - h.ham[b])[0], ad = (h.isAdlari[g.id] || h.isAdlari[p] || '').trim(); return ad ? ` (${ad})` : ''; };
const yazi = (h, g, x, t) => { const s = typeof x === 'number' && yaklasik(h, g.id, ikiYanli(g) ? t : 'tek') && araliklar(g)?.find((q) => x >= q.enaz && x <= q.encok); return s ? `${s.ad}, ${aralikAd(g, s)}` : deger(g, x) + isEki(h, g); };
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
const iletisimAlan = (h) => { if (!iletisimSorulur(h.konu)) return ''; const x = iletisimDurum(h); return `<div class="alan" data-g="iletisim"><span class="et">İletişim</span>${secim('İletişim', ILETISIM, x)}<p class="isa">${e(ILETISIM_NOT)}</p></div>`; };
// Formun sorulan ve boş kalan soruları. Alt çubuktaki sayı ile "Kaydet" düğmesinin götürdüğü yer aynı listeden gelir.
const formSorulan = (v, h) => [...(tarafsiz(h.konu) ? [] : ['taraf']), ...(iletisimSorulur(h.konu) ? ['iletisim'] : []), ...formZorunlu(v, h).filter((g) => g.id !== komutGirdisi(h.konu)).map((g) => g.id)];
const formBos = (v, h) => formSorulan(v, h).filter((id) => (id === 'taraf' ? !h.taraf : id === 'iletisim' ? !iletisimDurum(h) : durum(h.girdiler[id]) === 'bakilmadi'));
const HASTA_ALANI = /^ortak\.girdi\.(yonlendirme|yas|cinsiyet|gebelik|kilo|boy)$|\.girdi\.(gebelik|baskin-el)$/; // yalnız formdaki gruplama, karara etkisi yok
// "Tedaviye dön" yalnız muayene bitmişse yazılır; yeni hastada sıradaki ekran muayenedir.
function formDugmesi(v) {
  const h = structuredClone(D.h), formda = new Set([...v.form, komutGirdisi(h.konu), ...formAlanlari(v, h).map((g) => g.id)]);
  for (const g of v.girdiler) if (g.ekDurum && durum(h.girdiler[g.id]) === 'bakilmadi') h.girdiler[g.id] = 'yok'; // düğmeye basınca yazılacak değer
  const olculdu = Object.keys(h.ham || {}).length > 0 || v.adimlar.some((a) => a.girdiler.some((id) => !formda.has(id) && h.girdiler[id] !== undefined));
  if (sira(v, h).ekran !== 'tedavi') return 'Kaydet ve muayeneye geç';
  return olculdu ? 'Kaydet ve tedaviye dön' : 'Kaydet ve sonucu aç';
}
// Sorulan sorularla ekrandaki satırlar ayrıştıysa (sayıya bağlı soru) form yeniden çizilir; kaydırma ve odak korunur.
function formTazele(v) {
  const cizili = $$('.hform .alan[data-g]').map((q) => q.dataset.g).sort().join(), olmali = formSorulan(v, D.h).sort().join();
  if (cizili === olmali) return;
  const y = scrollY, od = document.activeElement?.closest?.('.alan[data-g]')?.dataset.g;
  cizForm(v); scrollTo(0, y);
  if (od) $('input,button', $(`.alan[data-g="${CSS.escape(od)}"]`) || document.createElement('div'))?.focus({ preventScroll: true });
}
function formDurum(v) {
  const h = D.h, ad = !h.takma.trim(), bos = formBos(v, h), n = bos.length + ad, top = formSorulan(v, h).length + 1;
  $$('.hform .alan').forEach((q) => q.classList.toggle('bos', q.dataset.g ? bos.includes(q.dataset.g) : !!$('#takma', q) && ad));
  $$('.hform .hkart').forEach((k) => { const c = $('.say', k); if (!c) return; const b = $$('.alan.bos', k).length; c.textContent = b ? `${b} soru boş` : 'Tamam'; c.classList.toggle('tamam', !b); });
  $('#kalan').textContent = n ? `${n} soru boş` : 'Bütün sorular yanıtlandı';
  $('.hform [data-is=form-bitti]').textContent = formDugmesi(v); sekmeler(v, sira(v, h), 'form');
  $('#ilerleme').style.width = `${Math.round((100 * (top - n)) / top)}%`;
}
function cizForm(v) {
  // Önceki yanıtla gizlenen soruda eski yanıt kalmaz (0 haftaya dönülen programın "Daha kötü"sü gibi).
  for (const g of v.girdiler) if (g.sorma && g.id in D.h.girdiler && !sorulur(g, D.h, D.h.taraf || 'sag')) delete D.h.girdiler[g.id];
  const h = D.h, tg = tarafGirdi(v), T = v.ikiTaraf ? [['iki', 'İki yan'], ['sag', 'Sağ'], ['sol', 'Sol']] : [['sag', 'Sağ'], ['sol', 'Sol'], ...(tg?.secenekler.includes('iki') ? [['iki:sag', 'İkisi de, sağ daha ağrılı'], ['iki:sol', 'İkisi de, sol daha ağrılı']] : [])], tx = tg && h.girdiler[tg.id] === 'iki' ? `iki:${h.taraf}` : h.taraf;
  const alan = (g) => { const x = h.girdiler[g.id]; return `<div class="alan" data-g="${g.id}"><span class="et" id="l-${g.id}">${mBas(g.ad)}</span><div class="yanit">${g.tur === 'sayi' ? `<div class="sayi"><input type="number" inputmode="decimal" step="any" aria-labelledby="l-${g.id}" min="${g.enaz}" max="${g.encok}" value="${durum(x) === 'deger' ? x : ''}"><span>${e(g.birim === 'puan' ? '' : g.birim || '')}</span></div>` : secim(g.ad, g.secenekler.map((s) => [s, g.secenekAd?.[s] || s]), x)}${/yas$|kilo$|boy$|gmfcs|yonlendirme/.test(g.id) ? '' : `<div class="olmadi"><button type="button" data-durum="bilinmiyor" aria-pressed="${durum(x) === 'bilinmiyor'}">Bilinmiyor</button></div>`}${g.tur === 'sayi' ? '<p class="hata" hidden></p>' : ''}</div></div>`; };
  const ek = v.girdiler.filter((g) => g.ekDurum), yanli = formAlanlari(v, h).filter((g) => g.id !== komutGirdisi(h.konu)), hasta = yanli.filter((g) => HASTA_ALANI.test(g.id)), yakinma = yanli.filter((g) => !HASTA_ALANI.test(g.id));
  const kart = (baslik, ic, alt = '', say = true) => `<section class="hkart"><header><h2>${baslik}</h2>${alt ? `<p>${alt}</p>` : ''}${say ? '<span class="say"></span>' : ''}</header>${ic}</section>`;
  const taraf = tarafsiz(h.konu) ? '' : `<div class="alan" data-g="taraf"><span class="et">${v.ikiTaraf ? 'Etkilenen bacak' : e(tg?.ad || 'Yakınmanın olduğu taraf')}</span><div class="yanit">${secim('Taraf', T, tx)}</div></div>`;
  const bulgu = bulguListe(v);
  sayfa(bolum(() => `<div class="hform"><header class="hbas"><h1>${h.takma ? 'Hasta bilgisi' : 'Hasta oluştur'}</h1><p>${e(v.ad || KONU[h.konu][0])}. ${e(formNe(yanli, ek))} çıkacak işi ve dozunu değiştirir. Değişiklik kendiliğinden kaydedilir.</p><p class="gizlilik">Gerçek ad yazma. Kayıt yalnız bu ${depo.yerel ? 'bilgisayarda' : 'tarayıcıda'} durur.</p></header>
    ${kart('Hasta', `<div class="alan"><label class="et" for="takma">Takma ad</label><div class="yanit"><input type="text" id="takma" maxlength="40" autocomplete="off" value="${e(h.takma)}" ${h.vaka ? 'disabled' : ''}></div></div>${iletisimAlan(h)}${hasta.map(alan).join('')}`)}
    ${taraf || yakinma.length ? kart('Yakınma', taraf + yakinma.map(alan).join('')) : ''}
    ${ek.length ? kart('Ek hastalıklar', `<div class="secim ekler" role="group" aria-label="Bunların yanında ne var?">${ek.map((g) => `<button type="button" data-ek="${g.id}" aria-pressed="${h.girdiler[g.id] === 'var'}">${e(g.ad)}</button>`).join('')}</div>`, 'Yalnız olanları işaretle. İşaretlemediğin yok sayılır.', false) : ''}
    ${bulgu ? kart('Muayene bulguları', bulgu, '', false) : ''}
    <div class="hcubuk"><div class="ic"><div class="hdurum"><b id="kalan" aria-live="polite"></b><span class="iz"><i id="ilerleme"></i></span></div><div class="hnot"><p class="hata" id="eksik" role="alert"></p><p id="tuhaf" role="status" ${tuhafSayi(h).length ? '' : 'hidden'}>${tuhafMetin(h)}</p></div><button class="dugme" type="button" data-is="form-bitti">Kaydet ve muayeneye geç</button></div></div></div>`), 'Hasta oluştur');
  formDurum(v);
}

// ---------- muayene ----------
const yetiAd = (id) => { const [a, b, ...q] = yetiHam(id); return [latince(a, D.h?.konu), latince(b, D.h?.konu), ...q]; };
function yetiHam(id) {
  if (YETI[id]) return YETI[id]; const [a, b] = id.split(':');
  if (a === 'istemli-kas') return ['İstemli kasılma: ' + (KAS[b] || b), 'Yer çekimine karşı kaldırıyorsa "var", yalnız kıpırdatıyorsa "kısmen".']; if (a === 'ekipman') return [EKIPMAN[b] || b, 'Bugün kullanabileceğin yerde var mı?', 0, 1];
  if (a === 'duyu') return ['Duyu: ' + (BOLGE[b] || b), 'Gözü kapalıyken hafif dokunmayı ayırt ediyor mu?']; if (a === 'eklem-acikligi') return ['Hareket açıklığı: ' + (BOLGE[b] || b), 'Eklem bu iş için yeterince, zorlamadan hareket ediyor mu?']; return [id, ''];
}
const girdilerinden = (d) => { const s = new Set(); JSON.stringify(d.satirlar, (k, x) => { if (x?.girdi) s.add(x.girdi); return x; }); return [...s]; };
// Karar yolu: her bulgu yalnız bir kez ve ölçüldüğü adımda, tek satır. Altında şimdiki adım, en altta ilk iş.
function cizYol(v, r, simdi, kalan = 0) {
  const h = D.h, t = D.taraf || r.taraf, yolu = (r.taraflar.find((x) => x.taraf === D.taraf) || r).yol;
  const formdan = new Map(), adimlar = [];
  for (const x of yolu) for (const id of girdilerinden(v.dugumler[x.dugum])) {
    const g = v.girdiler.find((q) => q.id === id); if (!g) continue;
    if (v.form.includes(id)) { if (durum(oku(h, g, t)) !== 'bakilmadi') formdan.set(id, `${g.ad}: ${yazi(h, g, oku(h, g, t), t)}`); continue; }
    const a = v.adimlar.find((q) => q.girdiler.includes(id)); if (a && !adimlar.includes(a)) adimlar.push(a);
  }
  for (const a of v.adimlar) if (!adimlar.includes(a)) adimlar.push(a);
  const yazilan = new Set(formdan.keys()), satirlar = (a) => adimBulgu(v, a).filter((x) => !yazilan.has(x.g.id)).map((x) => { yazilan.add(x.g.id); return `${x.g.ad}: ${x.metin}`; });
  const liste = (l) => (l.length ? `<ul>${l.map((x) => `<li>${e(x)}</li>`).join('')}</ul>` : '');
  const bitti = [...(formdan.size ? [{ git: 'form', ad: 'Hasta bilgisi', l: [...formdan.values()] }] : []), ...adimlar.filter((a) => a.id !== simdi.id).map((a) => ({ git: 'muayene/' + a.id, ad: a.ad, l: satirlar(a) })), ...(simdi.id === 'yeti' ? [] : [{ git: 'muayene/yeti', ad: 'Yapabildikleri', l: yetiBulgu(v, true) }])].filter((x) => x.l.length);
  // Uzun yolda eski adımlar tek başlıkta toplanır; son iki adım, şimdiki ve ilk iş hep görünür.
  const eski = bitti.length > 3 ? bitti.slice(0, -2) : [], acik = $('.yol details')?.open, bir = (x) => `<button type="button" data-git="${x.git}">${e(x.ad)}</button>${liste(x.l)}`;
  return `<aside class="yol" aria-label="Karar yolu"><h2>Karar yolu</h2><ol>${eski.length ? `<li class="bitti toplu"><details${acik ? ' open' : ''}><summary>Bitenler (${eski.length})</summary>${eski.map((x) => `<div>${bir(x)}</div>`).join('')}</details></li>` : ''}${bitti.slice(eski.length).map((x) => `<li class="bitti">${bir(x)}</li>`).join('')}<li class="simdi" aria-current="step"><b>${e(simdi.ad)}</b><p>Şimdi bakılıyor${kalan ? `. ${kalan} soru boş` : ''}</p></li><li class="son"><b>İlk iş</b><p>Yol bitince çıkar</p></li></ol></aside>`;
}
function sahneAyar(a) {
  const h = D.h, v = D.v[h.konu].v, s = a.sahne, t = D.taraf, ham = (id) => { const x = h.ham[id]; return nesne(x) ? x[t] : x; }, d = (x) => (typeof x === 'number' ? x : 0);
  const al = (x) => { if (typeof x === 'number') return x; if (x === 'diz/2') return al(s.d) / 2; if (x === '@secili') { const g = v.girdiler.find((q) => q.id === (D.secili && a.girdiler.includes(D.secili) ? D.secili : a.girdiler[0])); return d(oku(h, g, t)); } if (x === '@r1') return d(ham('r1-1')); if (typeof x === 'string' && x[0] === '@') return d(oku(h, v.girdiler.find((q) => q.id === x.slice(1)) || {}, t)); return 0; };
  const bukuk = s.b === '@secili' && /diz-bukuk$/.test(D.secili || ''), o = { ...s, b: al(s.b), d: bukuk ? 90 : al(s.d), k: bukuk ? 90 : al(s.k), y: al(s.y), taraf: t, etiket: [], cizgi: [] }; if (bukuk) o.yakin = 'alt';
  const yk = (id) => yaklasik(h, id, t); if (s.yay) { const r2 = oku(h, v.girdiler.find((q) => q.id === 'ortak.girdi.ayak-bilegi-yukari-diz-duz') || {}, t); if (s.b === '@r1') { if (typeof r2 === 'number') o.cizgi.push({ b: r2, metin: yk('ortak.girdi.ayak-bilegi-yukari-diz-duz') ? 'R2, aralık olarak' : `R2 ${r2}°`, renk: '#430b22', kesik: 1 }); if (typeof ham('r1-1') === 'number') o.cizgi.push({ b: ham('r1-1'), metin: `R1 ${ham('r1-1')}°`, renk: '#1b5a86' }); } else if (typeof oku(h, v.girdiler.find((q) => q.id === (D.secili && a.girdiler.includes(D.secili) ? D.secili : a.girdiler[0])), t) === 'number') o.cizgi.push({ b: o.b, metin: yk(D.secili) ? yazi(h, v.girdiler.find((q) => q.id === D.secili), o.b, t) : `${o.b}°`, renk: '#430b22' }); }
  else for (const [ek, alan] of [['b', s.b], ['d', s.d], ['k', s.k ?? s.y]]) { const kay = typeof alan === 'string' && alan[0] === '@' ? alan : ek === 'k' && typeof s.y === 'string' ? s.y : null; if (!kay) continue; const g = v.girdiler.find((q) => q.id === kay.slice(1)), x = g && oku(h, g, t); if (typeof x === 'number') o.etiket.push({ yer: ek, metin: yk(g.id) ? yazi(h, g, x, t) : `${/uzatma-eksigi/.test(g.id) ? `${ek === 'd' ? 'Diz' : 'Kalça'} ekstansiyon kısıtlılığı ${x}°` : eklemYazi(s.y && ek === 'k' ? 'y' : ek, x)}` }); }
  return sahneTam(h.konu, a, o, h);
}
// Gün, ay, yıl ham alanları ekranda tek tarih alanıdır; kimlikler ve hesap aynı kalır.
const TARIH = ['ameliyat-yili', 'ameliyat-ayi', 'ameliyat-gunu'];
const isoGun = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function gecenYazi(x) {
  if (!x) return 'Bugünden ileri bir tarih yazılamaz.';
  const n = Math.round((Date.parse(isoGun(new Date())) - Date.parse(x)) / 864e5), hf = Math.floor(n / 7), k = n % 7;
  return n === 0 ? 'Bugün: 0. gün.' : `Geçen süre: ${n} gün${hf ? ` (${hf} hafta${k ? ` ${k} gün` : ''})` : ''}.`;
}
function tarihHTML(HAM) {
  const [y, a, g] = TARIH.map((id) => D.h.ham[id]), x = [y, a, g].every(Number.isInteger) ? `${y}-${String(a).padStart(2, '0')}-${String(g).padStart(2, '0')}` : '';
  const enaz = `${HAM.find((q) => q.id === TARIH[0])?.enaz || 1950}-01-01`, enc = isoGun(new Date()), uygun = x && x >= enaz && x <= enc;
  return `<div class="gir tarih${uygun ? ' dolu' : ''}${TARIH.includes(D.secili) ? ' etkin' : ''}" data-g="ameliyat-gunu" data-ham="1" data-tarih="1"><div class="et" id="l-tarih">Ameliyat tarihi</div><input type="date" aria-labelledby="l-tarih" min="${enaz}" max="${enc}" value="${x}"><p class="isa gecen" aria-live="polite">${x ? gecenYazi(uygun ? x : '') : ''}</p></div>`;
}
function tarihYaz(i) {
  const h = D.h, { v, hesap } = D.v[h.konu], k = i.closest('[data-tarih]'), uygun = !!i.value && i.value >= i.min && i.value <= i.max;
  const [y, a, g] = i.value.split('-').map(Number);
  TARIH.forEach((id, n) => { if (uygun) h.ham[id] = [y, a, g][n]; else delete h.ham[id]; });
  hamHesapla(v, hesap, h); kaydet(); k.classList.toggle('dolu', uygun);
  $('.gecen', k).textContent = !i.value ? '' : uygun ? gecenYazi(i.value) : i.value > i.max ? gecenYazi('') : 'Tarihi tam yaz.';
  ciktiYaz();
}
// Değeri hesaplanan satır: değer yokken neden boş olduğu yazar.
const ciktiMetni = (g, x, n) => (durum(x) === 'deger' ? deger(g, x) : n);
function ciktiYaz() {
  const ters = terslikler(D.v[D.h.konu].hesap, D.h, D.taraf);
  for (const q of $$('[data-out]')) { const y = D.v[D.h.konu].v.girdiler.find((z) => z.id === q.dataset.out), x = oku(D.h, y, D.taraf); const t = durum(x) === 'deger' ? null : ters.find((z) => z.sonuc === y.id); q.textContent = t ? t.metin : ciktiMetni(y, x, q.dataset.bos); q.classList.toggle('yok', durum(x) !== 'deger'); q.classList.toggle('ters', !!t); if (durum(x) === 'deger') $(`.olcum .gir[data-g="${CSS.escape(y.id)}"]`)?.remove(); const z = $(`[data-bant="${CSS.escape(y.id)}"]`); if (z) z.textContent = bant(y, x)?.ad || ''; }
}
// "İlerle" uyarısı düğmenin hemen üstünde durur ve boş soruya götürür.
function ilerleUyari(metin, hedef) {
  const alt = $('.olcum .alt2'); if (!alt) return duyur(metin);
  let p = $('.uyari', alt); if (!p) { p = document.createElement('p'); p.className = 'uyari'; p.setAttribute('role', 'alert'); alt.prepend(p); }
  p.textContent = metin;
  if (hedef) { hedef.scrollIntoView({ block: 'center' }); $('input,button', hedef)?.focus({ preventScroll: true }); }
}
const yonu = (h) => { const x = h?.girdiler?.['kirik-sonrasi.girdi.en-eksik-yon']; return x && typeof x === 'object' ? x[D.taraf] ?? x.deger : x; }; // pasif açı ve germe hangi yönde ölçülüyor
const bosKutular = () => $$('.olcum .gir').filter((q) => $('input:not([type=hidden]),[data-deger],[data-sayi]', q) && !$('[aria-pressed=true]', q) && !q.classList.contains('dolu') && !$$('input[type=number]', q).some((i) => i.value !== ''));
const bosSoru = (idler) => { const l = bosKutular(); return l.find((q) => idler?.includes(q.dataset.g || q.dataset.yeti)) || l[0]; };
function cizMuayene(v, s, alt, tazele) {
  const h = D.h, r = s.r; if (alt !== 'yeti') D.yetiler = null; if (alt === 'yeti' || (!alt && s.adim === 'yeti')) return cizYeti(v, s);
  const a = v.adimlar.find((x) => x.id === alt) || v.adimlar.find((x) => x.id === s.adim); if (!a) return devam();
  if (!taraflar(h).includes(D.taraf)) D.taraf = s.taraf && s.adim === a.id ? s.taraf : taraflar(h)[0];
  const bul = (id) => v.girdiler.find((x) => x.id === id), gorunur = (g) => { const x = sorulur(g, h, D.taraf); return x === true || (x === 'belirsiz' && ((s.adim === a.id && s.girdiler?.includes(g.id)) || durum(oku(h, g, D.taraf)) !== 'bakilmadi')); }, hepsi = a.girdiler.map(bul).filter((g) => g && gorunur(g) && (!teyit(g) || celiskiSorusu(v, h, g, D.taraf))), sor = r.taraflar.flatMap((x) => x.sorulacak || []).concat(s.adim === a.id ? s.girdiler || [] : []);
  const HAM = (D.v[h.konu].hesap?.HAM || []).filter((x) => x.adim === a.id), hes = new Set(HAM.length ? v.girdiler.filter((g) => a.girdiler.includes(g.id) && (h.turetti?.[D.taraf]?.includes(g.id) || (g.tur === 'sayi' && (D.v[h.konu].uretir ??= hesaplananlar(v, D.v[h.konu].hesap)).has(g.id)))).map((g) => g.id) : []);
  // Bu adımda bir kez görünen soru, öteki yanıtlanınca ekrandan kaybolmasın.
  const anahtar = `${h.id}/${a.id}/${D.taraf}`; if (!tazele || D.ekranda?.anahtar !== anahtar) D.ekranda = { anahtar, idler: new Set() };
  let gos = hepsi.filter((g) => !hes.has(g.id)); const ger = gos.filter((g) => sor.includes(g.id) || durum(oku(h, g, D.taraf)) !== 'bakilmadi'); if (!D.tumu && ger.length) gos = gos.filter((g) => !g.yalnizNot || ger.includes(g) || D.ekranda.idler.has(g.id));
  // Bu hastada hiçbir sorusu kalmayan adım elle açılırsa istenince sorular yine açılır.
  const acilir = hepsi.length || HAM.length ? [] : a.girdiler.map(bul).filter((g) => g && !teyit(g)); if (D.tumu && acilir.length) gos = acilir;
  const gizli = hepsi.filter((g) => !hes.has(g.id)).length - gos.length; for (const g of gos) D.ekranda.idler.add(g.id);
  const dogru = HAM.length ? gos.filter((g) => g.tur === 'sayi') : []; // elle girilen asıl ölçüm, hesaba giren öteki ölçümlerden önce durur
  D.a = a; D.gos = gos;
  const yanli = taraflar(h).length > 1 && (a.girdiler.some((x) => ikiYanli(bul(x))) || HAM.some((x) => x.taraf)), ekg = a.ekEger && !kosulTutar(a.ekEger, h, D.taraf) ? [] : (a.ek || []).map(bul).filter(Boolean), sonra = !s.adim || s.ekran === 'tedavi';
  const not = (s.taraf === D.taraf && s.not) || r.taraflar.find((x) => x.taraf === D.taraf)?.not, notVar = s.adim === a.id && not;
  // Geçilen adıma dönüş yalnız sonraki yanıt yeni bir soru gerektirdiyse olur; nedeni bir cümleyle yazılır.
  const yeniGerek = h.gecilen?.[`${a.id}/${D.taraf}`] && s.adim === a.id && !notVar ? gos.filter((g) => (s.girdiler || []).includes(g.id) && durum(oku(h, g, D.taraf)) === 'bakilmadi') : [];
  const r2yak = a.id === 'hizli-germe' && yaklasik(h, 'ortak.girdi.ayak-bilegi-yukari-diz-duz', D.taraf), bosHam = h.vaka && [...hes, ...dogru.map((g) => g.id)].some((id) => durum(oku(h, bul(id), D.taraf)) === 'deger'), hamG = r2yak ? [] : bosHam ? HAM.filter((x) => { const q = h.ham[x.id]; return durum(nesne(q) ? q[D.taraf] : q) === 'deger'; }) : HAM;
  const bosAdim = !gos.length && !hamG.length && !hes.size && !ekg.length && !r2yak; // ölçüm sütunu boş kalmaz
  const hesapNe = hamG.some((x) => TARIH.includes(x.id)) ? 'Ameliyat tarihinden hesaplanır' : `Üstteki ${hamG.length + dogru.length === 2 ? 'iki ölçümden' : 'ölçümlerden'} hesaplanır`;
  // Şu an yanıtlanan soru: en son dokunulan; adıma yeni girildiyse ekrandaki sırayla ilk boş soru.
  const bosMu = (g) => durum(g.ham ? (nesne(h.ham[g.id]) ? h.ham[g.id][D.taraf] : h.ham[g.id]) : oku(h, g, D.taraf)) === 'bakilmadi', sirali = [...dogru, ...hamG.map((x) => ({ ...x, ham: true })), ...gos.filter((g) => !dogru.includes(g))];
  if (!D.secili || !(a.girdiler.includes(D.secili) || HAM.some((x) => x.id === D.secili))) D.secili = (sirali.find(bosMu) || sirali[0])?.id || null;
  const il = iletisimDurum(h), ilNot = muayeneNot(il, a), soyle = il === 'yapamiyor' ? (/\?/.test(a.komut || '') ? 'Hastaya sorulmaz, yanıtını gözle ve yakınından al' : 'Komut verilmez, hareketi sen yaptır ya da gözle') : il === 'gostererek' ? 'Göster, kısaca söyle' : 'Hastaya söyle';
  const mh = adimHareketi(h.konu, a.id), yok = !!a.sahne.yok && !mh; // bacak dışı adımlar hazır hareketle gösterilir
  const oynanir = adimOynar(h.konu, a); // hareketi olmayan adımda düğme yok
  const soz = a.komut ? `<div class="soz"><span>${soyle}</span><p class="tirnak">${tirnak(a.komut)}</p></div>` : '';
  const yap = (a.nasil || '').split(/(?<=[.?!]["”]?)\s+(?=[A-ZÇĞİÖŞÜ0-9"“])/u).filter(Boolean); // metin aynı, taranabilsin diye cümle cümle
  // Modeli ve açı şeması olmayan yazılı adımda sahne kutusu çizilmez: yol ve geniş soru sütunu.
  const dar = yok && ![...gos.filter((g) => g.tur === 'sayi'), ...hamG].some((g) => sahneBul(g.id, D.taraf, yonu(h)));
  const sol = `${bolum(() => cizYol(v, r, a, sirali.filter((g) => bosMu(g) && !TARIH.slice(0, 2).includes(g.id)).length))}`;
  const adimUst = () => `${bolum(() => `<div class="adimbas"><h1>${mBas(a.ad, yanli && taraflar(h).length > 1 ? `, ${TARAF[D.taraf].toLocaleLowerCase('tr')}` : '')}</h1><h2>Ne yapacaksın</h2><ul class="yap${yap.length > 4 ? ' ikisutun' : ''}">${yap.map((x, i) => `<li>${m(x)}${i === yap.length - 1 ? day({ dayanak: a.dayanak, kaynak: a.kaynak }) : ''}</li>`).join('')}</ul></div>`)}`;
  const sorular = () => `<div class="bas2"><h2>Ölçüm</h2>${yanli ? `<div class="taraf" role="group" aria-label="Bacak">${['sag', 'sol'].map((t) => `<button type="button" data-taraf="${t}" aria-pressed="${D.taraf === t}">${TARAF[t]}</button>`).join('')}</div>` : ''}</div>
    ${ilNot ? `<p class="notk ilet"><b>${e(ILETISIM.find((x) => x[0] === il)[1])}.</b> ${e(ilNot)}</p>` : ''}${notVar ? `<p class="notk" role="alert">${e(not)}</p>` : ''}${yeniGerek.length ? `<p class="notk" role="alert">Bu adıma dönüldü: sonraki yanıtlara göre ${yeniGerek.map((g) => `"${e(g.ad)}"`).join(', ')} de gerekiyor.</p>` : ''}${s.beklerken && s.adim === a.id ? '<p class="notk">İlk iş belli. Beklerken ne çalışılacağını seçmek için bunu da ölç.</p>' : ''}${bosAdim ? `<p class="notk">Bu ölçüm bu hastada gerekmiyor.</p>${acilir.length ? '<p><button type="button" class="alt" data-is="tumu">Yine de ölçmek için soruları aç</button></p>' : ''}` : ''}
    ${bolum(() => dogru.map((g) => girdiHTML(g, oku(h, g, D.taraf), a.isaret?.[g.id])).join('') + (r2yak ? '<p class="notk">R2 aralık olarak seçildi, bu yüzden fark sayıyla hesaplanmaz. Hızlı germede gördüğünü seç.</p>' : '') + hamG.map((x) => (TARIH.includes(x.id) ? (x.id === hamG.find((q) => TARIH.includes(q.id)).id ? tarihHTML(HAM) : '') : girdiHTML({ ...x, tur: 'sayi', ham: true, taraf: x.taraf ? true : undefined }, nesne(h.ham[x.id]) ? h.ham[x.id][D.taraf] : h.ham[x.id]))).join('') + [...hes].map((id) => { const g = bul(id), x = oku(h, g, D.taraf); const elle = RESIM[id] && !taraflar(h).some((t) => t === D.taraf && h.turetti?.[t]?.includes(id)); return elle ? girdiHTML({ ...g, yalnizAralik: true }, x) : g.tur === 'sayi' ? `<div class="fark"><b>${m(g.ad)}</b><output data-out="${id}" data-bos="${hesapNe}"${durum(x) === 'deger' ? '' : ' class="yok"'}>${ciktiMetni(g, x, hesapNe)}</output></div><p class="bantad" data-bant="${id}">${e(bant(g, x)?.ad || '')}</p>${durum(x) === 'deger' ? '' : `<div class="gir" data-g="${id}">${olmazHTML(hesapNe.startsWith('Ameliyat') ? { ...g, tur: 'hesap', ister: null } : g, x)}</div>`}` : ''; }).join('') + gos.filter((g) => !dogru.includes(g)).map((g) => girdiHTML(g, oku(h, g, D.taraf), a.isaret?.[g.id])).join('') + ekg.map((g) => girdiHTML(g, h.girdiler[g.id])).join(''))}
    ${gizli > 0 && !D.tumu ? `<p style="padding-top:12px"><button type="button" class="alt" data-is="tumu">Karara girmeyen kayıt ölçümlerini de göster</button></p>` : ''}
    ${yanli ? ((sat) => (sat ? `<table class="mini"><tr><th></th><th>Sağ</th><th>Sol</th></tr>${sat}</table>` : ''))([...hepsi, ...HAM.map((x) => ({ ...x, tur: 'sayi', ham: true }))].filter((g) => !hes.has(g.id) || g.tur === 'sayi').filter((g) => ['sag', 'sol'].some((t) => durum(g.ham ? h.ham[g.id]?.[t] : oku(h, g, t)) !== 'bakilmadi')).map((g) => `<tr><td>${e(g.ad)}</td>${['sag', 'sol'].map((t) => `<td>${e(g.ham ? deger(g, h.ham[g.id]?.[t]) : yazi(h, g, oku(h, g, t), t))}</td>`).join('')}</tr>`).join('')) : ''}
    <details class="oteki"><summary class="alt">Öteki muayene adımları</summary><ul>${v.adimlar.filter((x) => x.id !== a.id && x.girdiler.map(bul).some((g) => g && (!g.sorKosul || kosulTutar(g.sorKosul, h, D.taraf)) && !teyit(g))).map((x) => `<li><button type="button" data-git="muayene/${x.id}">${e(x.ad)}</button></li>`).join('')}</ul></details>`;
  const html = dar
    ? `<div class="muayene yazisiz">${sol}<section class="olcum genis" aria-label="Ölçüm"><div class="ic">${adimUst()}${soz}${a.sahne.hedef ? `<p class="hedefyazi">Bakılan yapı: ${bolum(() => m(a.sahne.hedef))}</p>` : ''}${a.yanilt ? `<p class="yanilt"><b>Yanıltır:</b> ${bolum(() => m(a.yanilt))}</p>` : ''}${sorular()}</div>
    <div class="alt2">${h.vaka ? '<button class="dugme bos" type="button" data-is="vaka-olc">Hastayı ölç</button>' : ''}<button class="dugme" type="button" data-is="ilerle">${sonra ? 'Sonucu aç' : 'Kaydet ve ilerle'}</button></div></section></div>`
    : `<div class="muayene">${sol}<section class="orta">${adimUst()}
    ${yok ? '' : soz}
    <div class="sahne${yok ? ' yazili' : ''}" id="sahne">${bolum(() => yok ? `${soz}${a.sahne.hedef ? `<p class="hedefyazi">Bakılan yapı: ${m(a.sahne.hedef)}</p>` : ''}` : '')}</div>
    ${yok ? '' : '<div class="oynatma">' + (oynanir ? '<button type="button" class="dugme bos kucuk" data-is="oynat">Hareketi oynat</button>' : '') + '<p>Modelimiz Ümit: yetişkin modeli, gösterim içindir. Sürükleyip çevir.<br>BodyParts3D, © The Database Center for Life Science, CC BY 4.0</p></div>'}
    ${a.yanilt ? `<p class="yanilt"><b>Yanıltır:</b> ${bolum(() => m(a.yanilt))}</p>` : ''}</section>
    <section class="olcum" aria-label="Ölçüm"><div class="ic">${sorular()}</div>
    <div class="alt2">${h.vaka ? '<button class="dugme bos" type="button" data-is="vaka-olc">Hastayı ölç</button>' : ''}<button class="dugme" type="button" data-is="ilerle">${sonra ? 'Sonucu aç' : 'Kaydet ve ilerle'}</button></div></section></div>`;
  if (tazele && !!$('.muayene.yazisiz') === dar) { // sahneyi yeniden kurmadan yalnız sağ ve sol sütunu tazeler
    const k = document.createElement('template'); k.innerHTML = html; const kay = $('.olcum').scrollTop, od = document.activeElement?.closest?.('.olcum [data-g]')?.dataset.g;
    $('.yol').replaceWith($('.yol', k.content)); yolKaydir(); $('.olcum').replaceWith($('.olcum', k.content)); $('.olcum').scrollTop = kay;
    if (od) { const q = $(`.olcum [data-g="${CSS.escape(od)}"]`); (q && ($('[aria-pressed=true]', q) || $('button,input', q)))?.focus({ preventScroll: true }); }
    ciktiYaz(); if (D.sahne && !a.sahne.yok) D.sahne.goster(sahneAyar(a)); return;
  }
  sayfa(html, a.ad); yolKaydir(); ciktiYaz();
  const acilmadi = (x) => { console.error(x); duyur('Üç boyutlu model açılamadı', 5000); };
  if (!a.sahne.yok) { D.sahne = new Sahne($('#sahne')); D.oynat = (z) => (mh ? oynatHareket(D.sahne, mh, [], D.taraf, z, { yazi: null, bitince: () => D.sahne.goster(sahneAyar(a)) }) : oynatAdim(D.sahne, a, z)); D.sahne.goster(sahneAyar(a)).catch(acilmadi); }
  else if (mh) { D.sahne = new Sahne($('#sahne')); D.oynat = (z) => oynatHareket(D.sahne, mh, [], D.taraf, z); D.oynat().catch(acilmadi); }
}
// Hastanın söylediği ağrı ve anket puanı, tarih ve hesapla bulunan değer "yapılamaz": ya bilinir ya bilinmez.
const YALNIZ_PUAN = /\.(agri[^.]*|omuz-agrisi|agrisiz-gun|odi|ndi|secilmis-is|koos[^.]*|ikdc|cat|mmrc|prwe[^.]*|omas|nms|cas-toplam|dusme-[^.]*|ameliyat-gun|cerrah-[^.]*|aktif-gun|kuvvet-hafta|yuk-siniri[^.]*|vki|bki|beden-kitle-indeksi|kilo|boy)$/;
const olmazHTML = (g, x) => { const s = durum(x); return `<div class="olmadi">${((g.ister || g.tur === 'sayi') && !YALNIZ_PUAN.test(g.id) && !g.secenekler?.includes('yapamiyor')) || s === 'yapamiyor' ? `<button type="button" data-durum="yapamiyor" aria-pressed="${s === 'yapamiyor'}">Yapamıyor</button>` : ''}<button type="button" data-durum="bilinmiyor" aria-pressed="${s === 'bilinmiyor'}">Ölçemedim</button></div>${s === 'yapamiyor' ? `<input class="neden" type="text" maxlength="120" aria-label="Neden yapamıyor" placeholder="Neden yapamıyor? (istersen yaz)" value="${e(x.neden || '')}">${gozlem(g) ? `<p class="isa">${m(gozlem(g))}</p>` : ''}` : gozlemGoster(iletisimDurum(D.h), g) ? `<p class="isa"><b>Bu hastada:</b> ${m(gozlem(g))}</p>` : ''}`; };
function girdiHTML(g, x, isaret) {
  const s = durum(x), dg = s === 'deger', b = bant(g, x), ad = `<div class="et" id="l-${g.id}">${mBas(g.ad)}</div>${isaret ? `<div class="isa">${e(isaret)}</div>` : ''}`;
  const olmaz = g.ham || g.yalnizNot ? '' : olmazHTML(g, x);
  const ar = g.ham ? null : araliklar(g), rs = RESIM[g.id], secili = ar && dg && ikiYanli(g) !== undefined && yaklasik(D.h, g.id, ikiYanli(g) ? D.taraf : 'tek');
  const arHTML = ar ? `<p class="isa arb${g.yalnizAralik ? '' : ' olcmedi'}">${g.yalnizAralik ? 'Gördüğünü seç' : g.birim === 'derece' ? 'Açıyı ölçmediysen gördüğünü seç' : 'Sayıyı bilmiyorsan aralığı seç'}</p><div class="kartlar${rs ? '' : ' duz'}">${ar.map((q, i) => `<button type="button" data-aralik="${i}" aria-pressed="${!!(dg && x >= q.enaz && x <= q.encok)}">${rs ? kartResmi(rs[i]) : ''}<b>${e(q.ad)}</b><small>${e(aralikAd(g, q))}</small></button>`).join('')}</div>` : '';
  const resimli = rs && !Array.isArray(rs) && g.secenekler ? `<div class="kartlar">${g.secenekler.map((q) => `<button type="button" data-deger="${e(q)}" aria-pressed="${x === q}">${rs[q] ? kartResmi(rs[q]) : ''}<b>${e(g.secenekAd?.[q] || q)}</b></button>`).join('')}</div>` : '';
  const ic = resimli || (g.yalnizAralik ? arHTML : '') || (g.puanlar ? `<div class="puan" role="group" aria-labelledby="l-${g.id}">${g.puanlar.map(([a, n], i) => `<button type="button" data-sayi="${g.enaz + i}" aria-pressed="${dg && x === g.enaz + i}"><i>${g.enaz + i}</i><span><b>${m(a)}</b><small>${e(n)}</small></span></button>`).join('')}</div>`
    : g.tur === 'sayi' ? `<div class="adet"><button type="button" data-ad="-1" aria-label="Azalt">−</button><div><input type="number" step="any" inputmode="decimal" min="${g.enaz}" max="${g.encok}" aria-labelledby="l-${g.id}" value="${dg ? x : ''}"><span>${e(g.birim === 'puan' ? '' : g.birim || '')}</span></div><button type="button" data-ad="1" aria-label="Artır">+</button></div>${ar ? arHTML : g.bantlar ? `<div class="bant">${g.bantlar.map((q) => `<i class="b${q.renk || ''}${q === b ? ' var' : ''}"></i>`).join('')}</div><p class="bantad">${e(b?.ad || '')}</p>` : ''}<p class="hata" hidden></p>`
      : secim(g.ad, g.secenekler.map((q) => [q, g.secenekAd?.[q] || q]), x));
  const yak = secili && g.tur === 'sayi' && !g.yalnizAralik ? `<p class="isa yak">Kutudaki ${e(deger(g, x))} seçtiğin aralıktan yazıldı, yaklaşıktır. Ölçtüysen düzelt.</p>` : '';
  const isAdi = IS_ADI[g.id] ? `<input class="isadi" type="text" maxlength="60" data-isadi="${g.id}" aria-label="${IS_ADI[g.id]}" placeholder="${IS_ADI[g.id]}, örneğin çorap giymek" value="${e(D.h.isAdlari?.[g.id] || '')}">` : '';
  return `<div class="gir${D.secili === g.id ? ' etkin' : ''}" data-g="${g.id}" ${g.ham ? 'data-ham="1"' : ''}${g.tur === 'sayi' ? ` data-yan="${D.taraf || 'sag'}"${yonu(D.h) ? ` data-yonu="${yonu(D.h)}"` : ''}` : ''}>${ad}${isAdi}${ic}${yak}${olmaz}</div>`;
}
const yolKaydir = () => { const y = $('.yol'), s = $('.yol .simdi'); if (y && s) y.scrollTop = Math.max(0, s.offsetTop - y.clientHeight + s.offsetHeight + 90); };
const kismi = (v, id) => { let q = false; JSON.stringify(v.kartlar, (k, y) => { if (y?.yeti === id && y.enaz === 'destekle') q = true; return y; }); return q; };
// "Ağrı sınırda kalıyor mu" sorusu neyin deneneceğini ve sınırı göstermeden yanıtlanamaz: öteki her şeyi yapabiliyor sayılınca çıkacak iş bulunur.
// Yanıtlanmayan yetiler "var" sayılınca sırayla neler sorulur ve hangi işe varılır. t verilirse yalnız o taraf.
function yetiYolu(v, h, t) {
  const z = structuredClone(h), yetiler = [], olcum = (id) => v.girdiler.some((g) => g.id === id) || v.guvenlik.some((g) => g.id === id);
  for (let i = 0; i < 12; i++) {
    const r = kararHasta(v, z), l = r.taraflar.filter((x) => !t || x.taraf === t), y = [...new Set(l.filter((x) => !(x.sorulacak || []).some(olcum)).flatMap((x) => x.sorulacak || []))];
    if (!y.length) return { yetiler, son: (t && l[0]) || r };
    for (const id of y) { const x = z.yetiler[id], yn = yetiYanlari(v, z, id); if (!yetiler.includes(id)) yetiler.push(id); z.yetiler[id] = yn ? Object.fromEntries(yn.map((q) => [q, (nesne(x) ? x[q] : x) || 'var'])) : 'var'; }
  }
  return { yetiler, son: null };
}
function denenecekIs(v, h, t) {
  const { son: r } = yetiYolu(v, h, t), k = v.kartlar[r?.sonuc]; if (!k?.bicimler) return null;
  const s = metinSuz(k, r.h, r.bicim), b = s.bicimler.find((x) => x.id === r.bicim);
  return { baslik: b?.baslik || s.baslik, yap: (b?.yap || [])[0]?.metin || b?.ad || '', sinir: (s.durdur || []).map((x) => x.metin).filter((x) => /ağrı(?!nefes)/i.test(x) && !/göğüs ağrısı/i.test(x)) };
}
function agriHTML(is) {
  const nokta = (x) => m(x) + (/[.!?…]$/.test(x.trim()) ? '' : '.');
  return `<p class="isa"><b>Denenecek iş:</b> ${m(is.baslik)}. ${nokta(is.yap)}</p>${is.sinir.length ? `<p class="isa"><b>Ağrı sınırı:</b> ${is.sinir.map(nokta).join(' ')}</p>` : ''}`;
}
// Yapabildikleri: gereken bütün sorular bir arada. Yanıt yolu değiştirirse gereksiz kalan soru kalkar, yeni gereken alta eklenir.
const yetiBosSay = (v, h, id) => { const x = h.yetiler[id], yn = yetiYanlari(v, h, id); return yn ? yn.filter((t) => !(nesne(x) ? x[t] : x)).length : +(durum(x) === 'bakilmadi'); };
const yetiBos = (v, h, id) => yetiBosSay(v, h, id) > 0, HEPSI_DISI = /^(agri-tahammul|ekipman:)/; // ağrı ve gereç "hepsini yapıyor" ile geçilmez, tek tek yanıtlanır
function yetiListe(v, s) {
  const h = D.h, gerek = [...new Set([...(s.yetiler || []), ...(s.adim === 'yeti' ? yetiYolu(v, h).yetiler : [])])], once = D.yetiler || (gerek.length ? [] : Object.keys(h.yetiler).filter((id) => yetiYanit(v, h, id)));
  return [...once.filter((id) => gerek.includes(id) || !yetiBos(v, h, id)), ...gerek.filter((id) => !once.includes(id))];
}
function cizYeti(v, s) {
  const h = D.h; D.yetiler = yetiListe(v, s); if (!D.yetiler.length) return devam();
  const bosN = D.yetiler.reduce((n, id) => n + yetiBosSay(v, h, id), 0), toplu = D.yetiler.filter((id) => !HEPSI_DISI.test(id) && yetiBos(v, h, id)).length > 2;
  D.taraf = s.taraf || D.taraf; const satir = (id) => { let [ad, nasil, , ek, sik] = yetiAd(id); const yn = yetiYanlari(v, h, id), is = id === 'agri-tahammul' ? denenecekIs(v, h, D.taraf) || denenecekIs(v, h) : null;
    if (is && !is.sinir.length) { ad = 'Ağrısı bu işe izin veriyor mu'; sik = { ...sik, var: 'Evet' }; } // işte yazılı bir ağrı sınırı yoksa "sınırın altında" denmez
    return (yn || [null]).map((t) => { const x = t ? (nesne(h.yetiler[id]) ? h.yetiler[id][t] : h.yetiler[id]) : h.yetiler[id]; return `<div class="gir" data-yeti="${e(id)}" ${t ? `data-yan="${t}"` : ''}><div class="et">${mBas(ad, t ? `, ${TARAF[t].toLocaleLowerCase('tr')}` : '')}</div><div class="ne">${is ? agriHTML(is) : `<p class="isa">${e(nasil)}</p>`}</div>${secim(ad, !ek && (/kısmen/i.test(nasil) || kismi(v, id)) ? [['var', sik?.var || 'Var'], ['destekle', sik?.destekle || 'Kısmen'], ['yok', sik?.yok || 'Yok']] : [['var', sik?.var || 'Var'], ['yok', sik?.yok || 'Yok']], x)}</div>`; }).join(''); };
  sayfa(`<div class="muayene yazisiz">${bolum(() => cizYol(v, s.r, { id: 'yeti', ad: 'Yapabildikleri' }, bosN))}<section class="olcum genis"><div class="ic">${bolum(() => `<div class="adimbas"><h1>Bunu yapabilir mi?</h1><p>Çıkan iş bunları istiyor. Yapamadığı bir şey varsa program o işi vermez, yapabileceği biçime geçer.</p>${toplu ? '<p class="hepsi"><button type="button" class="dugme bos kucuk" data-is="yeti-hepsi">Boş kalanların hepsi "Var"</button></p>' : ''}</div>${D.yetiler.map(satir).join('')}`)}</div>
    <div class="alt2">${h.vaka ? '<button class="dugme bos" type="button" data-is="vaka-olc">Hastayı ölç</button>' : ''}<button class="dugme" type="button" data-is="ilerle">${s.ekran === 'tedavi' ? 'Sonucu aç' : 'Kaydet ve ilerle'}</button></div></section></div>`, 'Yapabildikleri'); yolKaydir();
}

// ---------- tedavi ----------
const bh1 = (s) => s[0].toLocaleUpperCase('tr') + s.slice(1);
const sureli = (s) => /\d+ (hafta|gün|saat)|birkaç gün|bugün|hemen/i.test(s);
// "Hekim. Hekim, 2 hafta içinde" yinelemesini ve çift noktayı önler
const kimeSure = (yap, kime, sure) => {
  const k = (x) => x.toLocaleLowerCase('tr'), y = String(yap || '').trim().replace(/\.$/, ''), a = kime && !k(y).includes(k(kime)) ? kime : ''; let b = sure && !k(y).includes(k(sure)) ? sure : '';
  const bilgi = /^bilgi (ver|al)$/i.test(b) && /hekimi?$/i.test(kime || ''); if (bilgi) { const hk = kime + (/i$/.test(kime) ? 'n' : ''); return [y, `${hk}${/ver/i.test(b) ? 'e' : 'den'} ${k(b)}`].filter(Boolean).join('. '); }
  if (/^(\d+|birkaç) (gün|hafta)$/i.test(b)) b += ' içinde'; if (b && !a && y && /^(\d|birkaç)/i.test(b)) b = `Süre: ${k(b)}`; // yalnız başına kalan "Birkaç gün" cümle değil
  return [y, [a, b && a ? k(b) : b].filter(Boolean).join(', ')].filter(Boolean).join(/[?!…]$/.test(y) ? ' ' : '. ');
};
// Aynı söz iki satırda yinelenmesin: b'nin sözcüklerinin çoğu a'da geçiyorsa b yeniden yazılmaz
const kokler = (x) => String(x || '').toLocaleLowerCase('tr').split(/[^\p{L}\d+]+/u).filter((w) => w.length > 2 || /\d/.test(w)).map((w) => w.slice(0, 5));
const kapsar = (a, b) => { const k = new Set(kokler(a)), l = kokler(b); return l.length > 0 && l.filter((w) => k.has(w)).length / l.length >= 0.75; };
const yeniSoz = (l, soylenen) => [l].flat().map((p) => (typeof p === 'string' ? { metin: p } : p)).filter((p) => p?.metin && !(soylenen && kapsar(soylenen, p.metin)));
// Kararı veren son bulgular, bu hastanın kendi sayılarıyla
const OLAGAN = /^(yok|hayir|normal|temiz|negatif|uygun|oynuyor|sozle|komutla|iki-basamak|tutunmadan|simetrik-desteksiz|olagan)$/;
// Tedavi kartında: kartı açan satırın bu hastada tutan bulguları önce, ona götüren daha önceki satırların yalnız olağan dışı bulguları sonra.
const OLAGAN_YAZI = /^(yok( |$)|normal|sağlam|temiz|etkili|rahat|kendi, rahat|tutuyor|[iİ]ki el de tutuyor|yapıyor|yürüyordu|var, yazılı|sınırsız|kendisi, elsiz|en az bir ön kol|sözle ya da gösterince|0: |5 (normal|tam güç))/i;
function kartBulgu(v, r) {
  const l = [], hes = D.v[v.konu]?.hesap, ham = Object.fromEntries(Object.entries(D.h.ham || {}).map(([k, d]) => [k, nesne(d) ? d[r.taraf] : d])), koy = (id, metin, puan, olagan) => { if (!l.some((q) => q.id === id)) l.push({ id, metin, puan, olagan }); };
  const bir = (k, ilk) => {
    if (k.yeti) { const x = r.h.yetiler[k.yeti], d = nesne(x) && ('sag' in x || 'sol' in x) ? x[r.taraf] : x; if (d === 'yok' || d === 'destekle') { const [ad, , , , sik] = yetiAd(k.yeti); koy(k.yeti, `${m(ad)}: ${e(sik?.[d] || (d === 'yok' ? 'Yok' : 'Kısmen'))}`, ilk ? 0 : 1); } return; }
    const g = v.girdiler.find((x) => x.id === k.girdi), x = r.h.girdiler[k.girdi]; if (!g || /yonlendirme$/.test(g.id) || g === tarafGirdi(v) || (g.sorKosul && !kosulTutar(g.sorKosul, r.h, r.taraf))) return;
    if (['bilinmiyor', 'yapamiyor'].includes(durum(x))) { if (ilk) koy(g.id, `${m(g.ad)}: ${durum(x) === 'yapamiyor' ? 'yapamıyor' : 'bilinmiyor'}`, 0); return; }
    if (durum(x) !== 'deger') return; const c = hes?.olcumYazi?.(g.id, ham, r.h.girdiler), yz = yazi(D.h, g, x, r.taraf);
    if (!ilk && (OLAGAN.test(x) || OLAGAN_YAZI.test(yz) || (x === 'evet' && /(sağlam|normal) m[ıi]|his var mı|alçı/i.test(g.ad)) || (typeof x === 'number' && bant(g, x)?.renk === 'y'))) return;
    koy(g.id, c ? m(latince(c, v.konu)) : `${m(g.ad)}: ${e(yz)}`, (ilk ? 0 : 1) + (v.form.includes(g.id) ? 0.5 : 0), !/^yok/i.test(yz) && OLAGAN_YAZI.test(yz));
  };
  // İşi son satır açmadıysa (yedek iş) son satır sebep değildir; o zaman görüş istenen bulgu öne alınır.
  const yol = [...r.yol].reverse(), acan = yol[0] && (yol[0].satir === 'yapamiyor' || v.dugumler[yol[0].dugum].satirlar[yol[0].satir]?.git === r.sonuc) ? yol[0] : null, notlu = (y) => (r.notlar || []).some((n) => n.dugum === y.dugum), tara = (l2, hep) => l2.forEach((y) => { const d = v.dugumler[y.dugum]; for (const k of y.satir === 'yapamiyor' ? girdilerinden(d).filter((id) => ['bilinmiyor', 'yapamiyor'].includes(durum(r.h.girdiler[id]))).map((girdi) => ({ girdi })) : tutan(d.satirlar[y.satir]?.eger, r.h, r.taraf)) bir(k, hep || y === acan); });
  for (const x of v.guvenlikAgacta || []) if (r.nedenler?.includes(x.id)) for (const k of tutan(x.eger, r.h, r.taraf)) bir(k, true);
  if (acan && !notlu(acan)) tara([acan]); if (!l.length) tara(yol.filter(notlu), true); tara(yol.filter((y) => !notlu(y)));
  if (l.some((x) => !x.olagan)) l.splice(0, l.length, ...l.filter((x) => !x.olagan));
  const on = hes?.kartYazi?.(r.sonuc, r.h.girdiler, r.bicim), kalan = l.filter((x) => !on || x.id !== on.girdi).sort((a, b) => a.puan - b.puan).slice(0, on ? 2 : 3).map((x) => x.metin);
  return [...(on ? [m(latince(on.satir, v.konu))] : []), ...kalan];
}
function kararBulgu(v, r) {
  if (v.kartlar[r.sonuc]) return kartBulgu(v, r);
  const l = [], hes = D.v[v.konu]?.hesap, ham = Object.fromEntries(Object.entries(D.h.ham || {}).map(([k, d]) => [k, nesne(d) ? d[r.taraf] : d])), ekle = (d) => { for (const id of girdilerinden(d)) { if (/yonlendirme$/.test(id) || id === tarafGirdi(v)?.id) continue; const g = v.girdiler.find((x) => x.id === id), x = r.h.girdiler[id]; if (g && durum(x) === 'deger' && !(g.sorKosul && !kosulTutar(g.sorKosul, r.h, r.taraf)) && !l.some((q) => q.g === g)) l.push({ g, x }); } };
  const normal = ({ g, x }) => OLAGAN.test(x) || (typeof x === 'number' && bant(g, x)?.renk === 'y');
  // Ağaca girmeden kararı veren güvenlik ölçümü (inme: doğrulma tansiyonu) her şeyden önce gelir.
  for (const x of v.guvenlikAgacta || []) if (r.nedenler?.includes(x.id)) ekle({ satirlar: tutan(x.eger, r.h, r.taraf) });
  // Karar bir bulgu ölçülemediği için çıktıysa sebep odur, olağan çıkan bulgular değil.
  const son = r.yol.at(-1); if (!v.kartlar[r.sonuc] && son?.satir === 'yapamiyor') { const bos = girdilerinden(v.dugumler[son.dugum]).map((id) => [v.girdiler.find((x) => x.id === id), durum(r.h.girdiler[id])]).filter(([g, d]) => g && ['bilinmiyor', 'yapamiyor'].includes(d)); if (bos.length) return bos.map(([g, d]) => `${m(g.ad)}: ${d === 'yapamiyor' ? 'yapamıyor' : 'bilinmiyor'}`); }
  // İş açılmadıysa yalnız kararı veren son satırın tutan bulguları yazılır.
  if (!v.kartlar[r.sonuc]) for (const y of [...r.yol].reverse()) { const s = v.dugumler[y.dugum].satirlar[y.satir]; if (s) { const p = tutan(s.eger, r.h, r.taraf); ekle(p.length ? { satirlar: p } : Object.keys(s.eger).length ? { satirlar: [s.eger] } : v.dugumler[y.dugum]); } if (l.some((x) => !normal(x))) break; }
  const yeter = l.length > 0;
  // Önce kararı açan satırların bulguları, yoksa son düğümün baktıkları. Ölçülen sayı öne, formdan gelen arkaya.
  if (!yeter) for (const y of [...r.yol].reverse()) { if ((r.notlar || []).some((n) => n.dugum === y.dugum)) continue; const s = v.dugumler[y.dugum].satirlar[y.satir]; if (s && l.length < 8) ekle({ satirlar: [s.eger] }); }
  if (!l.length) for (const y of [...r.yol].reverse()) if (!l.length) ekle(v.dugumler[y.dugum]);
  // Normal çıkan bulgu tedaviyi seçtirmez: başka bulgu varken yazılmaz.
  const anlamli = l.filter((x) => !normal(x)); if (anlamli.length) l.splice(0, l.length, ...anlamli);
  const puan = ({ g }) => (v.form.includes(g.id) ? 1 : 0); l.sort((a, b) => puan(a) - puan(b)); const on = hes?.kartYazi?.(r.sonuc, r.h.girdiler, r.bicim), kalan = l.filter((x) => !on || (x.g.id !== on.girdi && !normal(x))).slice(0, on ? 2 : 3);
  // Ölçümün kendi cümlesi varsa (en kısıtlı yön, tansiyon düşüşü) ad ve sayı yerine o yazılır
  return [...(on ? [m(latince(on.satir, v.konu))] : []), ...kalan.map(({ g, x }) => { const c = hes?.olcumYazi?.(g.id, ham, r.h.girdiler); return c ? m(latince(c, v.konu)) : `${m(g.ad)}: ${e(yazi(D.h, g, x, r.taraf))}`; })];
}
const bulgular = (v, r) => { const l = kararBulgu(v, r); return l.length ? `<p class="bulgu"><b>Bu hastada:</b> ${l.join('; ')}</p>` : ''; };
// Kayıtlı ve kurgu hastada da ölçümden bulunan yön hazır olsun (kaynak/<konu>/hesap.mjs, tamamla)
const tamamla = (v, r) => { const ek = r?.h && D.v[v.konu]?.hesap?.tamamla?.(r.h.girdiler); if (ek) Object.assign(r.h.girdiler, ek); return r; };
// Bugün kapalı işler tek satırda durur, listesi nedeniyle açılır. Açık kartın kendi kapalı biçimleri ayrı yazılır.
function kapaliKesit(v, r) {
  const neden = (x) => { const g = v.guvenlik.find((q) => r.h.guvenlik?.[q.id] === 'evet' && q.yasakIs?.includes(x)); if (g) return soruAc(g.soru); const c = (v.etkilesimler || []).find((q) => q.etki === 'kapat' && q.hedef.includes(x) && r.uyarilar.includes(q.metin)); if (c) return c.metin.replace(/\.$/, ''); const n = r.notlar?.[0], o = n && (v.sonuclar[n.sonuc] || v.kartlar[n.sonuc]); return o?.baslik && !/ekip-karar|kapsam-disi/.test(n.sonuc) ? `Görüş bekleniyor: ${o.baslik}` : 'Bugünkü yanıtlar'; };
  const isler = {}, bicim = {}, ad = v.kartlar[r.sonuc]?.baslik; let n = 0, bn = 0;
  for (const x of r.kapaliIs || []) { const [a, b] = x.split('/'), q = v.kartlar[a]; if (!q || (!b && a === r.sonuc)) continue; const kendi = a === r.sonuc, t = kendi ? q.bicimler.find((y) => y.id === b)?.ad : b ? `${q.baslik}: ${q.bicimler.find((y) => y.id === b)?.ad || b}` : q.baslik; if (!t || t === ad) continue; const l = ((kendi ? bicim : isler)[neden(x)] ??= []); if (!l.includes(t)) { l.push(t); if (kendi) bn++; else n++; } }
  const liste2 = (g) => Object.entries(g).map(([d, l]) => `<p><b>${e(d)}</b></p><ul>${l.map((t) => `<li>${m(t)}</li>`).join('')}</ul>`).join('');
  return `${bn ? `<details class="kapali"><summary class="alt">Bu işin ${bn} biçimi bugün kapalı</summary>${liste2(bicim)}</details>` : ''}${n ? `<details class="kapali"><summary class="alt">Bugün ${n} iş ${v.kartlar[r.sonuc] ? 'daha ' : ''}kapalı</summary>${liste2(isler)}</details>` : ''}`;
}
// Eski seanslar: ne zaman, hangi iş, o günkü ölçümler, sonuç
const SEANS_SONUC = { degisti: 'Değişti', degismedi: 'Değişmedi', kotulesti: 'Kötüleşti', 'ekip-gordu': 'Ekip karar verdi' };
function seansListe(v, h) {
  const deg = (o, id, d) => { const g = v.girdiler.find((x) => x.id === id), f = { yaklasik: o.yaklasik }; return g ? `${e(g.ad)}: ${e(nesne(d) ? ['sag', 'sol'].filter((q) => d[q] !== undefined).map((q) => `${TARAF[q]} ${yazi(f, g, d[q], q)}`).join(', ') : yazi(f, g, d, 'tek'))}` : ''; };
  return h.seanslar.length ? `<ol class="seanslar">${h.seanslar.map((o) => { const k = v.kartlar[o.kart], b = k?.bicimler.find((x) => x.id === o.bicim), l = Object.entries(o.olcumler || {}).map(([id, d]) => deg(o, id, d)).filter(Boolean); return `<li><b>${new Date(o.tarih).toLocaleDateString('tr-TR')}, ${e(o.baslik || b?.baslik || k?.baslik || o.kart)}</b>${b?.ad ? `<p>${e(b.ad)}</p>` : ''}${l.length ? `<p>${l.join('; ')}</p>` : ''}<p>Sonuç: ${e(SEANS_SONUC[o.hedefSonuc] || 'henüz yazılmadı')}</p></li>`; }).reverse().join('')}</ol>` : '';
}
// Yeni seanstan önce tek soru: sayfanın altındaki uyarının aynısı
const soruAc = (s) => s.replace(/( var)? m[ıiuü]\?.*$/, ''); // "… var mı?" sorusu gerekçe satırında düz cümle olur
const YENI_BULGU = 'yeni güçsüzlük, kırık kuşkusu, nöbet ya da ateş';
const kisa = (p) => (p?.metin || '').length <= 7;
function yanIs(v, x) { const k = metinSuz(v.kartlar[x.kart], D.s.r.h, x.bicim), b = k.bicimler.find((y) => y.id === x.bicim); return `<b>${m(b?.baslik || k.baslik)}</b>${b && b.ad !== k.baslik ? `${m(b.ad)}. ` : ''}${x.metin ? m(x.metin) : ''} ${(k.dozlar || []).filter((d) => (!d.eger || kosulTutar(d.eger, D.h, D.taraf || 'sag')) && (!d.bicimler || d.bicimler.includes(b?.id))).slice(0, 1).map((d) => [cumle(d.set) && `Set: ${cumle(d.set)}`, cumle(d.tekrar) && `Tekrar: ${cumle(d.tekrar)}`, cumle(d.siklik)].filter(Boolean).join(' ')).join('')}<details><summary class="alt">Yapılışı</summary>${['durus', 'el', 'yap'].map((a) => cumle(b?.[a])).filter(Boolean).map((q) => `<p>${q}</p>`).join('')}</details>`; }
// Tedavi ekranı: ilk bakışta iş, neden, yapılış, doz, dur ve model; gerisi açılır başlıklarda. Güvenlik uyarısı kapalı başlıkta durmaz.
const HEKIMLIK = /bugün hekim|hekime (haber|bildir)|(^|[^\p{L}])(acil|112)([^\p{L}]|$)/iu;
// Kartın ekip notundan hekime ya da acele işe bakanlar üstte durur, ötekiler açılır başlıkta
const HEKIME = /hekim|ortopedi|cerrah|doktor|acil|birkaç gün içinde|aynı gün|(^|\D)112(\D|$)/i;
// Ekibe ilet: bir satırı ötekinin içinde geçen not yazılmaz. Bugün işi durduran not üstte, bu hastanın öteki notları doz ve durun altında, hep açık.
const BUGUN = /bugün|acil|hemen|gecikmeden|aynı gün|beklemede|izni yok|gelene (kadar|dek)|değerlendirmeden sonra|başlamadan|önce[^.]*(hekim|sor)|(^|\D)112(\D|$)/i;
const sozKume = (s) => new Set((String(s).toLocaleLowerCase('tr').match(/\p{L}+|\d+/gu) || []).filter((w) => !['bu', 'bir', 've', 'de', 'da'].includes(w)));
const tekle = (l) => l.filter((x, i) => { const p = sozKume(x.metin); return p.size < 4 || !l.some((y, j) => { if (i === j) return false; const q = sozKume(y.metin); return [...p].every((w) => q.has(w)) && (q.size > p.size || j < i); }); });
const acilir = (ad, ic) => (ic ? `<details class="bolumce"><summary>${ad}</summary><div class="det">${ic}</div></details>` : '');
// Başlıktaki ? düğmesi tek başına alt satıra düşmesin
const basDuzelt = () => $$('.tedavi h1 .s').forEach((s) => { const t = s.previousSibling; if (t?.nodeType !== 3) return; const son = t.splitText(t.data.lastIndexOf(' ') + 1), w = document.createElement('span'); w.style.whiteSpace = 'nowrap'; son.before(w); w.append(son, s); });
// Model ile altındaki düğme ilk bakışta alttaki çubuğun üstünde kalır
// Bacak kası çalışan ayakta ve oturarak işlerde kadraj bacağa yaklaşır
const govdeli = (hr) => ['gf', 'gy', 'gd', 'gk', 'lp', 'bf', 'by', 'bd'].some((a) => { const l = hr.poz.map((p) => p[a] || 0); return Math.max(...l) - Math.min(...l) >= 9; }); // gövde oynuyorsa bütün beden görünür
const tedaviKadraj = (hr, k, kasVar) => hr && { ...hr, siki: true, ozet: true, ...(kasVar && !govdeli(hr) && hr.yakin === 'tum' && !hr.yat && !hr.yuz && !hr.yanyatis ? { yakin: 'bacak' } : {}) };
function sahneBoy() { const s = $('.tmodel .sahne'); if (!s) return; const ust = $('.tana').getBoundingClientRect().top + scrollY, alt = $('.tmalt').offsetHeight + $('.tplan .olc2').offsetHeight; s.style.height = Math.max(300, Math.min(620, innerHeight - ust - alt - 30, s.dataset.yatay ? s.clientWidth * 0.9 : 620)) + 'px'; }
addEventListener('resize', sahneBoy);
addEventListener('beforeprint', () => $$('.tedavi details').forEach((d) => { d.open = true; }));
const MODEL_NOT = 'Hareketin yönünü gösterir. Dereceler modelin duruşudur, hastanın hedefi değil.';
const kimlik = (v, h) => `${e(h.takma || 'Hasta')}, ${e(KONU[h.konu]?.[0] || v.ad || '')}${!h.vaka && h.seanslar.length ? `, ${h.seanslar.length} seans kayıtlı` : ''}`;
// Yeni seansta "Var" denince: tedavi açılmaz, önce hekim
function cizYeniBulgu(v, h) {
  sayfa(`<div class="tedavi tplan sonuc uyarili"><div class="tbas"><h1>Önce hekim</h1><div class="ozet"><p class="engel">Geçen seanstan bu yana ${YENI_BULGU} var.</p><p>Bugün tedaviye başlama. Bulguyu hekime bildir, hekim gördükten sonra yeni seansa başla.</p></div></div>
    <div class="tek">${acilir('Girdiğin bulgular', bulguKesit(v))}${acilir(`Seanslar, ${h.seanslar.length}`, seansListe(v, h))}</div>
    <div class="olc2"><p>${kimlik(v, h)}</p><div class="dgm"><button class="dugme bos" type="button" data-seansbas="geri">Yanlış bastım, geri dön</button><button class="dugme" type="button" data-seansbas="yok">Hekim gördü, yeni seansa başla</button></div></div></div>`, 'Önce hekim');
}
function cizTedavi(v, s) {
  const h = D.h, r = tamamla(v, s.r); if (h.vaka && !h.vaka.tahmin) return cizTahmin(v, r); if (h.yeniBulgu && !h.vaka) return cizYeniBulgu(v, h);
  D.taraf = r.taraf; const k = v.kartlar[r.sonuc] && metinSuz(v.kartlar[r.sonuc], r.h, r.bicim), son = v.sonuclar[r.sonuc], tahmin = h.vaka ? vakaSonuc(v, r) : '';
  const notHam = tekle([...(r.ekibeIlet || []), ...(k?.ekip || []).filter((p) => p.metin)]), notYaz = (x) => ((r.ekibeIlet || []).includes(x) ? `${m(kimeSure(x.metin, x.kime, x.sure))}${day(x)}` : parca(x));
  const ekip = [...new Set(notHam.map(notYaz))];
  const oteki = r.oteki?.length ? r.oteki.map((o) => { const ok = v.kartlar[o.sonuc] && metinSuz(v.kartlar[o.sonuc], o.h, o.bicim), os = v.sonuclar[o.sonuc]; return `<div class="${k ? 'notk' : 'oteki2'}" role="note"><h2>Öteki bacak, ${TARAF[o.taraf].toLocaleLowerCase('tr')}: ${m(ok?.baslik || os?.baslik || '')}</h2><p>${ok ? cumle(ok.neden) : `${o.ekMetin ? m(o.ekMetin) + ' ' : cumle([os?.neden].flat().filter((q) => q?.metin))} ${o.ekMetin && sureli(o.ekMetin) ? '' : m(kimeSure('', os?.kime, os?.sure))}`}</p></div>`; }).join('') : '';
  const sir = r.siradakiler.length ? `<section class="sir"><h2>Sıradakiler</h2><ul>${r.siradakiler.map((x) => `<li><b>${m(x.metin)}${x.taraf && r.taraflar.length > 1 ? ', ' + TARAF[x.taraf].toLocaleLowerCase('tr') : ''}</b>${m(x.neden)}${day(x)}</li>`).join('')}</ul></section>` : '', bek = r.beklerken.length ? `<section class="sir"><h2>Beklerken</h2><ul>${r.beklerken.map((x) => `<li>${yanIs(v, x)}</li>`).join('')}</ul></section>` : '';
  const kap = k || son.tur !== 'uyari' ? kapaliKesit(v, r) : '', yapmaL = (k?.yapma || son?.yapma || []).filter((p) => p.metin).map((p) => `<li>${parca(p)}</li>`).join(''), yapma = yapmaL || kap ? `${yapmaL ? `<ul>${yapmaL}</ul>` : ''}${kap}` : '', seanslar = h.vaka ? '' : acilir(`Seanslar, ${h.seanslar.length}`, seansListe(v, h));
  const uy = r.uyarilar.length ? `<section class="kirmizi"><h2>Bu hastada dikkat</h2><ul>${r.uyarilar.map((x) => `<li>${m(x)}</li>`).join('')}</ul></section>` : '', kesit = (ad, ic) => (ic ? `<section><h2>${ad}</h2>${ic}</section>` : '');
  const kay = `<div class="kaynaklar"><p><button type="button" class="alt" data-is="dayanak">${document.body.classList.contains('dayanakli') ? 'Dayanakları gizle' : 'Hangi bilgi nereden geliyor, göster'}</button></p><details><summary>Kaynaklar</summary><ul>${kaynakListe(v, k || son, r)}</ul></details>${v.kaynaklar.some((x) => /OGL|Open Government/.test(x.lisans || '')) ? '<p>NHS ve öteki İngiltere kamu kaynakları: Contains public sector information licensed under the Open Government Licence v3.0.</p>' : ''}<p>Acil durum soruları muayenede tek tek sorulmaz. ${bh1(YENI_BULGU)} gibi bir durum varsa önce hekim.</p><p>Bu içeriği henüz hiçbir fizyoterapist onaylamadı. Kurgu hasta dışında kullanılmaz.</p></div>`;
  const notlar = (r.notlar || []).map((n) => ({ n, o: v.sonuclar[n.sonuc] || v.kartlar[n.sonuc] || {} })), dz1 = (x) => (typeof x === 'string' ? m(x) : cumle([x].flat().filter((p) => p?.metin)));
  const gorus = notlar.length ? `<div class="notk gorus" role="note"><h2>Ayrıca görüş iste</h2><ul>${notlar.map(({ n, o }) => (n.sonuc === 'ortak.sonuc.ekip-karar' ? `<li><b>${m(v.dugumler[n.dugum]?.ad || 'Bir bulgu')}</b> kesin sonuç vermedi, genel plan sürdü.</li>` : n.sonuc === 'ortak.sonuc.kapsam-disi' ? '<li><b>Bu yaş kaynaklarda çalışılmamış.</b> Tedavi en yakın yaşa göre seçildi, dozu yaşa göre sen ayarla.</li>' : v.kartlar[n.sonuc] ? `<li><b>${m(o.baslik)}.</b> ${cumle(o.bicimler.at(-1).yap)} ${cumle(o.dozlar.filter((q) => !q.bicimler).flatMap((q) => [...(q.siklik || []), ...(q.sure || []), ...(q.not || [])]).filter((p) => p.dayanak === 'kaynak'))}</li>` : `<li><b>${m(o.baslik || '')}.</b> ${((q) => (q ? m(q) + '. ' : ''))(kimeSure('', o.kime, o.sure))}${o.yapma ? `Yapma: ${dz1(o.yapma)}` : ''}</li>`)).join('')}</ul></div>` : '';
  if (!k) {
    const g = (r.nedenler || []).map((id) => v.guvenlik.find((x) => x.id === id)).filter(Boolean), dz2 = (x) => (typeof x === 'string' ? `<p>${m(x)}</p>` : Array.isArray(x) ? x.filter((p) => p.metin).map((p) => `<p>${parca(p)}</p>`).join('') : ''), uyarili = son.tur === 'uyari';
    // Kararı veren ölçüm en üstte ve hekime giden notun ilk satırında, aynı cümleyle
    const veren = g.length || v.kartlar[r.nedenler?.[0]] || r.sonuc === 'ortak.sonuc.eksik-bulgu' ? [] : bolum(() => kararBulgu(v, r)), agacta = (v.guvenlikAgacta || []).filter((x) => r.nedenler?.includes(x.id)).flatMap((x) => girdilerinden({ satirlar: [x.eger] })), ekMetin = r.ekMetin || (agacta.length ? Object.values(v.dugumler).flatMap((d) => d.satirlar).find((q) => q.ekMetin && q.git === r.sonuc && girdilerinden({ satirlar: [q.eger] }).some((id) => agacta.includes(id)) && kosulTutar(q.eger, r.h, r.taraf))?.ekMetin : ''), notL = [...(veren.length && (son.kime || uyarili) ? [`${/hekim/i.test(son.kime || son.baslik) ? 'Hekime yaz' : 'Nota yaz'}: ${bolum(() => kararBulgu(v, r)).join('; ')}`] : []), ...ekip];
    const dikkat = `${uy}${yapma ? `<section class="kirmizi"><h2>Şimdilik yapma</h2>${yapma}</section>` : ''}${kesit('Ekibe ilet', [dz2(son.ekip), notL.length ? `<ul>${notL.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''].join(''))}`;
    const denendi = v.kartlar[r.nedenler?.[0]], ogren = !g.length && !r.ekMetin && r.sonuc === 'ortak.sonuc.bugun-hekim' && r.yol?.at(-1)?.satir === 'yapamiyor', isler = ogren ? [{ yap: 'Bu bulgu öğrenilmeden egzersiz ve elle tedavi yok. Yakınına, dosyaya ya da servise sor, yeniden bak, sonra "Bulguyu değiştir" ile yaz.', kime: 'Yine öğrenilemezse hekim', sure: 'bugün' }] : g.length ? g : bayrakIsleri(v, r), soylenen = [...isler.map((x) => x.yap), ekMetin].filter(Boolean).join(' '), satir = (ad, ic, sinif = '') => (ic ? `<div class="${sinif}"><dt>${ad}</dt><dd>${ic}</dd></div>` : '');
    sayfa(bolum(() => `<div class="tedavi tplan sonuc${uyarili ? ' uyarili' : ''}"><div class="tbas"><h1>${ogren ? 'Önce bu bulguyu öğren' : m(son.baslik)}</h1><dl class="ozet">${satir('Bugün yap', `${isler.map((x) => `<p>${m(x.yap)}</p>`).join('')}${ekMetin && !kapsar(isler.map((x) => x.yap).join(' ') + veren.join(' '), ekMetin) ? `<p>${m(ekMetin)}</p>` : ''}${denendi && r.sonuc === 'ortak.sonuc.ekip-karar' ? `<p>"${m(denendi.baslik)}" son güvenli biçimiyle sürer, yük artırılmaz. Ağrı varsa durur.</p>` : ogren ? '' : dz2(yeniSoz(son.bugun, soylenen))}`, 'ilk')}
      ${satir('Neden', `${veren.length ? `<p><b>${veren.join('; ')}</b></p>` : ''}${g.length ? g.map((x) => `<p>${e(soruAc(x.soru))}</p>`).join('') : dz2(yeniSoz(son.neden, ekMetin))}${r.not ? `<p>${m(r.not)}</p>` : ''}${denendi ? `<p>"${m(denendi.baslik)}" iki kez denendi, değişim olmadı. ${cumle(denendi.degismezse.map((p) => (p.metin ? { ...p, metin: p.metin.split(/(?<=\.) /).filter((c) => !/[İi]lk kez|aynı iş çıkarsa|ekiple karar/.test(c)).join(' ') } : p)))}</p>` : ''}`)}
      ${satir('Kime', isler.length ? [...new Set(isler.map((x) => `<p>${m(kimeSure('', x.kime, x.sure))}</p>`))].join('') : son.kime && !kapsar(son.baslik, son.kime) ? `<p>${m(kimeSure('', son.kime, sureli(r.ekMetin || '') ? '' : son.sure || r.sure))}</p>` : uyarili && !/112|acil|hekim|cerrah|ekib|ekip|doğum birimi|nöroloji|ortopedi/i.test(ekMetin || '') ? `<p>${r.sonuc.endsWith('.acil') ? '112 ya da hastanenin acil ekibi, hemen' : 'Hekim, hastane dışında acil servis, bugün'}</p>` : '')}</dl></div>
      ${tahmin}<div class="tuyari">${dikkat}${kesit('Beklerken yapılabilir', dz2(son.beklerken))}${bek}</div>${oteki}
      <div class="tek">${acilir('Sonra ne olacak', kesit('Sonra', dz2(son.sonra)))}${acilir('Bulgu değişseydi', kesit('Bulgu değişseydi', yaOlsaydi(v, r)))}${acilir('Girdiğin bulgular', bulguKesit(v))}${seanslar}</div>${kay}
      <div class="olc2"><p>${kimlik(v, h)}</p><div class="dgm"><a class="dugme bos" href="${yol('muayene/' + (sonAdim(v, r) || ''))}">Bulguyu değiştir</a><a class="dugme bos" href="${yol('form')}">Hasta bilgisi</a>${!h.vaka && v.kartlar[r.nedenler?.[0]] ? `<button class="dugme" type="button" data-is="ekip-gordu" data-kart="${e(r.nedenler[0])}">Ekip karar verdi, yeniden başla</button>` : h.vaka ? `<a class="dugme" href="#vaka/${h.konu}">Başka vaka</a>` : ''}</div></div></div>`), son.baslik); basDuzelt(); return;
  }
  const b = k.bicimler.find((x) => x.id === r.bicim), hd = r.h, dozlar = (k.dozlar || []).filter((d) => (!d.eger || kosulTutar(d.eger, h, r.taraf)) && (!d.bicimler || d.bicimler.includes(b.id))), doz = dozlar[0] || {};
  const hes = D.v[h.konu].hesap, yk = doz.yukHesap && hes?.yuk?.(doz.yukHesap, hd.girdiler, b.id), gr = k.kiloGerec && hes?.gerec?.(hd.girdiler), tab = k.ekTablo?.satirlar.find((x) => kosulTutar(x.eger, h, r.taraf));
  const setsiz = (d) => !['set', 'tekrar'].some((a) => (d[a] || []).some((x) => x.metin)), bosDoz = (d) => !['set', 'tekrar', 'siklik'].some((a) => (d[a] || []).some((x) => x.metin)), buyuk = (d) => bosDoz(d) ? (['sure', 'yuk'].some((a) => (d[a] || []).some((x) => x.metin)) ? '' : '<span class="uzun yok" style="font-size:1.25rem">Sayıyı sen belirle, kaynaklarda bu iş için doz yok</span>') : [['set', 'set'], ['tekrar', 'tekrar'], ['siklik', '']].map(([a, ad]) => { const p = (d[a] || []).find((x) => x.metin); if (!p) return ''; const nk = /^(\d[\d-]*)\. (.+)$/.exec(p.metin); if (nk) return `<span><span style="display:block">${e(nk[1])}</span><span class="b">${ad}. ${e(nk[2])}${day(p)}</span></span>`; return `<span><span class="${kisa(p) ? '' : 'uzun'}" style="display:block">${e(p.metin)}</span><span class="b">${ad}${day(p)}</span></span>`; }).join('');
  // "1. … 2. …" diye yazılmış adımlar alt alta gelir; numarasız cümle önceki adımın altında kalır.
  const adimli = (l) => { const b = []; for (const p of l.filter((x) => x.metin)) (/^\d\. /.test(p.metin) || !b.length ? b[b.push([]) - 1] : b.at(-1)).push(p); return b.filter((x) => /^\d\. /.test(x[0].metin)).length > 1 ? b.map((x) => `<p class="adimp">${cumle(x)}</p>`).join('') : cumle(l); };
  const satir = (ad, l) => (l?.some((p) => p.metin) ? `<dt>${ad}</dt><dd>${adimli(l)}</dd>` : ''), eksikSatir = (d) => { const y = [...(bosDoz(d) ? [] : setsiz(d) ? [['set', d.set], ['tekrar', d.tekrar]] : [['sıklık', d.siklik]]), ['yük', d.yuk], ['süre', d.sure], ['dinlenme', d.dinlenme]].filter(([, l]) => l?.length && !l.some((p) => p.metin)).map(([a]) => a); return y.length ? `<dt class="eksikdoz">Kaynakta yok</dt><dd class="yok eksikdoz">${y.join(', ')}</dd>` : ''; }, onceki = h.seanslar.at(-1), acik = onceki && !onceki.hedefSonuc;
  const olc = k.yenidenOlc.map((o) => ({ ...o, g: v.girdiler.find((x) => x.id === o.girdi) })).filter((o) => o.g), bas = latince(hes?.kartYazi?.(r.sonuc, hd.girdiler, b.id)?.baslik || '', v.konu) || b.baslik || k.baslik, bh = bas.length > 26 ? '5.3vw' : bas.length > 18 ? '6.6vw' : '8.1vw';
  const hedefAd = ((x) => (x.length <= 40 && !/yük|yürü|hız/i.test(x) ? x : ''))((k.hedefYapi || []).find((q) => q.metin)?.metin.split(/[.,;(]/)[0].trim() || '');
  const hr0 = tedaviHareketi(r.sonuc, r.bicim, r), sahneli = k.kas?.length || hr0, sozler = (b.komut || []).filter((p) => p.metin && iletisimDurum(h) !== 'yapamiyor'), ilT = TEDAVI[iletisimDurum(h)];
  const degis = (k.degismezse || []).filter((p) => p.metin), hekim = degis.filter((p) => HEKIMLIK.test(p.metin));
  const dur = cumle(k.durdur), dozAlt = (d) => `<dl class="dozsat">${satir('Yük', d.yuk)}${satir('Süre', d.sure)}${satir('Dinlenme', d.dinlenme)}${eksikSatir(d)}${d.not?.some((p) => p.metin) ? satir('Not', d.not) : ''}</dl>`;
  // Üstte birer satır: bugün işi etkileyenler. Gerisi doz ve dur kutularının altında.
  const satirda = (ad, l) => (l.length ? `<p><b>${ad}:</b> ${l.join(' · ')}</p>` : ''), madde = (ad, l) => (l.length ? `<section class="ekipnot"><h2>${ad}</h2><ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul></section>` : '');
  const ustNot = notHam.filter((x) => BUGUN.test(x.metin)), altNot = notHam.filter((x) => !BUGUN.test(x.metin) && ((r.ekibeIlet || []).includes(x) || HEKIME.test(x.metin))), kapaliNot = notHam.filter((x) => !ustNot.includes(x) && !altNot.includes(x));
  const netlestir = (r.belirsiz || []).map((x) => { const g = v.girdiler.find((y) => y.id === x.girdi), a = v.adimlar.find((y) => y.girdiler.includes(x.girdi)); return `<a href="${yol(a ? 'muayene/' + a.id : 'form')}">${m(g.ad)}</a> (${tehlikeYazi(v, x, g)}${x.hedef.endsWith('.acil') ? 'acil' : 'bugün hekim'})`; });
  const uyari = bolum(() => `${satirda('Ölçülemedi, tedaviden önce netleştir', netlestir)}${satirda('Bu hastada dikkat', r.uyarilar.map((x) => m(x)))}${satirda('Başlamadan önce sor', (k.onceSor || []).filter((p) => p.metin).map(parca))}${satirda('Ekibe ilet', ustNot.map(notYaz))}`);
  const altUyari = bolum(() => `${madde('Ekibe ilet', altNot.map(notYaz))}${madde('Bu olursa hekime', hekim.map(parca))}${gorus}`);
  sayfa(`<div class="tedavi tplan">${bolum(() => `<div class="tbas"><h1>${m(bas)}</h1><p class="neden"><b>Neden bu iş${r.taraflar.length > 1 && k.kas?.length ? `, ${TARAF[r.taraf].toLocaleLowerCase('tr')} bacak` : ''}:</b> ${r.asilIs ? 'Hasta komutu izleyemiyor. Komut istemeyen en yakın iş seçildi.' : cumle(k.neden)}</p>${bulgular(v, r)}${b.baslik ? `<p>Asıl iş "${m(k.baslik)}". ${(r.kapaliIs || []).some((x) => x.startsWith(r.sonuc + '/')) ? (r.notlar?.length ? 'Görüş beklenirken kapalı' : 'Bugün kapalı') : 'Bu hastada yapılamıyor'}, yerine bu biçim geçti.</p>` : ''}${r.asilIs ? `<p>Bulguların seçtiği iş: <b>${m(v.kartlar[r.asilIs].baslik)}</b>. Komut izlemeyi istediği için bugün verilmedi, hasta gösterileni yapmaya başlarsa yeniden denenir. Bu geçiş programın önerisidir.</p>` : ''}</div>`)}
    ${tahmin}${onceki && !h.vaka && (acik || h.yeniSeans) ? (h.yeniSeans ? karsilastir(v, onceki) : D.seansSor === h.id ? `<div class="karsila" id="seanssor" role="group" aria-label="Yeni seans öncesi soru" tabindex="-1"><b>Geçen seanstan bu yana ${YENI_BULGU} var mı?</b><div class="secim"><button type="button" data-seansbas="yok">Yok, seansa başla</button><button type="button" data-seansbas="var">Var</button></div></div>` : `<div class="karsila"><b>Bu seans kaydedildi.</b> <a class="alt" href="${yol('takip')}">Ağrıyı, evde egzersizi ve notu takibe yaz</a>. Hasta yeniden gelince "Yeni seansa başla" de. Önce yeni bir bulgu olup olmadığı, sonra bu işin ölçümleri sorulur. En son değişimi yazarsın.</div>`) : ''}${h.seanslar.length && r.h.izlem?.[r.sonuc] === 'bir-kez-degismedi' ? `<div class="karsila"><b>Bu iş geçen seferde değiştirmedi.</b> Aynı işi sürdürmeden önce dozu, yapılışı ve evde devamı denetle. Yine değişmezse ekiple karar verilir.</div>` : ''}
    ${uyari ? `<div class="tuyari">${uyari}</div>` : ''}${oteki}
    <div class="tana"><div class="tsol"><section class="yapilis">${bolum(() => `<h2>Nasıl yapılır</h2><p class="bicim">${m(b.ad)}</p><dl>${satir('Duruş', b.durus)}${satir('Elin', b.el)}${satir('Yap', b.yap)}</dl>${sozler.length ? `<p class="tirnak">${tirnak(sozler.map((p) => p.metin.replace(/\.$/, '')).join('. '))}</p>` : ''}${ilT ? `<p class="ilet"><b>İletişim:</b> ${e(ilT)}</p>` : ''}${gr ? `<p><b>Gereç:</b> ${m(gr.metin)}${day(gr)}</p>` : ''}<p><button type="button" class="dugme bos" data-is="dinle">Yapılışı dinle</button></p>${cumle(k.hile) ? `<details><summary class="alt">Neye bakacaksın</summary><p>${cumle(k.hile)}</p></details>` : ''}`)}</section>${yapma ? `<section class="yapma"><h2>Şimdilik yapma</h2>${yapma}</section>` : ''}</div>
    <div class="tdoz">${bolum(() => { const basamak = doz.basamak ? (typeof doz.basamak === 'string' ? m(doz.basamak) : cumle(doz.basamak)) : ''; return `<section class="doz"><h2>Doz${doz.ad && doz.ad !== 'Doz' ? ` <small>${e(doz.ad)}</small>` : ''}</h2><div class="rakam">${buyuk(doz)}</div>${doz.temkin && kosulTutar(doz.temkin.eger, h, r.taraf) ? `<p><b>Temkinli doz:</b> ${m(doz.temkin.metin)}</p>` : ''}<dl class="dozsat">${satir('Yük', doz.yuk)}${yk ? `<dd>${m(yk.metin)}${day(yk)}</dd>` : ''}${satir('Süre', doz.sure)}${satir('Dinlenme', doz.dinlenme)}${eksikSatir(doz)}</dl>${basamak || [doz.alisma, doz.not].some((l) => l?.some((p) => p.metin)) ? `<details><summary class="alt">Doz notu</summary><dl class="dozsat">${satir('Alıştırma dönemi', doz.alisma)}${satir('Not', doz.not)}${basamak ? `<dt>Basamak</dt><dd>${basamak}</dd>` : ''}</dl></details>` : ''}${tab ? `<p><b>${e(k.ekTablo.ad)}:</b> ${m(tab.metin)}${day(tab)}</p>` : ''}${dozlar.slice(1).map((d) => `<details><summary class="alt">Ek doz: ${e(bh1(d.ad || d.secenek || 'Öteki doz'))}</summary><div class="rakam kucukrakam">${buyuk(d)}</div>${dozAlt(d)}</details>`).join('')}</section>${dur ? `<section class="dur"><h2>Dur, şunda bırak</h2><p>${dur}</p></section>` : ''}`; })}${altUyari}</div>
    ${sahneli ? `<div class="tmodel"><div class="sahne" id="sahne"></div><div class="tmalt">${oynar(hr0) ? '<button type="button" class="dugme bos" data-is="oynat">Hareketi oynat</button>' : ''}<p class="cizim">${bolum(() => `${hedefAd ? `Hedef: ${m(hedefAd)}. ` : ''}${hr0 ? `<b>${e(hr0.ad)}</b>. ${MODEL_NOT}` : 'Bu işin canlandırması yok.'}`)}</p></div></div>` : ''}</div>
    ${bolum(() => `<div class="tek">${acilir('Takip: yeniden ölç, ne beklenir, değişmezse', `${kesit('Yeniden ölç', olc.length ? `<ul>${olc.map((o) => `<li>${m(o.g.ad)} <small>${e(o.neZaman)}</small></li>`).join('')}</ul>` : '')}${kesit('Ne beklenir', liste(k.beklenti))}${kesit('Değişmezse', liste(degis.filter((p) => !HEKIMLIK.test(p.metin))))}${kesit('Sonra', liste(k.sonra))}`)}${acilir('İlerletme ve ev programı', `${kesit('İlerletme', liste(k.ilerlet))}${kesit('Evde', liste(k.ev))}${kesit('Aynı işin başka araçları', liste(k.istasyon))}`)}${acilir('Amaç ve sıradaki işler', `${kesit('Amaç', [cumle(k.amac), cumle(k.hedefYapi)].filter(Boolean).map((q) => `<p>${q}</p>`).join(''))}${kesit('Ekip notları', liste(kapaliNot))}${sir}${bek}${kesit('Bulgu değişseydi', yaOlsaydi(v, r))}`)}${acilir('Girdiğin bulgular', bulguKesit(v))}${seanslar}</div>`)}${sahneli ? '<p class="kaynaklar atif">Model: BodyParts3D, © The Database Center for Life Science, CC BY 4.0</p>' : ''}${kay}
    <div class="olc2"><p>${kimlik(v, h)}</p><div class="dgm"><a class="dugme bos" href="${yol('muayene/' + (sonAdim(v, r) || ''))}">Muayeneye dön</a>${h.vaka ? `<a class="dugme" href="#vaka/${h.konu}">Başka vaka</a>` : acik && !h.yeniSeans ? '<button class="dugme" type="button" data-is="yeni-seans">Yeni seansa başla</button>' : '<button class="dugme" type="button" data-is="seans">Seansı kaydet</button>'}</div></div></div>`, bas);
  basDuzelt();
  if (sahneli) { sahneBoy(); const gozcu = new ResizeObserver(sahneBoy); $$('.tplan>:is(.tbas,.tuyari,.karsila,.notk,.olc2), .tmalt').forEach((x) => gozcu.observe(x)); modeldeVar(k.kas || []).then((var_) => { const q = $('#sahne'); if (!q) return; if (!var_ && !hr0) { q.parentElement.remove(); return; } D.sahne = new Sahne(q); const hr = tedaviKadraj(tedaviHareketi(r.sonuc, r.bicim, r), k, var_ && k.kas?.length); if (hr?.yat || hr?.yuz || hr?.yanyatis) { q.dataset.yatay = 1; sahneBoy(); } if (!hr?.yat && !hr?.yuz && !hr?.yanyatis && ['bacak', 'alt', 'alt90', undefined].includes(hr?.yakin)) q.dataset.kirp = 1; if (hr) { D.oynat = (z) => oynatHareket(D.sahne, hr, k.kas || [], modelYani(r.h, r.taraf), z); return D.oynat(); } return D.sahne.goster({ siki: true, yon: 'yan', b: 0, d: 0, k: 0, odak: k.kas, taraf: r.taraf, yakin: k.kas.every((x) => /gastro|soleus|tibialis|fibularis|digitorum|hallucis/.test(x)) ? 'alt' : undefined }); }).catch((x) => { console.error(x); duyur('Üç boyutlu model açılamadı', 5000); }); }
}
// Oynarken düğmenin yazısı değişir. zorla: kullanıcı bastıysa hareketi azalt ayarı açık olsa da oynar.
const izle = (sahne) => { sahne.durum = (x) => { const b = $('[data-is=oynat]'); if (b) { b.dataset.ad ||= b.textContent; b.textContent = x && !$('#sahne.aci-acik') ? 'Oynuyor…' : b.dataset.ad; } }; };
// Muayene adımını oynatır, bitince hastanın ölçtüğü pozda durur
const oynatAdim = (sahne, a, zorla) => { izle(sahne); const o = sahneAyar(a), hr = muayeneHareketi(a, o, o.etiket.length + o.cizgi.length > 0 || !['b', 'd', 'k', 'y'].some((x) => typeof a.sahne[x] === 'string'), D.h.konu); return hr ? sahne.oynat({ ...o, etiket: [] , sabit: o.cizgi.filter((x) => x.kesik) }, hr.poz, { yazi: hr.yazisiz ? null : eklemYazi, dongu: !!hr.dongu, tur: hr.dongu ? 3 : 2, zorla, bitince: () => sahne.goster(sahneAyar(a)) }) : sahne.goster(o); };
// Tarafı olmayan konularda (baş dönmesi, skolyoz) modelin yanı hastanın bulgusundan gelir. Yan belirsizse hareket sağ yana göre oynar.
const modelYani = (h, taraf) => { const x = h?.girdiler?.['vestibuler.turetilen.yan'] ?? h?.girdiler?.['skolyoz.girdi.egri-tipi'], q = typeof x === 'object' && x ? x.deger : x; return /^sol/.test(q || '') ? 'sol' : taraf; };
const oynatHareket = (sahne, { poz, dongu, ad, altta, ...gorunum }, kas, yan, zorla, ek) => { izle(sahne); const taraf = altta ? (yan === 'sol' ? 'sag' : 'sol') : yan; // altta: hasta etkilenen yanının üstüne yatar
  return sahne.oynat({ ...gorunum, odak: kas || [], taraf, etiket: [], cizgi: [] }, poz, { yazi: eklemYazi, dongu: !!dongu, tur: dongu ? 4 : 3, zorla, ...ek }); };
// "Balgam: kanlı ise bugün hekim". Hangi yanıtın tehlike olduğu düğümün satırından okunur.
const tehlikeYazi = (v, x, g) => { const l = [], gez = (k) => { if (k.hepsi || k.biri) return (k.hepsi || k.biri).forEach(gez); if (k.girdi !== g.id) return; if (k.deger) l.push(...k.deger.map((d) => g.secenekAd?.[d] || d)); else if (k.enaz != null) l.push(`${k.enaz} ve üstü`); else if (k.encok != null) l.push(`${k.encok} ve altı`); }; for (const r of v.dugumler[x.dugum].satirlar) if (r.git === x.hedef) gez(r.eger); const t = [...new Set(l)].map(bh1).join(' ya da '); return t ? `"${m(t)}" ise ` : 'varsa '; };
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
  return `<div class="karsila" id="karsila"><b>${new Date(o.tarih).toLocaleDateString('tr-TR')} seansından bu yana ne değişti?</b>${l.length ? `<table><tr><th>Ölçüm</th><th>O gün</th><th>Şimdi</th></tr>${l.map((x) => `<tr><td>${e(x.g.ad)}</td><td>${e(t(x, o.olcumler[x.girdi], o.yaklasik))}</td><td>${e(t(x, D.h.girdiler[x.girdi], D.h.yaklasik))}</td></tr>`).join('')}</table>` : '<p>Bu işin ölçümü o gün yapılmamış.</p>'}<div class="secim">${[['degisti', 'Değişti'], ['degismedi', 'Değişmedi'], ['kotulesti', 'Kötüleşti']].map(([d, a]) => `<button type="button" data-seansSonuc="${d}" aria-pressed="${o.hedefSonuc === d}">${a}</button>`).join('')}</div>${o.hedefSonuc ? '<p class="secildi">Yazıldı. Bugünkü işi yaptırınca aşağıdaki "Seansı kaydet" düğmesine bas.</p>' : ''}<p class="eksikseans" role="alert"></p></div>`;
}

// ---------- takip ----------
const SEANS_TARIH = (o) => new Date(o.tarih).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
const YAN_AD = { sag: 'Sağ', sol: 'Sol', tek: '' };
// Küçük çizgi grafiği. Yatay eksen seans sırasıdır: aynı gün iki seans üst üste binmesin.
function grafik(baslik, cizgiler, seanslar, { hedef, enaz, encok, yazi: yaz2 = String } = {}) {
  const x = [...cizgiler.flatMap((c) => c.nokta.map((n) => n.x)), ...(typeof hedef === 'number' ? [hedef] : [])];
  let a = enaz ?? Math.min(...x), u = encok ?? Math.max(...x); if (a === u) { a -= 1; u += 1; }
  const G = 640, Y = 170, sol = 40, ust = 24, alt = 30, n = Math.max(seanslar.length - 1, 1), px = (i) => (seanslar.length > 1 ? sol + (i * (G - 2 * sol)) / n : G / 2), py = (d) => ust + (1 - (d - a) / (u - a)) * (Y - ust - alt), sik = Math.ceil(seanslar.length / 8);
  const cizgi = cizgiler.map((c, k) => `<g class="c${c.yan === 'sol' ? 2 : 1}">${c.nokta.length > 1 ? `<polyline points="${c.nokta.map((q) => `${px(q.i)},${py(q.x)}`).join(' ')}"/>` : ''}${c.nokta.map((q) => `<circle cx="${px(q.i)}" cy="${py(q.x)}" r="5"${q.yaklasik ? ' class="yak"' : ''}/><text x="${px(q.i)}" y="${py(q.x) + (k ? 20 : -11)}">${e(q.yaklasik ? '≈' : '')}${e(yaz2(q.x))}</text>`).join('')}</g>`).join('');
  return `<figure class="grafik"><figcaption>${e(baslik)}${cizgiler.length > 1 ? ' <small><i class="c1"></i>Sağ <i class="c2"></i>Sol</small>' : cizgiler[0]?.yan in YAN_AD && YAN_AD[cizgiler[0].yan] ? ` <small>${YAN_AD[cizgiler[0].yan]}</small>` : ''}</figcaption><svg viewBox="0 0 ${G} ${Y}" role="img" aria-label="${e(baslik)}: ${e(cizgiler.map((c) => `${YAN_AD[c.yan]} ${c.nokta.map((q) => `${SEANS_TARIH(seanslar[q.i])} ${yaz2(q.x)}`).join(', ')}`).join('. '))}">${typeof hedef === 'number' ? `<line class="hedefc" x1="0" x2="${G}" y1="${py(hedef)}" y2="${py(hedef)}"/><text class="hedefy" x="${G}" y="${py(hedef) - 5}">hedef ${e(yaz2(hedef))}</text>` : ''}${cizgi}${seanslar.map((o, i) => (i % sik ? '' : `<text class="eks" x="${px(i)}" y="${Y - 6}">${e(SEANS_TARIH(o))}</text>`)).join('')}</svg></figure>`;
}
function cizTakip(v) {
  const h = D.h, l = olcumSeansi(h), q = h.hedef || {}, sec = olcumler(v, h, D.s.ekran === 'tedavi' ? D.s.r.sonuc : null), ser = seriler(v, h), d = hedefDurum(v, h), agri = agriSerisi(h), u = uyarilar(h);
  const birim = (g) => (x) => deger(g, x), hg = sec.find((g) => g.id === q.girdi);
  const durumYazi = !l.length ? '' : !hg || !Number.isFinite(q.deger) ? '' : !d.yanlar.length ? '<p>Bu ölçüm henüz seanslarda kaydedilmedi.</p>' : `<p class="thedef">${d.yanlar.map((y) => `${y.yan === 'tek' ? 'Son ölçüm' : YAN_AD[y.yan] + ': son ölçüm'} <b>${e(deger(hg, y.son))}</b>, hedef ${e(deger(hg, q.deger))}${y.ulasti ? '. Hedefe ulaşıldı' : ''}`).join('<br>')}</p>`;
  const hedef = `<section class="hedef"><h2>Hedef</h2><div class="halan"><label>Ne olsun<input type="text" data-hedef="metin" maxlength="120" value="${e(q.metin || '')}" placeholder="Örnek: okula topuğunu basarak yürüsün"></label><label>Hangi ölçüm<select data-hedef="girdi"><option value="">Seçilmedi</option>${sec.map((g) => `<option value="${e(g.id)}"${g.id === q.girdi ? ' selected' : ''}>${e(g.ad)}</option>`).join('')}</select></label><label>Hedef değer<input type="number" step="any" data-hedef="deger" value="${q.deger ?? ''}"${hg ? ` min="${hg.enaz}" max="${hg.encok}"` : ''}></label><label>Kaç haftada<input type="number" min="1" max="104" data-hedef="hafta" value="${q.hafta ?? ''}"></label></div>${d.hafta ? `<p>${d.hafta.toplam} haftalık sürenin ${d.hafta.gecen}. haftası.${d.hafta.gecen > d.hafta.toplam ? ' Süre doldu: hedefi yeniden değerlendir.' : ''}</p>` : ''}${durumYazi}</section>`;
  const karar = u.length ? `<section class="kararsatiri" role="status"><h2>Dikkat</h2><ul>${u.map((x) => `<li>${e(x)}</li>`).join('')}</ul></section>` : '';
  const grafikler = [...(agri.length ? [grafik('Ağrı (0-10)', [{ yan: 'tek', nokta: agri }], l, { enaz: 0, encok: 10 })] : []), ...ser.map((s) => grafik(s.g.ad, s.cizgiler, l, { hedef: s.g.id === q.girdi && Number.isFinite(q.deger) ? q.deger : undefined, yazi: birim(s.g) }))];
  const kayit = l.map((o, i) => { const g = o.gunluk || {}, k = v.kartlar[o.kart], tarih = new Date(o.tarih).toLocaleDateString('tr-TR');
    return `<li data-seansno="${h.seanslar.indexOf(o)}"><h3>${i + 1}. seans, ${tarih}</h3><p>${e(o.baslik || k?.baslik || '')}${o.hedefSonuc ? `. Sonuç: <b>${e(SEANS_SONUC[o.hedefSonuc])}</b>` : ''}</p><div class="salan"><span class="et" id="agri${i}">Ağrı</span><div class="secim agri" role="group" aria-labelledby="agri${i}">${Array.from({ length: 11 }, (_, n) => `<button type="button" data-agri="${n}" aria-pressed="${g.agri === n}">${n}</button>`).join('')}</div><span class="et" id="ev${i}">Evde egzersiz</span><div class="secim" role="group" aria-labelledby="ev${i}">${[['yapti', 'Yaptı'], ['kismen', 'Kısmen'], ['yapmadi', 'Yapmadı']].map(([x, a]) => `<button type="button" data-ev="${x}" aria-pressed="${g.ev === x}">${a}</button>`).join('')}</div><label class="et" for="not${i}">Not</label><textarea id="not${i}" data-seansnot rows="2" maxlength="600" placeholder="Bugün ne gözledin">${e(g.not || '')}</textarea></div></li>`; }).reverse().join('');
  sayfa(`<div class="iki ek takip"><div class="sol"><h1>Takip</h1><p>${kimlik(v, h)}</p><p><a class="dugme bos" href="${yol('tedavi')}">Tedaviye dön</a></p></div><div class="sag">${karar}${hedef}${l.length ? `${grafikler.length ? `<section><h2>Değişim</h2>${grafikler.join('')}${ser.some((s) => s.cizgiler.some((c) => c.nokta.some((n) => n.yaklasik))) ? '<p class="yok">≈ işaretli değer ölçülmedi, görünüşten seçildi.</p>' : ''}</section>` : ''}<section><h2>Seans kayıtları</h2><ol class="kayit">${kayit}</ol></section>` : '<section><h2>Henüz seans yok</h2><p>Tedavi ekranında "Seansı kaydet" deyince seanslar ve grafikler burada görünür.</p></section>'}</div></div>`, 'Takip');
}
// Takip alanları: hedef ya da bir seansın günlüğü
function takipYaz(el, sonDeger) {
  const h = D.h, no = el.closest('[data-seansno]')?.dataset.seansno;
  if (el.dataset.hedef) { const k = el.dataset.hedef, q = (h.hedef ??= { tarih: new Date().toISOString() }); const x = k === 'deger' || k === 'hafta' ? (el.value === '' || !Number.isFinite(Number(el.value)) ? undefined : Number(el.value)) : el.value; if (x === undefined || x === '') delete q[k]; else q[k] = x; if (k === 'girdi') delete q.deger; }
  else if (no !== undefined) (h.seanslar[no].gunluk ??= {})[el.dataset.agri !== undefined ? 'agri' : el.dataset.ev ? 'ev' : 'not'] = sonDeger;
  kaydet();
}
// Yeniden çizince kaydırma ve klavye odağı yerinde kalır
function takipTazele(secici) { const y = scrollY; cizTakip(D.v[D.h.konu].v); scrollTo(0, y); if (secici) $(secici)?.focus({ preventScroll: true }); }

// ---------- sınav vakaları ----------
const SINAV = {};
const sinavOku = async (ad) => (SINAV[ad] ??= await fetch(depo.adres(`kaynak/sinav/${ad}.json`)).then((r) => (r.ok ? r.json() : Promise.reject(new Error('Sınav dosyası okunamadı')))));
async function cizSinav(id) {
  const ist = location.hash, gruplar = await sinavOku('sorular'); if (location.hash !== ist) return;
  const hepsi = gruplar.flatMap((g) => g.sorular.map((q) => ({ ...q, grup: g }))), no = hepsi.findIndex((q) => q.id === id), q = hepsi[no];
  if (!q) return sayfa(`<div class="iki ek sinavv"><div class="sol"><h1>Sınav vakaları</h1><p>${hepsi.length} soru. Vakayı aç, önce kendin anlat, sonra başlıkları tek tek açıp karşılaştır.</p><p>Cevaplar taslaktır, fizyoterapist onayı yok. Ders notundan da doğrula.</p><p><button type="button" class="dugme" data-rastgele="">Rastgele vaka sor</button></p></div><div class="sag">${gruplar.map((g) => `<section><h2>${e(g.ad)}</h2><ul class="slist">${g.sorular.map((s) => `<li><a href="#sinav/${s.id}">${e(s.soru)}</a></li>`).join('')}</ul></section>`).join('')}</div></div>`, 'Sınav vakaları');
  const c = (await sinavOku(q.grup.id))[q.id]; if (location.hash !== ist) return;
  const l = (x) => `<ul>${(x || []).map((t) => `<li>${e(t)}</li>`).join('')}</ul>`, bol = (ad, ic) => (ic ? `<details class="sbol"><summary>${ad}</summary>${ic}</details>` : '');
  sayfa(`<div class="iki ek sinavv"><div class="sol"><p>${e(q.grup.ad)}, ${no + 1}/${hepsi.length}</p><h1>${e(c?.baslik || 'Cevap henüz yok')}</h1><p class="ssoru">${e(q.soru)}</p><div class="son"><button type="button" class="dugme" data-rastgele="${q.id}">Başka vaka sor</button><button type="button" class="dugme bos" data-is="sinav-ac">Hepsini aç</button><a class="dugme bos" href="#sinav">Liste</a></div></div><div class="sag">${c ? [
    bol('Vakaya giriş: nasıl anlatırım', `<p>${e(c.giris)}</p>`), bol('Dikkat: atlama', l(c.dikkat)),
    bol('Değerlendirme', `<dl>${c.degerlendirme.map((d) => `<dt>${e(d.ad)}</dt><dd>${e(d.bak)}</dd>`).join('')}</dl>`), bol('Problem listesi', l(c.problemler)),
    bol('Hedefler', `<h3>Kısa dönem</h3>${l(c.hedefler?.kisa)}<h3>Uzun dönem</h3>${l(c.hedefler?.uzun)}`), bol('Tedavi', c.tedavi.map((t) => `<h3>${e(t.ad)}</h3>${l(t.nasil)}`).join('')),
    bol('Hoca şunu da sorabilir', c.sorar.map((s) => `<details class="ssoran"><summary>${e(s.s)}</summary><p>${e(s.c)}</p></details>`).join('')),
    bol('Kaynaklar', c.kaynak?.length ? `<ul>${c.kaynak.filter((k) => /^https?:/.test(k.url || '')).map((k) => `<li><a href="${e(k.url)}" target="_blank" rel="noopener">${e(k.ad)}</a></li>`).join('')}</ul>` : ''),
  ].join('') : '<p>Bu sorunun cevabı henüz yazılmadı.</p>'}</div></div>`, c?.baslik || 'Sınav vakası');
}
// Düğmenin yazısı elle açılıp kapatılan başlıkları da izler ('toggle' kabarcıklanmaz, yakalama evresi)
addEventListener('toggle', () => { const d = document.querySelector('[data-is=sinav-ac]'); if (d) d.textContent = $$('.sbol').some((q) => !q.open) ? 'Hepsini aç' : 'Hepsini kapat'; }, true);
// Yazdırırken kapalı başlıklar boş kalmasın
addEventListener('beforeprint', () => { for (const q of $$('.sbol,.ssoran')) q.open = true; });

// ---------- vaka ----------
async function cizVaka(konu) {
  const k = konu && D.konular.some((x) => x.id === konu) ? konu : D.konular.some((x) => x.id === 'cp') ? 'cp' : D.konular[0].id, ist = location.hash, { v, hesap } = await konuYukle(k); if (location.hash !== ist) return; D.vakaKonu = k; // yüklenirken başka ekrana geçildiyse çizme
  const l = vakaListesi(v, hesap, (D.v[k].say ??= {})), { ortak, kartlar } = kartMetinleri(v, l, (id) => latince(yetiBaslik(id), k));
  const grup = konuGrup(), secici = `<label class="eksec">Hastalık<select id="vakakonu">${GRUPLAR.filter((g) => grup[g]).map((g) => `<optgroup label="${g}">${grup[g].map((x) => `<option value="${x}" ${x === k ? 'selected' : ''}>${KONU[x][0]}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
  sayfa(`<div class="iki ek"><div class="sol"><h1>Vaka pratiği</h1><p>Kurgu hasta. Önce planını seçersin, sonra "böyle olsaydı ne yapardın" sorulur.</p>${secici}<p><button class="alt" type="button" data-not="${k}">${KONU[k][0]} çalışma notu</button></p></div><div class="sag"><h2>Bir vaka seç</h2>${ortak.length ? `<p class="ortak">Hepsinde aynı: ${e(ortak.join(' · '))}</p>` : ''}<div class="vakalar">${l.map((i, n) => { const q = kartlar[n]; return `<button type="button" data-vaka="${i}"><small>Vaka ${n + 1}</small><b>${[q.yas, ...q.bulgu].filter(Boolean).map((t) => `<span>${e(t)}</span>`).join('')}</b>${q.ek.map((t) => `<span class="vf">${e(t)}</span>`).join('')}</button>`; }).join('')}</div></div></div>`, 'Vaka pratiği');
}
function vakaAc(i) {
  const k = D.vakaKonu, v = D.v[k].v, g = hastaYap(v, v.testler[i]), h = yeniHasta(k, crypto.randomUUID(), 'Vaka'); h.taraf = g.hastaTaraf || 'sag'; if (tarafGirdi(v)) h.girdiler[tarafGirdi(v).id] = g.girdiler[tarafGirdi(v).id] ?? h.taraf; h.tanilar = g.tanilar || [k]; h.izlem = g.izlem; h.vaka = { gizli: g }; h.akis = true;
  for (const x of v.girdiler) if (v.form.includes(x.id) || x.ekDurum) { const d = g.girdiler[x.id]; if (durum(d) !== 'bakilmadi') yaz(h, x, h.taraf, d); else if (x.ekDurum) h.girdiler[x.id] = 'yok'; }
  D.h = D.bellek = h; D.taraf = h.taraf; kaydet(); location.hash = `#h/${h.id}`;
}
function vakaOlc(v) {
  const h = D.h, g = h.vaka.gizli; if (D.yetiler?.length && location.hash.endsWith('/yeti')) for (const id of D.yetiler) h.yetiler[id] = g.yetiler[id] ?? 'var';
  else for (const id of [...D.a.girdiler, ...(D.a.ek || [])]) { const q = v.girdiler.find((x) => x.id === id), d = g.girdiler[id]; if (q && durum(d) !== 'bakilmadi') yaz(h, q, D.taraf, nesne(d) ? d[D.taraf] : d); }
}
// ---------- vaka pratiği: ne yapardın, böyle olsaydı ne yapardın ----------
async function cizPratik(k, i) {
  const ist = location.hash; let veri; try { veri = await konuYukle(k); } catch { return location.replace('#vaka'); } if (location.hash !== ist) return;
  const { v, hesap } = veri; if (!v.testler[i]) return location.replace('#vaka/' + k); D.vakaKonu = k;
  if (!(D.pr && D.pr.k === k && D.pr.i === i)) { // geri/ileri ile dönünce ve sayfa yenilenince kaldığı sorudan sürer
    const once = sekme.al('pratik'), ayni = once?.k === k && once.i === i, l = sorular(v, hesap, i); for (const s of l) tamamla(v, s.r);
    D.pr = { k, i, v, n: ayni ? Math.min(once.n, l.length) : 0, yanit: ayni ? once.yanit : [], a: anlat(v, i), l };
  }
  if (!D.pr.l.length) return location.replace('#vaka/' + k); cizSoru();
}
const prAd = (v, id) => v.girdiler.find((g) => g.id === id), yetiDurum = (x) => (nesne(x) ? ['sag', 'sol'].map((t) => `${TARAF[t].toLocaleLowerCase('tr')} ${yetiDurum(x[t])}`).join(', ') : { yok: 'yok', destekle: 'kısmen', var: 'var' }[x] || 'bilinmiyor');
function prDegisen(v, s) {
  if (s.tur === 'belirleyen') return '<b>Kararı belirleyen bulgu</b>';
  if (s.tur === 'bulgu') { const g = prAd(v, s.id); return `<b>${e(bulguAd(g))}</b><span><s>${e(bulguDeger(g, s.eski))}</s> ${e(bulguDeger(g, s.yeni))}</span>`; }
  if (s.tur === 'yeti') return `<b>${e(yetiAd(s.id)[0])}</b><span><s>var</s> yok</span>`;
  if (s.tur === 'iletisim') return `<b>İletişim</b><span>${e(s.hasta)}</span>`;
  if (s.tur === 'guvenlik') return `<b>Aile ya da hasta "evet" dedi</b><span>${e(v.guvenlik.find((g) => g.id === s.id).soru)}</span>`;
}
// Yanıtın nedeni ve yapılışı, o hastanın kendi hâliyle
function prNeden(v, s) {
  if (s.tur === 'iletisim') return `<p>${e(s.neden)}</p><p>${e(TEDAVI[s.id])}</p>`;
  if (s.tur === 'belirleyen') { const g = prAd(v, s.dogru), f = s.olurdu; return `<p><b>${e(bulguAd(g))}</b>, bu hastada: ${e(bulguDeger(g, f.eski))}. ${e(bulguDeger(g, f.yeni))} olsaydı ilk tedavi değişirdi: <b>${e(adi(v, f.r.sonuc))}</b>.</p>`; }
  const r = s.r; D.s = { r }; D.h = { ...s.h, konu: D.pr.k, vaka: {}, taraf: s.h.hastaTaraf || 'sag' }; D.taraf = r.taraf;
  const k = v.kartlar[r.sonuc] && metinSuz(v.kartlar[r.sonuc], r.h, r.bicim), o = v.sonuclar[r.sonuc], g0 = (r.nedenler || []).map((id) => v.guvenlik.find((x) => x.id === id)).filter(Boolean), g = g0.length || k ? g0 : bayrakIsleri(v, r);
  const eski = s.tur === 'bulgu' && s.r.sonuc === D.pr.a.r.sonuc ? '<p>Bu bulgu değişse de ilk iş değişmiyor. Kararı başka bulgular veriyor.</p>' : '';
  const son = !k ? g.map((x) => `<p>${m(kimeSure(x.yap, x.kime, x.sure))}</p>`).join('') + (g.length ? '' : (!o?.neden && o?.bugun ? `<p>${typeof o.bugun === 'string' ? m(o.bugun) : cumle(o.bugun)}</p>` : typeof o?.neden === 'string' ? `<p>${m(o.neden)}</p>` : `<p>${cumle([o?.neden].flat().filter(Boolean))}</p>`)) + (r.ekMetin ? `<p>${m(r.ekMetin)}</p>` : '') + (!g.length && o?.kime ? `<p>${m(kimeSure('', o.kime, o.sure))}</p>` : '') : `<p>${cumle(k.neden)}</p>`;
  return bolum(() => `${eski}${s.tur === 'yeti' && r.sonuc === D.pr.a.r.sonuc ? `<p>İş aynı kalıyor, yapılışı hastanın yapabildiğine göre değişiyor.</p>` : son}${k ? `${bulgular(v, r)}<div class="prnasil">${yanIs(v, { kart: r.sonuc, bicim: r.bicim })}</div>` : ''}`);
}
// Vaka pratiğinin 3B sahnesi: kararı veren ölçüm nasıl yapılır, bu hastada kaç derece. Yanıttan sonra yapılacak işin hareketi. Ölçüm seçimi js/vaka-sahne.js içinde.
function prHasta(v, s) { // ortak sahne işlevleri hastayı D.h içinden okur
  const h = s.h, t = h.hastaTaraf || 'sag', ham = structuredClone(h.ham || {}), al = (id) => { const x = h.girdiler[id]; return nesne(x) ? x[t] : x; }, r2 = al('ortak.girdi.ayak-bilegi-yukari-diz-duz'), f = al('cp.girdi.baldir-germe-farki'); if (typeof r2 === 'number' && typeof f === 'number') ham['r1-1'] = r2 - f;
  const gd = { ...h.girdiler }; for (const g of v.girdiler) if (ikiYanli(g) && gd[g.id] !== undefined && !nesne(gd[g.id])) gd[g.id] = { sag: gd[g.id], sol: gd[g.id] };
  D.h = { ...h, girdiler: gd, ham, konu: D.pr.k, vaka: {}, taraf: t }; D.taraf = t; D.secili = null;
}
const prHareketli = (v) => (a) => { if (adimHareketi(v.konu, a.id)) return true; if (a.sahne.yok) return false; const o = sahneAyar(a); return !!muayeneHareketi(a, o, true, v.konu) && (o.etiket.length || o.cizgi.length || !['b', 'd', 'k', 'y'].some((x) => typeof a.sahne[x] === 'string')); };
// Üst beden kadrajı oynayan modelin bacaklarını keser: vaka ekranında bütün beden görünür. Boyun yakın çekimi yalnız ayakta ve oturarak kalır.
const prKadraj = (o) => (!o.bolge && ['ust', 'govde', 'kol'].includes(o.yakin) || (!o.bolge && o.yakin === 'boyun' && (o.yat || o.yuz || o.yanyatis)) ? { ...o, yakin: 'tum', siki: true } : o);
function prSahneSecici(v, s, y) {
  prHasta(v, s); D.pr.adim = vakaAdimlari(v, s, D.pr.a, prHareketli(v)); D.pr.hr = y && v.kartlar[s.r.sonuc] ? tedaviHareketi(s.r.sonuc, s.r.bicim, s.r) : null;
  const l = [...(D.pr.hr ? [['t', 'Yapılacak iş']] : []), ...D.pr.adim.map((a, i) => [i, a.ad])]; if (!l.length) l.push([0, KONU[D.pr.k][0]]);
  return l.length > 1 ? `<label class="prsec">3B gösterim<select id="prsahnesec">${l.map(([d, ad]) => `<option value="${d}">${e(ad)}</option>`).join('')}</select></label>` : `<p class="prsec">3B gösterim<b>${e(l[0][1])}</b></p>`;
}
function prSahneAc(v) {
  const x = D.sahne = new Sahne($('#sahne')), goster = x.goster.bind(x), oynat = x.oynat.bind(x); x.goster = (o) => goster(prKadraj(o)); x.oynat = (o, ...k) => oynat(prKadraj(o), ...k);
  return prSahneSec(v, D.pr.hr ? 't' : 0);
}
async function prSahneSec(v, n) {
  const s = D.pr.l[D.pr.n], a = n === 't' ? null : D.pr.adim[n], sahne = D.sahne, sec = $('#prsahnesec'); if (sec) sec.value = String(n); prHasta(v, s);
  const tedavi = n === 't', mh = a && adimHareketi(v.konu, a.id), oynayan = a && !mh && prHareketli(v)(a), hr = tedavi ? D.pr.hr : mh;
  $('#prnasil2').innerHTML = `${hr ? (oynar(hr) ? OYNAT : '') : oynayan && adimOynar(v.konu, a) ? OYNAT : ''}${tedavi ? `<p><b>${e(hr.ad)}</b>. ${MODEL_NOT}</p>` : a ? `<details><summary class="alt">Nasıl ölçülür</summary><p>${m(a.nasil)}</p>${a.komut ? `<p><b>Hastaya de:</b> "${e(a.komut)}"</p>` : ''}</details>` : '<p>Bu kararda modelde gösterilecek bir ölçüm yok.</p>'}`;
  D.oynat = (z) => (hr ? oynatHareket(sahne, hr, tedavi ? v.kartlar[s.r.sonuc].kas : [], modelYani(s.r.h, s.r.taraf), z, mh && !a.sahne.yok ? { yazi: null, bitince: () => sahne.goster(sahneAyar(a)) } : {}) : oynayan ? oynatAdim(sahne, a, z) : sahne.goster({ bolge: 1, ...BOLGE_GORUNUM[adimBolge(v.konu, a?.id, s.h)], taraf: D.taraf, etiket: [], cizgi: [] }));
  return D.oynat().catch((x) => { console.error(x); duyur('Üç boyutlu model açılamadı', 5000); });
}
const OYNAT = '<button type="button" class="dugme bos kucuk" data-is="oynat">Hareketi oynat</button>';
// Bir seçenek: planın adı, altında hedef, uygulama ve doz. Yanıttan sonra yanlış şıkta bu satırların yerine gerekçesi yazar.
// İki yazı baştan aynı yere dizilir, biri gizli durur: yanıt verilince kutunun boyu değişmez.
function prSecenek(v, s, x, y) {
  const g = (s.gerekce ??= gerekceler(v, D.v[D.pr.k].hesap, s, D.pr.a.r.sonuc)), dogru = x.id === s.dogru, b = x.girdi && prAd(v, x.girdi), uzun = Object.values(g).map((q) => q.metin).sort((p, q) => q.length - p.length)[0] || '';
  const satir = [...(b ? [['Bu hastada', bulguDeger(b, s.h.girdiler[x.girdi])]] : []), ...(x.satir || [])].map(([ad, t]) => `<span class="pl">${ad ? `<i>${ad}</i>` : ''}${e(t)}</span>`).join('');
  return `<button type="button" data-prs="${e(x.id)}" ${y ? 'disabled' : ''} class="${y ? (dogru ? 'prdogru' : x.id === y ? 'prsecilen' : 'proteki') : ''}"><span class="prad"><b>${e(x.ad)}</b><small>${!y ? '' : dogru ? 'Doğru yanıt' : x.id === y ? 'Senin yanıtın' : ''}</small></span><span class="prkat${b ? ' istif' : ''}"><span${y && !dogru && !b ? ' class="prgizli"' : ''}>${satir}</span><span class="prneder${y && !dogru ? '' : ' prgizli'}">${e(dogru ? uzun : g[x.id]?.metin || '')}</span></span></button>`;
}
function cizSoru(tazele) { // tazele: yanıt verildi, yalnız orta sütun değişir, model açık kalır
  if (!tazele) { D.sahne?.kapat(); D.sahne = null; } // önceki sorunun sahnesi kapanmazsa 3B bağlamları birikiyor, eski animasyon hata veriyor
  const { v, k, i, l, n, yanit, a } = D.pr, s = l[n]; D.gorulen = new Set(); sekme.koy('pratik', { k, i, n, yanit }); $('#kim').textContent = KONU[k][0];
  if (!s) {
    const d = l.filter((x, q) => yanit[q] === x.dogru).length;
    return sayfa(`<div class="iki ek"><div class="sol"><h1>${d} / ${l.length}</h1><p>${l.length} soruda ${d} doğru.</p><div class="son"><a class="dugme" href="#vaka/${k}">Başka vaka seç</a><button class="alt" type="button" data-vakamuayene="${i}">Bu hastayı kendin muayene et</button><button class="alt" type="button" data-not="${k}">Çalışma notu</button></div></div><div class="sag"><h2>Bu hastada ne değişti, ne yapıldı</h2><ul class="prozet">${l.map((x, q) => `<li class="${yanit[q] === x.dogru ? '' : 'yanlis'}"><div class="prd">${x.tur === 'ilk' ? '<b>Hastanın ilk hâli</b>' : prDegisen(v, x)}</div><div><b>${e(x.secenekler.find((y) => y.id === x.dogru).ad)}</b>${yanit[q] === x.dogru ? '' : `<p>Sen: ${e(x.secenekler.find((y) => y.id === yanit[q])?.ad)}</p>`}</div></li>`).join('')}</ul></div></div>`, 'Vaka bitti');
  }
  // Tek bulgu değişince ondan hesaplanan değer de değişir, sorulmasına gerek kalmayan bulgu listeden çıkar.
  const y = yanit[n], sat = (id) => { const g = prAd(v, id), eski = a.h.girdiler[id], yeni = s.h.girdiler[id], dg = s.tur === 'bulgu' && (s.id === id || (!nesne(yeni) && yeni !== eski)); return `<li${dg ? ' class="deg"' : ''}><span>${e(id === 'ortak.girdi.yas' ? 'Yaş' : bulguAd(g))}</span><b>${dg ? `<s>${e(bulguDeger(g, eski))}</s> ${e(bulguDeger(g, yeni))}` : e(id === 'ortak.girdi.yas' ? eski : bulguDeger(g, eski))}</b></li>`; };
  const sorulur = (id) => { const g = prAd(v, id); return id === s.id || !g.sorKosul || kosulTutar(g.sorKosul, s.r.h, s.h.hastaTaraf || 'sag'); }, acikta = a.acikta.filter(sorulur), kapali = a.kapali.filter((id) => id !== s.id && sorulur(id)), ek = s.tur === 'bulgu' && !acikta.includes(s.id) ? sat(s.id) : '';
  // Okuma sırası: hasta, soru, 3B gösterim
  const hasta = `<div class="sol"><h1>Hasta</h1><p><a class="alt" href="#vaka/${k}">Vaka listesine dön</a></p><ul class="prhasta">${ek}${acikta.map(sat).join('')}${a.yeti.map((id) => `<li><span>${e(yetiAd(id)[0])}</span><b>${yetiDurum(s.h.yetiler[id])}</b></li>`).join('')}${a.evet.length ? `<li><span>Uyarı bulgusu</span><b>${e(a.evet.map((g) => g.soru).join(' '))} Evet</b></li>` : ''}</ul>${kapali.length ? `<details><summary class="alt">Yok, normal ya da başlamadı, ${kapali.length}</summary><ul class="prhasta">${kapali.map(sat).join('')}</ul></details>` : ''}</div>`;
  const secici = prSahneSecici(v, s, y);
  const orta = `<div class="prust"><p class="prsay">Soru ${n + 1} / ${l.length}</p><b role="status">${y ? (y === s.dogru ? 'Doğru' : 'Yanlış') : ''}</b><button class="dugme${y ? '' : ' prgizli'}" type="button" data-is="pr-ileri">${n + 1 < l.length ? 'Sonraki soru' : 'Bitir'}</button></div>${s.tur === 'ilk' ? '<h2 class="prsoru">Bu hastada ilk tedavi planın hangisi?</h2>' : s.tur === 'belirleyen' ? `<h2 class="prsoru">Bu tedaviyi hangi bulgu seçtirdi?</h2><p class="pralt">İlk tedavi: ${e(adi(v, s.r.sonuc))}</p>` : `<div class="prdeg"><p>Aynı hasta, tek fark:</p>${prDegisen(v, s)}</div><h2 class="prsoru">${s.tur === 'iletisim' ? e(s.soru) : s.bicimSor ? `${e(adi(v, a.r.sonuc))}: hangi uygulama?` : 'Böyle olsaydı planın ne olurdu?'}</h2>`}
    <div class="tahmin plan">${s.secenekler.map((x) => prSecenek(v, s, x, y)).join('')}</div>
    <div id="prsonuc">${y ? prNeden(v, s) : ''}</div>`;
  if (tazele && D.sahne) { $('.pratik>.sag').innerHTML = orta; $('.prsec').outerHTML = secici; return prSahneSec(v, D.pr.hr ? 't' : 0); }
  sayfa(`<div class="iki pratik ek">${hasta}<div class="sag">${orta}</div><div class="prsahne">${secici}<div class="sahne" id="sahne"></div><div class="prnasil2" id="prnasil2" aria-live="polite"></div></div></div>`, 'Vaka pratiği'); prSahneAc(v);
}

// ---------- ders notu ----------
function cizNotlar() {
  const grup = {}; for (const [id, ad, g] of LISTE) (grup[g] ??= []).push([id, ad]); for (const g of Object.values(grup)) g.sort((a, b) => a[1].localeCompare(b[1], 'tr'));
  sayfa(`<div class="iki ek"><div class="sol"><h1>Notlar</h1><p>Bir not seç. Açılan notu PDF olarak indirebilir ya da yazdırabilirsin.</p><p>Satır sonundaki sayı kaynağı gösterir, sayısız satır genel bilgi ya da programın önerisidir.</p></div><div class="sag notliste">${Object.entries(grup).map(([g, l]) => `<h2>${g}</h2><ul>${l.map(([id, ad]) => `<li class="g-${GR[g]}"><button type="button" data-not="${id}">${sema(id)}<span>${e(ad)}</span></button></li>`).join('')}</ul>`).join('')}</div></div>`, 'Notlar');
}
const GR = { 'Kas ve iskelet': 'kas', 'Sinir sistemi': 'sinir', Çocuk: 'cocuk', 'Ameliyat ve kırık': 'kirik', Solunum: 'solunum', 'Yaşlı sağlığı': 'yasli' };
async function notAc(k) {
  const [, ad, grup] = LISTE.find((x) => x[0] === k), v = D.konular.some((x) => x.id === k) ? (await konuYukle(k)).v : null, l = notYap(v, await notOku(k)), soru = await fetch(depo.adres(`kaynak/sorular/${k}.json`)).then((r) => (r.ok ? r.json() : [])).catch(() => []); await document.fonts?.ready; $('#dersnotu')?.remove();
  const p = document.createElement('dialog'); p.id = 'dersnotu'; p.tabIndex = -1; p.setAttribute('aria-label', `${ad} notu`);
  p.innerHTML = `<style>@page{size:A4;margin:0}</style><div class="notust"><b>${e(ad)}</b><span></span>${soru.length ? `<button class="alt" type="button" data-is="not-sorular">${soru.length} soru</button>` : ''}<button class="alt" type="button" data-is="not-yazdir">Yazdır</button><a class="dugme" href="notlar/${k}.pdf" download="${e(ad)} notu.pdf">PDF indir</a><button class="dugme bos" type="button" data-is="not-kapat">Kapat</button></div><div class="kagitlar"></div>`; document.body.append(p); p.addEventListener('close', () => { p.remove(); if (history.state?.not) history.back(); }); p.showModal(); p.focus(); /* odak pencerede: ilk düğmenin çevresinde çerçeve çıkmaz, Tab düğmelere gider */
  if (!history.state?.not) history.pushState({ not: k }, ''); // geri tuşu notu kapatır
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
  $$('.no', p).forEach((x, i) => { x.textContent = `${i + 1} / ${sayfaNo}`; }); if (soru.length) yer.insertAdjacentHTML('beforeend', sinavYap(ad, grup, soru)); yer.scrollTop = 0; p.scrollTop = 0;
}
// Notun sonundaki sorular. Ekranda ipucu ve cevap tıklayınca açılır; baskıda sorular önce, cevaplar ayrı sayfada.
const sinavYap = (ad, grup, l) => `<section class="sinav g-${GR[grup]}"><h2>Kendini sına <small>${e(ad)}</small></h2><ol>${l.map((q, i) => `<li><p>${e(q.s)}</p><div class="sdugme"><button type="button" class="ipbtn" data-ac="ip${i}" aria-expanded="false" aria-label="${i + 1}. soru için ipucu">?</button><button type="button" class="alt" data-ac="cv${i}" aria-expanded="false">Cevap</button></div><p class="ipucu" id="ip${i}" hidden>${e(q.ipucu)}</p><p class="cevap" id="cv${i}" hidden>${e(q.c)}</p></li>`).join('')}</ol><div class="anahtar"><h2>Cevaplar</h2><ol>${l.map((q) => `<li>${e(q.c)}</li>`).join('')}</ol></div><p class="suyari">Taslak. Fizyoterapist onayı yok.</p></section>`;
const ad2 = (v, id) => v.kartlar[id]?.baslik || v.sonuclar[id]?.baslik || id;
function cizTahmin(v, r) {
  const { secenekler } = ilkPlan(v, D.v[D.h.konu].hesap, { ...D.h, hastaTaraf: r.taraf }, r, D.h.id);
  sayfa(`<div class="iki"><div class="sol"><h1>İlk iş ne?</h1><p>Muayene bitti. Ağaca bakmadan önce kararını ver.</p><div class="son"><a class="dugme bos" href="${yol('muayene/' + sonAdim(v, r))}">Bulgulara dön</a></div></div><div class="sag"><h2>Bu hastada ilk tedavi planın hangisi?</h2><div class="tahmin plan">${secenekler.map((x) => `<button type="button" data-tahmin="${e(x.id)}"><b>${e(x.ad)}</b>${(x.satir || []).map(([a, t]) => `<span class="pl">${a ? `<i>${a}</i>` : ''}${e(t)}</span>`).join('')}</button>`).join('')}</div></div></div>`, 'İlk iş ne?');
}
function vakaSonuc(v, r) { const t = D.h.vaka.tahmin; return `<div class="karsila"><b>${t === r.sonuc ? 'Doğru plan.' : `Senin planın: ${e(ad2(v, t))}. Doğru plan: ${e(ad2(v, r.sonuc))}.`}</b><p>Ağacın yolu: ${r.yol.map((y) => v.dugumler[y.dugum]).filter((d) => d.satirlar.length > 1).slice(-4).map((d) => e(d.ad)).join(', ') || 'güvenlik sorusu'}.</p></div>`; }

// ---------- kayıtlar ----------
async function cizKayit() {
  const ist = location.hash; await gonder(); const l = await depo.liste(), nerde = await Promise.all(l.map(kayitDurum)); if (location.hash !== ist) return;
  sayfa(`<div class="iki ek"><div class="sol"><h1>Kayıtlı hastalar</h1><p>Kayıtlar yalnız bu ${depo.yerel ? 'bilgisayarda' : 'tarayıcıda'} durur. Gerçek hasta bilgisi yazma.</p></div><div class="sag">${l.length ? `<table class="kayitlar"><tr><th>Takma ad</th><th>Hastalık</th><th>Durum</th><th>Seans</th><th>Son değişiklik</th><th></th></tr>${l.map((h, i) => `<tr><td><b>${e(h.takma || 'Adsız')}</b></td><td>${e(KONU[h.konu]?.[0] || h.konu)}</td><td>${nerde[i]}</td><td>${h.seans ? `<button type="button" class="alt" data-seanslar="${e(h.id)}" aria-label="${e(h.takma || 'Adsız')}, ${h.seans} seansı göster" aria-expanded="false">${h.seans} seans</button>` : 'Yok'}</td><td>${new Date(h.degisme).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })}</td><td class="kis"><a class="dugme kucuk" href="#h/${e(h.id)}">Aç</a> ${h.seans ? `<a class="alt" href="#h/${e(h.id)}/takip">Takip</a> ` : ''}<a class="alt" href="#h/${e(h.id)}/form">Düzenle</a> <button type="button" class="alt" data-sil="${e(h.id)}" data-ad="${e(h.takma || 'Adsız')}">Sil</button></td></tr>`).join('')}</table>` : '<h2>Kayıt yok</h2><p>Bir hastalık seçip hasta oluşturunca burada durur.</p><p style="margin-top:1em"><a class="dugme" href="#giris">Hastalık seç</a></p>'}</div></div>`, 'Kayıtlı hastalar');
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
const tazele = () => { const { v } = D.v[D.h.konu], s = sira(v, D.h); D.s = s; if (location.hash.endsWith('/yeti')) { const y = $('.olcum').scrollTop; cizYeti(v, s); $('.olcum').scrollTop = y; } else cizMuayene(v, s, D.a.id, true); };
const ekranAdi = () => location.hash.split('/')[2];

document.addEventListener('click', (o) => {
  const x = (s) => o.target.closest(s); let d;
  if ((d = x('.s'))) { const t = d.dataset.terim, v = D.h && D.v[D.h.konu]?.v; return kutuAc(d, `<b>${e(bh1(t))}</b>${e(terimler(v)[t]?.[0] || '')}`); }
  if ((d = x('.day'))) { const q = JSON.parse(d.dataset.day), v = D.v[D.h.konu].v; return kutuAc(d, q.d === 'kaynak' ? `<b>Kaynak${q.z ? ', doğrulanmadı' : ''}</b>${q.k.map((id) => v.kaynaklar.find((y) => y.id === id)).filter(Boolean).map((k) => `${e(k.kunye)}, ${e(k.yil)}.${/^https?:/.test(k.baglanti || '') ? ` <a href="${e(k.baglanti)}" target="_blank" rel="noopener">Aç</a>` : ''}`).join('<br>') || 'Künyesi eksik.'}` : `<b>${DAY[q.d][0].toLocaleUpperCase('tr') + DAY[q.d].slice(1)}</b>${q.d === 'bizim' ? 'Kaynakta bu haliyle yazmıyor. Bizim önerimiz, fizyoterapist onayı bekliyor.' : 'Yaygın mesleki bilgi. Belirli bir kaynağa bağlanmadı, fizyoterapist onayı bekliyor.'}`); }
  if (!x('#kutu')) kutuKapat();
  if ((d = x('[data-bul]'))) { const [a, ...b] = d.dataset.bul.split(':'); if (a === 'bas') D.bul = {}; else D.bul[a] = b.join(':'); return cizBul(); }
  if ((d = x('[data-vaka]'))) { D.pr = null; sekme.koy('pratik', null); return git(`#vaka/${D.vakaKonu}/${d.dataset.vaka}`); }
  if ((d = x('[data-vakamuayene]'))) return vakaAc(Number(d.dataset.vakamuayene));
  if ((d = x('[data-prs]'))) { const P = D.pr; P.yanit[P.n] = d.dataset.prs; cizSoru(true); return $('[data-is=pr-ileri]').focus({ preventScroll: true }); }
  if (x('[data-is=pr-ileri]')) { D.pr.n++; cizSoru(); scrollTo(0, 0); return; }
  if ((d = x('[data-not]'))) return notAc(d.dataset.not);
  if (x('[data-is=not-kapat]')) return $('#dersnotu').close();
  if (x('[data-is=not-yazdir]')) return print();
  if (x('[data-is=not-sorular]')) return $('#dersnotu .sinav').scrollIntoView({ block: 'start' });
  if ((d = x('[data-ac]'))) { const h = document.getElementById(d.dataset.ac); h.hidden = !h.hidden; d.setAttribute('aria-expanded', String(!h.hidden)); return; }
  if ((d = x('[data-rastgele]'))) return sinavOku('sorular').then((g) => { const l = g.flatMap((z) => z.sorular.map((q) => q.id)).filter((q) => q !== d.dataset.rastgele); git('#sinav/' + l[Math.floor(Math.random() * l.length)]); });
  if ((d = x('[data-is=sinav-ac]'))) { const l = $$('.sbol'), ac = l.some((q) => !q.open); for (const q of l) q.open = ac; d.textContent = ac ? 'Hepsini kapat' : 'Hepsini aç'; return; }
  if ((d = x('[data-tahmin]'))) { D.h.vaka.tahmin = d.dataset.tahmin; kaydet(); return ciz(); }
  if ((d = x('[data-sil]'))) { if (confirm(`"${d.dataset.ad}" kaydı listeden kalksın mı?${depo.yerel ? ' Dosyası kayitlar/silinen klasörüne taşınır.' : ''}`)) depo.sil(d.dataset.sil).then(() => { if (D.bellek?.id === d.dataset.sil) D.bellek = null; ciz(); }); return; }
  if ((d = x('[data-seanslar]'))) return depo.getir(d.dataset.seanslar).then(async (h) => { const { v } = await konuYukle(h.konu); if (d.isConnected) kutuAc(d, `<b>${e(h.takma || 'Adsız')}, seanslar</b>${seansListe(v, h)}`); }).catch(() => duyur('Seanslar okunamadı', 4000));
  if (!D.h) return; const h = D.h, { v } = D.v[h.konu], ek = ekranAdi();
  if ((d = x('[data-git]'))) { D.secili = null; return git(yol(d.dataset.git)); }
  if ((d = x('[data-agri],[data-ev]'))) { const no = d.closest('[data-seansno]').dataset.seansno, ad = d.dataset.agri !== undefined ? 'agri' : 'ev', v2 = d.getAttribute('aria-pressed') === 'true' ? undefined : ad === 'agri' ? Number(d.dataset.agri) : d.dataset.ev; takipYaz(d, v2); return takipTazele(`[data-seansno="${no}"] [data-${ad}="${d.dataset[ad]}"]`); }
  if ((d = x('[data-taraf]'))) { D.taraf = d.dataset.taraf; return tazele(); }
  if ((d = x('.gir [data-aralik]'))) { const q = araliklar(gBul(d))[Number(d.dataset.aralik)]; girdiYaz(d, q.temsil, true); return tazele(); }
  if ((d = x('[data-ek]'))) { const id = d.dataset.ek, y = h.girdiler[id] === 'var'; h.girdiler[id] = y ? 'yok' : 'var'; d.setAttribute('aria-pressed', !y); if ($('.hform')) formDurum(v); return kaydet(); }
  if ((d = x('[data-yeti] [data-deger]'))) { const l = d.closest('[data-yeti]'), id = l.dataset.yeti, y = d.dataset.deger; if (l.dataset.yan) h.yetiler[id] = { ...(nesne(h.yetiler[id]) ? h.yetiler[id] : {}), [l.dataset.yan]: y }; else h.yetiler[id] = y; kaydet(); const yan = l.dataset.yan; tazele(); $$(`[data-yeti="${CSS.escape(id)}"]`).filter((q) => q.dataset.yan === yan).forEach((q) => $('[aria-pressed=true]', q)?.focus({ preventScroll: true })); return; }
  if ((d = x('[data-seansbas]'))) { D.seansSor = null; const y = d.dataset.seansbas; if (y === 'yok') { delete h.yeniBulgu; yeniSeans(v, D.v[h.konu].hesap, h); return devam(); } if (y === 'var') h.yeniBulgu = true; else delete h.yeniBulgu; kaydet(); scrollTo(0, 0); return ciz(); }
  if ((d = x('[data-seansSonuc]'))) { h.seanslar.at(-1).hedefSonuc = d.dataset.seanssonuc; h.seanslar.at(-1).kapanis = new Date().toISOString(); kaydet(); const y = scrollY; ciz().then(() => { scrollTo(0, y); $('#karsila [aria-pressed=true]')?.focus({ preventScroll: true }); }); return; }
  if ((d = x('.gir [data-sayi]'))) { girdiYaz(d, Number(d.dataset.sayi)); return tazele(); }
  if ((d = x('.gir [data-ad]'))) { const i = $('input[type=number]', d.closest('.adet')), k = gBul(d), a = Number(k.adim) || 1, y = i.value === '' ? (k.enaz <= 0 && k.encok >= 0 ? 0 : k.enaz) : Number(i.value) + a * Number(d.dataset.ad); girdiYaz(d, Math.max(k.enaz, Math.min(k.encok, Number(y.toFixed(4))))); tazele(); return; }
  if ((d = x('.gir [data-durum]'))) { const q = d.getAttribute('aria-pressed') === 'true'; girdiYaz(d, q ? undefined : d.dataset.durum === 'yapamiyor' ? { durum: 'yapamiyor', neden: '' } : { durum: 'bilinmiyor' }); tazele(); if (!q) $(`[data-g="${CSS.escape(D.secili)}"] .neden`)?.focus(); return; }
  if ((d = x('.gir [data-deger]'))) { girdiYaz(d, d.dataset.deger); return tazele(); }
  if (ek === 'form' && (d = x('[data-g] [data-deger]'))) { const l = d.closest('[data-g]'), id = l.dataset.g; if (id === 'taraf') { tarafYaz(v, h, d.dataset.deger); D.taraf = null; } else if (id === 'iletisim') iletisimYaz(h, d.dataset.deger); else h.girdiler[id] = d.dataset.deger; hamHesapla(v, D.v[h.konu].hesap, h); kaydet(); if (l.tagName !== 'LI') return formYenile(v, id); $$('[data-deger]', l).forEach((q) => q.setAttribute('aria-pressed', q === d)); return l.classList.toggle('evet', d.dataset.deger === 'var'); }
  if (ek === 'form' && (d = x('[data-g] [data-durum]'))) { const id = d.closest('[data-g]').dataset.g; if (d.getAttribute('aria-pressed') === 'true') delete h.girdiler[id]; else h.girdiler[id] = { durum: 'bilinmiyor' }; kaydet(); return formYenile(v, id); }
  if (!(d = x('[data-is]'))) return;
  const is = d.dataset.is;
  if (is === 'oynat') D.oynat?.(true);
  else if (is === 'form-bitti' || is === 'sekme-form') {
    formTazele(v);
    const eksik = [...(h.taraf ? [] : ['taraf']), ...formBos(v, h).filter((id) => id !== 'taraf')], sirali = $$('.hform .alan[data-g]').map((q) => q.dataset.g), bos = eksik.sort((a, b) => sirali.indexOf(a) - sirali.indexOf(b)); // ekrandaki sıraya göre ilk boş soru
    for (const g of v.girdiler) if (g.ekDurum && durum(h.girdiler[g.id]) === 'bakilmadi') h.girdiler[g.id] = 'yok';
    if (!h.takma.trim()) { $('#eksik').textContent = 'Takma ad yaz.'; return $('#takma').focus(); }
    if (bos.length) { $('#eksik').textContent = `${bos.length} soru boş. İlkine götürdüm.`; formDurum(v); const q = $(`[data-g="${CSS.escape(bos[0])}"]`); q.scrollIntoView({ block: 'center' }); return $('input,button', q).focus({ preventScroll: true }); }
    devam();
  } else if (is === 'ilerle') {
    if ($('.olcum .hata:not([hidden])')) return $('.olcum .hata:not([hidden])').closest('.gir').querySelector('input').focus();
    const hamlar = (D.v[h.konu].hesap?.HAM || []).filter((z) => z.adim === D.a?.id).map((z) => z.id), ters = location.hash.includes('/muayene') ? terslikler(D.v[h.konu].hesap, h, D.taraf).find((z) => z.ham.some((i) => hamlar.includes(i)) && !['bilinmiyor', 'yapamiyor'].includes(durum(oku(h, v.girdiler.find((g) => g.id === z.sonuc), D.taraf)))) : null;
    if (ters) return ilerleUyari(ters.metin, $(`[data-out="${CSS.escape(ters.sonuc)}"]`)?.closest('.gir') || undefined);
    const once = location.hash, s = sira(v, h); if (is === 'ilerle' && s.ekran === 'muayene' && once === yol('muayene/' + s.adim)) { const kal = s.adim === 'yeti' ? D.yetiler.reduce((n, id) => n + yetiBosSay(v, h, id), 0) : (s.girdiler || []).filter((id) => D.a.girdiler.includes(id)).length || 1; const gec = s.taraf !== D.taraf; if (gec) { D.taraf = s.taraf; D.secili = null; } tazele();
      return ilerleUyari(gec ? `Şimdi ${TARAF[s.taraf].toLocaleLowerCase('tr')} taraf` : s.not ? 'Ölçüm bölümündeki notu oku' : s.adim === 'yeti' ? `${bosKutular().length || kal} soru boş. Var ya da Yok seç` : `${bosKutular().length || kal} soru boş. Ölçülemiyorsa "Ölçemedim" seç`, s.not && !gec ? $('.olcum .notk[role=alert]') : bosSoru(s.adim === 'yeti' ? D.yetiler.filter((id) => yetiBos(v, h, id)) : s.girdiler)); }
    if (D.a && location.hash.includes('/muayene')) { (h.gecilen ??= {})[`${D.a.id}/${D.taraf}`] = true; kaydet(); }
    devam();
  } else if (is === 'tumu') { D.tumu = true; tazele(); }
  else if (is === 'dayanak') { document.body.classList.toggle('dayanakli'); d.textContent = document.body.classList.contains('dayanakli') ? 'Dayanakları gizle' : 'Hangi bilgi nereden geliyor, göster'; }
  else if (is === 'vaka-olc') { vakaOlc(v); tazele(); }
  else if (is === 'yeti-hepsi') { for (const id of D.yetiler) if (!HEPSI_DISI.test(id) && yetiBos(v, h, id)) { const y = h.yetiler[id], yn = yetiYanlari(v, h, id); h.yetiler[id] = yn ? Object.fromEntries(yn.map((t) => [t, (nesne(y) ? y[t] : y) || 'var'])) : 'var'; } kaydet(); tazele(); (bosSoru() ? $('button', bosSoru()) : $('.alt2 [data-is=ilerle]'))?.focus({ preventScroll: true }); }
  else if (is === 'dinle') dinle();
  else if (is === 'seans' && h.yeniSeans && !h.seanslar.at(-1)?.hedefSonuc && $('#karsila')) { $('.eksikseans').textContent = 'Seansı kaydetmek için önce Değişti, Değişmedi ya da Kötüleşti seç.'; $('#karsila').scrollIntoView({ block: 'center' }); $('#karsila [data-seanssonuc]').focus({ preventScroll: true }); }
  else if (is === 'seans') { const r = D.s.r, k = v.kartlar[r.sonuc]; delete h.yeniSeans; delete h.yineleOlc; h.seanslar.push({ tarih: new Date().toISOString(), kart: r.sonuc, bicim: r.bicim, baslik: latince(D.v[v.konu]?.hesap?.kartYazi?.(r.sonuc, r.h.girdiler, r.bicim)?.baslik || '', v.konu) || undefined, taraf: r.taraf, yaklasik: structuredClone(h.yaklasik || {}), olcumler: Object.fromEntries(k.yenidenOlc.filter((q) => h.girdiler[q.girdi] !== undefined).map((q) => [q.girdi, structuredClone(h.girdiler[q.girdi])])) }); kaydet(); ciz(); }
  else if (is === 'yeni-seans') { D.seansSor = h.id; ciz().then(() => { const q = $('#seanssor'); q?.scrollIntoView({ block: 'center' }); q?.focus({ preventScroll: true }); }); }
  else if (is === 'ekip-gordu') { h.seanslar.push({ tarih: new Date().toISOString(), kart: d.dataset.kart, hedefSonuc: 'ekip-gordu', olcumler: {} }); h.guvenlik = {}; devam(); }
});
// Tarayıcı ses listesini geç doldurur, ilk basışta boş gelebilir.
// Yapılışı satır satır okur; okunan satır belli olur, düğme durdurmaya döner
function dinle() {
  const l = $$('.yapilis dt, .yapilis dd, .yapilis .tirnak').filter((q) => q.offsetParent), blok = [];
  const metin = (q) => { const c = q.cloneNode(true); c.querySelectorAll('.s,.day').forEach((z) => z.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
  for (let i = 0; i < l.length; i++) { const es = l[i].tagName === 'DT' && l[i + 1]?.tagName === 'DD' ? l[++i] : null, t = es ? `${metin(l[i - 1])}.\n${metin(es)}` : `${l[i].matches('.tirnak') ? 'Hastaya söyle.\n' : ''}${metin(l[i])}`; if (metin(l[i])) blok.push([es || l[i], t]); }
  seslendir(blok.map((q) => q[1]), (d, n) => {
    const oku = d === 'okuyor' || d === 'dosya-hata';
    for (const q of $$('.okunuyor')) q.classList.remove('okunuyor');
    if (oku) blok[n]?.[0].classList.add('okunuyor');
    for (const q of $$('[data-is=dinle]')) { q.textContent = oku ? 'Okumayı durdur' : 'Yapılışı dinle'; q.setAttribute('aria-pressed', oku); }
    if (d === 'dosya-hata') duyur('Ses dosyası yüklenemedi. Bu bölümü tarayıcının sesi okuyor.', 6000);
    if (d === 'ses-yok') duyur('Bu bölümün sesi yok, bu bilgisayarda Türkçe ses de yüklü değil. Sistem ayarlarından Türkçe ses ekle.', 6000);
    if (d === 'baslamadi') duyur('Ses başlamadı. Tarayıcının sesi kapalı olabilir, yeniden dene.', 6000);
  });
}
const formYenile = (v, id) => { const y = scrollY; cizForm(v); scrollTo(0, y); ($(`[data-g="${CSS.escape(id)}"] [aria-pressed=true]`) || $(`[data-g="${CSS.escape(id)}"] button`))?.focus({ preventScroll: true }); };
const gBul = (d) => { const k = d.closest('[data-g]'), { v, hesap } = D.v[D.h.konu]; return k.dataset.ham ? hesap.HAM.find((q) => q.id === k.dataset.g) : v.girdiler.find((q) => q.id === k.dataset.g); };
document.addEventListener('input', (o) => {
  const i = o.target;
  if (i.id === 'ara') { const q = sade(i.value); let n = 0; $$('.liste a').forEach((a) => { const u = sade(a.dataset.ad).includes(q) || sade(a.dataset.es || '').includes(q); a.classList.toggle('dis', !u); n += u; }); $('#arasay').textContent = n ? `${n} hastalık` : 'Listede yok'; return; }
  if (!D.h) return; if (i.dataset.hedef) return takipYaz(i); if (i.dataset.seansnot !== undefined) return takipYaz(i, i.value.slice(0, 600)); if (i.id === 'takma') { D.h.takma = i.value.slice(0, 40); if ($('.hform')) formDurum(D.v[D.h.konu].v); return kaydet(); }
  $('.alt2 .uyari')?.remove();
  if (i.dataset.isadi) { (D.h.isAdlari ??= {})[i.dataset.isadi] = i.value.slice(0, 60); return kaydet(); }
  if (i.type === 'date' && i.closest('[data-tarih]')) return tarihYaz(i);
  if (i.classList.contains('neden')) { girdiYaz(i, { durum: 'yapamiyor', neden: i.value }); return; }
  const k = i.closest('[data-g]'); if (!k || i.type !== 'number') return; const g = gBul(i), r = i.validity.badInput ? { hata: 'Sayı yaz' } : sayiOku(g, i.value), ht = $('.hata', k); ht.hidden = !r.hata; ht.textContent = r.hata || ''; girdiYaz(i, r.deger); const tf = $('#tuhaf'); if (tf) { tf.innerHTML = tuhafMetin(D.h); tf.hidden = !tf.innerHTML; } else if (k.dataset.ham && !r.hata) { const y = tuhafSayi(D.h).at(-1); if (y && /yil/.test(k.dataset.g)) duyur(y, 5000); }
  $('.yak', k)?.remove(); $$('[data-aralik]', k).forEach((q, n) => { const a = araliklar(g)?.[n]; q.setAttribute('aria-pressed', !!(a && r.deger >= a.enaz && r.deger <= a.encok)); }); // kutu, kart ve model aynı açıyı gösterir
  const b = bant(g, r.deger), ad = $('.bantad', k); if (ad) { ad.textContent = b?.ad || ''; $$('.bant i', k).forEach((q, n) => q.classList.toggle('var', g.bantlar[n] === b)); }
  if (ekranAdi() === 'muayene') { ciktiYaz(); if (D.sahne) D.sahne.goster(sahneAyar(D.a)); }
  if ($('.hform')) { formDurum(D.v[D.h.konu].v); $('#eksik').textContent = ''; }
});
// Kutudan çıkınca sütun tazelenir. Fare düğmesi basılıyken tazelenmez, yoksa basılan düğme değişir ve tık kaybolur.
let basili = false;
addEventListener('pointerdown', () => { basili = true; }, true);
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { basili = false; }, true);
const kutuda = () => ['number', 'date'].includes(document.activeElement?.type);
function sonraTazele() {
  if (basili) return addEventListener('pointerup', () => setTimeout(sonraTazele, 0), { once: true });
  if (D.h && $('.hform')) return formTazele(D.v[D.h.konu].v);
  if (D.h && ekranAdi() === 'muayene' && !kutuda() && $('.gir') && !$('.olcum .uyari')) tazele();
}
document.addEventListener('change', (o) => { if (D.h && o.target.type === 'number' && ($('.hform') || (ekranAdi() === 'muayene' && !$('.olcum .hata:not([hidden])')))) setTimeout(sonraTazele, 0); });
document.addEventListener('focusout', (o) => { if (D.h && o.target.type === 'date' && ekranAdi() === 'muayene') setTimeout(sonraTazele, 0); });
// Hedef değişince grafik ve durum satırı yenilenir; tıklanan düğme kaybolmasın diye bir tık sonra
document.addEventListener('change', (o) => { const k = o.target.dataset?.hedef; if (D.h && k && ekranAdi() === 'takip') setTimeout(() => takipTazele(document.activeElement?.dataset?.hedef ? `[data-hedef="${document.activeElement.dataset.hedef}"]` : null), 0); });
document.addEventListener('focusin', (o) => { const k = o.target.closest?.('.gir'); if (k && k.dataset.g !== D.secili && ekranAdi() === 'muayene') { D.secili = k.dataset.g; $$('.gir').forEach((q) => q.classList.toggle('etkin', q === k)); if (D.sahne && !D.a.sahne.yok) D.sahne.goster(sahneAyar(D.a)); } });
document.addEventListener('keydown', (o) => { if (o.key === 'Escape') { const k = $('#kutu'); if (k) { const g = k.geri; kutuKapat(); g?.focus(); } } if (o.key === 'Enter' && o.target.type === 'number' && ekranAdi() === 'muayene') $('[data-is=ilerle]')?.click(); });
document.addEventListener('change', (o) => { const t = o.target; if (t.id === 'vakakonu') git('#vaka/' + t.value); else if (t.id === 'prsahnesec') prSahneSec(D.pr.v, t.value === 't' ? 't' : Number(t.value)); });
// Aramada tek sonuç kaldıysa Enter onu açar
document.addEventListener('keydown', (o) => { if (o.key === 'Enter' && o.target.id === 'ara') { const l = $$('.liste a:not(.dis)'); if (l.length === 1) l[0].click(); } });
addEventListener('popstate', () => $('#dersnotu')?.close());
addEventListener('hashchange', ciz);
depo.konular().then((l) => { D.konular = l; return ciz(); }).catch(() => { ana.innerHTML = '<div class="iki"><div class="sol"><h1>Program kapalı</h1><p>"Fizyo Karar" dosyasına çift tıkla, sonra sayfayı yenile.</p></div><div class="sag"></div></div>'; });
