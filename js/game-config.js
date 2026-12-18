// isoSoccer V23 - Core configuration: pitch geometry, teams, difficulty, camera presets, graphics quality, game state.

    // =========================================================================
    // 1. PITCH GEOMETRY, CREW PALETTES & MATCH CONFIGURATIONS
    // =========================================================================
    // Full-size 105 x 68 m football pitch at 44 game units per metre.
    // The 3D players use 44 units per metre, so the field now has real football scale.
    const PITCH = {
      halfLen: 2310,          // 105 m long
      halfWid: 1496,          // 68 m wide
      goalHalfWid: 161,       // 7.32 m goal
      goalDepth: 105,         // 2.39 m net depth
      goalHeight: 107,        // 2.44 m crossbar
      postRadius: 5.5,
      centerCircleRad: 403,   // 9.15 m radius
      boxDepth: 726,          // 16.5 m penalty area
      boxHalfWid: 887,        // 40.32 m penalty area width
      goalAreaDepth: 242,     // 5.5 m goal area
      goalAreaHalfWid: 403,   // 18.32 m goal area width
      penaltySpot: 484,       // 11 m penalty spot
      arcRad: 403,            // 9.15 m penalty arc
      cornerArc: 44,          // 1 m corner arc
      gkLine: 60,             // keeper starting line in front of goal
      diveLine: 32,
      scale: 5,               // V10 gameplay-space scale factor
      goalScale: 161 / 74
    };

    // V19: ready teams. The first six are the original street crews (default kits keep 80 stats,
    // so the quick-start match plays exactly like V18). National teams add kit colours, badges
    // and five small stat modifiers (pace, shooting, passing, defending, physical).
    const CREW_COLORS = [
      { id: 'cyber', name: 'CYBER CYAN', code: 'CYN', primary: '#00e5ff', secondary: '#0891b2', trim: '#f8fafc', pattern: 'solid', stats: { pace: 80, shooting: 80, passing: 80, defending: 80, physical: 80 } },
      { id: 'crimson', name: 'CRIMSON HEAT', code: 'CRM', primary: '#f43f5e', secondary: '#be123c', trim: '#fef08a', pattern: 'solid', stats: { pace: 80, shooting: 80, passing: 80, defending: 80, physical: 80 } },
      { id: 'solar', name: 'SOLAR VOLT', code: 'SOL', primary: '#facc15', secondary: '#ca8a04', trim: '#0f172a', pattern: 'solid', stats: { pace: 80, shooting: 80, passing: 80, defending: 80, physical: 80 } },
      { id: 'emerald', name: 'EMERALD PULSE', code: 'EMR', primary: '#10b981', secondary: '#047857', trim: '#ecfdf5', pattern: 'solid', stats: { pace: 80, shooting: 80, passing: 80, defending: 80, physical: 80 } },
      { id: 'violet', name: 'HYPER VIOLET', code: 'VIO', primary: '#a855f7', secondary: '#7e22ce', trim: '#f5d0fe', pattern: 'solid', stats: { pace: 80, shooting: 80, passing: 80, defending: 80, physical: 80 } },
      { id: 'tangerine', name: 'BLAZE TANGERINE', code: 'TAN', primary: '#fb923c', secondary: '#c2410c', trim: '#fff7ed', pattern: 'solid', stats: { pace: 80, shooting: 80, passing: 80, defending: 80, physical: 80 } },
      { id: 'brazil', name: 'BRAZIL', code: 'BRA', primary: '#facc15', secondary: '#1d4ed8', trim: '#16a34a', pattern: 'solid', stats: { pace: 88, shooting: 86, passing: 85, defending: 82, physical: 84 } },
      { id: 'argentina', name: 'ARGENTINA', code: 'ARG', primary: '#75aadb', secondary: '#ffffff', trim: '#0f172a', pattern: 'stripes', stats: { pace: 86, shooting: 90, passing: 88, defending: 81, physical: 79 } },
      { id: 'france', name: 'FRANCE', code: 'FRA', primary: '#1d4ed8', secondary: '#ffffff', trim: '#ef4444', pattern: 'solid', stats: { pace: 90, shooting: 86, passing: 83, defending: 86, physical: 85 } },
      { id: 'england', name: 'ENGLAND', code: 'ENG', primary: '#f8fafc', secondary: '#0f172a', trim: '#dc2626', pattern: 'solid', stats: { pace: 83, shooting: 84, passing: 85, defending: 84, physical: 86 } },
      { id: 'spain', name: 'SPAIN', code: 'ESP', primary: '#dc2626', secondary: '#1e3a8a', trim: '#fbbf24', pattern: 'solid', stats: { pace: 82, shooting: 82, passing: 92, defending: 83, physical: 80 } },
      { id: 'germany', name: 'GERMANY', code: 'GER', primary: '#f8fafc', secondary: '#111827', trim: '#facc15', pattern: 'halves', stats: { pace: 84, shooting: 85, passing: 88, defending: 82, physical: 85 } },
      { id: 'portugal', name: 'PORTUGAL', code: 'POR', primary: '#dc2626', secondary: '#047857', trim: '#facc15', pattern: 'sash', stats: { pace: 87, shooting: 89, passing: 85, defending: 80, physical: 82 } },
      { id: 'netherlands', name: 'NETHERLANDS', code: 'NED', primary: '#f97316', secondary: '#111827', trim: '#f8fafc', pattern: 'solid', stats: { pace: 85, shooting: 84, passing: 86, defending: 85, physical: 83 } },
      { id: 'italy', name: 'ITALY', code: 'ITA', primary: '#2563eb', secondary: '#f8fafc', trim: '#fbbf24', pattern: 'solid', stats: { pace: 78, shooting: 80, passing: 84, defending: 90, physical: 84 } },
      { id: 'japan', name: 'JAPAN', code: 'JPN', primary: '#1d4ed8', secondary: '#f8fafc', trim: '#ef4444', pattern: 'hoops', stats: { pace: 86, shooting: 80, passing: 86, defending: 78, physical: 76 } },
      { id: 'croatia', name: 'CROATIA', code: 'CRO', primary: '#f8fafc', secondary: '#dc2626', trim: '#1e3a8a', pattern: 'checker', stats: { pace: 78, shooting: 82, passing: 88, defending: 81, physical: 79 } },
      { id: 'uruguay', name: 'URUGUAY', code: 'URU', primary: '#38bdf8', secondary: '#0f172a', trim: '#f8fafc', pattern: 'solid', stats: { pace: 82, shooting: 84, passing: 80, defending: 85, physical: 88 } },
      { id: 'usa', name: 'USA', code: 'USA', primary: '#f8fafc', secondary: '#1e3a8a', trim: '#dc2626', pattern: 'sash', stats: { pace: 85, shooting: 78, passing: 80, defending: 77, physical: 84 } },
      { id: 'mexico', name: 'MEXICO', code: 'MEX', primary: '#047857', secondary: '#f8fafc', trim: '#dc2626', pattern: 'hoops', stats: { pace: 83, shooting: 79, passing: 81, defending: 78, physical: 80 } }
    ];
    const TEAM_INDEX_BY_ID = {};
    CREW_COLORS.forEach((t, i) => { TEAM_INDEX_BY_ID[t.id] = i; });
    const TEAM_STAT_KEYS = ['pace', 'shooting', 'passing', 'defending', 'physical'];

    const DIFFICULTY_CONFIG = {
      easy: {
        aiSpeedMult: 0.72,
        gkMaxSpeed: 126,
        gkDiveSpeed: 245,
        gkReach: 52,
        gkReactionTime: 0.46,
        gkSaveChance: 0.52,
        gkTrackRate: 4.4,
        aiReactionDelay: 0.70,
        aiThinkVariance: 0.26,
        aiShotPower: 0.42,
        aiShotAimJitter: 78,
        aiShotGoalRate: 0.28,
        aiShotMissSpread: 1.6,
        aiShotDecision: 0.50,
        aiShootRange: 950,
        aiPassError: 0.28,
        aiPassChoiceError: 0.55,
        aiPassVision: 0.35,
        aiForwardPassBias: 0.65,
        aiPassPressureRadius: 260,
        aiPassUrgency: 0.55,
        aiPassUrge: 0.14,
        aiThroughChance: 0.05,
        aiThroughPower: 0.30,
        aiDribbleWeave: 30,
        aiSkillChance: 0.05,
        aiPressCushion: 210,
        aiPressLead: 0.05,
        aiMarkTightness: 0.32,
        aiTackleAttempt: 0.26,
        aiTackleSkill: 0.34,
        aiTackleCooldown: 1.25,
        aiSlideAttempt: 0.10,
        aiSlideMinGap: 78,
        aiSlideMaxGap: 155,
        aiLooseLead: 0.05,
        aiSecondChase: 0.0,
        aiOpenShift: 105,
        aiErrorRate: 0.09,
        aiRunChance: 0.16
      },
      medium: {
        aiSpeedMult: 0.92,
        gkMaxSpeed: 176,
        gkDiveSpeed: 315,
        gkReach: 64,
        gkReactionTime: 0.20,
        gkSaveChance: 0.78,
        gkTrackRate: 6.2,
        aiReactionDelay: 0.24,
        aiThinkVariance: 0.08,
        aiShotPower: 0.80,
        aiShotAimJitter: 24,
        aiShotGoalRate: 0.72,
        aiShotMissSpread: 1.2,
        aiShotDecision: 0.90,
        aiShootRange: 1380,
        aiPassError: 0.040,
        aiPassChoiceError: 0.10,
        aiPassVision: 0.72,
        aiForwardPassBias: 1.00,
        aiPassPressureRadius: 330,
        aiPassUrgency: 0.80,
        aiPassUrge: 0.24,
        aiThroughChance: 0.26,
        aiThroughPower: 0.55,
        aiDribbleWeave: 70,
        aiSkillChance: 0.20,
        aiPressCushion: 135,
        aiPressLead: 0.14,
        aiMarkTightness: 0.70,
        aiTackleAttempt: 0.58,
        aiTackleSkill: 0.62,
        aiTackleCooldown: 0.85,
        aiSlideAttempt: 0.45,
        aiSlideMinGap: 72,
        aiSlideMaxGap: 140,
        aiLooseLead: 0.11,
        aiSecondChase: 0.55,
        aiOpenShift: 145,
        aiErrorRate: 0.030,
        aiRunChance: 0.56
      },
      hard: {
        aiSpeedMult: 1.04,
        gkMaxSpeed: 224,
        gkDiveSpeed: 382,
        gkReach: 74,
        gkReactionTime: 0.09,
        gkSaveChance: 0.92,
        gkTrackRate: 8.4,
        aiReactionDelay: 0.10,
        aiThinkVariance: 0.035,
        aiShotPower: 0.82,
        aiShotAimJitter: 20,
        aiShotGoalRate: 0.74,
        aiShotMissSpread: 1.0,
        aiShotDecision: 0.88,
        aiShootRange: 1380,
        aiPassError: 0.015,
        aiPassChoiceError: 0.02,
        aiPassVision: 1.0,
        aiForwardPassBias: 1.15,
        aiPassPressureRadius: 360,
        aiPassUrgency: 0.90,
        aiPassUrge: 0.28,
        aiThroughChance: 0.32,
        aiThroughPower: 0.72,
        aiDribbleWeave: 105,
        aiSkillChance: 0.22,
        aiPressCushion: 85,
        aiPressLead: 0.24,
        aiMarkTightness: 0.95,
        aiTackleAttempt: 0.88,
        aiTackleSkill: 0.84,
        aiTackleCooldown: 0.55,
        aiSlideAttempt: 0.95,
        aiSlideMinGap: 62,
        aiSlideMaxGap: 125,
        aiLooseLead: 0.20,
        aiSecondChase: 1.0,
        aiOpenShift: 160,
        aiErrorRate: 0.008,
        aiRunChance: 0.62
      },
      // V20: Tournament final tier. Harder than Hard; used only by the cup final.
      legend: {
        aiSpeedMult: 1.08,
        gkMaxSpeed: 238,
        gkDiveSpeed: 400,
        gkReach: 78,
        gkReactionTime: 0.07,
        gkSaveChance: 0.95,
        gkTrackRate: 8.8,
        aiReactionDelay: 0.07,
        aiThinkVariance: 0.03,
        aiShotPower: 0.85,
        aiShotAimJitter: 16,
        aiShotGoalRate: 0.80,
        aiShotMissSpread: 0.9,
        aiShotDecision: 0.90,
        aiShootRange: 1390,
        aiPassError: 0.010,
        aiPassChoiceError: 0.01,
        aiPassVision: 1.05,
        aiForwardPassBias: 1.18,
        aiPassPressureRadius: 370,
        aiPassUrgency: 0.93,
        aiPassUrge: 0.29,
        aiThroughChance: 0.35,
        aiThroughPower: 0.75,
        aiDribbleWeave: 110,
        aiSkillChance: 0.25,
        aiPressCushion: 78,
        aiPressLead: 0.26,
        aiMarkTightness: 0.98,
        aiTackleAttempt: 0.92,
        aiTackleSkill: 0.88,
        aiTackleCooldown: 0.50,
        aiSlideAttempt: 0.96,
        aiSlideMinGap: 60,
        aiSlideMaxGap: 122,
        aiLooseLead: 0.21,
        aiSecondChase: 1.0,
        aiOpenShift: 162,
        aiErrorRate: 0.006,
        aiRunChance: 0.64
      }
    };
    function isHardDifficultyName(name) { return name === 'hard' || name === 'legend'; }

    // V12: 8v8 (7 outfield + GK). Tackle reaches stay global so defending feels the same for both teams.
    const TEAM_OUTFIELD_COUNT = 7;
    const STAND_TACKLE_REACH = 56;   // V11 was 76
    const SLIDE_TACKLE_REACH = 50;   // V11 was 72
    const SLIDE_TACKLE_PROBE = 14;   // V11 was 22
    const DEFEND_SPEED_FLOOR = { easy: 0.78, medium: 0.94, hard: 1.06, legend: 1.10 };

    // Optional per-team difficulty override (used by headless balance tests).
    function difficultyNameForTeam(team) {
      const byTeam = gameState.difficultyByTeam;
      if (byTeam && byTeam[team] && DIFFICULTY_CONFIG[byTeam[team]]) return byTeam[team];
      return DIFFICULTY_CONFIG[gameState.difficulty] ? gameState.difficulty : 'medium';
    }
    function difficultyForTeam(team) {
      return DIFFICULTY_CONFIG[difficultyNameForTeam(team)] || DIFFICULTY_CONFIG.medium;
    }

    const SPEED_MULTIPLIERS = {
      normal: 1.0,
      fast: 1.18,
      hyper: 1.35
    };

    // V13 camera presets: Broadcast, Iso (wide tactical), Follow and Close. `wide` is kept as an alias of `iso`.
    const ZOOM_PRESETS = {
      broadcast: { backDist: 540, baseZ: 300, focalMult: 1.0, ballWeight: 0.62, followTime: 0.20 },
      iso: { backDist: 780, baseZ: 390, focalMult: 0.92, ballWeight: 0.70, followTime: 0.22 },
      follow: { backDist: 495, baseZ: 270, focalMult: 1.04, ballWeight: 0.50, followTime: 0.18 },
      close: { backDist: 430, baseZ: 245, focalMult: 1.10, ballWeight: 0.55, followTime: 0.17 },
      wide: { backDist: 780, baseZ: 390, focalMult: 0.92, ballWeight: 0.70, followTime: 0.22 }
    };

    // =========================================================================
    // V16: GRAPHICS QUALITY SYSTEM (Auto / High / Low)
    // Visual only: it never changes rules, physics, AI, play speed or inputs.
    // =========================================================================
    const GFX_AUTO_LEVELS = [
      { webglScale: 1.00, farStride: 1, particleCap: 420, msaa: true,  crowdDetail: 1 },    // 0 = High (same look as V15)
      { webglScale: 0.88, farStride: 2, particleCap: 260, msaa: true,  crowdDetail: 0.75 }, // 1
      { webglScale: 0.78, farStride: 2, particleCap: 180, msaa: false, crowdDetail: 0.5 },  // 2
      { webglScale: 0.68, farStride: 3, particleCap: 120, msaa: false, crowdDetail: 0.5 }   // 3
    ];
    const GFX_HIGH_PROFILE = { webglScale: 1.00, farStride: 1, particleCap: 420, msaa: true, crowdDetail: 1, dpr2d: 2, dprUI: 2 };
    const GFX_LOW_PROFILE = { webglScale: 0.68, farStride: 2, particleCap: 96, msaa: false, crowdDetail: 0.5, dpr2d: 1.25, dprUI: 1.25 };
    const GFX = {
      mode: 'auto', autoLevel: 0,
      _profileDirty: true, _cache: null,
      _last: 0, _sum: 0, _n: 0, _workSum: 0, _warm: 0, _fastWins: 0, _lastDrop: -1e9, _slowAt: [0, 0, 0, 0]
    };
    let menuNeedsDraw = true, menuRendered3D = false;
    try {
      const savedGfx = localStorage.getItem('iso_gfx_quality');
      if (savedGfx === 'auto' || savedGfx === 'high' || savedGfx === 'low') GFX.mode = savedGfx;
    } catch (err) {}

    function gfxProfile() {
      if (GFX._cache && !GFX._profileDirty) return GFX._cache;
      let p;
      if (GFX.mode === 'low') p = GFX_LOW_PROFILE;
      else if (GFX.mode === 'high') p = GFX_HIGH_PROFILE;
      else {
        const lv = GFX_AUTO_LEVELS[GFX.autoLevel] || GFX_AUTO_LEVELS[0];
        p = { webglScale: lv.webglScale, farStride: lv.farStride, particleCap: lv.particleCap, msaa: lv.msaa, crowdDetail: lv.crowdDetail, dpr2d: 2, dprUI: 2 };
      }
      GFX._cache = p; GFX._profileDirty = false;
      return p;
    }
    function gfxResetPerf(warmFrames) {
      GFX._last = 0; GFX._sum = 0; GFX._n = 0; GFX._workSum = 0; GFX._fastWins = 0;
      GFX._warm = warmFrames == null ? 24 : warmFrames;
    }
    function gfxApplyAutoLevel() {
      GFX._profileDirty = true; GFX._cache = null;
      // 2D HUD DPR does not change between Auto levels, so only the 3D canvas/renderer is updated.
      if (window.isoApplyQuality) window.isoApplyQuality();
      else if (window.isoResize) window.isoResize();
      GFX._warm = 30; GFX._last = 0; GFX._sum = 0; GFX._n = 0; GFX._workSum = 0;
    }
    function gfxSetMode(mode) {
      if (mode !== 'auto' && mode !== 'high' && mode !== 'low') mode = 'auto';
      GFX.mode = mode; GFX.autoLevel = 0;
      try { localStorage.setItem('iso_gfx_quality', mode); } catch (err) {}
      GFX._profileDirty = true; GFX._cache = null;
      if (typeof resizeCanvas === 'function') resizeCanvas();
      if (window.isoResize) window.isoResize();
      if (window.isoApplyQuality) window.isoApplyQuality();
      menuNeedsDraw = true; menuRendered3D = false;
      gfxResetPerf(36);
    }
    // Called once per real main-loop frame. Steps Auto quality down when frames run slow and back up when there is headroom.
    function gfxFrameTick(now, workMs, paused) {
      if (GFX.mode !== 'auto' || paused) { GFX._last = 0; GFX._sum = 0; GFX._n = 0; GFX._workSum = 0; return; }
      if (!GFX._last) { GFX._last = now; return; }
      const dtMs = now - GFX._last; GFX._last = now;
      if (dtMs < 4 || dtMs > 1200) { GFX._sum = 0; GFX._n = 0; GFX._workSum = 0; return; }
      if (GFX._warm > 0) { GFX._warm--; return; }
      GFX._sum += dtMs; GFX._n++; GFX._workSum += workMs;
      if (GFX._sum < 1100 || GFX._n < 12) return;
      const avg = GFX._sum / GFX._n, work = GFX._workSum / GFX._n;
      GFX._sum = 0; GFX._n = 0; GFX._workSum = 0;
      const lvl = GFX.autoLevel, last = GFX_AUTO_LEVELS.length - 1;
      if (avg > 21.5 && lvl < last) {
        GFX.autoLevel = lvl + 1; GFX._fastWins = 0; GFX._lastDrop = now; GFX._slowAt[lvl] = now;
        gfxApplyAutoLevel();
      } else if (avg < 17.5 && work < 7 && lvl > 0 && now - GFX._lastDrop > 8000 && now - GFX._slowAt[lvl - 1] > 25000) {
        GFX._fastWins++;
        if (GFX._fastWins >= 4) { GFX.autoLevel = lvl - 1; GFX._fastWins = 0; gfxApplyAutoLevel(); }
      } else if (avg >= 21.5) {
        GFX._fastWins = 0;
      }
    }
    window.ISO_GFX = {
      get mode() { return GFX.mode; },
      get level() { return GFX.mode === 'low' ? 'low' : (GFX.mode === 'high' ? 'high' : GFX.autoLevel); },
      setMode: gfxSetMode,
      profile: gfxProfile,
      webglScale: function () { return gfxProfile().webglScale; },
      antialias: function () { return gfxProfile().msaa !== false; },
      uiDpr: function () { return Math.min(window.devicePixelRatio || 1, 2, gfxProfile().dprUI); },
      gameDpr: function () { return Math.min(window.devicePixelRatio || 1, 2, gfxProfile().dpr2d); },
      resetPerf: gfxResetPerf
    };
    window.isoPerf = {
      info: function () {
        const p = gfxProfile();
        return { mode: GFX.mode, level: GFX.mode === 'low' ? 'low' : (GFX.mode === 'high' ? 'high' : GFX.autoLevel), autoLevel: GFX.autoLevel,
          webglScale: p.webglScale, farStride: p.farStride, particleCap: p.particleCap, msaa: p.msaa, crowdDetail: p.crowdDetail, dpr2d: p.dpr2d, dprUI: p.dprUI };
      },
      setMode: gfxSetMode
    };

    const gameState = {
      phase: 'menu', // 'menu' | 'playing' | 'goal_celebration' | 'gameover'
      mode: 'first5', // 'first5' | 'timed3' (match format)
      gameMode: 'quick', // V20: 'quick' | 'tournament' | 'practice' (game mode)
      difficulty: 'medium',
      gameSpeed: 'normal', // 'normal' | 'fast' | 'hyper'
      cameraZoom: 'broadcast', // 'broadcast' | 'iso' | 'follow' | 'close'
      shotAssist: 'assisted', // 'assisted' | 'manual'
      offsideEnabled: true,
      homeColorIdx: 0,
      awayColorIdx: 1,
      score: { home: 0, away: 0 },
      clock: 180,
      goldenGoal: false,
      celebrationTimer: 0,
      lastScorer: null,
      scorerPlayerId: null,
      bannerText: '',
      bannerSub: '',
      bannerColor: '#00e5ff',
      bannerTimer: 0,
      shakeTime: 0,
      shakeIntensity: 0,
      difficultyByTeam: null,
      stats: {
        home: { shots: 0, passes: 0, passesCompleted: 0, tackles: 0, saves: 0, fouls: 0, yellows: 0, reds: 0, offsides: 0, corners: 0, throwIns: 0, goalKicks: 0, freeKicks: 0, penalties: 0 },
        away: { shots: 0, passes: 0, passesCompleted: 0, tackles: 0, saves: 0, fouls: 0, yellows: 0, reds: 0, offsides: 0, corners: 0, throwIns: 0, goalKicks: 0, freeKicks: 0, penalties: 0 }
      },
      discipline: { home: {}, away: {} },
      refDecision: { text: '', hint: '', card: null, team: null, timer: 0 },
      // V17: substitutions, sub notice, match minute clock
      subs: null,
      subNotice: { text: '', tag: '', team: null, timer: 0 },
      matchElapsed: 0,
      goldenGoalTime: 0,
      // V19: kickoff / restart countdown (freezes players and ball, never drains stamina or clock)
      countdown: { active: false, time: 0, total: 5, label: '', kind: '' },
      __freshLineup: true
    };

