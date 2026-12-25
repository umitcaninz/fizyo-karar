// Anlamayan ve konuşamayan hasta. Tek form sorusu her konuda aynıdır; yanıtı konunun kendi komut sorusunu ve "komut izleme" yetisini doldurur.
// Konuşamamak tedaviyi değiştirmez, soruş ve izleme biçimini değiştirir. Komut izleyememek komut isteyen işi kapatır.
// Metinlerin hepsi programın önerisidir (taslak), fizyoterapist onayı bekler.
import { durum } from './karar.js?v=44b7054352';
import EK from './konu-ek.mjs?v=44b7054352';
export const ILETISIM = [
  ['konusuyor', 'Anlıyor, konuşuyor'],
  ['konusamiyor', 'Anlıyor, konuşamıyor'],
  ['gostererek', 'Sözü anlamıyor, gösterince yapıyor'],
  ['yapamiyor', 'Gösterince de yapamıyor'],
];
export const ILETISIM_NOT = 'Afazi, dizartri, işitme kaybı, yabancı dil, demans ya da bilişsel etkilenim olabilir.';
const YETI = 'anlama-komut';
// Konunun kendi komut sorusu: [girdi, form yanıtına karşılık gelen değerler]. null: muayenede sorulur.
const GIRDI = {
  cp: ['cp.girdi.komut', { konusuyor: 'sozle', konusamiyor: 'sozle', gostererek: 'gostererek', yapamiyor: 'izleyemiyor' }],
  inme: ['inme.girdi.komut', { konusuyor: null, konusamiyor: null, gostererek: 'gostererek', yapamiyor: 'izleyemiyor' }],
  'diz-kireclenme': ['ortak.girdi.anlama', { konusuyor: 'komutla', konusamiyor: 'komutla', gostererek: 'gostererek', yapamiyor: 'anlamiyor' }],
  meniskus: ['ortak.girdi.anlama', { konusuyor: 'komutla', konusamiyor: 'komutla', gostererek: 'gostererek', yapamiyor: 'anlamiyor' }],
  'kirik-sonrasi': ['ortak.girdi.anlama-komut', { konusuyor: 'var', konusamiyor: 'var', gostererek: 'var', yapamiyor: 'yok' }],
};
// Komut izlemesi beklenmeyen konuda (bebek) soru sorulmaz: uygulama.mjs içinde iletisim: false.
export const iletisimSorulur = (konu) => EK[konu]?.iletisim !== false;
export const komutGirdisi = (konu) => GIRDI[konu]?.[0];
export function iletisimYaz(h, x) {
  h.iletisim = x; const [id, d] = GIRDI[h.konu] || [];
  if (!id || h.konu === 'kirik-sonrasi') h.yetiler[YETI] = x === 'yapamiyor' ? 'yok' : 'var'; else delete h.yetiler[YETI];
  if (id) { if (d[x] != null) h.girdiler[id] = d[x]; else if (/^(gostererek|izleyemiyor)$/.test(h.girdiler[id])) delete h.girdiler[id]; }
}
// Muayenede komut sorusu değiştirildiyse geçerli olan odur.
export function iletisimDurum(h) {
  if (!iletisimSorulur(h.konu)) return null;
  const [id] = GIRDI[h.konu] || [], x = id && h.girdiler[id];
  if (h.yetiler?.[YETI] === 'yok' || /^(izleyemiyor|anlamiyor)$/.test(x) || (h.konu === 'kirik-sonrasi' && x === 'yok') || (id && durum(x) === 'yapamiyor')) return 'yapamiyor';
  if (x === 'gostererek') return 'gostererek';
  if (h.iletisim === 'konusuyor' || h.iletisim === 'konusamiyor') return h.iletisim;
  if (h.iletisim === 'gostererek' && !(GIRDI[h.konu]?.[1].gostererek === 'gostererek' && durum(x) === 'deger')) return 'gostererek';
  return h.iletisim || h.vaka ? 'konusuyor' : null; // muayenede sözle yaptığı görüldü
}

