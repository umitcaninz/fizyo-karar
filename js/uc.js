// Canlı üç boyutlu bacak. Model: BodyParts3D, CC BY 4.0. Sağ bacak modeli; sol için ayna görüntüsü.
import * as T from '../uygulama/three/three.module.js?v=4f1a2bbb99';
import { adres } from './depo.js?v=4f1a2bbb99';

const KAL = [78, 812, 71], DIZ = [74, 388, 74], BIL = [74, -8, 74], RAD = Math.PI / 180;
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const don = (v, c, a) => { const x = v[0] - c[0], y = v[1] - c[1], s = Math.sin(a), k = Math.cos(a); return [c[0] + x * k - y * s, c[1] + x * s + y * k, v[2]]; };
const yanaAc = (v, a) => { const y = v[1] - KAL[1], z = v[2] - KAL[2], s = Math.sin(a), k = Math.cos(a); return [v[0], KAL[1] + y * k + z * s, KAL[2] - y * s + z * k]; };
// Açılar derece: b ayak bileği (yukarı artı), d diz (bükük artı), k kalça (bükük artı), y yana açma. w: eklem ağırlıkları.
function uygula(v, w, p) {
  v = don(v, BIL, p.b * RAD * w[0]); v = don(v, DIZ, -p.d * RAD * w[1]); v = don(v, KAL, p.k * RAD * w[2]);
  return p.y ? yanaAc(v, p.y * RAD * w[2]) : v;
}
function agirlik(tur, x, y, z) {
  if (tur === 'ten') { if (Math.abs(z) > 190 && y > 500) return [0, 0, 0]; const s = ss(-20, 20, z), g = agirlik('kas', x, y, z); return g.map((a) => a * s); }
  const b = tur === 'ayak' ? 1 : ['uyluk', 'govde', 'baldir', 'patella'].includes(tur) ? 0 : 1 - ss(-34, 34, y - (x < 60 ? 0 : 6));
  const d = ['ayak', 'baldir'].includes(tur) ? 1 : ['uyluk', 'govde'].includes(tur) ? 0 : tur === 'patella' ? 0.5 : 1 - ss(345, 431, y);
  return [b, d, tur === 'govde' ? 0 : tur === 'uyluk' || d === 1 ? 1 : 1 - ss(770, 880, y)];
}
const camsi = (renk, al, us) => {
  const m = new T.MeshStandardMaterial({ color: renk, transparent: true, depthWrite: false, roughness: 0.6 });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>\nfloat fr=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),${us.toFixed(1)});gl_FragColor.a=${al[0].toFixed(2)}+${(al[1] - al[0]).toFixed(2)}*fr;`); };
  return m;
};

let veri = null;
function yukle() {
  return veri ??= (async () => {
    const [bilgi, ham] = await Promise.all([fetch(adres('uc-boyut/model.json')).then((r) => r.json()), fetch(adres('uc-boyut/model.bin')).then((r) => r.arrayBuffer())]);
    return bilgi.filter((p) => p.id !== 'el').map((p) => {
      const ilk = Float32Array.from(new Int16Array(ham, p.p, p.n * 3), (a) => a / 16), sira = new (p.b32 ? Uint32Array : Uint16Array)(ham, p.i, p.y);
      if (p.tur === 'ten') for (let k = 0; k < 6; k++) { // yüzey yumuşatma
        const t = new Float32Array(ilk.length), n = new Uint16Array(p.n), l = k % 2 ? -0.53 : 0.5;
        for (let i = 0; i < sira.length; i += 3) for (let e = 0; e < 3; e++) { const a = sira[i + e], b = sira[i + (e + 1) % 3]; for (let j = 0; j < 3; j++) { t[a * 3 + j] += ilk[b * 3 + j]; t[b * 3 + j] += ilk[a * 3 + j]; } n[a]++; n[b]++; }
        for (let i = 0; i < p.n; i++) if (n[i]) for (let j = 0; j < 3; j++) ilk[i * 3 + j] += (t[i * 3 + j] / n[i] - ilk[i * 3 + j]) * l;
      }
      const w = new Float32Array(ilk.length); for (let i = 0; i < p.n; i++) w.set(agirlik(p.tur, ilk[i * 3], ilk[i * 3 + 1], ilk[i * 3 + 2]), i * 3);
      return { ...p, ilk, sira, w };
    });
  })();
}
export async function modeldeVar(kaslar) { return (await yukle()).some((p) => p.tur === 'kas' && kaslar.some((k) => p.id.includes(k))); }

const DUZ = { b: 0, d: 0, k: 0, y: 0 };
export class Sahne {
  constructor(kutu) {
    this.kutu = kutu; this.r = new T.WebGLRenderer({ antialias: true, alpha: true }); this.r.setPixelRatio(Math.min(2, devicePixelRatio)); this.r.toneMapping = T.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.15;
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
  async hazirla() {
    if (this.parca.length) return; const v = await yukle(); if (this.bitti) return;
    for (const p of v) {
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p.ilk.slice(), 3)); g.setIndex(new T.BufferAttribute(p.sira, 1)); g.computeVertexNormals();
      const m = p.tur === 'ten' ? camsi(0x9fb6c9, [0.04, 0.5], 2.2) : new T.MeshStandardMaterial({ color: p.tur === 'kas' ? 0xd9a79b : 0xf0e8da, roughness: p.tur === 'kas' ? 0.55 : 0.7 });
      const n = new T.Mesh(g, m); n.renderOrder = p.tur === 'ten' ? 5 : p.tur === 'kas' ? 2 : 0; n.frustumCulled = false;
      if (p.tur === 'ten') { const on = new T.Mesh(g, new T.MeshBasicMaterial({ colorWrite: false, transparent: true })); on.renderOrder = 4; on.frustumCulled = false; m.depthFunc = T.LessEqualDepth; this.kok.add(on); }
      this.kok.add(n); if (p.id === 'right hip bone') { const e = n.clone(); e.scale.z = -1; this.kok.add(e); }
      this.parca.push({ p, g, n, m, son: '' });
    }
  }
  // o: { b,d,k,y, yat, yuz, yon, yakin, odak[], hedef, ten, taraf, etiket: [{ yer:'b'|'d'|'k', metin }], cizgi: [{ b, metin, renk, kesik }] }
  async goster(o) {
    await this.hazirla(); if (this.bitti) return;
    const ayni = this.o && this.o.yon === o.yon && this.o.yat === o.yat && this.o.yuz === o.yuz && this.o.yakin === o.yakin; if (!ayni) this.sapma = [0, 0];
    this.o = o; const odak = o.odak || [];
    for (const { p, m, n } of this.parca) if (p.tur === 'kas') { const od = odak.some((x) => p.id.includes(x)), ten = p.id.includes('calcaneal'); m.color.set(ten ? 0xefe6d8 : od ? 0xd9483b : 0xd9a79b); m.transparent = !od && !ten; m.opacity = od || ten ? 1 : 0.5; m.needsUpdate = true; n.renderOrder = od ? 1 : 2; }
    const hedef = { b: o.b || 0, d: o.d || 0, k: o.k || 0, y: o.y || 0 }, ilk = { ...this.poz }, sakin = matchMedia('(prefers-reduced-motion:reduce)').matches || !this.once; this.once = true; cancelAnimationFrame(this.kare);
    if (sakin) { this.poz = hedef; return this.ciz(); }
    const t0 = performance.now(), adim = (t) => { const x = ss(0, 1, (t - t0) / 380); for (const a in hedef) this.poz[a] = ilk[a] + (hedef[a] - ilk[a]) * x; this.ciz(); if (x < 1 && !this.bitti) this.kare = requestAnimationFrame(adim); };
    this.kare = requestAnimationFrame(adim);
  }
  // Pozlar arasında gidip gelir, eklemin yanındaki derece canlı değişir. tur: kaç kez. Hareketi azalt ayarında son pozda durur.
  async oynat(o, poz, { yazi, tur = 3, sure = 1500, dongu = false, bitince } = {}) {
    await this.hazirla(); if (this.bitti) return; cancelAnimationFrame(this.kare); this.once = true;
    const tam = poz.map((p) => ({ ...DUZ, ...p })), degisen = Object.keys(DUZ).filter((a) => tam.some((p) => Math.abs(p[a] - tam[0][a]) > 1)), yaz = () => { if (!yazi) { this.o.etiket = []; this.o.cizgi = []; return; } this.o.etiket = degisen.map((a) => ({ yer: a === 'y' ? 'k' : a, metin: yazi(a, this.poz[a]) })); if (o.cizgi?.length) this.o.cizgi = [...(o.sabit || []), { b: this.poz.b, metin: `${Math.round(this.poz.b)}°`, renk: '#430b22' }]; };
    this.o = { ...o }; this.sapma = [0, 0]; const od = o.odak || []; for (const { p, m, n } of this.parca) if (p.tur === 'kas') { const x = od.some((q) => p.id.includes(q)), ten = p.id.includes('calcaneal'); m.color.set(ten ? 0xefe6d8 : x ? 0xd9483b : 0xd9a79b); m.transparent = !x && !ten; m.opacity = x || ten ? 1 : 0.5; m.needsUpdate = true; n.renderOrder = x ? 1 : 2; }
    const son = tam.at(-1); if (matchMedia('(prefers-reduced-motion:reduce)').matches) { this.poz = { ...son }; yaz(); this.ciz(); return bitince?.(); }
    const yol = dongu ? tam : [...tam, ...tam.slice(0, -1).reverse().slice(0, tam.length - 1)], adim = dongu ? 260 : sure, bekle = dongu ? 0 : 450, n = dongu ? yol.length : yol.length - 1, toplam = (adim + bekle) * n; let t0 = 0, once = 0;
    const kare = (t) => {
      if (this.bitti) return; t0 ||= t; this.kare = requestAnimationFrame(kare); if (t - once < 32) return; once = t;
      const g = t - t0, bit = g >= toplam * tur - (dongu ? 0 : adim + bekle); // gidip gelen hareket son pozda durur
      if (bit) { cancelAnimationFrame(this.kare); this.poz = { ...(dongu ? tam[0] : son) }; yaz(); this.ciz(); return bitince?.(); }
      const z = g % toplam, i = Math.floor(z / (adim + bekle)), x = dongu ? Math.min(1, (z - i * adim) / adim) : ss(0, 1, (z - i * (adim + bekle)) / adim), a = yol[i], b = yol[(i + 1) % yol.length];
      for (const e in DUZ) this.poz[e] = a[e] + (b[e] - a[e]) * x; yaz(); this.ciz();
    };
    this.kare = requestAnimationFrame(kare);
  }
  yer(n, w = [1, 1, 1]) { const v = new T.Vector3(...uygula(n, w, this.poz)); return this.kok.localToWorld(v); }
  ekran(v) { const q = v.clone().project(this.cam); return [(q.x + 1) / 2 * this.w, (1 - q.y) / 2 * this.h]; }
  ciz() {
    const o = this.o; if (!o || !this.parca.length) return; this.w = this.kutu.clientWidth; this.h = this.kutu.clientHeight; if (!this.w || !this.h) return;
    const im = JSON.stringify(this.poz);
    for (const x of this.parca) { if (x.son === im) continue; x.son = im; const { p, g } = x, z = g.attributes.position.array; for (let i = 0; i < z.length; i += 3) z.set(uygula([p.ilk[i], p.ilk[i + 1], p.ilk[i + 2]], [p.w[i], p.w[i + 1], p.w[i + 2]], this.poz), i); g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }
    // Sol taraf ayna görüntüsüdür. Sırtüstü: baş solda, ayak ucu yukarı. Yüzüstü: ayak tabanı yukarı.
    this.kok.scale.z = o.taraf === 'sol' ? -1 : 1; this.kok.rotation.set(0, 0, o.yat ? Math.PI / 2 : o.yuz ? -Math.PI / 2 : 0); this.kok.updateMatrixWorld(true);
    const K = this.yer(KAL, [0, 0, 0]), D = this.yer(DIZ, [0, 0, 1]), B = this.yer(BIL, [0, 1, 1]), U = this.yer([235, -70, 74]), TO = this.yer([25, -78, 74]);
    const n = o.yakin === 'ayak' ? [B, U, TO] : o.yakin ? [D, B, U, TO] : [K, D, B, U, TO, this.yer([0, 980, 0], [0, 0, 0])];
    const kap = new T.Box3().setFromPoints(n).expandByScalar(o.yakin === 'ayak' ? 45 : 70), c = kap.getCenter(new T.Vector3()), b = kap.getSize(new T.Vector3());
    const taraf = o.taraf === 'sol' ? -1 : 1; let ya = this.sapma[0], yu = this.sapma[1] + 0.06;
    if (o.yon === 'on') { if (o.yat) yu += 1.15; else ya += Math.PI / 2; } else if (o.yon === 'arka') { if (o.yuz) yu += 1.15; else ya -= Math.PI / 2; } else if (taraf < 0) ya += Math.PI;
    const yon = new T.Vector3(Math.sin(ya) * Math.cos(yu), Math.sin(yu), Math.cos(ya) * Math.cos(yu));
    const sagV = new T.Vector3(Math.cos(ya), 0, -Math.sin(ya)), gen = Math.abs(sagV.x) * b.x + Math.abs(sagV.z) * b.z, yuk = b.y * Math.cos(yu) + b.z * Math.abs(Math.sin(yu)), tan = Math.tan(this.cam.fov * RAD / 2), en = this.w / this.h;
    const uz = Math.max(yuk / 2 / tan, gen / 2 / tan / en) * 1.24 + 80;
    this.cam.aspect = en; this.cam.position.copy(c).addScaledVector(yon, uz); this.cam.lookAt(c); this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld();
    this.r.setSize(this.w, this.h); this.r.render(this.s, this.cam); this.yaz({ k: K, d: D, b: B });
  }
  yaz(y) {
    const o = this.o, e = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`), p = []; this.svg.setAttribute('viewBox', `0 0 ${this.w} ${this.h}`);
    const ic = (x, a, b) => Math.max(a, Math.min(b, x)), sag = (x, m) => x > this.w - m.length * 9 - 30;
    if (o.cizgi?.length) { // ayak bileğinden geçen açı çizgileri: 0 derece ayağın bacağa dik olduğu yer
      const m = this.ekran(y.b), R = Math.min(this.h * 0.52, 300), yonu = (a) => { const w0 = this.poz.b; this.poz.b = a; const q = this.ekran(this.yer([74 + 180, -8, 74])); this.poz.b = w0; const l = Math.hypot(q[0] - m[0], q[1] - m[1]) || 1; return [(q[0] - m[0]) / l, (q[1] - m[1]) / l]; };
      const nokta = (a, r) => { const u = yonu(a); return [m[0] + u[0] * r, m[1] + u[1] * r]; }, yay = []; for (let a = -40; a <= 30; a += 2) yay.push(nokta(a, R).map((x) => x.toFixed(1)).join());
      p.push(`<polyline class="yay" points="${yay.join(' ')}"/>`); for (let a = -40; a <= 30; a += 10) { const [a1, b1] = nokta(a, R - 6), [a2, b2] = nokta(a, R + 3), [a3, b3] = nokta(a, R + 20); p.push(`<path class="yay" d="M${a1} ${b1}L${a2} ${b2}"/><text class="olc" x="${a3}" y="${b3 + 5}" text-anchor="middle">${a}°</text>`); }
      const l = o.cizgi; if (l.length > 1) { const u = []; const [a, b] = [Math.min(l[0].b, l[1].b), Math.max(l[0].b, l[1].b)]; for (let i = 0; i <= 12; i++) u.push(nokta(a + (b - a) * i / 12, R).join()); p.push(`<path class="pay" d="M${m.join()}L${u.join('L')}Z"/>`); }
      l.forEach((x, i) => { const [a, b] = nokta(x.b, R), [c, d] = nokta(x.b, R + 44); p.push(`<path class="aci" style="stroke:${x.renk}" ${x.kesik ? 'stroke-dasharray="7 6"' : ''} d="M${m.join()}L${a} ${b}"/><circle cx="${a}" cy="${b}" r="8" fill="${x.renk}" stroke="#fff" stroke-width="2.5"/><text class="kalin" style="fill:${x.renk}" x="${ic(c, 46, this.w - 46)}" y="${ic(d, 18, this.h - 8) + (i ? 4 : -2)}" text-anchor="middle">${e(x.metin)}</text>`); });
      p.push(`<circle cx="${m[0]}" cy="${m[1]}" r="6" class="mafsal"/>`);
    }
    const dolu = []; for (const x of o.etiket || []) { const [a, b] = this.ekran(y[x.yer]), s = sag(a + 60, x.metin), en = x.metin.length * 9.5, sol = s ? a - 52 - en : a + 52; let dy = -34; while (dolu.some(([x1, x2, y1]) => sol < x2 && sol + en > x1 && Math.abs(y1 - b - dy) < 26)) dy -= 30; dolu.push([sol, sol + en, b + dy]); // iki yazı üst üste binmez
      p.push(`<path class="ok" d="M${a} ${b}L${a + (s ? -46 : 46)} ${b + dy}"/><circle cx="${a}" cy="${b}" r="6" class="mafsal"/><text class="kalin" x="${a + (s ? -52 : 52)}" y="${b + dy}" text-anchor="${s ? 'end' : 'start'}">${e(x.metin)}</text>`); }
    if (o.hedef && o.odak?.length) { // hedef kasın ortası
      const t = new T.Vector3(); let n = 0; for (const { p: q, g } of this.parca) if (q.tur === 'kas' && !q.id.includes('calcaneal') && o.odak.some((x) => q.id.includes(x))) { g.computeBoundingBox(); const kb = g.boundingBox.clone(); if (o.yakin === 'ayak' && kb.min.y < 40) kb.max.y = Math.min(kb.max.y, 70); t.add(kb.getCenter(new T.Vector3())); n++; } // ayağa yakın bakışta kasın ayaktaki parçası gösterilir
      if (n) { const [a, b] = this.ekran(this.kok.localToWorld(t.divideScalar(n))), alt = ic(b + this.h * 0.2, 40, this.h - 60), yari = o.hedef.length * 4.6 + 10; if (!o.yat && !o.yuz && !(o.k > 45) && !(o.yakin === 'ayak' && o.yon === 'yan')) { const sx = a - 90; if (sx < yari * 2 + 12) p.push(`<path class="ok kas" d="M${a} ${b}V38"/><text class="kalin" x="${ic(a, yari, this.w - yari)}" y="28" text-anchor="middle">${e(o.hedef)}</text>`); else p.push(`<path class="ok kas" d="M${a} ${b}H${sx + 8}"/><text class="kalin" x="${sx}" y="${b + 6}" text-anchor="end">${e(o.hedef)}</text>`); } else p.push(`<path class="ok kas" d="M${a} ${b}V${alt - 20}"/><text class="kalin" x="${ic(a, yari, this.w - yari)}" y="${alt}" text-anchor="middle">${e(o.hedef)}</text>`); }
    }
    this.svg.innerHTML = p.join('');
  }
  kapat() { this.bitti = true; cancelAnimationFrame(this.kare); this.izle.disconnect(); for (const { g, m } of this.parca) { g.dispose(); m.dispose(); } this.r.dispose(); this.r.forceContextLoss(); this.r.domElement.remove(); this.svg.remove(); }
}
