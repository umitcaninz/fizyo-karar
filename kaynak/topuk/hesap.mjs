// Aritmetikle bulunan değerler (topuk.md bölüm 3 ve 4, ağacın "tanimlar" alanı). Kullanıcı ham ölçümü girer.
const G = 'ortak.girdi.', T = 'topuk.girdi.';
const aci = { birim: 'derece', enaz: -60, encok: 45 }, agri = { birim: '0-10', enaz: 0, encok: 10 }, say = { birim: 'tekrar', enaz: 0, encok: 100 };
export const HAM = [
  { id: 'azalma-ilk', ad: 'İlk kayıttaki ilk adım ağrısı (ilk seansta bugünkü puan)', ...agri, adim: 'ilk-adim' },
  { id: 'duz-1', ad: 'Diz düz, 1. ölçüm', ...aci, adim: 'bilek-duz' },
  { id: 'duz-2', ad: 'Diz düz, 2. ölçüm', ...aci, adim: 'bilek-duz' },
  { id: 'bukuk-1', ad: 'Diz bükük, 1. ölçüm', ...aci, adim: 'bilek-bukuk' },
  { id: 'bukuk-2', ad: 'Diz bükük, 2. ölçüm', ...aci, adim: 'bilek-bukuk' },
  { id: 'bant-once', ad: 'Bant öncesi, 10 adımda ağrı', ...agri, adim: 'bant-yaniti' },
  { id: 'bant-sonra', ad: 'Bant sonrası, 10 adımda ağrı', ...agri, adim: 'bant-yaniti' },
  { id: 'yukselt-agrili', ad: 'Ağrılı yan, tam tekrar', ...say, adim: 'topuk-yukselt' },
  { id: 'yukselt-karsi', ad: 'Karşı yan, tam tekrar', ...say, adim: 'topuk-yukselt' },
];
const sayi = (x) => typeof x === 'number';
// Beklenen tekrar: en küçük yaş, erkek, kadın (HSS 2023, s. 8). 30 altı ve 89 üstünde norm yok.
const NORM = [[80, 10, 13], [70, 14, 16], [60, 19, 19], [50, 23, 21], [40, 28, 24], [30, 32, 27]];
export function beklenen(yas, cinsiyet) {
  if (!sayi(yas) || yas < 30 || yas > 89 || !['erkek', 'kadin'].includes(cinsiyet)) return null;
  return NORM.find((n) => yas >= n[0])[cinsiyet === 'erkek' ? 1 : 2];
}
// Yeterli: sayı norma eşit ya da üstünde VE karşı yanın %90'ı ya da üstünde. Eksik ölçüm varsa boş döner, tahmin etmez.
function yukseltme(ham, girdi) {
  const n = ham['yukselt-agrili'], k = ham['yukselt-karsi'], yas = girdi[G + 'yas'], iki = girdi[T + 'iki-tarafli'];
  if (!sayi(n) || !sayi(yas)) return null;
  const normVar = yas >= 30 && yas <= 89, b = beklenen(yas, girdi[G + 'cinsiyet']);
  const norm = !normVar ? 'atla' : b === null ? null : n >= b;
  // Tam sayıyla karşılaştırılır: 10n >= 9k. Karşı yan 0 ise oran kurulamaz.
  const oran = iki === 'evet' ? 'atla' : iki !== 'hayir' || !sayi(k) || k === 0 ? null : 10 * n >= 9 * k;
  if (norm === false || oran === false) return 'eksik';
  if (norm === null || oran === null || (norm === 'atla' && oran === 'atla')) return null;
  return 'yeterli';
}
export function hesapla(ham, girdi) {
  const s = {}, ilk = ham['azalma-ilk'], bugun = girdi[T + 'ilk-adim-agri'], orta = (a, b) => Math.floor((a + b) / 2);
  if (sayi(ilk) && sayi(bugun)) s[T + 'ilk-adim-azalma'] = ilk - bugun;
  if (sayi(ham['duz-1']) && sayi(ham['duz-2'])) s[G + 'ayak-bilegi-yukari-diz-duz'] = orta(ham['duz-1'], ham['duz-2']);
  if (sayi(ham['bukuk-1']) && sayi(ham['bukuk-2'])) s[G + 'ayak-bilegi-yukari-diz-bukuk'] = orta(ham['bukuk-1'], ham['bukuk-2']);
  if (sayi(ham['bant-once']) && sayi(ham['bant-sonra'])) s[T + 'bant-yaniti'] = ham['bant-once'] - ham['bant-sonra'] >= 2 ? 'var' : 'yok';
  const y = yukseltme(ham, girdi); if (y) s[T + 'topuk-yukseltme'] = y;
  const kg = girdi[G + 'kilo'], cm = girdi[G + 'boy'];
  if (sayi(kg) && sayi(cm) && cm > 0) s[T + 'beden-kitle-indeksi'] = Math.round(kg / (cm / 100) ** 2 * 10) / 10;
  return s;
}
