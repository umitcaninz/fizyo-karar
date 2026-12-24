// Aritmetikle bulunan değerler. Kullanıcı ham ölçümü girer, kaybı ve farkı program hesaplar. Kurallar omuz.md bölüm 4 ve 4.1.
const G = 'ortak.girdi.', O = 'omuz.girdi.';
const aci = (id, ad, adim, encok = 180) => ({ id, ad, birim: 'derece', enaz: 0, encok, adim });
export const HAM = [
  aci('dis-oteki', 'Öbür omuz, dışa dönüş', 'elle-dis-donus', 110),
  aci('one-bakilan', 'Yakınmalı omuz, elle öne kaldırma', 'elle-one-kaldirma'), aci('one-oteki', 'Öbür omuz, elle öne kaldırma', 'elle-one-kaldirma'),
  aci('yana-bakilan', 'Yakınmalı omuz, elle yana açma', 'elle-yana-acma'), aci('yana-oteki', 'Öbür omuz, elle yana açma', 'elle-yana-acma'),
  aci('ic-bakilan', 'Yakınmalı omuz, elle içe dönüş', 'elle-ic-donus', 110), aci('ic-oteki', 'Öbür omuz, elle içe dönüş', 'elle-ic-donus', 110),
  { id: 'guc-bakilan', ad: 'Yakınmalı kol, dışa itme gücü', birim: 'kg ya da N', enaz: 0, encok: 999, adim: 'dis-donus-gucu' }, { id: 'guc-oteki', ad: 'Öbür kol, dışa itme gücü', birim: 'kg ya da N, aynı birim', enaz: 0, encok: 999, adim: 'dis-donus-gucu' },
  { id: 'guc-agri', ad: 'Güç testinde ağrı', birim: '0-10', enaz: 0, encok: 10, adim: 'dis-donus-gucu' },
  aci('acik-45', 'Kol 45 derece açıkken dışa dönüş', 'acildikca-dis-donus', 110), aci('acik-90', 'Kol 90 dereceye yakınken dışa dönüş', 'acildikca-dis-donus', 110),
];
const sayi = (x) => typeof x === 'number' && Number.isFinite(x);
// Kayıp = (sağlam - hasta) / sağlam x 100, yukarı yuvarlanır (25,1 = 26). Hasta taraf daha iyiyse 0. Sağlam 0 ise hesaplanmaz.
export const kayip = (hasta, saglam) => (sayi(hasta) && sayi(saglam) && saglam > 0 ? Math.max(0, Math.ceil(((saglam - hasta) * 100) / saglam - 1e-9)) : null);
// Elle açılan, hastanın kendi açtığından küçük olamaz: biri yanlış ölçülmüştür, fark yazılmaz.
export function terslik(ham, girdi) {
  const elle = ham['yana-bakilan'], kendi = girdi[G + 'omuz-aktif-acma'];
  return sayi(elle) && sayi(kendi) && elle < kendi ? [{ sonuc: O + 'etkin-edilgen-fark', ham: ['yana-bakilan'], metin: `Elle açılan (${elle}°), kendi açtığından (${kendi}°) küçük olamaz. İkisini yeniden ölç.` }] : [];
}
// En çok kaybedilen yön: dört yönün kayıp yüzdesinden en büyüğü. Eşitlikte ölçüm sırası geçerlidir. Kayıp yoksa ya da öbür omuz da yakınmalıysa yön yazılmaz.
export const YON = 'omuz.turetilen.kisitli-yon', YONLER = [['dis', 'Dışa dönüş', 'dis-donus-kaybi'], ['one', 'Öne kaldırma', 'one-kaldirma-kaybi'], ['yana', 'Yana açma', 'yana-acma-kaybi'], ['ic', 'İçe dönüş', 'ic-donus-kaybi']];
export function kisitliYon(girdi) {
  if (!['sag', 'sol'].includes(girdi[O + 'taraf'])) return null; let en = null;
  for (const [yon, ad, id] of YONLER) { const x = girdi[O + id]; if (sayi(x) && x > 0 && (!en || x > en.kayip)) en = { yon, ad, id, kayip: x }; }
  return en;
}
// ham ve girdi: yakınmalı omzun değerleri. Dönen değerler girdilere yazılır. Hesaplanamayan değer dönmez, "bakılmadı" kalır.
export function hesapla(ham, girdi) {
  const s = {}, yaz = (id, x) => { if (x != null) s[id] = x; }, asagi = (x) => (sayi(x) ? Math.floor(x) : null), iki = girdi[O + 'taraf'] === 'iki';
  const one = asagi(ham['one-bakilan']), yana = asagi(ham['yana-bakilan']), kendi = girdi[G + 'omuz-aktif-acma'];
  yaz(G + 'omuz-edilgen-one-kaldirma', one);
  // Öbür omuz da yakınmalıysa yüzde karşılaştırması yapılmaz.
  if (['sag', 'sol'].includes(girdi[O + 'taraf'])) {
    yaz(O + 'dis-donus-kaybi', kayip(girdi[G + 'omuz-edilgen-dis-donus'], asagi(ham['dis-oteki'])));
    yaz(O + 'one-kaldirma-kaybi', kayip(one ?? girdi[G + 'omuz-edilgen-one-kaldirma'], asagi(ham['one-oteki'])));
    yaz(O + 'yana-acma-kaybi', kayip(yana, asagi(ham['yana-oteki']))); yaz(O + 'ic-donus-kaybi', kayip(asagi(ham['ic-bakilan']), asagi(ham['ic-oteki'])));
  }
  if (yana != null && sayi(kendi) && !terslik(ham, girdi).length) yaz(O + 'etkin-edilgen-fark', Math.max(0, Math.ceil(yana - kendi)));
  // Güç kaybı 20'nin altı: eşit. 20 ve üstü: ağrı 4-10 ise ağrıyla, 0-3 ise belirgin.
  const a = ham['guc-bakilan'], b = ham['guc-oteki'], agri = ham['guc-agri'];
  if (!iki && sayi(a) && sayi(b) && b > 0) { const k = ((b - a) * 100) / b; if (k < 20 - 1e-9) yaz(O + 'dis-donus-gucu', 'esit'); else if (sayi(agri)) yaz(O + 'dis-donus-gucu', agri >= 4 ? 'agriyla' : 'belirgin'); }
  // 90'daki eksi 45'teki. 15 derecenin altındaki fark ölçüm hatası olabilir, "azalıyor" yazılır.
  if (sayi(ham['acik-45']) && sayi(ham['acik-90'])) yaz(O + 'acildikca-dis-donus', ham['acik-90'] - ham['acik-45'] >= 15 ? 'artiyor' : 'azaliyor');
  yaz(YON, kisitliYon({ ...girdi, ...s })?.yon);
  return s;
}
// Tedavi başlığı ve gerekçesi için: kısıtlı yönün adı ve kaybı
export function kartYazi(kart, girdi, bicim) {
  const y = kart === 'omuz.kart.kismi-kisitli' && kisitliYon(girdi); if (!y) return null;
  return { ...(bicim === 'f' ? {} : { baslik: `${y.ad} yönünde kapsül germe` }), satir: `En kısıtlı yön: ${y.ad.toLocaleLowerCase('tr')}, kayıp %${y.kayip}`, girdi: O + y.id };
}
// Kayıtlı ve kurgu hastada hesap yeniden çalışmaz: yön, yazılı kayıplardan ekran açılırken bulunur
export const tamamla = (girdi) => { const y = kisitliYon(girdi); return y ? { [YON]: y.yon } : null; };
