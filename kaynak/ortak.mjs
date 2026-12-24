// [ad, nasıl bakılır, tür]
const T = 1;
export const YETI = {
  'el-kavrama': ['El kavrama', 'Havluyu tutup çekince bırakmıyor mu? Ağrıdan tutamıyorsa "Yok".', T], 'iki-el': ['İki eli birlikte kullanma', 'İki eliyle havluyu birlikte tutup çekebiliyor mu?'],
  'kol-kaldirma': ['Kol kaldırma', 'Kolunu omuz hizasına kaldırabiliyor mu?', T], 'oturma-dengesi': ['Oturma dengesi', 'Desteksiz 30 saniye oturuyorsa "Var", tutunarak oturuyorsa "Kısmen".'],
  'ayakta-durma': ['Ayakta durma', 'Tutunmadan 10 saniye duruyorsa "Var", tutunarak duruyorsa "Kısmen".'], yurume: ['Yürüme', 'Kendi başına yürüyorsa "Var", araç ya da kişiyle yürüyorsa "Kısmen".'],
  'yuk-verme:bacak': ['Bacağa yük verme izni', 'Hekim sınırı yoksa "Var", kısmi yükse "Kısmen", yasaksa "Yok".', T], 'yuk-verme:kol': ['Kola yük verme izni', 'Hekim sınırı yoksa "Var", kısmi yükse "Kısmen", yasaksa "Yok".', T],
  'nmes-uygun': ['Elektrik uyarımına uygunluk', 'Kalp pili ya da elektrik uyarımına başka bir engel var mı?', 0, 1, { var: 'Engel yok', yok: 'Engel var' }], 'on-kol-yuk': ['Ön kola yaslanma', 'Ön koluna yaslanabiliyor mu?', T], gorme: ['Görme', 'Gösterileni alabiliyor mu?'], isitme: ['İşitme', 'Söyleneni alabiliyor mu?'],
  'anlama-komut': ['Komut izleme', 'Tek basamaklı komutu ya da gösterileni yapıyor mu?'], 'efor-nefes': ['Efor ve nefes', 'Hekimin efor kısıtı yok ve işi konuşarak sürdürebiliyor mu?'],
  'agri-tahammul': ['Ağrı sınırda kalıyor mu', 'Ağrı sınırın altında kalıyorsa "Evet, sınırın altında", ancak kısmen, en hafif biçimde kalıyorsa "Yalnız en hafif biçimde".', 0, 0, { var: 'Evet, sınırın altında', destekle: 'Yalnız en hafif biçimde', yok: 'Hayır' }], 'tansiyon-dik': ['Ayağa kalkınca tansiyon', 'Ayağa kalkınca tansiyonu düşüp belirti veriyor mu?', 0, 1, { var: 'Hayır', yok: 'Evet' }],
  'yatis:sirtustu': ['Sırtüstü yatma', 'Bu duruşta kalabiliyor mu?'], 'yatis:yuzustu': ['Yüzüstü yatma', 'Bu duruşta kalabiliyor mu?'], 'yatis:yan': ['Yan yatma', 'Bu duruşta kalabiliyor mu?'], 'yardimci-kisi': ['Evde yardımcı kişi', 'Öğrenip evde yaptırabilecek biri var mı?'],
};
export const KAS = { kuadriseps: 'dizi açan kas (kuadriseps)', 'tibialis-anterior': 'ayağı kaldıran kas (tibialis anterior)', baldir: 'baldır', 'gluteus-maksimus': 'kalçayı açan kas (gluteus maksimus)', 'bilek-ekstansor': 'el bileğini kaldıran kas', 'bilek-fleksor': 'el bileğini büken kas', 'parmak-fleksor': 'parmak büken kas', 'parmak-ekstansor': 'parmak açan kas', triseps: 'dirseği açan kas (triseps)', biseps: 'dirseği büken kas (biseps)', deltoid: 'kolu kaldıran kas (deltoid)', 'dis-dondurucu': 'omzu dışa döndüren kas', 'erektor-spina': 'sırt kasları', karin: 'karın kasları', hamstring: 'uyluk arkası (hamstring)', iliopsoas: 'kalçayı büken kas (iliopsoas)', 'boyun-fleksorleri': 'boynu öne eğen kaslar' };
export const EKIPMAN = { 'dinamik-atel': 'Dinamik atel (lastikli)', pep: 'PEP cihazı', 'kol-bisikleti': 'Kol bisikleti', 'motorlu-pedal': 'Motorlu pedal cihazı', 'oksurtme-cihazi': 'Mekanik öksürtme cihazı', 'solunum-kasi-cihazi': 'Solunum kası eğitim cihazı', 'karin-bandi': 'Karın bandı', 'yatirilabilir-sandalye': 'Yatırılabilir tekerlekli sandalye', 'kayma-tahtasi': 'Kayma tahtası', 'akulu-sandalye': 'Akülü tekerlekli sandalye', afo: 'Ayak bileği ortezi (AFO)', 'agirlik-askili-bant': 'Ağırlık askılı koşu bandı', 'agirlik-yelegi': 'Yük yeleği', 'ayakta-durma-cihazi': 'Ayakta durma cihazı', 'ayakta-durma-sehpasi': 'Ayakta durma sehpası', ayna: 'Ayna', 'bacak-itme': 'Bacak itme makinesi', bant: 'Direnç bandı', 'basinc-yastigi': 'Basınç yastığı', baskul: 'Baskül', baston: 'Baston', bisiklet: 'Bisiklet', dambil: 'Dambıl', degnek: 'Koltuk değneği', 'destekli-sandalye': 'Destekli sandalye', 'el-aynasi': 'El aynası', 'gece-ateli': 'Gece ateli', 'germe-ortezi': 'Germe ortezi', 'govde-askisi': 'Gövde askısı', 'govde-destekli-yurutuc': 'Gövde destekli yürütücü', havuz: 'Havuz', 'ikinci-uygulayan': 'Seansta ikinci uygulayan kişi', 'kaldirma-araci': 'Kaldırma aracı', 'kas-dinamometresi': 'Kas dinamometresi', 'kavrama-dinamometresi': 'Kavrama dinamometresi', kayis: 'Kayış', 'lastik-bant': 'Lastik bant', 'legen-kemeri': 'Leğen kemeri', nmes: 'Elektrik uyarım cihazı', 'on-kol-destekli-yurutuc': 'Ön kol destekli yürütücü', 'paralel-bar': 'Paralel bar', 'sandalye-44cm': '44 cm sandalye', sopa: 'Sopa', tabanlik: 'Tabanlık', topukluk: 'Topukluk', 'yatar-bisiklet': 'Yatar bisiklet', yurutec: 'Yürüteç' };
export const BOLGE = { ayak: 'ayak', bacak: 'bacak', bel: 'bel', boyun: 'boyun', diz: 'diz', el: 'el', govde: 'gövde', kol: 'kol', omuz: 'omuz', onkol: 'ön kol', topuk: 'topuk', dirsek: 'dirsek', 'el-bilegi': 'el bileği', kalca: 'kalça' };
export const SONUCLAR = {
  'ortak.sonuc.acil': { baslik: 'Dur. Acil', tur: 'uyari', bugun: 'Tedavi yapılmaz. Yazan adımı hemen uygula.' }, 'ortak.sonuc.bugun-hekim': { baslik: 'Bugün hekim görsün', tur: 'uyari', bugun: 'Tedavi yapılmaz. Bugün hekime ulaş.' },
  'ortak.sonuc.beklet': { baslik: 'Tedaviyi beklet', tur: 'uyari', bugun: 'Beklerken yalnız oturarak ya da yatarak, ağrısız ve bugün zaten güvenle yaptığı hareket.' }, 'ortak.sonuc.eksik-bulgu': { baslik: 'Önce ölç', tur: 'olcum', bugun: 'Yeni yük, germe ya da ortez verme. Eksik bulguyu tamamla.' },
  'ortak.sonuc.tani-bekle': { baslik: 'Önce hekim tanısı', tur: 'yonlendirme', bugun: 'Muayene yapılabilir, tedavi çıkmaz.' }, 'ortak.sonuc.kapsam-disi': { baslik: 'Bu ağacın kapsamı dışında', tur: 'yonlendirme', bugun: 'Güvenli günlük etkinlik sürer.' },
  'ortak.sonuc.ekip-karar': { baslik: 'Ekiple karar ver', tur: 'yonlendirme', bugun: 'Son güvenli biçim, yük artırmadan. Ağrı varsa durur.', sure: '2 hafta içinde görüşme', kime: 'Fizik tedavi hekimi', ekip: 'Ölçüm tarihleri, denenen iş, doz, devam oranı ve video' },
};
// terim: [açıklama, öteki yazılışlar]
export const SOZLUK = {
  GMFCS: ['Kaba motor işlev sınıfı. I en az, V en çok etkilenen. Çocuğun olağan yürüyüşüne göre seçilir, en iyi gününe göre değil.'], SDR: ['Selektif dorsal rizotomi. Omurilikte bazı duyu köklerinin kesildiği spastisite ameliyatı.'], R1: ['Hızlı germede ilk takılma açısı.'], R2: ['Yavaş germede ayağın durduğu tam açı.'],
  'R2-R1 farkı': ['Yavaş ve hızlı germe açısının farkı. Büyükse hıza bağlı kasılma, küçükse kas kısalığı ağır basar.'], SCALE: ['Bacakta seçici motor kontrol testi. Her eklem 0-2 puan alır.'], MRC: ['Elle kas testi puanı, 0-5. 3: yer çekimine karşı yapar. 5: tam güç.'], AFO: ['Ayak bileği-ayak ortezi. Ayağın aşağı düşmesini ya da çökmesini sınırlar.'], GRAFO: ['Zemin tepkili ortez. Ön kabuğuyla kaval kemiğinin öne kaçmasını, dizin çökmesini sınırlar.'],
  'seçici kontrol': ['Bir eklemi ötekilerden ayrı oynatabilme.', ['Seçici motor kontrol']], 'son his': ['Pasif hareketin sonunda elinde hissettiğin durma: yaylı ya da sert.', ['Son his']], distoni: ['İstemsiz ve değişken kasılma. Dokunma, duygu ya da başka uzvun hareketiyle artabilir.', ['Distoni']], spastisite: ['Hızla artan kas direnci. Yavaş germede azalır.', ['Spastisite']],
  hamstring: ['Uyluk arkası kas grubu. Dizi büker, kalçayı açar.', ['Hamstring']], kuadriseps: ['Uyluk önü kas grubu. Dizi açar.', ['Kuadriseps']], gastroknemius: ['Baldırın yüzeydeki iki başlı kası. Diz ve ayak bileğini birlikte geçer.', ['Gastroknemius']], soleus: ['Baldırın derindeki kası. Yalnız ayak bileğini geçer.', ['Soleus']], 'tibialis anterior': ['Kaval kemiğinin önündeki kas. Ayağı yukarı çeker.', ['Tibialis anterior']], 'gluteus maksimus': ['Büyük kalça kası. Kalçayı açar.', ['Gluteus maksimus']], 'gluteus medius': ['Kalçanın yan kası. Tek ayakta leğeni düz tutar.', ['Gluteus medius']], 'rektus femoris': ['Uyluk önünde, kalça ve dizi birlikte geçen kas.', ['Rektus femoris']],
  botoks: ['Botulinum toksini iğnesi. Kasın aşırı kasılmasını geçici olarak azaltır.', ['Botoks', 'botulinum']], 'seri alçı': ['Kası uzatmak için belli aralıkla değiştirilen alçılar.', ['Seri alçı']], ekin: ['Basarken ayak bileğinin aşağıda kalması, parmak ucuna basma.', ['Ekin']], 'yalancı ekin': ['Topuk kalkık görünür ama ayak bileği ortadadır. Nedeni dizin bükük kalmasıdır.', ['Yalancı ekin']], çömelme: ['Basmada diz bükük, ayak bileği fazla yukarı.', ['Çömelme', 'Çömelik']], salınım: ['Yürürken ayağın havada öne gittiği dönem.', ['Salınım']], 'basma ortası': ['Yürürken öbür bacağın yandan geçtiği an.', ['basma ortası']],
  baklofen: ['Kas kasılmasını azaltan ilaç. Ağızdan ya da karın altına konan pompayla verilir.', ['Baklofen']], şant: ['Beyin sıvısını boşaltan ince boru.'], 'uyluk-ayak açısı': ['Yüzüstü, diz bükükken uyluk ile ayağın yönü arasındaki açı. Kaval kemiği burulmasını gösterir.'], Staheli: ['Kalça açılma eksiğini yüzüstü ölçen test.'], 'Thomas testi': ['Kalça açılma eksiğini sırtüstü ölçen test.'], PBS: ['Çocuklar için Berg denge ölçeği. Toplam 0-56 puan.', ['Pediatrik Berg']], FMS: ['Evde, okulda ve dışarıda yürüme düzeyini puanlayan ölçek.'], MHRS: ['Merkezi Hekim Randevu Sistemi.'], 'bacak itme': ['Oturur ya da yatarken ayakla platformu itme makinesi.'], 'leğen kemeri': ['Leğene takılan, tutma yeri olan destek kemeri.'], 'G80.3': ['Diskinetik tip: istemsiz, değişken kasılmaların öne çıktığı serebral palsi.'], 'G80.4': ['Ataksik tip: denge ve eşgüdüm sorununun öne çıktığı serebral palsi.'],
};

