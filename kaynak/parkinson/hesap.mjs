// 10 metre yürüme süresi ve adım sayısından hız ve tempo; yatarak ve doğrulunca ölçülen tansiyondan düşüş.
const P = 'parkinson.girdi.', sayi = (x) => typeof x === 'number' && Number.isFinite(x);
export const HAM = [
  { id: 'dogrulunca-ust', ad: 'Doğrulunca en düşük büyük tansiyon', birim: 'mmHg', enaz: 40, encok: 260, adim: 'tansiyon' },
  { id: 'dogrulunca-alt', ad: 'Doğrulunca en düşük küçük tansiyon', birim: 'mmHg', enaz: 20, encok: 160, adim: 'tansiyon' },
  { id: 'yurume-sure', ad: '10 metre süresi', birim: 'saniye', enaz: 3, encok: 120, adim: 'hiz' },
  { id: 'yurume-adim', ad: '10 metredeki adım sayısı', birim: 'adım', enaz: 5, encok: 120, adim: 'hiz' },
];
export function hesapla(ham, girdi) {
  const c = {};
  if (sayi(ham['yurume-sure'])) { c[P + 'hiz'] = Math.min(3, Math.floor(1000 / ham['yurume-sure'] + 1e-9) / 100); if (sayi(ham['yurume-adim'])) c[P + 'kadans'] = Math.min(200, Math.floor((ham['yurume-adim'] * 60) / ham['yurume-sure'] + 1e-9)); }
  for (const [y, enc] of [['ust', 120], ['alt', 80]]) if (sayi(girdi[P + 'dinlenme-' + y]) && sayi(ham['dogrulunca-' + y])) c[P + 'dusus-' + y] = Math.min(enc, Math.max(0, girdi[P + 'dinlenme-' + y] - ham['dogrulunca-' + y]));
  return c;
}
// Doğrulma tansiyonu sayılarıyla: ekranın üstünde ve hekime giden notta aynı cümle durur
export function olcumYazi(id, ham, girdi) {
  const y = /^parkinson\.girdi\.dusus-(ust|alt)$/.exec(id)?.[1], d = girdi[id]; if (!y || !sayi(d) || d <= 0) return null;
  const once = girdi[P + 'dinlenme-' + y], son = ham['dogrulunca-' + y];
  return `Doğrulunca ${y === 'ust' ? 'büyük' : 'küçük'} tansiyon ${d} mmHg düştü${sayi(once) && sayi(son) && once - son === d ? ` (dinlenirken ${once}, doğrulunca ${son})` : ''}`;
}
// Metronom: rahat temposu ve dışarıda çıkılacak en yüksek tempo (%10 üstü, donması olmayan hasta)
export function yuk(ad, girdi, bicim) {
  const x = girdi[P + 'kadans'];
  if (ad !== 'metronom' || !['metronom', 'sayarak'].includes(bicim) || !sayi(x) || x < 40) return null;
  return { metin: `Dakikada ${x} vuruşla başla, dışarıda en çok ${Math.floor(x * 1.1 + 1e-9)}.`, dayanak: 'kaynak', kaynak: ['avrupa-2014'] };
}
