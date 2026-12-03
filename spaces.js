/* =========================================================
   THE OTHER ME — 공간들
   하나의 연속된 경험 안에서 서로 다른 구조·명암·스케일을 가진 공간들.
   공간은 배경이 아니라 규칙을 가진다. 그림자 시스템(index.html)은 모든 공간에서 그대로 작동한다.

   hall   어두운 복도     — 반복되는 기둥과 빛 · 걸을수록 비정상적으로 길어지는 복도 · 끝의 문
   cubes  떠 있는 큐브    — 가까이 가면 피하고, 가만히 있으면 다가오고, 그림자를 바라본다
   core   거대한 구조물   — 바닥의 선들이 움직임에 물결치고, 중앙의 작은 구가 다가갈수록 깨어난다
   office 안개 낀 사무실  — 하나의 공간이 정전·기둥·복도·서 있는 것으로 바뀌었다 돌아온다 (카메라 고정)
   ink    먹 삽화의 방    — 흑백 삽화 여섯 장면(거울·그림자 리본·거대한 등·계단·문 안의 문·절벽)이 차례로 넘어간다
   (void  비어 있는 공간  — index.html의 기본 공간)

   모든 공간은 같은 좌표계와 같은 스포트라이트를 쓴다. 한 번에 하나만 보인다.
   ========================================================= */
