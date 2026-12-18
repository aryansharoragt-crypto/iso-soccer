// ============================================================================
// isoSoccer V21 — Host-authoritative state snapshots, guest interpolation,
// actions, pause, rematch and online session lifecycle.
// ============================================================================

function v21R1(v) { return Math.round((Number(v) || 0) * 10) / 10; }
function v21R2(v) { return Math.round((Number(v) || 0) * 100) / 100; }

function v21BuildSnapshot() {
  const cd = gameState.countdown || {};
  const dec = gameState.refDecision || { text: '', hint: '', card: null, team: null, timer: 0 };
  const rs = restartState;
  const statOf = (side) => {
    const s = gameState.stats[side] || {};
    return [s.shots || 0, s.passes || 0, s.tackles || 0, s.saves || 0, s.fouls || 0];
  };
  const snap = {
    t: 'state', from: Net.peerId, seq: ++Net.seq, ts: Date.now(),
    ph: gameState.phase,
    paused: !!Net.matchPaused, pb: Net.pausedBy || null,
    sc: [gameState.score.home || 0, gameState.score.away || 0],
    clk: v21R1(gameState.clock), gg: !!gameState.goldenGoal, ggt: v21R1(gameState.goldenGoalTime || 0),
    me: v21R2(gameState.matchElapsed || 0),
    md: gameState.mode, gs: gameState.gameSpeed, df: gameState.difficulty,
    hc: gameState.homeColorIdx, ac: gameState.awayColorIdx,
    cd: { active: !!cd.active, time: v21R2(cd.time || 0), total: cd.total || 5, label: cd.label || '', kind: cd.kind || '' },
    ban: [gameState.bannerText || '', gameState.bannerSub || '', gameState.bannerColor || '#00e5ff', v21R2(gameState.bannerTimer || 0)],
    ref: { text: dec.text || '', hint: dec.hint || '', card: dec.card || null, team: dec.team || null, timer: v21R2(dec.timer || 0) },
    rs: {
      active: !!rs.active, state: rs.state, type: rs.type, team: rs.team, takerId: rs.takerId,
      isOffside: !!rs.isOffside, x: v21R1(rs.x), y: v21R1(rs.y),
      tsx: v21R1(rs.takerSpot ? rs.takerSpot.x : rs.x), tsy: v21R1(rs.takerSpot ? rs.takerSpot.y : rs.y)
    },
    ball: [
      v21R1(ball.x), v21R1(ball.y), v21R1(ball.z), v21R1(ball.vx), v21R1(ball.vy), v21R1(ball.vz),
      ball.owner ? ball.owner.id : null, ball.lastTouchTeam || null, ball.lastTouchPlayerId || null,
      v21R2(ball.pickupCooldown || 0)
    ],
    bspin: v21R2(ball.spin || 0),
    refr: [v21R1(referee.x), v21R1(referee.y), v21R2(referee.facingX), v21R2(referee.facingY), v21R2(referee.animPhase || 0)],
    pl: players.map(p => V21_P_FIELDS.map(f => {
      const v = p[f];
      if (typeof v === 'number') {
        if (f === 'x' || f === 'y' || f === 'vx' || f === 'vy') return v21R1(v);
        return v21R2(v);
      }
      return v == null ? null : v;
    })),
    activeAway: awayControlledPlayer ? awayControlledPlayer.id : null,
    stats: { h: statOf('home'), a: statOf('away') },
    scorer: gameState.scorerPlayerId || null,
    lastScorer: gameState.lastScorer || null,
    ev: Net.events.splice(0, 20)
  };
  return snap;
}
function v21SendStateNow() {
  if (!(Net.active && Net.role === 'host' && Net.inMatch && !Net.disconnected)) return false;
  return v21SendWire(v21BuildSnapshot());
}
function v21HostOnGuestInput(payload) {
  if (Net.role !== 'host' || Net.disconnected) return;
  Net.lastGuestInputAt = performance.now();
  if (!Net.connected) v21MarkConnected(payload.from, 'guest');
  const inp = Net.remoteInput;
  inp.rawX = v21ClampNum(v21Num(payload.x), -1, 1);
  inp.rawY = v21ClampNum(v21Num(payload.y), -1, 1);
  inp.sprint = !!payload.sprint;
  inp.jockey = !!payload.jockey;
}
function v21GuestSendAction(kind, data) {
  if (!v21IsOnlineGuestMatch()) return false;
  if (Net.matchPaused || Net.pauseReqLocal) return false;
  const msg = Object.assign({ t: 'action', from: Net.peerId, kind: kind }, data || {});
  return v21SendWire(msg);
}
function v21HostOnGuestAction(payload) {
  if (Net.role !== 'host' || Net.disconnected || !Net.inMatch) return;
  Net.lastGuestActionAt = performance.now();
  if (!Net.connected) v21MarkConnected(payload.from, 'guest');
  if (Net.matchPaused || gameState.phase === 'gameover') return;
  const kind = payload.kind;
  const p = awayControlledPlayer;
  const phase = gameState.phase;
  if (kind === 'switch') { v21SwitchAwayControlledPlayer(); return; }
  if (!p || !players.includes(p)) return;
  if (kind === 'pass') {
    if ((phase === 'playing' || phase === 'restart') && ball.owner === p) {
      performPass(p, !!payload.through, v21ClampNum(v21Num(payload.power), 0, 1));
    }
  } else if (kind === 'shot') {
    if ((phase === 'playing' || phase === 'restart') && ball.owner === p) {
      performShot(p, v21ClampNum(v21Num(payload.power, 0.65), 0.2, 1));
    }
  } else if (kind === 'tackle') {
    if (phase === 'playing' && ball.owner !== p) performStandTackle(p);
  } else if (kind === 'slide') {
    if (phase === 'playing' && ball.owner !== p) performSlideTackle(p);
  } else if (kind === 'skill') {
    if (phase === 'playing' && V21_SKILLS.indexOf(payload.skillType) >= 0) triggerSkillMove(p, payload.skillType);
  } else if (kind === 'restart') {
    if (restartState.active && restartState.team === 'away' && restartState.state === 'ready' && p.id === restartState.takerId) {
      takeRestartNow(payload.mode === 'alt' ? 'alt' : 'pass');
    }
  } else if (kind === 'run') {
    if (phase === 'playing' && ball.owner === p) {
      const mates = players.filter(m => m.team === 'away' && m.role === 'outfield' && m !== p && !(m.stumbleTimer > 0) && !(m.slideTimer > 0));
      if (mates.length) {
        const runScore = (m) => -m.x + (m.position === 'FWD' ? 320 : m.position === 'AM' ? 180 : m.position === 'MID' ? 60 : 0);
        mates.sort((a, b) => runScore(b) - runScore(a));
        const mate = mates[0];
        mate.runTimer = 2.2;
        spawnPopup(mate.x, mate.y, 44, 'Run', '#f8fafc', 0.6);
      }
    }
  }
}