// ---------- muayene ----------
const SORU = /agri|duyu|uyus|karincalanma|gece|sabah|hedef|seyir|-gun$|artis|azaltiyor|spurling|sinir-testi|slump|hawkins|ark$|direncli|spadi|koos|prwe|ndi|dusme|omuz-agrisi/;
export function muayeneNot(d, a) {
  const oz = (a?.girdiler || []).some((id) => SORU.test(id));
  if (d === 'konusamiyor') return oz ? 'Evet-hayır sorusu sor; başıyla, eliyle ya da kartla yanıtlasın. Ağrının yerini kendi üzerinde, şiddetini 0-10 çizelgesinde parmağıyla göstersin. Test sırasında dur işareti: elini kaldırması.' : 'Komutu olağan biçimde ver. Başlamadan dur işaretini kararlaştır: elini kaldırması. Her tekrarda yüzüne bak.';
  if (d === 'gostererek') return oz ? 'Soruyu sözle uzatma: ağrıyan yeri göstermesini iste, yüz ifadesi ölçeğini önüne koy. Aynı soruyu iki kez sor; yanıtlar tutmuyorsa yakınının bilgisini ve gözlemini yaz.' : 'Hareketi önce kendi üzerinde göster, sonra eklemi pasif taşıyarak bir kez yaptır, ardından kendisi yapsın. Yapamadıysa güçsüzlük yazma, önce komutu anladığından emin ol.';
  if (d === 'yapamiyor') return oz ? 'Öyküyü yakınından al. Ağrıyı dinlenmede ve harekette ayrı gözle: yüz buruşturma, inleme, koruma, uzvu çekme. Güvenilir yanıt yoksa sayı uydurma, "Ölçemedim" seç.' : 'Pasif ölç ve günlük işte gözle: yataktan kalkma, oturma, uzanma. İstemli güç ve selektif kontrol testi güvenilir değildir; sonuç yoksa "Yapamıyor" ya da "Ölçemedim" seç.';
  return '';
}
// Komut isteyen ama ağaçta seçeneği yazılı olmayan ölçümlerin gözlem karşılığı
const GOZLEM = {
  'bel.girdi.slump': 'Slump testi yapılmaz. Pasif düz bacak kaldırmada yüz ifadesi ve korumayı izle.', 'bel.girdi.agri-kesilmiyor': 'Yakınına sor: rahatladığı bir duruş var mı? Yatarken de sürekli huzursuzsa yaz.', 'bel.girdi.artis-suresi': 'Hareketten sonra koruma ve huzursuzluğun ne kadar sürdüğünü yakını izler.', 'bel.girdi.gece-uyandiriyor': 'Gece uyanma ve inlemeyi yakınına ya da servise sor.', 'bel.girdi.sabah-dakika': 'Sabah ilk kalkışta tutukluğun ne kadar sürdüğünü yakınına sor.', 'bel.girdi.kisa-yuruyus-azaltiyor': 'Kısa yürüyüş öncesi ve sonrası koruma ile yüz ifadesini karşılaştır.',
  'boyun.girdi.kol-sinir-testi': 'Test yapılmaz: durması gereken noktayı söyleyemez.', 'boyun.girdi.spurling': 'Test yapılmaz: kompresyonda semptomu bildiremez.', 'boyun.girdi.donme-ucta-agri': 'Kendiliğinden dönüşü gözle: bir yana bakmaktan kaçınıyor mu?', 'boyun.girdi.on-kas-dayanikliligi': 'Süre testi yapılmaz. Yatakta başını kendiliğinden kaldırıp tutuşunu gözle.', 'boyun.girdi.damar-on-bakisi': 'Öyküyü yakınından al. Bilgi eksikse servikal manuel teknik uygulanmaz.', 'boyun.girdi.kaza-risk-uclusu': 'Kaza öyküsünü yakınından ve kayıttan al.', 'boyun.girdi.ndi-yuzde': 'Ölçek doldurulmaz. Giyinme, yemek ve uykudaki zorlanmayı yakınına sor.',
  'cp.girdi.scale-ayak': 'SCALE yapılmaz. Oyuncağa ayağıyla uzanırken ayak bileğini ayrı oynatabildiğini gözle.', 'cp.girdi.scale-diz': 'SCALE yapılmaz. Otururken topa vururken dizini kalçadan ayrı açabildiğini gözle.', 'cp.girdi.topuk-ustunde-3-adim': 'Oyunla dene. Kendiliğinden yürüyüşte topuk temasını gözle.', 'ortak.girdi.guc-kuadriseps': 'Elle kas testi güvenilir değil. Otururken dizini yer çekimine karşı kendiliğinden açabildiğini gözle.',
  'ortak.girdi.dusme-uc-soru': 'Yakınına sor: son bir yılda düşme, yürürken dengesizlik, düşmekten kaçınma.', 'inme.girdi.bilek-acma': 'Günlük işte gözle: uzanırken el bileği kendiliğinden kalkıyor mu?', 'inme.girdi.parmak-acma-en-az': 'Günlük işte gözle: tuttuğunu bırakırken parmaklar açılıyor mu?', 'kirik-sonrasi.girdi.el-istemli-hareket': 'Eline tanıdık bir eşya ver, kendiliğinden kavrayıp bıraktığını gözle.', 'meniskus.girdi.on-uyluk-guc-orani': 'Güç ölçümü güvenilir değil. Sandalyeden kalkarken iki bacağa yük dağılımını gözle.',
  'omuz.girdi.agrili-ark': 'Pasif elevasyonda hangi açıda yüzünü buruşturduğunu ya da kolunu çektiğini izle.', 'omuz.girdi.hawkins': 'Test yapılmaz: bildik ağrıyı söyleyemez.', 'omuz.girdi.direncli-acma': 'Test yapılmaz. Giyinirken ve uzanırken kolu koruyuşunu gözle.', 'omuz.girdi.spadi': 'Ölçek doldurulmaz. Giyinme, yıkanma ve uykudaki zorlanmayı yakınına sor.', 'topuk.girdi.sinir-testi': 'Test yapılmaz. Deri duyusunu hafif dokunmaya çekme yanıtıyla, renk ve ısıyı bakıyla değerlendir.',
};
for (const x of Object.values(EK)) Object.assign(GOZLEM, x.gozlem || {});
const komutIster = (g) => JSON.stringify(g.ister || []).includes(YETI);
export const gozlem = (g) => (g.yapamazsa?.metin && !/\.girdi\.|ile aynı/.test(g.yapamazsa.metin) ? g.yapamazsa.metin : GOZLEM[g.id] || '');
export const gozlemGoster = (d, g) => d === 'yapamiyor' && komutIster(g) && gozlem(g);
export const GOZLEMLER = GOZLEM;

