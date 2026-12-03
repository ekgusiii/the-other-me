// THE OTHER ME — 공통 엔진 (씬 · 조명 · Figure · 오디오 · UI)
import * as THREE from 'three';
export { THREE };

/* =========================================================
   UI
   ========================================================= */
const CSS = `
  html, body { margin: 0; height: 100%; height: 100dvh; background: #000; overflow: hidden; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; overscroll-behavior: none; }
  body { font-family: "Helvetica Neue", Helvetica, Arial, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; color: #cfcfcf; }
  canvas#view { position: fixed; inset: 0; width: 100%; height: 100%; display: block; touch-action: none; cursor: grab; }
  canvas#view.drag { cursor: grabbing; }
  #grain { position: fixed; inset: -50%; pointer-events: none; opacity: .09; mix-blend-mode: overlay;
    background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.2 -.1'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
    animation: grain .9s steps(6) infinite; }
  @keyframes grain { 0%{transform:translate(0,0)} 20%{transform:translate(-3%,2%)} 40%{transform:translate(2%,-4%)} 60%{transform:translate(-4%,-1%)} 80%{transform:translate(3%,3%)} 100%{transform:translate(0,0)} }
  #vignette { position: fixed; inset: 0; pointer-events: none; background: radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,.55) 100%); }
  #dark { position: fixed; inset: 0; pointer-events: none; background: radial-gradient(ellipse at center, rgba(0,0,0,0) 20%, #000 110%); opacity: 0; }
  #intro { position: fixed; inset: 0; background: #000; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px; text-align: center; cursor: pointer; transition: opacity 2.4s ease; z-index: 10; }
  #intro.out { opacity: 0; pointer-events: none; }
  #intro h1 { margin: 0; font-weight: 200; font-size: 15px; letter-spacing: .85em; padding-left: .85em; color: #e8e8e8; opacity: 0; animation: fade 2.4s .4s forwards; }
  #intro .s { font-size: 11px; letter-spacing: .35em; color: #777; opacity: 0; animation: fade 2.4s 1.4s forwards; padding: 0 20px; }
  #intro .h { position: absolute; bottom: 9vh; font-size: 11px; letter-spacing: .2em; color: #555; opacity: 0; animation: fade 2.4s 2.6s forwards; }
  @keyframes fade { to { opacity: 1; } }
  .cap { position: fixed; left: 34px; bottom: 30px; font-size: 11px; letter-spacing: .38em; color: #9a9a9a; opacity: 0; transition: opacity 2.2s ease; pointer-events: none; z-index: 5; }
  .cap.on { opacity: .85; }
  #say { position: fixed; left: 0; right: 0; bottom: 18vh; text-align: center; font-size: 14px; letter-spacing: .32em; color: #d8d8d8; opacity: 0; transition: opacity 3s ease; pointer-events: none; z-index: 5; padding: 0 24px; line-height: 2; }
  #say.on { opacity: .9; }
  #hint { position: fixed; left: 0; right: 0; bottom: 9vh; text-align: center; font-size: 11px; letter-spacing: .3em; color: #8a8a8a; opacity: 0; transition: opacity 2s ease; pointer-events: none; z-index: 5; }
  #hint.on { opacity: .7; }
  #back { position: fixed; left: 18px; top: calc(14px + env(safe-area-inset-top)); color: #fff; opacity: .28; font-size: 20px; text-decoration: none; z-index: 7; padding: 6px 10px; }
  #stick { position: fixed; left: calc(34px + env(safe-area-inset-left)); bottom: calc(40px + env(safe-area-inset-bottom)); width: 120px; height: 120px; border-radius: 50%; border: 1px solid rgba(255,255,255,.18); touch-action: none; display: none; z-index: 6; opacity: .55; }
  #stick i { position: absolute; left: 50%; top: 50%; width: 46px; height: 46px; margin: -23px 0 0 -23px; border-radius: 50%; background: rgba(255,255,255,.22); }
  body.touch #stick { display: block; }
  body.touch .cap { bottom: auto; top: calc(24px + env(safe-area-inset-top)); left: 64px; }
`;

