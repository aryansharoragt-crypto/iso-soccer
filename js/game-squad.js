// isoSoccer V23 - Stamina, substitutions, public hooks (ISO_V17..V22), players/bench creation, resets, countdown.
    // =========================================================================
    // V17: STAMINA & SUBSTITUTIONS
    // =========================================================================
    // Clean hooks for V18 (team select & tactics): window.ISO_V17 exposes the bench definitions,
    // role labels, formation slots and substitution functions. V18 can replace the bench
    // (setBenchDefs), rename position labels (setRoleLabels) or change FORMATION before
    // resetMatch() without touching the stamina or substitution logic.
    const V17 = {
      benchSize: 4,
      humanMaxSubs: 5,
      botMaxSubs: 3,
      lowIndicator: 25,          // other players show a small stamina bar below this
      botLowStamina: 25,         // bots always sub a player below this
      botMinuteMark: 55,         // after this match minute bots also sub tired players
      botMinuteStamina: 48,
      botLateMinute: 75,
      botLateStamina: 58,
      botCheckEvery: 1.0,        // seconds between bot sub checks
      // Stamina rates per second at normal match pace (before the role multiplier).
      drain: {
        sprint: 0.42,            // full sprint
        hardRun: 0.075,          // running hard (near top normal speed)
        run: 0.04,               // normal running / jogging
        walkRegen: 0.02,         // walking recovers slowly
        standRegen: 0.06,        // standing recovers
        stoppageRegen: 0.15,     // waiting for a restart / stoppage
        charge: 0.8,             // extra per second while charging a shot/pass (scaled by power)
        slideCost: 1.5,          // one-off cost of a slide tackle
        tackleCost: 0.6          // one-off cost of a standing tackle
      },
      // Role stamina cost multipliers: runners (fullbacks, midfielders, attacking mid) tire faster
      // than centre backs, strikers and the keeper.
      roleMult: { GK: 0.55, CB: 0.85, FB: 1.10, CM: 1.12, AM: 1.02, ST: 0.88 },
      // Fatigue effects: at 0 stamina a player loses 13% top speed and is slightly less accurate.
      fatigue: { speedLoss: 0.13, from: 70, accuracy: 0.30, tackle: 0.10 },
      // Bench definitions per team: role group, position label, shirt number, name.
      benchDefs: {
        home: [
          { id: 'home_b1', group: 'DEF', label: 'CB', role: 'outfield', number: 4, name: 'ROOK' },
          { id: 'home_b2', group: 'MID', label: 'CM', role: 'outfield', number: 7, name: 'PIXEL' },
          { id: 'home_b3', group: 'MID', label: 'CM', role: 'outfield', number: 12, name: 'TITAN' },
          { id: 'home_b4', group: 'FWD', label: 'ST', role: 'outfield', number: 11, name: 'BLAZE' }
        ],
        away: [
          { id: 'away_b1', group: 'DEF', label: 'CB', role: 'outfield', number: 4, name: 'SLATE' },
          { id: 'away_b2', group: 'MID', label: 'CM', role: 'outfield', number: 7, name: 'QUILL' },
          { id: 'away_b3', group: 'MID', label: 'CM', role: 'outfield', number: 12, name: 'FORGE' },
          { id: 'away_b4', group: 'FWD', label: 'ST', role: 'outfield', number: 11, name: 'RAPTOR' }
        ]
      },
      // Position labels shown on the subs screen (V18 tactics can override these).
      slotLabels: { GK: 'GK', 0: 'CAM', 1: 'RB', 2: 'CB', 3: 'LB', 4: 'CM', 5: 'CM', 6: 'ST' },
      // Bench spots by the touchline (home = +y side, away = -y side, between pitch and stands).
      benchY: PITCH.halfWid + 96,
      benchX: [-126, -42, 42, 126]
    };

    function benchDefsForFormation(team, formationId) {
      const isHome = team === 'home';
      const names = isHome ? ['ROOK', 'PIXEL', 'TITAN', 'BLAZE'] : ['SLATE', 'QUILL', 'FORGE', 'RAPTOR'];
      const f = FORMATIONS[formationId] || FORMATIONS.f3211;
      if (f.id === 'f3211') {
        return [
          { id: team + '_b1', group: 'DEF', label: 'CB', role: 'outfield', number: 4, name: names[0] },
          { id: team + '_b2', group: 'MID', label: 'CM', role: 'outfield', number: 7, name: names[1] },
          { id: team + '_b3', group: 'MID', label: 'CM', role: 'outfield', number: 12, name: names[2] },
          { id: team + '_b4', group: 'FWD', label: 'ST', role: 'outfield', number: 11, name: names[3] }
        ];
      }
      const defLabels = f.slots.filter(s => s.position === 'DEF').map(s => s.label);
      const midLabels = f.slots.filter(s => s.position === 'MID' || s.position === 'AM').map(s => s.label);
      const fwdLabels = f.slots.filter(s => s.position === 'FWD').map(s => s.label);
      const cb = defLabels.find(l => l === 'CB') || defLabels[0] || 'CB';
      const cm = midLabels.find(l => l === 'CM' || l === 'CDM') || midLabels[0] || 'CM';
      const am = midLabels.find(l => l === 'CAM' || l === 'AM') || cm;
      const st = fwdLabels.find(l => l === 'ST' || l === 'CF') || fwdLabels[0] || 'ST';
      return [
        { id: team + '_b1', group: 'DEF', label: cb, role: 'outfield', number: 4, name: names[0] },
        { id: team + '_b2', group: 'MID', label: cm, role: 'outfield', number: 7, name: names[1] },
        { id: team + '_b3', group: 'MID', label: am, role: 'outfield', number: 12, name: names[2] },
        { id: team + '_b4', group: 'FWD', label: st, role: 'outfield', number: 11, name: names[3] }
      ];
    }
    function syncLegacyFormation() {
      const slots = teamFormation.home.slots;
      if (FORMATION !== slots) {
        FORMATION.length = 0;
        for (const s of slots) FORMATION.push(s);
      }
      if (window.ISO_V17) window.ISO_V17.formation = FORMATION;
    }
    function applySessionToGame(opts) {
      opts = opts || {};
      const hi = TEAM_INDEX_BY_ID[V19Session.homeTeamId];
      const ai = TEAM_INDEX_BY_ID[V19Session.awayTeamId];
      gameState.homeColorIdx = hi != null ? hi : 0;
      gameState.awayColorIdx = ai != null ? ai : 1;
      if (validGameModeId(V19Session.gameMode)) gameState.gameMode = V19Session.gameMode;
      for (const side of TEAM_SIDES) {
        const t = V19Session.tactics[side];
        teamFormation[side] = FORMATIONS[t.formation] || FORMATIONS.f3211;
        const defs = benchDefsForFormation(side, teamFormation[side].id);
        V17.benchDefs[side] = defs;
      }
      if (opts.clearOverrides) {
        for (const k of Object.keys(labelOverrides)) delete labelOverrides[k];
      }
      syncLegacyFormation();
    }
    function roleGroupOf(p) {
      if (!p) return 'MID';
      if (p.role === 'gk') return 'GK';
      if (p.position === 'DEF') return 'DEF';
      if (p.position === 'FWD') return 'FWD';
      return 'MID';
    }
    function slotLabelOf(p) {
      if (!p) return '';
      if (p.role === 'gk') return labelOverrides.GK || V17.slotLabels.GK || 'GK';
      const k = p.slot;
      if (labelOverrides[k] != null) return labelOverrides[k];
      const form = formationFor(p.team).slots;
      const f = form[k];
      if (f && f.label) return f.label;
      return (V17.slotLabels[k] != null ? V17.slotLabels[k] : (p.position || 'CM'));
    }
    function roleMultOf(p) {
      if (!p) return 1;
      if (p.role === 'gk') return V17.roleMult.GK;
      const lbl = slotLabelOf(p);
      if (lbl === 'CB') return V17.roleMult.CB;
      if (lbl === 'RB' || lbl === 'LB' || lbl === 'FB' || lbl === 'WB' || lbl === 'RWB' || lbl === 'LWB') return V17.roleMult.FB;
      if (lbl === 'ST' || lbl === 'CF' || lbl === 'LW' || lbl === 'RW') return V17.roleMult.ST;
      if (lbl === 'CAM' || lbl === 'AM') return V17.roleMult.AM;
      return V17.roleMult.CM;
    }
    // 0 = fresh (stamina >= 70), 1 = empty (stamina 0)
    function fatigueLevel(p) {
      const st = p && typeof p.stamina === 'number' ? p.stamina : 100;
      return 1 - Math.max(0, Math.min(1, st / V17.fatigue.from));
    }
    function fatigueSpeedMult(p) { return 1 - V17.fatigue.speedLoss * fatigueLevel(p); }
    function fatigueAccuracyMult(p) { return 1 + V17.fatigue.accuracy * fatigueLevel(p); }
    // Timed 3:00 mode compresses 90 minutes into 180 s, so stamina runs 600/180 = 3.33x faster
    // per real second there. First-to-5 treats 600 s as 90 minutes.
    function staminaPace() { return gameState.mode === 'timed3' ? (600 / 180) : 1; }
    function currentMatchMinute() {
      if (gameState.mode === 'timed3') {
        const elapsed = 180 - gameState.clock + (gameState.goldenGoal ? (gameState.goldenGoalTime || 0) : 0);
        return Math.max(0, elapsed) * 0.5;
      }
      return Math.max(0, gameState.matchElapsed || 0) * 0.15;
    }

    // -------- Bench (separate from `players`, so the sim, AI, ball and radar never see bench players)
    let bench = { home: [], away: [] };
    let _benchActors = [];
    function refreshBenchActors() { _benchActors = bench.home.concat(bench.away); }
    window.isoBench = { list: function () { return _benchActors; } };

    function benchSpot(team, idx) {
      const side = team === 'home' ? 1 : -1;
      return { x: V17.benchX[idx] || 0, y: side * V17.benchY, facingX: 0, facingY: -side };
    }
    function makeBenchPlayer(def, team, idx) {
      const spot = benchSpot(team, idx);
      return {
        id: def.id, team, role: def.role === 'gk' ? 'gk' : 'outfield',
        position: def.label, positionLabel: def.label, benchLabel: def.label, naturalGroup: def.group, group: def.group,
        slot: 10 + idx, number: def.number, name: def.name,
        x: spot.x, y: spot.y, vx: 0, vy: 0, facingX: spot.facingX, facingY: spot.facingY,
        stamina: 100, sprintLocked: false, staminaRate: 0, sprintActive: false, runSpeedRef: 200,
        animPhase: idx * 1.3 + (team === 'home' ? 0.4 : 2.2),
        kickTimer: 0, kickMaxTimer: 0.3, kickPower: 0.5, kickCurve: 0,
        skillTimer: 0, skillCooldown: 0, skillType: null,
        slideTimer: 0, slideCooldown: 0, tackleCooldown: 0, runTimer: 0, slideHit: false, jockeying: false,
        diveTimer: 0, diveDirY: 0, gkHoldTimer: 0, gkReactTimer: 0, stumbleTimer: 0, cornerAttackTimer: 0,
        aiThinkTimer: 0, aiTargetX: spot.x, aiTargetY: spot.y, aiWeaveDir: 1, aiPresser: false, aiPressSprint: false, aiMarkId: null, oneTwoTimer: 0,
        bench: true, benchIdx: idx, used: false, onPitch: false, subbedOff: false, subbedOn: false
      };
    }
    function createBench(limit) {
      bench = { home: [], away: [] };
      const n = limit || V17.benchSize;
      for (const team of ['home', 'away']) {
        const defs = (V17.benchDefs[team] || []).slice(0, n);
        for (let i = 0; i < defs.length; i++) bench[team].push(makeBenchPlayer(defs[i], team, i));
      }
      refreshBenchActors();
    }
    function setBenchSpot(bp, team, idx) {
      const spot = benchSpot(team, idx);
      bp.x = spot.x; bp.y = spot.y; bp.vx = 0; bp.vy = 0; bp.facingX = spot.facingX; bp.facingY = spot.facingY;
      bp.benchIdx = idx;
    }
    function resetSubsState() {
      gameState.subs = {
        home: { used: 0, max: isBotTeam('home') ? V17.botMaxSubs : V17.humanMaxSubs, history: [], offIds: [] },
        away: { used: 0, max: V17.botMaxSubs, history: [], offIds: [] }
      };
      gameState.subNotice = { text: '', tag: '', team: null, timer: 0 };
      gameState.matchElapsed = 0;
      gameState.goldenGoalTime = 0;
      botSubTimer = 0;
    }

    // -------- Substitutions
    function subBlockReason(team) {
      if (!gameState.subs || !gameState.subs[team]) return 'NO MATCH IN PROGRESS';
      if (gameState.phase === 'restart') return 'NOT DURING A RESTART';
      if (gameState.phase === 'menu') return 'START THE MATCH FIRST';
      if (gameState.phase === 'gameover') return 'MATCH IS OVER';
      if (gameState.phase !== 'playing' && gameState.phase !== 'countdown') return 'WAIT FOR PLAY TO RESUME';
      if (gameState.subs[team].used >= gameState.subs[team].max) return 'NO SUBS LEFT';
      return '';
    }
    function showSubNotice(team, off, incoming) {
      const offName = off.name || NAMES[off.id] || off.id;
      const onName = incoming.name || NAMES[incoming.id] || incoming.id;
      const st = gameState.subs[team];
      gameState.subNotice = {
        text: `SUB: ${offName} off, ${onName} on`,
        tag: `${team === 'home' ? 'HOME' : 'AWAY'} SUB ${st.used}/${st.max}`,
        team, timer: 4.0
      };
      spawnPopup(incoming.x, incoming.y, 62, 'SUB ON', '#38bdf8', 1.0);
    }
    function substitutePlayer(team, offId, benchId, opts = {}) {
      const st = gameState.subs && gameState.subs[team];
      if (!st) return { ok: false, reason: 'NO MATCH IN PROGRESS' };
      if (gameState.phase !== 'playing' && gameState.phase !== 'countdown') return { ok: false, reason: subBlockReason(team) || 'NOT NOW' };
      if (st.used >= st.max) return { ok: false, reason: 'NO SUBS LEFT' };
      const offIdx = players.findIndex(p => p.id === offId && p.team === team);
      if (offIdx < 0) return { ok: false, reason: 'PLAYER NOT ON PITCH' };
      const bIdx = bench[team].findIndex(b => b.id === benchId);
      if (bIdx < 0) return { ok: false, reason: 'PLAYER NOT ON BENCH' };
      const incoming = bench[team][bIdx];
      if (incoming.used || incoming.onPitch) return { ok: false, reason: 'PLAYER CANNOT RETURN' };
      const off = players[offIdx];
      // The replacement takes the outgoing player's spot, role and formation slot.
      incoming.slot = off.slot; incoming.role = off.role; incoming.position = off.position;
      incoming.positionLabel = off.positionLabel || slotLabelOf(off);
      incoming.x = off.x; incoming.y = off.y; incoming.vx = off.vx; incoming.vy = off.vy;
      incoming.facingX = off.facingX; incoming.facingY = off.facingY;
      incoming.animPhase = off.animPhase;
      incoming.stamina = 100;
      incoming.sprintLocked = false; incoming.staminaRate = 0; incoming.sprintActive = false; incoming.sprintGate = 0; incoming.sprintOpen = false;
      incoming.stumbleTimer = 0; incoming.slideTimer = 0; incoming.slideCooldown = 0; incoming.tackleCooldown = 0;
      incoming.skillTimer = 0; incoming.skillCooldown = 0; incoming.skillType = null;
      incoming.kickTimer = 0; incoming.kickPower = 0.5; incoming.runTimer = 0; incoming.oneTwoTimer = 0; incoming.jockeying = false;
      incoming.diveTimer = 0; incoming.diveDirY = 0; incoming.gkHoldTimer = 0; incoming.gkReactTimer = 0; incoming.gkRecoverTimer = 0;
      incoming.shield = false; incoming.shielding = false; incoming.firstTouchTimer = 0; incoming.firstTouchPower = 0; incoming.firstTouchSide = 0; incoming.firstTouchRoll = 0;
      incoming.effortCd = 0; incoming.effortTouchTimer = 0; incoming.effortTouchPower = 0; incoming.ballHeaderCd = 0; incoming.deflectCd = 0; incoming.turnLean = 0; incoming.brakeLean = 0;
      incoming.aiThinkTimer = 0.08 + Math.random() * 0.22; incoming.aiPresser = false; incoming.aiPressSprint = false; incoming.aiMarkId = null;
      incoming.aiTargetX = incoming.x; incoming.aiTargetY = incoming.y;
      incoming.bench = false; incoming.onPitch = true; incoming.used = false; incoming.subbedOff = false; incoming.subbedOn = true;
      // Outgoing player leaves the pitch and sits on the bench; he cannot come back.
      off.bench = true; off.onPitch = false; off.used = true; off.subbedOff = true;
      off.vx = 0; off.vy = 0; off.slideTimer = 0; off.stumbleTimer = 0; off.jockeying = false; off.sprintActive = false; off.shield = false; off.shielding = false; off.turnLean = 0; off.brakeLean = 0;
      off.benchLabel = off.positionLabel || slotLabelOf(off);
      off.slot = -1;
      players[offIdx] = incoming;
      bench[team][bIdx] = off;
      setBenchSpot(off, team, bIdx);
      refreshBenchActors();
      // Ball, control and restart references move to the replacement.
      if (ball.owner === off) ball.owner = incoming;
      if (ball.lastTouchPlayerId === off.id) ball.lastTouchPlayerId = incoming.id;
      if (ball.restartNoTouchPlayerId === off.id) ball.restartNoTouchPlayerId = incoming.id;
      if (lastPassInfo) {
        if (lastPassInfo.fromId === off.id) lastPassInfo.fromId = incoming.id;
        if (lastPassInfo.targetId === off.id) lastPassInfo.targetId = incoming.id;
        if (lastPassInfo.receiverId === off.id) lastPassInfo.receiverId = incoming.id;
      }
      if (offsideState.flaggedIds) {
        for (let i = 0; i < offsideState.flaggedIds.length; i++) if (offsideState.flaggedIds[i] === off.id) offsideState.flaggedIds[i] = incoming.id;
      }
      if (offsideState.receiverId === off.id) offsideState.receiverId = incoming.id;
      if (restartState.takerId === off.id) restartState.takerId = incoming.id;
      if (restartState.keeperId === off.id) restartState.keeperId = incoming.id;
      if (controlledPlayer === off) controlledPlayer = incoming;
      if (awayControlledPlayer === off) awayControlledPlayer = incoming;
      // Replay frames are indexed by player array position; drop old frames so a sub never replays on the wrong body.
      if (replay && replay.frames && replay.frames.length) replay.frames = [];
      st.used++;
      st.offIds.push(off.id);
      st.history.push({
        offId: off.id, offName: off.name || NAMES[off.id] || off.id,
        onId: incoming.id, onName: incoming.name || NAMES[incoming.id] || incoming.id,
        minute: Math.floor(currentMatchMinute()), bot: !!opts.bot
      });
      showSubNotice(team, off, incoming);
      return { ok: true, off: off.id, on: incoming.id, used: st.used, left: st.max - st.used };
    }

    // -------- Bot substitutions
    let botSubTimer = 0;
    function isBotTeam(team) {
      if (team === 'away') return true;
      return !!(window.ISO_V17 && window.ISO_V17.botHome);
    }
    function updateBotSubs(dt) {
      if (gameState.phase !== 'playing') return;
      botSubTimer -= dt;
      if (botSubTimer > 0) return;
      botSubTimer = V17.botCheckEvery;
      for (const team of ['home', 'away']) {
        if (!isBotTeam(team)) continue;
        const st = gameState.subs && gameState.subs[team];
        if (!st || st.used >= st.max) continue;
        const minute = currentMatchMinute();
        let threshold = V17.botLowStamina;
        if (minute >= V17.botLateMinute) threshold = V17.botLateStamina;
        else if (minute >= V17.botMinuteMark) threshold = V17.botMinuteStamina;
        const avail = bench[team].filter(b => !b.used && !b.onPitch);
        if (!avail.length) continue;
        // Bots only make role-for-role subs: pick the most tired player whose role group still has
        // a bench player available. If none is available the tired player stays on.
        let cand = null, pick = null;
        for (const p of players) {
          if (p.team !== team) continue;
          if (p === ball.owner) continue;
          if (p.stamina >= threshold) continue;
          const exact = avail.find(b => b.group === roleGroupOf(p));
          if (exact && (!cand || p.stamina < cand.stamina)) { cand = p; pick = exact; }
        }
        if (!cand || !pick) continue;
        substitutePlayer(team, cand.id, pick.id, { bot: true });
      }
    }

    // -------- Stamina update (one model for human and bots)
    function updateAllStamina(dt) {
      const pace = staminaPace();
      const D = V17.drain;
      for (const p of players) {
        const spd = Math.hypot(p.vx, p.vy);
        const ref = p.runSpeedRef || 200;
        let rate;
        if (p.sprintActive && spd > ref * 0.35) rate = D.sprint;
        else if (spd > ref * 0.90) rate = D.hardRun;
        else if (spd > ref * 0.40) rate = D.run;
        else if (spd > ref * 0.10) rate = -D.walkRegen;
        else rate = -D.standRegen;
        if (p === controlledPlayer && (shotCharge.active || passCharge.active)) {
          const pw = shotCharge.active ? shotCharge.power : passCharge.power;
          rate += D.charge * Math.max(0.25, pw);
        }
        // V18: remember the REAL net change per second (+ = recovering, - = draining) so the HUD never lies.
        const before = p.stamina;
        if (rate > 0) p.stamina = Math.max(0, p.stamina - rate * roleMultOf(p) * pace * teamStaminaDrainMult(p.team) * dt);
        else p.stamina = Math.min(100, p.stamina - rate * pace * dt);
        p.staminaRate = dt > 0 ? (p.stamina - before) / dt : 0;
        if (p.stamina <= 10) p.sprintLocked = true;
        else if (p.stamina >= 18) p.sprintLocked = false;   // V18: clears at 18 % even while Shift is still held
      }
    }
    function recoverAllStamina(dt) {
      const gain = V17.drain.stoppageRegen * staminaPace() * dt;
      for (const p of players) {
        const before = p.stamina;
        p.stamina = Math.min(100, p.stamina + gain);
        p.staminaRate = dt > 0 ? (p.stamina - before) / dt : 0;
      }
    }

    // -------- Subs panel state (pause menu -> Subs)
    let subsSel = { offId: null, benchId: null };
    let subsMsgText = '';
    let subsMsgCls = 'subs-msg';
    function subsPanelOpen() {
      const el = document.getElementById('subsPanel');
      return !!(el && el.classList.contains('open'));
    }
    function staminaColor(st) { return st < 25 ? '#fb7185' : (st < 50 ? '#fbbf24' : '#34d399'); }
    function openSubsPanel() {
      if (subBlockReason('home')) { refreshSetupUI(); return; }
      subsSel = { offId: null, benchId: null };
      subsMsgText = ''; subsMsgCls = 'subs-msg';
      const el = document.getElementById('subsPanel');
      if (!el) return;
      el.classList.add('open');
      el.setAttribute('aria-hidden', 'false');
      renderSubsPanel();
    }
    function closeSubsPanel() {
      const el = document.getElementById('subsPanel');
      if (!el) return;
      el.classList.remove('open');
      el.setAttribute('aria-hidden', 'true');
    }
    function renderSubsPanel() {
      const st = gameState.subs && gameState.subs.home;
      const onList = document.getElementById('subsOnList');
      const benchList = document.getElementById('subsBenchList');
      const info = document.getElementById('subsPanelInfo');
      const msg = document.getElementById('subsMsg');
      const pick = document.getElementById('subsPick');
      const confirmBtn = document.getElementById('confirmSubBtn');
      if (!st || !onList || !benchList) return;
      const left = Math.max(0, st.max - st.used);
      info.textContent = `HOME SUBS LEFT ${left} OF ${st.max}`;
      const reason = subBlockReason('home');
      const homePlayers = players.filter(p => p.team === 'home');
      homePlayers.sort((a, b) => (a.role === 'gk' ? -1 : a.slot) - (b.role === 'gk' ? -1 : b.slot));
      let html = '';
      for (const p of homePlayers) {
        const stv = Math.round(p.stamina);
        const lbl = slotLabelOf(p);
        const sel = subsSel.offId === p.id ? ' sel' : '';
        const isCtrl = p === controlledPlayer ? ' (YOU)' : '';
        html += `<button type="button" class="sub-row${sel}" data-sub-off="${p.id}"><span class="sub-num">${p.number}</span><span class="sub-name">${p.name || NAMES[p.id] || p.id}${isCtrl}</span><span class="sub-pos${lbl === 'GK' ? ' gk' : ''}">${lbl}</span><span class="sub-stam"><span class="sub-stam-track"><span class="sub-stam-fill" style="width:${stv}%;background:${staminaColor(stv)}"></span></span><span class="sub-stam-txt">${stv}%</span></span></button>`;
      }
      onList.innerHTML = html;
      let bhtml = '';
      for (const b of bench.home) {
        const used = !!(b.used || b.onPitch);
        const lbl = b.benchLabel || b.positionLabel || b.position || '';
        const sel = subsSel.benchId === b.id && !used ? ' sel' : '';
        const stv = Math.round(b.stamina);
        const stamHtml = used
          ? '<span class="sub-stam-txt" style="flex:1 1 auto;text-align:left">USED</span>'
          : `<span class="sub-stam-track"><span class="sub-stam-fill" style="width:${stv}%;background:${staminaColor(stv)}"></span></span><span class="sub-stam-txt">${stv}%</span>`;
        bhtml += `<button type="button" class="sub-row${sel}${used ? ' used' : ''}" data-sub-bench="${b.id}" ${used ? 'disabled' : ''}><span class="sub-num">${b.number}</span><span class="sub-name">${b.name || NAMES[b.id] || b.id}</span><span class="sub-pos${lbl === 'GK' ? ' gk' : ''}">${lbl}</span><span class="sub-stam">${stamHtml}</span></button>`;
      }
      benchList.innerHTML = bhtml;
      const offP = subsSel.offId ? players.find(p => p.id === subsSel.offId && p.team === 'home') : null;
      const onB = subsSel.benchId ? bench.home.find(b => b.id === subsSel.benchId && !b.used && !b.onPitch) : null;
      if (offP && onB) pick.textContent = `${offP.name || NAMES[offP.id] || offP.id} (${slotLabelOf(offP)}) OFF  >  ${onB.name || NAMES[onB.id] || onB.id} (${onB.benchLabel || onB.positionLabel || ''}) ON`;
      else if (offP) pick.textContent = `${offP.name || NAMES[offP.id] || offP.id} SELECTED - NOW PICK A BENCH PLAYER`;
      else if (onB) pick.textContent = `${onB.name || NAMES[onB.id] || onB.id} SELECTED - NOW PICK A PLAYER ON THE PITCH`;
      else pick.textContent = 'SELECT A PLAYER ON THE PITCH AND A PLAYER ON THE BENCH';
      confirmBtn.disabled = !(offP && onB) || !!reason;
      if (reason) { msg.textContent = reason; msg.className = 'subs-msg warn'; }
      else { msg.textContent = subsMsgText; msg.className = subsMsgCls; }
    }


    let lastPassInfo = null;
    function resolvePassOnPickup(p) {
      if (!lastPassInfo || lastPassInfo.resolved) return;
      lastPassInfo.resolved = true;
      if (lastPassInfo.team === p.team && p.id !== lastPassInfo.fromId) {
        gameState.stats[p.team].passesCompleted = (gameState.stats[p.team].passesCompleted || 0) + 1;
      }
    }
    let players = [];
    let controlledPlayer = null;
    let awayControlledPlayer = null;
    let particles = [];
    let floatingPopups = [];
    let slideMarks = [];

    // Derived motion telemetry keyed by player id
    const motionMetaMap = new Map();
    function getMotionMeta(p) {
      let m = motionMetaMap.get(p.id);
      if (!m) {
        m = {
          prevVx: p.vx || 0,
          prevVy: p.vy || 0,
          turnInertia: 0,
          brakeAmount: 0
        };
        motionMetaMap.set(p.id, m);
      }
      return m;
    }

    function createPlayers() {
      players = [];
      motionMetaMap.clear();
      const makePlayer = (id, team, role, number, x, y, facingX, animPhase, position, slot) => ({
        id,
        team,
        role,
        position: position || role,
        slot: slot === undefined ? -1 : slot,
        number,
        x,
        y,
        vx: 0,
        vy: 0,
        facingX,
        facingY: 0,
        stamina: 100,
        sprintLocked: false,
        staminaRate: 0,
        animPhase,
        kickTimer: 0,
        kickMaxTimer: 0.3,
        kickPower: 0.5,
        skillTimer: 0,
        skillCooldown: 0,
        skillType: null,
        slideTimer: 0,
        slideCooldown: 0,
        tackleCooldown: 0,
        runTimer: 0,
        slideHit: false,
        jockeying: false,
        diveTimer: 0,
        diveDirY: 0,
        gkHoldTimer: 0,
        gkReactTimer: 0,
        gkRecoverTimer: 0,
        shield: false,
        shielding: false,
        firstTouchTimer: 0,
        firstTouchDur: 0,
        firstTouchPower: 0,
        firstTouchDirX: 0,
        firstTouchDirY: 0,
        firstTouchSide: 0,
        firstTouchZ: 0,
        firstTouchRoll: 0,
        effortCd: 0,
        effortTouchTimer: 0,
        effortTouchPower: 0,
        ballHeaderCd: 0,
        deflectCd: 0,
        turnLean: 0,
        brakeLean: 0,
        stumbleTimer: 0,
        aiThinkTimer: 0.08 + Math.random() * 0.22,
        aiTargetX: x,
        aiTargetY: y,
        aiWeaveDir: team === 'home' ? 1 : -1,
        aiPresser: false,
        aiPressSprint: false,
        aiMarkId: null,
        oneTwoTimer: 0,
        sprintActive: false,
        runSpeedRef: 200,
        positionLabel: '',
        naturalGroup: '',
        onPitch: true,
        bench: false,
        used: false
      });

      // Home team: 1 GK + 7 outfield (formation chosen in Tactics; default 3-2-1-1)
      players.push(makePlayer('home_gk', 'home', 'gk', 1, -PITCH.halfLen + PITCH.gkLine, 0, 1, 0, 'GK', -1));
      formationFor('home').slots.forEach((f, idx) => {
        const x = f.nx * PITCH.halfLen;
        const y = f.ny * PITCH.halfWid;
        players.push(makePlayer(`home_${idx + 1}`, 'home', 'outfield', f.number, x, y, 1, idx * 0.7, f.position, idx));
      });

      // Away team: 1 GK + 7 outfield (mirrored, own formation)
      players.push(makePlayer('away_gk', 'away', 'gk', 1, PITCH.halfLen - PITCH.gkLine, 0, -1, 1.4, 'GK', -1));
      formationFor('away').slots.forEach((f, idx) => {
        const x = -f.nx * PITCH.halfLen;
        const y = -f.ny * PITCH.halfWid;
        players.push(makePlayer(`away_${idx + 1}`, 'away', 'outfield', f.number, x, y, -1, 2.1 + idx * 0.7, f.position, idx));
      });

      for (const p of players) {
        p.positionLabel = slotLabelOf(p);
        p.naturalGroup = roleGroupOf(p);
        p.onPitch = true;
        p.bench = false;
      }
      applyDisciplineOnCreate();
      controlledPlayer = players.find(p => p.team === 'home' && p.role === 'outfield' && p.slot === 0)
        || players.find(p => p.team === 'home' && p.role === 'outfield')
        || players.find(p => p.team === 'home')
        || players[0];
    }


    function resetPositionsForKickoff(kickoffTeam = 'home') {
      // V17: a fresh lineup is built only for a new match. After a goal the same players keep their
      // stamina, cards and substitutions; only positions and transient state are reset.
      if (gameState.__freshLineup || !players.length) {
        gameState.__freshLineup = false;
        createPlayers();
        createBench();
      } else {
        resetPlayersForKickoff();
      }

      const mk = (p) => p.team === 'home' ? 1 : -1;
      for (const p of players) {
        if (p.role === 'gk') {
          const ownGoalSide = p.team === 'home' ? -1 : 1;
          p.x = ownGoalSide * (PITCH.halfLen - PITCH.gkLine);
          p.y = 0;
          p.facingX = p.team === 'home' ? 1 : -1;
          p.facingY = 0;
          p.vx = 0; p.vy = 0;
          p.diveTimer = 0; p.diveDirY = 0; p.gkHoldTimer = 0; p.gkReactTimer = 0;
          p.aiTargetX = p.x; p.aiTargetY = p.y;
          continue;
        }
        const form = formationFor(p.team).slots;
        const f = form[p.slot] || form[0];
        const side = mk(p);
        p.x = side * f.nx * PITCH.halfLen;
        p.y = side * f.ny * PITCH.halfWid;
        p.facingX = side;
        p.facingY = 0;
        p.vx = 0; p.vy = 0;
        p.stumbleTimer = 0; p.slideTimer = 0; p.skillTimer = 0; p.skillType = null;
        p.tackleCooldown = 0; p.slideCooldown = 0; p.runTimer = 0;
        p.aiThinkTimer = 0.08 + Math.random() * 0.22;
        p.aiPresser = false; p.aiPressSprint = false; p.aiMarkId = null;
        p.oneTwoTimer = 0;
        if (p.slot === 0 && p.team === kickoffTeam) {
          // Kickoff taker starts on the ball, like V11 home_1.
          p.x = (p.team === 'home' ? -1 : 1) * 0.045 * PITCH.halfLen;
          p.y = 0;
        }
        p.aiTargetX = p.x; p.aiTargetY = p.y;
      }

      ball.x = 0;
      ball.y = 0;
      ball.z = 0;
      ball.vx = 0;
      ball.vy = 0;
      ball.vz = 0;
      ball.spin = 0;
      ball.owner = null;
      ball.lastTouchTeam = kickoffTeam;
      ball.lastTouchPlayerId = (players.find(p => p.team === kickoffTeam && p.role === 'outfield' && p.slot === 0) || {}).id || null;
      ball.restartNoTouchPlayerId = null;
      ball.pickupCooldown = 0.2;
      ball.flickLanding = false;
      ball.trail = [];
      lastPassInfo = null;
      shotCharge.active = false;
      shotCharge.power = 0;
      passCharge.active = false;
      passCharge.power = 0;
      passCharge.through = false;
      dribbleState.skillCooldown = 0;
      dribbleState.touchPhase = 0;
      clearRestartState();
      clearOffsideState();
      for (const p of players) { p.cornerAttackTimer = 0; }
      resetRefereeForKickoff(kickoffTeam);
      controlledPlayer = players.find(p => p.team === 'home' && p.role === 'outfield' && p.slot === 0)
        || players.find(p => p.team === 'home' && p.role === 'outfield')
        || players.find(p => p.team === 'home')
        || players[0];
      awayControlledPlayer = players.find(p => p.team === 'away' && p.role === 'outfield' && p.slot === 0)
        || players.find(p => p.team === 'away' && p.role === 'outfield')
        || players.find(p => p.team === 'away')
        || null;
    }

    // V17: reset transient state for kickoff without touching stamina, cards or substitutions.
    function resetPlayersForKickoff() {
      for (const p of players) {
        p.vx = 0; p.vy = 0;
        p.stumbleTimer = 0; p.slideTimer = 0; p.slideCooldown = 0; p.tackleCooldown = 0;
        p.skillTimer = 0; p.skillCooldown = 0; p.skillType = null;
        p.kickTimer = 0; p.kickMaxTimer = 0.3; p.kickPower = 0.5;
        p.runTimer = 0; p.oneTwoTimer = 0; p.slideHit = false; p.jockeying = false;
        p.diveTimer = 0; p.diveDirY = 0; p.gkHoldTimer = 0; p.gkReactTimer = 0; p.gkRecoverTimer = 0;
        p.shield = false; p.shielding = false; p.jockeying = false;
        p.firstTouchTimer = 0; p.firstTouchDur = 0; p.firstTouchPower = 0; p.firstTouchDirX = 0; p.firstTouchDirY = 0; p.firstTouchSide = 0; p.firstTouchZ = 0; p.firstTouchRoll = 0;
        p.effortCd = 0; p.effortTouchTimer = 0; p.effortTouchPower = 0; p.ballHeaderCd = 0; p.deflectCd = 0; p.turnLean = 0; p.brakeLean = 0;
        p.cornerAttackTimer = 0; p.aiPresser = false; p.aiPressSprint = false; p.aiMarkId = null;
        p.sprintActive = false; p.sprintGate = 0; p.sprintOpen = false;
        p.aiThinkTimer = 0.08 + Math.random() * 0.22;
        p.aiWeaveDir = p.team === 'home' ? 1 : -1;
      }
    }


    function resetMatch(startImmediately = false) {
      gameState.score.home = 0;
      gameState.score.away = 0;
      gameState.clock = 180;
      gameState.goldenGoal = false;
      gameState.celebrationTimer = 0;
      gameState.lastScorer = null;
      gameState.scorerPlayerId = null;
      gameState.stats = {
        home: { shots: 0, passes: 0, passesCompleted: 0, tackles: 0, saves: 0, fouls: 0, yellows: 0, reds: 0, offsides: 0, corners: 0, throwIns: 0, goalKicks: 0, freeKicks: 0, penalties: 0 },
        away: { shots: 0, passes: 0, passesCompleted: 0, tackles: 0, saves: 0, fouls: 0, yellows: 0, reds: 0, offsides: 0, corners: 0, throwIns: 0, goalKicks: 0, freeKicks: 0, penalties: 0 }
      };
      lastPassInfo = null;
      gameState.discipline = { home: {}, away: {} };
      gameState.refDecision = { text: '', hint: '', card: null, team: null, timer: 0 };
      // V17: new match = new bench, fresh substitution counters, fresh lineup
      resetSubsState();
      gameState.__freshLineup = true;
      closeSubsPanel();
      subsSel = { offId: null, benchId: null };
      subsMsgText = ''; subsMsgCls = 'subs-msg';
      clearRestartState();
      clearOffsideState();
      particles = [];
      floatingPopups = [];
      slideMarks = [];
      resetPositionsForKickoff('home');
      replay.frames = [];

      if (startImmediately) {
        document.getElementById('setupOverlay').classList.add('hidden');
        document.getElementById('gameoverOverlay').classList.add('hidden');
        startCountdown('KICKOFF', 'match', COUNTDOWN_LENGTH);
      } else {
        gameState.phase = 'menu';
        if (gameState.countdown) { gameState.countdown.active = false; gameState.countdown.time = 0; }
        document.getElementById('gameoverOverlay').classList.add('hidden');
        document.getElementById('setupOverlay').classList.remove('hidden');
        updateCountdownUI();
      }
      refreshSetupUI();
      updateHUD();
    }

    // =========================================================================
    // V19: KICKOFF / RESTART COUNTDOWN + WHISTLE
    // =========================================================================
    const COUNTDOWN_LENGTH = 5.0;
    function startCountdown(label = 'KICKOFF', kind = 'match', duration = COUNTDOWN_LENGTH) {
      if (!gameState.countdown) gameState.countdown = { active: false, time: 0, total: 5, label: '', kind: '' };
      const cd = gameState.countdown;
      duration = duration == null ? COUNTDOWN_LENGTH : Math.max(0.1, duration);
      cd.active = true;
      cd.time = duration;
      cd.total = duration;
      cd.label = label;
      cd.kind = kind;
      gameState.phase = 'countdown';
      gameState.bannerTimer = 0;
      shotCharge.active = false; shotCharge.power = 0;
      cancelPassCharge();
      closeSubsPanel();
      closeV19Overlays();
      if (ball.owner && !players.includes(ball.owner)) ball.owner = null;
      for (const p of players) {
        p.vx = 0; p.vy = 0; p.sprintActive = false; p.jockeying = false; p.staminaRate = 0;
        p.slideTimer = 0; p.stumbleTimer = 0; p.diveTimer = 0;
      }
      ball.vx = 0; ball.vy = 0; ball.vz = 0; ball.spin = 0;
      if (!ball.owner) ball.z = 0;
      gameState.refDecision = { text: '', hint: '', card: null, team: null, timer: 0 };
      // Audio is unlocked by the user gesture handlers (buttons/keyboard). Never create an
      // AudioContext here, so a blocked/missing audio device cannot stop the countdown.
      try { sfx.playWhistle(false); } catch (err) {}   // whistle when the countdown starts
      v21QueueEvent('whistleShort');
      updateCountdownUI();
      updateHUD();
    }
    function endCountdown() {
      const cd = gameState.countdown;
      if (!cd || !cd.active) return;
      cd.active = false;
      cd.time = 0;
      gameState.phase = 'playing';
      for (const p of players) { p.vx = 0; p.vy = 0; p.staminaRate = 0; }
      ball.vx = 0; ball.vy = 0; ball.vz = 0;
      try { sfx.playWhistle(true); } catch (err) {}   // whistle when play begins
      v21QueueEvent('whistleLong');
      updateCountdownUI();
      updateHUD();
    }
    function skipCountdown() {
      if (gameState.phase === 'countdown' || (gameState.countdown && gameState.countdown.active)) {
        endCountdown();
        return true;
      }
      return false;
    }