// ---------- tedavi ----------
export const TEDAVI = {
  konusamiyor: 'Tedavi aynı kalır, izleme değişir. Başlamadan dur işaretini kararlaştır: elini kaldırması. Her setin sonunda ağrıyı 0-10 çizelgesinde göstersin. Konuşma testi yerine Borg çizelgesini kullan, "söyle" denen yerde parmağıyla göstersin. Ev programını resimli ver, sana göstererek yinelesin.',
  gostererek: 'Sözle anlatma: hareketi önce kendi üzerinde göster, sonra pasif taşıyarak bir kez yaptır, ardından kendisi yapsın. Bir seferde tek hareket. Ağrıyı yüz ifadesi ölçeğiyle ve koruma hareketinden izle. Ev programı resimli olsun ve yakınına da öğretilsin.',
  yapamiyor: 'Aktif katılım beklenmez. Dokunmadan önce göz hizasına geç, elini göster ve yavaş başla. Yüz buruşturma, inleme, kasılma ya da uzvu çekme dur işaretidir. Evdeki bölümü yakını yapar: önce sen göster, sonra onun yaptığını izle.',
};

// ---------- vaka pratiği ----------
// Şık: kimlik, ad, uygulama, yanlışsa gerekçesi.
const SORULAR = [
  { id: 'konusamiyor', hasta: 'Anlıyor, konuşamıyor (motor afazi)', soru: 'Bu hastada planı ve ağrı izlemini nasıl kurarsın?', dogru: 'aynen',
    l: [['aynen', 'Aynı tedavi, sözsüz ağrı izlemi', 'Dur işareti başlamadan kararlaştırılır (el kaldırma). Set sonunda 0-10 çizelgesinde parmakla gösterme, resimli ev programı'], ['pasif', 'Aktif egzersiz yerine pasif ROM', 'Sözlü geri bildirim olmadığı için istemli kasılma istenmez, seans pasif tekniklerle sürer', 'Komutu anlıyor ve uyguluyor; aktif egzersizi bırakmak için neden yok.'], ['ertele', 'Egzersizi ertele, önce dil ve konuşma terapisi', 'Sözlü ağrı puanı güvenilir olana kadar yalnız pozisyonlama', 'Tedaviyi seçtiren bulgular değişmedi; ağrıyı 0-10 çizelgesinde parmağıyla gösterebilir.'], ['sozlu', 'Aynı tedavi, yalnız sözlü ağrı puanı', 'Set sonunda NPRS sorulur, yanıt alınamazsa ağrı yok kabul edilip yük artırılır', 'Yanıt vermemesi ağrısı olmadığını göstermez.']],
    neden: 'Komutu anlıyor ve uyguluyor, bu yüzden tedaviyi seçtiren bulgular değişmedi. Değişen tek şey ağrıyı ve durma isteğini bildirme yolu.' },
  { id: 'gostererek', hasta: 'Sözü anlamıyor, gösterince yapıyor', soru: 'Bu hastada egzersizi nasıl öğretirsin?', dogru: 'goster',
    l: [['goster', 'Aynı tedavi, demonstrasyon ve taktil yönlendirme', 'Önce terapist kendi üzerinde gösterir, sonra pasif taşıyarak bir tekrar, ardından aktif. Bir seferde tek hareket, ağrı yüz ifadesi ölçeğiyle'], ['uzun', 'Aynı tedavi, ayrıntılı sözlü anlatım', 'Bütün basamaklar baştan anlatılır, anlamadığında daha yüksek sesle yinelenir', 'Sözü anlamıyor; anlatımı uzatmak öğretmez, gösterince yapıyor.'], ['guc', 'Kuvvet kaybı kabul edip dirençsiz programa geç', 'Sözlü komutla kasılma alınamadığı için kas gücü düşük yazılır', 'Sözlü komutla yapmaması güçsüzlük kanıtı değildir.'], ['yakin', 'Seansı yakını yaptırır', 'Terapist anlatır, aktif egzersizin tamamını yakını uygulatır', 'Gösterileni kendisi yapabiliyor; yakınına yalnız ev programı öğretilir.']],
    neden: 'Gösterileni yapabiliyor, demek ki tedavi uygulanabilir; öğretme yolu değişir.' },
];
const ozet = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
export function iletisimSorusu(tohum, n) {
  const s = SORULAR[n % SORULAR.length];
  return { tur: 'iletisim', id: s.id, hasta: s.hasta, soru: s.soru, neden: s.neden, dogru: s.dogru, secenekler: s.l.map(([id, ad, t, neden]) => ({ id, ad, satir: [['Uygulama', t]], ...(neden ? { neden } : {}) })).sort((a, b) => ozet(tohum + a.id) - ozet(tohum + b.id)) };
}
