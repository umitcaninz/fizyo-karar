// Aritmetikle bulunan değerler. Kullanıcı ham ölçümü girer, farkı ve hızı program hesaplar.
const t = (id, ad) => ({ id: 'tansiyon-' + id, ad: 'Büyük tansiyon, ' + ad, birim: 'mmHg', enaz: 50, encok: 260, adim: 'dogrulma' });
const s = (n) => ({ id: 'sure-' + n, ad: `10 metre süresi, ${n}. yürüyüş`, birim: 'saniye', enaz: 1, encok: 600, adim: 'hiz' });
const a = (id, ad, adim) => ({ id, ad, birim: 'derece', enaz: -90, encok: 180, adim });
export const HAM = [
  t('yatarken', 'yatarken'), t('oturunca-1', 'oturunca 1. dakika'), t('oturunca-3', 'oturunca 3. dakika'), t('ayakta-1', 'ayakta 1. dakika'), t('ayakta-3', 'ayakta 3. dakika'),
  { id: 'disa-donus-etkilenen', ad: 'Pasif dışa dönüş, etkilenen omuz', birim: 'derece', enaz: 0, encok: 100, adim: 'omuz-aciklik' },
  { id: 'disa-donus-obur', ad: 'Pasif dışa dönüş, öbür omuz', birim: 'derece', enaz: 0, encok: 100, adim: 'omuz-aciklik' },
  s(1), s(2), s(3),
  ...[['dinlenme', 'dinlenirken'], ['hareket', 'hareket ederken'], ['gece', 'gece']].map(([id, ad]) => ({ id: 'omuz-agri-' + id, ad: 'Omuz ağrısı, ' + ad, birim: '0-10', enaz: 0, encok: 10, adim: 'omuz-agrisi' })),
  { id: 'baldir-hizli', ad: 'Baldır, hızlı germede takıldığı açı', birim: 'derece', enaz: -60, encok: 45, adim: 'bacak-hiz' },
  a('omuz-yavas', 'Omuz dışa dönüş, yavaşta ulaştığı açı', 'omuz-hiz'), a('omuz-hizli', 'Omuz dışa dönüş, hızlıda takıldığı açı', 'omuz-hiz'),
  a('dirsek-yavas', 'Dirsek, yavaşta ulaştığı açı', 'kol-hiz'), a('dirsek-hizli', 'Dirsek, hızlıda takıldığı açı', 'kol-hiz'),
  a('bilek-parmak-yavas', 'Bilek ve parmak, yavaşta ulaştığı açı', 'kol-hiz'), a('bilek-parmak-hizli', 'Bilek ve parmak, hızlıda takıldığı açı', 'kol-hiz'),
];
const sayi = (x) => typeof x === 'number', sinir = (x, enaz, encok) => Math.min(encok, Math.max(enaz, x));
// Eksik ham ölçümde değer yazılmaz, soru açık kalır. Düşme ve fark yukarı, açıklık ve hız aşağı yuvarlanır.
export function hesapla(ham, girdi) {
  const c = {}, yatarken = ham['tansiyon-yatarken'];
  if (sayi(yatarken)) {
    const dik = ['oturunca-1', 'oturunca-3', 'ayakta-1', 'ayakta-3'].map((x) => ham['tansiyon-' + x]), dusus = Math.max(...dik.filter(sayi).map((x) => yatarken - x));
    // Ayağa kalkamayanda oturuş yeter; ama iki oturuş ölçümü tamamlanmadan "düşme yok" denmez.
    if (dusus >= 20 || (sayi(dik[0]) && sayi(dik[1]))) c['inme.girdi.dogrulma-dusus'] = sinir(Math.ceil(dusus), 0, 120);
  }
  const etk = ham['disa-donus-etkilenen'], obur = ham['disa-donus-obur'];
  if (sayi(etk)) c['ortak.girdi.omuz-disa-donus'] = Math.floor(etk);
  if (sayi(etk) && sayi(obur)) c['inme.girdi.omuz-disa-donus-farki'] = sinir(Math.ceil(obur - etk), 0, 90);
  const sure = [1, 2, 3].map((n) => ham['sure-' + n]);
  if (sure.every((x) => sayi(x) && x > 0)) c['inme.girdi.hiz'] = sinir(Math.floor(3000 / (sure[0] + sure[1] + sure[2]) + 1e-9) / 100, 0, 3);
  const agri = ['dinlenme', 'hareket', 'gece'].map((x) => ham['omuz-agri-' + x]);
  if (agri.every(sayi)) c['inme.girdi.omuz-agrisi'] = Math.ceil(Math.max(...agri));
  // Yavaş ve hızlı germe farkı. Baldırın yavaş açısı baldır boyu ölçümünden gelir; hızlı açı daha büyükse fark 0'dır.
  const yavas = girdi['ortak.girdi.ayak-bilegi-yukari-diz-duz'], F = 'inme.girdi.germe-farki-';
  if (sayi(yavas) && sayi(ham['baldir-hizli'])) c[F + 'baldir'] = Math.floor(Math.max(0, yavas - ham['baldir-hizli']));
  for (const x of ['omuz', 'dirsek', 'bilek-parmak']) if (sayi(ham[x + '-yavas']) && sayi(ham[x + '-hizli'])) c[F + x] = sinir(Math.floor(Math.abs(ham[x + '-yavas'] - ham[x + '-hizli'])), 0, 180);
  return c;
}
// Kararı veren tansiyon ölçümü sayılarıyla: ekranın üstünde ve hekime giden notta aynı cümle durur
export function olcumYazi(id, ham, girdi) {
  const d = girdi['inme.girdi.dogrulma-dusus']; if (id !== 'inme.girdi.dogrulma-dusus' || !sayi(d) || d <= 0) return null;
  const y = ham['tansiyon-yatarken'], en = [['oturunca', 1], ['oturunca', 3], ['ayakta', 1], ['ayakta', 3]].map(([p, n]) => ({ p, n, x: ham[`tansiyon-${p}-${n}`] })).filter((q) => sayi(q.x)).sort((a, b) => a.x - b.x)[0];
  if (!sayi(y) || !en || Math.ceil(y - en.x) !== d) return `Doğrulunca büyük tansiyon ${d} mmHg düştü`;
  return `${en.p === 'ayakta' ? 'Ayağa kalkınca' : 'Oturunca'} büyük tansiyon ${d} mmHg düştü (yatarken ${y}, ${en.n}. dakikada ${en.x})`;
}
// Askının taşıyacağı en çok ağırlık: kilonun %40'ı (KNGF 2014)
export function yuk(ad, girdi, bicim) {
  const kilo = girdi['ortak.girdi.kilo'];
  if (ad !== 'aski' || bicim !== 'askili-bant' || !sayi(kilo)) return null;
  return { metin: `Askı en çok ${String(Math.floor(kilo * 4 + 1e-9) / 10).replace('.', ',')} kg taşır (${String(kilo).replace('.', ',')} kg'nin %40'ı).`, dayanak: 'kaynak', kaynak: ['kngf14'] };
}
