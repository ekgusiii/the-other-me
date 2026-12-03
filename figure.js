// THE OTHER ME — 하나의 캐릭터, 여섯 가지 상태 (A~F)
// 뼈대(관절 그룹)는 하나. 상태가 바뀌면 그 위에 얹는 "겉모습(skin)"만 바뀐다.
import * as THREE from 'three';

export const STYLES = { A: '기본형', B: '실루엣형', C: '후드형', D: '조각상형', E: '와이어프레임형', F: '파편형' };

/* =========================================================
   loft — 타원 단면을 쌓아 올려 만든 부드러운 몸 조각
   sections: [{ y, rx, rz, cx?, cz? }] (y축을 따라)
   ========================================================= */
const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };

export function loft(sections, { seg = 16, sub = 1 } = {}) {
  const sec = sections.map(s => ({ cx: 0, cz: 0, ...s }));
  const S = [];
  for (let i = 0; i < sec.length - 1; i++) {
    const a = sec[i], b = sec[i + 1], p0 = sec[Math.max(0, i - 1)], p3 = sec[Math.min(sec.length - 1, i + 2)];
    for (let k = 0; k < sub; k++) {
      const t = k / sub;
      S.push({
        y: a.y + (b.y - a.y) * t,
        rx: Math.max(0.003, sub > 1 ? cr(p0.rx, a.rx, b.rx, p3.rx, t) : a.rx + (b.rx - a.rx) * t),
        rz: Math.max(0.003, sub > 1 ? cr(p0.rz, a.rz, b.rz, p3.rz, t) : a.rz + (b.rz - a.rz) * t),
        cx: a.cx + (b.cx - a.cx) * t, cz: a.cz + (b.cz - a.cz) * t,
      });
    }
  }
  S.push(sec[sec.length - 1]);
  const rings = S.length, cols = seg + 1;
  const pos = new Float32Array(rings * cols * 3), uv = new Float32Array(rings * cols * 2);
  const y0 = S[0].y, y1 = S[rings - 1].y;
  for (let r = 0; r < rings; r++) for (let j = 0; j < cols; j++) {
    const a = (j / seg) * Math.PI * 2, i = r * cols + j, s = S[r];
    pos[i*3] = s.cx + s.rx * Math.cos(a); pos[i*3+1] = s.y; pos[i*3+2] = s.cz + s.rz * Math.sin(a);
    uv[i*2] = j / seg; uv[i*2+1] = (s.y - y0) / (y1 - y0 || 1);
  }
  const idx = [];
  for (let r = 0; r < rings - 1; r++) for (let j = 0; j < seg; j++) {
    const a = r * cols + j, b = a + cols, c = a + 1, d = b + 1; idx.push(a, b, c, c, b, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals();
  // 바깥을 향하는지 확인
  const mid = Math.floor(rings / 2) * cols; if (g.attributes.normal.array[mid * 3] < 0) {
    for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
    g.setIndex(idx); g.computeVertexNormals();
  }
  // 이음새 법선 맞추기
  const n = g.attributes.normal.array;
  for (let r = 0; r < rings; r++) {
    const i0 = r * cols * 3, iN = i0 + seg * 3;
    const x = n[i0] + n[iN], y = n[i0+1] + n[iN+1], z = n[i0+2] + n[iN+2], l = Math.hypot(x, y, z) || 1;
    n[i0] = n[iN] = x / l; n[i0+1] = n[iN+1] = y / l; n[i0+2] = n[iN+2] = z / l;
  }
  return g;
}

/* =========================================================
   사람 비율 (키 1.75)
   ========================================================= */
const SEC = {
  hips:  [{ y: -0.10, rx: .115, rz: .085 }, { y: -0.04, rx: .17, rz: .11 }, { y: .03, rx: .175, rz: .115 }, { y: .09, rx: .15, rz: .105 }],
  torso: [{ y: .06, rx: .15, rz: .105 }, { y: .12, rx: .142, rz: .10 }, { y: .20, rx: .15, rz: .105 }, { y: .28, rx: .163, rz: .116 },
          { y: .36, rx: .178, rz: .123 }, { y: .44, rx: .185, rz: .125 }, { y: .50, rx: .175, rz: .108 }, { y: .545, rx: .11, rz: .078 },
          { y: .58, rx: .056, rz: .058 }, { y: .62, rx: .05, rz: .052 }, { y: .64, rx: .012, rz: .012 }],
  neck:  [{ y: .50, rx: .062, rz: .062 }, { y: .60, rx: .05, rz: .052 }, { y: .66, rx: .045, rz: .048 }, { y: .67, rx: .012, rz: .012 }],
  head:  [{ y: 0, rx: .035, rz: .04, cz: .012 }, { y: .03, rx: .066, rz: .076, cz: .008 }, { y: .08, rx: .08, rz: .092 }, { y: .14, rx: .088, rz: .10, cz: -.005 },
          { y: .19, rx: .08, rz: .09, cz: -.008 }, { y: .225, rx: .05, rz: .06, cz: -.008 }, { y: .24, rx: .012, rz: .014, cz: -.008 }],
  thigh: [{ y: 0, rx: .086, rz: .09 }, { y: -.10, rx: .083, rz: .088 }, { y: -.24, rx: .068, rz: .072 }, { y: -.37, rx: .053, rz: .058 }, { y: -.44, rx: .05, rz: .052 }],
  shin:  [{ y: 0, rx: .05, rz: .054 }, { y: -.09, rx: .054, rz: .062, cz: -.006 }, { y: -.22, rx: .048, rz: .054 }, { y: -.36, rx: .036, rz: .04 }, { y: -.42, rx: .034, rz: .036 }],
  upper: [{ y: 0, rx: .048, rz: .05 }, { y: -.08, rx: .046, rz: .048 }, { y: -.20, rx: .037, rz: .04 }, { y: -.29, rx: .034, rz: .035 }],
  fore:  [{ y: 0, rx: .035, rz: .037 }, { y: -.07, rx: .038, rz: .04 }, { y: -.18, rx: .029, rz: .032 }, { y: -.26, rx: .024, rz: .027 }],
  hand:  [{ y: 0, rx: .026, rz: .02 }, { y: -.04, rx: .034, rz: .017 }, { y: -.10, rx: .026, rz: .013 }, { y: -.135, rx: .008, rz: .008 }],
  foot:  [{ y: -.05, rx: .03, rz: .032 }, { y: .02, rx: .04, rz: .036 }, { y: .12, rx: .045, rz: .03 }, { y: .20, rx: .036, rz: .02 }, { y: .225, rx: .01, rz: .01 }],
};
const sleeve = SEC.upper.filter(s => s.y >= -0.12).concat([{ y: -0.15, rx: .042, rz: .044 }]);
const shirtTorso = SEC.torso.filter(s => s.y <= .545).concat([{ y: .575, rx: .07, rz: .07 }, { y: .6, rx: .06, rz: .062 }]);

/* =========================================================
   재질
   ========================================================= */
const std = (color, rough = 0.6, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...extra });
let _bump = null;
function bumpTex() {
  if (_bump) return _bump;
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'), img = g.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { const v = 128 + (Math.random() - 0.5) * 255; img.data[i*4] = img.data[i*4+1] = img.data[i*4+2] = v; img.data[i*4+3] = 255; }
  g.putImageData(img, 0, 0);
  _bump = new THREE.CanvasTexture(c); _bump.wrapS = _bump.wrapT = THREE.RepeatWrapping; _bump.repeat.set(3, 5);
  return _bump;
}
const GHOST = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
const GHOST_WIRE = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, wireframe: true });   // 그림자 맵에서도 선으로만 그려진다

