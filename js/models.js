// 程式化 3D 模型：商品、角色、購物車、貨架。沒有外部模型檔。
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PRODUCTS } from './data.js';
export const FONT = '"Chiron GoRound TC","Huninn","Noto Sans TC","Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';
const COLS = 8, ROWS = 5, CELL = 256;
const col = new THREE.Color();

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
    if (n.length <= 2) { x.font = `900 108px ${FONT}`; x.fillText(n, 128, 108); }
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
  if (hair === 'short') hd.push(...bangs(5), back(.03, .8));
  if (hair === 'bob') hd.push(...bangs(6, .225, 1.15), back(-.07, .95), ...[-1, 1].map(s => part(sph(.13), H, { p: [s * .315, -.1, .03], s: [.62, 1.65, 1.1] })));
  if (hair === 'pony') hd.push(...bangs(5), back(.03, .85), part(sph(.06), '#ffc93c', { p: [0, .13, -.4] }), part(sph(.14), H, { p: [0, -.04, -.5], s: [.85, 1.75, .8], r: [.35, 0, 0] }));
  if (hair === 'buns') hd.push(...bangs(5), back(.03, .85), ...[-1, 1].flatMap(s => [part(sph(.13), H, { p: [s * .27, .33, -.06] }), part(new THREE.TorusGeometry(.075, .022, 6, 12), C, { p: [s * .225, .265, -.04], r: [Math.PI / 2, s * .7, 0] })]));
  if (hair === 'curly') for (let i = 0; i < 34; i++) { const t = i / 34, a = i * 2.4, y = 1 - t * 1.35, q = Math.sqrt(Math.max(0, 1 - y * y)), z = Math.cos(a) * q; if (z > .55 && y < .55) continue; hd.push(part(sph(.105, 8, 6), H, { p: [Math.sin(a) * q * .36, y * .35 + .03, z * .34 - .02] })); }
  if (hair === 'spiky') { hd.push(back(.04, .85)); for (let i = 0; i < 15; i++) { const a = i * 2.4, q = Math.sqrt(i / 15) * .3; hd.push(part(new THREE.ConeGeometry(.085, .22, 7), H, { p: [Math.sin(a) * q, .36 - q * .55, Math.cos(a) * q * .9], r: [Math.cos(a) * q * 3.2, 0, -Math.sin(a) * q * 3.2] })); } }
  if (hair === 'long') hd.push(...bangs(6, .225, 1.1), part(box(.62, .72, .2, .1), H, { p: [0, -.2, -.24] }), ...[-1, 1].map(s => part(sph(.1), H, { p: [s * .325, -.2, .02], s: [.55, 2.9, 1] })));
  const hatc = staff ? '#0d6b5c' : C;
  if (hat === 'cap' || (staff && !hat)) hd.push(part(new THREE.SphereGeometry(.41, 22, 10, 0, Math.PI * 2, 0, Math.PI * .45), hatc, { p: [0, .06, -.02], r: [-.2, 0, 0] }), part(cyl(.25, .25, .03, 20), hatc, { p: [0, .2, .3], s: [1.05, 1, .95], r: [.12, 0, 0] }), part(sph(.03), '#ffc93c', { p: [0, .47, -.1] }));
  if (hat === 'beret') hd.push(part(sph(.36, 20, 12), '#d8433a', { p: [.06, .3, -.05], s: [1.12, .38, 1.08], r: [0, 0, -.2] }), part(cyl(.012, .012, .07, 6), '#d8433a', { p: [.11, .46, -.05] }));
  if (hat === 'glasses') hd.push(...[-1, 1].map(s => part(new THREE.TorusGeometry(.082, .012, 7, 20), '#33404a', { p: [s * .125, -.01, .352], r: [0, s * .16, 0] })), part(box(.06, .012, .012, .004), '#33404a', { p: [0, 0, .366] }));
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
  mesh(tor, 0, .4, 0);
  const slv = outfit === 'overall' ? W : C, long = outfit === 'hoodie';
  const arm = s => mesh([part(new THREE.CapsuleGeometry(.062, long ? .2 : .09, 4, 10), slv, { p: [0, long ? -.12 : -.06, 0] }), part(new THREE.CapsuleGeometry(.047, .15, 4, 8), skin, { p: [0, -.16, 0] }), part(sph(.066), skin, { p: [0, -.29, 0] })], s * .205, .75, 0);
  const leg = s => mesh([part(cyl(.083, .078, outfit === 'overall' ? .26 : .13, 12), outfit === 'overall' ? C : outfit === 'dress' ? skin : jean, { p: [0, outfit === 'overall' ? -.13 : -.05, 0] }), part(cyl(.058, .055, .27, 10), skin, { p: [0, -.16, 0] }), part(cyl(.064, .064, .06, 10), W, { p: [0, -.26, 0] }), part(sph(.095, 12, 8), outfit === 'dress' ? C : '#e8503a', { p: [0, -.3, .035], s: [.88, .66, 1.32] }), part(box(.13, .03, .215, .014), W, { p: [0, -.362, .035] })], s * .095, .4, 0);
  const aL = arm(-1), aR = arm(1), lL = leg(-1), lR = leg(1);
  aL.rotation.z = -.22; aR.rotation.z = .22;
  const blob = new THREE.Mesh(new THREE.CircleGeometry(.3, 20), new THREE.MeshBasicMaterial({ color: '#5a3a1c', transparent: true, opacity: .2, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = .012; g.add(blob);
  let t = Math.random() * 9, sp = 0, wave = 0;
  return {
    g, mat, head,
    wave() { wave = 1.6; },
    setAlpha(a) { if (Math.abs(mat.opacity - a) < .01) return; mat.opacity = a; const tr = a < .98; if (mat.transparent !== tr) { mat.transparent = tr; mat.needsUpdate = true; } },
    update(dt, speed, push) {
      sp += (speed - sp) * Math.min(1, dt * 12); t += dt * (2 + sp * 4.2);
      const k = Math.min(1, sp / 1.6), w = Math.sin(t * 1.35) * .75 * k;
      lL.rotation.x = w; lR.rotation.x = -w; body.position.y = Math.abs(Math.cos(t * 1.35)) * .035 * k + Math.sin(t * .8) * .006;
      if (push) { aL.rotation.x = aR.rotation.x = -1.18; } else { aL.rotation.x = -w * .8; aR.rotation.x = w * .8; }
      aL.rotation.z = push ? .05 : -.22; aR.rotation.z = push ? -.05 : .22;
      if (wave > 0) { wave -= dt; aR.rotation.x = 0; aR.rotation.z = 2.5 + Math.sin(wave * 12) * .35; }
      head.rotation.z = Math.sin(t * .4) * .03; head.rotation.x = -.02 + k * .04;
    },
    dispose() { g.traverse(o => o.geometry?.dispose()); mat.dispose(); blob.material.dispose(); },
  };
}

// ---------- 場景小工具 ----------
export function textTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export const G3 = { box, cyl, sph, lathe };
