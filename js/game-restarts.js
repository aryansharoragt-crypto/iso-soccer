// isoSoccer V23 - Restarts: throw-ins, corners, goal kicks, free kicks, penalties, referee movement.
    function startRestart(type, team, x, y, opts) {
      opts = opts || {};
      const rs = restartState;
      rs.active = true;
      rs.type = type;
      rs.team = team;
      rs.state = 'setup';
      rs.x = x; rs.y = y;
      rs.elapsed = 0;
      rs.setupTimer = 0;
      rs.readyTimer = 0;
      rs.isOffside = !!opts.isOffside;
      rs.wall = [];
      rs.takerId = null;
      rs.keeperId = null;

      shotCharge.active = false; shotCharge.power = 0;
      cancelPassCharge();
      clearOffsideState();

      ball.owner = null;
      ball.x = x; ball.y = y; ball.z = 0;
      ball.vx = 0; ball.vy = 0; ball.vz = 0; ball.spin = 0;
      ball.pickupCooldown = 0.3;
      ball.flickLanding = false;
      ball.trail = [];
      ball.restartNoTouchPlayerId = null;
      lastPassInfo = null;

      for (const p of players) {
        p.slideTimer = 0; p.stumbleTimer = 0; p.skillTimer = 0; p.skillType = null;
        p.runTimer = 0; p.oneTwoTimer = 0; p.diveTimer = 0; p.gkHoldTimer = 0; p.gkReactTimer = 0;
        p.vx *= 0.2; p.vy *= 0.2; p.jockeying = false;
      }

      gameState.phase = 'restart';
      const outfield = players.filter(p => p.team === team && p.role === 'outfield');
      const gk = players.find(p => p.team === team && p.role === 'gk');
      let taker = null;
      if (type === 'goal_kick') {
        taker = gk || outfield[0];
      } else if (type === 'penalty') {
        const pref = { FWD: 0, AM: 1, MID: 2, DEF: 3 };
        taker = outfield.slice().sort((a, b) => {
          const pa = pref[a.position] ?? 3, pb = pref[b.position] ?? 3;
          return pa - pb || Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y);
        })[0];
      } else {
        taker = outfield.slice().sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
      }
      if (!taker) taker = gk || players.find(p => p.team === team) || players[0];
      rs.takerId = taker ? taker.id : null;
      rs.takerSpot = restartTakerSpot(rs);
      const oppGk = players.find(p => p.team !== team && p.role === 'gk');
      rs.keeperId = type === 'penalty' && oppGk ? oppGk.id : null;
      if (type === 'free_kick') computeFreeKickWall(rs);

      if (team === 'home' && taker && controlledPlayer) controlledPlayer = taker;
      if (v21IsOnlineHost() && team === 'away' && taker && awayControlledPlayer) awayControlledPlayer = taker;

      const teamName = team === 'home' ? 'HOME' : 'AWAY';
      const labels = {
        throw_in: 'THROW-IN', corner: 'CORNER', goal_kick: 'GOAL KICK',
        free_kick: rs.isOffside ? 'OFFSIDE' : 'FREE KICK', penalty: 'PENALTY'
      };
      if (type === 'penalty') gameState.stats[team].penalties = (gameState.stats[team].penalties || 0) + 1;
      else if (type === 'corner') gameState.stats[team].corners = (gameState.stats[team].corners || 0) + 1;
      else if (type === 'throw_in') gameState.stats[team].throwIns = (gameState.stats[team].throwIns || 0) + 1;
      else if (type === 'goal_kick') gameState.stats[team].goalKicks = (gameState.stats[team].goalKicks || 0) + 1;
      else if (type === 'free_kick' && !rs.isOffside) gameState.stats[team].freeKicks = (gameState.stats[team].freeKicks || 0) + 1;

      let decisionText = opts.decisionText;
      if (!decisionText) {
        if (rs.isOffside) decisionText = `OFFSIDE — ${teamName} FREE KICK`;
        else if (type === 'penalty') decisionText = `PENALTY — ${teamName}`;
        else decisionText = `${labels[type] || 'RESTART'} — ${teamName}`;
      }
      gameState.refDecision = {
        text: decisionText,
        hint: '',
        card: opts.card || null,
        team: team,
        timer: opts.cardTimer || 0
      };

      if (opts.card) {
        showBanner(opts.card === 'red' ? 'RED CARD!' : 'YELLOW CARD!', opts.cardSub || decisionText,
          opts.card === 'red' ? '#ef4444' : '#facc15', 2.0);
      } else if (rs.isOffside) {
        showBanner('OFFSIDE!', `${teamName} FREE KICK`, '#facc15', 1.4);
      } else {
        const sub = type === 'penalty' ? `${teamName} PENALTY` : `${teamName} BALL`;
        showBanner(labels[type] || 'RESTART', sub, type === 'penalty' ? '#facc15' : '#00e5ff', 1.4);
      }
      if (type === 'penalty' || type === 'free_kick') sfx.playWhistle(false);
      updateHUD();
    }

    function handleBallOut(kind, x, y, sideSign) {
      if (gameState.phase !== 'playing') return;
      const lastTeam = ball.lastTouchTeam || 'home';
      shotCharge.active = false; shotCharge.power = 0;
      cancelPassCharge();
      clearOffsideState();
      ball.owner = null; ball.vx = 0; ball.vy = 0; ball.vz = 0; ball.z = 0; ball.trail = [];
      lastPassInfo = null;

      if (kind === 'touchline') {
        const team = lastTeam === 'home' ? 'away' : 'home';
        const sx = Math.max(-PITCH.halfLen + 60, Math.min(PITCH.halfLen - 60, x));
        const sy = sideSign * (PITCH.halfWid - 4);
        startRestart('throw_in', team, sx, sy, {});
        spawnPopup(sx, sy, 40, 'OUT!', '#94a3b8', 0.7);
      } else {
        // Goal line: defending team at that end is the one whose own goal is there.
        const defendingTeam = sideSign > 0 ? 'away' : 'home';
        const attackingTeam = sideSign > 0 ? 'home' : 'away';
        if (lastTeam === defendingTeam) {
          const cornerSign = y >= 0 ? 1 : -1;
          const sx = sideSign * (PITCH.halfLen - 31);
          const sy = cornerSign * (PITCH.halfWid - 31);
          startRestart('corner', attackingTeam, sx, sy, {});
          spawnPopup(sx, sy, 40, 'CORNER!', '#38bdf8', 0.7);
        } else {
          const sx = sideSign * (PITCH.halfLen - 150);
          startRestart('goal_kick', defendingTeam, sx, 0, {});
          spawnPopup(sx, 0, 40, 'GOAL KICK', '#94a3b8', 0.7);
        }
      }
    }
    // -------- Bots and players understand every restart: shape, wall, box crowd, penalty arc
    function restartTargetFor(p, rs) {
      const attackDir = rs.team === 'home' ? 1 : -1;
      const enemyGoalX = attackDir * PITCH.halfLen;
      const clampX = v => Math.max(-PITCH.halfLen + 34, Math.min(PITCH.halfLen - 34, v));
      const clampY = v => Math.max(-PITCH.halfWid + 34, Math.min(PITCH.halfWid - 34, v));
      const ownGoalDir = p.team === 'home' ? -1 : 1;
      const gk = p.role === 'gk';
      const restartForm = formationFor(p.team).slots;
      const base = restartForm[p.slot] || restartForm[0];
      const formX = (p.team === 'home' ? 1 : -1) * base.nx * PITCH.halfLen;
      const formY = (p.team === 'home' ? 1 : -1) * base.ny * PITCH.halfWid;

      if (rs.takerId && p.id === rs.takerId) return { x: rs.takerSpot.x, y: rs.takerSpot.y };

      if (rs.type === 'throw_in') {
        const side = rs.y >= 0 ? 1 : -1;
        if (gk) return { x: ownGoalDir * (PITCH.halfLen - PITCH.gkLine), y: 0 };
        const offerA = { x: clampX(rs.x + attackDir * 130), y: clampY(side * (PITCH.halfWid - 150)) };
        const offerB = { x: clampX(rs.x - attackDir * 120), y: clampY(side * (PITCH.halfWid - 200)) };
        const offerC = { x: clampX(rs.x + attackDir * 400), y: clampY(side * (PITCH.halfWid - 170)) };
        if (p.team === rs.team) {
          const mates = players.filter(q => q.team === p.team && q.role === 'outfield' && q.id !== rs.takerId)
            .sort((a, b) => Math.hypot(a.x - rs.x, a.y - rs.y) - Math.hypot(b.x - rs.x, b.y - rs.y));
          const rank = mates.indexOf(p);
          if (rank === 0) return offerA;
          if (rank === 1) return offerB;
          if (rank === 2) return offerC;
          return { x: clampX(formX * 0.78 + rs.x * 0.22), y: clampY(formY * 0.78 + rs.y * 0.18) };
        }
        const markers = players.filter(q => q.team === p.team && q.role === 'outfield')
          .sort((a, b) => Math.hypot(a.x - rs.x, a.y - rs.y) - Math.hypot(b.x - rs.x, b.y - rs.y));
        const mRank = markers.indexOf(p);
        if (mRank === 0) return { x: clampX(offerA.x + attackDir * 62), y: clampY(offerA.y - side * 12) };
        if (mRank === 1) return { x: clampX(offerB.x + attackDir * 62), y: clampY(offerB.y - side * 8) };
        if (mRank === 2) return { x: clampX(offerC.x + attackDir * 62), y: clampY(offerC.y) };
        return { x: clampX(formX * 0.80 + rs.x * 0.20), y: clampY(formY * 0.80 + rs.y * 0.16) };
      }

      if (rs.type === 'corner') {
        const sideSign = Math.sign(rs.x) || attackDir;
        const cornerSign = Math.sign(rs.y) || 1;
        if (gk) {
          if (p.team !== rs.team) return { x: ownGoalDir * (PITCH.halfLen - 26), y: 0 };
          return { x: ownGoalDir * (PITCH.halfLen - PITCH.gkLine), y: 0 };
        }
        if (p.team === rs.team) {
          // Rank-based roles so the box stays crowded even when the forward takes the corner.
          const mates = players.filter(q => q.team === p.team && q.role === 'outfield' && q.id !== rs.takerId)
            .sort((a, b) => a.slot - b.slot);
          const rank = mates.indexOf(p);
          switch (rank) {
            case 0: return { x: clampX(sideSign * (PITCH.halfLen - 150)), y: clampY(cornerSign * (PITCH.goalHalfWid * 0.35)) };
            case 1: return { x: clampX(sideSign * (PITCH.halfLen - 300)), y: clampY(-cornerSign * 95) };
            case 2: return { x: clampX(sideSign * (PITCH.halfLen - 365)), y: clampY(cornerSign * 150) };
            case 3: return { x: clampX(sideSign * (PITCH.halfLen - 235)), y: clampY(-cornerSign * 60) };
            case 4: return { x: clampX(rs.x - sideSign * 150), y: clampY(rs.y - cornerSign * 125) };
            case 5: return { x: clampX(sideSign * 210), y: clampY(-cornerSign * 150) };
            default: return { x: clampX(sideSign * 60), y: clampY(cornerSign * 60) };
          }
        }
        switch (p.slot) {
          case 6: return { x: clampX(sideSign * (PITCH.halfLen - 820)), y: 0 };
          case 0: return { x: clampX(sideSign * (PITCH.halfLen - 520)), y: clampY(-cornerSign * 180) };
          case 4: return { x: clampX(sideSign * (PITCH.halfLen - 92)), y: clampY(cornerSign * 58) };
          case 5: return { x: clampX(sideSign * (PITCH.halfLen - 185)), y: clampY(-cornerSign * 42) };
          case 1: return { x: clampX(sideSign * (PITCH.halfLen - 280)), y: clampY(cornerSign * 90) };
          case 3: return { x: clampX(sideSign * (PITCH.halfLen - 390)), y: clampY(-cornerSign * 125) };
          case 2:
          default: return { x: clampX(sideSign * (PITCH.halfLen - 150)), y: clampY(-cornerSign * 20) };
        }
      }

      if (rs.type === 'goal_kick') {
        const spotX = rs.x;
        if (p.team === rs.team) {
          switch (p.slot) {
            case 1: return { x: clampX(spotX + attackDir * 235), y: clampY(-PITCH.boxHalfWid + 85) };
            case 3: return { x: clampX(spotX + attackDir * 235), y: clampY(PITCH.boxHalfWid - 85) };
            case 2: return { x: clampX(spotX + attackDir * 345), y: 0 };
            case 4: return { x: clampX(attackDir * 160), y: clampY(-PITCH.halfWid + 430) };
            case 5: return { x: clampX(attackDir * 160), y: clampY(PITCH.halfWid - 430) };
            case 0: return { x: clampX(attackDir * 520), y: clampY(-90) };
            case 6:
            default: return { x: clampX(attackDir * 790), y: clampY(150) };
          }
        }
        // Opponents must stay outside the penalty area until the ball is in play.
        const minPressX = spotX + attackDir * (PITCH.boxDepth - 150 + 26);
        switch (p.slot) {
          case 6: return { x: clampX(minPressX + attackDir * 30), y: clampY(-130) };
          case 0: return { x: clampX(minPressX + attackDir * 70), y: clampY(110) };
          case 4: return { x: clampX(minPressX + attackDir * 190), y: clampY(-PITCH.halfWid * 0.42) };
          case 5: return { x: clampX(minPressX + attackDir * 190), y: clampY(PITCH.halfWid * 0.42) };
          case 1: case 3: return { x: clampX(minPressX + attackDir * 250), y: clampY((p.slot === 1 ? -1 : 1) * PITCH.halfWid * 0.4) };
          case 2: return { x: clampX(minPressX + attackDir * 180), y: 0 };
          default: return { x: clampX(minPressX + attackDir * 230), y: 0 };
        }
      }

      if (rs.type === 'free_kick') {
        const dGoal = Math.hypot(enemyGoalX - rs.x, 0 - rs.y);
        if (gk) {
          if (p.team === rs.team) return { x: -attackDir * (PITCH.halfLen - PITCH.gkLine), y: 0 };
          const ky = Math.max(-PITCH.goalHalfWid + 26, Math.min(PITCH.goalHalfWid - 26, rs.y * 0.18));
          return { x: enemyGoalX - attackDir * 26, y: ky };
        }
        if (p.team !== rs.team) {
          const wIdx = rs.wall.indexOf(p.id);
          if (wIdx >= 0) {
            const n = rs.wall.length;
            const off = (wIdx - (n - 1) / 2) * 44;
            return {
              x: clampX(rs.wallCenter.x + rs.wallPerp.x * off),
              y: clampY(rs.wallCenter.y + rs.wallPerp.y * off)
            };
          }
          if (dGoal < 1250) {
            const mates = players.filter(q => q.team === p.team && q.role === 'outfield' && !rs.wall.includes(q.id))
              .sort((a, b) => a.slot - b.slot);
            const rank = mates.indexOf(p);
            const attackers = players.filter(q => q.team === rs.team && q.role === 'outfield' && q.id !== rs.takerId)
              .sort((a, b) => Math.hypot(a.x - enemyGoalX, a.y) - Math.hypot(b.x - enemyGoalX, b.y));
            const mark = attackers[rank % Math.max(1, attackers.length)];
            if (mark) {
              return {
                x: clampX(mark.x - attackDir * 62),
                y: clampY(mark.y + (rs.y >= 0 ? 1 : -1) * 14)
              };
            }
          }
          return { x: clampX(formX * 0.85 + rs.x * 0.15), y: clampY(formY * 0.85 + rs.y * 0.15) };
        }
        if (dGoal < 1450) {
          const atkMates = players.filter(q => q.team === p.team && q.role === 'outfield' && q.id !== rs.takerId)
            .sort((a, b) => a.slot - b.slot);
          const rank = atkMates.indexOf(p);
          switch (rank) {
            case 0: return { x: clampX(enemyGoalX - attackDir * 200), y: clampY(-rs.y * 0.2 + 70) };
            case 1: return { x: clampX(enemyGoalX - attackDir * 310), y: clampY(-90) };
            case 2: return { x: clampX(enemyGoalX - attackDir * 190), y: clampY(-rs.y * 0.2 - 70) };
            case 3: return { x: clampX(rs.x - attackDir * 90), y: clampY(rs.y >= 0 ? rs.y + 110 : rs.y - 110) };
            case 4: return { x: clampX(rs.x - attackDir * 130), y: clampY(rs.y >= 0 ? rs.y - 70 : rs.y + 70) };
            case 5: return { x: clampX(enemyGoalX - attackDir * 460), y: clampY(130) };
            default: return { x: clampX(0), y: clampY(rs.y >= 0 ? -140 : 140) };
          }
        }
        return { x: clampX(formX * 0.85 + rs.x * 0.15), y: clampY(formY * 0.85 + rs.y * 0.15) };
      }

      if (rs.type === 'penalty') {
        if (gk) {
          if (p.team !== rs.team) return { x: enemyGoalX - attackDir * 20, y: 0 };
          return { x: -attackDir * (PITCH.halfLen - PITCH.gkLine), y: 0 };
        }
        const others = players.filter(q => q.role === 'outfield' && q.id !== rs.takerId)
          .sort((a, b) => (a.team === 'home' ? 0 : 1) - (b.team === 'home' ? 0 : 1) || a.slot - b.slot);
        const idx = Math.max(0, others.indexOf(p));
        const n = others.length;
        const t = n > 1 ? (idx / (n - 1)) * 2 - 1 : 0;
        const ang = t * 0.92;
        const radius = 438 + (idx % 2) * 26;
        return {
          x: clampX(rs.x - attackDir * Math.cos(ang) * radius),
          y: clampY(Math.sin(ang) * radius * 0.95 + (idx % 2 ? 12 : -12))
        };
      }

      return { x: formX, y: formY };
    }

    function moveTowardPoint(p, tx, ty, dt, opts) {
      opts = opts || {};
      const dx = tx - p.x, dy = ty - p.y;
      const dist = Math.hypot(dx, dy);
      const slow = opts.slowRadius || 26;
      const maxSpd = opts.maxSpeed || (dist > 260 ? 258 : 205);
      if (dist < 3) {
        stepMomentumPhysics(p, 0, 0, 9, 11, 10, dt);
        p.x += p.vx * dt; p.y += p.vy * dt;
        clampPlayerToPitch(p);
        return;
      }
      const moveScale = Math.min(1, dist / slow);
      const desiredVx = (dx / dist) * maxSpd * moveScale;
      const desiredVy = (dy / dist) * maxSpd * moveScale;
      stepMomentumPhysics(p, desiredVx, desiredVy, 9, 10, 11, dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      clampPlayerToPitch(p);
      const spd = Math.hypot(p.vx, p.vy);
      if (spd > 10) p.animPhase += dt * spd * 0.065;
    }

    function updateRestartPlayer(p, dt, rs) {
      const target = restartTargetFor(p, rs);
      moveTowardPoint(p, target.x, target.y, dt);
      // Face the ball once nearly set.
      const d = Math.hypot(rs.x - p.x, rs.y - p.y);
      if (Math.hypot(p.vx, p.vy) < 34 && d > 1) {
        const fx = (rs.x - p.x) / d, fy = (rs.y - p.y) / d;
        const bl = 1 - Math.exp(-10 * dt);
        p.facingX += (fx - p.facingX) * bl;
        p.facingY += (fy - p.facingY) * bl;
        const fl = Math.hypot(p.facingX, p.facingY) || 1;
        p.facingX /= fl; p.facingY /= fl;
      }
      p.jockeying = false;
    }

    function updateRestartTaker(p, dt, rs) {
      const ts = rs.takerSpot;
      const dist = Math.hypot(ts.x - p.x, ts.y - p.y);
      if (dist > 8) {
        moveTowardPoint(p, ts.x, ts.y, dt, { maxSpeed: 236, slowRadius: 18 });
      } else {
        stepMomentumPhysics(p, 0, 0, 10, 12, 11, dt);
        p.x += p.vx * dt; p.y += p.vy * dt;
        clampPlayerToPitch(p);
      }
      if (dist < 90) {
        let fx = 0, fy = 0;
        if (rs.type === 'throw_in') { fy = rs.y >= 0 ? -1 : 1; fx = attackFx(rs) * 0.35; }
        else if (rs.type === 'corner') {
          const sideSign = Math.sign(rs.x) || 1, cornerSign = Math.sign(rs.y) || 1;
          fx = -sideSign * 0.5; fy = -cornerSign;
        } else if (rs.type === 'free_kick' || rs.type === 'penalty') {
          const gx = (attackFx(rs) > 0 ? PITCH.halfLen : -PITCH.halfLen) - rs.x;
          const gy = (rs.type === 'penalty' ? 0 : 0) - rs.y;
          const gl = Math.hypot(gx, gy) || 1;
          fx = gx / gl; fy = gy / gl;
        } else {
          fx = attackFx(rs); fy = 0;
        }
        const fl = Math.hypot(fx, fy) || 1;
        fx /= fl; fy /= fl;
        const bl = 1 - Math.exp(-12 * dt);
        p.facingX += (fx - p.facingX) * bl;
        p.facingY += (fy - p.facingY) * bl;
        const f2 = Math.hypot(p.facingX, p.facingY) || 1;
        p.facingX /= f2; p.facingY /= f2;
      }
      p.jockeying = false;
    }

    function attackFx(rs) { return rs.team === 'home' ? 1 : -1; }

    function completeRestartTake() {
      const rs = restartState;
      if (gameState.phase !== 'restart' || !rs.active) return null;
      const info = { type: rs.type, team: rs.team, takerId: rs.takerId, isOffside: rs.isOffside };
      gameState.phase = 'playing';
      ball.restartNoTouchPlayerId = rs.takerId;
      rs.active = false;
      rs.state = 'taken';
      const dec = gameState.refDecision;
      if (!dec.card) { dec.text = ''; dec.hint = ''; dec.timer = 0; }
      for (const p of players) p.aiThinkTimer = 0.03 + Math.random() * 0.12;
      return info;
    }

    function stepRestart(simDt, rawDt) {
      const rs = restartState;
      if (!rs.active) { gameState.phase = 'playing'; return; }
      rs.elapsed += simDt;

      if (shotCharge.active) {
        if (!controlledPlayer || ball.owner !== controlledPlayer) { shotCharge.active = false; shotCharge.power = 0; }
        else shotCharge.power = Math.min(1, shotCharge.power + simDt * 1.15);
      }
      if (passCharge.active) {
        if (!controlledPlayer || ball.owner !== controlledPlayer) cancelPassCharge();
        else passCharge.power = Math.min(1, passCharge.power + simDt * 2.4);
      }

      // Clock keeps running during stoppages; expiry is handled when play resumes.
      if (gameState.mode === 'timed3' && !gameState.goldenGoal && gameState.gameMode !== 'practice') {
        gameState.clock = Math.max(0, gameState.clock - rawDt);
      }

      ball.owner = null;
      ball.x = rs.x; ball.y = rs.y; ball.z = 0;
      ball.vx = 0; ball.vy = 0; ball.vz = 0;

      let tk = players.find(p => p.id === rs.takerId);
      if (!tk) {
        const teamMates = players.filter(p => p.team === rs.team && p.role === 'outfield');
        const gk = players.find(p => p.team === rs.team && p.role === 'gk');
        const next = rs.type === 'goal_kick' ? (gk || teamMates[0]) : (teamMates[0] || gk);
        if (!next) { clearRestartState(); gameState.phase = 'playing'; return; }
        rs.takerId = next.id;
        rs.takerSpot = restartTakerSpot(rs);
        if (rs.team === 'home' && controlledPlayer) controlledPlayer = next;
        if (v21IsOnlineHost() && rs.team === 'away' && awayControlledPlayer) awayControlledPlayer = next;
        tk = next;
      }

      const distTaker = Math.hypot(rs.takerSpot.x - tk.x, rs.takerSpot.y - tk.y);
      const minSetup = rs.type === 'penalty' ? 0.85 : rs.type === 'throw_in' ? 0.25 : 0.5;
      const isHumanTaker = !!(tk && v21HumanTakerForTeam(rs.team) === tk);

      if (rs.state === 'setup') {
        rs.setupTimer += simDt;
        if (rs.elapsed >= minSetup && distTaker < 26) {
          rs.state = 'ready';
          rs.readyTimer = 0;
          if (rs.type === 'free_kick' || rs.type === 'penalty') ball.owner = tk;
        }
      } else if (rs.state === 'ready') {
        rs.readyTimer += simDt;
        if (rs.type === 'free_kick' || rs.type === 'penalty') ball.owner = tk;
        const autoDelay = rs.type === 'penalty' ? 2.6 : rs.type === 'throw_in' ? 2.6 : rs.type === 'corner' ? 2.8 : rs.type === 'goal_kick' ? 2.2 : 4.0;
        if (!isHumanTaker) {
          if (rs.readyTimer >= 0.38 + (rs.type === 'penalty' ? 0.35 : 0)) {
            executeRestart(tk);
            return;
          }
        } else if (rs.readyTimer >= autoDelay && !shotCharge.active && !passCharge.active) {
          executeRestart(tk); // short automatic throw / cross / goal kick / free kick / penalty
          return;
        }
      }

      if (rs.elapsed > 9) {
        tk.x = rs.takerSpot.x; tk.y = rs.takerSpot.y;
        executeRestart(tk);
        return;
      }

      for (const p of players) {
        if (rs.state === 'setup' && p.id === rs.takerId) {
          updateRestartTaker(p, simDt, rs);
        } else if (p === controlledPlayer) {
          updateHumanPlayer(simDt);
        } else if (v21IsOnlineHost() && p === awayControlledPlayer) {
          updateAwayHumanPlayer(simDt);
        } else if (p.id === rs.takerId) {
          updateRestartTaker(p, simDt, rs);
        } else {
          updateRestartPlayer(p, simDt, rs);
        }
      }
      // V17: everyone recovers stamina while waiting for the restart
      recoverAllStamina(rawDt);

      // Penalty: all other players must stay outside the penalty area and 9.15 m from the spot.
      if (rs.type === 'penalty' && rs.state !== 'taken') {
        const ad = attackFx(rs);
        const boxEdge = PITCH.halfLen - PITCH.boxDepth;
        for (const p of players) {
          if (p.role === 'gk' || p.id === rs.takerId) continue;
          let dx = p.x - rs.x, dy = p.y - rs.y;
          let d = Math.hypot(dx, dy);
          if (d < 402) {
            if (d < 0.01) { dx = 0; dy = 1; d = 1; }
            p.x = rs.x + (dx / d) * 404;
            p.y = rs.y + (dy / d) * 404;
          }
          if ((p.x * ad) > boxEdge && Math.abs(p.y) < PITCH.boxHalfWid) {
            p.x = ad * (boxEdge - 8);
          }
        }
      }
    }
    // -------- Taking restarts (bots and human)
    function handleRestartKeyDown(code) {
      const rs = restartState;
      if (!rs.active || gameState.phase !== 'restart' || rs.state !== 'ready') return;
      if (!controlledPlayer || controlledPlayer.id !== rs.takerId) return;
      if (rs.type === 'throw_in' || rs.type === 'corner' || rs.type === 'goal_kick') {
        if (code === 'KeyX' || code === 'Enter') takeRestartNow('pass');
        else if (code === 'Space') takeRestartNow('alt');
      } else if (rs.type === 'free_kick' || rs.type === 'penalty') {
        if (ball.owner !== controlledPlayer) return;
        if (code === 'Space') {
          cancelPassCharge();
          shotCharge.active = true;
          shotCharge.power = rs.type === 'penalty' ? 0.35 : 0.25;
        } else if (code === 'KeyX' || code === 'Enter') {
          startPassCharge(false);
        } else if (code === 'KeyR') {
          startPassCharge(true);
        }
      }
    }

    function takeRestartNow(mode) {
      if (v21IsOnlineGuestMatch()) { v21GuestSendAction('restart', { mode: mode || 'pass' }); return; }
      const rs = restartState;
      if (!rs.active || gameState.phase !== 'restart' || rs.state !== 'ready') return;
      const tk = players.find(p => p.id === rs.takerId);
      if (!tk) return;
      if (v21HumanTakerForTeam(rs.team) !== tk) return;
      if (rs.type === 'throw_in') takeThrowIn(tk, mode);
      else if (rs.type === 'corner') takeCorner(tk);
      else if (rs.type === 'goal_kick') takeGoalKick(tk, mode === 'alt');
    }

    function executeRestart(taker) {
      const rs = restartState;
      if (!rs.active || !taker) return;
      if (rs.type === 'throw_in') takeThrowIn(taker, 'pass');
      else if (rs.type === 'corner') takeCorner(taker);
      else if (rs.type === 'goal_kick') takeGoalKick(taker, pickGoalKickLong(taker));
      else if (rs.type === 'penalty') aiTakePenalty(taker);
      else if (rs.type === 'free_kick') aiTakeFreeKick(taker);
    }

    function takeThrowIn(taker, mode) {
      const rs = restartState;
      const side = rs.y >= 0 ? 1 : -1;
      const team = rs.team;
      const attackDir = team === 'home' ? 1 : -1;
      const diff = difficultyForTeam(team);
      const isAI = !v21IsHumanControlled(taker);
      const mates = players.filter(p => p.team === team && p.role === 'outfield' && p !== taker);
      let target = null, best = -Infinity;
      for (const tm of mates) {
        const dx = tm.x - taker.x, dy = tm.y - taker.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 90 || dist > 780) continue;
        if (Math.abs(tm.y) > PITCH.halfWid - 80 || Math.abs(tm.x) > PITCH.halfLen - 80) continue;
        let nearestOpp = 9999;
        for (const op of players) {
          if (op.team === team) continue;
          nearestOpp = Math.min(nearestOpp, Math.hypot(op.x - tm.x, op.y - tm.y));
        }
        let score = 260 - Math.abs(dist - 320) * 0.45 + ((tm.x - taker.x) * attackDir) * 0.12;
        score += Math.min(130, nearestOpp * 0.55);
        if (tm.position === 'FWD' || tm.position === 'MID') score += 30;
        if (score > best) { best = score; target = tm; }
      }
      let targetX, targetY;
      if (target) {
        targetX = target.x + (target.vx || 0) * 0.25;
        targetY = target.y + (target.vy || 0) * 0.25;
      } else {
        targetX = taker.x + attackDir * 300;
        targetY = taker.y - side * 300;
      }
      targetX = Math.max(-PITCH.halfLen + 80, Math.min(PITCH.halfLen - 80, targetX));
      targetY = Math.max(-PITCH.halfWid + 70, Math.min(PITCH.halfWid - 70, targetY));
      let dx = targetX - taker.x, dy = targetY - taker.y;
      let dist = Math.hypot(dx, dy) || 1;
      let dirX = dx / dist, dirY = dy / dist;
      // Never throw straight back out over the touchline.
      if (dirY * side > -0.3) {
        dirY = -side * 0.6;
        const l = Math.hypot(dirX, dirY) || 1;
        dirX /= l; dirY /= l;
      }
      if (isAI && diff.aiPassError > 0) {
        const err = (Math.random() - 0.5) * 2 * Math.min(0.22, diff.aiPassError * 2.2);
        const c = Math.cos(err), s = Math.sin(err);
        const ex = dirX * c - dirY * s, ey = dirX * s + dirY * c;
        dirX = ex; dirY = ey;
      }
      const throwSpeed = Math.max(280, Math.min(480, dist * 1.05 + 90));
      const vz = 195 + Math.min(70, dist * 0.12);
      completeRestartTake();
      ball.owner = null;
      ball.lastTouchTeam = team;
      ball.lastTouchPlayerId = taker.id;
      ball.x = taker.x + dirX * 14;
      ball.y = taker.y + dirY * 14;
      ball.z = 44;
      ball.vx = dirX * throwSpeed;
      ball.vy = dirY * throwSpeed;
      ball.vz = vz;
      ball.spin = 0;
      ball.pickupCooldown = 0.32;
      ball.flickLanding = false;
      lastPassInfo = target && target.id ? { team, fromId: taker.id, targetId: target.id, time: 0, resolved: false } : null;
      taker.facingX = dirX; taker.facingY = dirY;
      taker.kickMaxTimer = 0.28; taker.kickTimer = 0.28; taker.kickPower = 0.5;
      sfx.playKick(0.45);
      spawnPopup(taker.x, taker.y, 52, 'THROW-IN', '#38bdf8', 0.6);
      if (controlledPlayer === taker) {
        if (target && target.team === 'home' && players.includes(target)) controlledPlayer = target;
        else switchControlledPlayer();
      } else if (v21IsOnlineHost() && awayControlledPlayer === taker) {
        if (target && target.team === 'away' && players.includes(target)) awayControlledPlayer = target;
        else v21SwitchAwayControlledPlayer();
      }
    }

    function takeCorner(taker) {
      const rs = restartState;
      const team = rs.team;
      const sideSign = Math.sign(rs.x) || (team === 'home' ? 1 : -1);
      const cornerSign = Math.sign(rs.y) || 1;
      const diff = difficultyForTeam(team);
      const isAI = !v21IsHumanControlled(taker);
      let targetX = sideSign * (PITCH.halfLen - 300);
      let targetY = -cornerSign * 40;
      const attackers = players.filter(p => p.team === team && p.role === 'outfield' && p !== taker && (p.x * sideSign) > PITCH.halfLen - 640);
      if (attackers.length) {
        const pick = attackers[Math.floor(Math.random() * attackers.length)];
        targetX = pick.x + (pick.vx || 0) * 0.3;
        targetY = pick.y + (pick.vy || 0) * 0.3;
      }
      targetX = Math.max(sideSign * (PITCH.halfLen - 540), Math.min(sideSign * (PITCH.halfLen - 110), targetX));
      targetY = Math.max(-200, Math.min(200, targetY));
      if (isAI && diff.aiPassError > 0) {
        const spread = 0.4 + diff.aiPassError * 4;
        targetX += (Math.random() - 0.5) * 170 * spread;
        targetY += (Math.random() - 0.5) * 250 * spread;
        if (Math.random() < diff.aiPassChoiceError * 0.8) targetY = -targetY;
      }
      const dx = targetX - rs.x, dy = targetY - rs.y;
      const dist = Math.hypot(dx, dy) || 1;
      const dirX = dx / dist, dirY = dy / dist;
      const flightT = Math.max(1.05, Math.min(2.05, dist / 760));
      const vz = 0.5 * 540 * flightT;
      const factor = Math.max(0.4, (1 - Math.pow(V22_PHYS.airDragPerSec, flightT)) / (-Math.log(V22_PHYS.airDragPerSec)));
      const speed = Math.max(380, Math.min(1060, (dist / factor) * 1.04));
      completeRestartTake();
      ball.owner = null;
      ball.lastTouchTeam = team;
      ball.lastTouchPlayerId = taker.id;
      ball.x = taker.x + dirX * 14;
      ball.y = taker.y + dirY * 14;
      ball.z = 40;
      ball.vx = dirX * speed;
      ball.vy = dirY * speed;
      ball.vz = vz;
      ball.spin = 0;
      ball.pickupCooldown = 0.35;
      ball.flickLanding = false;
      lastPassInfo = null;
      taker.facingX = dirX; taker.facingY = dirY;
      taker.kickMaxTimer = 0.3; taker.kickTimer = 0.3; taker.kickPower = 0.7;
      // Box players attack the dropping ball for a short spell.
      for (const p of players) {
        if (p.role === 'gk' || p === taker) continue;
        if ((p.x * sideSign) > PITCH.halfLen - 660 && Math.abs(p.y) < PITCH.boxHalfWid + 40) {
          p.cornerAttackTimer = 1.9;
        }
      }
      sfx.playKick(0.6);
      spawnPopup(taker.x, taker.y, 52, 'CORNER', '#38bdf8', 0.6);
      if (controlledPlayer === taker || (v21IsOnlineHost() && awayControlledPlayer === taker)) {
        const isHomeTaker = controlledPlayer === taker;
        const teamSide = isHomeTaker ? 'home' : 'away';
        let bestMate = null, bd = Infinity;
        for (const p of players) {
          if (p.team !== teamSide || p.role !== 'outfield' || p === taker) continue;
          const d = Math.hypot(p.x - targetX, p.y - targetY);
          if (d < bd) { bd = d; bestMate = p; }
        }
        if (isHomeTaker) { if (bestMate) controlledPlayer = bestMate; else switchControlledPlayer(); }
        else { if (bestMate) awayControlledPlayer = bestMate; else v21SwitchAwayControlledPlayer(); }
      }
    }

    function pickGoalKickLong(taker) {
      const opp = players.filter(p => p.team !== taker.team && p.role === 'outfield');
      const pressCount = opp.filter(o => Math.hypot(o.x - taker.x, o.y - taker.y) < 620).length;
      if (pressCount >= 2) return true;
      const diffName = difficultyNameForTeam(taker.team);
      if (diffName === 'easy') return Math.random() < 0.55;
      if (diffName === 'medium') return Math.random() < 0.38;
      return Math.random() < 0.45;
    }

    function takeGoalKick(taker, longBall) {
      const rs = restartState;
      const team = rs.team;
      const attackDir = team === 'home' ? 1 : -1;
      const diff = difficultyForTeam(team);
      const isAI = !v21IsHumanControlled(taker);
      const mates = players.filter(p => p.team === team && p.role === 'outfield');
      let target = null, best = -Infinity;
      for (const tm of mates) {
        const dist = Math.hypot(tm.x - taker.x, tm.y - taker.y);
        if (Math.abs(tm.y) > PITCH.halfWid - 100 || Math.abs(tm.x) > PITCH.halfLen - 80) continue;
        let nearestOpp = 9999;
        for (const op of players) {
          if (op.team !== team) nearestOpp = Math.min(nearestOpp, Math.hypot(op.x - tm.x, op.y - tm.y));
        }
        let score;
        if (!longBall) {
          if (dist < 160 || dist > 800) continue;
          score = 200 - Math.abs(dist - 420) * 0.35 + Math.min(160, nearestOpp * 0.6);
          if (tm.position === 'DEF') score += 40;
        } else {
          const adv = (tm.x - taker.x) * attackDir;
          if (adv < 360) continue;
          score = adv * 0.25 + Math.min(160, nearestOpp * 0.5) + (tm.position === 'FWD' ? 60 : tm.position === 'MID' ? 30 : 0);
        }
        if (score > best) { best = score; target = tm; }
      }
      let targetX, targetY;
      if (target) {
        targetX = target.x + (target.vx || 0) * 0.3;
        targetY = target.y + (target.vy || 0) * 0.3;
      } else {
        targetX = attackDir * 170;
        targetY = (taker.y >= 0 ? -1 : 1) * 300;
      }
      targetX = Math.max(-PITCH.halfLen + 80, Math.min(PITCH.halfLen - 80, targetX));
      targetY = Math.max(-PITCH.halfWid + 80, Math.min(PITCH.halfWid - 80, targetY));
      let dx = targetX - taker.x, dy = targetY - taker.y;
      let dist = Math.hypot(dx, dy) || 1;
      let dirX = dx / dist, dirY = dy / dist;
      if (isAI && diff.aiPassError > 0) {
        const err = (Math.random() - 0.5) * 2 * diff.aiPassError * 1.4;
        const c = Math.cos(err), s = Math.sin(err);
        const ex = dirX * c - dirY * s, ey = dirX * s + dirY * c;
        dirX = ex; dirY = ey;
      }
      const flightT = longBall
        ? Math.max(1.25, Math.min(2.1, dist / 720))
        : Math.max(0.75, Math.min(1.15, dist / 640));
      const vz = 0.5 * 540 * flightT;
      const factor = Math.max(0.4, (1 - Math.pow(V22_PHYS.airDragPerSec, flightT)) / (-Math.log(V22_PHYS.airDragPerSec)));
      const speed = Math.max(320, Math.min(1050, (dist / factor) * 1.03));
      completeRestartTake();
      ball.owner = null;
      ball.lastTouchTeam = team;
      ball.lastTouchPlayerId = taker.id;
      ball.x = taker.x + dirX * 16;
      ball.y = taker.y + dirY * 16;
      ball.z = longBall ? 12 : 6;
      ball.vx = dirX * speed;
      ball.vy = dirY * speed;
      ball.vz = vz;
      ball.spin = 0;
      ball.pickupCooldown = 0.34;
      ball.flickLanding = false;
      lastPassInfo = target && target.id ? { team, fromId: taker.id, targetId: target.id, time: 0, resolved: false } : null;
      taker.facingX = dirX; taker.facingY = dirY;
      taker.kickMaxTimer = 0.32; taker.kickTimer = 0.32; taker.kickPower = longBall ? 0.9 : 0.6;
      gameState.stats[team].passes = (gameState.stats[team].passes || 0) + 1;
      sfx.playKick(longBall ? 0.85 : 0.55);
      spawnPopup(taker.x, taker.y, 52, longBall ? 'LONG GOAL KICK' : 'GOAL KICK', '#94a3b8', 0.6);
      if (controlledPlayer === taker) {
        if (target && target.team === 'home' && players.includes(target)) controlledPlayer = target;
        else switchControlledPlayer();
      } else if (v21IsOnlineHost() && awayControlledPlayer === taker) {
        if (target && target.team === 'away' && players.includes(target)) awayControlledPlayer = target;
        else v21SwitchAwayControlledPlayer();
      }
    }

    function aiTakePenalty(taker) {
      const rs = restartState;
      ball.owner = taker;
      ball.x = rs.x; ball.y = rs.y; ball.z = 0; ball.vx = 0; ball.vy = 0; ball.vz = 0;
      const attackDir = rs.team === 'home' ? 1 : -1;
      taker.facingX = attackDir; taker.facingY = 0;
      performShot(taker, 0.86);
    }

    function aiTakeFreeKick(taker) {
      const rs = restartState;
      const attackDir = rs.team === 'home' ? 1 : -1;
      const enemyGoalX = attackDir * PITCH.halfLen;
      const distGoal = Math.hypot(enemyGoalX - rs.x, rs.y);
      const diff = difficultyForTeam(rs.team);
      const isAI = !v21IsHumanControlled(taker);
      ball.owner = taker;
      ball.x = rs.x; ball.y = rs.y; ball.z = 0; ball.vx = 0; ball.vy = 0; ball.vz = 0;
      const gx = enemyGoalX - rs.x, gy = 0 - rs.y, gl = Math.hypot(gx, gy) || 1;
      taker.facingX = gx / gl; taker.facingY = gy / gl;
      const central = Math.abs(rs.y) < 620;
      const shootChance = distGoal < 620 ? 0.78 : distGoal < 900 ? 0.55 : distGoal < 1180 ? 0.30 : 0;
      if (central && distGoal < 1250 && Math.random() < shootChance) {
        performShot(taker, 0.82 + Math.random() * 0.16);
        return;
      }
      // Pick a target teammate and face them so the pass aims there.
      let best = null, bestScore = -Infinity;
      const mates = players.filter(p => p.team === rs.team && p.role === 'outfield' && p !== taker);
      for (const tm of mates) {
        if (Math.abs(tm.y) > PITCH.halfWid - 80 || Math.abs(tm.x) > PITCH.halfLen - 80) continue;
        const d = Math.hypot(tm.x - taker.x, tm.y - taker.y);
        if (d < 100 || d > 1050) continue;
        const adv = (tm.x - rs.x) * attackDir;
        let nearestOpp = 9999;
        for (const op of players) if (op.team !== rs.team) nearestOpp = Math.min(nearestOpp, Math.hypot(op.x - tm.x, op.y - tm.y));
        let score = adv * 0.35 + Math.min(140, nearestOpp * 0.45) - Math.abs(d - 420) * 0.08;
        if (distGoal < 1400 && (tm.x * attackDir) > PITCH.halfLen - 620) score += 80;
        if (score > bestScore) { bestScore = score; best = tm; }
      }
      if (best) {
        const dx = best.x - taker.x, dy = best.y - taker.y, dl = Math.hypot(dx, dy) || 1;
        taker.facingX = dx / dl; taker.facingY = dy / dl;
      }
      const through = distGoal < 1500 && Math.random() < diff.aiThroughChance * 0.4;
      performPass(taker, through, through ? (diff.aiThroughPower || 0) : 0);
    }
    // -------- Referee: follows play on the pitch, moves to restarts
    function resetRefereeForKickoff(kickoffTeam) {
      referee.x = kickoffTeam === 'home' ? -120 : 120;
      referee.y = 140;
      referee.vx = 0; referee.vy = 0;
      referee.facingX = kickoffTeam === 'home' ? 1 : -1;
      referee.facingY = 0;
      referee.animPhase = 0;
      referee.slideTimer = 0; referee.stumbleTimer = 0; referee.kickTimer = 0;
      referee.diveTimer = 0; referee.skillTimer = 0;
    }

    function updateReferee(dt) {
      if (gameState.phase === 'replay' || gameState.phase === 'menu' || gameState.phase === 'gameover') return;
      const rs = restartState;
      let tx, ty;
      if (gameState.phase === 'restart' && rs.active) {
        const ad = attackFx(rs);
        if (rs.type === 'penalty') { tx = rs.x - ad * 140; ty = 130; }
        else if (rs.type === 'free_kick') { tx = rs.x - ad * 110; ty = rs.y >= 0 ? rs.y - 135 : rs.y + 135; }
        else if (rs.type === 'throw_in') { tx = rs.x - 40; ty = rs.y >= 0 ? rs.y - 160 : rs.y + 160; }
        else if (rs.type === 'corner') { tx = rs.x - ad * 270; ty = rs.y - (Math.sign(rs.y) || 1) * 230; }
        else { tx = rs.x + ad * 130; ty = 115; }
      } else {
        const side = ball.y >= 0 ? -1 : 1;
        tx = ball.x - 90 + (ball.vx || 0) * 0.08;
        ty = ball.y + side * 160;
      }
      tx = Math.max(-PITCH.halfLen + 90, Math.min(PITCH.halfLen - 90, tx));
      ty = Math.max(-PITCH.halfWid + 90, Math.min(PITCH.halfWid - 90, ty));
      const dx = tx - referee.x, dy = ty - referee.y;
      const dist = Math.hypot(dx, dy);
      const maxSpeed = dist > 260 ? 292 : 222;
      const moveScale = Math.min(1, dist / 40);
      const desiredVx = dist > 1 ? (dx / dist) * maxSpeed * moveScale : 0;
      const desiredVy = dist > 1 ? (dy / dist) * maxSpeed * moveScale : 0;
      stepMomentumPhysics(referee, desiredVx, desiredVy, 9, 11, 10, dt);
      referee.x += referee.vx * dt;
      referee.y += referee.vy * dt;
      referee.x = Math.max(-PITCH.halfLen - 6, Math.min(PITCH.halfLen + 6, referee.x));
      referee.y = Math.max(-PITCH.halfWid + 20, Math.min(PITCH.halfWid - 20, referee.y));
      // Keep the referee out of the way of the ball.
      const dbx = referee.x - ball.x, dby = referee.y - ball.y;
      const db = Math.hypot(dbx, dby);
      if (db < 46 && db > 0.01) {
        const push = 46 - db;
        referee.x += (dbx / db) * push;
        referee.y += (dby / db) * push;
      }
      const spd = Math.hypot(referee.vx, referee.vy);
      if (spd > 10) {
        referee.animPhase += dt * spd * 0.07;
      } else {
        const lx = ball.x - referee.x, ly = ball.y - referee.y, ll = Math.hypot(lx, ly) || 1;
        const bl = 1 - Math.exp(-6 * dt);
        referee.facingX += (lx / ll - referee.facingX) * bl;
        referee.facingY += (ly / ll - referee.facingY) * bl;
        const fl = Math.hypot(referee.facingX, referee.facingY) || 1;
        referee.facingX /= fl; referee.facingY /= fl;
      }
    }

    function restartHintText(rs) {
      if (!rs || !rs.active) return '';
      const localTeam = v21LocalTeam();
      if (rs.team !== localTeam) return 'OPPONENT BALL';
      const humanTaker = controlledPlayer && controlledPlayer.id === rs.takerId;
      if (!humanTaker) return localTeam === 'home' ? 'HOME BALL' : 'AWAY BALL';
      switch (rs.type) {
        case 'throw_in': return 'X THROW';
        case 'corner': return 'X CROSS';
        case 'goal_kick': return 'X SHORT · SPACE LONG';
        case 'free_kick': return 'X PASS · SPACE SHOOT · HOLD TO CHARGE';
        case 'penalty': return 'HOLD SPACE TO SHOOT';
        default: return '';
      }
    }

