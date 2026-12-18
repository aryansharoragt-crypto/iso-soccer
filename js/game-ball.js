// isoSoccer V23 - Ball physics, body contact, goalkeeper saves, trail, goal celebration, match end.
    // V22: outfield body blocks and aerial headers on free balls (keeps low passes flowing to the receiver).
    function v22BallBodyContact() {
      const speed = Math.hypot(ball.vx, ball.vy);
      const canPickup = ball.pickupCooldown <= 0 && ball.z < 36;
      for (const p of players) {
        if (!p || p.role === 'gk' || p.onPitch === false) continue;
        if (p.slideTimer > 0 || (p.stumbleTimer || 0) > 0) continue;
        if (ball.restartNoTouchPlayerId === p.id) continue;
        const dx = ball.x - p.x, dy = ball.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 27) continue;

        // Header / chest-height aerial contact
        if (!canPickup && ball.z >= 44 && ball.z <= 94 && dist < 25 && speed > 160 && (p.ballHeaderCd || 0) <= 0) {
          p.ballHeaderCd = 0.40;
          const teamDir = p.team === 'home' ? 1 : -1;
          const enemyGoalX = teamDir * PITCH.halfLen;
          const distGoal = Math.hypot(enemyGoalX - ball.x, ball.y);
          let tx, ty;
          if (distGoal < 920 && p.team !== ball.lastTouchTeam) {
            tx = enemyGoalX;
            ty = (Math.random() - 0.5) * PITCH.goalHalfWid * 1.1;
          } else {
            let best = null, bestScore = -Infinity;
            for (const tm of players) {
              if (!tm || tm === p || tm.team !== p.team || tm.role === 'gk' || tm.onPitch === false) continue;
              const d = Math.hypot(tm.x - ball.x, tm.y - ball.y);
              if (d < 55 || d > 700) continue;
              const adv = (tm.x - ball.x) * teamDir;
              let near = 999;
              for (const op of players) {
                if (!op || op.team === p.team || op.role === 'gk' || op.onPitch === false) continue;
                near = Math.min(near, Math.hypot(op.x - tm.x, op.y - tm.y));
              }
              const sc = adv * 0.55 + Math.min(120, near) * 0.85 - d * 0.10;
              if (sc > bestScore) { bestScore = sc; best = tm; }
            }
            if (best) { tx = best.x + best.vx * 0.22; ty = best.y + best.vy * 0.22; }
            else { tx = ball.x + teamDir * 380; ty = ball.y + (Math.random() - 0.5) * 220; }
          }
          tx = Math.max(-PITCH.halfLen + 18, Math.min(PITCH.halfLen - 18, tx));
          ty = Math.max(-PITCH.halfWid + 18, Math.min(PITCH.halfWid - 18, ty));
          const hx = tx - ball.x, hy = ty - ball.y;
          const hl = Math.hypot(hx, hy) || 1;
          const physical = teamStatValue(p.team, 'physical');
          const power = Math.max(230, Math.min(470, 250 + Math.min(170, speed * 0.34) + (physical - 80) * 1.6));
          ball.vx = (hx / hl) * power;
          ball.vy = (hy / hl) * power;
          ball.vz = 34 + Math.min(34, power * 0.055);
          ball.spin = 0;
          ball.pickupCooldown = Math.max(ball.pickupCooldown, 0.20);
          ball.lastTouchTeam = p.team;
          ball.lastTouchPlayerId = p.id;
          lastPassInfo = null;
          notifyTouch(p);
          resolveOffsideOnTouch(p);
          p.kickMaxTimer = 0.24; p.kickTimer = 0.24; p.kickPower = 0.65;
          spawnPopup(ball.x, ball.y, Math.min(96, ball.z + 18), 'HEADER', '#f8fafc', 0.55);
          sfx.playKick(0.5);
          return;
        }

        // Low/mid fast-ball deflection: blocks bounce off at an angle instead of passing through.
        if (!canPickup && ball.z < 80 && dist < 21 && speed > 320 && (p.deflectCd || 0) <= 0
            && (p.team !== ball.lastTouchTeam || ball.z >= 36)) {
          p.deflectCd = 0.32;
          const nx = dist > 0.01 ? dx / dist : (p.facingX || 1);
          const ny = dist > 0.01 ? dy / dist : (p.facingY || 0);
          const vn = ball.vx * nx + ball.vy * ny;
          const rest = 0.50;
          if (vn < 0) {
            ball.vx -= (1 + rest) * vn * nx;
            ball.vy -= (1 + rest) * vn * ny;
          }
          const ang = (Math.random() - 0.5) * 0.36;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const rx = ball.vx * ca - ball.vy * sa;
          const ry = ball.vx * sa + ball.vy * ca;
          ball.vx = rx * 0.70 + p.vx * 0.42;
          ball.vy = ry * 0.70 + p.vy * 0.42;
          ball.vz = Math.max((ball.vz || 0) * 0.35, 26 + Math.random() * 34);
          ball.z = Math.max(ball.z, 10);
          ball.spin += (ball.vx * (-ny) + ball.vy * nx) * 0.09;
          ball.pickupCooldown = Math.max(ball.pickupCooldown, 0.14);
          ball.lastTouchTeam = p.team;
          ball.lastTouchPlayerId = p.id;
          lastPassInfo = null;
          notifyTouch(p);
          resolveOffsideOnTouch(p);
          p.kickMaxTimer = 0.2; p.kickTimer = 0.2; p.kickPower = 0.45;
          spawnPopup(ball.x, ball.y, Math.max(48, ball.z + 26), 'BLOCKED!', '#fbbf24', 0.55);
          sfx.playBounce(0.55);
          return;
        }
      }
    }

    // V22: keeper save/parry with physical deflection, controlled rebound direction, hold or tip behind.
    function v22GoalkeeperSave(p, pDiff, isHard, ballSpd) {
      const nearPost = (Math.sign(ball.y || 1) === Math.sign(p.y || 1)) && Math.abs(p.y) > 24;
      const saveChance = Math.min(0.97, pDiff.gkSaveChance + (nearPost ? 0.05 : 0));
      if (Math.random() > saveChance) return false;
      p.gkReactTimer = 0;
      gameState.stats[p.team].saves++;
      notifyTouch(p);
      resolveOffsideOnTouch(p);
      const ownGoalX = p.team === 'home' ? -PITCH.halfLen : PITCH.halfLen;
      const fwd = p.team === 'home' ? 1 : -1;
      const relY = Math.abs(ball.y - p.y);
      const central = relY < Math.max(34, pDiff.gkReach * 0.5);
      const canCatch = ballSpd < 540 && central && Math.random() < Math.min(0.70, 0.34 + (pDiff.gkSaveChance - 0.72) * 0.55);
      if (canCatch) {
        ball.owner = p;
        ball.z = 0; ball.vz = 0; ball.vx = 0; ball.vy = 0; ball.spin = 0;
        ball.lastTouchTeam = p.team; ball.lastTouchPlayerId = p.id;
        ball.pickupCooldown = 0.18;
        p.diveTimer = 0; p.diveDirY = 0; p.gkHoldTimer = 0; p.gkReactTimer = 0;
        p.gkRecoverTimer = 0.2;
        lastPassInfo = null;
        resolvePassOnPickup(p);
        spawnPopup(p.x, p.y, 46, 'SAVED & HELD', '#38bdf8', 0.7);
        sfx.playKick(0.6);
        return true;
      }
      spawnPopup(p.x, p.y, 44, 'GREAT SAVE!', '#38bdf8', 0.75);
      let nx = ball.x - p.x, ny = ball.y - p.y;
      const nl = Math.hypot(nx, ny) || 1;
      nx /= nl; ny /= nl;
      const vn = ball.vx * nx + ball.vy * ny;
      let rx = ball.vx - 2 * vn * nx;
      let ry = ball.vy - 2 * vn * ny;
      const rl = Math.hypot(rx, ry) || 1;
      rx /= rl; ry /= rl;
      const sideSign = ball.y >= 0 ? 1 : -1;
      const goalDist = Math.hypot(ball.x - ownGoalX, ball.y);
      const tipBehind = (ballSpd > 400 && Math.abs(ball.y) > PITCH.goalHalfWid * 0.5 && Math.random() < 0.26)
        || (goalDist < 250 && Math.random() < 0.2)
        || (Math.random() < 0.08);
      let outX, outY, outSpeed, outVz;
      if (tipBehind) {
        const tipY = sideSign * (PITCH.goalHalfWid + 150 + Math.random() * 110);
        const tipX = ownGoalX + (p.team === 'home' ? -40 : 40);
        const tdx = tipX - ball.x, tdy = tipY - ball.y;
        const tLen = Math.hypot(tdx, tdy) || 1;
        outX = tdx / tLen; outY = tdy / tLen;
        outSpeed = Math.max(390, Math.min(500, 430 + (Math.random() - 0.5) * 60));
        outVz = 88 + Math.random() * 26;
      } else {
        // Open-space / teammate parry blended with the physical rebound off the keeper's body.
        let tx = ball.x + fwd * 430;
        let ty = ball.y + (sideSign * PITCH.halfWid * 0.4 - ball.y) * 0.35 + (Math.random() - 0.5) * 130;
        let bestMate = null, bestD = 620;
        for (const q of players) {
          if (!q || q.team !== p.team || q.role === 'gk' || q === p || q.onPitch === false) continue;
          const d = Math.hypot(q.x - ball.x, q.y - ball.y);
          if (d < bestD) { bestD = d; bestMate = q; }
        }
        if (bestMate && Math.random() < 0.35) { tx = bestMate.x + bestMate.vx * 0.2; ty = bestMate.y + bestMate.vy * 0.2; }
        const tdx = tx - ball.x, tdy = ty - ball.y;
        const tLen = Math.hypot(tdx, tdy) || 1;
        const ox = rx * 0.35 + (tdx / tLen) * 0.65;
        const oy = ry * 0.35 + (tdy / tLen) * 0.65;
        const ol = Math.hypot(ox, oy) || 1;
        outX = ox / ol; outY = oy / ol;
        outSpeed = Math.max(240, Math.min(450, ballSpd * (0.42 + Math.random() * 0.16)));
        outVz = 68 + outSpeed * 0.16;
      }
      ball.owner = null;
      ball.lastTouchTeam = p.team;
      ball.lastTouchPlayerId = p.id;
      ball.pickupCooldown = 0.22;
      ball.vx = outX * outSpeed;
      ball.vy = outY * outSpeed;
      ball.vz = outVz;
      ball.z = Math.max(ball.z, 8);
      ball.spin = (ball.vx * (-outY) + ball.vy * outX) * 0.07 + (Math.random() - 0.5) * 26;
      p.diveTimer = isHard ? 0.72 : 0.8;
      p.diveDirY = ball.y >= p.y ? 1 : -1;
      p.gkHoldTimer = 0;
      p.gkRecoverTimer = 0.42;
      lastPassInfo = null;
      sfx.playKick(0.65);
      return true;
    }

    function updateBallPhysics(dt) {
      if (ball.pickupCooldown > 0) {
        ball.pickupCooldown = Math.max(0, ball.pickupCooldown - dt);
      }
      if (lastPassInfo && !lastPassInfo.resolved) {
        lastPassInfo.time += dt;
        if (lastPassInfo.time > 5) lastPassInfo = null;
      }

      if (ball.owner) {
        ball.flickLanding = false;
        const owner = ball.owner;
        const ownerMeta = getMotionMeta(owner);
        const speed = Math.hypot(owner.vx, owner.vy);
        const speed01 = Math.min(1, speed / 292);
        let fx = Math.hypot(owner.facingX, owner.facingY) > 0.05 ? owner.facingX : (owner.team === 'home' ? 1 : -1);
        let fy = Math.hypot(owner.facingX, owner.facingY) > 0.05 ? owner.facingY : 0;
        const fl = Math.hypot(fx, fy) || 1;
        fx /= fl; fy /= fl;
        const perpX = -fy;
        const perpY = fx;

        // Stride touches: ball stays a short distance in front and weaves with the running stride.
        dribbleState.touchPhase += dt * (6.2 + speed * 0.05);
        const weaveAmt = Math.sin(dribbleState.touchPhase) * (2.0 + speed01 * 5.2) * ((owner.shield || owner.shielding) ? 0.45 : 1);
        const knockAhead = 9.5 + speed01 * 15.5;

        let skillOffsetF = 0;
        let skillOffsetR = 0;
        let skillZ = 0;
        if (owner.skillTimer > 0) {
          const p = 1 - Math.min(1, owner.skillTimer / (owner.skillDur || 0.34));
          if (owner.skillType === 'roulette') {
            const ang = p * Math.PI * 2;
            skillOffsetF = Math.cos(ang) * 9;
            skillOffsetR = Math.sin(ang) * 9;
          } else if (owner.skillType === 'feint_cut') {
            skillOffsetR = Math.sin(p * Math.PI) * 11;
          } else if (owner.skillType === 'chop_drag') {
            skillOffsetR = -Math.sin(p * Math.PI) * 11;
          }
        }

        // Real first touch: heavy passes / pressure / fatigue push the ball further off the foot.
        let ftF = 0;
        let ftDirX = 0, ftDirY = 0;
        let ftSide = 0;
        let ftHop = 0;
        if ((owner.firstTouchTimer || 0) > 0) {
          owner.firstTouchTimer = Math.max(0, owner.firstTouchTimer - dt);
          const dur = Math.max(0.01, owner.firstTouchDur || 0.2);
          const ft = Math.min(1, owner.firstTouchTimer / dur);
          const tp = owner.firstTouchPower || 0.35;
          ftF = tp * (8 + 22 * ft);
          ftSide = (owner.firstTouchSide || 0) * tp * 12 * ft;
          ftHop = Math.max(0, owner.firstTouchZ || 0) * ft * 0.25;
          ftDirX = owner.firstTouchDirX || 0;
          ftDirY = owner.firstTouchDirY || 0;
        }

        // FC 26 effort touch: a sharp turn at speed knocks the ball out to the new side.
        if ((owner.effortCd || 0) <= 0 && !owner.shield && speed > 165 && Math.abs(ownerMeta.turnInertia) > 0.42 && gameState.phase === 'playing') {
          owner.effortCd = 0.34;
          owner.effortTouchPower = 0.5 + speed01 * 0.5;
          owner.effortTouchTimer = 0.22;
        }
        let effortF = 0;
        if ((owner.effortTouchTimer || 0) > 0) {
          owner.effortTouchTimer = Math.max(0, owner.effortTouchTimer - dt);
          effortF = (owner.effortTouchPower || 0) * Math.sin(Math.PI * Math.min(1, owner.effortTouchTimer / 0.22)) * 13;
        }
        let rollF = 0;
        if ((owner.firstTouchRoll || 0) > 0.05) {
          owner.firstTouchRoll *= Math.pow(0.22, dt);
          rollF = owner.firstTouchRoll;
        } else if (owner.firstTouchRoll) {
          owner.firstTouchRoll = 0;
        }

        // Shielding keeps the ball on the safe side, away from the nearest pressing opponent.
        let shieldShiftX = 0, shieldShiftY = 0;
        if (owner.shield || owner.shielding) {
          let nd = Infinity, near = null;
          for (const o of players) {
            if (!o || o === owner || o.team === owner.team || o.role === 'gk' || o.onPitch === false) continue;
            const d = Math.hypot(o.x - owner.x, o.y - owner.y);
            if (d < nd) { nd = d; near = o; }
          }
          if (near) {
            const ax = owner.x - near.x, ay = owner.y - near.y;
            const al = Math.hypot(ax, ay) || 1;
            const w = owner.shield ? 9 : 6;
            shieldShiftX = (ax / al) * w;
            shieldShiftY = (ay / al) * w;
          }
        }

        const prevX = ball.x;
        const prevY = ball.y;

        const ahead = knockAhead + skillOffsetF + effortF + rollF;
        const ftApplyX = ftF > 0 ? ((ftDirX || ftDirY) ? ftDirX * ftF : fx * ftF) : 0;
        const ftApplyY = ftF > 0 ? ((ftDirX || ftDirY) ? ftDirY * ftF : fy * ftF) : 0;
        const targetX = owner.x + fx * ahead + perpX * (weaveAmt + skillOffsetR + ftSide) + ftApplyX + shieldShiftX;
        const targetY = owner.y + fy * ahead + perpY * (weaveAmt + skillOffsetR + ftSide) + ftApplyY + shieldShiftY;
        const targetZ = Math.max(0, skillZ + ftHop);

        // Soft spring trailing instead of a glue snap: the ball is never teleported to the feet.
        const follow = 1 - Math.exp(-(17 + speed01 * 9) * dt);
        let mx = (targetX - ball.x) * follow;
        let my = (targetY - ball.y) * follow;
        const maxStep = (280 + speed) * dt;
        const ml = Math.hypot(mx, my);
        if (ml > maxStep && ml > 0.001) { mx = (mx / ml) * maxStep; my = (my / ml) * maxStep; }
        ball.x += mx;
        ball.y += my;
        ball.z += (targetZ - ball.z) * (1 - Math.exp(-16 * dt));
        if (ball.z < 0.4) ball.z = 0;
        ball.vz = 0;
        ball.spin *= Math.pow(0.05, dt);
        ball.vx = dt > 0 ? (ball.x - prevX) / dt : 0;
        ball.vy = dt > 0 ? (ball.y - prevY) / dt : 0;
        ball.lastTouchTeam = owner.team;
        ball.lastTouchPlayerId = owner.id;

        if (gameState.phase === 'playing' && Math.abs(ball.x) > PITCH.halfLen + 4 && Math.abs(ball.y) < PITCH.goalHalfWid - 2) {
          const team = ball.x > 0 ? 'home' : 'away';
          gameState.score[team]++;
          handleGoalScored(team);
        }
        recordBallTrail();
        return;
      }

      const subSteps = 4;
      const subDt = dt / subSteps;

      for (let s = 0; s < subSteps; s++) {
        const speed2D = Math.hypot(ball.vx, ball.vy);
        if (Math.abs(ball.spin) > 0.25 && speed2D > 25) {
          const perpX = -ball.vy / speed2D;
          const perpY = ball.vx / speed2D;
          // Side spin curves the ball in the air, and bites harder on the grass.
          const magnusAccel = ball.spin * (ball.z > 1 ? 0.42 : 0.88);
          ball.vx += perpX * magnusAccel * subDt;
          ball.vy += perpY * magnusAccel * subDt;
          ball.spin *= Math.pow(ball.z > 1 ? 0.72 : 0.86, subDt);
        } else {
          ball.spin *= Math.pow(0.2, subDt);
        }

        // Air drag vs grass rolling drag (longer, more natural roll than V21).
        const drag = Math.pow(ball.z > 1 ? V22_PHYS.airDragPerSec : V22_PHYS.groundDragPerSec, subDt);
        ball.vx *= drag;
        ball.vy *= drag;
        if (ball.z <= 1) {
          // Dry-grass rolling resistance brings the ball to a proper stop.
          const rs = Math.hypot(ball.vx, ball.vy);
          if (rs > 0) {
            const ns = Math.max(0, rs - V22_PHYS.groundRollResist * subDt);
            if (ns < 1) { ball.vx = 0; ball.vy = 0; }
            else { ball.vx *= ns / rs; ball.vy *= ns / rs; }
          }
        }

        ball.x += ball.vx * subDt;
        ball.y += ball.vy * subDt;

        if (ball.z > 0 || ball.vz > 0) {
          ball.vz -= V22_PHYS.gravity * subDt;
          ball.z += ball.vz * subDt;
          if (ball.z <= 0) {
            ball.z = 0;
            if (ball.vz < -42) {
              const impact = Math.abs(ball.vz);
              const rest = V22_PHYS.bounceRestitution - Math.min(0.10, impact / 2600);
              ball.vz = impact * rest;
              // V12: a rainbow flick lands soft and skippy so it stays playable to chase.
              const keepX = ball.flickLanding ? 0.30 : V22_PHYS.bounceKeep;
              ball.flickLanding = false;
              ball.vx *= keepX;
              ball.vy *= keepX;
              // Side spin kicks the ball off at an angle on the bounce.
              if (Math.abs(ball.spin) > 25) {
                const bs = Math.hypot(ball.vx, ball.vy);
                if (bs > 15) {
                  const bx = -ball.vy / bs, by = ball.vx / bs;
                  const kick = Math.max(-55, Math.min(55, ball.spin * 0.15));
                  ball.vx += bx * kick;
                  ball.vy += by * kick;
                }
                ball.spin *= 0.72;
              }
              sfx.playBounce(Math.min(1, impact / 240));
              if (impact > 105) {
                spawnParticles(ball.x, ball.y, 1, '#d1fae5', 2, 35, 0.2);
              }
            } else {
              ball.vz = 0;
            }
          }
        }

        // Goal mouth detection
        const inGoalY = Math.abs(ball.y) < PITCH.goalHalfWid - 2;
        // V14: the whole ball must be under the crossbar to enter the net (a ball over the bar bounces off the frame).
        const underCrossbar = ball.z < PITCH.goalHeight - ball.radius;
        const canEnterGoal = inGoalY && underCrossbar;

        if (gameState.phase === 'goal_celebration' && Math.abs(ball.x) > PITCH.halfLen && Math.abs(ball.y) < PITCH.goalHalfWid) {
          // V8: stop the ball clearly inside the net, not at the back edge
          const maxGoalX = PITCH.halfLen + PITCH.goalDepth - ball.radius - 10;
          const minGoalX = -PITCH.halfLen - PITCH.goalDepth + ball.radius + 10;
          const maxGoalY = PITCH.goalHalfWid - ball.radius - 4;
          const minGoalY = -PITCH.goalHalfWid + ball.radius + 4;
          const maxGoalZ = PITCH.goalHeight - ball.radius - 2;

          if (ball.x > maxGoalX) {
            ball.x = maxGoalX;
            ball.vx *= -0.05;
            ball.vy *= 0.2;
            ball.vz *= 0.1;
          } else if (ball.x < minGoalX) {
            ball.x = minGoalX;
            ball.vx *= -0.05;
            ball.vy *= 0.2;
            ball.vz *= 0.1;
          }

          if (ball.y > maxGoalY) {
            ball.y = maxGoalY;
            ball.vy *= -0.05;
            ball.vx *= 0.2;
            ball.vz *= 0.1;
          } else if (ball.y < minGoalY) {
            ball.y = minGoalY;
            ball.vy *= -0.05;
            ball.vx *= 0.2;
            ball.vz *= 0.1;
          }

          if (ball.z > maxGoalZ) {
            ball.z = maxGoalZ;
            ball.vz = Math.min(0, ball.vz * -0.1);
            ball.vx *= 0.2;
            ball.vy *= 0.2;
          }
        }

        // V22: crossbar collision (ball can clip the bar and rebound with spin).
        if (gameState.phase !== 'goal_celebration') {
          for (const gx of [-PITCH.halfLen, PITCH.halfLen]) {
            if (Math.abs(ball.y) <= PITCH.goalHalfWid && Math.abs(ball.x - gx) < ball.radius + PITCH.postRadius + 16) {
              const dx = ball.x - gx;
              const dz = ball.z - PITCH.goalHeight;
              const d = Math.hypot(dx, dz);
              const minD = ball.radius + PITCH.postRadius;
              if (d < minD && d > 0.001) {
                const nx = dx / d, nz = dz / d;
                ball.x = gx + nx * minD;
                ball.z = PITCH.goalHeight + nz * minD;
                const vn = ball.vx * nx + (ball.vz || 0) * nz;
                if (vn < 0) {
                  ball.vx -= 1.60 * vn * nx;
                  ball.vz = (ball.vz || 0) - 1.60 * vn * nz;
                  ball.vx *= 0.93; ball.vy *= 0.94; ball.spin *= 0.8;
                  sfx.playBounce(0.7);
                  if (Math.abs(vn) > 150) {
                    spawnPopup(ball.x, ball.y, PITCH.goalHeight + 16, 'CROSSBAR!', '#f8fafc', 0.65);
                    triggerShake(3.2, 0.12);
                  }
                }
              }
            }
          }
        }

        // Goal posts collision (newer, livelier post rebound)
        const posts = [
          { x: -PITCH.halfLen, y: -PITCH.goalHalfWid },
          { x: -PITCH.halfLen, y: PITCH.goalHalfWid },
          { x: PITCH.halfLen, y: -PITCH.goalHalfWid },
          { x: PITCH.halfLen, y: PITCH.goalHalfWid }
        ];
        if (ball.z < PITCH.goalHeight + ball.radius) {
          for (const post of posts) {
            const dx = ball.x - post.x;
            const dy = ball.y - post.y;
            const dist = Math.hypot(dx, dy);
            const minDist = ball.radius + PITCH.postRadius;
            if (dist < minDist && dist > 0.001) {
              const nx = dx / dist;
              const ny = dy / dist;
              ball.x = post.x + nx * minDist;
              ball.y = post.y + ny * minDist;
              const vn = ball.vx * nx + ball.vy * ny;
              if (vn < 0) {
                ball.vx -= 1.62 * vn * nx;
                ball.vy -= 1.62 * vn * ny;
                ball.vx *= 0.94; ball.vy *= 0.94;
                ball.spin += (ball.vx * (-ny) + ball.vy * nx) * 0.08;
                sfx.playBounce(0.75);
                if (Math.abs(vn) > 190) {
                  spawnPopup(ball.x, ball.y, Math.max(60, ball.z + 26), 'OFF THE POST!', '#f8fafc', 0.65);
                  triggerShake(3.0, 0.11);
                }
              }
            }
          }
        }

        // Goal mouth detection (after frame collisions so post/crossbar rebounds stay out)
        if (gameState.phase === 'playing' && inGoalY && underCrossbar) {
          if (ball.x > PITCH.halfLen + ball.radius) {
            gameState.score.home++;
            handleGoalScored('home');
            return;
          } else if (ball.x < -PITCH.halfLen - ball.radius) {
            gameState.score.away++;
            handleGoalScored('away');
            return;
          }
        }

        // V15: the ball can leave the pitch. Only the goal frame (posts) and the net keep it in.
        if (gameState.phase === 'playing') {
          if (ball.y > PITCH.halfWid + ball.radius) {
            handleBallOut('touchline', ball.x, PITCH.halfWid, 1);
            return;
          }
          if (ball.y < -PITCH.halfWid - ball.radius) {
            handleBallOut('touchline', ball.x, -PITCH.halfWid, -1);
            return;
          }
          if (ball.x > PITCH.halfLen + ball.radius) {
            handleBallOut('goalline', PITCH.halfLen, ball.y, 1);
            return;
          }
          if (ball.x < -PITCH.halfLen - ball.radius) {
            handleBallOut('goalline', -PITCH.halfLen, ball.y, -1);
            return;
          }
        }

        // V22: outfield blocks / headers first (free balls only)
        if (gameState.phase === 'playing' && !ball.owner) {
          const spdNow = Math.hypot(ball.vx, ball.vy);
          if (spdNow > 150 && (ball.z >= 36 || ball.pickupCooldown > 0)) v22BallBodyContact();
        }

        // Goalkeeper saves & player possession pickup
        if (gameState.phase === 'playing' && ball.pickupCooldown <= 0) {
          for (const p of players) {
            if (!p || p.slideTimer > 0 || (p.stumbleTimer || 0) > 0 || p.onPitch === false) continue;
            if (ball.restartNoTouchPlayerId === p.id) continue;
            const pDiff = difficultyForTeam(p.team);
            const isHard = isHardDifficultyName(difficultyNameForTeam(p.team));
            if (p.role === 'gk') {
              if (ball.z > V22_PHYS.gkMaxReachZ) continue;
              const reach = pDiff.gkReach + (isHard ? 8 : 5) + (p.diveTimer > 0 ? 8 : 0);
              const dist = Math.hypot(ball.x - p.x, ball.y - p.y);
              if (dist > reach) continue;
              const ballSpd = Math.hypot(ball.vx, ball.vy);
              const saveThreshold = isHard ? 235 : 260;
              if (ballSpd > saveThreshold && ball.lastTouchTeam !== p.team) {
                v22GoalkeeperSave(p, pDiff, isHard, ballSpd);
                break;
              }
              if (ball.z > 40) continue;
              // Claim loose/slow ball cleanly and hold briefly (~0.6s) to distribute
              if (Math.random() > Math.min(0.98, pDiff.gkSaveChance + 0.12)) continue;
              notifyTouch(p);
              resolveOffsideOnTouch(p);
              ball.owner = p;
              ball.z = 0; ball.vz = 0; ball.vx = 0; ball.vy = 0; ball.spin = 0;
              ball.lastTouchTeam = p.team; ball.lastTouchPlayerId = p.id;
              p.diveTimer = 0; p.diveDirY = 0; p.gkHoldTimer = 0; p.gkReactTimer = 0; p.gkRecoverTimer = 0;
              resolvePassOnPickup(p);
              spawnPopup(p.x, p.y, 42, 'CLAIMED', '#34d399', 0.6);
              break;
            }
            if (ball.z >= 36) continue;
            const intendedReceiver = !!(lastPassInfo && !lastPassInfo.resolved && lastPassInfo.team === p.team && lastPassInfo.targetId === p.id);
            const reach = 27 + (intendedReceiver ? 10 : 0);
            const dist = Math.hypot(ball.x - p.x, ball.y - p.y);
            if (dist > reach) continue;
            if (resolveOffsideOnTouch(p)) return;
            notifyTouch(p);
            // First touch: heavy balls / pressure / fatigue produce a visibly bigger touch; control softens it.
            const inSpd = Math.hypot(ball.vx, ball.vy);
            const inDirX = inSpd > 1 ? ball.vx / inSpd : 0;
            const inDirY = inSpd > 1 ? ball.vy / inSpd : 0;
            let oppDist = 999;
            for (const o of players) {
              if (!o || o === p || o.team === p.team || o.role === 'gk' || o.onPitch === false) continue;
              const d = Math.hypot(o.x - p.x, o.y - p.y);
              if (d < oppDist) oppDist = d;
            }
            const pressure = oppDist < 100 ? (100 - oppDist) / 100 : 0;
            const control = (teamStatValue(p.team, 'passing') + teamStatValue(p.team, 'physical')) * 0.5;
            const fat = typeof fatigueLevel === 'function' ? fatigueLevel(p) : 0;
            const touchPower = Math.max(0.18, Math.min(1, 0.30 + inSpd / 1050 + pressure * 0.26 + fat * 0.12 - Math.max(0, control - 80) * 0.006));
            let fx = Math.hypot(p.facingX, p.facingY) > 0.05 ? p.facingX : (p.team === 'home' ? 1 : -1);
            let fy = Math.hypot(p.facingX, p.facingY) > 0.05 ? p.facingY : 0;
            const fl = Math.hypot(fx, fy) || 1;
            fx /= fl; fy /= fl;
            const lateral = inDirX * (-fy) + inDirY * fx;
            p.firstTouchTimer = 0.12 + touchPower * 0.16;
            p.firstTouchDur = p.firstTouchTimer;
            p.firstTouchPower = touchPower;
            p.firstTouchDirX = inDirX;
            p.firstTouchDirY = inDirY;
            p.firstTouchSide = Math.max(-1, Math.min(1, lateral * 1.6)) * (0.4 + touchPower * 0.8);
            p.firstTouchZ = ball.z > 16 ? Math.min(ball.z, 42) : 0;
            // Residual roll keeps a heavy first touch visibly further in front before it settles.
            p.firstTouchRoll = touchPower * 24;
            p.effortCd = 0; p.effortTouchTimer = 0;
            ball.owner = p;
            // Keep the ball at the contact point (never teleport to the feet); the first touch rolls it out.
            ball.vx *= 0.35; ball.vy *= 0.35;
            ball.vz = Math.min(ball.vz || 0, 15);
            if (ball.z > 16) ball.z *= 0.65; else ball.z = 0;
            ball.spin *= 0.35;
            ball.lastTouchTeam = p.team;
            ball.lastTouchPlayerId = p.id;
            resolvePassOnPickup(p);
            const oppGk = players.find(q => q.team !== p.team && q.role === 'gk');
            if (oppGk) oppGk.gkReactTimer = Math.max(oppGk.gkReactTimer || 0, difficultyForTeam(oppGk.team).gkReactionTime * 0.6);
            if (p.team === 'home' && p !== controlledPlayer && !shotCharge.active) {
              switchControlledPlayer(p);
            }
            if (v21IsOnlineHost() && p.team === 'away' && p.role === 'outfield' && p !== awayControlledPlayer) {
              awayControlledPlayer = p;
            }
            break;
          }
        }
      }

      recordBallTrail();
    }

    function recordBallTrail() {
      const spd = Math.hypot(ball.vx, ball.vy);
      if (spd > 280 || ball.z > 12 || Math.abs(ball.spin) > 45) {
        // V23: reuse the oldest trail point instead of allocating a new object every frame.
        let tp;
        if (ball.trail.length >= 18) { tp = ball.trail.shift(); tp.x = ball.x; tp.y = ball.y; tp.z = ball.z; tp.spin = ball.spin; tp.alpha = 0.85; }
        else { tp = { x: ball.x, y: ball.y, z: ball.z, spin: ball.spin, alpha: 0.85 }; }
        ball.trail.push(tp);
      } else if (ball.trail.length > 0) {
        ball.trail.shift();
      }
    }

    function handleGoalScored(scoringTeam) {
      gameState.phase = 'goal_celebration';
      clearOffsideState();
      clearRestartState();
      shotCharge.active = false; shotCharge.power = 0;
      cancelPassCharge();
      gameState.lastScorer = scoringTeam;
      gameState.celebrationTimer = 2.5;
      for (const p of players) p.slideTimer = 0;

      let scorer = null;
      if (ball.lastTouchTeam === scoringTeam) {
        const teamPlayers = players.filter(p => p.team === scoringTeam && p.role === 'outfield');
        scorer = teamPlayers.reduce((best, p) => {
          const d = Math.hypot(p.x - ball.x, p.y - ball.y);
          return (!best || d < best.dist) ? { player: p, dist: d } : best;
        }, null)?.player || null;
      }
      if (!scorer) {
        scorer = players.find(p => p.team === scoringTeam && p.role === 'outfield') || null;
      }
      gameState.scorerPlayerId = scorer ? scorer.id : null;

      if (scorer) {
        const slideDirX = scoringTeam === 'home' ? 1 : -1;
        scorer.facingX = slideDirX;
        scorer.facingY = 0;
        scorer.vx = slideDirX * 260;
        scorer.vy = 0;
        scorer.slideTimer = 0;
        scorer.diveTimer = 0;
      }

      ball.owner = null;
      ball.vx *= 0.28;
      ball.vy *= 0.28;
      ball.vz = 30;

      const crew = scoringTeam === 'home'
        ? CREW_COLORS[gameState.homeColorIdx]
        : CREW_COLORS[gameState.awayColorIdx];

      sfx.playGoal();
      v21QueueEvent('goal');
      for (const c of [crew.primary, crew.trim, '#facc15', '#ffffff']) spawnParticles(ball.x * 0.85, ball.y, 70, c, 22, 240, 1.6);
      triggerShake(9, 0.28);
      spawnParticles(ball.x, ball.y, 18, crew.primary, 36, 210, 0.75);
      showBanner(
        scoringTeam === 'home' ? 'GOLAZO!' : 'RIVAL GOAL!',
        scorer ? `${NAMES[scorer.id]} SCORES FOR ${crew.name}` : `${crew.name} SCORES!`,
        crew.primary,
        2.3
      );
      updateHUD();
    }

    function stepGoalCelebration(dt) {
      const scorer = players.find(p => p.id === gameState.scorerPlayerId) || null;
      const progress = 1 - Math.min(1, gameState.celebrationTimer / 2.5);

      for (const p of players) {
        if (scorer && p === scorer) {
          if (progress < 0.72) {
            const slideEase = Math.max(0.15, 1 - (progress / 0.72) * 0.78);
            p.vx = p.facingX * 235 * slideEase;
            p.vy = 0;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            clampPlayerToPitch(p);

            const perpX = -p.facingY;
            const perpY = p.facingX;
            for (const side of [-1, 1]) {
              slideMarks.push({
                x: p.x + perpX * side * 6.5,
                y: p.y + perpY * side * 6.5,
                life: 3.5,
                maxLife: 3.5
              });
            }
            if (Math.random() < dt * 36) {
              spawnParticles(p.x - p.facingX * 8, p.y, 1.5, '#cbd5e1', 2, 70, 0.32);
            }
          } else {
            p.vx *= Math.pow(0.05, dt);
            p.vy *= Math.pow(0.05, dt);
            p.animPhase += dt * 7;
          }
        } else if (scorer && p.team === scorer.team && p.role !== 'gk') {
          const mates = players.filter(q => q.team === scorer.team && q.role === 'outfield' && q !== scorer);
          const mi = Math.max(0, mates.indexOf(p));
          const ang = -1.05 + (mates.length > 1 ? (mi / (mates.length - 1)) * 2.1 : 0);
          const goalX = scorer.x - scorer.facingX * 42 + Math.cos(ang) * 30;
          const goalY = scorer.y + Math.sin(ang) * 48;
          const dx = goalX - p.x;
          const dy = goalY - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 10) {
            const spd = Math.min(315, Math.max(120, dist * 4.5));
            stepMomentumPhysics(p, (dx / dist) * spd, (dy / dist) * spd, 10, 8, 11, dt);
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            clampPlayerToPitch(p);
            p.animPhase += dt * spd * 0.07;
          } else {
            stepMomentumPhysics(p, 0, 0, 8, 9, 10, dt);
            const fl = Math.hypot(scorer.x - p.x, scorer.y - p.y) || 1;
            p.facingX = (scorer.x - p.x) / fl;
            p.facingY = (scorer.y - p.y) / fl;
            p.animPhase += dt * 8;
          }
        } else {
          stepMomentumPhysics(p, 0, 0, 6, 7.5, 8, dt);
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          clampPlayerToPitch(p);
        }
      }
    }

    function checkMatchEndConditions() {
      if (gameState.phase === 'gameover') return true;
      if (gameState.gameMode === 'practice') return false; // V20 Practice: free play, no match end
      if (gameState.mode === 'first5') {
        if (gameState.score.home >= 5 || gameState.score.away >= 5) {
          finishMatch();
          return true;
        }
      } else if (gameState.goldenGoal && (gameState.score.home !== gameState.score.away)) {
        finishMatch();
        return true;
      }
      return false;
    }

    function finishMatch() {
      gameState.phase = 'gameover';
      closeSubsPanel();
      sfx.playWhistle(true);

      const homeWon = gameState.score.home > gameState.score.away;
      const draw = gameState.score.home === gameState.score.away;
      const homeCrew = CREW_COLORS[gameState.homeColorIdx];
      const awayCrew = CREW_COLORS[gameState.awayColorIdx];

      document.getElementById('winnerTitle').textContent = draw
        ? 'MATCH DRAWN'
        : homeWon
          ? `${homeCrew.name} WIN!`
          : `${awayCrew.name} WIN!`;
      document.getElementById('finalScoreText').textContent = `${gameState.score.home} - ${gameState.score.away}`;

      document.getElementById('statHomeShots').textContent = gameState.stats.home.shots;
      document.getElementById('statAwayShots').textContent = gameState.stats.away.shots;
      document.getElementById('statHomePasses').textContent = gameState.stats.home.passes;
      document.getElementById('statAwayPasses').textContent = gameState.stats.away.passes;
      document.getElementById('statHomeTackles').textContent = gameState.stats.home.tackles;
      document.getElementById('statAwayTackles').textContent = gameState.stats.away.tackles;
      document.getElementById('statHomeSaves').textContent = gameState.stats.home.saves;
      document.getElementById('statAwaySaves').textContent = gameState.stats.away.saves;
      const hfEl = document.getElementById('statHomeFouls');
      const afEl = document.getElementById('statAwayFouls');
      if (hfEl) hfEl.textContent = gameState.stats.home.fouls || 0;
      if (afEl) afEl.textContent = gameState.stats.away.fouls || 0;
      clearRestartState();
      clearOffsideState();
      if (gameState.gameMode === 'tournament' && V20Tournament) {
        recordTournamentMatchResult(gameState.score.home, gameState.score.away);
        const pa = document.getElementById('playAgainBtn');
        if (pa) pa.textContent = 'Continue';
      } else {
        const pa = document.getElementById('playAgainBtn');
        if (pa) pa.textContent = 'Play Again';
      }
      const endMenuBtn = document.getElementById('openMenuFromEndBtn');
      if (endMenuBtn) endMenuBtn.textContent = gameState.gameMode === 'online' ? 'Back to Menu' : 'Settings';
      _hudCls('v20MatchTag', 'show', false);

      document.getElementById('gameoverOverlay').classList.remove('hidden');
    }

