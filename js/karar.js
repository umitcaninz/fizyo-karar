// Karar motoru, ağaç biçimi 2. Kurallar docs/DEVIR.md bölüm 5-10. Eski motor (js/motor.js) ayrıdır.
// Tarayıcıda ve node'da aynı dosya çalışır; dosya okumaz, saat okumaz.

import EK from './konu-ek.mjs?v=f3c2591a0a';
const SINIF = ['acil', 'bugun', 'beklet', 'bildir'];
const SONUC = { acil: 'ortak.sonuc.acil', bugun: 'ortak.sonuc.bugun-hekim', beklet: 'ortak.sonuc.beklet' };
const EKSIK = 'ortak.sonuc.eksik-bulgu', EKIP = 'ortak.sonuc.ekip-karar';
const TEHLIKE = [SONUC.acil, SONUC.bugun];
const DUZEY = ['yok', 'destekle', 'var'];
export const durum = (d) => (d === undefined || d === null ? 'bakilmadi' : typeof d === 'object' && 'durum' in d ? d.durum : 'deger');
const tek = (a) => [...new Set(a)];

// Sonuç: true, false ya da { bakilmadi: [], yapamiyor: [] } (karar verilemedi). h: bütün hasta.
export function kosul(k, h) {
  if ('hepsi' in k || 'biri' in k) {
    const biri = 'biri' in k, r = (k.hepsi || k.biri).map((a) => kosul(a, h));
    if (r.includes(biri)) return biri;
    const b = r.filter((x) => typeof x === 'object');
    return b.length ? { bakilmadi: b.flatMap((x) => x.bakilmadi), yapamiyor: b.flatMap((x) => x.yapamiyor) } : !biri;
  }
  if ('degil' in k) { const r = kosul(k.degil, h); return typeof r === 'object' ? r : !r; }
  if ('tani' in k) return (h.tanilar || []).some((t) => k.tani.includes(t));
  const alan = ['girdi', 'guvenlik', 'yeti'].find((a) => a in k);
  if (alan) {
    let d = (alan === 'girdi' ? h.girdiler : alan === 'yeti' ? h.yetiler : h.guvenlik)[k[alan]];
    if (alan === 'yeti' && d && typeof d === 'object' && !('durum' in d)) d = d[yan(k.taraf, h)[0]];
    const s = durum(d);
    if ('durum' in k) return k.durum.includes(s);
    if (s === 'bakilmadi') return { bakilmadi: [k[alan]], yapamiyor: [] };
    if (s !== 'deger') return { bakilmadi: [], yapamiyor: [k[alan]] };
    if ('deger' in k) return k.deger.includes(d);
    if ('enaz' in k || 'encok' in k) return (k.enaz == null || d >= k.enaz) && (k.encok == null || d <= k.encok);
  }
  if (Object.keys(k).length === 0) return true;
  throw new Error('Tanınmayan koşul: ' + JSON.stringify(k));
}

export function yan(t, h) {
  const oteki = h.hastaTaraf === 'sag' ? 'sol' : 'sag';
  return { hasta: [h.hastaTaraf], karsi: [oteki], sag: ['sag'], sol: ['sol'], iki: ['sag', 'sol'] }[t || 'iki'];
}

// true: karşılanıyor, false: karşılanmıyor, null: bakılmadı.
export function yetiVar(i, h) {
  if ('biri' in i) { const r = i.biri.map((a) => yetiVar(a, h)); return r.includes(true) ? true : r.includes(null) ? null : false; }
  const d = h.yetiler[i.yeti];
  if (d && typeof d === 'object' && !('durum' in d)) {
    const r = yan(i.taraf, h).map((y) => yetiVar({ yeti: 'x', enaz: i.enaz }, { yetiler: { x: d[y] } }));
    return r.includes(false) ? false : r.includes(null) ? null : true;
  }
  const s = durum(d);
  if (s === 'bakilmadi') return null;
  if (s !== 'deger') return false;
  if (!DUZEY.includes(d)) throw new Error(`Yeti değeri tanınmadı: ${i.yeti}=${d}`);
  return DUZEY.indexOf(d) >= DUZEY.indexOf(i.enaz || 'var');
}

