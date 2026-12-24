// Fizyoterapist açıları girer, fark ve yüzdeyi program hesaplar.
export const HAM = [
  { id: 'pasif-pif', ad: 'Pasif PIF fleksiyonu', birim: 'derece', enaz: 0, encok: 120, taraf: false, adim: 'pasif-aktif' },
  { id: 'pasif-dif', ad: 'Pasif DIF fleksiyonu', birim: 'derece', enaz: 0, encok: 100, taraf: false, adim: 'pasif-aktif' },
  { id: 'aktif-pif', ad: 'Aktif PIF fleksiyonu', birim: 'derece', enaz: 0, encok: 120, taraf: false, adim: 'pasif-aktif' },
  { id: 'aktif-dif', ad: 'Aktif DIF fleksiyonu', birim: 'derece', enaz: 0, encok: 100, taraf: false, adim: 'pasif-aktif' },
  { id: 'tam-hasta', ad: 'Yaralı parmak, toplam aktif hareket', birim: 'derece', enaz: 0, encok: 320, taraf: false, adim: 'toplam-aktif' },
  { id: 'tam-karsi', ad: 'Karşı elde aynı parmak, toplam aktif hareket', birim: 'derece', enaz: 1, encok: 320, taraf: false, adim: 'toplam-aktif' },
];
const sayi = (x) => typeof x === 'number';
// Elle bükülen, hastanın kendi büktüğünden küçük olamaz: biri yanlış ölçülmüştür, fark yazılmaz.
export function terslik(ham) {
  return ['pif', 'dif'].flatMap((e) => {
    const elle = ham['pasif-' + e], kendi = ham['aktif-' + e];
    return sayi(elle) && sayi(kendi) && elle < kendi ? [{ sonuc: 'el-tendon.girdi.pas-akt-fark', ham: ['pasif-' + e, 'aktif-' + e], metin: `${e.toUpperCase()} elle bükülen (${elle}°), kendi büktüğünden (${kendi}°) küçük olamaz. İkisini yeniden ölç.` }] : [];
  });
}
// Fark = (pasif PIF + DIF) - (aktif PIF + DIF), sıfırın altına inmez. Yüzde = yaralı parmak / karşı parmak, aşağı yuvarlanır. Eksik ölçümde değer yazılmaz.
export function hesapla(ham) {
  const s = {}, a = ['pasif-pif', 'pasif-dif', 'aktif-pif', 'aktif-dif'].map((x) => ham[x]);
  if (a.every(sayi) && !terslik(ham).length) s['el-tendon.girdi.pas-akt-fark'] = Math.max(0, a[0] + a[1] - a[2] - a[3]);
  if (sayi(ham['tam-hasta']) && sayi(ham['tam-karsi']) && ham['tam-karsi'] > 0) s['el-tendon.girdi.tam-yuzde'] = Math.min(150, Math.floor((100 * ham['tam-hasta']) / ham['tam-karsi']));
  return s;
}