// -------- Guest: apply host snapshot, interpolate, and step
function v21GuestApplyPause(paused, pausedBy) {
  if (Net.role !== 'guest') return;
  Net.matchPaused = !!paused;
  Net.pausedBy = pausedBy || null;
  if (paused) {
    Net.pauseReqLocal = false;
    v21ShowOnlinePause(
      pausedBy === 'guest' ? 'YOU PAUSED THE MATCH' : 'HOST PAUSED THE MATCH',
      pausedBy === 'guest' ? 'The match is frozen for both players.' : 'Your opponent paused the match. You can wait or resume.'
    );
  } else if (!Net.pauseReqLocal) {
    v21HideOnlinePause();
  }
}
function v21GuestApplySnapshot(snap) {
  if (!snap || typeof snap !== 'object' || snap.t !== 'state') return;
  const now = performance.now();
  Net.lastSnap = snap;
  Net.lastSnapAt = now;
  if (!Net.connected) v21MarkConnected(snap.from, 'host');

  // Pause overlay first (also covers countdown/goal states).
  if (Net.matchPaused !== !!snap.paused || (Net.pausedBy || null) !== (snap.pb || null)) {
    v21GuestApplyPause(!!snap.paused, snap.pb);
  }

  // Apply simple state fields.
  gameState.score.home = snap.sc ? (snap.sc[0] | 0) : 0;
  gameState.score.away = snap.sc ? (snap.sc[1] | 0) : 0;
  gameState.clock = v21Num(snap.clk, 180);
  gameState.goldenGoal = !!snap.gg;
  gameState.goldenGoalTime = v21Num(snap.ggt, 0);
  gameState.matchElapsed = v21Num(snap.me, 0);
  if (snap.md) gameState.mode = snap.md;
  if (snap.gs) gameState.gameSpeed = snap.gs;
  if (snap.df) gameState.difficulty = snap.df;
  if (snap.hc != null) gameState.homeColorIdx = snap.hc;
  if (snap.ac != null) gameState.awayColorIdx = snap.ac;
  if (!gameState.countdown) gameState.countdown = { active: false, time: 0, total: 5, label: '', kind: '' };
  const cd = gameState.countdown, scd = snap.cd || {};
  cd.active = !!scd.active; cd.time = v21Num(scd.time, 0); cd.total = v21Num(scd.total, 5);
  cd.label = scd.label || ''; cd.kind = scd.kind || '';
  if (snap.ban) {
    gameState.bannerText = snap.ban[0] || '';
    gameState.bannerSub = snap.ban[1] || '';
    gameState.bannerColor = snap.ban[2] || '#00e5ff';
    gameState.bannerTimer = v21Num(snap.ban[3], 0);
  }
  gameState.refDecision = {
    text: (snap.ref && snap.ref.text) || '', hint: (snap.ref && snap.ref.hint) || '',
    card: (snap.ref && snap.ref.card) || null, team: (snap.ref && snap.ref.team) || null,
    timer: v21Num(snap.ref && snap.ref.timer, 0)
  };
  const srs = snap.rs || {};
  if (srs.active) {
    restartState.active = true;
    restartState.state = srs.state || 'setup';
    restartState.type = srs.type || null;
    restartState.team = srs.team || null;
    restartState.takerId = srs.takerId || null;
    restartState.isOffside = !!srs.isOffside;
    restartState.x = v21Num(srs.x); restartState.y = v21Num(srs.y);
    restartState.takerSpot = { x: v21Num(srs.tsx, restartState.x), y: v21Num(srs.tsy, restartState.y) };
  } else {
    restartState.active = false;
    restartState.state = 'idle';
    restartState.type = null; restartState.team = null; restartState.takerId = null;
    restartState.isOffside = false;
  }
  gameState.scorerPlayerId = snap.scorer || null;
  gameState.lastScorer = snap.lastScorer || null;
  if (snap.stats) {
    const apply = (side, arr) => {
      const st = gameState.stats[side] || (gameState.stats[side] = {});
      st.shots = arr[0] | 0; st.passes = arr[1] | 0; st.tackles = arr[2] | 0;
      st.saves = arr[3] | 0; st.fouls = arr[4] | 0;
    };
    if (Array.isArray(snap.stats.h)) apply('home', snap.stats.h);
    if (Array.isArray(snap.stats.a)) apply('away', snap.stats.a);
  }

  // Roster sync by player id; smooth positions toward the replicated target.
  const currentById = new Map();
  for (const p of players) currentById.set(p.id, p);
  const benchById = new Map();
  for (const side of TEAM_SIDES) {
    for (const b of (bench[side] || [])) benchById.set(b.id, { p: b, side: side });
  }
  let rosterChanged = false;
  const nextPlayers = [];
  for (const arr of (snap.pl || [])) {
    const id = arr[0];
    let p = currentById.get(id) || null;
    const fromBench = !p ? benchById.get(id) : null;
    if (fromBench) {
      p = fromBench.p;
      const sideBench = bench[fromBench.side];
      const bi = sideBench.indexOf(p);
      if (bi >= 0) sideBench.splice(bi, 1);
      rosterChanged = true;
    }
    if (!p) { p = {}; rosterChanged = true; }
    const isNew = !currentById.has(id);
    let tx = 0, ty = 0;
    for (let i = 0; i < V21_P_FIELDS.length; i++) {
      const f = V21_P_FIELDS[i];
      const v = arr[i];
      if (f === 'x') { tx = v21Num(v); continue; }
      if (f === 'y') { ty = v21Num(v); continue; }
      if (f === 'skillType' || f === 'id' || f === 'team' || f === 'role' || f === 'position' || f === 'name') {
        p[f] = v == null ? (f === 'skillType' ? null : '') : v;
      } else if (f === 'sprintActive' || f === 'sprintLocked' || f === 'jockeying' || f === 'shield' || f === 'shielding') {
        p[f] = !!v;
      } else {
        p[f] = v21Num(v);
      }
    }
    p.__tx = tx; p.__ty = ty;
    if (isNew || p.x == null || p.y == null) { p.x = tx; p.y = ty; p.vx = 0; p.vy = 0; }
    if (!p.positionLabel) { try { p.positionLabel = slotLabelOf(p); } catch (e) { p.positionLabel = p.position || ''; } }
    if (p.slideCooldown == null) p.slideCooldown = 0;
    if (p.tackleCooldown == null) p.tackleCooldown = 0;
    if (p.skillCooldown == null) p.skillCooldown = 0;
    if (p.sprintActive == null) p.sprintActive = false;
    nextPlayers.push(p);
  }
  if (nextPlayers.length !== players.length || nextPlayers.some((p, i) => players[i] !== p)) {
    players = nextPlayers;
    refreshBenchActors();
    rosterChanged = true;
  }
  if (snap.activeAway) {
    const ap = players.find(p => p.id === snap.activeAway);
    if (ap) controlledPlayer = ap;
  }
  // Ball.
  const b = snap.ball || [];
  ball.__tx = v21Num(b[0]); ball.__ty = v21Num(b[1]); ball.__tz = v21Num(b[2]);
  if (Math.abs(ball.x - ball.__tx) > 360 || Math.abs(ball.y - ball.__ty) > 360 || ball.x == null) {
    ball.x = ball.__tx; ball.y = ball.__ty; ball.z = ball.__tz;
  }
  ball.vx = v21Num(b[3]); ball.vy = v21Num(b[4]); ball.vz = v21Num(b[5]);
  const ownerId = b[6] || null;
  ball.owner = ownerId ? (players.find(p => p.id === ownerId) || null) : null;
  ball.lastTouchTeam = b[7] || null;
  ball.lastTouchPlayerId = b[8] || null;
  ball.pickupCooldown = v21Num(b[9], 0);
  ball.spin = v21Num(snap.bspin, 0);
  if (!ball.trail) ball.trail = [];
  if (snap.refr) {
    referee.x = v21Num(snap.refr[0]); referee.y = v21Num(snap.refr[1]);
    referee.facingX = v21Num(snap.refr[2], 1); referee.facingY = v21Num(snap.refr[3], 0);
    referee.animPhase = v21Num(snap.refr[4], 0);
  }

  // Sound events from the host.
  if (Array.isArray(snap.ev)) {
    for (const ev of snap.ev) {
      try {
        if (ev === 'whistleShort') sfx.playWhistle(false);
        else if (ev === 'whistleLong') sfx.playWhistle(true);
        else if (ev === 'goal') sfx.playGoal();
      } catch (e) {}
    }
  }

  // Phase transitions (gameover / rematch / countdown).
  if (snap.ph === 'gameover') {
    gameState.phase = 'gameover';
    if (!Net.guestGameoverShown) {
      Net.guestGameoverShown = true;
      finishMatch(); // shows summary, plays full-time whistle, sets Back to Menu label
    }
  } else {
    gameState.phase = snap.ph || 'playing';
    if (Net.guestGameoverShown) {
      Net.guestGameoverShown = false;
      const go = document.getElementById('gameoverOverlay');
      if (go) go.classList.add('hidden');
    }
  }
  updateCountdownUI();
}