// Yaygın adlar: ilk sayfadaki arama bunlarla da bulur.
export const ESANLAM = {
  'ayak-bilegi': 'burkulma, bilek burkulması, ATFL', bel: 'bel fıtığı, fıtık, siyatik, disk, lumbago, dar kanal', boyun: 'boyun fıtığı, servikal, boyun düzleşmesi', cp: 'CP, spastik, beyin felci, serebral palsi',
  dirsek: 'tenisçi dirseği, golfçü dirseği, lateral epikondilit, medial epikondilit', 'diz-kireclenme': 'gonartroz, osteoartrit, kireçlenme', 'diz-protezi': 'TDP, total diz, artroplasti', dusme: 'denge kaybı, yaşlı',
  'el-tendon': 'fleksör tendon, ekstansör tendon, kiriş kesiği', fibromiyalji: 'yaygın ağrı', inme: 'felç, strok, hemipleji, SVO, beyin kanaması', 'karpal-tunel': 'KTS, median sinir', 'kirik-sonrasi': 'alçı sonrası, kırık',
  koah: 'KOAH, nefes darlığı, amfizem', meniskus: 'menisküs yırtığı', ms: 'MS, multipl skleroz', omurilik: 'paraparezi, tetraparezi, SCI, felç', omuz: 'donuk omuz, adeziv kapsülit, rotator manşet, sıkışma sendromu',
  'on-capraz': 'ACL, ÖÇB, ön çapraz bağ', parkinson: 'PH, titreme', skolyoz: 'omurga eğriliği', topuk: 'topuk dikeni, plantar fasiit, aşil', tortikolis: 'eğri boyun', vestibuler: 'baş dönmesi, vertigo, BPPV, kristal',
};

