// 程式化 3D 模型：商品、角色、購物車、貨架。沒有外部模型檔。
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PRODUCTS } from './data.js';
import { EN, tr } from './i18n.js';
export const FONT = '"Chiron GoRound TC","Huninn","Noto Sans TC","Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';
const COLS = 8, ROWS = 5, CELL = 256;
const col = new THREE.Color(), v3 = new THREE.Vector3();

/** 建立一個帶頂點顏色的零件；cell 指定標籤圖集的格子 */
export function part(geo, color, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], cell } = {}) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s)));
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  g.morphAttributes = {};
  const n = g.attributes.position.count, c = new Float32Array(n * 3), uv = g.attributes.uv;
  col.set(color); for (let i = 0; i < n; i++) c.set([col.r, col.g, col.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const cx = cell === undefined ? COLS - 1 : cell % COLS, cy = cell === undefined ? ROWS - 1 : Math.floor(cell / COLS);
  for (let i = 0; i < n; i++) cell === undefined ? uv.setXY(i, (cx + .5) / COLS, 1 - (cy + .5) / ROWS)
    : uv.setXY(i, (cx + .02 + uv.getX(i) * .96) / COLS, 1 - (cy + .98 - uv.getY(i) * .96) / ROWS);
  return g;
}
export const merge = a => mergeGeometries(a, false);
const box = (w, h, d, r = .02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
const cyl = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
const sph = (r, a = 12, b = 9) => new THREE.SphereGeometry(r, a, b);
const wrap = (r, h, a = .95) => new THREE.CylinderGeometry(r, r, h, 9, 1, true, -a, a * 2);
const lathe = (pts, n = 14) => new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), n);

