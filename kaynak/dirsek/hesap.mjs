// Aritmetikle bulunan değerler. Kullanıcı ham ölçümü girer, farkı ve ortalamayı program hesaplar.
export const HAM = [
  { id: 'uzatma-hasta', ad: 'Ağrılı dirsek, tam açılmaya kalan açı', birim: 'derece', enaz: -30, encok: 120, taraf: false, adim: 'uzatma-kaybi' },
  { id: 'uzatma-karsi', ad: 'Öbür dirsek, tam açılmaya kalan açı', birim: 'derece', enaz: -30, encok: 120, taraf: false, adim: 'uzatma-kaybi' },
  { id: 'kavrama-1', ad: 'Ağrısız kavrama, 1. deneme', birim: 'kg', enaz: 0, encok: 100, taraf: false, adim: 'agrisiz-kavrama' },
  { id: 'kavrama-2', ad: 'Ağrısız kavrama, 2. deneme', birim: 'kg', enaz: 0, encok: 100, taraf: false, adim: 'agrisiz-kavrama' },
  { id: 'kavrama-3', ad: 'Ağrısız kavrama, 3. deneme', birim: 'kg', enaz: 0, encok: 100, taraf: false, adim: 'agrisiz-kavrama' },
];
const sayi = (x) => typeof x === 'number';
// Uzatma kaybı: öbür tarafa göre fark, yukarı yuvarlanır. İki dirsek de hastaysa 0 derece ile karşılaştırılır.
// Kavrama: üç denemenin ortalaması, aşağı yuvarlanır. Eksik ölçümde değer yazılmaz.
export function hesapla(ham, girdi) {
  const s = {}, karsi = girdi['dirsek.girdi.taraf'] === 'iki' ? 0 : ham['uzatma-karsi'];
  if (sayi(ham['uzatma-hasta']) && sayi(karsi)) s['ortak.girdi.dirsek-uzatma-kaybi'] = Math.min(120, Math.max(0, Math.ceil(ham['uzatma-hasta'] - karsi)));
  const k = ['kavrama-1', 'kavrama-2', 'kavrama-3'].map((x) => ham[x]);
  if (k.every(sayi)) s['dirsek.girdi.agrisiz-kavrama'] = Math.floor(k.reduce((a, b) => a + b, 0) / 3);
  return s;
}
// Güvenlik sorusu "dirsek.guvenlik.travma-uzatma" iki girdiden bulunur. Dönen değer güvenlik yanıtlarına yazılır, girdilere değil.
// Düşme sorusu yanıtsızsa null döner: güvenlik sorusu elle yanıtlanır.
export function guvenlikHesapla(girdi) {
  const id = 'dirsek.guvenlik.travma-uzatma', y = girdi['dirsek.girdi.yaralanma-14-gun'], u = girdi['dirsek.girdi.uzatma-testi'];
  if (y === 'yok' || y === 'film-temiz') return { [id]: 'hayir' };
  if (y !== 'film-yok') return null;
  if (u === 'tam') return { [id]: 'hayir' };
  if (u == null || u.durum === 'bakilmadi') return { [id]: { durum: 'bakilmadi' } };
  return { [id]: 'evet' };
}
