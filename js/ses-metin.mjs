// Yapılışı okuyan ses için ortak kurallar: ekrandaki metin nasıl cümlelere bölünür, bir cümlenin ses dosyasının adı nedir.
// Üretim betiği (araclar/ses-liste.mjs) de tarayıcı da (js/ses.js) buradan okur. Burası değişirse dosya adları da değişir.
export const ETIKET = { durus: 'Duruş', el: 'Elin', yap: 'Yap', komut: 'Hastaya söyle' };

/** Ekrandaki metni cümlelere böler. "5. metatars" ve "3-4 haftada" bölünmez: noktadan sonra küçük harf gelirse cümle sürüyordur. */
export const cumleler = (metin) => String(metin ?? '').normalize('NFC').split(/\n+|(?<=[.!?…][”"’)]*)\s+(?=[“"(]?[\p{Lu}\p{N}])/u).map(duz).filter((c) => /[\p{L}\p{N}]/u.test(c));

/** Aynı cümle ekranda tırnaklı, noktalı ya da noktasız çıkabilir; hepsi aynı dosyayı kullanır. */
export const duz = (c) => { let x = c.replace(/\s+/g, ' ').trim().replace(/[.\s]+$/, ''); if (/^[“"]/.test(x) && !/[“”"]/.test(x.slice(1, -1))) x = x.replace(/^[“"]|[”"]$/g, ''); return x.replace(/^“|”$/g, '').replace(/[.\s]+$/, '').trim(); };

/** Aynı okunan cümleler tek dosya: büyük harf ve noktalama farkı sayılmaz. Rakamların arasındaki işaret kalır: 2-5 ile 2,5 ayrı okunur. */
const kok = (c) => duz(c).toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}%°]+/gu, (t, i, b) => (/\d/.test(b[i - 1]) && /\d/.test(b[i + t.length]) ? t : ' ')).trim();

/** Cümlenin dosya adı: 53 bitlik özet, 36 tabanında. */
export function ozet(cumle) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (const h of kok(cumle)) { const c = h.codePointAt(0); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(11, '0');
}