// ---------- 標籤圖集 ----------
const lum = hex => { col.set(hex); return col.r * .3 + col.g * .59 + col.b * .11; };
export function makeAtlas() {
  const cv = document.createElement('canvas'); cv.width = COLS * CELL; cv.height = ROWS * CELL; const x = cv.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
  for (const p of PRODUCTS) {
    if (p.zone === 'produce') continue;
    const X = p.i % COLS * CELL, Y = Math.floor(p.i / COLS) * CELL; x.save(); x.translate(X, Y); x.beginPath(); x.rect(0, 0, CELL, CELL); x.clip();
    const light = lum(p.c2) > .45, bg = light ? p.c2 : '#fffaf0', fg = light ? (lum(p.c1) < .5 ? p.c1 : '#5a2d16') : p.c2;
    x.fillStyle = bg; x.fillRect(0, 0, CELL, CELL);
    x.fillStyle = light ? p.c1 : p.c2; if (lum(x.fillStyle) > .8) x.fillStyle = '#8fbfd6';
    x.beginPath(); x.moveTo(0, 190); x.quadraticCurveTo(70, 160, 128, 190); x.quadraticCurveTo(190, 220, 256, 184); x.lineTo(256, 256); x.lineTo(0, 256); x.fill();
    x.globalAlpha = .18; x.beginPath(); x.arc(128, 104, 92, 0, 7); x.fill(); x.globalAlpha = 1;
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; const n = p.name;
    if (EN) { const ws = tr(n).replace(/^./, c => c.toUpperCase()).split(' '); ws.forEach((w, i) => { let f = ws.length > 1 ? 74 : 92; x.font = `900 ${f}px ${FONT}`; f = Math.min(f, f * 236 / x.measureText(w).width); x.font = `900 ${f}px ${FONT}`; x.fillText(w, 128, 108 + (i - (ws.length - 1) / 2) * 78); }); }
    else     if (n.length <= 2) { x.font = `900 108px ${FONT}`; x.fillText(n, 128, 108); }
    else { const k = Math.ceil(n.length / 2); x.font = `900 ${n.length === 3 ? 82 : 88}px ${FONT}`; if (n.length === 3) x.fillText(n, 128, 108, 240); else { x.fillText(n.slice(0, k), 128, 62); x.fillText(n.slice(k), 128, 148); } }
    x.restore();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// ---------- 商品 ----------
function pillow(w, h, d, label) {
  const g = label ? new THREE.PlaneGeometry(w * .72, h * .6, 5, 5) : new THREE.BoxGeometry(w, h, d, 6, 7, 1), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const y = a.getY(i) / (h / 2), X = a.getX(i) / (w / 2), f = Math.sqrt(Math.max(0, 1 - y ** 4)) * Math.sqrt(Math.max(0, 1 - (X * .9) ** 4)) * .94 + .06; a.setZ(i, label ? d / 2 * f + .006 : a.getZ(i) * f); }
  g.computeVertexNormals(); return g;
}
const S = {
  bottle: (p, c) => [part(lathe([[0, 0], [.1, 0], [.11, .02], [.11, .24], [.09, .3], [.042, .345], [.042, .37], [0, .37]]), p.c1), part(cyl(.05, .05, .045), p.c2 === '#fff' ? '#fff' : p.c2, { p: [0, .388, 0] }), part(wrap(.113, .16), '#fff', { p: [0, .145, 0], cell: c })],
  can: (p, c) => [part(lathe([[0, 0], [.085, 0], [.1, .02], [.1, .26], [.085, .28], [0, .28]]), p.c1), part(cyl(.084, .084, .008), '#d5dde2', { p: [0, .282, 0] }), part(wrap(.102, .19), '#fff', { p: [0, .14, 0], cell: c })],
  carton: (p, c) => [part(box(.19, .27, .17), p.c1, { p: [0, .135, 0] }), part(new THREE.CylinderGeometry(.013, .128, .09, 4, 1), p.c2, { p: [0, .312, 0], r: [0, Math.PI / 4, 0] }), part(box(.19, .035, .02, .005), p.c2, { p: [0, .365, 0] }), part(new THREE.PlaneGeometry(.18, .2), '#fff', { p: [0, .13, .087], cell: c })],
  bag: (p, c) => [part(pillow(.27, .35, .15), p.c1, { p: [0, .175, 0] }), part(box(.27, .022, .015, .004), p.c2 === '#fff' ? '#ffe9c9' : p.c2, { p: [0, .343, 0] }), part(pillow(.27, .35, .15, 1), '#fff', { p: [0, .17, 0], cell: c })],
  box: (p, c) => [part(box(.25, .33, .11), p.c1, { p: [0, .165, 0] }), part(new THREE.PlaneGeometry(.225, .225), '#fff', { p: [0, .165, .0565], cell: c })],
  boxs: (p, c) => [part(box(.27, .19, .14), p.c1, { p: [0, .095, 0] }), part(new THREE.PlaneGeometry(.25, .165), '#fff', { p: [0, .095, .0715], cell: c })],
  cup: (p, c) => [part(cyl(.115, .09, .19), p.c1, { p: [0, .095, 0] }), part(cyl(.122, .122, .022), p.c2, { p: [0, .2, 0] }), part(new THREE.CylinderGeometry(.115, .1, .13, 9, 1, true, -.95, 1.9), '#fff', { p: [0, .1, .003], cell: c })],
  tray: (p, c) => [part(box(.27, .13, .18), p.c2, { p: [0, .065, 0] }), part(box(.25, .03, .165), p.c1, { p: [0, .135, 0] }), part(new THREE.PlaneGeometry(.2, .115), '#fff', { p: [0, .066, .0915], cell: c })],
  pizza: (p, c) => [part(box(.29, .29, .06), p.c1, { p: [0, .145, 0] }), part(new THREE.PlaneGeometry(.25, .25), '#fff', { p: [0, .145, .032], cell: c })],
  sack: (p, c) => [part(pillow(.29, .38, .19), p.c1, { p: [0, .19, 0] }), part(box(.2, .025, .03, .006), p.c2, { p: [0, .37, 0] }), part(pillow(.29, .38, .19, 1), '#fff', { p: [0, .18, 0], cell: c })],
  loaf: (p, c) => [part(box(.24, .15, .17, .03), p.c1, { p: [0, .075, 0] }), part(cyl(.075, .075, .235), p.c1, { p: [0, .16, -.02], r: [0, 0, Math.PI / 2] }), part(box(.2, .1, .004, .001), p.c2, { p: [0, .085, .086] }), part(new THREE.PlaneGeometry(.19, .11), '#fff', { p: [0, .085, .0895], cell: c })],
  eggs: (p, c) => [part(box(.28, .09, .19), p.c2, { p: [0, .045, 0] }), ...[-.09, 0, .09].flatMap(x => [-.045, .045].map(z => part(sph(.044, 9, 7), p.c1, { p: [x, .105, z], s: [1, 1.25, 1] }))), part(new THREE.PlaneGeometry(.2, .08), '#fff', { p: [0, .046, .0965], cell: c })],
  apple: p => [part(sph(.115), p.c1, { p: [0, .11, 0], s: [1, .93, 1] }), part(cyl(.008, .01, .06, 5), '#5a3a1c', { p: [0, .23, 0], r: [0, 0, .25] }), part(sph(.03, 7, 5), '#5da83c', { p: [.035, .235, 0], s: [1.2, .35, .7] })],
  tomato: p => [part(sph(.115), p.c1, { p: [0, .095, 0], s: [1.05, .84, 1.05] }), ...[0, 1, 2, 3, 4].map(i => part(new THREE.ConeGeometry(.016, .07, 4), '#4c9636', { p: [Math.sin(i * 1.257) * .03, .192, Math.cos(i * 1.257) * .03], r: [Math.cos(i * 1.257) * 1.4, 0, -Math.sin(i * 1.257) * 1.4] }))],
  potato: p => [part(sph(.12), p.c1, { p: [0, .09, 0], s: [1.15, .76, .88] }), ...[[-.05, .12, .085], [.06, .07, .092], [.02, .15, .06]].map(q => part(sph(.01, 5, 4), '#96703b', { p: q }))],
  banana: p => [...[-1, 0, 1].map(i => part(new THREE.TorusGeometry(.15, .034, 7, 9, 2), p.c1, { p: [i * .045, .2, -.02], r: [.25 * i, Math.PI / 2 + i * .22, 3.7] })), part(box(.07, .04, .05), '#7a5a1e', { p: [0, .13, .12] })],
  carrot: p => [part(new THREE.ConeGeometry(.06, .27, 10), p.c1, { p: [0, .14, 0], r: [Math.PI, 0, 0] }), ...[-.5, 0, .5].map(a => part(sph(.028, 6, 5), '#58a33a', { p: [Math.sin(a) * .06, .32, a * .02], s: [.6, 2, .6], r: [0, 0, -a] }))],
  cabbage: p => [part(sph(.135, 12, 9), p.c1, { p: [0, .125, 0], s: [1, .92, 1] }), ...[0, 1.25, 2.5, 3.8, 5].map(a => part(sph(.13, 9, 6), a % 2 > 1 ? '#8cc653' : '#bfe388', { p: [Math.sin(a) * .035, .1, Math.cos(a) * .035], s: [1, .8, .55], r: [-.25, a, 0] }))],
};
export const productGeo = PRODUCTS.map(p => merge(S[p.shape](p, p.i)));

// ---------- 購物車 ----------
export function cartGeo(c = '#f0503c') {
  const a = [], m = '#cfd8da';
  for (const y of [.42, .78]) { const w = y > .6 ? .33 : .27, l = y > .6 ? .42 : .34; for (const s of [-1, 1]) { a.push(part(box(.035, .035, l * 2, .015), y > .6 ? c : m, { p: [s * w, y, 0] }), part(box(w * 2, .035, .035, .015), y > .6 ? c : m, { p: [0, y, s * l] })); } }
  for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) a.push(part(box(.018, .37, .018, .006), m, { p: [s * .3, .6, -.34 + i * .136], r: [0, 0, -s * .16] })); for (let i = 0; i < 4; i++) a.push(part(box(.018, .37, .018, .006), m, { p: [-.21 + i * .14, .6, s * .38], r: [s * .2, 0, 0] })); }
  a.push(part(box(.54, .025, .68), c, { p: [0, .42, 0] }), part(box(.4, .03, .5, .01), '#8fa0a5', { p: [0, .17, 0] }));
  for (const s of [-1, 1]) { a.push(part(cyl(.017, .017, .36, 6), m, { p: [s * .22, .3, -.1], r: [.35, 0, 0] }), part(cyl(.017, .017, .34, 6), m, { p: [s * .31, .86, -.5], r: [-1, 0, 0] })); for (const z of [-.24, .24]) a.push(part(cyl(.075, .075, .045, 12), '#31424a', { p: [s * .22, .075, z], r: [0, 0, Math.PI / 2] }), part(cyl(.035, .035, .05, 8), '#ffc93c', { p: [s * .22, .075, z], r: [0, 0, Math.PI / 2] })); }
  a.push(part(cyl(.028, .028, .64, 10), '#ffc93c', { p: [0, .95, -.62], r: [0, 0, Math.PI / 2] }));
  return merge(a);
}

