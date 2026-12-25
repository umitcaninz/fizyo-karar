// Aritmetik değerler. Kullanıcı ham ölçümü ve tarihi girer, farkı, oranı, günü ve indeksi program hesaplar.
// Yuvarlama güvenli yana: güç, sıçrama ve gün aşağı, uzatma eksiği yukarı (DEVIR bölüm 5).
const O = 'ortak.girdi.', M = 'meniskus.girdi.';
const kuvvet = (id, ad) => ({ id, ad, birim: 'kg ya da N', enaz: 0, encok: 2000, adim: 'guc' });
// Tam açılmaya kalan açı artı, geriye açılma eksi girilir.
const acilma = (id, ad) => ({ id, ad: `${ad}: tam açılmaya kalan açı. Geriye açılıyorsa eksi`, birim: 'derece', enaz: -20, encok: 60, adim: 'uzatma' });
const sicrama = (id, ad) => ({ id, ad, birim: 'cm', enaz: 0, encok: 400, adim: 'sicrama' });
export const HAM = [
  { id: 'ameliyat-gunu', ad: 'Ameliyat tarihi: gün', birim: 'gün', enaz: 1, encok: 31, adim: 'ameliyat' }, { id: 'ameliyat-ayi', ad: 'Ameliyat tarihi: ay', birim: 'ay', enaz: 1, encok: 12, adim: 'ameliyat' }, { id: 'ameliyat-yili', ad: 'Ameliyat tarihi: yıl', birim: 'yıl', enaz: 1950, encok: 2100, adim: 'ameliyat' },
  acilma('acilma-hasta-1', 'Hasta diz, 1. ölçüm'), acilma('acilma-hasta-2', 'Hasta diz, 2. ölçüm'), acilma('acilma-oteki', 'Öteki diz'),
  { id: 'bukme-oteki', ad: 'Öteki dizin bükmesi', birim: 'derece', enaz: 0, encok: 160, adim: 'bukme' },
  ...[1, 2, 3].map((n) => kuvvet(`guc-oteki-${n}`, `Öteki yan, ${n}. deneme`)), ...[1, 2, 3].map((n) => kuvvet(`guc-hasta-${n}`, `Hasta yan, ${n}. deneme`)),
  sicrama('sicrama-oteki', 'Öteki bacak'), sicrama('sicrama-hasta', 'Hasta bacak'),
];
const sayi = (x) => typeof x === 'number' && Number.isFinite(x), sikistir = (x, a, b) => Math.min(b, Math.max(a, x));
// Takvimde olmayan tarih (31 Şubat gibi) null döner.
const gun = (y, a, g) => { if (![y, a, g].every(sayi)) return null; const t = Date.UTC(y, a - 1, g), d = new Date(t); return d.getUTCMonth() === a - 1 && d.getUTCDate() === g ? t / 864e5 : null; };
const oran = (hasta, oteki) => sikistir(Math.floor(hasta / oteki * 100 + 1e-9), 0, 200);
const DORT = ['cerrah-yuk', 'cerrah-bukme', 'cerrah-breys', 'cerrah-sinir-hafta'].map((x) => M + x);
const bakilmadi = (d) => d == null || d?.durum === 'bakilmadi';
const simdi = () => { const d = new Date(); return { y: d.getFullYear(), a: d.getMonth() + 1, g: d.getDate() }; };
// bugun: { y, a, g }, verilmezse bilgisayarın günü. Eksik bileşende değer yazılmaz, böylece ağaç onu "bakılmadı" sayar ve sorar.
export function hesapla(ham, girdi, bugun = simdi()) {
  const s = {}, kilo = girdi[O + 'kilo'], boy = girdi[O + 'boy'];
  if (sayi(kilo) && sayi(boy) && boy > 0) s[O + 'bki'] = sikistir(Math.round(kilo / (boy / 100) ** 2 * 10) / 10, 10, 80);
  const a = gun(ham['ameliyat-yili'], ham['ameliyat-ayi'], ham['ameliyat-gunu']), b = gun(bugun.y, bugun.a, bugun.g);
  if (a !== null && b !== null && b >= a) s[M + 'ameliyat-gun'] = Math.min(9999, b - a);
  if (girdi[M + 'alt-grup'] === 'onarim') {
    const kalkti = girdi[M + 'sinir-kalkti'];
    if (kalkti === 'evet') s[M + 'cerrah-siniri'] = 'kalkti';
    else if (kalkti === 'hayir' && !DORT.some((x) => bakilmadi(girdi[x]))) s[M + 'cerrah-siniri'] = DORT.some((x) => typeof girdi[x] === 'object') ? 'yazi-eksik' : 'suruyor-tam-yazili';
    // Sınır sürerken yük izni cerrahın yazdığı yükten okunur, ayrıca sorulmaz.
    if ((s[M + 'cerrah-siniri'] ?? girdi[M + 'cerrah-siniri']) === 'suruyor-tam-yazili' && typeof girdi[M + 'cerrah-yuk'] === 'string') s[O + 'yuk-izni'] = { yok: 'yasak', kismi: 'kismi', tam: 'sinirsiz' }[girdi[M + 'cerrah-yuk']];
  }
  // Uzatma eksiği: karşı dize göre. Karşı diz hastaysa 0 dereceye göre. İki ölçümden büyük eksik geçer.
  const h = [ham['acilma-hasta-1'], ham['acilma-hasta-2']].filter(sayi), k = girdi[O + 'oteki-diz'] === 'hasta' ? 0 : ham['acilma-oteki'];
  if (h.length === 2 && sayi(k)) s[O + 'diz-uzatma-eksigi'] = sikistir(Math.ceil(Math.max(...h) - k), 0, 60);
  if (sayi(ham['bukme-oteki']) && sayi(girdi[O + 'diz-bukme'])) s[M + 'diz-bukme-farki'] = Math.max(0, ham['bukme-oteki'] - girdi[O + 'diz-bukme']);
  const enIyi = (yan) => { const l = [1, 2, 3].map((n) => ham[`guc-${yan}-${n}`]).filter(sayi); return l.length === 3 ? Math.max(...l) : null; };
  const gh = enIyi('hasta'), go = enIyi('oteki');
  if (gh !== null && go > 0) s[M + 'on-uyluk-guc-orani'] = oran(gh, go);
  if (sayi(ham['sicrama-hasta']) && ham['sicrama-oteki'] > 0) s[M + 'sicrama-orani'] = oran(ham['sicrama-hasta'], ham['sicrama-oteki']);
  return s;
}
