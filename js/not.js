// Ders notu: elle yazılan bölümler + ağacı olan konularda ağaçtan üretilen değerlendirme, güvenlik ve tedavi. Ekran bilmez, test edilir.
import { latince } from './terim.mjs?v=dbc95febd1';
const kisalt = (s) => String(s).replace(/ m[ıiuü](?= (ya da|ve) |[,;])/g, '').replace(/ var mı\?.*$/, '').replace(/( m[ıiuü])?\?.*$/, '').trim();
// "Metin [id1,id2]" -> { t: 'Metin', k: ['id1', 'id2'] }
export const ayir = (s) => { const k = [], t = String(s).replace(/\s*\[([a-z0-9][a-z0-9,. -]*)\]/gi, (x, l) => { k.push(...l.split(',').map((y) => y.trim())); return ''; }); return { t: t.trim(), k: [...new Set(k)] }; };
// Bölümün rengi türünden gelir: aynı tür bütün notlarda aynı renktir.
const RENK = [[/tedavi|ilke|rehabilitasyon|ortez|yönetim|korunma|önlem/i, 'tedavi'], [/karış|ayır|ayırt/i, 'ayirici'], [/test|ölçek|ölçüm|ölçüt/i, 'test'], [/neden|risk|etiyoloji|geciktiren|artıran/i, 'neden'], [/tip|tür|evre|dönem|greft|şiddet|sınıf|damar|seyir|aşama|form/i, 'tip'], [/bulgu|bozukluk|belirti|eşlik|düşündüren|sorun|ağrı|omuz/i, 'bulgu']];
export const renkBul = (baslik) => RENK.find(([d]) => d.test(baslik.toLocaleLowerCase('tr')))?.[1] || 'tanim';
export function notYap(v, n) {
  const g = (s) => (v ? v.guvenlik.filter((x) => x.sinif === s).map((x) => kisalt(x.soru)) : n[s] || []), kart = v ? Object.values(v.kartlar).filter((k) => k.tur === 'tedavi') : [];
  const metin = (l) => [...new Set((l || []).filter((p) => p.metin).map((p) => p.metin.replace(/\.$/, '')))].join('. '), no = [], numara = (id) => { if (!no.includes(id)) no.push(id); return no.indexOf(id) + 1; };
  const coz = (s, isaret) => { if (!isaret) return { t: String(s), n: [] }; const x = ayir(s); return { t: latince(x.t), n: x.k.map(numara) }; };
  const b = [
    ...n.bolum.map(([baslik, giris, madde]) => ({ baslik, giris, madde, tur: 'genel', renk: renkBul(baslik), isaret: true })),
    { baslik: 'Değerlendirme', giris: v ? 'Programın sorduğu sıra' : '', madde: v ? [...new Set(v.adimlar.map((a) => a.ad))] : n.olcum || [], tur: 'genel', renk: 'olcum', isaret: !v },
    { baslik: 'Acil', giris: 'Biri varsa tedavi yok, acile yönlendir', madde: g('acil'), tur: 'dikkat', renk: 'acil', isaret: !v }, { baslik: 'Bugün hekim', giris: '', madde: g('bugun'), tur: 'dikkat', renk: 'bugun', isaret: !v },
    { baslik: 'Unutma', giris: '', madde: n.hatirla, tur: 'dikkat', renk: 'unutma', isaret: true },
    ...n.yildiz.map(([baslik, madde], i) => ({ baslik, giris: '', madde, tur: 'yildiz', renk: 'egzersiz', ust: i ? '' : 'Amaca göre egzersiz', isaret: true })),
    ...kart.map((k, i) => ({ baslik: k.baslik, giris: metin(k.amac), madde: k.bicimler.slice(0, 4).map((x) => x.ad).filter((x) => x && x !== k.baslik), tur: 'yildiz', renk: 'program', ust: i ? '' : 'Programdaki tedaviler' })),
  ].filter((x) => x.giris || x.madde.length).filter((x) => x.madde.length || x.tur !== 'dikkat').map(({ isaret, ...x }) => ({ ...x, giris: coz(x.giris, isaret), madde: x.madde.map((y) => coz(y, isaret)) }));
  if (no.length) b.push({ baslik: 'Kaynaklar', giris: { t: 'Numarasız satırlar genel bilgi ya da programın kendi önerisidir.', n: [] }, madde: no.map((id, i) => ({ t: `${i + 1}. ${n.kaynaklar[id] || id}`, n: [] })), tur: 'kaynakca', renk: 'kaynak' });
  return b;
}

// Başlıktaki vücut şeması: ilgili bölge renkli. Kendi çizimimiz.
const BOLGE = { bel: ['bel'], boyun: ['boyun'], omuz: ['omuz'], 'donuk-omuz': ['omuz'], dirsek: ['dirsek'], 'karpal-tunel': ['bilekel'], 'el-tendon': ['bilekel'], kalca: ['kalca'], 'diz-kireclenme': ['diz', 'diz2'], meniskus: ['diz'], 'on-capraz': ['diz'], 'diz-protezi': ['diz'], 'ayak-bilegi': ['bilek'], topuk: ['bilek'], skolyoz: ['omurga'], fibromiyalji: ['omurga', 'boyun', 'kalca'], omurilik: ['omurga'], inme: ['bas'], parkinson: ['bas'], ms: ['bas', 'omurga'], vestibuler: ['bas'], cp: ['bas'], tortikolis: ['boyun'], 'kirik-sonrasi': ['bilekel', 'diz2'], 'kalca-kirigi': ['kalca'], koah: ['gogus'], dusme: ['kalca', 'bilek'] };
const YER = { bas: [60, 20, 13], boyun: [60, 42, 9], omuz: [38, 57, 11], dirsek: [27, 91, 10], bilekel: [21, 121, 9], gogus: [60, 70, 17], bel: [60, 103, 13], kalca: [47, 122, 11], diz: [47, 168, 11], diz2: [73, 168, 11], bilek: [47, 211, 10] };
export const sema = (k) => `<svg class="sema" viewBox="0 0 120 228" aria-hidden="true"><g class="govde"><circle cx="60" cy="20" r="14"/><path d="M60 34V44M42 56H78M40 58 29 91 21 122M80 58 91 91 99 122M48 124 47 168 47 210M72 124 73 168 73 210M47 212 40 217M73 212 80 217"/><path class="dolu" d="M44 52H76Q80 52 79 58L74 96Q73 104 75 112L77 126H43L45 112Q47 104 46 96L41 58Q40 52 44 52Z"/></g><g class="vurgu">${(BOLGE[k] || []).map((b) => (b === 'omurga' ? '<path class="hat" d="M60 38V122"/>' : `<circle class="hale" cx="${YER[b][0]}" cy="${YER[b][1]}" r="${YER[b][2] + 7}"/><circle cx="${YER[b][0]}" cy="${YER[b][1]}" r="${YER[b][2] * 0.62}"/>`)).join('')}</g></svg>`;
