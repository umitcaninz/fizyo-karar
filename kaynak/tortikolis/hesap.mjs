// İki yanın ham ölçümünden fark. Kısa yana az dönen, karşı yana az eğilen boyun beklenir; ters yöndeki fark 0 sayılır.
const G = 'tortikolis.girdi.';
const h = (id, ad, birim, encok, adim) => ({ id, ad, birim, enaz: 0, encok, adim });
export const HAM = [
  h('rot-kisa', 'Çene kısa SKM yanına, pasif rotasyon', 'derece', 130, 'pasif-rotasyon'), h('rot-karsi', 'Çene karşı yana, pasif rotasyon', 'derece', 130, 'pasif-rotasyon'),
  h('lat-karsi', 'Baş karşı yana, pasif lateral fleksiyon', 'derece', 90, 'pasif-lateral'), h('lat-kisa', 'Baş kısa SKM yanına, pasif lateral fleksiyon', 'derece', 90, 'pasif-lateral'),
  h('mfs-kisa', 'Kısa SKM yanının puanı', 'puan', 5, 'mfs'), h('mfs-karsi', 'Karşı yanın puanı', 'puan', 5, 'mfs'),
];
const sayi = (x) => typeof x === 'number', fark = (a, b, enc) => Math.min(enc, Math.max(0, Math.round(a - b)));
export function hesapla(ham) {
  const o = {};
  if (sayi(ham['rot-kisa']) && sayi(ham['rot-karsi'])) o[G + 'rot-fark'] = fark(ham['rot-karsi'], ham['rot-kisa'], 100);
  if (sayi(ham['lat-kisa']) && sayi(ham['lat-karsi'])) o[G + 'lat-fark'] = fark(ham['lat-kisa'], ham['lat-karsi'], 60);
  if (sayi(ham['mfs-kisa']) && sayi(ham['mfs-karsi'])) o[G + 'mfs-fark'] = fark(ham['mfs-kisa'], ham['mfs-karsi'], 5);
  return o;
}