const HOODS = ['santa', 'apple', 'orange', 'banana', 'watermelon', 'navel', 'pineapple', 'sugarapple', 'grape', 'persimmon', 'guava', 'dragonfruit', 'kiwi', 'melon'];
// ---------- 角色 ----------
export function makeCharacter(av, { staff = false } = {}) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82 }), g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const mesh = (parts, x = 0, y = 0, z = 0, par = body) => { const m = new THREE.Mesh(merge(parts), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; par.add(m); return m; };
  const { skin, hairc: H, cloth: C, hair, outfit, hat } = av, W = '#fffaf0', dark = new THREE.Color(C).multiplyScalar(.62), D = '#' + dark.getHexString(), jean = '#4668a0';
  // 頭（臉朝 +z）
  const hd = [part(sph(.35, 26, 20), skin, { s: [1.04, .95, .98] })];
  for (const s of [-1, 1]) hd.push(part(sph(.07), skin, { p: [s * .355, -.03, 0], s: [.6, 1, .8] }), part(sph(.043, 12, 10), '#2a1a17', { p: [s * .125, -.01, .325], s: [.85, 1.25, .5] }), part(sph(.013, 6, 5), '#fff', { p: [s * .125 + .014, .014, .347] }), part(sph(.05, 10, 8), '#f58f7e', { p: [s * .215, -.095, .276], s: [1.1, .62, .35], r: [0, s * .6, 0] }), part(box(.075, .016, .014, .006), H, { p: [s * .125, .085, .333], r: [-.2, s * .3, -s * .12] }));
  hd.push(part(new THREE.TorusGeometry(.045, .0105, 6, 12, 2.4), '#a33a2f', { p: [0, -.085, .334], r: [.18, 0, Math.PI + .37] }), part(sph(.024, 8, 6), skin, { p: [0, -.045, .345] }));
  const cap = (k = .385, t = .54, tilt = -.42) => part(new THREE.SphereGeometry(k, 24, 12, 0, Math.PI * 2, 0, Math.PI * t), H, { p: [0, .02, -.012], r: [tilt, 0, 0], s: [1.04, .97, 1] });
  const bangs = (n = 5, y = .235, s = 1) => Array.from({ length: n }, (_, i) => { const a = (i - (n - 1) / 2) * .36; return part(sph(.09, 9, 7), H, { p: [Math.sin(a) * .315, y - Math.abs(a) * .05, Math.cos(a) * .3], s: [1.05, .72 * s, .5], r: [.35, a, a * .3] }); });
  const back = (y, sy) => part(sph(.33, 18, 12), H, { p: [0, y, -.085], s: [1.06, sy, .85] });
  hd.push(cap());
  const hood = HOODS.includes(hat); // 頭套式帽子：只露出臉和瀏海
  if (hood) { hd.push(...bangs(5)); if (hair === 'long' || hair === 'pony' || hair === 'bob') hd.push(...[-1, 1].map(s => part(sph(.075), H, { p: [s * .21, -.42, .1], s: [.8, 1.9, .6], r: [0, 0, s * .15] }))); }
  const shell = (c, s, rim, y = .04) => [part(new THREE.SphereGeometry(.5, 44, 30, 0, Math.PI * 2, .76, Math.PI - .76), c, { p: [0, y, -.03], r: [Math.PI / 2, 0, 0], s: [s[0], s[2], s[1]] }), part(new THREE.TorusGeometry(.35, .052, 12, 36), rim, { p: [0, y, .3 * s[2]], s: [s[0], s[1], 1.25] }), part(new THREE.TorusGeometry(.335, .07, 10, 36), '#' + new THREE.Color(rim).multiplyScalar(.8).getHexString(), { p: [0, y, .2], s: [1.02, 1, 1.5] })];
  const leaf = (x, y, z, a, k = 1) => part(sph(.11, 12, 8), '#6cbb3c', { p: [x, y, z], s: [1.35 * k, .28, .7 * k], r: [.15, a, .35] });
  if (hat === 'apple') { // 蘋果：肩膀寬、頂端凹下去
    const sh = shell('#e0232e', [1.13, 1.02, .98], '#b9141f'), a = sh[0].attributes.position, n = sh[0].attributes.normal;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i) + .04, d = Math.hypot(x, z); if (y > .2) { a.setY(i, y - .15 * Math.exp(-((d / .15) ** 2)) + .06 * Math.exp(-(((d - .3) / .13) ** 2)) * Math.min(1, (y - .2) / .15)); if (d < .2 && d > .01) { const k = .75 * Math.sin(d / .2 * Math.PI); v3.set(n.getX(i) - x / d * k, n.getY(i), n.getZ(i) - z / d * k).normalize(); n.setXYZ(i, v3.x, v3.y, v3.z); } } if (y < -.3) a.setXYZ(i, x * (1 - (-.3 - y) * .45), y, a.getZ(i)); }
    hd.push(...sh, part(cyl(.03, .045, .27, 9), '#6b3d22', { p: [.012, .55, -.04], r: [0, 0, -.18] }), leaf(.17, .63, -.02, -.3, 1.15));
  }
  // 水果帽共用：表面平均分布的點、朝外的角度、沿帽框撒籽、逐點上色
  const pts = (n, s, k = .5) => Array.from({ length: n }, (_, i) => { const y = 1 - (i + .5) / n * 2, q = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.sin(a) * q, y, Math.cos(a) * q]; }).filter(p => p[2] < .56 && p[1] > -.9).map(n => ({ n, p: [n[0] * k * s[0], .04 + n[1] * k * s[1], n[2] * k * s[2] - .03] }));
  const out = n => new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v3.set(...n).normalize())).toArray().slice(0, 3);
  const seeds = (n, c, s, r = .35, z = .372) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + .15; return part(sph(.017, 7, 5), c, { p: [Math.sin(a) * r * s[0], .04 + Math.cos(a) * r * s[1], z * s[2]], s: [.75, 1.5, .5], r: [0, 0, -a] }); });
  const paint = (g, f) => { const a = g.attributes.position, c = g.attributes.color; for (let i = 0; i < a.count; i++) { const h = f(a.getX(i), a.getY(i), a.getZ(i)); if (h) { col.set(h); c.setXYZ(i, col.r, col.g, col.b); } } return g; };
  const stem = (c, h = .14, y = .56, w = .03) => part(cyl(w * .85, w * 1.25, h, 9), c, { p: [0, y + h / 2 - .02, -.04], r: [0, 0, -.14] });
  if (hat === 'watermelon') { const s = [1.12, 1, 1], sh = shell('#4fae4c', s, '#f0525b'); sh[0] = paint(part(new THREE.SphereGeometry(.5, 110, 64, 0, Math.PI * 2, .76, Math.PI - .76), '#58b651', { p: [0, .04, -.03], r: [Math.PI / 2, 0, 0], s: [s[0], s[2], s[1]] }), (x, y, z) => Math.sin(Math.atan2(x, z + .03) * 9 + Math.sin(y * 24) * .55) > .3 ? '#1f7038' : null); hd.push(...sh, part(new THREE.TorusGeometry(.392, .022, 8, 40), '#f4fbe4', { p: [0, .04, .272], s: [s[0], s[1], 1] }), ...seeds(12, '#2b1c18', s), part(new THREE.TorusGeometry(.07, .02, 7, 14, 4.4), '#4c8a3a', { p: [.05, .6, -.04], r: [0, .3, -.6] })); }
  if (hat === 'navel') { const s = [1.03, 1.03, 1]; hd.push(...shell('#ffa51f', s, '#fff1cf'), part(new THREE.TorusGeometry(.47, .035, 9, 40), '#ff9a12', { p: [0, .04, .25] }), part(cyl(.47, .47, .05, 40), '#fff1cf', { p: [0, .04, .235], r: [Math.PI / 2, 0, 0] }), ...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return part(sph(.07, 10, 7), '#ffb136', { p: [Math.sin(a) * .398, .04 + Math.cos(a) * .398, .29], s: [1.18, .95, .75], r: [0, 0, -a] }); }), part(cyl(.05, .06, .035, 6), '#5b8a35', { p: [0, .555, -.04] }), ...pts(34, s).filter(o => o.n[1] < .85).map(o => part(sph(.011, 5, 4), '#ee8a08', { p: o.p }))); }
  if (hat === 'pineapple') { const s = [1.02, 1.14, .98]; hd.push(...shell('#f3b52f', s, '#ffe9a3'), ...pts(120, s, .495).map(o => part(new THREE.ConeGeometry(.08, .075, 4), '#dc8c18', { p: o.p, r: out(o.n) })), ...pts(120, s, .527).map(o => part(sph(.02, 5, 4), '#8a5a14', { p: o.p }))); for (const [n, y, l, t] of [[9, .57, .3, .95], [7, .62, .38, .58], [5, .68, .42, .24]]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + y * 9, d = [Math.sin(a) * Math.sin(t), Math.cos(t), Math.cos(a) * Math.sin(t)]; hd.push(part(new THREE.ConeGeometry(.055, l, 5), i % 2 ? '#3f9a45' : '#5fb552', { p: [d[0] * l * .5, y + d[1] * l * .5, d[2] * l * .5 - .04], r: out(d) })); } }
  if (hat === 'sugarapple') { const s = [1.08, .98, 1]; hd.push(...shell('#7fa04e', s, '#fbf7e6'), ...pts(105, s, .475).map((o, i) => part(sph(.094, 9, 7), i % 3 ? '#a9c86f' : '#b9d482', { p: o.p, s: [1, .72, 1], r: out(o.n) })), ...seeds(8, '#2b1c18', s), stem('#7a5a34', .16, .53)); }
  if (hat === 'grape') { const s = [1.1, 1, 1], C3 = ['#7b3fa6', '#8f52ba', '#6a3192']; hd.push(...shell('#5c2a82', s, '#d9bdec'), ...pts(64, s, .47).map((o, i) => part(sph(.125, 13, 10), C3[i % 3], { p: o.p })), stem('#7a5a34', .2, .58), ...[[.2, .66, -.02, -.3, 1.5], [.1, .68, -.17, .8, 1.2], [.13, .67, .1, -1, 1.2]].map(l => leaf(...l)), part(new THREE.TorusGeometry(.06, .013, 6, 14, 5), '#5b9a35', { p: [-.12, .68, -.02], r: [.3, .5, 0] })); }
  if (hat === 'persimmon') { const s = [1.16, .9, 1.02]; hd.push(...shell('#f36f1c', s, '#ffb877'), ...[0, 1, 2, 3].map(i => { const a = i * Math.PI / 2 + .78; return part(sph(.15, 12, 8), i % 2 ? '#8a9a45' : '#76883a', { p: [Math.sin(a) * .13, .49, Math.cos(a) * .13 - .04], s: [.95, .2, 1.25], r: [.22, a, 0] }); }), stem('#6b4a2a', .1, .5, .04)); }
  if (hat === 'guava') { const s = [1.05, 1.02, .98], sh = shell('#b4d766', s, '#fdf7e0'), a = sh[0].attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i); if (y > .15) { const k = 1 - (y - .15) * .5; a.setXYZ(i, a.getX(i) * k, y + (y - .15) * .3, a.getZ(i) * (a.getZ(i) > .1 ? 1 : k)); } } hd.push(...sh, ...pts(46, s, .5).filter(o => o.n[1] < .3).map(o => part(sph(.03, 7, 5), '#a3c955', { p: o.p, s: [1, .45, 1], r: out(o.n) })), ...seeds(10, '#d9b36a', s), stem('#7a5a34', .15, .65), leaf(.17, .72, -.02, -.2, 1.35), leaf(-.15, .7, -.05, Math.PI + .3, 1.1)); }
  if (hat === 'dragonfruit') { const s = [1.02, 1.1, .98]; hd.push(...shell('#e2307c', s, '#fffafc'), ...pts(38, s, .48).filter(o => o.n[1] > -.75).flatMap(o => { const d = [o.n[0], o.n[1] + 1.15, o.n[2]], l = Math.hypot(...d), u = d.map(v => v / l), r = out(d); return [part(new THREE.ConeGeometry(.085, .22, 6), '#ee4c92', { p: o.p.map((v, i) => v + u[i] * .08), r }), part(new THREE.ConeGeometry(.036, .1, 6), '#8ccf4a', { p: o.p.map((v, i) => v + u[i] * .158), r })]; }), ...[0, 1, 2, 3, 4, 5].map(i => { const a = i * 1.047; return part(new THREE.ConeGeometry(.055, .3, 6), i % 2 ? '#8ccf4a' : '#ee4c92', { p: [Math.sin(a) * .08, .68, Math.cos(a) * .08 - .04], r: [Math.cos(a) * .35, 0, -Math.sin(a) * .35] }); }), ...seeds(18, '#2b1c18', s, .34), ...seeds(14, '#2b1c18', s, .375, .362)); }
  if (hat === 'melon') { const s = [1.08, 1.02, 1], sh = shell('#c3cd84', s, '#ffa94f'); sh[0] = paint(part(new THREE.SphereGeometry(.5, 150, 96, 0, Math.PI * 2, .76, Math.PI - .76), '#bcc97c', { p: [0, .04, -.03], r: [Math.PI / 2, 0, 0], s: [s[0], s[2], s[1]] }), (x, y, z) => { const a = Math.atan2(x, z + .03), Y = (y - .04) * 2, q = 11 * Math.sqrt(Math.max(.1, 1 - Y * Y)); return Math.abs(Math.sin(a * 6 + Math.sin(y * 17) * .7 + Math.sin(a * 5) * .3)) < .2 || Math.abs(Math.sin(y * 19 + Math.sin(a * 7) * .75 + Math.sin(a * 3 + 1) * .5)) < .2 || Math.abs(Math.sin(a * q * .32 + y * 13)) < .11 ? '#f5f0d2' : null; }); hd.push(...sh, part(new THREE.TorusGeometry(.395, .024, 8, 40), '#dfe9a8', { p: [0, .04, .27], s: [s[0], s[1], 1] }), part(cyl(.03, .04, .17, 9), '#8a9a55', { p: [0, .61, -.04] }), part(cyl(.026, .026, .24, 9), '#8a9a55', { p: [0, .69, -.04], r: [0, 0, Math.PI / 2] }), ...seeds(9, '#ffe2ae', s)); }
  if (hat === 'kiwi') { const s = [1.03, 1.1, 1]; hd.push(...shell('#92703f', s, '#8fca45'), part(new THREE.TorusGeometry(.405, .03, 8, 40), '#7a5a30', { p: [0, .04, .262], s: [s[0], s[1], 1] }), part(new THREE.TorusGeometry(.318, .024, 8, 40), '#f0f6cc', { p: [0, .04, .325], s: [s[0], s[1], 1] }), ...seeds(20, '#2b1c18', s, .352), ...pts(150, s, .5).map(o => part(new THREE.ConeGeometry(.011, .05, 4), '#ab8a55', { p: o.p, r: out([o.n[0], o.n[1] - .5, o.n[2]]) })), part(cyl(.05, .065, .04, 8), '#5e4322', { p: [0, .595, -.04] })); }
  if (hat === 'orange') { hd.push(...shell('#fb8317', [1.14, .93, 1], '#ffd9a0'), part(cyl(.03, .04, .09, 8), '#5b8a35', { p: [0, .52, -.04] }), leaf(.14, .54, -.03, .2), leaf(-.13, .53, -.05, Math.PI + .4, .85)); for (let i = 0; i < 5; i++) hd.push(part(sph(.05, 8, 5), '#5b9a35', { p: [Math.sin(i * 1.257) * .07, .49, Math.cos(i * 1.257) * .07 - .04], s: [.8, .35, 1.4], r: [0, i * 1.257, 0] })); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = .92 - i / 26 * 1.5, q = Math.sqrt(Math.max(0, 1 - y * y)), z = Math.cos(a) * q; if (z > .5) continue; hd.push(part(sph(.011, 5, 4), '#e9780c', { p: [Math.sin(a) * q * .57, .04 + y * .465, z * .5 - .03] })); } }
  if (hat === 'banana') { hd.push(...shell('#ffd735', [1, 1.08, .96], '#fff3bf')); for (let i = 0; i < 22; i++) { const t = i / 21; hd.push(part(sph(.33 - t * .235, 16, 10), '#ffd735', { p: [.02 + t * t * .2, .34 + t * .5, -.06 - t * .03] })); } hd.push(part(cyl(.045, .07, .13, 9), '#7a5a1e', { p: [.265, .92, -.09], r: [0, 0, -.5] })); for (const a of [-2.3, -1.15, 1.15, 2.3, Math.PI]) hd.push(part(sph(.17, 12, 8), '#ffd735', { p: [Math.sin(a) * .4, -.37, Math.cos(a) * .34 - .03], s: [.8, 1.05, .3], r: [-.75 * Math.cos(a), a * .0, .75 * Math.sin(a)] })); }
  if (hat === 'santa') {
    const R = '#d8232f', F = '#fffaf2', fluff = (x, y, z, r = .075) => part(sph(r, 9, 7), F, { p: [x, y, z] });
    hd.push(part(new THREE.SphereGeometry(.44, 26, 14, 0, Math.PI * 2, 0, Math.PI * .56), R, { p: [0, .08, -.07], r: [-.68, 0, 0] }), part(sph(.36, 22, 14), R, { p: [0, -.04, -.09], s: [1.2, 1.04, 1.02] }));
    for (let i = 0; i < 7; i++) { const t = i / 6; hd.push(part(sph(.25 - t * .17, 14, 9), R, { p: [.08 + t * .44, .42 + Math.sin(t * 2.6) * .13 - t * .16, -.1 - t * .05] })); } hd.push(fluff(.56, .3, -.16, .1), ...[-1, 1].map(s => part(sph(.15, 12, 9), R, { p: [s * .345, .04, .09], s: [.55, 1.5, 1] })));
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, top = Math.cos(a) > -.35; if (top) hd.push(fluff(Math.sin(a) * .4, .03 + Math.cos(a) * .365, .2 + Math.max(0, Math.cos(a)) * .055, .088)); }
    for (let k = 0; k < 3; k++) for (let i = 0; i <= 10 - k * 2; i++) { const n = 10 - k * 2, a = (i / n - .5) * (2.5 - k * .45); hd.push(fluff(Math.sin(a) * (.37 - k * .05), -.21 - k * .085 - Math.cos(a) * .055, Math.cos(a) * .29 + .03 - k * .015, .08)); }
    for (const s of [-1, 1]) hd.push(part(sph(.075, 12, 8), F, { p: [s * .085, -.175, .345], s: [1.45, .6, .65], r: [0, s * .25, -s * .2] }));
  }
  if (!hood) {
  if (hair === 'short') hd.push(...bangs(5), back(.03, .8));
  if (hair === 'bob') hd.push(...bangs(6, .225, 1.15), back(-.07, .95), ...[-1, 1].map(s => part(sph(.13), H, { p: [s * .315, -.1, .03], s: [.62, 1.65, 1.1] })));
  if (hair === 'pony') hd.push(...bangs(5), back(.03, .85), part(sph(.06), '#ffc93c', { p: [0, .13, -.4] }), part(sph(.14), H, { p: [0, -.04, -.5], s: [.85, 1.75, .8], r: [.35, 0, 0] }));
  if (hair === 'buns') hd.push(...bangs(5), back(.03, .85), ...[-1, 1].flatMap(s => [part(sph(.13), H, { p: [s * .27, .33, -.06] }), part(new THREE.TorusGeometry(.075, .022, 6, 12), C, { p: [s * .225, .265, -.04], r: [Math.PI / 2, s * .7, 0] })]));
  if (hair === 'curly') for (let i = 0; i < 34; i++) { const t = i / 34, a = i * 2.4, y = 1 - t * 1.35, q = Math.sqrt(Math.max(0, 1 - y * y)), z = Math.cos(a) * q; if ((z > .55 && y < .55) || (y > .3 && (hat === 'cap' || hat === 'chef' || (staff && !hat)))) continue; hd.push(part(sph(.105, 8, 6), H, { p: [Math.sin(a) * q * .36, y * .35 + .03, z * .34 - .02] })); }
  if (hair === 'spiky') { hd.push(back(.04, .85)); if (!['cap', 'chef', 'beret', 'crown'].includes(hat) && !(staff && !hat)) for (let i = 0; i < 15; i++) { const a = i * 2.4, q = Math.sqrt(i / 15) * .3; hd.push(part(new THREE.ConeGeometry(.085, .22, 7), H, { p: [Math.sin(a) * q, .36 - q * .55, Math.cos(a) * q * .9], r: [Math.cos(a) * q * 3.2, 0, -Math.sin(a) * q * 3.2] })); } }
  if (hair === 'long') hd.push(...bangs(6, .225, 1.1), part(box(.62, .72, .2, .1), H, { p: [0, -.2, -.24] }), ...[-1, 1].map(s => part(sph(.1), H, { p: [s * .325, -.2, .02], s: [.55, 2.9, 1] })));
  }
  const hatc = staff ? '#0d6b5c' : C;
  if (hat === 'cap' || (staff && !hat)) hd.push(part(new THREE.SphereGeometry(.41, 22, 10, 0, Math.PI * 2, 0, Math.PI * .45), hatc, { p: [0, .06, -.02], r: [-.2, 0, 0] }), part(cyl(.25, .25, .03, 20), hatc, { p: [0, .2, .3], s: [1.05, 1, .95], r: [.12, 0, 0] }), part(sph(.03), '#ffc93c', { p: [0, .47, -.1] }));
  if (hat === 'beret') hd.push(part(sph(.36, 20, 12), '#d8433a', { p: [.06, .3, -.05], s: [1.12, .38, 1.08], r: [0, 0, -.2] }), part(cyl(.012, .012, .07, 6), '#d8433a', { p: [.11, .46, -.05] }));
  if (av.glasses) hd.push(...[-1, 1].map(s => part(new THREE.TorusGeometry(.082, .012, 7, 20), '#33404a', { p: [s * .125, -.01, .352], r: [0, s * .16, 0] })), part(box(.06, .012, .012, .004), '#33404a', { p: [0, 0, .366] }));
  if (hat === 'crown') hd.push(part(cyl(.235, .215, .13, 24), '#ffc93c', { p: [0, .37, -.03] }), ...[0, 1, 2, 3, 4, 5, 6].flatMap(i => { const a = i * .8976; return [part(new THREE.ConeGeometry(.06, .14, 4), '#ffc93c', { p: [Math.sin(a) * .205, .49, Math.cos(a) * .205 - .03], r: [0, a + .785, 0] }), part(sph(.024, 7, 6), ['#e2442f', '#2f93cc', '#46a35a'][i % 3], { p: [Math.sin(a) * .235, .375, Math.cos(a) * .235 - .03] })]; }));
  if (hat === 'chef') hd.push(part(cyl(.3, .3, .17, 20), W, { p: [0, .37, -.05] }), ...[0, 1, 2, 3, 4, 5].map(i => part(sph(.16), W, { p: [Math.sin(i * 1.047) * .19, .5, Math.cos(i * 1.047) * .19 - .05] })));
  const head = mesh(hd, 0, 1.13, 0);
  // 身體
  const tor = [], shape = (top, bot, c) => part(lathe([[0, 0], [bot, 0], [bot + .015, .04], [bot, .14], [top, .34], [top * .75, .4], [.07, .42], [0, .42]], 20), c, { s: [1, 1, .84] });
  if (outfit === 'dress') tor.push(part(lathe([[0, 0], [.29, 0], [.29, .03], [.2, .24], [.16, .42], [.07, .5], [0, .5]], 22), C, { p: [0, -.08, 0], s: [1, 1, .9] }), part(new THREE.TorusGeometry(.17, .022, 6, 20), W, { p: [0, .2, 0], r: [Math.PI / 2, 0, 0], s: [1.13, 1, 1] }), part(sph(.09, 12, 8), W, { p: [0, .38, .03], s: [1.3, .35, 1.1] }));
  else {
    tor.push(shape(.175, .195, outfit === 'overall' ? W : C));
    if (outfit === 'hoodie') tor.push(part(new THREE.TorusGeometry(.13, .055, 8, 18), D, { p: [0, .385, -.03], r: [Math.PI / 2 - .25, 0, 0] }), part(box(.2, .1, .05, .03), D, { p: [0, .1, .155] }), ...[-1, 1].map(s => part(cyl(.009, .009, .11, 5), W, { p: [s * .045, .3, .152], r: [-.15, 0, 0] })));
    if (outfit === 'stripe') tor.push(...[.09, .18, .27].map((y, i) => part(cyl(.196 - i * .007, .2 - i * .005, .04, 20), W, { p: [0, y, 0], s: [1, 1, .84] })));
    if (outfit === 'tee') tor.push(part(sph(.05), W, { p: [0, .23, .155], s: [1, 1, .3] }));
    if (outfit === 'overall') tor.push(shape(.19, .207, C).scale(1, .5, 1.02), part(box(.2, .15, .04, .02), C, { p: [0, .25, .148], r: [-.1, 0, 0] }), ...[-1, 1].flatMap(s => [part(box(.04, .27, .025, .01), C, { p: [s * .085, .33, .09], r: [-.75, 0, 0] }), part(sph(.017, 7, 5), '#ffc93c', { p: [s * .08, .305, .168] })]), part(box(.09, .06, .02, .008), D, { p: [0, .24, .168], r: [-.1, 0, 0] }));
    tor.push(part(cyl(.18, .19, .1, 18), outfit === 'overall' ? C : jean, { p: [0, -.02, 0], s: [1, 1, .86] }));
  }
  if (staff) tor.push(part(box(.3, .33, .05, .025), '#0d6b5c', { p: [0, .13, .16], r: [-.04, 0, 0] }), part(box(.15, .08, .02, .008), '#ffc93c', { p: [0, .07, .19] }));
  if (av.scarf) tor.push(part(new THREE.TorusGeometry(.15, .055, 9, 22), '#e2442f', { p: [0, .4, .01], r: [Math.PI / 2 - .12, 0, 0] }), part(box(.09, .24, .04, .02), '#e2442f', { p: [.09, .27, .17], r: [-.12, 0, .12] }), part(box(.092, .035, .042, .01), '#fffaf0', { p: [.103, .19, .182], r: [-.12, 0, .12] }));
  if (av.bag) tor.push(part(box(.27, .3, .15, .06), '#2f93cc', { p: [0, .2, -.24] }), part(box(.19, .13, .05, .025), '#ffc93c', { p: [0, .13, -.33] }), part(box(.1, .03, .03, .012), '#ffc93c', { p: [0, .37, -.24] }), ...[-1, 1].map(s => part(box(.045, .3, .03, .012), '#2f93cc', { p: [s * .115, .25, .15], r: [-.08, 0, 0] })));
  mesh(tor, 0, .4, 0);
  const slv = outfit === 'overall' ? W : C, long = outfit === 'hoodie';
  const arm = s => mesh([part(new THREE.CapsuleGeometry(.062, long ? .2 : .09, 4, 10), slv, { p: [0, long ? -.12 : -.06, 0] }), part(new THREE.CapsuleGeometry(.047, .15, 4, 8), skin, { p: [0, -.16, 0] }), part(sph(.066), skin, { p: [0, -.29, 0] })], s * .205, .75, 0);
  const leg = s => mesh([part(cyl(.083, .078, outfit === 'overall' ? .26 : .13, 12), outfit === 'overall' ? C : outfit === 'dress' ? skin : jean, { p: [0, outfit === 'overall' ? -.13 : -.05, 0] }), part(cyl(.058, .055, .27, 10), skin, { p: [0, -.16, 0] }), part(cyl(.064, .064, .06, 10), W, { p: [0, -.26, 0] }), part(sph(.095, 12, 8), outfit === 'dress' ? C : '#e8503a', { p: [0, -.3, .035], s: [.88, .66, 1.32] }), part(box(.13, .03, .215, .014), W, { p: [0, -.362, .035] })], s * .095, .4, 0);
  const aL = arm(-1), aR = arm(1), lL = leg(-1), lR = leg(1);
  aL.rotation.z = -.22; aR.rotation.z = .22;
  const blob = new THREE.Mesh(new THREE.CircleGeometry(.3, 20), new THREE.MeshBasicMaterial({ color: '#5a3a1c', transparent: true, opacity: .2, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = .012; g.add(blob);
  let t = Math.random() * 9, sp = 0, wave = 0, joy = 0, hmm = 0, kck = 0, pat = 0, fall = 0;
  return {
    g, mat, head,
    wave() { wave = 1.6; }, cheer() { joy = 1.7; hmm = 0; }, think() { hmm = 1.5; joy = 0; }, kick() { kck = .42; }, pat(s = 1.7) { pat = s; }, slip() { fall = 1.7; pat = joy = hmm = 0; },
    setAlpha(a) { if (Math.abs(mat.opacity - a) < .01) return; mat.opacity = a; const tr = a < .98; if (mat.transparent !== tr) { mat.transparent = tr; mat.needsUpdate = true; } },
    update(dt, speed, push) {
      sp += (speed - sp) * Math.min(1, dt * 12); t += dt * (2 + sp * 4.2);
      const k = Math.min(1, sp / 1.6), w = Math.sin(t * 1.35) * .75 * k;
      lL.rotation.x = w; lR.rotation.x = -w; body.position.y = Math.abs(Math.cos(t * 1.35)) * .035 * k + Math.sin(t * .8) * .006;
      if (push) { aL.rotation.x = aR.rotation.x = -1.18; } else { aL.rotation.x = -w * .8; aR.rotation.x = w * .8; }
      aL.rotation.z = push ? .05 : -.22; aR.rotation.z = push ? -.05 : .22;
      if (wave > 0) { wave -= dt; aR.rotation.x = 0; aR.rotation.z = 2.5 + Math.sin(wave * 12) * .35; }
      body.rotation.z = 0; if (fall > 0) { fall -= dt; const p = 1.7 - fall, k = p < .28 ? p / .28 : p < 1.15 ? 1 : Math.max(0, 1 - (p - 1.15) / .5); body.rotation.x = -1.42 * k; body.position.y = .16 * k + (p < .3 ? Math.sin(p / .3 * Math.PI) * .35 : 0); body.position.z = .25 * k; lL.rotation.x = lR.rotation.x = -.75 * k + Math.sin(t * 9) * .12 * k; aL.rotation.set(0, 0, -1.7 * k - .22); aR.rotation.set(0, 0, 1.7 * k + .22); head.rotation.set(0, 0, Math.sin(p * 9) * .22 * k); return; } body.position.z = 0;
      head.rotation.y = 0; if (joy > 0) { joy -= dt; body.position.y = Math.abs(Math.sin(joy * 7.4)) * .34; aL.rotation.x = aR.rotation.x = 0; aL.rotation.z = -2.6 + Math.sin(joy * 15) * .25; aR.rotation.z = -aL.rotation.z; }
      const lean = pat > 0 ? Math.min(1, pat * 4, (1.7 - pat) * 5 + .01) : 0; body.rotation.x = Math.max(0, lean) * .42; if (pat > 0) { pat -= dt; aR.rotation.x = -1.35 * Math.max(0, lean) + Math.sin(t * 5.5) * .22; aR.rotation.z = .05; lL.rotation.x -= lean * .42; lR.rotation.x -= lean * .42; }
      if (kck > 0) { kck -= dt; const s = 1 - Math.max(0, kck) / .42; lR.rotation.x = s < .3 ? s * 2.6 : .78 - (s - .3) * 3.4; }
      if (hmm > 0) { hmm -= dt; head.rotation.y = Math.sin(hmm * 9) * .32 * Math.min(1, hmm); }
      head.rotation.z = Math.sin(t * .4) * .03; head.rotation.x = -.02 + k * .04;
    },
    dispose() { g.traverse(o => o.geometry?.dispose()); mat.dispose(); blob.material.dispose(); },
  };
}

// ---------- 場景小工具 ----------
export function textTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export const G3 = { box, cyl, sph, lathe };
