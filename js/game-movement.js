// isoSoccer V23 - Movement physics: momentum, shielding, collisions, skills, pass charging.
    // =========================================================================
    // 4. MOMENTUM PHYSICS, SKILLS, PASSING, SHOOTING & TACKLING
    // =========================================================================
    function clampPlayerToPitch(p) {
      const margin = 14;
      const maxX = PITCH.halfLen + (p.role === 'gk' ? 12 : -margin);
      const minX = -PITCH.halfLen - (p.role === 'gk' ? 12 : -margin);
      const maxY = PITCH.halfWid - margin;
      const minY = -PITCH.halfWid + margin;

      if (p.x < minX) {
        p.x = minX;
        if (p.vx < 0) p.vx *= -0.25;
      } else if (p.x > maxX) {
        p.x = maxX;
        if (p.vx > 0) p.vx *= -0.25;
      }

      if (p.y < minY) {
        p.y = minY;
        if (p.vy < 0) p.vy *= -0.25;
      } else if (p.y > maxY) {
        p.y = maxY;
        if (p.vy > 0) p.vy *= -0.25;
      }
    }

    // V22: FC 26-style explosive acceleration in all directions, snappier deceleration and rounded turns.
    // Top speeds stay unchanged (V21 balance); pace and role only adjust acceleration / turn response.
    function v22PlayerAgilityMult(p) {
      if (!p || p.role === 'gk') return 1;
      let pace = 80;
      try { pace = teamStatValue(p.team, 'pace'); } catch (e) {}
      let m = 1 + (pace - 80) * 0.004;
      if (p.position === 'FWD' || p.position === 'AM') m += 0.025;
      else if (p.position === 'MID') m += 0.01;
      else if (p.position === 'DEF') m -= 0.005;
      return Math.max(0.93, Math.min(1.10, m));
    }

    function stepMomentumPhysics(p, desiredVx, desiredVy, accelRate, decelRate, turnRate, dt) {
      if (dt <= 0) return;
      const meta = getMotionMeta(p);
      const speed = Math.hypot(p.vx, p.vy);
      const desiredSpeed = Math.hypot(desiredVx, desiredVy);
      const agility = v22PlayerAgilityMult(p);

      if (desiredSpeed > 1) {
        const dirX = desiredVx / desiredSpeed;
        const dirY = desiredVy / desiredSpeed;
        let dot = 1;

        // Measure angle / velocity change for turning inertia & lean
        if (speed > 25) {
          const curDirX = p.vx / speed;
          const curDirY = p.vy / speed;
          const cross = curDirX * dirY - curDirY * dirX;
          dot = curDirX * dirX + curDirY * dirY;
          const targetTurn = Math.max(-1, Math.min(1, cross * 1.8));
          meta.turnInertia += (targetTurn - meta.turnInertia) * Math.min(1, turnRate * dt);
          meta.brakeAmount = dot < 0.15 ? Math.min(1, (-dot + 0.25) * 0.85) : Math.max(0, meta.brakeAmount - dt * 4);
        } else {
          meta.turnInertia *= Math.pow(0.08, dt);
          meta.brakeAmount = Math.max(0, meta.brakeAmount - dt * 5);
        }

        const speedRatio = Math.min(1, speed / Math.max(60, desiredSpeed));
        // Explosive first step: strong low-speed drive, tapering into the same top speed.
        const firstStep = 1.36 - 0.44 * speedRatio;
        const reversing = speed > 38 && dot < 0.2;
        const effectiveRate = reversing
          ? Math.max(decelRate * 1.45, accelRate * 0.92) * (0.95 + 0.05 * agility)
          : (desiredSpeed > speed
            ? accelRate * firstStep * (0.94 + 0.06 * agility)
            : decelRate * 1.38 * (0.94 + 0.06 * agility));
        const blend = 1 - Math.exp(-effectiveRate * dt);
        p.vx += (desiredVx - p.vx) * blend;
        p.vy += (desiredVy - p.vy) * blend;

        // Cap to the desired (already stat/stamina-limited) top speed so boosted first steps never exceed it.
        const newSpeed = Math.hypot(p.vx, p.vy);
        if (newSpeed > desiredSpeed && newSpeed > 1) {
          const k = desiredSpeed / newSpeed;
          p.vx *= k; p.vy *= k;
        }

        // Smoothly orient facing toward movement; less grip at top speed makes runs round off naturally.
        const faceRate = turnRate * (1 - 0.28 * speedRatio) * (1 - Math.min(0.35, Math.abs(meta.turnInertia) * 0.35));
        const faceBlend = 1 - Math.exp(-faceRate * dt);
        const addX = dirX * faceBlend * 2.4;
        const addY = dirY * faceBlend * 2.4;
        const fLen = Math.hypot(p.facingX + addX, p.facingY + addY) || 1;
        p.facingX = (p.facingX + addX) / fLen;
        p.facingY = (p.facingY + addY) / fLen;
      } else {
        // Snappier braking stop, still carrying a touch of momentum instead of stopping on a single frame.
        const brakeBlend = 1 - Math.exp(-(decelRate * 1.55 * (0.94 + 0.06 * agility)) * dt);
        p.vx += (0 - p.vx) * brakeBlend;
        p.vy += (0 - p.vy) * brakeBlend;
        if (Math.hypot(p.vx, p.vy) < 1.5) { p.vx = 0; p.vy = 0; }
        meta.brakeAmount = speed > 55 ? Math.min(1, meta.brakeAmount + dt * 4.5) : Math.max(0, meta.brakeAmount - dt * 6);
        meta.turnInertia *= Math.pow(0.05, dt);
      }

      p.turnLean = Math.max(-1, Math.min(1, meta.turnInertia));
      p.brakeLean = Math.max(0, Math.min(1, meta.brakeAmount));
      meta.prevVx = p.vx;
      meta.prevVy = p.vy;
    }

    // V22: automatic shielding when an opponent presses into the ball carrier's back/side.
    function v22UpdateShielding() {
      for (const p of players) {
        if (!p || p.role === 'gk' || p.onPitch === false) { if (p) { p.shield = false; p.shielding = false; } continue; }
        if (ball.owner !== p) { p.shield = false; p.shielding = false; continue; }
        let nd = Infinity;
        let near = null;
        for (const o of players) {
          if (!o || o === p || o.team === p.team || o.role === 'gk' || o.onPitch === false) continue;
          const d = Math.hypot(o.x - p.x, o.y - p.y);
          if (d < nd) { nd = d; near = o; }
        }
        p.shielding = false;
        if (near && nd < 48) {
          const toOppX = (near.x - p.x) / (nd || 1);
          const toOppY = (near.y - p.y) / (nd || 1);
          const fwdDot = toOppX * p.facingX + toOppY * p.facingY; // -1 behind .. +1 straight in front
          if (p.shield || (nd < 44 && fwdDot < 0.30)) p.shielding = true;
        }
      }
    }

    // V22: soft physical collisions, body separation and shield resistance (no hard pass-through).
    function v22ResolvePlayerCollisions(dt) {
      if (dt <= 0) return;
      for (let i = 0; i < players.length; i++) {
        const a = players[i];
        if (!a || a.onPitch === false || a.slideTimer > 0) continue;
        for (let j = i + 1; j < players.length; j++) {
          const b = players[j];
          if (!b || b.onPitch === false || b.slideTimer > 0) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          let dist = Math.hypot(dx, dy);
          const minDist = 38;
          const nx = dist > 0.001 ? dx / dist : 1;
          const ny = dist > 0.001 ? dy / dist : 0;
          if (dist < minDist) {
            const overlap = minDist - dist;
            let wA = 0.5, wB = 0.5;
            if (a.role === 'gk') { wA = 0.15; wB = 0.85; }
            else if (b.role === 'gk') { wA = 0.85; wB = 0.15; }
            else {
              const sa = 1 + (teamStatValue(a.team, 'physical') - 80) * 0.007 + ((ball.owner === a && (a.shield || a.shielding)) ? 0.30 : 0);
              const sb = 1 + (teamStatValue(b.team, 'physical') - 80) * 0.007 + ((ball.owner === b && (b.shield || b.shielding)) ? 0.30 : 0);
              wA = sb / (sa + sb);
              wB = sa / (sa + sb);
            }
            a.x -= nx * overlap * wA; a.y -= ny * overlap * wA;
            b.x += nx * overlap * wB; b.y += ny * overlap * wB;
            const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
            const vn = rvx * nx + rvy * ny;
            if (vn < 0) {
              // Soft shoulder-to-shoulder collision: damp the closing speed, keep both on their feet.
              const impulse = -vn * 0.52;
              a.vx -= nx * impulse * wA; a.vy -= ny * impulse * wA;
              b.vx += nx * impulse * wB; b.vy += ny * impulse * wB;
            }
            clampPlayerToPitch(a);
            clampPlayerToPitch(b);
            dist = minDist;
          }
          // Shielding: the man in possession uses his body to hold off a close opponent.
          if (ball.owner === a || ball.owner === b) {
            const owner = ball.owner === a ? a : b;
            const opp = owner === a ? b : a;
            if (owner.team !== opp.team && owner.role !== 'gk' && (owner.shield || owner.shielding) && dist < 60) {
              const strengthDiff = Math.max(-0.45, Math.min(0.45, (teamStatValue(owner.team, 'physical') - teamStatValue(opp.team, 'physical')) * 0.008));
              const slowRate = (owner.shield ? 1.75 : 0.95) + strengthDiff;
              const k = Math.exp(-slowRate * dt);
              opp.vx *= k; opp.vy *= k;
              // Cannot barge straight through the shield: small outward hold-up push.
              const push = (owner.shield ? 42 : 24) * dt;
              const dir = owner === a ? 1 : -1;
              opp.vx += nx * push * dir; opp.vy += ny * push * dir;
            }
          }
        }
      }
    }

    function getCameraBasisMove(inputX, inputY) {
      // Map screen-aligned horizontal (A/D, Left/Right) and vertical (W/S, Up/Down)
      // directly onto the camera's right and screen-up ground vectors so controls
      // match the on-screen visual direction in all camera modes.
      const mag = Math.hypot(inputX, inputY);
      if (mag < 0.01) return { x: 0, y: 0, mag: 0 };

      const nx = inputX / mag;
      const ny = inputY / mag;

      const fx = viewState.lookX - viewState.camX;
      const fy = viewState.lookY - viewState.camY;
      const fLen = Math.hypot(fx, fy) || 1;
      const fwdX = fx / fLen;
      const fwdY = fy / fLen;

      // Camera right vector on horizontal ground plane
      const rightX = -fwdY;
      const rightY = fwdX;

      // In worldToIso, screenY = halfH - camSpaceY * scaleFactor.
      // Moving up on screen (W / ArrowUp => ny < 0) increases camSpaceY,
      // which aligns with the ground projection of the camera up vector (-(fwdZ * rightY), fwdZ * rightX).
      const fz = viewState.lookZ - viewState.camZ;
      const len3 = Math.hypot(fx, fy, fz) || 1;
      const fwdZ = fz / len3;
      const screenUpX = -fwdZ * rightY;
      const screenUpY = fwdZ * rightX;
      const upLen = Math.hypot(screenUpX, screenUpY) || 1;
      const upDirX = screenUpX / upLen;
      const upDirY = screenUpY / upLen;

      // ny is -1 for Up (W/ArrowUp) and +1 for Down (S/ArrowDown)
      const wx = nx * rightX + (-ny) * upDirX;
      const wy = nx * rightY + (-ny) * upDirY;
      const wLen = Math.hypot(wx, wy) || 1;

      return {
        x: wx / wLen,
        y: wy / wLen,
        mag: Math.min(1, mag)
      };
    }

    function switchControlledPlayer(preferredTarget = null) {
      if (v21IsOnlineGuestMatch()) { v21GuestSendAction('switch', {}); return; }
      const outfieldTeammates = players.filter(p => p.team === 'home' && p.role === 'outfield');
      if (!outfieldTeammates.length) return;
      if (preferredTarget && outfieldTeammates.includes(preferredTarget)) {
        controlledPlayer = preferredTarget;
        return;
      }
      const candidates = outfieldTeammates
        .filter(p => p !== controlledPlayer && !(p.stumbleTimer > 0) && !(p.slideTimer > 0))
        .sort((a, b) => Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y));
      if (candidates[0]) controlledPlayer = candidates[0];
    }


    function triggerSkillMove(p, skillType) {
      if (v21IsOnlineGuestMatch()) { v21GuestSendAction('skill', { skillType: skillType }); return; }
      if (p && v21IsHumanControlled(p) && ball.owner !== p) spawnPopup(p.x, p.y, 44, 'No ball', '#94a3b8', 0.5);
      if (!p || p.role !== 'outfield' || ball.owner !== p || p.skillTimer > 0 || (p.skillCooldown || 0) > 0 || p.stumbleTimer > 0 || p.slideTimer > 0) return;
      if (v21IsHumanControlled(p) && dribbleState.skillCooldown > 0) return;

      const fx = Math.hypot(p.facingX, p.facingY) > 0.05 ? p.facingX : (p.team === 'home' ? 1 : -1);
      const fy = Math.hypot(p.facingX, p.facingY) > 0.05 ? p.facingY : 0;
      const perpX = -fy;
      const perpY = fx;

      p.skillType = skillType;
      p.skillDur = p.skillTimer = { roulette: 0.52, feint_cut: 0.46, chop_drag: 0.48, rainbow_flick: 0.44 }[skillType];
      p.sfx = fx; p.sfy = fy;
      // cut away from the nearest defender, and wrong-foot anyone close
      let near = null, best = 1e9;
      for (const o of players) {
        const d = Math.hypot(o.x - p.x, o.y - p.y);
        if (o.team !== p.team && o.role === 'outfield' && d < best) { best = d; near = o; }
      }
      p.side = near && (near.x - p.x) * perpX + (near.y - p.y) * perpY > 0 ? -1 : 1;
      if (near && best < 70) near.stumbleTimer = 0.55;
      if (v21IsHumanControlled(p)) dribbleState.skillCooldown = 0.45;

      if (skillType !== 'rainbow_flick') {
        spawnPopup(p.x, p.y, 44, { roulette: 'Roulette', feint_cut: 'Feint cut', chop_drag: 'Chop' }[skillType], '#f8fafc', 0.6);
      } else if (skillType === 'rainbow_flick') {
        // V12: long, high rainbow flick. Apex ~4 m, first landing ~14-16 m ahead, then a short forward bounce.
        notifyTouch(p);
        ball.owner = null;
        ball.lastTouchTeam = p.team;
        ball.lastTouchPlayerId = p.id;
        ball.pickupCooldown = 0.34;
        ball.flickLanding = true;
        ball.x = p.x + fx * 10;
        ball.y = p.y + fy * 10;
        ball.z = Math.max(ball.z, 12);
        const flickSpeed = 425;
        ball.vx = fx * flickSpeed + p.vx * 0.22;
        ball.vy = fy * flickSpeed + p.vy * 0.22;
        ball.vz = 430;
        ball.spin = 0;
        p.vx = fx * 262;
        p.vy = fy * 262;
        p.animPhase += 0.4;
        spawnPopup(p.x, p.y, 48, 'RAINBOW FLICK!', '#facc15', 0.75);
      }

      sfx.playSkill();
      spawnParticles(p.x, p.y, 2, '#e879f9', 8, 95, 0.28);
    }

    function runSkill(p, dt) {
      if (!(p.skillTimer > 0) || p.skillType === 'rainbow_flick' || ball.owner !== p) return false;
      const k = 1 - p.skillTimer / p.skillDur;
      let turn = 0, speed = 250;
      if (p.skillType === 'roulette') {
        turn = k * Math.PI * 2;
      } else if (p.skillType === 'feint_cut') {
        turn = (k < 0.35 ? -0.7 : 1.15) * p.side;
        speed = k < 0.35 ? 110 : 370;
      } else {
        turn = k < 0.3 ? 0 : 2.3 * p.side;
        speed = k < 0.3 ? 50 : 310;
      }
      const c = Math.cos(turn), n = Math.sin(turn);
      p.facingX = p.sfx * c - p.sfy * n;
      p.facingY = p.sfx * n + p.sfy * c;
      const mx = p.skillType === 'roulette' ? p.sfx : p.facingX;
      const my = p.skillType === 'roulette' ? p.sfy : p.facingY;
      p.vx = mx * speed; p.vy = my * speed;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.animPhase += dt * 16;
      clampPlayerToPitch(p);
      return true;
    }

    // V13: power -> effect curve. A quick tap (power <= 0.2) plays the normal V12 pass; holding fills in ~0.42s.
    function passChargeEffect(power) {
      const c = Math.max(0, Math.min(1, power || 0));
      return c <= 0.2 ? 0 : (c - 0.2) / 0.8;
    }

    function startPassCharge(through) {
      if ((gameState.phase !== 'playing' && gameState.phase !== 'restart') || !controlledPlayer || ball.owner !== controlledPlayer) return false;
      if (shotCharge.active || passCharge.active) return false;
      passCharge.active = true;
      passCharge.power = 0;
      passCharge.through = !!through;
      return true;
    }

    function cancelPassCharge() {
      passCharge.active = false;
      passCharge.power = 0;
      passCharge.through = false;
    }

    function releasePassCharge() {
      if (!passCharge.active) return;
      const through = passCharge.through;
      const power = passCharge.power;
      cancelPassCharge();
      if ((gameState.phase === 'playing' || gameState.phase === 'restart') && controlledPlayer && ball.owner === controlledPlayer) {
        performPass(controlledPlayer, through, power);
      }
    }