export function createSpaces(THREE, scene, world, Figure) {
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


  /* ---------- 사무실 (하나의 공간, 다섯 가지 얼굴) ---------- */
  const office = { group: new THREE.Group(), t: 0, seq: [], stepT: 0, cur: 'O', nEv: 0, nextEv: 12, walked: 0, lastZ: 0, runT: 0, limX: 24, rot: 0, figs: [], pil: [], cyc: ['S', 'P', 'Q'], ci: 0 };
  office.group.visible = false; scene.add(office.group);
  const LOOKS = {
    O: { fc: 0xbdbdb8, fn: 10, ff: 125, amb: 0.9, win: 1, pil: 0, wall: 0, line: 0, pan: 0, fig: 0 },   // 안개 낀 빈 사무실
    P: { fc: 0xc4c4c0, fn: 5, ff: 48, amb: 1.1, win: 0, pil: 1, wall: 0, line: 0, pan: 1, fig: 0 },     // 끝없는 기둥
    Q: { fc: 0xbdbdb8, fn: 4, ff: 50, amb: 0.95, win: 0, pil: 0, wall: 1, line: 0, pan: 0, fig: 0 },    // 문들의 복도
    R: { fc: 0x0c0c0c, fn: 4, ff: 40, amb: 0.16, win: 0, pil: 0, wall: 0, line: 1, pan: 1, fig: 0 },    // 정전
    S: { fc: 0xcfcfcb, fn: 14, ff: 85, amb: 0.95, win: 1, pil: 0, wall: 0, line: 0, pan: 0, fig: 1 },   // 멀리 서 있는 것
  };
  office.v = { ...LOOKS.O }; office.col = new THREE.Color(LOOKS.O.fc);
  {
    const ceilT = mkTex(128, (c, w) => { c.fillStyle = '#d8d8d4'; c.fillRect(0, 0, w, w); for (let i = 0; i < 1600; i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * 0.06})`; c.fillRect(Math.random() * w, Math.random() * w, 2, 2); } c.strokeStyle = '#8c8c88'; c.lineWidth = 3; c.strokeRect(0, 0, w, w); }, 30, 40);
    const carT = mkTex(256, (c, w) => { c.fillStyle = '#7a7a76'; c.fillRect(0, 0, w, w); for (let i = 0; i < 9000; i++) { const v = Math.floor(rnd(-30, 30)); c.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${Math.abs(v) / 400})`; c.fillRect(Math.random() * w, Math.random() * w, 2, 2); } }, 40, 40);
    const G = office.group, M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, ...o });
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(80, 200), M(0xffffff, { map: ceilT, side: THREE.DoubleSide })); ceil.rotation.x = -Math.PI / 2; ceil.position.set(0, 5, -60); G.add(ceil);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(80, 200), M(0xffffff, { map: carT, roughness: 1 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, -60); fl.receiveShadow = true; G.add(fl);
    const pg = new THREE.BoxGeometry(1.1, 5, 1.1).translate(0, 2.5, 0), pm = M(0xe4e4e0);
    for (const x of [-16, 16]) for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(pg, pm); b.position.set(x, 0, 2 - i * 14); b.castShadow = true; b.receiveShadow = true; G.add(b); office.pil.push(b.position); }
    // 하얀 창 (양옆)
    office.winM = new THREE.MeshBasicMaterial({ color: 0xffffff }); office.wins = [];
    for (const x of [-26, 26]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(200, 4.4), office.winM); w.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; w.position.set(x, 2.6, -60); G.add(w); office.wins.push(w); }
    // 끝의 어두운 문
    const door = new THREE.Mesh(new THREE.BoxGeometry(5, 6.5, 0.4), new THREE.MeshBasicMaterial({ color: 0x3a3e3c })); door.position.set(0, 3.25, -86); G.add(door);
    // 기둥 격자 (끝없는 기둥)
    office.grid = new THREE.Group(); office.grid.scale.y = 0.001; office.grid.visible = false; G.add(office.grid);
    const gg = new THREE.BoxGeometry(0.9, 4.8, 0.9).translate(0, 2.4, 0), gm = M(0xf0f0ec);
    for (let i = -5; i <= 5; i++) for (let j = 0; j < 17; j++) if (i !== 0) { const b = new THREE.Mesh(gg, gm); b.position.set(i * 9, 0, 6 - j * 9); office.grid.add(b); office.pil.push(b.position); }
    // 문들의 복도 (벽이 양옆에서 밀려 들어온다)
    office.walls = []; const wm = M(0xdcdcd8), dm = M(0x3a3d3b);
    for (const s of [-1, 1]) {
      const wl = new THREE.Group(); wl.visible = false; G.add(wl); wl.userData.s = s;
      const wb = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5, 200), wm); wb.position.set(0, 2.5, -80); wb.receiveShadow = true; wl.add(wb);
      for (let i = 0; i < 14; i++) {
        const open = i === 6 && s === 1;
        const d = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.3, 1.2), open ? new THREE.MeshBasicMaterial({ color: 0xffffff }) : dm); d.position.set(-s * 0.2, 1.15, -4 - i * 7); if (open) d.rotation.y = 0.9; wl.add(d);
      }
      office.walls.push(wl);
    }
    // 정전 때의 바닥 선과 형광등 한 줄
    office.lines = new THREE.Group(); office.lines.visible = false; G.add(office.lines);
    for (const x of [-3.4, 3.4]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 200), new THREE.MeshBasicMaterial({ color: 0xe8e8e8 })); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.02, -80); office.lines.add(l); }
    office.pans = new THREE.Group(); office.pans.visible = false; G.add(office.pans);
    for (let j = 0; j < 12; j++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ color: j % 5 === 3 ? 0x555555 : 0xffffff })); l.rotation.x = Math.PI / 2; l.position.set(0, 4.95, 4 - j * 9); office.pans.add(l); }
    // 멀리 서 있는 검은 형체
    for (let i = 0; i < 2; i++) {
      const m = new THREE.MeshBasicMaterial({ color: 0x050505, transparent: true });
      const f = new Figure(m).setVisibleBody(); f.root.traverse(o => { if (o.isMesh) o.material = m; }); f.root.visible = false; scene.add(f.root);
      office.figs.push({ f, m, x: 0, z: 0, i, on: false });
    }
  }
  office.enter = function () { this.t = 0; this.seq = []; this.stepT = 0; this.nEv = 0; this.nextEv = 12; this.walked = 0; this.lastZ = 14; this.runT = 0; this.cur = 'O'; this.v = { ...LOOKS.O }; this.col.setHex(LOOKS.O.fc); this.figs.forEach(g => { g.on = false; g.f.root.visible = false; }); };
  const SNAP = 40, EASE = 1.3;
  office.play = function (seq) { this.seq = seq.slice(); this.stepT = 0; this.began = false; this.nEv++; };
  office.blackout = function () {                                   // 정전 → 불이 켜지면 다른 얼굴 → 다시 돌아온다
    const X = this.cyc[this.ci++ % 3];
    this.play([{ l: 'R', d: 0.1, s: 1 }, { l: 'O', d: 0.08, s: 1 }, { l: 'R', d: 0.16, s: 1 }, { l: 'O', d: 0.05, s: 1 }, { l: 'R', d: 5.5, s: 1 },
      { l: X, d: 8, s: 1, on: X === 'S' ? () => this.spawn() : null },
      { l: 'R', d: 0.12, s: 1 }, { l: X, d: 0.1, s: 1 }, { l: 'R', d: 0.1, s: 1 }, { l: 'O', d: 0.7, s: 0 }]);
  };
  office.gentle = function (X) {
    this.play([{ l: X, d: 8, s: 0, on: X === 'S' ? () => this.spawn() : null }, { l: 'R', d: 0.14, s: 1 }, { l: 'O', d: 0.1, s: 1 }, { l: 'R', d: 0.18, s: 1 }, { l: 'O', d: 0.7, s: 0 }]);
  };
  office.spawn = function () {
    const H = this.H; this.figs.forEach((g, i) => { g.x = i ? 8 : -7; g.z = Math.max(-80, H.z - (i ? 36 : 25)); g.on = true; g.f.root.visible = true; });
  };
  office.update = function (dt, st) {
    this.t += dt; const H = st.H; this.H = H;
    const dz = H.z - this.lastZ; this.lastZ = H.z; this.walked += Math.abs(dz);
    this.runT = H.run > 0.6 ? this.runT + dt : Math.max(0, this.runT - dt * 2);
    // 연출 감독
    let rate = EASE;
    if (this.seq.length) {
      const sp = this.seq[0]; if (!this.began) { this.began = true; if (sp.on) sp.on(); }
      this.cur = sp.l; rate = sp.s ? SNAP : EASE; this.stepT += dt;
      if (this.stepT >= sp.d) { this.seq.shift(); this.stepT = 0; this.began = false; if (!this.seq.length) this.nextEv = this.t + 16; }
    } else {
      this.cur = 'O';
      if (this.t > this.nextEv) {
        if (this.nEv === 0) this.blackout();
        else if (this.runT > 3) this.blackout();                               // 달리면 불이 나간다
        else if (st.still > 7 && H.z > -55) this.gentle('S');                  // 오래 서 있으면 멀리 무언가 서 있다
        else if (this.walked > 38) { this.walked = 0; this.gentle(this.nEv % 2 ? 'P' : 'Q'); }   // 걷다 보면 공간이 변한다
        else if (this.t > this.nextEv + 30) this.blackout();
      }
    }
    const L = LOOKS[this.cur], v = this.v, k = 1 - Math.exp(-rate * dt), k2 = 1 - Math.exp(-(rate > 10 ? SNAP : 1.2) * dt);
    for (const key of ['fn', 'ff', 'amb', 'win', 'line', 'pan', 'fig']) v[key] += (L[key] - v[key]) * k;
    for (const key of ['pil', 'wall']) v[key] += (L[key] - v[key]) * k2;
    this.col.lerp(new THREE.Color(L.fc), k);
    scene.fog.color.copy(this.col); scene.background.copy(this.col); scene.fog.near = v.fn; scene.fog.far = v.ff;
    if (ambient) ambient.intensity = v.amb;
    this.winM.color.setScalar(v.win); this.wins.forEach(w => { w.visible = v.win > 0.02; });
    this.grid.visible = v.pil > 0.01; this.grid.scale.y = Math.max(0.001, v.pil);
    const wx = 30 - 25 * v.wall; this.limX = Math.min(24, wx - 0.8);
    this.walls.forEach(w => { w.visible = v.wall > 0.01; w.position.set(w.userData.s * wx, 0, 0); });
    this.lines.visible = v.line > 0.5; this.pans.visible = v.pan > 0.5;
    // 서 있는 것들: 가만히 있으면 한 걸음씩 다가오고, 움직이면 멈춘다
    for (const g of this.figs) {
      g.m.opacity = clamp(v.fig * 1.4, 0, 1); if (v.fig < 0.02) { g.on = false; g.f.root.visible = false; }
      if (!g.on) continue;
      const dx = H.x - g.x, dzz = H.z - g.z, d = Math.hypot(dx, dzz) || 1;
      if (st.still > 1.5 && d > 9) { g.x += dx / d * 0.45 * dt; g.z += dzz / d * 0.45 * dt; }
      g.f.apply({ x: g.x, z: g.z, yaw: Math.atan2(dx, dzz), phase: 0, amp: 0, t: 1, run: 0, y: 0, lean: 0.1, headTilt: g.i ? -0.5 : 0.45 + Math.sin(this.t * 0.5) * 0.08 }, new THREE.Vector3(1.15, g.i ? 1.6 : 1.5, 1.15));
    }
  };
  office.collide = function (H) {                                    // 기둥은 지나갈 수 없다
    if (this.v.pil > 0.5) for (const p of this.pil) { const dx = H.x - p.x, dz = H.z - p.z, d = Math.hypot(dx, dz); if (d < 1.0) { const q = 1.0 / (d || 1); H.x = p.x + (d ? dx * q : 1); H.z = p.z + (d ? dz * q : 0); } }
  };
  office.atDoor = function (H) { return H.z < -82.5 && Math.abs(H.x) < 3; };

  /* ---------- 먹 삽화의 방 (여섯 장면이 책장처럼 넘어간다) ---------- */
  const PAPER = 0xe9e9e4, INKC = 0x0d0d0d;
  const I0 = world.cfg.intensity, A0 = world.cfg.angle;
  const ink = { group: new THREE.Group(), t: 0, idx: 0, tScene: 0, seen: 0, fl: -1, nxt: 0, limL: -14, needShift: false, done: false, S: [], still: 0 };
  ink.group.visible = false; scene.add(ink.group);
  const bas = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const SCN = [
    { bg: INKC, fn: 16, ff: 52 }, { bg: PAPER, fn: 30, ff: 95 }, { bg: PAPER, fn: 30, ff: 95 },
    { bg: INKC, fn: 16, ff: 52 }, { bg: INKC, fn: 16, ff: 52 }, { bg: PAPER, fn: 30, ff: 95 },
  ];
  const mkMan = (fill, edge, ew = 1.06) => {                          // 먹 실루엣 + 바깥 윤곽선
    const f = new Figure(bas(fill)).setVisibleBody(); const ms = []; f.root.traverse(m => { if (m.isMesh) ms.push(m); });
    ms.forEach(m => { m.material = bas(fill); m.castShadow = false; const h = new THREE.Mesh(m.geometry, bas(edge, { side: THREE.BackSide })); h.scale.setScalar(ew); m.add(h); });
    f.root.visible = false; scene.add(f.root); return f;
  };
  const pose = (f, x, z, yaw, sx, sy, o = {}) => f.apply({ x, z, yaw, phase: 0, amp: 0, t: 1, run: 0, y: 0, ...o }, new THREE.Vector3(sx, sy, sx));
  {
    const G = ink.group;
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: PAPER })); fl.rotation.x = -Math.PI / 2; fl.position.y = -0.002; G.add(fl); ink.floor = fl;
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.92 })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.012; sh.receiveShadow = true; G.add(sh);
    const grp = () => { const g = new THREE.Group(); g.visible = false; G.add(g); ink.S.push(g); return g; };
    // A. 원 속의 거울 — 검은 벽의 흰 원, 맞은편에서 나를 흉내 내는 늘어난 형체
    { const g = grp(); const d = new THREE.Mesh(new THREE.CircleGeometry(11, 64), bas(PAPER)); d.position.set(0, 9, -26); g.add(d);
      const m = mkMan(INKC, PAPER); g.userData = { m, mx: 0, st: 0, tilt: 0 }; }
    // B. 그림자를 끌고 가는 사람 — 지평선, 바닥을 가로지르는 검은 리본, 등을 돌린 먼 형체
    { const g = grp(); const hz = new THREE.Mesh(new THREE.PlaneGeometry(400, 0.14), bas(INKC)); hz.position.set(0, 0.07, -45); g.add(hz);
      const N = 14, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 2 * 3), 3));
      const idx = []; for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } geo.setIndex(idx);
      const rb = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: INKC, side: THREE.DoubleSide })); rb.frustumCulled = false; g.add(rb);
      const m = mkMan(INKC, PAPER, 1.0); g.userData = { rb, N, m, yaw: Math.PI, fx: 16, fz: -38 }; }
    // C. 거대한 그림자의 등 — 검고 거대한 언덕과 검은 해
    { const g = grp(); const h = new THREE.Mesh(new THREE.SphereGeometry(48, 64, 32), bas(INKC)); h.position.set(0, -41, -44); g.add(h);
      const sun = new THREE.Mesh(new THREE.CircleGeometry(3.4, 48), bas(INKC)); sun.position.set(26, 16, -70); g.add(sun); g.userData = { h, sun }; }
    // D. 계단 위와 아래 — 위에는 웅크린 작은 형체
    { const g = grp(); const st = []; for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(24, 1.1, 2.4), bas(i % 2 ? 0xdcdcd7 : 0xf3f3ee)); b.position.set(0, (i + 1) * 1.1 - 0.55, -14 - i * 2.4); g.add(b); st.push(b); }
      const m = mkMan(INKC, PAPER); g.userData = { m, st, tx: 0 }; }
    // E. 문 안의 문 — 안으로 줄어드는 사각 틀
    { const g = grp(); const fr = []; for (let k = 0; k < 6; k++) { const sc = Math.pow(0.74, k), p = new THREE.Mesh(new THREE.PlaneGeometry(46 * sc, 32 * sc), bas(k % 2 ? INKC : PAPER)); p.position.set(0, 16 * sc - 3, -30 + k * 3); g.add(p); fr.push({ p, sc, k }); }
      const m = mkMan(PAPER, INKC); g.userData = { fr, m, inv: false, ti: 0 }; }
    // F. 절벽의 둘 — 검은 벼랑 끝에 앉은 형체와 서 있는 길쭉한 형체
    { const g = grp(); const c = new THREE.Mesh(new THREE.BoxGeometry(70, 30, 70), bas(INKC)); c.position.set(-39, -14.97, -22); g.add(c);
      const a = mkMan(INKC, PAPER), b = mkMan(INKC, PAPER); g.userData = { a, b, lean: 0 }; }
  }
  ink.show = function (i) {
    this.idx = i; this.tScene = this.t; const c = SCN[i];
    this.S.forEach((g, k) => { g.visible = k === i; const u = g.userData; if (u) for (const key of ['m', 'a', 'b']) if (u[key]) u[key].root.visible = k === i; });
    scene.background.setHex(c.bg); fog.color.setHex(c.bg); fog.near = c.fn; fog.far = c.ff; this.limL = i === 5 ? -2 : -14;
  };
  ink.enter = function () { this.t = 0; this.seen = 0; this.fl = -1; this.done = false; this.needShift = false; this.show(0); };
  ink.next = function () {
    if (this.fl >= 0) return;
    this.seen++; if (this.seen >= 6) { this.done = true; return; }
    this.fl = 0; this.pend = this.seen; this.needShift = true;
    this.S.forEach(g => { g.visible = false; const u = g.userData; if (u) for (const key of ['m', 'a', 'b']) if (u[key]) u[key].root.visible = false; });
  };
  ink.update = function (dt, st) {
    this.t += dt; const H = st.H, P = st.P, T = this.t, k1 = a => 1 - Math.exp(-a * dt);
    if (this.fl >= 0) {                                              // 장면이 넘어가는 순간: 종이가 번쩍인다
      this.fl += dt; const q = Math.floor(this.fl / 0.11);
      const c = [INKC, PAPER, INKC, PAPER][Math.min(3, q)]; scene.background.setHex(c); fog.color.setHex(c);
      if (this.fl >= 0.46) { this.fl = -1; this.show(this.pend); }
      return;
    }
    if (T - this.tScene > 26 || (H.z < -10.5 && T - this.tScene > 4)) this.next();
    const g = this.S[this.idx], u = g.userData, still = st.still;
    if (this.idx === 0) {                                           // 거울: 나를 늦게 따라 하고, 오래 멈추면 길게 늘어나 고개를 꺾는다
      u.mx += (-H.x - u.mx) * k1(2.2); u.st += ((still > 5 ? 1 : 0) - u.st) * k1(0.6);
      pose(u.m, u.mx, -17, 0, 1.55, 2.0 + 1.1 * u.st, { phase: H.phase + 0.5, amp: H.amp * 0.85, headTilt: Math.sin(T * 0.4) * 0.25 - 0.9 * u.st, lean: 0.25 * u.st });
    } else if (this.idx === 1) {                                    // 리본: 달리면 멀리 선 이가 돌아본다
      u.yaw += ((H.run > 0.4 ? 0.35 : Math.PI) - u.yaw) * k1(0.7);
      pose(u.m, u.fx, u.fz, u.yaw, 1.4, 2.0, { headTilt: 0.5, lean: 0.08 });
      const pos = u.rb.geometry.attributes.position, N = u.N, fx = u.fx, fz = u.fz;
      for (let i = 0; i < N; i++) {
        const q = i / (N - 1), x = H.x + (fx - H.x) * q + Math.sin(q * 3.1 + T * 0.5) * 2.2 * q * (1 - q) * 2, z = H.z + (fz - H.z) * q, w = 0.55 * (1 - q) + 0.03;
        pos.setXYZ(i * 2, x - w, 0.02, z); pos.setXYZ(i * 2 + 1, x + w, 0.02, z);
      }
      pos.needsUpdate = true;
    } else if (this.idx === 2) {                                    // 등: 숨 쉬듯 부풀고, 검은 해가 천천히 가라앉는다
      u.h.scale.y = 1 + 0.025 * Math.sin(T * 1.2) * (1 + H.speed * 0.4); u.sun.position.y = 16 - 5 * Math.min(1, (T - this.tScene) / 24);
      u.sun.scale.setScalar(1 + 0.25 * Math.min(1, (T - this.tScene) / 24));
    } else if (this.idx === 3) {                                    // 계단: 위의 작은 형체가 아래의 나를 내려다보며 따라 웅크리거나 일어난다
      u.tx += (H.x * 0.5 - u.tx) * k1(1.2);
      pose(u.m, u.tx, -14 - 7 * 2.4, 0, 0.85, 0.85, { y: 8.8, crouch: still > 3 ? 1 : 0, armsUp: still > 3 ? 0 : 0.6, headTilt: 0.4, phase: H.phase, amp: H.amp * 0.4 });
    } else if (this.idx === 4) {                                    // 문: 틀이 숨 쉬고, 오래 멈추면 흑백이 뒤집힌다
      u.ti += dt; if (still > 4 && u.ti > 0.9) { u.inv = !u.inv; u.ti = 0; }
      if (still < 1 && u.inv && u.ti > 0.5) { u.inv = false; u.ti = 0; }
      for (const f of u.fr) { const s = f.sc * (1 + 0.025 * Math.sin(T * 0.8 - f.k * 0.8)); f.p.scale.setScalar(s / f.sc); f.p.material.color.setHex((f.k % 2 === 0) !== u.inv ? PAPER : INKC); }
      pose(u.m, 0, -13.5, 0, 0.7, 0.72, { headTilt: Math.sin(T * 0.5) * 0.3 });
    } else {                                                        // 절벽: 앉은 형체는 바다를 보고, 서 있는 형체는 내게 기울어진다
      const dx = H.x - -3.2, dz = H.z - -12, d = Math.hypot(dx, dz); u.lean += ((clamp(1 - d / 14, 0, 1)) - u.lean) * k1(1.0);
      pose(u.a, -5.6, -14, Math.PI / 2, 1.5, 1.7, { sit: 1, headTilt: 0.1 });
      pose(u.b, -3.2, -12, Math.PI / 2 - u.lean * 1.2, 1.2, 2.3, { headTilt: -0.8 + u.lean * 0.5, lean: 0.25 + u.lean * 0.3, phase: 0, amp: 0 });
    }
  };

  /* ---------- 공간 전환 (보이기 · 안개 · 환경광) ---------- */
  const SET = {
    void:  { fog: [20, 64], amb: 0.012, floor: true,  floorColor: 0x858585 },
    hall:  { fog: [10, 52], amb: 0.075,  floor: false },
    cubes: { fog: [26, 90], amb: 0.26,  floor: true,  floorColor: 0x9c9c9c },
    core:  { fog: [9, 50],  amb: 0.01,  floor: false },
    office: { fog: [10, 125], amb: 0.9, floor: false },
    ink: { fog: [16, 52], amb: 0.1, floor: false },
  };
  function apply(id) {
    const c = SET[id];
    hall.group.visible = id === 'hall'; cubes.group.visible = id === 'cubes'; core.group.visible = id === 'core'; office.group.visible = id === 'office'; ink.group.visible = id === 'ink';
    world.renderer.toneMapping = id === 'ink' ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
    world.cfg.intensity = id === 'ink' ? 70 : I0; world.spot.angle = id === 'ink' ? 1.15 : A0;
    if (id !== 'ink') ink.S.forEach(g => { const u = g.userData; if (u) for (const key of ['m', 'a', 'b']) if (u[key]) u[key].root.visible = false; });
    if (id !== 'office') { fog.color.setHex(0); scene.background.setHex(0); office.figs.forEach(g => { g.f.root.visible = false; g.on = false; }); }
    world.floor.visible = c.floor; if (c.floorColor) world.floor.material.color.setHex(c.floorColor);
    fog.near = c.fog[0]; fog.far = c.fog[1]; if (ambient) ambient.intensity = c.amb;
  }
  /* 큐브 방이 분해될 때: 방이 서서히 어두워진다 */
  function dissolveLook(p) { if (ambient) ambient.intensity = SET.cubes.amb * (1 - p); fog.near = SET.cubes.fog[0] * (1 - 0.6 * p); fog.far = SET.cubes.fog[1] * (1 - 0.5 * p); }

  return {
    hall, cubes, core, office, ink, apply, dissolveLook,
    update(id, dt, st) { if (id === 'hall') hall.update(dt, st); else if (id === 'cubes') cubes.update(dt, st); else if (id === 'core') core.update(dt, st); else if (id === 'office') office.update(dt, st); else if (id === 'ink') ink.update(dt, st); },
  };
}
