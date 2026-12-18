// isoSoccer V23 - 2D arena: projection helpers, stadium, crowd, track, ad boards, goals, drawArena.
    // =========================================================================
    // 6. ARENA, HUMANOID PLAYERS & BALL RENDERING
    // =========================================================================
    function drawQuad(p1, p2, p3, p4, fillStyle, strokeStyle = null, lineWidth = 1) {
      if (!p1.visible && !p2.visible && !p3.visible && !p4.visible) return;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.lineTo(p4.x, p4.y);
      ctx.closePath();
      if (fillStyle) {
        ctx.fillStyle = fillStyle;
        ctx.fill();
      }
      if (strokeStyle) {
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }
    }

    function drawSubdividedPitchQuad(x0, x1, y0, y1, z, fillStyle, strokeStyle = null, lineWidth = 1, segsX = 6, segsY = 4) {
      for (let ix = 0; ix < segsX; ix++) {
        const sx0 = x0 + ((x1 - x0) * ix) / segsX;
        const sx1 = x0 + ((x1 - x0) * (ix + 1)) / segsX;
        for (let iy = 0; iy < segsY; iy++) {
          const sy0 = y0 + ((y1 - y0) * iy) / segsY;
          const sy1 = y0 + ((y1 - y0) * (iy + 1)) / segsY;
          drawQuad(
            worldToIso(sx0, sy0, z),
            worldToIso(sx1, sy0, z),
            worldToIso(sx1, sy1, z),
            worldToIso(sx0, sy1, z),
            fillStyle,
            strokeStyle,
            lineWidth
          );
        }
      }
    }

    function drawSegmentedLine(x0, y0, x1, y1, z = 0.3, segments = 16) {
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const pt = worldToIso(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z);
        if (!pt.visible) {
          started = false;
          continue;
        }
        if (!started) {
          ctx.moveTo(pt.x, pt.y);
          started = true;
        } else {
          ctx.lineTo(pt.x, pt.y);
        }
      }
      ctx.stroke();
    }

    const SCENERY = [];
    for (let i = 0; i < 3600; i++) {
      SCENERY.push({ x: (Math.random() * 2 - 1) * PITCH.halfLen, y: (Math.random() * 2 - 1) * PITCH.halfWid, z: 0.2,
        size: 2.1, tall: 0.5, color: Math.random() < 0.5 ? 'rgba(134,239,172,0.16)' : 'rgba(2,44,22,0.3)' });
    }
    const SHIRTS = ['#cbd5e1', '#94a3b8', '#b91c1c', '#1d4ed8', '#e7e5e4', '#475569', '#eab308'];
    const STAND = [];
    const STAND_ROWS = 10;
    const STAND_FRONT = 216;
    const STAND_ROW_DEPTH = 26;
    const STAND_ROW_RISE = 14;
    const STAND_BASE_Z = 42;
    const STAND_BLOCK_LEN = 300;
    for (let row = STAND_ROWS - 1; row >= 0; row--) {
      const off = STAND_FRONT + row * STAND_ROW_DEPTH, z = STAND_BASE_Z + row * STAND_ROW_RISE;
      const L = PITCH.halfLen + off, W = PITCH.halfWid + off;
      const C = STAND_ROW_DEPTH;
      const sides = [[-L - C, -W, L + C, -W, 0, -1], [-L - C, W, L + C, W, 0, 1], [L, -W - C, L, W + C, 1, 0], [-L, -W - C, -L, W + C, -1, 0]];
      for (const [x0, y0, x1, y1, ox, oy] of sides) {
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / STAND_BLOCK_LEN));
        for (let i = 0; i < n; i++) {
          const ax = x0 + (x1 - x0) * i / n, ay = y0 + (y1 - y0) * i / n;
          const bx = x0 + (x1 - x0) * (i + 1) / n, by = y0 + (y1 - y0) * (i + 1) / n;
          const fans = [];
          for (let f = 0; f < 8; f++) {
            const t = (f + 0.15 + Math.random() * 0.7) / 8;
            fans.push([ax + (bx - ax) * t + ox * 12, ay + (by - ay) * t + oy * 12, z + 7 + Math.random() * 3, SHIRTS[Math.random() * SHIRTS.length | 0], Math.random() * 6.28]);
          }
          STAND.push({ row, top: row === STAND_ROWS - 1, fans,
            pts: [[ax, ay, z - STAND_ROW_RISE], [bx, by, z - STAND_ROW_RISE], [bx, by, z], [ax, ay, z], [bx + ox * STAND_ROW_DEPTH, by + oy * STAND_ROW_DEPTH, z], [ax + ox * STAND_ROW_DEPTH, ay + oy * STAND_ROW_DEPTH, z]],
            cx: (ax + bx) / 2 + ox * (STAND_ROW_DEPTH * 0.5), cy: (ay + by) / 2 + oy * (STAND_ROW_DEPTH * 0.5), cz: z + 10 });
        }
      }
    }

    function drawQuad3D(x0, y0, z0, x1, y1, z1, x2, y2, z2, x3, y3, z3, fillStyle, strokeStyle = null, lineWidth = 1) {
      drawQuad(worldToIso(x0, y0, z0), worldToIso(x1, y1, z1), worldToIso(x2, y2, z2), worldToIso(x3, y3, z3), fillStyle, strokeStyle, lineWidth);
    }

    function drawWorldLine3D(x0, y0, z0, x1, y1, z1) {
      const a = worldToIso(x0, y0, z0), b = worldToIso(x1, y1, z1);
      if (!a.visible || !b.visible) return;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }

    // =========================================================================
    // V16 fast 2D arena. The camera basis is computed once per frame and all static
    // geometry is precomputed once at load, so drawing allocates no objects and
    // batches paths/gradients. Pixels match V15 (same quads, colours, order).
    // =========================================================================
    const _PJ = { rx: 1, ry: 0, ux: 0, uy: 0, uz: 0, fx: 1, fy: 0, fz: 0, cx: 0, cy: 0, cz: 0, focal: 633, sx: 0, sy: 0, hw: 0, hy: 0, W: 0, H: 0 };
    function pjBasis() {
      const vs = viewState;
      const fx = vs.lookX - vs.camX, fy = vs.lookY - vs.camY, fz = vs.lookZ - vs.camZ;
      const fl = Math.hypot(fx, fy, fz) || 1;
      const fwdX = fx / fl, fwdY = fy / fl, fwdZ = fz / fl;
      let rX = -fwdY, rY = fwdX;
      const rl = Math.hypot(rX, rY) || 1;
      rX /= rl; rY /= rl;
      const P = _PJ;
      P.rx = rX; P.ry = rY;
      P.fx = fwdX; P.fy = fwdY; P.fz = fwdZ;
      P.ux = -(rY * fwdZ);
      P.uy = rX * fwdZ;
      P.uz = -(rX * fwdY - rY * fwdX);
      P.cx = vs.camX; P.cy = vs.camY; P.cz = vs.camZ;
      P.focal = vs.focalLength; P.sx = vs.sx || 0; P.sy = vs.sy || 0;
      P.W = vs.width; P.H = vs.height;
      P.hw = vs.width * 0.5; P.hy = vs.height * 0.52;
    }
    function pjOut(out, wx, wy, wz) {
      const P = _PJ;
      const dx = wx - P.cx, dy = wy - P.cy, dz = wz - P.cz;
      const rawZ = dx * P.fx + dy * P.fy + dz * P.fz;
      const cz = rawZ > 1.5 ? rawZ : 1.5;
      const rawScale = P.focal / cz;
      const scale = rawScale < 8.5 ? rawScale : 8.5;
      out.x = P.hw + (dx * P.rx + dy * P.ry) * scale + P.sx;
      out.y = P.hy - (dx * P.ux + dy * P.uy + dz * P.uz) * scale + P.sy;
      out.s = scale; out.d = cz;
      // V18 BUG FIX (stray lines): points closer to the camera than the 8.5x scale clamp are marked NOT visible.
      // V17 kept them visible at the clamped scale, so a near point joined to a normal point in the same path
      // drew a long stray line/chord across the screen when the camera swung near the goal frame or a marking.
      out.v = rawZ > 1.0 && rawScale <= 8.5;
      return out;
    }
    // scratch points (never allocated inside the frame loop)
    const _pa = { x: 0, y: 0, s: 0, d: 0, v: false }, _pb = { x: 0, y: 0, s: 0, d: 0, v: false };
    const _pc = { x: 0, y: 0, s: 0, d: 0, v: false }, _pd = { x: 0, y: 0, s: 0, d: 0, v: false };
    const _pe = { x: 0, y: 0, s: 0, d: 0, v: false }, _pf = { x: 0, y: 0, s: 0, d: 0, v: false };
    const _pg = { x: 0, y: 0, s: 0, d: 0, v: false }, _ph = { x: 0, y: 0, s: 0, d: 0, v: false };
    const _pi = { x: 0, y: 0, s: 0, d: 0, v: false }, _pj2 = { x: 0, y: 0, s: 0, d: 0, v: false };

    function fastQuad(a, b, c, d, fillStyle, strokeStyle, lineWidth) {
      if (!a.v && !b.v && !c.v && !d.v) return;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y);
      ctx.closePath();
      if (fillStyle) { ctx.fillStyle = fillStyle; ctx.fill(); }
      if (strokeStyle) { ctx.strokeStyle = strokeStyle; ctx.lineWidth = lineWidth; ctx.stroke(); }
    }
    function quadPath(a, b, c, d) {
      if (!a.v && !b.v && !c.v && !d.v) return;
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath();
    }
    function flatQuadPath(x0, x1, y0, y1, z) {
      const a = pjOut(_pa, x0, y0, z), b = pjOut(_pb, x1, y0, z), c = pjOut(_pc, x1, y1, z), d = pjOut(_pd, x0, y1, z);
      if (!a.v && !b.v && !c.v && !d.v) return;
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath();
    }
    // Batched version of V15 drawSubdividedPitchQuad: same cells and same skip rule (cells with all 4 corners
    // behind the camera are skipped), added to the current path. Keeps near-camera clipping identical to V15.
    function subQuadPath(x0, x1, y0, y1, z, segsX, segsY) {
      for (let ix = 0; ix < segsX; ix++) {
        const sx0 = x0 + ((x1 - x0) * ix) / segsX, sx1 = x0 + ((x1 - x0) * (ix + 1)) / segsX;
        for (let iy = 0; iy < segsY; iy++) {
          const sy0 = y0 + ((y1 - y0) * iy) / segsY, sy1 = y0 + ((y1 - y0) * (iy + 1)) / segsY;
          const a = pjOut(_pa, sx0, sy0, z), b = pjOut(_pb, sx1, sy0, z), c = pjOut(_pc, sx1, sy1, z), d = pjOut(_pd, sx0, sy1, z);
          if (!a.v && !b.v && !c.v && !d.v) continue;
          ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath();
        }
      }
    }
    function strokeLinePath(x0, y0, x1, y1, z, segments) {
      // same segmentation as V15 drawSegmentedLine, added to the current path
      let started = false;
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const q = pjOut(_pa, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z);
        if (!q.v) { started = false; continue; }
        if (!started) { ctx.moveTo(q.x, q.y); started = true; } else ctx.lineTo(q.x, q.y);
      }
    }
    function arcPath(cx, cy, r, a0, a1, z, segments) {
      let started = false;
      for (let i = 0; i <= segments; i++) {
        const a = a0 + (a1 - a0) * i / segments;
        const q = pjOut(_pa, cx + Math.cos(a) * r, cy + Math.sin(a) * r, z);
        if (!q.v) { started = false; continue; }
        if (!started) { ctx.moveTo(q.x, q.y); started = true; } else ctx.lineTo(q.x, q.y);
      }
    }
    function worldLinePath(x0, y0, z0, x1, y1, z1) {
      const a = pjOut(_pa, x0, y0, z0), b = pjOut(_pb, x1, y1, z1);
      if (!a.v || !b.v) return;
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
    }

    // ---- static precomputed geometry ----
    const V16_TRACK_OFFS = [42, 84, 126, 168];
    const V16_MARK_LINES = [];
    const V16_MARK_ARCS = [];
    const V16_MARK_SPOTS = [];
    const V16_FLOODS = [[1, -1], [1, 1], [-1, -1], [-1, 1]].map(function (s) { return { x: s[0] * (PITCH.halfLen + 470), y: s[1] * (PITCH.halfWid + 540), H: 860 }; });
    (function () {
      const HL = PITCH.halfLen, HW = PITCH.halfWid;
      V16_MARK_LINES.push([-HL, -HW, HL, -HW, 0.3, 48], [-HL, HW, HL, HW, 0.3, 48], [-HL, -HW, -HL, HW, 0.3, 32], [HL, -HW, HL, HW, 0.3, 32], [0, -HW, 0, HW, 0.3, 32]);
      V16_MARK_ARCS.push([0, 0, PITCH.centerCircleRad, 0, Math.PI * 2, 0.3, 64]);
      V16_MARK_SPOTS.push([0, 0, 9, 0.32]);
      for (const side of [-1, 1]) {
        const xOuter = side * HL, xBox = side * (HL - PITCH.boxDepth), xGoalArea = side * (HL - PITCH.goalAreaDepth);
        V16_MARK_LINES.push(
          [xOuter, -PITCH.boxHalfWid, xBox, -PITCH.boxHalfWid, 0.3, 16],
          [xBox, -PITCH.boxHalfWid, xBox, PITCH.boxHalfWid, 0.3, 20],
          [xBox, PITCH.boxHalfWid, xOuter, PITCH.boxHalfWid, 0.3, 16],
          [xOuter, -PITCH.goalAreaHalfWid, xGoalArea, -PITCH.goalAreaHalfWid, 0.3, 10],
          [xGoalArea, -PITCH.goalAreaHalfWid, xGoalArea, PITCH.goalAreaHalfWid, 0.3, 12],
          [xGoalArea, PITCH.goalAreaHalfWid, xOuter, PITCH.goalAreaHalfWid, 0.3, 10]
        );
        const spotX = side * (HL - PITCH.penaltySpot);
        V16_MARK_SPOTS.push([spotX, 0, 8, 0.32]);
        const arcTheta = Math.acos(Math.max(-1, Math.min(1, (PITCH.boxDepth - PITCH.penaltySpot) / PITCH.arcRad)));
        if (side > 0) V16_MARK_ARCS.push([spotX, 0, PITCH.arcRad, Math.PI - arcTheta, Math.PI + arcTheta, 0.3, 24]);
        else V16_MARK_ARCS.push([spotX, 0, PITCH.arcRad, -arcTheta, arcTheta, 0.3, 24]);
      }
      const ca = PITCH.cornerArc;
      V16_MARK_ARCS.push(
        [-HL, -HW, ca, 0, Math.PI / 2, 0.3, 8], [HL, -HW, ca, Math.PI / 2, Math.PI, 0.3, 8],
        [HL, HW, ca, Math.PI, Math.PI * 1.5, 0.3, 8], [-HL, HW, ca, Math.PI * 1.5, Math.PI * 2, 0.3, 8]
      );
    })();
    // scenery grouped by colour (2 colours) so it draws as 2 paths
    const V16_SCENERY = { light: [], dark: [] };
    for (const sc of SCENERY) { (sc.color === 'rgba(134,239,172,0.16)' ? V16_SCENERY.light : V16_SCENERY.dark).push(sc); }
    // stands: fan colour groups per block (static)
    const V16_STAND_FANS = STAND.map(function (b) {
      const groups = [];
      for (let fi = 0; fi < b.fans.length; fi++) {
        const col = b.fans[fi][3];
        let g = null;
        for (let gi = 0; gi < groups.length; gi++) if (groups[gi].color === col) { g = groups[gi]; break; }
        if (!g) { g = { color: col, idx: [] }; groups.push(g); }
        g.idx.push(fi);
      }
      return groups;
    });
    // ad boards (static quads)
    const V16_ADS = { panels: [], byColor: [[], [], []], colors: [['#0e7490', '#22d3ee'], ['#9f1239', '#fb7185'], ['#1e293b', '#94a3b8']] };
    (function () {
      const margin = 150, h = 32;
      const addRun = function (x0, y0, x1, y1) {
        const len = Math.hypot(x1 - x0, y1 - y0);
        const n = Math.max(1, Math.round(len / 320));
        for (let i = 0; i < n; i++) {
          const ax = x0 + (x1 - x0) * i / n, ay = y0 + (y1 - y0) * i / n;
          const bx = x0 + (x1 - x0) * (i + 1) / n, by = y0 + (y1 - y0) * (i + 1) / n;
          const rec = {
            ix: V16_ADS.panels.length,
            ax: ax, ay: ay, bx: bx, by: by, ci: i % 3,
            g: []
          };
          for (let gi = 0; gi < 3; gi++) {
            const t0 = 0.16 + gi * 0.24, t1 = t0 + 0.15;
            rec.g.push([ax + (bx - ax) * t0, ay + (by - ay) * t0, ax + (bx - ax) * t1, ay + (by - ay) * t1]);
          }
          V16_ADS.panels.push(rec);
          V16_ADS.byColor[rec.ci].push(rec);
        }
      };
      const xL = -(PITCH.halfLen + margin), xR = PITCH.halfLen + margin;
      const yT = -(PITCH.halfWid + margin), yB = PITCH.halfWid + margin;
      addRun(-xR, yT, xR, yT);
      addRun(-xR, yB, xR, yB);
      addRun(xL, -yB, xL, yB);
      addRun(xR, -yB, xR, yB);
    })();

    // cached gradients (created once, independent of camera)
    let _bgGrad = null, _bgGradH = 0;
    const _floodGrad = (function () {
      const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 420);
      g.addColorStop(0, 'rgba(255,250,225,0.72)'); g.addColorStop(0.2, 'rgba(200,220,255,0.22)'); g.addColorStop(1, 'rgba(200,220,255,0)');
      return g;
    })();
    const _poolGrad = (function () {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 920);
      g.addColorStop(0, 'rgba(190,220,200,0.08)'); g.addColorStop(1, 'rgba(190,220,200,0)');
      return g;
    })();

    // V23: batched stand renderer. Blocks are drawn row by row, outer rows first (the same occlusion order as
    // the old per-block depth sort), and each colour pass is ONE canvas fill per row instead of ~8 fills per
    // block. Same quads, crowd rects, colours and culling rules as V22, so the stadium looks the same.
    const V16_ROW_BLOCKS = (function () {
      const rows = [];
      for (let r = 0; r < STAND_ROWS; r++) rows.push([]);
      for (let i = 0; i < STAND.length; i++) rows[STAND[i].row].push(i);
      return rows;
    })();
    const V16_SHIRT_INDEX = {};
    SHIRTS.forEach(function (c, i) { V16_SHIRT_INDEX[c] = i; });
    const _stSel = new Int32Array(128);        // visible block indices of the current row
    const _stQX = new Float32Array(128 * 6);   // projected screen coords of the 6 block points
    const _stQY = new Float32Array(128 * 6);
    const _stQV = new Uint8Array(128 * 6);
    const _stCX = new Uint8Array(128);         // 1 = crowd screen-bounds test passed
    const _stFanX = new Float32Array(1024), _stFanY = new Float32Array(1024), _stFanD = new Float32Array(1024), _stFanC = new Uint8Array(1024);
    let _stFanN = 0;

    function drawStadiumV16() {
      const W = _PJ.W, H = _PJ.H;
      const cheer = gameState.phase === 'goal_celebration';
      const t = cheer ? performance.now() / 1000 : 0;
      const crowdDetail = gfxProfile().crowdDetail;
      for (let row = STAND_ROWS - 1; row >= 0; row--) {
        const rowList = V16_ROW_BLOCKS[row];
        if (!rowList.length) continue;
        // 1) collect the visible blocks of this row and project their 6 corner points once
        let ns = 0;
        for (let k = 0; k < rowList.length; k++) {
          const bi = rowList[k];
          const b = STAND[bi];
          const c = pjOut(_pa, b.cx, b.cy, b.cz);
          if (c.d < 100) continue;
          if (c.x < -260 || c.x > W + 260 || c.y < -300 || c.y > H + 260) continue;
          if (ns >= 128) break;
          const pts = b.pts;
          const base = ns * 6;
          for (let j = 0; j < 6; j++) {
            const p = pjOut(_pa, pts[j][0], pts[j][1], pts[j][2]);
            _stQX[base + j] = p.x; _stQY[base + j] = p.y; _stQV[base + j] = p.v ? 1 : 0;
          }
          let minX = _stQX[base], maxX = minX, minY = _stQY[base], maxY = minY;
          for (let j = 1; j < 6; j++) {
            const qx = _stQX[base + j], qy = _stQY[base + j];
            if (qx < minX) minX = qx; if (qx > maxX) maxX = qx;
            if (qy < minY) minY = qy; if (qy > maxY) maxY = qy;
          }
          _stCX[ns] = !(maxX < -80 || minX > W + 80 || maxY < -50 || minY > H + 80) ? 1 : 0;
          _stSel[ns++] = bi;
        }
        if (!ns) continue;

        // 2) stand surfaces: row tops (parity colour) and front walls, batched
        ctx.beginPath();
        let anyWall = false;
        for (let s = 0; s < ns; s++) {
          const base = s * 6;
          const v3 = _stQV[base + 3], v2 = _stQV[base + 2], v4 = _stQV[base + 4], v5 = _stQV[base + 5];
          if (!v3 && !v2 && !v4 && !v5) continue;
          ctx.moveTo(_stQX[base + 3], _stQY[base + 3]); ctx.lineTo(_stQX[base + 2], _stQY[base + 2]);
          ctx.lineTo(_stQX[base + 4], _stQY[base + 4]); ctx.lineTo(_stQX[base + 5], _stQY[base + 5]);
          ctx.closePath(); anyWall = true;
        }
        if (anyWall) { ctx.fillStyle = row % 2 ? '#1b2334' : '#222b3f'; ctx.fill(); }
        ctx.beginPath();
        anyWall = false;
        for (let s = 0; s < ns; s++) {
          const base = s * 6;
          const v0 = _stQV[base], v1 = _stQV[base + 1], v2 = _stQV[base + 2], v3 = _stQV[base + 3];
          if (!v0 && !v1 && !v2 && !v3) continue;
          ctx.moveTo(_stQX[base], _stQY[base]); ctx.lineTo(_stQX[base + 1], _stQY[base + 1]);
          ctx.lineTo(_stQX[base + 2], _stQY[base + 2]); ctx.lineTo(_stQX[base + 3], _stQY[base + 3]);
          ctx.closePath(); anyWall = true;
        }
        if (anyWall) { ctx.fillStyle = '#0d1422'; ctx.fill(); }

        // 3) crowd: project the visible fans of the row once, then draw one path per shirt colour
        _stFanN = 0;
        const fansX = _stFanX, fansY = _stFanY, fansD = _stFanD, fansC = _stFanC;
        for (let s = 0; s < ns; s++) {
          if (!_stCX[s]) continue;
          const bFans = STAND[_stSel[s]].fans;
          for (let f = 0; f < bFans.length; f++) {
            if (crowdDetail < 1 && (f & 1)) continue;
            const fan = bFans[f];
            const zz = fan[2] + (cheer ? Math.abs(Math.sin(t * 8 + fan[4])) * 7 : 0);
            const v = pjOut(_pa, fan[0], fan[1], zz);
            if (v.d < 90 || v.x < -30 || v.x > W + 30 || v.y < -30 || v.y > H + 30) continue;
            const n = _stFanN;
            if (n >= 1024) break;
            fansX[n] = v.x; fansY[n] = v.y; fansD[n] = 15 * v.s; fansC[n] = V16_SHIRT_INDEX[fan[3]] || 0;
            _stFanN = n + 1;
          }
        }
        const nf = _stFanN;
        if (nf) {
          for (let ci = 0; ci < SHIRTS.length; ci++) {
            ctx.beginPath();
            let any = false;
            for (let f = 0; f < nf; f++) {
              if (fansC[f] !== ci) continue;
              const dd = fansD[f];
              ctx.rect(fansX[f] - dd * 0.5, fansY[f] - dd, dd, dd * 1.15); any = true;
            }
            if (any) { ctx.fillStyle = SHIRTS[ci]; ctx.fill(); }
          }
          ctx.beginPath();
          for (let f = 0; f < nf; f++) {
            const dd = fansD[f];
            ctx.rect(fansX[f] - dd * 0.28, fansY[f] - dd * 1.55, dd * 0.56, dd * 0.56);
          }
          ctx.fillStyle = '#c99a75'; ctx.fill();
          if (crowdDetail >= 1) {
            ctx.beginPath();
            for (let f = 0; f < nf; f++) {
              const dd = fansD[f];
              ctx.rect(fansX[f] - dd * 0.5, fansY[f] - dd * 0.15, dd, dd * 0.3);
            }
            ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fill();
          }
        }

        // 4) top rail of the back row: batched beams and glow strips
        if (row === STAND_ROWS - 1) {
          ctx.beginPath();
          let anyBeam = false;
          for (let s = 0; s < ns; s++) {
            const b = STAND[_stSel[s]];
            if (!b.top) continue;
            const pts = b.pts, base = s * 6;
            const a = pjOut(_pa, pts[4][0], pts[4][1], pts[4][2] + 28);
            const c = pjOut(_pb, pts[5][0], pts[5][1], pts[5][2] + 28);
            if (!_stQV[base + 5] && !_stQV[base + 4] && !a.v && !c.v) continue;
            ctx.moveTo(_stQX[base + 5], _stQY[base + 5]); ctx.lineTo(_stQX[base + 4], _stQY[base + 4]);
            ctx.lineTo(a.x, a.y); ctx.lineTo(c.x, c.y); ctx.closePath(); anyBeam = true;
          }
          if (anyBeam) {
            ctx.fillStyle = '#080d18'; ctx.fill();
            ctx.strokeStyle = '#2b3a52'; ctx.lineWidth = 1; ctx.stroke();
          }
          ctx.beginPath();
          let anyGlow = false;
          for (let s = 0; s < ns; s++) {
            const b = STAND[_stSel[s]];
            if (!b.top) continue;
            const pts = b.pts;
            const c0 = pjOut(_pa, pts[5][0], pts[5][1], pts[5][2] + 6);
            const a0 = pjOut(_pb, pts[4][0], pts[4][1], pts[4][2] + 6);
            const a1 = pjOut(_pc, pts[4][0], pts[4][1], pts[4][2] + 12);
            const c1 = pjOut(_pd, pts[5][0], pts[5][1], pts[5][2] + 12);
            if (!c0.v && !a0.v && !a1.v && !c1.v) continue;
            ctx.moveTo(c0.x, c0.y); ctx.lineTo(a0.x, a0.y); ctx.lineTo(a1.x, a1.y); ctx.lineTo(c1.x, c1.y);
            ctx.closePath(); anyGlow = true;
          }
          if (anyGlow) { ctx.fillStyle = 'rgba(56,189,248,0.35)'; ctx.fill(); }
        }
      }
    }

    function drawFloodlightsV16() {
      for (let f = 0; f < V16_FLOODS.length; f++) {
        const fl = V16_FLOODS[f];
        const base = pjOut(_pa, fl.x, fl.y, 0);
        if (!base.v || base.d < 160) continue;
        const top = pjOut(_pb, fl.x, fl.y, fl.H);
        if (!top.v) continue;   // V18: never draw a floodlight pole to a point behind / too close to the camera
        const k = top.s;
        ctx.strokeStyle = '#475569'; ctx.lineWidth = Math.max(2, 13 * k);
        ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(top.x, top.y); ctx.stroke();
        ctx.strokeStyle = 'rgba(148,163,184,0.55)'; ctx.lineWidth = Math.max(1, 5 * k);
        ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(top.x, top.y); ctx.stroke();
        const steps = 5;
        for (let i = 0; i < steps; i++) {
          const a = pjOut(_pc, fl.x, fl.y, fl.H * (i + 0.08) / steps), b = pjOut(_pd, fl.x, fl.y, fl.H * (i + 0.92) / steps);
          const dx = (i % 2 ? 1 : -1) * 8 * k, dy = 6 * k;
          ctx.strokeStyle = 'rgba(71,85,105,0.55)'; ctx.lineWidth = Math.max(1, 2 * k);
          ctx.beginPath(); ctx.moveTo(a.x - dx, a.y + dy); ctx.lineTo(b.x + dx, b.y - dy); ctx.moveTo(a.x + dx, a.y + dy); ctx.lineTo(b.x - dx, b.y - dy); ctx.stroke();
        }
        const hw = 82 * k, hh = 34 * k;
        ctx.fillStyle = '#0f172a'; ctx.fillRect(top.x - hw, top.y - hh, hw * 2, hh * 2);
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = Math.max(1, 3 * k); ctx.strokeRect(top.x - hw, top.y - hh, hw * 2, hh * 2);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.translate(top.x, top.y); ctx.scale(k, k);
        ctx.fillStyle = _floodGrad; ctx.fillRect(-420, -420, 840, 840);
        ctx.fillStyle = '#fffbea';
        ctx.beginPath();
        for (let i = 0; i < 12; i++) {
          const lx = -66 + (i % 6) * 23, ly = -18 + (i > 5 ? 1 : 0) * 20;
          ctx.rect(lx, ly, 15, 11);
        }
        ctx.fill();
        ctx.restore();
      }
    }

    function drawLightPoolsV16() {
      const HL = PITCH.halfLen, HW = PITCH.halfWid;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const wx = (i === 0 || i === 1 ? -1 : 1) * HL * 0.5;
        const wy = (i === 0 || i === 2) ? -HW * 0.5 : HW * 0.5;
        const c = pjOut(_pa, wx, wy, 0);
        if (!c.v || c.d < 90) continue;   // V18: skip light pools whose centre is too close to the camera
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.scale(c.s, 0.5 * c.s);
        ctx.fillStyle = _poolGrad;
        ctx.beginPath(); ctx.arc(0, 0, 920, 0, 7); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    function drawTrackV16() {
      const m = 205;
      const HL = PITCH.halfLen, HW = PITCH.halfWid;
      // track deck (V15: single fill colour subdivided 20x12; batched into one path, same cells)
      ctx.beginPath();
      subQuadPath(-HL - m, HL + m, -HW - m, HW + m, -3, 20, 12);
      ctx.fillStyle = '#19243a'; ctx.fill();
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.26)'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let oi = 0; oi < V16_TRACK_OFFS.length; oi++) {
        const off = V16_TRACK_OFFS[oi];
        const L = HL + off, Wd = HW + off;
        strokeLinePath(-L, -Wd, L, -Wd, -2, 28);
        strokeLinePath(-L, Wd, L, Wd, -2, 28);
        strokeLinePath(-L, -Wd, -L, Wd, -2, 18);
        strokeLinePath(L, -Wd, L, Wd, -2, 18);
      }
      ctx.stroke();
      ctx.restore();
    }

    function drawAdBoardsV16() {
      const W = _PJ.W;
      const ads = V16_ADS;
      const panels = ads.panels;
      // pass 1: panel faces, batched per colour; also sets rec._vis for the next passes
      const vis = _adVis;
      for (let ci = 0; ci < 3; ci++) {
        const list = ads.byColor[ci];
        const col = ads.colors[ci];
        let any = false;
        ctx.beginPath();
        for (let i = 0; i < list.length; i++) {
          const rec = list[i];
          const p0 = pjOut(_pa, rec.ax, rec.ay, 0), p1 = pjOut(_pb, rec.bx, rec.by, 0), p2 = pjOut(_pc, rec.bx, rec.by, 32), p3 = pjOut(_pd, rec.ax, rec.ay, 32);
          if (!p0.v || !p1.v || !p2.v || !p3.v || Math.max(p0.x, p1.x) < -80 || Math.min(p0.x, p1.x) > W + 80) { vis[rec.ix] = 0; continue; }
          vis[rec.ix] = 1;
          ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.closePath();
          any = true;
        }
        if (any) {
          ctx.fillStyle = col[0]; ctx.fill();
          ctx.strokeStyle = col[1]; ctx.lineWidth = 1.5; ctx.stroke();
        }
      }
      // pass 2: board tops
      ctx.beginPath();
      let anyT = false;
      for (let i = 0; i < panels.length; i++) {
        if (!vis[i]) continue;
        const rec = panels[i];
        const p3 = pjOut(_pa, rec.ax, rec.ay, 32), p2 = pjOut(_pb, rec.bx, rec.by, 32), p1t = pjOut(_pc, rec.bx, rec.by, 36), p0t = pjOut(_pd, rec.ax, rec.ay, 36);
        quadPath(p3, p2, p1t, p0t); anyT = true;
      }
      if (anyT) { ctx.fillStyle = '#0b1220'; ctx.fill(); }
      // pass 3: LED glyph rectangles
      ctx.beginPath();
      let anyG = false;
      for (let i = 0; i < panels.length; i++) {
        if (!vis[i]) continue;
        const rec = panels[i];
        for (let gi = 0; gi < 3; gi++) {
          const g = rec.g[gi];
          const g0 = pjOut(_pa, g[0], g[1], 11), g1 = pjOut(_pb, g[2], g[3], 11), g2 = pjOut(_pc, g[2], g[3], 21), g3 = pjOut(_pd, g[0], g[1], 21);
          quadPath(g0, g1, g2, g3);
        }
        anyG = true;
      }
      if (anyG) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill(); }
    }
    const _adVis = new Uint8Array(512);

    // precomputed goal frame line lists (per side)
    function buildGoalFrameData(sideSign) {
      const xGoal = sideSign * PITCH.halfLen;
      const xBack = sideSign * (PITCH.halfLen + PITCH.goalDepth);
      const yTop = -PITCH.goalHalfWid, yBot = PITCH.goalHalfWid, zH = PITCH.goalHeight;
      const net = [], back = [], posts = [];
      for (let i = 1; i < 12; i++) { const y = yTop + (yBot - yTop) * i / 12; net.push(xBack, y, 0, xBack, y, zH); }
      for (let j = 1; j < 5; j++) { const z = zH * j / 5; net.push(xBack, yTop, z, xBack, yBot, z); }
      for (const yy of [yTop, yBot]) {
        for (let i = 1; i <= 4; i++) { const xx = xGoal + (xBack - xGoal) * i / 5; net.push(xx, yy, 0, xx, yy, zH); }
        for (let j = 1; j < 5; j++) { const z = zH * j / 5; net.push(xGoal, yy, z, xBack, yy, z); }
      }
      for (let i = 1; i <= 4; i++) { const xx = xGoal + (xBack - xGoal) * i / 5; net.push(xx, yTop, zH, xx, yBot, zH); }
      back.push(xBack, yTop, 0, xBack, yTop, zH, xBack, yBot, 0, xBack, yBot, zH, xBack, yTop, zH, xBack, yBot, zH, xGoal, yTop, 0, xBack, yTop, 0, xGoal, yBot, 0, xBack, yBot, 0);
      posts.push(xGoal, yTop, 0, xGoal, yTop, zH, xGoal, yBot, 0, xGoal, yBot, zH, xGoal, yTop, zH, xGoal, yBot, zH);
      return { net: new Float32Array(net), back: new Float32Array(back), posts: new Float32Array(posts) };
    }
    const V16_GOAL_FRAMES = { '1': buildGoalFrameData(1), '-1': buildGoalFrameData(-1) };

    function drawGoalFrameV16(sideSign) {
      const xGoal = sideSign * PITCH.halfLen;
      const xBack = sideSign * (PITCH.halfLen + PITCH.goalDepth);
      const yTop = -PITCH.goalHalfWid, yBot = PITCH.goalHalfWid, zH = PITCH.goalHeight;

      // netting faces (same three quads as V15)
      fastQuad(pjOut(_pa, xGoal, yTop, zH), pjOut(_pb, xGoal, yBot, zH), pjOut(_pc, xBack, yBot, zH), pjOut(_pd, xBack, yTop, zH), 'rgba(226, 232, 240, 0.12)', 'rgba(248, 250, 252, 0.32)', 1.2);
      fastQuad(pjOut(_pa, xGoal, yTop, zH), pjOut(_pb, xBack, yTop, zH), pjOut(_pc, xBack, yTop, 0), pjOut(_pd, xGoal, yTop, 0), 'rgba(226, 232, 240, 0.10)', 'rgba(248, 250, 252, 0.32)', 1.2);
      fastQuad(pjOut(_pa, xGoal, yBot, zH), pjOut(_pb, xBack, yBot, zH), pjOut(_pc, xBack, yBot, 0), pjOut(_pd, xGoal, yBot, 0), 'rgba(226, 232, 240, 0.10)', 'rgba(248, 250, 252, 0.32)', 1.2);

      const gf = V16_GOAL_FRAMES[sideSign > 0 ? '1' : '-1'];
      // net mesh
      ctx.save();
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.20)'; ctx.lineWidth = 1;
      ctx.beginPath();
      const net = gf.net;
      for (let i = 0; i < net.length; i += 6) worldLinePath(net[i], net[i + 1], net[i + 2], net[i + 3], net[i + 4], net[i + 5]);
      ctx.stroke();
      // back frame
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.75)'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < gf.back.length; i += 6) worldLinePath(gf.back[i], gf.back[i + 1], gf.back[i + 2], gf.back[i + 3], gf.back[i + 4], gf.back[i + 5]);
      ctx.stroke();
      // posts & crossbar
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4.2;
      ctx.beginPath();
      for (let i = 0; i < gf.posts.length; i += 6) worldLinePath(gf.posts[i], gf.posts[i + 1], gf.posts[i + 2], gf.posts[i + 3], gf.posts[i + 4], gf.posts[i + 5]);
      ctx.stroke();
      ctx.restore();
    }

    function drawArena() {
      const W = _PJ.W, H = _PJ.H;
      const HL = PITCH.halfLen, HW = PITCH.halfWid;
      // Deep atmospheric backdrop (gradient cached per height)
      if (!_bgGrad || _bgGradH !== H) {
        _bgGrad = ctx.createLinearGradient(0, 0, 0, H);
        _bgGrad.addColorStop(0, '#050914');
        _bgGrad.addColorStop(0.55, '#0b1426');
        _bgGrad.addColorStop(1, '#070c17');
        _bgGradH = H;
      }
      ctx.fillStyle = _bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Outer stadium deck (V15: 20x14 cells, fill '#0c1322' + stroke '#182235' lw 1.5; batched path, same cells)
      ctx.beginPath();
      subQuadPath(-HL - 560, HL + 560, -HW - 560, HW + 560, -6, 20, 14);
      ctx.fillStyle = '#0c1322'; ctx.fill();
      ctx.strokeStyle = '#182235'; ctx.lineWidth = 1.5; ctx.stroke();

      drawTrackV16();
      drawStadiumV16();
      drawFloodlightsV16();

      // Turf pitch base (V15: 16x12 cells; batched path, same cells)
      ctx.beginPath();
      subQuadPath(-HL, HL, -HW, HW, 0, 16, 12);
      ctx.fillStyle = '#14532d'; ctx.fill();

      // Mowed turf stripes along X (V15: 2x12 cells per stripe; batched into one path)
      const stripeCount = 12;
      const stripeW = (HL * 2) / stripeCount;
      ctx.beginPath();
      let anyStripe = false;
      for (let i = 0; i < stripeCount; i++) {
        if (i % 2 === 0) continue;
        const x0 = -HL + i * stripeW;
        subQuadPath(x0, x0 + stripeW, -HW, HW, 0.15, 2, 12);
        anyStripe = true;
      }
      if (anyStripe) { ctx.fillStyle = 'rgba(22, 101, 52, 0.42)'; ctx.fill(); }

      // Scenery tufts: batched per colour (2 fills instead of ~1500 fillRects)
      for (const key in V16_SCENERY) {
        const list = V16_SCENERY[key];
        if (!list.length) continue;
        ctx.beginPath();
        let any = false;
        for (let i = 0; i < list.length; i++) {
          const c = list[i];
          const q = pjOut(_pa, c.x, c.y, c.z);
          if (!q.v || q.d < 60 || q.x < 0 || q.x > W || q.y < 0 || q.y > H) continue;
          const d = Math.max(1, c.size * q.s);
          ctx.rect(q.x, q.y, d, d * c.tall);
          any = true;
        }
        if (any) { ctx.fillStyle = list[0].color; ctx.fill(); }
      }

      drawLightPoolsV16();

      // Twin knee-slide marks on turf
      for (let i = 0; i < slideMarks.length; i++) {
        const mark = slideMarks[i];
        const mIso = pjOut(_pa, mark.x, mark.y, 0.35);
        if (!mIso.v) continue;
        const alpha = Math.max(0, Math.min(0.65, (mark.life / mark.maxLife) * 0.65));
        ctx.fillStyle = 'rgba(15, 23, 42, ' + alpha + ')';
        ctx.beginPath();
        ctx.ellipse(mIso.x, mIso.y, Math.max(2.5, 4.2 * mIso.s), Math.max(1.5, 2.2 * mIso.s), 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crisp pitch markings (all lines + arcs in one stroke path, spots in one fill path)
      ctx.save();
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.72)';
      ctx.lineWidth = 2.2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < V16_MARK_LINES.length; i++) {
        const l = V16_MARK_LINES[i];
        strokeLinePath(l[0], l[1], l[2], l[3], l[4], l[5]);
      }
      for (let i = 0; i < V16_MARK_ARCS.length; i++) {
        const a = V16_MARK_ARCS[i];
        arcPath(a[0], a[1], a[2], a[3], a[4], a[5], a[6]);
      }
      ctx.stroke();
      ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
      ctx.beginPath();
      for (let i = 0; i < V16_MARK_SPOTS.length; i++) {
        const sp = V16_MARK_SPOTS[i];
        const q = pjOut(_pa, sp[0], sp[1], sp[3]);
        if (!q.v) continue;
        ctx.ellipse(q.x, q.y, Math.max(1.4, sp[2] * q.s), Math.max(1, sp[2] * q.s * 0.5), 0, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.restore();

      // LED advertising boards around the pitch and the far goal
      drawAdBoardsV16();
      drawGoalFrameV16(1);
    }