function v21GuestInterpolate(dt) {
  const kp = 1 - Math.exp(-dt * 22);
  const kb = 1 - Math.exp(-dt * 26);
  for (const p of players) {
    if (p.__tx == null) continue;
    const dx = p.__tx - p.x, dy = p.__ty - p.y;
    if (Math.hypot(dx, dy) > 260) { p.x = p.__tx; p.y = p.__ty; }
    else { p.x += dx * kp; p.y += dy * kp; }
  }
  if (ball.__tx != null) {
    const dx = ball.__tx - ball.x, dy = ball.__ty - ball.y;
    if (Math.hypot(dx, dy) > 320) { ball.x = ball.__tx; ball.y = ball.__ty; ball.z = ball.__tz; }
    else { ball.x += dx * kb; ball.y += dy * kb; ball.z += (ball.__tz - ball.z) * kb; }
  }
}
function v21GuestStep(dt) {
  if (!(Net.inMatch && Net.role === 'guest')) return;
  if (Net.disconnected) {
    updateHUD();
    updateCameraTracking(dt);
    return;
  }
  const simDt = dt * (SPEED_MULTIPLIERS[gameState.gameSpeed] || 1.0);
  if (!Net.matchPaused && (gameState.phase === 'playing' || gameState.phase === 'restart')) {
    if (shotCharge.active) {
      if (!controlledPlayer || ball.owner !== controlledPlayer) { shotCharge.active = false; shotCharge.power = 0; }
      else shotCharge.power = Math.min(1, shotCharge.power + simDt * 1.15);
    }
    if (passCharge.active) {
      if (!controlledPlayer || ball.owner !== controlledPlayer) cancelPassCharge();
      else passCharge.power = Math.min(1, passCharge.power + simDt * 2.4);
    }
  }
  v21GuestInterpolate(dt);
  updateCountdownUI();
  updateHUD();
  updateCameraTracking(dt);
}

