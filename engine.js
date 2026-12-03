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
  #act { position: fixed; right: calc(34px + env(safe-area-inset-right)); bottom: calc(52px + env(safe-area-inset-bottom)); min-width: 92px; padding: 0 18px; height: 64px; border-radius: 32px; box-sizing: border-box; border: 1px solid rgba(255,255,255,.22); display: none; align-items: center; justify-content: center; font-size: 11px; letter-spacing: .2em; color: rgba(255,255,255,.7); touch-action: none; z-index: 6; opacity: 0; transition: opacity 1.2s; }
  #act.on { opacity: .75; } #act:active { background: rgba(255,255,255,.18); }
  #jump { position: fixed; right: calc(34px + env(safe-area-inset-right)); bottom: calc(52px + env(safe-area-inset-bottom)); width: 76px; height: 76px; border-radius: 50%; box-sizing: border-box; border: 1px solid rgba(255,255,255,.22); display: none; align-items: center; justify-content: center; font-size: 10px; letter-spacing: .18em; color: rgba(255,255,255,.7); touch-action: none; z-index: 6; opacity: .5; user-select: none; -webkit-user-select: none; }
  #jump:active { background: rgba(255,255,255,.18); opacity: .85; }
  #run { position: fixed; right: calc(44px + env(safe-area-inset-right)); bottom: calc(146px + env(safe-area-inset-bottom)); width: 56px; height: 56px; border-radius: 50%; box-sizing: border-box; border: 1px solid rgba(255,255,255,.22); display: none; align-items: center; justify-content: center; font-size: 10px; letter-spacing: .18em; color: rgba(255,255,255,.7); touch-action: none; z-index: 6; opacity: .5; user-select: none; -webkit-user-select: none; }
  #run.down { background: rgba(255,255,255,.18); opacity: .85; }
  body.touch #stick { display: block; } body.touch #act, body.touch #run, body.touch #jump { display: flex; }
  body.touch .cap { bottom: auto; top: calc(24px + env(safe-area-inset-top)); left: 64px; }
