// 3D 賣場：場景、貨架、顧客、鏡頭、操作。數學與介面邏輯在 ui.js。
import * as THREE from 'three';
import { EN } from './i18n.js';
import { PRODUCTS, P, ZONES, byZone, HATS, REWARDS, HAIR, OUTFITS, HAIRC, CLOTHC, SKIN } from './data.js';
import { S, pick, int, salePrice, saleText, shelfOrder } from './state.js';
import { makeAtlas, productGeo, cartGeo, makeCharacter, part, merge, textTex, G3, FONT } from './models.js';
import { createPhysics } from './physics.js';
import { makePet, makeLizard, makeTiny, makeDoll, makeDish, makeMess, mopGeo, MESS, plantGeo, PLANTS, BLOOM, DECOR } from './decor.js';
const { box, cyl, sph, lathe } = G3;
const BAY = 1.3, FW = BAY * 6, SLOTS = [[-5.3, -9.3], [5.3, -9.3], [-5.3, -4.9], [5.3, -4.9], [-5.3, -.5], [5.3, -.5]];
const COUNTER = [{ x: -5, z: 6.6 }, { x: 5, z: 6.6 }], GOAL = { x: 7.1, z: 9.35 }, KITCHEN = { x: -10.2, z: 8.6 }, OFFICE = { x: 10.2, z: 8.6 };
const FLOORS = { cream: ['#fbf1de', '#f1d6b0'], floor_mint: ['#f0faf0', '#bfe5d3'], floor_wood: ['#d9a870', '#cf9a60'], floor_pink: ['#fff1f2', '#f8c9d3'], floor_sea: ['#eef8fc', '#b5dcec'] };
const WALLS = { mint: ['#bfe3d0', '#e9f6ea'], peach: ['#ffc9ab', '#fff0e2'], sky: ['#aed9ef', '#e8f6fc'], lemon: ['#ffe07a', '#fff8dc'], lavender: ['#d3c0ee', '#f4eefc'] };
const lerpA = (a, b, t) => a + (((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI) * t;

export async function createWorld(canvas, cb, progress) {
  // 手機與平板用較省電的設定起步，再依實際流暢度調整
  const touch = matchMedia('(pointer:coarse)').matches, small = touch && Math.min(screen.width, screen.height) < 600; let dprCap = small ? 1.5 : 1.75;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !(small && devicePixelRatio > 2.5), powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.12; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(48, 1, .15, 120);
  scene.background = new THREE.Color('#bfe6f2');
  const hemi = new THREE.HemisphereLight('#fffaf0', '#f0d2b0', 2.35), sun = new THREE.DirectionalLight('#fff0dc', 2.05);
  sun.position.set(7, 15, 10); sun.castShadow = true; sun.shadow.mapSize.set(touch ? 1024 : 1536, touch ? 1024 : 1536); sun.shadow.normalBias = .03; sun.shadow.bias = -.0004; sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 }); scene.add(hemi, sun, sun.target);
  progress('準備商品標籤', .35);
  const atlas = makeAtlas(), pmat = new THREE.MeshLambertMaterial({ map: atlas, vertexColors: true }), smat = new THREE.MeshLambertMaterial({ vertexColors: true });
  progress('啟動物理引擎', .5);
  const phys = await createPhysics(), rects = [], addBox = phys.box, clearAll = phys.clear; // rects：給客人避開貨架與牆用
  phys.box = (x, z, hx, hz, h) => { rects.push([x, z, hx, hz]); addBox(x, z, hx, hz, h); }; phys.clear = () => { rects.length = 0; clearAll(); };
  progress('佈置賣場', .75);

  // ---------- 商品縮圖（介面圖示與 3D 商品是同一個模型） ----------
  const thumbs = {};
  {
    const ts = new THREE.Scene(), tc = new THREE.PerspectiveCamera(24, 1, .1, 5), l = new THREE.DirectionalLight('#fff', 2.6); l.position.set(1, 2, 2); ts.add(new THREE.HemisphereLight('#fff', '#e8cfae', 2.3), l);
    renderer.setPixelRatio(1); renderer.setSize(128, 128, false); renderer.setClearColor(0, 0); const m = new THREE.Mesh(productGeo[0], pmat); ts.add(m);
    for (const p of PRODUCTS) { const g = productGeo[p.i]; m.geometry = g; g.computeBoundingSphere(); const b = g.boundingSphere; tc.position.set(b.center.x + b.radius * 1.5, b.center.y + b.radius * 1.4, b.radius * 4.8); tc.lookAt(b.center); renderer.render(ts, tc); thumbs[p.id] = canvas.toDataURL('image/png'); }
  }

  // ---------- 賣場 ----------
  let store = new THREE.Group(); scene.add(store);
  const bays = [], fixtures = [], inst = {}, blockers = [], signs = [], plants = [], anim = [];
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v1 = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), cp = new THREE.Vector3(), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let tagTex, tagCv;
  const TW = 256, TH = 64;
  function drawTags() {
    const x = tagCv.getContext('2d');
    for (const p of PRODUCTS) {
      const X = p.i % 4 * TW, Y = Math.floor(p.i / 4) * TH, sale = S.sale[p.id];
      x.fillStyle = sale ? '#f0503c' : '#fffdf5'; x.fillRect(X, Y, TW, TH); x.fillStyle = sale ? '#ffc93c' : '#ffc93c'; x.fillRect(X, Y, TW, 7);
      x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = sale ? '#fff' : '#23423a'; x.font = `800 31px ${FONT}`; x.fillText(p.name, X + 10, Y + 37, 122);
      x.textAlign = 'right'; x.fillStyle = sale ? '#fff' : '#d8371f'; x.font = `900 42px ${FONT}`; if (sale) { x.font = `900 27px ${FONT}`; x.fillText(`$${S.price[p.id]} ${saleText(p.id).replace(/ /g, '')}`, X + TW - 8, Y + 38, 128); } else x.fillText('$' + S.price[p.id], X + TW - 10, Y + 38);
    }
    tagTex.needsUpdate = true;
  }
  const OPEN = [[.36, .53], [.68, .17], [1, -.19]], TILT = .4; // 蔬果區：開放式斜面陳列（每層前緣的高度與深度）
  function fixture(zone, [cx, cz]) {
    const Z = ZONES[zone], cold = zone === 'chill' || zone === 'frozen', prod = zone === 'produce', fr = cold ? '#eef6f8' : prod ? '#c98d4e' : '#fff6e2', bd = cold ? '#d3e8f0' : prod ? '#b97a3c' : '#e9c896', a = [], g = new THREE.Group(); g.position.set(cx, 0, cz);
    const base = new THREE.Mesh(part(box(FW + .16, .22, 1.12), Z.color, { p: [cx, .11, cz] }), smat); base.receiveShadow = true; store.add(base); // 貨架暫時隱藏時，底座仍留在地上
    a.push(part(box(FW + .1, 2, .1), cold ? '#bfe2f0' : Z.pale, { p: [0, 1.08, -.5] }), part(box(FW + .16, .1, .7), fr, { p: [0, 2.09, -.2] }));
    for (const s of [-1, 1]) a.push(part(box(.1, 2.1, 1.05), fr, { p: [s * (FW / 2 + .04), 1.06, 0] }), part(box(.12, .5, 1.07), Z.color, { p: [s * (FW / 2 + .04), .4, 0] }));
    const tiers = prod ? OPEN : [[.32, .5], [.86, .4], [1.38, .3]];
    tiers.forEach(([y, d]) => { a.push(part(box(FW, .05, d + .5), bd, { p: [0, y - .025, d - .5 + (d + .5) / 2 - d - 0] })); a.push(part(box(FW, .13, .03, .008), Z.color, { p: [0, y - .055, d + .01] })); });
    for (let i = 1; i < 6; i++) a.push(part(box(.035, 1.6, .07, .01), fr, { p: [-FW / 2 + i * BAY, 1.05, -.42] }));
    // 遮陽棚條紋
    for (let i = 0; i < 20; i++) { const w = (FW + .16) / 20; a.push(part(box(w, .04, .5, .008), i % 2 ? '#fffaf0' : Z.color, { p: [-(FW + .16) / 2 + w * (i + .5), 2.16, .33], r: [.38, 0, 0] }), part(cyl(w / 2, w / 2, .03, 12), i % 2 ? '#fffaf0' : Z.color, { p: [-(FW + .16) / 2 + w * (i + .5), 2.06, .565], r: [Math.PI / 2, 0, 0] })); }
    if (cold) { const gl = new THREE.Mesh(merge([part(box(FW - .1, .05, .06), '#fff', { p: [0, 1.99, .2] }), ...tiers.map(([y, d]) => part(box(FW - .1, .02, .03, .005), '#eaffff', { p: [0, y - .1, d + .03] }))]), new THREE.MeshBasicMaterial({ color: '#f4ffff' })); g.add(gl); }
    const mat = textTex(512, 128, (x, w, h) => { x.fillStyle = Z.color; x.globalAlpha = .3; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 44); x.fill(); x.globalAlpha = .55; x.lineWidth = 5; x.strokeStyle = '#fff'; x.setLineDash([18, 14]); x.beginPath(); x.roundRect(17, 17, w - 34, h - 34, 32); x.stroke(); }), mt = new THREE.Mesh(new THREE.PlaneGeometry(FW, 1.5), new THREE.MeshLambertMaterial({ map: mat, transparent: true, depthWrite: false })); mt.rotation.x = -Math.PI / 2; mt.position.set(cx, .008, cz + 1.42); mt.receiveShadow = true; store.add(mt);
    if (prod) { // 開放式蔬果檯：沒有棚頂和高背板，木箱往前傾，從上方就看得到商品
      a.length = 0; const wd = '#d9a05e', wd2 = '#b97a3c', side = new THREE.Shape(); [[-.6, .2], [-.6, .5], [.18, 1.32], [.54, 1.32], [.54, .2]].forEach(([x, y], k) => side[k ? 'lineTo' : 'moveTo'](x, y)); const sg3 = new THREE.ExtrudeGeometry(side, { depth: .07, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 });
      for (const k of [-1, 1]) a.push(part(sg3, Z.color, { p: [k * (FW / 2 + .03) - .035, 0, 0], r: [0, Math.PI / 2, 0] }));
      a.push(part(box(FW + .06, 1.05, .06), wd2, { p: [0, .72, -.53] }), part(box(FW + .14, .07, .12, .02), wd, { p: [0, 1.31, -.5] }));
      OPEN.forEach(([y, d]) => { const L = .4, cy = Math.sin(TILT) * L / 2, cd = Math.cos(TILT) * L / 2; a.push(part(box(FW, .035, L), wd, { p: [0, y + cy - .02, d - cd], r: [TILT, 0, 0] }), part(box(FW, .16, .035, .01), wd2, { p: [0, y - .02, d + .015] }), part(box(FW, .3, .03, .008), '#8f5f2e', { p: [0, y - .2, d - .03] })); for (let k = 0; k <= 6; k++) a.push(part(box(.035, .1, L, .01), wd2, { p: [-FW / 2 + k * BAY, y + cy + .035, d - cd], r: [TILT, 0, 0] })); for (let k = 0; k < 26; k++) a.push(part(sph(.05, 6, 4), k % 2 ? '#5fb552' : '#7cc75c', { p: [-FW / 2 + .15 + k * .3, y + Math.sin(TILT) * L + .012, d - Math.cos(TILT) * L + .01], s: [1.5, .5, .55], r: [.3, k, 0] })); });
      for (const k of [-1.35, 1.35]) a.push(part(cyl(.03, .03, .95, 8), '#fff6e2', { p: [k, 1.7, -.5] }));
    }
    const body = new THREE.Mesh(merge(a), smat); body.castShadow = body.receiveShadow = true; g.add(body);
    const st = textTex(768, 128, (x, w, h) => { x.fillStyle = Z.color; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 50); x.fill(); x.lineWidth = 7; x.strokeStyle = '#fffaf0'; x.stroke(); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.font = `900 74px ${FONT}`; x.fillText(Z.name, 54, 68); x.font = `700 38px ${FONT}`; x.globalAlpha = .92; x.textAlign = 'right'; if (!EN) x.fillText(Z.en, w - 52, 70); });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.3, .55), new THREE.MeshBasicMaterial({ map: st, transparent: true, side: THREE.FrontSide })); sg.position.set(0, prod ? 2.08 : 2.54, prod ? -.46 : .1); const sb = sg.clone(); sb.rotation.y = Math.PI; sb.position.z = prod ? -.54 : .06; g.add(sg, sb);
    store.add(g); const fx = { x: cx, z: cz, parts: [g] }; fixtures.push(fx);
    phys.box(cx, cz, FW / 2 + .1, .58);
    shelfOrder(zone).forEach((p, i) => {
      const bx = cx - FW / 2 + BAY * (i + .5), im = new THREE.InstancedMesh(productGeo[p.i], pmat, 24); im.receiveShadow = true;
      let k = 0;
      for (const front of [1, 0]) for (const t of [1, 2, 0]) for (let c = 0; c < 4; c++) { const [y, d] = tiers[t]; if (prod) { const w = front ? .1 : .275, lay = p.id === 'carrot'; e.set(lay ? TILT - Math.PI / 2 : TILT * .7, (((c * 7 + t * 3 + p.i) % 5) - 2) * .12, 0); m4.compose(v1.set(bx - .465 + c * .31, y + Math.sin(TILT) * w + (lay ? .06 : 0), cz + d - Math.cos(TILT) * w + (lay ? .1 : 0)), q.setFromEuler(e), one); im.setMatrixAt(k++, m4); continue; } e.set(0, (((c * 7 + t * 3 + p.i) % 5) - 2) * .045, 0); m4.compose(v1.set(bx - .465 + c * .31, y, cz + d - .13 - (1 - front) * .27), q.setFromEuler(e), one); im.setMatrixAt(k++, m4); }
      im.computeBoundingSphere(); store.add(im); fx.parts.push(im); inst[p.id] = im;
      const tg = tiers.map(([y, d]) => { const pg = new THREE.PlaneGeometry(.86, .2); const uv = pg.attributes.uv; for (let j = 0; j < 4; j++) uv.setXY(j, (p.i % 4 + uv.getX(j)) / 4, 1 - (Math.floor(p.i / 4) + 1 - uv.getY(j)) / 9); pg.translate(bx, y - (prod ? .03 : .06), cz + d + .038); return pg; });
      const tm = new THREE.Mesh(merge(tg), tagTex.mat); store.add(tm); fx.parts.push(tm);
      bays.push({ id: p.id, x: bx, z: cz + 1.5, cx: bx, cz, box: new THREE.Box3(new THREE.Vector3(bx - BAY / 2, .2, cz - .5), new THREE.Vector3(bx + BAY / 2, 1.95, cz + .6)) });
    });
  }
  function counter({ x, z }, n) {
    const a = [part(box(3.2, .86, .85, .06), '#0d6b5c', { p: [0, .43, 0] }), part(box(3.34, .08, 1, .03), '#fff3d9', { p: [0, .9, 0] }), part(box(1.7, .03, .6, .01), '#33464b', { p: [-.65, .95, 0] }), part(box(3.22, .12, .87, .02), '#ffc93c', { p: [0, .16, 0] }),
      part(box(.5, .13, .4), '#e9eef0', { p: [.95, 1, .12] }), part(box(.5, .34, .06), '#31424a', { p: [.95, 1.26, .1], r: [.25, 0, 0] }), part(box(.42, .26, .02, .008), '#8fe0c3', { p: [.95, 1.265, .14], r: [.25, 0, 0] }), part(cyl(.02, .02, .8, 8), '#cfd8da', { p: [1.5, 1.3, 0] }), part(box(.16, .22, .08), '#f0503c', { p: [.35, 1.05, -.2], r: [-.4, 0, 0] })];
    const m = new THREE.Mesh(merge(a), smat); m.position.set(x, 0, z); m.castShadow = m.receiveShadow = true; store.add(m); phys.box(x, z, 1.62, .44, 1); blockers.push(new THREE.Box3(new THREE.Vector3(x - 1.6, 0, z - .45), new THREE.Vector3(x + 1.6, .95, z + .45)));
    sign(`${n} 號收銀台`, x + 1.5, 1.95, z, 1.3, '#f0503c');
  }
  function sign(t, x, y, z, w, c, two = true) { const tx = textTex(384, 112, (X, W, H) => { X.fillStyle = c; X.beginPath(); X.roundRect(4, 4, W - 8, H - 8, 40); X.fill(); X.lineWidth = 7; X.strokeStyle = '#fffaf0'; X.stroke(); X.fillStyle = '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.font = `900 56px ${FONT}`; X.fillText(t, W / 2, 59, W - 40); }); const mt = new THREE.MeshBasicMaterial({ map: tx, transparent: true }), m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 112 / 384), mt); m.position.set(x, y, z + .02); store.add(m); if (two) { const b = m.clone(); b.rotation.y = Math.PI; b.position.z = z - .02; store.add(b); signs.push(b); } signs.push(m); return m; }
  /** 盆栽：每盆的種類和花色隨機，同時擺出來的植物都不一樣 */
  const seedOf = id => { const o = S.plant ||= {}; if (!o[id]) { const used = Object.values(o), rest = (a, k) => a.filter(v => !used.some(u => u[k] === v)); o[id] = { k: pick(rest(Object.keys(PLANTS), 'k')) || pick(Object.keys(PLANTS)), c: pick(rest(Object.keys(BLOOM), 'c')) || pick(Object.keys(BLOOM)) }; } return o[id]; };
  const plant = (x, z, s = 1) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), smat); m.position.set(x, 0, z); m.scale.setScalar(s); m.castShadow = true; store.add(m); phys.box(x, z, .26 * s, .26 * s); plants.push({ x, z, id: x + ',' + z, m, s, k: 1, key: '' }); };

  let booted = false;
  function build() {
    store.traverse(o => { if (o.isMesh && !productGeo.includes(o.geometry)) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material && o.material !== pmat && o.material !== smat) { o.material.map?.dispose(); o.material.dispose(); } });
    if (booted) { pl.path = null; pl.chase = null; ring.visible = false; }
    scene.remove(store); store = new THREE.Group(); scene.add(store); bays.length = fixtures.length = blockers.length = signs.length = plants.length = 0; phys.clear();
    tagCv = document.createElement('canvas'); tagCv.width = TW * 4; tagCv.height = TH * 9; tagTex = new THREE.CanvasTexture(tagCv); tagTex.colorSpace = THREE.SRGBColorSpace; tagTex.anisotropy = 8; tagTex.mat = new THREE.MeshBasicMaterial({ map: tagTex });
    const [f1, f2] = FLOORS[S.floor] || FLOORS.cream, [w1, w2] = WALLS[S.wall] || WALLS.mint, wood = S.floor === 'floor_wood';
    const ft = textTex(256, 256, x => { if (wood) { for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? f1 : f2; x.fillRect(0, i * 64, 256, 64); x.fillStyle = 'rgba(110,60,20,.35)'; x.fillRect(0, i * 64, 256, 2.5); x.fillRect(i % 2 ? 60 : 190, i * 64, 2.5, 64); } } else { x.fillStyle = f1; x.fillRect(0, 0, 256, 256); x.fillStyle = f2; x.fillRect(0, 0, 128, 128); x.fillRect(128, 128, 128, 128); x.strokeStyle = 'rgba(150,100,60,.16)'; x.lineWidth = 3; x.strokeRect(0, 0, 128, 128); x.strokeRect(128, 128, 128, 128); } });
    ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(12, 10.5);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 21), new THREE.MeshLambertMaterial({ map: ft })); floor.rotation.x = -Math.PI / 2; floor.position.z = .5; floor.receiveShadow = true; store.add(floor);
    const out = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshLambertMaterial({ color: '#a8cf83' })); out.rotation.x = -Math.PI / 2; out.position.y = -.05; store.add(out);
    const wt = textTex(512, 256, (x, w, h) => { x.fillStyle = w2; x.fillRect(0, 0, w, h); x.fillStyle = w1; for (let i = 0; i < 8; i++) x.fillRect(i * 64, 0, 32, h * .62); x.fillStyle = '#0d6b5c'; x.fillRect(0, h * .62, w, 12); x.fillStyle = '#fff8e6'; x.fillRect(0, h * .62 + 12, w, h); x.fillStyle = '#e8cda0'; x.fillRect(0, h - 18, w, 18); });
    wt.wrapS = THREE.RepeatWrapping; const wall = (w, x, z, r) => { const t = wt.clone(); t.repeat.set(w / 7, 1); t.needsUpdate = true; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 3.6), new THREE.MeshLambertMaterial({ map: t })); m.position.set(x, 1.8, z); m.rotation.y = r; store.add(m); };
    wall(24, 0, -10, 0); wall(21, -12, .5, Math.PI / 2); wall(21, 12, .5, -Math.PI / 2);
    // 牆上海報、迎賓地墊、店外街景
    const poster = (t1, t2, c, x, z, r) => { const t = textTex(256, 320, (X, w, h) => { X.fillStyle = '#fffaf0'; X.fillRect(0, 0, w, h); X.fillStyle = c; X.fillRect(12, 12, w - 24, h - 24); X.fillStyle = 'rgba(255,255,255,.22)'; X.beginPath(); X.arc(w / 2, 118, 84, 0, 7); X.fill(); X.fillStyle = '#fff'; X.textAlign = 'center'; X.font = `900 92px ${FONT}`; X.fillText(t1, w / 2, 152); X.font = `800 38px ${FONT}`; X.fillText(t2, w / 2, 262, w - 40); }), m = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.44), new THREE.MeshLambertMaterial({ map: t })); m.position.set(x, 2.35, z); m.rotation.y = r; store.add(m); };
    poster('新鮮', '每天早上到貨', '#46a35a', -11.96, -7, Math.PI / 2); poster('比價', '先看單價再決定', '#e2442f', -11.96, -2.6, Math.PI / 2); poster('環保', '記得帶購物袋', '#2f93cc', -11.96, 2.4, Math.PI / 2); poster('估算', '先想想要付多少', '#ee7f1f', 11.96, -7, -Math.PI / 2); poster('均衡', '一天五份蔬果', '#46a35a', 11.96, -2.6, -Math.PI / 2); poster('排隊', '謝謝你的耐心', '#5563cf', 11.96, 2.4, -Math.PI / 2);
    { const t = textTex(512, 192, (X, w, h) => { X.fillStyle = '#0d6b5c'; X.beginPath(); X.roundRect(0, 0, w, h, 36); X.fill(); X.strokeStyle = '#ffc93c'; X.lineWidth = 8; X.beginPath(); X.roundRect(16, 16, w - 32, h - 32, 24); X.stroke(); X.fillStyle = '#fffaf0'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.font = `900 84px ${FONT}`; X.fillText('歡迎光臨', w / 2, 100); }), m = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1), new THREE.MeshLambertMaterial({ map: t, transparent: true })); m.rotation.x = -Math.PI / 2; m.position.set(0, .012, 8.1); m.receiveShadow = true; store.add(m); }
    { const a = [part(box(80, .04, 5, .01), '#8d969a', { p: [0, -.03, 17.5] }), part(box(80, .06, 1.6, .02), '#e6dcc8', { p: [0, -.02, 13.8] })]; for (let i = -9; i < 10; i++) a.push(part(box(1.6, .03, .16, .01), '#fff6d8', { p: [i * 3.6, 0, 17.5] }));
      const tree = (x, z, s) => a.push(part(cyl(.16 * s, .22 * s, 1.5 * s, 8), '#9a6b42', { p: [x, .7 * s, z] }), part(sph(1.05 * s, 12, 9), '#6fb457', { p: [x, 2.3 * s, z] }), part(sph(.75 * s, 10, 8), '#86c667', { p: [x + .5 * s, 2.9 * s, z + .2] })); for (let i = 0; i < 9; i++) { tree(-24 + i * 6, -15 - (i % 3) * 2, 1.3 + (i % 4) * .25); if (Math.abs(i - 4) > 0) tree(-24 + i * 6, 22 + (i % 2) * 2, 1.2); } for (let i = 0; i < 4; i++) { tree(-17 - i % 2 * 2, -8 + i * 6, 1.4); tree(17 + i % 2 * 2, -8 + i * 6, 1.4); }
      const house = (x, z, w, h, c, r) => { a.push(part(box(w, h, 4, .1), c, { p: [x, h / 2, z] }), part(new THREE.CylinderGeometry(.1, w * .76, 1.9, 4), r, { p: [x, h + .9, z], r: [0, Math.PI / 4, 0], s: [1, 1, .72] })); for (let i = 0; i < 2; i++) a.push(part(box(.9, 1, .1, .03), '#fff3c4', { p: [x + (i - .5) * w * .5, h * .6, z + (z > 0 ? -2.02 : 2.02)] })); }; house(-14, 26, 6, 4, '#ffd3b0', '#c4553f'); house(-5, 27, 5, 5, '#fff0c9', '#4d8f86'); house(4, 26.500, 6, 4.2, '#cfe6f0', '#d98a34'); house(13, 27, 5.500, 5, '#f6c9c4', '#5a6ab8'); house(-10, -21, 7, 6, '#fff0c9', '#c4553f'); house(2, -22, 6, 7, '#cfe6f0', '#4d8f86'); house(12, -21, 7, 6, '#ffd3b0', '#d98a34');
      store.add(new THREE.Mesh(merge(a), smat)); const c = []; for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) c.push(part(sph(1.5 - (k % 2) * .4, 9, 7), '#fff', { p: [Math.sin(i * .7) * 38 + k * 1.5 - 2, 13 + (i % 3) * 2.5, Math.cos(i * .7) * 38], s: [1.2, .7, .9] })); store.add(new THREE.Mesh(merge(c), new THREE.MeshBasicMaterial({ color: '#ffffff' }))); }
    // 正面玻璃門與招牌（只從店內看得到）
    const fr = [part(box(24, .5, .15), '#0d6b5c', { p: [0, 3.35, 0] }), part(box(24, .35, .15), '#0d6b5c', { p: [0, .17, 0] })]; for (let i = -6; i <= 6; i++) if (i) fr.push(part(box(.12, 3.3, .14), '#fff6e2', { p: [i * 2, 1.65, 0] }));
    const front = new THREE.Mesh(merge(fr), smat.clone()); front.position.set(0, 0, 11); front.name = 'front'; store.add(front); store.front = front;
    phys.box(0, -10.3, 13, .4); phys.box(0, 11.3, 13, .35); phys.box(-12.3, 0, .35, 12); phys.box(12.3, 0, .35, 12);
    S.layout.forEach((z, i) => fixture(z, SLOTS[i])); counter(COUNTER[0], 1); counter(COUNTER[1], 2);
    // 料理教室
    {
      const { x, z } = KITCHEN, a = [part(box(2.6, .85, 1, .05), '#fff3d9', { p: [0, .42, 0] }), part(box(2.7, .08, 1.08, .03), '#c98d4e', { p: [0, .88, 0] }), part(box(.9, .05, .7, .02), '#31424a', { p: [-.6, .94, 0] }), part(cyl(.27, .24, .26, 18), '#f0503c', { p: [-.6, 1.09, 0] }), part(cyl(.285, .285, .03, 18), '#fffaf0', { p: [-.6, 1.23, 0] }), part(sph(.04), '#ffc93c', { p: [-.6, 1.27, 0] }), part(box(.6, .04, .4, .015), '#e2b77c', { p: [.5, .94, .1] }), part(cyl(.045, .045, .14, 9), '#f5832a', { p: [.42, .99, .1], r: [0, .5, Math.PI / 2] }), part(sph(.08), '#ee4b32', { p: [.66, 1.02, .08] })]; for (let i = -1; i < 2; i++) a.push(part(box(.72, .5, .04, .02), '#f6d79c', { p: [i * .82, .4, -.5] }), part(sph(.03), '#0d6b5c', { p: [i * .82 + .22, .5, -.53] }));
      const m = new THREE.Mesh(merge(a), smat); m.position.set(x, 0, z); m.castShadow = m.receiveShadow = true; store.add(m); phys.box(x, z, 1.35, .55, 1); sign('我的廚房', x, 1.95, z + .3, 1.8, '#ee7f1f');
    }
    {
      const { x, z } = OFFICE, a = [part(box(2.4, .07, 1, .03), '#a9672e', { p: [0, .82, 0] }), part(box(.6, .78, .9, .03), '#c98d4e', { p: [-.85, .4, 0] }), part(box(.08, .8, .9, .02), '#c98d4e', { p: [1.1, .4, 0] }), part(box(.8, .5, .05, .02), '#31424a', { p: [.1, 1.2, .1], r: [0, Math.PI, 0] }), part(cyl(.03, .1, .2, 10), '#31424a', { p: [.1, .93, .1] }), part(box(.4, .2, .3, .02), '#5fb8a0', { p: [-.8, .96, 0] }), part(cyl(.05, .045, .12, 12), '#ffc93c', { p: [.8, .92, -.2] })];
      const m = new THREE.Mesh(merge(a), smat); m.position.set(x, 0, z); m.castShadow = m.receiveShadow = true; store.add(m); phys.box(x, z, 1.25, .55, 1); sign('店長辦公桌', x, 1.95, z + .3, 1.8, '#5563cf');
    }
    { // 小球門：從入口往右踢
      const { x, z } = GOAL, a = []; for (const s of [-1, 1]) a.push(part(cyl(.045, .045, 1.15, 10), '#fffaf0', { p: [0, .57, s * .85] }), part(cyl(.03, .03, 1.38, 8), '#fffaf0', { p: [.38, .55, s * .85], r: [0, 0, .6] })); a.push(part(cyl(.045, .045, 1.76, 10), '#fffaf0', { p: [0, 1.14, 0], r: [Math.PI / 2, 0, 0] })); for (let i = -4; i < 5; i++) a.push(part(cyl(.008, .008, 1.38, 4), '#dfe8ea', { p: [.38, .56, i * .2], r: [0, 0, .6] })); for (let i = 1; i < 6; i++) a.push(part(cyl(.008, .008, 1.7, 4), '#dfe8ea', { p: [i * .13, 1.14 - i * .19, 0], r: [Math.PI / 2, 0, 0] })); a.push(part(box(.8, .02, 1.7, .005), '#46a35a', { p: [.4, .012, 0] })); const m = new THREE.Mesh(merge(a), smat); m.position.set(x, 0, z); m.castShadow = true; store.add(m); phys.box(x + .82, z, .05, .9, 1.4); for (const s of [-1, 1]) phys.box(x + .42, z + s * .9, .4, .05, 1.2);
    }
    if (S.deco.plants) [[-11.4, 5], [11.4, 5], [-1.75, 10.2], [1.75, 10.2], [-11.4, -9.4], [11.4, -9.4]].forEach(p => plant(...p, 1.1));
    if (S.deco.deco_balloon) for (const [bx, bz] of [[-3.1, 6.6], [3.1, 6.6], ...(S.deco.deco_tree ? [] : [[0, -9.7]])]) { const a = []; ['#f0503c', '#ffc93c', '#2f93cc', '#f08cae', '#46a35a'].forEach((c, i) => { const X = Math.sin(i * 1.26) * .3, Z = Math.cos(i * 1.26) * .2, Y = 2.2 + (i % 3) * .24; a.push(part(sph(.2, 14, 10), c, { p: [X, Y, Z], s: [1, 1.18, 1] }), part(cyl(.006, .006, Y - .3, 4), '#fffaf0', { p: [X / 2, Y / 2, Z / 2], r: [0, 0, -X * .4] })); }); a.push(part(cyl(.14, .17, .14), '#5563cf', { p: [0, .07, 0] })); const m = new THREE.Mesh(merge(a), smat); m.position.set(bx, 0, bz); m.castShadow = true; store.add(m); }
    if (S.deco.deco_garland) { const a = [], cs = ['#f0503c', '#ffc93c', '#2f93cc', '#46a35a', '#f08cae']; for (const z of [-7, -2.6, 3.4]) for (let i = 0; i < 40; i++) { const t = (i % 20) / 19 * 2 - 1, x = (i < 20 ? -6 : 6) + t * 5.6; a.push(part(new THREE.ConeGeometry(.15, .3, 3), cs[i % 5], { p: [x, 3.5 - (1 - t * t) * .5, z], r: [Math.PI, 0, 0], s: [1, 1, .15] })); } store.add(new THREE.Mesh(merge(a), smat)); }
    // 兌換來的裝飾品
    anim.length = 0; for (const [id, d] of Object.entries(DECOR)) if (S.deco[id]) { const o = d.make(smat); d.at.forEach((p, i) => { const m = i ? o.clone() : o; m.position.set(p[0], p[1], p[2]); m.rotation.y = d.flat ? 0 : (d.ry || 0) * (p[0] > 0 && d.ry > 0 ? -1 : 1); store.add(m); if (d.hit) phys.box(p[0], p[2], d.hit[0], d.hit[1], 1.4); }); anim.push(o.userData); }
    drawTags(); refreshStock();
  }
  function refreshStock() { for (const p of PRODUCTS) if (inst[p.id]) inst[p.id].count = Math.max(0, Math.min(24, S.stock[p.id])); }
  build();

  // ---------- 選取框、地面目標 ----------
  const frame = new THREE.Mesh(merge([part(box(BAY, .06, .06, .02), '#ffc93c', { p: [0, .92, 0] }), part(box(BAY, .06, .06, .02), '#ffc93c', { p: [0, -.72, 0] }), part(box(.06, 1.7, .06, .02), '#ffc93c', { p: [-BAY / 2, .1, 0] }), part(box(.06, 1.7, .06, .02), '#ffc93c', { p: [BAY / 2, .1, 0] })]), new THREE.MeshBasicMaterial({ vertexColors: true })); frame.visible = false; scene.add(frame);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.24, .34, 32), new THREE.MeshBasicMaterial({ color: '#f0503c', transparent: true, opacity: .85 })); ring.rotation.x = -Math.PI / 2; ring.position.y = .02; ring.visible = false; scene.add(ring);
  // 皮球：Rapier 動態剛體
  const balls = ['#f0503c', '#2f93cc', '#ffc93c', '#46a35a'].map((c, i) => { const r = .24, a = []; for (let k = 0; k < 6; k++) a.push(part(new THREE.SphereGeometry(r, 5, 12, k * Math.PI / 3, Math.PI / 3), k % 2 ? '#fffaf0' : c)); const m = new THREE.Mesh(merge(a), smat); m.castShadow = true; scene.add(m); const hx = -1.5 + i * .95 + (Math.random() - .5) * .5, hz = 8.8 + Math.random() * .6; return { m, home: [hx, hz], b: phys.ball(hx, .6 + i * .1, hz, r) }; });

  // ---------- 特效：撒花、飛進購物車、導引箭頭、星星 ----------
  const N = 150, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(.1, .065), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), N), bits = Array.from({ length: N }, () => ({ l: 0 })), cc = ['#f0503c', '#ffc93c', '#2f93cc', '#46a35a', '#f08cae', '#fffaf0'].map(c => new THREE.Color(c)); let bi = 0; conf.frustumCulled = false; scene.add(conf);
  bits.forEach((_, i) => { conf.setColorAt(i, cc[i % 6]); conf.setMatrixAt(i, m4.makeScale(0, 0, 0)); });
  function burst(x, y, z, n = 40) { if (still) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = .8 + Math.random() * 2; bits[bi++ % N] = { l: 1.3 + Math.random() * .6, x, y, z, vx: Math.sin(a) * s, vz: Math.cos(a) * s, vy: 2.2 + Math.random() * 2.6, r: Math.random() * 6, w: 4 + Math.random() * 8 }; } }
  const flies = [];
  function fly(id) { const b = bays.find(b => b.id === id); if (!b) return refreshCart(); const m = new THREE.Mesh(productGeo[P[id].i], pmat); scene.add(m); flies.push({ m, t: 0, x: b.cx, y: 1, z: b.cz + .5 }); }
  const arrow = new THREE.Mesh(merge([part(new THREE.ConeGeometry(.23, .36, 4), '#f0503c', { p: [0, 0, 0], r: [Math.PI, 0, 0] }), part(box(.15, .24, .15, .03), '#f0503c', { p: [0, .28, 0] })]), smat); arrow.visible = false; scene.add(arrow);
  const chev = new THREE.InstancedMesh((() => { const s = new THREE.Shape(); s.moveTo(-.24, -.08); s.lineTo(0, .26); s.lineTo(.24, -.08); s.lineTo(.24, -.3); s.lineTo(0, .04); s.lineTo(-.24, -.3); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI); return g; })(), new THREE.MeshBasicMaterial({ color: '#f0503c', transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide }), 18); chev.frustumCulled = false; chev.count = 0; scene.add(chev);
  let guide = null, gt = 0; const up = new THREE.Vector3(0, 1, 0);
  const STARS = [[-10.7, -7.2], [10.7, -7.2], [0, -7.2], [-10.7, -2.4], [10.700, -2.4], [0, -2.6], [-10.6, 3], [10.6, 3], [3.2, 9.6], [-7.5, 3.4], [8, 2.6]], starGeo = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .11 : .24, a = i * Math.PI / 5; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } const g = new THREE.ExtrudeGeometry(s, { depth: .06, bevelSize: .025, bevelThickness: .025, bevelSegments: 2 }); g.translate(0, 0, -.03); return g; })(), stars = [0, 1, 2].map(() => { const m = new THREE.Mesh(starGeo, new THREE.MeshStandardMaterial({ color: '#ffc93c', emissive: '#d98a00', emissiveIntensity: .45, roughness: .35 })); m.castShadow = true; scene.add(m); return m; });
  const starAt = i => STARS[S.starP?.[i] ?? (S.day * 5 + i * 4) % STARS.length];
  const bubble0 = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTex(128, 144, x => { x.fillStyle = '#ffc93c'; x.beginPath(); x.arc(64, 60, 54, 0, 7); x.fill(); x.beginPath(); x.moveTo(44, 104); x.lineTo(64, 140); x.lineTo(84, 104); x.fill(); x.fillStyle = '#4a3200'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 88px ${FONT}`; x.fillText('?', 64, 64); }) })); bubble0.scale.set(.5, .56, 1); bubble0.visible = false;
  const NAMES = ['小宇', '小晴', '阿哲', '米米', '安安', '樂樂', '小恩', '阿凱', '婷婷', '宥宥', '子晴', '大軒'].sort(() => Math.random() - .5), bubbles = Array.from({ length: 6 }, () => { const m = bubble0.clone(); scene.add(m); return m; });
  function bubbleTick(on, T) { npcs.forEach((n, i) => { const m = bubbles[i]; m.visible = on && (n.job || n.quest) && n.st !== 'away' && S.role !== 'cashier'; if (!m.visible) return; m.position.set(n.b.x, (n.tall ? 2.35 : 1.98) + Math.sin(T * 3 + i) * .05, n.b.z); if (m.position.distanceTo(cam.position) < 2.8) m.visible = false; });
    let h = null, d = 3; if (on && S.role !== 'cashier' && !cb.blocked?.()) for (const n of npcs) if (n.st !== 'away' && !n.quest) { const k = Math.hypot(n.b.x - pl.body.x, n.b.z - pl.body.z); if (k < d) { d = k; h = n; } }
    if (h) { v1.set(h.b.x, h.tall ? 2.15 : 1.72, h.b.z).project(cam); cb.hail?.(v1.z < 1 && Math.abs(v1.x) < .95 && Math.abs(v1.y) < .95 ? h : null, (v1.x + 1) / 2 * canvas.clientWidth, (1 - v1.y) / 2 * canvas.clientHeight); } else cb.hail?.(null); }
  function fxTick(dt) {
    const T = performance.now() * .001; let any = false;
    bits.forEach((b, i) => { if (b.l <= 0) return; any = true; b.l -= dt; b.vy -= 5.5 * dt; b.vx *= .985; b.vz *= .985; b.x += b.vx * dt; b.y = Math.max(.03, b.y + b.vy * dt); b.z += b.vz * dt; b.r += b.w * dt; e.set(b.r, b.r * .7, 0); const k = Math.min(1, b.l * 2.5); conf.setMatrixAt(i, m4.compose(v1.set(b.x, b.y, b.z), q.setFromEuler(e), cp.set(k, k, k))); }); if (any) conf.instanceMatrix.needsUpdate = true;
    for (let i = flies.length; i--;) { const f = flies[i]; f.t += dt * 2.4; const t = Math.min(1, f.t), c = cart.g.position; f.m.position.set(f.x + (c.x - f.x) * t, f.y + (.55 - f.y) * t + Math.sin(t * Math.PI) * .9, f.z + (c.z - f.z) * t); f.m.rotation.y = t * 6; f.m.scale.setScalar(1.15 - t * .4); if (t >= 1) { scene.remove(f.m); flies.splice(i, 1); refreshCart(); } }
    const on = c.mode === 'play' && S.started; arrow.visible = chev.visible = !!(on && guide && S.set.guide) && Math.hypot(pl.body.x - guide.x, pl.body.z - guide.z) > .9;
    if (arrow.visible) { arrow.position.set(guide.x, 2.05 + Math.sin(T * 4) * .1, guide.az); arrow.rotation.y = T * 1.5; if ((gt -= dt) <= 0) { gt = .25; const pts = [[pl.body.x, pl.body.z], ...route(pl.body.x, pl.body.z, guide.x, guide.z)]; let n = 0, carry = 1.5; for (let i = 1; i < pts.length && n < 18; i++) { const [x0, z0] = pts[i - 1], [x1, z1] = pts[i], d = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0); for (; carry < d && n < 18; carry += .95) chev.setMatrixAt(n++, m4.compose(v1.set(x0 + (x1 - x0) * carry / d, .02, z0 + (z1 - z0) * carry / d), q.setFromAxisAngle(up, a), one)); carry -= d; } chev.count = n; chev.instanceMatrix.needsUpdate = true; } chev.material.opacity = .7 + Math.sin(T * 5) * .2; }
    stars.forEach((m, i) => { m.visible = on && !S.stars[i]; if (!m.visible) return; const [x, z] = starAt(i); m.position.set(x, .75 + Math.sin(T * 2.5 + i) * .08, z); m.rotation.y = T * 1.8; if (Math.hypot(pl.body.x - x, pl.body.z - z) < .85 || Math.hypot(cart.body.x - x, cart.body.z - z) < .6) { burst(x, .9, z, 24); cb.star?.(i); } });
    bubbleTick(on, T);
  }
  // ---------- 店貓與澆水壺 ----------
  // 店裡的動物：店貓、店狗會走來走去，蜥蜴每天躲在不同角落
  const CATHOME = [-2.65, 4.35], NOOKS = [[-11.5, -8.72, 1.9], [11.5, -8.72, -1.9], [-11.45, 10.35, 2.2], [11.45, 10.35, -2.2]], NOOKAT = ['店裡左後方的角落', '店裡右後方的角落', '廚房後面', '辦公桌後面'];
  const critter = (id, look, x, z) => { const m = makePet(look, smat); scene.add(m.g); return { id, m, g: m.g, h: 0, st: 'rest', t: 2 + Math.random() * 3, path: [], joy: 0, hop: 0, b: { x, z, r: .25, set(X, Z) { this.x = X; this.z = Z; } }, get x() { return this.b.x; }, get z() { return this.b.z; } }; };
  const cat = critter('cat', 'shopcat', ...CATHOME), dog = critter('dog', 'shopdog', 2.5, 3.6), tiny = ['lizard', 'hedgehog', 'squirrel', 'turtle', 'frog', 'hamster'].map(id => { const c = { id, tiny: true, joy: 0, h: 0, m: id === 'lizard' ? makeLizard() : makeTiny(id, smat), b: { x: 0, z: 0, r: .2 }, get x() { return this.b.x; }, get z() { return this.b.z; } }; c.g = c.m.g; c.g.visible = false; scene.add(c.g); return c; });
  const critters = [cat, dog], wand = new THREE.Mesh(merge([part(cyl(.012, .012, .8, 6), '#c98d4e', { p: [0, .4, 0] }), part(sph(.05, 9, 7), '#f08cae', { p: [0, .84, 0], s: [1, 1.6, 1] }), part(sph(.038, 8, 6), '#ffc93c', { p: [.05, .8, 0], s: [1, 1.7, 1] }), part(sph(.038, 8, 6), '#2f93cc', { p: [-.05, .8, 0], s: [1, 1.7, 1] })]), smat), toyBall = new THREE.Mesh(part(sph(.085, 14, 10), '#46a35a'), smat); wand.visible = toyBall.visible = false; toyBall.castShadow = true; scene.add(wand, toyBall);
  const can = new THREE.Mesh(merge([part(cyl(.1, .12, .2, 14), '#2f93cc', { p: [0, 0, 0] }), part(cyl(.022, .03, .26, 8), '#2f93cc', { p: [0, .06, .19], r: [.9, 0, 0] }), part(cyl(.05, .03, .04, 10), '#ffc93c', { p: [0, .15, .3], r: [.9, 0, 0] }), part(new THREE.TorusGeometry(.085, .015, 7, 16, 3.6), '#ffc93c', { p: [0, .05, -.12], r: [0, Math.PI / 2, 1.2] })]), smat); can.visible = false; scene.add(can);
  let water = null, kicks = 0; const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(.022, 6, 5), new THREE.MeshBasicMaterial({ color: '#5ab8ec' }), 24); drops.frustumCulled = false; drops.visible = false; scene.add(drops);
  // 店貓的領結與軟墊
  let clock = 0;
  { const bow = new THREE.Mesh(merge([...[-1, 1].map(s => part(sph(.05, 9, 7), '#e2442f', { p: [s * .05, .285, .235], s: [1.05, .75, .5] })), part(sph(.024, 7, 6), '#ffc93c', { p: [0, .285, .25] })]), smat), bed = new THREE.Mesh(merge([part(cyl(.42, .45, .07, 26), '#8f62c9', { p: [0, .035, 0] }), part(new THREE.TorusGeometry(.4, .06, 9, 28), '#c4a5e8', { p: [0, .08, 0], r: [Math.PI / 2, 0, 0] })]), smat); bed.position.set(CATHOME[0], 0, CATHOME[1]); bed.receiveShadow = bow.castShadow = true; cat.m.body.add(bow); scene.add(bed); Object.assign(cat, { bow, bed }); }
  // ---------- 寵物：跟著主角走，會繞開人和貨架 ----------
  const pet = { m: null, b: { x: 0, z: 0, r: .24, set(x, z) { this.x = x; this.z = z; } }, h: 0, path: null, re: 0 };
  function setPet() { const id = S.avatar.pet || ''; if ((pet.m?.id || '') === id) return; if (pet.m) { scene.remove(pet.m.g); pet.m.dispose(); pet.m = null; } if (!id) return; pet.m = makePet(id, smat); scene.add(pet.m.g); petHome(); pet.m.joy(); }
  function petHome() { pet.b.set(pl.body.x + Math.cos(pl.h) * .95, pl.body.z - Math.sin(pl.h) * .95 + .35); pet.path = null; }
  function petTick(dt) {
    if (!pet.m) return; const b = pet.b, side = Math.cos(c.cy) * .95, gx = pl.body.x + side - Math.sin(pl.h) * .35, gz = pl.body.z - Math.sin(c.cy) * .95 - Math.cos(pl.h) * .35, D = Math.hypot(gx - b.x, gz - b.z); let v = 0; pet.re -= dt;
    if (region(b.z) !== region(pl.body.z) || D > 4) { if (!pet.path?.length || pet.re <= 0) { pet.path = route(b.x, b.z, gx, gz); pet.re = 1.2; } } else pet.path = null;
    const [tx, tz] = pet.path?.[0] || [gx, gz], dx = tx - b.x, dz = tz - b.z, d = Math.hypot(dx, dz), ox = b.x, oz = b.z; if (pet.path?.length && d < .5) pet.path.shift();
    if (d > (pet.path?.length ? .2 : pet.go ? .18 : .6)) { pet.go = true; const sp = Math.min(5, 1.2 + D * 1.7), [ux, uz] = steer(b.x, b.z, .24, dx / d, dz / d, people(pet), 1.1), s = Math.min(d, sp * dt); b.set(b.x + ux * s, b.z + uz * s); } else pet.go = false;
    settle(pet); v = Math.hypot(b.x - ox, b.z - oz) / dt; if (v > .25) pet.h = lerpA(pet.h, Math.atan2(b.x - ox, b.z - oz), Math.min(1, dt * 9)); else if (!pet.go) pet.h = lerpA(pet.h, Math.atan2(pl.body.x - b.x, pl.body.z - b.z), Math.min(1, dt * 3)); pet.m.g.visible = c.mode !== 'cash'; pet.m.g.position.set(b.x, 0, b.z); pet.m.g.rotation.y = pet.h; pet.m.update(dt, Math.min(v, 4));
  }
  const rand = (a, b) => a + Math.random() * (b - a), HEART = new THREE.SpriteMaterial({ map: textTex(96, 96, x => { x.translate(48, 52); x.beginPath(); x.moveTo(0, 34); x.bezierCurveTo(-58, -4, -34, -46, 0, -18); x.bezierCurveTo(34, -46, 58, -4, 0, 34); x.fillStyle = '#f0506e'; x.fill(); x.lineWidth = 6; x.strokeStyle = '#fffaf0'; x.stroke(); }), depthTest: false }), hearts = Array.from({ length: 14 }, () => { const m = new THREE.Sprite(HEART); m.visible = false; m.renderOrder = 5; scene.add(m); return { m, l: 0 }; });
  function love(x, y, z, n = 7) { let k = 0; for (const h of hearts) if (h.l <= 0 && k < n) { h.l = 1.6; h.d = k++ * .12; h.x = x + rand(-.3, .3); h.y = y; h.z = z + rand(-.1, .15); h.s = rand(.2, .34); } }
  const near = c => Math.hypot(pl.body.x - c.x, pl.body.z - c.z);
  /** 店貓、店狗：散步、坐下休息；主角靠近時停下來等人摸 */
  let nookKey = '';
  /** 每天四個角落各躲一隻小動物，種類與位置都隨機 */
  function nookTick(dt) {
    if (!Array.isArray(S.nook) || S.nook.length !== 4) { const a = tiny.map(c => c.id); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } S.nook = a.slice(0, 4); }
    const key = S.nook.join(); if (key !== nookKey) { nookKey = key; critters.length = 2; for (const c of tiny) { const i = S.nook.indexOf(c.id); c.g.visible = i >= 0; if (i < 0) continue; const [x, z, h] = NOOKS[i]; c.b.x = x; c.b.z = z; c.h = c.h0 = h; c.g.position.x = x; c.g.position.z = z; critters.push(c); } }
    for (let i = 2; i < critters.length; i++) { const c = critters[i], close = near(c) < 2.2; c.h = lerpA(c.h, close ? Math.atan2(pl.body.x - c.x, pl.body.z - c.z) : c.h0, Math.min(1, dt * 5)); c.g.rotation.y = c.h; c.m.update(dt, close); }
  }
  function critterTick(c, dt) {
    const b = c.b, D = near(c), ox = b.x, oz = b.z; let sp = 0, sit = false, face = null; c.joy = Math.max(0, c.joy - dt);
    if (c.play) { const p = c.play; p.t += dt;
      if (p.kind === 'wand') { // 逗貓棒：羽毛左右晃，橘子跟著撲
        const a = p.a + Math.sin(p.t * 2.6) * 1.1; wand.visible = true; wand.position.set(pl.body.x + Math.sin(p.a) * .32, .68, pl.body.z + Math.cos(p.a) * .32); wand.scale.setScalar(1.25); wand.rotation.set(0, 0, 0); wand.rotateY(a); wand.rotateX(1 + Math.sin(p.t * 5.2) * .35); const tx = p.x + Math.sin(a) * .3, tz = p.z + Math.cos(a) * .3; face = [tx + Math.sin(p.t * 2.6) * .5, tz - .3]; b.set(b.x + (tx - b.x) * Math.min(1, dt * 5), b.z + (tz - b.z) * Math.min(1, dt * 5)); c.hop = Math.max(0, Math.sin(p.t * 5.2)) * .32;
        if (p.t > 3.4) { wand.visible = false; c.hop = 0; c.play = null; c.t = 4; c.st = 'rest'; love(b.x, .75, b.z); c.m.joy(1.2); cb.played?.(c.id); }
      } else { // 丟球：球飛出去，麻糬追上去叼回來
        if (p.st === 0) { const k = Math.min(1, p.t / .7); toyBall.position.set(p.fx + (p.tx - p.fx) * k, .5 + Math.sin(k * Math.PI) * .9 - k * .415, p.fz + (p.tz - p.fz) * k); if (k >= 1) p.st = 1; }
        const [gx, gz] = p.st < 2 ? [p.tx, p.tz] : [pl.body.x, pl.body.z], dx = gx - b.x, dz = gz - b.z, d = Math.hypot(dx, dz); if (d > .1 && p.t > .25) { const [ux, uz] = steer(b.x, b.z, .25, dx / d, dz / d, people(c), Math.min(1, d)), k = Math.min(d, 3.6 * dt); b.set(b.x + ux * k, b.z + uz * k); }
        if (p.st === 1 && (d < .4 || p.t > 6)) p.st = 2; if (p.st === 2) { toyBall.position.set(b.x + Math.sin(c.h) * .36, .34, b.z + Math.cos(c.h) * .36); if (d < 1.2 || p.t > 11) { toyBall.visible = false; c.play = null; c.t = 5; c.st = 'rest'; love(b.x, .75, b.z); c.m.joy(1.6); cb.played?.(c.id); } }
      }
    } else if (c.joy > 0 || (pl.goalPet?.id === c.id && Date.now() < pl.goalPet.until && D < 2.6) || (D < (pl.push ? 2.2 : 1.8) && pl.sp < .4 && (c.bored = (c.bored || 0) + dt) < 3.5)) { sit = c.joy <= 0; face = [pl.body.x, pl.body.z]; c.path = []; c.t = Math.max(c.t, 1.2); c.st = 'rest'; if (c.joy > 0 && c.meet) { const dx = c.meet[0] - b.x, dz = c.meet[1] - b.z, d = Math.hypot(dx, dz); if (d > .05) { const k = Math.min(d, 4 * dt); b.set(b.x + dx / d * k, b.z + dz / d * k); } } } // 被摸的時候會蹭過來
    else if (c.st === 'rest') { if (D > 3) c.bored = 0; sit = true; if ((c.t -= dt) <= 0) { const home = c === cat && Math.random() < .1, [x, z] = home ? CATHOME : [rand(-10.4, 10.4), pick([rand(1.6, 4.9), rand(1.6, 4.9), rand(-3.2, -2.3), rand(-7.2, -6.6)])]; c.path = route(b.x, b.z, Math.max(-10.5, Math.min(10.5, x)), Math.max(-7.2, Math.min(5, z))); c.st = 'walk'; c.jam = 0; c.home = home; } }
    else { const [tx, tz] = c.path[0] || [b.x, b.z], dx = tx - b.x, dz = tz - b.z, d = Math.hypot(dx, dz); c.jam += dt; if (d < .35 || !c.path.length || c.jam > 25) { c.path.shift(); if (!c.path.length || c.jam > 25) { c.path = []; c.st = 'rest'; c.t = c.home ? rand(6, 9) : rand(1, 4); c.bored = 0; } } else { sp = c === dog ? 1.5 : 1.15; const [ux, uz] = steer(b.x, b.z, .25, dx / d, dz / d, people(c), 1.1), k = Math.min(d, sp * dt); b.set(b.x + ux * k, b.z + uz * k); } }
    settle(c); const mx = b.x - ox, mz = b.z - oz, v = Math.hypot(mx, mz) / dt; if (face) c.h = lerpA(c.h, Math.atan2(face[0] - b.x, face[1] - b.z), Math.min(1, dt * 7)); else if (v > .2) c.h = lerpA(c.h, Math.atan2(mx, mz), Math.min(1, dt * 7));
    const onBed = c === cat && S.deco.cat_bed && Math.hypot(b.x - CATHOME[0], b.z - CATHOME[1]) < .4; c.g.position.set(b.x, (onBed ? .07 : 0) + c.hop, b.z); c.g.rotation.y = c.h; c.m.update(dt, Math.min(v, 3.6), sit);
  }
  const peelGeo = merge([...[0, 1, 2, 3].map(i => { const a = i * 1.571 + .4; return part(sph(.12, 10, 7), i % 2 ? '#ffd735' : '#ffe15c', { p: [Math.sin(a) * .12, .03, Math.cos(a) * .12], s: [.5, .22, 1.25], r: [.12, a, 0] }); }), part(cyl(.022, .035, .09, 7), '#8a6a1e', { p: [0, .08, 0], r: [.2, 0, .25] })]), peels = [0, 1].map(i => { const m = new THREE.Mesh(peelGeo, smat); m.castShadow = true; m.visible = false; scene.add(m); return { m, x: 0, z: 0, on: false, t: 12 + i * 22 + Math.random() * 12 }; });
  function slip(who) { const me = who === pl; (me ? pl.ch : who.ch).slip(); if (me) { pl.slip = 1.7; pl.look = null; cb.slip?.(); } else { who.wait = 1.7; who.fell = 1; } }
  function peelTick(dt) {
    for (const p of peels) {
      if (!p.on) { if ((p.t -= dt) <= 0 && S.started && c.mode === 'play') { for (let i = 0; i < 20 && !p.on; i++) { const x = rand(-10.4, 10.4), z = pick([rand(1.4, 4.4), rand(-3.5, -2), rand(-7.6, -6.2), rand(-7.6, 4)]); if (Math.hypot(x - pl.body.x, z - pl.body.z) < 3 || rects.some(([X, Z, w, h]) => Math.abs(x - X) < w + .3 && Math.abs(z - Z) < h + .3) || bays.some(b => Math.hypot(b.x - x, b.z - z) < .8)) continue; p.on = true; p.x = x; p.z = z; p.m.position.set(x, .01, z); p.m.rotation.y = rand(0, 6); } if (!p.on) p.t = 3; } }
      else { let hit = null; if (!(pl.slip > 0) && pl.sp > .5 && Math.hypot(pl.body.x - p.x, pl.body.z - p.z) < .4) hit = pl; else hit = npcs.find(n => n.st !== 'away' && !(n.wait > 0) && Math.hypot(n.b.x - p.x, n.b.z - p.z) < .36); if (hit) { slip(hit); burst(p.x, .8, p.z, 16); gone(p); } }
      p.m.visible = p.on && c.mode !== 'title';
    }
  }
  // 髒污：隨機種類、隨機地點、隨機時間出現
  const messGeo = {}, messes = [0, 1, 2, 3, 4, 5].map(i => { const m = new THREE.Mesh(new THREE.BufferGeometry(), smat); m.receiveShadow = true; m.visible = false; scene.add(m); return { m, on: false, x: 0, z: 0, k: '', t: 18 + i * 25 + Math.random() * 30 }; }), mop = new THREE.Mesh(mopGeo(), smat); mop.visible = false; mop.castShadow = true; scene.add(mop); let sweep = null;
  function dirty(p) { for (let i = 0; i < 40; i++) { const x = rand(-10.2, 10.2), z = pick([rand(1.4, 4.4), rand(-3.5, -2), rand(-7.6, -6.2), rand(1.4, 4.4)]); if (Math.hypot(x - pl.body.x, z - pl.body.z) < 1.6 || rects.some(([X, Z, w, h]) => Math.abs(x - X) < w + .4 && Math.abs(z - Z) < h + .4) || bays.some(b => Math.hypot(b.x - x, b.z - z) < .7) || messes.some(o => o.on && Math.hypot(o.x - x, o.z - z) < 2)) continue; p.on = true; p.k = pick(Object.keys(MESS)); p.x = x; p.z = z; p.m.geometry = messGeo[p.k] ||= makeMess(p.k); p.m.position.set(x, .006, z); p.m.rotation.y = rand(0, 6); return true; } return false; }
  function messTick(dt) {
    for (const p of messes) { if (!p.on && S.started && c.mode === 'play' && !S.shift && (p.t -= dt) <= 0 && messes.filter(o => o.on).length < 3 && !dirty(p)) p.t = 4; p.m.visible = p.on && c.mode !== 'title'; if (sweep?.p !== p) p.m.scale.setScalar(1.15); }
    if (!sweep) return; sweep.t += dt; const { p } = sweep, a = Math.atan2(p.x - pl.body.x, p.z - pl.body.z), w = Math.sin(sweep.t * 9) * .2; mop.visible = true; mop.position.set(p.x - Math.sin(a) * .12 + Math.cos(a) * w, 0, p.z - Math.cos(a) * .12 - Math.sin(a) * w); mop.rotation.set(0, a, 0); mop.rotateX(-.42); mop.rotateZ(-w * .8); p.m.scale.setScalar(Math.max(.02, 1.15 - sweep.t * .62)); if (sweep.t > 1.7) { mop.visible = false; p.on = false; p.t = 30 + Math.random() * 60; burst(p.x, .4, p.z, 16); sweep = null; cb.swept?.(MESS[p.k]); }
  }
  const gone = p => { p.on = false; p.t = 22 + Math.random() * 35; };
  const camNow = () => c.cy;
  /** 主角和動物互動：先面向牠再伸手摸，牠會開心回應 */
  function petCritter(id, act) {
    const c = critters.find(c => c.id === id); if (!c || c.play || near(c) > 3) return false; pl.path = null; ring.visible = false; let a = Math.atan2(c.x - pl.body.x, c.z - pl.body.z); const free = (t, r, m) => { const x = pl.body.x + Math.sin(t) * r, z = pl.body.z + Math.cos(t) * r; return !rects.some(([X, Z, w, h]) => Math.abs(x - X) < w + m && Math.abs(z - Z) < h + m); };
    if (!c.tiny && act !== 'ball') { // 貓狗繞到主角左右側，鏡頭才看得到
      const side = camNow() + Math.PI / 2, s = Math.sign(Math.sin(a) * Math.sin(side) + Math.cos(a) * Math.cos(side)) || 1, L = side - .3, M = side + Math.PI + .3, first = s > 0 ? L : M, other = s > 0 ? M : L, dist = act === 'wand' ? 1.2 : .84; a = free(first, dist, .28) ? first : free(other, dist, .28) ? other : a; c.meet = [pl.body.x + Math.sin(a) * dist, pl.body.z + Math.cos(a) * dist];
    } else c.meet = null;
    if (!pl.push) pl.h = pl.faceTo = a; pl.look = { a, t: act === 'wand' ? 3.6 : 2.1 }; pl.goalPet = { id, until: Date.now() + 9000 }; if (pl.push) pl.look.park = a + ((c.tiny ? [3.1, 2.6, -2.6, 2.1, -2.1] : [2.6, -2.6, 1.8, -1.8]).find(t => free(a + t, .97, .42)) ?? (c.tiny ? 3.1 : 1.8));
    if (act === 'wand') { c.play = { kind: 'wand', t: 0, a, x: pl.body.x + Math.sin(a) * 1.2, z: pl.body.z + Math.cos(a) * 1.2 }; pl.ch.pat(1.7); return true; }
    if (act === 'ball') { let best = null; for (let i = 0; i < 24 && !best; i++) { const t = a + rand(-1.5, 1.5) * (i / 6 + .3), d = rand(2.6, 4.6), x = pl.body.x + Math.sin(t) * d, z = pl.body.z + Math.cos(t) * d; if (Math.abs(x) < 10.8 && z > -8 && z < 5.4 && region(z) === region(pl.body.z) && !rects.some(([X, Z, w, h]) => Math.abs(x - X) < w + .4 && Math.abs(z - Z) < h + .4)) best = [x, z]; } best ||= [pl.body.x + (pl.body.x > 0 ? -2 : 2), pl.body.z]; toyBall.visible = true; c.play = { kind: 'ball', st: 0, t: 0, fx: pl.body.x, fz: pl.body.z, tx: best[0], tz: best[1] }; pl.ch.kick(); return true; }
    c.joy = 2.2; c.m.joy(c.tiny ? 3 : 2); pl.ch.pat(); love(c.x, c.tiny ? .4 : .7, c.z, c.tiny ? 6 : 8); return true;
  }
  function toysTick(dt) {
    clock += dt; for (const h of hearts) { if (h.l <= 0) continue; if (h.d > 0) { h.d -= dt; continue; } h.l -= dt; h.y += dt * .62; h.m.visible = h.l > 0; h.m.position.set(h.x + Math.sin(h.l * 5) * .06, h.y, h.z); h.m.scale.setScalar(h.s * Math.min(1, h.l * 3)); }
    critterTick(cat, dt); critterTick(dog, dt); nookTick(dt);
    cat.bow.visible = !!S.deco.cat_bow; cat.bed.visible = !!S.deco.cat_bed;
    for (const u of anim) { u.fish?.forEach((f, i) => { const t = clock * (.5 + i * .13) + i * 2; f.position.x = Math.sin(t) * .52; f.position.y = .84 + (i % 3) * .12 + Math.sin(t * 2.3) * .025; f.rotation.y = Math.cos(t) > 0 ? 0 : Math.PI; }); if (u.blink && !still) u.blink.forEach((m, i) => m.visible = Math.floor(clock * 1.2) % 3 !== i); if (u.hands) { u.hands[0].rotation.z = -S.clock / 720 * Math.PI * 2; u.hands[1].rotation.z = -(S.clock % 60) / 60 * Math.PI * 2; } }
    for (const p of plants) { const sd = seedOf(p.id), lv = Math.min(4, S.grow?.[p.id] || 0), key = sd.k + sd.c + lv; if (p.key !== key) { if (p.key) p.k = p.s * .72; p.key = key; p.m.geometry.dispose(); p.m.geometry = plantGeo(sd.k, lv, sd.c); } p.k += (p.s - p.k) * Math.min(1, dt * 4); p.m.scale.setScalar(p.k); p.m.rotation.z = water?.p === p ? Math.sin(clock * 9) * .035 : 0; }
    if (water) { water.t += dt; const { p } = water, a = Math.atan2(p.x - pl.body.x, p.z - pl.body.z), T = Math.min(1, water.t * 3); can.visible = drops.visible = true; can.position.set(p.x - Math.sin(a) * .5, 1.38, p.z - Math.cos(a) * .5); can.rotation.set(0, a, 0); can.rotateX(.75 * T); for (let i = 0; i < 24; i++) { const f = (water.t * 1.7 + i / 24) % 1; drops.setMatrixAt(i, m4.compose(v1.set(p.x - Math.sin(a) * (.2 - f * .16) + Math.sin(i * 2.4) * .07, 1.42 - f * f * .75, p.z - Math.cos(a) * (.2 - f * .16) + Math.cos(i * 2.4) * .07), q.identity(), cp.setScalar(water.t < .3 ? 0 : 1))); } drops.instanceMatrix.needsUpdate = true; if (water.t > 1.9) { can.visible = drops.visible = false; burst(p.x, 1.4, p.z, 22); water = null; cb.watered?.(p.x + ',' + p.z); } }
    for (const o of balls) { const p = o.m.position; if (!o.in && p.x > GOAL.x + .12 && p.x < GOAL.x + .85 && Math.abs(p.z - GOAL.z) < .85 && p.y < 1.15) { o.in = 1.6; burst(GOAL.x, 1.3, GOAL.z, 70); cb.goal?.(); } else if (o.in && (o.in -= dt) <= 0) { o.in = 0; o.b.reset(o.home[0], .6, o.home[1]); } }
  }
  const nearBall = r => { let m = null, d = r; for (const o of balls) if (!o.in) { const k = Math.hypot(o.m.position.x - pl.body.x, o.m.position.z - pl.body.z); if (k < d) { d = k; m = o; } } return m; };
  function kick() { const o = nearBall(2.1); if (!o) return false; let a = Math.atan2(o.m.position.x - pl.body.x, o.m.position.z - pl.body.z); const g = Math.atan2(GOAL.x + .3 - o.m.position.x, GOAL.z - o.m.position.z), d = lerpA(0, g - a, 1); if (o.m.position.x < GOAL.x && Math.abs(d) < 1.05) a += d * .92; pl.h = a; pl.faceTo = a; pl.ch.kick(); const v = 6.4 + Math.random() * 1.4; setTimeout(() => o.b.kick(Math.sin(a) * v, 1.5 + Math.random() * .7, Math.cos(a) * v), 130); return ++kicks; }
  // ---------- 玩家與購物車 ----------
  booted = true;
  const pl = { body: phys.player(0, 4), ch: null, h: Math.PI, sp: 0, path: null, push: true, stuck: 0 };
  scene.add(pl.root = new THREE.Group());
  function dress() { pl.ch?.dispose(); pl.root.clear(); pl.ch = makeCharacter(S.avatar, { staff: S.role !== 'customer' && !S.avatar.hat }); pl.root.add(pl.ch.g); if (pl.ready) { setPet(); paintCart(); } }
  dress();
  const cart = { body: phys.cart(0, 3.05), g: new THREE.Group(), items: new THREE.Group() }; { const m = cart.m = new THREE.Mesh(cartGeo(), smat); m.castShadow = m.receiveShadow = true; cart.g.add(m, cart.items); scene.add(cart.g); }
  function paintCart() { const c = REWARDS.find(r => r.id === S.cartc)?.c || '#f0503c'; if (cart.col === c) return; cart.col = c; cart.m.geometry.dispose(); cart.m.geometry = cartGeo(c); }
  function refreshCart() { cart.items.clear(); let k = 0; for (const [id, n] of Object.entries(S.cart)) for (let i = 0; i < n && k < 18; i++, k++) { const m = new THREE.Mesh(productGeo[P[id].i], pmat); m.position.set(-.17 + (k % 3) * .17, .44 + Math.floor(k / 9) * .2, -.24 + Math.floor(k % 9 / 3) * .24); m.scale.setScalar(.72); m.rotation.y = (k * 2.1) % 1 - .5; cart.items.add(m); } }
  const belt = new THREE.Group(); scene.add(belt);
  function setBelt(ls) { belt.clear(); let k = 0; for (const [li, l] of (ls || []).entries()) for (let i = 0; i < l.n && k < 12; i++, k++) { const m = new THREE.Mesh(productGeo[P[l.id].i], pmat); m.position.set(COUNTER[1].x - 1.38 + (k % 6) * .29, .965, COUNTER[1].z - .14 + Math.floor(k / 6) * .29); m.scale.setScalar(.78); m.rotation.y = Math.PI; m.userData.line = li; belt.add(m); } }

  // ---------- 路徑 ----------
  const region = z => z < -5 ? 0 : z < -.6 ? 1 : z < 7.05 ? 2 : 3, mid = [-7, -2.7, 2.2, 8.1];
  function route(x, z, tx, tz) { const a = region(z), b = region(tz); if (a === b) return [[tx, tz]]; const cs = Math.max(a, b) === 3 ? [0] : [0, -10.6, 10.6], c = cs.reduce((m, c) => Math.abs(x - c) + Math.abs(tx - c) < Math.abs(x - m) + Math.abs(tx - m) ? c : m); return [[x, mid[a]], [c, mid[a]], [c, mid[b]], [tx, mid[b]], [tx, tz]]; }

  // ---------- NPC 顧客與排隊 ----------
  const HOOD = id => id && id in HATS;
  const npcs = [], queue = [], QS = i => ({ x: COUNTER[1].x - .3 - i * 1.25, z: 5.25 });
  const LK = [], sh = [0, 1, 2, 3].map(() => Math.floor(Math.random() * 60)), look = i => LK[i] ||= ({ gender: 'x', hair: Object.keys(HAIR)[(i * 3 + 1 + sh[0]) % 7], hairc: HAIRC[(i * 2 + sh[1]) % 6], skin: SKIN[(i * 2 + sh[1]) % 5], outfit: Object.keys(OUTFITS)[(i * 2 + sh[2]) % 5], cloth: CLOTHC[(i * 3 + sh[2]) % 7], glasses: (i + sh[0]) % 5 === 3, hat: (i + sh[1]) % 2 ? '' : Object.keys(HATS)[(i * 5 + sh[3]) % 14] || ''});
  const basket = () => { const L = S.level, out = [], n = L === 1 ? 2 : L === 2 ? 3 : 4; let sum = 0, guard = 0; while (out.length < n && guard++ < 80) { const p = pick(PRODUCTS), c = L === 1 ? 1 : int(1, L); if (out.some(o => o.id === p.id) || (L === 1 && sum + salePrice(p.id) > 95) || sum + salePrice(p.id) * c > 940) continue; out.push({ id: p.id, n: c }); sum += salePrice(p.id) * c; } return out; };
  for (let i = 0; i < (small ? 5 : 6); i++) { const ch = makeCharacter(look(i)); scene.add(ch.g); const b = pick(SLOTS), H = look(i).hat; npcs.push({ i, ch, name: NAMES[i], av: look(i), tall: ['banana', 'pineapple', 'dragonfruit', 'grape'].includes(H), job: Math.random() < .65, cool: 30 + Math.random() * 50, wait: 0, b: phys.npc(b[0] - 3 + i * 1.1, b[1] + 1.8, HOOD(look(i).hat) ? .5 : .38), h: 0, sp: 0, st: 'browse', t: Math.random() * 5, left: int(1, 3), path: [], hold: 0, items: basket() }); }
  const clerks = COUNTER.map((c, i) => { const body = phys.npc(c.x, c.z + 1.05), ch = makeCharacter({ ...look(i + 8), hair: ['bob', 'short'][i], outfit: 'tee', cloth: '#ffb52e', hat: '' }, { staff: true }); ch.g.position.set(c.x, 0, c.z + 1.05); ch.g.rotation.y = Math.PI; scene.add(ch.g); ch.body = body; return ch; });
  // ---------- 人與人的碰撞：大家都是實體，互相繞開，不會穿過去 ----------
  const myR = () => HOOD(S.avatar.hat) ? .5 : .36;
  function people(me, only) { const out = []; if (me !== pl) { out.push({ x: pl.body.x, z: pl.body.z, r: myR() }); if (pl.push) out.push({ x: cart.body.x, z: cart.body.z, r: .42 }); } for (const n of npcs) if (n !== me && n.st !== 'away') out.push({ x: n.b.x, z: n.b.z, r: n.b.r }); clerks.forEach((k, i) => { if (!(i === 1 && S.role === 'cashier')) out.push({ x: COUNTER[i].x, z: COUNTER[i].z + 1.05, r: .38 }); }); if (!only) for (const k of [cat, dog]) if (k !== me) out.push({ x: k.x, z: k.z, r: k.b.r }); return out; }
  /** 前方有人時往旁邊偏；正面相遇時雙方都靠右 */
  function steer(x, z, r, ux, uz, list, look, flip = 1) { let ax = 0, az = 0; const rx = -uz, rz = ux; for (const o of list) { const ox = o.x - x, oz = o.z - z, f = ox * ux + oz * uz, l = ox * rx + oz * rz, R = r + o.r + .1; if (f < -.1 || f > look || Math.abs(l) > R) continue; const side = (Math.abs(l) < .16 ? 1 : -Math.sign(l)) * flip, w = (1 - Math.max(0, f - r - o.r) / look) * 1.9; ax += rx * side * w; az += rz * side * w; } const vx = ux + ax, vz = uz + az, d = Math.hypot(vx, vz) || 1; return [vx / d, vz / d]; }
  /** 位置修正：不和任何人、貨架或牆重疊 */
  function settle(n) { const b = n.b; let { x, z } = b; const list = people(n); for (let k = 0; k < 4; k++) { for (const o of list) { let dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz); const m = b.r + o.r; if (d >= m) continue; if (d < 1e-3) { dx = 1; dz = 0; d = 1; } x = o.x + dx / d * m; z = o.z + dz / d * m; } for (const [bx, bz, hx, hz] of rects) { const px = Math.max(bx - hx, Math.min(x, bx + hx)), pz = Math.max(bz - hz, Math.min(z, bz + hz)), dx = x - px, dz = z - pz, d = Math.hypot(dx, dz), r = Math.min(b.r, .38); if (d >= r) continue; if (d > 1e-4) { x = px + dx / d * r; z = pz + dz / d * r; } else if (hx - Math.abs(x - bx) < hz - Math.abs(z - bz)) x = bx + Math.sign(x - bx || 1) * (hx + r); else z = bz + Math.sign(z - bz || 1) * (hz + r); } } b.set(x, z); }
  /** 主角（或推車）走過來時，客人先往有空間的一側讓開 */
  function yieldTo(n, dt) {
    if (pl.sp < .6 || n.st === 'away') { n.side = 0; return false; } const b = n.b, hx = pl.want?.[0] ?? Math.sin(pl.h), hz = pl.want?.[1] ?? Math.cos(pl.h), ox = b.x - pl.body.x, oz = b.z - pl.body.z, f = ox * hx + oz * hz, rx = -hz, rz = hx, l = ox * rx + oz * rz, need = b.r + (pl.push ? .62 : .5);
    if (f < -.1 || f > (pl.push ? 2.5 : 1.6) || Math.abs(l) > need) { n.side = 0; return false; }
    const free = s => { const x = b.x + rx * s * (need - s * l + .1), z = b.z + rz * s * (need - s * l + .1); return !rects.some(([X, Z, w, h]) => Math.abs(x - X) < w + .3 && Math.abs(z - Z) < h + .3); };
    if (!n.side) { const s = l < 0 ? -1 : 1; n.side = free(s) ? s : free(-s) ? -s : s; }
    b.set(b.x + rx * n.side * 2.4 * dt, b.z + rz * n.side * 2.4 * dt); settle(n); n.h = lerpA(n.h, Math.atan2(-ox, -oz), Math.min(1, dt * 5)); return true;
  }
  function npcTick(n, dt) {
    n.t -= dt; const b = n.b; if (n.st === 'away') n.wait = 0; else if (!n.job && !n.quest && (n.cool -= dt) < 0) { n.job = Math.random() < .55; n.cool = 25 + Math.random() * 50; } // 任務隨機發生
    if (n.wait > 0) { n.wait -= dt; settle(n); n.h = lerpA(n.h, Math.atan2(pl.body.x - b.x, pl.body.z - b.z), Math.min(1, dt * 6)); n.ch.g.position.set(b.x, 0, b.z); n.ch.g.rotation.y = n.h; n.ch.update(dt, 0, false); return; }
    if (yieldTo(n, dt)) { n.ch.g.position.set(b.x, 0, b.z); n.ch.g.rotation.y = n.h; n.ch.update(dt, 1.3, false); return; } if (n.st === 'ask') { settle(n); n.h = lerpA(n.h, Math.atan2(pl.body.x - b.x, pl.body.z - b.z), Math.min(1, dt * 4)); n.ch.g.position.set(b.x, 0, b.z); n.ch.g.rotation.y = n.h; n.ch.update(dt, 0, false); if (n.t <= 0 && !cb.blocked?.()) { n.st = 'browse'; n.t = 0; } return; }
    const fast = S.role === 'cashier' ? 1.9 : 1.15;
    if (n.st === 'away') { if (n.t > 0) return; if (people(n).some(o => Math.hypot(o.x, o.z - 10) < o.r + n.b.r + .5)) { n.t = .5; return; } n.b.solid(true); n.jam = 0; n.st = 'browse'; n.left = S.role === 'cashier' ? 1 : int(1, 3); n.items = basket(); b.set(int(-1, 1) * .5, 10); n.ch.g.visible = true; n.path = []; }
    if (n.st === 'browse' && !n.path.length && n.t <= 0) {
      if (n.left-- > 0) { const bay = pick(bays); n.path = route(b.x, b.z, bay.x + Math.random() * .3, bay.z + .1); n.face = Math.PI; n.t = 99; }
      else if (queue.length < 4) { queue.push(n); n.st = 'queue'; } else { n.left = 1; n.t = 1; }
    }
    if (n.st === 'queue') { const s = QS(queue.indexOf(n)); if (!n.goal || n.goal.x !== s.x) { n.goal = s; n.path = route(b.x, b.z, s.x, s.z); } n.face = queue[0] === n ? 0 : Math.PI / 2; n.ready = !n.path.length && queue[0] === n; if (n.ready && S.role !== 'cashier' && (n.pay = (n.pay || 0) + dt) > 6) serve(n); }
    if (n.st === 'leave' && !n.path.length) { n.st = 'away'; n.t = int(1, 5); n.ch.g.visible = false; b.set(0, 30 + n.i * 2); b.solid(false); return; }
    let v = 0;
    if (n.path.length) {
      const [tx, tz] = n.path[0], dx = tx - b.x, dz = tz - b.z, d = Math.hypot(dx, dz), last = n.path.length === 1, list = people(n), taken = list.some(o => Math.hypot(o.x - tx, o.z - tz) < o.r + b.r), near = n.st === 'queue' && last ? .12 : last ? taken ? 1.15 : .15 : taken ? 1.2 : .45;
      if (d < near) { n.path.shift(); n.jam = 0; if (!n.path.length && n.st === 'browse') n.t = S.role === 'cashier' ? 1 : 2 + Math.random() * 4; }
      else {
        const [ux, uz] = steer(b.x, b.z, b.r, dx / d, dz / d, n.st === 'queue' && last && d < 1 ? [] : list, Math.min(1.7, d + .3), n.flip || 1), s = Math.min(d, fast * dt), ox = b.x, oz = b.z; b.set(ox + ux * s, oz + uz * s); settle(n); const real = Math.hypot(b.x - ox, b.z - oz) / dt; v = Math.min(fast, real);
        if (real > .12) n.h = lerpA(n.h, Math.atan2(ux, uz), Math.min(1, dt * 8));
        n.slow = real < fast * .35 ? (n.slow || 0) + dt : 0; n.jam = (n.jam || 0) + dt; if (n.slow > 1.1) { n.flip = -(n.flip || 1); n.slow = 0; }
        if (n.jam > 14) { n.jam = 0; const [gx, gz] = n.path.at(-1); if (n.st === 'browse') { n.path = []; n.t = 0; } else n.path = route(b.x, b.z, gx, gz); }
      }
    } else { // 站著時，有人走近會讓開一點
      const ox = b.x, oz = b.z; settle(n); const m = Math.hypot(b.x - ox, b.z - oz) / dt; v = Math.min(1.2, m); if (n.st === 'queue' && n.goal && Math.hypot(b.x - n.goal.x, b.z - n.goal.z) > .3) n.path = [[n.goal.x, n.goal.z]]; if (n.face !== undefined) n.h = lerpA(n.h, n.face, Math.min(1, dt * 6)); }
    n.ch.g.position.set(b.x, 0, b.z); n.ch.g.rotation.y = n.h; n.ch.update(dt, v, false);
  }
  let askT = 9;
  function askTick(dt) { if (!S.started || c.mode !== 'play' || S.role === 'cashier' || S.helped >= 4 || npcs.some(n => n.st === 'ask')) return; if ((askT -= dt) > 0) return; const n = npcs.find(n => n.st === 'browse' && !n.path.length && n.t > .5); if (n) { n.st = 'ask'; n.t = 60; n.job = true; n.ch.wave(); askT = 35; } }
  function thank(n) { n.job = false; n.quest = false; n.cool = 40 + Math.random() * 60; n.wait = 1.6; if (n.st === 'ask') { n.st = 'browse'; n.left = 0; n.t = 1.2; } n.ch.wave(); n.ch.cheer(); burst(n.b.x, 1.5, n.b.z, 30); }
  function serve(n = queue[0]) { if (!n) return; queue.splice(queue.indexOf(n), 1); n.st = 'leave'; n.goal = null; n.pay = 0; n.ready = false; n.ch.wave(); n.path = [[n.b.x, 4.2], [0, 4.2], [0, 10.4]]; cb.queue?.(); }

  // ---------- 鏡頭與輸入 ----------
  const c = { yaw: 0, cy: 0, fwd: 0, pitch: .5, dist: 5.2, mode: 'title', t: 0, pos: new THREE.Vector3(9, 6, 13), look: new THREE.Vector3(0, 1, 0) }, keys = new Set(), joy = { x: 0, y: 0 };
  const typing = () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || cb.blocked?.();
  addEventListener('keydown', ev => { if (ev.ctrlKey || ev.metaKey || ev.altKey) return; const k = ev.key.toLowerCase(); if (typing()) return; if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k) || k === ' ' && document.activeElement?.tagName !== 'BUTTON' || k === 'e') ev.preventDefault(); keys.add(k); if (!ev.repeat) cb.key?.(k); });
  addEventListener('keyup', ev => keys.delete(ev.key.toLowerCase())); addEventListener('blur', () => keys.clear());
  const ptr = new Map(); let moved = 0, pinch = 0, js = null; // js：左下區塊的浮動搖桿
  canvas.addEventListener('webglcontextlost', ev => ev.preventDefault());
  canvas.addEventListener('pointerdown', ev => { if (ev.pointerType === 'touch' && c.mode === 'play' && !js && ev.clientX < innerWidth * .42 && ev.clientY > innerHeight * .5) { js = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, far: 0 }; canvas.setPointerCapture?.(ev.pointerId); return; } canvas.setPointerCapture?.(ev.pointerId); ptr.set(ev.pointerId, [ev.clientX, ev.clientY]); moved = ptr.size > 1 ? 99 : 0; pinch = 0; document.activeElement?.blur?.(); });
  canvas.addEventListener('pointermove', ev => { if (js?.id === ev.pointerId) { let x = (ev.clientX - js.x) / 52, y = (ev.clientY - js.y) / 52; const l = Math.hypot(x, y); js.far = Math.max(js.far, l * 52); if (l > 1) { x /= l; y /= l; } if (js.far > 8) { joy.x = x; joy.y = y; cb.stick?.(js.x, js.y, x, y); } return; } const o = ptr.get(ev.pointerId); if (!o) return; const dx = ev.clientX - o[0], dy = ev.clientY - o[1]; ptr.set(ev.pointerId, [ev.clientX, ev.clientY]); moved += Math.abs(dx) + Math.abs(dy); if (ptr.size === 1 && moved > 6) { c.yaw -= dx * .0062; c.pitch = Math.max(.12, Math.min(1.15, c.pitch + dy * .0045)); } else if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom((pinch - d) * .015); pinch = d; } });
  const pup = ev => { if (js?.id === ev.pointerId) { const t = js.far < 8 && ev.type === 'pointerup'; js = null; joy.x = joy.y = 0; cb.stick?.(null); if (t) tap(ev); return; } if (!ptr.delete(ev.pointerId)) return; if (ev.type === 'pointerup' && moved < 8) tap(ev); }; canvas.addEventListener('pointerup', pup); canvas.addEventListener('pointercancel', pup);
  canvas.addEventListener('wheel', ev => { ev.preventDefault(); zoom(ev.deltaY * .004); }, { passive: false });
  const zoom = d => c.dist = Math.max(2.8, Math.min(9, c.dist + d));
  const ray = new THREE.Raycaster(), nd = new THREE.Vector2(), hit = new THREE.Vector3(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  function tap(ev) {
    if (c.mode !== 'play' && c.mode !== 'cash') return; const r = canvas.getBoundingClientRect(); nd.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2); ray.setFromCamera(nd, cam);
    if (c.mode === 'cash') { const h = ray.intersectObjects(belt.children)[0]; if (h) cb.belt?.(h.object.userData.line); return; }
    { // 直接點動物、皮球或盆栽：近的馬上互動，遠的走過去再互動
      let hitC = null, hd = 1e9; for (const c of critters) { const q = ray.ray.distanceSqToPoint(v1.set(c.x, c.tiny ? .12 : .32, c.z)), k = v1.distanceTo(cam.position); if (q < (c.tiny ? .075 : .13) && k < hd) { hd = k; hitC = c; } }
      if (hitC) { pl.goalPet = { id: hitC.id, until: Date.now() + 20000 }; if (near(hitC) < reach()) cb.critter?.(hitC.id); else { pl.chaseN = 0; chase(hitC); } return; }
      const pe = peels.find(p => p.on && ray.ray.distanceSqToPoint(v1.set(p.x, .05, p.z)) < .06); if (pe) { const k = { x: pe.x, z: pe.z, call: () => cb.peel?.(peels.indexOf(pe)) }; if (near(k) < reach()) k.call(); else { pl.chaseN = 0; chase(k); } return; }
      const ms = messes.findIndex(p => p.on && ray.ray.distanceSqToPoint(v1.set(p.x, .03, p.z)) < .07); if (ms >= 0) { const o = messes[ms], k = { x: o.x, z: o.z, call: () => cb.mess?.(ms) }; if (near(k) < reach()) k.call(); else { pl.chaseN = 0; chase(k); } return; }
      const o = balls.find(o => ray.ray.distanceSqToPoint(o.m.position) < .09); if (o) { if (nearBall(2.1) === o) cb.kick?.(); else walkTo(o.m.position.x - (o.m.position.x > pl.body.x ? 1 : -1), o.m.position.z); return; }
      const w = plants.find(p => ray.ray.distanceSqToPoint(v1.set(p.x, .9, p.z)) < .16); if (w) { if (Math.hypot(pl.body.x - w.x, pl.body.z - w.z) < 2) cb.plant?.(w.x + ',' + w.z); else walkTo(w.x * (Math.abs(w.x) > 3 ? .93 : 1), w.z + (w.z < 0 ? 1.1 : -1.2)); return; }
    }
    let who = null, wd = 1e9; for (const n of npcs) if (n.st !== 'away') for (const y of [.55, 1.15]) { const q = ray.ray.distanceSqToPoint(v1.set(n.b.x, y, n.b.z)), k = v1.distanceTo(cam.position); if (q < .11 && k < wd && k > 1.7) { wd = k; who = n; } }
    if (pet.m && ray.ray.distanceSqToPoint(v1.set(pet.b.x, .3, pet.b.z)) < .09) { cb.pet?.(); return; }
    if (who) { talkTo(who); return; }
    let best = null, bd = 1e9; for (const b of bays) if (ray.ray.direction.z < 0 && ray.ray.intersectBox(b.box, hit)) { const d = hit.distanceTo(cam.position); if (d < bd) { bd = d; best = b; } }
    if (ray.ray.intersectPlane(ground, hit) && hit.distanceTo(cam.position) < bd) best = null;
    if (best) { if (Math.hypot(pl.body.x - best.x, pl.body.z - best.z) < 1.5) { forced = best.id; } else goBay(best.id); return; }
    if (ray.ray.intersectPlane(ground, hit) && Math.abs(hit.x) < 11.6 && hit.z > -8.4 && hit.z < 10.6) walkTo(hit.x, hit.z);
  }
  let forced = null, sel = null;
  /** 走到路人旁邊開始交談；對方會停下來等 */
  function talkTo(n) { n.wait = Math.max(n.wait, 12); pl.goalNpc = { n, until: Date.now() + 15000 }; const c = { get x() { return n.b.x; }, get z() { return n.b.z; }, call: () => cb.talk?.(n) }; if (near(c) < reach()) c.call(); else { pl.chaseN = 0; chase(c); } }
  function chase(c) { const a = Math.atan2(pl.body.x - c.x, pl.body.z - c.z), k = pl.push ? 1.9 : 1.1; let x = c.x + Math.sin(a) * k, z = c.z + Math.cos(a) * k; if (c.tiny && c.z > 0) { const s = Math.sign(c.x); [x, z] = pl.body.z > 9.3 && pl.body.x * s > 7 ? [10 * s, 10.15] : [s > 0 ? 8.55 : -7.7, 9.95]; } else if (c.tiny || rects.some(([X, Z, w, h]) => Math.abs(x - X) < w + .4 && Math.abs(z - Z) < h + .4)) { x = c.tiny ? c.x * .92 : c.x; z = c.tiny ? c.z + 1 : c.z; } walkTo(x, z); pl.chase = c; if (c.st) { c.st = 'rest'; c.path = []; c.t = Math.max(c.t, 7); } }
  function walkTo(x, z, id) { pl.chase = null; pl.path = route(pl.body.x, pl.body.z, x, z); pl.goalId = id || null; if (!id) forced = null; pl.stuck = pl.retry = 0; ring.position.set(x, .02, z); ring.visible = true; }
  const goBay = id => { const b = bays.find(b => b.id === id); if (b) walkTo(b.x, b.cz + (pl.push ? 2 : 1.5), id); };
  const SPOTS = { checkout: { x: COUNTER[0].x, z: 5.0, r: 1.7 }, register: { x: COUNTER[1].x, z: 7.7, r: 1.4 }, kitchen: { x: KITCHEN.x, z: 7.0, r: 1.9 }, office: { x: OFFICE.x, z: 7.0, r: 1.9 } };
  function toy() { const x = pl.body.x, z = pl.body.z, R = pl.push ? 1.9 : 1.35;  const p = plants.find(p => Math.hypot(x - p.x, z - p.z) < R + .25); if (p) return { kind: 'plant', id: p.x + ',' + p.z }; const pe = peels.find(p => p.on && Math.hypot(x - p.x, z - p.z) < R + .1); if (pe) return { kind: 'peel', id: peels.indexOf(pe) }; const me = messes.findIndex(p => p.on && Math.hypot(x - p.x, z - p.z) < R + .15); if (me >= 0) return { kind: 'mess', id: me, name: MESS[messes[me].k] }; const b = nearBall(R); return b ? { kind: 'ball', id: balls.indexOf(b) } : null; }
  const reach = () => pl.push ? 2.25 : 1.75, beast = () => { let m = null, d = reach(); for (const c of critters) { const k = near(c); if (k < d && !c.play) { d = k; m = c; } } return m && { kind: 'critter', id: m.id }; };
  function findSel() {
    if (water || sweep || critters.some(c => c.play)) return null; const x = pl.body.x, z = pl.body.z; if (pl.goalPet && Date.now() < pl.goalPet.until) { const k = critters.find(k => k.id === pl.goalPet.id); if (near(k) < reach() + .35) return { kind: 'critter', id: k.id }; }
    const talker = R => { let m = null, d = R; for (const n of npcs) if (n.st !== 'away') { const k = Math.hypot(n.b.x - x, n.b.z - z) - (n.b.r - .38); if (k < d) { d = k; m = n; } } return m && { kind: 'npc', npc: m, id: m.i + (m.job ? 'j' : '') + (m.quest ? 'q' : '') }; }, R = pl.push ? 2 : 1.45, goal = forced && bays.find(b => b.id === forced), atGoal = goal && Math.abs(x - goal.x) < .9 && z > goal.cz + .5 && z < goal.cz + 3.1;
    if (S.role !== 'cashier') { if (pl.goalNpc && pl.goalNpc.until > Date.now() && Math.hypot(pl.goalNpc.n.b.x - x, pl.goalNpc.n.b.z - z) < R + .5) return { kind: 'npc', npc: pl.goalNpc.n, id: pl.goalNpc.n.i + 't' }; const at = k => Math.hypot(x - SPOTS[k].x, z - SPOTS[k].z) < SPOTS[k].r, busy = (S.role === 'customer' && at('checkout') && Object.values(S.cart).some(n => n > 0)) || (at('kitchen') && S.cook), t = talker(R); if (t && !busy && !atGoal && !S.shift && (t.npc.st === 'ask' || t.npc.quest)) return t; }
    if (S.shift) { const i = messes.findIndex(p => p.on && Math.hypot(x - p.x, z - p.z) < (pl.push ? 2.2 : 1.65)); if (i >= 0) return { kind: 'mess', id: i, name: MESS[messes[i].k] }; }
    for (const [k, s] of Object.entries(SPOTS)) if (Math.hypot(x - s.x, z - s.z) < s.r && !(k === 'checkout' && S.role !== 'customer') && !(k === 'register' && S.role !== 'cashier')) return { kind: k };
    let best = null, bd = 1.35; for (const b of bays) { const d = Math.hypot(x - b.x, (z - b.z) * .8) - (b.id === forced ? .7 : 0); if (z > b.cz + .5 && z < b.cz + 3.1 && d < bd) { bd = d; best = b; } } return best ? { kind: 'bay', id: best.id, bay: best } : (S.role !== 'cashier' && talker(R)) || beast() || toy();
  }

  function playerTick(dt) {
    let ix = joy.x, iy = joy.y; const K = (...a) => a.some(k => keys.has(k)); if (K('w', 'arrowup')) iy -= 1; if (K('s', 'arrowdown')) iy += 1; if (K('a', 'arrowleft')) ix -= 1; if (K('d', 'arrowright')) ix += 1; if (K('q')) c.yaw += dt * 2.2; if (K('r')) c.yaw -= dt * 2.2;
    const gp = navigator.getGamepads?.()[0]; if (gp?.connected && c.mode === 'play') { const d = v => Math.abs(v) > .18 ? v : 0; ix += d(gp.axes[0]); iy += d(gp.axes[1]); c.yaw -= d(gp.axes[2] || 0) * dt * 2.4; c.pitch = Math.max(.12, Math.min(1.15, c.pitch + d(gp.axes[3] || 0) * dt * 1.4)); const p = gp.buttons[0]?.pressed; if (p && !pl.gp) cb.key?.('e'); pl.gp = p; }
    const keep = pl.slip > 0 && pl.path; if (pl.slip > 0) { pl.slip -= dt; ix = iy = 0; pl.path = null; pl.stuck = 0; } if (sweep) { ix = iy = 0; pl.path = null; }
    let len = Math.min(1, Math.hypot(ix, iy)), wx = 0, wz = 0; const b = pl.body, run = K('shift') || Math.hypot(joy.x, joy.y) > .96, max = (pl.push ? 2.9 : 3.3) * (run || (pl.path && Math.hypot(pl.path.at(-1)[0] - b.x, pl.path.at(-1)[1] - b.z) > 4) ? 1.42 : 1);
    if (len > .12 && !cb.blocked?.()) { pl.path = null; ring.visible = false; const a = Math.atan2(ix, iy) + c.cy; wx = Math.sin(a) * len; wz = Math.cos(a) * len; pl.want = [Math.sin(a), Math.cos(a)]; }
    else if (pl.path?.length) { const [tx, tz] = pl.path[0], dx = tx - b.x, dz = tz - b.z, d = Math.hypot(dx, dz); if (d < (pl.path.length > 1 ? people(pl).some(o => Math.hypot(o.x - tx, o.z - tz) < 1) ? 1.3 : .5 : .2)) { pl.path.shift(); if (!pl.path.length) { pl.path = null; ring.visible = false; if (pl.goalId) { forced = pl.goalId; pl.faceTo = Math.PI; } } } else { const k = Math.min(1, d * 3 + .25), [ux, uz] = d > .7 ? steer(b.x, b.z, pl.push ? .5 : .36, dx / d, dz / d, people(pl, true), Math.min(pl.push ? 2.6 : 1.9, d + .2), pl.flip || 1) : [dx / d, dz / d]; wx = ux * k; wz = uz * k; len = k; pl.want = [dx / d, dz / d]; } }
    else len = 0;
    if (keep) pl.path = keep; // 滑倒爬起來後，繼續走原本的路
    const moving = Math.hypot(wx, wz) > .05; pl.sp += ((moving ? max : 0) - pl.sp) * Math.min(1, dt * 10); if (moving) { pl.faceTo = undefined; pl.dx = wx; pl.dz = wz; pl.h = lerpA(pl.h, Math.atan2(wx, wz), Math.min(1, dt * (pl.push ? 7 : 11))); } else if (pl.faceTo !== undefined && !pl.push) pl.h = lerpA(pl.h, pl.faceTo, Math.min(1, dt * 6));
    const ox = b.x, oz = b.z, v = moving ? pl.sp * dt : 0;
    let mx = (pl.dx || 0) * v, mz = (pl.dz || 0) * v;
    if (pl.push && pl.look?.park !== undefined && !moving) { // 摸動物時先把推車停到旁邊，不要擋在中間
      const k = cart.body, A = pl.look.park, gx = b.x + Math.sin(A) * .97 - k.x, gz = b.z + Math.cos(A) * .97 - k.z, d = Math.hypot(gx, gz), f = d ? Math.min(1, 4.5 * dt / d) : 0; k.move(gx * f, gz * f); pl.h = Math.atan2(k.x - b.x, k.z - b.z); mx = mz = 0; cart.g.position.set(k.x, 0, k.z); cart.g.rotation.y = pl.h;
    } else if (pl.push) { // 購物車先走，被擋住時會把人也擋住
      const R = .97, k = cart.body, gx = b.x + mx + Math.sin(pl.h) * R, gz = b.z + mz + Math.cos(pl.h) * R; k.move(gx - k.x, gz - k.z); let hx = k.x - b.x, hz = k.z - b.z; const hd = Math.hypot(hx, hz);
      if (hd > 1.9) k.set(b.x, b.z + .01); else { if (hd > .3) pl.h = lerpA(pl.h, Math.atan2(hx, hz), .35); mx = k.x - Math.sin(pl.h) * R - b.x; mz = k.z - Math.cos(pl.h) * R - b.z; const l = Math.hypot(mx, mz), cap = (pl.sp + .7) * dt + .002; if (l > cap) { mx *= cap / l; mz *= cap / l; } if (!moving && l < .004) mx = mz = 0; }
      cart.g.position.set(b.x + Math.sin(pl.h) * R, 0, b.z + Math.cos(pl.h) * R); cart.g.rotation.y = pl.h;
    }
    if (pl.chase) { const k = pl.chase; if (near(k) < reach() - .1) { pl.chase = null; pl.path = null; ring.visible = false; k.call ? k.call() : cb.critter?.(k.id); } else if (len > .12 && !pl.path) pl.chase = null; else if (!pl.path) { if (++pl.chaseN < 6) chase(k); else pl.chase = null; } }
    b.move(mx, mz); const real = Math.hypot(b.x - ox, b.z - oz) / dt;
    if (pl.path) { pl.stuck = real < .35 ? pl.stuck + dt : 0; if (pl.stuck > (pl.path.length > 1 ? 1 : .5)) { pl.stuck = 0; if ((pl.path.length > 1 || Math.hypot(pl.path[0][0] - b.x, pl.path[0][1] - b.z) > .9) && (pl.retry || 0) < 14) { pl.retry = (pl.retry || 0) + 1; pl.flip = -(pl.flip || 1); const [x, z] = pl.path.at(-1), m = mid[region(b.z)]; pl.path = [[b.x, m], ...route(b.x, m, x, z)]; } else { if (pl.goalId) forced = pl.goalId; pl.path = null; ring.visible = false; } } }
    pl.root.position.set(b.x, 0, b.z); if (pl.show > 0) pl.show -= dt; if (pl.look && (pl.look.t -= dt) <= 0) pl.look = null; pl.turn = lerpA(pl.turn ?? pl.h, pl.look ? pl.look.a : pl.show > 0 ? c.cy + .15 : pl.h, pl.look || pl.show > 0 || Math.abs(Math.sin((pl.turn - pl.h) / 2)) > .02 ? Math.min(1, dt * 10) : 1); pl.root.rotation.y = pl.turn; if (moving) pl.look = null; pl.ch.update(dt, moving ? Math.min(real, 4) : 0, pl.push && !pl.look);
  }
  const seg = new THREE.Line3(), want = new THREE.Vector3(), head = new THREE.Vector3(), rr = new THREE.Ray();
  function camTick(dt) {
    if (Math.abs(tx - sx) + Math.abs(ty - sy) > .4) { const k = still ? 1 : Math.min(1, dt * 9); sx += (tx - sx) * k; sy += (ty - sy) * k; offset(); } else if (sx !== tx || sy !== ty) { sx = tx; sy = ty; offset(); }
    const b = pl.body; c.t += dt; c.cy += (c.yaw - c.cy) * Math.min(1, dt * 14); c.fwd += ((c.mode === 'play' ? Math.min(1, pl.sp / 4) : 0) - c.fwd) * Math.min(1, dt * 2.5); let k = Math.min(1, dt * 7);
    if (c.mode === 'title') { const a = still ? .5 : Math.sin(c.t * .12) * .45 + .3; want.set(Math.sin(a) * 9, 5.6, 3 + Math.cos(a) * 6.6); head.set(0, -1.1, -1); k = Math.min(1, dt * 2); }
    else if (c.mode === 'look') { const D = 3.5; want.set(b.x + Math.sin(pl.h + .3) * D, 1.3 + D * .1, b.z + Math.cos(pl.h + .3) * D); head.set(b.x, .98, b.z); }
    else {
      const tall = cam.aspect < .8 ? 1.18 : 1, d = (c.dist + c.fwd * .5) * tall; head.set(b.x + Math.sin(pl.h) * c.fwd * .7, 1.15, b.z + Math.cos(pl.h) * c.fwd * .7); if (c.mode === 'cash') { want.set(COUNTER[1].x + 1.1, 3.0, COUNTER[1].z + 3.5); head.set(COUNTER[1].x - .2, .95, 5.6); }
      else { want.set(head.x + Math.sin(c.cy) * Math.cos(c.pitch) * d, 1.15 + Math.sin(c.pitch) * d, head.z + Math.cos(c.cy) * Math.cos(c.pitch) * d); rr.origin.copy(head); rr.direction.copy(want).sub(head).normalize(); let m = want.distanceTo(head); for (const B of blockers) if (!B.containsPoint(head) && rr.intersectBox(B, cp)) m = Math.min(m, cp.distanceTo(head) - .15); want.copy(rr.direction).multiplyScalar(Math.max(1.5, m)).add(head); }
    }
    c.pos.lerp(want, k); c.look.lerp(head, Math.min(1, dt * 9)); cam.position.copy(c.pos); cam.lookAt(c.look);
    for (const s of signs) s.visible = c.mode !== 'play' || s.position.distanceTo(cam.position) > 4.6;
    store.front.visible = cam.position.z < 10.6;
    // 擋在鏡頭前的人會變透明
    seg.set(cam.position, head); for (const o of [...npcs.map(n => n.ch), ...clerks]) { cp.copy(o.g.position); cp.y = .9; const d = seg.closestPointToPoint(cp, true, hit).distanceTo(cp), near = cp.distanceTo(cam.position); const blockd = near < 1.7 || (d < .55 && near < cam.position.distanceTo(head) - .5); o.setAlpha(blockd ? .16 : 1); }
    // 擋在鏡頭與玩家之間的貨架先收起來，只留底座
    for (const f of fixtures) { let hide = false; if (c.mode === 'play') for (let i = 0; i < 7 && !hide; i++) { const t = i / 8, x = cam.position.x + (head.x - cam.position.x) * t, z = cam.position.z + (head.z - cam.position.z) * t, dx = Math.max(0, Math.abs(x - f.x) - FW / 2), dz = Math.max(0, Math.abs(z - f.z) - .55); hide = Math.hypot(dx, dz) < (f.hide ? 2.6 : 2.3) * (1 - t) + .2; } if (hide !== !!f.hide) { f.hide = hide; f.parts.forEach(o => o.visible = !hide); } }
    sun.target.position.set(c.look.x, 0, c.look.z - 1); sun.position.set(c.look.x + 6, 14, c.look.z + 8);
  }
  let sx = 0, sy = 0, tx = 0, ty = 0; // 面板打開時，把畫面中心移到沒被蓋住的區域
  const offset = () => { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; if (Math.abs(sx) + Math.abs(sy) > .5) cam.setViewOffset(w, h, sx, sy, w, h); else if (cam.view?.enabled) cam.clearViewOffset(); };
  function resize() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight, low = S.set.quality === 'low'; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1 : dprCap)); renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < .7 ? 62 : w / h < 1.1 ? 54 : 46; cam.updateProjectionMatrix(); offset(); renderer.shadowMap.enabled = S.set.shadow && !low; sun.castShadow = S.set.shadow && !low; }
  let rq = 0; const later = () => { cancelAnimationFrame(rq); rq = requestAnimationFrame(() => { cb.resized?.(); resize(); }); }; new ResizeObserver(later).observe(canvas); addEventListener('orientationchange', () => setTimeout(later, 250)); resize();
  let last = performance.now(), slow = 0, frames = 0, run = true, selKey = '';
  function tick(dt) {
    playerTick(dt); { const f = QS(0), k = n => n.ready ? -1 : Math.hypot(n.b.x - f.x, n.b.z - f.z); queue.sort((a, b) => k(a) - k(b)); } // 先走到的先排，不會卡在別人後面
    npcs.forEach(n => npcTick(n, dt)); askTick(dt); fxTick(dt); toysTick(dt); petTick(dt); peelTick(dt); messTick(dt); clerks.forEach((k, i) => { k.g.visible = !(i === 1 && S.role === 'cashier'); k.body.solid(k.g.visible); k.update(dt, 0, false); });
    phys.step(dt); balls.forEach(o => o.b.read(o.m));
    const s = c.mode === 'play' && S.started ? findSel() : null, key = s ? s.kind + (s.id || '') : ''; sel = s; frame.visible = !!s?.bay; if (s?.bay) { const low = P[s.id].zone === 'produce'; frame.scale.y = low ? .74 : 1; frame.position.set(s.bay.cx, low ? .86 : 1.02, s.bay.cz + .57); }
    if (key !== selKey) { selKey = key; cb.select?.(s); }
    ring.scale.setScalar(1 + Math.sin(performance.now() * .006) * .1); camTick(dt);
  }
  function loop(now) { if (!run) return; requestAnimationFrame(loop); const raw = (now - last) / 1000; last = now; if (document.hidden) return; const dt = Math.min(.05, Math.max(.001, raw)); tick(dt); renderer.render(scene, cam); if (S.set.quality === 'auto' && raw < .5) { frames++; if (raw > .034) slow++; if (frames >= 90) { if (slow > 50) { if (dprCap > 1.05) dprCap = Math.max(1, dprCap - .3); else if (sun.castShadow) S.set.quality = 'low'; resize(); } frames = slow = 0; } } }
  requestAnimationFrame(loop);
  function weather() { const w = S.weather; scene.background.set(w === 'rain' ? '#9fb6c4' : w === 'cloud' ? '#c9dce2' : '#bfe6f2'); sun.intensity = w === 'rain' ? 1.5 : w === 'cloud' ? 1.9 : 2.05; hemi.intensity = w === 'sun' ? 2.35 : 2.45; }
  return {
    thumbs, phys, joy, S, build, drawTags, refreshStock, refreshCart, setBelt, dress, resize, goBay, serve, zoom, weather,
    goSpot: k => walkTo(SPOTS[k].x, SPOTS[k].z),
    mode(m) { c.mode = m; cart.g.visible = pl.push && m !== 'look'; if (m === 'look') pl.h = 0; if (m === 'title') c.t = 0; },
    shift(x, y = 0) { tx = x / 2; ty = y / 2; },
    get sel() { return sel; }, get front() { return queue[0]?.ready ? queue[0] : null; }, get queueLen() { return queue.length; }, get pos() { return [pl.body.x, pl.body.z, cart.body.x, cart.body.z]; },
    reselect() { selKey = '?'; },
    role() { pl.ready = 1; dress(); pl.path = null; pl.push = S.role === 'customer'; cart.g.visible = pl.push; if (S.role === 'cashier') { pl.body.set(COUNTER[1].x, COUNTER[1].z + 1.05); pl.h = Math.PI; } else if (S.role === 'manager') { pl.body.set(9.2, 6.4); pl.h = Math.PI; } else { pl.body.set(0, 4.6); pl.h = Math.PI; } if (pl.push) cart.body.set(pl.body.x, pl.body.z - .97); else cart.body.set(0, 40); petHome(); c.yaw = c.cy = 0; npcs.forEach(n => { if (S.role === 'cashier' && n.st === 'browse') n.left = Math.min(n.left, 1); }); selKey = '?'; },
    /** 帽子選單的小圖：借用同一個畫布畫完立刻還原，不會閃爍 */
    hatThumb(id) { const s = new THREE.Scene(), l = new THREE.DirectionalLight('#fff0dc', 2.05), ch = makeCharacter({ ...S.avatar, hat: id, hair: 'short' }), k = new THREE.PerspectiveCamera(24, 1, .1, 9); l.position.set(1.5, 3, 4); ch.update(.01, 0, false); ch.g.rotation.y = -.35; s.add(new THREE.HemisphereLight('#fffaf0', '#f0d2b0', 2.35), l, ch.g); const tall = ['banana', 'pineapple', 'dragonfruit', 'grape'].includes(id); k.position.set(0, 1.45, tall ? 4.2 : 3.5); k.lookAt(0, tall ? 1.36 : 1.2, 0); const bg = scene.background; renderer.setPixelRatio(1); renderer.setSize(144, 144, false); renderer.setClearColor(0, 0); renderer.render(s, k); const u = canvas.toDataURL('image/png'); ch.dispose(); resize(); renderer.render(scene, cam); return u; },
    kick, water(id) { const p = plants.find(p => p.x + ',' + p.z === id); if (p && !water) { pl.path = null; pl.faceTo = pl.h = Math.atan2(p.x - pl.body.x, p.z - pl.body.z); water = { p, t: 0 }; } }, clean(i) { const p = messes[i]; if (!p?.on || sweep || Math.hypot(p.x - pl.body.x, p.z - pl.body.z) > 2.6) return false; pl.path = null; const a = Math.atan2(p.x - pl.body.x, p.z - pl.body.z); if (!pl.push) pl.faceTo = pl.h = a; pl.look = { a, t: 1.9 }; pl.ch.pat(1.9); sweep = { p, t: 0 }; return true; }, mess(n) { let k = messes.filter(p => p.on).length; for (const p of messes) if (k < n && !p.on && dirty(p)) k++; return k; }, messes, goMess(i) { const o = messes[i]; if (o?.on) { pl.chaseN = 0; chase({ x: o.x, z: o.z, call: () => { } }); } }, nearMess() { let m = -1, d = 1e9; messes.forEach((p, i) => { if (!p.on) return; const k = Math.hypot(p.x - pl.body.x, p.z - pl.body.z); if (k < d) { d = k; m = i; } }); return m; }, pick(i) { const p = peels[i]; if (!p?.on) return false; pl.path = null; pl.look = { a: Math.atan2(p.x - pl.body.x, p.z - pl.body.z), t: 1 }; pl.ch.pat(1); burst(p.x, .3, p.z, 10); gone(p); return true; }, dropPeel(x, z) { const p = peels[0]; p.on = true; p.x = x; p.z = z; p.m.position.set(x, .01, z); }, peels, touch: petCritter, project(id) { const c = critters.find(c => c.id === id); v1.set(c.x, .3, c.z).project(cam); return v1.z < 1 && [(v1.x + 1) / 2 * innerWidth, (1 - v1.y) / 2 * innerHeight]; }, tapCritter(id) { const c = critters.find(c => c.id === id); if (near(c) < reach()) cb.critter?.(id); else { pl.chaseN = 0; chase(c); } }, critters: () => critters.map(c => ({ id: c.id, x: c.x, z: c.z, st: c.st, play: !!c.play, chase: pl.chase === c })), plantCount: () => plants.length, balls,
    cheer() { pl.ch.cheer(); pl.show = 2.3; pet.m?.joy(1.8); }, think() { pl.ch.think(); pl.show = 1.8; }, seed: id => { const s = seedOf(id); return { name: PLANTS[s.k], color: BLOOM[s.c], c: s.c }; }, talkTo, hold(n, s) { n.wait = s; }, npcs: () => npcs, face(n) { return (n.pic ||= this.giftThumb({ kind: 'npc', av: n.av })); }, nookHint: () => pick(NOOKAT),
    burst: n => burst(pl.body.x, 1.7, pl.body.z, n), fly, thank, setGuide(k, id) { if (!k) return guide = null; if (k === 'npc') { const n = npcs[id]; return guide = { x: n.b.x, z: n.b.z + (pl.push ? 1.5 : .9), az: n.b.z }; } if (k === 'bay') { const at = () => bays.find(b => b.id === id); guide = at() && { get x() { return at().x; }, get z() { return at().cz + 2; }, get az() { return at().cz + .95; } }; } else if (k === 'mess') { const o = messes[id]; guide = o?.on ? { x: o.x, z: o.z, az: o.z } : null; } else guide = { x: SPOTS[k].x, z: SPOTS[k].z, az: SPOTS[k].z }; },
    near(id, d) { const i = bays.findIndex(b => b.id === id), n = bays[i + d]; if (n && n.cz === bays[i].cz && Math.abs(n.cx - bays[i].cx) < 2) goBay(n.id); }, hasNear(id, d) { const i = bays.findIndex(b => b.id === id), n = bays[i + d]; return !!n && n.cz === bays[i].cz && Math.abs(n.cx - bays[i].cx) < 2; }, recenter() { c.yaw = Math.round(c.yaw / (Math.PI * 2)) * Math.PI * 2; c.pitch = .5; c.dist = 5.2; },
    scan(line) { const ms = belt.children.filter(m => m.userData.line === line); ms.forEach(m => { m.position.x = COUNTER[1].x + .22 + Math.random() * .3; m.position.z += .1; }); }, goPoint(x, z) { walkTo(Math.max(-11, Math.min(11, x)), Math.max(-7.2, Math.min(10.2, z))); },
    get map() { return { x: pl.body.x, z: pl.body.z, h: pl.h, yaw: c.cy, guide: S.set.guide && guide, fixtures, npcs: npcs.filter(n => n.st !== 'away').map(n => [n.b.x, n.b.z, n.job || n.quest]), stars: [0, 1, 2].filter(i => !S.stars[i]).map(starAt), hw: FW / 2 }; },
    paintCart, setPet() { pl.ready = 1; setPet(); }, petJoy() { if (pet.m) { pet.m.joy(2.2); burst(pet.b.x, .8, pet.b.z, 14); } }, get pet() { return pet.m && { id: pet.m.id, x: pet.b.x, z: pet.b.z }; },
    lookAt(id) { const d = DECOR[id]?.at[0] || { deco_balloon: [3.1, 0, 6.6], deco_garland: [0, 0, 3.4], cat_bow: [-2.65, 0, 3.2], cat_bed: [-2.65, 0, 3.2] }[id]; if (d) walkTo(Math.max(-10.4, Math.min(10.4, d[0] * .9)), Math.max(-7.2, Math.min(8.2, d[2] + (d[2] > 8 ? -1.4 : 1.9)))); },
    /** 兌換商店的小圖 */
    giftThumb(r) {
      const s = new THREE.Scene(), k = new THREE.PerspectiveCamera(26, 1, .05, 60), l = new THREE.DirectionalLight('#fff0dc', 2.05); l.position.set(2, 4, 5); s.add(new THREE.HemisphereLight('#fffaf0', '#f0d2b0', 2.35), l); let o, end = () => { };
      if (r.kind === 'floor' || r.kind === 'wall') { const cv = document.createElement('canvas'), x = cv.getContext('2d'), [a, b] = r.kind === 'floor' ? FLOORS[r.id] : WALLS[r.id]; cv.width = cv.height = 144; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = r.kind === 'wall' ? i % 2 ? a : b : r.id === 'floor_wood' ? j % 2 ? a : b : (i + j) % 2 ? a : b; x.fillRect(i * 36, j * 36, 36, 36); } return cv.toDataURL(); }
      if (r.kind === 'pet') { const p = makePet(r.id, smat); p.update(.01, 0); o = p.g; o.rotation.y = -.5; end = () => p.dispose(); }
      else if (r.kind === 'cart') { o = new THREE.Mesh(cartGeo(r.c), smat); o.rotation.y = -.7; end = () => o.geometry.dispose(); }
      else if (r.kind === 'dish') { o = new THREE.Mesh(makeDish(r.look), smat); o.rotation.y = -.3; end = () => o.geometry.dispose(); }
      else if (r.kind === 'chef') { const h = makeCharacter({ ...S.avatar }), d = new THREE.Mesh(makeDish(r.look), smat); h.update(.01, 0, true); d.scale.setScalar(.9); d.position.set(0, .62, .62); d.rotation.x = .28; o = new THREE.Group(); o.add(h.g, d); o.rotation.y = -.08; end = () => { h.dispose(); d.geometry.dispose(); }; }
      else if (r.kind === 'doll') { o = new THREE.Mesh(makeDoll(r.look), smat); o.rotation.y = -.22; end = () => o.geometry.dispose(); }
      else if (r.kind === 'npc') { const h = makeCharacter(r.av); h.update(.01, 0, false); o = h.g; o.rotation.y = -.25; end = () => h.dispose(); }
      else if (r.kind === 'hat' || r.kind === 'acc') { const h = makeCharacter({ ...S.avatar, hair: 'short', hat: r.kind === 'hat' ? r.id : '', glasses: false, scarf: false, bag: false, ...(r.kind === 'acc' ? { [r.id]: true } : {}) }); h.update(.01, 0, false); o = h.g; o.rotation.y = r.id === 'bag' ? 2.6 : -.35; end = () => h.dispose(); }
      else if (r.kind === 'catw') { const v = [cat.bow.visible, cat.bed.visible]; cat.bow.visible = r.id === 'cat_bow'; o = cat.g.clone(true); cat.bow.visible = v[0]; o.position.set(0, 0, 0); o.rotation.y = -.35; if (r.id === 'cat_bed') { const b = cat.bed.clone(); b.visible = true; b.position.set(0, 0, 0); const g = new THREE.Group(); o.position.y = .06; g.add(o, b); o = g; } }
      else if (r.id === 'deco_balloon') { const a = []; ['#f0503c', '#ffc93c', '#2f93cc', '#f08cae', '#46a35a'].forEach((q, i) => a.push(part(sph(.2, 14, 10), q, { p: [Math.sin(i * 1.26) * .3, 1 + (i % 3) * .24, Math.cos(i * 1.26) * .2], s: [1, 1.18, 1] }), part(cyl(.008, .008, .8, 4), '#c9a86a', { p: [Math.sin(i * 1.26) * .13, .5, 0], r: [0, 0, -Math.sin(i * 1.26) * .3] }))); o = new THREE.Mesh(merge(a), smat); end = () => o.geometry.dispose(); }
      else if (r.id === 'deco_garland') { const a = []; for (let i = 0; i < 7; i++) a.push(part(new THREE.ConeGeometry(.15, .3, 3), ['#f0503c', '#ffc93c', '#2f93cc', '#46a35a', '#f08cae'][i % 5], { p: [-.9 + i * .3, .6 - Math.sin(i / 6 * Math.PI) * .25, 0], r: [Math.PI, 0, 0], s: [1, 1, .15] })); o = new THREE.Mesh(merge(a), smat); end = () => o.geometry.dispose(); }
      else { const d = DECOR[r.id]; o = d.thumb ? d.thumb() : d.make(smat); if (d.flat) o.rotation.x = -.9; else if (r.id !== 'deco_clock' && r.id !== 'deco_lights') o.rotation.y = -.4; o.userData.hands && (o.userData.hands[0].rotation.z = -1.1); end = () => o.traverse(m => m.geometry?.dispose()); }
      s.add(o); o.updateMatrixWorld(true); const B = new THREE.Box3().setFromObject(o), ce = B.getCenter(new THREE.Vector3()), R = r.kind === 'chef' ? .92 : r.kind === 'dish' ? .56 : r.kind === 'doll' ? .67 : r.kind === 'npc' ? .74 : r.kind === 'hat' || r.id === 'glasses' || r.id === 'scarf' ? .62 : B.getSize(new THREE.Vector3()).length() * .5; if (r.kind === 'npc') ce.y = 1.2; if (r.kind === 'chef') ce.set(0, .82, .2); if (r.kind === 'hat' || r.id === 'glasses' || r.id === 'scarf') ce.y = r.id === 'scarf' ? .95 : 1.25; k.position.set(ce.x, ce.y + R * .7, ce.z + R * 4.2); if (r.kind === 'dish') k.position.set(ce.x, ce.y + R * 2.5, ce.z + R * 3.6); k.lookAt(ce); renderer.setPixelRatio(1); const px = { chef: 900, dish: 300, doll: 220 }[r.kind] || 144; renderer.setSize(px, px, false); renderer.setClearColor(0, 0); renderer.render(s, k); const u = canvas.toDataURL('image/png'); end(); resize(); renderer.render(scene, cam); return u;
    },
    toggleCart() { if (S.role !== 'customer') return; pl.push = !pl.push; if (pl.push) { const k = cart.g.position; if (Math.hypot(k.x - pl.body.x, k.z - pl.body.z) > 2.2) { pl.push = false; return 'far'; } } return pl.push; },
    turn: d => c.yaw += d, get info() { const { calls, triangles } = renderer.info.render; return { calls, triangles }; }, stop() { run = false; }, tick, crowd: () => [{ k: 'me', me: 1, x: pl.body.x, z: pl.body.z, r: .36 }, ...(pl.push ? [{ k: 'cart', cart: 1, x: cart.body.x, z: cart.body.z, r: .36 }] : []), ...npcs.filter(n => n.st !== 'away').map(n => ({ k: 'npc' + n.i + n.st, x: n.b.x, z: n.b.z, r: n.b.r })), ...clerks.filter(k => k.g.visible).map((k, i) => ({ k: 'clerk' + i, x: k.g.position.x, z: k.g.position.z, r: .38 }))], states: () => npcs.map(n => n.st + ':' + n.path.length), step(dt, n = 1) { for (let i = 0; i < n; i++) tick(dt); renderer.render(scene, cam); }, teleport(x, z) { pl.body.set(x, z); if (pl.push) { cart.body.set(x, z - .97); pl.h = Math.PI; } },
  };
}