const mix = (a, b, t) => a + (b - a) * t;
const smooth = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

/* =========================================================
   Figure
   pose: { x, z, yaw, phase, amp, t, run, sit, armsUp, lean, headYaw, headTilt }
   ========================================================= */
export class Figure {
  /** arg: (옛 코드 호환) colorWrite=false 재질이면 그림자 전용 분신 */
  constructor(arg) {
    this.ghost = !!(arg && arg.colorWrite === false);
    this.cast = false; this.recv = !this.ghost;
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body);
    this.pelvis = new THREE.Group(); this.pelvis.position.y = 0.93; this.body.add(this.pelvis);
    this.torso = new THREE.Group(); this.pelvis.add(this.torso);
    this.head = new THREE.Group(); this.head.position.y = 0.60; this.torso.add(this.head);
    const arm = side => {
      const sh = new THREE.Group(); sh.position.set(0.21 * side, 0.52, 0); this.torso.add(sh);
      const el = new THREE.Group(); el.position.y = -0.29; sh.add(el); return { sh, el };
    };
    this.armL = arm(-1); this.armR = arm(1);
    const leg = side => {
      const hp = new THREE.Group(); hp.position.set(0.09 * side, -0.03, 0); this.pelvis.add(hp);
      const kn = new THREE.Group(); kn.position.y = -0.44; hp.add(kn); return { hp, kn };
    };
    this.legL = leg(-1); this.legR = leg(1);
    this.skin = null; this.old = null; this.style = null; this.fade = 1; this._last = performance.now();
    this.setStyle('A', true);
  }

  setShadowOnly() { this.cast = true; this.recv = false; this._flags(this.skin); this._flags(this.old); return this; }
  setVisibleBody() { this.cast = false; this.recv = true; this._flags(this.skin); this._flags(this.old); return this; }
  _flags(skin) { if (skin) skin.parts.forEach(p => { p.mesh.castShadow = this.cast; p.mesh.receiveShadow = this.recv; }); }

  /** 같은 캐릭터를 다른 상태로 바꾼다. 몸은 천천히 바뀌고, 그림자 분신은 즉시 바뀐다. */
  setStyle(key, instant = this.ghost) {
    if (!STYLES[key] || key === this.style) return;
    this._finish();
    const skin = this._build(key);
    if (this.skin && !instant) { this.old = this.skin; this.skin = skin; this.fade = 0; this._opacity(skin, 0); }
    else { if (this.skin) this._dispose(this.skin); this.skin = skin; }
    this.style = key; this._flags(skin);
  }
  _finish() { if (this.old) { this._dispose(this.old); this.old = null; } if (this.skin) this._opacity(this.skin, 1, true); this.fade = 1; }
  _opacity(skin, o, opaque = false) { if (!skin || this.ghost) return; skin.mats.forEach(m => { m.transparent = !opaque; m.opacity = opaque ? (m.userData.op ?? 1) : o * (m.userData.op ?? 1); }); }
  _dispose(skin) {
    skin.parts.forEach(p => { p.mesh.parent && p.mesh.parent.remove(p.mesh); p.mesh.geometry.dispose(); });
    skin.mats.forEach(m => m.dispose());
  }

  _build(key) {
    const skin = { parts: [], mats: new Set(), update: null };
    const ghost = this.ghost;
    const add = (parent, geo, mat, o = {}) => {
      const m = new THREE.Mesh(geo, ghost ? (key === 'E' ? GHOST_WIRE : GHOST) : mat);
      if (o.pos) m.position.set(...o.pos); if (o.rot) m.rotation.set(...o.rot); if (o.scale) m.scale.set(...o.scale);
      if (!ghost) skin.mats.add(mat);
      parent.add(m); skin.parts.push({ mesh: m, base: m.position.clone(), phase: Math.random() * 6.28 }); return m;
    };
    const L = (s, seg, sub) => loft(s, { seg, sub });
    const footGeo = (seg, sub) => { const g = loft(SEC.foot, { seg, sub }); g.rotateX(Math.PI / 2); return g; };
    const arms = [this.armL, this.armR], legs = [this.legL, this.legR];

    /* ----- 공통 몸 (A, B, C, D, E) ----- */
    const body = (m, o) => {
      const { seg, sub } = o, inf = o.inf || {};
      const sc = k => inf[k] ? [inf[k], 1, inf[k]] : undefined;
      add(this.pelvis, L(SEC.hips, seg, sub), m.hips, { scale: sc('hips') });
      add(this.torso, L(o.torsoSec || SEC.torso, seg, sub), m.torso, { scale: sc('torso') });
      if (m.neck) add(this.torso, L(SEC.neck, seg, sub), m.neck);
      if (m.head) add(this.head, L(SEC.head, seg, sub), m.head);
      arms.forEach(a => {
        add(a.sh, new THREE.SphereGeometry(0.052, seg, Math.max(6, seg / 2)), m.shoulder || m.upper);
        add(a.sh, L(SEC.upper, seg, sub), m.upper, { scale: sc('upper') });
        if (m.sleeve) add(a.sh, L(sleeve, seg, sub), m.sleeve, { scale: [1.1, 1, 1.1] });
        add(a.el, L(SEC.fore, seg, sub), m.fore, { scale: sc('fore') });
        add(a.el, L(SEC.hand, seg, sub), m.hand, { pos: [0, -0.26, 0] });
      });
      legs.forEach(l => {
        add(l.hp, L(SEC.thigh, seg, sub), m.thigh, { scale: sc('thigh') });
        add(l.kn, L(SEC.shin, seg, sub), m.shin, { scale: sc('shin') });
        add(l.kn, footGeo(seg, sub), m.foot, { pos: [0, -0.425, 0] });
      });
    };

    if (key === 'A') {                                  // 기본형: 익명적이고 중립적인 형태
      const m = std(0x8e8e8e, 0.6);
      body({ hips: m, torso: m, neck: m, head: m, upper: m, fore: m, hand: m, thigh: m, shin: m, foot: m }, { seg: 20, sub: 3 });
    }
    else if (key === 'B') {                             // 실루엣형: 사람의 비율, 얼굴 디테일 최소화
      const skinM = std(0x808080, 0.7), shirt = std(0x888888, 0.88, { side: THREE.DoubleSide }), pants = std(0x2a2a2d, 0.8), shoe = std(0x222224, 0.6), hair = std(0x161616, 0.6);
      body({ hips: pants, torso: shirt, neck: skinM, head: skinM, upper: skinM, sleeve: shirt, fore: skinM, hand: skinM, thigh: pants, shin: pants, foot: shoe },
        { seg: 20, sub: 3, torsoSec: shirtTorso, inf: { hips: 1.03, torso: 1.05, thigh: 1.05, shin: 1.06 } });
      add(this.head, new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), hair, { pos: [0, 0.125, -0.012], scale: [0.092, 0.118, 0.107], rot: [-0.32, 0, 0] });
    }
    else if (key === 'C') {                             // 후드형: 얼굴이 가려진 형태
      const hood = std(0x8c8c8c, 0.92, { side: THREE.DoubleSide }), pants = std(0x2a2a2d, 0.8), shoe = std(0x222224, 0.6), skinM = std(0x808080, 0.7);
      const dark = new THREE.MeshBasicMaterial({ color: 0x040404 });
      body({ hips: pants, torso: hood, upper: hood, fore: hood, hand: skinM, thigh: pants, shin: pants, foot: shoe, head: null },
        { seg: 20, sub: 3, torsoSec: shirtTorso, inf: { hips: 1.03, torso: 1.08, upper: 1.14, fore: 1.2, thigh: 1.05, shin: 1.06 } });
      add(this.torso, new THREE.TorusGeometry(0.085, 0.034, 10, 24), hood, { pos: [0, 0.585, 0.004], rot: [Math.PI / 2, 0, 0], scale: [1, 1.05, 1] });
      add(this.head, new THREE.SphereGeometry(1, 20, 14), dark, { pos: [0, 0.115, 0.012], scale: [0.082, 0.108, 0.088] });
      add(this.head, new THREE.SphereGeometry(1, 28, 18, Math.PI * 0.75, Math.PI * 1.5, 0, Math.PI * 0.93), hood, { pos: [0, 0.12, -0.004], scale: [0.122, 0.142, 0.138] });
    }
    else if (key === 'D') {                             // 조각상형: 석고처럼 매트하고 단단한 질감
      const m = std(0x8a8884, 1, { bumpMap: bumpTex(), bumpScale: 5 });
      body({ hips: m, torso: m, neck: m, head: m, upper: m, fore: m, hand: m, thigh: m, shin: m, foot: m }, { seg: 14, sub: 2 });
    }
    else if (key === 'E') {                             // 와이어프레임형: 선으로 이루어진 몸
      const m = new THREE.MeshBasicMaterial({ color: 0xe0e0e0, wireframe: true, transparent: true });
      m.userData.op = 0.85;
      body({ hips: m, torso: m, neck: m, head: m, upper: m, fore: m, hand: m, thigh: m, shin: m, foot: m }, { seg: 12, sub: 1 });
    }
    else if (key === 'F') {                             // 파편형: 몸이 여러 조각으로 나뉜 형태
      const m = std(0x929292, 0.65, { flatShading: true }), seg = 7, sub = 1;
      const lowT = SEC.torso.filter(s => s.y <= .285), upT = SEC.torso.filter(s => s.y >= .27);
      const rr = () => (Math.random() - 0.5) * 0.12;
      const P = (parent, sec, pos, gx = seg) => add(parent, sec.isBufferGeometry ? sec : L(sec, gx, sub), m, { pos, rot: [rr(), rr(), rr()] });
      P(this.pelvis, SEC.hips, [0, -0.012, 0]);
      P(this.torso, lowT, [0, 0.02, 0]);
      P(this.torso, upT, [0, 0.06, 0]);
      P(this.head, SEC.head, [0, 0.09, 0]);
      arms.forEach((a, i) => {
        const s = i ? 1 : -1;
        P(a.sh, SEC.upper, [0.032 * s, -0.012, 0]);
        P(a.el, SEC.fore, [0.03 * s, -0.012, 0]);
        P(a.el, SEC.hand, [0.03 * s, -0.29, 0]);
      });
      legs.forEach((l, i) => {
        const s = i ? 1 : -1;
        P(l.hp, SEC.thigh, [0.006 * s, -0.012, 0]);
        P(l.kn, SEC.shin, [0, -0.034, 0]);
        P(l.kn, footGeo(seg, sub), [0, -0.46, 0.01]);
      });
      skin.update = t => skin.parts.forEach(p => {   // 조각이 아주 천천히 떠다닌다
        p.mesh.position.set(p.base.x + Math.sin(t * 0.55 + p.phase) * 0.005, p.base.y + Math.sin(t * 0.7 + p.phase * 1.7) * 0.007, p.base.z + Math.cos(t * 0.5 + p.phase) * 0.005);
      });
    }
    return skin;
  }

  apply(p, scale = 1, offset = null) {
    const r = this.root;
    r.position.set(p.x, p.y || 0, p.z); if (offset) r.position.add(offset);
    r.rotation.y = p.yaw;
    if (typeof scale === 'number') r.scale.setScalar(scale); else r.scale.copy(scale);

    // 스타일 전환 (서서히 겹쳐 바뀐다)
    const now = performance.now(), dt = Math.min(0.1, (now - this._last) / 1000); this._last = now;
    if (this.old) {
      this.fade += dt / 1.3; const e = smooth(this.fade);
      this._opacity(this.skin, e); this._opacity(this.old, 1 - e);
      if (this.fade >= 1) this._finish();
    }
    if (this.skin.update) this.skin.update(p.t);

    const s = Math.sin(p.phase), c = Math.cos(p.phase), a = p.amp, R = p.run || 0, S = p.sit || 0, U = p.armsUp || 0;
    const breath = Math.sin(p.t * 1.6) * 0.006 * (1 - a), w = 1 - S;

    this.body.position.y = Math.abs(c) * (0.028 + 0.035 * R) * a * w;
    this.pelvis.position.y = 0.93 - 0.32 * S;
    this.pelvis.rotation.y = s * (0.12 + 0.08 * R) * a * w;
    this.torso.rotation.y = -s * (0.16 + 0.1 * R) * a * w;
    this.torso.rotation.x = ((0.07 + 0.2 * R) * a + breath * 2) * w + 0.28 * S + (p.lean || 0);
    this.torso.scale.y = 1 + breath;
    this.head.rotation.x = -0.05 * a + Math.sin(p.t * 0.7) * 0.015 - 0.1 * S;
    this.head.rotation.y = p.headYaw || 0;
    this.head.rotation.z = p.headTilt || 0;

    const swing = (0.62 + 0.5 * R) * a, kneeAmt = (0.95 + 0.75 * R) * a;
    this.legL.hp.rotation.x = mix( s * swing, -1.22, S);
    this.legR.hp.rotation.x = mix(-s * swing, -1.28, S);
    this.legL.kn.rotation.x = mix(Math.max(0, -Math.cos(p.phase + 0.5)) * kneeAmt + 0.02, 1.62, S);
    this.legR.kn.rotation.x = mix(Math.max(0,  Math.cos(p.phase + 0.5)) * kneeAmt + 0.02, 1.7, S);

    const as = (0.5 + 0.4 * R) * a, elb = -0.18 - 0.95 * R;
    const lx = mix(-s * as - 0.04, -0.85, S), rx = mix(s * as - 0.04, -0.85, S);
    const le = mix(elb - Math.max(0,  s) * 0.5 * a - 0.1 * (1 - a), -1.05, S);
    const re = mix(elb - Math.max(0, -s) * 0.5 * a - 0.1 * (1 - a), -1.05, S);
    this.armL.sh.rotation.x = mix(lx, -3.05, U); this.armR.sh.rotation.x = mix(rx, -3.05, U);
    this.armL.el.rotation.x = mix(le, -0.1, U);  this.armR.el.rotation.x = mix(re, -0.1, U);
    this.armL.sh.rotation.z = mix( 0.05, 0.25, U); this.armR.sh.rotation.z = mix(-0.05, -0.25, U);

    // 점프: 웅크렸다가(crouch) 뛰어오르고(y>0) 착지하며 다시 웅크린다
    const C = p.crouch || 0, A = Math.min(1, (p.y || 0) / 0.12), J = Math.max(C, A);
    if (J > 0.001) {
      this.pelvis.position.y -= 0.2 * C * w;
      this.torso.rotation.x += 0.3 * C - 0.08 * A;
      const kx = mix(0, 1.25, C * 0.9 + A * 0.55), hx = mix(0, -0.75, C * 0.9 + A * 0.5);
      this.legL.hp.rotation.x = mix(this.legL.hp.rotation.x, hx, Math.min(1, J)); this.legR.hp.rotation.x = mix(this.legR.hp.rotation.x, hx - 0.1, Math.min(1, J));
      this.legL.kn.rotation.x = mix(this.legL.kn.rotation.x, kx, Math.min(1, J)); this.legR.kn.rotation.x = mix(this.legR.kn.rotation.x, kx, Math.min(1, J));
      const ax = mix(0.35, -1.5, A) * 1, ex = -0.5 * A - 0.3 * C;
      this.armL.sh.rotation.x = mix(this.armL.sh.rotation.x, ax, Math.min(1, J)); this.armR.sh.rotation.x = mix(this.armR.sh.rotation.x, ax, Math.min(1, J));
      this.armL.el.rotation.x = mix(this.armL.el.rotation.x, ex, Math.min(1, J)); this.armR.el.rotation.x = mix(this.armR.el.rotation.x, ex, Math.min(1, J));
    }
  }
}