`;

export function mountUI({ sub, needsStick = false, actKey = false, back = 'lab.html' }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  document.head.insertAdjacentHTML('beforeend',
    '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">' +
    '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">' +
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">');
  document.body.insertAdjacentHTML('beforeend', `
    <canvas id="view"></canvas><div id="vignette"></div><div id="dark"></div><div id="grain"></div>
    ${back ? `<a id="back" href="${back}">‹</a>` : ''}
    <div id="cap" class="cap"></div><div id="say"></div><div id="hint"></div>
    <div id="stick"><i></i></div><div id="act"></div><div id="run">RUN</div><div id="jump">JUMP</div>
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

  let actCb = null;
  const actKeys = actKey ? ['KeyE', 'Enter'] : ['Space'];
  addEventListener('keydown', e => { if (actKeys.includes(e.code) && !e.repeat && actCb) actCb(); });
  $('act').addEventListener('pointerdown', () => actCb && actCb());
  /* 점프: 스페이스 (터치: JUMP 버튼) / 달리기: X를 누르고 있는 동안 (터치: RUN 버튼) */
  let shiftDown = false, btnDown = false, jumpQ = false, started = false;
  addEventListener('keydown', e => {
    if (e.code === 'Space' && !e.repeat && started) jumpQ = true;
    if (e.code === 'KeyX') shiftDown = true;
  });
  addEventListener('keyup', e => { if (e.code === 'KeyX') shiftDown = false; });
  addEventListener('blur', () => { shiftDown = false; btnDown = false; $('run').classList.remove('down'); });
  $('jump').addEventListener('pointerdown', () => { if (started) jumpQ = true; });
  const runEl = $('run');
  runEl.addEventListener('pointerdown', e => { btnDown = true; runEl.setPointerCapture(e.pointerId); runEl.classList.add('down'); });
  const runEnd = () => { btnDown = false; runEl.classList.remove('down'); };
  runEl.addEventListener('pointerup', runEnd); runEl.addEventListener('pointercancel', runEnd);
  return {
    isTouch, stick,
    get running() { return shiftDown || btnDown; },
    takeJump() { const j = jumpQ; jumpQ = false; return j; },
    onAct(cb) { actCb = cb; },
    setAct(label) { const el = $('act'); if (label) { el.textContent = label; el.classList.add('on'); } else el.classList.remove('on'); },
    cap: (t, ms) => flash($('cap'), t, ms),
    say: (t, ms) => flash($('say'), t, ms),
    hint: (t, ms) => flash($('hint'), t, ms),
    hideHint: () => $('hint').classList.remove('on'),
    hideSay: () => $('say').classList.remove('on'),
    dark: v => { $('dark').style.opacity = v.toFixed(3); },
    onEnter(cb) {
      let done = false;
      const go = () => { if (done) return; done = true; started = true; jumpQ = false; $('intro').classList.add('out'); setTimeout(() => $('intro').remove(), 2600); cb(); };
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
    camDist: 9, camPitch: 0.55, camFov: 48, camYaw: 0, floorColor: 0x858585, ...o,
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
    new THREE.MeshStandardMaterial({ color: cfg.floorColor, map: floorTex, bumpMap: noiseTexture(256, 128, 255, 11), bumpScale: 0.22, roughness: 0.96 }));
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
  canvas.addEventListener('wheel', e => { cam.dist = THREE.MathUtils.clamp(cam.dist + e.deltaY * 0.006, 2.6, 18); e.preventDefault(); }, { passive: false });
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

export { Figure, STYLES } from './figure.js';

export const darkMat = () => new THREE.MeshStandardMaterial({ color: 0xe4e4e4 });   // (호환용) 실제 모습은 Figure의 스타일이 정한다
export const styleFromURL = () => { const q = new URLSearchParams(location.search); return { hero: (q.get('hero') || 'A').toUpperCase(), shadow: (q.get('shadow') || 'A').toUpperCase() }; };
export const ghostMat = () => new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

/* =========================================================
   오디오 — 공간 자체가 소리를 낸다
   ========================================================= */
export function createAudio() {
  let ctx, master, mf, reverb, wet, sv, svPan, tension, started = false;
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
      mf = ctx.createBiquadFilter(); mf.type = 'lowpass'; mf.frequency.value = 20000; mf.connect(ctx.destination);
      master = ctx.createGain(); master.gain.value = 0; master.connect(mf); master.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 4);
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

  /* 소음 공세 (6번 방): 웅성임 + 거친 고음 + 낮은 울림. level 0~1, 0에 가까워질수록 완전한 정적 */
  let crowd = null;
  const ensureCrowd = () => {
    if (crowd || !ctx) return crowd;
    const out = ctx.createGain(); out.gain.value = 0;
    const sh = ctx.createWaveShaper(), cv = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) cv[i] = Math.tanh((i / 512 - 1) * 3.4);
    sh.curve = cv; sh.connect(out); out.connect(master);
    const src = (sec, type) => { const s = ctx.createBufferSource(); s.buffer = noiseBuffer(sec, type); s.loop = true; return s; };
    // 웅성임: 여러 사람이 동시에 떠드는 대역
    const a = src(5, 'white'), af = ctx.createBiquadFilter(); af.type = 'bandpass'; af.frequency.value = 900; af.Q.value = 0.9;
    const ag = ctx.createGain(); ag.gain.value = 0.5;
    [3.1, 7.3, 11.7].forEach((f, i) => { const o = ctx.createOscillator(); o.frequency.value = f; const g = ctx.createGain(); g.gain.value = 0.16 / (1 + i); o.connect(g); g.connect(ag.gain); o.start(); });
    const fo = ctx.createOscillator(); fo.frequency.value = 0.37; const fg = ctx.createGain(); fg.gain.value = 420; fo.connect(fg); fg.connect(af.frequency); fo.start();
    a.connect(af); af.connect(ag); ag.connect(sh); a.start();
    // 거친 고음: 긁히는 소리
    const b = src(4, 'white'), bf = ctx.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = 3200; bf.Q.value = 0.7;
    const bg = ctx.createGain(); bg.gain.value = 0;
    const bo = ctx.createOscillator(); bo.type = 'sawtooth'; bo.frequency.value = 13; const bog = ctx.createGain(); bog.gain.value = 0.25; bo.connect(bog); bog.connect(bg.gain); bo.start();
    b.connect(bf); bf.connect(bg); bg.connect(sh); b.start();
    // 낮은 울림
    const c = src(6, 'brown'), cf = ctx.createBiquadFilter(); cf.type = 'lowpass'; cf.frequency.value = 130;
    const cg = ctx.createGain(); cg.gain.value = 0;
    c.connect(cf); cf.connect(cg); cg.connect(out); c.start();
    crowd = { out, ag, bg, cg, af };
    return crowd;
  };
  api.crowd = (lv, tc = 0.25) => {
    if (!ensureCrowd()) return; const t = ctx.currentTime, l = Math.max(0, Math.min(1, lv));
    crowd.out.gain.setTargetAtTime(l * 0.95, t, tc);
    crowd.bg.gain.setTargetAtTime(l * l * 0.55, t, tc);
    crowd.cg.gain.setTargetAtTime(l * 1.1, t, tc);
    crowd.af.Q.setTargetAtTime(0.9 + l * 1.4, t, tc);
  };
  // 전체 음량을 줄이거나 되돌린다 (0~1)
  api.hush = (v, tc = 0.2) => { if (!ctx) return; const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(0.9 * v, t, tc); };
  // 소음이 끊기는 순간의 낮은 타격
  api.thud = (v = 1) => {
    if (!ctx) return; const t = ctx.currentTime, o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(75, t); o.frequency.exponentialRampToValueAtTime(26, t + 0.5);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.8 * v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.7);
  };

  /* ---- 6번 방: ASMR 식 공간음향 — 여섯 가지 질감 (N 키로 바꿔 들어볼 수 있다) ---- */
  api.slitNames = ['또각 · 발소리', '속삭임', '옷깃 스치는 소리', '먼 군중', '숨과 심장', '빗방울 발소리'];
  let sm = 0, sb = null, slv = 0, sTimer = null, heartOn = false, tapBuf = null;
  const bq = (type, f, q = 0.7) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const SC = [0.5, 0.6, 0.45, 0.65, 0.5, 0.5];
  const loopSrc = (sec, type) => { const s = ctx.createBufferSource(); s.buffer = noiseBuffer(sec, type); s.loop = true; s.start(); return s; };
  const ensureSB = () => {
    if (sb || !ctx) return sb;
    sb = { g: [0, 1, 2, 3, 4, 5].map(() => { const g = ctx.createGain(); g.gain.value = 0; g.connect(master); return g; }) };
    tapBuf = noiseBuffer(0.08, 'white');
    // 0 · 방의 낮은 숨결 (발소리는 이벤트로)
    { const s = loopSrc(6, 'brown'), f = bq('lowpass', 260); s.connect(f); f.connect(sb.g[0]); }
    // 1 · 속삭임: 세 목소리가 귀 주위를 천천히 돈다
    for (let v = 0; v < 3; v++) {
      const s = loopSrc(5 + v, 'white'), f1 = bq('bandpass', 650 + v * 140, 2.2), f2 = bq('bandpass', 1800 + v * 280, 2.6), f3 = bq('highpass', 5200, 0.5), ga = ctx.createGain(); ga.gain.value = 0.5;
      const o = ctx.createOscillator(); o.frequency.value = 3.3 + v * 1.9; const og = ctx.createGain(); og.gain.value = 0.45; o.connect(og); og.connect(ga.gain); o.start();
      const o2 = ctx.createOscillator(); o2.frequency.value = 0.21 + v * 0.1; const og2 = ctx.createGain(); og2.gain.value = 0.3; o2.connect(og2); og2.connect(ga.gain); o2.start();
      const hf = ctx.createGain(); hf.gain.value = 0.12; f3.connect(hf); hf.connect(ga);
      s.connect(f1); s.connect(f2); s.connect(f3); f1.connect(ga); f2.connect(ga);
      const pn = panner(-3 + v * 3, -2.5, 2, 1.2);
      if (pn.positionX) { const lo = ctx.createOscillator(); lo.frequency.value = 0.05 + v * 0.03; const lg = ctx.createGain(); lg.gain.value = 3; lo.connect(lg); lg.connect(pn.positionX); lo.start(); }
      ga.connect(pn); pn.connect(sb.g[1]); pn.connect(reverb);
    }
    // 2 · 옷깃: 아주 고운 공기 + 이벤트로 천이 스친다
    { const s = loopSrc(5, 'white'), f = bq('bandpass', 7200, 0.5), g = ctx.createGain(); g.gain.value = 0.05; s.connect(f); f.connect(g); g.connect(sb.g[2]); }
    // 3 · 먼 군중: 넓고 부드러운 웅성임, 울림이 많다
    for (const sx of [-7, 7]) {
      const s = loopSrc(6, 'white'), f = bq('bandpass', 480, 0.5), f2 = bq('lowpass', 1100), ga = ctx.createGain(); ga.gain.value = 0.6;
      const o = ctx.createOscillator(); o.frequency.value = 0.13 + Math.random() * 0.1; const og = ctx.createGain(); og.gain.value = 0.3; o.connect(og); og.connect(ga.gain); o.start();
      s.connect(f); f.connect(f2); f2.connect(ga); const pn = panner(sx, -12, 3, 1.0); ga.connect(pn); pn.connect(sb.g[3]); const rg = ctx.createGain(); rg.gain.value = 1.4; pn.connect(rg); rg.connect(reverb);
    }
    // 4 · 숨: 천천히 들이쉬고 내쉰다 (심장은 스케줄러)
    { const s = loopSrc(5, 'white'), f = bq('bandpass', 720, 0.9), f2 = bq('lowpass', 2000), ga = ctx.createGain(); ga.gain.value = 0.5;
      const o = ctx.createOscillator(); o.frequency.value = 0.21; const og = ctx.createGain(); og.gain.value = 0.5; o.connect(og); og.connect(ga.gain); o.start();
      s.connect(f); f.connect(f2); f2.connect(ga); ga.connect(sb.g[4]); }
    // 5 · 빗방울 발소리: 스케줄러가 작은 톡톡 소리를 뿌린다
    return sb;
  };
  const tap = (pan, g, f, dur = 0.03) => {
    const t = ctx.currentTime, nb = ctx.createBufferSource(); nb.buffer = tapBuf; const bf = bq('bandpass', f, 3), eg = ctx.createGain(), sp = ctx.createStereoPanner();
    eg.gain.setValueAtTime(0, t); eg.gain.linearRampToValueAtTime(g, t + 0.002); eg.gain.exponentialRampToValueAtTime(0.0008, t + dur); sp.pan.value = pan;
    nb.connect(bf); bf.connect(eg); eg.connect(sp); sp.connect(master); sp.connect(reverb); nb.start(t); nb.stop(t + dur + 0.02);
  };
  const beat = (f, g, dur) => { const t = ctx.currentTime, o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + dur); const ga = ctx.createGain(); ga.gain.setValueAtTime(0, t); ga.gain.linearRampToValueAtTime(g, t + 0.012); ga.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(ga); ga.connect(master); o.start(t); o.stop(t + dur + 0.05); };
  const heart = () => { if (!heartOn) return; beat(62, 0.5 * Math.min(1, slv + 0.2), 0.16); setTimeout(() => beat(52, 0.34 * Math.min(1, slv + 0.2), 0.14), 230); setTimeout(heart, 60000 / (56 + slv * 48)); };
  const sched = () => {
    if (!ctx) return; if (slv < 0.02) return;
    if (sm === 5) { const lam = slv * 0.9 + 0.05; let n = Math.floor(lam) + (Math.random() < lam % 1 ? 1 : 0); while (n-- > 0) tap(Math.random() * 2 - 1, (0.06 + Math.random() * 0.1) * (0.5 + slv), 1800 + Math.random() * 3200, 0.02 + Math.random() * 0.03); }
    if (sm === 4 && !heartOn) { heartOn = true; heart(); }
    if (sm !== 4) heartOn = false;
  };
  api.slitBed = (lv, tc = 0.4) => {
    if (!ctx || !ensureSB()) return; slv = Math.max(0, Math.min(1, lv)); const t = ctx.currentTime;
    sb.g.forEach((g, m) => g.gain.setTargetAtTime(m === sm ? slv * SC[m] : 0, t, tc));
    if (!sTimer) sTimer = setInterval(sched, 50);
    if (slv < 0.02) heartOn = false;
  };
  api.slitMode = m => { sm = ((m % 6) + 6) % 6; heartOn = false; if (ctx) api.slitBed(slv, 0.25); return sm; };
  api.slitStep = (x, z, foot = 0, gain = 1) => {
    if (!ctx) return; const t = ctx.currentTime, p = panner(x, z, 3.5, 0.8), out = ctx.createGain();
    const lpf = [1700, 380, 520, 300, 440, 700][sm], lvl = [0.5, 0.3, 0.3, 0.22, 0.36, 0.2][sm] * gain;
    out.gain.value = lvl; out.connect(p); p.connect(master); p.connect(reverb);
    const nb = ctx.createBufferSource(); nb.buffer = tapBuf; const nf = bq(sm === 0 ? 'bandpass' : 'lowpass', sm === 0 ? 2300 : lpf, sm === 0 ? 1.4 : 0.6), ng = ctx.createGain();
    ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(sm === 0 ? 0.8 : 0.5, t + 0.003); ng.gain.exponentialRampToValueAtTime(0.001, t + (sm === 0 ? 0.035 : 0.09));
    nb.connect(nf); nf.connect(ng); ng.connect(out); nb.start(t); nb.stop(t + 0.1);
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(sm === 0 ? 190 : 120, t); o.frequency.exponentialRampToValueAtTime(60, t + 0.09);
    const og = ctx.createGain(); og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(0.5, t + 0.004); og.gain.exponentialRampToValueAtTime(0.001, t + 0.12); o.connect(og); og.connect(out); o.start(t); o.stop(t + 0.14);
    if (sm === 2) { const cb = ctx.createBufferSource(); cb.buffer = noiseBuffer(0.4, 'white'); const cf = bq('bandpass', 1800, 1.0), cg = ctx.createGain();
      cf.frequency.setValueAtTime(1500, t); cf.frequency.exponentialRampToValueAtTime(3600, t + 0.3); cg.gain.setValueAtTime(0, t); cg.gain.linearRampToValueAtTime(0.5, t + 0.08); cg.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      cb.connect(cf); cf.connect(cg); cg.connect(out); cb.start(t); cb.stop(t + 0.4); }
    setTimeout(() => p.disconnect(), 800);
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
  // 휩쓸릴수록 소리가 먹먹해진다 (0~1)
  api.muffle = v => { if (ctx) mf.frequency.setTargetAtTime(20000 * Math.pow(0.02, v), ctx.currentTime, 0.6); };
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
/* 점프: 스페이스를 누르면 잠깐 웅크렸다가 뛰어올라 착지한다 */
export class Jumper {
  constructor() { this.y = 0; this.vy = 0; this.cr = 0; this.pend = 0; this.air = false; this.onJump = null; this.onLand = null; }
  get busy() { return this.air || this.pend > 0; }
  update(dt, wantJump, enabled = true) {
    if (wantJump && enabled && !this.busy) { this.pend = 0.1; this.cr = 1; }
    if (this.pend > 0) { this.pend -= dt; if (this.pend <= 0) { this.vy = 4.4; this.air = true; this.cr = 0; this.onJump && this.onJump(); } }
    if (this.air) {
      this.vy -= 11 * dt; this.y += this.vy * dt;
      if (this.y <= 0) { this.y = 0; this.vy = 0; this.air = false; this.cr = 0.75; this.onLand && this.onLand(); }
    } else if (this.pend <= 0) this.cr = Math.max(0, this.cr - dt * 4.5);
  }
}
export const wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));
