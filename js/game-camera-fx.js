// isoSoccer V23 - Screen shake, banners, particles, popups, camera tracking and isometric projection.
    // =========================================================================
    // 5. EFFECTS, CAMERA & 3D-TO-ISOMETRIC PROJECTION
    // =========================================================================
    function triggerShake(intensity = 5, duration = 0.15) {
      gameState.shakeIntensity = Math.max(gameState.shakeIntensity, intensity);
      gameState.shakeTime = Math.max(gameState.shakeTime, duration);
    }

    function showBanner(title, sub, color = '#00e5ff', duration = 1.5) {
      gameState.bannerText = title;
      gameState.bannerSub = sub;
      gameState.bannerColor = color;
      gameState.bannerTimer = duration;
    }

    function spawnParticles(x, y, z, color, count, speedMax, life) {
      // V16: cap the active particle count on lower quality profiles. All random draws still run
      // in the same order as V15 so gameplay randomness is unchanged.
      const cap = gfxProfile().particleCap;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 25 + Math.random() * speedMax;
        const vz = 45 + Math.random() * 110;
        const lifeM = life * (0.7 + Math.random() * 0.45);
        if (particles.length >= cap) continue;
        particles.push({
          x,
          y,
          z,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          vz,
          color,
          life: lifeM,
          maxLife: life
        });
      }
    }

    function spawnPopup(x, y, z, text, color, life = 0.75) {
      floatingPopups = floatingPopups.filter(o => o.text !== text || Math.hypot(o.x - x, o.y - y) > 90);
      floatingPopups.push({ x, y, z, text, color, life, maxLife: life });
    }

    // Critically damped spring step (velocity-continuous, speed-limited) used by the V13 camera.
    function camSmoothDamp(cur, target, vel, smoothTime, maxSpeed, dt) {
      smoothTime = Math.max(0.0001, smoothTime);
      const omega = 2 / smoothTime;
      const x = omega * dt;
      const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
      const change = cur - target;
      const temp = (vel + omega * change) * dt;
      let v = (vel - omega * temp) * exp;
      let out = target + (change + temp) * exp;
      const step = out - cur;
      const maxStep = maxSpeed * dt;
      if (Math.abs(step) > maxStep) {
        out = cur + Math.sign(step) * maxStep;
        v = Math.sign(step) * maxSpeed;
      }
      return [out, v];
    }

    function updateCameraTracking(dt) {
      dt = Math.max(0.0001, Math.min(0.05, dt || 0.016));
      const mode = ZOOM_PRESETS[gameState.cameraZoom] ? gameState.cameraZoom : 'broadcast';
      const zoomCfg = ZOOM_PRESETS[mode];
      const vs = viewState;

      // 1) Smooth the focus point. A controlled-player switch (pass, auto-switch) becomes a fast pan, not a snap.
      const scorerObj = gameState.scorerPlayerId ? players.find(p => p.id === gameState.scorerPlayerId) : null;
      const isReplay = gameState.phase === 'replay';
      const isCeleb = gameState.phase === 'goal_celebration' && !!scorerObj;
      const bw = controlledPlayer ? zoomCfg.ballWeight : 0.70;
      let rawFocusX = ball.x * bw + (controlledPlayer ? controlledPlayer.x * (1 - bw) : 0);
      let rawFocusY = ball.y * (bw + 0.03) + (controlledPlayer ? controlledPlayer.y * (1 - bw - 0.03) : 0);
      if (isCeleb) { rawFocusX = scorerObj.x; rawFocusY = scorerObj.y * 0.9; }
      else if (isReplay) { rawFocusX = ball.x; rawFocusY = ball.y; }
      const ballSpeed = Math.hypot(ball.vx, ball.vy);
      // Lead the fast break slightly in the direction of the ball's travel.
      const leadX = (isCeleb || isReplay) ? 0 : Math.max(-130, Math.min(130, ball.vx * 0.10));
      const leadY = (isCeleb || isReplay) ? 0 : Math.max(-80, Math.min(80, ball.vy * 0.10));
      const trX = camSmoothDamp(vs.trackX, rawFocusX + leadX, vs.trackVX, zoomCfg.followTime, 1700, dt);
      vs.trackX = trX[0]; vs.trackVX = trX[1];
      const trY = camSmoothDamp(vs.trackY, rawFocusY + leadY, vs.trackVY, zoomCfg.followTime, 1500, dt);
      vs.trackY = trY[0]; vs.trackVY = trY[1];

      // 2) Base camera position behind the action. Motion offset is smoothed and small.
      const targetOffsetX = controlledPlayer ? Math.max(-1, Math.min(1, controlledPlayer.vx / 290)) * 18 : 0;
      const targetOffsetY = controlledPlayer ? Math.max(-1, Math.min(1, controlledPlayer.vy / 290)) * 12 : 0;
      const offLerp = 1 - Math.exp(-4.5 * dt);
      vs.motionOffsetX += (targetOffsetX - vs.motionOffsetX) * offLerp;
      vs.motionOffsetY += (targetOffsetY - vs.motionOffsetY) * offLerp;

      const baseBack = zoomCfg.backDist + 55;
      // 3) Hard camera bounds: always above the turf, inside the pitch / track, never behind the goal or stands.
      const camMinX = -PITCH.halfLen + 24;
      const camMaxX = PITCH.halfLen - 24;
      const camMinY = -PITCH.halfWid + 80;
      const camMaxY = PITCH.halfWid - 80;
      // V14 own-goal defence cam: in the last baseBack before the left goal the camera no longer pins to the goal
      // line and tilts top-down (which left the own goal behind the camera). It rises, swings over the action and
      // settles in front of the goal looking back at the goal mouth, so the ball, the players, the goal frame and
      // the goal area stay in view. The camera stays inside the pitch bounds the whole way.
      const edgeT = Math.max(0, Math.min(1, 1 - (vs.trackX - camMinX) / baseBack));
      const orbitT = edgeT;
      const orbitSwing = Math.pow(orbitT, 1.25); // 0 = behind the action, 1 = in front of the goal looking back
      const orbitActive = orbitT > 0.0001;
      if (!orbitActive) {
        vs.goalOrbitSide = 0;
      } else if (vs.goalOrbitSide === 0 || orbitT < 0.02 || orbitT > 0.985) {
        // Latch the swing side (toward the middle of the pitch) while the lateral offset is ~0, so it cannot flip mid-swing.
        vs.goalOrbitSide = vs.trackY >= 0 ? -1 : 1;
      }
      const orbitSide = vs.goalOrbitSide || (vs.trackY >= 0 ? -1 : 1);
      const orbitSin = Math.sin(Math.PI * orbitT);

      let desiredCamX = vs.trackX - baseBack + orbitSwing * baseBack * 2 + vs.motionOffsetX * 0.5;
      let desiredCamY = vs.trackY * 0.80 + orbitSide * baseBack * 0.42 * orbitSin + vs.motionOffsetY * 0.5;
      desiredCamX = Math.max(camMinX, Math.min(camMaxX, desiredCamX));
      desiredCamY = Math.max(camMinY, Math.min(camMaxY, desiredCamY));

      const speedLift = Math.min(18, ballSpeed * 0.012 + (ball.z / 180) * 10);
      const rawCamZ = (controlledPlayer ? zoomCfg.baseZ + 28 : 380) + speedLift + orbitSwing * 40 + orbitSin * 100 + (isReplay ? 40 : 0) + (isCeleb ? -14 : 0)
        + (vs.width < 640 ? 0 : Math.max(0, (900 - Math.min(vs.width, 1280)) * 0.08));
      const desiredCamZ = Math.max(205, Math.min(640, rawCamZ));

      const cx = camSmoothDamp(vs.camX, desiredCamX, vs.camVX, 0.13, 2800, dt);
      vs.camX = cx[0]; vs.camVX = cx[1];
      const cy = camSmoothDamp(vs.camY, desiredCamY, vs.camVY, 0.14, 2400, dt);
      vs.camY = cy[0]; vs.camVY = cy[1];
      const cz = camSmoothDamp(vs.camZ, desiredCamZ, vs.camVZ, 0.18, 420, dt);
      vs.camZ = Math.max(200, Math.min(640, cz[0])); vs.camVZ = cz[1];

      // 4) Look target: normally just ahead of the action and above ground level. In the own-goal zone it blends
      // toward the goal mouth so the goal frame stays framed while the ball stays on screen.
      let desiredLookX = vs.trackX + vs.motionOffsetX * 0.3;
      let desiredLookY = vs.trackY * 0.86 + vs.motionOffsetY * 0.3;
      if (orbitActive) {
        const lookBlend = 0.6 * orbitSwing;
        const centerW = 1 - Math.max(0, Math.min(1, (Math.abs(vs.trackY) - 450) / 600));
        const goalLineX = -(PITCH.halfLen + 8);
        const goalLineY = Math.max(-PITCH.goalHalfWid * 0.9, Math.min(PITCH.goalHalfWid * 0.9, vs.trackY * 0.45));
        desiredLookX = vs.trackX * (1 - lookBlend) + goalLineX * lookBlend;
        desiredLookY = (vs.trackY * 0.86) * (1 - lookBlend * centerW) + goalLineY * (lookBlend * centerW);
      }
      desiredLookX = Math.max(-PITCH.halfLen - 10, Math.min(PITCH.halfLen + 10, desiredLookX));
      desiredLookY = Math.max(-PITCH.halfWid * 0.85, Math.min(PITCH.halfWid * 0.85, desiredLookY));
      // Outside the own-goal zone keep the classic forward look (camera behind the action). Inside it the orbit
      // deliberately looks back at the goal, so the "look ahead" clamp is not applied.
      const minLookAhead = 44;
      if (!orbitActive && desiredLookX < vs.camX + minLookAhead) desiredLookX = vs.camX + minLookAhead;
      const lx = camSmoothDamp(vs.lookX, desiredLookX, vs.lookVX, 0.12, 2400, dt);
      vs.lookX = lx[0]; vs.lookVX = lx[1];
      const ly = camSmoothDamp(vs.lookY, desiredLookY, vs.lookVY, 0.12, 2000, dt);
      vs.lookY = ly[0]; vs.lookVY = ly[1];
      vs.lookZ = 14;
      // Safety: the camera must always be above the look target. Outside the orbit it must also stay in front.
      if (vs.camZ < vs.lookZ + 150) vs.camZ = vs.lookZ + 150;
      if (!orbitActive && vs.lookX < vs.camX + 30) vs.lookX = vs.camX + 30;
      // Generic anti-degeneracy guard: never let the look target sit (almost) on top of the camera.
      const lookDx = vs.lookX - vs.camX, lookDy = vs.lookY - vs.camY, lookHD = Math.hypot(lookDx, lookDy);
      if (lookHD < 60) {
        const ux = lookHD > 0.001 ? lookDx / lookHD : 1, uy = lookHD > 0.001 ? lookDy / lookHD : 0;
        vs.lookX = vs.camX + ux * 60; vs.lookY = vs.camY + uy * 60;
      }

      // 5) Smooth focal length so a camera-mode switch zooms instead of popping.
      const desiredFocal = Math.min(vs.width, vs.height) * 0.88 * zoomCfg.focalMult * (vs.width < 640 ? 1.22 : 1);
      const fRes = camSmoothDamp(vs.focalLength, desiredFocal, vs.focalV, 0.14, 1500, dt);
      vs.focalLength = fRes[0]; vs.focalV = fRes[1];
      vs.cameraMode = mode;
    }

    function worldToIso(wx, wy, wz = 0) {
      const shakeX = viewState.sx || 0, shakeY = viewState.sy || 0;

      const fx = viewState.lookX - viewState.camX;
      const fy = viewState.lookY - viewState.camY;
      const fz = viewState.lookZ - viewState.camZ;
      const fLen = Math.hypot(fx, fy, fz) || 1;
      const fwdX = fx / fLen;
      const fwdY = fy / fLen;
      const fwdZ = fz / fLen;

      let rightX = -fwdY;
      let rightY = fwdX;
      const rLen = Math.hypot(rightX, rightY) || 1;
      rightX /= rLen;
      rightY /= rLen;

      const upX = -(rightY * fwdZ - 0 * fwdY);
      const upY = -(0 * fwdX - rightX * fwdZ);
      const upZ = -(rightX * fwdY - rightY * fwdX);

      const dx = wx - viewState.camX;
      const dy = wy - viewState.camY;
      const dz = wz - viewState.camZ;

      const camSpaceX = dx * rightX + dy * rightY;
      const camSpaceY = dx * upX + dy * upY + dz * upZ;
      const rawCamZ = dx * fwdX + dy * fwdY + dz * fwdZ;
      const camSpaceZ = Math.max(1.5, rawCamZ);

      const scaleFactor = Math.min(8.5, viewState.focalLength / camSpaceZ);
      return {
        x: viewState.width * 0.5 + camSpaceX * scaleFactor + shakeX,
        y: viewState.height * 0.52 - camSpaceY * scaleFactor + shakeY,
        scaleFactor,
        depth: camSpaceZ,
        visible: rawCamZ > 1.0
      };
    }

    // V23: allocation-free version of worldToIso for the per-frame render path. It reads the camera basis that
    // pjBasis() already computed for this frame (same math, same visible/scale rules, no object allocation).
    const _isoScratchGame = { x: 0, y: 0, scaleFactor: 0, depth: 0, visible: false };
    function worldToIsoInto(out, wx, wy, wz = 0) {
      const P = _PJ;
      const dx = wx - P.cx, dy = wy - P.cy, dz = wz - P.cz;
      const rawZ = dx * P.fx + dy * P.fy + dz * P.fz;
      const cz = rawZ > 1.5 ? rawZ : 1.5;
      const scale = Math.min(8.5, P.focal / cz);
      out.x = P.hw + (dx * P.rx + dy * P.ry) * scale + P.sx;
      out.y = P.hy - (dx * P.ux + dy * P.uy + dz * P.uz) * scale + P.sy;
      out.scaleFactor = scale;
      out.depth = cz;
      out.visible = rawZ > 1.0;
      return out;
    }

