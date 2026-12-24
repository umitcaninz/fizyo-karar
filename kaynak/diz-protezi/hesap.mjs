// Aritmetik değerler. Kullanıcı tarihi ve iki çevre ölçümünü girer; günü ve farkı program hesaplar.
const D = 'diz-protezi.girdi.';
export const HAM = [
  { id: 'ameliyat-gunu', ad: 'Ameliyat tarihi: gün', birim: 'gün', enaz: 1, encok: 31, adim: 'ameliyat' }, { id: 'ameliyat-ayi', ad: 'Ameliyat tarihi: ay', birim: 'ay', enaz: 1, encok: 12, adim: 'ameliyat' }, { id: 'ameliyat-yili', ad: 'Ameliyat tarihi: yıl', birim: 'yıl', enaz: 2000, encok: 2100, adim: 'ameliyat' },
  { id: 'cevre-once', ad: 'Önceki seansta diz çevresi, patella ortası', birim: 'cm', enaz: 20, encok: 90, adim: 'sislik' }, { id: 'cevre-bugun', ad: 'Bugün diz çevresi, patella ortası', birim: 'cm', enaz: 20, encok: 90, adim: 'sislik' },
];
const sayi = (x) => typeof x === 'number' && Number.isFinite(x), sikistir = (x, a, b) => Math.min(b, Math.max(a, x));
// Takvimde olmayan tarih (31 Şubat gibi) null döner.
const gun = (y, a, g) => { if (![y, a, g].every(sayi)) return null; const t = Date.UTC(y, a - 1, g), d = new Date(t); return d.getUTCMonth() === a - 1 && d.getUTCDate() === g ? t / 864e5 : null; };
const simdi = () => { const d = new Date(); return { y: d.getFullYear(), a: d.getMonth() + 1, g: d.getDate() }; };
export function hesapla(ham, girdi, bugun = simdi()) {
  const s = {}, a = gun(ham['ameliyat-yili'], ham['ameliyat-ayi'], ham['ameliyat-gunu']), b = gun(bugun.y, bugun.a, bugun.g);
  if (a !== null && b !== null && b >= a) s[D + 'ameliyat-gun'] = Math.min(3650, b - a);
  if (sayi(ham['cevre-once']) && sayi(ham['cevre-bugun'])) s[D + 'cevre-artis'] = sikistir(Math.ceil((ham['cevre-bugun'] - ham['cevre-once']) * 2 - 1e-9) / 2, 0, 10);
  return s;
}