export function mountUI({ sub, needsStick = false }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  document.head.insertAdjacentHTML('beforeend',
    '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">' +
    '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">' +
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">');
  document.body.insertAdjacentHTML('beforeend', `
    <canvas id="view"></canvas><div id="vignette"></div><div id="dark"></div><div id="grain"></div>
    <a id="back" href="./">‹</a>
    <div id="cap" class="cap"></div><div id="say"></div><div id="hint"></div>
    <div id="stick"><i></i></div>
    <div id="intro"><h1>THE OTHER ME</h1><div class="s">${sub}</div><div class="h">헤드폰을 착용하고, 화면을 클릭하세요</div></div>`);

  const isTouch = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 1;
  if (isTouch && needsStick) document.body.classList.add('touch');

  const $ = id => document.getElementById(id);
  const timers = {};
  const flash = (el, text, ms) => {
    clearTimeout(timers[el.id]);
    if (text != null) el.innerHTML = text;
    el.classList.add('on');
    if (ms) timers[el.id] = setTimeout(() => el.classList.remove('on'), ms);
  };

  // 조이스틱
  const stick = { x: 0, y: 0 };
  {
    const el = $('stick'), knob = el.firstElementChild; let id = null;
    const set = e => {
      const r = el.getBoundingClientRect();
      let dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
      stick.x = Math.abs(dx) < 0.12 ? 0 : dx; stick.y = Math.abs(dy) < 0.12 ? 0 : dy;
      knob.style.transform = `translate(${dx * 38}px, ${dy * 38}px)`;
    };
    el.addEventListener('pointerdown', e => { id = e.pointerId; el.setPointerCapture(id); set(e); });
    el.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); });
    const end = e => { if (e.pointerId !== id) return; id = null; stick.x = stick.y = 0; knob.style.transform = ''; };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }

  return {
    isTouch, stick,
    cap: (t, ms) => flash($('cap'), t, ms),
    say: (t, ms) => flash($('say'), t, ms),
    hint: (t, ms) => flash($('hint'), t, ms),
    hideHint: () => $('hint').classList.remove('on'),
    hideSay: () => $('say').classList.remove('on'),
    dark: v => { $('dark').style.opacity = v.toFixed(3); },
    onEnter(cb) {
      let done = false;
      const go = () => { if (done) return; done = true; $('intro').classList.add('out'); setTimeout(() => $('intro').remove(), 2600); cb(); };
      $('intro').addEventListener('pointerdown', go);
      addEventListener('keydown', e => { if (e.code === 'Space' || e.key === 'Enter') go(); });
    },
  };
}

/* =========================================================
   월드: 렌더러 · 바닥 · 스포트라이트 · 카메라
   ========================================================= */
function noiseTexture(size, base, amp, seed = 1) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), img = g.createImageData(size, size);
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < size * size; i++) {
    const v = base + (rnd() - 0.5) * amp + (rnd() - 0.5) * amp * 0.5;
    img.data[i*4] = img.data[i*4+1] = img.data[i*4+2] = v; img.data[i*4+3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 60); t.anisotropy = 8;
  return t;
}

