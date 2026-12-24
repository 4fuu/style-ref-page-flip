import * as THREE from 'three';
import {
  Book,
  loadTextures,
  N_LEAVES,
  PAGE_W,
  PAGE_H,
  easeInOutCubic,
  easeInOutSine,
  easeOutCubic,
} from './book.js';

const params = new URLSearchParams(location.search);
const canvas = document.getElementById('scene');
const loader = document.getElementById('loader');
const loaderFill = document.getElementById('loader-fill');
const body = document.body;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth01 = (x) => {
  x = clamp01(x);
  return x * x * (3 - 2 * x);
};

/* ------------------------------ renderer ------------------------------ */

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  preserveDrawingBuffer: params.has('film'),
  powerPreference: 'high-performance',
});
const glInfo = renderer.getContext();
const dbgExt = glInfo.getExtension('WEBGL_debug_renderer_info');
const gpuName = dbgExt ? String(glInfo.getParameter(dbgExt.UNMASKED_RENDERER_WEBGL)) : '';
const lowPower = /swiftshader|llvmpipe|software/i.test(gpuName) && params.get('hq') !== '1';
renderer.setPixelRatio(lowPower ? 1 : Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;

const scene = new THREE.Scene();
const BG_LIGHT = new THREE.Color('#E2DDD6');
const BG_DARK = new THREE.Color('#6F6659');
const bgColor = BG_LIGHT.clone();
scene.background = bgColor;

const FOV = 26;
const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 60);
const camTilt = -2.0;
function fitCamera() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  const aspect = w / h;
  camera.aspect = aspect;
  const tan = Math.tan((FOV * Math.PI) / 360);
  const dV = 2.83 / tan;
  const dH = 3.74 / (tan * aspect);
  const dist = Math.max(dV, dH);
  camera.position.set(0, camTilt, dist);
  camera.lookAt(0, 0.03, 0);
  camera.updateProjectionMatrix();
}
fitCamera();
window.addEventListener('resize', fitCamera);

/* ------------------------------- lights ------------------------------- */

const ambient = new THREE.AmbientLight(0xffffff, 2.2);
const dir = new THREE.DirectionalLight(0xfffdfa, 1.27);
dir.position.set(-3.2, 8.0, 9.5);
dir.target.position.set(0, 0, 0);
dir.castShadow = true;
dir.shadow.mapSize.set(lowPower ? 1024 : 2048, lowPower ? 1024 : 2048);
dir.shadow.camera.left = -5.4;
dir.shadow.camera.right = 5.4;
dir.shadow.camera.top = 5.4;
dir.shadow.camera.bottom = -5.4;
dir.shadow.camera.near = 2;
dir.shadow.camera.far = 30;
dir.shadow.radius = lowPower ? 8 : 11;
dir.shadow.blurSamples = lowPower ? 8 : 16;
dir.shadow.bias = -0.0002;
scene.add(ambient, dir, dir.target);

/* ------------------------------- ground ------------------------------- */

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(40, 40),
  new THREE.ShadowMaterial({ color: 0x2f2618, opacity: 0.24 })
);
ground.position.z = 0;
ground.receiveShadow = true;
scene.add(ground);

function makeContactTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(256, 256, 30, 256, 256, 252);
  g.addColorStop(0, 'rgba(38,31,21,0.11)');
  g.addColorStop(0.45, 'rgba(38,31,21,0.085)');
  g.addColorStop(0.7, 'rgba(38,31,21,0.038)');
  g.addColorStop(0.88, 'rgba(38,31,21,0.01)');
  g.addColorStop(1, 'rgba(38,31,21,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
const contact = new THREE.Mesh(
  new THREE.PlaneGeometry(7.6, 5.8),
  new THREE.MeshBasicMaterial({
    map: makeContactTexture(),
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  })
);
contact.position.set(0.16, -0.2, 0.001);
contact.renderOrder = -1;
scene.add(contact);

/* ------------------------------ boot -------------------------------- */

async function boot() {
  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  const textures = await loadTextures(Math.min(anisotropy, 8), (p) => {
    if (loaderFill) loaderFill.style.transform = `scaleX(${p})`;
  });

  if (params.has('pages')) {
    showPageSheet(textures);
    return;
  }

  const book = new Book(scene, textures);
  window.__bloom = { book, scene, camera, renderer };

  let dark = 0;
  let demoRunning = false;
  let demoToken = 0;

  const spawnSpread = (k) => {
    book.resetClosedFront();
    for (let i = 0; i < N_LEAVES; i++) {
      book.leaves[i].t = i < k ? 1 : 0;
      book.leaves[i].dirty = true;
      book.leaves[i].leadTarget = 0;
    }
    book.recomputeK();
    book.offset = k === 0 ? -PAGE_W / 2 : k === N_LEAVES ? PAGE_W / 2 : 0;
    book.group.position.x = book.offset;
    book.update(0.016);
    dark = clamp01(book.leaves[3].t) * clamp01(1 - book.leaves[4].t);
    bgColor.copy(BG_LIGHT).lerp(BG_DARK, dark);
    body.classList.toggle('dark', dark > 0.45);
  };

  if (params.has('spread')) {
    const k = Math.max(0, Math.min(N_LEAVES, parseInt(params.get('spread'), 10) || 0));
    spawnSpread(k);
    body.classList.add('ready');
  } else if (params.get('demo') === '0') {
    spawnSpread(0);
    body.classList.add('ready');
  } else {
    spawnSpread(0);
    dark = 0;
  }
  if (params.get('ui') === '0') document.getElementById('ui')?.style.setProperty('display', 'none');
  loader?.classList.add('hidden');

  /* ------------------------------ pointer ------------------------------ */

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.32);
  const hit = new THREE.Vector3();

  function toLocal(e) {
    const r = canvas.getBoundingClientRect();
    ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    if (!raycaster.ray.intersectPlane(dragPlane, hit)) return null;
    return { x: hit.x - book.group.position.x, wx: hit.x, y: hit.y };
  }

  let drag = null;
  let hoverLeaf = null;

  function clearHover() {
    if (hoverLeaf && !hoverLeaf.anim) hoverLeaf.leadTarget = 0;
    hoverLeaf = null;
    if (!drag) canvas.style.cursor = 'default';
  }

  function updateHover(e) {
    if (drag || demoRunning || book.busy) {
      clearHover();
      return;
    }
    const p = toLocal(e);
    if (!p) {
      clearHover();
      return;
    }
    let best = null;
    if (p.x > 0.05 * PAGE_W && book.k < N_LEAVES) {
      const leaf = book.leaves[book.k];
      const d = Math.hypot(PAGE_W - p.x, PAGE_H / 2 - Math.abs(p.y));
      const prox = clamp01(1 - d / 0.95);
      if (prox > 0.02) best = { leaf, prox, dir: 1, cornerSign: p.y < 0 ? 1 : -1 };
    }
    if (p.x < -0.05 * PAGE_W && book.k > 0) {
      const leaf = book.leaves[book.k - 1];
      const d = Math.hypot(p.x + PAGE_W, PAGE_H / 2 - Math.abs(p.y));
      const prox = clamp01(1 - d / 0.95);
      if (prox > 0.02 && (!best || prox > best.prox))
        best = { leaf, prox, dir: -1, cornerSign: p.y < 0 ? 1 : -1 };
    }
    if (best) {
      if (hoverLeaf && hoverLeaf !== best.leaf && !hoverLeaf.anim) hoverLeaf.leadTarget = 0;
      hoverLeaf = best.leaf;
      best.leaf.dir = best.dir;
      best.leaf.cornerSign = best.cornerSign;
      best.leaf.leadTarget = 0.17 * Math.pow(best.prox, 1.5);
      canvas.style.cursor = 'grab';
    } else {
      clearHover();
    }
  }

  function cornerInfo(p) {
    const ax = Math.abs(p.x) / PAGE_W;
    const ay = Math.abs(p.y) / (PAGE_H / 2);
    const cornerF = smooth01((ay - 0.3) / 0.62) * smooth01((ax - 0.22) / 0.62);
    return { cornerSign: p.y < 0 ? 1 : -1, lead: 0.016 + 0.185 * cornerF };
  }

  function cancelDemo() {
    if (!demoRunning) return false;
    demoToken += 1;
    demoRunning = false;
    body.classList.remove('demo');
    book.fastForward();
    return true;
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const wasDemo = cancelDemo();
    if (wasDemo) body.classList.add('ready');
    if (book.busy) return;
    const p = toLocal(e);
    if (!p) return;
    let leaf = null;
    let dir = 0;
    if (p.x > 0.07 * PAGE_W && book.k < N_LEAVES) {
      leaf = book.leaves[book.k];
      dir = 1;
    } else if (p.x < -0.07 * PAGE_W && book.k > 0) {
      leaf = book.leaves[book.k - 1];
      dir = -1;
    }
    if (!leaf) return;
    clearHover();
    const info = cornerInfo(p);
    leaf.dir = dir;
    leaf.cornerSign = info.cornerSign;
    leaf.leadTarget = info.lead;
    drag = {
      leaf,
      dir,
      pointerId: e.pointerId,
      startX: p.x,
      startWX: p.wx,
      startT: leaf.t,
      lastT: leaf.t,
      lastTime: performance.now(),
      moved: 0,
      velocity: 0,
      cornerLead: info.lead,
    };
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {}
    canvas.style.cursor = 'grabbing';
    e.preventDefault();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (drag && e.pointerId === drag.pointerId) {
      const p = toLocal(e);
      if (!p) return;
      const dx = p.wx - drag.startWX;
      drag.moved = Math.max(drag.moved, Math.abs(dx));
      const t = clamp01(drag.startT - dx / (PAGE_W * 1.02));
      const now = performance.now();
      const dt = Math.max(1, now - drag.lastTime);
      drag.velocity = (t - drag.lastT) / (dt / 1000);
      drag.lastT = t;
      drag.lastTime = now;
      const nearEnd = t < 0.025 || t > 0.975;
      drag.leaf.leadTarget = nearEnd ? 0 : drag.cornerLead;
      drag.leaf.t = t;
      drag.leaf.dirty = true;
      return;
    }
    updateHover(e);
  });

  function endDrag(e) {
    if (!drag || (e && e.pointerId !== drag.pointerId)) return;
    const d = drag;
    drag = null;
    try {
      canvas.releasePointerCapture(d.pointerId);
    } catch {}
    canvas.style.cursor = 'default';
    const leaf = d.leaf;
    if (d.moved < 0.09) {
      leaf.lead = 0;
      leaf.leadTarget = 0;
      leaf.dirty = true;
      book.turn(leaf.i, d.dir === 1 ? 1 : 0, { duration: 0.92, lead: 0.13 });
      return;
    }
    const t = leaf.t;
    let target;
    if (d.dir === 1) target = t > 0.28 || d.velocity > 0.7 ? 1 : 0;
    else target = t < 0.72 || d.velocity < -0.7 ? 0 : 1;
    if (d.dir === 1 && d.velocity < -1.4) target = 0;
    if (d.dir === -1 && d.velocity > 1.4) target = 1;
    const remaining = Math.abs(target - t);
    const duration = Math.min(0.78, 0.2 + 0.45 * Math.sqrt(remaining + 0.05));
    leaf.dir = d.dir;
    book.turn(leaf.i, target, { duration, ease: easeOutCubic, lead: 0 });
  }

  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('pointerleave', () => {
    if (!drag) clearHover();
  });

  function nextPage() {
    if (book.busy) return;
    if (book.k < N_LEAVES) book.turn(book.k, 1, { duration: 0.95, lead: 0.14 });
  }
  function prevPage() {
    if (book.busy) return;
    if (book.k > 0) book.turn(book.k - 1, 0, { duration: 0.95, lead: 0.14 });
  }

  window.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey) return;
      if (Math.abs(e.deltaY) < 6) return;
      if (cancelDemo()) {
        body.classList.add('ready');
        return;
      }
      if (book.busy) return;
      if (e.deltaY > 0) nextPage();
      else prevPage();
    },
    { passive: true }
  );

  window.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLElement && e.target.tagName === 'BUTTON' && e.key === ' ') return;
    if (['ArrowRight', ' ', 'PageDown'].includes(e.key)) {
      e.preventDefault();
      if (cancelDemo()) body.classList.add('ready');
      nextPage();
    } else if (['ArrowLeft', 'PageUp'].includes(e.key)) {
      e.preventDefault();
      if (cancelDemo()) body.classList.add('ready');
      prevPage();
    }
  });

  /* ------------------------------ demo -------------------------------- */

  const wait = (ms, token) =>
    new Promise((resolve) => setTimeout(() => resolve(token === demoToken), ms));

  async function runDemo(initial) {
    const token = ++demoToken;
    demoRunning = true;
    body.classList.add('demo');
    body.classList.remove('ready');
    try {
      if (!initial) {
        spawnSpread(0);
        dark = 0;
        bgColor.copy(BG_LIGHT);
        body.classList.remove('dark');
      }
      if (!(await wait(initial ? 1000 : 800, token))) return;
      const step = async (i, to, opts, rest) => {
        if (token !== demoToken) return false;
        await book.turn(i, to, opts);
        if (token !== demoToken) return false;
        if (rest) return wait(rest, token);
        return true;
      };
      if (!(await step(0, 1, { duration: 1.0, lead: 0.18 }, 640))) return;
      if (!(await step(1, 1, { duration: 0.95, lead: 0.17 }, 880))) return;
      if (!(await step(2, 1, { duration: 0.95, lead: 0.16 }, 1000))) return;
      if (!(await step(3, 1, { duration: 1.02, lead: 0.21 }, 1620))) return;
      if (!(await step(4, 1, { duration: 0.9, lead: 0.16 }, 340))) return;
      if (!(await step(5, 1, { duration: 0.88, lead: 0.15 }, 300))) return;
      if (!(await step(6, 1, { duration: 0.95, lead: 0.15 }, 500))) return;
      const fan = [];
      for (let i = N_LEAVES - 1; i >= 0; i--) {
        fan.push(
          book.turn(i, 0, {
            duration: 0.82,
            delay: (N_LEAVES - 1 - i) * 0.115,
            lead: 0.22,
            ease: easeInOutSine,
          })
        );
      }
      await Promise.all(fan);
      if (token !== demoToken) return;
      if (!(await wait(480, token))) return;
    } finally {
      if (token === demoToken) {
        demoRunning = false;
        body.classList.remove('demo');
        body.classList.add('ready');
      }
    }
  }

  const replayBtn = document.getElementById('replay');
  replayBtn?.addEventListener('click', () => {
    if (demoRunning) return;
    runDemo(false);
  });

  /* ------------------------------ film mode ----------------------------- */

  function buildFilmSchedule() {
    const turns = [];
    let cursor = 1000;
    const steps = [
      [0, 1.0, 0.18, 640],
      [1, 0.95, 0.17, 880],
      [2, 0.95, 0.16, 1000],
      [3, 1.02, 0.21, 1620],
      [4, 0.9, 0.16, 340],
      [5, 0.88, 0.15, 300],
      [6, 0.95, 0.15, 500],
    ];
    for (const [leaf, dur, lead, rest] of steps) {
      turns.push({
        leaf,
        from: 0,
        to: 1,
        start: cursor,
        dur: dur * 1000,
        lead,
        ease: easeInOutCubic,
      });
      cursor += dur * 1000 + rest;
    }
    const fanStart = cursor;
    const fan = [];
    for (let i = N_LEAVES - 1; i >= 0; i--) {
      fan.push({
        leaf: i,
        start: fanStart + (N_LEAVES - 1 - i) * 115,
        dur: 820,
        lead: 0.22,
        ease: easeInOutSine,
      });
    }
    const end = fanStart + (N_LEAVES - 1) * 115 + 820;
    return { turns, fan, fanStart, end, total: end + 480 };
  }
  const FILM = buildFilmSchedule();

  function filmStateAt(T) {
    const poses = [];
    for (let i = 0; i < N_LEAVES; i++)
      poses.push({ t: 0, lead: 0, dir: 1, cornerSign: 1, inFlight: false });
    for (const turn of FILM.turns) {
      if (T < turn.start) break;
      const p = poses[turn.leaf];
      if (T < turn.start + turn.dur) {
        const u = (T - turn.start) / turn.dur;
        p.t = turn.from + (turn.to - turn.from) * turn.ease(u);
        p.lead = turn.lead * (1 - smooth01((u - 0.55) / 0.4));
        p.dir = 1;
        p.inFlight = true;
      } else {
        p.t = turn.to;
        p.lead = 0;
        p.dir = 1;
        p.inFlight = false;
      }
    }
    if (T >= FILM.fanStart) {
      for (const turn of FILM.fan) {
        const p = poses[turn.leaf];
        p.dir = -1;
        p.cornerSign = 1;
        if (T < turn.start) {
          p.t = 1;
          p.lead = turn.lead;
          p.inFlight = true;
        } else if (T < turn.start + turn.dur) {
          const u = (T - turn.start) / turn.dur;
          p.t = 1 - turn.ease(u);
          p.lead = turn.lead * (1 - smooth01((u - 0.55) / 0.4));
          p.inFlight = true;
        } else {
          p.t = 0;
          p.lead = 0;
          p.inFlight = false;
        }
      }
    }
    return poses;
  }

  function filmDarkTarget(T) {
    const poses = filmStateAt(T);
    let inFlight = 0;
    for (const p of poses) if (p.inFlight) inFlight++;
    if (inFlight > 1) return 0;
    return clamp01(poses[3].t) * clamp01(1 - poses[4].t);
  }

  function filmDarkAt(T) {
    let d = 0;
    const stepMs = 25;
    const start = Math.max(0, T - 1400);
    for (let t = start; t < T; t += stepMs) {
      d += (filmDarkTarget(t) - d) * (1 - Math.exp(-(stepMs / 1000) * 6.5));
    }
    return d;
  }

  function filmOffsetAt(T) {
    const W2 = PAGE_W / 2;
    const decay = (T0, from, to) => to + (from - to) * Math.exp((-3.4 * Math.max(0, T - T0)) / 1000);
    if (T < 1000) return -W2;
    if (T < 12430) return decay(1000, -W2, 0);
    const offAtFanStart = decay(12430, 0, W2);
    if (T < FILM.fanStart) return decay(12430, 0, W2);
    const offAtFanEnd = decay(FILM.fanStart, offAtFanStart, 0);
    if (T < FILM.end) return decay(FILM.fanStart, offAtFanStart, 0);
    return decay(FILM.end, offAtFanEnd, -W2);
  }

  function filmAt(T) {
    book.applyPose(filmStateAt(T), filmOffsetAt(T));
    const d = clamp01(filmDarkAt(T));
    bgColor.copy(BG_LIGHT).lerp(BG_DARK, d);
    body.classList.toggle('dark', d > 0.45);
    renderer.render(scene, camera);
  }
  window.__bloom.filmAt = filmAt;
  window.__bloom.filmDuration = FILM.total;

  /* ------------------------------ loop --------------------------------- */

  fitCamera();
  if (params.has('film')) {
    filmAt(0);
    return;
  }
  const clock = new THREE.Clock();
  let forceRender = true;
  window.addEventListener('resize', () => {
    fitCamera();
    forceRender = true;
  });

  function frame() {
    const dt = Math.min(clock.getDelta(), 1.0);
    const moving = book.update(dt);
    let target = 0;
    if (book.animatingCount <= 1) {
      target = clamp01(book.leaves[3].t) * clamp01(1 - book.leaves[4].t);
    }
    const darkPrev = dark;
    dark += (target - dark) * (1 - Math.exp(-dt * 6.5));
    if (Math.abs(target - dark) < 0.0004) dark = target;
    const darkChanged = Math.abs(dark - darkPrev) > 1e-5;
    bgColor.copy(BG_LIGHT).lerp(BG_DARK, dark);
    const isDark = dark > 0.45;
    if (isDark !== body.classList.contains('dark')) body.classList.toggle('dark', isDark);
    if (moving || darkChanged || book.animatingCount > 0 || forceRender) {
      renderer.render(scene, camera);
      forceRender = false;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  if (params.has('spread') || params.get('demo') === '0') {
    // static view for checks
  } else if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    body.classList.add('ready');
  } else {
    runDemo(true);
  }
}

function showPageSheet(textures) {
  const wrap = document.createElement('div');
  wrap.className = 'sheet';
  const names = [
    'cover',
    'endpaper',
    'contents',
    'idea',
    'monogram',
    'usageLeft',
    'usageRight',
    'signatureLeft',
    'signatureRight',
    'numerals',
    'colour',
    'typoLeft',
    'typoRight',
    'backCover',
  ];
  names.forEach((name, idx) => {
    const fig = document.createElement('figure');
    const c = document.createElement('canvas');
    c.width = 450;
    c.height = 600;
    c.getContext('2d').drawImage(textures[name].image, 0, 0, 450, 600);
    const cap = document.createElement('figcaption');
    cap.textContent = `${idx} ${name}`;
    fig.append(c, cap);
    wrap.append(fig);
  });
  loader?.classList.add('hidden');
  body.append(wrap);
}

boot().catch((err) => {
  console.error(err);
  if (loader) loader.textContent = 'Could not start the booklet.';
});
