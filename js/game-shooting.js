// isoSoccer V23 - Passing, shooting and tackling.
    function performPass(passer, through = false, chargePower = 0) {
      if (v21IsOnlineGuestMatch()) { v21GuestSendAction('pass', { through: !!through, power: Number(chargePower) || 0 }); return; }
      if (!passer || ball.owner !== passer) return;
      if (gameState.phase === 'restart' && restartState.active) completeRestartTake();
      const chargeEff = passChargeEffect(chargePower);

      const diff = difficultyForTeam(passer.team);
      const isAI = !v21IsHumanControlled(passer);
      const passAccMult = teamPassAccMult(passer.team);
      const passPowerMult = teamPassPowerMult(passer.team);
      const passingStat = teamStatValue(passer.team, 'passing');
      // V20: heavy pressure makes a pass less accurate. Find the nearest opponent (not the keeper).
      let nearestOppDist = 9999;
      for (const op of players) {
        if (op.team === passer.team || op.role === 'gk' || op.onPitch === false) continue;
        nearestOppDist = Math.min(nearestOppDist, Math.hypot(op.x - passer.x, op.y - passer.y));
      }
      const passPressure = nearestOppDist < 120 ? (120 - nearestOppDist) / 120 : 0;
      const teammates = players.filter(p => p.team === passer.team && p !== passer && p.role === 'outfield');
      let target = null;
      let bestScore = -Infinity;

      const aimX = Math.hypot(passer.facingX, passer.facingY) > 0.05 ? passer.facingX : (passer.team === 'home' ? 1 : -1);
      const aimY = Math.hypot(passer.facingX, passer.facingY) > 0.05 ? passer.facingY : 0;
      const attackDir = passer.team === 'home' ? 1 : -1;
      const noisyChoice = isAI && Math.random() < diff.aiPassChoiceError * passAccMult;

      for (const tm of teammates) {
        const dx = tm.x - passer.x;
        const dy = tm.y - passer.y;
        const dist = Math.hypot(dx, dy) || 1;
        // Ground passes lose speed to drag, so skip targets a pass cannot realistically reach.
        if (dist > (isAI ? 900 : 1200)) continue;
        const align = (dx / dist) * aimX + (dy / dist) * aimY;
        const distPenalty = Math.abs(dist - 420) * 0.0015;
        let score = align * 2.2 - distPenalty;
        if (isAI) {
          // V15: avoid passes that are likely to roll out of play
          const edgeY = PITCH.halfWid - Math.abs(tm.y);
          const edgeX = PITCH.halfLen - Math.abs(tm.x);
          if (edgeY < 70) score -= (70 - edgeY) * 0.004;
          if (edgeX < 60) score -= (60 - edgeX) * 0.004;
        }
        const forward = ((tm.x - passer.x) * attackDir) / PITCH.halfLen;

        if (isAI) {
          if (!noisyChoice) {
            let lane = 1200;
            for (const op of players) {
              if (op.team === passer.team || op.role === 'gk') continue;
              const t = Math.max(0, Math.min(1, ((op.x - passer.x) * dx + (op.y - passer.y) * dy) / (dist * dist)));
              const px = passer.x + dx * t;
              const py = passer.y + dy * t;
              lane = Math.min(lane, Math.hypot(op.x - px, op.y - py));
            }
            const openScore = Math.min(1, lane / 130);
            score += openScore * 1.35 * diff.aiPassVision;
            score += forward * 3.0 * diff.aiForwardPassBias;
            if (tm.runTimer > 0) score += 0.6 * diff.aiForwardPassBias;
            if (tm.oneTwoTimer > 0) score += 0.9 * diff.aiPassVision;
            if (through) score += Math.max(0, forward) * 2.5 * diff.aiForwardPassBias;
          } else {
            score = align * 1.1 - distPenalty * 0.3 + Math.random() * 1.6;
          }
        } else {
          score += forward * 0.35;
        }

        if (score > bestScore) {
          bestScore = score;
          target = tm;
        }
      }

      let dirX = aimX;
      let dirY = aimY;
      let passSpeed = 455;

      const dragK = -Math.log(V22_PHYS.groundDragPerSec); // V22 grass rolling drag 0.72^t
      let passDistanceForError = 900;
      if (target) {
        const rawDist = Math.hypot(target.x - ball.x, target.y - ball.y) || 1;
        passDistanceForError = rawDist;
        let leadT;
        if (isAI) {
          // Bot passes: use the drag-compensated lead, a little closer to the receiver's run.
          const estSpeed = Math.max(380, Math.min(580, rawDist * 2.55)) * (1 + chargeEff * 0.62);
          const ratio = Math.min(0.85, rawDist * dragK / estSpeed);
          leadT = Math.min(2.2, -Math.log(1 - ratio) / dragK) * 0.90;
        } else if (chargeEff > 0.05) {
          // Charged human pass: keep the stronger lead for a runner. Power still matters.
          leadT = 0.10 + chargeEff * 0.75;
        } else {
          // Normal human pass: aim mostly at the receiver's feet, with a short lead if he is moving.
          const receiverSpeed = Math.hypot(target.vx || 0, target.vy || 0);
          leadT = receiverSpeed > 55 ? 0.10 + chargeEff * 0.35 : 0;
        }
        const leadX = Math.max(-PITCH.halfLen + 30, Math.min(PITCH.halfLen - 30, target.x + target.vx * leadT));
        const leadY = Math.max(-PITCH.halfWid + 30, Math.min(PITCH.halfWid - 30, target.y + target.vy * leadT));
        const dx = leadX - ball.x;
        const dy = leadY - ball.y;
        const dist = Math.hypot(dx, dy) || 1;
        dirX = dx / dist;
        dirY = dy / dist;
        passSpeed = Math.max(380, Math.min(580, dist * 2.55));
        if (chargeEff > 0) passSpeed = Math.min(isAI ? 760 : 940, passSpeed * (1 + chargeEff * 0.62));
      } else if (chargeEff > 0) {
        // No teammate in range: a charged pass still drives harder in the facing direction.
        passSpeed = Math.min(isAI ? 760 : 940, 455 * (1 + chargeEff * 0.62));
      }

      if (through && target) {
        const throughAhead = isAI ? 65 + chargeEff * 80 : 120 + chargeEff * 200;
        let tx = target.x + attackDir * throughAhead * PITCH.scale;
        let ty = target.y;
        if (isAI) {
          const rawDistT = Math.hypot(target.x - ball.x, target.y - ball.y) || 1;
          const estSpeed = Math.max(420, Math.min(600, rawDistT * 2.3)) * (1 + chargeEff * 0.4);
          const ratioT = Math.min(0.8, rawDistT * dragK / estSpeed);
          const leadT = Math.min(1.6, -Math.log(1 - ratioT) / dragK);
          tx += target.vx * leadT * 0.6;
        } else if (chargeEff > 0) {
          // Full-power through ball is played into the runner's path.
          const runLead = 0.25 + 0.85 * chargeEff;
          tx += target.vx * runLead;
          ty += target.vy * runLead;
        }
        tx = Math.max(-PITCH.halfLen + 50 * PITCH.scale, Math.min(PITCH.halfLen - 50 * PITCH.scale, tx));
        ty = Math.max(-PITCH.halfWid + 40, Math.min(PITCH.halfWid - 40, ty));
        const d = Math.hypot(tx - ball.x, ty - ball.y) || 1;
        dirX = (tx - ball.x) / d; dirY = (ty - ball.y) / d;
        passSpeed = Math.max(420, Math.min(600, d * 2.3));
        if (chargeEff > 0) passSpeed = Math.min(isAI ? 820 : 1290, passSpeed * (1 + chargeEff * (isAI ? 0.4 : 1.15)));
        target.runTimer = Math.max(target.runTimer || 0, 1.6 + chargeEff * 0.4);
      }
      passer.runTimer = 1.8;
      // One-two: a short pass triggers a support run from the passer so a quick return is on.
      if (target && !through) {
        const passDist = Math.hypot(target.x - ball.x, target.y - ball.y);
        if (passDist < 720) {
          passer.oneTwoTimer = 1.15;
          if (passer.role === 'outfield') passer.runTimer = Math.max(passer.runTimer, 0.9);
        }
      }

      passSpeed *= passPowerMult;   // V19 passing stat: small pass speed change
      // AI pass accuracy error: wider on Easy, tight on Hard. V17 fatigue + V19 passing stat.
      const passFatigue = fatigueLevel(passer);
      if (isAI && diff.aiPassError > 0) {
        // V20: same improved accuracy for bot passes (still wider on Easy, tight on Hard/Legend).
        const err = (Math.random() - 0.5) * 2 * diff.aiPassError * passAccMult * V20_PASS_AIM_ASSIST * (1 + V17.fatigue.accuracy * passFatigue);
        const c = Math.cos(err), s = Math.sin(err);
        const ex = dirX * c - dirY * s;
        const ey = dirX * s + dirY * c;
        dirX = ex; dirY = ey;
        const spErr = diff.aiPassError > 0.1 ? 0.11 : 0.03;
        passSpeed *= 1 - spErr + Math.random() * spErr * 2;
      } else if (!isAI) {
        // V20: small base error (not perfect aim), plus fatigue, low passing stat, heavy pressure,
        // long passes and charged power passes. Bad passes are still possible.
        const pressureErr = passPressure * 0.11;
        const longErr = Math.max(0, passDistanceForError - 780) * 0.00010;
        const chargeErr = chargeEff * 0.055;
        const statErr = Math.max(0, 85 - passingStat) * 0.0055;
        const humanErrAmp = (0.012 + 0.11 * passFatigue + statErr + pressureErr + longErr + chargeErr) * V20_PASS_AIM_ASSIST;
        if (humanErrAmp > 0.001) {
          const err = (Math.random() - 0.5) * 2 * humanErrAmp;
          const c = Math.cos(err), s = Math.sin(err);
          const ex = dirX * c - dirY * s;
          const ey = dirX * s + dirY * c;
          dirX = ex; dirY = ey;
        }
      }

      // V22: curved through balls with ground spin; ordinary open passes stay straighter.
      let passSpin = (passer.vx * (-dirY) + passer.vy * dirX) * 0.45;
      if (through) {
        const side = target ? (target.y >= 0 ? -1 : 1) : (passer.y >= 0 ? -1 : 1);
        const curveAmp = Math.min(150, 70 + Math.max(0, passingStat - 75) * 2.4) * (0.65 + chargeEff * 0.5);
        passSpin += side * curveAmp * (isAI ? 0.75 : 1);
        // Start slightly across the bend so the pass curls onto the runner's path.
        const ang = -side * (0.026 + chargeEff * 0.012);
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = dirX * ca - dirY * sa;
        const ny = dirX * sa + dirY * ca;
        dirX = nx; dirY = ny;
      }
      passSpin = Math.max(-190, Math.min(190, passSpin));

      registerOffsideCheck(passer, target, through);
      notifyTouch(passer);
      ball.owner = null;
      ball.lastTouchTeam = passer.team;
      ball.lastTouchPlayerId = passer.id;
      ball.pickupCooldown = 0.16;
      ball.x = passer.x + dirX * 16;
      ball.y = passer.y + dirY * 16;
      ball.z = 2;
      ball.vx = dirX * passSpeed;
      ball.vy = dirY * passSpeed;
      ball.vz = 26 + chargeEff * 18;
      ball.spin = passSpin;

      passer.facingX = dirX;
      passer.facingY = dirY;
      passer.kickMaxTimer = 0.32;
      passer.kickTimer = 0.32;
      passer.kickPower = 0.55;

      gameState.stats[passer.team].passes++;
      lastPassInfo = { team: passer.team, fromId: passer.id, targetId: target ? target.id : null, time: 0, resolved: false };
      sfx.playKick(0.55);

      if (passer === controlledPlayer && target) {
        switchControlledPlayer(target);
      } else if (v21IsOnlineHost() && passer === awayControlledPlayer && target && target.team === 'away' && players.includes(target)) {
        awayControlledPlayer = target;
      }
    }


    function performShot(shooter, rawPower = 0.65) {
      if (v21IsOnlineGuestMatch()) { v21GuestSendAction('shot', { power: Number(rawPower) || 0.65 }); return; }
      if (!shooter || ball.owner !== shooter) return;
      if (gameState.phase === 'restart' && restartState.active) completeRestartTake();
      const diff = difficultyForTeam(shooter.team);
      const isHard = isHardDifficultyName(difficultyNameForTeam(shooter.team));
      const shotPowerMult = teamShotPowerMult(shooter.team);
      const shotAccMult = teamShotAccMult(shooter.team);
      const shootingStat = teamStatValue(shooter.team, 'shooting');
      let clampedPower = Math.max(0.22, Math.min(1.0, rawPower));
      const targetGoalX = shooter.team === 'home' ? PITCH.halfLen : -PITCH.halfLen;
      let aimY = 0;

      if (!v21IsHumanControlled(shooter)) {
        const oppGk = players.find(pl => pl.team !== shooter.team && pl.role === 'gk');
        const gkY = oppGk ? oppGk.y : 0;
        const openSideSign = gkY >= 0 ? -1 : 1;
        const cornerTargetY = openSideSign * (PITCH.goalHalfWid - 22);
        const hitGoalRoll = Math.random() < Math.min(0.96, diff.aiShotGoalRate * shotAccMult);

        if (hitGoalRoll) {
          const jitter = (Math.random() - 0.5) * diff.aiShotAimJitter * fatigueAccuracyMult(shooter) * shotAccMult;
          aimY = Math.max(-PITCH.goalHalfWid + 12, Math.min(PITCH.goalHalfWid - 12, cornerTargetY + jitter));
          clampedPower = Math.max(0.38, Math.min(0.95, clampedPower));
        } else {
          const missSign = Math.random() < 0.5 ? -1 : 1;
          aimY = missSign * (PITCH.goalHalfWid + 14 + Math.random() * 26 * diff.aiShotMissSpread * shotAccMult);
          clampedPower = Math.max(0.30, Math.min(0.62, clampedPower * 0.85));
        }
      } else if (gameState.shotAssist === 'assisted') {
        const oppGk = players.find(pl => pl.team !== shooter.team && pl.role === 'gk');
        const gkY = oppGk ? oppGk.y : 0;
        const openGoalY = (gkY >= 0 ? -1 : 1) * (PITCH.goalHalfWid - 28);
        const manualAimY = shooter.y + shooter.facingY * Math.abs(targetGoalX - shooter.x) * 0.55;
        aimY = manualAimY * 0.45 + openGoalY * 0.55;
        aimY = Math.max(-PITCH.goalHalfWid + 12, Math.min(PITCH.goalHalfWid - 12, aimY));
      } else {
        aimY = shooter.y + shooter.facingY * Math.abs(targetGoalX - shooter.x) * 0.68;
      }

      // V17: tired shooters are slightly less accurate (up to ~26 units off target at zero stamina)
      const shotFatigue = fatigueLevel(shooter);
      if (shotFatigue > 0.001) aimY += (Math.random() - 0.5) * 2 * 26 * shotFatigue * shotAccMult;
      // V19: low shooting stat adds a small aim error (high shooting stays clean and hits harder)
      if (shootingStat !== 80) aimY += (Math.random() - 0.5) * 2 * Math.max(0, 80 - shootingStat) * 2.2;

      const dx = targetGoalX - ball.x;
      const dy = aimY - ball.y;
      const dist = Math.hypot(dx, dy) || 1;
      const dirX = dx / dist;
      const dirY = dy / dist;

      const isHumanShooter = v21IsHumanControlled(shooter);
      // V22 low driven shot: quick tap / low charge hits it flatter, faster and lower; normal shots rise and dip.
      const lowDriven = isHumanShooter ? clampedPower <= 0.46 : clampedPower <= 0.50;
      const shooterForwardVel = Math.max(0, shooter.vx * dirX + shooter.vy * dirY);
      let shotSpeed = (525 + clampedPower * 445 + shooterForwardVel * 0.32) * shotPowerMult;
      if (lowDriven) shotSpeed *= 1.10;
      const meta = getMotionMeta(shooter);
      const lateralCutVel = shooter.vx * (-dirY) + shooter.vy * dirX;
      let curveSpin = lateralCutVel * 1.35 + shooter.facingY * 145 * clampedPower + meta.turnInertia * 195;

      // Hard AI bots favor high-percentage curled shots toward the far post in the attacking third
      if (!v21IsHumanControlled(shooter) && isHard && Math.abs(shooter.x) > PITCH.halfLen * 0.34) {
        const oppGk = players.find(pl => pl.team !== shooter.team && pl.role === 'gk');
        const farPostY = oppGk && oppGk.y >= 0 ? -(PITCH.goalHalfWid - 14) : (PITCH.goalHalfWid - 14);
        const farPostDiff = farPostY - shooter.y;
        const farPostSpin = Math.max(-210, Math.min(210, farPostDiff * 2.25 + (Math.random() - 0.5) * 28));
        curveSpin = Math.abs(farPostSpin) > Math.abs(curveSpin) ? farPostSpin : curveSpin;
      }

      notifyTouch(shooter);
      ball.owner = null;
      ball.lastTouchTeam = shooter.team;
      ball.lastTouchPlayerId = shooter.id;
      ball.pickupCooldown = 0.18;
      ball.x = shooter.x + dirX * 18;
      ball.y = shooter.y + dirY * 18;
      ball.z = 4;
      ball.vx = dirX * shotSpeed + shooter.vx * 0.14;
      ball.vy = dirY * shotSpeed + shooter.vy * 0.14;
      // Low driven skids low; normal shots get a little extra arc with distance and dip under gravity.
      const shotArc = 1 + Math.min(0.14, dist / 8000);
      ball.vz = lowDriven ? (18 + clampedPower * 32) : (58 + clampedPower * 130) * shotArc;
      ball.spin = curveSpin * (lowDriven ? 0.85 : 1);

      shooter.facingX = dirX;
      shooter.facingY = dirY;
      shooter.kickMaxTimer = 0.32;
      shooter.kickTimer = 0.32;
      shooter.kickPower = clampedPower;
      shooter.kickCurve = curveSpin;
      shooter.skillTimer = 0;
      shooter.skillType = null;

      gameState.stats[shooter.team].shots++;
      lastPassInfo = null;

      // V12: keeper reaction delay begins when the shot is struck.
      const oppGk = players.find(pl => pl.team !== shooter.team && pl.role === 'gk');
      if (oppGk) oppGk.gkReactTimer = Math.max(oppGk.gkReactTimer || 0, difficultyForTeam(oppGk.team).gkReactionTime);

      sfx.playKick(0.55 + clampedPower * 0.45);
      if (lowDriven && isHumanShooter) {
        spawnPopup(shooter.x, shooter.y, 48, 'LOW DRIVEN', '#e2e8f0', 0.75);
      }
      if (clampedPower > 0.72 || Math.abs(curveSpin) > 120) {
        triggerShake(4.8, 0.13);
        const label = Math.abs(curveSpin) > 145
          ? (curveSpin > 0 ? 'CURL SHOT ↻' : 'CURL SHOT ↺')
          : 'POWER SHOT!';
        spawnPopup(shooter.x, shooter.y, 48, label, '#facc15', 0.8);
      }
      spawnParticles(ball.x, ball.y, 6, '#facc15', 14, 140, 0.35);
    }


    function performSlideTackle(tackler) {
      if (v21IsOnlineGuestMatch()) { v21GuestSendAction('slide', {}); return; }
      if (!tackler || tackler.role !== 'outfield' || tackler.slideCooldown > 0 || tackler.slideTimer > 0 || tackler.stumbleTimer > 0) return;
      const fx = Math.hypot(tackler.facingX, tackler.facingY) > 0.05 ? tackler.facingX : (tackler.team === 'home' ? 1 : -1);
      const fy = Math.hypot(tackler.facingX, tackler.facingY) > 0.05 ? tackler.facingY : 0;

      tackler.slideTimer = 0.34;
      tackler.slideHit = false;
      tackler.slideCooldown = 0.85;
      // V17: sliding costs stamina (scaled by role); V19 physical stat also scales the cost
      tackler.stamina = Math.max(0, tackler.stamina - V17.drain.slideCost * roleMultOf(tackler) * teamStaminaDrainMult(tackler.team));
      tackler.vx = fx * 385;
      tackler.vy = fy * 385;
      sfx.playTackle();
      spawnParticles(tackler.x, tackler.y, 2, '#e2e8f0', 8, 90, 0.28);
    }

    function performStandTackle(t) {
      if (v21IsOnlineGuestMatch()) { v21GuestSendAction('tackle', {}); return; }
      if (!t || t.role !== 'outfield' || t.tackleCooldown > 0 || t.slideTimer > 0 || t.stumbleTimer > 0) return;
      const isHuman = v21IsHumanControlled(t);
      const diff = difficultyForTeam(t.team);
      t.tackleCooldown = isHuman ? 0.7 : diff.aiTackleCooldown;
      t.kickTimer = t.kickMaxTimer = 0.26;
      // V17: a standing tackle costs a little stamina (scaled by role); V19 physical stat scales it too
      t.stamina = Math.max(0, t.stamina - V17.drain.tackleCost * roleMultOf(t) * teamStaminaDrainMult(t.team));
      const o = ball.owner;
      if (!o || o.team === t.team || o.role === 'gk' || o.skillTimer > 0) return;
      const d = Math.hypot(ball.x - t.x, ball.y - t.y);
      if (d > STAND_TACKLE_REACH) return;
      const facing = ((ball.x - t.x) * t.facingX + (ball.y - t.y) * t.facingY) / (d || 1);
      let successChance;
      if (isHuman) {
        successChance = facing > 0.5 ? (t.jockeying ? 0.85 : 0.65) : 0.3;
      } else {
        successChance = diff.aiTackleSkill + (facing > 0.5 ? 0.10 : -0.22) + (t.jockeying ? 0.05 : 0);
        successChance = Math.max(0.12, Math.min(0.95, successChance));
      }
      // V19 defending stat: slightly stronger or weaker tackles
      successChance *= teamTackleMult(t.team);
      // V17: tired tacklers win the ball slightly less often
      successChance *= 1 - V17.fatigue.tackle * fatigueLevel(t);
      if (Math.random() < successChance) {
        notifyTouch(t);
        resolveOffsideOnTouch(t);
        ball.owner = t;
        ball.lastTouchTeam = t.team;
        ball.lastTouchPlayerId = t.id;
        lastPassInfo = null;
        o.stumbleTimer = 0.35;
        gameState.stats[t.team].tackles++;
        spawnPopup(t.x, t.y, 42, 'Won it', '#f8fafc', 0.6);
        if (t.team === 'home') switchControlledPlayer(t);
      } else {
        t.stumbleTimer = 0.25;
        // V15: mistimed / late standing tackles can be fouls
        const fromBehind = ((o.x - t.x) * o.facingX + (o.y - t.y) * o.facingY) > 4 && facing < 0.15;
        const foulChance = (fromBehind ? FOUL_STAND_BEHIND : FOUL_STAND_MISS) * foulDifficultyMult(t);
        if (Math.random() < foulChance) {
          awardFoul(t, o, (t.x + o.x) * 0.5, (t.y + o.y) * 0.5,
            { tackle: 'stand', fromBehind, severity: fromBehind ? 'bad' : 'normal' });
          return;
        }
      }
      sfx.playTackle();
    }


    function checkSlideTackleHit(tackler) {
      if (!tackler || tackler.slideTimer <= 0 || tackler.slideHit) return;

      const fx = Math.hypot(tackler.facingX, tackler.facingY) > 0.05 ? tackler.facingX : (tackler.team === 'home' ? 1 : -1);
      const fy = Math.hypot(tackler.facingX, tackler.facingY) > 0.05 ? tackler.facingY : 0;
      const probeX = tackler.x + fx * SLIDE_TACKLE_PROBE;
      const probeY = tackler.y + fy * SLIDE_TACKLE_PROBE;

      let tackledAny = false;

      for (const other of players) {
        if (other.team === tackler.team || other.role === 'gk') continue;
        if ((other.skillTimer || 0) > 0) continue;
        const distPlayer = Math.hypot(other.x - tackler.x, other.y - tackler.y);
        const distProbe = Math.hypot(other.x - probeX, other.y - probeY);
        const carrierDistBall = ball.owner === other ? Math.hypot(ball.x - tackler.x, ball.y - tackler.y) : Infinity;

        if (distPlayer < SLIDE_TACKLE_REACH || distProbe < SLIDE_TACKLE_REACH || carrierDistBall < SLIDE_TACKLE_REACH) {
          // V15: a slide that hits the player instead of the ball is a foul; clean wins are not.
          const ballDistT = Math.min(
            Math.hypot(ball.x - tackler.x, ball.y - tackler.y),
            Math.hypot(ball.x - probeX, ball.y - probeY)
          );
          const ballNear = ball.owner === other
            ? (Math.hypot(ball.x - other.x, ball.y - other.y) < 95 || ballDistT < SLIDE_BALL_CONTACT)
            : (!ball.owner && ballDistT < SLIDE_BALL_CONTACT && ball.z < 30);
          const fromBehind = ((other.x - tackler.x) * other.facingX + (other.y - tackler.y) * other.facingY) > 4 &&
            (fx * other.facingX + fy * other.facingY) > 0.35;
          const foulChance = (ballNear ? FOUL_SLIDE_WITH_BALL : FOUL_SLIDE_NO_BALL) * foulDifficultyMult(tackler) * (fromBehind ? 1.2 : 1);
          if (Math.random() < foulChance) {
            tackler.slideHit = true;
            tackler.slideTimer = 0;
            other.slideTimer = 0;
            other.stumbleTimer = Math.max(other.stumbleTimer || 0, 0.75);
            other.vx *= 0.3; other.vy *= 0.3;
            tackler.vx *= 0.3; tackler.vy *= 0.3;
            tackler.tackleCooldown = Math.max(tackler.tackleCooldown || 0, 0.6);
            const severity = !ballNear ? ((fromBehind && ballDistT > 150) ? 'verybad' : 'bad') : (fromBehind ? 'bad' : 'normal');
            awardFoul(tackler, other, other.x, other.y, { tackle: 'slide', fromBehind, ballNear, severity });
            return;
          }
          if (ball.owner === other && (other.skillTimer || 0) > 0) continue;
          tackler.slideHit = true;
          other.slideTimer = 0;
          other.stumbleTimer = Math.max(other.stumbleTimer || 0, 0.6);
          other.vx *= 0.25;
          other.vy *= 0.25;

          if (ball.owner === other) {
            notifyTouch(tackler);
            if (resolveOffsideOnTouch(tackler)) return;
            ball.owner = null;
            ball.lastTouchTeam = tackler.team;
            ball.lastTouchPlayerId = tackler.id;
            ball.pickupCooldown = 0.25;

            const toTeammate = players.find(
              tm => tm.team === tackler.team && tm !== tackler && tm.role === 'outfield'
            );
            let launchDirX = tackler.team === 'home' ? 1 : -1;
            let launchDirY = (Math.random() - 0.5) * 0.9;
            if (toTeammate) {
              const tdx = toTeammate.x - ball.x;
              const tdy = toTeammate.y - ball.y;
              const tLen = Math.hypot(tdx, tdy) || 1;
              launchDirX = tdx / tLen;
              launchDirY = tdy / tLen;
            } else {
              const lLen = Math.hypot(launchDirX, launchDirY) || 1;
              launchDirX /= lLen;
              launchDirY /= lLen;
            }
            // V15: a sliding clearance near the own goal line can run out for a corner / throw-in
            const ownGoalX = tackler.team === 'home' ? -PITCH.halfLen : PITCH.halfLen;
            const toOwnLine = Math.abs(ownGoalX - ball.x);
            let launchSpeed = 235;
            if (toOwnLine < 420 && Math.abs(ball.y) < PITCH.boxHalfWid + 120 && Math.random() < 0.28) {
              const sideSign = (ball.y >= 0 || Math.random() < 0.5) ? 1 : -1;
              const targetY = sideSign * (PITCH.goalHalfWid + 120 + Math.random() * 130);
              const aimX = ownGoalX + (tackler.team === 'home' ? -60 : 60);
              const ddx = aimX - ball.x, ddy = targetY - ball.y;
              const dLen = Math.hypot(ddx, ddy) || 1;
              launchDirX = ddx / dLen; launchDirY = ddy / dLen;
              launchSpeed = 340;
              spawnPopup(ball.x, ball.y, 42, 'DEFLECTED!', '#fbbf24', 0.6);
            } else if (Math.random() < 0.35) {
              const spread = (Math.random() - 0.5) * 0.6;
              const cs = Math.cos(spread), sn = Math.sin(spread);
              const nx = launchDirX * cs - launchDirY * sn;
              const ny = launchDirX * sn + launchDirY * cs;
              launchDirX = nx; launchDirY = ny;
            }
            ball.vx = launchDirX * launchSpeed;
            ball.vy = launchDirY * launchSpeed;
            ball.vz = 60;
            ball.spin = 0;

            gameState.stats[tackler.team].tackles++;
            lastPassInfo = null;
            spawnPopup(other.x, other.y, 42, 'TACKLED!', '#34d399', 0.7);
            tackledAny = true;
          }
        }
      }

      // Also connect if sliding through a loose ball within tackle radius (dist < 32)
      const distLooseBall = Math.hypot(ball.x - tackler.x, ball.y - tackler.y);
      const distProbeBall = Math.hypot(ball.x - probeX, ball.y - probeY);
      if (ball.owner && (ball.owner.team === tackler.team || ball.owner.role === 'gk')) return;
      if (!tackledAny && (distLooseBall < SLIDE_TACKLE_REACH || distProbeBall < SLIDE_TACKLE_REACH) && ball.z < 28) {
        let wonFromCarrier = false;
        if (ball.owner && ball.owner.team !== tackler.team && ball.owner.role !== 'gk') {
          if ((ball.owner.skillTimer || 0) > 0) return;
          wonFromCarrier = true;
          ball.owner.stumbleTimer = Math.max(ball.owner.stumbleTimer || 0, 0.6);
          ball.owner.vx *= 0.25;
          ball.owner.vy *= 0.25;
        }
        tackler.slideHit = true;
        notifyTouch(tackler);
        if (resolveOffsideOnTouch(tackler)) return;
        ball.owner = null;
        ball.lastTouchTeam = tackler.team;
        ball.lastTouchPlayerId = tackler.id;
        ball.pickupCooldown = 0.25;
        lastPassInfo = null;
        const knockDirX = fx;
        const knockDirY = fy + (Math.random() - 0.5) * 0.45;
        const kLen = Math.hypot(knockDirX, knockDirY) || 1;
        ball.vx = (knockDirX / kLen) * 230;
        ball.vy = (knockDirY / kLen) * 230;
        ball.vz = 60;
        ball.spin = 0;
        if (wonFromCarrier) gameState.stats[tackler.team].tackles++;
        spawnPopup(ball.x, ball.y, 36, 'CLEAN WIN!', '#38bdf8', 0.65);
      }
    }