export function createWorld(o = {}) {
  const cfg = {
    lightOffset: new THREE.Vector3(3.5, 6.0, 8.0), angle: 0.5, penumbra: 1, intensity: 1300,
    camDist: 9, camPitch: 0.55, camFov: 48, camYaw: 0, ...o,
  };
  const touch = matchMedia('(pointer: coarse)').matches;
  const canvas = document.getElementById('view');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  scene.fog = new THREE.Fog(0x000000, 20, 64);
  const camera = new THREE.PerspectiveCamera(cfg.camFov, 1, 0.1, 200);

  const floorTex = noiseTexture(256, 205, 26, 7); floorTex.colorSpace = THREE.SRGBColorSpace;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400),
    new THREE.MeshStandardMaterial({ color: 0xa4a4a4, map: floorTex, bumpMap: noiseTexture(256, 128, 255, 11), bumpScale: 0.22, roughness: 0.96 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  scene.add(new THREE.AmbientLight(0xffffff, 0.012));
  const spot = new THREE.SpotLight(0xffffff, 0, 0, cfg.angle, cfg.penumbra, 2);
  spot.castShadow = true;
  spot.shadow.mapSize.set(touch ? 2048 : 4096, touch ? 2048 : 4096);
  spot.shadow.camera.near = 2; spot.shadow.camera.far = 45;
  spot.shadow.bias = -0.00015; spot.shadow.normalBias = 0.02; spot.shadow.radius = 5;
  scene.add(spot, spot.target);

  // 카메라 (드래그 · 휠)
  const cam = { yaw: cfg.camYaw, pitch: cfg.camPitch, dist: cfg.camDist, target: new THREE.Vector3(0, 1.0, 0) };
  let dragging = false, lx = 0, ly = 0;
  canvas.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; ly = e.clientY; canvas.classList.add('drag'); canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointerup', () => { dragging = false; canvas.classList.remove('drag'); });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
    cam.yaw -= dx * 0.006; cam.pitch = THREE.MathUtils.clamp(cam.pitch + dy * 0.004, 0.12, 1.25);
  });
  canvas.addEventListener('wheel', e => { cam.dist = THREE.MathUtils.clamp(cam.dist + e.deltaY * 0.006, 5.5, 18); e.preventDefault(); }, { passive: false });
  const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  addEventListener('resize', resize); resize();

  const lightFocus = new THREE.Vector3();
  return {
    cfg, renderer, scene, camera, spot, cam, lightFocus, floor,
    updateCamera(dt, fx, fz, follow = 4.5) {
      const k = 1 - Math.exp(-follow * dt);
      cam.target.x += (fx - cam.target.x) * k; cam.target.z += (fz - cam.target.z) * k;
      const cp = Math.cos(cam.pitch);
      camera.position.set(cam.target.x + Math.sin(cam.yaw) * cp * cam.dist, cam.target.y + Math.sin(cam.pitch) * cam.dist, cam.target.z + Math.cos(cam.yaw) * cp * cam.dist);
      camera.lookAt(cam.target);
    },
    updateLight(dt, fx, fz, follow = 1.1) {
      const k = 1 - Math.exp(-follow * dt);
      lightFocus.x += (fx - lightFocus.x) * k; lightFocus.z += (fz - lightFocus.z) * k;
      spot.position.copy(lightFocus).add(cfg.lightOffset);
      spot.target.position.set(lightFocus.x, 0.5, lightFocus.z); spot.target.updateMatrixWorld();
    },
    render() { renderer.render(scene, camera); },
  };
}

// 조명이 켜지는 연출 (두 번 깜빡이고 안정)
export function lightOn(t) {
  if (t < 1.2) return 0; const u = t - 1.2;
  if (u < 0.12) return 0.9; if (u < 0.3) return 0.05; if (u < 0.42) return 0.7; if (u < 0.75) return 0;
  return Math.min(1, 0.55 + (u - 0.75) * 1.6);
}

/* =========================================================
   Figure — 얼굴 없는 익명의 사람 형태
   pose: { x, z, yaw, phase, amp, t, run, sit, armsUp, lean, headYaw, headTilt }
   ========================================================= */
function limb(radius, length, mat, parent) {
  const g = new THREE.CapsuleGeometry(radius, Math.max(0.001, length - radius * 2), 6, 14);
  g.translate(0, -length / 2, 0);
  const m = new THREE.Mesh(g, mat); parent.add(m); return m;
}
const mix = (a, b, t) => a + (b - a) * t;

