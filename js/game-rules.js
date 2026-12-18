// isoSoccer V23 - Referee rules: fouls, cards, offside, restart state setup.
    // =========================================================================
    // V15: REAL FOOTBALL RULES — REFEREE, FOULS, CARDS, OFFSIDE & RESTARTS
    // =========================================================================
    // Clean hooks for later versions: gameState.discipline (cards per player id), gameState.restartState
    // (dead-ball state), gameState.subs/stamina/teamSelect/tactics are intentionally NOT built yet.
    const REF_COLOR = { name: 'REFEREE', primary: '#ffe234', secondary: '#111827', trim: '#ffffff' };

    // Foul chances per tackle type (per attempt). Tuned so play stays fluid.
    const FOUL_STAND_MISS = 0.05;        // mistimed standing tackle
    const FOUL_STAND_BEHIND = 0.12;      // late / from-behind standing tackle
    const FOUL_SLIDE_WITH_BALL = 0.06;   // slide contact with the ball at the carrier's feet
    const FOUL_SLIDE_NO_BALL = 0.42;     // slide through the player, ball out of reach
    const SLIDE_BALL_CONTACT = 90;       // ball this close to the slide counts as a ball contact
    const PULL_FOUL_RANGE = 40;          // pressing shoulder-to-shoulder this close can give away a push/pull
    const PULL_FOUL_RATE = 0.09;         // chance per second
    const FOUL_DIFF_MULT = { easy: 0.65, medium: 1.0, hard: 1.15, legend: 1.25 };

    // Offside tolerance (game units; 44 units = 1 m). Larger = fewer marginal calls.
    const OFFSIDE_MARGIN = 70;
    const OFFSIDE_LINE_TIME = 1.35;

    const restartState = {
      active: false,
      type: null,          // 'throw_in' | 'corner' | 'goal_kick' | 'free_kick' | 'penalty'
      team: null,
      state: 'idle',       // 'setup' | 'ready' | 'taken'
      x: 0, y: 0,
      takerId: null,
      keeperId: null,
      takerSpot: { x: 0, y: 0 },
      wall: [],
      wallCenter: { x: 0, y: 0 },
      wallPerp: { x: 0, y: 1 },
      isOffside: false,
      elapsed: 0,
      setupTimer: 0,
      readyTimer: 0
    };

    const offsideState = {
      active: false,
      team: null,
      lineX: 0,
      flaggedIds: [],
      receiverId: null,
      time: 0,
      displayTimer: 0
    };

    const referee = {
      id: 'ref', role: 'ref', team: 'ref', position: 'REF', slot: 0, number: 0,
      x: -160, y: 230, z: 0, vx: 0, vy: 0, facingX: 1, facingY: 0, animPhase: 0,
      stamina: 100, sprintLocked: false, kickTimer: 0, kickMaxTimer: 0.3, kickPower: 0.5,
      skillTimer: 0, skillCooldown: 0, skillType: null, slideTimer: 0, slideCooldown: 0,
      tackleCooldown: 0, runTimer: 0, slideHit: false, jockeying: false, diveTimer: 0, diveDirY: 0,
      gkHoldTimer: 0, gkReactTimer: 0, stumbleTimer: 0, aiThinkTimer: 0, aiTargetX: -160, aiTargetY: 230,
      aiWeaveDir: 1, aiPresser: false, aiPressSprint: false, aiMarkId: null, oneTwoTimer: 0
    };

    function foulDifficultyMult(p) {
      if (!p || p === controlledPlayer) return 1;
      return FOUL_DIFF_MULT[difficultyNameForTeam(p.team)] || 1;
    }

    function disciplineFor(p) {
      if (!gameState.discipline) gameState.discipline = { home: {}, away: {} };
      const bucket = gameState.discipline[p.team] || (gameState.discipline[p.team] = {});
      if (!bucket[p.id]) bucket[p.id] = { fouls: 0, yellow: 0, red: false };
      return bucket[p.id];
    }

    function applyDisciplineOnCreate() {
      if (!gameState.discipline) return;
      for (const p of [...players]) {
        const bucket = gameState.discipline[p.team];
        const d = bucket && bucket[p.id];
        if (!d) continue;
        p.yellowCards = d.yellow || 0;
        p.foulsCommitted = d.fouls || 0;
        if (d.red) {
          const idx = players.indexOf(p);
          if (idx >= 0) players.splice(idx, 1);
        }
      }
    }

    function removePlayerFromPitch(p) {
      const idx = players.indexOf(p);
      if (idx >= 0) players.splice(idx, 1);
      if (ball.owner === p) { ball.owner = null; ball.vx = 0; ball.vy = 0; ball.vz = 0; }
      if (controlledPlayer === p) {
        if (p.team === 'home') {
          const mates = players.filter(q => q.team === 'home' && q.role === 'outfield');
          mates.sort((a, b) => Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y));
          controlledPlayer = mates[0] || players.find(q => q.team === 'home') || null;
        } else {
          controlledPlayer = players.find(q => q.team === 'home' && q.role === 'outfield') || null;
        }
      }
      if (awayControlledPlayer === p) {
        const mates = players.filter(q => q.team === 'away' && q.role === 'outfield');
        mates.sort((a, b) => Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y));
        awayControlledPlayer = mates[0] || players.find(q => q.team === 'away') || null;
      }
      if (restartState.takerId === p.id) restartState.takerId = null;
      if (restartState.keeperId === p.id) restartState.keeperId = null;
      if (ball.restartNoTouchPlayerId === p.id) ball.restartNoTouchPlayerId = null;
      lastPassInfo = null;
      if (replay) replay.frames = [];
    }

    function notifyTouch(p) {
      if (!p) return;
      if (ball.restartNoTouchPlayerId && ball.restartNoTouchPlayerId !== p.id) {
        ball.restartNoTouchPlayerId = null;
      }
    }

    function clearOffsideState() {
      offsideState.active = false;
      offsideState.team = null;
      offsideState.lineX = 0;
      offsideState.flaggedIds = [];
      offsideState.receiverId = null;
      offsideState.time = 0;
      offsideState.displayTimer = 0;
    }

    // -------- Offside: judged at the moment of the pass; whistle only when a flagged player touches the ball
    function registerOffsideCheck(passer, target, through) {
      clearOffsideState();
      if (!passer || !target) return false;
      if (gameState.offsideEnabled === false) return false;
      if (gameState.phase !== 'playing') return false;
      if (target.role === 'gk' || target.team !== passer.team) return false;
      const attackDir = passer.team === 'home' ? 1 : -1;
      const opp = players.filter(p => p.team !== passer.team);
      if (opp.length < 2) return false;
      const xs = opp.map(p => p.x * attackDir).sort((a, b) => b - a);
      const secondLastAtt = xs[1];
      if (!Number.isFinite(secondLastAtt)) return false;
      const ballAtt = ball.x * attackDir;
      if (target.x * attackDir <= 0) return false;            // own half is onside
      // V15: only judge through balls and runs in behind (keeps offside calls rare and clear)
      const runningInBehind = !!through || (target.runTimer || 0) > 0 || (target.oneTwoTimer || 0) > 0;
      if (!runningInBehind) return false;
      if (target.x * attackDir <= ballAtt + 2) return false;  // not ahead of the ball
      if (target.x * attackDir <= secondLastAtt + OFFSIDE_MARGIN) return false;
      // The pass must be aimed at the offside-positioned player (through ball / run in behind).
      const flagged = players.filter(p =>
        p.team === passer.team && p.role === 'outfield' && p.id !== passer.id &&
        p.x * attackDir > 0 &&
        p.x * attackDir > ballAtt + 2 &&
        p.x * attackDir > secondLastAtt + OFFSIDE_MARGIN
      );
      if (!flagged.some(p => p.id === target.id)) return false;
      offsideState.active = true;
      offsideState.team = passer.team;
      offsideState.lineX = secondLastAtt * attackDir;
      offsideState.flaggedIds = flagged.map(p => p.id);
      offsideState.receiverId = target.id;
      offsideState.time = 0;
      offsideState.displayTimer = OFFSIDE_LINE_TIME;
      return true;
    }

    function resolveOffsideOnTouch(p) {
      if (!offsideState.active) return false;
      if (p.team === offsideState.team) {
        if (offsideState.flaggedIds.includes(p.id)) {
          callOffside(p);
          return true;
        }
        clearOffsideState();
        return false;
      }
      clearOffsideState();
      return false;
    }

    function callOffside(player) {
      const attackTeam = offsideState.team || (player.team === 'home' ? 'home' : 'away');
      const defendingTeam = attackTeam === 'home' ? 'away' : 'home';
      const spotX = Math.max(-PITCH.halfLen + 80, Math.min(PITCH.halfLen - 80, player.x));
      const spotY = Math.max(-PITCH.halfWid + 80, Math.min(PITCH.halfWid - 80, player.y));
      clearOffsideState();
      gameState.stats[attackTeam].offsides = (gameState.stats[attackTeam].offsides || 0) + 1;
      shotCharge.active = false; shotCharge.power = 0; cancelPassCharge();
      ball.owner = null; ball.vx = 0; ball.vy = 0; ball.vz = 0; ball.z = 0; ball.trail = [];
      startRestart('free_kick', defendingTeam, spotX, spotY, {
        isOffside: true,
        decisionText: `OFFSIDE — ${defendingTeam === 'home' ? 'HOME' : 'AWAY'} FREE KICK`
      });
      spawnPopup(player.x, player.y, 58, 'OFFSIDE!', '#facc15', 1.0);
    }

    function updateOffsideTimers(dt) {
      if (!offsideState.active) return;
      offsideState.time += dt;
      if (offsideState.displayTimer > 0) offsideState.displayTimer = Math.max(0, offsideState.displayTimer - dt);
      if (offsideState.time > 8) clearOffsideState();
    }

    // -------- Fouls, cards and referee decisions
    function commitYellow(p) {
      const d = disciplineFor(p);
      d.yellow = (d.yellow || 0) + 1;
      p.yellowCards = d.yellow;
      gameState.stats[p.team].yellows = (gameState.stats[p.team].yellows || 0) + 1;
    }

    function sendOffPlayer(p) {
      const d = disciplineFor(p);
      d.red = true;
      gameState.stats[p.team].reds = (gameState.stats[p.team].reds || 0) + 1;
      removePlayerFromPitch(p);
    }

    function awardFoul(offender, victim, x, y, info) {
      if (!offender || gameState.phase !== 'playing') return;
      info = info || {};
      const fouledTeam = offender.team === 'home' ? 'away' : 'home';
      gameState.stats[offender.team].fouls = (gameState.stats[offender.team].fouls || 0) + 1;
      const disc = disciplineFor(offender);
      disc.fouls = (disc.fouls || 0) + 1;
      offender.foulsCommitted = disc.fouls;

      const severity = info.severity || 'normal';
      let yellowChance = severity === 'verybad' ? 0.40 : severity === 'bad' ? 0.20 : 0.06;
      yellowChance += Math.min(0.12, Math.max(0, disc.fouls - 1) * 0.03);
      let redChance = severity === 'verybad' ? 0.02 : 0;
      if (info.tackle === 'slide' && severity === 'verybad' && info.fromBehind) redChance = 0.035;

      let card = null;
      let secondYellow = false;
      if (!disc.red) {
        const rollR = Math.random();
        const rollY = Math.random();
        if (rollR < redChance) card = 'red';
        else if (rollY < yellowChance) {
          if ((disc.yellow || 0) >= 1) { card = 'red'; secondYellow = true; } else card = 'yellow';
        }
      }

      let cardText = '';
      const name = NAMES[offender.id] || offender.id;
      const teamName = offender.team === 'home' ? 'HOME' : 'AWAY';
      if (card === 'yellow') {
        commitYellow(offender);
        cardText = `YELLOW CARD — ${name} (${teamName})`;
      } else if (card === 'red') {
        if (secondYellow) commitYellow(offender);
        sendOffPlayer(offender);
        cardText = secondYellow
          ? `SECOND YELLOW — RED CARD — ${name} (${teamName})`
          : `RED CARD — ${name} (${teamName})`;
      }

      shotCharge.active = false; shotCharge.power = 0; cancelPassCharge();
      ball.owner = null; ball.vx = 0; ball.vy = 0; ball.vz = 0; ball.z = 0; ball.trail = [];
      for (const p of players) p.slideTimer = 0;

      // Penalty if the foul is inside the offender's own penalty area.
      const inOwnBox = offender.team === 'home'
        ? (x < -(PITCH.halfLen - PITCH.boxDepth) && x > -(PITCH.halfLen + 20) && Math.abs(y) < PITCH.boxHalfWid)
        : (x > (PITCH.halfLen - PITCH.boxDepth) && x < (PITCH.halfLen + 20) && Math.abs(y) < PITCH.boxHalfWid);

      let type, spotX, spotY;
      if (inOwnBox) {
        const attackDir = fouledTeam === 'home' ? 1 : -1;
        type = 'penalty';
        spotX = attackDir * (PITCH.halfLen - PITCH.penaltySpot);
        spotY = 0;
      } else {
        type = 'free_kick';
        spotX = Math.max(-PITCH.halfLen + 70, Math.min(PITCH.halfLen - 70, x));
        spotY = Math.max(-PITCH.halfWid + 70, Math.min(PITCH.halfWid - 70, y));
        // keep a free kick just outside the offender's penalty area
        if (offender.team === 'home' && spotX < -(PITCH.halfLen - PITCH.boxDepth) + 24) spotX = -(PITCH.halfLen - PITCH.boxDepth) + 30;
        if (offender.team === 'away' && spotX > (PITCH.halfLen - PITCH.boxDepth) - 24) spotX = (PITCH.halfLen - PITCH.boxDepth) - 30;
      }

      const base = type === 'penalty'
        ? `PENALTY — ${fouledTeam === 'home' ? 'HOME' : 'AWAY'}`
        : `FOUL — ${fouledTeam === 'home' ? 'HOME' : 'AWAY'} FREE KICK`;
      startRestart(type, fouledTeam, spotX, spotY, {
        decisionText: cardText ? `${cardText}` : `FOUL — ${fouledTeam === 'home' ? 'HOME' : 'AWAY'} ${type === 'penalty' ? 'PENALTY' : 'FREE KICK'}`,
        card: card,
        cardTimer: card ? 2.8 : 0,
        cardSub: base,
        foulBy: offender.id,
        severity
      });
      spawnPopup(x, y, 58, card === 'red' ? 'RED CARD!' : card === 'yellow' ? 'YELLOW CARD!' : 'FOUL!',
        card === 'red' ? '#ef4444' : card === 'yellow' ? '#facc15' : '#f8fafc', 1.0);
    }

    function canUseBallControls() {
      return gameState.phase === 'playing' ||
        (gameState.phase === 'restart' && restartState.active && restartState.state === 'ready');
    }
    // -------- Restarts: throw-ins, corners, goal kicks, free kicks, penalties
    function clearRestartState() {
      restartState.active = false;
      restartState.type = null;
      restartState.team = null;
      restartState.state = 'idle';
      restartState.takerId = null;
      restartState.keeperId = null;
      restartState.takerSpot = { x: 0, y: 0 };
      restartState.wall = [];
      restartState.isOffside = false;
      restartState.elapsed = 0;
      restartState.setupTimer = 0;
      restartState.readyTimer = 0;
      if (typeof ball !== 'undefined' && ball) ball.restartNoTouchPlayerId = null;
    }

    function restartTakerSpot(rs) {
      const attackDir = rs.team === 'home' ? 1 : -1;
      const x = rs.x, y = rs.y;
      let tx = x, ty = y;
      if (rs.type === 'throw_in') {
        const side = y >= 0 ? 1 : -1;
        tx = x; ty = y - side * 30;
      } else if (rs.type === 'corner') {
        const sideSign = Math.sign(x) || 1;
        const cornerSign = Math.sign(y) || 1;
        tx = x - sideSign * 34; ty = y - cornerSign * 34;
      } else if (rs.type === 'goal_kick') {
        tx = x - attackDir * 38; ty = y;
      } else if (rs.type === 'penalty') {
        tx = x - attackDir * 46; ty = y;
      } else {
        const gx = attackDir * PITCH.halfLen - x, gy = 0 - y;
        const gl = Math.hypot(gx, gy) || 1;
        tx = x - (gx / gl) * 30; ty = y - (gy / gl) * 30;
      }
      return {
        x: Math.max(-PITCH.halfLen + 22, Math.min(PITCH.halfLen - 22, tx)),
        y: Math.max(-PITCH.halfWid + 22, Math.min(PITCH.halfWid - 22, ty))
      };
    }

    function computeFreeKickWall(rs) {
      rs.wall = [];
      const attackDir = rs.team === 'home' ? 1 : -1;
      const enemyGoalX = attackDir * PITCH.halfLen;
      const dx = enemyGoalX - rs.x, dy = 0 - rs.y;
      const dGoal = Math.hypot(dx, dy) || 1;
      if (dGoal > 1200) return;
      const ux = dx / dGoal, uy = dy / dGoal;
      const px = -uy, py = ux;
      const wallDist = 403; // 9.15 m
      const n = dGoal < 820 ? 4 : dGoal < 1020 ? 3 : 2;
      let cx = rs.x + ux * wallDist, cy = rs.y + uy * wallDist;
      const nearSign = Math.sign(rs.y || 1);
      const plusSide = cy * nearSign >= 0 ? 1 : -1;
      cx += px * 46 * plusSide; cy += py * 46 * plusSide;
      cx = Math.max(-PITCH.halfLen + 80, Math.min(PITCH.halfLen - 80, cx));
      cy = Math.max(-PITCH.halfWid + 80, Math.min(PITCH.halfWid - 80, cy));
      const defs = players.filter(p => p.team !== rs.team && p.role === 'outfield');
      const order = { DEF: 0, MID: 1, AM: 2, FWD: 3 };
      const sorted = defs.slice().sort((a, b) => {
        const pa = order[a.position] ?? 2, pb = order[b.position] ?? 2;
        return pa - pb || Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy);
      });
      const count = Math.min(n, Math.max(0, sorted.length - 1));
      rs.wall = sorted.slice(0, count).map(p => p.id);
      rs.wallCenter = { x: cx, y: cy };
      rs.wallPerp = { x: px, y: py };
    }