// Bir bilgi iki yerde duruyorsa KÖTÜ olan geçerlidir. Sıra: yok < yapamıyor < bakılmadı < destekle < var
const kotuluk = (d) => (durum(d) === 'bakilmadi' ? 1 : durum(d) !== 'deger' ? 0.5 : d === 'yok' ? 0 : d === 'destekle' ? 2 : 3);

// Türetilen değerler ağaçtan önce hesaplanır (DEVIR bölüm 5).
export function turet(v, h0) {
  const h = structuredClone(h0);
  for (const t of v.turetilen || []) {
    let deger = null;
    for (const s of t.satirlar) {
      const r = kosul(s.eger, h);
      if (r === false) continue;
      deger = r === true ? s.deger : { durum: r.bakilmadi.length ? 'bakilmadi' : 'yapamiyor', neden: r.bakilmadi[0] || r.yapamiyor[0] }; break;
    }
    if (deger === null) continue;
    // Kaynak soru bu hastaya hiç sorulmuyorsa boş oluşu, kullanıcının doğrudan verdiği yeti yanıtını silmez.
    if (t.alan === 'yetiler' && durum(deger) === 'bakilmadi') { const q = (v.girdiler || []).find((x) => x.id === deger.neden); if (q?.sorKosul && typeof q.sorKosul === 'object' && kosul(q.sorKosul, h) !== true) continue; }
    if (t.alan === 'girdiler') h.girdiler[t.id] = deger;
    else if (t.alan === 'guvenlik') {
      const eski = h.guvenlik[t.id];
      if (deger === 'evet' || (eski === 'hayir' && durum(deger) === 'bakilmadi')) h.guvenlik[t.id] = deger;
    } else {
      if (t.yalnizBosken) { // yalnız sorulmamış yetiyi doldurur
        if (durum(deger) !== 'deger') continue;
        const e = h.yetiler[t.id], y = t.taraf ? yan(t.taraf, h) : null;
        if (!y) { if (durum(e) === 'bakilmadi') h.yetiler[t.id] = deger; } else {
          const n = e && typeof e === 'object' && !('durum' in e) ? e : durum(e) === 'bakilmadi' ? {} : null;
          if (n) { for (const x of y) if (durum(n[x]) === 'bakilmadi') n[x] = deger; h.yetiler[t.id] = n; }
        }
        continue;
      }
      const eski = h.yetiler[t.id], taraflar = eski && typeof eski === 'object' && !('durum' in eski) ? yan(t.taraf, h) : null;
      if (!taraflar) { if (kotuluk(deger) < kotuluk(eski)) h.yetiler[t.id] = deger; } else for (const y of taraflar) if (kotuluk(deger) < kotuluk(eski[y])) eski[y] = deger;
    }
  }
  // Aynı soru hem güvenlikte hem ağaçta geçiyorsa bir kez sorulur.
  for (const g of v.girdiler || []) if (g.guvenlikten && durum(h.girdiler[g.id]) === 'bakilmadi' && h.guvenlik[g.guvenlikten] === 'hayir') h.girdiler[g.id] = 'hayir';
  return h;
}

// Kart metnini bu hastaya göre süzer. Cümlede ister varsa: yapamıyorsa çıkmaz (yerine varsa o yazılır), bilinmiyorsa koşuluyla yazılır.
// Cümlede eger varsa yalnız koşul kesin tutmuyorsa çıkmaz. DEVIR kuralı: hastaya yapamayacağı şey yazılmaz.
// icin: cümle yalnız sayılan biçimler içindir, seçilen biçim başkaysa çıkmaz.
// Yeti sorulmadıysa cümle koşuluyla yazılır.
const BILINMEZ = { 'yardimci-kisi': 'Yardım edecek biri varsa: ', 'anlama-komut': 'Komutu izleyebiliyorsa: ', 'el-kavrama': 'Eli kavrıyorsa: ' };
export function metinSuz(x, h, bicim) {
  if (Array.isArray(x)) {
    const l = x.flatMap((p) => {
      if (!p || typeof p !== 'object' || !('metin' in p)) return [metinSuz(p, h, bicim)];
      const { ister, eger, yerine, icin, ...q } = p;
      if (icin && bicim && !icin.includes(bicim)) return [];
      if (eger && kosul(eger, h) === false) return [];
      if (!ister) return [q];
      const r = ister.map((i) => yetiVar(i, h));
      if (r.includes(false)) return yerine ? [{ metin: yerine, dayanak: 'bizim' }] : [];
      const n = r.indexOf(null); return [n < 0 ? q : { ...q, metin: `${BILINMEZ[ister[n].yeti] ?? 'Ayakta güvenle durabiliyorsa: '}${q.metin}` }];
    });
    return !l.length && x.length ? [{ metin: null, dayanak: 'yok' }] : l;
  }
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([a, y]) => [a, ['ister', 'herZamanIster', 'eger', 'yenidenOlc', 'kas', 'ekTablo'].includes(a) ? y : metinSuz(y, h, bicim)]));
  return x;
}

