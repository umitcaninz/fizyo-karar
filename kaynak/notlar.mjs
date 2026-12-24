// Ders notları. Yazım kuralı: kaynak/notlar/YAZIM.md. Ağacı olan konularda değerlendirme, güvenlik ve tedavi ağaçtan gelir (js/not.js).
// [id, ad, grup]
export const LISTE = [
  ['bel', 'Bel ağrısı', 'Kas ve iskelet'], ['boyun', 'Boyun ağrısı', 'Kas ve iskelet'], ['omuz', 'Omuz ağrısı', 'Kas ve iskelet'], ['donuk-omuz', 'Donuk omuz', 'Kas ve iskelet'], ['dirsek', 'Dirsek ağrısı', 'Kas ve iskelet'],
  ['diz-kireclenme', 'Diz kireçlenmesi', 'Kas ve iskelet'], ['meniskus', 'Menisküs sorunu', 'Kas ve iskelet'], ['on-capraz', 'Ön çapraz bağ', 'Kas ve iskelet'], ['ayak-bilegi', 'Ayak bileği burkulması', 'Kas ve iskelet'], ['topuk', 'Topuk ağrısı', 'Kas ve iskelet'],
  ['karpal-tunel', 'Karpal tünel sendromu', 'Kas ve iskelet'], ['kalca', 'Kalça eklemi', 'Kas ve iskelet'], ['skolyoz', 'Skolyoz', 'Kas ve iskelet'], ['fibromiyalji', 'Fibromiyalji ve miyofasiyal ağrı', 'Kas ve iskelet'], ['inme', 'İnme', 'Sinir sistemi'], ['parkinson', 'Parkinson hastalığı', 'Sinir sistemi'], ['ms', 'Multipl skleroz', 'Sinir sistemi'], ['omurilik', 'Omurilik yaralanması', 'Sinir sistemi'], ['vestibuler', 'Vestibüler sorunlar', 'Sinir sistemi'],
  ['cp', 'Serebral palsi', 'Çocuk'], ['tortikolis', 'Doğuştan tortikolis', 'Çocuk'], ['kirik-sonrasi', 'Kırık sonrası', 'Ameliyat ve kırık'], ['kalca-kirigi', 'Kalça kırığı', 'Ameliyat ve kırık'], ['diz-protezi', 'Diz protezi', 'Ameliyat ve kırık'],
  ['el-tendon', 'El tendon yaralanması', 'Ameliyat ve kırık'],
  ['koah', 'KOAH', 'Solunum'], ['dusme', 'Yaşlıda düşme', 'Yaşlı sağlığı'],
];
export const notOku = async (k) => (await import(`./notlar/${k}.mjs?v=8b2993d6bd`)).default;
