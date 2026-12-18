/* =========================================================================
   isoSoccer V11 — 3D player renderer, football kit and animation system
   Models: Quaternius "Superhero Male" base mesh/rig (CC0)
   Motion: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu),
           GLB conversion from huggingface.co/datasets/codepawl/cmu-mocap-glb
   ========================================================================= */
(function () {
  'use strict';
  const LIB = window.ISO3D_LIB;
  if (!LIB) { console.warn('[iso3d] three.js bundle missing'); return; }
  const THREE = LIB.THREE;
  const { GLTFLoader, MeshoptDecoder, SkeletonUtils } = LIB;

  const UNIT = 44;                 // game units per metre (1.81 m player = ~80 units)
  const BASE_Y = 0.55;             // lifts boot soles onto the pitch line
  const BALL_R = 7.5;              // game units; readable 3D match ball for the full-size pitch
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  let renderer = null, scene = null, camera = null, keyLight = null, fillLight = null, rimLight = null, hemiLight = null, ballMesh = null;
  let uiCanvas = null, uiCtx = null;
  let baseScene = null, animDefs = null;
  const clipTemplate = {};
  const rigs = new Map();
  let ready = false;
  // V16: graphics quality state (window.ISO_GFX is defined by the game script)
  let gfxAA = true;
  const actorsBuf = [];
  let frameNo = 0;
  let _shadowGradN = null, _shadowGradD = null;
  const _riOpts = { loop: true, fade: 0.2, speed: 1 };
  // V23: per-frame constants hoisted out of the hot pose code (same values, no per-frame allocation)
  const LAYER_KEYS = ['slide', 'dive', 'kSlide', 'cheer', 'dejected', 'jockey', 'gkReady', 'gkHold', 'dribble', 'idleLook', 'breath'];
  const GK_READY_V = [0.06, 0.02, 0.10, 0.0];
  const GK_HOLD_V = [0.22, 0.14, 0.55, 0.06];
  const _c01 = v => Math.max(0, Math.min(1, v));
  const _smooth01 = (a, b, x) => { const u = _c01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const _isoScratchA = { x: 0, y: 0, scaleFactor: 0, depth: 0, visible: false };
  // V16: three.js builds each skeleton's bone texture on its first render and that consumes Math.random
  // (UUID draws). A rig hidden by culling still gets its bone textures built now, so the number of
  // random draws stays the same as V15, where every rig is rendered.
  function ensureRigBoneTextures(rig) {
    rig.model.traverse(o => {
      if (o.isSkinnedMesh && o.skeleton && o.skeleton.boneTexture === null) o.skeleton.computeBoneTexture();
    });
  }
  function gfxWebglScale() { const g = window.ISO_GFX; const s = g && g.webglScale ? g.webglScale() : 1; return Math.max(0.4, Math.min(1.25, s || 1)); }
  function gfxAAWanted() { const g = window.ISO_GFX; return !(g && g.antialias && g.antialias() === false); }
  const axeTempQ = new THREE.Quaternion();
  const ballAxis = new THREE.Vector3();
  const ballQuat = new THREE.Quaternion();

  // Deterministic per-player look tables: 7 outfielders home (0..6), 7 away (7..13).
  const LOOKS = [
    { skin: 0xf1d3b8, hair: 0x18120e, style: 0, beard: false, h: 1.035 },
    { skin: 0xc99c78, hair: 0x0d0c0b, style: 2, beard: true,  h: 1.000 },
    { skin: 0xeac0a0, hair: 0x6b4526, style: 0, beard: false, h: 1.020 },
    { skin: 0x8a6548, hair: 0x2b1c12, style: 1, beard: false, h: 0.985 },
    { skin: 0x6f4d33, hair: 0x0b0b0c, style: 2, beard: true,  h: 1.045 },
    { skin: 0xffe0c4, hair: 0xb88a4a, style: 4, beard: false, h: 0.995 },
    { skin: 0xd6a97e, hair: 0x2f1e14, style: 3, beard: false, h: 1.010 },
    { skin: 0xb08a6e, hair: 0x0b0b0c, style: 2, beard: true,  h: 0.980 },
    { skin: 0xfff0dd, hair: 0x3a2417, style: 1, beard: false, h: 0.990 },
    { skin: 0x9a7358, hair: 0x9c7544, style: 4, beard: false, h: 1.030 },
    { skin: 0xd49a6a, hair: 0x120f0c, style: 0, beard: true,  h: 1.015 },
    { skin: 0x593312, hair: 0x0a0a0a, style: 2, beard: false, h: 1.025 },
    { skin: 0xf0d2b8, hair: 0x5c3b20, style: 3, beard: true,  h: 0.975 },
    { skin: 0x9f7a5a, hair: 0x1c130d, style: 1, beard: false, h: 1.040 }
  ];
  const GK_LOOKS = {
    home: { skin: 0xe6c4a6, hair: 0x241811, style: 3, beard: true, h: 1.02 },
    away: { skin: 0xb08a6e, hair: 0x16110c, style: 0, beard: false, h: 1.01 }
  };

  // ------------------------------------------------------------------ utils
  function hexColor(hex) { return new THREE.Color(hex); }
  function lum(hex) {
    const c = new THREE.Color(hex);
    return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  }
  function b64ToBuf(b64) {
    const bin = atob(b64); const len = bin.length; const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }

  // ------------------------------------------------------------ animation clips
  function buildClip(name, d) {
    const tracks = [];
    function timesFor(arr, n) {
      const cnt = arr.length / n; const t = new Float32Array(cnt);
      for (let i = 0; i < cnt; i++) t[i] = d.dur * (i / (cnt - 1));
      return t;
    }
    for (const bone of Object.keys(d.q)) {
      const arr = d.q[bone]; const t = timesFor(arr, 4);
      tracks.push(new THREE.QuaternionKeyframeTrack(bone + '.quaternion', t, new Float32Array(arr)));
    }
    for (const bone of Object.keys(d.p || {})) {
      const arr = d.p[bone]; const t = timesFor(arr, 3);
      tracks.push(new THREE.VectorKeyframeTrack(bone + '.position', t, new Float32Array(arr)));
    }
    // Constant root orientation: rotates the captured performance so it faces +Z.
    const rt = new Float32Array([0, d.dur]);
    const rv = new Float32Array([...d.rootQ, ...d.rootQ]);
    tracks.push(new THREE.QuaternionKeyframeTrack('root.quaternion', rt, rv));
    return new THREE.AnimationClip(name, d.dur, tracks);
  }

  function buildAllTemplates() {
    for (const k of Object.keys(clipTemplate)) delete clipTemplate[k];
    for (const name of Object.keys(animDefs)) clipTemplate[name] = buildClip(name, animDefs[name]);
  }

  // --------------------------------------------------------------- procedural textures
  function makeHairTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, 128, 128);
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 420; i++) {
      const x = rnd() * 128, y = rnd() * 128, len = 12 + rnd() * 26, dx = (rnd() - 0.5) * 9;
      g.strokeStyle = rnd() > 0.45 ? 'rgba(255,255,255,' + (0.10 + rnd() * 0.28) + ')' : 'rgba(0,0,0,' + (0.10 + rnd() * 0.3) + ')';
      g.lineWidth = 0.8 + rnd() * 1.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + dx, y + len * 0.5, x + dx * 0.3, y + len); g.stroke();
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  let hairTex = null;

  function makeFabricTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    g.fillStyle = '#e9e9e9'; g.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 64; y += 2) { g.fillStyle = y % 4 === 0 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.08)'; g.fillRect(0, y, 64, 1); }
    for (let x = 0; x < 64; x += 4) { g.fillStyle = 'rgba(0,0,0,0.04)'; g.fillRect(x, 0, 1, 64); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  let fabricTex = null;

  function makeBallTexture() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#f4f6f8'; g.fillRect(0, 0, 256, 128);
    const spots = [[32, 40, 0.9], [96, 36, 0.8], [160, 40, 0.85], [224, 38, 0.8], [64, 88, 0.85], [128, 92, 0.9], [192, 88, 0.85]];
    for (const [x, y, s] of spots) {
      g.fillStyle = '#121722'; g.beginPath();
      for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; const px = x + Math.cos(a) * 14 * s, py = y + Math.sin(a) * 12 * s; if (i === 0) g.moveTo(px, py); else g.lineTo(px, py); }
      g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1.5; g.stroke();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
    return t;
  }

  function numberTexture(num, ink, outline) {
    const key = num + '|' + ink + '|' + outline;
    numberTexture.cache = numberTexture.cache || {};
    if (numberTexture.cache[key]) return numberTexture.cache[key];
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.clearRect(0, 0, 256, 256);
    g.font = '900 168px "Arial Black", Impact, "Bebas Neue", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = outline; g.strokeText(String(num), 128, 138);
    g.fillStyle = ink; g.fillText(String(num), 128, 138);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    numberTexture.cache[key] = t; return t;
  }

  // ---------------------------------------------------------- kit / clothing shells
  // The meshopt GLB stores body vertices in a normalised bind space, so garment
  // rules are evaluated on rest-pose model coordinates (metres) computed here.
  // Each shell carries a restPos attribute; a small shader patch cuts smooth hems,
  // sleeve ends, shorts legs and sock tops per fragment and paints trims cleanly.
  const restPosCache = new WeakMap();
  function computeRestPositions(bodyMesh, scaleX, scaleY, scaleZ) {
    const geo = bodyMesh.geometry;
    if (restPosCache.has(geo)) return restPosCache.get(geo);
    const sk = bodyMesh.skeleton; sk.update();
    const pos = geo.attributes.position, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
    const bw = bodyMesh.matrixWorld, bi = bodyMesh.bindMatrixInverse, bm = bodyMesh.bindMatrix;
    const boneM = [];
    for (let j = 0; j < sk.bones.length; j++) {
      const m = new THREE.Matrix4().fromArray(sk.boneMatrices, j * 16);
      boneM.push(new THREE.Matrix4().multiplyMatrices(bw, bi).multiply(m).multiply(bm));
    }
    const out = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
      let x = 0, y = 0, z = 0;
      for (let k = 0; k < 4; k++) {
        const w = sw.getComponent(i, k); if (!w) continue;
        const e = boneM[si.getComponent(i, k)].elements;
        x += w * (e[0] * px + e[4] * py + e[8] * pz + e[12]);
        y += w * (e[1] * px + e[5] * py + e[9] * pz + e[13]);
        z += w * (e[2] * px + e[6] * py + e[10] * pz + e[14]);
      }
      out[i * 3] = x / scaleX; out[i * 3 + 1] = y / scaleY; out[i * 3 + 2] = z / scaleZ;
    }
    restPosCache.set(geo, out);
    return out;
  }

  const RAW_PER_M = 1.08;       // raw bind-space units per metre (approx.)
  const MODEL_PER_RAW = 0.928;  // metres per raw bind-space unit vertically

  function buildShell(bodyMesh, selectRule, offset, material, rest) {
    const geo = bodyMesh.geometry;
    const pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv;
    const si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
    const idx = geo.index;
    const vCount = pos.count;
    const bones = bodyMesh.skeleton.bones;
    const dom = new Array(vCount);
    for (let i = 0; i < vCount; i++) {
      let bi = 0, bw = -1;
      for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; bi = k; } }
      dom[i] = bones[si.getComponent(i, bi)].name;
    }
    const triCount = idx ? idx.count / 3 : vCount / 3;
    const P = [], N = [], UV = [], SI = [], SW = [], RP = [], I = [];
    let vi = 0;
    const getId = idx ? (t, k) => idx.getX(t * 3 + k) : (t, k) => t * 3 + k;
    for (let t = 0; t < triCount; t++) {
      const a = getId(t, 0), b = getId(t, 1), c = getId(t, 2);
      const mx = (rest[a * 3] + rest[b * 3] + rest[c * 3]) / 3;
      const my = (rest[a * 3 + 1] + rest[b * 3 + 1] + rest[c * 3 + 1]) / 3;
      const mz = (rest[a * 3 + 2] + rest[b * 3 + 2] + rest[c * 3 + 2]) / 3;
      let d = dom[a]; if (dom[b] === dom[c]) d = dom[b]; else if (dom[c] === d || dom[b] === d) d = dom[a];
      if (!selectRule(mx, my, mz, d)) continue;
      const vertices = [a, b, c];
      for (let k = 0; k < 3; k++) {
        const v = vertices[k];
        const nx = nor.getX(v), ny = nor.getY(v), nz = nor.getZ(v);
        const rawOff = offset * RAW_PER_M;
        P.push(pos.getX(v) + nx * rawOff, pos.getY(v) + ny * rawOff, pos.getZ(v) + nz * rawOff);
        N.push(nx, ny, nz);
        if (uv) UV.push(uv.getX(v), uv.getY(v));
        SI.push(si.getComponent(v, 0), si.getComponent(v, 1), si.getComponent(v, 2), si.getComponent(v, 3));
        SW.push(sw.getComponent(v, 0), sw.getComponent(v, 1), sw.getComponent(v, 2), sw.getComponent(v, 3));
        RP.push(rest[v * 3], rest[v * 3 + 1], rest[v * 3 + 2]);
        I.push(vi++);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    if (UV.length) g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4));
    g.setAttribute('restPos', new THREE.Float32BufferAttribute(RP, 3));
    g.setIndex(I);
    const mesh = new THREE.SkinnedMesh(g, material);
    mesh.name = 'kitShell';
    mesh.frustumCulled = false;
    mesh.userData.gen = true;
    mesh.userData.triCount = I.length / 3;
    mesh.bind(bodyMesh.skeleton, bodyMesh.bindMatrix);
    mesh.bindMatrixInverse.copy(bodyMesh.bindMatrixInverse);
    return mesh;
  }

  function makeKitMaterial(kind, palette) {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: kind === 'boots' ? 0.32 : kind === 'jersey' ? 0.74 : kind === 'shorts' ? 0.70 : 0.86,
      metalness: kind === 'boots' ? 0.12 : 0.0,
      side: THREE.DoubleSide
    });
    const uniforms = { uColA: { value: new THREE.Color() }, uColB: { value: new THREE.Color() }, uColC: { value: new THREE.Color() } };
    if (kind === 'jersey') { uniforms.uColA.value.copy(palette.shirt); uniforms.uColB.value.copy(palette.trim); uniforms.uColC.value.copy(palette.trim); }
    else if (kind === 'shorts') { uniforms.uColA.value.copy(palette.shorts); uniforms.uColB.value.copy(palette.trim); uniforms.uColC.value.copy(palette.trim); }
    else if (kind === 'socks') { uniforms.uColA.value.copy(palette.socks); uniforms.uColB.value.copy(palette.trim); uniforms.uColC.value.copy(palette.trim); }
    else if (kind === 'boots') { uniforms.uColA.value.setHex(palette.boots); uniforms.uColB.value.setHex(palette.sole); uniforms.uColC.value.copy(palette.bootTrim); }

    let keep = '', colorFn = '';
    if (kind === 'jersey') {
      keep = `bool keepKit(vec3 p) {
        if (p.y < 1.050 || p.y > 1.610) return false;
        float ax = abs(p.x);
        if (ax < 0.30) return true;
        return p.y > 1.30 && ax < 0.420;
      }`;
      colorFn = `float th = (1.0 - smoothstep(1.050, 1.082, vRest.y)) * (1.0 - smoothstep(0.28, 0.31, abs(vRest.x)));
        float tc = smoothstep(0.384, 0.418, abs(vRest.x)) * smoothstep(0.30, 0.34, abs(vRest.x));
        vec3 kc = mix(uColA, uColB, max(th, tc * 0.92));`;
    } else if (kind === 'shorts') {
      keep = `bool keepKit(vec3 p) {
        return p.y > 0.660 && p.y < 1.095 && abs(p.x) < 0.33;
      }`;
      colorFn = `float th = 1.0 - smoothstep(0.660, 0.695, vRest.y);
        vec3 kc = mix(uColA, uColB, th);`;
    } else if (kind === 'socks') {
      keep = `bool keepKit(vec3 p) { return p.y > 0.085 && p.y < 0.500; }`;
      colorFn = `vec3 kc = uColA; kc = mix(kc, uColB, smoothstep(0.455, 0.500, vRest.y));`;
    } else if (kind === 'boots') {
      keep = `bool keepKit(vec3 p) { return p.y < 0.127 && p.y > 0.004; }`;
      colorFn = `vec3 kc = uColA;
        kc = mix(kc, uColB, 1.0 - smoothstep(0.018, 0.032, vRest.y));
        kc = mix(kc, uColC, smoothstep(-0.060, -0.085, vRest.z) * smoothstep(0.045, 0.062, vRest.y));`;
    }
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec3 restPos;\nvarying vec3 vRest;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = restPos;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vRest;\nuniform vec3 uColA;\nuniform vec3 uColB;\nuniform vec3 uColC;\n' + keep)
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (!keepKit(vRest)) discard;')
        .replace('#include <color_fragment>', '#include <color_fragment>\n{ ' + colorFn + '\n diffuseColor.rgb = kc; }');
    };
    mat.customProgramCacheKey = () => 'kit_' + kind;
    mat.userData.kitUniforms = uniforms;
    return mat;
  }

  function materialForKit(kind) {
    if (kind === 'gloves') return new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.8, metalness: 0.0 });
    return new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.76, metalness: 0.0 });
  }

  // ------------------------------------------------------------------ hair
  function makeHairGeometry(style) {
    const group = [];
    function cap(sx, sy, sz, faceOpen, sideCut, backCut, cx, cy, cz) {
      const geo = new THREE.SphereGeometry(1, 22, 16).toNonIndexed();
      const p = geo.attributes.position; const keep = [];
      for (let i = 0; i < p.count; i += 3) {
        const mx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3;
        const my = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
        const mz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
        if (my < backCut) continue;
        if (mz > 0.22 && my < faceOpen) continue;             // face opening
        if (Math.abs(mx) > sideCut && my < 0.05) continue;     // fade above ears/sides
        keep.push(i);
      }
      const np = new Float32Array(keep.length * 9), nn = new Float32Array(keep.length * 9), nu = new Float32Array(keep.length * 6);
      const nrm = geo.attributes.normal, uvs = geo.attributes.uv;
      let o = 0, uo = 0;
      for (const i of keep) {
        for (let k = 0; k < 3; k++) {
          np[o] = p.getX(i + k) * sx + cx; np[o + 1] = p.getY(i + k) * sy + cy; np[o + 2] = p.getZ(i + k) * sz + cz;
          nn[o] = nrm.getX(i + k); nn[o + 1] = nrm.getY(i + k); nn[o + 2] = nrm.getZ(i + k);
          o += 3;
          nu[uo] = uvs.getX(i + k) * 2.0; nu[uo + 1] = uvs.getY(i + k) * 1.3; uo += 2;
        }
      }
      geo.dispose();
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(np, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(nn, 3));
      g.setAttribute('uv', new THREE.BufferAttribute(nu, 2));
      return g;
    }
    function tuft(x, y, z, sx, sy, sz, rx, rz) {
      const g = new THREE.SphereGeometry(1, 12, 9);
      const m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, 0, rz || 0)), V(sx, sy, sz));
      g.applyMatrix4(m); return g;
    }
    const H = 1.70, Z = -0.006;
    if (style === 0) { // short textured crop
      group.push(cap(0.103, 0.125, 0.118, 0.21, 0.60, -0.36, 0, H, Z));
      group.push(tuft(0.0, H + 0.108, 0.012, 0.072, 0.032, 0.062, -0.12, 0));
      group.push(tuft(0.035, H + 0.100, 0.024, 0.044, 0.026, 0.046, -0.20, 0.2));
    } else if (style === 1) { // fade / low cut
      group.push(cap(0.101, 0.117, 0.114, 0.30, 0.40, -0.18, 0, H, Z));
      group.push(tuft(0.0, H + 0.100, -0.002, 0.064, 0.024, 0.060, 0.0, 0));
    } else if (style === 3) { // buzz cut
      group.push(cap(0.099, 0.115, 0.112, 0.32, 0.62, -0.28, 0, H, Z));
      group.push(tuft(0.0, H + 0.096, 0.0, 0.062, 0.018, 0.060, 0, 0));
    } else if (style === 4) { // swept long top
      group.push(cap(0.103, 0.124, 0.118, 0.20, 0.58, -0.38, 0, H, Z));
      group.push(tuft(0.006, H + 0.110, 0.036, 0.086, 0.036, 0.064, -0.32, 0.14));
      group.push(tuft(0.040, H + 0.098, -0.014, 0.052, 0.030, 0.056, -0.10, 0.2));
    } else if (style === 5) { // fuller hair with slight back volume
      group.push(cap(0.104, 0.126, 0.120, 0.19, 0.60, -0.46, 0, H, Z));
      group.push(tuft(0.0, H + 0.104, 0.036, 0.082, 0.034, 0.062, -0.26, 0));
      group.push(tuft(0.0, H + 0.000, -0.092, 0.092, 0.086, 0.056, 0.12, 0));
    } else { // style 2: curly top
      group.push(cap(0.103, 0.122, 0.117, 0.21, 0.58, -0.36, 0, H, Z));
      const blobs = [[0.0, 0.112, 0.012, 0.052], [0.042, 0.102, 0.024, 0.040], [-0.044, 0.102, 0.022, 0.042], [0.028, 0.105, -0.036, 0.044], [-0.030, 0.103, -0.036, 0.044], [0.0, 0.096, 0.062, 0.036], [0.062, 0.092, -0.010, 0.034], [-0.062, 0.092, -0.010, 0.034]];
      for (const [x, y, z, r] of blobs) group.push(tuft(x, H + y, Z + z, r, r * 0.82, r, 0, 0));
    }
    let total = 0; for (const g of group) total += g.attributes.position.count;
    const P = new Float32Array(total * 3), N = new Float32Array(total * 3), U = new Float32Array(total * 2);
    let off = 0;
    for (const g of group) {
      const n = g.attributes.position.count;
      P.set(g.attributes.position.array, off * 3); N.set(g.attributes.normal.array, off * 3);
      if (g.attributes.uv) U.set(g.attributes.uv.array, off * 2);
      off += n;
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(P, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    out.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    return out;
  }
  const hairGeoCache = {};
  function makeHair(style, hex) {
    if (!hairGeoCache[style]) hairGeoCache[style] = makeHairGeometry(style);
    const mat = new THREE.MeshStandardMaterial({ color: hex, map: hairTex, roughness: 0.88, metalness: 0.0, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(hairGeoCache[style], mat);
    mesh.frustumCulled = false; mesh.userData.genMat = true;
    return mesh;
  }

  function makeBeard(hex) {
    const g = new THREE.SphereGeometry(1, 14, 10).toNonIndexed();
    const p = g.attributes.position; const keep = [];
    for (let i = 0; i < p.count; i += 3) {
      const mx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3;
      const my = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
      const mz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
      if (my > -0.12 || mz < 0.18) continue;              // jaw/chin front only
      if (mz > 0.72 && my > -0.42 && Math.abs(mx) < 0.50) continue; // leave lips clear
      keep.push(i);
    }
    const np = new Float32Array(keep.length * 9); let o = 0;
    for (const i of keep) for (let k = 0; k < 3; k++) {
      np[o] = p.getX(i + k) * 0.076; np[o + 1] = 1.652 + p.getY(i + k) * 0.062; np[o + 2] = -0.004 + p.getZ(i + k) * 0.082; o += 3;
    }
    g.dispose();
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(np, 3)); bg.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.92, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(bg, m); mesh.frustumCulled = false; mesh.userData.genMat = true;
    return mesh;
  }

  // ------------------------------------------------------------- rig creation
  function kitPalette(p) {
    if (p.role === 'ref') {
      return {
        shirt: hexColor('#ffe234'), shorts: hexColor('#111827'), socks: hexColor('#ffe234'), trim: hexColor('#ffffff'),
        boots: 0x14181e, sole: 0xf1f5f9, bootTrim: hexColor('#ffffff'),
        ink: '#ffffff', outline: 'rgba(9,13,22,0.85)'
      };
    }
    const crew = p.team === 'home' ? CREW_COLORS[gameState.homeColorIdx] : CREW_COLORS[gameState.awayColorIdx];
    const gk = p.role === 'gk';
    const shirt = gk ? (p.team === 'home' ? '#d8f24a' : '#ff7a2f') : crew.primary;
    const shorts = gk ? '#141a22' : crew.secondary;
    const socks = gk ? shirt : crew.primary;
    const trim = gk ? '#101418' : crew.trim;
    return {
      shirt: hexColor(shirt), shorts: hexColor(shorts), socks: hexColor(socks), trim: hexColor(trim),
      boots: 0x14181e, sole: 0xf1f5f9, bootTrim: hexColor(gk ? '#101418' : crew.trim),
      ink: lum(shirt) > 0.55 ? '#0b1220' : '#ffffff',
      outline: lum(shirt) > 0.55 ? 'rgba(255,255,255,0.85)' : 'rgba(9,13,22,0.85)'
    };
  }

  function createRig(p) {
    const model = SkeletonUtils.clone(baseScene);
    // Slightly narrower shoulders/chest than the base bodybuilder mesh for a footballer silhouette.
    model.scale.set(0.90, 0.985, 0.94);
    model.traverse(o => { if (o.isSkinnedMesh) o.frustumCulled = false; });
    const modelWrap = new THREE.Group();
    const root = new THREE.Group();
    root.add(modelWrap); modelWrap.add(model);
    scene.add(root);

    const roleIdx = (p.role !== 'gk' && typeof p.slot === 'number' && p.slot >= 0) ? p.slot : 0;
    let look;
    if (p.role === 'ref') look = { skin: 0xeac0a0, hair: 0x18120e, style: 1, beard: false, h: 1.01 };
    else if (p.role === 'gk') look = GK_LOOKS[p.team === 'home' ? 'home' : 'away'];
    else {
      const sideIdx = p.team === 'home' ? 0 : 7;
      look = LOOKS[(sideIdx + roleIdx) % LOOKS.length] || LOOKS[0];
    }
    modelWrap.scale.setScalar(UNIT * (look.h || 1));
    modelWrap.position.y = BASE_Y;

    const bones = {}; const axes = {};
    model.traverse(o => { if (o.isBone) bones[o.name] = o; });
    let bodyMesh = null, browsMesh = null;
    model.traverse(o => {
      if (!o.isSkinnedMesh) return;
      const n = (o.name || '') + '|' + (o.material && o.material.name || '');
      if (/SuperHero|Superhero|body/i.test(n) && !/Eye|Brow/i.test(n)) bodyMesh = bodyMesh || o;
      if (/Brow/i.test(n) || /Brow/i.test(o.material && o.material.name || '')) browsMesh = o;
    });
    if (!bodyMesh) {
      let maxTris = 0;
      model.traverse(o => { if (o.isSkinnedMesh && !/Eye|Brow/i.test(o.name || '')) { const c = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; if (c > maxTris) { maxTris = c; bodyMesh = o; } } });
    }
    if (!bodyMesh) throw new Error('base body mesh not found');
    model.updateMatrixWorld(true);
    const wq = new THREE.Quaternion();
    for (const name of Object.keys(bones)) {
      bones[name].getWorldQuaternion(wq);
      const inv = wq.clone().invert();
      axes[name] = { x: V(1, 0, 0).applyQuaternion(inv), y: V(0, 1, 0).applyQuaternion(inv), z: V(0, 0, 1).applyQuaternion(inv) };
    }

    const palette = kitPalette(p);
    const mixC = (a, b, t) => new THREE.Color().copy(a).lerp(b, clamp(t, 0, 1));
    const bodyMat = bodyMesh.material.clone();
    bodyMat.color = new THREE.Color(1, 1, 1).multiply(new THREE.Color(look.skin));
    bodyMat.roughness = 0.68; bodyMat.metalness = 0.0;
    if (bodyMat.map) bodyMat.map.anisotropy = 4;
    bodyMesh.material = bodyMat;
    if (browsMesh) { browsMesh.material = browsMesh.material.clone(); browsMesh.material.color = new THREE.Color(look.hair); }

    const jMat = makeKitMaterial('jersey', palette), sMat = makeKitMaterial('shorts', palette), soMat = makeKitMaterial('socks', palette), bMat = makeKitMaterial('boots', palette);
    const torsoBones = { spine_01: 1, spine_02: 1, spine_03: 1, clavicle_l: 1, clavicle_r: 1 };
    const jerseySel = (x, y, z, d) => {
      if (torsoBones[d] || d === 'pelvis') return y > 1.00;
      if (d === 'upperarm_l' || d === 'upperarm_r' || d === 'lowerarm_l' || d === 'lowerarm_r') return y > 1.30 && Math.abs(x) < 0.50;
      return false;
    };
    const shortsSel = (x, y, z, d) => (d === 'pelvis' || d === 'spine_01' || d === 'thigh_l' || d === 'thigh_r' || ((d === 'calf_l' || d === 'calf_r') && y > 0.60));
    const socksSel = (x, y, z, d) => (d === 'calf_l' || d === 'calf_r') || ((d === 'foot_l' || d === 'foot_r') && y > 0.085);
    const bootsSel = (x, y, z, d) => d === 'foot_l' || d === 'foot_r' || d === 'ball_l' || d === 'ball_r' || (((d === 'calf_l' || d === 'calf_r')) && y < 0.19);
    const S = UNIT * (look.h || 1);
    const restPositions = computeRestPositions(bodyMesh, S * 0.90, S * 0.985, S * 0.94);
    const jShell = buildShell(bodyMesh, jerseySel, 0.026, jMat, restPositions);
    const sShell = buildShell(bodyMesh, shortsSel, 0.024, sMat, restPositions);
    const soShell = buildShell(bodyMesh, socksSel, 0.012, soMat, restPositions);
    const bShell = buildShell(bodyMesh, bootsSel, 0.013, bMat, restPositions);
    bodyMesh.parent.add(jShell, sShell, soShell, bShell);
    const genMeshes = [jShell, sShell, soShell, bShell];
    if (p.role === 'gk') {
      const gloveSel = (x, y, z, d) => /^(hand|thumb|index|middle|ring|pinky)/.test(d);
      const gShell = buildShell(bodyMesh, gloveSel, 0.008, materialForKit('gloves'), restPositions);
      bodyMesh.parent.add(gShell); genMeshes.push(gShell);
    }

    // Hair, beard and shirt numbers follow the skeleton.
    root.updateMatrixWorld(true);
    const headBone = bones.Head;
    const hair = makeHair(look.style, look.hair);
    model.add(hair);
    root.updateMatrixWorld(true);
    if (headBone) headBone.attach(hair);
    let beard = null;
    if (look.beard) {
      beard = makeBeard(look.hair);
      model.add(beard); root.updateMatrixWorld(true);
      if (headBone) headBone.attach(beard);
    }
    const spine3 = bones.spine_03;
    // V16: back + front number decals merged into one mesh (one draw call instead of two)
    function makeDecalPair(num, ink, outline) {
      const tex = numberTexture(num, ink, outline);
      const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.12, roughness: 0.85, metalness: 0.0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide });
      const specs = [[0.245, 0.27, 0, 1.295, -0.196, Math.PI], [0.16, 0.175, 0, 1.335, 0.162, 0]];
      const P = [], NN = [], U = [], I = [];
      let base = 0;
      for (const sp of specs) {
        const g = new THREE.PlaneGeometry(sp[0], sp[1]);
        const m = new THREE.Matrix4().makeRotationY(sp[5]).setPosition(sp[2], sp[3], sp[4]);
        g.applyMatrix4(m);
        const gp = g.attributes.position.array, gn = g.attributes.normal.array, gu = g.attributes.uv.array, gi = g.index.array;
        for (let i = 0; i < gp.length; i++) P.push(gp[i]);
        for (let i = 0; i < gn.length; i++) NN.push(gn[i]);
        for (let i = 0; i < gu.length; i++) U.push(gu[i]);
        for (let i = 0; i < gi.length; i++) I.push(gi[i] + base);
        base += g.attributes.position.count;
        g.dispose();
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      geo.setIndex(I);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false; mesh.userData.genMat = true; mesh.userData.gen = true;
      // V15 builds two decals (2 materials + 2 geometries + 2 meshes = 6 UUIDs); V16 builds 5 UUIDs.
      // One extra UUID worth of Math.random draws keeps the random sequence identical to V15.
      for (let k = 0; k < 4; k++) Math.random();
      return mesh;
    }
    const num = p.number != null ? p.number : 0;
    const decalPair = makeDecalPair(num, palette.ink, palette.outline);
    model.add(decalPair);
    root.updateMatrixWorld(true);
    if (spine3) spine3.attach(decalPair);

    const mixer = new THREE.AnimationMixer(model);
    const actions = {};
    for (const name of Object.keys(clipTemplate)) {
      const a = mixer.clipAction(clipTemplate[name]);
      a.enabled = true; a.setEffectiveWeight(0);
      actions[name] = a;
    }
    const rig = {
      p, root, modelWrap, model, mixer, actions, current: '', lock: 0, lockName: null, queue: [],
      layer: { slide: 0, dive: 0, kSlide: 0, cheer: 0, dejected: 0, jockey: 0, gkReady: 0, gkHold: 0, dribble: 0, idleLook: 0, breath: 0 },
      prevYaw: Math.atan2(p.facingX, p.facingY), yaw: Math.atan2(p.facingX, p.facingY),
      prevStumble: p.stumbleTimer || 0, slideActive: false, diving: false, headerCd: 0, turnCd: 0, runPhase: Math.random() * 6,
      phase: Math.random() * 6.28, bones, axes, showcase: null, showcaseDirty: false, kitKey: '', diveDirLocal: 1, diveT: 0, diveDur: 0.84, diveCd: 0,
      genMeshes, hair, beard, decals: [decalPair], materials: [bodyMat, jMat, sMat, soMat, bMat],
      tgt: { slide: 0, dive: 0, kSlide: 0, cheer: 0, dejected: 0, jockey: 0, gkReady: 0, gkHold: 0, dribble: 0, idleLook: 0, breath: 0 },
      boneList: Object.keys(bones).map(k => bones[k]), basePose: null, boneTexDone: false, kitKeyBase: ''
    };
    return rig;
  }

  function disposeRig(rig) {
    scene.remove(rig.root);
    try { rig.mixer.stopAllAction(); rig.mixer.uncacheRoot(rig.model); } catch (e) {}
    rig.root.traverse(o => {
      if (o.userData && o.userData.gen && o.geometry) o.geometry.dispose();
      if (o.userData && o.userData.genMat && o.material) o.material.dispose();
    });
    for (const m of rig.materials) if (m && m.dispose) m.dispose();
  }

  // ------------------------------------------------------------------ actions
  function setClip(rig, name, opts) {
    if (!rig || !rig.actions[name]) return;
    opts = opts || {};
    const action = rig.actions[name], prev = rig.actions[rig.current];
    if (rig.current === name && !opts.restart) {
      if (opts.speed != null) action.setEffectiveTimeScale(opts.speed);
      return;
    }
    const fade = opts.fade != null ? opts.fade : 0.2;
    const loop = opts.loop !== false;
    action.reset();
    action.enabled = true;
    action.setEffectiveWeight(1);
    action.setEffectiveTimeScale(opts.speed != null ? opts.speed : 1);
    action.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
    action.clampWhenFinished = !loop;
    const dur = action.getClip().duration;
    if (loop) action.time = ((opts.offset || 0) % dur + dur) % dur; else action.time = clamp(opts.offset || 0, 0, Math.max(0, dur - 0.001));
    action.play();
    if (prev && prev !== action) prev.crossFadeTo(action, Math.max(0.001, fade), false);
    rig.current = name;
  }

  function startAction(rig, item) {
    if (!rig || !rig.actions[item.name]) return;
    const d = animDefs[item.name];
    const offset = clamp(item.offset || 0, 0, d.dur - 0.02);
    const speed = item.speed || 1;
    rig.lock = item.dur != null ? item.dur : Math.max(0.1, (d.dur - offset) / speed);
    rig.lockName = item.name;
    rig.queue = (item.queue || []).map(q => Object.assign({}, q));
    setClip(rig, item.name, { loop: false, speed, offset, fade: item.fade != null ? item.fade : 0.1, restart: true });
  }

  function triggerAction(p, name, opts) {
    const rig = rigs.get(p && p.id); if (!rig) return;
    startAction(rig, Object.assign({ name }, opts || {}));
  }

  function rotBone(rig, name, axis, ang) {
    if (!ang) return;
    const bone = rig.bones[name]; const ax = rig.axes[name];
    if (!bone || !ax) return;
    axeTempQ.setFromAxisAngle(ax[axis], ang);
    bone.quaternion.multiply(axeTempQ);
  }

  function localSideLeft(p) { return p.vx * p.facingY - p.vy * p.facingX; }
  function localForward(p) { return p.vx * p.facingX + p.vy * p.facingY; }
  function lerpAngle(a, b, t) {
    let d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return a + d * t;
  }

  // ------------------------------------------------------------ per-frame update
  function updateRig(rig, p, dt, now) {
    const L = rig.layer;
    const mw = rig.modelWrap;

    // showcase (debug/preview): hold or loop a chosen clip
    if (rig.showcase) {
      const sh = rig.showcase;
      if (rig.current !== sh.clip || rig.showcaseDirty) {
        rig.showcaseDirty = false;
        setClip(rig, sh.clip, { loop: !sh.fixed, speed: sh.speed || 1, fade: 0, restart: true });
      }
      if (sh.fixed) {
        rig.mixer.setTime(clamp(sh.time, 0, animDefs[sh.clip].dur - 0.002));
        rig.mixer.update(0.00001);
      } else {
        rig.mixer.update(dt * (sh.speed || 1));
      }
      if (sh.yaw != null) rig.yaw = sh.yaw;
      if (sh.layers) {
        for (const k of Object.keys(rig.layer)) rig.layer[k] = sh.layers[k] || 0;
        if (sh.diveT != null) { rig.diveT = sh.diveT; rig.diveDirLocal = sh.diveDir || 1; }
        applyPose(rig, p, 0, now);
      } else {
        mw.position.set(0, BASE_Y + (sh.yOffset || 0), 0);
        mw.rotation.set(sh.tilt || 0, 0, 0);
      }
      rig.root.position.set(p.x, 0, p.y);
      rig.root.rotation.y = rig.yaw;
      return;
    }

    // restore the clean clip pose from last frame so procedural layers never stack up
    if (rig.basePose) {
      const bl = rig.boneList, bp = rig.basePose;
      for (let bi = 0; bi < bl.length; bi++) {
        const q = bl[bi].quaternion, k = bi * 4;
        q.set(bp[k], bp[k + 1], bp[k + 2], bp[k + 3]);
      }
    }
    rig.mixer.update(dt);

    if (rig.lock > 0) {
      rig.lock -= dt;
      if (rig.lock <= 0) {
        rig.lock = 0;
        const wasDive = rig.diving;
        rig.diving = false; rig.slideActive = false;
        if (wasDive) rig.diveCd = 0.55;
        if (rig.queue.length) startAction(rig, rig.queue.shift());
        else rig.lockName = null;
      }
    }
    if (rig.turnCd > 0) rig.turnCd -= dt;
    if (rig.headerCd > 0) rig.headerCd -= dt;
    if (rig.diveCd > 0) rig.diveCd -= dt;
    if (rig.diving) rig.diveT += dt;

    const speed = Math.hypot(p.vx, p.vy);
    const hasBall = ball.owner === p;
    const gk = p.role === 'gk';
    const celebrating = gameState.phase === 'goal_celebration';
    const replaying = gameState.phase === 'replay';
    const isScorer = celebrating && p.id === gameState.scorerPlayerId;
    const onWinningTeam = celebrating && p.team === gameState.lastScorer;
    const yaw = Math.atan2(p.facingX, p.facingY);
    const st = p.stumbleTimer || 0;

    // stumble / heavy contact
    if (st > 0.02 && rig.prevStumble <= 0.02 && rig.lock <= 0 && !celebrating) {
      if (st >= 0.5) {
        startAction(rig, { name: 'fall', offset: 0.22, speed: 2.1, dur: 0.40, fade: 0.07,
          queue: [{ name: 'getUp', offset: 1.05, speed: 2.15, dur: 0.95, fade: 0.10 }] });
      } else {
        startAction(rig, { name: 'stumble', offset: 0.04, speed: 1.6, dur: 0.44, fade: 0.07 });
      }
    }
    rig.prevStumble = st;

    // slide tackle
    if ((p.slideTimer || 0) > 0.02 && !rig.slideActive && !rig.diving && rig.lock <= 0 && !celebrating) {
      rig.slideActive = true; rig.layer.slide = Math.max(rig.layer.slide, 0.35);
      rig.lock = 0.44; rig.lockName = 'slide';
      rig.queue = [{ name: 'rise', offset: 0.22, speed: 2.45, dur: 0.62, fade: 0.10 }];
      setClip(rig, 'idle', { fade: 0.07, speed: 0.15, restart: true, loop: true });
    }

    // goalkeeper dive: low sideways save built from the idle pose (no jump clip, no root lift)
    if (gk && (p.diveTimer || 0) > 0.02 && !rig.diving && !rig.slideActive && rig.lock <= 0 && rig.diveCd <= 0 && !celebrating) {
      rig.diving = true;
      rig.diveT = 0;
      rig.diveDur = 0.90;
      rig.diveDirLocal = (p.diveDirY * -p.facingX) >= 0 ? 1 : -1;
      if (Math.abs(p.diveDirY || 0) < 0.05) rig.diveDirLocal = 1;
      rig.lock = 0.90; rig.lockName = 'dive';
      rig.queue = [{ name: 'getUpSide', offset: 0.55, speed: 2.4, dur: 0.90, fade: 0.12 }];
      setClip(rig, 'idle', { fade: 0.06, speed: 0.15, restart: true, loop: true });
    }

    // visual header when a high ball passes near an outfield player's head (V7 has no header event)
    if (!gk && !celebrating && rig.lock <= 0 && !rig.slideActive && !rig.diving && rig.headerCd <= 0) {
      const dx = ball.x - p.x, dy = ball.y - p.y, dist = Math.hypot(dx, dy);
      if (dist < 23 && ball.z > 50 && ball.z < 92 && ball.vz < 55 && ball.owner !== p) {
        rig.headerCd = 2.4;
        startAction(rig, { name: 'header', offset: 0.62, speed: 1.5, dur: 0.52, fade: 0.09 });
      }
    }

    // base locomotion / stance
    if (rig.lock <= 0 && !rig.diving && !rig.slideActive) {
      let clip = 'idle'; const opts = _riOpts; opts.loop = true; opts.fade = 0.2; opts.speed = 1;
      if (celebrating) {
        if (isScorer) { clip = 'idle'; opts.speed = 0.35; }
        else if (speed > 140) { clip = 'run'; opts.speed = clamp(speed / 165, 0.8, 1.35); }
        else if (speed > 28) { clip = 'walk'; opts.speed = clamp(speed / 66, 0.65, 1.35); }
        else { clip = 'idle'; opts.speed = 0.6; }
      } else if (gk) {
        const side = localSideLeft(p);
        if (speed > 55) {
          if (Math.abs(side) > 42 && Math.abs(side) > Math.abs(localForward(p)) * 0.9) clip = side > 0 ? 'sidestepL' : 'sidestepR';
          else clip = speed > 135 ? 'run' : 'walk';
          opts.speed = clip === 'run' ? clamp(speed / 160, 0.8, 1.3) : clip === 'walk' ? clamp(speed / 62, 0.7, 1.4) : clamp(Math.abs(side) / 95, 0.75, 1.35);
        } else clip = 'idle';
      } else if (p.jockeying) {
        const side = localSideLeft(p);
        if (Math.abs(side) > 22) { clip = side > 0 ? 'sidestepL' : 'sidestepR'; opts.speed = clamp(Math.abs(side) / 95, 0.7, 1.35); }
        else { clip = 'idle'; opts.speed = 0.6; }
      } else {
        if (speed > 232) { clip = 'sprint'; opts.speed = clamp(speed / 192, 0.9, 1.42); }
        else if (speed > 138) { clip = 'run'; opts.speed = clamp(speed / 165, 0.8, 1.38); }
        else if (speed > 24) { clip = 'walk'; opts.speed = clamp(speed / 64, 0.62, 1.5); }
        else { clip = 'idle'; opts.speed = 1; }
        if (clip === 'walk' || clip === 'run') {
          const side = localSideLeft(p), fwd = localForward(p);
          if (Math.abs(side) > 35 && Math.abs(side) > Math.abs(fwd) * 1.5) {
            clip = side > 0 ? 'sidestepL' : 'sidestepR';
            opts.speed = clamp(Math.abs(side) / 95, 0.72, 1.38);
          }
        }
        let dyaw = yaw - rig.prevYaw;
        while (dyaw > Math.PI) dyaw -= Math.PI * 2;
        while (dyaw < -Math.PI) dyaw += Math.PI * 2;
        const rate = dyaw / Math.max(dt, 0.001);
        if (speed > 140 && Math.abs(rate) > 5.8 && rig.turnCd <= 0 && Math.abs(dyaw) < 1.25) {
          rig.turnCd = 0.85;
          startAction(rig, { name: rate > 0 ? 'turnR' : 'turnL', offset: 0.05, speed: 1.85, dur: 0.34, fade: 0.08 });
          clip = null;
        }
      }
      // V18: a new rig (or the first clip after reset) gets its pose on the same frame instead of showing the T-pose for one frame
      if (clip) { const v18FirstClip = !rig.current; setClip(rig, clip, opts); if (v18FirstClip) rig.mixer.update(0.00001); }
    }

    // procedural layer targets (V16: reuse one object per rig)
    const tgt = rig.tgt;
    for (let li = 0; li < LAYER_KEYS.length; li++) tgt[LAYER_KEYS[li]] = 0;
    if (celebrating) {
      if (isScorer) {
        const prog = 1 - clamp(gameState.celebrationTimer / 2.5, 0, 1);
        if (prog < 0.72) tgt.kSlide = 1; else tgt.cheer = 1;
      } else if (onWinningTeam) {
        if (p.role === 'gk') tgt.cheer = speed < 70 ? 0.85 : 0;
        else if (speed < 55) tgt.cheer = 1;
      } else if (speed < 50) tgt.dejected = 0.85;
    }
    if (rig.slideActive) tgt.slide = 1;
    if (gk && !celebrating) {
      if (rig.diving) tgt.dive = 1;
      if ((p.gkHoldTimer || 0) > 0 || ball.owner === p) tgt.gkHold = 1;
      else if (!rig.diving) tgt.gkReady = 0.9;
    }
    if (p.jockeying && !celebrating && !gk) tgt.jockey = 1;
    if (replaying) { tgt.cheer = 0; tgt.kSlide = 0; tgt.dejected = 0; }
    if (hasBall && speed > 35 && !celebrating) tgt.dribble = 1;
    if (rig.current === 'idle' && rig.lock <= 0 && !celebrating && !gk && speed < 22) tgt.idleLook = 1;
    if (rig.current === 'idle' && rig.lock <= 0) tgt.breath = 1;
    for (let li = 0; li < LAYER_KEYS.length; li++) {
      const key = LAYER_KEYS[li];
      const rate = (key === 'slide' || key === 'dive') ? 16 : (key === 'kSlide' || key === 'cheer' ? 12 : 10);
      L[key] = lerp(L[key], tgt[key], 1 - Math.exp(-dt * rate));
    }
    if (rig.slideActive) L.slide = Math.max(L.slide, 0.35);
    if (replaying) { L.cheer = 0; L.kSlide = 0; L.dejected = 0; }

    rig.runPhase += dt * (4.2 + Math.min(260, speed) * 0.034);
    // save the clean clip pose before adding the procedural layers
    const bl = rig.boneList;
    if (!rig.basePose) rig.basePose = new Float64Array(bl.length * 4);
    const bp = rig.basePose;
    for (let bi = 0; bi < bl.length; bi++) {
      const q = bl[bi].quaternion, k = bi * 4;
      bp[k] = q.x; bp[k + 1] = q.y; bp[k + 2] = q.z; bp[k + 3] = q.w;
    }
    applyPose(rig, p, dt, now);

    rig.yaw = lerpAngle(rig.yaw, yaw, 1 - Math.exp(-dt * 14));
    rig.root.position.set(p.x, 0, p.y);
    rig.root.rotation.y = rig.yaw;
    rig.prevYaw = yaw;
  }

  function applyPose(rig, p, dt, now) {
    const L = rig.layer, mw = rig.modelWrap;
    let yOff = 0, xOff = 0, zOff = 0, pitch = 0, roll = 0;

    // slide tackle pose
    const s = L.slide;
    if (s > 0.002) {
      yOff -= 0.315 * UNIT * s;
      pitch -= 0.86 * s;
      zOff -= 0.03 * UNIT * s;
      rotBone(rig, 'thigh_l', 'x', -1.12 * s);
      rotBone(rig, 'thigh_r', 'x', -0.62 * s);
      rotBone(rig, 'calf_l', 'x', 0.22 * s);
      rotBone(rig, 'calf_r', 'x', 1.18 * s);
      rotBone(rig, 'foot_l', 'x', -0.25 * s);
      rotBone(rig, 'spine_02', 'x', 0.34 * s);
      rotBone(rig, 'spine_03', 'x', 0.18 * s);
      rotBone(rig, 'upperarm_l', 'z', 0.95 * s); rotBone(rig, 'upperarm_l', 'x', 0.55 * s);
      rotBone(rig, 'upperarm_r', 'z', -0.80 * s); rotBone(rig, 'upperarm_r', 'x', 0.65 * s);
      rotBone(rig, 'lowerarm_l', 'z', 0.55 * s); rotBone(rig, 'lowerarm_r', 'z', -0.55 * s);
    }

    // knee slide celebration
    const ks = L.kSlide;
    if (ks > 0.002) {
      yOff -= 0.43 * UNIT * ks;
      pitch -= 0.30 * ks;
      rotBone(rig, 'thigh_l', 'x', -1.30 * ks);
      rotBone(rig, 'thigh_r', 'x', -1.16 * ks);
      rotBone(rig, 'calf_l', 'x', 1.80 * ks);
      rotBone(rig, 'calf_r', 'x', 1.92 * ks);
      rotBone(rig, 'spine_02', 'x', -0.10 * ks);
      const pump = Math.sin(now * 8.5 + rig.phase) * 0.10;
      rotBone(rig, 'upperarm_l', 'z', (2.38 + pump) * ks);
      rotBone(rig, 'upperarm_r', 'z', -(2.38 - pump) * ks);
      rotBone(rig, 'upperarm_l', 'x', -0.22 * ks); rotBone(rig, 'upperarm_r', 'x', -0.22 * ks);
      rotBone(rig, 'lowerarm_l', 'z', 0.28 * ks); rotBone(rig, 'lowerarm_r', 'z', -0.28 * ks);
    }

    // standing celebration
    const ch = L.cheer;
    if (ch > 0.002) {
      const hop = Math.abs(Math.sin(now * 6.2 + rig.phase));
      yOff += hop * 0.085 * UNIT * ch;
      pitch -= 0.06 * ch;
      const pump = Math.sin(now * 9.0 + rig.phase) * 0.16;
      rotBone(rig, 'upperarm_l', 'z', (2.48 + pump) * ch);
      rotBone(rig, 'upperarm_r', 'z', -(2.48 - pump) * ch);
      rotBone(rig, 'upperarm_l', 'x', -0.16 * ch); rotBone(rig, 'upperarm_r', 'x', -0.16 * ch);
      rotBone(rig, 'lowerarm_l', 'z', (0.30 + pump * 0.5) * ch);
      rotBone(rig, 'lowerarm_r', 'z', -(0.30 - pump * 0.5) * ch);
      rotBone(rig, 'spine_03', 'x', -0.09 * ch);
      rotBone(rig, 'Head', 'x', -0.12 * ch);
    }

    // dejected opponents
    const dj = L.dejected;
    if (dj > 0.002) {
      rotBone(rig, 'spine_03', 'x', 0.22 * dj);
      rotBone(rig, 'neck_01', 'x', 0.22 * dj);
      rotBone(rig, 'upperarm_l', 'z', -0.10 * dj);
      rotBone(rig, 'upperarm_r', 'z', 0.10 * dj);
    }

    // jockey stance: low and compact, hands in front of the body
    const jk = L.jockey;
    if (jk > 0.002) {
      yOff -= 0.075 * UNIT * jk;
      rotBone(rig, 'spine_02', 'x', 0.14 * jk);
      rotBone(rig, 'thigh_l', 'x', -0.22 * jk); rotBone(rig, 'calf_l', 'x', 0.44 * jk);
      rotBone(rig, 'thigh_r', 'x', -0.18 * jk); rotBone(rig, 'calf_r', 'x', 0.46 * jk);
      rotBone(rig, 'upperarm_l', 'x', 0.45 * jk); rotBone(rig, 'upperarm_r', 'x', 0.45 * jk);
      rotBone(rig, 'upperarm_l', 'z', -0.10 * jk); rotBone(rig, 'upperarm_r', 'z', 0.10 * jk);
      rotBone(rig, 'lowerarm_l', 'x', 0.70 * jk); rotBone(rig, 'lowerarm_r', 'x', 0.70 * jk);
      rotBone(rig, 'lowerarm_l', 'z', -0.12 * jk); rotBone(rig, 'lowerarm_r', 'z', 0.12 * jk);
    }

    // goalkeeper ready stance and ball hold
    const gr = L.gkReady;
    if (gr > 0.002) {
      yOff -= 0.10 * UNIT * gr;
      rotBone(rig, 'spine_02', 'x', 0.14 * gr);
      rotBone(rig, 'thigh_l', 'x', -0.22 * gr); rotBone(rig, 'calf_l', 'x', 0.44 * gr);
      rotBone(rig, 'thigh_r', 'x', -0.20 * gr); rotBone(rig, 'calf_r', 'x', 0.46 * gr);
      rotBone(rig, 'upperarm_l', 'x', GK_READY_V[0] * gr); rotBone(rig, 'upperarm_r', 'x', GK_READY_V[0] * gr);
      rotBone(rig, 'upperarm_l', 'z', -GK_READY_V[1] * gr); rotBone(rig, 'upperarm_r', 'z', GK_READY_V[1] * gr);
      rotBone(rig, 'lowerarm_l', 'x', GK_READY_V[2] * gr); rotBone(rig, 'lowerarm_r', 'x', GK_READY_V[2] * gr);
      rotBone(rig, 'lowerarm_l', 'z', -GK_READY_V[3] * gr); rotBone(rig, 'lowerarm_r', 'z', GK_READY_V[3] * gr);
    }
    const gh = L.gkHold;
    if (gh > 0.002) {
      yOff -= 0.035 * UNIT * gh;
      rotBone(rig, 'upperarm_l', 'x', GK_HOLD_V[0] * gh); rotBone(rig, 'upperarm_r', 'x', GK_HOLD_V[0] * gh);
      rotBone(rig, 'upperarm_l', 'z', -GK_HOLD_V[1] * gh); rotBone(rig, 'upperarm_r', 'z', GK_HOLD_V[1] * gh);
      rotBone(rig, 'lowerarm_l', 'x', GK_HOLD_V[2] * gh); rotBone(rig, 'lowerarm_r', 'x', GK_HOLD_V[2] * gh);
      rotBone(rig, 'lowerarm_l', 'z', -GK_HOLD_V[3] * gh); rotBone(rig, 'lowerarm_r', 'z', GK_HOLD_V[3] * gh);
      rotBone(rig, 'spine_02', 'x', 0.08 * gh);
      rotBone(rig, 'Head', 'x', 0.08 * gh);
    }

    // goalkeeper dive: push-off, low sideways stretch, landing, lying on the ground
    const dv = L.dive;
    if (dv > 0.002) {
      const dir = rig.diveDirLocal || 1;
      const t = rig.diveT || 0;
      const push = _smooth01(0.00, 0.16, t);
      const air = _smooth01(0.12, 0.36, t);
      const land = _smooth01(0.40, 0.52, t);
      const lie = _smooth01(0.52, 0.66, t);
      const armW = _smooth01(0.05, 0.30, t);
      const rollAng = (0.30 * push + 1.10 * air + 0.10 * land) * dv;
      roll -= dir * rollAng;
      const airArc = Math.sin(Math.PI * _c01((t - 0.08) / 0.34));
      yOff += (0.16 * air + 0.02 * push + 0.10 * airArc) * UNIT * dv;
      xOff -= dir * 0.55 * UNIT * air * dv;
      rotBone(rig, 'upperarm_l', 'z', 2.62 * armW * dv);
      rotBone(rig, 'upperarm_r', 'z', -2.62 * armW * dv);
      rotBone(rig, 'upperarm_l', 'x', -0.12 * armW * dv);
      rotBone(rig, 'upperarm_r', 'x', -0.12 * armW * dv);
      rotBone(rig, 'lowerarm_l', 'z', 0.10 * armW * dv);
      rotBone(rig, 'lowerarm_r', 'z', -0.10 * armW * dv);
      const tuck = push * (1 - air);
      rotBone(rig, 'thigh_l', 'x', -0.55 * tuck * dv);
      rotBone(rig, 'calf_l', 'x', 1.05 * tuck * dv);
      rotBone(rig, 'thigh_r', 'x', -0.48 * tuck * dv);
      rotBone(rig, 'calf_r', 'x', 1.00 * tuck * dv);
      rotBone(rig, 'thigh_l', 'x', 0.06 * air * dv);
      rotBone(rig, 'thigh_r', 'x', -0.04 * air * dv);
      rotBone(rig, 'calf_r', 'x', 0.18 * lie * dv);
      rotBone(rig, 'foot_l', 'x', 0.18 * air * dv);
      rotBone(rig, 'foot_r', 'x', 0.18 * air * dv);
      rotBone(rig, 'spine_02', 'x', -0.10 * air * dv);
      rotBone(rig, 'spine_03', 'x', -0.06 * air * dv);
      rotBone(rig, 'Head', 'x', -0.12 * air * dv);
    }

    // dribbling
    const dr = L.dribble;
    if (dr > 0.002) {
      const ph = rig.runPhase;
      yOff -= 0.022 * UNIT * dr;
      rotBone(rig, 'spine_02', 'x', 0.09 * dr);
      rotBone(rig, 'thigh_l', 'x', Math.sin(ph) * 0.20 * dr);
      rotBone(rig, 'calf_l', 'x', Math.max(0, Math.sin(ph)) * 0.18 * dr);
      rotBone(rig, 'thigh_r', 'x', -Math.sin(ph) * 0.20 * dr);
      rotBone(rig, 'calf_r', 'x', Math.max(0, -Math.sin(ph)) * 0.18 * dr);
    }

    // idle breathing, weight shift, head tracking the ball
    const br = L.breath;
    if (br > 0.002) {
      const bp = Math.sin(now * 1.85 + rig.phase);
      yOff += bp * 0.22 * br;
      rotBone(rig, 'spine_02', 'x', bp * 0.014 * br);
      rotBone(rig, 'spine_03', 'y', Math.sin(now * 0.55 + rig.phase) * 0.05 * br);
    }
    const il = L.idleLook;
    if (il > 0.002) {
      const dx = ball.x - p.x, dy = ball.y - p.y;
      const lx = dx * p.facingY - dy * p.facingX;
      const lz = dx * p.facingX + dy * p.facingY;
      const ang = clamp(Math.atan2(lx, lz), -0.58, 0.58) * il;
      rotBone(rig, 'spine_03', 'y', ang * 0.42);
      rotBone(rig, 'neck_01', 'y', ang * 0.38);
      rotBone(rig, 'Head', 'y', ang * 0.25);
    }

    // relaxed outfield idle: a light tuck to bring the waiting-clip arms closer to the sides
    if (rig.current === 'idle' && rig.lock <= 0 && !rig.diving && !rig.slideActive && p.role !== 'gk' && gameState.phase !== 'goal_celebration') {
      rotBone(rig, 'upperarm_l', 'x', 0); rotBone(rig, 'upperarm_r', 'x', 0);
      rotBone(rig, 'upperarm_l', 'z', -0.20); rotBone(rig, 'upperarm_r', 'z', 0.20);
      rotBone(rig, 'lowerarm_l', 'x', 0); rotBone(rig, 'lowerarm_r', 'x', 0);
    }

    // V22: subtle body lean into turns, braking and acceleration (turnLean / brakeLean are synced online).
    const leanSpeed = Math.hypot(p.vx, p.vy);
    if (leanSpeed > 40 && rig.lock <= 0 && !rig.diving && !rig.slideActive && p.role !== 'gk' && gameState.phase !== 'goal_celebration') {
      const sideVel = p.vx * p.facingY - p.vy * p.facingX;
      const fwdVel = p.vx * p.facingX + p.vy * p.facingY;
      const amt = Math.min(1, leanSpeed / 270);
      const turnLean = typeof p.turnLean === 'number' ? p.turnLean : 0;
      const brakeLean = typeof p.brakeLean === 'number' ? p.brakeLean : 0;
      const leanRoll = Math.max(-0.20, Math.min(0.20, (sideVel / 260) * 0.16 + turnLean * 0.075)) * amt;
      roll += leanRoll;
      pitch += Math.max(-0.03, Math.min(0.11, (fwdVel >= 0 ? 0.045 : -0.02) * amt + brakeLean * 0.075 * (fwdVel >= 0 ? 1 : -0.4)));
    }

    mw.position.set(xOff, BASE_Y + yOff, zOff);
    mw.rotation.set(pitch, 0, roll);
  }

  // ------------------------------------------------------------------ shadows (2D canvas, under WebGL players)
  function isoDrawShadows(c) {
    if (!_shadowGradN) {
      _shadowGradN = c.createRadialGradient(0, 0, 1 / 25, 0, 0, 1);
      _shadowGradN.addColorStop(0, 'rgba(2,6,18,0.46)');
      _shadowGradN.addColorStop(0.55, 'rgba(2,6,18,0.26)');
      _shadowGradN.addColorStop(1, 'rgba(2,6,18,0)');
      _shadowGradD = c.createRadialGradient(0, 0, 1 / 34, 0, 0, 1);
      _shadowGradD.addColorStop(0, 'rgba(2,6,18,0.55)');
      _shadowGradD.addColorStop(0.55, 'rgba(2,6,18,0.26)');
      _shadowGradD.addColorStop(1, 'rgba(2,6,18,0)');
    }
    const count = players.length;
    const total = count + ((typeof referee !== 'undefined' && referee) ? 1 : 0);
    for (let i = 0; i < total; i++) {
      const p = i < count ? players[i] : referee;
      const rig = rigs.get(p.id);
      const iso = worldToIsoInto(_isoScratchA, p.x, p.y, 0.5);
      if (!iso.visible) continue;
      const f = iso.scaleFactor;
      const down = rig && (rig.slideActive || (gameState.phase === 'goal_celebration' && rig.layer.kSlide > 0.4));
      const rx = (down ? 34 : 25) * f;
      c.save();
      c.translate(iso.x + 3 * f, iso.y + 2 * f);
      c.scale((down ? 1.5 : 1.0) * rx, (down ? 0.62 : 0.66) * rx);
      c.fillStyle = down ? _shadowGradD : _shadowGradN;
      c.beginPath(); c.arc(0, 0, 1, 0, Math.PI * 2); c.fill();
      c.restore();

      if (p === controlledPlayer && (gameState.phase === 'playing' || gameState.phase === 'goal_celebration')) {
        const crew = p.team === 'home' ? CREW_COLORS[gameState.homeColorIdx] : CREW_COLORS[gameState.awayColorIdx];
        c.save();
        c.globalAlpha = 0.9;
        c.strokeStyle = crew.primary; c.lineWidth = Math.max(1.6, 2.4 * f);
        c.beginPath(); c.ellipse(iso.x, iso.y + 1, 22 * f, 12.5 * f, 0, 0, Math.PI * 2); c.stroke();
        c.globalAlpha = 0.35; c.fillStyle = crew.primary;
        c.beginPath(); c.ellipse(iso.x, iso.y + 1, 22 * f, 12.5 * f, 0, 0, Math.PI * 2); c.fill();
        c.restore();
      }
    }
    // V17: bench players cast shadows too
    const benchShadowList = (window.isoBench && window.isoBench.list) ? window.isoBench.list() : null;
    if (benchShadowList) {
      for (let i = 0; i < benchShadowList.length; i++) {
        const bp = benchShadowList[i];
        const bIso = worldToIsoInto(_isoScratchA, bp.x, bp.y, 0.5);
        if (!bIso.visible) continue;
        const bf = bIso.scaleFactor;
        const brx = 25 * bf;
        c.save();
        c.translate(bIso.x + 3 * bf, bIso.y + 2 * bf);
        c.scale(brx, 0.66 * brx);
        c.fillStyle = _shadowGradN;
        c.beginPath(); c.arc(0, 0, 1, 0, Math.PI * 2); c.fill();
        c.restore();
      }
    }
  }

  // ------------------------------------------------------------------ WebGL ball
  function updateBallMesh(dt) {
    if (!ballMesh) return;
    ballMesh.position.set(ball.x, ball.z + ball.radius * 0.94, ball.y);
    const vx = ball.vx || 0, vz = ball.vy || 0;
    const sp = Math.hypot(vx, vz);
    if (sp > 1) {
      ballAxis.set(vz / sp, 0, -vx / sp).normalize();
      ballQuat.setFromAxisAngle(ballAxis, (sp * dt) / Math.max(4, BALL_R));
      ballMesh.quaternion.premultiply(ballQuat);
    }
  }

  // ------------------------------------------------------------------ camera sync with V7 worldToIso
  function syncCamera() {
    const vs = viewState;
    const shakeX = vs.sx || 0, shakeY = vs.sy || 0;
    const fx = vs.lookX - vs.camX, fy = vs.lookY - vs.camY, fz = vs.lookZ - vs.camZ;
    const fl = Math.hypot(fx, fy, fz) || 1;
    const fwdX = fx / fl, fwdY = fy / fl, fwdZ = fz / fl;
    let rightX = -fwdY, rightY = fwdX; const rl = Math.hypot(rightX, rightY) || 1;
    rightX /= rl; rightY /= rl;
    const upX = -(rightY * fwdZ), upY = rightX * fwdZ, upZ = -(rightX * fwdY - rightY * fwdX);
    const camX = vs.camX, camY = vs.camY, camZ = vs.camZ;
    // Three coords: x = gameX, y = gameZ (up), z = gameY (forward)
    const m = camera.matrixWorldInverse;
    m.set(
      rightX, 0, rightY, -(rightX * camX + rightY * camY),
      upX, upZ, upY, -(upX * camX + upZ * camZ + upY * camY),
      fwdX, fwdZ, fwdY, -(fwdX * camX + fwdZ * camZ + fwdY * camY),
      0, 0, 0, 1
    );
    const W = Math.max(1, vs.width), H = Math.max(1, vs.height), f = vs.focalLength;
    const p = camera.projectionMatrix;
    p.set(
      (2 * f) / W, 0, (2 * shakeX) / W, 0,
      0, (2 * f) / H, -0.04 - (2 * shakeY) / H, 0,
      0, 0, 1, -50,
      0, 0, 1, 0
    );
    camera.projectionMatrixInverse.copy(p).invert();
  }

  // ------------------------------------------------------------------ per-frame render
  let lastFrameMs = performance.now();
  function isoRenderPlayers() {
    if (!ready || !renderer) return;
    const nowMs = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;
    const t = nowMs / 1000;

    const prof = (window.ISO_GFX && window.ISO_GFX.profile) ? window.ISO_GFX.profile() : null;
    const stride = prof ? (prof.farStride || 1) : 1;

    actorsBuf.length = 0;
    for (let i = 0; i < players.length; i++) actorsBuf.push(players[i]);
    if (typeof referee !== 'undefined' && referee) actorsBuf.push(referee);
    // V17: bench players stand by the touchline (they never join play)
    const benchList = (window.isoBench && window.isoBench.list) ? window.isoBench.list() : null;
    if (benchList) for (let i = 0; i < benchList.length; i++) actorsBuf.push(benchList[i]);

    const kitKeyBase = gameState.homeColorIdx + '/' + gameState.awayColorIdx;
    // Rig create / dispose order is the same as V15 (keeps the Math.random sequence identical).
    for (let i = 0; i < actorsBuf.length; i++) {
      const p = actorsBuf[i];
      let rig = rigs.get(p.id);
      // V23: the kit key string is only built when the rig is new, changed, or the team colours changed.
      if (rig && (rig.p !== p || rig.kitKeyBase !== kitKeyBase)) {
        const key = kitKeyBase + '/' + p.team + '/' + p.role;
        if (rig.p !== p || rig.kitKey !== key) { disposeRig(rig); rigs.delete(p.id); rig = null; }
        else rig.kitKeyBase = kitKeyBase;
      }
      if (!rig) { rig = createRig(p); rig.kitKey = kitKeyBase + '/' + p.team + '/' + p.role; rig.kitKeyBase = kitKeyBase; rigs.set(p.id, rig); }
    }
    if (rigs.size > actorsBuf.length) {
      for (const [id, rig] of rigs) {
        let found = false;
        for (let i = 0; i < actorsBuf.length; i++) if (actorsBuf[i].id === id) { found = true; break; }
        if (!found) { disposeRig(rig); rigs.delete(id); }
      }
    }

    frameNo = (frameNo + 1) & 0xffff;
    const W = viewState.width, H = viewState.height;
    const celebrating = gameState.phase === 'goal_celebration';
    for (let i = 0; i < actorsBuf.length; i++) {
      const p = actorsBuf[i];
      const rig = rigs.get(p.id); if (!rig) continue;
      rig.p = p;
      // V16: hide rigs that are fully outside the camera view (they draw no pixels)
      const iso = worldToIsoInto(_isoScratchA, p.x, p.y, 0);
      const sf = iso.scaleFactor || 0;
      const pad = Math.max(70, 150 * Math.min(2.6, sf));
      const vis = iso.visible && iso.depth > 4 && iso.x > -pad && iso.x < W + pad && iso.y > -pad * 1.5 && iso.y < H + pad;
      rig.root.visible = vis;
      if (!vis) { if (!rig.boneTexDone) { rig.boneTexDone = true; ensureRigBoneTextures(rig); } continue; }
      if (stride > 1 && !celebrating && p !== controlledPlayer && ball.owner !== p) {
        const dx = p.x - ball.x, dy = p.y - ball.y;
        if (dx * dx + dy * dy > 620 * 620 && ((frameNo + i) % stride) !== 0) continue;
      }
      updateRig(rig, p, dt, t);
    }
    updateBallMesh(dt);
    syncCamera();
    renderer.render(scene, camera);
  }

  // ------------------------------------------------------------------ setup
  // V16: renderer can be rebuilt on a fresh canvas to toggle MSAA (Low quality).
  function makeRenderer(aa, replaceCanvas) {
    let cv = document.getElementById('glCanvas');
    if (replaceCanvas && cv) {
      const fresh = cv.cloneNode(false);
      cv.parentNode.replaceChild(fresh, cv);
      cv = fresh;
    }
    const r = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: aa, premultipliedAlpha: true, powerPreference: 'high-performance' });
    r.setClearColor(0x000000, 0);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.08;
    r.autoClear = true;
    return r;
  }

  function resizeIso() {
    const w = window.innerWidth, h = window.innerHeight;
    const g = window.ISO_GFX;
    const uiDpr = (g && g.uiDpr) ? g.uiDpr() : Math.min(window.devicePixelRatio || 1, 2);
    if (uiCanvas) {
      const tw = Math.floor(w * uiDpr), th = Math.floor(h * uiDpr);
      if (uiCanvas.width !== tw || uiCanvas.height !== th) {
        uiCanvas.width = tw; uiCanvas.height = th;
        uiCtx.setTransform(uiDpr, 0, 0, uiDpr, 0, 0);
      }
    }
    if (renderer) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pr = Math.max(0.45, dpr * gfxWebglScale());
      renderer.setPixelRatio(pr);
      renderer.setSize(w, h, false);
    }
  }

  function isoApplyQuality() {
    if (!renderer) return;
    const want = gfxAAWanted();
    if (want !== gfxAA) {
      try {
        const oldGl = renderer.getContext();
        renderer.dispose();
        const lose = oldGl && oldGl.getExtension && oldGl.getExtension('WEBGL_lose_context');
        if (lose) lose.loseContext();
      } catch (e) {}
      renderer = makeRenderer(want, true);
      gfxAA = want;
    }
    resizeIso();
    if (ballMesh && scene) scene.traverse(function (o) { if (o.isMesh && o.material && o.material.needsUpdate) o.material.needsUpdate = false; });
  }

  async function initIso3D() {
    animDefs = window.__ISO_ANIM;
    hairTex = makeHairTexture();
    fabricTex = makeFabricTexture();
    buildAllTemplates();

    uiCanvas = document.getElementById('uiCanvas');
    uiCtx = uiCanvas.getContext('2d');
    window.isoUI = uiCtx;

    gfxAA = gfxAAWanted();
    renderer = makeRenderer(gfxAA, false);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(35, 1, 1, 10000);
    camera.matrixAutoUpdate = false; camera.matrixWorldAutoUpdate = false;

    hemiLight = new THREE.HemisphereLight(0xe6f2ff, 0x2c3a2c, 2.05);
    scene.add(hemiLight);
    keyLight = new THREE.DirectionalLight(0xfff3dd, 2.65);
    keyLight.position.set(280, 520, 340);
    scene.add(keyLight);
    fillLight = new THREE.DirectionalLight(0xbfe3ff, 1.15);
    fillLight.position.set(-320, 260, 180);
    scene.add(fillLight);
    rimLight = new THREE.DirectionalLight(0xd8ecff, 1.55);
    rimLight.position.set(-120, 300, -420);
    scene.add(rimLight);

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const buf = b64ToBuf(window.__ISO_BASE_GLB);
    const gltf = await loader.parseAsync(buf, '');
    baseScene = gltf.scene;
    baseScene.updateMatrixWorld(true);

    const ballMat = new THREE.MeshStandardMaterial({ map: makeBallTexture(), roughness: 0.42, metalness: 0.02 });
    ballMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), ballMat);
    ballMesh.scale.setScalar(BALL_R);
    ballMesh.frustumCulled = false;
    scene.add(ballMesh);

    resizeIso();
    window.addEventListener('resize', resizeIso);
    ready = true;
    window.iso3DReady = true;
    lastFrameMs = performance.now();
    console.log('[iso3d] ready: model + ' + Object.keys(clipTemplate).length + ' animation clips, ' + UNIT + ' units/m');
  }

  // ------------------------------------------------------------------ gameplay hooks (V7 rules untouched)
  function hookOriginals() {
    if (window.__isoHooksInstalled) return;
    window.__isoHooksInstalled = true;
    const origPass = performPass;
    performPass = function (passer, through) {
      const res = origPass.apply(this, arguments);
      if (passer && passer.kickTimer > 0 && rigs.has(passer.id)) {
        if (through) triggerAction(passer, 'through', { offset: 0.55, speed: 1.15, dur: 0.57, fade: 0.09 });
        else triggerAction(passer, 'pass', { offset: 0.48, speed: 1.15, dur: 0.59, fade: 0.09 });
      }
      return res;
    };
    const origShot = performShot;
    performShot = function (shooter, power) {
      const res = origShot.apply(this, arguments);
      if (shooter && shooter.kickTimer > 0 && rigs.has(shooter.id)) {
        const alt = (shooter.id.charCodeAt(2) || 0) % 2 === 0;
        if (alt) triggerAction(shooter, 'shot2', { offset: 0.50, speed: 1.16, dur: 0.57, fade: 0.08 });
        else triggerAction(shooter, 'shot', { offset: 0.50, speed: 1.16, dur: 0.57, fade: 0.08 });
      }
      return res;
    };
    const origTackle = performStandTackle;
    performStandTackle = function (tackler) {
      const before = tackler ? (tackler.tackleCooldown || 0) : 0;
      const res = origTackle.apply(this, arguments);
      if (tackler && (tackler.tackleCooldown || 0) > before && rigs.has(tackler.id)) {
        triggerAction(tackler, 'tackle', { offset: 0.46, speed: 1.28, dur: 0.35, fade: 0.07 });
      }
      return res;
    };
    const origSkill = triggerSkillMove;
    triggerSkillMove = function (p, type) {
      const res = origSkill.apply(this, arguments);
      if (p && p.skillTimer > 0 && rigs.has(p.id)) {
        const dur = p.skillDur || 0.5;
        if (type === 'roulette') triggerAction(p, 'turnR', { offset: 0.04, speed: 1.55, dur: dur * 1.15, fade: 0.08 });
        else if (type === 'chop_drag') triggerAction(p, 'turnL', { offset: 0.04, speed: 1.6, dur: dur, fade: 0.08 });
        else if (type === 'feint_cut') triggerAction(p, 'sidestepL', { offset: 0.15, speed: 1.6, dur: dur * 1.1, fade: 0.08 });
        else triggerAction(p, 'shot2', { offset: 0.18, speed: 1.35, dur: dur * 1.1, fade: 0.08 });
      }
      return res;
    };
    const origGoal = handleGoalScored;
    handleGoalScored = function (scoringTeam) {
      const res = origGoal.apply(this, arguments);
      for (const rig of rigs.values()) {
        if (rig.p && rig.p.id === gameState.scorerPlayerId) {
          rig.lock = 0; rig.queue = []; rig.lockName = null; rig.current = ''; rig.showcase = null;
        }
      }
      return res;
    };
    const origResetPos = resetPositionsForKickoff;
    resetPositionsForKickoff = function () {
      const res = origResetPos.apply(this, arguments);
      for (const rig of rigs.values()) {
        rig.lock = 0; rig.queue = []; rig.lockName = null; rig.current = ''; rig.slideActive = false; rig.diving = false;
        rig.showcase = null; rig.prevStumble = 0; rig.headerCd = 0;
        for (const k of Object.keys(rig.layer)) rig.layer[k] = 0;
      }
      return res;
    };
  }

  // ------------------------------------------------------------------ debug API
  window.isoDebug = {
    info() {
      const out = { ready, clips: Object.keys(clipTemplate), rigs: [] };
      for (const [id, rig] of rigs) {
        let tris = 0, meshes = 0;
        rig.model.traverse(o => {
          if (o.isMesh) {
            meshes++;
            const g = o.geometry;
            tris += (g.index ? g.index.count : g.attributes.position.count) / 3;
          }
        });
        out.rigs.push({ id, current: rig.current, lock: +rig.lock.toFixed(2), lockName: rig.lockName, tris: Math.round(tris), meshes,
          layers: Object.fromEntries(Object.entries(rig.layer).map(([k, v]) => [k, +v.toFixed(2)])) });
      }
      return out;
    },
    clips() {
      return Object.fromEntries(Object.keys(animDefs).map(k => [k, { dur: animDefs[k].dur, loop: !!animDefs[k].loop, src: animDefs[k].src }]));
    },
    bones(playerId) {
      const rig = rigs.get(playerId);
      if (!rig) return null;
      const out = {};
      for (const n of ['Head', 'hand_l', 'hand_r', 'foot_l', 'foot_r', 'pelvis', 'spine_03']) {
        const v = new THREE.Vector3();
        rig.bones[n].getWorldPosition(v);
        out[n] = [+v.x.toFixed(1), +v.y.toFixed(1), +v.z.toFixed(1)];
      }
      return { pos: [+rig.root.position.x.toFixed(1), +rig.root.position.y.toFixed(1), +rig.root.position.z.toFixed(1)], rot: [+rig.modelWrap.rotation.x.toFixed(2), +rig.modelWrap.rotation.y.toFixed(2), +rig.modelWrap.rotation.z.toFixed(2)], bones: out };
    },
    showcase(playerId, clip, time, opts) {
      const rig = rigs.get(playerId);
      if (!rig) return false;
      if (!clip) { rig.showcase = null; rig.current = ''; rig.lock = 0; rig.queue = []; return true; }
      if (!rig.actions[clip]) return false;
      rig.lock = 0; rig.queue = []; rig.showcaseDirty = true;
      rig.showcase = Object.assign({ clip, fixed: time != null, time: time || 0, speed: 1 }, opts || {});
      return true;
    },
    trigger(playerId, clip, opts) { const rig = rigs.get(playerId); if (!rig) return false; startAction(rig, Object.assign({ name: clip }, opts || {})); return true; },
    rigStates() {
      return Object.fromEntries([...rigs].map(([id, r]) => [id, { current: r.current, lock: r.lock, lockName: r.lockName, layer: r.layer }]));
    },
    kits() {
      // V19 debug helper: actual kit uniform colours used by each 3D rig (shirt / shorts / socks / trim)
      const out = {};
      for (const [id, r] of rigs) {
        const j = r.materials && r.materials[1] && r.materials[1].userData.kitUniforms;
        const s = r.materials && r.materials[2] && r.materials[2].userData.kitUniforms;
        const so = r.materials && r.materials[3] && r.materials[3].userData.kitUniforms;
        out[id] = {
          kitKey: r.kitKey || '',
          shirt: j && j.uColA ? '#' + j.uColA.value.getHexString() : null,
          trim: j && j.uColB ? '#' + j.uColB.value.getHexString() : null,
          shorts: s && s.uColA ? '#' + s.uColA.value.getHexString() : null,
          socks: so && so.uColA ? '#' + so.uColA.value.getHexString() : null
        };
      }
      return out;
    }
  };

  hookOriginals();
  window.isoDrawShadows = isoDrawShadows;
  window.isoRenderPlayers = isoRenderPlayers;
  window.isoResize = resizeIso;
  window.isoApplyQuality = isoApplyQuality;

  function boot() { initIso3D().catch(err => { console.error('[iso3d] init failed', err); window.iso3DError = String(err && err.stack || err); }); }
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', () => setTimeout(boot, 0));
  else setTimeout(boot, 0);
})();