const kapaliMi = (kapali, kart, bicim) => kapali.has(kart) || kapali.has(`${kart}/${bicim}`);

export function kapi(v, id, h, kapali, yedek = true) {
  const k = v.kartlar[id];
  if (h.izlem?.[id] === 'iki-kez-degismedi') return { sonuc: k.degismezseGit || k.degismezse?.git || EKIP, nedenler: [id] };
  for (const b of k.bicimler) {
    if (kapaliMi(kapali, id, b.id)) continue;
    const ister = [...(k.herZamanIster || []), ...b.ister], r = ister.map((i) => yetiVar(i, h));
    if (r.includes(false)) continue;
    if (r.includes(null)) return { sonuc: EKSIK, sorulacak: tek(ister.filter((_, i) => r[i] === null).flatMap((i) => (i.biri || [i]).map((a) => a.yeti))) };
    return { sonuc: id, bicim: b.id };
  }
  return yedek && k.yedekKart ? (v.kartlar[k.yedekKart] ? kapi(v, k.yedekKart, h, kapali, false) : { sonuc: k.yedekKart }) : { sonuc: EKIP };
}

// Kesintisiz akış (h.akis): güvenlik soruları sorulmaz, "görüş iste" türü sonuçlar ağacı durdurmaz, not olarak eklenir.
// Yalnız aşağıdaki listede olanlar sürer. Listede olmayan yönlendirme (açık yara, yeni ameliyat, izin yok) yine durdurur.
// Taslak kararıdır, fizyoterapist onayı bekler.
const SURER = {
  cp: { 'cp.sonuc.kalca-ortopedi': [], 'cp.sonuc.diz-kalca-ortopedi': [], 'cp.sonuc.yuruyus-analizi': [], [EKIP]: [],
    'cp.sonuc.ortez-cilt': ['cp.kart.ortez-ve-yurume', 'cp.kart.seri-alci-gorusu', 'cp.kart.grafo-gorusu', 'cp.kart.baldir-konum', 'cp.kart.baldir-boyu'],
    'cp.sonuc.degisken-kasilma': ['cp.kart.baldir-boyu', 'cp.kart.baldir-konum', 'cp.kart.seri-alci-gorusu'],
    'cp.sonuc.baldir-ortopedi': ['cp.kart.baldir-boyu', 'cp.kart.baldir-konum', 'cp.kart.seri-alci-gorusu'] },
  bel: { 'bel.sonuc.kok-siddetli': [] }, boyun: { 'boyun.sonuc.kok-siddetli': [] }, 'diz-kireclenme': { 'diz-kireclenme.sonuc.orto': [] }, topuk: { 'topuk.sonuc.degismedi': [] },
};
// Ağaç bir işe varmadan biterse denenecek işler, sırayla
const YEDEK = { cp: ['cp.kart.hedefe-yurume', 'cp.kart.oyunla-gorev', 'cp.kart.destekli-kalkma', 'cp.kart.ayakta-program', 'cp.kart.oturma-govde'] };
// Yürümeyen çocuğa yürüme işi yedek olarak da yazılmaz
const YURUMEYEN = { dugum: 'd32', liste: ['cp.kart.ayakta-program', 'cp.kart.oturma-govde'] };
// Yalnız "görüş yaz" diyen kartlar kesintisiz akışta not olur, yerine aynı soruna yönelik tedavi gelir. kapat: beklerken yapılmayan biçimler.
const GORUS = {
  'cp.kart.seri-alci-gorusu': { liste: ['cp.kart.baldir-boyu', 'cp.kart.baldir-konum'], kapat: ['cp.kart.baldir-boyu/konum-ve-aktif', 'cp.kart.baldir-boyu/konum'] },
  'cp.kart.grafo-gorusu': { liste: ['cp.kart.otur-kalk', 'cp.kart.destekli-kalkma'], kapat: [] },
  'cp.kart.sert-diz': { liste: ['cp.kart.sert-diz'], kapat: ['cp.kart.sert-diz/yalniz-gorus'] },
};
// Komut izleyemeyen hastada asıl iş komut istiyorsa, aynı soruna yönelik ve komut istemeyen biçimi olan iş. Taslak, fizyoterapist onayı bekler.
// Onarılmış menisküs, başka kırık ve ameliyat sınırı gibi durumlar bilerek yok: orada ekip karar verir.
const D = (l, git) => Object.fromEntries(l.map((x) => [x, git]));
const ANLAMAZ = {
  bel: { 'dereceli-etkinlik': ['destekli-hareket'] },
  'diz-kireclenme': D(['otur', 'guc-0', 'guc-1', 'guc-2', 'kilo', 'baston', 'denge', 'kuad', 'ondiz', 'su', 'ev'], ['hafif']),
  meniskus: D(['otur', 'kuad', 'yuruyus', 'yuruyus-aracli', 'program-dej', 'program-trav', 'donus', 'donus-ev', 'guc-op'], ['bukme']),
  topuk: { kuvvet: ['fasya-germe', 'baldir-germe'], 'asil-yukle': ['yuk-plani', 'ayakkabi'] },
  boyun: D(['c1c2-kendi', 'derin-kas', 'derin-kas-bas-agrisi'], ['yatistir']),
  inme: { ...D(['gercek-is', 'kisitlayici', 'kol-gorev-uyarim', 'omuz-agri-kaynagi'], ['kol-koruma']), ...D(['yurume-hizi', 'kondisyon', 'dusuk-ayak'], ['denge', 'destekli-yurume']), ...D(['kalkma', 'ayakta-durma'], ['cihazla-ayakta', 'oturma']), ...D(['bacak-gucu-ayakta', 'bacak-gucu-oturarak'], ['bacak-gucu-yercekimsiz']) },
  'kirik-sonrasi': D(['ayak-denge', 'yuruyus-hedefi', 'darbe-donus', 'baldir-kuvvet'], ['ayak-bilegi-hareket']),
};
// Konu klasöründe yazılan ekler (kaynak/<konu>/uygulama.mjs)
for (const [k, x] of Object.entries(EK)) { if (x.surer) SURER[k] = { ...SURER[k], ...x.surer }; if (x.yedek) YEDEK[k] = x.yedek.map((y) => `${k}.kart.${y}`); if (x.anlamaz) ANLAMAZ[k] = { ...ANLAMAZ[k], ...x.anlamaz }; }
const TANI = 'ortak.sonuc.tani-bekle', KAPSAM = 'ortak.sonuc.kapsam-disi', YAS = 'ortak.girdi.yas';
// Bu yönlendirmeyle sürülür mü? Dönen: kapatılacak işler ya da null (dur).
function surer(v, git, eger, h) {
  if (git === TANI) return [];
  if (git === KAPSAM) return eger && typeof h.girdiler[YAS] === 'number' && kosul(eger, { ...h, girdiler: { ...h.girdiler, [YAS]: EK[v.konu]?.yasOrnek ?? (v.konu === 'cp' ? 8 : 40) } }) !== true ? [] : SURER[v.konu]?.[git] || null; // tek neden yaşsa sürer
  return SURER[v.konu]?.[git] || null;
}

