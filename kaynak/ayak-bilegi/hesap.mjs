// Ham ölçümden bulunan değerler. Eksik ölçüm varsa boş döner, tahmin etmez.
const A = 'ayak-bilegi.girdi.';
const cevre = { birim: 'cm', enaz: 30, encok: 80 }, cm = { birim: 'cm', enaz: 0, encok: 30 }, sn = { birim: 'saniye', enaz: 0, encok: 60 }, say = { birim: 'tekrar', enaz: 0, encok: 100 };
export const HAM = [
  { id: 'cevre-once', ad: 'Önceki sekiz biçimli çevre', ...cevre, adim: 'sislik' }, { id: 'cevre-bugun', ad: 'Bugünkü sekiz biçimli çevre', ...cevre, adim: 'sislik' },
  { id: 'duvar-etkilenen', ad: 'Etkilenen yan, parmak-duvar arası', ...cm, adim: 'duvar' }, { id: 'duvar-saglam', ad: 'Sağlam yan, parmak-duvar arası', ...cm, adim: 'duvar' },
  { id: 'denge-etkilenen', ad: 'Etkilenen yan, en iyi süre', ...sn, adim: 'tek-ayak' }, { id: 'denge-saglam', ad: 'Sağlam yan, en iyi süre', ...sn, adim: 'tek-ayak' },
  { id: 'yukselt-etkilenen', ad: 'Etkilenen yan, tam tekrar', ...say, adim: 'topuk-yukseltme' }, { id: 'yukselt-saglam', ad: 'Sağlam yan, tam tekrar', ...say, adim: 'topuk-yukseltme' },
];
const sayi = (x) => typeof x === 'number';
export function hesapla(ham) {
  const s = {}, iki = (a, b) => sayi(ham[a]) && sayi(ham[b]);
  if (iki('cevre-once', 'cevre-bugun')) s[A + 'sislik-seyri'] = 100 * ham['cevre-bugun'] > 101 * ham['cevre-once'] ? 'artti' : 'artmadi';
  if (iki('duvar-etkilenen', 'duvar-saglam')) s[A + 'lunge-fark'] = Math.min(20, Math.max(0, Math.floor((ham['duvar-saglam'] - ham['duvar-etkilenen']) * 2) / 2));
  if (sayi(ham['denge-etkilenen']) && ham['denge-etkilenen'] < 10) s[A + 'tek-ayak'] = 'duramiyor';
  else if (iki('denge-etkilenen', 'denge-saglam')) s[A + 'tek-ayak'] = 10 * ham['denge-etkilenen'] >= 9 * ham['denge-saglam'] ? 'benzer' : 'erken';
  if (iki('yukselt-etkilenen', 'yukselt-saglam') && ham['yukselt-saglam'] > 0) s[A + 'topuk-yukseltme'] = 10 * ham['yukselt-etkilenen'] >= 9 * ham['yukselt-saglam'] ? 'yeterli' : 'eksik';
  return s;
}
