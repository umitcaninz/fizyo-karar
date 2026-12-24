// Canlı üç boyutlu beden. Model: BodyParts3D, CC BY 4.0. Kas ve kemik yalnız sağ bacakta; sol taraf ayna görüntüsü.
import * as T from '../uygulama/three/three.module.js?v=3ee0bae1aa';
import { adres } from './depo.js?v=3ee0bae1aa';
import { DUZ, EKLEM, N, agirliklar, uygula, nokta, ss } from './iskelet.js?v=3ee0bae1aa';

const RAD = Math.PI / 180;
const YER_ETIKET = { b: 'ayak', d: 'diz', k: 'kalca', y: 'kalca', om: 'omuz', oa: 'omuz', or: 'omuz', di: 'dirsek', on: 'bilek', el: 'bilek', pa: 'parmak', bf: 'boyun', by: 'boyun', bd: 'boyun', cn: 'boyun', gf: 'bel', gy: 'bel', gd: 'bel' };
// Vurgulanan bölge: eklem çevresindeki deri boyanır.
const VURGU = { boyun: [[60, 1500, 0], 105], omuz: [[62, 1390, 180], 115], kurek: [[0, 1340, 75], 125], sirt: [[0, 1250, 0], 170], gogus: [[175, 1290, 0], 150], karin: [[180, 1080, 0], 135], bel: [[0, 1050, 0], 130], kalca: [[40, 830, 130], 125], dirsek: [[62, 1095, 225], 85], onkol: [[85, 975, 236], 110], bilek: [[105, 848, 248], 70], el: [[125, 775, 262], 95], uyluk: [[120, 600, 75], 150], diz: [[90, 390, 74], 100], baldir: [[45, 200, 74], 130], ayak: [[100, -20, 74], 110], cene: [[165, 1520, 0], 60] };
const BACAK = /^(b|d|k|y)2?$/;
const camsi = (renk, al, us) => {
  const m = new T.MeshStandardMaterial({ color: renk, transparent: true, depthWrite: false, roughness: 0.6 });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>\nfloat fr=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),${us.toFixed(1)});gl_FragColor.a=${al[0].toFixed(2)}+${(al[1] - al[0]).toFixed(2)}*fr;`); };
  return m;
};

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
export async function modeldeVar(kaslar) { return (await yukle()).some((p) => p.tur === 'kas' && kaslar.some((k) => p.id.includes(k))); }

const RENK = { deri: new T.Color(0xe4bfac), sort: new T.Color(0x8a5266), vurgu: new T.Color(0xd9483b) };
function boya(g, p, vurgu) {
  const n = p.n, c = new Float32Array(n * 3), q = new T.Color(), bolge = (vurgu || []).map((a) => VURGU[a]).filter(Boolean);
  for (let i = 0; i < n; i++) {
    const x = p.ilk[i * 3], y = p.ilk[i * 3 + 1], z = p.ilk[i * 3 + 2];
    q.copy(y > 620 && y < 962 && Math.abs(z) < 186 ? RENK.sort : RENK.deri);
    for (const [m, r] of bolge) { const u = Math.hypot(x - m[0], y - m[1], Math.abs(z) - m[2]); if (u < r) q.lerp(RENK.vurgu, 0.72 * (1 - ss(r * 0.55, r, u))); }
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
  hazirla() { return this.kurulum ??= this.kur(); } // aynı anda iki çağrı modeli iki kez kurmasın
  bildir(x) { this.durum?.(x); } // oynuyor mu: düğme yazısı için
  async kur() {
    const v = await yukle(); if (this.bitti) return;
    for (const p of v) {
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p.ilk.slice(), 3)); g.setIndex(new T.BufferAttribute(p.sira, 1)); g.computeVertexNormals();
      let m, on = null;
      if (p.tur === 'ten' || p.tur === 'el') m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 });
      else m = new T.MeshStandardMaterial({ color: p.tur === 'kas' ? 0xd9a79b : 0xf0e8da, roughness: p.tur === 'kas' ? 0.55 : 0.7 });
      const n = new T.Mesh(g, m); n.frustumCulled = false; this.kok.add(n);
      if (p.tur === 'ten') { this.cam_m = camsi(0x9fb6c9, [0.04, 0.5], 2.2); on = new T.Mesh(g, new T.MeshBasicMaterial({ colorWrite: false, transparent: true })); on.renderOrder = 4; on.frustumCulled = false; this.kok.add(on); }
      const es = p.id === 'right hip bone' ? n.clone() : null; if (es) { es.scale.z = -1; this.kok.add(es); }
      this.parca.push({ p, g, n, m, on, es, son: '' });
    }
    this.destek = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color: 0xf3cdd6, roughness: 0.9 })); this.destek.visible = false; this.s.add(this.destek);
  }
  // Görünüm: kas gösteriliyorsa deri cam gibi, yoksa düz deri ve vurgulu bölge. Yakın el görünümünde yalnız ince el modeli.
  giydir(o) {
    const odak = o.odak || [], kasli = odak.length && !o.duz && this.parca.some(({ p }) => p.tur === 'kas' && odak.some((x) => p.id.includes(x))), eller = o.yakin === 'el';
    for (const x of this.parca) {
      const { p, m, n, on, es, g } = x;
      if (p.tur === 'el') { n.visible = eller; if (eller) boya(g, p, o.vurgu); continue; }
      if (p.tur === 'ten') { n.visible = !eller; on.visible = !eller && kasli; n.material = kasli ? this.cam_m : m; n.renderOrder = kasli ? 5 : 0; this.cam_m.depthFunc = T.LessEqualDepth; if (!kasli) boya(g, p, o.vurgu); continue; }
      n.visible = !!kasli; if (es) es.visible = !!kasli;
      if (p.tur !== 'kas') continue; const od = odak.some((q) => p.id.includes(q)), ten = p.id.includes('calcaneal'); m.color.set(ten ? 0xefe6d8 : od ? 0xd9483b : 0xd9a79b); m.transparent = !od && !ten; m.opacity = od || ten ? 1 : 0.5; m.needsUpdate = true; n.renderOrder = od ? 1 : 2;
    }
    this.kasli = kasli; for (const x of this.parca) x.son = '';
  }
  tam(p) { return { ...DUZ, ...p }; }
  // o: { b,d,k,y ve iskelet.js açıları, yat, yuz, yanyatis, yon, yakin, odak[], vurgu[], duz, koltuk, hedef, taraf, etiket: [{ yer, metin }], cizgi: [{ b, metin, renk, kesik }] }
  async goster(o) {
    await this.hazirla(); if (this.bitti) return;
    o = this.donustur?.(o) || o; // aci secerken etkin sorunun pozu
    const ayni = this.o && ['yon', 'yat', 'yuz', 'yakin', 'yanyatis'].every((a) => this.o[a] === o[a]); if (!ayni) this.sapma = [0, 0];
    this.o = o; this.giydir(o); this.bildir(false);
    const hedef = this.tam(Object.fromEntries(Object.keys(DUZ).map((a) => [a, o[a] || 0]))), ilk = { ...this.poz }, sakin = matchMedia('(prefers-reduced-motion:reduce)').matches || !this.once || o.aninda; this.once = true; cancelAnimationFrame(this.kare); this.sinir = o.sinir || [hedef];
    if (sakin) { this.poz = hedef; return this.ciz(); }
    const t0 = performance.now(), adim = (t) => { const x = ss(0, 1, (t - t0) / 380); for (const a in hedef) this.poz[a] = ilk[a] + (hedef[a] - ilk[a]) * x; this.ciz(); if (x < 1 && !this.bitti) this.kare = requestAnimationFrame(adim); };
    this.kare = requestAnimationFrame(adim);
  }
  // Pozlar arasında gidip gelir, eklemin yanındaki derece canlı değişir. tur: kaç kez. Hareketi azalt ayarında son pozda durur.
  async oynat(o, poz, { yazi, tur = 3, sure = 1500, dongu = false, bitince, zorla } = {}) {
    await this.hazirla(); if (this.bitti) return; cancelAnimationFrame(this.kare); this.once = true;
    const tam = poz.map((p) => this.tam(p)), oyn = (a) => Math.max(...tam.map((p) => p[a])) - Math.min(...tam.map((p) => p[a])), degisen = Object.keys(DUZ).filter((a) => !a.endsWith('2') && tam.some((p) => Math.abs(p[a] - tam[0][a]) > 1)).sort((a, b) => (o.ozet ? oyn(b) - oyn(a) : 0)).slice(0, o.ozet ? 2 : 3), yaz = () => { if (!yazi) { this.o.etiket = []; this.o.cizgi = []; return; } this.o.etiket = degisen.map((a) => ({ yer: a, metin: yazi(a, this.poz[a]) })).filter((x) => x.metin && (!o.ozet || Math.round(this.poz[x.yer]))); if (o.cizgi?.length) this.o.cizgi = [...(o.sabit || []), { b: this.poz.b, metin: `${Math.round(this.poz.b)}°`, renk: '#430b22' }]; };
    this.o = { ...o }; this.sapma = [0, 0]; this.sinir = tam; this.giydir(o);
    const son = tam.at(-1); if (!zorla && matchMedia('(prefers-reduced-motion:reduce)').matches) { this.poz = { ...son }; yaz(); this.ciz(); return bitince?.(); }
    this.bildir(true);
    const yol = dongu ? tam : [...tam, ...tam.slice(0, -1).reverse().slice(0, tam.length - 1)], adim = dongu ? 260 : sure, bekle = dongu ? 0 : 450, n = dongu ? yol.length : yol.length - 1, toplam = (adim + bekle) * n; let t0 = 0, once = 0;
    const kare = (t) => {
      if (this.bitti) return; t0 ||= t; this.kare = requestAnimationFrame(kare); if (t - once < 32) return; once = t;
      const g = t - t0, bit = g >= toplam * tur - (dongu ? 0 : adim + bekle); // gidip gelen hareket son pozda durur
      if (bit) { cancelAnimationFrame(this.kare); this.poz = { ...(dongu ? tam[0] : son) }; yaz(); this.ciz(); this.bildir(false); return bitince?.(); }
      const z = g % toplam, i = Math.floor(z / (adim + bekle)), x = dongu ? Math.min(1, (z - i * adim) / adim) : ss(0, 1, (z - i * (adim + bekle)) / adim), a = yol[i], b = yol[(i + 1) % yol.length];
      for (const e in DUZ) this.poz[e] = a[e] + (b[e] - a[e]) * x; yaz(); this.ciz();
    };
    this.kare = requestAnimationFrame(kare);
  }
  // Ayakta işlerde basan ayak yerde kalır: en alttaki parmak ucu sabit tutulur.
  ofset(p, o = this.o) { if (!o?.zemin) return [0, 0]; const l = [1, -1].map((yan) => nokta([185, -70, 74], yan, p)), a = l[0][1] <= l[1][1] ? l[0] : l[1]; return [185 - a[0], -70 - a[1]]; }
  yer(yer, yan = 1, p = this.poz) { const v = nokta(yer, yan, p), f = this.ofset(p); return this.kok.localToWorld(new T.Vector3(v[0] + f[0], v[1] + f[1], v[2])); }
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
    const im = JSON.stringify(this.poz), P = this.poz, f = this.ofset(P);
    for (const x of this.parca) {
      if (x.son === im || !x.n.visible) continue; x.son = im; const { p, g } = x, z = g.attributes.position.array, v = [0, 0, 0];
      for (let i = 0; i < p.n; i++) { v[0] = p.ilk[i * 3]; v[1] = p.ilk[i * 3 + 1]; v[2] = p.ilk[i * 3 + 2]; uygula(v, p.w, i * N, v[2] < 0 ? -1 : 1, P); z[i * 3] = v[0] + f[0]; z[i * 3 + 1] = v[1] + f[1]; z[i * 3 + 2] = v[2]; }
      g.attributes.position.needsUpdate = true; g.computeVertexNormals();
    }
    // Sol taraf ayna görüntüsüdür. Sırtüstü: baş solda, yüz yukarı. Yüzüstü: yüz aşağı. Yan yatış: yüz bize dönük.
    this.kok.scale.z = o.taraf === 'sol' ? -1 : 1; this.kok.rotation.set(o.yanyatis ? -Math.PI / 2 : 0, 0, o.yat || o.yanyatis ? Math.PI / 2 : o.yuz ? -Math.PI / 2 : 0); this.kok.updateMatrixWorld(true);
    const kap = this.kadraj(o), c = kap.getCenter(new T.Vector3()), b = kap.getSize(new T.Vector3());
    const taraf = o.taraf === 'sol' ? -1 : 1; let ya = this.sapma[0], yu = this.sapma[1] + 0.06 + (o.egim || 0);
    if (o.yanyatis) { yu += 0.5; ya += Math.PI; } // çalışan yan (sağ) üstte, yüzü bize dönük
   
    else if (o.yon === 'on') { if (o.yat) yu += 1.15; else ya += Math.PI / 2; } else if (o.yon === 'arka') { if (o.yuz) yu += 1.15; else ya -= Math.PI / 2; } else if (o.yon === 'capraz') { ya += taraf < 0 ? Math.PI - 0.7 : 0.7; yu += 0.12; } else if (o.yon === 'ust') { yu += 1.3; } else if (taraf < 0) ya += Math.PI;
    this.destekle(o, P);
    const yon = new T.Vector3(Math.sin(ya) * Math.cos(yu), Math.sin(yu), Math.cos(ya) * Math.cos(yu));
    const sagV = new T.Vector3(Math.cos(ya), 0, -Math.sin(ya)), gen = Math.abs(sagV.x) * b.x + Math.abs(sagV.z) * b.z, yuk = b.y * Math.cos(yu) + b.z * Math.abs(Math.sin(yu)), tan = Math.tan(this.cam.fov * RAD / 2), en = this.w / (this.h - this.ust);
    const uz = Math.max(yuk / 2 / tan, gen / 2 / tan / en) * (o.siki ? 1.08 : 1.24) + (o.siki ? 30 : 80); // tedavide model kutuyu doldurur
    this.cam.aspect = en; this.cam.position.copy(c).addScaledVector(yon, uz); this.cam.lookAt(c); this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld();
    this.r.setSize(this.w, this.h); if (this.ust) this.r.setViewport(0, 0, this.w, this.h - this.ust); this.r.render(this.s, this.cam); this.yaz(); this.cizildi?.();
  }
  // Yatak, oturak ya da basamak: beden boşlukta durmasın.
  destekle(o, P) {
    const d = this.destek, tur = o.yat || o.yuz || o.yanyatis ? 'yatak' : o.koltuk ? 'oturak' : ''; d.visible = !!tur && o.yakin !== 'el'; if (!d.visible) return;
    const k = new T.Box3(); for (const q of tur === 'yatak' ? [[95, 1600, 0], [-20, 1250, 0], [-20, 820, 70], [20, 390, 74], [40, -20, 74]] : [[0, 820, 90], [74, 560, 80]]) for (const yan of [1, -1]) k.expandByPoint(this.yer(q, yan, this.sinir?.[0] || P));
    if (tur === 'yatak') { d.scale.set(k.max.x - k.min.x + 220, 40, 620); d.position.set((k.min.x + k.max.x) / 2, k.min.y - (o.yanyatis ? 170 : 70), (k.min.z + k.max.z) / 2); }
    else { const h = k.min.y - 70; d.scale.set(330, 45, 420); d.position.set((k.min.x + k.max.x) / 2 - 10, h, (k.min.z + k.max.z) / 2); }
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
    const nerede = (ad) => (YER_ETIKET[ad] === 'omuz' ? [62, 1340, 172] : EKLEM[YER_ETIKET[ad]] || EKLEM.diz); // yazı noktası omuz ekleminde, boyun hizasında değil
    if (o.ozet) (o.etiket || []).forEach((x, i) => { const [a, b] = this.ekran(this.yer(nerede(x.yer))), renk = i ? '#1b5a86' : '#430b22', y = 22 + i * 24; p.push(`<circle cx="${a}" cy="${b}" r="7" fill="${renk}" stroke="#fff" stroke-width="2.5"/><circle cx="14" cy="${y - 5}" r="6" fill="${renk}"/><text class="kalin" x="26" y="${y}">${e(x.metin)}</text>`); });
    const dolu = []; for (const x of o.ozet ? [] : o.etiket || []) { const [a, b] = this.ekran(this.yer(nerede(x.yer))), s = sag(a + 60, x.metin), en = x.metin.length * 9.5, sol = s ? a - 52 - en : a + 52; let dy = -34; while (dolu.some(([x1, x2, y1]) => sol < x2 && sol + en > x1 && Math.abs(y1 - b - dy) < 26)) dy -= 30; dolu.push([sol, sol + en, b + dy]); // iki yazı üst üste binmez
      p.push(`<path class="ok" d="M${a} ${b}L${a + (s ? -46 : 46)} ${b + dy}"/><circle cx="${a}" cy="${b}" r="6" class="mafsal"/><text class="kalin" x="${a + (s ? -52 : 52)}" y="${ic(b + dy, 16, this.h - 6)}" text-anchor="${s ? 'end' : 'start'}">${e(x.metin)}</text>`); }
    if (o.hedef && o.odak?.length && this.kasli) { // hedef kasın ortası
      const t = new T.Vector3(); let n = 0; for (const { p: q, g } of this.parca) if (q.tur === 'kas' && !q.id.includes('calcaneal') && o.odak.some((x) => q.id.includes(x))) { g.computeBoundingBox(); const kb = g.boundingBox.clone(); if (o.yakin === 'ayak' && kb.min.y < 40) kb.max.y = Math.min(kb.max.y, 70); t.add(kb.getCenter(new T.Vector3())); n++; }
      if (n) { const [a, b] = this.ekran(this.kok.localToWorld(t.divideScalar(n))), alt = ic(b + this.h * 0.2, 40, this.h - 60), yari = o.hedef.length * 4.6 + 10; if (!o.yat && !o.yuz && !(o.k > 45) && !(o.yakin === 'ayak' && o.yon === 'yan')) { const sx = a - 90; if (sx < yari * 2 + 12) p.push(`<path class="ok kas" d="M${a} ${b}V38"/><text class="kalin" x="${ic(a, yari, this.w - yari)}" y="28" text-anchor="middle">${e(o.hedef)}</text>`); else p.push(`<path class="ok kas" d="M${a} ${b}H${sx + 8}"/><text class="kalin" x="${sx}" y="${b + 6}" text-anchor="end">${e(o.hedef)}</text>`); } else p.push(`<path class="ok kas" d="M${a} ${b}V${alt - 20}"/><text class="kalin" x="${ic(a, yari, this.w - yari)}" y="${alt}" text-anchor="middle">${e(o.hedef)}</text>`); }
    }
    this.svg.innerHTML = p.join('');
    const kut = []; for (const t of this.svg.querySelectorAll('text.kalin')) { // dar sahnede yazı kenardan kesilmesin, iki yazı üst üste binmesin
      let k = t.getBBox(), dy = 0; const it = Math.max(4 - k.x, 0) - Math.max(k.x + k.width - this.w + 4, 0); if (it) t.setAttribute('x', +t.getAttribute('x') + it); k = t.getBBox();
      while (dy < 120 && kut.some((q) => k.x < q.x + q.width && k.x + k.width > q.x && k.y + dy < q.y + q.height && k.y + k.height + dy > q.y)) dy += 6;
      if (dy) t.setAttribute('y', +t.getAttribute('y') + dy); kut.push({ x: k.x, y: k.y + dy, width: k.width, height: k.height });
    }
  }
  kapat() { this.bitti = true; cancelAnimationFrame(this.kare); this.izle.disconnect(); for (const { g, m } of this.parca) { g.dispose(); m.dispose(); } this.r.dispose(); this.r.forceContextLoss(); this.r.domElement.remove(); this.svg.remove(); }
}