export function karar(v, h0) {
  const akis = !!h0.akis, notlar = [];
  if (akis) h0 = { ...h0, guvenlik: { ...Object.fromEntries(v.guvenlik.map((x) => [x.id, 'hayir'])), ...Object.fromEntries(Object.entries(h0.guvenlik || {}).filter(([, x]) => x === 'evet')) } };
  const h = turet(v, h0);
  const g = v.guvenlik.map((x) => ({ ...x, c: h.guvenlik[x.id] })), evet = g.filter((x) => x.c === 'evet');
  // Ağaçta sorulan güvenlik işareti zaten biliniyorsa en başta işlenir.
  for (const x of v.guvenlikAgacta || []) if (kosul(x.eger, h) === true) evet.push(x);
  const bos = akis ? [] : g.filter((x) => durum(x.c) === 'bakilmadi'), olmaz = akis ? [] : g.filter((x) => !['bakilmadi', 'deger'].includes(durum(x.c)));
  const agir = SINIF.find((s) => evet.some((x) => x.sinif === s));
  const kapali = new Set(evet.flatMap((x) => x.yasakIs || [])), uyarilar = [], sor = [];
  for (const e of v.etkilesimler || []) {
    if (kosul(e.eger, h) !== true) continue;
    if (e.etki === 'kapat') e.hedef.forEach((x) => kapali.add(x));
    else if (e.etki === 'sor') sor.push(...e.hedef.filter((x) => durum(h.girdiler[x]) === 'bakilmadi'));
    if (e.metin) uyarilar.push(e.metin);
  }
  const belirsiz = [], ek = { notlar, belirsiz, kapali, h, bildir: evet.filter((x) => x.sinif === 'bildir').map((x) => x.id), sorulamadi: olmaz.filter((x) => x.sinif === 'bildir').map((x) => x.id), uyarilar, simdilikYapma: [...kapali] };
  const don = (r, yol = []) => {
    const olcum = (r.sorulacak || []).map((id) => (v.girdiler || []).find((x) => x.id === id)).filter((x) => x?.yapamazsa && (x.ister || []).some((i) => yetiVar(i, h) === false));
    return { ...r, ...ek, yol, ...(olcum.length ? { yerineOlc: Object.fromEntries(olcum.map((x) => [x.id, x.yapamazsa.metin])) } : {}) };
  };
  if (SONUC[agir]) {
    const n = evet.filter((x) => x.sinif === agir);
    return don({ sonuc: n[0].git || SONUC[agir], nedenler: n.map((x) => x.id), sorulacak: bos.filter((x) => SINIF.indexOf(x.sinif) < SINIF.indexOf(agir)).map((x) => x.id) });
  }
  if (bos.length || sor.length) return don({ sonuc: EKSIK, sorulacak: [...bos.map((x) => x.id), ...tek(sor)] });
  const dur = olmaz.filter((x) => x.sinif !== 'bildir');
  if (dur.length) return don({ sonuc: EKIP, sure: 'Bugün', nedenler: dur.map((x) => x.id) });
  const yol = []; let son = {};
  const isMi = (id) => v.kartlar[id] || v.dugumler[id];
  const dene = (l) => { for (const id of l) { const r = kapi(v, id, h, kapali, false); if (r.sonuc === id || r.sonuc === EKSIK) return r; } return null; };
  const yedek = () => { for (const id of (v.konu === 'cp' && yol.some((x) => x.dugum === YURUMEYEN.dugum) ? YURUMEYEN.liste : YEDEK[v.konu]) || []) { const r = kapi(v, id, h, kapali, false); if (r.sonuc === id || r.sonuc === EKSIK) return r; } return null; };
  const notEkle = (id, d) => { if (!notlar.some((x) => x.sonuc === id)) notlar.push({ sonuc: id, dugum: d }); };
  for (let id = v.kok; ;) {
    if (v.kartlar[id]) {
      const g = akis && GORUS[id];
      if (g && !kapali.has(id) && h.izlem?.[id] !== 'iki-kez-degismedi') {
        g.kapat.forEach((x) => kapali.add(x)); notEkle(id, yol.at(-1)?.dugum);
        const y = dene(g.liste) || yedek(); if (y) return don(y, yol);
      }
      const r = kapi(v, id, h, kapali);
      if (akis && !v.kartlar[r.sonuc] && r.sonuc !== EKSIK && !r.nedenler) {
        if (h.yetiler['anlama-komut'] === 'yok') { const y = dene((ANLAMAZ[v.konu]?.[id.split('.').pop()] || []).map((x) => `${v.konu}.kart.${x}`)); if (y) return don({ ...y, asilIs: id }, yol); }
        const y = yedek(); if (y) return don(y, yol);
      }
      return don(r, yol);
    }
    if (akis && !isMi(id) && surer(v, id, null, h)) { notEkle(id, yol.at(-1)?.dugum); const y = yedek(); if (y) return don(y, yol); }
    if (id.startsWith('ortak.sonuc.') || v.sonuclar?.[id]) return don({ sonuc: id, ...(son.sor ? { sorulacak: son.sor } : {}), ...(son.not ? { not: son.not } : {}), ...(son.ekMetin ? { ekMetin: son.ekMetin } : {}) }, yol);
    const d = v.dugumler[id];
    if (!d || yol.some((x) => x.dugum === id)) throw new Error('Ağaç bozuk: ' + id);
    let git = null;
    for (const [i, s] of d.satirlar.entries()) {
      const r = kosul(s.eger, h);
      if (r === false) continue;
      if (r !== true && r.bakilmadi.length) {
        // Türetilen değer eksikse kullanıcıya hesabın eksik bileşeni sorulur.
        const asil = tek(r.bakilmadi).map((x) => ((v.turetilen || []).some((t) => t.id === x) && h.girdiler[x]?.neden) || x);
        return don({ sonuc: EKSIK, sorulacak: asil }, yol);
      }
      // Tehlike satırının bulgusu ölçülemediyse karar sürer ama ekran "önce bunu netleştir" der.
      if (akis && r !== true) for (const x of d.satirlar.slice(i)) if (TEHLIKE.includes(x.git)) { const q = kosul(x.eger, h), l = q && typeof q === 'object' ? tek(q.yapamiyor).filter((y) => v.girdiler.some((g) => g.id === y) && !belirsiz.some((b) => b.girdi === y)) : []; belirsiz.push(...l.map((girdi) => ({ girdi, dugum: id, hedef: x.git }))); }
      git = r === true ? s.git : d.yapamiyor; yol.push({ dugum: id, satir: r === true ? i : 'yapamiyor' }); son = r === true ? s : {}; break;
    }
    if (!git && akis) { const y = yedek(); if (y) return don(y, yol); }
    if (!git) throw new Error('Hiçbir satır uymadı: ' + id);
    if (akis && !isMi(git)) {
      const k = surer(v, git, son.eger, h), i = yol.at(-1).satir, kalan = typeof i === 'number' ? [...d.satirlar.slice(i + 1), ...(Object.keys(d.satirlar[i].eger).length ? [] : d.satirlar.slice(0, i).reverse())] : [...d.satirlar].reverse();
      // Ara düğümde varsayılan yoldan sürülür. Son düğümde (yalnız işe açılan) koşulu tutmayan işe atlanmaz, yedek işe geçilir.
      const s = kalan.find((x) => v.dugumler[x.git]);
      if (k && s) { k.forEach((x) => kapali.add(x)); notEkle(git, id); git = s.git; }
      else if (k) k.forEach((x) => kapali.add(x));
    }
    id = git;
  }
}

