// Aritmetikle bulunan değerler. Kullanıcı ham ölçümü girer, program hesaplar.
export const HAM = [
  { id: 'bacak-acikligi-sag', ad: 'Sağ bacakta ağrısız son açı', birim: 'derece', enaz: 0, encok: 140, adim: 'bacak-acikligi' },
  { id: 'bacak-acikligi-sol', ad: 'Sol bacakta ağrısız son açı', birim: 'derece', enaz: 0, encok: 140, adim: 'bacak-acikligi' },
  { id: 'psfs-1', ad: '1. işin puanı', birim: 'puan', enaz: 0, encok: 10, adim: 'secilmis-is' },
  { id: 'psfs-2', ad: '2. işin puanı', birim: 'puan', enaz: 0, encok: 10, adim: 'secilmis-is' },
  { id: 'psfs-3', ad: '3. işin puanı', birim: 'puan', enaz: 0, encok: 10, adim: 'secilmis-is' },
];
const sayi = (x) => typeof x === 'number';
export function hesapla(ham) {
  const son = {}, a = [ham['bacak-acikligi-sag'], ham['bacak-acikligi-sol']], p = [ham['psfs-1'], ham['psfs-2'], ham['psfs-3']].filter(sayi);
  if (a.every(sayi)) son['bel.girdi.bacak-acikligi-ortalama'] = Math.floor((a[0] + a[1]) / 2); // eşiğe güvenli yanda: aşağı
  if (p.length) son['bel.girdi.secilmis-is'] = Math.floor(Math.min(...p)); // en düşük puanlı iş esas alınır
  return son;
}
