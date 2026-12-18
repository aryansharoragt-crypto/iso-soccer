// isoSoccer V23 - View, input, ball and player state; V22 tuning; formations, tactics, game modes, team stats.
    // =========================================================================
    // 3. CAMERA, INPUT, BALL & PLAYER ENTITIES
    // =========================================================================
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');

    const viewState = {
      width: window.innerWidth,
      height: window.innerHeight,
      camX: -700,
      camY: 0,
      camZ: 330,
      lookX: 0,
      lookY: 0,
      lookZ: 14,
      focalLength: 633,
      motionOffsetX: 0,
      motionOffsetY: 0,
      // V13 camera springs (critically damped): focus, camera position, look target and focal length.
      trackX: 0, trackY: 0, trackVX: 0, trackVY: 0,
      camVX: 0, camVY: 0, camVZ: 0, lookVX: 0, lookVY: 0, focalV: 0,
      goalOrbitSide: 0
    };

    const keysDown = new Set();
    const touchInput = {
      active: false,
      dx: 0,
      dy: 0,
      sprint: false
    };

    const shotCharge = {
      active: false,
      power: 0
    };

    // V13: held pass / through-ball charge (EA FC style).
    const passCharge = {
      active: false,
      power: 0,
      through: false
    };

    const dribbleState = {
      skillCooldown: 0,
      touchPhase: 0
    };

    const ball = {
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      spin: 0,
      radius: 9.5,
      owner: null,
      lastTouchTeam: 'home',
      lastTouchPlayerId: null,
      restartNoTouchPlayerId: null,
      pickupCooldown: 0,
      flickLanding: false,
      trail: []
    };

    // V22: FC-style ball & movement tuning constants (units: pitch units, seconds).
    const V22_PHYS = {
      groundDragPerSec: 0.72,
      airDragPerSec: 0.88,
      groundRollResist: 32,
      bounceRestitution: 0.57,
      bounceKeep: 0.80,
      postRestitution: 0.64,
      gravity: 540,
      gkMaxReachZ: 84
    };

    // V19: 7-outfield formations (8v8 with keeper). The famous 11v11 names are kept as labels,
    // with the 8v8 shape shown under each card: 4-4-2 -> 4 DEF / 2 MID / 1 ST, 4-3-3 -> 4 DEF / 1 MID / 2 FWD,
    // 3-5-2 -> 3 DEF / 3 MID / 1 ST. The original 3-2-1-1 stays the default.
    const FORMATION_DEFAULT = [
      { position: 'AM',  nx: -0.07, ny: -0.16, number: 10, label: 'CAM' },
      { position: 'DEF', nx: -0.48, ny: -0.64, number: 2,  label: 'RB' },
      { position: 'DEF', nx: -0.64, ny:  0.00, number: 5,  label: 'CB' },
      { position: 'DEF', nx: -0.48, ny:  0.64, number: 3,  label: 'LB' },
      { position: 'MID', nx: -0.26, ny: -0.36, number: 6,  label: 'CM' },
      { position: 'MID', nx: -0.26, ny:  0.36, number: 8,  label: 'CM' },
      { position: 'FWD', nx: -0.04, ny:  0.14, number: 9,  label: 'ST' }
    ];
    const FORMATIONS = {
      f3211: { id: 'f3211', name: '3-2-1-1', note: 'Default 8v8: 3 DEF · 2 MID · 1 AM · 1 ST', slots: FORMATION_DEFAULT },
      f442: { id: 'f442', name: '4-4-2', note: '8v8: 4 DEF · 2 MID · 1 ST', slots: [
        { position: 'MID', nx: -0.22, ny: -0.14, number: 6, label: 'CM' },
        { position: 'DEF', nx: -0.46, ny: -0.70, number: 2, label: 'RB' },
        { position: 'DEF', nx: -0.64, ny: -0.22, number: 5, label: 'CB' },
        { position: 'DEF', nx: -0.64, ny:  0.22, number: 4, label: 'CB' },
        { position: 'DEF', nx: -0.46, ny:  0.70, number: 3, label: 'LB' },
        { position: 'MID', nx: -0.26, ny:  0.24, number: 8, label: 'CM' },
        { position: 'FWD', nx: -0.05, ny:  0.04, number: 9, label: 'ST' }
      ] },
      f433: { id: 'f433', name: '4-3-3', note: '8v8: 4 DEF · 1 MID · 2 FWD', slots: [
        { position: 'MID', nx: -0.23, ny: -0.08, number: 8, label: 'CM' },
        { position: 'DEF', nx: -0.48, ny: -0.68, number: 2, label: 'RB' },
        { position: 'DEF', nx: -0.66, ny: -0.22, number: 5, label: 'CB' },
        { position: 'DEF', nx: -0.66, ny:  0.22, number: 4, label: 'CB' },
        { position: 'DEF', nx: -0.48, ny:  0.68, number: 3, label: 'LB' },
        { position: 'FWD', nx: -0.10, ny: -0.38, number: 7, label: 'LW' },
        { position: 'FWD', nx: -0.08, ny:  0.34, number: 9, label: 'RW' }
      ] },
      f352: { id: 'f352', name: '3-5-2', note: '8v8: 3 DEF · 3 MID · 1 ST', slots: [
        { position: 'AM',  nx: -0.19, ny: -0.10, number: 10, label: 'CAM' },
        { position: 'DEF', nx: -0.48, ny: -0.62, number: 2,  label: 'RB' },
        { position: 'DEF', nx: -0.64, ny:  0.00, number: 5,  label: 'CB' },
        { position: 'DEF', nx: -0.48, ny:  0.62, number: 3,  label: 'LB' },
        { position: 'MID', nx: -0.28, ny: -0.34, number: 6,  label: 'CM' },
        { position: 'MID', nx: -0.28, ny:  0.34, number: 8,  label: 'CM' },
        { position: 'FWD', nx: -0.05, ny:  0.04, number: 9,  label: 'ST' }
      ] }
    };
    const FORMATION_LIST = [FORMATIONS.f3211, FORMATIONS.f442, FORMATIONS.f433, FORMATIONS.f352];
    let FORMATION = FORMATION_DEFAULT.slice(); // legacy hook: reflects the HOME team's current formation (own array so f3211 is never mutated)
    const NAMES = {
      home_gk: 'BRICK', home_1: 'JET', home_2: 'ATLAS', home_3: 'GATE', home_4: 'FLINT',
      home_5: 'MOSS', home_6: 'ECHO', home_7: 'NOVA',
      away_gk: 'VAULT', away_1: 'RIOT', away_2: 'TALON', away_3: 'ONYX', away_4: 'CINDER',
      away_5: 'DUSK', away_6: 'HAVOC', away_7: 'VIPER',
      home_b1: 'ROOK', home_b2: 'PIXEL', home_b3: 'TITAN', home_b4: 'BLAZE',
      away_b1: 'SLATE', away_b2: 'QUILL', away_b3: 'FORGE', away_b4: 'RAPTOR',
      ref: 'REF'
    };

    // V19: tactics definitions. Mentality changes how far forward the team pushes and how high the
    // back line sits; pressing changes how tight and how high the team presses the ball.
    const TACTIC_MENTALITIES = {
      defensive: { name: 'Defensive', push: -180, line: -170, run: 0.70, desc: 'Lower line and fewer forward runs. Protect the lead.' },
      balanced:  { name: 'Balanced', push: 0,    line: 0,    run: 1.00, desc: 'Even shape. Mid block and normal support runs.' },
      attacking: { name: 'Attacking', push: 200, line: 140,  run: 1.30, desc: 'Higher line and more players push forward.' }
    };
    const TACTIC_PRESSING = {
      low:    { name: 'Low',    cushion: 1.28, line: -70, double: false, desc: 'Sit deeper and press later.' },
      medium: { name: 'Medium', cushion: 1.00, line: 0,   double: false, desc: 'Normal press around the middle third.' },
      high:   { name: 'High',   cushion: 0.72, line: 80,  double: true,  desc: 'Press high and double up on the ball carrier.' }
    };
    const TEAM_SIDES = ['home', 'away'];
    const V19_SESSION_KEY = 'iso_v19_picks_v1';
    // V20 game modes. The menu is driven by this list, so V21 Online can be added by
    // turning available on and adding its start handler, with no menu rework.
    const V20_ROUND_DEFS = [
      { id: 'r16', name: 'Round of 16', short: 'R16', difficulty: 'easy' },
      { id: 'qf', name: 'Quarter-Final', short: 'QF', difficulty: 'medium' },
      { id: 'sf', name: 'Semi-Final', short: 'SF', difficulty: 'hard' },
      { id: 'final', name: 'Final', short: 'Final', difficulty: 'legend' }
    ];
    const GAME_MODE_DEFS = [
      { id: 'quick', name: 'Quick Match', tag: 'ONE MATCH', desc: 'Single match with your teams and tactics.', available: true },
      { id: 'tournament', name: 'Tournament', tag: '16-TEAM CUP', desc: 'Knockout cup. AI gets harder every round.', available: true },
      { id: 'practice', name: 'Practice', tag: 'FREE PLAY', desc: 'Very easy AI. No match end. Try passes and tactics.', available: true },
      { id: 'online', name: 'Online', tag: '1v1 LIVE', desc: 'Play a real-time match vs a friend with a room code.', available: true }
    ];
    function validGameModeId(id) { return GAME_MODE_DEFS.some(m => m.id === id && m.available); }
    const V19Session = {
      homeTeamId: 'cyber',
      awayTeamId: 'crimson',
      gameMode: 'quick',
      tactics: {
        home: { formation: 'f3211', mentality: 'balanced', pressing: 'medium' },
        away: { formation: 'f3211', mentality: 'balanced', pressing: 'medium' }
      }
    };
    let V20Tournament = null; // active / last knockout cup state
    const teamFormation = { home: FORMATIONS.f3211, away: FORMATIONS.f3211 };
    const labelOverrides = {};
    let teamSelectSide = 'home';
    let tacticsSide = 'home';

    function v19Clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function validTeamId(id) { return Object.prototype.hasOwnProperty.call(TEAM_INDEX_BY_ID, id); }
    function validFormationId(id) { return Object.prototype.hasOwnProperty.call(FORMATIONS, id); }
    function loadV19Session() {
      try {
        const raw = sessionStorage.getItem(V19_SESSION_KEY);
        if (!raw) return;
        const d = JSON.parse(raw);
        if (d && validTeamId(d.homeTeamId) && validTeamId(d.awayTeamId) && d.homeTeamId !== d.awayTeamId) {
          V19Session.homeTeamId = d.homeTeamId;
          V19Session.awayTeamId = d.awayTeamId;
        }
        if (d && validGameModeId(d.gameMode)) V19Session.gameMode = d.gameMode;
        if (d && d.tactics && typeof d.tactics === 'object') {
          for (const side of TEAM_SIDES) {
            const ts = d.tactics[side];
            if (!ts || typeof ts !== 'object') continue;
            if (validFormationId(ts.formation)) V19Session.tactics[side].formation = ts.formation;
            if (TACTIC_MENTALITIES[ts.mentality]) V19Session.tactics[side].mentality = ts.mentality;
            if (TACTIC_PRESSING[ts.pressing]) V19Session.tactics[side].pressing = ts.pressing;
          }
        }
      } catch (err) {}
    }
    function saveV19Session() {
      try {
        sessionStorage.setItem(V19_SESSION_KEY, JSON.stringify({
          homeTeamId: V19Session.homeTeamId,
          awayTeamId: V19Session.awayTeamId,
          gameMode: V19Session.gameMode,
          tactics: V19Session.tactics
        }));
      } catch (err) {}
    }
    function teamOfSide(side) {
      return CREW_COLORS[side === 'home' ? gameState.homeColorIdx : gameState.awayColorIdx] || CREW_COLORS[0];
    }
    function teamStatValue(side, key) {
      const t = teamOfSide(side);
      return (t && t.stats && Number.isFinite(t.stats[key])) ? t.stats[key] : 80;
    }
    function teamPaceMult(side) { return v19Clamp(1 + (teamStatValue(side, 'pace') - 80) * 0.003, 0.90, 1.10); }
    function teamShotPowerMult(side) { return v19Clamp(1 + (teamStatValue(side, 'shooting') - 80) * 0.0035, 0.92, 1.08); }
    function teamShotAccMult(side) { return v19Clamp(1 - (teamStatValue(side, 'shooting') - 80) * 0.008, 0.85, 1.15); }
    // V20: pass aim assist. A normal pass is aimed more at the receiver (feet + a short lead);
    // pressure, long range, charged power and low passing stats still add error.
    const V20_PASS_AIM_ASSIST = 0.70;
    function teamPassAccMult(side) { return v19Clamp(1 - (teamStatValue(side, 'passing') - 80) * 0.010, 0.75, 1.25); }
    function teamPassPowerMult(side) { return v19Clamp(1 + (teamStatValue(side, 'passing') - 80) * 0.002, 0.95, 1.05); }
    function teamTackleMult(side) { return v19Clamp(1 + (teamStatValue(side, 'defending') - 80) * 0.004, 0.88, 1.12); }
    function teamStaminaDrainMult(side) { return v19Clamp(1 - (teamStatValue(side, 'physical') - 80) * 0.006, 0.85, 1.15); }
    function teamStatMults(side) {
      return {
        pace: +teamPaceMult(side).toFixed(4),
        shotPower: +teamShotPowerMult(side).toFixed(4),
        shotAcc: +teamShotAccMult(side).toFixed(4),
        passAcc: +teamPassAccMult(side).toFixed(4),
        passPower: +teamPassPowerMult(side).toFixed(4),
        tackle: +teamTackleMult(side).toFixed(4),
        stamina: +teamStaminaDrainMult(side).toFixed(4)
      };
    }
    function formationFor(team) { return teamFormation[team] || FORMATIONS.f3211; }
    function tacticsFor(team) {
      const t = V19Session.tactics[team] || V19Session.tactics.home;
      return {
        formation: validFormationId(t.formation) ? t.formation : 'f3211',
        mentality: TACTIC_MENTALITIES[t.mentality] ? t.mentality : 'balanced',
        pressing: TACTIC_PRESSING[t.pressing] ? t.pressing : 'medium'
      };
    }
    function tacticEffectFor(team) {
      const t = tacticsFor(team);
      const m = TACTIC_MENTALITIES[t.mentality];
      const p = TACTIC_PRESSING[t.pressing];
      return { mentality: m, pressing: p, push: m.push, lineShift: m.line + p.line };
    }
    loadV19Session();