function v21HostOnPauseRequest(payload) {
  if (Net.role !== 'host' || Net.disconnected || !Net.inMatch) return;
  if (Net.matchPaused || gameState.phase === 'gameover') return;
  v21HostPause('guest');
}
function v21HostOnResumeRequest(payload) {
  if (Net.role !== 'host' || Net.disconnected || !Net.inMatch) return;
  if (!Net.matchPaused) return;
  v21HostUnpause();
}
function v21HostPause(by) {
  if (!(Net.active && Net.role === 'host' && Net.inMatch && !Net.disconnected)) return;
  Net.matchPaused = true;
  Net.pausedBy = by === 'guest' ? 'guest' : 'host';
  shotCharge.active = false; shotCharge.power = 0;
  cancelPassCharge();
  if (Net.pausedBy === 'host') v21ShowOnlinePause('YOU PAUSED THE MATCH', 'The match is frozen for both players.');
  else v21ShowOnlinePause('GUEST PAUSED THE MATCH', 'Your opponent paused the match. You can wait or resume.');
  v21SendStateNow();
  if (typeof v21RefreshOnlineUI === 'function') v21RefreshOnlineUI();
}
function v21HostUnpause() {
  if (!(Net.active && Net.role === 'host' && Net.inMatch && !Net.disconnected)) return;
  if (!Net.matchPaused) return;
  Net.matchPaused = false;
  Net.pausedBy = null;
  v21HideOnlinePause();
  if (gameState.phase === 'playing') startCountdown('GET READY', 'pause', COUNTDOWN_LENGTH);
  v21SendStateNow();
  if (typeof v21RefreshOnlineUI === 'function') v21RefreshOnlineUI();
}
function v21ToggleOnlinePause() {
  if (!Net.inMatch || !v21IsOnlineActiveSession() || Net.disconnected) return;
  if (Net.role === 'host') {
    if (Net.matchPaused) v21HostUnpause(); else v21HostPause('host');
  } else if (Net.role === 'guest') {
    if (Net.matchPaused || Net.pauseReqLocal) {
      Net.pauseReqLocal = false;
      v21HideOnlinePause();
      v21SendWire({ t: 'resume', from: Net.peerId });
    } else {
      Net.pauseReqLocal = true;
      v21ShowOnlinePause('PAUSING...', 'Waiting for the host to pause the match.');
      v21SendWire({ t: 'pause', from: Net.peerId });
    }
  }
}
function v21OnlineResumeClick() {
  if (!Net.inMatch || Net.disconnected) return;
  if (Net.role === 'host') v21HostUnpause();
  else if (Net.role === 'guest') {
    Net.pauseReqLocal = false;
    v21HideOnlinePause();
    v21SendWire({ t: 'resume', from: Net.peerId });
  }
}
function v21HostOnlineSubs() {
  if (!(Net.active && Net.role === 'host' && Net.inMatch && !Net.disconnected)) return;
  if (!Net.matchPaused) return;
  openSubsPanel();
}

