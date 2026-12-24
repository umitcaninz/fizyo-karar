// Aritmetikle bulunan değerler. Kullanıcı ham ölçümü girer, küçük yanı, farkı ve yüzdeyi program hesaplar.
export const HAM = [
  { id: 'frt-sag', ad: 'Bükülü boyunda sağa dönme', birim: 'derece', enaz: 0, encok: 90, adim: 'bukulu-donme' },
  { id: 'frt-sol', ad: 'Bükülü boyunda sola dönme', birim: 'derece', enaz: 0, encok: 90, adim: 'bukulu-donme' },
  { id: 'ndi-ham', ad: 'NDI toplam puanı', birim: '0-50', enaz: 0, encok: 50, adim: 'ndi' },
];
const sayi = (x) => typeof x === 'number';
// Yuvarlama boyun.md başındaki kurala göre: açı aşağı, iki yan farkı ve kısıtlılık yüzdesi yukarı.
export function hesapla(ham) {
  const c = {}, { 'frt-sag': a, 'frt-sol': b, 'ndi-ham': n } = ham;
  if (sayi(a) && sayi(b)) { c['boyun.girdi.frt-kucuk-yan'] = Math.floor(Math.min(a, b)); c['boyun.girdi.frt-fark'] = Math.ceil(Math.abs(a - b)); }
  if (sayi(n)) c['boyun.girdi.ndi-yuzde'] = Math.ceil(n * 2);
  return c;
}
