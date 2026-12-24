// 6 dakika yürüme: beklenen mesafe Troosters 1999 denklemiyle (50-85 yaş). Aralık dışındaki yaş en yakın sınıra çekilir (bizim kural).
const O = 'ortak.girdi.', G = 'koah.girdi.', sayi = (x) => typeof x === 'number';
export const HAM = [{ id: 'metre', ad: '6 dakikada yürüdüğü mesafe', birim: 'm', enaz: 0, encok: 900, adim: 'yurume-testi' }];
export function hesapla(ham, girdi) {
  const m = ham.metre, [yas, boy, kilo] = ['yas', 'boy', 'kilo'].map((x) => girdi[O + x]), c = girdi[O + 'cinsiyet'];
  const s = {};
  if (sayi(boy) && sayi(kilo) && boy >= 100) s[G + 'vki'] = Math.min(80, Math.floor((kilo * 1e5) / (boy * boy)) / 10);
  if (!sayi(m)) return s;
  s[G + 'yurume-metre'] = m;
  if ([yas, boy, kilo].every(sayi) && ['kadin', 'erkek'].includes(c)) { const b = 218 + 5.14 * boy - 5.32 * Math.min(85, Math.max(50, yas)) - 1.8 * kilo + (c === 'erkek' ? 51.31 : 0); s[G + 'yurume-yuzde'] = Math.min(150, Math.floor((100 * m) / Math.max(100, b))); }
  return s;
}
// Sürekli yürüyüşün başlangıç hızı: testteki ortalama hızın %80'i (Zainuldin 2015)
export function yuk(ad, girdi, bicim) {
  const m = girdi[G + 'yurume-metre'];
  if (ad !== 'hiz' || bicim === 'bisiklet' || !sayi(m) || m < 60) return null;
  return { metin: `Bu hastada başlangıç hızı dakikada ${Math.round((m / 6) * 0.8)} m, 10 dakikada ${Math.round(((m / 6) * 8) / 10) * 10} m.`, dayanak: 'kaynak', kaynak: ['zainuldin-2015'] };
}