// Ölçülen ya da önce yanıtlanan şey yeniden sorulmaz. Ağaç yazarken muayene.mjs duzelt içinden çağrılır.
const BILINMEZ = ['bakilmadi', 'bilinmiyor', 'yapamiyor'];
// onceki yanıtı `gizli` koşuluna uyuyorsa `id` sorulmaz (formda da adımda da) ve yanıtı `deger` sayılır.
// kesin: gizlenen soruya elle yazılmış değer olsa da sayılmaz (erkekte gebelik, başka kemiğin sorusu).
export function sorma(v, id, onceki, gizli, deger, kesin) {
  const g = v.girdiler.find((x) => x.id === id); if (!g) throw new Error(`sorulmayacak girdi yok: ${id}`);
  const bilinmez = { girdi: onceki, durum: BILINMEZ };
  g.sorKosul = { biri: [bilinmez, { degil: { girdi: onceki, ...gizli } }] }; g.sorma = true; // form, gizlenen soruda kalan eski yanıtı siler
  if (deger !== undefined) v.turetilen = [{ alan: 'girdiler', id, satirlar: [{ eger: { hepsi: [{ degil: bilinmez }, { girdi: onceki, ...gizli }, ...(kesin ? [] : [{ girdi: id, durum: ['bakilmadi'] }])] }, deger }], dayanak: 'bizim' }, ...(v.turetilen || [])];
}
// "Bunu yapabilir mi?" ekranı ölçümden belli olanı sormaz: yalnız sorulmamış yetiyi doldurur.
export function yetiOlcumden(v, id, satirlar, taraf) {
  v.turetilen = [...(v.turetilen || []), { alan: 'yetiler', id, ...(taraf ? { taraf } : {}), yalnizBosken: true, satirlar, dayanak: 'bizim' }];
}

