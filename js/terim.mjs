// Ekrandaki hareket, kas ve yürüyüş terimlerini klinik (Latince) karşılığına çevirir. Ağaç dosyaları değişmez, yalnız gösterilen metin değişir.
// Hastaya söylenen cümleler (komut) çevrilmez: onları hasta duyuyor.
const EK = '(sinden|sından|sinin|sının|sinde|sında|siyle|sıyla|sini|sını|sine|sına|si|sı|leri|ları|ler|lar|den|dan|nin|nın|yle|yla|yi|yı|ye|ya|de|da)?(?![\\p{L}])';
const U = { sinden: 'undan', sinin: 'unun', sinde: 'unda', siyle: 'uyla', sini: 'unu', sine: 'una', si: 'u', leri: 'ları', ler: 'lar', den: 'dan', nin: 'un', yle: 'la', yi: 'u', ye: 'a', de: 'da' };
const ince = (s) => s.replace(/ı/g, 'i').replace(/a/g, 'e');
const ISIM = /^\s+(açı|güc|kuvvet|eksi|kayb|sınır|derece|test|ölçü|aralı|açıklı|kısıt|yön|hız)/u;
const harf = (eski, yeni) => (/^\p{Lu}/u.test(eski) ? yeni[0].toLocaleUpperCase('tr') + yeni.slice(1) : /^\p{Lu}(\p{Ll}| )/u.test(yeni) ? yeni[0].toLocaleLowerCase('tr') + yeni.slice(1) : yeni);
const R = (d) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${d.replace(/(^|\||\()[iİ](?=\p{L})/gu, '$1[iİ]')})`, 'giu'); // 'i' bayrağı İ ile i'yi eşlemez
// Eylem adı: "diz bükmeyi" -> "diz fleksiyonunu", "diz bükme açısı" -> "diz fleksiyon açısı"
const IYELIK = { yi: 'unu', ye: 'una', de: 'unda', den: 'undan', nin: 'unun', yle: 'uyla' };
const AYAK = (d, y) => (/^el bileği/i.test(y) ? `(?<!ayak )(?:${d})` : `(?:${d})`); // "ayak bileği" el bileği sanılmasın
const E = (d, y) => [R(`${AYAK(d, y)}${EK}`), (t, ek, i, b) => harf(t, y + (ek ? IYELIK[ince(ek)] ?? U[ince(ek)] ?? '' : ISIM.test(b.slice(i + t.length)) ? '' : 'u'))];
// Önündeki söze ek almayan ad: "servikal rotasyon", "abdüksiyon"
const YALIN = { si: '', sini: 'u', sine: 'a', sinde: 'da', sinden: 'dan', sinin: 'un', siyle: 'la' };
const S = (d, y) => [R(`(?:${d})${EK}`), (t, ek) => harf(t, y + (ek ? YALIN[ince(ek)] ?? U[ince(ek)] ?? '' : ''))];
// Yalnız metnin tamamı buysa: bant ve kısa başlık adları
const T = (d, y) => [new RegExp(`^(?:${d})$`, 'u'), () => y];
// Düz karşılık
const D = (d, y) => [new RegExp(R(AYAK(d, y)).source + '(?![\\p{L}])', 'giu'), (t) => harf(t, y)];

const CP = [
  D('Baldır yavaş ve hızlı germe farkı \\(R2-R1\\)', 'Gastrosoleus R2-R1 farkı'), D('Baldır yavaş ve hızlı germe farkı', 'Gastrosoleus R2-R1 farkı'),
  D('Yürüyüş, basma ortası', 'yürüyüş analizi: midstance'), D('Yürüyüş, salınım', 'yürüyüş analizi: swing'), D('Basma ortasında ayak bileği', "midstance'ta ayak bileği açısı"), D('Basma ortasında diz', "midstance'ta diz açısı"),
  D('Salınımda ayak bileği', "swing'de ayak bileği açısı"), D('Salınımda dizin en çok büküldüğü açı', "swing'de en yüksek diz fleksiyonu"), D('Salınımda diz bükülmüyor', "swing'de diz fleksiyonu yetersiz (stiff knee)"),
  D('basma ortasında', "midstance'ta"), D('basma ortası', 'midstance'), D('salınımda', "swing'de"), D('salınımı', 'swing fazını'), D('salınım', 'swing'), D('basmada', "stance'ta"), D('Ayak fazla yukarı', 'Aşırı dorsifleksiyon'), D('fazla yukarı çöküyor', 'aşırı dorsifleksiyona çöküyor'), D('diz geriye', 'genu rekurvatum'), D("stance'ta geriye kaçıyor", "stance'ta hiperekstansiyona kaçıyor"),
  D('Yavaş germe, baldır boyu', 'Modifiye Tardieu R2: dorsifleksiyon'), D('Diz düz, durduğu açı', 'Dorsifleksiyon, diz ekstansiyonda'), D('Diz 90 derece bükük, durduğu açı', 'Dorsifleksiyon, diz 90° fleksiyonda (Silfverskiöld)'),
  D('Diz ve kalça açılması', 'Diz ve kalça ekstansiyonu'), D('Diz ve kalça açan güç', 'Kuadriseps ve gluteus maksimus gücü (MMT)'), D('Ayakta diz ve kalça gücü', 'Ayakta kuadriseps ve gluteus maksimus güçlendirme'),
  T('Değişken kasılma', 'Distoni'), D('Değişken kasılma', 'Distoni'), D('Kasılma değişiyor mu', 'Distoni bulgusu'), D('baldır gücü', 'plantar fleksör gücü'), D('Baldır gücünü artır', 'Plantar fleksör gücünü artır'), D('Tutunmadan durma', 'Desteksiz statik ayakta denge'),
  D('Dizin geriye kaçmasını denetle', 'Genu rekurvatumu kontrol et'), D('Diz geriye kaçıyor', 'Genu rekurvatum'), D('dizin geriye kaçması', 'genu rekurvatum'),
  T('Ayak aşağıda', 'Plantar fleksiyonda (ekin)'), T('Fazla yukarı', 'Aşırı dorsifleksiyon'), T('Diz bükülü', 'Diz fleksiyonda'), T('Diz düz', 'Diz ekstansiyonda'), T('Ayak sarkıyor', 'Düşük ayak (drop foot)'), T('Ayak sarkmıyor', 'Dorsifleksiyon yeterli'), T('Diz az bükülüyor', 'Yetersiz diz fleksiyonu'),
  D('Hızlı germede ayrı takılma yok', 'Catch yok'), D('Hıza bağlı takılma var', 'Hıza bağlı catch var (spastisite)'), D('Uyluk ile ayak açısı', 'Uyluk-ayak açısı (TFA)'), D('Ayağı yan yatarak kaldır', 'Yan yatışta aktif dorsifleksiyon'), D('Ayağı kaldıran kası güçlendir', 'Tibialis anterioru güçlendir'),
  D('Ayak bileğini tek başına oynat', 'Selektif ayak bileği dorsifleksiyonu'), D('Dizi tek başına oynat', 'Selektif diz ekstansiyonu'), D('Baldırı uzun süreli konumla uzat', 'Gastrosoleusu uzun süreli pozisyonlamayla uzat'), D('Baldırı ortezle konumla, aktif işi oyunla', 'Gastrosoleusu ortezle pozisyonla, aktif dorsifleksiyonu oyunla çalış'),
  D('çömelmede', "crouch gait'te"), D('çömelme', 'crouch gait'), D('Çömelik', 'Crouch'), D('Hızlı germe', 'Modifiye Tardieu R1: hızlı germe'), T('Baldır sınıfı', 'Gastrosoleus uzunluğu'),
];
const GENEL = [
  T('Bütün iş, tek kas değil', 'Fonksiyonel görev: otur-kalk ve yürüme'),
  // Kart başlıkları: işin klinikteki adı
  T('Geriye yönle bacaktaki ağrıyı bele çek', 'Ekstansiyon yönlü egzersizle merkezileştir'), T('Öne yönle bacaktaki ağrıyı bele çek', 'Fleksiyon yönlü egzersizle merkezileştir'), T('Yana kaydırarak ağrıyı bele çek', 'Lateral shift düzeltmesiyle merkezileştir'), T('Katı bel segmentini itmesiz hareketlendir', 'Hipomobil lomber segmente itmesiz mobilizasyon'), T('Beli sabit tutarak gövde kaslarını çalıştır', 'Lomber stabilizasyon egzersizi'), T('Haftalık hedefle etkinliği artır', 'Dereceli aktivite (graded activity)'), T('Korkulan harekete küçük adımla dön', 'Dereceli maruz bırakma (graded exposure)'), T('Zorlandığı işi küçült, sonra yük ekle', 'İşe özgü kademeli yükleme'), T('Ağrıyı yatıştır: rahat duruş, küçük hareket', 'Semptom yatıştırma: pozisyonlama ve küçük ROM'), T('Kök ağrısında hareketi ağrıya göre artır', 'Radiküler ağrıda semptoma göre kademeli hareket'), T('Sinir kaydırma ve genel egzersiz', 'Nöral mobilizasyon ve genel egzersiz'), T('Boynu oynatmadan dört yöne bastır', 'Dört yönde servikal izometrik'), T('Koltuktan kalkmayı çalış', 'Otur-kalk eğitimi (sit-to-stand)'), T('Kolu uzanma göreviyle çalıştır', 'Görev odaklı uzanma eğitimi'), T('Manşete kademeli yük ver', 'Rotator manşete kademeli yükleme'), T('Ağrısız aralıkta kolu oynat', 'Ağrısız aralıkta omuz ROM egzersizi'), T('Kolu ağrısız aralıkta kullandır', 'Ağrısız aralıkta aktif yardımlı ROM ve izometrik'),
  D('kendi gücüyle kolu yana açma', 'aktif omuz abdüksiyonu'),
  D('ayak bileği kaldıran kaslar', 'dorsifleksörler'), D('ayak bileği kaldıran kas', 'dorsifleksör'), D('öne ve yana kaldırma', 'fleksiyon ve abdüksiyon'), D('dış rotasyon', 'eksternal rotasyon'), D('dış rotasyonu', 'eksternal rotasyonu'), D('iç rotasyon', 'internal rotasyon'), D('iç rotasyonu', 'internal rotasyonu'),
  D('Ayak bileği yukarı, diz 90 (?:derece )?bükülü', 'Dorsifleksiyon, diz 90° fleksiyonda'), D('Baldır,? yavaş ve hızlı germe farkı|Baldır: yavaş ve hızlı germe farkı', 'Gastrosoleus R2-R1 farkı'), D('Ayak bileği yukarı, diz (?:bükük|bükülü)', 'Dorsifleksiyon, diz fleksiyonda'), D('Ayak bileği yukarı, diz düz', 'Dorsifleksiyon, diz ekstansiyonda'), D('Ayak bileği yukarı(?! bükme)', 'Dorsifleksiyon'), D('Ayak bileğini yukarı bükmeyi', 'Dorsifleksiyonu'), D('Kalçayı içe çeken kaslar', 'Kalça addüktörleri'), D('Ayağı yukarı çeken kas', 'Tibialis anterior'), D('ayağı kaldıran kasla', 'tibialis anteriorla'), D('ayak ucunu yerden kaldıran kası', 'tibialis anterioru'),
  D('Diz ya da kalça açan kas', 'Kuadriseps ya da gluteus maksimus'), D('Dizi ve kalçayı açan kasları', 'Kuadriseps ve gluteus maksimusu'), D('dizi açan kası', 'kuadrisepsi'), D('dizi açan kasta', 'kuadrisepste'), D('kalçayı yana açanlar', 'kalça abdüktörleri'),
  D('hafif bükülü', 'hafif fleksiyonda'), D('hafif bükük', 'hafif fleksiyonda'), D('90 derece bükülü', '90° fleksiyonda'), D('90 derecede dışa döndürür', '90 derecede eksternal rotasyona getirir'), D('dışa döndür', 'eksternal rotasyona getir'), D('dışa döndürür', 'eksternal rotasyona getirir'), D('dışa dönüşle', 'eksternal rotasyonla'), D('içe döndüren kasların', 'internal rotatörlerin'), D('dışa döndüren kasların', 'eksternal rotatörlerin'),
  D('(?:bileği|bilek) kaldıran kasların', 'el bileği ekstansörlerinin'), D('(?:bileği|bilek) kaldıran kasları', 'el bileği ekstansörlerini'), D('(?:bileği|bilek) kaldıran kaslar', 'el bileği ekstansörleri'), D('(?:bileği|bilek) kaldıran kasta', 'el bileği ekstansörlerinde'), D('(?:bileği|bilek) büken kasta', 'el bileği fleksörlerinde'), D('Bilek büken ve avucu aşağı çeviren kasların', 'El bileği fleksörlerinin ve pronatörlerin'), D('bileği büken ve açan kaslara', 'el bileği fleksör ve ekstansörlerine'), D('bileği büken ve açan kaslar', 'el bileği fleksör ve ekstansörleri'), D('Bileği kaldıran ve büken kaslar', 'El bileği ekstansör ve fleksörleri'), D('Bileği ve parmakları büken kaslar', 'El bileği ve parmak fleksörleri'),
  D('(?:dirsek|bilek ve dirsek) bükme-uzatma', 'dirsek ve el bileği fleksiyon-ekstansiyonu'), D('uyluk kasma', 'kuadriseps izometriği'), D('uzatmada bitiş hissi', "ekstansiyonda end-feel"), D('bitiş hissi', 'end-feel'), D('Uzatma çalışması denemesi', 'Ekstansiyon çalışması denemesi'), D('uzatma çalışmasında', 'ekstansiyon çalışmasında'), D('uzatma kaybı', 'ekstansiyon kaybı'), D('Kürek altı kası \\(subskapularis\\)', 'Subskapularis'),
  D('kürek kemiklerini geriye alarak çekme', 'skapular retraksiyonla çekme'), D('kürekleri geri ve aşağı alma', 'skapular retraksiyon ve depresyon'), D('kürekleri aşağı ve geri alma', 'skapular depresyon ve retraksiyon'), D('kürekleri geriye alma', 'skapular retraksiyon'), D('kürek çalışması', 'skapular çalışma'), D('kürek çalışmasının', 'skapular çalışmanın'), D('kürek çalışmasında', 'skapular çalışmada'), D('kürek kemiğine', 'skapulaya'), D('kürek kemiğinde', 'skapulada'), D('manşet ve kürek güçlendirme(?:ye)?', 'rotator manşet ve skapular güçlendirme'), D('manşet ve kürek kaslarına', 'rotator manşet ve skapular kaslara'), D('manşet ve kürek kaslarında', 'rotator manşet ve skapular kaslarda'), D('manşet ve kürek kaslarının', 'rotator manşet ve skapular kasların'),
  T('Geri bükme', 'El bileği ekstansiyonu'), D('Etkin çevirme', 'Aktif rotasyon'), D('etkin dönme', 'aktif rotasyon'), D('etkin yardımlı', 'aktif yardımlı'), D('Tinel ve yukarı-dışa bükme testi', 'Tinel ve dorsifleksiyon-eversiyon testi'), D('Yüzeyel baldır kası \\(gastroknemius\\)', 'Gastroknemius'), D('Yüzeyel baldır kasının', 'Gastroknemiusun'), D('Baldır spastisitesini', 'Gastrosoleus spastisitesini'), D('Baldır spastisitesi', 'Gastrosoleus spastisitesi'), D('Ayak bileği ekleminde yukarı bükmeyi', 'Ayak bileği dorsifleksiyonunu'), D('baldır boyunu', 'gastrosoleus uzunluğunu'), D('leğeninde', 'pelvisinde'), D('leğeninden', 'pelvisinden'), D('leğendeki', 'pelvisteki'),
  D('Bükülü boyunda dönme', 'Fleksiyon-rotasyon testi'), D('Baş sallama testi', 'Kraniyoservikal fleksiyon testi'), D('Boyun çekme testi', 'Servikal distraksiyon testi'), D('Boyun ön kaslarının dayanma süresi', 'Derin servikal fleksör endurans süresi'), D('Boyun ön kas dayanıklılığı', 'Derin servikal fleksör enduransı'), D('Boyun ön derin kaslarını', 'Derin servikal fleksörleri'),
  S('üst boyun dönme', 'üst servikal rotasyon'), S('boyun dönme', 'servikal rotasyon'), D('Kol sinir testi', 'Üst ekstremite nörodinamik testi (ULNT)'), D('Düz bacak kaldırma \\(SLR\\)', 'SLR'), D('Düz bacak kaldırma testi', 'SLR (Lasègue) testi'), D('Düz bacak kaldırma', 'SLR'), D('Sırt dayanıklılığı', 'Lomber ekstansör endurans'),
  D('Ayak bileği yukarı, diz düz', 'Dorsifleksiyon, diz ekstansiyonda'), D('Ayak bileği yukarı, diz bükük', 'Dorsifleksiyon, diz fleksiyonda'), E('el bileği yukarı bükme', 'el bileği ekstansiyon'), E('(?:ayak bileğini |ayak bileği |(?<!el )bileği |(?<!el )bilek )yukarı bükme', 'ayak bileği dorsifleksiyon'), E('bilek geri bükme|bilek kaldırma', 'el bileği ekstansiyon'), E('bilek bükme', 'el bileği fleksiyon'),
  D('Bileği kaldıran kas kasılıyor mu', 'El bileği ekstansörlerinde kontraksiyon var mı'), D('Bileği büken kas kasılıyor mu', 'El bileği fleksörlerinde kontraksiyon var mı'), D('bile(?:k|ği) kaldıran kasa', 'el bileği ekstansörlerine'), D('bile(?:k|ği) kaldıran kası', 'el bileği ekstansörlerini'), D('bile(?:k|ği) kaldıran kas', 'el bileği ekstansörleri'), D('bile(?:k|ği) büken kası', 'el bileği fleksörlerini'), D('bile(?:k|ği) büken kas', 'el bileği fleksörleri'),
  D('Ayağı kaldıran güç', 'Dorsifleksör gücü (tibialis anterior, MMT)'), D('ayağı kaldıran kası', 'tibialis anterioru'), D('ayağı kaldıran kas(?: \\(tibialis anterior\\))?', 'tibialis anterior'), D('Dizi açan güç', 'Kuadriseps gücü (MMT)'), D('dizi açan kas(?: \\(kuadriseps\\))?', 'kuadriseps'), D('Kalçayı açan güç', 'Gluteus maksimus gücü (MMT)'), D('kalçayı açan kas(?: \\(gluteus maksimus\\))?', 'gluteus maksimus'),
  D('Omzu yana açan güç', 'Omuz abdüktör gücü (deltoid)'), D('Dirseği açan güç', 'Dirsek ekstansör gücü (triseps)'), D('Parmakları açan güç|Parmakları açma gücü', 'Parmak ekstansör gücü'), D('parmak açan kas', 'parmak ekstansörleri'), D('parmak büken kas', 'parmak fleksörleri'), D('dirseği açan kas \\(triseps\\)', 'triseps'), D('dirseği büken kas \\(biseps\\)', 'biseps'), D('kolu kaldıran kas \\(deltoid\\)', 'deltoid'), D('omzu dışa döndüren kas', 'omuz eksternal rotatörleri'), D('uyluk arkası \\(hamstring\\)', 'hamstring'), D('kalçayı büken kas \\(iliopsoas\\)', 'iliopsoas'), D('boynu öne eğen kaslar', 'servikal fleksörler'),
  D('Kendi gücüyle yana kaldırma', 'Aktif omuz abdüksiyonu'), D('Elle dışa dönüş, dirsek yanda', 'Pasif eksternal rotasyon, dirsek gövde yanında'), D('Elle yana açma', 'Pasif abdüksiyon'), D('Elle öne kaldırma', 'Pasif fleksiyon'), D('Elle içe dönüş', 'Pasif internal rotasyon'), E('kendi gücüyle yana açma', 'aktif abdüksiyon'),
  E('kalçayı yana açma|kalça yana açma', 'kalça abdüksiyon'), S('kolu yana açma|yana açma|yana kaldırma', 'abdüksiyon'), S('öne kaldırma', 'fleksiyon'), E('(?:kalça )içe döndürme|kalça iç dönme', 'kalça internal rotasyon'), S('dışa döndürme', 'eksternal rotasyon'), S('içe döndürme', 'internal rotasyon'),
  [R('dışa dönüş(ünü|üne|ünde|ünden|ü|e|te|ten|ün)?(?![\\p{L}])'), (t, ek) => harf(t, 'eksternal rotasyon' + ({ ünü: 'unu', üne: 'una', ünde: 'unda', ünden: 'undan', ü: 'u', e: 'a', te: 'da', ten: 'dan', ün: 'un' }[ek] ?? ''))], [R('içe dönüş(ünü|üne|ü|e|te|ten|ün)?(?![\\p{L}])'), (t, ek) => harf(t, 'internal rotasyon' + ({ ünü: 'unu', üne: 'una', ü: 'u', e: 'a', te: 'da', ten: 'dan', ün: 'un' }[ek] ?? ''))],
  S('avuç yukarı çevirme', 'supinasyon'), S('avuç aşağı çevirme', 'pronasyon'), D('Omuz dışa dönüş', 'Omuz eksternal rotasyonu'),
  D('Diz açılma eksiği|Diz uzatma eksiği', 'Diz ekstansiyon kısıtlılığı'), D('Kalça açılma eksiği', 'Kalça ekstansiyon kısıtlılığı'), D('Dirsek uzatma kaybı', 'Dirsek ekstansiyon kaybı'), D('Dirsek uzatma testi', 'Dirsek ekstansiyon testi'), D('Dizin tam açılması', 'Tam diz ekstansiyonu'), D('Tam açılmaya kalan derece', 'Diz ekstansiyon kısıtlılığı, derece'), D('Dizi tam açmayı geri kazan', 'Tam diz ekstansiyonunu geri kazan'), D('Diz uzatma açıklığını çalış', 'Diz ekstansiyon açıklığını çalış'), D('Bükmeyi 90 dereceye getir', 'Fleksiyonu 90 dereceye getir'), D('uzatma eksiği', 'ekstansiyon kısıtlılığı'), D('uzatma eksiğini', 'ekstansiyon kısıtlılığını'),
  E('diz(?:i|in)? bükme', 'diz fleksiyon'), E('diz(?:i|in)? açma|diz uzatma|diz düzeltme', 'diz ekstansiyon'), E('kalça(?:yı)? bükme', 'kalça fleksiyon'), E('dirsek bükme', 'dirsek fleksiyon'), E('dirsek uzatma|dirsek açma', 'dirsek ekstansiyon'), E('parmak açma', 'parmak ekstansiyon'),
  D('dirsek bükme-uzatma|dirsek bükme uzatma', 'dirsek fleksiyon-ekstansiyonu'), [R('diz(?:i|ini)? (\\d+) derece (?:bükük|bükülü)(?![\\p{L}])'), (t, n) => harf(t, `diz ${n}° fleksiyonda`)],
  D('dizler (?:bükük|bükülü)', 'dizler fleksiyonda'), D('diz (?:bükük|bükülü)', 'diz fleksiyonda'), D('dirsek (?:bükük|bükülü)', 'dirsek fleksiyonda'), D('kalça (?:bükük|bükülü)', 'kalça fleksiyonda'), D('diz düz', 'diz ekstansiyonda'), D('dirsek düz', 'dirsek ekstansiyonda'),
  D('Ön uyluk kasılması ve kaldırma', 'Kuadriseps kontraksiyonu ve SLR'), D('Ön uyluk uyarımı', 'Kuadriseps aktivasyonu'), D('Ön uyluğa elektrikle uyarım', 'Kuadrisepse NMES'), D('uyluk önünü|ön uyluğu', 'kuadrisepsi'), D('ön uyluğa', 'kuadrisepse'), D('ön uyluğun', 'kuadrisepsin'), D('ön uyluk|uyluk önü', 'kuadriseps'), D('arka uyluk|uyluk arkası', 'hamstring'),
  D('kürek altı kasını', 'subskapularisi'), D('kürek kemiğini', 'skapulayı'), D('kürek kemiğinin', 'skapulanın'), D('kürek kemiği', 'skapula'), D('kürek kaslarını', 'skapular kasları'), D('kürek kasları', 'skapular kaslar'), D('kürekleri geri al(?:ma)?', 'skapular retraksiyon'), T('İtme', 'Lateropulsiyon (pusher)'), D('güvenlik sorularına dön', 'hekime haber ver'), D('Manşet ve skapular kasları', 'Rotator manşet ve skapular kasları'), D('Manşete kademeli yük ver', 'Rotator manşete kademeli yük ver'), D('Manşet ve kürek kaslarını', 'Rotator manşet ve skapular kasları'),
  D('leğen kemeri', 'pelvis kemeri'), D('leğende', 'pelviste'), D('leğenden', 'pelvisten'), [R('leğen(ini|inin|i|in|e)?(?![\\p{L}])'), (t, ek = '') => harf(t, 'pelvis' + ek)],
  D('kaval kemiğinin', 'tibianın'), D('kaval kemiğini', 'tibiayı'), D('kaval kemiği', 'tibia'), D('kaval kemiğinden', 'tibiadan'), D('Kaval kemiği üst ucu \\(tibia platosu\\)', 'Tibia platosu'), D('taban zarını', 'plantar fasyayı'), D('taban zarı', 'plantar fasya'), D('diz kapağı', 'patella'), D('diz kapağının', 'patellanın'),
  D('baldır boyu', 'gastrosoleus uzunluğu'), D('baldır germe', 'gastrosoleus germe'), D('baldır germesi', 'gastrosoleus germesi'), D('Baldırı ger', 'Gastrosoleusu ger'), D('kısa baldırı', 'kısa gastrosoleusu'), D('Baldırı ve bacağı güçlendir', 'Plantar fleksörleri ve bacağı güçlendir'), D('Baldır gücü', 'Plantar fleksör gücü'),
  D('Germe sonunda elindeki his|Sonda elindeki his|Bitişte elindeki his|Açılmanın sonunda elindeki his|Sonda his|Son his', 'end-feel'), D('Seçici motor kontrol', 'Selektif motor kontrol (SCALE)'), D('seçici kontrol', 'selektif kontrol'), D('Seçici', 'Selektif'), D('edilgen', 'pasif'), D('etkin hareket', 'aktif hareket'), D('kendi gücüyle', 'aktif'),
  D('Etkin ile edilgen', 'aktif ile pasif'), D('sırtüstüyken', 'supin pozisyonda'), D('Sırtüstü yatma', 'Supin yatış'), D('Yüzüstü yatma', 'Pron yatış'), D('sırtüstü', 'supin'), D('yüzüstü', 'pron'),
  D('Bir yanı ihmal', 'Unilateral neglect'), D('İhmal ve görme alanı', 'Neglect ve hemianopsi'), D('Görme alanı kaybı', 'Hemianopsi'), D('İtme, Burke toplamı', 'Lateropulsiyon (pusher), Burke toplamı'), D('İten hastada', 'Lateropulsiyonda'), D('Omuz boşluğu', 'Omuz sublüksasyonu'), D('Doğrulma tansiyonu', 'Ortostatik tansiyon'), D('kemik erimesi', 'osteoporoz'), D('Tek bacak çömelme', 'Tek bacak squat'), D('Tek bacak sıçrama', 'Tek bacak hop'), D('Topuk yükseltme', 'heel raise'), D('topuk kaldırma', 'heel raise'),
  D('(?<!yukarı )bükme sınırı', 'fleksiyon sınırı'), D('(?<!yukarı )Bükmenin', 'Fleksiyonun'), D('(?<!yukarı )Bükmeyi', 'Fleksiyonu'),
  T('30 altı: çocuk ortopedisi', '30 altı: kısıtlı'), T('Bu ağaçta sorun değil', 'Yeterli'), T('30 altı: güç dalı', '30 altı'), T('30 ve üstü: egzersiz ve kilo birlikte', '30 ve üstü'), T('0-20: denge çalışması', '0-20: düşük'), T('21-40: denge çalışması', '21-40: orta'), T('41-56: bu ağaçta sorun değil', '41-56: yüksek'),
  T('Kırmızı bant', 'Belirgin kısıtlı'), T('Sarı bant', 'Kısıtlı'), T('Yeşil bant', 'Yeterli'),
];
const BALDIR = [
  [R('baldır(ını|ı|a|da|dan|ın)?(?![\\p{L}])'), (t, ek = '') => harf(t, 'gastrosoleus' + ({ ını: 'unu', ı: 'u', a: 'a', da: 'ta', dan: 'tan', ın: 'un' }[ek] ?? ''))],
];
const SECIM = { hepsi: GENEL, cp: [...CP, ...GENEL, ...BALDIR] };
export function latince(s, konu) {
  if (typeof s !== 'string' || !s) return s; let y = s;
  for (const [d, f] of SECIM[konu === 'cp' ? 'cp' : 'hepsi']) y = y.replace(d, f);
  return y.replace(/(plantar fasya) \(plantar fasya\)/i, '$1');
}
// Yalnız gösterilen alanlar. Kimlik, kaynak künyesi ve hastaya söylenen cümle olduğu gibi kalır.
const ALAN = new Set(['ad', 'uzunAd', 'metin', 'nasil', 'baslik', 'yanilt', 'hedef', 'not', 'ekMetin', 'ekibeIlet', 'neden', 'yerine', 'uyari']), DUR = new Set(['kaynaklar', 'testler', 'komut', 'sozluk', 'eger', 'ister', 'guvenlik', 'kas', 'odak']);
export function latinceYap(x, konu, alan = '') {
  if (typeof x === 'string') return ALAN.has(alan) || alan === 'secenekAd' || alan === 'puanlar' || alan === 'isaret' ? latince(x, konu) : x;
  if (Array.isArray(x)) return x.map((y) => latinceYap(y, konu, alan));
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([a, y]) => [a, DUR.has(a) ? y : latinceYap(y, konu, alan === 'secenekAd' || alan === 'isaret' ? alan : a)]));
  return x;
}
// Yeni terimlerin ? açıklaması, düz Türkçe
export const EK_SOZLUK = {
  midstance: ['Basma ortası. Yürürken öbür bacağın yandan geçtiği an.', ['Midstance']], swing: ['Salınım. Yürürken ayağın havada öne gittiği dönem.', ['Swing']], stance: ['Basma. Ayağın yerde olduğu dönem.', ['Stance']], dorsifleksiyon: ['Ayağı yukarı, burnuna doğru çekme.', ['Dorsifleksiyon', 'dorsifleksiyonu', 'dorsifleksiyonda', 'Dorsifleksör', 'dorsifleksör']], 'plantar fleksiyon': ['Ayağı aşağı, parmak ucuna basar gibi uzatma.', ['Plantar fleksiyonda', 'Plantar fleksör', 'plantar fleksör', 'Plantar fleksiyon']],
  fleksiyon: ['Bükme.', ['Fleksiyon', 'fleksiyonu', 'fleksiyonda']], ekstansiyon: ['Açma, düzeltme.', ['Ekstansiyon', 'ekstansiyonu', 'ekstansiyonda']], abdüksiyon: ['Yana açma, gövdeden uzaklaştırma.', ['Abdüksiyon', 'abdüksiyonu']], 'eksternal rotasyon': ['Dışa döndürme.', ['Eksternal rotasyon', 'eksternal rotasyonu']], 'internal rotasyon': ['İçe döndürme.', ['İnternal rotasyon', 'internal rotasyonu']],
  gastrosoleus: ['Baldır: gastroknemius ile soleus birlikte.', ['Gastrosoleus', 'gastrosoleusu', 'Gastrosoleusu']], 'end-feel': ['Pasif hareketin sonunda elinde hissettiğin durma: yaylı ya da sert.', ['End-feel']], 'genu rekurvatum': ['Dizin geriye kaçması.', ['Genu rekurvatum', 'Genu rekurvatumu', 'genu rekurvatumu']], 'crouch gait': ['Çömelik yürüyüş: basarken diz bükük, ayak bileği fazla yukarı.', ['Crouch gait', 'Crouch']], catch: ['Hızlı germede kasın birden takıldığı an.', ['Catch']],
  Tardieu: ['Kası bir yavaş, bir hızlı gererek spastisiteyi kısalıktan ayıran test. R2 yavaş, R1 hızlı germe açısı.'], supin: ['Sırtüstü.', ['Supin']], pron: ['Yüzüstü.', ['Pron']], selektif: ['Bir eklemi ötekilerden ayrı oynatabilme.', ['Selektif']], pelvis: ['Leğen.', ['Pelvis']], MMT: ['Elle kas testi, 0-5 puan.'],
};

// Metindeki terimlerin yanına "?" düğmesi koyar. "?" sözcüğünden, ardından gelen noktalama da "?" işaretinden kopmaz.
export const kacis = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const e = kacis;
const soruIsareti = (t) => `<button class="s" type="button" data-terim="${e(t)}" aria-label="${e(t)} nedir" aria-expanded="false">?</button>`;
const SARGI = /<span class="bitisik">([^<]*)<button class="s"[^>]*>\?<\/button>([^<]*)<\/span>/g;
// desen: { r: terimleri bulan düzenli ifade, m: yazılış → terim }. gorulen: bu bölümde işaretlenmiş terimler, yerinde değişir.
export function isaretle(s, { r, m: harita }, gorulen) {
  let son = 0, c = ''; const y = String(s ?? '');
  for (const x of y.matchAll(r)) {
    if (x.index < son) continue;
    const t = harita.get(x[0]), yazi = x[0] + /^(?:[’'][\p{L}]+)?/u.exec(y.slice(x.index + x[0].length))[0]; // "?" sözcüğün ekinden sonra gelir
    c += e(y.slice(son, x.index)); son = x.index + yazi.length;
    if (gorulen.has(t)) { c += e(yazi); continue; }
    gorulen.add(t); const i = yazi.lastIndexOf(' ') + 1, nok = /^[.,;:!)]*/.exec(y.slice(son))[0]; son += nok.length;
    c += `${e(yazi.slice(0, i))}<span class="bitisik">${e(yazi.slice(i))}${soruIsareti(t)}${e(nok)}</span>`;
  }
  return c + e(y.slice(son));
}
// Başlık: tek terim varsa "?" başlığın son sözcüğüne geçer.
export function basIsaretle(html, ek = '') {
  const b = html.match(/<button class="s"[^>]*>\?<\/button>/g);
  if (b?.length !== 1) return html + e(ek);
  const d = html.replace(SARGI, '$1$2') + e(ek), i = d.lastIndexOf(' ') + 1;
  return `${d.slice(0, i)}<span class="bitisik">${d.slice(i)}${b[0]}</span>`;
}
