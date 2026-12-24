import * as THREE from 'three';
import { pageSVG, LEAF_DEFS, PAGE_W_PX, PAGE_H_PX } from './pages.js';

export const PAGE_W = 3.0;
export const PAGE_H = 4.0;
export const N_LEAVES = LEAF_DEFS.length;

const DZ = 0.024; // thickness of one leaf
const BASE_Z = 0.1; // stack sits a little above the table
const PEEL = 0.5; // fraction of a row that is still flat while its corner peels
const KAPPA = 0.5; // bend at mid-turn (radians)
const NU = 44;
const NV = 30;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => {
  x = clamp01(x);
  return x * x * (3 - 2 * x);
};

/* ----------------------------- animations ----------------------------- */

export const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
export const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

/* ----------------------------- textures ------------------------------- */

function makeGrainPattern() {
  const size = 180;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 250 + Math.random() * 5;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function renderSvgToCanvas(svg, w, h, grainCanvas) {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#FAF9F8';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = ctx.createPattern(grainCanvas, 'repeat');
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
        URL.revokeObjectURL(url);
        resolve(c);
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to rasterize page'));
    };
    img.src = url;
  });
}

export async function loadTextures(anisotropy = 8, onProgress) {
  const grain = makeGrainPattern();
  const scale = 1.2;
  const w = Math.round(PAGE_W_PX * scale);
  const h = Math.round(PAGE_H_PX * scale);
  const names = [...new Set(LEAF_DEFS.flat())];
  const textures = {};
  let done = 0;
  const tasks = names.map(async (name) => {
    const svg = pageSVG(name);
    const canvas = await renderSvgToCanvas(svg, w, h, grain);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = anisotropy;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    textures[name] = tex;
    done += 1;
    onProgress?.(done / names.length);
  });
  await Promise.all(tasks);
  return textures;
}

function makeEdgeTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ECE9E3';
  ctx.fillRect(0, 0, 64, 64);
  for (let y = 2; y < 64; y += 5) {
    ctx.fillStyle = 'rgba(110,102,88,0.18)';
    ctx.fillRect(0, y, 64, 0.9);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/* --------------------------- leaf material ---------------------------- */

function makeLeafMaterial(frontTex, backTex) {
  const mat = new THREE.MeshStandardMaterial({
    map: frontTex,
    roughness: 0.93,
    metalness: 0,
    side: THREE.DoubleSide,
  });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.frontMap = { value: frontTex };
    shader.uniforms.backMap = { value: backTex };
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <map_pars_fragment>',
        `#include <map_pars_fragment>
        uniform sampler2D frontMap;
        uniform sampler2D backMap;`
      )
      .replace(
        '#include <map_fragment>',
        `
        vec2 uvFront = vMapUv;
        vec2 uvBack = vec2(1.0 - vMapUv.x, vMapUv.y);
        vec4 sampledDiffuseColor = gl_FrontFacing ? texture2D(frontMap, uvFront) : texture2D(backMap, uvBack);
        diffuseColor *= sampledDiffuseColor;
        `
      );
  };
  mat.customProgramCacheKey = () => 'bloom-leaf-material';
  return mat;
}

/* ------------------------------ geometry ------------------------------ */

