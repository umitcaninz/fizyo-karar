// Aritmetik değerler. Kullanıcı ham ölçümü girer, farkı ve oranı program hesaplar.
// Yuvarlama güvenli yana: kuvvet ve sıçrama oranı aşağı, ekstansiyon eksiği yukarı.
const O = 'ortak.girdi.', M = 'on-capraz.girdi.';
const yan = (id, ad, birim, enaz, encok, adim) => ['hasta', 'oteki'].map((y) => ({ id: `${id}-${y}`, ad: `${y === 'hasta' ? 'Ameliyatlı' : 'Öteki'} ${ad}`, birim, enaz, encok, adim }));
export const HAM = [
  ...yan('acilma', 'diz: tam ekstansiyona kalan açı. Hiperekstansiyonda eksi', 'derece', -20, 60, 'uzatma'),
  ...yan('kuvvet', 'bacak, en iyi deneme', 'kg ya da N', 0, 2000, 'kuvvet'),
  ...yan('sicrama', 'bacak, en uzun sıçrama', 'cm', 0, 400, 'sicrama'),
];
const sayi = (x) => typeof x === 'number' && Number.isFinite(x), sikistir = (x, a, b) => Math.min(b, Math.max(a, x));
const oran = (hasta, oteki) => sikistir(Math.floor((hasta / oteki) * 100 + 1e-9), 0, 200);
export function hesapla(ham) {
  const s = {}, iki = (id) => [ham[`${id}-hasta`], ham[`${id}-oteki`]];
  const [ah, ao] = iki('acilma'), [kh, ko] = iki('kuvvet'), [sh, so] = iki('sicrama');
  if (sayi(ah) && sayi(ao)) s[O + 'diz-uzatma-eksigi'] = sikistir(Math.ceil(ah - ao), 0, 60);
  if (sayi(kh) && ko > 0) s[M + 'kuadriseps-orani'] = oran(kh, ko);
  if (sayi(sh) && so > 0) s[M + 'sicrama-orani'] = oran(sh, so);
  return s;
}
