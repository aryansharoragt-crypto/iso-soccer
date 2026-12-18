// isoSoccer V23 - Human input and AI player behaviour.
    function readLocalHumanInput() {
      let rawX = 0;
      let rawY = 0;
      if (keysDown.has('ArrowLeft') || keysDown.has('KeyA')) rawX -= 1;
      if (keysDown.has('ArrowRight') || keysDown.has('KeyD')) rawX += 1;
      if (keysDown.has('ArrowUp') || keysDown.has('KeyW')) rawY -= 1;
      if (keysDown.has('ArrowDown') || keysDown.has('KeyS')) rawY += 1;
      if (touchInput.active) { rawX = touchInput.dx; rawY = touchInput.dy; }
      return {
        rawX: rawX, rawY: rawY,
        sprint: keysDown.has('ShiftLeft') || keysDown.has('ShiftRight') || touchInput.sprint,
        jockey: keysDown.has('KeyZ')
      };
    }

    function updateHumanPlayerWithInput(p, input, dt) {
      if (!p) return;
      input = input || {};
      p.jockeying = false;
      p.shielding = false;
      p.shield = false;
      p.sprintActive = false;
      const humanPaceMult = teamPaceMult(p.team);
      p.runSpeedRef = 215 * humanPaceMult;

      if ((p.stumbleTimer || 0) > 0) {
        p.stumbleTimer = Math.max(0, p.stumbleTimer - dt);
        stepMomentumPhysics(p, 0, 0, 4, 8, 6, dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        clampPlayerToPitch(p);
        return;
      }

      if (p.slideTimer > 0) {
        p.slideTimer = Math.max(0, p.slideTimer - dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        clampPlayerToPitch(p);
        checkSlideTackleHit(p);
        return;
      }

      if (runSkill(p, dt)) return;

      const rawX = Number(input.rawX) || 0;
      const rawY = Number(input.rawY) || 0;
      const worldMove = getCameraBasisMove(rawX, rawY);
      const wantsSprint = !!input.sprint;

      // Sprint cannot start or continue below 10% stamina.
      // V18: the lock clears at 18 % even while Shift is still held, so a player who keeps Shift down does not
      // stay locked with a full-looking bar (V17 needed a Shift release and looked like a broken sprint bar).
      if (p.stamina <= 10) {
        p.sprintLocked = true;
      } else if (p.stamina >= 18) {
        p.sprintLocked = false;
      }

      const isSprinting = wantsSprint && !p.sprintLocked && p.stamina >= 10 && worldMove.mag > 0.1;
      // V17: stamina drain / recovery is applied once per frame in updateAllStamina (same model for human and bots).
      p.sprintActive = isSprinting;

      // V22: holding Z with the ball shields it (body between ball and opponent); without the ball Z is a faster, snappier jockey.
      const wantsShield = !!input.jockey && ball.owner === p;
      p.shield = wantsShield;
      p.jockeying = !!input.jockey && !wantsShield && ball.owner !== p && (!ball.owner || ball.owner.team !== p.team);
      const baseMaxSpeed = (isSprinting ? 292 : 215) * (p.shield ? 0.58 : p.jockeying ? 0.76 : 1) * humanPaceMult;
      const skillBoost = p.skillTimer > 0 ? 1.15 : 1.0;
      const maxSpeed = baseMaxSpeed * skillBoost * fatigueSpeedMult(p);

      const desiredVx = worldMove.x * maxSpeed * worldMove.mag;
      const desiredVy = worldMove.y * maxSpeed * worldMove.mag;

      // V22: quicker first step, quicker braking and tighter jockey turns; top speed itself is unchanged.
      const accelRate = (isSprinting ? 10.4 : 9.4) * (p.shield ? 1.12 : 1);
      const decelRate = (isSprinting ? 8.4 : 9.6) * (p.shield ? 1.30 : 1);
      const turnRate = (isSprinting ? 8.8 : 12.0) * (p.shield ? 1.10 : 1);

      stepMomentumPhysics(p, desiredVx, desiredVy, accelRate, decelRate, turnRate, dt);

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      clampPlayerToPitch(p);

      if (p.jockeying) {
        const d = Math.hypot(ball.x - p.x, ball.y - p.y) || 1;
        p.facingX = (ball.x - p.x) / d; p.facingY = (ball.y - p.y) / d;
      } else if (p.shield) {
        // Back into the nearest opponent to keep the body between the ball and the press.
        let nd = Infinity, near = null;
        for (const o of players) {
          if (!o || o === p || o.team === p.team || o.role === 'gk' || o.onPitch === false) continue;
          const d = Math.hypot(o.x - p.x, o.y - p.y);
          if (d < nd) { nd = d; near = o; }
        }
        if (near && nd < 180) {
          const ox = p.x - near.x, oy = p.y - near.y;
          const ol = Math.hypot(ox, oy) || 1;
          p.facingX = ox / ol; p.facingY = oy / ol;
        }
      }

      const pMeta = getMotionMeta(p);
      const spd = Math.hypot(p.vx, p.vy);
      if ((isSprinting && spd > 220 && Math.abs(pMeta.turnInertia) > 0.25) || (pMeta.brakeAmount > 0.45 && spd > 130)) {
        if (Math.random() < dt * 28) {
          spawnParticles(p.x - p.facingX * 8, p.y - p.facingY * 8, 1.5, '#cbd5e1', 2, 55, 0.24);
        }
      }

      if (spd > 10) {
        p.animPhase += dt * spd * 0.068;
      } else if (worldMove.mag > 0.05) {
        p.facingX = worldMove.x;
        p.facingY = worldMove.y;
      }
    }

    function updateHumanPlayer(dt) {
      updateHumanPlayerWithInput(controlledPlayer, readLocalHumanInput(), dt);
    }

    function updateAwayHumanPlayer(dt) {
      if (!v21IsOnlineHost() || !awayControlledPlayer) return;
      updateHumanPlayerWithInput(awayControlledPlayer, Net.remoteInput, dt);
    }

    // V23: shared AI helpers (same math as the old per-frame closures, no per-frame allocation)
    const _aiTeamOut = [], _aiOppOut = [], _aiOppDefs = [];
    function aiClampX(v) { return Math.max(-PITCH.halfLen + 100, Math.min(PITCH.halfLen - 100, v)); }
    function aiClampY(v) { return Math.max(-PITCH.halfWid + 110, Math.min(PITCH.halfWid - 110, v)); }
    function aiChaseClampX(v) { return Math.max(-PITCH.halfLen + 18, Math.min(PITCH.halfLen - 18, v)); }
    function aiChaseClampY(v) { return Math.max(-PITCH.halfWid + 18, Math.min(PITCH.halfWid - 18, v)); }

    function updateAIPlayer(p, dt) {
      const diff = difficultyForTeam(p.team);
      const diffName = difficultyNameForTeam(p.team);
      const isHard = isHardDifficultyName(diffName);
      const tacticFx = tacticEffectFor(p.team);
      const paceMult = teamPaceMult(p.team);
      p.sprintActive = false;
      p.jockeying = false;
      p.shielding = false;

      if ((p.stumbleTimer || 0) > 0) {
        p.stumbleTimer = Math.max(0, p.stumbleTimer - dt);
        stepMomentumPhysics(p, 0, 0, 4, 8, 6, dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        clampPlayerToPitch(p);
        return;
      }

      if (p.slideTimer > 0) {
        p.slideTimer = Math.max(0, p.slideTimer - dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        clampPlayerToPitch(p);
        checkSlideTackleHit(p);
        return;
      }

      if (p.role === 'gk') {
        const ownGoalX = p.team === 'home' ? -PITCH.halfLen + PITCH.gkLine : PITCH.halfLen - PITCH.gkLine;
        const boxMinX = p.team === 'home' ? -PITCH.halfLen : PITCH.halfLen - PITCH.boxDepth;
        const boxMaxX = p.team === 'home' ? -PITCH.halfLen + PITCH.boxDepth : PITCH.halfLen;
        const boxHalfWid = PITCH.boxHalfWid;
        const forwardSign = p.team === 'home' ? 1 : -1;

        // If GK has gathered/claimed the ball, pause ~0.6s to scan and distribute up to halfway line
        if (ball.owner === p) {
          p.diveTimer = 0;
          p.diveDirY = 0;
          p.gkHoldTimer = (p.gkHoldTimer || 0) + dt;
          stepMomentumPhysics(p, 0, 0, 10, 12, 10, dt);
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          clampPlayerToPitch(p);

          const teammates = players.filter(tm => tm.team === p.team && tm.role === 'outfield');
          const opponents = players.filter(op => op.team !== p.team && op.role === 'outfield');

          let bestTeammate = null;
          let bestScore = -Infinity;
          for (const tm of teammates) {
            // Prefer teammates positioned anywhere from penalty box up to the halfway line
            const relToHalfway = p.team === 'home' ? tm.x : -tm.x;
            const inDistributionBand = relToHalfway >= -PITCH.halfLen + 15 * PITCH.scale && relToHalfway <= 25 * PITCH.scale;
            let nearestOppDist = Infinity;
            for (const op of opponents) {
              nearestOppDist = Math.min(nearestOppDist, Math.hypot(tm.x - op.x, tm.y - op.y));
            }
            const score = (inDistributionBand ? 140 : 40) + Math.min(180, nearestOppDist / PITCH.scale) - (Math.abs(tm.y) / PITCH.scale) * 0.15;
            if (score > bestScore) {
              bestScore = score;
              bestTeammate = tm;
            }
          }

          if (p.gkHoldTimer >= 0.6) {
            p.gkHoldTimer = 0;
            let dirX = forwardSign;
            let dirY = 0;
            let passSpeed = 490;
            let liftVz = 55;

            if (bestTeammate) {
              const leadXLimit = 20 * PITCH.scale;
              const clampedLeadX = p.team === 'home'
                ? Math.min(leadXLimit, bestTeammate.x + bestTeammate.vx * 0.24)
                : Math.max(-leadXLimit, bestTeammate.x + bestTeammate.vx * 0.24);
              const leadY = Math.max(-PITCH.halfWid + 32 * PITCH.scale, Math.min(PITCH.halfWid - 32 * PITCH.scale, bestTeammate.y + bestTeammate.vy * 0.24));
              const dx = clampedLeadX - p.x;
              const dy = leadY - p.y;
              const dist = Math.hypot(dx, dy) || 1;
              dirX = dx / dist;
              dirY = dy / dist;
              passSpeed = Math.max(410, Math.min(620, dist * 2.35));
              liftVz = dist > 900 ? 110 : 32;
            } else {
              // No outfield option: punt safely toward open space near halfway line
              const openLaneY = (p.y >= 0 ? -1 : 1) * 95 * PITCH.scale;
              const targetX = forwardSign * 15 * PITCH.scale;
              const dx = targetX - p.x;
              const dy = openLaneY - p.y;
              const dist = Math.hypot(dx, dy) || 1;
              dirX = dx / dist;
              dirY = dy / dist;
              passSpeed = 575;
              liftVz = 135;
            }

            if (diff.aiPassError > 0) {
              const err = (Math.random() - 0.5) * 2 * diff.aiPassError * 0.7;
              const c = Math.cos(err), s = Math.sin(err);
              const ex = dirX * c - dirY * s;
              const ey = dirX * s + dirY * c;
              dirX = ex; dirY = ey;
            }

            notifyTouch(p);
            ball.owner = null;
            ball.lastTouchTeam = p.team;
            ball.lastTouchPlayerId = p.id;
            ball.pickupCooldown = 0.18;
            ball.x = p.x + dirX * 18;
            ball.y = p.y + dirY * 18;
            ball.z = Math.max(3, liftVz > 75 ? 10 : 3);
            ball.vx = dirX * passSpeed;
            ball.vy = dirY * passSpeed;
            ball.vz = liftVz;
            ball.spin = 0;

            p.facingX = dirX;
            p.facingY = dirY;
            p.kickMaxTimer = 0.28;
            p.kickTimer = p.kickMaxTimer;
            p.kickPower = 0.65;
            gameState.stats[p.team].passes++;
            lastPassInfo = { team: p.team, fromId: p.id, targetId: bestTeammate ? bestTeammate.id : null, time: 0, resolved: false };
            sfx.playKick(0.65);

                          if (p.team === 'home' && bestTeammate) {
                switchControlledPlayer(bestTeammate);
              } else if (v21IsOnlineHost() && p.team === 'away' && bestTeammate && bestTeammate.role === 'outfield') {
                awayControlledPlayer = bestTeammate;
              }
          } else if (bestTeammate) {
            const fl = Math.hypot(bestTeammate.x - p.x, bestTeammate.y - p.y) || 1;
            p.facingX = (bestTeammate.x - p.x) / fl;
            p.facingY = (bestTeammate.y - p.y) / fl;
          }
          return;
        }

        p.gkHoldTimer = 0;

        // GK reaction delay: holds position briefly after a shot (longer on Easy)
        if ((p.gkReactTimer || 0) > 0) p.gkReactTimer = Math.max(0, p.gkReactTimer - dt);
        if ((p.gkRecoverTimer || 0) > 0) p.gkRecoverTimer = Math.max(0, p.gkRecoverTimer - dt);
        const gkReacting = (p.gkReactTimer || 0) > 0;

        if (p.diveTimer > 0) {
          p.diveTimer = Math.max(0, p.diveTimer - dt);
          const diveBoost = isHard ? 1.12 : 1.0;
          const diveVelY = p.diveDirY * diff.gkDiveSpeed * diveBoost * Math.min(1, p.diveTimer / 0.35);
          const dxHome = ownGoalX - p.x;
          p.vx = dxHome * 6.5;
          p.vy = diveVelY;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          clampPlayerToPitch(p);
          // V8: keep the dive low and inside the goal mouth, in front of the net
          const diveLineX = p.team === 'home' ? -PITCH.halfLen + PITCH.diveLine : PITCH.halfLen - PITCH.diveLine;
          if (p.team === 'home') p.x = Math.max(p.x, diveLineX); else p.x = Math.min(p.x, diveLineX);
          p.y = Math.max(-PITCH.goalHalfWid + 16, Math.min(PITCH.goalHalfWid - 16, p.y));
          if (p.diveTimer === 0) {
            p.diveDirY = 0;
            p.vx = 0;
            p.vy = 0;
          }
          p.facingX = forwardSign;
          p.facingY = 0;
          return;
        }

        p.diveDirY = 0;

        // Sweep & claim loose or slow-rolling balls inside the penalty box if not firmly shielded
        const ballInBox = ball.x >= boxMinX && ball.x <= boxMaxX && Math.abs(ball.y) <= boxHalfWid;
        const ballSpeed = Math.hypot(ball.vx, ball.vy);
        const rollingTowardGoal = p.team === 'home' ? ball.vx < 35 : ball.vx > -35;
        const shieldingOpponent = players.find(
          op => op.team !== p.team && op.role === 'outfield' && Math.hypot(op.x - ball.x, op.y - ball.y) < 50
        );
        const canSweepBall = !ball.owner
          && !gkReacting
          && ballInBox
          && ball.z < 34
          && !shieldingOpponent
          && (ballSpeed < 245 || rollingTowardGoal);

        // Lateral positioning along goal line; V22 adds a near-post bias (FC 26 keeper positioning).
        const lateralTrackGain = isHard ? 0.86 : 0.78;
        let desiredX = ownGoalX;
        const lineY = Math.max(-PITCH.goalHalfWid + 24, Math.min(PITCH.goalHalfWid - 24, ball.y * lateralTrackGain));
        const gkSide = ball.y >= 0 ? 1 : -1;
        const nearPostW = Math.abs(ball.y) > 30 ? Math.min(0.28, 0.08 + (Math.abs(ball.y) / PITCH.halfWid) * 0.18) : 0;
        const nearPostY = gkSide * (PITCH.goalHalfWid - 20);
        let desiredY = Math.max(-PITCH.goalHalfWid + 22, Math.min(PITCH.goalHalfWid - 22, lineY * (1 - nearPostW) + nearPostY * nearPostW));
        let maxGkSpeed = diff.gkMaxSpeed * 1.15 * ((p.gkRecoverTimer || 0) > 0 ? 0.45 : 1);

        if (canSweepBall) {
          desiredX = Math.max(boxMinX + 12, Math.min(boxMaxX - 12, ball.x + ball.vx * 0.08));
          desiredY = Math.max(-boxHalfWid + 16, Math.min(boxHalfWid - 16, ball.y + ball.vy * 0.08));
          maxGkSpeed = diff.gkMaxSpeed * 1.28;
        }

        if (gkReacting) {
          desiredX = ownGoalX;
          desiredY = p.y;
          maxGkSpeed = diff.gkMaxSpeed * 0.25;
        }

        const dx = desiredX - p.x;
        const dy = desiredY - p.y;
        const dist = Math.hypot(dx, dy);
        const trackRate = diff.gkTrackRate;
        const speed = Math.min(maxGkSpeed, dist * trackRate);
        const safeDist = dist || 1;
        stepMomentumPhysics(p, (dx / safeDist) * speed, (dy / safeDist) * speed, 12.5, 10.5, 13.5, dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        clampPlayerToPitch(p);

        if (canSweepBall && dist > 8) {
          p.facingX = dx / safeDist;
          p.facingY = dy / safeDist;
        } else {
          p.facingX = forwardSign;
          p.facingY = 0;
        }
        if (Math.hypot(p.vx, p.vy) > 8) p.animPhase += dt * 7.5;
        return;
      }

      if (runSkill(p, dt)) return;

      p.aiThinkTimer = (p.aiThinkTimer || 0) - dt;
      const think = p.aiThinkTimer <= 0;
      const hasBall = ball.owner === p;
      const attackDir = p.team === 'home' ? 1 : -1;
      const halfLen = PITCH.halfLen;
      const halfWid = PITCH.halfWid;
      const enemyGoalX = attackDir * halfLen;
      const ownGoalX = -enemyGoalX;
      const distToEnemyGoal = Math.hypot(enemyGoalX - p.x, p.y);
      const teamForm = formationFor(p.team).slots;
      const base = teamForm[p.slot] || teamForm[0];
      const isCentralDef = base.position === 'DEF' && (p.slot === 2 || Math.abs(base.ny) < 0.34);
      const baseX = attackDir * base.nx * halfLen;
      const baseY = attackDir * base.ny * halfWid;
      // V12 fix: chasers may go right up to the paint so loose balls near the touchlines/goal line never deadlock.
      const clampX = aiClampX, clampY = aiClampY, chaseClampX = aiChaseClampX, chaseClampY = aiChaseClampY;
      const ballProgress = Math.max(-1, Math.min(1, (ball.x * attackDir) / halfLen));
      const ballAtt = ball.x * attackDir;
      const carrierNow = ball.owner;
      // V23: reuse three scratch arrays instead of allocating three filtered arrays for every AI player every frame.
      _aiTeamOut.length = 0; _aiOppOut.length = 0; _aiOppDefs.length = 0;
      for (let pli = 0; pli < players.length; pli++) {
        const pl = players[pli];
        if (pl.role !== 'outfield') continue;
        if (pl.team === p.team) _aiTeamOut.push(pl);
        else { _aiOppOut.push(pl); if (pl.position === 'DEF') _aiOppDefs.push(pl); }
      }
      const teamOut = _aiTeamOut, oppOut = _aiOppOut, oppDefs = _aiOppDefs;
      let oppBackAtt = halfLen - 520;
      if (oppDefs.length) {
        oppBackAtt = oppDefs[0].x * attackDir;
        for (let odi = 1; odi < oppDefs.length; odi++) { const v = oppDefs[odi].x * attackDir; if (v < oppBackAtt) oppBackAtt = v; }
      }
      // V13 (FC-style): the defence holds a compact, narrow block with a back line on an offside line.
      // V19: mentality and pressing move that line higher or lower.
      const ownLineBase = Math.max(-halfLen + 520, Math.min(-160, ballAtt - 520));
      const ownLineAtt = Math.max(-halfLen + 320, Math.min(40, ownLineBase + tacticFx.lineShift));
      const wideSign = base.ny > 0.2 ? 1 : base.ny < -0.2 ? -1 : 0;
      const ballSideSign = Math.abs(ball.y) < 120 ? 0 : (ball.y > 0 ? 1 : -1);
      // V13 (FC-style) attacking shape: full-backs and wide mids hold width, FWD waits on the last defender's
      // shoulder and runs in behind, AM supports the carrier, CB covers behind the ball.
      const attackShapeTarget = () => {
        let xAtt, y;
        if (base.position === 'FWD') {
          const shoulder = Math.max(-halfLen + 300, Math.min(halfLen - 320, oppBackAtt));
          const running = p.runTimer > 0;
          xAtt = running ? Math.min(halfLen - 280, shoulder + 300) : Math.min(shoulder - 24, halfLen - 280);
          xAtt = Math.max(xAtt, ballAtt + 40);
          const channelSign = wideSign !== 0 ? wideSign : (p.y >= 0 ? 1 : -1);
          y = clampY(baseY * 0.35 + channelSign * 210 + (ball.y - baseY) * 0.08);
        } else if (base.position === 'AM') {
          const carrierX = carrierNow ? carrierNow.x : ball.x;
          xAtt = Math.max(-0.06 * halfLen, Math.min(halfLen - 420, carrierX * attackDir + 170));
          y = clampY(baseY * 0.55 + ball.y * 0.42);
        } else if (base.position === 'MID') {
          // Wide midfielders hold width in attack (hug the touchline), tucking slightly on the far side.
          const width = halfWid * (0.72 + 0.08 * Math.max(0, ballProgress));
          const farSide = ballSideSign !== 0 && wideSign !== 0 && ballSideSign !== wideSign;
          y = clampY(wideSign * width * (farSide ? 0.92 : 1.0));
          xAtt = Math.max(-0.30 * halfLen, Math.min(0.64 * halfLen, ballAtt * 0.85 + 0.04 * halfLen));
        } else if (isCentralDef) {
          xAtt = Math.max(-0.72 * halfLen, Math.min(-0.02 * halfLen, ballAtt * 0.42 - 0.24 * halfLen));
          y = clampY(baseY + ball.y * 0.16);
        } else {
          // Full-backs overlap on their flank when play is on their side; otherwise tuck in and stay safe.
          const onBallSide = ballSideSign === wideSign || ballSideSign === 0;
          const overlap = onBallSide && ballProgress > 0.10 && (p.runTimer > 0 || (carrierNow && Math.hypot(carrierNow.x - p.x, carrierNow.y - p.y) < 520));
          xAtt = overlap
            ? Math.max(-0.16 * halfLen, Math.min(0.42 * halfLen, ballAtt + 100))
            : Math.max(-0.62 * halfLen, Math.min(0.12 * halfLen, ballAtt * 0.55 - 0.18 * halfLen));
          y = clampY(wideSign * halfWid * (onBallSide ? 0.70 : 0.44) + (ball.y - wideSign * halfWid * 0.5) * 0.08);
        }
        // V19 mentality: push attackers, midfielders and defenders further forward or drop them deeper.
        if (base.position === 'FWD' || base.position === 'AM') xAtt += tacticFx.push * 0.90;
        else if (base.position === 'MID') xAtt += tacticFx.push * 0.65;
        else xAtt += tacticFx.push * 0.35;
        xAtt = Math.max(-halfLen + 140, Math.min(halfLen - (base.position === 'FWD' ? 120 : 220), xAtt));
        return [clampX(attackDir * xAtt), clampY(y)];
      };

      let targetX = p.aiTargetX;
      let targetY = p.aiTargetY;
      let wantSprint = false;
      let defending = false;

      // A pass is on its way to this player: move onto the ball (reaction time depends on difficulty).
      const receivingPass = !hasBall && !ball.owner && lastPassInfo && !lastPassInfo.resolved &&
        lastPassInfo.team === p.team && lastPassInfo.targetId === p.id &&
        lastPassInfo.time < 3.0 && lastPassInfo.time >= diff.aiReactionDelay * 0.25;

      if (receivingPass) {
        p.aiPresser = false; p.aiChasing = true;
        const bd = Math.hypot(ball.x - p.x, ball.y - p.y);
        const bSpd = Math.hypot(ball.vx, ball.vy);
        const leadT = bSpd > 25 ? Math.min(0.55, bd / Math.max(120, bSpd + 150)) : 0;
        targetX = chaseClampX(ball.x + ball.vx * leadT);
        targetY = chaseClampY(ball.y + ball.vy * leadT);
        p.aiTargetX = targetX; p.aiTargetY = targetY;
        wantSprint = p.stamina > 10 && diffName !== 'easy' && bd > 45;
      } else if (hasBall) {
        // Carrier: drive toward goal, weave past pressure
        p.aiPresser = false;
        const weavePhase = (p.slot + 1) * 1.7;
        p.aiWeaveDir = Math.sin(performance.now() * 0.001 * (isHard ? 3.8 : 2.8) + weavePhase) >= 0 ? 1 : -1;
        targetX = clampX(enemyGoalX - attackDir * (isHard ? 85 : 100) * PITCH.scale);
        targetY = clampY(p.y + p.aiWeaveDir * diff.aiDribbleWeave);
        // V15: keep the ball in bounds: steer inside when close to a touchline
        const sideRoom = PITCH.halfWid - Math.abs(p.y);
        if (sideRoom < 120) targetY = clampY(p.y - Math.sign(p.y || 1) * 150);
        wantSprint = distToEnemyGoal > (isHard ? 140 : 180) * PITCH.scale && p.stamina > (isHard ? 16 : 24);
        p.aiTargetX = targetX; p.aiTargetY = targetY;

        if (think) {
          p.aiThinkTimer = diff.aiReactionDelay + Math.random() * diff.aiThinkVariance;
          const nearestDef = oppOut.reduce((best, o) => {
            const d = Math.hypot(o.x - p.x, o.y - p.y);
            return (!best || d < best.d) ? { o, d } : best;
          }, null);
          const nearDef = nearestDef && nearestDef.d < (isHard ? 200 : 160) ? nearestDef.o : null;
          const nearD = nearestDef ? nearestDef.d : Infinity;

          // 1) Shot decision
          if (distToEnemyGoal < diff.aiShootRange && Math.random() < diff.aiShotDecision) {
            performShot(p, diff.aiShotPower + Math.random() * 0.18);
            return;
          }

          // 2) Skill move under pressure
          if (nearDef && nearD < (isHard ? 175 : 140) && Math.random() < diff.aiSkillChance) {
            const skills = diffName === 'easy'
              ? ['feint_cut', 'chop_drag']
              : diffName === 'medium'
                ? ['roulette', 'feint_cut', 'chop_drag']
                : ['roulette', 'feint_cut', 'chop_drag', 'rainbow_flick'];
            triggerSkillMove(p, skills[Math.floor(Math.random() * skills.length)]);
            p.aiThinkTimer = Math.min(p.aiThinkTimer, diff.aiReactionDelay);
            return;
          }

          // 3) Mistake: heavy touch / loss of control (more common on Easy)
          if (Math.random() < diff.aiErrorRate * (nearDef ? 1 : 0.35)) {
            const ex = (Math.random() - 0.5) * 0.9;
            const hasFacing = Math.hypot(p.facingX, p.facingY) > 0.05;
            const fx = hasFacing ? p.facingX : attackDir;
            const fy = hasFacing ? p.facingY : 0;
            const c = Math.cos(ex), s = Math.sin(ex);
            const exX = fx * c - fy * s;
            const exY = fx * s + fy * c;
            const touchSpeed = 190 + Math.random() * 150;
            notifyTouch(p);
            ball.owner = null;
            ball.lastTouchTeam = p.team;
            ball.lastTouchPlayerId = p.id;
            ball.pickupCooldown = 0.30 + Math.random() * 0.22;
            ball.vx = exX * touchSpeed + p.vx * 0.25;
            ball.vy = exY * touchSpeed + p.vy * 0.25;
            ball.vz = 28;
            ball.spin = 0;
            p.kickMaxTimer = 0.24; p.kickTimer = 0.24; p.kickPower = 0.4;
            lastPassInfo = null;
            return;
          }

          // 4) Pass under pressure, or move the ball on
          const underPressure = nearDef && nearD < diff.aiPassPressureRadius;
          if ((underPressure && Math.random() < diff.aiPassUrgency) ||
              (Math.random() < (underPressure ? diff.aiPassUrge * 0.5 : diff.aiPassUrge))) {
            const throughOption = teamOut.some(tm => tm !== p && ((tm.x - p.x) * attackDir) > 200 &&
              (tm.runTimer > 0 || tm.oneTwoTimer > 0 || tm.position === 'FWD' || tm.position === 'AM'));
            const tryThrough = throughOption && ballProgress > -0.35 && Math.random() < diff.aiThroughChance;
            performPass(p, tryThrough, tryThrough ? (diff.aiThroughPower || 0) : 0);
            return;
          }
        }
      } else if (!ball.owner) {
        // Loose ball or ball in flight
        if (think) {
          p.aiThinkTimer = diff.aiReactionDelay + Math.random() * diff.aiThinkVariance;
          p.aiPresser = false;
          const eligible = ball.restartNoTouchPlayerId ? teamOut.filter(tm => tm.id !== ball.restartNoTouchPlayerId) : teamOut;
          const sortedByBall = [...(eligible.length ? eligible : teamOut)].sort(
            (a, b) => Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y)
          );
          const rank = sortedByBall.indexOf(p);
          const lead = diff.aiLooseLead;
          const chaseX = chaseClampX(ball.x + ball.vx * lead);
          const chaseY = chaseClampY(ball.y + ball.vy * lead);
          const distBall = Math.hypot(p.x - ball.x, p.y - ball.y);
          const chaseSecond = rank === 1 && (diff.aiSecondChase >= 0.8 || (diff.aiSecondChase >= 0.4 && distBall < 520));
          if (rank === 0 || chaseSecond || ((p.cornerAttackTimer || 0) > 0 && ball.restartNoTouchPlayerId !== p.id)) {
            p.aiTargetX = chaseX; p.aiTargetY = chaseY;
            p.aiChasing = true;
          } else {
            const [tx, ty] = attackShapeTarget();
            p.aiTargetX = tx; p.aiTargetY = ty;
            p.aiChasing = false;
          }
        }
        targetX = p.aiTargetX; targetY = p.aiTargetY;
        const dChase = Math.hypot(ball.x - p.x, ball.y - p.y);
        wantSprint = p.aiChasing && p.stamina > (isHard ? 12 : 18) && (isHard || dChase > 60 * PITCH.scale);
      } else {
        const carrier = ball.owner;
        if (carrier.team === p.team) {
          // Team has the ball: take up role-based attacking shape / support runs
          defending = false;
          if (think) {
            p.aiThinkTimer = diff.aiReactionDelay + Math.random() * diff.aiThinkVariance;
            p.aiPresser = false;
            p.aiChasing = false;
            const running = p.runTimer > 0;
            // FC-style: forwards/AM make runs in behind without a manual trigger; wide mids overlap late.
            const runRole = base.position === 'FWD' || base.position === 'AM' || (base.position === 'MID' && ballProgress > 0.12);
            if (!running && runRole && ballProgress > -0.08 && Math.random() < Math.min(0.9, diff.aiRunChance * 0.16 * tacticFx.mentality.run)) {
              p.runTimer = 0.85 + Math.random() * 0.85;
            }
            let tx, ty;
            if ((p.runTimer > 0 || p.oneTwoTimer > 0) && base.position !== 'DEF') {
              // Run into space ahead of the ball, staying beyond the last defender's shoulder.
              const runDepth = p.oneTwoTimer > 0 ? 170 : 300;
              tx = clampX(carrier.x + attackDir * runDepth);
              tx = Math.min(tx, enemyGoalX - attackDir * 0.12 * halfLen);
              if (p.oneTwoTimer > 0) tx = (carrier.x + tx) * 0.5;
              const sideSign = wideSign !== 0 ? wideSign : (p.y >= ball.y ? 1 : -1);
              ty = clampY(p.y * 0.55 + sideSign * 70 + (ball.y - p.y) * 0.10);
            } else {
              [tx, ty] = attackShapeTarget();
              // Support run: closest midfielder/attacker to the carrier offers a short option beside the ball.
              const supportCandidates = teamOut.filter(tm => tm !== p && tm !== carrier && tm.position !== 'FWD' && tm.position !== 'DEF');
              supportCandidates.sort((a, b) => Math.hypot(a.x - carrier.x, a.y - carrier.y) - Math.hypot(b.x - carrier.x, b.y - carrier.y));
              const isSupport = base.position !== 'DEF' && base.position !== 'FWD' &&
                (supportCandidates.length === 0 || Math.hypot(p.x - carrier.x, p.y - carrier.y) <= Math.hypot(supportCandidates[0].x - carrier.x, supportCandidates[0].y - carrier.y) + 25);
              if (isSupport) {
                const sideSign = p.y >= carrier.y ? 1 : -1;
                tx = clampX(carrier.x + attackDir * 150 + carrier.vx * 0.35);
                ty = clampY(carrier.y + sideSign * 135 + carrier.vy * 0.2);
              }
              if (Math.hypot(tx - carrier.x, ty - carrier.y) < 130) {
                tx = clampX(tx + attackDir * 150);
                ty = clampY(ty + (p.y >= ball.y ? 1 : -1) * 120);
              }
              // Move away from a marker into open space (vision scales with difficulty)
              let nearOppD = Infinity, nearOppX = 0, nearOppY = 0;
              for (const o of oppOut) {
                const od = Math.hypot(o.x - tx, o.y - ty);
                if (od < nearOppD) { nearOppD = od; nearOppX = o.x; nearOppY = o.y; }
              }
              if (nearOppD < 150) {
                let ax = attackDir, ay = p.y >= 0 ? 0.5 : -0.5;
                if (nearOppD > 1) { ax = (tx - nearOppX) / nearOppD; ay = (ty - nearOppY) / nearOppD; }
                tx = clampX(tx + ax * diff.aiOpenShift);
                ty = clampY(ty + ay * diff.aiOpenShift);
              }
            }
            p.aiTargetX = tx; p.aiTargetY = ty;
          }
          targetX = p.aiTargetX; targetY = p.aiTargetY;
          wantSprint = p.runTimer > 0 && p.stamina > 12;
        } else {
          // Opponent has the ball: press, cover, mark and tackle
          defending = true;
          if (think) {
            p.aiThinkTimer = diff.aiReactionDelay + Math.random() * diff.aiThinkVariance;
            const sortedDef = [...teamOut].sort(
              (a, b) => Math.hypot(a.x - carrier.x, a.y - carrier.y) - Math.hypot(b.x - carrier.x, b.y - carrier.y)
            );
            const rank = sortedDef.indexOf(p);
            const carrierIsGk = carrier.role === 'gk';
            const secondPressOrder = p.team === 'home' && keysDown.has('KeyE');
            // V19 high press: the second defender doubles up on the ball carrier.
            const highDouble = tacticFx.pressing.double && !secondPressOrder && rank === 1 && !carrierIsGk &&
              Math.hypot(p.x - carrier.x, p.y - carrier.y) < 620;
            const isPresser = rank === 0 || (secondPressOrder && rank <= 1) || highDouble;
            const isSecond = !isPresser && rank === 1;
            const faceBall = () => {
              const bdx = ball.x - p.x, bdy = ball.y - p.y;
              const bd = Math.hypot(bdx, bdy) || 1;
              p.facingX = bdx / bd; p.facingY = bdy / bd;
            };
            let tx, ty;
            let pressSprint = false;
            p.aiPresser = false;
            p.aiMarkId = null;

            if (isPresser && !carrierIsGk) {
              p.aiPresser = true;
              const lead = diff.aiPressLead;
              const cx = carrier.x + carrier.vx * lead;
              const cy = carrier.y + carrier.vy * lead;
              const gx = ownGoalX - cx, gy = 0 - cy;
              const gl = Math.hypot(gx, gy) || 1;
              const cushion = diff.aiPressCushion * (secondPressOrder ? 0.72 : 1) * tacticFx.pressing.cushion;
              tx = clampX(cx + (gx / gl) * cushion);
              ty = clampY(cy + (gy / gl) * cushion);
              const gap = Math.hypot(carrier.x - p.x, carrier.y - p.y);
              const ballD = Math.hypot(ball.x - p.x, ball.y - p.y);
              const pressRange = tacticFx.pressing.cushion < 0.9 ? 640 : (tacticFx.pressing.cushion > 1.1 ? 420 : 560);
              pressSprint = p.stamina > 14 && gap < pressRange;
              // V15: occasional shirt pull / push when pressing shoulder-to-shoulder
              if (gap < PULL_FOUL_RANGE && carrier.role !== 'gk' && !(carrier.skillTimer > 0) && gameState.phase === 'playing') {
                if (Math.random() < dt * PULL_FOUL_RATE * foulDifficultyMult(p)) {
                  faceBall();
                  p.vx *= 0.3; p.vy *= 0.3;
                  awardFoul(p, carrier, carrier.x, carrier.y, { tackle: 'pull', severity: 'normal' });
                  return;
                }
              }
              const freeBall = carrier.role !== 'gk' && !(carrier.skillTimer > 0);
              if (freeBall && ballD <= STAND_TACKLE_REACH && p.tackleCooldown <= 0 && Math.random() < Math.min(0.98, diff.aiTackleAttempt * teamTackleMult(p.team))) {
                faceBall();
                performStandTackle(p);
                return;
              }
              const escaping = (carrier.vx * (ownGoalX - p.x) + carrier.vy * (0 - p.y)) > 0 && Math.hypot(carrier.vx, carrier.vy) > 120;
              if (freeBall && escaping && p.slideCooldown <= 0 && p.stamina > 10 &&
                  gap >= diff.aiSlideMinGap && gap <= diff.aiSlideMaxGap && Math.random() < diff.aiSlideAttempt) {
                faceBall();
                performSlideTackle(p);
                return;
              }
            } else if (isSecond && !carrierIsGk) {
              // Cover the most dangerous pass lane; Hard doubles up when the carrier is close to goal
              const oppSorted = [...oppOut].filter(o => o !== carrier).sort(
                (a, b) => Math.hypot(a.x - ownGoalX, a.y) - Math.hypot(b.x - ownGoalX, b.y)
              );
              const danger = oppSorted[0];
              const gap = Math.hypot(carrier.x - p.x, carrier.y - p.y);
              if (danger) {
                tx = clampX((carrier.x + danger.x) * 0.5 + (ownGoalX - (carrier.x + danger.x) * 0.5) * 0.06);
                ty = clampY((carrier.y + danger.y) * 0.5);
              } else {
                tx = clampX((carrier.x + ownGoalX) * 0.5);
                ty = clampY(carrier.y * 0.5);
              }
              if (diff.aiSecondChase >= 0.8 && gap < 360 && Math.hypot(carrier.x - ownGoalX, carrier.y) < halfLen * 0.8) {
                const gx = ownGoalX - carrier.x, gy = 0 - carrier.y;
                const gl = Math.hypot(gx, gy) || 1;
                tx = clampX(carrier.x + (gx / gl) * diff.aiPressCushion);
                ty = clampY(carrier.y + (gy / gl) * diff.aiPressCushion);
                p.aiPresser = true;
              }
              pressSprint = p.stamina > 16 && gap < 480;
            } else {
              // Mark an opponent goal-side, or hold defensive shape
              const threats = [...oppOut].sort(
                (a, b) => Math.hypot(a.x - ownGoalX, a.y) - Math.hypot(b.x - ownGoalX, b.y)
              );
              const markers = teamOut
                .filter(pl => pl !== sortedDef[0] && pl !== sortedDef[1])
                .sort((a, b) => Math.hypot(a.x - ownGoalX, a.y) - Math.hypot(b.x - ownGoalX, b.y));
              let markOpp = null;
              const used = new Set();
              for (const m of markers) {
                let best = null, bestScore = Infinity;
                for (const o of threats) {
                  if (used.has(o.id)) continue;
                  const dy = Math.abs(o.y - m.y) * 0.9;
                  const dx = Math.abs(o.x - m.x) * 0.35;
                  const roleBonus = (m.position === 'DEF' && o.position === 'FWD') ? -260 : ((m.position === 'MID' && o.position !== 'FWD') ? -90 : 0);
                  const sc = dy + dx + roleBonus;
                  if (sc < bestScore) { bestScore = sc; best = o; }
                }
                if (best) {
                  if (m === p) markOpp = best;
                  used.add(best.id);
                }
              }
              const tight = diff.aiMarkTightness;
              const outletRole = base.position === 'FWD' || base.position === 'AM';
              const isBack = base.position === 'DEF';
              // Forwards and the AM stay high as an outlet instead of following defenders upfield.
              if (outletRole && markOpp && Math.hypot(markOpp.x - ownGoalX, markOpp.y) > halfLen * 0.95) {
                markOpp = null;
              }
              if (markOpp && Math.hypot(markOpp.x - ownGoalX, markOpp.y) < halfLen * 1.18) {
                const markAtt = markOpp.x * attackDir;
                const goalSide = tight > 0.8 ? 44 : tight > 0.5 ? 58 : 78;
                if (isBack) {
                  // Mark the runner goal-side, but hold the offside line unless the runner has already beaten it.
                  tx = clampX(attackDir * Math.max(ownLineAtt, markAtt - goalSide));
                } else {
                  tx = clampX(attackDir * (markAtt - goalSide - 12));
                }
                ty = clampY(markOpp.y - Math.sign(markOpp.y || 1) * Math.min(40, Math.abs(markOpp.y) * 0.18) * tight);
                p.aiMarkId = markOpp.id;
              } else if (isBack) {
                // Back line holds the offside line as a unit, shifting toward the ball side.
                const lineShift = base.slot === 2 ? 0 : (wideSign !== 0 && ballSideSign === wideSign ? 34 : 0);
                tx = clampX(attackDir * (ownLineAtt + lineShift));
                ty = clampY(wideSign !== 0 ? wideSign * halfWid * 0.52 + ball.y * 0.18 : ball.y * 0.32);
              } else if (base.position === 'MID') {
                // Compact midfield line: narrow, ball-side, between the ball and own goal.
                const midAtt = Math.max(ownLineAtt + 130, Math.min(0.12 * halfLen, ballAtt * 0.46 + 0.01 * halfLen));
                tx = clampX(attackDir * midAtt);
                ty = clampY(wideSign * halfWid * 0.48 + ball.y * 0.24);
              } else {
                // Outlet: stay high and narrow on the far side of the ball.
                const outletNorm = Math.max(-0.02, Math.min(0.40, ballAtt * 0.42 / halfLen + 0.12));
                tx = clampX(attackDir * outletNorm * halfLen);
                ty = clampY(baseY * 0.70 + ball.y * 0.16);
              }
              pressSprint = p.stamina > 20 && Math.hypot(tx - p.x, ty - p.y) > 120;
            }
            p.aiTargetX = tx; p.aiTargetY = ty;
            p.aiPressSprint = pressSprint;
          }
          targetX = p.aiTargetX; targetY = p.aiTargetY;
          wantSprint = p.aiPressSprint && p.stamina > 12;
          if (!wantSprint && p.stamina > 25 && Math.hypot(targetX - p.x, targetY - p.y) > 250 && Math.hypot(carrier.x - p.x, carrier.y - p.y) < 500) {
            wantSprint = true;
          }
        }
      }

      // Separation repulsion so players never merge onto the exact same point
      let sepX = 0;
      let sepY = 0;
      for (const other of players) {
        if (other === p || (defending && other === ball.owner)) continue;
        const dx = p.x - other.x;
        const dy = p.y - other.y;
        const dist = Math.hypot(dx, dy);
        const minSep = 64;
        if (dist > 0.01 && dist < minSep) {
          const push = ((minSep - dist) / minSep) * 145;
          sepX += (dx / dist) * push;
          sepY += (dy / dist) * push;
        }
      }

      // V17: tired bots sprint less. Below 40 stamina they only sprint in short bursts.
      if (wantSprint && p.stamina < 40) {
        p.sprintGate = (p.sprintGate || 0) - dt;
        if (p.sprintGate <= 0) { p.sprintGate = 0.9; p.sprintOpen = !p.sprintOpen; }
        if (!p.sprintOpen) wantSprint = false;
      }
      const sprinting = !!(wantSprint && p.stamina > 10);
      p.sprintActive = sprinting;

      // V22: AI stays on its feet and jockeys when pressing in front of the carrier; carriers auto-shield close pressure.
      if (hasBall) {
        let nd = Infinity;
        for (const op of players) {
          if (!op || op.team === p.team || op.role === 'gk' || op.onPitch === false) continue;
          const d = Math.hypot(op.x - p.x, op.y - p.y);
          if (d < nd) nd = d;
        }
        p.shielding = nd < 50;
      } else if (p.aiPresser && carrierNow && Math.hypot(carrierNow.x - p.x, carrierNow.y - p.y) < 155) {
        p.jockeying = true;
      }

      const defFloor = DEFEND_SPEED_FLOOR[diffName] || 0.9;
      const speedMult = defending ? Math.max(diff.aiSpeedMult, defFloor) : diff.aiSpeedMult;
      p.runSpeedRef = 196 * speedMult * paceMult;
      const maxSpeed = (sprinting ? 255 : 196) * speedMult * paceMult * fatigueSpeedMult(p);
      const dx = targetX - p.x;
      const dy = targetY - p.y;
      const dist = Math.hypot(dx, dy);
      const moveScale = Math.min(1, dist / 28);

      const desiredVx = (dist > 1 ? (dx / dist) * maxSpeed * moveScale : 0) + sepX;
      const desiredVy = (dist > 1 ? (dy / dist) * maxSpeed * moveScale : 0) + sepY;

      const aiAccel = 6.8 + diff.aiSpeedMult * 3.4;
      const aiDecel = 6.5 + diff.aiSpeedMult * 2.4;
      const aiTurn = 7.8 + diff.aiSpeedMult * 4.2;
      stepMomentumPhysics(p, desiredVx, desiredVy, aiAccel, aiDecel, aiTurn, dt);

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      clampPlayerToPitch(p);

      const aiMeta = getMotionMeta(p);
      const spd = Math.hypot(p.vx, p.vy);
      if (spd > 210 && Math.abs(aiMeta.turnInertia) > 0.32 && Math.random() < dt * 18) {
        spawnParticles(p.x - p.facingX * 6, p.y - p.facingY * 6, 1.5, '#cbd5e1', 1, 45, 0.22);
      }
      if (spd > 10) {
        p.animPhase += dt * spd * 0.065;
      }
    }


