// Canlı üç boyutlu beden. Model: BodyParts3D, CC BY 4.0. Kas ve kemik yalnız sağ bacakta; sol taraf ayna görüntüsü.
import * as T from '../uygulama/three/three.module.js?v=ce157af2ec';
import { adres } from './depo.js?v=ce157af2ec';
import { AYAK_YERI, DUZ, EKLEM, N, agirliklar, ayakCoz, uygula, nokta, ss } from './iskelet.js?v=ce157af2ec';

const RAD = Math.PI / 180;
const YER_ETIKET = { b: 'ayak', d: 'diz', k: 'kalca', y: 'kalca', om: 'omuz', oa: 'omuz', or: 'omuz', di: 'dirsek', on: 'bilek', el: 'bilek', ti: 'ayak', kd: 'diz', pa: 'parmak', pi: 'pif', du: 'dif', bf: 'boyun', by: 'boyun', bd: 'boyun', cn: 'boyun', gf: 'bel', gy: 'bel', gd: 'bel' };
// Vurgulanan bölge: eklem çevresindeki deri boyanır. [orta, yarıçap, öne arkaya ezme]: avuçta ince el modelinin deri açıklığından görünen iç yüz de boyansın diye derinlik 0,3 sayılır.
const VURGU = { boyun: [[60, 1500, 0], 105], omuz: [[60, 1322, 196], 95], kurek: [[0, 1340, 75], 125], sirt: [[0, 1250, 0], 170], gogus: [[175, 1290, 0], 150], karin: [[180, 1080, 0], 135], bel: [[0, 1050, 0], 130], kalca: [[40, 830, 130], 125], dirsek: [[62, 1048, 220], 85], onkol: [[84, 940, 236], 110], bilek: [[108, 828, 252], 70], el: [[125, 775, 262], 95], uyluk: [[120, 600, 75], 150], diz: [[90, 390, 74], 100], baldir: [[45, 200, 74], 130], ayak: [[100, -20, 74], 110], cene: [[165, 1520, 0], 60], sakrum: [[-70, 950, 0], 95], topuk: [[15, -40, 74], 75], ayakBas: [[232, -62, 100], 44],
  disDirsek: [[62, 1052, 262], 42], icDirsek: [[66, 1052, 176], 42], karpal: [[146, 797, 256], 26, 0.3], tenar: [[165, 770, 300], 34, 0.3], hipotenar: [[165, 772, 236], 30, 0.3], isaretUcu: [[196, 670, 309], 26], ortaUcu: [[204, 655, 280], 24], yuzukUcu: [[204, 664, 250], 24], serceUcu: [[190, 680, 222], 24] };
