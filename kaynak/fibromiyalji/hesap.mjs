// Aritmetikle bulunan değerler. Kullanıcı yürüyüş öncesi ve sonrası ağrıyı girer, artışı program hesaplar.
export const HAM = [
  { id: 'agri-once', ad: 'Yürüyüşten önce ağrı', birim: '0-10', enaz: 0, encok: 10, adim: 'yurume' },
  { id: 'agri-sonra', ad: 'Yürüyüş biterken ağrı', birim: '0-10', enaz: 0, encok: 10, adim: 'yurume' },
];
const sayi = (x) => typeof x === 'number';
// Azalma 0 sayılır. Yuvarlama yukarı: eşiğe güvenli yanda.
export function hesapla(ham) {
  const { 'agri-once': a, 'agri-sonra': b } = ham;
  return sayi(a) && sayi(b) ? { 'fibromiyalji.girdi.yuk-agri': Math.max(0, Math.ceil(b - a)) } : {};
}
