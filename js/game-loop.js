// isoSoccer V23 - Replay buffer, stepSimulation, main loop and startup listeners.
    // =========================================================================
    // 8. MAIN SIMULATION & ANIMATION LOOP
    // =========================================================================
    let lastTimestamp = 0;

    const replay = { frames: [], t: 0, pool: [] };
    const KEYS = ['x','y','vx','vy','facingX','facingY','animPhase','kickTimer','skillTimer','skillType','skillDur','slideTimer','diveTimer','diveDirY','stumbleTimer'];
    function record(dt) {
      // V23: reuse frame objects and value rows instead of allocating them every frame (same data and trim rule).
      let f = replay.pool.length ? replay.pool.pop() : { dt: 0, b: [0, 0, 0, 0, 0], p: [] };
      f.dt = dt;
      f.b[0] = ball.x; f.b[1] = ball.y; f.b[2] = ball.z; f.b[3] = ball.vx; f.b[4] = ball.vy;
      for (let pi = 0; pi < players.length; pi++) {
        const p = players[pi];
        let row = f.p[pi];
        if (!row) row = f.p[pi] = new Array(KEYS.length);
        for (let ki = 0; ki < KEYS.length; ki++) row[ki] = p[KEYS[ki]];
      }
      f.p.length = players.length;
      replay.frames.push(f);
      let total = 0;
      for (let i = 0; i < replay.frames.length; i++) total += replay.frames[i].dt;
      while (total > 2.5) { const old = replay.frames.shift(); total -= old.dt; replay.pool.push(old); }
    }
    function stepReplay(dt) {
      replay.t += dt * 0.5;
      let acc = 0;
      const f = replay.frames.find(fr => (acc += fr.dt) >= replay.t);
      if (!f) {
        for (let i = 0; i < replay.frames.length; i++) replay.pool.push(replay.frames[i]);
        replay.frames.length = 0;
        if (checkMatchEndConditions()) return;
        resetPositionsForKickoff(gameState.lastScorer === 'home' ? 'away' : 'home');
        startCountdown('KICKOFF', 'goal', COUNTDOWN_LENGTH);
        return;
      }
      [ball.x, ball.y, ball.z, ball.vx, ball.vy] = f.b;
      // V8: never show the ball beyond the net during a replay
      if (Math.abs(ball.x) > PITCH.halfLen && Math.abs(ball.y) < PITCH.goalHalfWid) {
        const netX = PITCH.halfLen + PITCH.goalDepth - ball.radius - 10;
        ball.x = Math.max(-netX, Math.min(netX, ball.x));
        ball.y = Math.max(-PITCH.goalHalfWid + ball.radius + 4, Math.min(PITCH.goalHalfWid - ball.radius - 4, ball.y));
        ball.z = Math.min(ball.z, PITCH.goalHeight - ball.radius - 2);
      }
      ball.owner = null; ball.trail = [];
      f.p.forEach((vals, i) => { if (players[i]) KEYS.forEach((k, j) => players[i][k] = vals[j]); });
    }

    function stepSimulation(dt) {
      // V21 online: the guest renders host snapshots, and the host freezes while paused or disconnected.
      if (Net.inMatch && Net.role === 'guest') { v21GuestStep(dt); return; }
      if (Net.inMatch && Net.role === 'host' && (Net.disconnected || Net.matchPaused)) {
        updateCameraTracking(dt);
        return;
      }
      const setupVisible = !_hudEl('setupOverlay').classList.contains('hidden');
      if (setupVisible) {
        updateCameraTracking(dt);
        return;
      }

      // V19 countdown: players and ball stay frozen; no stamina drain, no match clock, no matchElapsed.
      // The setup overlay check above already pauses the countdown while the pause menu is open.
      if (gameState.phase === 'countdown') {
        const cd = gameState.countdown;
        if (cd && cd.active) {
          cd.time = Math.max(0, cd.time - dt);
          if (cd.time <= 0) endCountdown();
          else { updateCountdownUI(); updateHUD(); updateCameraTracking(dt); }
        } else {
          gameState.phase = 'playing';
        }
        return;
      }

      const simDt = dt * (SPEED_MULTIPLIERS[gameState.gameSpeed] || 1.0);

      // V17: match clock for stamina pacing / bot subs, and the sub notice timer
      if (gameState.phase === 'playing' || gameState.phase === 'restart' || gameState.phase === 'goal_celebration' || gameState.phase === 'replay') {
        gameState.matchElapsed = (gameState.matchElapsed || 0) + dt;
        if (gameState.goldenGoal) gameState.goldenGoalTime = (gameState.goldenGoalTime || 0) + dt;
      }
      if (gameState.subNotice && gameState.subNotice.timer > 0) gameState.subNotice.timer = Math.max(0, gameState.subNotice.timer - dt);

      if (gameState.bannerTimer > 0) gameState.bannerTimer = Math.max(0, gameState.bannerTimer - dt);
      if (gameState.shakeTime > 0) gameState.shakeTime = Math.max(0, gameState.shakeTime - dt);
      if (gameState.refDecision && gameState.refDecision.timer > 0) gameState.refDecision.timer = Math.max(0, gameState.refDecision.timer - dt);
      if (dribbleState.skillCooldown > 0) dribbleState.skillCooldown = Math.max(0, dribbleState.skillCooldown - simDt);

      for (const p of players) {
        if (p.slideCooldown > 0) p.slideCooldown = Math.max(0, p.slideCooldown - simDt);
        if (p.skillCooldown > 0) p.skillCooldown = Math.max(0, p.skillCooldown - simDt);
        if (p.tackleCooldown > 0) p.tackleCooldown = Math.max(0, p.tackleCooldown - simDt);
        if (p.runTimer > 0) p.runTimer = Math.max(0, p.runTimer - simDt);
        if (p.oneTwoTimer > 0) p.oneTwoTimer = Math.max(0, p.oneTwoTimer - simDt);
        if (p.cornerAttackTimer > 0) p.cornerAttackTimer = Math.max(0, p.cornerAttackTimer - simDt);
        if (p.effortCd > 0) p.effortCd = Math.max(0, p.effortCd - simDt);
        if (p.ballHeaderCd > 0) p.ballHeaderCd = Math.max(0, p.ballHeaderCd - simDt);
        if (p.deflectCd > 0) p.deflectCd = Math.max(0, p.deflectCd - simDt);
        if (p.gkRecoverTimer > 0) p.gkRecoverTimer = Math.max(0, p.gkRecoverTimer - simDt);
        if (p.kickTimer > 0) {
          p.kickTimer = Math.max(0, p.kickTimer - simDt);
          if (p.kickTimer === 0) p.kickPower = 0.5;
        }
        if (p.skillTimer > 0) {
          p.skillTimer = Math.max(0, p.skillTimer - simDt);
          if (p.skillTimer === 0) {
            p.skillType = null;
            p.skillCooldown = 0.5;
          }
        } else if (p.skillType) {
          p.skillType = null;
        }
      }

      if (gameState.phase === 'playing') {
        if (shotCharge.active) {
          if (!controlledPlayer || ball.owner !== controlledPlayer) {
            shotCharge.active = false;
            shotCharge.power = 0;
          } else {
            shotCharge.power = Math.min(1, shotCharge.power + simDt * 1.15);
          }
        }
        if (passCharge.active) {
          if (!controlledPlayer || ball.owner !== controlledPlayer) {
            cancelPassCharge();
          } else {
            passCharge.power = Math.min(1, passCharge.power + simDt * 2.4); // ~0.42s to full power
          }
        }

        if (gameState.mode === 'timed3' && !gameState.goldenGoal && gameState.gameMode !== 'practice') {
          gameState.clock = Math.max(0, gameState.clock - dt);
          if (gameState.clock === 0) {
            if (gameState.score.home === gameState.score.away) {
              gameState.goldenGoal = true;
              startCountdown('GOLDEN GOAL', 'golden', COUNTDOWN_LENGTH);
              return;
            } else {
              finishMatch();
              return;
            }
          }
        }

        updateHumanPlayer(simDt);
        if (v21IsOnlineHost()) updateAwayHumanPlayer(simDt);
        for (const p of players) {
          if (p === controlledPlayer) continue;
          if (v21IsOnlineHost() && p === awayControlledPlayer) continue;
          updateAIPlayer(p, simDt);
        }
        v22UpdateShielding();
        v22ResolvePlayerCollisions(simDt);
        updateAllStamina(dt);
        updateBotSubs(dt);
        updateBallPhysics(simDt);
        if (gameState.phase === 'playing') {
          updateOffsideTimers(simDt);
          checkMatchEndConditions();
        }
      } else if (gameState.phase === 'restart') {
        stepRestart(simDt, dt);
        updateOffsideTimers(simDt);
      } else if (gameState.phase === 'goal_celebration') {
        stepGoalCelebration(simDt);
        recoverAllStamina(dt);
        updateBallPhysics(simDt);
        gameState.celebrationTimer = Math.max(0, gameState.celebrationTimer - dt);
        if (gameState.celebrationTimer === 0) {
          gameState.phase = 'replay';
          gameState.bannerTimer = 0;
          replay.t = 0;
        }
      } else if (gameState.phase === 'replay') {
        stepReplay(dt);
        recoverAllStamina(dt);
      }

      if (gameState.phase === 'playing' || gameState.phase === 'goal_celebration') record(dt);
      updateReferee(simDt);
      sfx.crowd(gameState.phase === 'goal_celebration' ? 0.3 : 0.07);

      for (let i = slideMarks.length - 1; i >= 0; i--) {
        slideMarks[i].life -= dt;
        if (slideMarks[i].life <= 0) slideMarks.splice(i, 1);
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.life -= simDt;
        if (pt.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        pt.x += pt.vx * simDt;
        pt.y += pt.vy * simDt;
        pt.z = Math.max(0, pt.z + pt.vz * simDt);
        pt.vz -= 320 * simDt;
      }

      for (let i = floatingPopups.length - 1; i >= 0; i--) {
        const pop = floatingPopups[i];
        pop.life -= dt;
        pop.z += 22 * dt;
        if (pop.life <= 0) floatingPopups.splice(i, 1);
      }

      updateHUD();
      updateCameraTracking(dt);
    }

    let _prevOverlayPaused = false;
    function mainLoop(timestamp) {
      if (document.hidden) { lastTimestamp = 0; window.requestAnimationFrame(mainLoop); return; }
      if (!lastTimestamp) lastTimestamp = timestamp;
      const rawDt = (timestamp - lastTimestamp) / 1000;
      lastTimestamp = timestamp;
      const dt = Math.max(0.001, Math.min(0.05, rawDt));

      const loopStart = performance.now();
      stepSimulation(dt);
      v21NetTick(rawDt);
      const overlayPaused = !_hudEl('setupOverlay').classList.contains('hidden')
        || !_hudEl('gameoverOverlay').classList.contains('hidden');
      if (overlayPaused && !_prevOverlayPaused) menuNeedsDraw = true;
      _prevOverlayPaused = overlayPaused;
      const readyOrFailed = !!(window.iso3DReady || window.iso3DError);
      if (!overlayPaused || menuNeedsDraw || (readyOrFailed && !menuRendered3D)) {
        renderFrame();
        if (overlayPaused) { menuNeedsDraw = false; if (readyOrFailed) menuRendered3D = true; }
        else menuRendered3D = readyOrFailed;
      }
      gfxFrameTick(loopStart, performance.now() - loopStart, overlayPaused);
      window.requestAnimationFrame(mainLoop);
    }

    window.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      lastTimestamp = 0;
      menuNeedsDraw = true;
      gfxResetPerf(30);
    });

    window.addEventListener('DOMContentLoaded', () => {
      loadV19Session();
      injectV19UI();
      injectV20UI();
      injectV21UI();
      buildV19UI();
      buildV20UI();
      bindV19UI();
      bindV20UI();
      bindV21UI();
      applySessionToGame({ clearOverrides: true });
      resizeCanvas();
      refreshTeamSelectUI();
      refreshTacticsUI();
      resetMatch(false);
      refreshV20UI();
      window.requestAnimationFrame(mainLoop);
    });
  