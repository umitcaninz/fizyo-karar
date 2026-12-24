// Ham süre ve tansiyondan puan. Süre sınırları: Stanford kısa fiziksel performans formu.
const h = (id, ad, birim, enaz, encok, adim) => ({ id, ad, birim, enaz, encok, taraf: false, adim });
export const HAM = [
  h('yatar-buyuk', 'Yatarken büyük tansiyon', 'mmHg', 60, 260, 'tansiyon'), h('yatar-kucuk', 'Yatarken küçük tansiyon', 'mmHg', 30, 160, 'tansiyon'),
  h('ayakta-buyuk', 'Ayakta ilk 3 dakikanın en düşük büyük tansiyonu', 'mmHg', 40, 260, 'tansiyon'), h('ayakta-kucuk', 'Ayakta ilk 3 dakikanın en düşük küçük tansiyonu', 'mmHg', 20, 160, 'tansiyon'),
  h('ayak-yan-yana', 'Ayaklar bitişik durma', 'sn', 0, 10, 'denge-durusu'), h('yari-tandem', 'Yarı tandem durma', 'sn', 0, 10, 'denge-durusu'), h('tandem', 'Tandem durma', 'sn', 0, 10, 'denge-durusu'),
  h('dort-metre-1', '4 metre, 1. deneme', 'sn', 0.5, 120, 'dort-metre'), h('dort-metre-2', '4 metre, 2. deneme', 'sn', 0.5, 120, 'dort-metre'),
  h('bes-kalk', '5 kez otur-kalk süresi', 'sn', 3, 120, 'bes-kalk'),
];
const s = (x) => typeof x === 'number', G = 'dusme.girdi.';
export function hesapla(ham, girdi) {
  const c = {};
  for (const [a, enc] of [['buyuk', 120], ['kucuk', 80]]) if (s(ham['yatar-' + a]) && s(ham['ayakta-' + a])) c[G + 'dusus-' + a] = Math.min(enc, Math.max(0, Math.ceil(ham['yatar-' + a] - ham['ayakta-' + a])));
  const yan = ham['ayak-yan-yana'], yari = ham['yari-tandem'], tan = ham.tandem;
  if (s(yan)) { if (yan < 10) c[G + 'denge-puan'] = 0; else if (s(yari)) { if (yari < 10) c[G + 'denge-puan'] = 1; else if (s(tan)) c[G + 'denge-puan'] = 2 + (tan >= 10 ? 2 : tan >= 3 ? 1 : 0); } }
  const yur = [ham['dort-metre-1'], ham['dort-metre-2']].filter(s);
  if (yur.length) { const x = Math.min(...yur); c[G + 'yurume-puan'] = x < 4.82 ? 4 : x <= 6.2 ? 3 : x <= 8.7 ? 2 : 1; }
  const kalk = ham['bes-kalk'];
  if (s(kalk)) c[G + 'kalkma-puan'] = kalk <= 11.19 ? 4 : kalk <= 13.69 ? 3 : kalk <= 16.69 ? 2 : kalk <= 60 ? 1 : 0;
  const p = ['denge-puan', 'yurume-puan', 'kalkma-puan'].map((x) => c[G + x] ?? girdi?.[G + x]);
  if (p.every(s)) c[G + 'sppb'] = p[0] + p[1] + p[2];
  return c;
}
