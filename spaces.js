/* =========================================================
   THE OTHER ME — 공간들
   하나의 연속된 경험 안에서 서로 다른 구조·명암·스케일을 가진 공간들.
   공간은 배경이 아니라 규칙을 가진다. 그림자 시스템(index.html)은 모든 공간에서 그대로 작동한다.

   hall   어두운 복도     — 반복되는 기둥과 빛 · 걸을수록 비정상적으로 길어지는 복도 · 끝의 문
   cubes  떠 있는 큐브    — 가까이 가면 피하고, 가만히 있으면 다가오고, 그림자를 바라본다
   core   거대한 구조물   — 바닥의 선들이 움직임에 물결치고, 중앙의 작은 구가 다가갈수록 깨어난다
   (void  비어 있는 공간  — index.html의 기본 공간)

   모든 공간은 같은 좌표계와 같은 스포트라이트를 쓴다. 한 번에 하나만 보인다.
   ========================================================= */
export function createSpaces(THREE, scene, world) {
  const clamp = THREE.MathUtils.clamp, rnd = (a, b) => a + Math.random() * (b - a);
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const ambient = scene.children.find(o => o.isAmbientLight);
  const fog = scene.fog;
  const mkTex = (w, draw, rx, ry) => {
    const c = document.createElement('canvas'); c.width = c.height = w; draw(c.getContext('2d'), w);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  };

  /* ---------- 어두운 복도 ---------- */
  const hall = { group: new THREE.Group(), walked: 0, zDoor: -70, sp: 5.2, grow: 0, lastZ: 0, N: 30 };
  hall.group.visible = false; scene.add(hall.group);
  {
    const tex = mkTex(256, (g, w) => {
      g.fillStyle = '#6c6c6c'; g.fillRect(0, 0, w, w);
      for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.1})`; g.fillRect(Math.random() * w, Math.random() * w, 2, 2); }
      g.strokeStyle = '#242424'; g.lineWidth = 4; g.strokeRect(0, 0, w, w);
    }, 8, 300);
    hall.tex = tex;
    hall.floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 600), new THREE.MeshStandardMaterial({ map: tex, color: 0x9a9a9a, roughness: 0.82 }));
    hall.floor.rotation.x = -Math.PI / 2; hall.floor.receiveShadow = true; hall.group.add(hall.floor);
    const pm = new THREE.MeshStandardMaterial({ color: 0x6a6a6a, roughness: 0.85 });
    const pg = new THREE.BoxGeometry(0.9, 7.4, 0.9).translate(0, 3.7, 0);
    hall.L = []; hall.R = [];
    for (let i = 0; i < hall.N; i++) for (const side of [-1, 1]) {
      const m = new THREE.Mesh(pg, pm); m.castShadow = true; m.receiveShadow = true; hall.group.add(m); (side < 0 ? hall.L : hall.R).push(m);
    }
    const wm = new THREE.MeshStandardMaterial({ color: 0x2e2e2e, roughness: 1, side: THREE.DoubleSide });
    hall.walls = [];
    for (const x of [-9, 9]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(600, 9), wm); w.rotation.y = Math.PI / 2; w.position.set(x, 4.5, 0); w.receiveShadow = true; hall.group.add(w); hall.walls.push(w); }
    // 끝의 문
    const door = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 5.6, 0.5), new THREE.MeshStandardMaterial({ color: 0x0e0e0e, roughness: 1 })); frame.position.y = 2.8;
    const slit = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 3.8), new THREE.MeshBasicMaterial({ color: 0xffffff })); slit.position.set(0, 2.7, 0.27);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 4.6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending })); glow.position.set(0, 2.7, 0.28);
    door.add(frame, slit, glow); hall.door = door; hall.group.add(door);
  }
  hall.enter = function () { this.walked = 0; this.zDoor = -70; this.sp = 5.2; this.grow = 0; this.lastZ = 0; };
  hall.update = function (dt, st) {
    const H = st.H, dz = H.z - this.lastZ; this.lastZ = H.z;
    if (dz < 0 && this.walked < 120) { this.walked += -dz; this.zDoor += 0.55 * dz; }          // 걸을수록 문이 멀어진다
    this.grow = Math.min(1, this.grow + dt / 6);
    const tgt = st.still > 8 ? 2.9 : 5.2;                                                  // 오래 머물면 기둥의 간격이 달라진다 (빛의 패턴이 바뀐다)
    this.sp += (tgt - this.sp) * (1 - Math.exp(-0.18 * dt));
    const zc = Math.round(H.z / this.sp) * this.sp, g = this.grow * this.grow * (3 - 2 * this.grow);
    for (let i = 0; i < this.N; i++) {
      const z = zc + (i - this.N / 2) * this.sp;
      this.L[i].position.set(-4.8, 0, z); this.R[i].position.set(4.8, 0, z);
      this.L[i].scale.y = this.R[i].scale.y = Math.max(0.001, g);
    }
    this.floor.position.z = Math.round(H.z / 2) * 2;
    this.door.position.set(0, 0, this.zDoor);
    for (const w of this.walls) if (w) w.position.z = H.z;
  };
  hall.atDoor = function (H) { return H.z - this.zDoor < 3.4 && Math.abs(H.x) < 3.6; };

  /* ---------- 떠 있는 큐브 ---------- */
  const cubes = { group: new THREE.Group(), items: [], dissolve: 0, t: 0 };
  cubes.group.visible = false; scene.add(cubes.group);
  {
    const room = new THREE.Mesh(new THREE.BoxGeometry(60, 22, 60), new THREE.MeshStandardMaterial({ color: 0x8a8a8a, roughness: 1, side: THREE.BackSide }));
    room.position.y = 11; room.receiveShadow = true; cubes.group.add(room); cubes.room = room;
    const cm = new THREE.MeshStandardMaterial({ color: 0xdcdcdc, roughness: 0.72 });
    const geo = new THREE.BoxGeometry(1, 1, 1);
    for (let i = 0; i < 18; i++) {
      const s = rnd(0.8, 3.4); let x, z; do { x = rnd(-18, 18); z = rnd(-18, 18); } while (Math.hypot(x, z) < 6);
      const y = rnd(s * 0.5 + 0.5, Math.min(5.0, 1.2 + s * 1.3));
      const m = new THREE.Mesh(geo, cm); m.castShadow = true; m.receiveShadow = true; m.rotation.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)); cubes.group.add(m);
      cubes.items.push({ m, s, bx: x, by: y, bz: z, x, y, z, ph: rnd(0, 6), spin: new THREE.Vector3(rnd(-0.12, 0.12), 0, rnd(-0.12, 0.12)), boost: 0 });
    }
  }
  cubes.enter = function () { this.dissolve = 0; this.t = 0; };
  cubes.update = function (dt, st) {
    this.t += dt; const H = st.H, P = st.P, d = this.dissolve;
    for (const it of this.items) {
      const dx = H.x - it.x, dz = H.z - it.z, dist = Math.hypot(dx, dz) || 0.01, R = 3.2 + it.s * 0.8;
      let near = 0;
      if (dist < R) { near = 1 - dist / R; it.x -= dx / dist * (R - dist) * 1.4 * dt; it.z -= dz / dist * (R - dist) * 1.4 * dt; }         // 가까이 가면 피한다
      else if (st.still > 6 && dist > R + 1) { it.x += dx / dist * 0.4 * dt; it.z += dz / dist * 0.4 * dt; }                                   // 가만히 있으면 다가온다
      else { it.x += (it.bx - it.x) * 0.12 * dt; it.z += (it.bz - it.z) * 0.12 * dt; }
      it.x = clamp(it.x, -23, 23); it.z = clamp(it.z, -23, 23);
      it.boost += (near * 4 - it.boost) * (1 - Math.exp(-2 * dt));
      it.y = it.by + Math.sin(this.t * 0.4 + it.ph) * 0.35 + near * 0.6 + d * 4;
      it.m.position.set(it.x, it.y, it.z);
      it.m.rotation.x += it.spin.x * (1 + it.boost) * dt; it.m.rotation.z += it.spin.z * (1 + it.boost) * dt;
      it.m.rotation.y += wrap(Math.atan2(P.x - it.x, P.z - it.z) - it.m.rotation.y) * 0.18 * dt;                                              // 그림자를 바라본다
      it.m.scale.setScalar(Math.max(0.001, it.s * (1 - d)));
    }
  };

  /* ---------- 거대한 구조물 ---------- */
  const core = { group: new THREE.Group(), amp: 0, near: 0, t: 0, pieces: [] };
  core.group.visible = false; scene.add(core.group);
  {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ color: 0x0d0d0d, roughness: 0.55, metalness: 0.1 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; core.group.add(floor);
    for (let i = 0; i < 26; i++) {
      const r = 4.2 + i * 0.95;
      for (let s = 0; s < 4; s++) {
        let a = -r; const end = r;
        while (a < end - 0.4) {
          const len = Math.min(end - a, rnd(2.5, 9));
          if (Math.random() > 0.14) {
            const c = a + len / 2;
            core.pieces.push(s === 0 ? { x: c, z: r, len, h: true } : s === 1 ? { x: r, z: c, len, h: false } : s === 2 ? { x: c, z: -r, len, h: true } : { x: -r, z: c, len, h: false });
          }
          a += len + rnd(0.35, 1.1);
        }
      }
    }
    core.lines = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0x9a9a9a }), core.pieces.length);
    core.lines.instanceMatrix.setUsage(THREE.DynamicDrawUsage); core.lines.frustumCulled = false; core.group.add(core.lines);
    core.dummy = new THREE.Object3D();
    core.plinth = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.2, 4.4), new THREE.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 0.8 }));
    core.plinth.position.y = 1.1; core.plinth.castShadow = true; core.plinth.receiveShadow = true; core.group.add(core.plinth);
    core.sphere = new THREE.Mesh(new THREE.SphereGeometry(0.95, 48, 32), new THREE.MeshStandardMaterial({ color: 0xb4b4b4, roughness: 0.32, metalness: 0.35, emissive: 0x000000 }));
    core.sphere.castShadow = true; core.group.add(core.sphere);
    core.pl = new THREE.PointLight(0xffffff, 0, 18, 2); core.group.add(core.pl);
    const bm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    core.beam = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 24, 32, 1, true), bm); core.beam.position.y = 12; core.group.add(core.beam);
    core.rays = [];
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(rnd(0.05, 0.16), 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: rnd(0.05, 0.12), depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      const an = rnd(0, Math.PI * 2), rr = rnd(0, 2.2); m.position.set(Math.cos(an) * rr, 12, Math.sin(an) * rr); m.rotation.y = rnd(0, 3); core.group.add(m); core.rays.push(m);
    }
  }
  core.enter = function () { this.amp = 0; this.near = 0; };
  core.dist = function (H) { return Math.hypot(H.x, H.z); };
  core.update = function (dt, st) {
    this.t += dt; const H = st.H, T = this.t, d = this.dummy;
    const tgt = clamp(H.speed / 2.2, 0, 1.4);                                               // 움직이면 선들이 물결치고, 가만히 있으면 안정된다
    this.amp += (tgt - this.amp) * (1 - Math.exp(-(tgt > this.amp ? 2.2 : 0.5) * dt));
    const dh = this.dist(H); this.near += (clamp(1 - dh / 9, 0, 1) - this.near) * (1 - Math.exp(-1.2 * dt));
    for (let i = 0; i < this.pieces.length; i++) {
      const p = this.pieces[i], dd = Math.hypot(p.x - H.x, p.z - H.z);
      const rip = (this.amp * Math.sin(dd * 1.6 - T * 2.6) + 0.1 * Math.sin(dd * 0.6 - T * 0.7)) * Math.exp(-dd * 0.06);
      const off = rip * 0.28;
      d.position.set(p.x + (p.h ? 0 : off), 0.012 + Math.abs(rip) * 0.03, p.z + (p.h ? off : 0));
      d.scale.set(p.h ? p.len : 0.09 * (1 + 0.7 * Math.abs(rip)), 0.012, p.h ? 0.09 * (1 + 0.7 * Math.abs(rip)) : p.len);
      d.rotation.set(0, 0, 0); d.updateMatrix(); this.lines.setMatrixAt(i, d.matrix);
    }
    this.lines.instanceMatrix.needsUpdate = true;
    const lift = this.near * 1.2 + Math.sin(T * 0.6) * 0.05;                                 // 다가갈수록 구가 깨어난다
    this.sphere.position.set(0, 2.2 + 0.95 + lift, 0); this.sphere.rotation.y += dt * (0.2 + this.near);
    this.sphere.material.emissive.setScalar(this.near * 0.35);
    this.pl.position.set(0, 3.6 + lift, 0); this.pl.intensity = this.near * 70;
    this.beam.material.opacity = 0.04 + 0.1 * this.near;
    for (const r of this.rays) r.material.opacity = (0.03 + 0.1 * this.near) * (0.6 + 0.4 * Math.sin(T * 0.9 + r.position.x * 7));
  };

  /* ---------- 공간 전환 (보이기 · 안개 · 환경광) ---------- */
  const SET = {
    void:  { fog: [20, 64], amb: 0.012, floor: true,  floorColor: 0x858585 },
    hall:  { fog: [10, 52], amb: 0.075,  floor: false },
    cubes: { fog: [26, 90], amb: 0.26,  floor: true,  floorColor: 0x9c9c9c },
    core:  { fog: [9, 50],  amb: 0.01,  floor: false },
  };
  function apply(id) {
    const c = SET[id];
    hall.group.visible = id === 'hall'; cubes.group.visible = id === 'cubes'; core.group.visible = id === 'core';
    world.floor.visible = c.floor; if (c.floorColor) world.floor.material.color.setHex(c.floorColor);
    fog.near = c.fog[0]; fog.far = c.fog[1]; if (ambient) ambient.intensity = c.amb;
  }
  /* 큐브 방이 분해될 때: 방이 서서히 어두워진다 */
  function dissolveLook(p) { if (ambient) ambient.intensity = SET.cubes.amb * (1 - p); fog.near = SET.cubes.fog[0] * (1 - 0.6 * p); fog.far = SET.cubes.fog[1] * (1 - 0.5 * p); }

  return {
    hall, cubes, core, apply, dissolveLook,
    update(id, dt, st) { if (id === 'hall') hall.update(dt, st); else if (id === 'cubes') cubes.update(dt, st); else if (id === 'core') core.update(dt, st); },
  };
}
