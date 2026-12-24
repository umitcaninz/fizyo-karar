// Aritmetikle bulunan değerler. Kullanıcı ham ölçümü girer, hesabı program yapar.
const G = 'ortak.girdi.';
export const HAM = [
  { id: 'uzatma-1', ad: 'Uzatma eksiği, 1. ölçüm', birim: 'derece', enaz: 0, encok: 60, adim: 'uzatma' },
  { id: 'uzatma-2', ad: 'Uzatma eksiği, 2. ölçüm', birim: 'derece', enaz: 0, encok: 60, adim: 'uzatma' },
  { id: 'bukme-1', ad: 'Bükme, 1. ölçüm', birim: 'derece', enaz: 0, encok: 160, adim: 'bukme' },
  { id: 'bukme-2', ad: 'Bükme, 2. ölçüm', birim: 'derece', enaz: 0, encok: 160, adim: 'bukme' },
  { id: 'yuru4m-1', ad: '4 metre yürüme, 1. deneme', birim: 'sn', enaz: 1, encok: 300, adim: 'yurume-hizi' },
  { id: 'yuru4m-2', ad: '4 metre yürüme, 2. deneme', birim: 'sn', enaz: 1, encok: 300, adim: 'yurume-hizi' },
  { id: 'boy-sag', ad: 'Sağ bacak boyu', birim: 'cm', enaz: 30, encok: 150, adim: 'yuruyus' },
  { id: 'boy-sol', ad: 'Sol bacak boyu', birim: 'cm', enaz: 30, encok: 150, adim: 'yuruyus' },
];
const sayi = (x) => typeof x === 'number' && Number.isFinite(x), sinir = (x, a, b) => Math.min(b, Math.max(a, x));
const asagi = (x, adim = 1) => Math.round(Math.floor(x / adim + 1e-9) * adim * 10) / 10, yukari = (x, adim = 1) => Math.round(Math.ceil(x / adim - 1e-9) * adim * 10) / 10;
const orta = (l) => l.reduce((a, b) => a + b, 0) / l.length;
// Ondalık bir basamağa yuvarlanır ama 30 sınırı yuvarlamayla geçilmez (29,96 ekranda 29,9 kalır).
export function bki(kilo, boy) { const x = kilo / (boy / 100) ** 2, y = Math.round(x * 10) / 10; return sinir(x < 30 - 1e-9 ? Math.min(y, 29.9) : y, 10, 80); }
export function hesapla(ham = {}, girdi = {}) {
  const s = {}, al = (...a) => a.map((x) => ham[x]).filter(sayi);
  const k = girdi[G + 'kilo'], b = girdi[G + 'boy'];
  if (sayi(k) && sayi(b)) s[G + 'bki'] = bki(k, b);
  else { const o = [k, b].find((x) => ['yapamiyor', 'bilinmiyor'].includes(x?.durum)); if (o) s[G + 'bki'] = { ...o }; }
  const u = al('uzatma-1', 'uzatma-2'); if (u.length) s[G + 'diz-uzatma-eksigi'] = yukari(orta(u));
  const d = al('bukme-1', 'bukme-2'); if (d.length) s[G + 'diz-bukme'] = asagi(orta(d));
  const y = al('yuru4m-1', 'yuru4m-2').filter((x) => x > 0); if (y.length) s[G + 'yurume-hizi'] = sinir(asagi(4 / Math.min(...y), 0.1), 0, 3);
  const l = al('boy-sag', 'boy-sol'); if (l.length === 2) s[G + 'bacak-boy-farki'] = sinir(yukari(Math.abs(l[0] - l[1]), 0.5), 0, 10);
  return s;
}
