// Rapier 物理：角色、購物車、店員與場景碰撞，以及可以推動的皮球。
// 若瀏覽器無法載入 WebAssembly，會改用下方的簡易碰撞，遊戲仍可玩。
const STATIC = 1, PLAYER = 2, CART = 4, NPC = 8, BALL = 16;
const grp = (m, f) => (m << 16) | f;
export async function createPhysics() {
  try {
    const R = (await import('@dimforge/rapier3d-compat')).default;
    await Promise.race([R.init(), new Promise((_, j) => setTimeout(() => j(new Error('timeout')), 15000))]);
    return rapier(R);
  } catch (e) { console.warn('Rapier 無法使用，改用簡易碰撞', e); return simple(); }
}
function rapier(R) {
  const w = new R.World({ x: 0, y: -9.8, z: 0 }), statics = [], balls = [];
  w.createCollider(R.ColliderDesc.cuboid(40, .5, 40).setTranslation(0, -.5, 0).setCollisionGroups(grp(STATIC, BALL)));
  const ctl = w.createCharacterController(.02); ctl.setApplyImpulsesToDynamicBodies(true); ctl.setCharacterMass(20); ctl.setSlideEnabled(true); ctl.setMaxSlopeClimbAngle(0);
  const actor = (r, m, f, x, z) => {
    const b = w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(x, .7, z));
    const c = w.createCollider(R.ColliderDesc.capsule(.35, r).setCollisionGroups(grp(m, f)), b);
    return {
      x, z, r,
      move(dx, dz) { ctl.computeColliderMovement(c, { x: dx, y: 0, z: dz }, undefined, grp(m, f)); const o = ctl.computedMovement(); this.x += o.x; this.z += o.z; b.setNextKinematicTranslation({ x: this.x, y: .7, z: this.z }); return this; },
      set(nx, nz) { this.x = nx; this.z = nz; b.setTranslation({ x: nx, y: .7, z: nz }, true); },
      solid(on) { if (c.isEnabled() !== on) c.setEnabled(on); },
    };
  };
  return {
    kind: 'Rapier', balls,
    clear() { statics.splice(0).forEach(c => w.removeCollider(c, false)); },
    box(x, z, hx, hz, h = 2.2) { statics.push(w.createCollider(R.ColliderDesc.cuboid(hx, h / 2, hz).setTranslation(x, h / 2, z).setCollisionGroups(grp(STATIC, PLAYER | CART | BALL)))); },
    player: (x, z) => actor(.36, PLAYER, STATIC | NPC | BALL, x, z),
    cart: (x, z) => actor(.36, CART, STATIC | NPC | BALL, x, z),
    npc: (x, z, r = .38) => actor(r, NPC, PLAYER | CART | BALL, x, z),
    ball(x, y, z, r) { const b = w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x, y, z).setLinearDamping(.5).setAngularDamping(.6)); w.createCollider(R.ColliderDesc.ball(r).setRestitution(.62).setDensity(.35).setCollisionGroups(grp(BALL, 0xffff)), b); balls.push(b); return { read(m) { const p = b.translation(), q = b.rotation(); m.position.set(p.x, p.y, p.z); m.quaternion.set(q.x, q.y, q.z, q.w); if (p.y < -3) { b.setTranslation({ x, y: 1, z }, true); b.setLinvel({ x: 0, y: 0, z: 0 }, true); } }, kick(vx, vy, vz) { b.setLinvel({ x: vx, y: vy, z: vz }, true); b.setAngvel({ x: vz / r * .6, y: 0, z: -vx / r * .6 }, true); }, reset(X, Y, Z) { b.setTranslation({ x: X, y: Y, z: Z }, true); b.setLinvel({ x: 0, y: 0, z: 0 }, true); b.setAngvel({ x: 0, y: 0, z: 0 }, true); } }; },
    step(dt) { w.timestep = Math.min(.05, Math.max(.004, dt)); w.step(); },
  };
}
function simple() {
  const boxes = [], actors = [];
  const actor = (r, x, z, blocks) => { const a = { x, z, r, on: true, person: r > .37, move(dx, dz) { this.x += dx; this.z += dz; for (const b of boxes) push(this, b); for (const o of actors) if (o !== this && o.on && o.person && !blocks) { const X = this.x - o.x, Z = this.z - o.z, d = Math.hypot(X, Z), m = o.r + r; if (d < m && d > 1e-4) { this.x = o.x + X / d * m; this.z = o.z + Z / d * m; } } return this; }, set(nx, nz) { this.x = nx; this.z = nz; }, solid(v) { this.on = v; } }; actors.push(a); return a; };
  const push = (a, b) => { const px = Math.max(b.x - b.hx, Math.min(a.x, b.x + b.hx)), pz = Math.max(b.z - b.hz, Math.min(a.z, b.z + b.hz)); let dx = a.x - px, dz = a.z - pz, d = Math.hypot(dx, dz); if (d >= a.r) return; if (d < 1e-5) { const ex = b.hx - Math.abs(a.x - b.x), ez = b.hz - Math.abs(a.z - b.z); if (ex < ez) a.x += Math.sign(a.x - b.x || 1) * (ex + a.r); else a.z += Math.sign(a.z - b.z || 1) * (ez + a.r); return; } a.x = px + dx / d * a.r; a.z = pz + dz / d * a.r; };
  return { kind: '簡易碰撞', balls: [], clear() { boxes.length = 0; }, box(x, z, hx, hz) { boxes.push({ x, z, hx, hz }); }, player: (x, z) => actor(.36, x, z), cart: (x, z) => actor(.36, x, z), npc: (x, z, r = .38) => actor(r, x, z), ball(x, y, z, r) { let vx = 0, vz = 0; return { read(m) { x += vx / 60; z += vz / 60; vx *= .985; vz *= .985; if (Math.abs(x) > 11.6) { x = Math.sign(x) * 11.6; vx *= -.6; } if (z > 10.6 || z < -8.5) { z = Math.max(-8.5, Math.min(10.6, z)); vz *= -.6; } m.position.set(x, r, z); m.rotation.z -= vx / 60 / r; m.rotation.x += vz / 60 / r; }, kick(a, b, c) { vx = a; vz = c; }, reset(a, b, c) { x = a; z = c; vx = vz = 0; } }; }, step() { } };
}
