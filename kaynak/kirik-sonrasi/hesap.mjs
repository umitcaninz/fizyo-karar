// Aritmetikle bulunan değerler. Kullanıcı ham ölçümü girer, sonucu program hesaplar. Kural metni: ağacın `tanimlar` alanı ve kirik-sonrasi.md bölüm 4-5.
const K = 'kirik-sonrasi.girdi.', O = 'ortak.girdi.';
const aci = (id, ad, adim) => ({ id, ad, birim: 'derece', enaz: -60, encok: 100, adim }), kg = (id, ad, adim) => ({ id, ad, birim: 'kg', enaz: 0, encok: 80, adim });
export const HAM = [
  ...[['bukme', 'Bükme'], ['geri', 'Geri bükme'], ['yukari', 'Avuç yukarı'], ['asagi', 'Avuç aşağı']].flatMap(([k, ad]) => [1, 2].map((n) => aci(`aci-${k}-${n}`, `${ad}, ${n}. ölçüm`, 'bilek-aci'))),
  aci('pasif-aci', 'En çok eksik yönde pasif açı', 'bilek-pasif'),
  { id: 'germe-hafta', ad: 'Düzenli germe kaç hafta sürdü', birim: 'hafta', enaz: 0, encok: 104, adim: 'germe-kazanc' }, aci('germe-ilk', 'Germeye başlarken aktif açı', 'germe-kazanc'), aci('germe-simdi', 'Bugün aynı yönde aktif açı', 'germe-kazanc'),
  ...[1, 2, 3].flatMap((n) => [kg(`kavrama-kirik-${n}`, `Kırık el, ${n}. deneme`, 'kavrama'), kg(`kavrama-oteki-${n}`, `Öteki el, ${n}. deneme`, 'kavrama')]),
  { id: 'topuk-kirik', ad: 'Kırık yan, tam tekrar', birim: 'tekrar', enaz: 0, encok: 100, adim: 'topuk-yukselt' }, { id: 'topuk-oteki', ad: 'Öteki yan, tam tekrar', birim: 'tekrar', enaz: 0, encok: 100, adim: 'topuk-yukselt' },
  ...[1, 2].map((n) => ({ id: `tek-${n}`, ad: `Kırık yan, ${n}. deneme`, birim: 'saniye', enaz: 0, encok: 120, adim: 'tek-ayak' })),
  kg('diz-kirik', 'Kırık yan', 'diz-guc'), kg('diz-saglam', 'Sağlam yan', 'diz-guc'),
  { id: 'hiz-sure', ad: '10 metreyi yürüme süresi', birim: 'saniye', enaz: 1, encok: 600, adim: 'yurume-hizi' },
];
const sayi = (x) => typeof x === 'number' && Number.isFinite(x), hepsi = (l) => l.every(sayi), ort = (l) => l.reduce((a, b) => a + b, 0) / l.length;
const duz = (x) => Math.round(x * 1e6) / 1e6, asagi = (x) => Math.floor(duz(x)), yukari = (x, adim) => duz(Math.ceil(duz(x / adim)) * adim), sinirla = (x, a, b) => Math.min(b, Math.max(a, x));
// Yönler eşitlik sırasıyla: geri bükme, avuç yukarı, bükme, avuç aşağı.
const YON = [['geri-bukme', K + 'bilek-geri-bukme', 40], ['avuc-yukari', K + 'avuc-yukari', 50], ['bukme', K + 'bilek-bukme', 40], ['avuc-asagi', K + 'avuc-asagi', 50]];
// En çok eksik yön: aktif açının hedefe oranı en küçük olan. Dört açının biri bile yoksa null.
export function enEksikYon(girdi) {
  if (!hepsi(YON.map((y) => girdi[y[1]]))) return null;
  return YON.reduce((a, y) => (girdi[y[1]] / y[2] < girdi[a[1]] / a[2] ? y : a));
}
// Elle açılan, hastanın kendi açtığından küçük olamaz: biri yanlış ölçülmüştür, fark yazılmaz.
export function terslik(ham, girdi) {
  const acilar = hesapla({ ...ham, 'pasif-aci': null }, girdi), g = { ...girdi, ...acilar }, yon = enEksikYon(g), elle = ham['pasif-aci'];
  return yon && sayi(elle) && elle < g[yon[1]] ? [{ sonuc: K + 'pasif-aktif-fark', ham: ['pasif-aci'], metin: `Elle açılan (${elle}°), kendi açtığından (${g[yon[1]]}°) küçük olamaz. İkisini yeniden ölç.` }] : [];
}
// ham ve girdi: bakılan hastanın değerleri, yeti: isteğe bağlı yeti kaydı. Dönen değerler girdilere yazılır; eksik ölçümde alan dönmez.
export function hesapla(ham, girdi, yeti = {}) {
  const r = {}, g = { ...girdi }, yaz = (id, x) => { r[id] = x; g[id] = x; };
  for (const [k, id] of [['bukme', 'bilek-bukme'], ['geri', 'bilek-geri-bukme'], ['yukari', 'avuc-yukari'], ['asagi', 'avuc-asagi']]) { const l = [ham[`aci-${k}-1`], ham[`aci-${k}-2`]]; if (hepsi(l)) yaz(K + id, asagi(ort(l))); }
  const yon = enEksikYon(g);
  if (yon) { yaz(K + 'en-eksik-yon', yon[0]); if (sayi(ham['pasif-aci']) && ham['pasif-aci'] >= g[yon[1]]) yaz(K + 'pasif-aktif-fark', sinirla(asagi(ham['pasif-aci'] - g[yon[1]]), -10, 90)); }
  const hafta = ham['germe-hafta'];
  if (sayi(hafta)) {
    if (hafta === 0) yaz(K + 'germe-4-hafta-kazanc', 'ilk-seans'); else if (hafta < 4) yaz(K + 'germe-4-hafta-kazanc', '4-hafta-dolmadi');
    else if (hepsi([ham['germe-ilk'], ham['germe-simdi']])) yaz(K + 'germe-4-hafta-kazanc', ham['germe-simdi'] - ham['germe-ilk'] < 7 ? '7-dereceden-az' : '7-ve-ustu');
  }
  const kav = (t) => [1, 2, 3].map((n) => ham[`kavrama-${t}-${n}`]);
  if (hepsi([...kav('kirik'), ...kav('oteki')])) yaz(K + 'kavrama-farki', sinirla(yukari(ort(kav('oteki')) - ort(kav('kirik')), 0.5), -60, 80));
  // %90 ve üstü yeterli; öteki yan 0 ise eksik.
  if (hepsi([ham['topuk-kirik'], ham['topuk-oteki']])) yaz(K + 'topuk-yukseltme', ham['topuk-oteki'] > 0 && ham['topuk-kirik'] * 10 >= ham['topuk-oteki'] * 9 ? 'yeterli' : 'eksik');
  if (hepsi([ham['tek-1'], ham['tek-2']])) yaz(K + 'tek-ayak-sure', asagi(Math.max(ham['tek-1'], ham['tek-2'])));
  if (hepsi([ham['diz-kirik'], ham['diz-saglam']]) && ham['diz-saglam'] > 0) yaz(K + 'diz-guc-orani', sinirla(asagi(ham['diz-kirik'] / ham['diz-saglam'] * 100), 0, 200));
  if (sayi(ham['hiz-sure']) && ham['hiz-sure'] > 0) yaz(K + 'yurume-hizi', asagi(10 / ham['hiz-sure'] * 100) / 100);
  const cas = ['cas-yatak', 'cas-sandalye', 'cas-yurume'].map((x) => g[K + x]);
  if (hepsi(cas)) yaz(K + 'cas-toplam', cas[0] + cas[1] + cas[2]);
  const kilo = g[O + 'kilo'], boy = g[O + 'boy'];
  if (hepsi([kilo, boy]) && boy > 0) yaz(K + 'beden-kitle-indeksi', yukari(kilo / (boy / 100) ** 2, 0.1));
  const c = crps(g); if (c) yaz(K + 'crps', c);
  // Tek basamaklı komut hem girdi hem yetidir, bir kez sorulur.
  const komut = yeti['anlama-komut'];
  if (g[O + 'anlama-komut'] == null && typeof komut === 'string') yaz(O + 'anlama-komut', komut === 'var' ? 'var' : 'yok');
  return r;
}
// Kuşku: orantısız ağrı VE yakınma 3-4 küme VE bulgu 2-4 küme VE daha iyi açıklayan neden yok. Bir parça tutmuyorsa kuşku yok.
// Yakınma alınamıyor ya da başka neden bilinmiyorsa "yapamıyor" döner, ağaç yalnız bulguya bakar.
function crps(g) {
  const a = g[K + 'crps-orantisiz-agri'], y = g[K + 'crps-yakinma-kumesi'], b = g[K + 'crps-bulgu-kumesi'], n = g[K + 'crps-baska-neden'];
  if (a === 'yok' || n === 'var' || (sayi(y) && y < 3) || (sayi(b) && b < 2)) return 'yok';
  if ([a, y, n].some((x) => x && typeof x === 'object' && ['yapamiyor', 'bilinmiyor'].includes(x.durum))) return { durum: 'yapamiyor', neden: 'hasta' };
  return a === 'var' && sayi(y) && sayi(b) && n === 'yok' ? 'kusku' : null;
}
// Kart üstünde: cerrahın yazdığı kısmi yük sınırının kg ve vücut ağırlığı karşılığı. Sınırı aşmamak için kg aşağı yuvarlanır.
export function yuk(ad, girdi, bicim) {
  if (ad !== 'kismi-yuk' || !['baskul', 'baskul-sesli'].includes(bicim) || girdi[K + 'izin-yuk'] !== 'kismi-sinir-yazili') return null;
  const kilo = girdi[O + 'kilo'], sinir = girdi[K + 'yuk-siniri-kg'], yuzde = girdi[K + 'yuk-siniri-yuzde'];
  if (sayi(sinir)) return { metin: sayi(kilo) && kilo > 0 ? `Yazılan sınır ${sinir} kg. Vücut ağırlığına (${kilo} kg) oranı yaklaşık %${Math.round(sinir / kilo * 100)}.` : `Yazılan sınır ${sinir} kg.`, dayanak: 'bizim' };
  if (sayi(yuzde) && sayi(kilo)) return { metin: `Yazılan sınır: vücut ağırlığına (${kilo} kg) oranı %${yuzde}. Baskülde en çok ${asagi(kilo * yuzde / 100)} kg.`, dayanak: 'bizim' };
  return null;
}
// Kırık ya da ameliyattan bugüne geçen tam hafta. Kayıt içindir, izin yerine geçmez. Tarihler: YYYY-AA-GG.
export function gecenHafta(tarih, bugun) { const f = (Date.parse(bugun) - Date.parse(tarih)) / 864e5; return f >= 0 ? Math.floor(Math.round(f) / 7) : null; }