export function hastaYap(v, t) {
  const h = structuredClone(v.varsayilanHasta);
  for (const [k, x] of Object.entries(t.degisen)) h[k] = x && typeof x === 'object' && !Array.isArray(x) ? { ...h[k], ...x } : x;
  return h;
}

// ---- Bütün hasta: iki bacak ya da kol, ekrana giden sonuç ----
const ikili = (d) => d && typeof d === 'object' && !('durum' in d);
// Kayıttaki hastadan tek tarafın görünümü. Taraflı girdiler { sag, sol } olarak durur.
export function tarafGorunum(v, k, taraf) {
  const girdiler = {};
  for (const g of v.girdiler) { const d = k.girdiler?.[g.id]; girdiler[g.id] = ikili(d) ? d[taraf] : d; }
  return { guvenlik: k.guvenlik || {}, girdiler, yetiler: k.yetiler || {}, tanilar: k.tanilar || [v.konu], hastaTaraf: taraf, izlem: k.izlem || izlemHesap(k.seanslar), akis: k.akis };
}
// Üst üste iki kez değişmeyen kart: DEVIR bölüm 10, izlem.
export function izlemHesap(seanslar = []) {
  const say = {}, son = {};
  for (const s of seanslar) if (s.kart && s.hedefSonuc) say[s.kart] = ['degismedi', 'kotulesti'].includes(s.hedefSonuc) ? (say[s.kart] || 0) + 1 : 0;
  for (const [k, n] of Object.entries(say)) son[k] = n >= 2 ? 'iki-kez-degismedi' : n === 1 ? 'bir-kez-degismedi' : 'degisti';
  return son;
}

