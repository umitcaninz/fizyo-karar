// Hasta takibi: kayıtlı seanslardan ölçüm serileri, uyarılar ve hedef durumu. Ekran bilmez, klinik eşik üretmez.
const YANLAR = ['sag', 'sol'];
const sayi = (x) => typeof x === 'number' && Number.isFinite(x);
const gunluk = (o) => o.gunluk || {};
// Takipte sayılan seanslar: "ekip karar verdi" satırı ölçüm seansı değildir
export const olcumSeansi = (h) => (h.seanslar || []).filter((o) => o.hedefSonuc !== 'ekip-gordu');

// Hedef olarak seçilebilecek ve grafiği çizilebilecek ölçümler: seansların ve bugünkü işin yeniden ölçülen sayıları
export function olcumler(v, h, kart) {
  const id = [...olcumSeansi(h).map((o) => o.kart), kart].flatMap((k) => (v.kartlar[k]?.yenidenOlc || []).map((q) => q.girdi));
  return [...new Set(id)].map((x) => v.girdiler.find((g) => g.id === x)).filter((g) => g && g.tur === 'sayi');
}

// [{ g, cizgiler: [{ yan, nokta: [{ i, x, yaklasik }] }] }]; i, seansın sıra numarasıdır
export function seriler(v, h) {
  const l = olcumSeansi(h);
  return olcumler(v, h).map((g) => {
    const c = {};
    l.forEach((o, i) => {
      const d = o.olcumler?.[g.id], ciftli = d && typeof d === 'object' && YANLAR.some((y) => y in d);
      for (const yan of ciftli ? YANLAR : ['tek']) {
        const x = ciftli ? d[yan] : d;
        if (sayi(x)) (c[yan] ??= []).push({ i, x, yaklasik: !!o.yaklasik?.[g.id]?.[yan] });
      }
    });
    return { g, cizgiler: Object.entries(c).map(([yan, nokta]) => ({ yan, nokta })) };
  }).filter((s) => s.cizgiler.length);
}

export const agriSerisi = (h) => olcumSeansi(h).flatMap((o, i) => (sayi(gunluk(o).agri) ? [{ i, x: gunluk(o).agri }] : []));

export function uyarilar(h) {
  const l = olcumSeansi(h), sonuc = l.map((o) => o.hedefSonuc).filter(Boolean), agri = agriSerisi(h), ev = gunluk(l.at(-1) || {}).ev, u = [];
  if (sonuc.at(-1) === 'kotulesti') u.push('Son değerlendirme "Kötüleşti". Aynı işi sürdürmeden önce ekiple görüş.');
  else if (sonuc.length > 1 && sonuc.slice(-2).every((x) => x === 'degismedi')) u.push('İki değerlendirmedir değişmedi. Dozu, yapılışı ve evde devamı denetle; yine değişmezse ekiple karar ver.');
  if (agri.length > 1 && agri.at(-1).x > agri.at(-2).x) u.push(`Ağrı arttı: önce ${agri.at(-2).x}, sonra ${agri.at(-1).x}.`);
  if (ev === 'yapmadi') u.push('Son seansta evde egzersiz yapılmamış. Sonucu yorumlarken bunu hesaba kat.');
  return u;
}

// Hedefin yönü ilk ölçümden bellidir: hedef büyükse artmalı, küçükse azalmalı
export function hedefDurum(v, h, simdi = Date.now()) {
  const q = h.hedef || {}, c = seriler(v, h).find((s) => s.g.id === q.girdi)?.cizgiler || [];
  const yanlar = sayi(q.deger) ? c.map(({ yan, nokta }) => { const ilk = nokta[0].x, son = nokta.at(-1).x; return { yan, son, ulasti: q.deger > ilk ? son >= q.deger : q.deger < ilk ? son <= q.deger : son === q.deger }; }) : [];
  const hafta = sayi(q.hafta) && q.tarih ? { gecen: Math.floor((simdi - Date.parse(q.tarih)) / 6048e5) + 1, toplam: q.hafta } : null;
  return { yanlar, hafta };
}