// -------- Start / rematch messages
function v21GuestOnStart(payload) {
  if (Net.role !== 'guest' || !Net.active || Net.disconnected) return;
  v21MarkConnected(payload.from, 'host');
  const m = payload.match || {};
  let homeId = validTeamId(m.homeTeamId) ? m.homeTeamId : (Net.hostPicks && validTeamId(Net.hostPicks.homeTeamId) ? Net.hostPicks.homeTeamId : V19Session.homeTeamId);
  let awayId = validTeamId(m.awayTeamId) ? m.awayTeamId : (Net.guestPicks && validTeamId(Net.guestPicks.awayTeamId) ? Net.guestPicks.awayTeamId : V19Session.awayTeamId);
  if (homeId === awayId) {
    const pool = CREW_COLORS.filter(t => t.id !== homeId);
    awayId = (pool[Math.floor(Math.random() * pool.length)] || CREW_COLORS[0]).id;
  }
  V19Session.homeTeamId = homeId;
  V19Session.awayTeamId = awayId;
  if (m.tactics) {
    V19Session.tactics.home = v21SanitizeTactics(m.tactics.home || (Net.hostPicks && Net.hostPicks.tactics));
    V19Session.tactics.away = v21SanitizeTactics(m.tactics.away || (Net.guestPicks && Net.guestPicks.tactics));
  } else {
    if (Net.hostPicks) V19Session.tactics.home = v21SanitizeTactics(Net.hostPicks.tactics);
    V19Session.tactics.away = v21SanitizeTactics(V19Session.tactics.away);
  }
  V19Session.gameMode = 'online';
  applySessionToGame();
  saveV19Session();
  gameState.gameMode = 'online';
  gameState.mode = m.mode === 'timed3' ? 'timed3' : 'first5';
  gameState.gameSpeed = (m.gameSpeed === 'fast' || m.gameSpeed === 'hyper') ? m.gameSpeed : 'normal';
  gameState.difficulty = 'medium';
  resetMatch(false);
  const so = document.getElementById('setupOverlay');
  if (so) so.classList.add('hidden');
  const go = document.getElementById('gameoverOverlay');
  if (go) go.classList.add('hidden');
  v21HideOnlineOverlaysForMatch();
  Net.inMatch = true;
  Net.disconnected = false;
  Net.matchPaused = false; Net.pausedBy = null; Net.pauseReqLocal = false;
  Net.guestGameoverShown = false; Net.lastSnap = null; Net.lastSnapAt = performance.now();
  Net.hostPicksReceived = true;
  cancelPassCharge();
  shotCharge.active = false; shotCharge.power = 0;
  gameState.phase = 'countdown';
  if (gameState.countdown) { gameState.countdown.active = false; gameState.countdown.time = 0; }
  updateCountdownUI();
  if (typeof v21RefreshOnlineUI === 'function') v21RefreshOnlineUI();
}
function v21GuestOnState(payload) {
  if (Net.role !== 'guest' || !Net.active || Net.disconnected) return;
  if (!Net.inMatch) return;
  v21GuestApplySnapshot(payload);
}
function v21HostOnGuestRematch(payload) {
  if (!(Net.active && Net.role === 'host' && Net.inMatch && !Net.disconnected)) return;
  if (gameState.phase !== 'gameover') return;
  v21HostStartRematch();
}
function v21GuestOnRematch(payload) {
  if (Net.role !== 'guest' || !Net.active || Net.disconnected) return;
  v21MarkConnected(payload.from, 'host');
  Net.guestGameoverShown = false;
  Net.matchPaused = false; Net.pausedBy = null; Net.pauseReqLocal = false;
  v21HideOnlinePause();
  const go = document.getElementById('gameoverOverlay');
  if (go) go.classList.add('hidden');
  cancelPassCharge();
  shotCharge.active = false; shotCharge.power = 0;
  gameState.phase = 'countdown';
  updateCountdownUI();
  updateHUD();
}
function v21StartOnlineMatch() {
  if (!(Net.active && Net.role === 'host' && !Net.inMatch && !Net.disconnected)) return false;
  if (!Net.connected || !Net.guestPicks) { v21RefreshOnlineUI(); return false; }
  const homeId = V19Session.homeTeamId;
  const awayId = Net.guestPicks.awayTeamId;
  if (!validTeamId(homeId) || !validTeamId(awayId) || homeId === awayId) { v21RefreshOnlineUI(); return false; }
  V19Session.homeTeamId = homeId;
  V19Session.awayTeamId = awayId;
  V19Session.tactics.home = v21SanitizeTactics(V19Session.tactics.home);
  V19Session.tactics.away = v21SanitizeTactics(Net.guestPicks.tactics);
  V19Session.gameMode = 'online';
  applySessionToGame();
  saveV19Session();
  gameState.gameMode = 'online';
  gameState.difficulty = 'medium';
  gameState.gameSpeed = 'normal';
  if (gameState.mode !== 'timed3' && gameState.mode !== 'first5') gameState.mode = 'first5';
  if (V20Tournament) V20Tournament = null;
  if (typeof Net.hostPicks === 'object' && Net.hostPicks) Net.hostPicks = v21CurrentHostPicks();
  closeV19Overlays();
  closeSubsPanel();
  v21HideOnlineOverlaysForMatch();
  Net.inMatch = true;
  Net.disconnected = false; Net.matchPaused = false; Net.pausedBy = null; Net.pauseReqLocal = false;
  Net.remoteInput = { rawX: 0, rawY: 0, sprint: false, jockey: false };
  Net.events = []; Net.hostSnapshotAcc = 0; Net.lastSnap = null;
  Net.lastGuestInputAt = performance.now(); Net.guestGameoverShown = false;
  window.ISO_V17.botHome = false;
  v21SendWire({
    t: 'start', from: Net.peerId,
    match: {
      homeTeamId: V19Session.homeTeamId, awayTeamId: V19Session.awayTeamId,
      tactics: { home: v21SanitizeTactics(V19Session.tactics.home), away: v21SanitizeTactics(V19Session.tactics.away) },
      mode: gameState.mode, gameSpeed: gameState.gameSpeed, difficulty: gameState.difficulty
    }
  });
  resetMatch(true);
  refreshV20UI();
  v21SendStateNow();
  return true;
}
function v21HostStartRematch() {
  if (!(Net.active && Net.role === 'host' && Net.inMatch && !Net.disconnected && Net.connected)) return false;
  if (gameState.phase !== 'gameover') return false;
  Net.matchPaused = false; Net.pausedBy = null;
  v21HideOnlinePause();
  const go = document.getElementById('gameoverOverlay');
  if (go) go.classList.add('hidden');
  cancelPassCharge();
  shotCharge.active = false; shotCharge.power = 0;
  resetMatch(true);
  v21SendWire({ t: 'rematch', from: Net.peerId });
  v21SendStateNow();
  return true;
}
function v21OnlinePlayAgain() {
  if (!v21IsOnlineActiveSession() || Net.disconnected) return false;
  if (Net.role === 'host') return v21HostStartRematch();
  if (Net.role === 'guest') {
    if (!Net.inMatch) return false;
    v21SendWire({ t: 'rematch', from: Net.peerId });
    const pa = document.getElementById('playAgainBtn');
    if (pa) pa.textContent = 'Waiting for host...';
    return true;
  }
  return false;
}