// Yönerge düzeltmeleri: [aranan, yerine]. Adımın nasil/yanilt ve sorunun "yapamazsa" metnine uygulanır; boşa giden satır hatadır.
// Akışta güvenlik sorusu sorulmaz; metin olmayan soruya göndermez. Tırnaktaki düğme adı ekrandakiyle birebir aynıdır (test/yonerge.test.js).
export const YONERGE = {
  'ayak-bilegi': [['"var", yanıt yoksa "yok" gir', '"Her noktada var", yanıt yoksa "En az bir noktada yok" gir'], ['"yok" seç', '"En az bir noktada yok" seç'], ['"Üst-ön" seç', '"Üst-ön: sindesmoz, sıkma ya da dış rotasyon ağrılı" seç'], ['"İlk ölçüm" seç', '"İlk ölçüm, karşılaştırma yok" seç']],
  bel: [['Durmayan gece ağrısı aynı zamanda güvenlik sorusudur, oraya da yaz.', 'Kanser öyküsü olan hastada durmayan ya da gece uyandıran ağrı: 24 saat içinde onkoloji, ulaşılamazsa acil servis.']],
  boyun: [['"bağ yok" seç', '"Başlatmıyor" seç']],
  dirsek: [['"ağır" seç', '"Sürekli uyuşma, zayıf güç ya da erime" seç'], ['Düşükse "yok", değilse "var" seç', 'Düşükse "Kasılma yok", değilse "Kasılma var" seç'], ['Hiç bükülmüyorsa "yok", bükülüyorsa "var" seç', 'Hiç bükülmüyorsa "Kasılma yok", bükülüyorsa "Kasılma var" seç'],
    ['Gözlemle girilen puana "gözlendi" yaz.', 'Gözlemle girilen puan yaklaşıktır.'], [' "Gözlendi" diye işaretle.', '']],
  'diz-kireclenme': [[' Güvenlik sorularını yanıtlamadan önce yap.', ''], ['Güvenlik sorularını yanıtlamadan önce yap. ', '']],
  'diz-protezi': [['Tutuyorsa "diz düz kalkıyor", diz bükülerek düşüyorsa "diz bükülüyor" gir', 'Tutuyorsa "Diz düz kalkıyor", diz bükülerek düşüyorsa "Kalkıyor, diz bükülüyor (ekstansör lag)" gir'], ['"yok ya da 2 saatten kısa" gir', '"Yok ya da 2 saatten kısa" gir']],
  'el-tendon': [['"azalmış" yaz', '"Azalmış, ameliyattan beri aynı" seç'], ['emin değilsen "yazmıyor" gir', 'emin değilsen "Ameliyat notunda yazmıyor" gir'], ['"düşüyor" yaz', '"Parmak ucu düşüyor" seç']],
  fibromiyalji: [['"aşırı" gir', '"Hafif dokunma bile dayanılmaz" gir']],
  inme: [['Emin değilsen "tutmuyor" yaz.', 'Emin olamadığın eli tutmuyor say.']],
  'karpal-tunel': [['başparmak avuçtan öne açılmıyorsa "belirgin", açılıyorsa "tam" seç', 'başparmak avuçtan öne açılmıyorsa "3 ve altı: direnci tutamıyor", açılıyorsa "5: tam dirence karşı tutuyor" seç'], ['"koruyucu duyu yok" seç', '"4,31 da hissedilmiyor" seç'], [' "Gözlendi" diye yaz.', '']],
  'kirik-sonrasi': [['"başlamadı" seç', '"Germe daha başlamadı" seç'], ['"yok" gir', '"Yok, en az bir noktada" gir']],
  koah: [['"tedavisi sürüyor" yaz', '"Kötüleşti, hekim gördü, tedavisi sürüyor" seç']],
  ms: [['"azalmış" gir', '"Azalmış ya da yok" gir']],
  omuz: [['"izlendi" yaz', 'gördüğün açıyı yaz'], [' "Gözlendi" diye işaretle.', ''], ['o zaman "azalıyor" yaz', 'o zaman "Azalıyor ya da aynı" seç'], ['"açılmıyor" seç', '"Kol 45 dereceye açılmıyor" seç']],
  'on-capraz': [['Üçü yazılıysa "yazılı" seç.', 'Üçü yazılıysa ve sınır sürüyorsa "Sınır sürüyor, yazılı" seç.'], ['"başlamadı" seç', '"Başlamadı, ağrılı ya da ertesi gün efüzyon oldu" seç']],
  parkinson: [['"geri düşüyor", yine kalkamıyorsa "gücü yetmiyor" seç', '"Geri düşüyor, gövdesi öne gelince kalkıyor", yine kalkamıyorsa "Gövdesi öne gelse de kalkamıyor" seç'], ['"tek" seç', '"Sırayı karıştırıyor ya da yarıda bırakıyor" seç']],
  skolyoz: [['"refleks farkı" seç', '"Refleks farkı ya da klonus" seç'], ['“stabil” seç', '“Fark 5 derece ve altı, ya da tek film” seç']],
  topuk: [['"yok" seç', '"En az bir noktada yok" seç'], ['"yok" gir', '"En az bir noktada yok" gir'], ['Bildiği ağrı gelirse güvenlik sorusunu "evet" yap.', 'Bildiği ağrı gelirse "Var" seç.'], [' Nabız yoksa ya da ısı farkı varsa güvenlik sorularını yeniden sor.', '']],
  vestibuler: [['Retina dekolmanı ve yeni göz ameliyatında da "ciddi" seç.', 'Retina dekolmanı ve yeni göz ameliyatı da ciddi engel sayılır.'], ['"kayıyor" seç', '"Kayıyor, bulanıyor ya da düzeltici göz sıçraması var" seç']],
};
// Kalp pili olana elektrik uyarımı hiçbir cümlede önerilmez: ekleme öneren kart cümlelerine engel koşulu yazılır.
export const UYARIM_METNI = {
  'diz-protezi': [['elektrik uyarımı ekle', 'elektrik uyarımı ekle (kalp pili gibi engel varsa ekleme)']],
  koah: [['elektrik uyarımını ekle', 'elektrik uyarımını ekle (kalp pili gibi engel varsa ekleme)']],
  'kirik-sonrasi': [['Ağrı için elektrik uyarımı zayıf öneridir', 'Ağrı için elektrik uyarımı zayıf öneridir; kalp pili varsa uygulanmaz'], ['ya da uyluk önüne elektrik uyarımı', 'ya da kalp pili gibi engel yoksa uyluk önüne elektrik uyarımı']],
  dirsek: [['TENS (derec', 'kalp pili yoksa TENS (derec']],
  omurilik: [['Cihaz varsa kuadriseps ve baldıra elektrik uyarımı ekle', 'Cihaz varsa ve kalp pili gibi engel yoksa kuadriseps ve baldıra elektrik uyarımı ekle']],
  meniskus: [['Elektrikle uyarım, açık ve kapalı zincir birlikte kullanılabilir', 'Açık ve kapalı zincir birlikte kullanılabilir; engel yoksa elektrikle uyarım da eklenebilir']],
};
// Güvenlik ekranı akıştan kalktı; kart ve sonuç metinleri olmayan sorulara göndermez.
const EKRANSIZ = [
  [/(dur|kes|bitir), güvenlik sorularına dön/g, '$1, yeniden değerlendirmeden sürdürme'],
  [/güvenlik sorularına dön/g, 'yeniden muayene et'], [/güvenlik sorularından başla/g, 'muayeneye baştan başla'],
  [/güvenlik sorularını baştan sor/g, 'yeniden muayene et'], [/Güvenlik sorularını yeniden sor/g, 'Yeniden muayene et'], [/ ve omuzun güvenlik soruları/g, ''],
  [/ ?Güvenlik sorusu eksikse bu bilgiyi de verme, önce soruyu tamamla\.?/g, ''], [/Herkes; güvenlik soruları tamamsa/g, 'Herkes'], [/Güvenlik soruları tamamsa herkese/g, 'Herkese'], [/ ?Güvenlik soruları temiz\./g, ''],
];
const dugmeAdlari = (g) => {
  const s = (g.secenekler || []).map((o) => g.secenekAd?.[o] || o);
  if (!g.yalnizNot) { s.push('Ölçemedim'); if ((g.ister || g.tur === 'sayi') && !g.secenekler?.includes('yapamiyor')) s.push('Yapamıyor'); }
  return s;
};
const kucukHarf = (s) => s.toLocaleLowerCase('tr');
export function yonergeDuzelt(v) {
  const G = Object.fromEntries(v.girdiler.map((g) => [g.id, g]));
  const uygula = (liste, ne) => {
    const kullanilan = new Set();
    return {
      duz: (s) => liste.reduce((x, [a, b], i) => { if (!x.includes(a)) return x; kullanilan.add(i); return x.replaceAll(a, b); }, s),
      denetle: () => { const i = liste.findIndex((_, n) => !kullanilan.has(n)); if (i >= 0) throw new Error(`${ne} boşa: ${v.konu} ${liste[i][0]}`); },
    };
  };
  // Kalan tırnaklı düğme adları yalnız büyük-küçük harfte ayrışıyorsa ekrandaki yazılışa çevrilir ("yapamıyor" -> "Yapamıyor", "bilinmiyor" -> "Ölçemedim").
  const dugmeYaz = (s, adlar) => s.replace(/(["“])([^"“”]{1,60})(["”])(?=(?:\s+diye)?\s+(?:yaz|seç|gir|işaretle))/gu, (t, ac, q, kapa) => {
    const d = adlar.find((x) => x === q) || adlar.find((x) => kucukHarf(x) === kucukHarf(q)) || (kucukHarf(q) === 'bilinmiyor' && adlar.includes('Ölçemedim') ? 'Ölçemedim' : null); return d ? ac + d + kapa : t;
  });
  const y = uygula(YONERGE[v.konu] || [], 'yönerge düzeltmesi');
  for (const a of v.adimlar || []) { const adlar = a.girdiler.flatMap((i) => (G[i] ? dugmeAdlari(G[i]) : [])); for (const alan of ['nasil', 'yanilt']) if (typeof a[alan] === 'string') a[alan] = dugmeYaz(y.duz(a[alan]), adlar); }
  for (const g of v.girdiler) if (g.yapamazsa?.metin) g.yapamazsa = { ...g.yapamazsa, metin: dugmeYaz(y.duz(g.yapamazsa.metin), dugmeAdlari(g)) };
  y.denetle();
  const u = uygula(UYARIM_METNI[v.konu] || [], 'uyarım metni');
  const gez = (x) => (typeof x === 'string' ? EKRANSIZ.reduce((s, [a, b]) => s.replace(a, b), u.duz(x)) : Array.isArray(x) ? x.map(gez) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([a, b]) => [a, gez(b)])) : x);
  for (const k of Object.keys(v)) if (!['testler', 'sorular', 'turetilen', 'adimlar', 'girdiler'].includes(k)) v[k] = gez(v[k]);
  u.denetle();
  // Elle uyarım engeli sorulan konuda "eklenirse" dozu engeli olmayana (ve henüz sorulmamışsa hiç) gösterilmez.
  if (G['ortak.girdi.nmes-engeli']) for (const k of Object.values(v.kartlar)) for (const d of k.dozlar || []) if (/uyarım eklenirse/i.test(d.ad || '')) d.eger = { girdi: 'ortak.girdi.nmes-engeli', deger: ['yok'] };
}
