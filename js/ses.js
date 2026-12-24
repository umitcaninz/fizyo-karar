// Yapılışı sesli okur. Kendi durumunu tutar: tarayıcının "speaking" bilgisi takılı kalabiliyor, o zaman tıklama okumak yerine susturuyordu.
let simdiki = null;
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const sesler = () => new Promise((ol) => {
  const S = speechSynthesis, l = S.getVoices(); if (l.length) return ol(l);
  const bit = () => ol(S.getVoices()); S.addEventListener('voiceschanged', bit, { once: true }); setTimeout(bit, 2000);
});

export function sus() { const i = simdiki; simdiki = null; if (i) { speechSynthesis.cancel(); i.bildir('durdu'); } }

const soyle = (i, metin, ses) => new Promise((ol) => {
  const u = new SpeechSynthesisUtterance(metin); let basladi = false; i.u = u; // i.u: tarayıcı, sahipsiz kalan okumayı yarıda silebiliyor
  u.lang = ses.lang; u.voice = ses; u.onstart = () => { basladi = true; }; u.onend = () => ol(true); u.onerror = () => ol(basladi);
  speechSynthesis.speak(u); setTimeout(() => { if (!basladi) ol(false); }, 3500);
});

/** parcalar: okunacak cümleler. bildir(durum, sıra): 'okuyor', 'bitti', 'durdu', 'ses-yok', 'baslamadi'. Okurken yeniden çağrılırsa durur. */
export async function seslendir(parcalar, bildir) {
  if (simdiki) return sus();
  if (!('speechSynthesis' in globalThis)) return bildir('ses-yok');
  const i = { bildir }; simdiki = i; bildir('okuyor', -1);
  const ses = (await sesler()).filter((q) => q.lang.toLowerCase().startsWith('tr')).sort((a, b) => b.localService - a.localService)[0];
  if (simdiki !== i) return;
  if (!ses) { simdiki = null; return bildir('ses-yok'); }
  speechSynthesis.cancel(); speechSynthesis.resume(); await bekle(80);
  for (let n = 0; n < parcalar.length; n++) {
    if (simdiki !== i) return;
    bildir('okuyor', n);
    let tamam = await soyle(i, parcalar[n], ses); if (simdiki !== i) return;
    if (!tamam) { // bir kez daha dene
      speechSynthesis.cancel(); speechSynthesis.resume(); await bekle(300); if (simdiki !== i) return;
      tamam = await soyle(i, parcalar[n], ses); if (simdiki !== i) return;
    }
    if (!tamam) { simdiki = null; speechSynthesis.cancel(); return bildir('baslamadi'); }
  }
  simdiki = null; bildir('bitti');
}
if (typeof addEventListener === 'function') { addEventListener('hashchange', sus); addEventListener('pagehide', sus); }
