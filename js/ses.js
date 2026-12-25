// Yapılışı sesli okur. Ses önceden üretildi (TurboTürk videolarındaki ses): her cümlenin bir dosyası var, ses/<özet>.m4a.
// Bir bölümün tek cümlesinin bile dosyası yoksa o bölümü tarayıcının sesi okur, yarısı bir sesle yarısı öbürüyle okunmaz.
import { cumleler, ozet } from './ses-metin.mjs?v=44b7054352';
const YER = new URL('../ses/', import.meta.url).href;
let simdiki = null, calan = null, dizin = null;
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
// Sesi olan cümlelerin listesi. Yoksa boş sayılır; bağlantı koptuysa bir sonraki basışta yeniden denenir.
const dizinAl = () => (dizin ||= fetch(YER + 'dizin.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : [])).then((l) => new Set(l)).catch(() => { dizin = null; return new Set(); }));
const SESSIZ = 'data:audio/wav;base64,' + 'UklGRsQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YaAAAACA' + 'gICA'.repeat(53);

// ---- hazır ses. İki çalar sırayla kullanılır: biri çalarken öbürü sonraki cümleyi hazırlar, arada boşluk kalmaz
const yukle = (o) => fetch(`${YER}${o}.m4a`).then((r) => { if (!r.ok) throw new Error('Ses dosyası yok'); return r.blob(); }).then((b) => URL.createObjectURL(b));
const cal = (i, a, url) => new Promise((ol) => {
  const kes = new AbortController(), bit = (x) => { kes.abort(); clearInterval(say); URL.revokeObjectURL(url); ol(x); }; let son = -1, dur = 0;
  // Ses aygıtı takılırsa süre ilerlemez; sonsuza dek beklenmez
  const say = setInterval(() => { if (simdiki !== i) return bit(true); dur = a.currentTime === son ? dur + 1 : 0; son = a.currentTime; if (dur > 16) bit(false); }, 250);
  a.addEventListener('ended', () => bit(true), { signal: kes.signal }); if (a.src !== url) a.src = url; a.addEventListener('error', () => bit(false), { signal: kes.signal }); a.play().catch(() => bit(simdiki !== i));
});

// ---- tarayıcının sesi. Kendi durumunu tutar: "speaking" bilgisi takılı kalabiliyor, o zaman tıklama okumak yerine susturuyordu
const SS = globalThis.speechSynthesis;
const sesler = () => new Promise((ol) => {
  if (!SS) return ol([]); const l = SS.getVoices(); if (l.length) return ol(l);
  const bit = () => ol(SS.getVoices()); SS.addEventListener('voiceschanged', bit, { once: true }); setTimeout(bit, 2000);
});
const soyle = (i, metin, ses) => new Promise((ol) => {
  const u = new SpeechSynthesisUtterance(metin); let basladi = false; i.u = u; // i.u: tarayıcı, sahipsiz kalan okumayı yarıda silebiliyor
  u.lang = ses.lang; u.voice = ses; u.onstart = () => { basladi = true; }; u.onend = () => ol(true); u.onerror = () => ol(basladi);
  SS.speak(u); setTimeout(() => { if (!basladi) ol(false); }, 3500);
});
/** 'tamam', 'ses-yok' ya da 'baslamadi' */
async function tarayiciyla(i, metin) {
  i.ses ??= (await sesler()).filter((q) => q.lang.toLowerCase().startsWith('tr')).sort((a, b) => b.localService - a.localService)[0] || false;
  if (!i.ses) return 'ses-yok';
  for (let n = 0; n < 2 && simdiki === i; n++) { SS.cancel(); SS.resume(); await bekle(n ? 300 : 80); if (simdiki !== i) break; if (await soyle(i, metin, i.ses)) return 'tamam'; }
  return simdiki === i ? 'baslamadi' : 'tamam';
}

export function sus() { const i = simdiki; simdiki = null; calan?.forEach((a) => a.pause()); if (i) { SS?.cancel(); i.bildir('durdu'); } }

/** parcalar: ekrandaki bölümler, satır sonu cümleyi ayırır. bildir(durum, sıra): 'okuyor', 'bitti', 'durdu', 'dosya-hata', 'ses-yok', 'baslamadi'. Okurken yeniden çağrılırsa durur. */
export async function seslendir(parcalar, bildir) {
  if (simdiki) return sus();
  const i = { bildir }; simdiki = i; bildir('okuyor', -1);
  // Safari sesi yalnız tıklama anında açar: iki çalar da burada, bekleme olmadan açılır
  calan ||= [new Audio(), new Audio()]; for (const a of calan) { a.src = SESSIZ; a.play().catch(() => {}); }
  const var_ = await dizinAl(); if (simdiki !== i) return;
  const is = parcalar.flatMap((p, n) => { const l = cumleler(p).map(ozet); return l.length && l.every((o) => var_.has(o)) ? l.map((o) => ({ n, o })) : [{ n, metin: p }]; });
  const hazirla = (x) => { if (x?.o && !x.url) { x.url = yukle(x.o); x.url.catch(() => {}); } return x?.url; };
  let bozuk = -1, sira = 0, uyarildi = false; const calar = (s) => calan[s % 2];
  for (let s = 0; s < is.length; s++) {
    const x = is[s]; sira = s; if (x.n === bozuk) continue;
    if (x.n !== is[s - 1]?.n) { if (s) await bekle(200); if (simdiki !== i) return; bildir('okuyor', x.n); }
    let durum = 'tamam';
    if (x.o) {
      hazirla(x); hazirla(is[s + 1])?.then((u) => { if (simdiki === i && sira === s) calar(s + 1).src = u; }).catch(() => {}); hazirla(is[s + 2]);
      let url; try { url = await x.url; } catch { url = null; } if (simdiki !== i) return;
      const tamam = url && await cal(i, calar(s), url); if (simdiki !== i) return;
      if (!tamam) { if (!uyarildi) bildir('dosya-hata', x.n); uyarildi = true; bozuk = x.n; const kalan = is.slice(s).filter((y) => y.n === x.n).length; durum = await tarayiciyla(i, cumleler(parcalar[x.n]).slice(-kalan).join('. ')); }
    } else durum = await tarayiciyla(i, x.metin);
    if (simdiki !== i) return;
    if (durum !== 'tamam') { simdiki = null; SS?.cancel(); return bildir(durum); }
  }
  simdiki = null; bildir('bitti');
}
if (typeof addEventListener === 'function') { addEventListener('hashchange', sus); addEventListener('pagehide', sus); setTimeout(dizinAl, 1500); }