export class Figure {
  constructor(M) {
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body);
    this.pelvis = new THREE.Group(); this.pelvis.position.y = 0.93; this.body.add(this.pelvis);
    const hip = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.1, 6, 14), M); hip.rotation.z = Math.PI / 2; this.pelvis.add(hip);
    this.torso = new THREE.Group(); this.pelvis.add(this.torso);
    const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.165, 0.3, 8, 16), M);
    chest.position.y = 0.3; chest.scale.set(1.12, 1, 0.78); this.torso.add(chest);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.1, 10), M); neck.position.y = 0.58; this.torso.add(neck);
    this.head = new THREE.Group(); this.head.position.y = 0.7; this.torso.add(this.head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 18), M); skull.scale.set(0.92, 1.12, 1); skull.position.y = 0.04; this.head.add(skull);
    const arm = side => {
      const sh = new THREE.Group(); sh.position.set(0.225 * side, 0.52, 0); this.torso.add(sh);
      limb(0.052, 0.3, M, sh);
      const el = new THREE.Group(); el.position.y = -0.3; sh.add(el); limb(0.044, 0.28, M, el);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), M); hand.scale.set(0.8, 1.2, 0.7); hand.position.y = -0.31; el.add(hand);
      return { sh, el };
    };
    this.armL = arm(-1); this.armR = arm(1);
    const leg = side => {
      const hp = new THREE.Group(); hp.position.set(0.095 * side, -0.02, 0); this.pelvis.add(hp); limb(0.075, 0.45, M, hp);
      const kn = new THREE.Group(); kn.position.y = -0.45; hp.add(kn); limb(0.058, 0.43, M, kn);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.06, 0.24), M); foot.geometry.translate(0, 0, 0.05); foot.position.y = -0.45; kn.add(foot);
      return { hp, kn };
    };
    this.legL = leg(-1); this.legR = leg(1);
  }

  setShadowOnly() { this.root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } }); return this; }
  setVisibleBody() { this.root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } }); return this; }

  apply(p, scale = 1, offset = null) {
    const r = this.root;
    r.position.set(p.x, 0, p.z); if (offset) r.position.add(offset);
    r.rotation.y = p.yaw;
    if (typeof scale === 'number') r.scale.setScalar(scale); else r.scale.copy(scale);

    const s = Math.sin(p.phase), c = Math.cos(p.phase), a = p.amp, R = p.run || 0, S = p.sit || 0, U = p.armsUp || 0;
    const breath = Math.sin(p.t * 1.6) * 0.006 * (1 - a);
    const w = 1 - S;

    this.body.position.y = Math.abs(c) * (0.028 + 0.035 * R) * a * w;
    this.pelvis.position.y = 0.93 - 0.33 * S;
    this.pelvis.rotation.y = s * (0.12 + 0.08 * R) * a * w;
    this.torso.rotation.y = -s * (0.16 + 0.1 * R) * a * w;
    this.torso.rotation.x = ((0.07 + 0.2 * R) * a + breath * 2) * w + 0.28 * S + (p.lean || 0);
    this.torso.scale.y = 1 + breath;
    this.head.rotation.x = -0.05 * a + Math.sin(p.t * 0.7) * 0.015 - 0.2 * S * 0.5;
    this.head.rotation.y = p.headYaw || 0;
    this.head.rotation.z = p.headTilt || 0;

    const swing = (0.62 + 0.5 * R) * a, kneeAmt = (0.95 + 0.75 * R) * a;
    this.legL.hp.rotation.x = mix( s * swing, -1.22, S);
    this.legR.hp.rotation.x = mix(-s * swing, -1.28, S);
    this.legL.kn.rotation.x = mix(Math.max(0, -Math.cos(p.phase + 0.5)) * kneeAmt + 0.02, 1.62, S);
    this.legR.kn.rotation.x = mix(Math.max(0,  Math.cos(p.phase + 0.5)) * kneeAmt + 0.02, 1.7, S);

    const as = (0.5 + 0.4 * R) * a, elb = -0.18 - 0.95 * R;
    let lx = mix(-s * as - 0.04, -0.85, S), rx = mix(s * as - 0.04, -0.85, S);
    let le = mix(elb - Math.max(0,  s) * 0.5 * a - 0.1 * (1 - a), -1.05, S);
    let re = mix(elb - Math.max(0, -s) * 0.5 * a - 0.1 * (1 - a), -1.05, S);
    this.armL.sh.rotation.x = mix(lx, -3.05, U); this.armR.sh.rotation.x = mix(rx, -3.05, U);
    this.armL.el.rotation.x = mix(le, -0.1, U);  this.armR.el.rotation.x = mix(re, -0.1, U);
    this.armL.sh.rotation.z = mix( 0.05, 0.25, U); this.armR.sh.rotation.z = mix(-0.05, -0.25, U);
  }
}