function buildGeometry() {
  const cols = NU + 1;
  const rows = NV + 1;
  const count = cols * rows;
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  for (let j = 0; j < rows; j++) {
    for (let k = 0; k < cols; k++) {
      const idx = j * cols + k;
      uvs[idx * 2] = k / NU;
      uvs[idx * 2 + 1] = j / NV;
    }
  }
  const indices = new Uint16Array(NU * NV * 6);
  let p = 0;
  for (let j = 0; j < NV; j++) {
    for (let k = 0; k < NU; k++) {
      const a = j * cols + k;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      indices[p++] = a;
      indices[p++] = b;
      indices[p++] = c;
      indices[p++] = b;
      indices[p++] = d;
      indices[p++] = c;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  return geo;
}

const ARC_STEPS = 40;

function rebuildLeaf(leaf) {
  const { i, t, lead, dir, cornerSign } = leaf;
  const zR = BASE_Z + (N_LEAVES - 1 - i) * DZ;
  const zL = BASE_Z + i * DZ;
  const zBase = zR + (zL - zR) * smooth(t);
  const pos = leaf.pos;
  const nor = leaf.nor;
  const cols = NU + 1;
  const rows = NV + 1;
  const xArc = new Float32Array(ARC_STEPS + 1);
  const zArc = new Float32Array(ARC_STEPS + 1);

  for (let j = 0; j < rows; j++) {
    const v = j / NV;
    const leadAxis = 1 - 2 * v;
    const leadShape = Math.sign(leadAxis) * Math.pow(Math.abs(leadAxis), 0.72);
    let tv = t + dir * cornerSign * lead * leadShape;
    tv = clamp01(tv);
    const u0 = tv < PEEL ? 1 - tv / PEEL : 0;
    const h = Math.PI * Math.pow(tv, 0.85);
    const K = KAPPA * Math.sin(Math.PI * tv);
    const span = (1 - u0) * PAGE_W;

    if (u0 >= 1 - 1e-6 || span < 1e-5) {
      for (let k = 0; k < cols; k++) {
        const idx = (j * cols + k) * 3;
        pos[idx] = (k / NU) * PAGE_W;
        pos[idx + 1] = (v - 0.5) * PAGE_H;
        pos[idx + 2] = zBase;
      }
      continue;
    }

    let ax = 0;
    let az = 0;
    const ds = span / ARC_STEPS;
    xArc[0] = 0;
    zArc[0] = 0;
    for (let m = 1; m <= ARC_STEPS; m++) {
      const sMid = (m - 0.5) / ARC_STEPS;
      const th = h + K * Math.pow(sMid, 1.15);
      ax += Math.cos(th) * ds;
      az += Math.sin(th) * ds;
      xArc[m] = ax;
      zArc[m] = az;
    }

    for (let k = 0; k < cols; k++) {
      const u = k / NU;
      const idx = (j * cols + k) * 3;
      if (u <= u0) {
        pos[idx] = u * PAGE_W;
        pos[idx + 1] = (v - 0.5) * PAGE_H;
        pos[idx + 2] = zBase;
      } else {
        const su = (u - u0) / (1 - u0);
        const f = su * ARC_STEPS;
        const m = Math.min(ARC_STEPS - 1, Math.floor(f));
        const frac = f - m;
        const x = u0 * PAGE_W + xArc[m] + (xArc[m + 1] - xArc[m]) * frac;
        const z = zBase + zArc[m] + (zArc[m + 1] - zArc[m]) * frac;
        pos[idx] = x;
        pos[idx + 1] = (v - 0.5) * PAGE_H;
        pos[idx + 2] = z;
      }
    }
  }

  const tu = [0, 0, 0];
  const tvv = [0, 0, 0];
  for (let j = 0; j < rows; j++) {
    for (let k = 0; k < cols; k++) {
      const k0 = Math.max(0, k - 1);
      const k1 = Math.min(cols - 1, k + 1);
      const j0 = Math.max(0, j - 1);
      const j1 = Math.min(rows - 1, j + 1);
      const a = (j * cols + k0) * 3;
      const b = (j * cols + k1) * 3;
      const c = (j0 * cols + k) * 3;
      const d = (j1 * cols + k) * 3;
      tu[0] = pos[b] - pos[a];
      tu[1] = pos[b + 1] - pos[a + 1];
      tu[2] = pos[b + 2] - pos[a + 2];
      tvv[0] = pos[d] - pos[c];
      tvv[1] = pos[d + 1] - pos[c + 1];
      tvv[2] = pos[d + 2] - pos[c + 2];
      const nx = tu[1] * tvv[2] - tu[2] * tvv[1];
      const ny = tu[2] * tvv[0] - tu[0] * tvv[2];
      const nz = tu[0] * tvv[1] - tu[1] * tvv[0];
      const len = Math.hypot(nx, ny, nz) || 1;
      const idx = (j * cols + k) * 3;
      nor[idx] = nx / len;
      nor[idx + 1] = ny / len;
      nor[idx + 2] = nz / len;
    }
  }

  leaf.geo.attributes.position.needsUpdate = true;
  leaf.geo.attributes.normal.needsUpdate = true;
}

/* -------------------------------- Book -------------------------------- */

export class Book {
  constructor(scene, textures) {
    this.group = new THREE.Group();
    scene.add(this.group);
    this.time = 0;
    this.k = 0;
    this.offset = -PAGE_W / 2;
    this.group.position.x = this.offset;
    this.leaves = [];

    const edgeTex = makeEdgeTexture();
    const edgeMat = new THREE.MeshStandardMaterial({
      map: edgeTex,
      roughness: 0.95,
      metalness: 0,
    });
    const topMat = new THREE.MeshStandardMaterial({
      color: 0xece9e3,
      roughness: 0.95,
      metalness: 0,
    });
    const boxMats = [edgeMat, edgeMat, edgeMat, edgeMat, topMat, topMat];
    this.stackGeo = new THREE.BoxGeometry(1, 1, 1);
    this.leftStack = new THREE.Mesh(this.stackGeo, boxMats);
    this.rightStack = new THREE.Mesh(this.stackGeo, boxMats);
    this.leftStack.castShadow = this.leftStack.receiveShadow = true;
    this.rightStack.castShadow = this.rightStack.receiveShadow = true;
    this.leftStack.frustumCulled = false;
    this.rightStack.frustumCulled = false;
    this.boxTopL = null;
    this.boxTopR = null;
    this.group.add(this.leftStack, this.rightStack);

    for (let i = 0; i < N_LEAVES; i++) {
      const [frontName, backName] = LEAF_DEFS[i];
      const geo = buildGeometry();
      const mat = makeLeafMaterial(textures[frontName], textures[backName]);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      this.group.add(mesh);
      const leaf = {
        i,
        t: 0,
        lead: 0,
        leadTarget: 0,
        dir: 1,
        cornerSign: 1,
        anim: null,
        geo,
        mesh,
        pos: geo.attributes.position.array,
        nor: geo.attributes.normal.array,
        dirty: true,
      };
      this.leaves.push(leaf);
      rebuildLeaf(leaf);
      leaf.dirty = false;
    }
    this.updateStack(null, BASE_Z + (N_LEAVES - 1) * DZ, 1);
  }

  get animatingCount() {
    let n = 0;
    for (const l of this.leaves) if (l.anim) n++;
    return n;
  }

  get busy() {
    return this.animatingCount > 0;
  }

  recomputeK() {
    let k = 0;
    for (let i = 0; i < N_LEAVES; i++) {
      if (this.leaves[i].t >= 0.9995) k++;
      else break;
    }
    this.k = k;
  }

  turn(i, to, opts = {}) {
    const {
      duration = 0.95,
      delay = 0,
      ease = easeInOutCubic,
      lead = 0.15,
      cornerSign = 1,
    } = opts;
    const leaf = this.leaves[i];
    const from = leaf.t;
    if (leaf.anim?.resolve) leaf.anim.resolve();
    leaf.dir = to > from ? 1 : -1;
    leaf.cornerSign = cornerSign;
    return new Promise((resolve) => {
      leaf.anim = {
        from,
        to,
        start: this.time,
        delay,
        dur: Math.max(0.05, duration),
        ease,
        lead,
        resolve,
      };
      leaf.leadTarget = lead;
    });
  }

  fastForward() {
    for (const leaf of this.leaves) {
      if (leaf.anim) {
        const a = leaf.anim;
        leaf.t = a.to;
        leaf.anim = null;
        leaf.lead = 0;
        leaf.leadTarget = 0;
        leaf.dirty = true;
        a.resolve?.();
      }
    }
    this.recomputeK();
  }

  resetClosedFront() {
    for (const leaf of this.leaves) {
      if (leaf.anim?.resolve) leaf.anim.resolve();
      leaf.anim = null;
      leaf.t = 0;
      leaf.lead = 0;
      leaf.leadTarget = 0;
      leaf.dir = 1;
      leaf.cornerSign = 1;
      leaf.dirty = true;
    }
    this.k = 0;
    this.offset = -PAGE_W / 2;
    this.group.position.x = this.offset;
  }

  update(dt) {
    this.time += dt;
    let moving = false;
    for (const leaf of this.leaves) {
      if (leaf.anim) {
        const a = leaf.anim;
        const elapsed = this.time - a.start - a.delay;
        const u = clamp01(elapsed / a.dur);
        leaf.t = a.from + (a.to - a.from) * a.ease(u);
        leaf.leadTarget = a.lead * (1 - smooth((u - 0.55) / 0.4));
        if (u >= 1) {
          leaf.t = a.to;
          leaf.anim = null;
          leaf.lead = 0;
          leaf.leadTarget = 0;
          leaf.dirty = true;
          a.resolve?.();
        } else {
          leaf.dirty = true;
        }
        moving = true;
      }
      const dl = leaf.leadTarget - leaf.lead;
      if (Math.abs(dl) > 0.0003) {
        leaf.lead += dl * (1 - Math.exp(-dt * 15));
        leaf.dirty = true;
        moving = true;
      } else if (dl !== 0) {
        leaf.lead = leaf.leadTarget;
        leaf.dirty = true;
      }
      if (leaf.dirty) {
        rebuildLeaf(leaf);
        leaf.dirty = false;
        moving = true;
      }
    }
    this.recomputeK();

    // book slides so the closed front, closed back and open spreads stay centred
    const l0 = this.leaves[0];
    const lN = this.leaves[N_LEAVES - 1];
    let targetOffset = 0;
    if (this.k === 0 && l0.t < 0.005 && !l0.anim) targetOffset = -PAGE_W / 2;
    else if (this.k === N_LEAVES && lN.t > 0.995 && !lN.anim) targetOffset = PAGE_W / 2;
    const prevOffset = this.offset;
    this.offset += (targetOffset - this.offset) * (1 - Math.exp(-dt * 3.4));
    if (Math.abs(targetOffset - this.offset) < 0.0005) this.offset = targetOffset;
    if (Math.abs(prevOffset - this.offset) > 1e-5) moving = true;
    this.group.position.x = this.offset;

    // stack blocks sit just beneath the topmost resting sheet on each side
    let topRight = null;
    let topLeft = null;
    for (const l of this.leaves) {
      if (l.anim) continue;
      if (l.t < 0.001) {
        topRight = BASE_Z + (N_LEAVES - 1 - l.i) * DZ;
        break;
      }
    }
    for (let i = N_LEAVES - 1; i >= 0; i--) {
      const l = this.leaves[i];
      if (!l.anim && l.t > 0.999) {
        topLeft = BASE_Z + i * DZ;
        break;
      }
    }
    if (this.updateStack(topLeft, topRight, dt)) moving = true;
    return moving;
  }

  applyPose(poses, offset) {
    for (let i = 0; i < N_LEAVES; i++) {
      const p = poses[i];
      const leaf = this.leaves[i];
      leaf.anim = null;
      leaf.t = p.t;
      leaf.lead = p.lead;
      leaf.leadTarget = p.lead;
      leaf.dir = p.dir ?? 1;
      leaf.cornerSign = p.cornerSign ?? 1;
      rebuildLeaf(leaf);
      leaf.dirty = false;
    }
    this.recomputeK();
    this.offset = offset;
    this.group.position.x = offset;
    let topRight = null;
    let topLeft = null;
    for (let i = 0; i < N_LEAVES; i++) {
      if (poses[i].inFlight) continue;
      if (this.leaves[i].t < 0.001) {
        topRight = BASE_Z + (N_LEAVES - 1 - i) * DZ;
        break;
      }
    }
    for (let i = N_LEAVES - 1; i >= 0; i--) {
      if (poses[i].inFlight) continue;
      if (this.leaves[i].t > 0.999) {
        topLeft = BASE_Z + i * DZ;
        break;
      }
    }
    this.boxTopL = null;
    this.boxTopR = null;
    this.updateStack(topLeft, topRight, 1);
  }

  updateStack(topLeft, topRight, dt) {
    const GROUND_Z = 0.006;
    const d = Math.max(dt, 0.001);
    const prevR = this.boxTopR;
    const prevL = this.boxTopL;
    if (topRight === null) this.boxTopR = null;
    else if (this.boxTopR === null) this.boxTopR = topRight;
    else {
      this.boxTopR += (topRight - this.boxTopR) * (1 - Math.exp(-d * 20));
      if (Math.abs(topRight - this.boxTopR) < 0.0005) this.boxTopR = topRight;
    }
    if (topLeft === null) this.boxTopL = null;
    else if (this.boxTopL === null) this.boxTopL = topLeft;
    else {
      this.boxTopL += (topLeft - this.boxTopL) * (1 - Math.exp(-d * 20));
      if (Math.abs(topLeft - this.boxTopL) < 0.0005) this.boxTopL = topLeft;
    }
    const moved = prevR !== this.boxTopR || prevL !== this.boxTopL;

    const place = (mesh, top, sign) => {
      if (top === null) {
        mesh.visible = false;
        return;
      }
      const zTop = top - DZ * 0.55;
      const height = zTop - GROUND_Z;
      if (height < 0.02) {
        mesh.visible = false;
        return;
      }
      mesh.visible = true;
      mesh.scale.set(PAGE_W - 0.012, PAGE_H - 0.01, height);
      mesh.position.set((sign * PAGE_W) / 2, 0, GROUND_Z + height / 2);
    };
    place(this.rightStack, this.boxTopR, 1);
    place(this.leftStack, this.boxTopL, -1);
    return moved;
  }
}
