// Ders notu, birinci bölüm: hastalığın kendisi. Hepsi genel bilgi, fizyoterapist onayı yok. Sayı ve doz bilerek yazılmaz.
// Değerlendirme, güvenlik ve tedavi bölümleri ağaçtan üretilir (js/not.js). Biçim: [başlık, giriş, maddeler]. yildiz: amaca göre egzersiz listesi.
export const NOTLAR = {
  cp: {
    bolum: [
      ['Tanım', 'Gelişmekte olan beyindeki, kendisi ilerlemeyen bir hasara bağlı kalıcı hareket ve duruş bozukluğu. Etkinliği kısıtlar. Beyindeki hasar ilerlemez ama kas kısalığı ve kemik sorunları büyürken artabilir.', []],
      ['Eşlik edebilenler', '', ['Epilepsi', 'Bilişsel ve davranışsal güçlük', 'Görme, işitme, konuşma sorunu', 'Yutma ve beslenme sorunu', 'Duyu sorunu: propriosepsiyon, stereognozi', 'Ağrı, uyku sorunu', 'İdrar kaçırma, kabızlık']],
      ['Etiyoloji', 'Çoğu çocukta tek neden yoktur, birkaç etken birleşir.', ['Prematürite, düşük doğum ağırlığı', 'Gebelikte enfeksiyon, plasenta sorunu', 'Fetal ya da yenidoğan beyin hasarı, intraventriküler kanama', 'Genetik yatkınlık']],
      ['Spastik tip', 'Tek yan (hemiplejik) ya da iki yan (diplejik, kuadriplejik).', ['Motor korteks ve piramidal yol etkilenir', 'Hıza bağlı tonus artışı, artmış derin tendon refleksi', 'Klonus, Babinski', 'Seçici motor kontrol kaybı ve kas zayıflığı', 'Gövdede tonus çoğu kez düşüktür']],
      ['Diskinetik tip', 'Bazal ganglionlar etkilenir. Tonus değişkendir, istemsiz hareket vardır.', ['Distonik: bükülmeli duruş, istek ya da dokunmayla artan kasılma', 'Koreoatetoid: hızlı ve düzensiz ya da yavaş, kıvrılan hareket']],
      ['Ataksik tip', 'Serebellum etkilenir.', ['Denge ve eşgüdüm bozukluğu, çoğu kez hipotoni', 'Dismetri: uzanırken hedefi şaşırma', 'Tremor, geniş tabanlı yürüyüş']],
      ['Temel nöromotor bozukluk', '', ['İstemli kas aktivasyonunda azalma, zayıflık', 'Sık kısalan: iliopsoas, addüktörler, hamstring, rektus femoris, gastroknemius, soleus, tibialis posterior', 'Kalça fleksiyon ve addüksiyon kontraktürü', 'Diz fleksiyon kontraktürü ya da genu rekurvatum', 'Ekin, ekinovarus ya da ekinovalgus', 'Kalça yer değiştirmesi, skolyoz, pelvik oblisite']],
      ['Tedavi ilkeleri', '', ['Hedefi çocuk ve aile seçer, görev gerçek yerinde çalışılır', 'Kuvvetlendirme aşamalı artar, işlevin içine taşınır', 'Germe: kısa pasif germe tek başına yetmez. Aktif kullanım ve uzun süreli konumla birleşir', 'Kısıtlayıcı zorunlu hareket tedavisi (CIMT): tek yanı etkilenen çocukta', 'Koşu bandı: yer üstünde yürümenin yerine değil, yanına']],
    ],
    yildiz: [
      ['Gluteus medius: pelvis dengesi', ['Yan yatışta abdüksiyon', 'Yana adımlama', 'Emeklemede kalça abdüksiyonu', 'Destekli tek ayağa ağırlık aktarma']],
      ['Gluteus maksimus: kalkma ve yürüme', ['Köprü', 'Destekli otur-kalk', 'Emeklemede kalça ekstansiyonu', 'Yere çömelip kalkma']],
      ['Diz açma', ['Kuadriseps izometrik', 'Düz bacak kaldırma', 'Aktif diz ekstansiyonu']],
      ['Ayak ve ayak bileği', ['Aktif dorsifleksiyon', 'Topuk temaslı adım', 'Öne ve arkaya denetimli ağırlık aktarma', 'Ekinovarusta tibialis anterior ve eversiyon gücü']],
      ['Gövde', ['Oturmada öne, yana ve dönerek uzanma', 'Emeklemede kol ve bacak uzatma', 'Dirençli gövde rotasyonu', 'Yüzüstü baş ve gövde ekstansiyonu']],
      ['Kol ve el', ['Duvara, topa itme', 'Dirsek açarak uzanma', 'Aktif supinasyon', 'Kavrama ve bırakma', 'Bantla skapula retraksiyonu']],
      ['Statik denge', ['Diz üstü duruş', 'Yarım diz duruşu', 'Tek ayak duruşu']],
      ['Dinamik denge', ['Yan adım, engel geçme', 'Farklı zeminde yürüme', 'Basamak inip çıkma', 'Oturarak ya da ayakta beklenmedik küçük itme']],
    ],
    hatirla: ['Dismetri ataksik tipin bulgusudur', 'Yeni beceri kaybı serebral palsinin seyri sayılmaz, hekim görür', 'Kalça izlemini sor'],
  },
  inme: {
    bolum: [
      ['Tanım', 'Beyin damarının tıkanması (iskemik) ya da yırtılması (hemorajik) ile aniden başlayan nörolojik kayıp.', []],
      ['Risk etkenleri', '', ['Hipertansiyon', 'Atriyal fibrilasyon', 'Diyabet, kolesterol yüksekliği', 'Sigara, hareketsizlik', 'Geçirilmiş inme ya da geçici iskemik atak']],
      ['Tutulan damara göre', '', ['Orta serebral arter: yüz ve kol bacaktan ağır, afazi ya da ihmal', 'Ön serebral arter: bacak koldan ağır', 'Arka serebral arter: görme alanı kaybı', 'Beyin sapı ve serebellum: baş dönmesi, ataksi, yutma güçlüğü']],
      ['Temel bozukluklar', '', ['Hemiparezi, istemli kontrol kaybı', 'Duyu ve propriosepsiyon kaybı', 'Spastisite ve kas kısalığı', 'Denge ve yürüme bozukluğu', 'Omuz subluksasyonu ve omuz ağrısı', 'İhmal, afazi, apraksi, yutma güçlüğü']],
      ['Tedavi ilkeleri', '', ['Göreve özgü, çok tekrarlı çalışma', 'Zayıf yanı işin içine katma', 'Hemiplejik kolu destekle, koldan çekme', 'Düşme ve basınç yarası önlemi', 'Aileyi ve bakım vereni eğitme']],
    ],
    yildiz: [
      ['Yatak ve oturma', ['Yana dönme', 'Köprü', 'Yatak kenarına oturma', 'Oturmada uzanma']],
      ['Kalkma ve ayakta durma', ['Otur-kalk', 'İki bacağa eşit yük', 'Basamağa dokunma']],
      ['Kol ve el', ['Masada uzanma', 'Kavrama ve bırakma', 'İki elle günlük iş']],
    ],
    hatirla: ['Yüzde kayma, kolda düşme, konuşma bozukluğu yeniyse acil', 'İhmali olan hasta düşme riskini fark etmeyebilir'],
  },
  bel: {
    bolum: [
      ['Tanım', 'Kaburga altı ile kalça kıvrımı arasındaki ağrı. Bacağa yayılabilir. Çoğunda tek bir doku nedeni gösterilemez.', []],
      ['Türleri', '', ['Özgül olmayan bel ağrısı: en sık görülen', 'Sinir kökü ağrısı: bacağa yayılır, uyuşma ya da güç kaybı olabilir', 'Spinal stenoz: yürüyünce artar, oturunca ya da öne eğilince azalır', 'Özgül neden: kırık, enfeksiyon, tümör, iltihaplı romatizma']],
      ['Riski artıranlar', '', ['Önceki bel ağrısı', 'Ağır ve tekrarlı yük', 'Hareketsizlik, sigara', 'Hareketten korkma, düşük ruh hâli, uyku sorunu']],
      ['Temel bulgular', '', ['Hareket kısıtlılığı ya da hareketle değişen ağrı', 'Gövde ve kalça kaslarında dayanıklılık kaybı', 'Düz bacak kaldırma ya da femoral germe ile yayılan ağrı', 'Dermatom, miyotom, refleks değişikliği']],
      ['Tedavi ilkeleri', '', ['Etkin kal, uzun yatak istirahati verme', 'Egzersiz ve eğitim temeldir', 'Elle tedavi egzersizin yanında, tek başına değil', 'Görüntüleme bulgusu her zaman ağrının nedeni değildir']],
    ],
    yildiz: [['Hareket', ['Kedi-deve', 'Diz göğse', 'Yüzüstü doğrulma']], ['Gövde ve kalça', ['Köprü', 'Kuş-köpek', 'Yan köprü']], ['Güne taşıma', ['Kademeli yürüyüş', 'Kalçadan eğilerek kaldırma']]],
    hatirla: ['Eyer bölgesinde uyuşma, idrar ya da dışkı denetiminin bozulması: acil', 'İki bacakta ilerleyen güçsüzlük: acil'],
  },
  boyun: {
    bolum: [
      ['Tanım', 'Ense ile üst sırt arasındaki ağrı. Baş, omuz ya da kola yayılabilir.', []],
      ['Türleri', '', ['Hareket kısıtlılığı ile giden', 'Hareket denetimi bozukluğu, kamçı yaralanması sonrası', 'Boyun kaynaklı baş ağrısı', 'Kola yayılan ağrı (servikal radikülopati)']],
      ['Riski artıranlar', '', ['Uzun süre aynı duruş', 'Kamçı yaralanması', 'Stres, uyku sorunu', 'Önceki boyun ağrısı']],
      ['Temel bulgular', '', ['Rotasyon ve yana eğilmede kısıtlılık', 'Derin boyun fleksörlerinde dayanıklılık kaybı', 'Skapula kaslarında zayıflık', 'Spurling, distraksiyon ve üst ekstremite germe testinde yanıt', 'Dermatom, miyotom, refleks değişikliği']],
      ['Tedavi ilkeleri', '', ['Etkin kal, boyunluğu gereksiz uzatma', 'Boyun ve skapula egzersizini birleştir', 'Elle tedavi egzersizin yanında', 'Çalışma düzenini sor, sık duruş değiştir']],
    ],
    yildiz: [['Hareket', ['Aktif rotasyon', 'Yana eğilme', 'Torakal ekstansiyon']], ['Kontrol ve güç', ['Çeneyi içeri alma', 'Skapula retraksiyonu', 'Boyun izometrik']]],
    hatirla: ['El beceriksizliği, denge kaybı, iki yanlı belirti: omurilik basısı düşün', 'Yeni ve alışılmadık şiddetli boyun ya da baş ağrısı, yanında baş dönmesi, çift görme, konuşma bozukluğu: damar sorunu düşün, elle tedavi yapma, acil'],
  },
  omuz: {
    bolum: [
      ['Tanım', 'Omuz ağrısının üç sık nedeni: rotator manşet tendonu sorunu, manşet yırtığı ve donuk omuz (adeziv kapsülit).', []],
      ['Manşet ilişkili ağrı', '', ['Kolu yana kaldırırken ağrılı ark', 'Dirençli dış rotasyon ya da abdüksiyonda ağrı', 'Pasif hareket çoğu kez korunur', 'Tekrarlı baş üstü iş ve ani yük artışı ile ilişkili']],
      ['Yırtık düşündüren', '', ['Travma sonrası kolu kaldıramama', 'Belirgin dış rotasyon zayıflığı', 'Kolu yanda dışa döndürüp tutamama (lag bulgusu)']],
      ['Donuk omuz', '', ['Aktif ve pasif hareket birlikte kısıtlı, en çok dış rotasyon', 'Gece ağrısı belirgin olabilir', 'Diyabet ve tiroit hastalığında daha sık', 'Önce ağrı, sonra sertlik baskındır, zamanla açılır']],
      ['Tedavi ilkeleri', '', ['Manşette kademeli yük temeldir', 'Donuk omuzda germenin gücü ağrı düzeyine göre seçilir', 'Skapula ve gövdeyi zincire kat', 'Boyundan yayılan ağrıyı ayır']],
    ],
    yildiz: [['Hareket', ['Sarkaç', 'Masada kaydırma', 'Sopayla dış rotasyon']], ['Manşet ve skapula', ['İzometrik dış rotasyon', 'Bantla dış rotasyon', 'Bantla çekiş', 'Duvarda kaydırma']]],
    hatirla: ['Göğüs, çene ya da sol kola yayılan ağrıda kalbi düşün: acil', 'Kızarık, sıcak eklem ve ateş: acil'],
  },
  dirsek: {
    bolum: [
      ['Tanım', 'Lateral epikondilit (tenisçi dirseği): ön kol ekstansör tendonunun, en çok ekstansör karpi radialis brevisin yüklenme sorunu. İltihaptan çok tendon yapısındaki değişimle gider. İç yanda olursa medial epikondilit (golfçü dirseği).', []],
      ['Riski artıranlar', '', ['Tekrarlı kavrama ve bilek kaldırma', 'Ani yük artışı', 'Titreşimli ya da ağır el aleti', 'Sigara']],
      ['Temel bulgular', '', ['Lateral epikondilde basmakla ağrı', 'Kavramada ağrı ve güç kaybı', 'Dirençli bilek ya da orta parmak ekstansiyonunda ağrı (Cozen, Maudsley)', 'Bileği pasif germede ağrı (Mill)']],
      ['Karışabilenler', '', ['Radial tünel sendromu', 'Boyundan yayılan ağrı (C6-C7)', 'Dirsek eklemi sorunu, bağ yaralanması']],
      ['Tedavi ilkeleri', '', ['Kademeli tendon yükü temeldir', 'Ağrıtan işi bütün bütün kesmeden azalt', 'Kavrama biçimini ve alet sapını düzenle', 'Bant ya da dirseklik kısa süreli yardımdır']],
    ],
    yildiz: [['Bilek ekstansörleri', ['İzometrik tutuş', 'Yavaş kaldır-indir', 'Eksantrik indirme']], ['Zincir', ['Kavrama', 'Supinasyon ve pronasyon', 'Omuz ve skapula gücü']]],
    hatirla: ['İki yanlı belirti ya da uyuşma varsa boyna bak', 'Kortizon iğnesi kısa sürede rahatlatır, uzun sürede sonucu kötüleştirebilir'],
  },
  'diz-kireclenme': {
    bolum: [
      ['Tanım', 'Diz osteoartriti: yalnız kıkırdağın değil kemik, sinovya, menisküs ve kasları da içeren bütün eklemin hastalığı.', []],
      ['Riski artıranlar', '', ['Yaş, kadın cinsiyet', 'Fazla kilo', 'Eski diz yaralanması ya da ameliyatı', 'Dizilim bozukluğu', 'Ağır çömelmeli iş']],
      ['Temel bulgular', '', ['Yükle artan, dinlenince azalan ağrı', 'Kısa süren sabah tutukluğu', 'Krepitasyon, kemik kenarında büyüme', 'Hareket kaybı, kuadriseps zayıflığı', 'Merdiven ve kalkmada güçlük']],
      ['Tedavi ilkeleri', '', ['Eğitim, egzersiz ve gerekiyorsa kilo yönetimi temeldir', 'Röntgendeki derece ile ağrı her zaman uyuşmaz', 'Hafif ve geçici ağrı egzersize engel değildir', 'Karada zorlanana su içi egzersiz', 'Baston ağrılı dizin karşı elinde']],
    ],
    yildiz: [['Kuadriseps ve kalça', ['Oturarak diz açma', 'Duvarda yarım çömelme', 'Köprü', 'Yan yatışta abdüksiyon']], ['İşlev', ['Otur-kalk', 'Basamak', 'Yürüyüş, bisiklet']]],
    hatirla: ['Sıcak, kızarık, ani şişen diz ve ateş: acil', 'Baldırda tek yanlı şişlik ve ağrı: pıhtı düşün'],
  },
  meniskus: {
    bolum: [
      ['Tanım', 'Menisküs, femur ile tibia arasında yükü dağıtan yarım ay biçimli kıkırdaktır. Yırtık travmayla ya da yaşla oluşan yıpranmayla görülür.', []],
      ['Türleri', '', ['Travmatik: genç, ayak yerde dizin dönmesiyle', 'Dejeneratif: orta yaş ve üstü, belirgin travma yok', 'Kova sapı: araya giren parça dizi kilitleyebilir', 'Dış kenar kanlanır, iyileşme olasılığı iç kenardan yüksektir']],
      ['Temel bulgular', '', ['Eklem aralığında hassasiyet', 'Saatler içinde ya da ertesi gün gelişen şişlik', 'Takılma, kilitlenme, boşalma hissi', 'McMurray, Thessaly, Apley testlerinde yanıt. Hiçbiri tek başına kesinlik vermez']],
      ['Tedavi ilkeleri', '', ['Dejeneratif yırtıkta ilk seçenek egzersizdir', 'Dizin tam açılmasını koru', 'Kuadriseps ve kalça gücü, sonra denge ve spor işi', 'Dikiş sonrası yük ve bükme sınırını cerrah belirler']],
    ],
    yildiz: [['Erken', ['Kuadriseps sıkma', 'Topuk kaydırma', 'Düz bacak kaldırma']], ['İlerleyen', ['Otur-kalk', 'Basamak', 'Tek bacak denge', 'Hamstring gücü']]],
    hatirla: ['Kilitli, açılamayan diz: ortopedi hızlı görür', 'MR\'da görülen yırtık her zaman ağrının nedeni değildir'],
  },
  topuk: {
    bolum: [
      ['Tanım', 'Plantar fasiit (plantar fasiopati): topuk kemiğinden parmaklara uzanan plantar fasyanın yüklenme sorunu. Topuk altı ağrısının en sık nedenidir.', []],
      ['Riski artıranlar', '', ['Kısıtlı ayak bileği dorsifleksiyonu', 'Fazla kilo', 'Uzun süre ayakta kalma', 'Koşuda ani yük artışı']],
      ['Temel bulgular', '', ['Sabah ya da dinlenme sonrası ilk adımda ağrı', 'Topuk altı iç yanda hassasiyet', 'Windlass testinde ağrı', 'Gün içinde açılır, uzun yükle yeniden artar']],
      ['Karışabilenler', '', ['Topuk stres kırığı: yanlardan sıkınca ağrı', 'Tarsal tünel: yanma, uyuşma', 'Topuk yağ yastığı ağrısı: topuğun ortasında', 'İltihaplı romatizma: iki yanlı, uzun sabah tutukluğu']],
      ['Tedavi ilkeleri', '', ['Fasya ve baldır germe', 'Kademeli ayak ve baldır yükü', 'Yükü düzenle, uygun ayakkabı', 'Bant ve tabanlık kısa süreli destek', 'Topuk dikeni çoğu kez ağrının nedeni değildir']],
    ],
    yildiz: [['Germe', ['Parmakları geri çekerek fasya germe', 'Diz düz baldır germe', 'Diz bükük baldır germe']], ['Güç', ['Topuk kaldırma, parmak altında havlu', 'Ayak içi kasları', 'Kalça gücü']]],
    hatirla: ['Gece ağrısı, ateş ya da açıklanamayan kilo kaybı: hekim', 'Diyabette ayak duyusuna ve deriye bak'],
  },
  'kirik-sonrasi': {
    bolum: [
      ['Tanım', 'Kırık sonrası rehabilitasyon: kaynama korunurken hareketi, gücü ve günlük işi geri kazanma.', []],
      ['İyileşme evreleri', '', ['Kanama ve iltihap', 'Yumuşak kallus', 'Sert kallus', 'Yeniden biçimlenme: aylar, yıllar sürer']],
      ['Kaynamayı geciktirenler', '', ['Sigara', 'Diyabet', 'Kötü beslenme, D vitamini eksikliği', 'Yetersiz kan akımı, enfeksiyon', 'Yetersiz tespit']],
      ['Temel bozukluklar', '', ['Eklem sertliği', 'Kas zayıflığı ve incelmesi', 'Ödem ve ağrı', 'Denge ve yürüme bozukluğu, düşme korkusu']],
      ['Tedavi ilkeleri', '', ['Yük ve hareket sınırını cerrah belirler, yazılı iste', 'Tespit dışındaki eklemleri erken çalıştır', 'Ödem için yükseltme ve aktif pompa', 'Düşük enerjili kırıkta kemik sağlığını ve düşme riskini sor']],
    ],
    yildiz: [['Erken', ['Komşu eklem hareketi', 'İzometrik kasılma', 'Yardımcı araçla yürüme']], ['İlerleyen', ['Aktif hareket', 'Kademeli direnç', 'Denge', 'Merdiven ve günlük iş']]],
    hatirla: ['Pasif germede dayanılmaz ağrı, gergin şiş uzuv: kompartman sendromu, acil', 'Baldırda şişlik ya da nefes darlığı: pıhtı, acil', 'Orantısız ağrı, renk ve ısı değişimi: karmaşık bölgesel ağrı sendromu (CRPS) düşün'],
  },
};