export const darkMat = () => new THREE.MeshStandardMaterial({ color: 0x0d0d0f, roughness: 0.62 });
export const ghostMat = () => new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

/* =========================================================
   오디오 — 공간 자체가 소리를 낸다
   ========================================================= */
export function createAudio() {
  let ctx, master, reverb, wet, sv, svPan, tension, started = false;
  const api = { get ctx() { return ctx; } };

  const noiseBuffer = (sec, type) => {
    const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let last = 0;
      for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; if (type === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; }
    }
    return b;
  };
  const impulse = (sec, decay) => {
    const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) { const t = i / n; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * (t < 0.01 ? t / 0.01 : 1); } }
    return b;
  };
  const panner = (x, z, ref = 7, roll = 0.5) => {
    const p = ctx.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = roll;
    p.positionX ? (p.positionX.value = x, p.positionY.value = 0.5, p.positionZ.value = z) : p.setPosition(x, 0.5, z); return p;
  };

  api.start = () => {
    if (started) return; started = true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
      master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination); master.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 4);
      reverb = ctx.createConvolver(); reverb.buffer = impulse(4.2, 2.6);
      wet = ctx.createGain(); wet.gain.value = 0.55;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; reverb.connect(lp); lp.connect(wet); wet.connect(master);

      const low = ctx.createBufferSource(); low.buffer = noiseBuffer(6, 'brown'); low.loop = true;
      const lf = ctx.createBiquadFilter(); lf.type = 'lowpass'; lf.frequency.value = 160; const lg = ctx.createGain(); lg.gain.value = 0.55;
      low.connect(lf); lf.connect(lg); lg.connect(master); low.start();

      const hv = ctx.createBufferSource(); hv.buffer = noiseBuffer(5, 'white'); hv.loop = true;
      const hf = ctx.createBiquadFilter(); hf.type = 'bandpass'; hf.frequency.value = 520; hf.Q.value = 0.7;
      const hg = ctx.createGain(); hg.gain.value = 0.012;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07; const lfoG = ctx.createGain(); lfoG.gain.value = 0.006; lfo.connect(lfoG); lfoG.connect(hg.gain); lfo.start();
      hv.connect(hf); hf.connect(hg); hg.connect(master); hg.connect(reverb); hv.start();

      [47, 48.3].forEach(f => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; const g = ctx.createGain(); g.gain.value = 0.045; o.connect(g); g.connect(master); o.start(); });

      // 그림자의 목소리: 위치를 가진 낮은 마찰음 (움직일 때만 들린다)
      const sn = ctx.createBufferSource(); sn.buffer = noiseBuffer(6, 'brown'); sn.loop = true;
      const sf = ctx.createBiquadFilter(); sf.type = 'lowpass'; sf.frequency.value = 240; sf.Q.value = 1.1;
      sv = ctx.createGain(); sv.gain.value = 0; svPan = panner(0, 0, 5, 0.6);
      sn.connect(sf); sf.connect(sv); sv.connect(svPan); svPan.connect(master); svPan.connect(reverb); sn.start();

      // 긴장: 아주 낮은 두 음 (다가올수록 커진다)
      tension = ctx.createGain(); tension.gain.value = 0; tension.connect(master);
      [34, 35.4].forEach(f => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(tension); o.start(); });
    } catch (e) { console.warn('audio unavailable', e); ctx = null; }
  };

  api.listener = (pos, dir) => {
    if (!ctx) return; const L = ctx.listener;
    if (L.positionX) { L.positionX.value = pos.x; L.positionY.value = pos.y; L.positionZ.value = pos.z; L.forwardX.value = dir.x; L.forwardY.value = dir.y; L.forwardZ.value = dir.z; L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0; }
    else { L.setPosition(pos.x, pos.y, pos.z); L.setOrientation(dir.x, dir.y, dir.z, 0, 1, 0); }
  };

  // 그림자의 위치 + 움직임 정도(0~1)
  api.shadow = (x, z, motion) => {
    if (!ctx) return; const t = ctx.currentTime;
    svPan.positionX ? (svPan.positionX.setTargetAtTime(x, t, 0.08), svPan.positionZ.setTargetAtTime(z, t, 0.08)) : svPan.setPosition(x, 0.5, z);
    sv.gain.setTargetAtTime(Math.min(1, motion) * 1.3, t, 0.35);
  };
  api.tension = v => { if (ctx) tension.gain.setTargetAtTime(v * 0.16, ctx.currentTime, 0.8); };
  // 짧은 무음
  api.duck = (sec = 1.4) => { if (!ctx) return; const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(0.02, t, 0.08); master.gain.setTargetAtTime(0.9, t + sec, 0.9); };
  // 따뜻한 울림
  api.swell = () => {
    if (!ctx) return; const t = ctx.currentTime;
    [110, 164.81, 220, 277.18, 329.63].forEach((f, i) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05 / (1 + i * 0.5), t + 4 + i * 0.4); g.gain.linearRampToValueAtTime(0, t + 14);
      o.connect(g); g.connect(master); g.connect(reverb); o.start(t); o.stop(t + 15);
    });
  };

  /** 발소리. who: 'hero' | 'shadow' */
  api.step = (x, z, foot = 0, gain = 1, who = 'hero') => {
    if (!ctx) return; const t = ctx.currentTime, sh = who === 'shadow';
    const p = panner(x, z, 7, 0.5), out = ctx.createGain(); out.gain.value = 0.9 * gain; out.connect(p); p.connect(master); p.connect(reverb);
    const v = (0.85 + Math.random() * 0.3) * (sh ? 0.7 : 1);
    const nb = ctx.createBufferSource(); nb.buffer = noiseBuffer(0.14, 'white');
    const nf = ctx.createBiquadFilter(); nf.type = 'lowpass'; nf.frequency.value = (foot ? 900 : 760) * v * (sh ? 0.65 : 1); nf.Q.value = 0.6;
    const ng = ctx.createGain(); ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(0.55, t + 0.004); ng.gain.exponentialRampToValueAtTime(0.001, t + (sh ? 0.13 : 0.1));
    nb.connect(nf); nf.connect(ng); ng.connect(out); nb.start(t); nb.stop(t + 0.15);
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(130 * v, t); o.frequency.exponentialRampToValueAtTime(sh ? 36 : 48, t + (sh ? 0.14 : 0.09));
    const og = ctx.createGain(); og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(0.7, t + 0.003); og.gain.exponentialRampToValueAtTime(0.001, t + (sh ? 0.2 : 0.13));
    o.connect(og); og.connect(out); o.start(t); o.stop(t + 0.22);
    setTimeout(() => p.disconnect(), 600);
  };
  return api;
}

/* 지연된 pose 기록 */
export class PoseHistory {
  constructor(keep = 8) { this.buf = []; this.keep = keep; }
  push(time, pose) { this.buf.push({ time, pose }); while (this.buf.length > 1 && this.buf[0].time < time - this.keep) this.buf.shift(); }
  sample(now, delay) {
    if (delay <= 0) return this.buf[this.buf.length - 1].pose;
    const target = now - delay;
    for (let i = this.buf.length - 1; i >= 0; i--) if (this.buf[i].time <= target) return this.buf[i].pose;
    return this.buf[0].pose;
  }
}
export const wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));