// -------- Main online tick: snapshots, inputs, pings and handshake retries
function v21NetTick(rawDt) {
  if (!Net.active || Net.disconnected) return;
  const dt = Math.max(0, Math.min(0.25, Number(rawDt) || 0));
  if (Net.connected) {
    Net.pingAcc += dt;
    if (Net.pingAcc >= 1.0) {
      Net.pingAcc = 0;
      v21SendWire({ t: 'ping', from: Net.peerId, t0: Date.now() });
    }
  }
  if (Net.role === 'host') {
    if (Net.inMatch) {
      Net.hostSnapshotAcc += dt;
      const interval = (Net.matchPaused || gameState.phase === 'gameover') ? 0.25 : (1 / 16);
      if (Net.hostSnapshotAcc >= interval) {
        Net.hostSnapshotAcc = 0;
        v21SendStateNow();
      }
    }
  } else if (Net.role === 'guest') {
    if (!Net.inMatch) {
      if (Net.connected) {
        Net.handshakeAcc += dt;
        if (Net.handshakeAcc >= 0.8) {
          Net.handshakeAcc = 0;
          if (!Net.hostPicksReceived) v21SendHello();
          v21SendGuestPicks(false);
        }
      }
    } else {
      Net.guestInputAcc += dt;
      if (Net.guestInputAcc >= 0.04) {
        Net.guestInputAcc = 0;
        const blocked = Net.matchPaused || Net.pauseReqLocal || Net.disconnected ||
          gameState.phase === 'gameover' || gameState.phase === 'menu' ||
          (typeof v21OnlineInputBlocked === 'function' && v21OnlineInputBlocked());
        const inp = blocked ? { rawX: 0, rawY: 0, sprint: false, jockey: false } : readLocalHumanInput();
        v21SendWire({
          t: 'input', from: Net.peerId,
          x: Number(inp.rawX) || 0, y: Number(inp.rawY) || 0,
          sprint: !!inp.sprint, jockey: !!inp.jockey
        });
      }
    }
  }
}

