// Aritmetikle bulunan değerler. Kullanıcı ham ölçümü girer, farkı program hesaplar.
const R2 = 'ortak.girdi.ayak-bilegi-yukari-diz-duz';
export const HAM = [
  { id: 'r1-1', ad: 'Takıldığı açı (R1), 1. ölçüm', birim: 'derece', enaz: -60, encok: 45, taraf: true, adim: 'hizli-germe' },
  { id: 'r1-2', ad: 'Takıldığı açı (R1), 2. ölçüm', birim: 'derece', enaz: -60, encok: 45, taraf: true, adim: 'hizli-germe' },
];
const sayi = (x) => typeof x === 'number';
// ham ve girdi: bakılan tek bacağın değerleri. Dönen değerler girdilere yazılır.
export function hesapla(ham, girdi) {
  if (!sayi(girdi[R2]) || !sayi(ham['r1-1'])) return {};
  const f = [ham['r1-1'], ham['r1-2']].filter(sayi).map((r) => Math.max(0, girdi[R2] - r));
  return { 'cp.girdi.baldir-germe-farki': Math.min(60, ...f), 'cp.girdi.germe-farki-yinelendi': f.length > 1 ? 'evet' : 'hayir' };
}
// Kart üstünde hastaya göre hesaplanan yük (Scholtes 2008: 8 tekrarlık yük, kilonun yüzdesi; yelekte bunun %75'i).
export function yuk(ad, girdi, bicim) {
  const kilo = girdi['ortak.girdi.kilo'], y = { I: 35, II: 30, III: 25 }[girdi['cp.girdi.gmfcs']];
  if (ad !== 'scholtes' || bicim !== 'yelekle' || !sayi(kilo) || !y) return null;
  const t = (n) => String(Math.round(n * 10) / 10).replace('.', ',');
  return { metin: `2. haftadan sonra 8 tekrarlık yük tahmini ${t(kilo * y / 100)} kg (${kilo} kg'nin %${y}'i). Yelekte ${t(kilo * y / 100 * 0.75)} kg.`, dayanak: 'kaynak', kaynak: ['scholtes'] };
}
// Kiloya göre ortez gereci
export function gerec(girdi) {
  const k = girdi['ortak.girdi.kilo']; if (!sayi(k)) return null;
  if (k <= 25) return { metin: `${k} kg: gereci ortez uzmanı seçer.`, dayanak: 'bizim' };
  if (k < 50) return { metin: `${k} kg: güçlendirilmiş ön kabuk.`, dayanak: 'kaynak', kaynak: ['totbid-ortez'] };
  if (k <= 70) return { metin: `${k} kg: karbon.`, dayanak: 'kaynak', kaynak: ['totbid-ortez'] };
  return { metin: `${k} kg: 70 kg üstü için kaynakta gereç yok. Ortez uzmanı ve hekim seçer.`, dayanak: 'yok' };
}
