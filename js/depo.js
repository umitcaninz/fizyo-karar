// Kayıt yeri. Bu bilgisayarda çalışırken yerel sunucu (kayitlar/ klasörü), yayındaki sayfada yalnız o tarayıcının kendi belleği.
const YEREL = typeof location !== 'undefined' && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) && !new URLSearchParams(location.search).has('yayin');
const ON = 'fizyo-karar:', SIL = 'fizyo-karar-silinen:';
export const yerel = YEREL;
export const adres = (p) => new URL('../' + p, import.meta.url).href + new URL(import.meta.url).search; // yayındaki sürüm damgası (?v=) veri dosyalarına da geçer
const oku = (id) => JSON.parse(localStorage.getItem(ON + id));
export async function konular() { const r = await fetch(YEREL ? '/api/konular' : adres('konular.json')); if (!r.ok) throw new Error('Konu listesi yok'); return r.json(); }
export async function liste() {
  if (YEREL) return (await fetch('/api/hasta')).json();
  return Object.keys(localStorage).filter((k) => k.startsWith(ON)).flatMap((k) => { try { const h = JSON.parse(localStorage.getItem(k)); return [{ id: h.id, takma: h.takma, konu: h.konu, degisme: h.degisme, seans: (h.seanslar || []).length }]; } catch { return []; } }).sort((a, b) => String(b.degisme).localeCompare(String(a.degisme)));
}
export async function getir(id) { if (!YEREL) return oku(id); const r = await fetch('/api/hasta/' + id); return r.ok ? r.json() : null; }
// keepalive gövdesi tarayıcıda toplam 64 KB ile sınırlı, yalnız sayfa kapanırken kullanılır
export async function koy(h, kapanis) {
  if (!YEREL) { h.degisme = new Date().toISOString(); localStorage.setItem(ON + h.id, JSON.stringify(h)); return; }
  const r = await fetch('/api/hasta/' + h.id, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(h), keepalive: kapanis }); await r.arrayBuffer(); if (!r.ok) throw new Error('Kayıt yazılamadı');
}
export async function sil(id) {
  if (YEREL) return fetch('/api/hasta/' + id, { method: 'DELETE' });
  const s = localStorage.getItem(ON + id); if (s) { localStorage.setItem(SIL + id, s); localStorage.removeItem(ON + id); }
}