// -------- Session lifecycle
function v21CheckCanGoOnline() {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    v21SetEntryMsg('No internet connection. Connect to the internet and try again.', true);
    return false;
  }
  if (typeof Net.transportFactory !== 'function' && (!window.supabase || typeof window.supabase.createClient !== 'function')) {
    v21SetEntryMsg('Online service could not load. Check your internet connection and reload.', true);
    return false;
  }
  return true;
}
function v21OnlineFail(message) {
  v21CloseTransport();
  Net.active = false; Net.role = null; Net.code = null; Net.peerId = null; Net.topic = null;
  Net.roomView = false; Net.connected = false; Net.status = 'error'; Net.pingMs = null;
  Net.hostPicks = null; Net.guestPicks = null; Net.hostPicksReceived = false;
  Net.lastSentHostSig = ''; Net.lastSentGuestSig = ''; Net.sawOpponent = false;
  Net.lastError = message || 'Connection failed.';
  v21SetEntryMsg(Net.lastError, true);
  if (typeof v21RefreshOnlineUI === 'function') v21RefreshOnlineUI();
}
function v21OpenChannel() {
  v21CloseTransport();
  Net.topic = 'room:' + Net.code;
  Net.seq = 0; Net.sawOpponent = false; Net.connected = false; Net.status = 'connecting';
  Net.opponentPeerId = null; Net.opponentRole = null;
  Net.hostPicksReceived = false; Net.lastSentHostSig = ''; Net.lastSentGuestSig = '';
  Net.pingMs = null; Net.pingAcc = 0; Net.handshakeAcc = 0;
  try {
    Net.transport = v21CreateTransport(Net.code);
    Net.transport.onMessage(v21HandleWireMessage);
    Net.transport.onPresence(v21HandlePresenceSync);
    Net.transport.subscribe(v21HandleChannelStatus);
  } catch (err) {
    Net.lastError = String((err && err.message) || err);
    v21OnlineFail('Could not connect to the online service. ' + Net.lastError);
    return;
  }
  v21ClearConnectTimeout();
  Net.connectTimer = setTimeout(() => {
    if (Net.active && !Net.connected && Net.status !== 'connected') {
      v21OnlineFail('Connection timed out. Check your internet connection and try again.');
    }
  }, 8000);
  if (typeof v21RefreshOnlineUI === 'function') v21RefreshOnlineUI();
}
function v21OpenOnlineLobby() {
  if (gameState.phase !== 'menu' || hasStartedMatchNow()) return false;
  if (isTournamentInProgress()) return false;
  if (V19Session.gameMode !== 'online') setGameMode('online');
  closeV19Overlays();
  const ov = document.getElementById('onlineOverlay');
  if (!ov) return false;
  ov.classList.remove('hidden');
  ov.setAttribute('aria-hidden', 'false');
  Net.overlayOpen = true;
  if (typeof v21RefreshOnlineUI === 'function') v21RefreshOnlineUI();
  return true;
}
function v21HandleModeCardClick() {
  if (gameState.phase !== 'menu' || hasStartedMatchNow()) return;
  if (isTournamentInProgress()) return;
  v21OpenOnlineLobby();
}
function v21CreateRoom() {
  if (gameState.phase !== 'menu' || hasStartedMatchNow() || isTournamentInProgress()) return false;
  if (Net.active && !Net.disconnected) return false;
  if (!v21CheckCanGoOnline()) return false;
  if (V19Session.gameMode !== 'online') setGameMode('online');
  const ov = document.getElementById('onlineOverlay');
  if (ov) { ov.classList.remove('hidden'); ov.setAttribute('aria-hidden', 'false'); }
  Net.overlayOpen = true;
  v21CloseTransport();
  v21ResetNetState();
  Net.active = true; Net.role = 'host';
  Net.peerId = v21NewPeerId();
  Net.code = v21GenerateRoomCode();
  Net.roomView = true;
  Net.status = 'connecting';
  Net.hostPicks = v21CurrentHostPicks();
  Net.lastSentHostSig = '';
  v21SetEntryMsg('', false);
  v21OpenChannel();
  if (typeof v21RefreshOnlineUI === 'function') v21RefreshOnlineUI();
  return true;
}
function v21JoinRoom(rawCode) {
  if (gameState.phase !== 'menu' || hasStartedMatchNow() || isTournamentInProgress()) return false;
  if (Net.active && !Net.disconnected) return false;
  const code = v21NormalizeRoomCode(rawCode);
  if (!v21IsValidRoomCode(code)) {
    v21SetEntryMsg('Enter a 5-character room code. No 0, O, 1 or I.', true);
    return false;
  }
  if (!v21CheckCanGoOnline()) return false;
  if (V19Session.gameMode !== 'online') setGameMode('online');
  const ov = document.getElementById('onlineOverlay');
  if (ov) { ov.classList.remove('hidden'); ov.setAttribute('aria-hidden', 'false'); }
  Net.overlayOpen = true;
  v21CloseTransport();
  v21ResetNetState();
  Net.active = true; Net.role = 'guest';
  Net.peerId = v21NewPeerId();
  Net.code = code;
  Net.roomView = true;
  Net.status = 'connecting';
  Net.guestPicks = v21CurrentGuestPicks();
  Net.lastSentGuestSig = '';
  v21SetEntryMsg('', false);
  v21OpenChannel();
  if (typeof v21RefreshOnlineUI === 'function') v21RefreshOnlineUI();
  return true;
}
function v21HandleOpponentLeft(message) {
  if (!Net.active || Net.disconnected) return;
  Net.disconnected = true;
  Net.connected = false;
  Net.status = 'opponent_left';
  Net.pauseReqLocal = false;
  Net.matchPaused = false;
  Net.lastError = message || 'Opponent left.';
  v21CloseTransport();
  v21HideOnlinePause();
  v21ShowDisconnectOverlay(
    Net.inMatch ? 'OPPONENT DISCONNECTED' : 'OPPONENT LEFT THE ROOM',
    Net.lastError || (Net.inMatch ? 'The other player left the match.' : 'The other player left the room.'),
    Net.inMatch ? 'The online match has ended. Return to the menu to play again.' : 'Return to the menu to create or join another room.'
  );
  if (typeof v21RefreshOnlineUI === 'function') v21RefreshOnlineUI();
}
function v21OnlineExitToMenu() {
  if (Net.active && Net.connected && !Net.disconnected && Net.transport) {
    v21SendWire({ t: 'leave', from: Net.peerId, reason: 'Opponent left the match.' });
    Net.disconnected = true;
  }
  v21CloseTransport();
  v21ResetNetState();
  v21ReturnToMainMenu();
}
function v21CloseLobbyToMenu() {
  const ov = document.getElementById('onlineOverlay');
  if (ov) { ov.classList.add('hidden'); ov.setAttribute('aria-hidden', 'true'); }
  Net.overlayOpen = false;
  if (gameState.phase !== 'menu') return;
  if (V19Session.gameMode === 'online') setGameMode('quick');
  refreshV20UI();
  updateHUD();
}
function v21ReturnToMainMenu() {
  const ov = document.getElementById('onlineOverlay');
  if (ov) { ov.classList.add('hidden'); ov.setAttribute('aria-hidden', 'true'); }
  const po = document.getElementById('onlinePauseOverlay');
  if (po) { po.classList.add('hidden'); po.setAttribute('aria-hidden', 'true'); }
  const d = document.getElementById('onlineDisconnectOverlay');
  if (d) { d.classList.add('hidden'); d.setAttribute('aria-hidden', 'true'); }
  Net.overlayOpen = false;
  closeSubsPanel();
  closeV19Overlays();
  V19Session.gameMode = 'quick';
  gameState.gameMode = 'quick';
  saveV19Session();
  applySessionToGame();
  resetMatch(false);
  refreshTeamSelectUI();
  refreshTacticsUI();
  refreshV20UI();
  updateHUD();
}
function v21OnBrowserOffline() {
  Net.offline = true;
  if (Net.active && !Net.disconnected) {
    if (Net.inMatch || Net.connected) v21HandleOpponentLeft('Network connection lost. No internet connection.');
    else v21OnlineFail('No internet connection.');
  }
  if (typeof v21RefreshOnlineUI === 'function') v21RefreshOnlineUI();
}