// Gövdenin yatağa değebilecek noktaları (baş ve kollar dışında): beden döner ya da kalkarken en alttaki nokta yatakta kalır.
const GOVDE = [[62, 1095, 240], [-45, 1290, 90], [-42, 780, 80], [200, 1290, 70], [225, 1130, 0], [180, 690, 70], [62, 1370, 215], [60, 830, 175]];
// Görüntüde yazılmayan harfler: bütün bedenin dönüşü, kayması ve ayağın yeri.
// Yakın çekimde yalnız bacak görünür: kol ve baş derecesi yazılmaz.
const UST = new Set(['om', 'oa', 'or', 'di', 'on', 'el', 'bf', 'bd', 'by']), ALT = ['alt', 'alt90', 'ayak', 'bacak'];
const SESSIZ = new Set(['gk', 'lp', 'tg', 'tv', 'ty', 'xk', 'yk', 'kk', 'nf', 'kd', 'kr', 'ka', 'ti', 'on', 'cn', ...AYAK_YERI]);
const BACAK = /^(b|d|k|y)2?$/;
const camsi = (renk, al, us) => {
  const m = new T.MeshStandardMaterial({ color: renk, transparent: true, depthWrite: false, roughness: 0.6 });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>\nfloat fr=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),${us.toFixed(1)});gl_FragColor.a=${al[0].toFixed(2)}+${(al[1] - al[0]).toFixed(2)}*fr;`); };
  return m;
};

const OTURAK = 764; // otururken oturağın yüksekliği (mm)
let veri = null;
const getir = (ad) => fetch(adres(ad)).then((r) => r.arrayBuffer());
function yukle() {
  return veri ??= (async () => {
    const [bilgi, ham, bBilgi, bHam] = await Promise.all([fetch(adres('uc-boyut/model.json')).then((r) => r.json()), getir('uc-boyut/model.bin'), fetch(adres('uc-boyut/beden.json')).then((r) => r.json()), getir('uc-boyut/beden.bin')]);
    const oku = (p, ham) => ({ ...p, ilk: Float32Array.from(new Int16Array(ham, p.p, p.n * 3), (a) => a / 16), sira: new (p.b32 ? Uint32Array : Uint16Array)(ham, p.i, p.y) });
    const ic = bilgi.filter((p) => p.tur === 'kas' || p.tur === 'kemik' || (p.tur !== 'ten' && p.tur !== 'el')).map((p) => { const q = oku(p, ham); q.w = agirliklar(q.ilk); return q; });
    const ten = bBilgi.map((p) => { const q = oku(p, bHam); q.tur = q.id === 'el' ? 'el' : 'ten'; q.w = Float32Array.from(new Uint8Array(bHam, p.w, p.n * N), (a) => a / 255); return q; });
    return [...ic, ...ten];
  })();
}
// Gövde korsesi: gövde derisinin kalça ile koltuk altı arasındaki bölümü, 14 mm dışarıda sert bir kabuk. Yalnız korse gösterilen işte kurulur.
const KORSE_PAY = 14, korsede = (p, i) => { const x = p.ilk[i * 3], y = p.ilk[i * 3 + 1], z = Math.abs(p.ilk[i * 3 + 2]); return p.w[i * N + 7] < 0.02 && y > 862 + 50 * ss(90, 170, x) * (1 - ss(60, 150, z)) && y < (x > 60 ? 1235 : 1275) - 45 * ss(110, 165, z); };
function korseKabugu(p) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p.ilk, 3)); g.setIndex(new T.BufferAttribute(p.sira, 1)); g.computeVertexNormals(); const n = g.attributes.normal.array, yeni = new Map(), sira = [];
  for (let i = 0; i < p.y; i += 3) { const u = [p.sira[i], p.sira[i + 1], p.sira[i + 2]]; if (u.every((a) => korsede(p, a))) for (const a of u) { if (!yeni.has(a)) yeni.set(a, yeni.size); sira.push(yeni.get(a)); } }
  const q = { id: 'korse', tur: 'korse', n: yeni.size, ilk: new Float32Array(yeni.size * 3), w: new Float32Array(yeni.size * N), sira: new Uint32Array(sira) };
  for (const [a, b] of yeni) { for (let e = 0; e < 3; e++) q.ilk[b * 3 + e] = p.ilk[a * 3 + e] + n[a * 3 + e] * KORSE_PAY; q.w.set(p.w.subarray(a * N, a * N + N), b * N); q.w[b * N + 2] = 0; } // kabuk uylukla bükülmez
  g.dispose(); return q;
}
export async function modeldeVar(kaslar) { return (await yukle()).some((p) => p.tur === 'kas' && kaslar.some((k) => p.id.includes(k))); }

const RENK = { deri: new T.Color(0xe4bfac), sort: new T.Color(0x8a5266), vurgu: new T.Color(0xd9483b) };
// Kol ve bacakta yalnız çalışan yan boyanır: açısı değişen yan. İkisi de duruyorsa ikisi, vurguTek verilmişse yalnız etkilenen yan (modelin sağı).
const UZUV = { kol: ['om', 'oa', 'or', 'di', 'on', 'el', 'pa', 'pi', 'du'], bacak: ['k', 'y', 'd', 'b', 'kd', 'kr', 'ti'] };
const UZVU = { ayakBas: 'bacak', disDirsek: 'kol', icDirsek: 'kol', omuz: 'kol', kurek: 'kol', dirsek: 'kol', onkol: 'kol', bilek: 'kol', el: 'kol', kalca: 'bacak', uyluk: 'bacak', diz: 'bacak', baldir: 'bacak', ayak: 'bacak', topuk: 'bacak' };
export function vurguYani(ad, o, pozlar = []) {
  const l = UZUV[UZVU[ad]]; if (!l) return [1, 1]; if (o.vurguTek) return [1, 0];
  const oy = (s) => l.some((a) => { const x = pozlar.map((p) => p[a + s] || 0); return Math.max(...x) - Math.min(...x) > 3; }), sag = oy(''), sol = oy('2'); return sag || sol ? [+sag, +sol] : [1, 1];
}
function boya(g, p, vurgu, yan = () => [1, 1]) {
  const n = p.n, c = new Float32Array(n * 3), q = new T.Color(), bolge = (vurgu || []).filter((a) => VURGU[a]).map((a) => [VURGU[a][0], VURGU[a][1], yan(a), VURGU[a][2] ?? 1]);
  for (let i = 0; i < n; i++) {
    const x = p.ilk[i * 3], y = p.ilk[i * 3 + 1], z = p.ilk[i * 3 + 2];
    q.copy(y > 620 && y < 962 && Math.abs(z) < 186 && !(p.w[i * N + 7] > 0.5) ? RENK.sort : RENK.deri);
    for (const [m, r, yn, on] of bolge) { if (!yn[z < 0 ? 1 : 0]) continue; const u = Math.hypot((x - m[0]) * on, y - m[1], Math.abs(z) - m[2]); if (u < r) q.lerp(RENK.vurgu, 0.72 * (1 - ss(r * 0.55, r, u))); }
    c.set([q.r, q.g, q.b], i * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(c, 3));
}
export class Sahne {
  constructor(kutu) {
    this.kutu = kutu; kutu.sahne = this; /* aci-sec.js buradan erisir */ this.r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!globalThis.__resim }); this.r.setPixelRatio(Math.min(2, devicePixelRatio)); this.r.toneMapping = T.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.15;
    this.r.domElement.className = 'uc'; this.r.domElement.setAttribute('aria-hidden', 'true');
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.svg.setAttribute('class', 'ucyazi'); kutu.append(this.r.domElement, this.svg);
    this.s = new T.Scene(); this.kok = new T.Group(); this.s.add(this.kok, new T.HemisphereLight(0xffffff, 0xd9cfc6, 1.9));
    for (const [x, y, z, g] of [[500, 900, 900, 2.2], [-900, 300, -400, 1.4], [200, -500, 600, 0.5]]) { const d = new T.DirectionalLight(0xffffff, g); d.position.set(x, y, z); this.s.add(d); }
    this.cam = new T.PerspectiveCamera(24, 1, 10, 20000); this.poz = { ...DUZ }; this.sapma = [0, 0]; this.parca = [];
    let tut = null; const c = this.r.domElement;
    c.addEventListener('pointerdown', (e) => { tut = [e.clientX, e.clientY, ...this.sapma]; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', (e) => { if (!tut) return; this.sapma = [tut[2] - (e.clientX - tut[0]) * 0.008, Math.max(-1.2, Math.min(1.2, tut[3] + (e.clientY - tut[1]) * 0.006))]; this.ciz(); });
    c.addEventListener('pointerup', () => { tut = null; }); c.addEventListener('pointercancel', () => { tut = null; });
    c.addEventListener('dblclick', () => { this.sapma = [0, 0]; this.ciz(); });
    this.izle = new ResizeObserver(() => this.ciz()); this.izle.observe(kutu);
  }
  // Yavaş bağlantıda sahne boş görünmesin: model 0,4 saniyede gelmediyse yazı çıkar, gelince kalkar.
  hazirla() { return this.kurulum ??= (() => { const y = document.createElement('p'); y.className = 'ucbekle'; y.setAttribute('role', 'status'); const z = setTimeout(() => { y.textContent = 'Model yükleniyor…'; this.kutu.append(y); }, 400); return this.kur().finally(() => { clearTimeout(z); y.remove(); }); })(); } // aynı anda iki çağrı modeli iki kez kurmasın
  bildir(x) { this.durum?.(x); } // oynuyor mu: düğme yazısı için
  async kur() {
    const v = await yukle(); if (this.bitti) return;
    for (const p of v) {
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p.ilk.slice(), 3)); g.setIndex(new T.BufferAttribute(p.sira, 1)); g.computeVertexNormals();
      let m, on = null;
      if (p.tur === 'ten' || p.tur === 'el') m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 });
      else m = new T.MeshStandardMaterial({ color: p.tur === 'kas' ? 0xd9a79b : 0xf0e8da, roughness: p.tur === 'kas' ? 0.55 : 0.7 });
      const n = new T.Mesh(g, m); n.frustumCulled = false; this.kok.add(n);
      if (p.tur === 'ten') { this.cam_m = camsi(0x9fb6c9, [0.12, 0.62], 2.0); on = new T.Mesh(g, new T.MeshBasicMaterial({ colorWrite: false, transparent: true })); on.renderOrder = 4; on.frustumCulled = false; this.kok.add(on); }
      const es = p.id === 'right hip bone' ? n.clone() : null; if (es) { es.scale.z = -1; this.kok.add(es); }
      this.parca.push({ p, g, n, m, on, es, son: '' });
    }
this.mobilya = new T.Group(); this.kok.add(this.mobilya); this.tahta = new T.MeshStandardMaterial({ color: 0xf3cdd6, roughness: 0.9 }); this.zeminRenk = new T.MeshStandardMaterial({ color: 0xd3e2ef, roughness: 1 });
  }
  // Görünüm: kas gösteriliyorsa deri cam gibi, yoksa düz deri ve vurgulu bölge. Yakın el görünümünde yalnız ince el modeli.
  giydir(o, pozlar) {
    if (o.korse && !this.parca.some(({ p }) => p.tur === 'korse')) { const p = korseKabugu(this.parca.find((x) => x.p.tur === 'ten').p), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p.ilk.slice(), 3)); g.setIndex(new T.BufferAttribute(p.sira, 1)); const m = new T.MeshStandardMaterial({ color: 0x5b8db8, roughness: 0.45, side: T.DoubleSide, transparent: true }), n = new T.Mesh(g, m); n.frustumCulled = false; n.renderOrder = 6; this.kok.add(n); this.parca.push({ p, g, n, m, on: null, es: null, son: '' }); }
    const yan = (a) => vurguYani(a, o, pozlar);
    const odak = o.odak || [], kasli = odak.length && !o.duz && this.parca.some(({ p }) => p.tur === 'kas' && odak.some((x) => p.id.includes(x))), eller = o.yakin === 'el';
    for (const x of this.parca) {
      const { p, m, n, on, es, g } = x;
      if (p.tur === 'korse') { n.visible = !!o.korse && !eller; m.opacity = o.korse || 1; continue; }
      if (p.tur === 'el') { n.visible = eller; if (eller) boya(g, p, o.vurgu, yan); continue; }
      if (p.tur === 'ten') { n.visible = !eller; on.visible = !eller && kasli; n.material = kasli ? this.cam_m : m; n.renderOrder = kasli ? 5 : 0; this.cam_m.depthFunc = T.LessEqualDepth; if (!kasli) boya(g, p, o.vurgu, yan); continue; }
      n.visible = !!kasli; if (es) es.visible = !!kasli;
      if (p.tur !== 'kas') continue; const od = odak.some((q) => p.id.includes(q)), ten = p.id.includes('calcaneal'); m.color.set(ten ? 0xefe6d8 : od ? 0xd9483b : 0xd9a79b); m.transparent = !od && !ten; m.opacity = od || ten ? 1 : 0.5; m.needsUpdate = true; n.renderOrder = od ? 1 : 2;
    }
    this.kasli = kasli; for (const x of this.parca) x.son = '';
  }
  tam(p, o) { return this.ayakla({ ...DUZ, ...p }, o); }
  // Ayak yeri verilmişse bacağı çözer. Yatarken gövde yatağa oturunca kayar, bu yüzden ikinci kez çözülür.
  ayakla(p, o) { if (!o?.ik) return p; const q = ayakCoz(p, o.ik); return o.yat ? ayakCoz(p, o.ik, this.ofset(q, o)) : q; }
  // o: { b,d,k,y ve iskelet.js açıları, yat, yuz, yanyatis, yon, yakin, odak[], vurgu[], duz, koltuk, hedef, taraf, etiket: [{ yer, metin }], cizgi: [{ b, metin, renk, kesik }] }
  async goster(o) {
    await this.hazirla(); if (this.bitti) return;
    o = this.donustur?.(o) || o; // aci secerken etkin sorunun pozu
    const ayni = this.o && ['yon', 'yat', 'yuz', 'yakin', 'yanyatis'].every((a) => this.o[a] === o[a]); if (!ayni) this.sapma = [0, 0];
    this.o = o; this.giydir(o); this.bildir(false);
    const hedef = this.tam(Object.fromEntries(Object.keys(DUZ).map((a) => [a, o[a] || 0])), o), ilk = { ...this.poz }, sakin = matchMedia('(prefers-reduced-motion:reduce)').matches || !this.once || o.aninda; this.once = true; cancelAnimationFrame(this.kare); this.sinir = o.sinir || [hedef];
    if (sakin) { this.poz = hedef; return this.ciz(); }
    const t0 = performance.now(), adim = (t) => { const x = ss(0, 1, (t - t0) / 380); for (const a in hedef) this.poz[a] = ilk[a] + (hedef[a] - ilk[a]) * x; this.ciz(); if (x < 1 && !this.bitti) this.kare = requestAnimationFrame(adim); };
    this.kare = requestAnimationFrame(adim);
  }
  // Pozlar arasında gidip gelir, eklemin yanındaki derece canlı değişir. tur: kaç kez. Hareketi azalt ayarında son pozda durur.
  // o.tekYaz: aynı eklemin birkaç yönü sırayla oynuyorsa yalnız o anki yön yazılır. o.yaz: derecesi yazılacak eklemler. Verilmemişse en az 5 derece değişenler.
  async oynat(o, poz, ek = {}) {
    await this.hazirla(); if (this.bitti) return; cancelAnimationFrame(this.kare); this.once = true;
    [o, poz, ek] = this.oynatDonustur?.(o, poz, ek) || [o, poz, ek]; // ölçüm kutusunda değer varsa ölçülen açıya oynar (js/aci-sec.js)
    const { yazi, tur = 3, sure = 1500, dongu = false, bitince, zorla } = ek;
    const tam = poz.map((p) => this.tam(p, o)), oyn = (a) => Math.max(...tam.map((p) => p[a])) - Math.min(...tam.map((p) => p[a])), degisen = (o.yaz || Object.keys(DUZ).filter((a) => !a.endsWith('2') && !SESSIZ.has(a) && !(UST.has(a) && ALT.includes(o.yakin)) && !(o.sus || []).includes(a) && oyn(a) >= 5).sort((a, b) => (o.ozet ? oyn(b) - oyn(a) : 0))).slice(0, o.ozet ? 2 : 3), yaz = () => { if (!yazi) { this.o.etiket = []; this.o.cizgi = []; return; } this.o.etiket = degisen.map((a) => ({ yer: a, metin: yazi(a, this.poz[a], o.taraf) })).filter((x) => x.metin && (!o.ozet || Math.round(this.poz[x.yer]))); if (o.tekYaz) { const en = degisen.reduce((a, c) => (Math.abs(this.poz[c]) > Math.abs(this.poz[a]) ? c : a)); this.o.etiket = this.o.etiket.filter((x) => x.yer === en && Math.abs(this.poz[en]) >= 5); } if (o.cizgi?.length) this.o.cizgi = [...(o.sabit || []), { b: this.poz.b, metin: `${Math.round(this.poz.b)}°`, renk: '#430b22' }]; };
    this.o = { ...o, hedef: null, hedefYer: null }; this.sapma = [0, 0]; this.sinir = o.sinir || tam; /* oynarken kas adı gizlenir: derece yazılarıyla çakışmasın */ this.giydir(o, tam);
    const son = tam.at(-1); if (!zorla && matchMedia('(prefers-reduced-motion:reduce)').matches) { this.poz = { ...son }; yaz(); this.ciz(); return bitince?.(); }
    this.bildir(true);
    const yol = dongu ? tam : [...tam, ...tam.slice(0, -1).reverse().slice(0, tam.length - 1)], adim = dongu ? 260 : sure, bekle = dongu ? 0 : 450, n = dongu ? yol.length : yol.length - 1, toplam = (adim + bekle) * n; let t0 = 0, once = 0;
    const kare = (t) => {
      if (this.bitti) return; t0 ||= t; this.kare = requestAnimationFrame(kare); if (t - once < 32) return; once = t;
      const g = t - t0, bit = g >= toplam * tur - (dongu ? 0 : adim + bekle); // gidip gelen hareket son pozda durur
      if (bit) { cancelAnimationFrame(this.kare); this.poz = { ...(dongu ? tam[0] : son) }; yaz(); this.ciz(); this.bildir(false); return bitince?.(); }
      const z = g % toplam, i = Math.floor(z / (adim + bekle)), x = dongu ? Math.min(1, (z - i * adim) / adim) : ss(0, 1, (z - i * (adim + bekle)) / adim), a = yol[i], b = yol[(i + 1) % yol.length];
      for (const e in DUZ) this.poz[e] = a[e] + (b[e] - a[e]) * x; if (o.ik) this.poz = this.ayakla(this.poz, o); yaz(); this.ciz();
    };
    this.kare = requestAnimationFrame(kare);
  }
  // Ayakta işlerde basan ayak yerde, yatarken gövdenin en alt noktası yatakta kalır. xk, yk bedenin kendi kaymasıdır.
  ofset(p, o = this.o) {
    const f = [p.xk || 0, p.yk || 0, 0]; if (!o) return f;
    if (o.zemin) { const l = [1, -1].map((yan) => nokta([185, -70, 74], yan, p)), a = l[0][1] <= l[1][1] ? l[0] : l[1]; f[0] += 185 - a[0]; f[1] += -70 - a[1]; f[2] += (a === l[0] ? 74 : -74) - a[2]; } else if (o.yat || o.yuz || o.yanyatis || o.devril) { const e = this.yukari(o); f[e[0]] += e[1] * (p.kk || 0); if (o.serbest) return f; const alt = (q) => Math.min(...GOVDE.flatMap((n) => [1, -1].map((yan) => e[1] * nokta(n, yan, q)[e[0]]))); f[e[0]] += e[1] * ((o.devril ? OTURAK : alt(DUZ)) - alt(p)); }
    return f;
  }
  // Yukarı yönün bedendeki ekseni: [eksen, işaret]. Sırtüstü göğüs yönü, yüzüstü sırt yönü, yan yatışta üstteki yan.
  yukari(o) { return o.yanyatis ? [2, 1] : o.yat ? [0, 1] : o.yuz ? [0, -1] : [1, 1]; }
  yer(yer, yan = 1, p = this.poz) { const v = nokta(yer, yan, p), f = this.ofset(p); return this.kok.localToWorld(new T.Vector3(v[0] + f[0], v[1] + f[1], v[2] + f[2])); }
  ekran(v) { const q = v.clone().project(this.cam), u = this.ust || 0; return [(q.x + 1) / 2 * this.w, u + (1 - q.y) / 2 * (this.h - u)]; }
  // Kameranın kadrajı: bütün pozların birleşimi, böylece hareket ederken görüntü sallanmaz.
  kadraj(o) {
    const E = EKLEM, ay = [[235, -70, 74], [25, -78, 74]], el = [[150, 690, 270], [110, 640, 265]];
    const l = { ayak: [E.ayak, ...ay], alt: [E.diz, E.ayak, ...ay], alt90: [E.diz, E.ayak, ...ay], bacak: [E.kalca, E.diz, E.ayak, ...ay, [0, 980, 0]], tum: [[95, 1640, 0], [235, -70, 74], [25, -78, 74], ...el, E.omuz],
      ust: [[95, 1650, 0], [0, 850, 150], E.omuz, E.dirsek, ...el], boyun: [[95, 1650, 0], [0, 1280, 190], [0, 1280, -190], [200, 1500, 0]], govde: [[95, 1650, 0], [0, 780, 160], E.omuz], kol: [E.omuz, E.dirsek, E.bilek, ...el, [90, 1500, 0], [60, 1000, 60]], el: [[105, 920, 248], [150, 635, 270], [120, 700, 215], [120, 760, 300]] };
    const bolge = o.yakin === true ? 'alt' : o.yakin || 'bacak', iki = !['ayak', 'alt', 'alt90', 'bacak', 'kol', 'el'].includes(bolge), kutu = new T.Box3();
    for (const p of this.sinir?.length ? this.sinir : [this.poz]) for (const q of l[bolge] || l.tum) for (const yan of iki ? [1, -1] : [1]) kutu.expandByPoint(this.yer(q, yan, p));
    return kutu.expandByScalar(bolge === 'ayak' ? 45 : bolge === 'el' ? 25 : 70);
  }
  ciz() {
    const o = this.o; if (!o || !this.parca.length) return; this.w = this.kutu.clientWidth; this.h = this.kutu.clientHeight; if (!this.w || !this.h) return; this.ust = o.ozet ? 58 : 0; // üstte açı yazılarının yeri, model oraya girmez
    const im = JSON.stringify(this.poz), f = this.ofset(this.poz);
    for (const x of this.parca) {
      if (x.son === im || !x.n.visible) continue; x.son = im; const { p, g } = x, z = g.attributes.position.array, v = [0, 0, 0], P = p.tur === 'korse' ? { ...this.poz, nf: 0, gk: 0 } : this.poz; // sert kabuk: beden içinde kayar, korse yerinde kalır
      for (let i = 0; i < p.n; i++) { v[0] = p.ilk[i * 3]; v[1] = p.ilk[i * 3 + 1]; v[2] = p.ilk[i * 3 + 2]; uygula(v, p.w, i * N, v[2] < 0 ? -1 : 1, P); z[i * 3] = v[0] + f[0]; z[i * 3 + 1] = v[1] + f[1]; z[i * 3 + 2] = v[2] + f[2]; }
      g.attributes.position.needsUpdate = true; g.computeVertexNormals();
    }
    // Sol taraf ayna görüntüsüdür. Sırtüstü: baş solda, yüz yukarı. Yüzüstü: yüz aşağı. Yan yatış: yüz bize dönük.
    this.kok.scale.z = o.taraf === 'sol' ? -1 : 1; this.kok.rotation.set(o.yanyatis ? (o.taraf === 'sol' ? 1 : -1) * Math.PI / 2 : 0, 0, o.yat || o.yanyatis ? Math.PI / 2 : o.yuz ? -Math.PI / 2 : 0); this.kok.updateMatrixWorld(true);
    const kap = this.kadraj(o), c = kap.getCenter(new T.Vector3()), b = kap.getSize(new T.Vector3());
    const taraf = o.taraf === 'sol' ? -1 : 1; let ya = this.sapma[0], yu = this.sapma[1] + 0.06 + (o.egim || 0);
    if (o.yanyatis) { yu += 0.5; if (taraf > 0) ya += Math.PI; } // çalışan yan (sağ) üstte, yüzü bize dönük
   
    else if (o.yon === 'karsi') { yu += 0.95; ya += Math.PI; } else if (o.yon === 'on') { if (o.yat) yu += 1.15; else ya += Math.PI / 2; } else if (o.yon === 'arka') { if (o.yuz) yu += 1.15; else ya -= Math.PI / 2; } else if (o.yon === 'capraz') { ya += taraf < 0 ? Math.PI - 0.7 : 0.7; yu += 0.12; } else if (o.yon === 'ust') { yu += 1.3; } else if (taraf < 0) ya += Math.PI; if (o.don) ya += taraf * o.don;
    this.destekle(o, this.poz);
    const yon = new T.Vector3(Math.sin(ya) * Math.cos(yu), Math.sin(yu), Math.cos(ya) * Math.cos(yu));
    const sagV = new T.Vector3(Math.cos(ya), 0, -Math.sin(ya)), gen = Math.abs(sagV.x) * b.x + Math.abs(sagV.z) * b.z, yuk = b.y * Math.cos(yu) + b.z * Math.abs(Math.sin(yu)), tan = Math.tan(this.cam.fov * RAD / 2), en = this.w / (this.h - this.ust);
    const uz = Math.max(yuk / 2 / tan, gen / 2 / tan / en) * (o.siki ? 1.08 : 1.24) + (o.siki ? 30 : 80); // tedavide model kutuyu doldurur
    this.cam.aspect = en; this.cam.position.copy(c).addScaledVector(yon, uz); this.cam.lookAt(c); this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld();
    this.r.setSize(this.w, this.h); if (this.ust) this.r.setViewport(0, 0, this.w, this.h - this.ust); this.r.render(this.s, this.cam); this.yaz(); this.cizildi?.();
  }
  // Yatak, oturak, basamak, duvar ve zemin: beden boşlukta durmasın. Ölçüler bedenin kendi ekseninde, ilk poza göre yerleşir.
  destekle(o, P) {
    const imza = JSON.stringify([o.yat, o.yuz, o.yanyatis, o.koltuk, o.zemin, o.ik, o.yakin, o.devril, o.basli, o.arkalik, o.yatakAlt, o.yatakUst, o.yatakEn, o.basamak, o.duvar, o.masa, this.sinir?.[0]]);
    if (imza !== this.mobImza) {
      this.mobImza = imza; for (const m of [...this.mobilya.children]) { this.mobilya.remove(m); m.geometry.dispose(); } this.basTahta = null; if (o.yakin === 'el') return;
      const kutu = (x, y, z, m = this.tahta) => { const g = new T.Mesh(new T.BoxGeometry(x[1] - x[0], y[1] - y[0], z[1] - z[0]), m); g.position.set((x[0] + x[1]) / 2, (y[0] + y[1]) / 2, (z[0] + z[1]) / 2); this.mobilya.add(g); return g; };
      const ilk = this.sinir?.[0] || P, f = this.ofset(ilk, o), alt = o.yatakAlt ?? -130, ust = o.yatakUst ?? 1700, K = 40, en = o.yatakEn ?? 330;
      if (o.yat) { kutu([-40 - K, -40], [alt, o.basli ? 1110 : ust], [-330, 330]); if (o.basli) { const g = kutu([-40 - K, -40], [1010, ust], [-330, 330]), n = EKLEM.bel; g.geometry.translate(g.position.x - n[0], g.position.y - n[1], 0); g.position.set(n[0], n[1], 0); this.basTahta = g; } }
      else if (o.yuz) kutu([212, 212 + K], [alt, ust], [-en, en]);
      else if (o.yanyatis) kutu([-260, 520], [alt, ust], [-228 - K, -228]);
      else if (o.koltuk) {
        const y = o.devril ? OTURAK + 12 : OTURAK - 12 + f[1], x = f[0], g = o.devril ? 1000 : 210; kutu([x - (o.devril ? 260 : 110), x + 330], [y - 105, y], [-g, g]);
        if (o.arkalik) { const s = kutu([x - 150, x - 108], [y, y + 620], [-200, 200]); this.arka = s; }
        const l = [1, -1].map((yan) => nokta([25, -78, 74], yan, ilk)), t = Math.min(l[0][1], l[1][1]) + f[1]; if (o.yakin !== 'ust' && o.yakin !== 'boyun' && o.yakin !== 'kol' && t < y - 200 && !o.havada && !o.devril) kutu([x + 40, x + 760], [t - 14, t - 2], [-300, 300], this.zeminRenk);
      } else if ((o.zemin || o.ik) && !['ust', 'boyun', 'kol', 'govde'].includes(o.yakin)) kutu(o.ik ? [Math.min(-240, ilk.ix - 160, ilk.ix2 - 160), Math.max(480, ilk.ix + 250, ilk.ix2 + 250)] : [-240, 480], [-94, -80], [-330, 330], this.zeminRenk);
      if (o.basamak) kutu(o.basamak[0], [-80, o.basamak[1]], o.basamak[2] || [-250, 250]);
      if (o.duvar) kutu([o.duvar, o.duvar + 30], [-80, 1750], [-420, 420], this.zeminRenk);
      if (o.masa) kutu(o.masa[0], [o.masa[1] - 30, o.masa[1]], o.masa[2] || [-330, 330]);
    }
    if (this.basTahta) this.basTahta.rotation.z = -P.gf * RAD;
    // Sandalye geriye yatarken oturak ve arkalık bedenle birlikte döner.
    const n = [0, 1400]; this.mobilya.rotation.z = o.yatarSandalye ? P.tg * RAD : 0; const a = this.mobilya.rotation.z; this.mobilya.position.set(a ? n[0] - (n[0] * Math.cos(a) - n[1] * Math.sin(a)) : 0, a ? n[1] - (n[0] * Math.sin(a) + n[1] * Math.cos(a)) : 0, 0);
  }
  yaz() {
    const o = this.o, e = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`), p = []; this.svg.setAttribute('viewBox', `0 0 ${this.w} ${this.h}`);
    const ic = (x, a, b) => Math.max(a, Math.min(b, x)), sag = (x, m) => x > this.w - m.length * 9 - 30, B = () => this.yer(EKLEM.ayak);
    if (o.cizgi?.length) { // ayak bileğinden geçen açı çizgileri: 0 derece ayağın bacağa dik olduğu yer
      const m = this.ekran(B()), R = Math.min(this.h * 0.52, 300), yonu = (a) => { const q = this.ekran(this.yer([74 + 180, -8, 74], 1, { ...this.poz, b: a })); const l = Math.hypot(q[0] - m[0], q[1] - m[1]) || 1; return [(q[0] - m[0]) / l, (q[1] - m[1]) / l]; };
      const nk = (a, r) => { const u = yonu(a); return [m[0] + u[0] * r, m[1] + u[1] * r]; }, yay = []; for (let a = -40; a <= 30; a += 2) yay.push(nk(a, R).map((x) => x.toFixed(1)).join());
      p.push(`<polyline class="yay" points="${yay.join(' ')}"/>`); for (let a = -40; a <= 30; a += 10) { const [a1, b1] = nk(a, R - 6), [a2, b2] = nk(a, R + 3), [a3, b3] = nk(a, R + 20); p.push(`<path class="yay" d="M${a1} ${b1}L${a2} ${b2}"/><text class="olc" x="${a3}" y="${b3 + 5}" text-anchor="middle">${a}°</text>`); }
      const l = o.cizgi; if (l.length > 1) { const u = []; const [a, b] = [Math.min(l[0].b, l[1].b), Math.max(l[0].b, l[1].b)]; for (let i = 0; i <= 12; i++) u.push(nk(a + (b - a) * i / 12, R).join()); p.push(`<path class="pay" d="M${m.join()}L${u.join('L')}Z"/>`); }
      l.forEach((x, i) => { const [a, b] = nk(x.b, R), [c, d] = nk(x.b, R + 44); p.push(`<path class="aci" style="stroke:${x.renk}" ${x.kesik ? 'stroke-dasharray="7 6"' : ''} d="M${m.join()}L${a} ${b}"/><circle cx="${a}" cy="${b}" r="8" fill="${x.renk}" stroke="#fff" stroke-width="2.5"/><text class="kalin" style="fill:${x.renk}" x="${ic(c, 46, this.w - 46)}" y="${ic(d, 18, this.h - 8) + (i ? 4 : -2)}" text-anchor="middle">${e(x.metin)}</text>`); });
      p.push(`<circle cx="${m[0]}" cy="${m[1]}" r="6" class="mafsal"/>`);
    }
    const nerede = (ad) => (EKLEM[YER_ETIKET[ad]] || EKLEM.diz); // yazı noktası omuz ekleminde, boyun hizasında değil
    if (o.ozet) (o.etiket || []).forEach((x, i) => { const [a, b] = this.ekran(this.yer(nerede(x.yer))), renk = i ? '#1b5a86' : '#430b22', y = 22 + i * 24; p.push(`<circle cx="${a}" cy="${b}" r="7" fill="${renk}" stroke="#fff" stroke-width="2.5"/><circle cx="14" cy="${y - 5}" r="6" fill="${renk}"/><text class="kalin" x="26" y="${y}">${e(x.metin)}</text>`); });
    const dolu = [], yazilar = []; for (const x of o.ozet ? [] : o.etiket || []) { const [a, b] = this.ekran(this.yer(nerede(x.yer))), s = sag(a + 60, x.metin), en = x.metin.length * 9.5, sol = s ? a - 52 - en : a + 52; const carpar = (d) => dolu.some(([x1, x2, y1, y2]) => sol < x2 && sol + en > x1 && b + d - 18 < y2 && b + d + 6 > y1), dy = [-34, 46, -64, 76, -94, 106, -124].find((d) => !carpar(d) && b + d > 20 && b + d < this.h - 8) ?? -34; dolu.push([sol, sol + en, b + dy - 18, b + dy + 6], [Math.min(a, a + (s ? -46 : 46)), Math.max(a, a + (s ? -46 : 46)), Math.min(b, b + dy), Math.max(b, b + dy)]); // yazı ne başka yazıya ne de onun çizgisine biner
      p.push(`<path class="ok" d="M${a} ${b}L${a + (s ? -46 : 46)} ${b + dy}"/><circle cx="${a}" cy="${b}" r="6" class="mafsal"/>`); yazilar.push(`<text class="kalin" x="${a + (s ? -52 : 52)}" y="${ic(b + dy, 16, this.h - 6)}" text-anchor="${s ? 'end' : 'start'}">${e(x.metin)}</text>`); }
    p.push(...yazilar); // yazılar çizgilerin üstünde kalır
    if (o.hedef && o.hedefYer) { // yeri elle verilen etiket: kiriş, topuk, eklem çizgisi
      const l = o.hedefYer.map((q) => this.ekran(this.yer(q))), yari = o.hedef.length * 4.6 + 10, x0 = ic(l[0][0], yari, this.w - yari); for (const [a, b] of l) p.push(`<path class="ok kas" d="M${a} ${b}L${ic(a, x0 - yari + 20, x0 + yari - 20)} 38"/><circle cx="${a}" cy="${b}" r="5" class="mafsal"/>`); p.push(`<text class="kalin" x="${x0}" y="28" text-anchor="middle">${e(o.hedef)}</text>`);
    } else if (o.hedef && o.odak?.length && this.kasli) { // hedef kasın ortası
      const t = new T.Vector3(); let n = 0; for (const { p: q, g } of this.parca) if (q.tur === 'kas' && !q.id.includes('calcaneal') && o.odak.some((x) => q.id.includes(x))) { g.computeBoundingBox(); const kb = g.boundingBox.clone(); if (o.yakin === 'ayak' && kb.min.y < 40) kb.max.y = Math.min(kb.max.y, 70); t.add(kb.getCenter(new T.Vector3())); n++; }
      if (n) { const [a, b] = this.ekran(this.kok.localToWorld(t.divideScalar(n))), alt = ic(b + this.h * 0.2, 40, this.h - 60), yari = o.hedef.length * 4.6 + 10; if (!o.yat && !o.yuz && !(o.k > 45) && !(o.yakin === 'ayak' && o.yon === 'yan')) { const sx = a - 90; if (sx < yari * 2 + 12) p.push(`<path class="ok kas" d="M${a} ${b}V38"/><text class="kalin" x="${ic(a, yari, this.w - yari)}" y="28" text-anchor="middle">${e(o.hedef)}</text>`); else p.push(`<path class="ok kas" d="M${a} ${b}H${sx + 8}"/><text class="kalin" x="${sx}" y="${b + 6}" text-anchor="end">${e(o.hedef)}</text>`); } else p.push(`<path class="ok kas" d="M${a} ${b}V${alt - 20}"/><text class="kalin" x="${ic(a, yari, this.w - yari)}" y="${alt}" text-anchor="middle">${e(o.hedef)}</text>`); }
    }
    this.svg.innerHTML = p.join('');
    const kut = []; for (const t of this.svg.querySelectorAll('text.kalin')) { // dar sahnede yazı kenardan kesilmesin, iki yazı üst üste binmesin
      let k = t.getBBox(), dy = 0; const it = Math.max(4 - k.x, 0) - Math.max(k.x + k.width - this.w + 4, 0); if (it) t.setAttribute('x', +t.getAttribute('x') + it); k = t.getBBox();
      while (dy < 120 && kut.some((q) => k.x < q.x + q.width && k.x + k.width > q.x && k.y + dy < q.y + q.height && k.y + k.height + dy > q.y)) dy += 6;
      if (dy) t.setAttribute('y', +t.getAttribute('y') + dy); kut.push({ x: k.x, y: k.y + dy, width: k.width, height: k.height });
    }
    for (const t of this.svg.querySelectorAll('text.olc')) { const k = t.getBBox(); if (kut.some((q) => k.x < q.x + q.width + 4 && k.x + k.width + 4 > q.x && k.y < q.y + q.height && k.y + k.height > q.y)) t.remove(); } // ölçek sayısı ölçülen açının altında kalmasın
  }
  kapat() { this.bitti = true; cancelAnimationFrame(this.kare); this.izle.disconnect(); for (const { g, m } of this.parca) { g.dispose(); m.dispose(); } for (const m of this.mobilya?.children || []) m.geometry.dispose(); this.tahta?.dispose(); this.zeminRenk?.dispose(); this.r.dispose(); this.r.forceContextLoss(); this.r.domElement.remove(); this.svg.remove(); }
}