const isVar = (v, id) => v.kartlar[id] || v.sonuclar?.[id];
export function kararHasta(v, k) {
  const taraflar = v.ikiTaraf && k.taraf === 'iki' ? ['sag', 'sol'] : [k.taraf && k.taraf !== 'iki' ? k.taraf : 'sag'];
  const hepsi = taraflar.map((taraf) => ({ taraf, ...karar(v, tarafGorunum(v, k, taraf)) }));
  let ilk = hepsi[0];
  if (hepsi.length > 1) {
    const { oncelik, ortak } = v.ikiTaraf, sira = (r) => { const i = oncelik.indexOf(r.sonuc); return i < 0 ? 0.5 : i; }, ortada = (r) => r.yol.some((y) => y.dugum === ortak);
    const [a, b] = hepsi;
    // Ortak düğümden sonrası yalnız iki taraf da oraya ulaşınca konuşur.
    if (ortada(a) !== ortada(b)) ilk = ortada(a) ? b : a; else ilk = sira(b) < sira(a) ? b : a;
  }
  const { h, kapali } = ilk, kart = v.kartlar[ilk.sonuc], tek2 = (l) => l.filter((x, i) => l.findIndex((y) => JSON.stringify(y) === JSON.stringify(x)) === i);
  const ekibeIlet = tek2(hepsi.flatMap((r) => r.yol.map((y) => v.dugumler[y.dugum].satirlar[y.satir]?.ekibeIlet && { metin: v.dugumler[y.dugum].satirlar[y.satir].ekibeIlet, dayanak: 'bizim' })).filter(Boolean));
  const bEkip = kart?.bicimler.find((x) => x.id === ilk.bicim)?.ekibeIlet; if (bEkip) ekibeIlet.push({ metin: bEkip, dayanak: 'bizim' });
  for (const id of ilk.bildir) { const g = v.guvenlik.find((x) => x.id === id); if (g) ekibeIlet.push({ metin: g.yap, kime: g.kime, sure: g.sure, dayanak: g.dayanak, kaynak: (g.kaynaklar || []).map((x) => x.id), izin: g.izin }); }
  // Yan iş de yeti kapısından geçer; yasak iş hiçbir yerde görünmez.
  const izinli = (id, istenen, hh) => { if (!v.kartlar[id]) return null; const r = kapi(v, id, hh, kapali, false); if (r.sonuc !== id) return r.sorulacak ? { sorulacak: r.sorulacak } : null; if (!istenen) return r; const b = v.kartlar[id].bicimler.find((x) => x.id === istenen); return b && !kapaliMi(kapali, id, istenen) && [...(v.kartlar[id].herZamanIster || []), ...b.ister].every((i) => yetiVar(i, hh) === true) ? { sonuc: id, bicim: istenen } : null; };
  const kapatan = v.guvenlik.some((g) => g.sinif !== 'bildir' && ilk.h.guvenlik[g.id] === 'evet');
  const tarafH = hepsi.map((r) => r.h), beklerken = [], siradakiler = [];
  if (!kapatan) for (const b of isVar(v, ilk.sonuc)?.beklerkenIs || []) if (kosul(b.eger, h) === true) { const r = izinli(b.kart, b.bicim, h); if (r?.sonuc && !beklerken.some((x) => x.kart === r.sonuc)) beklerken.push({ kart: r.sonuc, bicim: r.bicim, metin: b.metin }); }
  if (kart?.tur === 'tedavi') for (const s of v.siradakiler || []) {
    if (siradakiler.length === 3) break;
    if (s.kart === ilk.sonuc || s.haric?.includes(ilk.sonuc)) continue;
    const i = tarafH.findIndex((x) => kosul(s.eger, x) === true); if (i < 0) continue;
    const r = s.kart ? izinli(s.kart, null, tarafH[i]) : null;
    if (s.kart && !r) continue;
    siradakiler.push({ id: s.id, metin: s.metin, neden: s.neden, dayanak: s.dayanak, kaynak: s.kaynak ? [s.kaynak] : undefined, taraf: v.girdiler.some((g) => g.taraf && JSON.stringify(s.eger).includes(g.id)) ? hepsi[i].taraf : null, kart: r?.sonuc || null });
  }
  // Öteki bacakta ayrı bir iş ya da yönlendirme çıktıysa kaybolmaz, ekranda ayrıca yazılır.
  const oteki = hepsi.filter((r) => r.taraf !== ilk.taraf && r.sonuc !== ilk.sonuc && r.sonuc !== EKSIK && !r.yol.some((y) => y.dugum === v.ikiTaraf?.ortak));
  return { ...ilk, taraflar: hepsi, oteki, ekibeIlet, beklerken, siradakiler, kapaliIs: [...kapali] };
}
