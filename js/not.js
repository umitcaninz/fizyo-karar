// Ders notu: elle yazılan genel bölüm + ağaçtan üretilen değerlendirme, güvenlik ve tedavi. Ekran bilmez, test edilir.
const kisalt = (s) => String(s).replace(/ var mı\?.*$/, '').replace(/( m[ıiuü])?\?.*$/, '').trim();
export function notYap(v, n) {
  const g = (s) => v.guvenlik.filter((x) => x.sinif === s).map((x) => kisalt(x.soru)), kart = Object.values(v.kartlar).filter((k) => k.tur === 'tedavi');
  const metin = (l) => (l || []).filter((p) => p.metin).map((p) => p.metin).join(' ');
  return [
    ...n.bolum.map(([baslik, giris, madde]) => ({ baslik, giris, madde, tur: 'genel' })),
    { baslik: 'Değerlendirme', giris: 'Programın sorduğu sıra', madde: [...new Set(v.adimlar.map((a) => a.ad))], tur: 'agac' },
    { baslik: 'Acil', giris: 'Biri varsa tedavi yok, acile yönlendir', madde: g('acil'), tur: 'dikkat' }, { baslik: 'Bugün hekim', giris: '', madde: g('bugun'), tur: 'dikkat' },
    { baslik: 'Unutma', giris: '', madde: n.hatirla, tur: 'genel' },
    ...n.yildiz.map(([baslik, madde], i) => ({ baslik, giris: '', madde, tur: 'yildiz', ust: i ? '' : 'Amaca göre egzersiz' })),
    ...kart.map((k, i) => ({ baslik: k.baslik, giris: metin(k.amac), madde: k.bicimler.slice(0, 4).map((b) => b.ad).filter((x) => x && x !== k.baslik), tur: 'yildiz', ust: i ? '' : 'Programdaki tedaviler' })),
  ].filter((b) => b.giris || b.madde.length);
}
