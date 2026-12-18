// isoSoccer V23 - Ball effects, radar and the per-frame 2D/UI render pass (renderFrame).

    function drawBallAndEffects() {
      // Ball trail
      for (let i = 0; i < ball.trail.length; i++) {
        const tp = ball.trail[i];
        const iso = worldToIso(tp.x, tp.y, tp.z + ball.radius * 0.6);
        if (!iso.visible) continue;
        const ratio = (i + 1) / ball.trail.length;
        const hasCurve = Math.abs(tp.spin || 0) > 45;
        ctx.fillStyle = hasCurve
          ? `rgba(250, 204, 21, ${ratio * 0.45})`
          : `rgba(56, 189, 248, ${ratio * 0.34})`;
        ctx.beginPath();
        ctx.arc(iso.x, iso.y, Math.max(2, ball.radius * iso.scaleFactor * ratio * (hasCurve ? 1.0 : 0.85)), 0, Math.PI * 2);
        ctx.fill();
      }

      // Ground shadow under ball
      const groundIso = worldToIso(ball.x, ball.y, 0.5);
      if (groundIso.visible) {
        const heightShrink = Math.max(0.45, 1 - ball.z / 240);
        ctx.fillStyle = 'rgba(2, 6, 23, 0.48)';
        ctx.beginPath();
        ctx.ellipse(
          groundIso.x,
          groundIso.y,
          Math.max(3, ball.radius * groundIso.scaleFactor * 1.15 * heightShrink),
          Math.max(2, ball.radius * groundIso.scaleFactor * 0.72 * heightShrink),
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      if (window.iso3DReady) return; // V8: WebGL ball draws the sphere with real depth
      // Airborne / ground ball sphere
      const ballIso = worldToIso(ball.x, ball.y, ball.z + ball.radius);
      if (ballIso.visible) {
        const liftScale = 1 + Math.min(0.45, ball.z / 260);
        const r = Math.max(3.5, ball.radius * ballIso.scaleFactor * liftScale);

        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(ballIso.x, ballIso.y, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = Math.max(1.2, r * 0.22);
        ctx.stroke();

        ctx.save(); ctx.clip();
        const roll = (ball.x + ball.y) / ball.radius;
        ctx.fillStyle = '#111827';
        for (let i = 0; i < 4; i++) {
          const a = roll + i * Math.PI / 2, d = i % 2 ? 0.78 : 0.25;
          ctx.beginPath(); ctx.arc(ballIso.x + Math.cos(a) * r * d, ballIso.y + Math.sin(a) * r * d, r * 0.24, 0, 7); ctx.fill();
        }
        const shade = ctx.createRadialGradient(ballIso.x - r * 0.4, ballIso.y - r * 0.4, r * 0.2, ballIso.x, ballIso.y, r);
        shade.addColorStop(0, 'rgba(255,255,255,0.25)'); shade.addColorStop(1, 'rgba(2,6,23,0.55)');
        ctx.fillStyle = shade; ctx.fillRect(ballIso.x - r, ballIso.y - r, r * 2, r * 2);
        ctx.restore();
      }

      // Particles
      for (const pt of particles) {
        const iso = worldToIso(pt.x, pt.y, pt.z);
        if (!iso.visible) continue;
        const alpha = Math.max(0, pt.life / pt.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(iso.x, iso.y, Math.max(1.8, 3.4 * iso.scaleFactor), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

    }

    // V16: the static radar frame is pre-rendered once, then blitted; only the moving dots are drawn per frame
    let _radarBase = null;
    function _buildRadarBase(w, h) {
      const cv = document.createElement('canvas');
      const sc = 2;
      cv.width = Math.round(w * sc); cv.height = Math.round(h * sc);
      const g = cv.getContext('2d');
      g.setTransform(sc, 0, 0, sc, 0, 0);
      g.fillStyle = 'rgba(9,15,28,0.78)'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,255,255,0.3)'; g.lineWidth = 1; g.strokeRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,255,255,0.24)';
      g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
      const sx = (w / 2) / PITCH.halfLen, sy = (h / 2) / PITCH.halfWid;
      g.beginPath();
      g.ellipse(w / 2, h / 2, PITCH.centerCircleRad * sx, PITCH.centerCircleRad * sy, 0, 0, Math.PI * 2);
      g.stroke();
      for (const side of [-1, 1]) {
        const boxX = w / 2 + side * (PITCH.halfLen - PITCH.boxDepth) * sx;
        const gx = w / 2 + side * (PITCH.halfLen - PITCH.goalAreaDepth) * sx;
        const edge = side < 0 ? 0 : w;
        g.strokeRect(Math.min(boxX, edge), h / 2 - PITCH.boxHalfWid * sy, Math.abs(edge - boxX), PITCH.boxHalfWid * 2 * sy);
        g.strokeRect(Math.min(gx, edge), h / 2 - PITCH.goalAreaHalfWid * sy, Math.abs(edge - gx), PITCH.goalAreaHalfWid * 2 * sy);
        g.fillStyle = 'rgba(148,163,184,0.35)';
        const goalX = side < 0 ? -4 : w;
        g.fillRect(goalX, h / 2 - PITCH.goalHalfWid * sy, 4, PITCH.goalHalfWid * 2 * sy);
      }
      return cv;
    }
    function drawRadar(g = ctx) {
      if (viewState.width < 640) return;
      const w = 166, h = w * PITCH.halfWid / PITCH.halfLen;
      const x = viewState.width - w - 14, y = viewState.height - h - 64;
      if (!_radarBase) _radarBase = _buildRadarBase(w, h);
      g.drawImage(_radarBase, x, y, w, h);
      const kx = (w / 2) / PITCH.halfLen, ky = (h / 2) / PITCH.halfWid;
      const ox = x + w / 2, oy = y + h / 2;
      for (let i = 0; i < players.length; i++) {
        const p = players[i];
        const crew = CREW_COLORS[p.team === 'home' ? gameState.homeColorIdx : gameState.awayColorIdx];
        const px = ox + p.x * kx, py = oy + p.y * ky;
        if (p === controlledPlayer) {
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(px, py, 5.3, 0, 7); g.fill();
          g.fillStyle = crew.primary; g.beginPath(); g.arc(px, py, 4.0, 0, 7); g.fill();
        } else if (p.role === 'gk') {
          g.fillStyle = crew.trim; g.beginPath(); g.arc(px, py, 3.4, 0, 7); g.fill();
          g.fillStyle = crew.primary; g.beginPath(); g.arc(px, py, 2.2, 0, 7); g.fill();
        } else {
          g.fillStyle = crew.primary; g.beginPath(); g.arc(px, py, 2.8, 0, 7); g.fill();
        }
      }
      if (referee) {
        const rx = ox + referee.x * kx, ry = oy + referee.y * ky;
        g.fillStyle = '#ffe234'; g.beginPath(); g.arc(rx, ry, 3.2, 0, 7); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(rx, ry, 1.4, 0, 7); g.fill();
      }
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ox + ball.x * kx, oy + ball.y * ky, 2.4, 0, 7); g.fill();
    }

    const HINTS_HAS = [['R', 'Through'], ['F', 'Run'], ['J', 'Roulette'], ['L', 'Feint'], ['K', 'Chop'], ['I', 'Flick']];
    const HINTS_NO = [['Z', 'Jockey'], ['C', 'Tackle'], ['V', 'Slide'], ['E', 'Press'], ['X', 'Switch']];
    let _vigGrad = null, _vigW = 0, _vigH = 0;

    function renderFrame() {
      const amp = gameState.shakeTime > 0 ? gameState.shakeIntensity * 2 : 0;
      if (!amp) gameState.shakeIntensity = 0;
      // NOTE: these two Math.random calls are kept exactly as in V15 so the random sequence is untouched.
      viewState.sx = (Math.random() - 0.5) * amp; viewState.sy = (Math.random() - 0.5) * amp;
      pjBasis();
      drawArena();

      const isoOn = !!window.iso3DReady;
      if (isoOn && window.isoDrawShadows) window.isoDrawShadows(ctx);

      if (isoOn) {
        drawBallAndEffects();
      } else {
        const renderables = [];
        for (const p of players) {
          const iso = worldToIso(p.x, p.y, 0);
          renderables.push({ kind: 'player', obj: p, depth: iso.depth });
        }
        if (referee) {
          const rIso = worldToIso(referee.x, referee.y, 0);
          renderables.push({ kind: 'player', obj: referee, depth: rIso.depth });
        }
        const bIso = worldToIso(ball.x, ball.y, ball.z);
        renderables.push({ kind: 'ball', obj: ball, depth: bIso.depth });

        renderables.sort((a, b) => b.depth - a.depth);

        for (const item of renderables) {
          if (item.kind === 'player') drawPlayer(item.obj);
          else drawBallAndEffects();
        }
      }
      drawGoalFrameV16(-1);

      if (isoOn && window.isoRenderPlayers) window.isoRenderPlayers();

      const ui = (isoOn && window.isoUI) ? window.isoUI : ctx;
      if (ui !== ctx) ui.clearRect(0, 0, viewState.width, viewState.height);
      // V18 BUG FIX (random line in the middle of the field): the V15 dashed "offside line" has been removed.
      // It was drawn across the whole pitch (on top of the players) for a moment whenever a pass was made near
      // the offside line, at random places in the middle of the field, and looked like a glitch line.
      // Offside is still judged the same way; the call still shows the referee HUD and the OFFSIDE! popup.
      for (const pop of floatingPopups) {
        const iso = worldToIsoInto(_isoScratchGame, pop.x, pop.y, pop.z + 34);
        ui.globalAlpha = Math.max(0, Math.min(1, pop.life / (pop.maxLife * 0.6)));
        ui.font = '900 15px Inter, sans-serif'; ui.textAlign = 'center';
        ui.fillStyle = pop.color; ui.fillText(pop.text, iso.x, iso.y);
      }
      ui.globalAlpha = 1;
      if (passCharge.active && controlledPlayer && ball.owner === controlledPlayer && (gameState.phase === 'playing' || gameState.phase === 'restart')) {
        const iso = worldToIsoInto(_isoScratchGame, controlledPlayer.x, controlledPlayer.y, 96);
        if (iso.visible) {
          const pw = 58, ph = 7, px = iso.x - pw / 2, py = iso.y - 24;
          const full = passCharge.power >= 0.995;
          ui.fillStyle = 'rgba(5,10,18,0.88)'; ui.fillRect(px - 2, py - 2, pw + 4, ph + 4);
          ui.fillStyle = full ? '#facc15' : (passCharge.through ? '#38bdf8' : '#22d3ee');
          ui.fillRect(px, py, pw * passCharge.power, ph);
          ui.strokeStyle = 'rgba(255,255,255,0.6)'; ui.lineWidth = 1; ui.strokeRect(px - 0.5, py - 0.5, pw + 1, ph + 1);
          ui.font = '700 12px "Barlow Condensed", sans-serif'; ui.textAlign = 'center'; ui.textBaseline = 'alphabetic';
          ui.fillStyle = '#f8fafc';
          ui.fillText(full ? (passCharge.through ? 'THROUGH MAX' : 'PASS MAX') : (passCharge.through ? 'THROUGH' : 'PASS'), iso.x, py - 6);
        }
      }
      const w = viewState.width, h = viewState.height;
      if (!_vigGrad || _vigW !== w || _vigH !== h) {
        _vigGrad = ui.createRadialGradient(w / 2, h * 0.55, h * 0.25, w / 2, h * 0.55, Math.max(w, h) * 0.75);
        _vigGrad.addColorStop(0, 'rgba(255,250,230,0.05)'); _vigGrad.addColorStop(1, 'rgba(1,4,12,0.62)');
        _vigW = w; _vigH = h;
      }
      ui.fillStyle = _vigGrad; ui.fillRect(0, 0, w, h);
      drawRadar(ui);
      // V18 BUG FIX (on-field stamina bars): every player on the pitch now has a stamina bar for the WHOLE match.
      //   controlled player: wide bar with a white frame + the stamina % above it
      //   all other players: compact bar
      // All bars use the same colour tiers as the top-left HUD (green >= 50, yellow 25-49, red < 25) and the
      // same 0-100 % scale. Drawn on the UI canvas (above the 3D players), after the vignette, so they stay crisp.
      if (gameState.phase === 'playing' || gameState.phase === 'countdown' || gameState.phase === 'restart' || gameState.phase === 'goal_celebration') {
        ui.save();
        for (let i = 0; i < players.length; i++) {
          const p = players[i];
          if (!p) continue;
          const top = worldToIsoInto(_isoScratchGame, p.x, p.y, 86);          // just above the head (players are ~80 units tall)
          if (!top.visible || top.scaleFactor >= 8.4) continue;
          const st01 = Math.max(0, Math.min(1, (p.stamina == null ? 100 : p.stamina) / 100));
          const tierCol = st01 >= 0.5 ? '#34d399' : (st01 >= 0.25 ? '#fbbf24' : '#fb7185');
          const sc = Math.max(0.85, Math.min(1.35, top.scaleFactor || 1));
          if (p === controlledPlayer) {
            const bw = Math.round(62 * sc), bh = Math.round(9 * sc);
            const bx = Math.round(top.x - bw / 2), by = Math.round(top.y - 8 * sc - bh);
            ui.fillStyle = 'rgba(2,6,18,0.88)'; ui.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
            ui.fillStyle = 'rgba(226,232,240,0.24)'; ui.fillRect(bx, by, bw, bh);
            ui.fillStyle = tierCol; ui.fillRect(bx, by, Math.max(2, Math.round(bw * st01)), bh);
            ui.strokeStyle = 'rgba(255,255,255,0.92)'; ui.lineWidth = 1.5; ui.strokeRect(bx - 1.5, by - 1.5, bw + 3, bh + 3);
            ui.font = '800 ' + Math.round(15 * sc) + 'px "Barlow Condensed", sans-serif';
            ui.textAlign = 'center'; ui.textBaseline = 'alphabetic';
            const txt = Math.round(st01 * 100) + '%';
            ui.lineWidth = 3.5; ui.strokeStyle = 'rgba(3,7,15,0.95)'; ui.strokeText(txt, top.x, by - 6);
            ui.fillStyle = tierCol; ui.fillText(txt, top.x, by - 6);
          } else {
            const bw = Math.round(34 * sc), bh = Math.round(5 * sc);
            const bx = Math.round(top.x - bw / 2), by = Math.round(top.y - 4 * sc - bh);
            ui.fillStyle = 'rgba(2,6,18,0.8)'; ui.fillRect(bx - 1.5, by - 1.5, bw + 3, bh + 3);
            ui.fillStyle = 'rgba(226,232,240,0.22)'; ui.fillRect(bx, by, bw, bh);
            ui.fillStyle = tierCol; ui.fillRect(bx, by, Math.max(2, Math.round(bw * st01)), bh);
          }
        }
        ui.restore();
      }
      if (gameState.phase === 'replay') {
        ui.fillStyle = '#05070c'; ui.fillRect(0, 0, w, h * 0.09); ui.fillRect(0, h * 0.91, w, h * 0.09);
        ui.font = '700 22px "Barlow Condensed", sans-serif'; ui.textAlign = 'left'; ui.fillStyle = '#fff';
        ui.fillText('Replay', 24, h * 0.95);
        ui.textAlign = 'right'; ui.font = '500 16px "Barlow Condensed", sans-serif';
        ui.fillText('Space or tap to skip', w - 24, h * 0.95);
      } else if (gameState.phase === 'playing' && controlledPlayer && w >= 640) {
        const has = ball.owner === controlledPlayer;
        const wait = has
          ? dribbleState.skillCooldown / 0.45
          : (controlledPlayer.tackleCooldown || 0) / 0.7;
        const hints = has ? HINTS_HAS : HINTS_NO;
        for (let i = 0; i < hints.length; i++) {
          const key = hints[i][0], name = hints[i][1];
          const x = 14 + i * 74, y = h - 62;
          ui.fillStyle = 'rgba(10,14,22,0.9)'; ui.fillRect(x, y, 68, 48);
          ui.fillStyle = has ? '#e2e8f0' : '#38bdf8';
          ui.fillRect(x, y + 45, 68 * (1 - Math.max(0, Math.min(1, wait))), 3);
          ui.textAlign = 'center'; ui.textBaseline = 'middle';
          ui.font = '700 18px "Barlow Condensed", sans-serif'; ui.fillStyle = '#f8fafc'; ui.fillText(key, x + 34, y + 16);
          ui.font = '500 13px "Barlow Condensed", sans-serif'; ui.fillStyle = '#cbd5e1'; ui.fillText(name, x + 34, y + 33);
        }
      }
    }

