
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

    // =========================================================================
    // 2. WEB AUDIO SYNTHESIZER (NO EXTERNAL AUDIO FILES)
    // =========================================================================
    class SoundFX {
      constructor() {
        this.ctx = null;
        this.enabled = true;
      }
      unlock() {
        try {
          if (!this.enabled) return;
          if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
          }
          if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
          }
        } catch (err) {
          // Ignore audio unlock errors on restricted devices
        }
      }
      crowd(level) {
        if (!this.ctx) return;
        if (!this.bed) {
          const c = this.ctx, buf = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = buf.getChannelData(0);
          let v = 0;
          for (let i = 0; i < d.length; i++) { v = v * 0.96 + (Math.random() * 2 - 1) * 0.12; d[i] = v; }
          const src = c.createBufferSource(), lp = c.createBiquadFilter();
          src.buffer = buf; src.loop = true; lp.type = 'lowpass'; lp.frequency.value = 900;
          this.bed = c.createGain(); this.bed.gain.value = 0;
          src.connect(lp); lp.connect(this.bed); this.bed.connect(c.destination); src.start();
        }
        const crowdTarget = this.enabled ? level : 0;
        if (this._crowdTarget != null && Math.abs(this._crowdTarget - crowdTarget) < 0.01) return;
        this._crowdTarget = crowdTarget;
        this.bed.gain.setTargetAtTime(crowdTarget, this.ctx.currentTime, 0.4);
      }
      playKick(intensity = 0.7) {
        if (!this.enabled || !this.ctx) return;
        try {
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(145 + intensity * 70, now);
          osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
          gain.gain.setValueAtTime(Math.min(0.26, 0.1 + intensity * 0.14), now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.12);
        } catch (err) {}
      }
      playBounce(power = 0.4) {
        if (!this.enabled || !this.ctx) return;
        try {
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(110 + power * 55, now);
          osc.frequency.exponentialRampToValueAtTime(48, now + 0.07);
          gain.gain.setValueAtTime(Math.min(0.16, 0.04 + power * 0.1), now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.08);
        } catch (err) {}
      }
      playSkill() {
        if (!this.enabled || !this.ctx) return;
        try {
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(360, now);
          osc.frequency.exponentialRampToValueAtTime(760, now + 0.13);
          gain.gain.setValueAtTime(0.11, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.14);
        } catch (err) {}
      }
      playTackle() {
        if (!this.enabled || !this.ctx) return;
        try {
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(130, now);
          osc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
          gain.gain.setValueAtTime(0.14, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.15);
        } catch (err) {}
      }
      playWhistle(isLong = false) {
        if (!this.enabled || !this.ctx) return;
        try {
          const now = this.ctx.currentTime;
          const dur = isLong ? 0.45 : 0.22;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(2650, now);
          osc.frequency.setValueAtTime(2520, now + dur * 0.5);
          gain.gain.setValueAtTime(0.09, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + dur + 0.02);
        } catch (err) {}
      }
      playGoal() {
        if (!this.enabled || !this.ctx) return;
        try {
          const notes = [440, 554.37, 659.25, 880];
          notes.forEach((freq, idx) => {
            const now = this.ctx.currentTime + idx * 0.09;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.14, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.3);
          });
        } catch (err) {}
      }
    }

    const sfx = new SoundFX();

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

    // V17 hooks for V18 (team select & tactics) and tests
    window.ISO_V17 = {
      version: 'V20',
      config: V17,
      botHome: false,
      getPlayers: function () { return players; },
      getBench: function (team) { return bench[team] || []; },
      getSubs: function (team) { return gameState.subs ? gameState.subs[team] : null; },
      substitute: function (team, offId, benchId) { return substitutePlayer(team, offId, benchId); },
      canSub: function (team) { return !subBlockReason(team); },
      blockReason: subBlockReason,
      roleGroupOf: roleGroupOf,
      slotLabelOf: slotLabelOf,
      roleMultOf: roleMultOf,
      matchMinute: currentMatchMinute,
      staminaPace: staminaPace,
      fatigueSpeedMult: fatigueSpeedMult,
      fatigueAccuracyMult: fatigueAccuracyMult,
      setBenchDefs: function (team, defs) { V17.benchDefs[team] = defs; createBench(Math.max(V17.benchSize, (defs || []).length)); },
      setRoleLabels: function (labels) {
        Object.assign(V17.slotLabels, labels || {});
        Object.assign(labelOverrides, labels || {});
        for (const p of players) p.positionLabel = slotLabelOf(p);
      },
      formation: FORMATION,
      getFormation: function (team) { return formationFor(team); },
      applyHalftimeRecovery: function (amount) { const a = amount == null ? 15 : amount; for (const p of players) p.stamina = Math.min(100, p.stamina + a); },
      openSubsPanel: openSubsPanel,
      closeSubsPanel: closeSubsPanel,
      renderSubsPanel: renderSubsPanel
    };
    window.ISO_V18 = window.ISO_V17; // V18: same hooks object (V19 team select & tactics build on it)
    window.ISO_V19 = Object.assign(window.ISO_V17, {
      teams: CREW_COLORS,
      formations: FORMATIONS,
      formationList: FORMATION_LIST,
      defaultTeamIds: { home: 'cyber', away: 'crimson' },
      getSelectedTeams: function () { return { home: teamOfSide('home').id, away: teamOfSide('away').id }; },
      setTeam: function (side, teamId) { const res = setTeamForSide(side, teamId); if (res) refreshTeamSelectUI(); return res; },
      setTeams: function (homeId, awayId) {
        if (!validTeamId(homeId) || !validTeamId(awayId) || homeId === awayId) return false;
        if (V19Session.homeTeamId !== homeId) setTeamForSide('home', homeId);
        if (V19Session.awayTeamId !== awayId) setTeamForSide('away', awayId);
        refreshTeamSelectUI();
        return true;
      },
      randomOpponent: function () { randomOpponentTeam(); refreshTeamSelectUI(); return V19Session.awayTeamId; },
      getTactics: tacticsFor,
      setTactics: setTacticsForSide,
      tacticEffect: tacticEffectFor,
      teamStat: teamStatValue,
      statMults: teamStatMults,
      getCountdown: function () {
        const cd = gameState.countdown || {};
        return { active: !!cd.active, time: +(cd.time || 0).toFixed(3), total: cd.total || 5, label: cd.label || '', kind: cd.kind || '', phase: gameState.phase };
      },
      skipCountdown: skipCountdown,
      startCountdown: startCountdown,
      sessionPicks: function () { return JSON.parse(JSON.stringify({ homeTeamId: V19Session.homeTeamId, awayTeamId: V19Session.awayTeamId, tactics: V19Session.tactics })); },
      openTeamSelect: openTeamSelectOverlay,
      openTactics: openTacticsOverlay,
      closeOverlays: closeV19Overlays,
      applySession: applySessionToGame
    });
    window.ISO_V20 = Object.assign(window.ISO_V19, {
      modes: GAME_MODE_DEFS,
      roundDefs: V20_ROUND_DEFS,
      passingAimAssist: V20_PASS_AIM_ASSIST,
      getGameMode: function () { return V19Session.gameMode; },
      setGameMode: setGameMode,
      startTournament: startTournament,
      startTournamentMatch: startTournamentMatch,
      getTournament: function () { return V20Tournament ? JSON.parse(JSON.stringify(V20Tournament)) : null; },
      openTournament: openTournamentOverlay,
      openChampion: openChampionOverlay,
      abandonTournament: abandonTournament,
      startPractice: startPracticeMatch,
      sessionPicksV20: function () {
        return JSON.parse(JSON.stringify({ homeTeamId: V19Session.homeTeamId, awayTeamId: V19Session.awayTeamId, gameMode: V19Session.gameMode, tactics: V19Session.tactics }));
      }
    });
    // V22: physics / feel hooks for tests and preview scripts.
    window.ISO_V22 = Object.assign(window.ISO_V20, {
      physics: V22_PHYS,
      stepMomentumPhysics: stepMomentumPhysics,
      updateHumanPlayerWithInput: updateHumanPlayerWithInput,
      updateAIPlayer: updateAIPlayer,
      updateBallPhysics: updateBallPhysics,
      performShot: performShot,
      performPass: performPass,
      agilityMult: v22PlayerAgilityMult,
      ballBodyContact: v22BallBodyContact,
      goalkeeperSave: v22GoalkeeperSave,
      resolvePlayerCollisions: v22ResolvePlayerCollisions,
      updateShielding: v22UpdateShielding,
      getBall: function () { return ball; },
      getGameState: function () { return gameState; }
    });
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
      const clampX = (v) => Math.max(-halfLen + 100, Math.min(halfLen - 100, v));
      const clampY = (v) => Math.max(-halfWid + 110, Math.min(halfWid - 110, v));
      // V12 fix: chasers may go right up to the paint so loose balls near the touchlines/goal line never deadlock.
      const chaseClampX = (v) => Math.max(-halfLen + 18, Math.min(halfLen - 18, v));
      const chaseClampY = (v) => Math.max(-halfWid + 18, Math.min(halfWid - 18, v));
      const ballProgress = Math.max(-1, Math.min(1, (ball.x * attackDir) / halfLen));
      const ballAtt = ball.x * attackDir;
      const carrierNow = ball.owner;
      const teamOut = players.filter(pl => pl.team === p.team && pl.role === 'outfield');
      const oppOut = players.filter(pl => pl.team !== p.team && pl.role === 'outfield');
      const oppDefs = oppOut.filter(pl => pl.position === 'DEF');
      const oppBackAtt = oppDefs.length ? Math.min(...oppDefs.map(o => o.x * attackDir)) : halfLen - 520;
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


    // V22: outfield body blocks and aerial headers on free balls (keeps low passes flowing to the receiver).
    function v22BallBodyContact() {
      const speed = Math.hypot(ball.vx, ball.vy);
      const canPickup = ball.pickupCooldown <= 0 && ball.z < 36;
      for (const p of players) {
        if (!p || p.role === 'gk' || p.onPitch === false) continue;
        if (p.slideTimer > 0 || (p.stumbleTimer || 0) > 0) continue;
        if (ball.restartNoTouchPlayerId === p.id) continue;
        const dx = ball.x - p.x, dy = ball.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 27) continue;

        // Header / chest-height aerial contact
        if (!canPickup && ball.z >= 44 && ball.z <= 94 && dist < 25 && speed > 160 && (p.ballHeaderCd || 0) <= 0) {
          p.ballHeaderCd = 0.40;
          const teamDir = p.team === 'home' ? 1 : -1;
          const enemyGoalX = teamDir * PITCH.halfLen;
          const distGoal = Math.hypot(enemyGoalX - ball.x, ball.y);
          let tx, ty;
          if (distGoal < 920 && p.team !== ball.lastTouchTeam) {
            tx = enemyGoalX;
            ty = (Math.random() - 0.5) * PITCH.goalHalfWid * 1.1;
          } else {
            let best = null, bestScore = -Infinity;
            for (const tm of players) {
              if (!tm || tm === p || tm.team !== p.team || tm.role === 'gk' || tm.onPitch === false) continue;
              const d = Math.hypot(tm.x - ball.x, tm.y - ball.y);
              if (d < 55 || d > 700) continue;
              const adv = (tm.x - ball.x) * teamDir;
              let near = 999;
              for (const op of players) {
                if (!op || op.team === p.team || op.role === 'gk' || op.onPitch === false) continue;
                near = Math.min(near, Math.hypot(op.x - tm.x, op.y - tm.y));
              }
              const sc = adv * 0.55 + Math.min(120, near) * 0.85 - d * 0.10;
              if (sc > bestScore) { bestScore = sc; best = tm; }
            }
            if (best) { tx = best.x + best.vx * 0.22; ty = best.y + best.vy * 0.22; }
            else { tx = ball.x + teamDir * 380; ty = ball.y + (Math.random() - 0.5) * 220; }
          }
          tx = Math.max(-PITCH.halfLen + 18, Math.min(PITCH.halfLen - 18, tx));
          ty = Math.max(-PITCH.halfWid + 18, Math.min(PITCH.halfWid - 18, ty));
          const hx = tx - ball.x, hy = ty - ball.y;
          const hl = Math.hypot(hx, hy) || 1;
          const physical = teamStatValue(p.team, 'physical');
          const power = Math.max(230, Math.min(470, 250 + Math.min(170, speed * 0.34) + (physical - 80) * 1.6));
          ball.vx = (hx / hl) * power;
          ball.vy = (hy / hl) * power;
          ball.vz = 34 + Math.min(34, power * 0.055);
          ball.spin = 0;
          ball.pickupCooldown = Math.max(ball.pickupCooldown, 0.20);
          ball.lastTouchTeam = p.team;
          ball.lastTouchPlayerId = p.id;
          lastPassInfo = null;
          notifyTouch(p);
          resolveOffsideOnTouch(p);
          p.kickMaxTimer = 0.24; p.kickTimer = 0.24; p.kickPower = 0.65;
          spawnPopup(ball.x, ball.y, Math.min(96, ball.z + 18), 'HEADER', '#f8fafc', 0.55);
          sfx.playKick(0.5);
          return;
        }

        // Low/mid fast-ball deflection: blocks bounce off at an angle instead of passing through.
        if (!canPickup && ball.z < 80 && dist < 21 && speed > 320 && (p.deflectCd || 0) <= 0
            && (p.team !== ball.lastTouchTeam || ball.z >= 36)) {
          p.deflectCd = 0.32;
          const nx = dist > 0.01 ? dx / dist : (p.facingX || 1);
          const ny = dist > 0.01 ? dy / dist : (p.facingY || 0);
          const vn = ball.vx * nx + ball.vy * ny;
          const rest = 0.50;
          if (vn < 0) {
            ball.vx -= (1 + rest) * vn * nx;
            ball.vy -= (1 + rest) * vn * ny;
          }
          const ang = (Math.random() - 0.5) * 0.36;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const rx = ball.vx * ca - ball.vy * sa;
          const ry = ball.vx * sa + ball.vy * ca;
          ball.vx = rx * 0.70 + p.vx * 0.42;
          ball.vy = ry * 0.70 + p.vy * 0.42;
          ball.vz = Math.max((ball.vz || 0) * 0.35, 26 + Math.random() * 34);
          ball.z = Math.max(ball.z, 10);
          ball.spin += (ball.vx * (-ny) + ball.vy * nx) * 0.09;
          ball.pickupCooldown = Math.max(ball.pickupCooldown, 0.14);
          ball.lastTouchTeam = p.team;
          ball.lastTouchPlayerId = p.id;
          lastPassInfo = null;
          notifyTouch(p);
          resolveOffsideOnTouch(p);
          p.kickMaxTimer = 0.2; p.kickTimer = 0.2; p.kickPower = 0.45;
          spawnPopup(ball.x, ball.y, Math.max(48, ball.z + 26), 'BLOCKED!', '#fbbf24', 0.55);
          sfx.playBounce(0.55);
          return;
        }
      }
    }

    // V22: keeper save/parry with physical deflection, controlled rebound direction, hold or tip behind.
    function v22GoalkeeperSave(p, pDiff, isHard, ballSpd) {
      const nearPost = (Math.sign(ball.y || 1) === Math.sign(p.y || 1)) && Math.abs(p.y) > 24;
      const saveChance = Math.min(0.97, pDiff.gkSaveChance + (nearPost ? 0.05 : 0));
      if (Math.random() > saveChance) return false;
      p.gkReactTimer = 0;
      gameState.stats[p.team].saves++;
      notifyTouch(p);
      resolveOffsideOnTouch(p);
      const ownGoalX = p.team === 'home' ? -PITCH.halfLen : PITCH.halfLen;
      const fwd = p.team === 'home' ? 1 : -1;
      const relY = Math.abs(ball.y - p.y);
      const central = relY < Math.max(34, pDiff.gkReach * 0.5);
      const canCatch = ballSpd < 540 && central && Math.random() < Math.min(0.70, 0.34 + (pDiff.gkSaveChance - 0.72) * 0.55);
      if (canCatch) {
        ball.owner = p;
        ball.z = 0; ball.vz = 0; ball.vx = 0; ball.vy = 0; ball.spin = 0;
        ball.lastTouchTeam = p.team; ball.lastTouchPlayerId = p.id;
        ball.pickupCooldown = 0.18;
        p.diveTimer = 0; p.diveDirY = 0; p.gkHoldTimer = 0; p.gkReactTimer = 0;
        p.gkRecoverTimer = 0.2;
        lastPassInfo = null;
        resolvePassOnPickup(p);
        spawnPopup(p.x, p.y, 46, 'SAVED & HELD', '#38bdf8', 0.7);
        sfx.playKick(0.6);
        return true;
      }
      spawnPopup(p.x, p.y, 44, 'GREAT SAVE!', '#38bdf8', 0.75);
      let nx = ball.x - p.x, ny = ball.y - p.y;
      const nl = Math.hypot(nx, ny) || 1;
      nx /= nl; ny /= nl;
      const vn = ball.vx * nx + ball.vy * ny;
      let rx = ball.vx - 2 * vn * nx;
      let ry = ball.vy - 2 * vn * ny;
      const rl = Math.hypot(rx, ry) || 1;
      rx /= rl; ry /= rl;
      const sideSign = ball.y >= 0 ? 1 : -1;
      const goalDist = Math.hypot(ball.x - ownGoalX, ball.y);
      const tipBehind = (ballSpd > 400 && Math.abs(ball.y) > PITCH.goalHalfWid * 0.5 && Math.random() < 0.26)
        || (goalDist < 250 && Math.random() < 0.2)
        || (Math.random() < 0.08);
      let outX, outY, outSpeed, outVz;
      if (tipBehind) {
        const tipY = sideSign * (PITCH.goalHalfWid + 150 + Math.random() * 110);
        const tipX = ownGoalX + (p.team === 'home' ? -40 : 40);
        const tdx = tipX - ball.x, tdy = tipY - ball.y;
        const tLen = Math.hypot(tdx, tdy) || 1;
        outX = tdx / tLen; outY = tdy / tLen;
        outSpeed = Math.max(390, Math.min(500, 430 + (Math.random() - 0.5) * 60));
        outVz = 88 + Math.random() * 26;
      } else {
        // Open-space / teammate parry blended with the physical rebound off the keeper's body.
        let tx = ball.x + fwd * 430;
        let ty = ball.y + (sideSign * PITCH.halfWid * 0.4 - ball.y) * 0.35 + (Math.random() - 0.5) * 130;
        let bestMate = null, bestD = 620;
        for (const q of players) {
          if (!q || q.team !== p.team || q.role === 'gk' || q === p || q.onPitch === false) continue;
          const d = Math.hypot(q.x - ball.x, q.y - ball.y);
          if (d < bestD) { bestD = d; bestMate = q; }
        }
        if (bestMate && Math.random() < 0.35) { tx = bestMate.x + bestMate.vx * 0.2; ty = bestMate.y + bestMate.vy * 0.2; }
        const tdx = tx - ball.x, tdy = ty - ball.y;
        const tLen = Math.hypot(tdx, tdy) || 1;
        const ox = rx * 0.35 + (tdx / tLen) * 0.65;
        const oy = ry * 0.35 + (tdy / tLen) * 0.65;
        const ol = Math.hypot(ox, oy) || 1;
        outX = ox / ol; outY = oy / ol;
        outSpeed = Math.max(240, Math.min(450, ballSpd * (0.42 + Math.random() * 0.16)));
        outVz = 68 + outSpeed * 0.16;
      }
      ball.owner = null;
      ball.lastTouchTeam = p.team;
      ball.lastTouchPlayerId = p.id;
      ball.pickupCooldown = 0.22;
      ball.vx = outX * outSpeed;
      ball.vy = outY * outSpeed;
      ball.vz = outVz;
      ball.z = Math.max(ball.z, 8);
      ball.spin = (ball.vx * (-outY) + ball.vy * outX) * 0.07 + (Math.random() - 0.5) * 26;
      p.diveTimer = isHard ? 0.72 : 0.8;
      p.diveDirY = ball.y >= p.y ? 1 : -1;
      p.gkHoldTimer = 0;
      p.gkRecoverTimer = 0.42;
      lastPassInfo = null;
      sfx.playKick(0.65);
      return true;
    }

    function updateBallPhysics(dt) {
      if (ball.pickupCooldown > 0) {
        ball.pickupCooldown = Math.max(0, ball.pickupCooldown - dt);
      }
      if (lastPassInfo && !lastPassInfo.resolved) {
        lastPassInfo.time += dt;
        if (lastPassInfo.time > 5) lastPassInfo = null;
      }

      if (ball.owner) {
        ball.flickLanding = false;
        const owner = ball.owner;
        const ownerMeta = getMotionMeta(owner);
        const speed = Math.hypot(owner.vx, owner.vy);
        const speed01 = Math.min(1, speed / 292);
        let fx = Math.hypot(owner.facingX, owner.facingY) > 0.05 ? owner.facingX : (owner.team === 'home' ? 1 : -1);
        let fy = Math.hypot(owner.facingX, owner.facingY) > 0.05 ? owner.facingY : 0;
        const fl = Math.hypot(fx, fy) || 1;
        fx /= fl; fy /= fl;
        const perpX = -fy;
        const perpY = fx;

        // Stride touches: ball stays a short distance in front and weaves with the running stride.
        dribbleState.touchPhase += dt * (6.2 + speed * 0.05);
        const weaveAmt = Math.sin(dribbleState.touchPhase) * (2.0 + speed01 * 5.2) * ((owner.shield || owner.shielding) ? 0.45 : 1);
        const knockAhead = 9.5 + speed01 * 15.5;

        let skillOffsetF = 0;
        let skillOffsetR = 0;
        let skillZ = 0;
        if (owner.skillTimer > 0) {
          const p = 1 - Math.min(1, owner.skillTimer / (owner.skillDur || 0.34));
          if (owner.skillType === 'roulette') {
            const ang = p * Math.PI * 2;
            skillOffsetF = Math.cos(ang) * 9;
            skillOffsetR = Math.sin(ang) * 9;
          } else if (owner.skillType === 'feint_cut') {
            skillOffsetR = Math.sin(p * Math.PI) * 11;
          } else if (owner.skillType === 'chop_drag') {
            skillOffsetR = -Math.sin(p * Math.PI) * 11;
          }
        }

        // Real first touch: heavy passes / pressure / fatigue push the ball further off the foot.
        let ftF = 0;
        let ftDirX = 0, ftDirY = 0;
        let ftSide = 0;
        let ftHop = 0;
        if ((owner.firstTouchTimer || 0) > 0) {
          owner.firstTouchTimer = Math.max(0, owner.firstTouchTimer - dt);
          const dur = Math.max(0.01, owner.firstTouchDur || 0.2);
          const ft = Math.min(1, owner.firstTouchTimer / dur);
          const tp = owner.firstTouchPower || 0.35;
          ftF = tp * (8 + 22 * ft);
          ftSide = (owner.firstTouchSide || 0) * tp * 12 * ft;
          ftHop = Math.max(0, owner.firstTouchZ || 0) * ft * 0.25;
          ftDirX = owner.firstTouchDirX || 0;
          ftDirY = owner.firstTouchDirY || 0;
        }

        // FC 26 effort touch: a sharp turn at speed knocks the ball out to the new side.
        if ((owner.effortCd || 0) <= 0 && !owner.shield && speed > 165 && Math.abs(ownerMeta.turnInertia) > 0.42 && gameState.phase === 'playing') {
          owner.effortCd = 0.34;
          owner.effortTouchPower = 0.5 + speed01 * 0.5;
          owner.effortTouchTimer = 0.22;
        }
        let effortF = 0;
        if ((owner.effortTouchTimer || 0) > 0) {
          owner.effortTouchTimer = Math.max(0, owner.effortTouchTimer - dt);
          effortF = (owner.effortTouchPower || 0) * Math.sin(Math.PI * Math.min(1, owner.effortTouchTimer / 0.22)) * 13;
        }
        let rollF = 0;
        if ((owner.firstTouchRoll || 0) > 0.05) {
          owner.firstTouchRoll *= Math.pow(0.22, dt);
          rollF = owner.firstTouchRoll;
        } else if (owner.firstTouchRoll) {
          owner.firstTouchRoll = 0;
        }

        // Shielding keeps the ball on the safe side, away from the nearest pressing opponent.
        let shieldShiftX = 0, shieldShiftY = 0;
        if (owner.shield || owner.shielding) {
          let nd = Infinity, near = null;
          for (const o of players) {
            if (!o || o === owner || o.team === owner.team || o.role === 'gk' || o.onPitch === false) continue;
            const d = Math.hypot(o.x - owner.x, o.y - owner.y);
            if (d < nd) { nd = d; near = o; }
          }
          if (near) {
            const ax = owner.x - near.x, ay = owner.y - near.y;
            const al = Math.hypot(ax, ay) || 1;
            const w = owner.shield ? 9 : 6;
            shieldShiftX = (ax / al) * w;
            shieldShiftY = (ay / al) * w;
          }
        }

        const prevX = ball.x;
        const prevY = ball.y;

        const ahead = knockAhead + skillOffsetF + effortF + rollF;
        const ftApplyX = ftF > 0 ? ((ftDirX || ftDirY) ? ftDirX * ftF : fx * ftF) : 0;
        const ftApplyY = ftF > 0 ? ((ftDirX || ftDirY) ? ftDirY * ftF : fy * ftF) : 0;
        const targetX = owner.x + fx * ahead + perpX * (weaveAmt + skillOffsetR + ftSide) + ftApplyX + shieldShiftX;
        const targetY = owner.y + fy * ahead + perpY * (weaveAmt + skillOffsetR + ftSide) + ftApplyY + shieldShiftY;
        const targetZ = Math.max(0, skillZ + ftHop);

        // Soft spring trailing instead of a glue snap: the ball is never teleported to the feet.
        const follow = 1 - Math.exp(-(17 + speed01 * 9) * dt);
        let mx = (targetX - ball.x) * follow;
        let my = (targetY - ball.y) * follow;
        const maxStep = (280 + speed) * dt;
        const ml = Math.hypot(mx, my);
        if (ml > maxStep && ml > 0.001) { mx = (mx / ml) * maxStep; my = (my / ml) * maxStep; }
        ball.x += mx;
        ball.y += my;
        ball.z += (targetZ - ball.z) * (1 - Math.exp(-16 * dt));
        if (ball.z < 0.4) ball.z = 0;
        ball.vz = 0;
        ball.spin *= Math.pow(0.05, dt);
        ball.vx = dt > 0 ? (ball.x - prevX) / dt : 0;
        ball.vy = dt > 0 ? (ball.y - prevY) / dt : 0;
        ball.lastTouchTeam = owner.team;
        ball.lastTouchPlayerId = owner.id;

        if (gameState.phase === 'playing' && Math.abs(ball.x) > PITCH.halfLen + 4 && Math.abs(ball.y) < PITCH.goalHalfWid - 2) {
          const team = ball.x > 0 ? 'home' : 'away';
          gameState.score[team]++;
          handleGoalScored(team);
        }
        recordBallTrail();
        return;
      }

      const subSteps = 4;
      const subDt = dt / subSteps;

      for (let s = 0; s < subSteps; s++) {
        const speed2D = Math.hypot(ball.vx, ball.vy);
        if (Math.abs(ball.spin) > 0.25 && speed2D > 25) {
          const perpX = -ball.vy / speed2D;
          const perpY = ball.vx / speed2D;
          // Side spin curves the ball in the air, and bites harder on the grass.
          const magnusAccel = ball.spin * (ball.z > 1 ? 0.42 : 0.88);
          ball.vx += perpX * magnusAccel * subDt;
          ball.vy += perpY * magnusAccel * subDt;
          ball.spin *= Math.pow(ball.z > 1 ? 0.72 : 0.86, subDt);
        } else {
          ball.spin *= Math.pow(0.2, subDt);
        }

        // Air drag vs grass rolling drag (longer, more natural roll than V21).
        const drag = Math.pow(ball.z > 1 ? V22_PHYS.airDragPerSec : V22_PHYS.groundDragPerSec, subDt);
        ball.vx *= drag;
        ball.vy *= drag;
        if (ball.z <= 1) {
          // Dry-grass rolling resistance brings the ball to a proper stop.
          const rs = Math.hypot(ball.vx, ball.vy);
          if (rs > 0) {
            const ns = Math.max(0, rs - V22_PHYS.groundRollResist * subDt);
            if (ns < 1) { ball.vx = 0; ball.vy = 0; }
            else { ball.vx *= ns / rs; ball.vy *= ns / rs; }
          }
        }

        ball.x += ball.vx * subDt;
        ball.y += ball.vy * subDt;

        if (ball.z > 0 || ball.vz > 0) {
          ball.vz -= V22_PHYS.gravity * subDt;
          ball.z += ball.vz * subDt;
          if (ball.z <= 0) {
            ball.z = 0;
            if (ball.vz < -42) {
              const impact = Math.abs(ball.vz);
              const rest = V22_PHYS.bounceRestitution - Math.min(0.10, impact / 2600);
              ball.vz = impact * rest;
              // V12: a rainbow flick lands soft and skippy so it stays playable to chase.
              const keepX = ball.flickLanding ? 0.30 : V22_PHYS.bounceKeep;
              ball.flickLanding = false;
              ball.vx *= keepX;
              ball.vy *= keepX;
              // Side spin kicks the ball off at an angle on the bounce.
              if (Math.abs(ball.spin) > 25) {
                const bs = Math.hypot(ball.vx, ball.vy);
                if (bs > 15) {
                  const bx = -ball.vy / bs, by = ball.vx / bs;
                  const kick = Math.max(-55, Math.min(55, ball.spin * 0.15));
                  ball.vx += bx * kick;
                  ball.vy += by * kick;
                }
                ball.spin *= 0.72;
              }
              sfx.playBounce(Math.min(1, impact / 240));
              if (impact > 105) {
                spawnParticles(ball.x, ball.y, 1, '#d1fae5', 2, 35, 0.2);
              }
            } else {
              ball.vz = 0;
            }
          }
        }

        // Goal mouth detection
        const inGoalY = Math.abs(ball.y) < PITCH.goalHalfWid - 2;
        // V14: the whole ball must be under the crossbar to enter the net (a ball over the bar bounces off the frame).
        const underCrossbar = ball.z < PITCH.goalHeight - ball.radius;
        const canEnterGoal = inGoalY && underCrossbar;

        if (gameState.phase === 'goal_celebration' && Math.abs(ball.x) > PITCH.halfLen && Math.abs(ball.y) < PITCH.goalHalfWid) {
          // V8: stop the ball clearly inside the net, not at the back edge
          const maxGoalX = PITCH.halfLen + PITCH.goalDepth - ball.radius - 10;
          const minGoalX = -PITCH.halfLen - PITCH.goalDepth + ball.radius + 10;
          const maxGoalY = PITCH.goalHalfWid - ball.radius - 4;
          const minGoalY = -PITCH.goalHalfWid + ball.radius + 4;
          const maxGoalZ = PITCH.goalHeight - ball.radius - 2;

          if (ball.x > maxGoalX) {
            ball.x = maxGoalX;
            ball.vx *= -0.05;
            ball.vy *= 0.2;
            ball.vz *= 0.1;
          } else if (ball.x < minGoalX) {
            ball.x = minGoalX;
            ball.vx *= -0.05;
            ball.vy *= 0.2;
            ball.vz *= 0.1;
          }

          if (ball.y > maxGoalY) {
            ball.y = maxGoalY;
            ball.vy *= -0.05;
            ball.vx *= 0.2;
            ball.vz *= 0.1;
          } else if (ball.y < minGoalY) {
            ball.y = minGoalY;
            ball.vy *= -0.05;
            ball.vx *= 0.2;
            ball.vz *= 0.1;
          }

          if (ball.z > maxGoalZ) {
            ball.z = maxGoalZ;
            ball.vz = Math.min(0, ball.vz * -0.1);
            ball.vx *= 0.2;
            ball.vy *= 0.2;
          }
        }

        // V22: crossbar collision (ball can clip the bar and rebound with spin).
        if (gameState.phase !== 'goal_celebration') {
          for (const gx of [-PITCH.halfLen, PITCH.halfLen]) {
            if (Math.abs(ball.y) <= PITCH.goalHalfWid && Math.abs(ball.x - gx) < ball.radius + PITCH.postRadius + 16) {
              const dx = ball.x - gx;
              const dz = ball.z - PITCH.goalHeight;
              const d = Math.hypot(dx, dz);
              const minD = ball.radius + PITCH.postRadius;
              if (d < minD && d > 0.001) {
                const nx = dx / d, nz = dz / d;
                ball.x = gx + nx * minD;
                ball.z = PITCH.goalHeight + nz * minD;
                const vn = ball.vx * nx + (ball.vz || 0) * nz;
                if (vn < 0) {
                  ball.vx -= 1.60 * vn * nx;
                  ball.vz = (ball.vz || 0) - 1.60 * vn * nz;
                  ball.vx *= 0.93; ball.vy *= 0.94; ball.spin *= 0.8;
                  sfx.playBounce(0.7);
                  if (Math.abs(vn) > 150) {
                    spawnPopup(ball.x, ball.y, PITCH.goalHeight + 16, 'CROSSBAR!', '#f8fafc', 0.65);
                    triggerShake(3.2, 0.12);
                  }
                }
              }
            }
          }
        }

        // Goal posts collision (newer, livelier post rebound)
        const posts = [
          { x: -PITCH.halfLen, y: -PITCH.goalHalfWid },
          { x: -PITCH.halfLen, y: PITCH.goalHalfWid },
          { x: PITCH.halfLen, y: -PITCH.goalHalfWid },
          { x: PITCH.halfLen, y: PITCH.goalHalfWid }
        ];
        if (ball.z < PITCH.goalHeight + ball.radius) {
          for (const post of posts) {
            const dx = ball.x - post.x;
            const dy = ball.y - post.y;
            const dist = Math.hypot(dx, dy);
            const minDist = ball.radius + PITCH.postRadius;
            if (dist < minDist && dist > 0.001) {
              const nx = dx / dist;
              const ny = dy / dist;
              ball.x = post.x + nx * minDist;
              ball.y = post.y + ny * minDist;
              const vn = ball.vx * nx + ball.vy * ny;
              if (vn < 0) {
                ball.vx -= 1.62 * vn * nx;
                ball.vy -= 1.62 * vn * ny;
                ball.vx *= 0.94; ball.vy *= 0.94;
                ball.spin += (ball.vx * (-ny) + ball.vy * nx) * 0.08;
                sfx.playBounce(0.75);
                if (Math.abs(vn) > 190) {
                  spawnPopup(ball.x, ball.y, Math.max(60, ball.z + 26), 'OFF THE POST!', '#f8fafc', 0.65);
                  triggerShake(3.0, 0.11);
                }
              }
            }
          }
        }

        // Goal mouth detection (after frame collisions so post/crossbar rebounds stay out)
        if (gameState.phase === 'playing' && inGoalY && underCrossbar) {
          if (ball.x > PITCH.halfLen + ball.radius) {
            gameState.score.home++;
            handleGoalScored('home');
            return;
          } else if (ball.x < -PITCH.halfLen - ball.radius) {
            gameState.score.away++;
            handleGoalScored('away');
            return;
          }
        }

        // V15: the ball can leave the pitch. Only the goal frame (posts) and the net keep it in.
        if (gameState.phase === 'playing') {
          if (ball.y > PITCH.halfWid + ball.radius) {
            handleBallOut('touchline', ball.x, PITCH.halfWid, 1);
            return;
          }
          if (ball.y < -PITCH.halfWid - ball.radius) {
            handleBallOut('touchline', ball.x, -PITCH.halfWid, -1);
            return;
          }
          if (ball.x > PITCH.halfLen + ball.radius) {
            handleBallOut('goalline', PITCH.halfLen, ball.y, 1);
            return;
          }
          if (ball.x < -PITCH.halfLen - ball.radius) {
            handleBallOut('goalline', -PITCH.halfLen, ball.y, -1);
            return;
          }
        }

        // V22: outfield blocks / headers first (free balls only)
        if (gameState.phase === 'playing' && !ball.owner) {
          const spdNow = Math.hypot(ball.vx, ball.vy);
          if (spdNow > 150 && (ball.z >= 36 || ball.pickupCooldown > 0)) v22BallBodyContact();
        }

        // Goalkeeper saves & player possession pickup
        if (gameState.phase === 'playing' && ball.pickupCooldown <= 0) {
          for (const p of players) {
            if (!p || p.slideTimer > 0 || (p.stumbleTimer || 0) > 0 || p.onPitch === false) continue;
            if (ball.restartNoTouchPlayerId === p.id) continue;
            const pDiff = difficultyForTeam(p.team);
            const isHard = isHardDifficultyName(difficultyNameForTeam(p.team));
            if (p.role === 'gk') {
              if (ball.z > V22_PHYS.gkMaxReachZ) continue;
              const reach = pDiff.gkReach + (isHard ? 8 : 5) + (p.diveTimer > 0 ? 8 : 0);
              const dist = Math.hypot(ball.x - p.x, ball.y - p.y);
              if (dist > reach) continue;
              const ballSpd = Math.hypot(ball.vx, ball.vy);
              const saveThreshold = isHard ? 235 : 260;
              if (ballSpd > saveThreshold && ball.lastTouchTeam !== p.team) {
                v22GoalkeeperSave(p, pDiff, isHard, ballSpd);
                break;
              }
              if (ball.z > 40) continue;
              // Claim loose/slow ball cleanly and hold briefly (~0.6s) to distribute
              if (Math.random() > Math.min(0.98, pDiff.gkSaveChance + 0.12)) continue;
              notifyTouch(p);
              resolveOffsideOnTouch(p);
              ball.owner = p;
              ball.z = 0; ball.vz = 0; ball.vx = 0; ball.vy = 0; ball.spin = 0;
              ball.lastTouchTeam = p.team; ball.lastTouchPlayerId = p.id;
              p.diveTimer = 0; p.diveDirY = 0; p.gkHoldTimer = 0; p.gkReactTimer = 0; p.gkRecoverTimer = 0;
              resolvePassOnPickup(p);
              spawnPopup(p.x, p.y, 42, 'CLAIMED', '#34d399', 0.6);
              break;
            }
            if (ball.z >= 36) continue;
            const intendedReceiver = !!(lastPassInfo && !lastPassInfo.resolved && lastPassInfo.team === p.team && lastPassInfo.targetId === p.id);
            const reach = 27 + (intendedReceiver ? 10 : 0);
            const dist = Math.hypot(ball.x - p.x, ball.y - p.y);
            if (dist > reach) continue;
            if (resolveOffsideOnTouch(p)) return;
            notifyTouch(p);
            // First touch: heavy balls / pressure / fatigue produce a visibly bigger touch; control softens it.
            const inSpd = Math.hypot(ball.vx, ball.vy);
            const inDirX = inSpd > 1 ? ball.vx / inSpd : 0;
            const inDirY = inSpd > 1 ? ball.vy / inSpd : 0;
            let oppDist = 999;
            for (const o of players) {
              if (!o || o === p || o.team === p.team || o.role === 'gk' || o.onPitch === false) continue;
              const d = Math.hypot(o.x - p.x, o.y - p.y);
              if (d < oppDist) oppDist = d;
            }
            const pressure = oppDist < 100 ? (100 - oppDist) / 100 : 0;
            const control = (teamStatValue(p.team, 'passing') + teamStatValue(p.team, 'physical')) * 0.5;
            const fat = typeof fatigueLevel === 'function' ? fatigueLevel(p) : 0;
            const touchPower = Math.max(0.18, Math.min(1, 0.30 + inSpd / 1050 + pressure * 0.26 + fat * 0.12 - Math.max(0, control - 80) * 0.006));
            let fx = Math.hypot(p.facingX, p.facingY) > 0.05 ? p.facingX : (p.team === 'home' ? 1 : -1);
            let fy = Math.hypot(p.facingX, p.facingY) > 0.05 ? p.facingY : 0;
            const fl = Math.hypot(fx, fy) || 1;
            fx /= fl; fy /= fl;
            const lateral = inDirX * (-fy) + inDirY * fx;
            p.firstTouchTimer = 0.12 + touchPower * 0.16;
            p.firstTouchDur = p.firstTouchTimer;
            p.firstTouchPower = touchPower;
            p.firstTouchDirX = inDirX;
            p.firstTouchDirY = inDirY;
            p.firstTouchSide = Math.max(-1, Math.min(1, lateral * 1.6)) * (0.4 + touchPower * 0.8);
            p.firstTouchZ = ball.z > 16 ? Math.min(ball.z, 42) : 0;
            // Residual roll keeps a heavy first touch visibly further in front before it settles.
            p.firstTouchRoll = touchPower * 24;
            p.effortCd = 0; p.effortTouchTimer = 0;
            ball.owner = p;
            // Keep the ball at the contact point (never teleport to the feet); the first touch rolls it out.
            ball.vx *= 0.35; ball.vy *= 0.35;
            ball.vz = Math.min(ball.vz || 0, 15);
            if (ball.z > 16) ball.z *= 0.65; else ball.z = 0;
            ball.spin *= 0.35;
            ball.lastTouchTeam = p.team;
            ball.lastTouchPlayerId = p.id;
            resolvePassOnPickup(p);
            const oppGk = players.find(q => q.team !== p.team && q.role === 'gk');
            if (oppGk) oppGk.gkReactTimer = Math.max(oppGk.gkReactTimer || 0, difficultyForTeam(oppGk.team).gkReactionTime * 0.6);
            if (p.team === 'home' && p !== controlledPlayer && !shotCharge.active) {
              switchControlledPlayer(p);
            }
            if (v21IsOnlineHost() && p.team === 'away' && p.role === 'outfield' && p !== awayControlledPlayer) {
              awayControlledPlayer = p;
            }
            break;
          }
        }
      }

      recordBallTrail();
    }

    function recordBallTrail() {
      const spd = Math.hypot(ball.vx, ball.vy);
      if (spd > 280 || ball.z > 12 || Math.abs(ball.spin) > 45) {
        ball.trail.push({ x: ball.x, y: ball.y, z: ball.z, spin: ball.spin, alpha: 0.85 });
        if (ball.trail.length > 18) ball.trail.shift();
      } else if (ball.trail.length > 0) {
        ball.trail.shift();
      }
    }

    function handleGoalScored(scoringTeam) {
      gameState.phase = 'goal_celebration';
      clearOffsideState();
      clearRestartState();
      shotCharge.active = false; shotCharge.power = 0;
      cancelPassCharge();
      gameState.lastScorer = scoringTeam;
      gameState.celebrationTimer = 2.5;
      for (const p of players) p.slideTimer = 0;

      let scorer = null;
      if (ball.lastTouchTeam === scoringTeam) {
        const teamPlayers = players.filter(p => p.team === scoringTeam && p.role === 'outfield');
        scorer = teamPlayers.reduce((best, p) => {
          const d = Math.hypot(p.x - ball.x, p.y - ball.y);
          return (!best || d < best.dist) ? { player: p, dist: d } : best;
        }, null)?.player || null;
      }
      if (!scorer) {
        scorer = players.find(p => p.team === scoringTeam && p.role === 'outfield') || null;
      }
      gameState.scorerPlayerId = scorer ? scorer.id : null;

      if (scorer) {
        const slideDirX = scoringTeam === 'home' ? 1 : -1;
        scorer.facingX = slideDirX;
        scorer.facingY = 0;
        scorer.vx = slideDirX * 260;
        scorer.vy = 0;
        scorer.slideTimer = 0;
        scorer.diveTimer = 0;
      }

      ball.owner = null;
      ball.vx *= 0.28;
      ball.vy *= 0.28;
      ball.vz = 30;

      const crew = scoringTeam === 'home'
        ? CREW_COLORS[gameState.homeColorIdx]
        : CREW_COLORS[gameState.awayColorIdx];

      sfx.playGoal();
      v21QueueEvent('goal');
      for (const c of [crew.primary, crew.trim, '#facc15', '#ffffff']) spawnParticles(ball.x * 0.85, ball.y, 70, c, 22, 240, 1.6);
      triggerShake(9, 0.28);
      spawnParticles(ball.x, ball.y, 18, crew.primary, 36, 210, 0.75);
      showBanner(
        scoringTeam === 'home' ? 'GOLAZO!' : 'RIVAL GOAL!',
        scorer ? `${NAMES[scorer.id]} SCORES FOR ${crew.name}` : `${crew.name} SCORES!`,
        crew.primary,
        2.3
      );
      updateHUD();
    }

    function stepGoalCelebration(dt) {
      const scorer = players.find(p => p.id === gameState.scorerPlayerId) || null;
      const progress = 1 - Math.min(1, gameState.celebrationTimer / 2.5);

      for (const p of players) {
        if (scorer && p === scorer) {
          if (progress < 0.72) {
            const slideEase = Math.max(0.15, 1 - (progress / 0.72) * 0.78);
            p.vx = p.facingX * 235 * slideEase;
            p.vy = 0;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            clampPlayerToPitch(p);

            const perpX = -p.facingY;
            const perpY = p.facingX;
            for (const side of [-1, 1]) {
              slideMarks.push({
                x: p.x + perpX * side * 6.5,
                y: p.y + perpY * side * 6.5,
                life: 3.5,
                maxLife: 3.5
              });
            }
            if (Math.random() < dt * 36) {
              spawnParticles(p.x - p.facingX * 8, p.y, 1.5, '#cbd5e1', 2, 70, 0.32);
            }
          } else {
            p.vx *= Math.pow(0.05, dt);
            p.vy *= Math.pow(0.05, dt);
            p.animPhase += dt * 7;
          }
        } else if (scorer && p.team === scorer.team && p.role !== 'gk') {
          const mates = players.filter(q => q.team === scorer.team && q.role === 'outfield' && q !== scorer);
          const mi = Math.max(0, mates.indexOf(p));
          const ang = -1.05 + (mates.length > 1 ? (mi / (mates.length - 1)) * 2.1 : 0);
          const goalX = scorer.x - scorer.facingX * 42 + Math.cos(ang) * 30;
          const goalY = scorer.y + Math.sin(ang) * 48;
          const dx = goalX - p.x;
          const dy = goalY - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 10) {
            const spd = Math.min(315, Math.max(120, dist * 4.5));
            stepMomentumPhysics(p, (dx / dist) * spd, (dy / dist) * spd, 10, 8, 11, dt);
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            clampPlayerToPitch(p);
            p.animPhase += dt * spd * 0.07;
          } else {
            stepMomentumPhysics(p, 0, 0, 8, 9, 10, dt);
            const fl = Math.hypot(scorer.x - p.x, scorer.y - p.y) || 1;
            p.facingX = (scorer.x - p.x) / fl;
            p.facingY = (scorer.y - p.y) / fl;
            p.animPhase += dt * 8;
          }
        } else {
          stepMomentumPhysics(p, 0, 0, 6, 7.5, 8, dt);
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          clampPlayerToPitch(p);
        }
      }
    }

    function checkMatchEndConditions() {
      if (gameState.phase === 'gameover') return true;
      if (gameState.gameMode === 'practice') return false; // V20 Practice: free play, no match end
      if (gameState.mode === 'first5') {
        if (gameState.score.home >= 5 || gameState.score.away >= 5) {
          finishMatch();
          return true;
        }
      } else if (gameState.goldenGoal && (gameState.score.home !== gameState.score.away)) {
        finishMatch();
        return true;
      }
      return false;
    }

    function finishMatch() {
      gameState.phase = 'gameover';
      closeSubsPanel();
      sfx.playWhistle(true);

      const homeWon = gameState.score.home > gameState.score.away;
      const draw = gameState.score.home === gameState.score.away;
      const homeCrew = CREW_COLORS[gameState.homeColorIdx];
      const awayCrew = CREW_COLORS[gameState.awayColorIdx];

      document.getElementById('winnerTitle').textContent = draw
        ? 'MATCH DRAWN'
        : homeWon
          ? `${homeCrew.name} WIN!`
          : `${awayCrew.name} WIN!`;
      document.getElementById('finalScoreText').textContent = `${gameState.score.home} - ${gameState.score.away}`;

      document.getElementById('statHomeShots').textContent = gameState.stats.home.shots;
      document.getElementById('statAwayShots').textContent = gameState.stats.away.shots;
      document.getElementById('statHomePasses').textContent = gameState.stats.home.passes;
      document.getElementById('statAwayPasses').textContent = gameState.stats.away.passes;
      document.getElementById('statHomeTackles').textContent = gameState.stats.home.tackles;
      document.getElementById('statAwayTackles').textContent = gameState.stats.away.tackles;
      document.getElementById('statHomeSaves').textContent = gameState.stats.home.saves;
      document.getElementById('statAwaySaves').textContent = gameState.stats.away.saves;
      const hfEl = document.getElementById('statHomeFouls');
      const afEl = document.getElementById('statAwayFouls');
      if (hfEl) hfEl.textContent = gameState.stats.home.fouls || 0;
      if (afEl) afEl.textContent = gameState.stats.away.fouls || 0;
      clearRestartState();
      clearOffsideState();
      if (gameState.gameMode === 'tournament' && V20Tournament) {
        recordTournamentMatchResult(gameState.score.home, gameState.score.away);
        const pa = document.getElementById('playAgainBtn');
        if (pa) pa.textContent = 'Continue';
      } else {
        const pa = document.getElementById('playAgainBtn');
        if (pa) pa.textContent = 'Play Again';
      }
      const endMenuBtn = document.getElementById('openMenuFromEndBtn');
      if (endMenuBtn) endMenuBtn.textContent = gameState.gameMode === 'online' ? 'Back to Menu' : 'Settings';
      _hudCls('v20MatchTag', 'show', false);

      document.getElementById('gameoverOverlay').classList.remove('hidden');
    }

    // =========================================================================
    // 5. EFFECTS, CAMERA & 3D-TO-ISOMETRIC PROJECTION
    // =========================================================================
    function triggerShake(intensity = 5, duration = 0.15) {
      gameState.shakeIntensity = Math.max(gameState.shakeIntensity, intensity);
      gameState.shakeTime = Math.max(gameState.shakeTime, duration);
    }

    function showBanner(title, sub, color = '#00e5ff', duration = 1.5) {
      gameState.bannerText = title;
      gameState.bannerSub = sub;
      gameState.bannerColor = color;
      gameState.bannerTimer = duration;
    }

    function spawnParticles(x, y, z, color, count, speedMax, life) {
      // V16: cap the active particle count on lower quality profiles. All random draws still run
      // in the same order as V15 so gameplay randomness is unchanged.
      const cap = gfxProfile().particleCap;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 25 + Math.random() * speedMax;
        const vz = 45 + Math.random() * 110;
        const lifeM = life * (0.7 + Math.random() * 0.45);
        if (particles.length >= cap) continue;
        particles.push({
          x,
          y,
          z,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          vz,
          color,
          life: lifeM,
          maxLife: life
        });
      }
    }

    function spawnPopup(x, y, z, text, color, life = 0.75) {
      floatingPopups = floatingPopups.filter(o => o.text !== text || Math.hypot(o.x - x, o.y - y) > 90);
      floatingPopups.push({ x, y, z, text, color, life, maxLife: life });
    }

    // Critically damped spring step (velocity-continuous, speed-limited) used by the V13 camera.
    function camSmoothDamp(cur, target, vel, smoothTime, maxSpeed, dt) {
      smoothTime = Math.max(0.0001, smoothTime);
      const omega = 2 / smoothTime;
      const x = omega * dt;
      const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
      const change = cur - target;
      const temp = (vel + omega * change) * dt;
      let v = (vel - omega * temp) * exp;
      let out = target + (change + temp) * exp;
      const step = out - cur;
      const maxStep = maxSpeed * dt;
      if (Math.abs(step) > maxStep) {
        out = cur + Math.sign(step) * maxStep;
        v = Math.sign(step) * maxSpeed;
      }
      return [out, v];
    }

    function updateCameraTracking(dt) {
      dt = Math.max(0.0001, Math.min(0.05, dt || 0.016));
      const mode = ZOOM_PRESETS[gameState.cameraZoom] ? gameState.cameraZoom : 'broadcast';
      const zoomCfg = ZOOM_PRESETS[mode];
      const vs = viewState;

      // 1) Smooth the focus point. A controlled-player switch (pass, auto-switch) becomes a fast pan, not a snap.
      const scorerObj = gameState.scorerPlayerId ? players.find(p => p.id === gameState.scorerPlayerId) : null;
      const isReplay = gameState.phase === 'replay';
      const isCeleb = gameState.phase === 'goal_celebration' && !!scorerObj;
      const bw = controlledPlayer ? zoomCfg.ballWeight : 0.70;
      let rawFocusX = ball.x * bw + (controlledPlayer ? controlledPlayer.x * (1 - bw) : 0);
      let rawFocusY = ball.y * (bw + 0.03) + (controlledPlayer ? controlledPlayer.y * (1 - bw - 0.03) : 0);
      if (isCeleb) { rawFocusX = scorerObj.x; rawFocusY = scorerObj.y * 0.9; }
      else if (isReplay) { rawFocusX = ball.x; rawFocusY = ball.y; }
      const ballSpeed = Math.hypot(ball.vx, ball.vy);
      // Lead the fast break slightly in the direction of the ball's travel.
      const leadX = (isCeleb || isReplay) ? 0 : Math.max(-130, Math.min(130, ball.vx * 0.10));
      const leadY = (isCeleb || isReplay) ? 0 : Math.max(-80, Math.min(80, ball.vy * 0.10));
      const trX = camSmoothDamp(vs.trackX, rawFocusX + leadX, vs.trackVX, zoomCfg.followTime, 1700, dt);
      vs.trackX = trX[0]; vs.trackVX = trX[1];
      const trY = camSmoothDamp(vs.trackY, rawFocusY + leadY, vs.trackVY, zoomCfg.followTime, 1500, dt);
      vs.trackY = trY[0]; vs.trackVY = trY[1];

      // 2) Base camera position behind the action. Motion offset is smoothed and small.
      const targetOffsetX = controlledPlayer ? Math.max(-1, Math.min(1, controlledPlayer.vx / 290)) * 18 : 0;
      const targetOffsetY = controlledPlayer ? Math.max(-1, Math.min(1, controlledPlayer.vy / 290)) * 12 : 0;
      const offLerp = 1 - Math.exp(-4.5 * dt);
      vs.motionOffsetX += (targetOffsetX - vs.motionOffsetX) * offLerp;
      vs.motionOffsetY += (targetOffsetY - vs.motionOffsetY) * offLerp;

      const baseBack = zoomCfg.backDist + 55;
      // 3) Hard camera bounds: always above the turf, inside the pitch / track, never behind the goal or stands.
      const camMinX = -PITCH.halfLen + 24;
      const camMaxX = PITCH.halfLen - 24;
      const camMinY = -PITCH.halfWid + 80;
      const camMaxY = PITCH.halfWid - 80;
      // V14 own-goal defence cam: in the last baseBack before the left goal the camera no longer pins to the goal
      // line and tilts top-down (which left the own goal behind the camera). It rises, swings over the action and
      // settles in front of the goal looking back at the goal mouth, so the ball, the players, the goal frame and
      // the goal area stay in view. The camera stays inside the pitch bounds the whole way.
      const edgeT = Math.max(0, Math.min(1, 1 - (vs.trackX - camMinX) / baseBack));
      const orbitT = edgeT;
      const orbitSwing = Math.pow(orbitT, 1.25); // 0 = behind the action, 1 = in front of the goal looking back
      const orbitActive = orbitT > 0.0001;
      if (!orbitActive) {
        vs.goalOrbitSide = 0;
      } else if (vs.goalOrbitSide === 0 || orbitT < 0.02 || orbitT > 0.985) {
        // Latch the swing side (toward the middle of the pitch) while the lateral offset is ~0, so it cannot flip mid-swing.
        vs.goalOrbitSide = vs.trackY >= 0 ? -1 : 1;
      }
      const orbitSide = vs.goalOrbitSide || (vs.trackY >= 0 ? -1 : 1);
      const orbitSin = Math.sin(Math.PI * orbitT);

      let desiredCamX = vs.trackX - baseBack + orbitSwing * baseBack * 2 + vs.motionOffsetX * 0.5;
      let desiredCamY = vs.trackY * 0.80 + orbitSide * baseBack * 0.42 * orbitSin + vs.motionOffsetY * 0.5;
      desiredCamX = Math.max(camMinX, Math.min(camMaxX, desiredCamX));
      desiredCamY = Math.max(camMinY, Math.min(camMaxY, desiredCamY));

      const speedLift = Math.min(18, ballSpeed * 0.012 + (ball.z / 180) * 10);
      const rawCamZ = (controlledPlayer ? zoomCfg.baseZ + 28 : 380) + speedLift + orbitSwing * 40 + orbitSin * 100 + (isReplay ? 40 : 0) + (isCeleb ? -14 : 0)
        + (vs.width < 640 ? 0 : Math.max(0, (900 - Math.min(vs.width, 1280)) * 0.08));
      const desiredCamZ = Math.max(205, Math.min(640, rawCamZ));

      const cx = camSmoothDamp(vs.camX, desiredCamX, vs.camVX, 0.13, 2800, dt);
      vs.camX = cx[0]; vs.camVX = cx[1];
      const cy = camSmoothDamp(vs.camY, desiredCamY, vs.camVY, 0.14, 2400, dt);
      vs.camY = cy[0]; vs.camVY = cy[1];
      const cz = camSmoothDamp(vs.camZ, desiredCamZ, vs.camVZ, 0.18, 420, dt);
      vs.camZ = Math.max(200, Math.min(640, cz[0])); vs.camVZ = cz[1];

      // 4) Look target: normally just ahead of the action and above ground level. In the own-goal zone it blends
      // toward the goal mouth so the goal frame stays framed while the ball stays on screen.
      let desiredLookX = vs.trackX + vs.motionOffsetX * 0.3;
      let desiredLookY = vs.trackY * 0.86 + vs.motionOffsetY * 0.3;
      if (orbitActive) {
        const lookBlend = 0.6 * orbitSwing;
        const centerW = 1 - Math.max(0, Math.min(1, (Math.abs(vs.trackY) - 450) / 600));
        const goalLineX = -(PITCH.halfLen + 8);
        const goalLineY = Math.max(-PITCH.goalHalfWid * 0.9, Math.min(PITCH.goalHalfWid * 0.9, vs.trackY * 0.45));
        desiredLookX = vs.trackX * (1 - lookBlend) + goalLineX * lookBlend;
        desiredLookY = (vs.trackY * 0.86) * (1 - lookBlend * centerW) + goalLineY * (lookBlend * centerW);
      }
      desiredLookX = Math.max(-PITCH.halfLen - 10, Math.min(PITCH.halfLen + 10, desiredLookX));
      desiredLookY = Math.max(-PITCH.halfWid * 0.85, Math.min(PITCH.halfWid * 0.85, desiredLookY));
      // Outside the own-goal zone keep the classic forward look (camera behind the action). Inside it the orbit
      // deliberately looks back at the goal, so the "look ahead" clamp is not applied.
      const minLookAhead = 44;
      if (!orbitActive && desiredLookX < vs.camX + minLookAhead) desiredLookX = vs.camX + minLookAhead;
      const lx = camSmoothDamp(vs.lookX, desiredLookX, vs.lookVX, 0.12, 2400, dt);
      vs.lookX = lx[0]; vs.lookVX = lx[1];
      const ly = camSmoothDamp(vs.lookY, desiredLookY, vs.lookVY, 0.12, 2000, dt);
      vs.lookY = ly[0]; vs.lookVY = ly[1];
      vs.lookZ = 14;
      // Safety: the camera must always be above the look target. Outside the orbit it must also stay in front.
      if (vs.camZ < vs.lookZ + 150) vs.camZ = vs.lookZ + 150;
      if (!orbitActive && vs.lookX < vs.camX + 30) vs.lookX = vs.camX + 30;
      // Generic anti-degeneracy guard: never let the look target sit (almost) on top of the camera.
      const lookDx = vs.lookX - vs.camX, lookDy = vs.lookY - vs.camY, lookHD = Math.hypot(lookDx, lookDy);
      if (lookHD < 60) {
        const ux = lookHD > 0.001 ? lookDx / lookHD : 1, uy = lookHD > 0.001 ? lookDy / lookHD : 0;
        vs.lookX = vs.camX + ux * 60; vs.lookY = vs.camY + uy * 60;
      }

      // 5) Smooth focal length so a camera-mode switch zooms instead of popping.
      const desiredFocal = Math.min(vs.width, vs.height) * 0.88 * zoomCfg.focalMult * (vs.width < 640 ? 1.22 : 1);
      const fRes = camSmoothDamp(vs.focalLength, desiredFocal, vs.focalV, 0.14, 1500, dt);
      vs.focalLength = fRes[0]; vs.focalV = fRes[1];
      vs.cameraMode = mode;
    }

    function worldToIso(wx, wy, wz = 0) {
      const shakeX = viewState.sx || 0, shakeY = viewState.sy || 0;

      const fx = viewState.lookX - viewState.camX;
      const fy = viewState.lookY - viewState.camY;
      const fz = viewState.lookZ - viewState.camZ;
      const fLen = Math.hypot(fx, fy, fz) || 1;
      const fwdX = fx / fLen;
      const fwdY = fy / fLen;
      const fwdZ = fz / fLen;

      let rightX = -fwdY;
      let rightY = fwdX;
      const rLen = Math.hypot(rightX, rightY) || 1;
      rightX /= rLen;
      rightY /= rLen;

      const upX = -(rightY * fwdZ - 0 * fwdY);
      const upY = -(0 * fwdX - rightX * fwdZ);
      const upZ = -(rightX * fwdY - rightY * fwdX);

      const dx = wx - viewState.camX;
      const dy = wy - viewState.camY;
      const dz = wz - viewState.camZ;

      const camSpaceX = dx * rightX + dy * rightY;
      const camSpaceY = dx * upX + dy * upY + dz * upZ;
      const rawCamZ = dx * fwdX + dy * fwdY + dz * fwdZ;
      const camSpaceZ = Math.max(1.5, rawCamZ);

      const scaleFactor = Math.min(8.5, viewState.focalLength / camSpaceZ);
      return {
        x: viewState.width * 0.5 + camSpaceX * scaleFactor + shakeX,
        y: viewState.height * 0.52 - camSpaceY * scaleFactor + shakeY,
        scaleFactor,
        depth: camSpaceZ,
        visible: rawCamZ > 1.0
      };
    }

    // =========================================================================
    // 6. ARENA, HUMANOID PLAYERS & BALL RENDERING
    // =========================================================================
    function drawQuad(p1, p2, p3, p4, fillStyle, strokeStyle = null, lineWidth = 1) {
      if (!p1.visible && !p2.visible && !p3.visible && !p4.visible) return;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.lineTo(p4.x, p4.y);
      ctx.closePath();
      if (fillStyle) {
        ctx.fillStyle = fillStyle;
        ctx.fill();
      }
      if (strokeStyle) {
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }
    }

    function drawSubdividedPitchQuad(x0, x1, y0, y1, z, fillStyle, strokeStyle = null, lineWidth = 1, segsX = 6, segsY = 4) {
      for (let ix = 0; ix < segsX; ix++) {
        const sx0 = x0 + ((x1 - x0) * ix) / segsX;
        const sx1 = x0 + ((x1 - x0) * (ix + 1)) / segsX;
        for (let iy = 0; iy < segsY; iy++) {
          const sy0 = y0 + ((y1 - y0) * iy) / segsY;
          const sy1 = y0 + ((y1 - y0) * (iy + 1)) / segsY;
          drawQuad(
            worldToIso(sx0, sy0, z),
            worldToIso(sx1, sy0, z),
            worldToIso(sx1, sy1, z),
            worldToIso(sx0, sy1, z),
            fillStyle,
            strokeStyle,
            lineWidth
          );
        }
      }
    }

    function drawSegmentedLine(x0, y0, x1, y1, z = 0.3, segments = 16) {
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const pt = worldToIso(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z);
        if (!pt.visible) {
          started = false;
          continue;
        }
        if (!started) {
          ctx.moveTo(pt.x, pt.y);
          started = true;
        } else {
          ctx.lineTo(pt.x, pt.y);
        }
      }
      ctx.stroke();
    }

    const SCENERY = [];
    for (let i = 0; i < 3600; i++) {
      SCENERY.push({ x: (Math.random() * 2 - 1) * PITCH.halfLen, y: (Math.random() * 2 - 1) * PITCH.halfWid, z: 0.2,
        size: 2.1, tall: 0.5, color: Math.random() < 0.5 ? 'rgba(134,239,172,0.16)' : 'rgba(2,44,22,0.3)' });
    }
    const SHIRTS = ['#cbd5e1', '#94a3b8', '#b91c1c', '#1d4ed8', '#e7e5e4', '#475569', '#eab308'];
    const STAND = [];
    const STAND_ROWS = 10;
    const STAND_FRONT = 216;
    const STAND_ROW_DEPTH = 26;
    const STAND_ROW_RISE = 14;
    const STAND_BASE_Z = 42;
    const STAND_BLOCK_LEN = 300;
    for (let row = STAND_ROWS - 1; row >= 0; row--) {
      const off = STAND_FRONT + row * STAND_ROW_DEPTH, z = STAND_BASE_Z + row * STAND_ROW_RISE;
      const L = PITCH.halfLen + off, W = PITCH.halfWid + off;
      const C = STAND_ROW_DEPTH;
      const sides = [[-L - C, -W, L + C, -W, 0, -1], [-L - C, W, L + C, W, 0, 1], [L, -W - C, L, W + C, 1, 0], [-L, -W - C, -L, W + C, -1, 0]];
      for (const [x0, y0, x1, y1, ox, oy] of sides) {
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / STAND_BLOCK_LEN));
        for (let i = 0; i < n; i++) {
          const ax = x0 + (x1 - x0) * i / n, ay = y0 + (y1 - y0) * i / n;
          const bx = x0 + (x1 - x0) * (i + 1) / n, by = y0 + (y1 - y0) * (i + 1) / n;
          const fans = [];
          for (let f = 0; f < 8; f++) {
            const t = (f + 0.15 + Math.random() * 0.7) / 8;
            fans.push([ax + (bx - ax) * t + ox * 12, ay + (by - ay) * t + oy * 12, z + 7 + Math.random() * 3, SHIRTS[Math.random() * SHIRTS.length | 0], Math.random() * 6.28]);
          }
          STAND.push({ row, top: row === STAND_ROWS - 1, fans,
            pts: [[ax, ay, z - STAND_ROW_RISE], [bx, by, z - STAND_ROW_RISE], [bx, by, z], [ax, ay, z], [bx + ox * STAND_ROW_DEPTH, by + oy * STAND_ROW_DEPTH, z], [ax + ox * STAND_ROW_DEPTH, ay + oy * STAND_ROW_DEPTH, z]],
            cx: (ax + bx) / 2 + ox * (STAND_ROW_DEPTH * 0.5), cy: (ay + by) / 2 + oy * (STAND_ROW_DEPTH * 0.5), cz: z + 10 });
        }
      }
    }

    function drawQuad3D(x0, y0, z0, x1, y1, z1, x2, y2, z2, x3, y3, z3, fillStyle, strokeStyle = null, lineWidth = 1) {
      drawQuad(worldToIso(x0, y0, z0), worldToIso(x1, y1, z1), worldToIso(x2, y2, z2), worldToIso(x3, y3, z3), fillStyle, strokeStyle, lineWidth);
    }

    function drawWorldLine3D(x0, y0, z0, x1, y1, z1) {
      const a = worldToIso(x0, y0, z0), b = worldToIso(x1, y1, z1);
      if (!a.visible || !b.visible) return;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }

    // =========================================================================
    // V16 fast 2D arena. The camera basis is computed once per frame and all static
    // geometry is precomputed once at load, so drawing allocates no objects and
    // batches paths/gradients. Pixels match V15 (same quads, colours, order).
    // =========================================================================
    const _PJ = { rx: 1, ry: 0, ux: 0, uy: 0, uz: 0, fx: 1, fy: 0, fz: 0, cx: 0, cy: 0, cz: 0, focal: 633, sx: 0, sy: 0, hw: 0, hy: 0, W: 0, H: 0 };
    function pjBasis() {
      const vs = viewState;
      const fx = vs.lookX - vs.camX, fy = vs.lookY - vs.camY, fz = vs.lookZ - vs.camZ;
      const fl = Math.hypot(fx, fy, fz) || 1;
      const fwdX = fx / fl, fwdY = fy / fl, fwdZ = fz / fl;
      let rX = -fwdY, rY = fwdX;
      const rl = Math.hypot(rX, rY) || 1;
      rX /= rl; rY /= rl;
      const P = _PJ;
      P.rx = rX; P.ry = rY;
      P.fx = fwdX; P.fy = fwdY; P.fz = fwdZ;
      P.ux = -(rY * fwdZ);
      P.uy = rX * fwdZ;
      P.uz = -(rX * fwdY - rY * fwdX);
      P.cx = vs.camX; P.cy = vs.camY; P.cz = vs.camZ;
      P.focal = vs.focalLength; P.sx = vs.sx || 0; P.sy = vs.sy || 0;
      P.W = vs.width; P.H = vs.height;
      P.hw = vs.width * 0.5; P.hy = vs.height * 0.52;
    }
    function pjOut(out, wx, wy, wz) {
      const P = _PJ;
      const dx = wx - P.cx, dy = wy - P.cy, dz = wz - P.cz;
      const rawZ = dx * P.fx + dy * P.fy + dz * P.fz;
      const cz = rawZ > 1.5 ? rawZ : 1.5;
      const rawScale = P.focal / cz;
      const scale = rawScale < 8.5 ? rawScale : 8.5;
      out.x = P.hw + (dx * P.rx + dy * P.ry) * scale + P.sx;
      out.y = P.hy - (dx * P.ux + dy * P.uy + dz * P.uz) * scale + P.sy;
      out.s = scale; out.d = cz;
      // V18 BUG FIX (stray lines): points closer to the camera than the 8.5x scale clamp are marked NOT visible.
      // V17 kept them visible at the clamped scale, so a near point joined to a normal point in the same path
      // drew a long stray line/chord across the screen when the camera swung near the goal frame or a marking.
      out.v = rawZ > 1.0 && rawScale <= 8.5;
      return out;
    }
    // scratch points (never allocated inside the frame loop)
    const _pa = { x: 0, y: 0, s: 0, d: 0, v: false }, _pb = { x: 0, y: 0, s: 0, d: 0, v: false };
    const _pc = { x: 0, y: 0, s: 0, d: 0, v: false }, _pd = { x: 0, y: 0, s: 0, d: 0, v: false };
    const _pe = { x: 0, y: 0, s: 0, d: 0, v: false }, _pf = { x: 0, y: 0, s: 0, d: 0, v: false };
    const _pg = { x: 0, y: 0, s: 0, d: 0, v: false }, _ph = { x: 0, y: 0, s: 0, d: 0, v: false };
    const _pi = { x: 0, y: 0, s: 0, d: 0, v: false }, _pj2 = { x: 0, y: 0, s: 0, d: 0, v: false };

    function fastQuad(a, b, c, d, fillStyle, strokeStyle, lineWidth) {
      if (!a.v && !b.v && !c.v && !d.v) return;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y);
      ctx.closePath();
      if (fillStyle) { ctx.fillStyle = fillStyle; ctx.fill(); }
      if (strokeStyle) { ctx.strokeStyle = strokeStyle; ctx.lineWidth = lineWidth; ctx.stroke(); }
    }
    function quadPath(a, b, c, d) {
      if (!a.v && !b.v && !c.v && !d.v) return;
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath();
    }
    function flatQuadPath(x0, x1, y0, y1, z) {
      const a = pjOut(_pa, x0, y0, z), b = pjOut(_pb, x1, y0, z), c = pjOut(_pc, x1, y1, z), d = pjOut(_pd, x0, y1, z);
      if (!a.v && !b.v && !c.v && !d.v) return;
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath();
    }
    // Batched version of V15 drawSubdividedPitchQuad: same cells and same skip rule (cells with all 4 corners
    // behind the camera are skipped), added to the current path. Keeps near-camera clipping identical to V15.
    function subQuadPath(x0, x1, y0, y1, z, segsX, segsY) {
      for (let ix = 0; ix < segsX; ix++) {
        const sx0 = x0 + ((x1 - x0) * ix) / segsX, sx1 = x0 + ((x1 - x0) * (ix + 1)) / segsX;
        for (let iy = 0; iy < segsY; iy++) {
          const sy0 = y0 + ((y1 - y0) * iy) / segsY, sy1 = y0 + ((y1 - y0) * (iy + 1)) / segsY;
          const a = pjOut(_pa, sx0, sy0, z), b = pjOut(_pb, sx1, sy0, z), c = pjOut(_pc, sx1, sy1, z), d = pjOut(_pd, sx0, sy1, z);
          if (!a.v && !b.v && !c.v && !d.v) continue;
          ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath();
        }
      }
    }
    function strokeLinePath(x0, y0, x1, y1, z, segments) {
      // same segmentation as V15 drawSegmentedLine, added to the current path
      let started = false;
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const q = pjOut(_pa, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z);
        if (!q.v) { started = false; continue; }
        if (!started) { ctx.moveTo(q.x, q.y); started = true; } else ctx.lineTo(q.x, q.y);
      }
    }
    function arcPath(cx, cy, r, a0, a1, z, segments) {
      let started = false;
      for (let i = 0; i <= segments; i++) {
        const a = a0 + (a1 - a0) * i / segments;
        const q = pjOut(_pa, cx + Math.cos(a) * r, cy + Math.sin(a) * r, z);
        if (!q.v) { started = false; continue; }
        if (!started) { ctx.moveTo(q.x, q.y); started = true; } else ctx.lineTo(q.x, q.y);
      }
    }
    function worldLinePath(x0, y0, z0, x1, y1, z1) {
      const a = pjOut(_pa, x0, y0, z0), b = pjOut(_pb, x1, y1, z1);
      if (!a.v || !b.v) return;
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
    }

    // ---- static precomputed geometry ----
    const V16_TRACK_OFFS = [42, 84, 126, 168];
    const V16_MARK_LINES = [];
    const V16_MARK_ARCS = [];
    const V16_MARK_SPOTS = [];
    const V16_FLOODS = [[1, -1], [1, 1], [-1, -1], [-1, 1]].map(function (s) { return { x: s[0] * (PITCH.halfLen + 470), y: s[1] * (PITCH.halfWid + 540), H: 860 }; });
    (function () {
      const HL = PITCH.halfLen, HW = PITCH.halfWid;
      V16_MARK_LINES.push([-HL, -HW, HL, -HW, 0.3, 48], [-HL, HW, HL, HW, 0.3, 48], [-HL, -HW, -HL, HW, 0.3, 32], [HL, -HW, HL, HW, 0.3, 32], [0, -HW, 0, HW, 0.3, 32]);
      V16_MARK_ARCS.push([0, 0, PITCH.centerCircleRad, 0, Math.PI * 2, 0.3, 64]);
      V16_MARK_SPOTS.push([0, 0, 9, 0.32]);
      for (const side of [-1, 1]) {
        const xOuter = side * HL, xBox = side * (HL - PITCH.boxDepth), xGoalArea = side * (HL - PITCH.goalAreaDepth);
        V16_MARK_LINES.push(
          [xOuter, -PITCH.boxHalfWid, xBox, -PITCH.boxHalfWid, 0.3, 16],
          [xBox, -PITCH.boxHalfWid, xBox, PITCH.boxHalfWid, 0.3, 20],
          [xBox, PITCH.boxHalfWid, xOuter, PITCH.boxHalfWid, 0.3, 16],
          [xOuter, -PITCH.goalAreaHalfWid, xGoalArea, -PITCH.goalAreaHalfWid, 0.3, 10],
          [xGoalArea, -PITCH.goalAreaHalfWid, xGoalArea, PITCH.goalAreaHalfWid, 0.3, 12],
          [xGoalArea, PITCH.goalAreaHalfWid, xOuter, PITCH.goalAreaHalfWid, 0.3, 10]
        );
        const spotX = side * (HL - PITCH.penaltySpot);
        V16_MARK_SPOTS.push([spotX, 0, 8, 0.32]);
        const arcTheta = Math.acos(Math.max(-1, Math.min(1, (PITCH.boxDepth - PITCH.penaltySpot) / PITCH.arcRad)));
        if (side > 0) V16_MARK_ARCS.push([spotX, 0, PITCH.arcRad, Math.PI - arcTheta, Math.PI + arcTheta, 0.3, 24]);
        else V16_MARK_ARCS.push([spotX, 0, PITCH.arcRad, -arcTheta, arcTheta, 0.3, 24]);
      }
      const ca = PITCH.cornerArc;
      V16_MARK_ARCS.push(
        [-HL, -HW, ca, 0, Math.PI / 2, 0.3, 8], [HL, -HW, ca, Math.PI / 2, Math.PI, 0.3, 8],
        [HL, HW, ca, Math.PI, Math.PI * 1.5, 0.3, 8], [-HL, HW, ca, Math.PI * 1.5, Math.PI * 2, 0.3, 8]
      );
    })();
    // scenery grouped by colour (2 colours) so it draws as 2 paths
    const V16_SCENERY = { light: [], dark: [] };
    for (const sc of SCENERY) { (sc.color === 'rgba(134,239,172,0.16)' ? V16_SCENERY.light : V16_SCENERY.dark).push(sc); }
    // stands: fan colour groups per block (static)
    const V16_STAND_FANS = STAND.map(function (b) {
      const groups = [];
      for (let fi = 0; fi < b.fans.length; fi++) {
        const col = b.fans[fi][3];
        let g = null;
        for (let gi = 0; gi < groups.length; gi++) if (groups[gi].color === col) { g = groups[gi]; break; }
        if (!g) { g = { color: col, idx: [] }; groups.push(g); }
        g.idx.push(fi);
      }
      return groups;
    });
    // ad boards (static quads)
    const V16_ADS = { panels: [], byColor: [[], [], []], colors: [['#0e7490', '#22d3ee'], ['#9f1239', '#fb7185'], ['#1e293b', '#94a3b8']] };
    (function () {
      const margin = 150, h = 32;
      const addRun = function (x0, y0, x1, y1) {
        const len = Math.hypot(x1 - x0, y1 - y0);
        const n = Math.max(1, Math.round(len / 320));
        for (let i = 0; i < n; i++) {
          const ax = x0 + (x1 - x0) * i / n, ay = y0 + (y1 - y0) * i / n;
          const bx = x0 + (x1 - x0) * (i + 1) / n, by = y0 + (y1 - y0) * (i + 1) / n;
          const rec = {
            ix: V16_ADS.panels.length,
            ax: ax, ay: ay, bx: bx, by: by, ci: i % 3,
            g: []
          };
          for (let gi = 0; gi < 3; gi++) {
            const t0 = 0.16 + gi * 0.24, t1 = t0 + 0.15;
            rec.g.push([ax + (bx - ax) * t0, ay + (by - ay) * t0, ax + (bx - ax) * t1, ay + (by - ay) * t1]);
          }
          V16_ADS.panels.push(rec);
          V16_ADS.byColor[rec.ci].push(rec);
        }
      };
      const xL = -(PITCH.halfLen + margin), xR = PITCH.halfLen + margin;
      const yT = -(PITCH.halfWid + margin), yB = PITCH.halfWid + margin;
      addRun(-xR, yT, xR, yT);
      addRun(-xR, yB, xR, yB);
      addRun(xL, -yB, xL, yB);
      addRun(xR, -yB, xR, yB);
    })();

    // cached gradients (created once, independent of camera)
    let _bgGrad = null, _bgGradH = 0;
    const _floodGrad = (function () {
      const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 420);
      g.addColorStop(0, 'rgba(255,250,225,0.72)'); g.addColorStop(0.2, 'rgba(200,220,255,0.22)'); g.addColorStop(1, 'rgba(200,220,255,0)');
      return g;
    })();
    const _poolGrad = (function () {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 920);
      g.addColorStop(0, 'rgba(190,220,200,0.08)'); g.addColorStop(1, 'rgba(190,220,200,0)');
      return g;
    })();

    // reusable stand sort buffer (no per-frame allocation)
    const _standVis = [];
    const _standSlots = [];
    const _standCmp = function (a, b) { return b.d - a.d; };

    function drawStadiumV16() {
      const W = _PJ.W, H = _PJ.H;
      const cheer = gameState.phase === 'goal_celebration';
      const t = cheer ? performance.now() / 1000 : 0;
      const crowdDetail = gfxProfile().crowdDetail;
      let visN = 0;
      for (let i = 0; i < STAND.length; i++) {
        const b = STAND[i];
        const c = pjOut(_pa, b.cx, b.cy, b.cz);
        if (c.d < 100) continue;
        if (c.x < -260 || c.x > W + 260 || c.y < -300 || c.y > H + 260) continue;
        let slot = _standSlots[visN];
        if (!slot) slot = _standSlots[visN] = { i: 0, d: 0 };
        slot.i = i; slot.d = c.d;
        _standVis[visN++] = slot;
      }
      _standVis.length = visN;
      if (visN > 1) _standVis.sort(_standCmp);
      for (let vi = 0; vi < _standVis.length; vi++) {
        const bi = _standVis[vi].i;
        const b = STAND[bi];
        const pts = b.pts;
        const q0 = pjOut(_pa, pts[0][0], pts[0][1], pts[0][2]);
        const q1 = pjOut(_pb, pts[1][0], pts[1][1], pts[1][2]);
        const q2 = pjOut(_pc, pts[2][0], pts[2][1], pts[2][2]);
        const q3 = pjOut(_pd, pts[3][0], pts[3][1], pts[3][2]);
        const q4 = pjOut(_pe, pts[4][0], pts[4][1], pts[4][2]);
        const q5 = pjOut(_pf, pts[5][0], pts[5][1], pts[5][2]);
        fastQuad(q3, q2, q4, q5, b.row % 2 ? '#1b2334' : '#222b3f');
        fastQuad(q0, q1, q2, q3, '#0d1422');
        // crowd: skip the whole block when its screen bounds are off-screen
        let minX = q0.x < q1.x ? q0.x : q1.x; if (q2.x < minX) minX = q2.x; if (q3.x < minX) minX = q3.x; if (q4.x < minX) minX = q4.x; if (q5.x < minX) minX = q5.x;
        let maxX = q0.x > q1.x ? q0.x : q1.x; if (q2.x > maxX) maxX = q2.x; if (q3.x > maxX) maxX = q3.x; if (q4.x > maxX) maxX = q4.x; if (q5.x > maxX) maxX = q5.x;
        let minY = q0.y < q1.y ? q0.y : q1.y; if (q2.y < minY) minY = q2.y; if (q3.y < minY) minY = q3.y; if (q4.y < minY) minY = q4.y; if (q5.y < minY) minY = q5.y;
        let maxY = q0.y > q1.y ? q0.y : q1.y; if (q2.y > maxY) maxY = q2.y; if (q3.y > maxY) maxY = q3.y; if (q4.y > maxY) maxY = q4.y; if (q5.y > maxY) maxY = q5.y;
        if (!(maxX < -80 || minX > W + 80 || maxY < -50 || minY > H + 80)) {
          const fans = b.fans;
          // project fans once into scratch arrays
          let nf = 0;
          const fx = _fanX, fy = _fanY, fd = _fanD, fi = _fanOK;
          for (let f = 0; f < fans.length; f++) {
            if (crowdDetail < 1 && (f & 1)) { fi[f] = 0; continue; }
            const fan = fans[f];
            const zz = fan[2] + (cheer ? Math.abs(Math.sin(t * 8 + fan[4])) * 7 : 0);
            const v = pjOut(_pg, fan[0], fan[1], zz);
            if (v.d < 90 || v.x < -30 || v.x > W + 30 || v.y < -30 || v.y > H + 30) { fi[f] = 0; continue; }
            const dd = 15 * v.s;
            fx[f] = v.x; fy[f] = v.y; fd[f] = dd; fi[f] = 1; nf++;
          }
          if (nf) {
            const groups = V16_STAND_FANS[bi];
            for (let gi = 0; gi < groups.length; gi++) {
              const grp = groups[gi];
              ctx.beginPath();
              let any = false;
              for (let k = 0; k < grp.idx.length; k++) {
                const f = grp.idx[k]; if (!fi[f]) continue;
                const dd = fd[f];
                ctx.rect(fx[f] - dd * 0.5, fy[f] - dd, dd, dd * 1.15); any = true;
              }
              if (any) { ctx.fillStyle = grp.color; ctx.fill(); }
            }
            ctx.beginPath();
            let anyH = false;
            for (let f = 0; f < fans.length; f++) {
              if (!fi[f]) continue;
              const dd = fd[f];
              ctx.rect(fx[f] - dd * 0.28, fy[f] - dd * 1.55, dd * 0.56, dd * 0.56); anyH = true;
            }
            if (anyH) { ctx.fillStyle = '#c99a75'; ctx.fill(); }
            if (crowdDetail >= 1) {
              ctx.beginPath();
              let anyS = false;
              for (let f = 0; f < fans.length; f++) {
                if (!fi[f]) continue;
                const dd = fd[f];
                ctx.rect(fx[f] - dd * 0.5, fy[f] - dd * 0.15, dd, dd * 0.3); anyS = true;
              }
              if (anyS) { ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fill(); }
            }
          }
        }
        if (b.top) {
          const a = pjOut(_pg, pts[4][0], pts[4][1], pts[4][2] + 28);
          const c = pjOut(_ph, pts[5][0], pts[5][1], pts[5][2] + 28);
          fastQuad(q5, q4, a, c, '#080d18', '#2b3a52', 1);
          const c0 = pjOut(_pg, pts[5][0], pts[5][1], pts[5][2] + 6);
          const a0 = pjOut(_ph, pts[4][0], pts[4][1], pts[4][2] + 6);
          const a1 = pjOut(_pi, pts[4][0], pts[4][1], pts[4][2] + 12);
          const c1 = pjOut(_pj2, pts[5][0], pts[5][1], pts[5][2] + 12);
          fastQuad(c0, a0, a1, c1, 'rgba(56,189,248,0.35)');
        }
      }
      _standVis.length = 0;
    }
    const _fanX = new Float32Array(8), _fanY = new Float32Array(8), _fanD = new Float32Array(8), _fanOK = new Uint8Array(8);

    function drawFloodlightsV16() {
      for (let f = 0; f < V16_FLOODS.length; f++) {
        const fl = V16_FLOODS[f];
        const base = pjOut(_pa, fl.x, fl.y, 0);
        if (!base.v || base.d < 160) continue;
        const top = pjOut(_pb, fl.x, fl.y, fl.H);
        if (!top.v) continue;   // V18: never draw a floodlight pole to a point behind / too close to the camera
        const k = top.s;
        ctx.strokeStyle = '#475569'; ctx.lineWidth = Math.max(2, 13 * k);
        ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(top.x, top.y); ctx.stroke();
        ctx.strokeStyle = 'rgba(148,163,184,0.55)'; ctx.lineWidth = Math.max(1, 5 * k);
        ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(top.x, top.y); ctx.stroke();
        const steps = 5;
        for (let i = 0; i < steps; i++) {
          const a = pjOut(_pc, fl.x, fl.y, fl.H * (i + 0.08) / steps), b = pjOut(_pd, fl.x, fl.y, fl.H * (i + 0.92) / steps);
          const dx = (i % 2 ? 1 : -1) * 8 * k, dy = 6 * k;
          ctx.strokeStyle = 'rgba(71,85,105,0.55)'; ctx.lineWidth = Math.max(1, 2 * k);
          ctx.beginPath(); ctx.moveTo(a.x - dx, a.y + dy); ctx.lineTo(b.x + dx, b.y - dy); ctx.moveTo(a.x + dx, a.y + dy); ctx.lineTo(b.x - dx, b.y - dy); ctx.stroke();
        }
        const hw = 82 * k, hh = 34 * k;
        ctx.fillStyle = '#0f172a'; ctx.fillRect(top.x - hw, top.y - hh, hw * 2, hh * 2);
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = Math.max(1, 3 * k); ctx.strokeRect(top.x - hw, top.y - hh, hw * 2, hh * 2);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.translate(top.x, top.y); ctx.scale(k, k);
        ctx.fillStyle = _floodGrad; ctx.fillRect(-420, -420, 840, 840);
        ctx.fillStyle = '#fffbea';
        ctx.beginPath();
        for (let i = 0; i < 12; i++) {
          const lx = -66 + (i % 6) * 23, ly = -18 + (i > 5 ? 1 : 0) * 20;
          ctx.rect(lx, ly, 15, 11);
        }
        ctx.fill();
        ctx.restore();
      }
    }

    function drawLightPoolsV16() {
      const HL = PITCH.halfLen, HW = PITCH.halfWid;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const wx = (i === 0 || i === 1 ? -1 : 1) * HL * 0.5;
        const wy = (i === 0 || i === 2) ? -HW * 0.5 : HW * 0.5;
        const c = pjOut(_pa, wx, wy, 0);
        if (!c.v || c.d < 90) continue;   // V18: skip light pools whose centre is too close to the camera
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.scale(c.s, 0.5 * c.s);
        ctx.fillStyle = _poolGrad;
        ctx.beginPath(); ctx.arc(0, 0, 920, 0, 7); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    function drawTrackV16() {
      const m = 205;
      const HL = PITCH.halfLen, HW = PITCH.halfWid;
      // track deck (V15: single fill colour subdivided 20x12; batched into one path, same cells)
      ctx.beginPath();
      subQuadPath(-HL - m, HL + m, -HW - m, HW + m, -3, 20, 12);
      ctx.fillStyle = '#19243a'; ctx.fill();
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.26)'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let oi = 0; oi < V16_TRACK_OFFS.length; oi++) {
        const off = V16_TRACK_OFFS[oi];
        const L = HL + off, Wd = HW + off;
        strokeLinePath(-L, -Wd, L, -Wd, -2, 28);
        strokeLinePath(-L, Wd, L, Wd, -2, 28);
        strokeLinePath(-L, -Wd, -L, Wd, -2, 18);
        strokeLinePath(L, -Wd, L, Wd, -2, 18);
      }
      ctx.stroke();
      ctx.restore();
    }

    function drawAdBoardsV16() {
      const W = _PJ.W;
      const ads = V16_ADS;
      const panels = ads.panels;
      // pass 1: panel faces, batched per colour; also sets rec._vis for the next passes
      const vis = _adVis;
      for (let ci = 0; ci < 3; ci++) {
        const list = ads.byColor[ci];
        const col = ads.colors[ci];
        let any = false;
        ctx.beginPath();
        for (let i = 0; i < list.length; i++) {
          const rec = list[i];
          const p0 = pjOut(_pa, rec.ax, rec.ay, 0), p1 = pjOut(_pb, rec.bx, rec.by, 0), p2 = pjOut(_pc, rec.bx, rec.by, 32), p3 = pjOut(_pd, rec.ax, rec.ay, 32);
          if (!p0.v || !p1.v || !p2.v || !p3.v || Math.max(p0.x, p1.x) < -80 || Math.min(p0.x, p1.x) > W + 80) { vis[rec.ix] = 0; continue; }
          vis[rec.ix] = 1;
          ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.closePath();
          any = true;
        }
        if (any) {
          ctx.fillStyle = col[0]; ctx.fill();
          ctx.strokeStyle = col[1]; ctx.lineWidth = 1.5; ctx.stroke();
        }
      }
      // pass 2: board tops
      ctx.beginPath();
      let anyT = false;
      for (let i = 0; i < panels.length; i++) {
        if (!vis[i]) continue;
        const rec = panels[i];
        const p3 = pjOut(_pa, rec.ax, rec.ay, 32), p2 = pjOut(_pb, rec.bx, rec.by, 32), p1t = pjOut(_pc, rec.bx, rec.by, 36), p0t = pjOut(_pd, rec.ax, rec.ay, 36);
        quadPath(p3, p2, p1t, p0t); anyT = true;
      }
      if (anyT) { ctx.fillStyle = '#0b1220'; ctx.fill(); }
      // pass 3: LED glyph rectangles
      ctx.beginPath();
      let anyG = false;
      for (let i = 0; i < panels.length; i++) {
        if (!vis[i]) continue;
        const rec = panels[i];
        for (let gi = 0; gi < 3; gi++) {
          const g = rec.g[gi];
          const g0 = pjOut(_pa, g[0], g[1], 11), g1 = pjOut(_pb, g[2], g[3], 11), g2 = pjOut(_pc, g[2], g[3], 21), g3 = pjOut(_pd, g[0], g[1], 21);
          quadPath(g0, g1, g2, g3);
        }
        anyG = true;
      }
      if (anyG) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill(); }
    }
    const _adVis = new Uint8Array(512);

    // precomputed goal frame line lists (per side)
    function buildGoalFrameData(sideSign) {
      const xGoal = sideSign * PITCH.halfLen;
      const xBack = sideSign * (PITCH.halfLen + PITCH.goalDepth);
      const yTop = -PITCH.goalHalfWid, yBot = PITCH.goalHalfWid, zH = PITCH.goalHeight;
      const net = [], back = [], posts = [];
      for (let i = 1; i < 12; i++) { const y = yTop + (yBot - yTop) * i / 12; net.push(xBack, y, 0, xBack, y, zH); }
      for (let j = 1; j < 5; j++) { const z = zH * j / 5; net.push(xBack, yTop, z, xBack, yBot, z); }
      for (const yy of [yTop, yBot]) {
        for (let i = 1; i <= 4; i++) { const xx = xGoal + (xBack - xGoal) * i / 5; net.push(xx, yy, 0, xx, yy, zH); }
        for (let j = 1; j < 5; j++) { const z = zH * j / 5; net.push(xGoal, yy, z, xBack, yy, z); }
      }
      for (let i = 1; i <= 4; i++) { const xx = xGoal + (xBack - xGoal) * i / 5; net.push(xx, yTop, zH, xx, yBot, zH); }
      back.push(xBack, yTop, 0, xBack, yTop, zH, xBack, yBot, 0, xBack, yBot, zH, xBack, yTop, zH, xBack, yBot, zH, xGoal, yTop, 0, xBack, yTop, 0, xGoal, yBot, 0, xBack, yBot, 0);
      posts.push(xGoal, yTop, 0, xGoal, yTop, zH, xGoal, yBot, 0, xGoal, yBot, zH, xGoal, yTop, zH, xGoal, yBot, zH);
      return { net: new Float32Array(net), back: new Float32Array(back), posts: new Float32Array(posts) };
    }
    const V16_GOAL_FRAMES = { '1': buildGoalFrameData(1), '-1': buildGoalFrameData(-1) };

    function drawGoalFrameV16(sideSign) {
      const xGoal = sideSign * PITCH.halfLen;
      const xBack = sideSign * (PITCH.halfLen + PITCH.goalDepth);
      const yTop = -PITCH.goalHalfWid, yBot = PITCH.goalHalfWid, zH = PITCH.goalHeight;

      // netting faces (same three quads as V15)
      fastQuad(pjOut(_pa, xGoal, yTop, zH), pjOut(_pb, xGoal, yBot, zH), pjOut(_pc, xBack, yBot, zH), pjOut(_pd, xBack, yTop, zH), 'rgba(226, 232, 240, 0.12)', 'rgba(248, 250, 252, 0.32)', 1.2);
      fastQuad(pjOut(_pa, xGoal, yTop, zH), pjOut(_pb, xBack, yTop, zH), pjOut(_pc, xBack, yTop, 0), pjOut(_pd, xGoal, yTop, 0), 'rgba(226, 232, 240, 0.10)', 'rgba(248, 250, 252, 0.32)', 1.2);
      fastQuad(pjOut(_pa, xGoal, yBot, zH), pjOut(_pb, xBack, yBot, zH), pjOut(_pc, xBack, yBot, 0), pjOut(_pd, xGoal, yBot, 0), 'rgba(226, 232, 240, 0.10)', 'rgba(248, 250, 252, 0.32)', 1.2);

      const gf = V16_GOAL_FRAMES[sideSign > 0 ? '1' : '-1'];
      // net mesh
      ctx.save();
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.20)'; ctx.lineWidth = 1;
      ctx.beginPath();
      const net = gf.net;
      for (let i = 0; i < net.length; i += 6) worldLinePath(net[i], net[i + 1], net[i + 2], net[i + 3], net[i + 4], net[i + 5]);
      ctx.stroke();
      // back frame
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.75)'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < gf.back.length; i += 6) worldLinePath(gf.back[i], gf.back[i + 1], gf.back[i + 2], gf.back[i + 3], gf.back[i + 4], gf.back[i + 5]);
      ctx.stroke();
      // posts & crossbar
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4.2;
      ctx.beginPath();
      for (let i = 0; i < gf.posts.length; i += 6) worldLinePath(gf.posts[i], gf.posts[i + 1], gf.posts[i + 2], gf.posts[i + 3], gf.posts[i + 4], gf.posts[i + 5]);
      ctx.stroke();
      ctx.restore();
    }

    function drawArena() {
      const W = _PJ.W, H = _PJ.H;
      const HL = PITCH.halfLen, HW = PITCH.halfWid;
      // Deep atmospheric backdrop (gradient cached per height)
      if (!_bgGrad || _bgGradH !== H) {
        _bgGrad = ctx.createLinearGradient(0, 0, 0, H);
        _bgGrad.addColorStop(0, '#050914');
        _bgGrad.addColorStop(0.55, '#0b1426');
        _bgGrad.addColorStop(1, '#070c17');
        _bgGradH = H;
      }
      ctx.fillStyle = _bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Outer stadium deck (V15: 20x14 cells, fill '#0c1322' + stroke '#182235' lw 1.5; batched path, same cells)
      ctx.beginPath();
      subQuadPath(-HL - 560, HL + 560, -HW - 560, HW + 560, -6, 20, 14);
      ctx.fillStyle = '#0c1322'; ctx.fill();
      ctx.strokeStyle = '#182235'; ctx.lineWidth = 1.5; ctx.stroke();

      drawTrackV16();
      drawStadiumV16();
      drawFloodlightsV16();

      // Turf pitch base (V15: 16x12 cells; batched path, same cells)
      ctx.beginPath();
      subQuadPath(-HL, HL, -HW, HW, 0, 16, 12);
      ctx.fillStyle = '#14532d'; ctx.fill();

      // Mowed turf stripes along X (V15: 2x12 cells per stripe; batched into one path)
      const stripeCount = 12;
      const stripeW = (HL * 2) / stripeCount;
      ctx.beginPath();
      let anyStripe = false;
      for (let i = 0; i < stripeCount; i++) {
        if (i % 2 === 0) continue;
        const x0 = -HL + i * stripeW;
        subQuadPath(x0, x0 + stripeW, -HW, HW, 0.15, 2, 12);
        anyStripe = true;
      }
      if (anyStripe) { ctx.fillStyle = 'rgba(22, 101, 52, 0.42)'; ctx.fill(); }

      // Scenery tufts: batched per colour (2 fills instead of ~1500 fillRects)
      for (const key in V16_SCENERY) {
        const list = V16_SCENERY[key];
        if (!list.length) continue;
        ctx.beginPath();
        let any = false;
        for (let i = 0; i < list.length; i++) {
          const c = list[i];
          const q = pjOut(_pa, c.x, c.y, c.z);
          if (!q.v || q.d < 60 || q.x < 0 || q.x > W || q.y < 0 || q.y > H) continue;
          const d = Math.max(1, c.size * q.s);
          ctx.rect(q.x, q.y, d, d * c.tall);
          any = true;
        }
        if (any) { ctx.fillStyle = list[0].color; ctx.fill(); }
      }

      drawLightPoolsV16();

      // Twin knee-slide marks on turf
      for (let i = 0; i < slideMarks.length; i++) {
        const mark = slideMarks[i];
        const mIso = pjOut(_pa, mark.x, mark.y, 0.35);
        if (!mIso.v) continue;
        const alpha = Math.max(0, Math.min(0.65, (mark.life / mark.maxLife) * 0.65));
        ctx.fillStyle = 'rgba(15, 23, 42, ' + alpha + ')';
        ctx.beginPath();
        ctx.ellipse(mIso.x, mIso.y, Math.max(2.5, 4.2 * mIso.s), Math.max(1.5, 2.2 * mIso.s), 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crisp pitch markings (all lines + arcs in one stroke path, spots in one fill path)
      ctx.save();
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.72)';
      ctx.lineWidth = 2.2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < V16_MARK_LINES.length; i++) {
        const l = V16_MARK_LINES[i];
        strokeLinePath(l[0], l[1], l[2], l[3], l[4], l[5]);
      }
      for (let i = 0; i < V16_MARK_ARCS.length; i++) {
        const a = V16_MARK_ARCS[i];
        arcPath(a[0], a[1], a[2], a[3], a[4], a[5], a[6]);
      }
      ctx.stroke();
      ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
      ctx.beginPath();
      for (let i = 0; i < V16_MARK_SPOTS.length; i++) {
        const sp = V16_MARK_SPOTS[i];
        const q = pjOut(_pa, sp[0], sp[1], sp[3]);
        if (!q.v) continue;
        ctx.ellipse(q.x, q.y, Math.max(1.4, sp[2] * q.s), Math.max(1, sp[2] * q.s * 0.5), 0, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.restore();

      // LED advertising boards around the pitch and the far goal
      drawAdBoardsV16();
      drawGoalFrameV16(1);
    }

    function drawPlayer(p) {
      const meta = getMotionMeta(p);
      const speed = Math.hypot(p.vx, p.vy);
      const runRatio = Math.min(1, speed / 260);
      // Smooth sinusoidal easing so limb swings decelerate naturally at full extension
      const rawStride = Math.sin(p.animPhase);
      const stride = rawStride * (0.76 + 0.24 * Math.cos(p.animPhase));

      const crew = p.role === 'ref'
        ? REF_COLOR
        : (p.team === 'home'
          ? CREW_COLORS[gameState.homeColorIdx]
          : CREW_COLORS[gameState.awayColorIdx]);

      const jerseyMain = p.role === 'ref'
        ? REF_COLOR.primary
        : (p.role === 'gk' ? (/facc15|fb923c/.test(crew.primary) ? '#e2e8f0' : '#fbbf24') : crew.primary);
      const jerseyShade = p.role === 'gk' ? '#92400e' : crew.secondary;
      const trimColor = crew.trim;

      // Varied natural athletic skin tones per player with 3D capsule highlight/mid/shadow shading
      const pIdx = Math.max(0, players.indexOf(p));
      const skinPalettes = [
        { light: '#fde2c4', mid: '#e0ac7e', shadow: '#8c5832' },
        { light: '#f1c29b', mid: '#c68b59', shadow: '#754624' },
        { light: '#d69e6e', mid: '#9e673c', shadow: '#573318' },
        { light: '#a97142', mid: '#6f4523', shadow: '#3b210e' },
        { light: '#f7d3b2', mid: '#d49a6a', shadow: '#7d4e29' },
        { light: '#8d5524', mid: '#593312', shadow: '#2b1606' }
      ];
      const skin = skinPalettes[pIdx % skinPalettes.length];
      const limbLight = skin.light;
      const limbMid = skin.mid;
      const limbShadow = skin.shadow;

      const fx = Math.hypot(p.facingX, p.facingY) > 0.05 ? p.facingX : (p.team === 'home' ? 1 : -1);
      const fy = Math.hypot(p.facingX, p.facingY) > 0.05 ? p.facingY : 0;
      const rx = -fy;
      const ry = fx;

      const S = 1.28;
      const toWorldPt = (rOff, fOff, zOff) => {
        const q = worldToIso(p.x + (rx * rOff + fx * fOff) * S, p.y + (ry * rOff + fy * fOff) * S, zOff * S);
        q.scaleFactor *= S;
        return q;
      };

      // Helper to draw a 3D-shaded capsule segment between two projected points
      const drawCapsuleSegment = (ptA, ptB, radA, radB, highlightColor, midColor, shadowColor) => {
        if (!ptA.visible || !ptB.visible) return;
        const dx = ptB.x - ptA.x;
        const dy = ptB.y - ptA.y;
        const len = Math.hypot(dx, dy);
        if (len < 0.25) {
          const r = Math.max(1.5, (radA + radB) * 0.5);
          const g = ctx.createRadialGradient(ptA.x - r * 0.35, ptA.y - r * 0.35, r * 0.1, ptA.x, ptA.y, r);
          g.addColorStop(0, highlightColor);
          g.addColorStop(0.55, midColor);
          g.addColorStop(1, shadowColor);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(ptA.x, ptA.y, r, 0, Math.PI * 2);
          ctx.fill();
          return;
        }

        const nx = -dy / len;
        const ny = dx / len;
        const r1 = Math.max(1.4, radA);
        const r2 = Math.max(1.4, radB);

        const grad = ctx.createLinearGradient(
          ptA.x - nx * r1,
          ptA.y - ny * r1,
          ptA.x + nx * r1,
          ptA.y + ny * r1
        );
        grad.addColorStop(0, shadowColor);
        grad.addColorStop(0.35, midColor);
        grad.addColorStop(0.68, highlightColor);
        grad.addColorStop(1, shadowColor);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(ptA.x - nx * r1, ptA.y - ny * r1);
        ctx.lineTo(ptB.x - nx * r2, ptB.y - ny * r2);
        ctx.arc(ptB.x, ptB.y, r2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
        ctx.lineTo(ptA.x + nx * r1, ptA.y + ny * r1);
        ctx.arc(ptA.x, ptA.y, r1, Math.atan2(-ny, -nx), Math.atan2(ny, nx), false);
        ctx.closePath();
        ctx.fill();
      };

      // Helper to draw a spherical 3D joint
      const drawSphereJoint = (pt, radius, highlightColor, midColor, shadowColor) => {
        if (!pt.visible) return;
        const r = Math.max(1.8, radius);
        const g = ctx.createRadialGradient(
          pt.x - r * 0.36,
          pt.y - r * 0.36,
          r * 0.12,
          pt.x,
          pt.y,
          r
        );
        g.addColorStop(0, highlightColor);
        g.addColorStop(0.52, midColor);
        g.addColorStop(1, shadowColor);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fill();
      };

      // 1. Ground Shadow & Glowing Active Ring
      const shIso = worldToIso(p.x, p.y, 0.4);
      if (shIso.visible) {
        const shRx = Math.max(7, 17 * shIso.scaleFactor);
        const shRy = Math.max(3.8, 9.2 * shIso.scaleFactor);
        const shGrad = ctx.createRadialGradient(shIso.x, shIso.y, shRx * 0.08, shIso.x, shIso.y, shRx);
        shGrad.addColorStop(0, 'rgba(2, 6, 23, 0.75)');
        shGrad.addColorStop(0.65, 'rgba(2, 6, 23, 0.32)');
        shGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
        ctx.fillStyle = shGrad;
        ctx.beginPath();
        ctx.ellipse(shIso.x, shIso.y, shRx, shRy, 0, 0, Math.PI * 2);
        ctx.fill();

        if (p === controlledPlayer) {
          const ringRx = Math.max(11.5, 22.5 * shIso.scaleFactor);
          const ringRy = Math.max(6.2, 12.5 * shIso.scaleFactor);
          const auraGrad = ctx.createRadialGradient(shIso.x, shIso.y, ringRx * 0.45, shIso.x, shIso.y, ringRx * 1.28);
          auraGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
          auraGrad.addColorStop(0.75, `${crew.primary}4d`);
          auraGrad.addColorStop(1, `${crew.primary}00`);
          ctx.fillStyle = auraGrad;
          ctx.beginPath();
          ctx.ellipse(shIso.x, shIso.y, ringRx * 1.28, ringRy * 1.28, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = crew.primary;
          ctx.lineWidth = Math.max(2, 2.7 * shIso.scaleFactor);
          ctx.beginPath();
          ctx.ellipse(shIso.x, shIso.y, ringRx, ringRy, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      const isKneeSliding = gameState.phase === 'goal_celebration'
        && p.id === gameState.scorerPlayerId
        && (1 - Math.min(1, gameState.celebrationTimer / 2.5)) < 0.72;
      const isSliding = p.slideTimer > 0;
      const isDiving = p.role === 'gk' && p.diveTimer > 0;
      const isKicking = (p.kickTimer || 0) > 0;
      const kickMax = p.kickMaxTimer || 0.32;
      const kickProgress = isKicking ? 1 - Math.max(0, Math.min(1, p.kickTimer / kickMax)) : 0;
      // Smooth ease-in-out curve for kicking extension and follow-through
      const easedKickArc = isKicking
        ? Math.sin(kickProgress * Math.PI) * (0.78 + 0.22 * Math.sin(kickProgress * Math.PI * 0.5))
        : 0;
      const curveSign = Math.max(-1, Math.min(1, (p.kickCurve || 0) / 140));

      const activeSkill = p.skillTimer > 0 ? p.skillType : null;
      const skillDuration = p.skillDur || 0.34;
      const skillProgress = activeSkill ? 1 - Math.max(0, Math.min(1, p.skillTimer / skillDuration)) : 0;

      // Agile defensive jockey crouch when near an opponent holding the ball
      const ballCarrier = ball.owner && ball.owner.team !== p.team && p.role === 'outfield' ? ball.owner : null;
      const distToCarrier = ballCarrier ? Math.hypot(ballCarrier.x - p.x, ballCarrier.y - p.y) : Infinity;
      const jockeyFactor = (!isSliding && !isKneeSliding && !isKicking && !activeSkill && ballCarrier && distToCarrier < 95)
        ? Math.max(0, Math.min(1, 1 - distToCarrier / 95))
        : 0;

      // Subtle off-ball upper-body and head tracking toward the ball
      let ballLookR = 0;
      let ballLookF = 0;
      if (ball.owner !== p && !isKneeSliding && !isSliding && !isDiving) {
        const toBallX = ball.x - p.x;
        const toBallY = ball.y - p.y;
        const bDist = Math.hypot(toBallX, toBallY);
        if (bDist > 6) {
          const bDirX = toBallX / bDist;
          const bDirY = toBallY / bDist;
          const relRight = bDirX * rx + bDirY * ry;
          const relFwd = bDirX * fx + bDirY * fy;
          const offBallWeight = Math.min(1, Math.max(0.25, 1 - runRatio * 0.65));
          ballLookR = relRight * 2.6 * offBallWeight;
          ballLookF = relFwd * 1.4 * offBallWeight;
        }
      }

      const leanRight = meta.turnInertia * 5.8;
      const brakeLean = meta.brakeAmount * 4.6;
      const hipBounce = Math.abs(stride) * 1.55 * runRatio;
      const sprintLeanForward = runRatio * (3.2 + brakeLean * 0.35);

      let hipCenter = {
        r: leanRight * 0.45 + ballLookR * 0.25,
        f: runRatio * 2.8 - brakeLean * 0.8 - jockeyFactor * 1.2,
        z: 24.0 - hipBounce - brakeLean * 0.3 - jockeyFactor * 3.4
      };
      let shoulderCenter = {
        r: leanRight * 1.05 + ballLookR * 0.65,
        f: runRatio * 5.6 + sprintLeanForward + brakeLean * 1.2 + ballLookF * 0.55 - jockeyFactor * 1.8,
        z: 46.0 - hipBounce * 0.85 - brakeLean * 0.45 - jockeyFactor * 2.6
      };
      let neckBase = {
        r: leanRight * 1.12 + ballLookR * 0.85,
        f: runRatio * 5.9 + sprintLeanForward + brakeLean * 1.3 + ballLookF * 0.75 - jockeyFactor * 1.4,
        z: 47.5 - hipBounce * 0.85 - brakeLean * 0.48 - jockeyFactor * 2.4
      };
      let headCenter = {
        r: leanRight * 1.26 + ballLookR * 1.25,
        f: runRatio * 6.6 + sprintLeanForward + brakeLean * 1.4 + ballLookF * 1.1 - jockeyFactor * 0.8,
        z: 55.5 - hipBounce * 0.8 - brakeLean * 0.52 - jockeyFactor * 2.1
      };

      // Hip-shoulder counter-rotation synced to running stride so upper body twists naturally opposite legs
      const counterTwist = -stride * (0.28 + runRatio * 0.68) * 3.9;
      let skillBodyTwist = counterTwist;
      let skillSideWhip = 0;
      let skillHopZ = 0;
      let skillArmTuck = 0;

      if (activeSkill === 'roulette') {
        // J skill: Smooth 360-degree body spin with tucked elbows and trailing foot drag
        const spinPhase = Math.sin(skillProgress * Math.PI);
        skillBodyTwist = Math.sin(skillProgress * Math.PI * 2) * 7.6;
        skillArmTuck = spinPhase * 5.6;
        hipCenter.z -= spinPhase * 2.1;
        shoulderCenter.z -= spinPhase * 1.5;
      } else if (activeSkill === 'feint_cut') {
        // L skill: Sharp side-to-side hip and shoulder drop (r sway) with wide stepover leg sweep
        const feintWave = Math.sin(skillProgress * Math.PI * 2);
        skillSideWhip = feintWave * 7.2;
        skillBodyTwist = counterTwist + feintWave * 5.8;
        hipCenter.z -= Math.abs(feintWave) * 3.0;
        shoulderCenter.z -= Math.abs(feintWave) * 2.4;
        hipCenter.r -= feintWave * 2.1;
        shoulderCenter.r += skillSideWhip;
        neckBase.r += skillSideWhip * 1.05;
        headCenter.r += skillSideWhip * 1.1;
      } else if (activeSkill === 'chop_drag') {
        // K skill: Quick plant-foot hop and sharp behind-the-leg heel cut
        const chopArc = Math.sin(skillProgress * Math.PI);
        const whipCurve = chopArc * Math.cos(skillProgress * Math.PI * 1.5);
        skillHopZ = chopArc * 3.4;
        skillSideWhip = whipCurve * 8.2;
        skillBodyTwist = counterTwist + whipCurve * 7.4;
        hipCenter.z += skillHopZ - chopArc * 1.2;
        shoulderCenter.z += skillHopZ - chopArc * 1.0;
        neckBase.z += skillHopZ - chopArc * 1.0;
        headCenter.z += skillHopZ - chopArc * 1.0;
        shoulderCenter.r += skillSideWhip * 1.2;
        hipCenter.r -= skillSideWhip * 0.6;
        neckBase.r += skillSideWhip * 1.15;
        headCenter.r += skillSideWhip * 1.2;
      } else if (activeSkill === 'rainbow_flick') {
        // I skill: Forward torso lean, athletic hop, and double-heel back-flick
        const hopArc = Math.sin(skillProgress * Math.PI);
        skillHopZ = hopArc * 7.2;
        const leanFwd = hopArc * 5.6;
        hipCenter.z += skillHopZ;
        shoulderCenter.z += skillHopZ;
        neckBase.z += skillHopZ;
        headCenter.z += skillHopZ;
        shoulderCenter.f += leanFwd;
        neckBase.f += leanFwd * 1.1;
        headCenter.f += leanFwd * 1.2;
      }

      if (isKicking) {
        const kickArc = easedKickArc;
        const finesseSideLean = curveSign * kickArc * 3.8;
        // Lean torso away from kicking leg for balance and counter-rotate shoulders (plus trivela/finesse side lean on curled shots)
        shoulderCenter.r -= kickArc * 4.5 + finesseSideLean;
        shoulderCenter.f -= kickArc * 2.5 - Math.abs(curveSign) * kickArc * 1.2;
        hipCenter.r += kickArc * 1.6 - finesseSideLean * 0.45;
        neckBase.r -= kickArc * 4.2 + finesseSideLean * 1.05;
        headCenter.r -= kickArc * 3.9 + finesseSideLean * 1.1;
      }

      if (isKneeSliding) {
        hipCenter = { r: 0, f: 2.0, z: 5.5 };
        shoulderCenter = { r: 0, f: 5.5, z: 24.5 };
        neckBase = { r: 0, f: 5.9, z: 26.0 };
        headCenter = { r: 0, f: 7.2, z: 33.2 };
      } else if (isSliding) {
        hipCenter = { r: 0, f: 1, z: 8 };
        shoulderCenter = { r: 0, f: -9, z: 21 };
        neckBase = { r: 0, f: -10, z: 23 };
        headCenter = { r: 0, f: -11, z: 30 };
      } else if (isDiving) {
        hipCenter = { r: p.diveDirY * 8, f: 1.5, z: 13 };
        shoulderCenter = { r: p.diveDirY * 22, f: 2.5, z: 17 };
        neckBase = { r: p.diveDirY * 23.5, f: 2.7, z: 18.2 };
        headCenter = { r: p.diveDirY * 28.5, f: 3.0, z: 20.8 };
      }

      const t = performance.now() / 1000;
      const party = gameState.phase === 'goal_celebration' && !isKneeSliding;
      const cheer = party && p.team === gameState.lastScorer;
      const upper = [shoulderCenter, neckBase, headCenter];
      if (runRatio < 0.12) for (const b of upper) b.z += Math.sin(t * 2.6 + players.indexOf(p)) * 0.8;
      if (cheer) for (const b of [hipCenter, ...upper]) b.z += Math.abs(Math.sin(t * 6 + players.indexOf(p))) * 3;
      if (party && !cheer) for (const b of [neckBase, headCenter]) { b.z -= 4; b.f += 3; }

      // Compute leg poses first so near/far limbs can be depth-sorted by projected screen Y
      const kickingSide = 1; // Right foot kicks/passes
      const legEntries = [-1, 1].map((sideSign) => {
        const isKickingLeg = isKicking && sideSign === kickingSide;
        const isPlantLeg = isKicking && sideSign !== kickingSide;

        const legPhase = sideSign > 0 ? stride : -stride;
        const easedLegPhase = legPhase * (0.8 + 0.2 * Math.abs(legPhase));
        let hipPitch = easedLegPhase * (0.64 + runRatio * 0.52) * (0.28 + runRatio * 0.72);
        let kneeFlex = (Math.max(0, -easedLegPhase) * (0.76 + runRatio * 0.68) + Math.max(0, easedLegPhase) * (0.26 + runRatio * 0.36) + 0.14 + jockeyFactor * 0.32) * (0.32 + runRatio * 0.68 + jockeyFactor * 0.35);
        let splayOut = sideSign * (5.2 + runRatio * 0.7 + jockeyFactor * 2.4);
        let legLateralOffset = 0;
        let legFwdOffset = 0;

        if (activeSkill === 'roulette') {
          // J: 360° spin with trailing foot drag
          const ang = skillProgress * Math.PI * 2 + (sideSign > 0 ? 0 : Math.PI * 0.5);
          legLateralOffset = Math.cos(ang) * 6.4;
          legFwdOffset = sideSign > 0 ? Math.sin(ang) * 6.5 - 3.6 : Math.sin(ang) * 5.2;
          hipPitch += sideSign > 0 ? -0.35 + Math.sin(ang) * 0.45 : Math.sin(ang) * 0.65;
          kneeFlex += sideSign > 0 ? 0.65 : Math.max(0, Math.cos(ang)) * 0.75;
        } else if (activeSkill === 'feint_cut') {
          // L: Wide stepover leg sweep across the ball
          const sweepPhase = Math.sin(skillProgress * Math.PI * 2);
          const sweepEnvelope = Math.sin(skillProgress * Math.PI);
          legLateralOffset = -sweepPhase * 7.8 * sweepEnvelope;
          legFwdOffset = sweepEnvelope * 6.4 * (sideSign > 0 ? 1 : -0.4);
          hipPitch += sweepEnvelope * (sideSign > 0 ? 0.78 : -0.35);
          kneeFlex += sweepEnvelope * (sideSign > 0 ? 0.92 : 0.45);
        } else if (activeSkill === 'chop_drag') {
          // K: Behind-the-leg heel cut
          const flickArc = Math.sin(skillProgress * Math.PI);
          if (sideSign > 0) {
            legLateralOffset = -flickArc * 7.6;
            legFwdOffset = -flickArc * 6.2;
            hipPitch = -0.82 * flickArc;
            kneeFlex = 1.42 * flickArc + 0.15;
          } else {
            legLateralOffset = flickArc * 3.8;
            legFwdOffset = flickArc * 2.2;
            hipPitch = 0.25 * flickArc;
            kneeFlex += 0.35 * flickArc;
          }
        } else if (activeSkill === 'rainbow_flick') {
          const flickLift = Math.sin(skillProgress * Math.PI);
          hipPitch = -0.78 * flickLift;
          kneeFlex = 1.68 * flickLift + 0.18;
          legFwdOffset = -5.2 * flickLift;
        }

        if (isKickingLeg) {
          if (kickProgress < 0.42) {
            const rawWindT = kickProgress / 0.42;
            const windT = rawWindT * rawWindT * (3 - 2 * rawWindT);
            hipPitch = -0.94 * windT;
            kneeFlex = 1.52 * windT + 0.16;
            legFwdOffset = -5.0 * windT;
            legLateralOffset += curveSign * 2.2 * windT;
          } else {
            const rawSwingT = (kickProgress - 0.42) / 0.58;
            const swingT = rawSwingT * rawSwingT * (3 - 2 * rawSwingT);
            hipPitch = -0.94 * (1 - swingT) + 1.36 * swingT;
            kneeFlex = 1.52 * (1 - swingT) + 0.14 * swingT;
            legFwdOffset = -5.0 * (1 - swingT) + 7.4 * swingT;
            legLateralOffset += curveSign * (2.2 * (1 - swingT) - 3.4 * swingT);
          }
        } else if (isPlantLeg) {
          hipPitch = 0.18;
          kneeFlex = 0.34;
          splayOut = sideSign * 6.2;
        }

        if (isKneeSliding) {
          hipPitch = 1.25;
          kneeFlex = 1.35;
        } else if (isSliding) {
          if (sideSign > 0) {
            // Lead tackling leg extended straight forward along the turf
            hipPitch = 1.48;
            kneeFlex = 0.06;
            legFwdOffset = 6.5;
          } else {
            // Back leg tucked underneath for balance
            hipPitch = -0.55;
            kneeFlex = 1.52;
            legFwdOffset = -4.2;
          }
        }

        const hipPt = toWorldPt(hipCenter.r + splayOut + legLateralOffset, hipCenter.f + legFwdOffset, hipCenter.z);
        const kneeF = hipCenter.f + legFwdOffset + Math.sin(hipPitch) * 12.0;
        const kneeZ = Math.max(2.0, hipCenter.z - Math.cos(hipPitch) * 12.0);
        const kneePt = toWorldPt(hipCenter.r + splayOut + legLateralOffset, kneeF, kneeZ);

        const ankleAngle = hipPitch - kneeFlex * 0.65 + legPhase * 0.18 * runRatio + (isKickingLeg && kickProgress >= 0.42 ? 0.32 : 0);
        const footF = kneeF + Math.sin(ankleAngle) * 12.0 + 2.4;
        const footZ = Math.max(1.6, kneeZ - Math.cos(ankleAngle) * 12.0);
        const anklePt = toWorldPt(hipCenter.r + splayOut + legLateralOffset, footF, footZ);
        const toePt = toWorldPt(hipCenter.r + splayOut + legLateralOffset, footF + 4.4, Math.max(1.2, footZ - 0.5));
        const shortsThighEndPt = toWorldPt(
          hipCenter.r + splayOut + legLateralOffset,
          hipCenter.f + legFwdOffset + (kneeF - (hipCenter.f + legFwdOffset)) * 0.45,
          hipCenter.z + (kneeZ - hipCenter.z) * 0.45
        );

        const sortY = (hipPt.y + kneePt.y + anklePt.y) / 3;
        return {
          sideSign,
          legPhase,
          hipPt,
          kneePt,
          anklePt,
          toePt,
          shortsThighEndPt,
          sortY
        };
      });

      // Render back legs (lower screen Y = farther from camera) before pelvis/torso
      const sortedLegs = [...legEntries].sort((a, b) => a.sortY - b.sortY);
      const renderLegGeometry = (leg) => {
        const { hipPt, kneePt, anklePt, toePt, shortsThighEndPt, legPhase } = leg;
        if (!hipPt.visible || !kneePt.visible || !anklePt.visible) return;

        drawCapsuleSegment(
          hipPt,
          kneePt,
          3.7 * hipPt.scaleFactor,
          2.7 * kneePt.scaleFactor,
          limbLight,
          limbMid,
          limbShadow
        );

        if (shortsThighEndPt.visible) {
          drawCapsuleSegment(
            hipPt,
            shortsThighEndPt,
            4.3 * hipPt.scaleFactor,
            3.8 * shortsThighEndPt.scaleFactor,
            '#334155',
            '#1e293b',
            '#090d16'
          );
        }

        drawSphereJoint(kneePt, 3.1 * kneePt.scaleFactor, limbLight, limbMid, limbShadow);

        drawCapsuleSegment(
          kneePt,
          anklePt,
          2.85 * kneePt.scaleFactor,
          2.15 * anklePt.scaleFactor,
          limbLight,
          limbMid,
          limbShadow
        );

        const sockTopPt = worldToIso(
          (kneePt.x + anklePt.x) * 0.5,
          (kneePt.y + anklePt.y) * 0.5,
          0
        );
        const sockStart = {
          x: kneePt.x + (anklePt.x - kneePt.x) * 0.45,
          y: kneePt.y + (anklePt.y - kneePt.y) * 0.45,
          scaleFactor: (kneePt.scaleFactor + anklePt.scaleFactor) * 0.5,
          visible: kneePt.visible && anklePt.visible
        };
        if (sockStart.visible && sockTopPt.x !== undefined) {
          drawCapsuleSegment(
            sockStart,
            anklePt,
            2.95 * sockStart.scaleFactor,
            2.75 * anklePt.scaleFactor,
            '#ffffff',
            '#e2e8f0',
            '#94a3b8'
          );
        }

        if (toePt.visible) {
          drawCapsuleSegment(
            anklePt,
            toePt,
            2.5 * anklePt.scaleFactor,
            1.8 * toePt.scaleFactor,
            '#475569',
            '#1e293b',
            '#020617'
          );
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = Math.max(1.5, 2.2 * anklePt.scaleFactor);
          ctx.beginPath();
          ctx.moveTo(anklePt.x, anklePt.y + 1.4 * anklePt.scaleFactor);
          ctx.lineTo(toePt.x, toePt.y + 1.4 * toePt.scaleFactor);
          ctx.stroke();
        }
        void legPhase;
      };

      for (const leg of sortedLegs) {
        renderLegGeometry(leg);
      }

      // 3. Thick 3D Vertical Capsule Torso & Pelvis/Shorts (no flat 2D quads)
      const torsoBasePt = toWorldPt(
        hipCenter.r * 0.65 + shoulderCenter.r * 0.35,
        hipCenter.f * 0.65 + shoulderCenter.f * 0.35,
        hipCenter.z + 4
      );
      const torsoTopPt = toWorldPt(
        shoulderCenter.r,
        shoulderCenter.f,
        shoulderCenter.z
      );
      if (torsoBasePt.visible && torsoTopPt.visible) {
        drawCapsuleSegment(
          torsoBasePt,
          torsoTopPt,
          4.6 * torsoBasePt.scaleFactor,
          6 * torsoTopPt.scaleFactor,
          jerseyMain,
          jerseyMain,
          jerseyShade
        );

        const q = [[-7.6, shoulderCenter, -0.5], [-3, shoulderCenter, 1.8], [3, shoulderCenter, 1.8], [7.6, shoulderCenter, -0.5], [4.8, hipCenter, 3], [-4.8, hipCenter, 3]]
          .map(([w, c, dz]) => toWorldPt(c.r + w, c.f, c.z + dz));
        const g = ctx.createLinearGradient(q[0].x, q[0].y, q[3].x, q[3].y);
        g.addColorStop(0, jerseyShade); g.addColorStop(0.45, jerseyMain); g.addColorStop(1, jerseyShade);
        ctx.fillStyle = g; ctx.beginPath();
        q.forEach((v, i) => i ? ctx.lineTo(v.x, v.y) : ctx.moveTo(v.x, v.y));
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = trimColor;
        ctx.lineWidth = Math.max(1.6, 2.2 * torsoTopPt.scaleFactor);
        ctx.beginPath();
        ctx.arc(torsoTopPt.x, torsoTopPt.y, Math.max(3, 5.2 * torsoTopPt.scaleFactor), 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();

        const cx = (torsoBasePt.x + torsoTopPt.x) * 0.5;
        const cy = (torsoBasePt.y + torsoTopPt.y) * 0.5;
        ctx.fillStyle = trimColor;
        ctx.font = `900 ${Math.max(8, Math.round(9.5 * torsoTopPt.scaleFactor))}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(p.number), cx, cy);
      }

      const pelvisTopPt = toWorldPt(hipCenter.r, hipCenter.f, hipCenter.z + 4);
      const pelvisBotPt = toWorldPt(hipCenter.r, hipCenter.f, hipCenter.z - 6);
      if (pelvisTopPt.visible && pelvisBotPt.visible) {
        drawCapsuleSegment(
          pelvisTopPt,
          pelvisBotPt,
          5.2 * pelvisTopPt.scaleFactor,
          4.6 * pelvisBotPt.scaleFactor,
          '#334155',
          '#1e293b',
          '#090d16'
        );

        ctx.strokeStyle = trimColor;
        ctx.lineWidth = Math.max(1.4, 2.0 * pelvisBotPt.scaleFactor);
        ctx.beginPath();
        ctx.moveTo(pelvisBotPt.x - 6.5 * pelvisBotPt.scaleFactor, pelvisBotPt.y);
        ctx.lineTo(pelvisBotPt.x + 6.5 * pelvisBotPt.scaleFactor, pelvisBotPt.y);
        ctx.stroke();
      }

      // 4. Depth-Sorted Articulated Capsule Arms with Bent Elbows & Spherical Joints
      const balanceSpread = (ball.owner === p ? 2.8 : 1.4) + (p.role === 'gk' ? 2.2 : 0) + (isSliding ? 4.2 : 0) + jockeyFactor * 2.4;
      const armEntries = [-1, 1].map((sideSign) => {
        const rawArmSwing = (sideSign > 0 ? -stride : stride);
        const armSwing = rawArmSwing * (0.8 + 0.2 * Math.abs(rawArmSwing)) * (0.62 + runRatio * 0.56) * (0.35 + runRatio * 0.65);
        let elbowDriveF = armSwing * (6.2 + runRatio * 3.0);
        let armSpreadR = sideSign * (10.2 + balanceSpread * 0.35 - skillArmTuck * 0.65);
        let elbowOutR = sideSign * (12.4 + balanceSpread * 0.85 - skillArmTuck * 1.1);
        let wristFwdOffset = 5.4 + runRatio * 2.6 - armSwing * 4.2;
        let wristLiftZ = 2.8 + runRatio * 1.8 + Math.abs(armSwing) * 1.5;

        if (isSliding) {
          armSpreadR = sideSign * 14.5;
          elbowOutR = sideSign * 16.5;
          elbowDriveF = sideSign * 2.4;
          wristFwdOffset = 4.2;
          wristLiftZ = 3.2;
        }

        if (isKicking) {
          const kickArc = easedKickArc;
          armSpreadR += sideSign < 0 ? -kickArc * 5.0 : kickArc * 3.4;
          elbowOutR += sideSign < 0 ? -kickArc * 5.8 : kickArc * 3.6;
          elbowDriveF += sideSign < 0 ? kickArc * 4.5 : -kickArc * 3.4;
          wristFwdOffset += sideSign < 0 ? kickArc * 4.8 : -kickArc * 2.4;
          wristLiftZ += sideSign < 0 ? kickArc * 4.8 : -kickArc * 1.4;
        }

        if (activeSkill === 'feint_cut') {
          const spinPhase = Math.sin(skillProgress * Math.PI);
          wristFwdOffset += spinPhase * 2.2;
          wristLiftZ += spinPhase * 2.0;
        } else if (activeSkill === 'chop_drag') {
          const whipCurve = Math.sin(skillProgress * Math.PI) * Math.cos(skillProgress * Math.PI * 1.5);
          elbowOutR += whipCurve * 3.4;
          wristFwdOffset += whipCurve * 2.6;
        } else if (activeSkill === 'rainbow_flick') {
          const hopArc = Math.sin(skillProgress * Math.PI);
          armSpreadR += sideSign * hopArc * 2.8;
          elbowOutR += sideSign * hopArc * 3.4;
          wristLiftZ += hopArc * 3.4;
        }

        const shPt = toWorldPt(
          shoulderCenter.r + armSpreadR,
          shoulderCenter.f + sideSign * skillBodyTwist * 0.35,
          shoulderCenter.z - 0.6
        );
        const elF = shoulderCenter.f + elbowDriveF;
        let elZ = Math.max(4.0, shoulderCenter.z - 8.6 + wristLiftZ * 0.35);
        const elPt = toWorldPt(
          shoulderCenter.r + elbowOutR,
          elF,
          elZ
        );
        const wrF = elF + wristFwdOffset;
        let wrZ = Math.max(3.5, elZ - 3.6 + wristLiftZ * 0.65);
        if (cheer) { elZ = shoulderCenter.z + 4; wrZ = shoulderCenter.z + 16 + Math.sin(t * 10 + sideSign) * 3; }
        const wrPt = toWorldPt(
          shoulderCenter.r + sideSign * (9.6 + balanceSpread * 0.5 - skillArmTuck * 0.85),
          wrF,
          wrZ
        );

        return {
          shPt,
          elPt,
          wrPt,
          sortY: (shPt.y + elPt.y + wrPt.y) / 3
        };
      });

      const sortedArms = [...armEntries].sort((a, b) => a.sortY - b.sortY);
      for (const arm of sortedArms) {
        const { shPt, elPt, wrPt } = arm;
        if (shPt.visible && elPt.visible && wrPt.visible) {
          drawCapsuleSegment(
            shPt,
            elPt,
            2.9 * shPt.scaleFactor,
            2.6 * elPt.scaleFactor,
            limbLight,
            limbMid,
            limbShadow
          );

          const sleeve = { x: (shPt.x + elPt.x) / 2, y: (shPt.y + elPt.y) / 2, visible: true };
          drawCapsuleSegment(shPt, sleeve, 3.3 * shPt.scaleFactor, 2.7 * shPt.scaleFactor, jerseyMain, jerseyMain, jerseyShade);
          drawSphereJoint(elPt, 2.75 * elPt.scaleFactor, limbLight, limbMid, limbShadow);

          drawCapsuleSegment(
            elPt,
            wrPt,
            2.1 * elPt.scaleFactor,
            2.0 * wrPt.scaleFactor,
            limbLight,
            limbMid,
            limbShadow
          );
          drawSphereJoint(wrPt, 1.9 * wrPt.scaleFactor, limbLight, limbMid, limbShadow);
        }
      }

      // 5. Neck Cylinder, 3D-Shaded Head & Sculpted Hair
      const neckPt = toWorldPt(neckBase.r, neckBase.f, neckBase.z);
      const headPt = toWorldPt(headCenter.r, headCenter.f, headCenter.z);

      if (neckPt.visible && headPt.visible) {
        drawCapsuleSegment(
          neckPt,
          headPt,
          3.1 * neckPt.scaleFactor,
          2.7 * headPt.scaleFactor,
          limbLight,
          limbMid,
          limbShadow
        );
      }

      const top = toWorldPt(headCenter.r, headCenter.f, headCenter.z + 0.5);
      if (top.visible) {
        const R = Math.max(3.5, 4.3 * top.scaleFactor);
        const front = fx * (viewState.camX - p.x) + fy * (viewState.camY - p.y) > 0;
        const hair = ['#17120f', '#3b2416', '#0d0d10', '#6b4a2b', '#241a14', '#8a6a42'][pIdx % 6];
        const g = ctx.createRadialGradient(top.x - R * 0.4, top.y - R * 0.5, R * 0.1, top.x, top.y, R * 1.25);
        g.addColorStop(0, limbLight); g.addColorStop(0.55, limbMid); g.addColorStop(1, limbShadow);
        const oval = (x, y, a, b, fill, from = 0, to = Math.PI * 2) => {
          ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, from, to); ctx.fill();
        };
        oval(top.x, top.y, R * 0.86, R * 1.08, g);
        if (front) {
          for (const e of [-1, 1]) oval(top.x + e * R * 0.32, top.y, R * 0.11, R * 0.08, '#1c1410');
          oval(top.x, top.y + R * 0.55, R * 0.24, R * 0.05, limbShadow);
          oval(top.x, top.y - R * 0.3, R * 0.9, R * 0.82, hair, Math.PI, Math.PI * 2);
        } else {
          oval(top.x, top.y - R * 0.12, R * 0.9, R * 0.95, hair);
        }
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '600 11px "Barlow Condensed", sans-serif';
        ctx.fillStyle = p === controlledPlayer ? '#ffffff' : 'rgba(226,232,240,0.65)';
        ctx.fillText(NAMES[p.id], top.x, top.y - R * 2.6);
        if (p === controlledPlayer) { ctx.fillStyle = crew.primary; ctx.fillRect(top.x - 12, top.y - R * 2.6 + 7, 24, 2); }
      }
    }

    function drawBallAndEffects() {
      // Ball trail
      for (let i = 0; i < ball.trail.length; i++) {
        const tp = ball.trail[i];
        const iso = worldToIso(tp.x, tp.y, tp.z + ball.radius * 0.6);
        if (!iso.visible) continue;
        const ratio = (i + 1) / ball.trail.length;
        const hasCurve = Math.abs(tp.spin || 0) > 45;
        ctx.fillStyle = hasCurve
          ? `rgba(250, 204, 21, ${ratio * 0.45})`
          : `rgba(56, 189, 248, ${ratio * 0.34})`;
        ctx.beginPath();
        ctx.arc(iso.x, iso.y, Math.max(2, ball.radius * iso.scaleFactor * ratio * (hasCurve ? 1.0 : 0.85)), 0, Math.PI * 2);
        ctx.fill();
      }

      // Ground shadow under ball
      const groundIso = worldToIso(ball.x, ball.y, 0.5);
      if (groundIso.visible) {
        const heightShrink = Math.max(0.45, 1 - ball.z / 240);
        ctx.fillStyle = 'rgba(2, 6, 23, 0.48)';
        ctx.beginPath();
        ctx.ellipse(
          groundIso.x,
          groundIso.y,
          Math.max(3, ball.radius * groundIso.scaleFactor * 1.15 * heightShrink),
          Math.max(2, ball.radius * groundIso.scaleFactor * 0.72 * heightShrink),
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      if (window.iso3DReady) return; // V8: WebGL ball draws the sphere with real depth
      // Airborne / ground ball sphere
      const ballIso = worldToIso(ball.x, ball.y, ball.z + ball.radius);
      if (ballIso.visible) {
        const liftScale = 1 + Math.min(0.45, ball.z / 260);
        const r = Math.max(3.5, ball.radius * ballIso.scaleFactor * liftScale);

        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(ballIso.x, ballIso.y, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = Math.max(1.2, r * 0.22);
        ctx.stroke();

        ctx.save(); ctx.clip();
        const roll = (ball.x + ball.y) / ball.radius;
        ctx.fillStyle = '#111827';
        for (let i = 0; i < 4; i++) {
          const a = roll + i * Math.PI / 2, d = i % 2 ? 0.78 : 0.25;
          ctx.beginPath(); ctx.arc(ballIso.x + Math.cos(a) * r * d, ballIso.y + Math.sin(a) * r * d, r * 0.24, 0, 7); ctx.fill();
        }
        const shade = ctx.createRadialGradient(ballIso.x - r * 0.4, ballIso.y - r * 0.4, r * 0.2, ballIso.x, ballIso.y, r);
        shade.addColorStop(0, 'rgba(255,255,255,0.25)'); shade.addColorStop(1, 'rgba(2,6,23,0.55)');
        ctx.fillStyle = shade; ctx.fillRect(ballIso.x - r, ballIso.y - r, r * 2, r * 2);
        ctx.restore();
      }

      // Particles
      for (const pt of particles) {
        const iso = worldToIso(pt.x, pt.y, pt.z);
        if (!iso.visible) continue;
        const alpha = Math.max(0, pt.life / pt.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(iso.x, iso.y, Math.max(1.8, 3.4 * iso.scaleFactor), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

    }

    // V16: the static radar frame is pre-rendered once, then blitted; only the moving dots are drawn per frame
    let _radarBase = null;
    function _buildRadarBase(w, h) {
      const cv = document.createElement('canvas');
      const sc = 2;
      cv.width = Math.round(w * sc); cv.height = Math.round(h * sc);
      const g = cv.getContext('2d');
      g.setTransform(sc, 0, 0, sc, 0, 0);
      g.fillStyle = 'rgba(9,15,28,0.78)'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,255,255,0.3)'; g.lineWidth = 1; g.strokeRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,255,255,0.24)';
      g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
      const sx = (w / 2) / PITCH.halfLen, sy = (h / 2) / PITCH.halfWid;
      g.beginPath();
      g.ellipse(w / 2, h / 2, PITCH.centerCircleRad * sx, PITCH.centerCircleRad * sy, 0, 0, Math.PI * 2);
      g.stroke();
      for (const side of [-1, 1]) {
        const boxX = w / 2 + side * (PITCH.halfLen - PITCH.boxDepth) * sx;
        const gx = w / 2 + side * (PITCH.halfLen - PITCH.goalAreaDepth) * sx;
        const edge = side < 0 ? 0 : w;
        g.strokeRect(Math.min(boxX, edge), h / 2 - PITCH.boxHalfWid * sy, Math.abs(edge - boxX), PITCH.boxHalfWid * 2 * sy);
        g.strokeRect(Math.min(gx, edge), h / 2 - PITCH.goalAreaHalfWid * sy, Math.abs(edge - gx), PITCH.goalAreaHalfWid * 2 * sy);
        g.fillStyle = 'rgba(148,163,184,0.35)';
        const goalX = side < 0 ? -4 : w;
        g.fillRect(goalX, h / 2 - PITCH.goalHalfWid * sy, 4, PITCH.goalHalfWid * 2 * sy);
      }
      return cv;
    }
    function drawRadar(g = ctx) {
      if (viewState.width < 640) return;
      const w = 166, h = w * PITCH.halfWid / PITCH.halfLen;
      const x = viewState.width - w - 14, y = viewState.height - h - 64;
      if (!_radarBase) _radarBase = _buildRadarBase(w, h);
      g.drawImage(_radarBase, x, y, w, h);
      const kx = (w / 2) / PITCH.halfLen, ky = (h / 2) / PITCH.halfWid;
      const ox = x + w / 2, oy = y + h / 2;
      for (let i = 0; i < players.length; i++) {
        const p = players[i];
        const crew = CREW_COLORS[p.team === 'home' ? gameState.homeColorIdx : gameState.awayColorIdx];
        const px = ox + p.x * kx, py = oy + p.y * ky;
        if (p === controlledPlayer) {
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(px, py, 5.3, 0, 7); g.fill();
          g.fillStyle = crew.primary; g.beginPath(); g.arc(px, py, 4.0, 0, 7); g.fill();
        } else if (p.role === 'gk') {
          g.fillStyle = crew.trim; g.beginPath(); g.arc(px, py, 3.4, 0, 7); g.fill();
          g.fillStyle = crew.primary; g.beginPath(); g.arc(px, py, 2.2, 0, 7); g.fill();
        } else {
          g.fillStyle = crew.primary; g.beginPath(); g.arc(px, py, 2.8, 0, 7); g.fill();
        }
      }
      if (referee) {
        const rx = ox + referee.x * kx, ry = oy + referee.y * ky;
        g.fillStyle = '#ffe234'; g.beginPath(); g.arc(rx, ry, 3.2, 0, 7); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(rx, ry, 1.4, 0, 7); g.fill();
      }
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ox + ball.x * kx, oy + ball.y * ky, 2.4, 0, 7); g.fill();
    }

    const HINTS_HAS = [['R', 'Through'], ['F', 'Run'], ['J', 'Roulette'], ['L', 'Feint'], ['K', 'Chop'], ['I', 'Flick']];
    const HINTS_NO = [['Z', 'Jockey'], ['C', 'Tackle'], ['V', 'Slide'], ['E', 'Press'], ['X', 'Switch']];
    let _vigGrad = null, _vigW = 0, _vigH = 0;

    function renderFrame() {
      const amp = gameState.shakeTime > 0 ? gameState.shakeIntensity * 2 : 0;
      if (!amp) gameState.shakeIntensity = 0;
      // NOTE: these two Math.random calls are kept exactly as in V15 so the random sequence is untouched.
      viewState.sx = (Math.random() - 0.5) * amp; viewState.sy = (Math.random() - 0.5) * amp;
      pjBasis();
      drawArena();

      const isoOn = !!window.iso3DReady;
      if (isoOn && window.isoDrawShadows) window.isoDrawShadows(ctx);

      if (isoOn) {
        drawBallAndEffects();
      } else {
        const renderables = [];
        for (const p of players) {
          const iso = worldToIso(p.x, p.y, 0);
          renderables.push({ kind: 'player', obj: p, depth: iso.depth });
        }
        if (referee) {
          const rIso = worldToIso(referee.x, referee.y, 0);
          renderables.push({ kind: 'player', obj: referee, depth: rIso.depth });
        }
        const bIso = worldToIso(ball.x, ball.y, ball.z);
        renderables.push({ kind: 'ball', obj: ball, depth: bIso.depth });

        renderables.sort((a, b) => b.depth - a.depth);

        for (const item of renderables) {
          if (item.kind === 'player') drawPlayer(item.obj);
          else drawBallAndEffects();
        }
      }
      drawGoalFrameV16(-1);

      if (isoOn && window.isoRenderPlayers) window.isoRenderPlayers();

      const ui = (isoOn && window.isoUI) ? window.isoUI : ctx;
      if (ui !== ctx) ui.clearRect(0, 0, viewState.width, viewState.height);
      // V18 BUG FIX (random line in the middle of the field): the V15 dashed "offside line" has been removed.
      // It was drawn across the whole pitch (on top of the players) for a moment whenever a pass was made near
      // the offside line, at random places in the middle of the field, and looked like a glitch line.
      // Offside is still judged the same way; the call still shows the referee HUD and the OFFSIDE! popup.
      for (const pop of floatingPopups) {
        const iso = worldToIso(pop.x, pop.y, pop.z + 34);
        ui.globalAlpha = Math.max(0, Math.min(1, pop.life / (pop.maxLife * 0.6)));
        ui.font = '900 15px Inter, sans-serif'; ui.textAlign = 'center';
        ui.fillStyle = pop.color; ui.fillText(pop.text, iso.x, iso.y);
      }
      ui.globalAlpha = 1;
      if (passCharge.active && controlledPlayer && ball.owner === controlledPlayer && (gameState.phase === 'playing' || gameState.phase === 'restart')) {
        const iso = worldToIso(controlledPlayer.x, controlledPlayer.y, 96);
        if (iso.visible) {
          const pw = 58, ph = 7, px = iso.x - pw / 2, py = iso.y - 24;
          const full = passCharge.power >= 0.995;
          ui.fillStyle = 'rgba(5,10,18,0.88)'; ui.fillRect(px - 2, py - 2, pw + 4, ph + 4);
          ui.fillStyle = full ? '#facc15' : (passCharge.through ? '#38bdf8' : '#22d3ee');
          ui.fillRect(px, py, pw * passCharge.power, ph);
          ui.strokeStyle = 'rgba(255,255,255,0.6)'; ui.lineWidth = 1; ui.strokeRect(px - 0.5, py - 0.5, pw + 1, ph + 1);
          ui.font = '700 12px "Barlow Condensed", sans-serif'; ui.textAlign = 'center'; ui.textBaseline = 'alphabetic';
          ui.fillStyle = '#f8fafc';
          ui.fillText(full ? (passCharge.through ? 'THROUGH MAX' : 'PASS MAX') : (passCharge.through ? 'THROUGH' : 'PASS'), iso.x, py - 6);
        }
      }
      const w = viewState.width, h = viewState.height;
      if (!_vigGrad || _vigW !== w || _vigH !== h) {
        _vigGrad = ui.createRadialGradient(w / 2, h * 0.55, h * 0.25, w / 2, h * 0.55, Math.max(w, h) * 0.75);
        _vigGrad.addColorStop(0, 'rgba(255,250,230,0.05)'); _vigGrad.addColorStop(1, 'rgba(1,4,12,0.62)');
        _vigW = w; _vigH = h;
      }
      ui.fillStyle = _vigGrad; ui.fillRect(0, 0, w, h);
      drawRadar(ui);
      // V18 BUG FIX (on-field stamina bars): every player on the pitch now has a stamina bar for the WHOLE match.
      //   controlled player: wide bar with a white frame + the stamina % above it
      //   all other players: compact bar
      // All bars use the same colour tiers as the top-left HUD (green >= 50, yellow 25-49, red < 25) and the
      // same 0-100 % scale. Drawn on the UI canvas (above the 3D players), after the vignette, so they stay crisp.
      if (gameState.phase === 'playing' || gameState.phase === 'countdown' || gameState.phase === 'restart' || gameState.phase === 'goal_celebration') {
        ui.save();
        for (let i = 0; i < players.length; i++) {
          const p = players[i];
          if (!p) continue;
          const top = worldToIso(p.x, p.y, 86);          // just above the head (players are ~80 units tall)
          if (!top.visible || top.scaleFactor >= 8.4) continue;
          const st01 = Math.max(0, Math.min(1, (p.stamina == null ? 100 : p.stamina) / 100));
          const tierCol = st01 >= 0.5 ? '#34d399' : (st01 >= 0.25 ? '#fbbf24' : '#fb7185');
          const sc = Math.max(0.85, Math.min(1.35, top.scaleFactor || 1));
          if (p === controlledPlayer) {
            const bw = Math.round(62 * sc), bh = Math.round(9 * sc);
            const bx = Math.round(top.x - bw / 2), by = Math.round(top.y - 8 * sc - bh);
            ui.fillStyle = 'rgba(2,6,18,0.88)'; ui.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
            ui.fillStyle = 'rgba(226,232,240,0.24)'; ui.fillRect(bx, by, bw, bh);
            ui.fillStyle = tierCol; ui.fillRect(bx, by, Math.max(2, Math.round(bw * st01)), bh);
            ui.strokeStyle = 'rgba(255,255,255,0.92)'; ui.lineWidth = 1.5; ui.strokeRect(bx - 1.5, by - 1.5, bw + 3, bh + 3);
            ui.font = '800 ' + Math.round(15 * sc) + 'px "Barlow Condensed", sans-serif';
            ui.textAlign = 'center'; ui.textBaseline = 'alphabetic';
            const txt = Math.round(st01 * 100) + '%';
            ui.lineWidth = 3.5; ui.strokeStyle = 'rgba(3,7,15,0.95)'; ui.strokeText(txt, top.x, by - 6);
            ui.fillStyle = tierCol; ui.fillText(txt, top.x, by - 6);
          } else {
            const bw = Math.round(34 * sc), bh = Math.round(5 * sc);
            const bx = Math.round(top.x - bw / 2), by = Math.round(top.y - 4 * sc - bh);
            ui.fillStyle = 'rgba(2,6,18,0.8)'; ui.fillRect(bx - 1.5, by - 1.5, bw + 3, bh + 3);
            ui.fillStyle = 'rgba(226,232,240,0.22)'; ui.fillRect(bx, by, bw, bh);
            ui.fillStyle = tierCol; ui.fillRect(bx, by, Math.max(2, Math.round(bw * st01)), bh);
          }
        }
        ui.restore();
      }
      if (gameState.phase === 'replay') {
        ui.fillStyle = '#05070c'; ui.fillRect(0, 0, w, h * 0.09); ui.fillRect(0, h * 0.91, w, h * 0.09);
        ui.font = '700 22px "Barlow Condensed", sans-serif'; ui.textAlign = 'left'; ui.fillStyle = '#fff';
        ui.fillText('Replay', 24, h * 0.95);
        ui.textAlign = 'right'; ui.font = '500 16px "Barlow Condensed", sans-serif';
        ui.fillText('Space or tap to skip', w - 24, h * 0.95);
      } else if (gameState.phase === 'playing' && controlledPlayer && w >= 640) {
        const has = ball.owner === controlledPlayer;
        const wait = has
          ? dribbleState.skillCooldown / 0.45
          : (controlledPlayer.tackleCooldown || 0) / 0.7;
        const hints = has ? HINTS_HAS : HINTS_NO;
        for (let i = 0; i < hints.length; i++) {
          const key = hints[i][0], name = hints[i][1];
          const x = 14 + i * 74, y = h - 62;
          ui.fillStyle = 'rgba(10,14,22,0.9)'; ui.fillRect(x, y, 68, 48);
          ui.fillStyle = has ? '#e2e8f0' : '#38bdf8';
          ui.fillRect(x, y + 45, 68 * (1 - Math.max(0, Math.min(1, wait))), 3);
          ui.textAlign = 'center'; ui.textBaseline = 'middle';
          ui.font = '700 18px "Barlow Condensed", sans-serif'; ui.fillStyle = '#f8fafc'; ui.fillText(key, x + 34, y + 16);
          ui.font = '500 13px "Barlow Condensed", sans-serif'; ui.fillStyle = '#cbd5e1'; ui.fillText(name, x + 34, y + 33);
        }
      }
    }

    // =========================================================================
    // 7. HUD, MENU CONTROLS, KEYBOARD & TOUCH INPUTS
    // =========================================================================
    // V16: HUD cache - DOM text / classes / styles / html are written only when a value changes
    const _hudEls = {};
    const _hudVals = {};
    function _hudEl(id) { return _hudEls[id] || (_hudEls[id] = document.getElementById(id)); }
    function _hudText(id, v) { if (_hudVals[id] !== v) { _hudVals[id] = v; const el = _hudEl(id); if (el) el.textContent = v; } }
    function _hudClass(id, v) { const k = id + '#c'; if (_hudVals[k] !== v) { _hudVals[k] = v; const el = _hudEl(id); if (el) el.className = v; } }
    function _hudStyle(id, prop, v) { const k = id + '#s' + prop; if (_hudVals[k] !== v) { _hudVals[k] = v; const el = _hudEl(id); if (el) el.style[prop] = v; } }
    function _hudCls(id, cls, on) { const k = id + '#k' + cls; if (_hudVals[k] !== on) { _hudVals[k] = on; const el = _hudEl(id); if (el) el.classList.toggle(cls, on); } }
    function _hudHtml(id, html) { const k = id + '#h'; if (_hudVals[k] !== html) { _hudVals[k] = html; const el = _hudEl(id); if (el) el.innerHTML = html; } }

    function updateHUD() {
      const homeCrew = CREW_COLORS[gameState.homeColorIdx];
      const awayCrew = CREW_COLORS[gameState.awayColorIdx];

      _hudStyle('homeDot', 'backgroundColor', homeCrew.primary);
      _hudStyle('awayDot', 'backgroundColor', awayCrew.primary);
      _hudText('homeLabel', homeCrew.name.split(' ')[0]);
      _hudText('awayLabel', awayCrew.name.split(' ')[0]);

      _hudText('homeScore', String(gameState.score.home));
      _hudText('awayScore', String(gameState.score.away));

      let clockTxt;
      if (gameState.gameMode === 'practice') {
        clockTxt = 'PRACTICE';
      } else if (gameState.mode === 'timed3') {
        if (gameState.goldenGoal) {
          clockTxt = 'GOLDEN GOAL';
        } else {
          const mins = Math.floor(gameState.clock / 60);
          const secs = Math.floor(gameState.clock % 60);
          clockTxt = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
        }
      } else {
        clockTxt = 'FIRST TO 5';
      }
      _hudText('clockText', clockTxt);

      _hudText('difficultyText', gameState.gameMode === 'online' ? 'ONLINE 1v1' : `AI: ${(gameState.difficulty || 'medium').toUpperCase()}`);
      // V18 BUG FIX (sprint bar errors): the label now reports what the stamina is really doing.
      // V17 said RECOVERING as soon as the sprint lock was on, even while the value was still falling.
      const stamNow = controlledPlayer ? Math.max(0, Math.min(100, controlledPlayer.stamina)) : 100;
      const stamVal = Math.round(stamNow);
      const stamLocked = controlledPlayer ? controlledPlayer.sprintLocked : false;
      const stamRate = controlledPlayer ? (controlledPlayer.staminaRate || 0) : 0; // real net change per second (+ = going up)
      let stamLabel;
      if (stamLocked) stamLabel = stamRate > 0.0005 ? 'RECOVERING' : 'EXHAUSTED';
      else if (controlledPlayer && controlledPlayer.sprintActive) stamLabel = 'SPRINTING';
      else if (stamRate > 0.0005 && stamNow < 99.5) stamLabel = 'RECOVERING';
      else stamLabel = 'STAMINA';

      // V17: stamina bar colour shift green (>=50) -> yellow (25-49) -> red (<25)
      const stamTier = stamVal < 25 ? 'red' : (stamVal < 50 ? 'yellow' : 'green');
      _hudText('staminaText', `${stamLabel} ${stamVal}%`);
      _hudClass('staminaText', `tabular-nums stam-${stamTier}`);
      _hudStyle('staminaBar', 'width', `${stamNow.toFixed(1)}%`); // V18: smooth 0.1 % steps instead of jumping whole %
      _hudClass('staminaBar', `h-full w-full stam-${stamTier}`);

      const showCharge = (controlledPlayer && ball.owner === controlledPlayer)
        ? (shotCharge.active ? shotCharge : (passCharge.active ? passCharge : null))
        : null;
      if (showCharge) {
        const isShot = showCharge === shotCharge;
        _hudCls('shotChargeBox', 'hidden', false);
        _hudText('chargeLabel', isShot ? 'SHOT POWER' : (passCharge.through ? 'THROUGH POWER' : 'PASS POWER'));
        _hudClass('chargeLabel', `text-[11px] font-extrabold uppercase tracking-widest ${isShot ? 'text-amber-300' : passCharge.through ? 'text-sky-300' : 'text-cyan-300'}`);
        _hudStyle('chargeFill', 'width', `${Math.round(showCharge.power * 100)}%`);
        _hudStyle('chargeFill', 'background', isShot
          ? 'linear-gradient(90deg, #fbbf24, #f97316, #f43f5e)'
          : (passCharge.through ? 'linear-gradient(90deg, #38bdf8, #6366f1)' : 'linear-gradient(90deg, #22d3ee, #34d399)'));
      } else {
        _hudCls('shotChargeBox', 'hidden', true);
      }

      if (gameState.bannerTimer > 0) {
        _hudText('bannerTitle', gameState.bannerText);
        _hudStyle('bannerTitle', 'color', gameState.bannerColor);
        _hudText('bannerSub', gameState.bannerSub);
        _hudCls('centerBanner', 'opacity-0', false);
        _hudCls('centerBanner', 'opacity-100', true);
      } else {
        _hudCls('centerBanner', 'opacity-100', false);
        _hudCls('centerBanner', 'opacity-0', true);
      }

      // V15: card counters in the scoreboard (rewritten only when cards change)
      const discH = (gameState.discipline && gameState.discipline.home) || {};
      const discA = (gameState.discipline && gameState.discipline.away) || {};
      let homeHtml = '', awayHtml = '';
      for (const id of Object.keys(discH)) {
        const d = discH[id];
        if (!d) continue;
        if (d.red) homeHtml += '<span style="display:inline-block;width:8px;height:12px;border-radius:1px;margin-right:2px;background:#f43f5e"></span>';
        else if ((d.yellow || 0) > 0) homeHtml += '<span style="display:inline-block;width:8px;height:12px;border-radius:1px;margin-right:2px;background:#facc15"></span>';
      }
      for (const id of Object.keys(discA)) {
        const d = discA[id];
        if (!d) continue;
        if (d.red) awayHtml += '<span style="display:inline-block;width:8px;height:12px;border-radius:1px;margin-right:2px;background:#f43f5e"></span>';
        else if ((d.yellow || 0) > 0) awayHtml += '<span style="display:inline-block;width:8px;height:12px;border-radius:1px;margin-right:2px;background:#facc15"></span>';
      }
      _hudHtml('homeCards', homeHtml);
      _hudHtml('awayCards', awayHtml);

      // V15: referee decision HUD (whistles, who gets the ball, cards)
      const rs = restartState;
      const dec = gameState.refDecision || { text: '', hint: '', card: null, timer: 0 };
      let showRef = false, refText = dec.text || '', refHint = dec.hint || '', refCard = dec.card || null;
      if (gameState.phase === 'restart' && rs.active) {
        showRef = true;
        if (!refText) {
          const teamName = rs.team === 'home' ? 'HOME' : 'AWAY';
          const tl = { throw_in: 'THROW-IN', corner: 'CORNER', goal_kick: 'GOAL KICK', free_kick: rs.isOffside ? 'OFFSIDE' : 'FREE KICK', penalty: 'PENALTY' }[rs.type] || 'RESTART';
          refText = rs.isOffside ? `OFFSIDE — ${teamName} FREE KICK` : `${tl} — ${teamName}`;
        }
        if (!refHint) refHint = restartHintText(rs);
      } else if (dec.timer > 0) {
        showRef = true;
        refHint = refCard ? 'REFEREE DECISION' : '';
      }
      _hudCls('refHud', 'hidden', !showRef);
      if (showRef) {
        _hudText('refDecision', refText);
        _hudText('refHint', refHint);
        if (refCard === 'yellow' || refCard === 'red') {
          _hudCls('refCardIcon', 'hidden', false);
          _hudStyle('refCardIcon', 'backgroundColor', refCard === 'red' ? '#ef4444' : '#facc15');
        } else {
          _hudCls('refCardIcon', 'hidden', true);
        }
      }

      // V17: substitution notice ("SUB: player off, player on")
      const sn = gameState.subNotice;
      const snOn = !!(sn && sn.timer > 0 && sn.text);
      _hudCls('subNotice', 'show', snOn);
      if (snOn) {
        _hudText('subNoticeText', sn.text);
        _hudText('subNoticeTag', sn.tag || 'SUB');
      }

      // V20: mode tag for Tournament / Practice (hidden in Quick Match)
      let v20Tag = '';
      if (gameState.phase !== 'menu' && gameState.phase !== 'gameover') {
        if (gameState.gameMode === 'practice') {
          v20Tag = 'PRACTICE · FREE PLAY · VERY EASY AI';
        } else if (gameState.gameMode === 'tournament' && V20Tournament && V20Tournament.rounds[V20Tournament.roundIndex]) {
          const rdef = V20Tournament.rounds[V20Tournament.roundIndex];
          v20Tag = `TOURNAMENT · ${rdef.name.toUpperCase()} · AI ${rdef.difficulty.toUpperCase()}`;
        } else if (gameState.gameMode === 'online' && Net.inMatch) {
          v20Tag = v21SignalBadgeText();
        }
      }
      _hudCls('v20MatchTag', 'show', !!v20Tag);
      if (v20Tag) _hudText('v20MatchTag', v20Tag);
    }

    // =========================================================================
    // V19 UI: TEAM SELECT, TACTICS, COUNTDOWN (injected from JS so index.html stays untouched)
    // =========================================================================
    function v19TeamBadgeHtml(team) {
      if (!team) return '';
      const code = team.code || (team.name || '').slice(0, 3);
      return `<span class="v19-badge v19-badge-${team.pattern || 'solid'}" style="--b1:${team.primary};--b2:${team.secondary};--b3:${team.trim}"><b>${code}</b></span>`;
    }
    function v19KitChipsHtml(team) {
      if (!team) return '';
      return `<span class="v19-kit-chips"><i class="v19-chip shirt" style="background:${team.primary}" title="Shirt"></i><i class="v19-chip shorts" style="background:${team.secondary}" title="Shorts"></i><i class="v19-chip trim" style="background:${team.trim}" title="Trim"></i></span>`;
    }
    function v19StatRowsHtml(team, compact) {
      if (!team || !team.stats) return '';
      return TEAM_STAT_KEYS.map(k => compact
        ? `<span class="v19-mini-stat"><b>${k.slice(0, 3).toUpperCase()}</b>${team.stats[k]}</span>`
        : `<div class="v19-stat"><span class="v19-stat-k">${k}</span><span class="v19-stat-track"><span class="v19-stat-fill" style="width:${team.stats[k]}%"></span></span><span class="v19-stat-v">${team.stats[k]}</span></div>`
      ).join('');
    }
    function updateBadgeEl(el, team) {
      if (!el || !team) return;
      el.className = 'v19-badge v19-badge-' + (team.pattern || 'solid');
      el.style.setProperty('--b1', team.primary);
      el.style.setProperty('--b2', team.secondary);
      el.style.setProperty('--b3', team.trim);
      el.innerHTML = `<b>${team.code || (team.name || '').slice(0, 3)}</b>`;
    }
    function hasStartedMatchNow() {
      return gameState.phase !== 'menu' || gameState.score.home > 0 || gameState.score.away > 0;
    }
    function isPreMatchSetup() {
      return gameState.phase === 'menu' && gameState.score.home === 0 && gameState.score.away === 0;
    }
    function closeV19Overlays() {
      for (const id of ['teamSelectOverlay', 'tacticsOverlay', 'tournamentOverlay', 'championOverlay']) {
        const el = document.getElementById(id);
        if (el) { el.classList.add('hidden'); el.setAttribute('aria-hidden', 'true'); }
      }
    }
    function isV19OverlayOpen() {
      for (const id of ['teamSelectOverlay', 'tacticsOverlay', 'tournamentOverlay', 'championOverlay']) {
        const el = document.getElementById(id);
        if (el && !el.classList.contains('hidden')) return true;
      }
      return false;
    }
    function injectV19UI() {
      const app = document.getElementById('app');
      if (!app || document.getElementById('matchupPanel')) return;
      const swatchGrid = document.getElementById('homeSwatches') && document.getElementById('homeSwatches').closest('.grid');
      const matchupHtml = `
        <div id="matchupPanel" class="v19-matchup">
          <div class="v19-match-side">
            <span id="homeTeamBadge" class="v19-badge"></span>
            <div class="v19-match-info">
              <div class="v19-match-role">HOME</div>
              <div id="homeTeamName" class="v19-match-name">CYBER CYAN</div>
              <div id="homeTeamKit" class="v19-match-kit"></div>
            </div>
          </div>
          <div class="v19-vs">VS</div>
          <div class="v19-match-side away">
            <span id="awayTeamBadge" class="v19-badge"></span>
            <div class="v19-match-info">
              <div class="v19-match-role">AWAY</div>
              <div id="awayTeamName" class="v19-match-name">CRIMSON HEAT</div>
              <div id="awayTeamKit" class="v19-match-kit"></div>
            </div>
          </div>
          <div class="v19-match-actions">
            <button id="openTeamSelectBtn" type="button" class="v19-btn">Team Select</button>
            <button id="openTacticsBtn" type="button" class="v19-btn">Tactics</button>
          </div>
          <div id="setupPicksNote" class="v19-picks-note">3-2-1-1 · BALANCED · MEDIUM PRESS</div>
        </div>`;
      if (swatchGrid && swatchGrid.parentNode) {
        swatchGrid.classList.add('hidden');
        swatchGrid.insertAdjacentHTML('beforebegin', matchupHtml);
      } else {
        const anchor = document.getElementById('subsInfo');
        const box = anchor && anchor.closest('.v17-subs-box');
        if (box && box.parentNode) box.insertAdjacentHTML('afterend', matchupHtml);
        else app.insertAdjacentHTML('beforeend', matchupHtml);
      }
      const overlaysHtml = `
        <div id="teamSelectOverlay" class="v19-overlay hidden" aria-hidden="true">
          <div class="v19-panel">
            <div class="v19-head">
              <div><div class="v19-kicker">PRE-MATCH SETUP</div><h2 class="v19-title">Team Select</h2></div>
              <button id="teamSelectCloseBtn" type="button" class="v19-btn">Back</button>
            </div>
            <div class="v19-slot-tabs">
              <button id="teamSlotHome" type="button" class="v19-slot-tab"></button>
              <button id="teamSlotAway" type="button" class="v19-slot-tab"></button>
              <button id="randomAwayBtn" type="button" class="v19-btn v19-random">Random Opponent</button>
            </div>
            <div class="v19-team-layout">
              <div id="teamGrid" class="v19-team-grid"></div>
              <aside id="teamDetail" class="v19-detail"></aside>
            </div>
            <div class="v19-foot">
              <button id="teamSelectBackBtn" type="button" class="v19-btn">Save &amp; Back</button>
              <button id="teamSelectNextBtn" type="button" class="v19-btn primary">Continue to Tactics</button>
            </div>
          </div>
        </div>
        <div id="tacticsOverlay" class="v19-overlay hidden" aria-hidden="true">
          <div class="v19-panel v19-panel-wide">
            <div class="v19-head">
              <div><div class="v19-kicker">PRE-MATCH SETUP</div><h2 class="v19-title">Tactics</h2></div>
              <button id="tacticsCloseBtn" type="button" class="v19-btn">Back</button>
            </div>
            <div class="v19-slot-tabs">
              <button id="tacticsTabHome" type="button" class="v19-slot-tab"></button>
              <button id="tacticsTabAway" type="button" class="v19-slot-tab"></button>
            </div>
            <div class="v19-tactics-layout">
              <div>
                <div class="v19-section-title">Formation</div>
                <div id="formationGrid" class="v19-formation-grid"></div>
                <div class="v19-section-title">Mentality</div>
                <div id="mentalityRow" class="v19-seg-row"></div>
                <div id="mentalityHint" class="v19-hint"></div>
                <div class="v19-section-title">Pressing</div>
                <div id="pressingRow" class="v19-seg-row"></div>
                <div id="pressingHint" class="v19-hint"></div>
              </div>
              <aside id="tacticsSummary" class="v19-detail"></aside>
            </div>
            <div class="v19-foot">
              <button id="tacticsBackBtn" type="button" class="v19-btn">Save &amp; Back</button>
              <button id="tacticsTeamsBtn" type="button" class="v19-btn">Team Select</button>
              <button id="tacticsKickOffBtn" type="button" class="v19-btn primary">Kick Off Match</button>
            </div>
          </div>
        </div>
        <div id="countdownOverlay" class="v19-countdown" aria-hidden="true">
          <div class="v19-countdown-card">
            <div id="countdownLabel" class="v19-countdown-label">KICKOFF</div>
            <div id="countdownNumber" class="v19-countdown-number">5</div>
            <div id="countdownHint" class="v19-countdown-hint">GET READY</div>
          </div>
        </div>`;
      app.insertAdjacentHTML('beforeend', overlaysHtml);
    }
    function formationCardHtml(f) {
      const dots = f.slots.map(s => {
        const left = 14 + ((s.nx + 0.70) / 0.70) * 72;
        const top = 50 + s.ny * 44;
        return `<span class="v19-pitch-dot pos-${s.position.toLowerCase()}" style="left:${left.toFixed(1)}%;top:${top.toFixed(1)}%" title="${s.label}">${s.label}</span>`;
      }).join('');
      const defs = f.slots.filter(s => s.position === 'DEF').length;
      const mids = f.slots.filter(s => s.position === 'MID' || s.position === 'AM').length;
      const fwds = f.slots.filter(s => s.position === 'FWD').length;
      return `<button type="button" class="v19-formation-card" data-formation="${f.id}">
        <span class="v19-formation-top"><b>${f.name}</b><span>${defs}-${mids}-${fwds}</span></span>
        <span class="v19-pitch"><span class="v19-pitch-gk" style="left:4%;top:50%">GK</span>${dots}</span>
        <span class="v19-formation-note">${f.note}</span>
      </button>`;
    }
    function buildV19UI() {
      const grid = document.getElementById('teamGrid');
      if (grid) {
        grid.innerHTML = CREW_COLORS.map(team => `
          <button type="button" class="v19-team-card" data-team-id="${team.id}">
            ${v19TeamBadgeHtml(team)}
            <span class="v19-team-card-info">
              <span class="v19-team-card-name">${team.name}</span>
              <span class="v19-team-card-kit">${v19KitChipsHtml(team)}<span>${team.pattern || 'solid'} kit</span></span>
              <span class="v19-team-card-stats">${v19StatRowsHtml(team, true)}</span>
            </span>
          </button>`).join('');
      }
      const formationGrid = document.getElementById('formationGrid');
      if (formationGrid) formationGrid.innerHTML = FORMATION_LIST.map(formationCardHtml).join('');
      const mentalityRow = document.getElementById('mentalityRow');
      if (mentalityRow) {
        mentalityRow.innerHTML = Object.keys(TACTIC_MENTALITIES).map(key =>
          `<button type="button" class="v19-seg-btn" data-mentality="${key}">${TACTIC_MENTALITIES[key].name}</button>`).join('');
      }
      const pressingRow = document.getElementById('pressingRow');
      if (pressingRow) {
        pressingRow.innerHTML = Object.keys(TACTIC_PRESSING).map(key =>
          `<button type="button" class="v19-seg-btn" data-pressing="${key}">${TACTIC_PRESSING[key].name}</button>`).join('');
      }
    }
    function refreshTeamSelectUI() {
      const grid = document.getElementById('teamGrid');
      if (!grid) return;
      const cupMode = V19Session.gameMode === 'tournament';
      const onlineMode = V19Session.gameMode === 'online';
      const onlineSide = onlineMode ? v21OnlineLocalSide() : null;
      if (cupMode) teamSelectSide = 'home';
      if (onlineMode) teamSelectSide = onlineSide;
      const home = teamOfSide('home'), away = teamOfSide('away');
      const activeId = teamSelectSide === 'home' ? V19Session.homeTeamId : V19Session.awayTeamId;
      const otherId = teamSelectSide === 'home' ? V19Session.awayTeamId : V19Session.homeTeamId;
      const homeTab = document.getElementById('teamSlotHome'), awayTab = document.getElementById('teamSlotAway');
      if (homeTab) {
        const role = onlineMode ? (onlineSide === 'home' ? 'HOME · YOU' : 'HOME · HOST') : 'HOME TEAM';
        homeTab.innerHTML = `<span class="v19-tab-role">${role}</span><span class="v19-tab-name">${home.name}</span>`;
        homeTab.classList.toggle('active', teamSelectSide === 'home');
        if (onlineMode) { homeTab.disabled = onlineSide !== 'home'; homeTab.classList.toggle('locked', onlineSide !== 'home'); }
      }
      if (awayTab) {
        let role = 'AWAY TEAM';
        if (cupMode) role = 'AWAY · CUP DRAW';
        else if (onlineMode) role = onlineSide === 'away' ? 'AWAY · YOU' : 'AWAY · GUEST';
        awayTab.innerHTML = `<span class="v19-tab-role">${role}</span><span class="v19-tab-name">${away.name}</span>`;
        const awayLocked = cupMode || (onlineMode && onlineSide !== 'away');
        awayTab.classList.toggle('active', !awayLocked && teamSelectSide === 'away');
        awayTab.disabled = awayLocked;
        awayTab.classList.toggle('locked', awayLocked);
      }
      const randomBtn = document.getElementById('randomAwayBtn');
      if (randomBtn) { randomBtn.disabled = cupMode || onlineMode; randomBtn.classList.toggle('hidden', cupMode || onlineMode); }
      grid.querySelectorAll('.v19-team-card').forEach(card => {
        const id = card.dataset.teamId;
        const sel = id === activeId;
        const blocked = onlineMode && id === otherId;
        card.classList.toggle('selected', sel);
        card.classList.toggle('picked-other', id === otherId);
        card.classList.toggle('locked', blocked);
        card.disabled = blocked;
        card.setAttribute('aria-pressed', sel ? 'true' : 'false');
      });
      const detail = document.getElementById('teamDetail');
      const activeTeam = teamSelectSide === 'home' ? home : away;
      if (detail) {
        detail.innerHTML = `
          <div class="v19-detail-role">${cupMode ? 'SELECTING YOUR CUP TEAM' : (onlineMode ? `SELECTING YOUR ${teamSelectSide.toUpperCase()} TEAM` : `SELECTING ${teamSelectSide.toUpperCase()} TEAM`)}</div>
          <div class="v19-detail-head">${v19TeamBadgeHtml(activeTeam)}<div><div class="v19-detail-name">${activeTeam.name}</div><div class="v19-detail-kit">${v19KitChipsHtml(activeTeam)}<span>shirt · shorts · trim</span></div></div></div>
          <div class="v19-detail-stats">${v19StatRowsHtml(activeTeam, false)}</div>
          <p class="v19-detail-note">${cupMode ? 'Knockout Cup: pick your home team. Opponents are drawn from the other teams each round. Pick your tactics next.' : (onlineMode ? 'Online match: pick the team for your side. The other side is locked to your opponent. Your pick is sent to the host automatically.' : 'Kit colours show on the 3D players and the HUD. Stats slightly change pace, shot power and accuracy, pass accuracy, tackle strength and stamina. Tap another team to change it. Picking a team already used on the other side swaps them.')}</p>`;
      }
    }
    function refreshTacticsUI() {
      const formationGrid = document.getElementById('formationGrid');
      if (!formationGrid) return;
      const cupMode = V19Session.gameMode === 'tournament';
      const onlineMode = V19Session.gameMode === 'online';
      const onlineSide = onlineMode ? v21OnlineLocalSide() : null;
      if (cupMode) tacticsSide = 'home';
      if (onlineMode) tacticsSide = onlineSide;
      const home = teamOfSide('home'), away = teamOfSide('away');
      const homeTab = document.getElementById('tacticsTabHome'), awayTab = document.getElementById('tacticsTabAway');
      if (homeTab) {
        const role = onlineMode ? (onlineSide === 'home' ? 'HOME · YOU' : 'HOME · HOST') : 'HOME · YOU';
        homeTab.innerHTML = `<span class="v19-tab-role">${role}</span><span class="v19-tab-name">${home.name}</span>`;
        homeTab.classList.toggle('active', tacticsSide === 'home');
        if (onlineMode) { homeTab.disabled = onlineSide !== 'home'; homeTab.classList.toggle('locked', onlineSide !== 'home'); }
      }
      if (awayTab) {
        let role = 'AWAY · OPPONENT';
        if (cupMode) role = 'AWAY · CPU';
        else if (onlineMode) role = onlineSide === 'away' ? 'AWAY · YOU' : 'AWAY · GUEST';
        awayTab.innerHTML = `<span class="v19-tab-role">${role}</span><span class="v19-tab-name">${away.name}</span>`;
        const awayLocked = cupMode || (onlineMode && onlineSide !== 'away');
        awayTab.classList.toggle('active', !awayLocked && tacticsSide === 'away');
        awayTab.disabled = awayLocked;
        awayTab.classList.toggle('locked', awayLocked);
      }
      const kickBtn = document.getElementById('tacticsKickOffBtn');
      if (kickBtn) kickBtn.textContent = onlineMode ? 'Back to Lobby' : (cupMode ? 'Start Tournament' : (V19Session.gameMode === 'practice' ? 'Start Practice' : 'Kick Off Match'));
      const t = tacticsFor(tacticsSide);
      const activeTeam = tacticsSide === 'home' ? home : away;
      const f = FORMATIONS[t.formation] || FORMATIONS.f3211;
      const m = TACTIC_MENTALITIES[t.mentality], p = TACTIC_PRESSING[t.pressing];
      formationGrid.querySelectorAll('.v19-formation-card').forEach(card => card.classList.toggle('selected', card.dataset.formation === t.formation));
      const mRow = document.getElementById('mentalityRow');
      if (mRow) mRow.querySelectorAll('.v19-seg-btn').forEach(btn => btn.classList.toggle('selected', btn.dataset.mentality === t.mentality));
      const pRow = document.getElementById('pressingRow');
      if (pRow) pRow.querySelectorAll('.v19-seg-btn').forEach(btn => btn.classList.toggle('selected', btn.dataset.pressing === t.pressing));
      const mh = document.getElementById('mentalityHint'); if (mh) mh.textContent = m.desc;
      const ph = document.getElementById('pressingHint'); if (ph) ph.textContent = p.desc;
      const summary = document.getElementById('tacticsSummary');
      if (summary) {
        const otherSide = tacticsSide === 'home' ? 'away' : 'home';
        const otherTeam = otherSide === 'home' ? home : away;
        const ot = tacticsFor(otherSide);
        summary.innerHTML = `
          <div class="v19-detail-role">EDITING ${tacticsSide.toUpperCase()} · ${activeTeam.name}</div>
          <div class="v19-detail-head">${v19TeamBadgeHtml(activeTeam)}<div><div class="v19-detail-name">${activeTeam.name}</div><div class="v19-detail-kit">${v19KitChipsHtml(activeTeam)}<span>tactics: ${f.name} · ${m.name} · ${p.name} press</span></div></div></div>
          <div class="v19-summary-row"><span>Formation</span><b>${f.name}</b></div>
          <div class="v19-summary-row"><span>Mentality</span><b>${m.name}</b></div>
          <div class="v19-summary-row"><span>Pressing</span><b>${p.name}</b></div>
          <div class="v19-summary-divider"></div>
          <div class="v19-detail-role">OTHER SIDE · ${otherTeam.name}</div>
          <div class="v19-summary-row"><span>Formation</span><b>${FORMATIONS[ot.formation].name}</b></div>
          <div class="v19-summary-row"><span>Mentality</span><b>${TACTIC_MENTALITIES[ot.mentality].name}</b></div>
          <div class="v19-summary-row"><span>Pressing</span><b>${TACTIC_PRESSING[ot.pressing].name}</b></div>
          <p class="v19-detail-note">This is an 8v8 pitch with 7 outfield players. Formation cards show the real 8v8 shape under each name. Your choices apply to the next kickoff and stay for this session.</p>`;
      }
    }
    function refreshPreMatchLineupForPicks() {
      if (!isPreMatchSetup()) return;
      gameState.__freshLineup = true;
      resetPositionsForKickoff('home');
      replay.frames = [];
      for (const p of players) p.positionLabel = slotLabelOf(p);
      updateHUD();
      menuNeedsDraw = true;
    }
    function setTeamForSide(side, teamId) {
      if (side !== 'home' && side !== 'away') return false;
      if (!validTeamId(teamId)) return false;
      const other = side === 'home' ? 'away' : 'home';
      if (V19Session[other + 'TeamId'] === teamId) V19Session[other + 'TeamId'] = V19Session[side + 'TeamId'];
      V19Session[side + 'TeamId'] = teamId;
      applySessionToGame();
      saveV19Session();
      refreshSetupUI();
      refreshTeamSelectUI();
      updateHUD();
      menuNeedsDraw = true;
      v21OnLocalPicksChanged(side);
      return true;
    }
    function randomOpponentTeam() {
      const pool = CREW_COLORS.filter(t => t.id !== V19Session.homeTeamId);
      const pick = pool[Math.floor(Math.random() * pool.length)] || CREW_COLORS[1];
      return setTeamForSide('away', pick.id);
    }
    function setTacticsForSide(side, patch) {
      if (side !== 'home' && side !== 'away') return false;
      patch = patch || {};
      const t = V19Session.tactics[side];
      let formationChanged = false;
      if (validFormationId(patch.formation) && patch.formation !== t.formation) {
        t.formation = patch.formation;
        formationChanged = true;
      }
      if (TACTIC_MENTALITIES[patch.mentality]) t.mentality = patch.mentality;
      if (TACTIC_PRESSING[patch.pressing]) t.pressing = patch.pressing;
      applySessionToGame(formationChanged ? { clearOverrides: true } : {});
      saveV19Session();
      if (formationChanged) {
        if (isPreMatchSetup()) refreshPreMatchLineupForPicks();
        else {
          for (const p of players) p.positionLabel = slotLabelOf(p);
          updateHUD();
          menuNeedsDraw = true;
        }
      }
      refreshSetupUI();
      refreshTacticsUI();
      v21OnLocalPicksChanged(side);
      return true;
    }
    function openTeamSelectOverlay() {
      if (hasStartedMatchNow()) return;
      if (isTournamentInProgress()) return;
      if (V19Session.gameMode === 'online') {
        if (!v21OnlineInRoom()) { v21OpenOnlineLobby(); return; }
        teamSelectSide = v21OnlineLocalSide();
        const lobbyEl = document.getElementById('onlineOverlay');
        if (lobbyEl) { lobbyEl.classList.add('hidden'); lobbyEl.setAttribute('aria-hidden', 'true'); }
      } else {
        teamSelectSide = 'home';
      }
      closeV19Overlays();
      const el = document.getElementById('teamSelectOverlay');
      if (!el) return;
      el.classList.remove('hidden');
      el.setAttribute('aria-hidden', 'false');
      refreshTeamSelectUI();
    }
    function openTacticsOverlay(side) {
      if (hasStartedMatchNow()) return;
      if (isTournamentInProgress()) return;
      if (V19Session.gameMode === 'online') {
        if (!v21OnlineInRoom()) { v21OpenOnlineLobby(); return; }
        tacticsSide = v21OnlineLocalSide();
        const lobbyEl = document.getElementById('onlineOverlay');
        if (lobbyEl) { lobbyEl.classList.add('hidden'); lobbyEl.setAttribute('aria-hidden', 'true'); }
      } else {
        tacticsSide = (V19Session.gameMode === 'tournament' || side !== 'away') ? 'home' : 'away';
      }
      closeV19Overlays();
      const el = document.getElementById('tacticsOverlay');
      if (!el) return;
      el.classList.remove('hidden');
      el.setAttribute('aria-hidden', 'false');
      refreshTacticsUI();
    }
    function bindV19UI() {
      const on = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
      const closePickOverlay = () => {
        closeV19Overlays();
        if (V19Session.gameMode === 'online' && v21OnlineInRoom() && !Net.inMatch) { v21OpenOnlineLobby(); return; }
        refreshSetupUI();
      };
      on('openTeamSelectBtn', () => { if (!hasStartedMatchNow() && !isTournamentInProgress()) { sfx.unlock(); openTeamSelectOverlay(); } });
      on('openTacticsBtn', () => { if (!hasStartedMatchNow() && !isTournamentInProgress()) { sfx.unlock(); openTacticsOverlay('home'); } });
      on('teamSelectCloseBtn', closePickOverlay);
      on('teamSelectBackBtn', closePickOverlay);
      on('teamSelectNextBtn', () => { openTacticsOverlay('home'); });
      on('randomAwayBtn', () => { if (V19Session.gameMode === 'tournament' || V19Session.gameMode === 'online') return; sfx.unlock(); randomOpponentTeam(); refreshTeamSelectUI(); });
      on('teamSlotHome', () => { if (V19Session.gameMode === 'online' && v21OnlineLocalSide() !== 'home') return; teamSelectSide = 'home'; refreshTeamSelectUI(); });
      on('teamSlotAway', () => { if (V19Session.gameMode === 'tournament' || V19Session.gameMode === 'online') return; teamSelectSide = 'away'; refreshTeamSelectUI(); });
      on('tacticsCloseBtn', closePickOverlay);
      on('tacticsBackBtn', closePickOverlay);
      on('tacticsTeamsBtn', () => { openTeamSelectOverlay(); });
      on('tacticsKickOffBtn', () => { sfx.unlock(); closeV19Overlays(); handleTacticsKickoff(); });
      on('tacticsTabHome', () => { if (V19Session.gameMode === 'online' && v21OnlineLocalSide() !== 'home') return; tacticsSide = 'home'; refreshTacticsUI(); });
      on('tacticsTabAway', () => { if (V19Session.gameMode === 'tournament' || V19Session.gameMode === 'online') return; tacticsSide = 'away'; refreshTacticsUI(); });
      const grid = document.getElementById('teamGrid');
      if (grid) grid.addEventListener('click', (e) => {
        const card = e.target.closest('.v19-team-card');
        if (!card || card.disabled) return;
        if (V19Session.gameMode === 'online' && card.classList.contains('locked')) return;
        if (teamSelectSide === 'away' && V19Session.gameMode === 'tournament') return;
        sfx.unlock();
        setTeamForSide(teamSelectSide, card.dataset.teamId);
        refreshTeamSelectUI();
      });
      const formGrid = document.getElementById('formationGrid');
      if (formGrid) formGrid.addEventListener('click', (e) => {
        const card = e.target.closest('.v19-formation-card');
        if (!card) return;
        sfx.unlock();
        setTacticsForSide(tacticsSide, { formation: card.dataset.formation });
      });
      const mRow = document.getElementById('mentalityRow');
      if (mRow) mRow.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-mentality]');
        if (!btn) return;
        sfx.unlock();
        setTacticsForSide(tacticsSide, { mentality: btn.dataset.mentality });
      });
      const pRow = document.getElementById('pressingRow');
      if (pRow) pRow.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-pressing]');
        if (!btn) return;
        sfx.unlock();
        setTacticsForSide(tacticsSide, { pressing: btn.dataset.pressing });
      });
    }

    // =========================================================================
    // V20 UI + LOGIC: MODE MENU, 16-TEAM KNOCKOUT CUP, PRACTICE
    // =========================================================================
    function v20TeamById(id) { return CREW_COLORS.find(t => t.id === id) || CREW_COLORS[0]; }
    function v20TeamRating(team) {
      if (!team || !team.stats) return 80;
      let s = 0;
      for (const k of TEAM_STAT_KEYS) s += team.stats[k] || 80;
      return s / TEAM_STAT_KEYS.length;
    }
    function isTournamentInProgress() {
      return !!(V20Tournament && V20Tournament.active && !V20Tournament.finished);
    }
    function v20PlayerMatch(roundIdx) {
      if (!V20Tournament) return null;
      const r = V20Tournament.rounds[roundIdx];
      if (!r) return null;
      return r.matches.find(m => m.homeId === V20Tournament.playerTeamId || m.awayId === V20Tournament.playerTeamId) || null;
    }
    function v20MakeRoundMatch(roundIdx, index, homeId, awayId) {
      return { round: roundIdx, index, homeId: homeId || null, awayId: awayId || null, homeScore: null, awayScore: null, winnerId: null, played: false };
    }
    function v20SimulateCpuMatch(m) {
      if (!m || m.played || !m.homeId || !m.awayId) return;
      if (V20Tournament && (m.homeId === V20Tournament.playerTeamId || m.awayId === V20Tournament.playerTeamId)) return;
      const h = v20TeamById(m.homeId), a = v20TeamById(m.awayId);
      const rh = Math.pow(v20TeamRating(h), 3), ra = Math.pow(v20TeamRating(a), 3);
      const homeWins = Math.random() < rh / (rh + ra);
      let hg, ag;
      if (homeWins) { ag = Math.floor(Math.random() * 3); hg = ag + 1 + Math.floor(Math.random() * 2); }
      else { hg = Math.floor(Math.random() * 3); ag = hg + 1 + Math.floor(Math.random() * 2); }
      m.homeScore = hg; m.awayScore = ag; m.played = true; m.winnerId = homeWins ? m.homeId : m.awayId;
    }
    function v20SimulateCpuRound(roundIdx) {
      if (!V20Tournament) return;
      const r = V20Tournament.rounds[roundIdx];
      if (!r) return;
      for (const m of r.matches) if (!m.played && m.homeId && m.awayId) v20SimulateCpuMatch(m);
    }
    function v20FillRound(roundIdx) {
      if (!V20Tournament || roundIdx <= 0) return;
      const prev = V20Tournament.rounds[roundIdx - 1], cur = V20Tournament.rounds[roundIdx];
      if (!prev || !cur) return;
      for (let i = 0; i < cur.matches.length; i++) {
        const m = cur.matches[i];
        if (m.played) continue;
        const srcA = prev.matches[i * 2], srcB = prev.matches[i * 2 + 1];
        const wA = srcA && srcA.winnerId, wB = srcB && srcB.winnerId;
        if (!wA || !wB) continue;
        if (wB === V20Tournament.playerTeamId) { m.homeId = wB; m.awayId = wA; }
        else { m.homeId = wA; m.awayId = wB; }
        m.homeScore = null; m.awayScore = null; m.winnerId = null; m.played = false;
      }
    }
    function v20ElimLabel(roundIdx) {
      const stages = [
        'ELIMINATED IN ROUND OF 16 · REACHED THE LAST 16',
        'ELIMINATED IN QUARTER-FINAL · REACHED THE LAST 8',
        'ELIMINATED IN SEMI-FINAL · REACHED THE LAST 4',
        'RUNNER-UP · LOST THE FINAL'
      ];
      return stages[roundIdx] || stages[0];
    }
    function startTournament() {
      if (!(gameState.phase === 'menu' || gameState.phase === 'gameover')) return false;
      if (gameState.phase === 'menu' && hasStartedMatchNow()) return false;
      if (gameState.phase === 'gameover') resetMatch(false); // New Cup from gameover returns to a clean menu state first
      const playerId = V19Session.homeTeamId;
      const others = CREW_COLORS.filter(t => t.id !== playerId);
      for (let i = others.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = others[i]; others[i] = others[j]; others[j] = tmp;
      }
      // 15 other teams, sorted from lower to higher rating so the cup draw gets stronger each round.
      const picked = others.slice(0, 15).sort((a, b) => v20TeamRating(a) - v20TeamRating(b));
      V19Session.gameMode = 'tournament';
      gameState.gameMode = 'tournament';
      V19Session.tactics.away = { formation: 'f3211', mentality: 'balanced', pressing: 'medium' };
      saveV19Session();
      const rounds = V20_ROUND_DEFS.map(rd => ({ id: rd.id, name: rd.name, short: rd.short, difficulty: rd.difficulty, matches: [] }));
      const ids = [playerId, ...picked.slice(0, 15).map(t => t.id)];
      const pairs = [];
      for (let i = 0; i < 8; i++) pairs.push(i === 0 ? [ids[0], ids[1]] : [ids[i * 2], ids[i * 2 + 1]]);
      rounds[0].matches = pairs.map((p, i) => v20MakeRoundMatch(0, i, p[0], p[1]));
      for (let r = 1; r < rounds.length; r++) {
        rounds[r].matches = Array.from({ length: 4 >> (r - 1) }, (_, i) => v20MakeRoundMatch(r, i, null, null));
      }
      V20Tournament = {
        active: true, playerTeamId: playerId, rounds, roundIndex: 0,
        championId: null, eliminated: false, eliminatedRound: null, finished: false, createdAt: Date.now()
      };
      v20SimulateCpuRound(0);
      closeV19Overlays();
      document.getElementById('gameoverOverlay').classList.add('hidden');
      const setupEl = document.getElementById('setupOverlay');
      if (setupEl) setupEl.classList.add('hidden');
      refreshTeamSelectUI(); refreshTacticsUI(); refreshSetupUI(); refreshTournamentUI(); refreshChampionUI(); refreshModeUI();
      openTournamentOverlay();
      return true;
    }
    function recordTournamentMatchResult(homeGoals, awayGoals) {
      if (!V20Tournament || !V20Tournament.active || V20Tournament.finished) return false;
      const rIdx = V20Tournament.roundIndex;
      const r = V20Tournament.rounds[rIdx];
      const m = v20PlayerMatch(rIdx);
      if (!r || !m || m.played) return false;
      m.homeScore = homeGoals; m.awayScore = awayGoals; m.played = true;
      const playerIsHome = m.homeId === V20Tournament.playerTeamId;
      const playerWon = playerIsHome ? homeGoals > awayGoals : awayGoals > homeGoals;
      m.winnerId = playerWon ? V20Tournament.playerTeamId : (playerIsHome ? m.awayId : m.homeId);
      if (!playerWon) {
        V20Tournament.finished = true; V20Tournament.active = false; V20Tournament.eliminated = true;
        V20Tournament.eliminatedRound = rIdx; V20Tournament.championId = null;
        refreshTournamentUI();
        return false;
      }
      v20SimulateCpuRound(rIdx);
      if (rIdx === V20Tournament.rounds.length - 1) {
        V20Tournament.finished = true; V20Tournament.active = false; V20Tournament.eliminated = false;
        V20Tournament.championId = V20Tournament.playerTeamId;
        refreshTournamentUI(); refreshChampionUI();
        return true;
      }
      V20Tournament.roundIndex = rIdx + 1;
      v20FillRound(V20Tournament.roundIndex);
      v20SimulateCpuRound(V20Tournament.roundIndex);
      refreshTournamentUI();
      return true;
    }
    function startTournamentMatch() {
      if (!isTournamentInProgress()) return false;
      const rIdx = V20Tournament.roundIndex;
      const r = V20Tournament.rounds[rIdx];
      const m = v20PlayerMatch(rIdx);
      if (!r || !m || m.played || !m.homeId || !m.awayId) return false;
      const oppId = m.homeId === V20Tournament.playerTeamId ? m.awayId : m.homeId;
      V19Session.homeTeamId = V20Tournament.playerTeamId;
      V19Session.awayTeamId = oppId;
      V19Session.gameMode = 'tournament';
      V19Session.tactics.away = { formation: 'f3211', mentality: 'balanced', pressing: 'medium' };
      applySessionToGame();
      saveV19Session();
      gameState.gameMode = 'tournament';
      gameState.difficulty = r.difficulty;
      closeV19Overlays();
      document.getElementById('gameoverOverlay').classList.add('hidden');
      refreshTeamSelectUI(); refreshTacticsUI();
      resetMatch(true);
      refreshSetupUI(); refreshModeUI(); refreshTournamentUI();
      return true;
    }
    function startPracticeMatch() {
      if (gameState.phase !== 'menu' || hasStartedMatchNow()) return false;
      V19Session.gameMode = 'practice';
      gameState.gameMode = 'practice';
      saveV19Session();
      applySessionToGame();
      gameState.difficulty = 'easy';
      closeV19Overlays();
      resetMatch(true);
      refreshV20UI();
      return true;
    }
    function abandonTournament() {
      V20Tournament = null;
      closeV19Overlays();
      document.getElementById('gameoverOverlay').classList.add('hidden');
      if (gameState.phase !== 'menu') resetMatch(false);
      else {
        const setupEl = document.getElementById('setupOverlay');
        if (setupEl) setupEl.classList.remove('hidden');
        refreshSetupUI(); refreshV20UI(); updateHUD();
      }
    }
    function handleMainStartAction() {
      if (hasStartedMatchNow()) { togglePauseMenu(false); return; }
      if (V19Session.gameMode === 'online') { closeV19Overlays(); v21OpenOnlineLobby(); return; }
      if (V19Session.gameMode === 'tournament') {
        if (isTournamentInProgress()) { closeV19Overlays(); openTournamentOverlay(); }
        else startTournament();
        return;
      }
      if (V19Session.gameMode === 'practice') { closeV19Overlays(); startPracticeMatch(); return; }
      closeV19Overlays();
      resetMatch(true);
    }
    function handleTacticsKickoff() {
      if (V19Session.gameMode === 'online') { closeV19Overlays(); v21OpenOnlineLobby(); return; }
      if (V19Session.gameMode === 'tournament') {
        if (isTournamentInProgress()) openTournamentOverlay();
        else startTournament();
        return;
      }
      if (V19Session.gameMode === 'practice') { startPracticeMatch(); return; }
      resetMatch(true);
    }
    function handleRestartAction() {
      if (V19Session.gameMode === 'tournament' && !isTournamentInProgress()) { handleMainStartAction(); return; }
      if (gameState.gameMode === 'practice') gameState.difficulty = 'easy';
      resetMatch(true);
    }
    function handlePlayAgainAction() {
      if (v21IsOnlineActiveSession()) { v21OnlinePlayAgain(); return; }
      if (gameState.gameMode === 'tournament' && V20Tournament) {
        document.getElementById('gameoverOverlay').classList.add('hidden');
        if (V20Tournament.finished && V20Tournament.championId === V20Tournament.playerTeamId) openChampionOverlay();
        else openTournamentOverlay();
        return;
      }
      resetMatch(true);
    }
    function setGameMode(id) {
      if (!validGameModeId(id)) return false;
      if (gameState.phase !== 'menu') return false;
      if (hasStartedMatchNow()) return false;
      if (isTournamentInProgress() && id !== 'tournament') return false;
      if (id !== 'tournament') V20Tournament = null;
      V19Session.gameMode = id;
      gameState.gameMode = id;
      saveV19Session();
      refreshSetupUI(); refreshTeamSelectUI(); refreshTacticsUI(); refreshModeUI(); refreshTournamentUI(); refreshChampionUI(); updateHUD();
      return true;
    }
    function v20TournamentTeamRow(id, score, isWinner, isPlayer, isLoser) {
      const t = id ? v20TeamById(id) : null;
      const badge = t ? v19TeamBadgeHtml(t) : '<span class="v20-badge-tbd">?</span>';
      const sc = score == null ? '' : String(score);
      return `<div class="v20-bracket-team${isWinner ? ' winner' : ''}${isPlayer ? ' player' : ''}${isLoser ? ' loser' : ''}">${badge}<span class="v20-bracket-team-name">${t ? t.name : 'TBD'}</span><span class="v20-bracket-score">${sc}</span></div>`;
    }
    function refreshTournamentUI() {
      const root = document.getElementById('tournamentContent');
      if (!root) return;
      const titleEl = document.getElementById('tournamentTitle');
      const subEl = document.getElementById('tournamentSub');
      const statusEl = document.getElementById('tournamentStatus');
      const playBtn = document.getElementById('tournamentPlayBtn');
      const newBtn = document.getElementById('tournamentNewBtn');
      const exitBtn = document.getElementById('tournamentExitBtn');
      if (!V20Tournament) {
        if (titleEl) titleEl.textContent = 'Cup Bracket';
        if (statusEl) statusEl.textContent = 'No cup yet. Pick Tournament on the menu and press Start Tournament.';
        root.innerHTML = '';
        if (playBtn) playBtn.classList.add('hidden');
        if (newBtn) newBtn.classList.add('hidden');
        if (exitBtn) exitBtn.textContent = 'Back to Menu';
        return;
      }
      const curRound = V20Tournament.rounds[V20Tournament.roundIndex];
      const pm = v20PlayerMatch(V20Tournament.roundIndex);
      const playerTeam = v20TeamById(V20Tournament.playerTeamId);
      const finished = !!V20Tournament.finished;
      const champion = V20Tournament.championId === V20Tournament.playerTeamId;
      if (titleEl) titleEl.textContent = champion ? 'Champions!' : (V20Tournament.eliminated ? 'Cup Over' : curRound.name);
      if (subEl) subEl.textContent = `KNOCKOUT CUP · 16 TEAMS · ${playerTeam.name}`;
      let cols = '';
      V20Tournament.rounds.forEach((round, ri) => {
        const isCur = ri === V20Tournament.roundIndex && !finished;
        let cards = '';
        round.matches.forEach((m) => {
          const isPlayerMatch = m.homeId === V20Tournament.playerTeamId || m.awayId === V20Tournament.playerTeamId;
          const hs = m.played ? m.homeScore : null, as = m.played ? m.awayScore : null;
          const winHome = m.played && m.winnerId === m.homeId;
          const winAway = m.played && m.winnerId === m.awayId;
          cards += `<div class="v20-bracket-match${isPlayerMatch ? ' player-match' : ''}${isCur && isPlayerMatch ? ' next-match' : ''}">
            ${v20TournamentTeamRow(m.homeId, hs, winHome, m.homeId === V20Tournament.playerTeamId, m.played && !winHome && !!m.homeId)}
            ${v20TournamentTeamRow(m.awayId, as, winAway, m.awayId === V20Tournament.playerTeamId, m.played && !winAway && !!m.awayId)}
          </div>`;
        });
        cols += `<div class="v20-bracket-col">
          <div class="v20-bracket-col-head"><span>${round.short}</span><b>${String(round.difficulty).toUpperCase()}</b></div>
          <div class="v20-bracket-matches">${cards}</div>
        </div>`;
      });
      root.innerHTML = `<div class="v20-bracket">${cols}</div>`;
      if (statusEl) {
        if (champion) statusEl.innerHTML = `<b>CHAMPION!</b> ${playerTeam.name} won the Six Rings Cup.`;
        else if (V20Tournament.eliminated) statusEl.innerHTML = `<b>${v20ElimLabel(V20Tournament.eliminatedRound)}</b>`;
        else if (pm && pm.awayId) {
          const opp = v20TeamById(pm.homeId === V20Tournament.playerTeamId ? pm.awayId : pm.homeId);
          statusEl.innerHTML = `<b>${curRound.name} next:</b> ${playerTeam.name} vs ${opp.name} · AI ${String(curRound.difficulty).toUpperCase()}`;
        } else statusEl.textContent = `${curRound.name} · waiting for results`;
      }
      if (playBtn) {
        const canPlay = isTournamentInProgress() && pm && !pm.played && !!pm.homeId && !!pm.awayId;
        playBtn.classList.toggle('hidden', !canPlay);
        if (canPlay) playBtn.textContent = `Play ${curRound.name}`;
      }
      if (newBtn) newBtn.classList.toggle('hidden', !finished);
      if (exitBtn) exitBtn.textContent = isTournamentInProgress() ? 'Leave Cup' : 'Back to Menu';
    }
    function openTournamentOverlay() {
      const el = document.getElementById('tournamentOverlay');
      if (!el) return;
      for (const id of ['teamSelectOverlay', 'tacticsOverlay', 'championOverlay']) {
        const o = document.getElementById(id);
        if (o) { o.classList.add('hidden'); o.setAttribute('aria-hidden', 'true'); }
      }
      const setupEl = document.getElementById('setupOverlay');
      if (setupEl) setupEl.classList.add('hidden');
      refreshTournamentUI();
      el.classList.remove('hidden');
      el.setAttribute('aria-hidden', 'false');
    }
    function refreshChampionUI() {
      const root = document.getElementById('championContent');
      if (!root) return;
      if (!V20Tournament || V20Tournament.championId !== V20Tournament.playerTeamId) { root.innerHTML = ''; return; }
      const team = v20TeamById(V20Tournament.playerTeamId);
      const rows = V20Tournament.rounds.map((rd, ri) => {
        const m = v20PlayerMatch(ri);
        if (!m || !m.played) return '';
        const oppId = m.homeId === V20Tournament.playerTeamId ? m.awayId : m.homeId;
        const opp = v20TeamById(oppId);
        const score = m.homeId === V20Tournament.playerTeamId ? `${m.homeScore} - ${m.awayScore}` : `${m.awayScore} - ${m.homeScore}`;
        const win = m.winnerId === V20Tournament.playerTeamId;
        return `<div class="v20-champ-row${win ? ' win' : ' loss'}"><span class="v20-champ-round">${rd.name}</span><span class="v20-champ-opp">${opp.name}</span><span class="v20-champ-score">${score}</span><b>${win ? 'WON' : 'LOST'}</b></div>`;
      }).join('');
      root.innerHTML = `<div class="v20-champ-badge">${v19TeamBadgeHtml(team)}</div>
        <div class="v20-champ-kicker">SIX RINGS CUP WINNERS</div>
        <h2 id="championTeamName" class="v20-champ-name">${team.name}</h2>
        <div class="v20-champ-sub">CHAMPION!</div>
        <div class="v20-champ-path">${rows}</div>`;
    }
    function openChampionOverlay() {
      const el = document.getElementById('championOverlay');
      if (!el) return;
      for (const id of ['teamSelectOverlay', 'tacticsOverlay', 'tournamentOverlay']) {
        const o = document.getElementById(id);
        if (o) { o.classList.add('hidden'); o.setAttribute('aria-hidden', 'true'); }
      }
      const setupEl = document.getElementById('setupOverlay');
      if (setupEl) setupEl.classList.add('hidden');
      refreshChampionUI();
      el.classList.remove('hidden');
      el.setAttribute('aria-hidden', 'false');
    }
    function refreshModeUI() {
      const grid = document.getElementById('modeGrid');
      if (!grid) return;
      const hasStarted = hasStartedMatchNow();
      const inProgress = isTournamentInProgress();
      grid.querySelectorAll('.v20-mode-card').forEach(btn => {
        const id = btn.dataset.gameMode;
        const def = GAME_MODE_DEFS.find(m => m.id === id);
        const active = id === V19Session.gameMode;
        const lockOther = inProgress && id !== 'tournament';
        const disabled = !def || !def.available || hasStarted || lockOther;
        btn.classList.toggle('selected', active);
        btn.disabled = !!disabled;
        btn.classList.toggle('locked', !!(!def || !def.available || lockOther));
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.title = !def || !def.available ? 'Coming soon' : (lockOther ? 'Finish or leave the cup first' : def.desc);
      });
      const note = document.getElementById('v20ModeNote');
      if (note) {
        if (hasStarted && gameState.phase !== 'gameover') note.textContent = 'MODE LOCKED IN PLAY';
        else if (inProgress) note.textContent = 'CUP IN PROGRESS · OPEN THE BRACKET TO PLAY THE NEXT ROUND';
        else if (V20Tournament && V20Tournament.finished && V19Session.gameMode === 'tournament') note.textContent = 'TOURNAMENT FINISHED · START A NEW CUP OR PICK ANOTHER MODE';
        else if (V19Session.gameMode === 'tournament') note.textContent = 'PICK YOUR TEAM AND TACTICS, THEN START THE CUP · AI RISES EACH ROUND';
        else if (V19Session.gameMode === 'practice') note.textContent = 'PRACTICE · VERY EASY AI · NO MATCH END · TRY PASSES AND TACTICS';
        else if (V19Session.gameMode === 'online') note.textContent = 'ONLINE PLAY · 1v1 LIVE · CREATE OR JOIN A ROOM WITH A CODE';
        else note.textContent = 'QUICK MATCH · ONE MATCH WITH YOUR TEAMS AND TACTICS';
      }
    }
    function refreshV20UI() {
      refreshModeUI();
      refreshTournamentUI();
      refreshChampionUI();
    }
    function injectV20UI() {
      const app = document.getElementById('app');
      if (!app || document.getElementById('modePanel')) return;
      const matchupPanel = document.getElementById('matchupPanel');
      const modeHtml = `<div id="modePanel" class="v20-mode-panel">
        <div class="v20-mode-head"><span class="v20-mode-label">Game Mode</span><span id="v20ModeNote" class="v20-mode-note"></span></div>
        <div id="modeGrid" class="v20-mode-grid"></div>
      </div>`;
      if (matchupPanel) matchupPanel.insertAdjacentHTML('beforebegin', modeHtml);
      else {
        const anchor = document.getElementById('subsInfo');
        const box = anchor && anchor.closest('.v17-subs-box');
        if (box && box.parentNode) box.insertAdjacentHTML('afterend', modeHtml);
        else app.insertAdjacentHTML('beforeend', modeHtml);
      }
      const overlaysHtml = `
        <div id="v20MatchTag" class="v20-match-tag" aria-hidden="true"></div>
        <div id="tournamentOverlay" class="v19-overlay hidden" aria-hidden="true">
          <div class="v19-panel v19-panel-wide v20-cup-panel">
            <div class="v19-head">
              <div><div class="v19-kicker" id="tournamentSub">KNOCKOUT CUP · 16 TEAMS</div><h2 id="tournamentTitle" class="v19-title">Cup Bracket</h2></div>
              <button id="tournamentCloseBtn" type="button" class="v19-btn">Close</button>
            </div>
            <div id="tournamentStatus" class="v20-cup-status"></div>
            <div id="tournamentContent" class="v20-cup-content"></div>
            <div class="v19-foot">
              <button id="tournamentExitBtn" type="button" class="v19-btn">Leave Cup</button>
              <button id="tournamentNewBtn" type="button" class="v19-btn hidden">New Cup</button>
              <button id="tournamentPlayBtn" type="button" class="v19-btn primary">Play Round</button>
            </div>
          </div>
        </div>
        <div id="championOverlay" class="v19-overlay hidden" aria-hidden="true">
          <div class="v20-champion-panel">
            <div class="v19-head"><div><div class="v19-kicker">KNOCKOUT CUP</div><h2 class="v19-title">Champions</h2></div></div>
            <div id="championContent" class="v20-champion-content"></div>
            <div class="v19-foot">
              <button id="championMenuBtn" type="button" class="v19-btn">Back to Menu</button>
              <button id="championNewBtn" type="button" class="v19-btn primary">New Tournament</button>
            </div>
          </div>
        </div>`;
      app.insertAdjacentHTML('beforeend', overlaysHtml);
    }
    function buildV20UI() {
      const grid = document.getElementById('modeGrid');
      if (grid) {
        grid.innerHTML = GAME_MODE_DEFS.map(m => `
          <button type="button" class="v20-mode-card${m.available ? '' : ' unavailable'}" data-game-mode="${m.id}" ${m.available ? '' : 'disabled'}>
            <span class="v20-mode-top"><span class="v20-mode-tag">${m.tag}</span>${m.available ? '' : '<span class="v20-mode-soon">V21</span>'}</span>
            <span class="v20-mode-name">${m.name}</span>
            <span class="v20-mode-desc">${m.desc}</span>
          </button>`).join('');
      }
      refreshV20UI();
    }
    function bindV20UI() {
      const on = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
      const grid = document.getElementById('modeGrid');
      if (grid) grid.addEventListener('click', (e) => {
        const btn = e.target.closest('.v20-mode-card');
        if (!btn || btn.disabled) return;
        sfx.unlock();
        if (btn.dataset.gameMode === 'online') { v21HandleModeCardClick(); return; }
        setGameMode(btn.dataset.gameMode);
      });
      on('tournamentCloseBtn', () => {
        closeV19Overlays();
        const setupEl = document.getElementById('setupOverlay');
        if (setupEl) setupEl.classList.remove('hidden');
        refreshSetupUI(); refreshV20UI(); updateHUD();
      });
      on('tournamentPlayBtn', () => { sfx.unlock(); startTournamentMatch(); });
      on('tournamentNewBtn', () => { sfx.unlock(); closeV19Overlays(); startTournament(); });
      on('tournamentExitBtn', () => {
        sfx.unlock();
        if (isTournamentInProgress()) abandonTournament();
        else {
          closeV19Overlays();
          if (gameState.phase !== 'menu') resetMatch(false);
          else {
            const setupEl = document.getElementById('setupOverlay');
            if (setupEl) setupEl.classList.remove('hidden');
          }
          refreshSetupUI(); refreshV20UI(); updateHUD();
        }
      });
      on('championNewBtn', () => { sfx.unlock(); closeV19Overlays(); startTournament(); });
      on('championMenuBtn', () => {
        sfx.unlock();
        closeV19Overlays();
        document.getElementById('gameoverOverlay').classList.add('hidden');
        resetMatch(false);
        refreshV20UI();
      });
    }
    function updateCountdownUI() {
      const cd = gameState.countdown;
      const overlay = document.getElementById('countdownOverlay');
      if (!overlay) return;
      const on = !!(cd && cd.active && gameState.phase === 'countdown');
      overlay.classList.toggle('show', on);
      overlay.setAttribute('aria-hidden', on ? 'false' : 'true');
      if (!on) return;
      const num = Math.max(1, Math.min(99, Math.ceil(cd.time - 0.000001)));
      const numEl = document.getElementById('countdownNumber');
      const labEl = document.getElementById('countdownLabel');
      const hintEl = document.getElementById('countdownHint');
      if (labEl) {
        labEl.textContent = cd.label || 'KICKOFF';
        labEl.style.color = cd.kind === 'pause' ? '#facc15' : cd.kind === 'golden' ? '#fbbf24' : '#38bdf8';
      }
      if (numEl) {
        numEl.textContent = String(num);
        if (numEl.dataset.num !== String(num)) {
          numEl.dataset.num = String(num);
          numEl.classList.remove('pop');
          void numEl.offsetWidth;
          numEl.classList.add('pop');
        }
      }
      if (hintEl) hintEl.textContent = cd.kind === 'pause' ? 'PLAY RESUMES IN' : cd.kind === 'golden' ? 'NEXT GOAL WINS' : 'GET READY';
    }

    function buildColorSwatchesLegacy() {
      const homeContainer = document.getElementById('homeSwatches');
      const awayContainer = document.getElementById('awaySwatches');
      homeContainer.innerHTML = '';
      awayContainer.innerHTML = '';

      CREW_COLORS.forEach((crew, idx) => {
        const hBtn = document.createElement('button');
        hBtn.type = 'button';
        hBtn.title = crew.name;
        hBtn.style.backgroundColor = crew.primary;
        hBtn.className = 'w-7 h-7 rounded-full border-2 border-white/40 transition transform hover:scale-110';
        hBtn.addEventListener('click', () => {
          if (idx === gameState.awayColorIdx) gameState.awayColorIdx = gameState.homeColorIdx;
          gameState.homeColorIdx = idx;
          refreshSetupUI();
          updateHUD();
        });
        homeContainer.appendChild(hBtn);

        const aBtn = document.createElement('button');
        aBtn.type = 'button';
        aBtn.title = crew.name;
        aBtn.style.backgroundColor = crew.primary;
        aBtn.className = 'w-7 h-7 rounded-full border-2 border-white/40 transition transform hover:scale-110';
        aBtn.addEventListener('click', () => {
          if (idx === gameState.homeColorIdx) gameState.homeColorIdx = gameState.awayColorIdx;
          gameState.awayColorIdx = idx;
          refreshSetupUI();
          updateHUD();
        });
        awayContainer.appendChild(aBtn);
      });
    }

    function refreshSetupUI() {
      const homeBtns = document.querySelectorAll('#homeSwatches button');
      const awayBtns = document.querySelectorAll('#awaySwatches button');
      homeBtns.forEach((b, i) => {
        b.className = i === gameState.homeColorIdx
          ? 'w-7 h-7 rounded-full border-2 border-white ring-2 ring-cyan-400 scale-110 transition'
          : 'w-7 h-7 rounded-full border-2 border-white/30 opacity-75 hover:opacity-100 transition';
      });
      awayBtns.forEach((b, i) => {
        b.className = i === gameState.awayColorIdx
          ? 'w-7 h-7 rounded-full border-2 border-white ring-2 ring-rose-400 scale-110 transition'
          : 'w-7 h-7 rounded-full border-2 border-white/30 opacity-75 hover:opacity-100 transition';
      });

      document.querySelectorAll('.diff-btn').forEach(btn => {
        const active = btn.dataset.diff === gameState.difficulty;
        btn.className = active
          ? 'diff-btn py-2 rounded-lg text-xs font-bold uppercase tracking-wider bg-cyan-500 text-slate-950 shadow transition'
          : 'diff-btn py-2 rounded-lg text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white transition';
      });

      document.querySelectorAll('.mode-btn').forEach(btn => {
        const active = btn.dataset.mode === gameState.mode;
        btn.className = active
          ? 'mode-btn py-2 rounded-lg text-xs font-bold uppercase tracking-wider bg-amber-400 text-slate-950 shadow transition'
          : 'mode-btn py-2 rounded-lg text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white transition';
      });

      document.querySelectorAll('.speed-btn').forEach(btn => {
        const active = btn.dataset.speed === gameState.gameSpeed;
        btn.className = active
          ? 'speed-btn py-1.5 rounded-lg text-[11px] font-bold uppercase bg-emerald-400 text-slate-950 shadow transition'
          : 'speed-btn py-1.5 rounded-lg text-[11px] font-bold uppercase text-slate-400 hover:text-white transition';
      });

      document.querySelectorAll('.zoom-btn').forEach(btn => {
        const active = btn.dataset.zoom === gameState.cameraZoom;
        btn.className = active
          ? 'zoom-btn py-1.5 rounded-lg text-[11px] font-bold uppercase bg-sky-400 text-slate-950 shadow transition'
          : 'zoom-btn py-1.5 rounded-lg text-[11px] font-bold uppercase text-slate-400 hover:text-white transition';
      });

      document.querySelectorAll('.assist-btn').forEach(btn => {
        const active = btn.dataset.assist === gameState.shotAssist;
        btn.className = active
          ? 'assist-btn py-1.5 rounded-lg text-[11px] font-bold uppercase bg-purple-400 text-slate-950 shadow transition'
          : 'assist-btn py-1.5 rounded-lg text-[11px] font-bold uppercase text-slate-400 hover:text-white transition';
      });

      document.querySelectorAll('.offside-btn').forEach(btn => {
        const active = (btn.dataset.offside === 'on') === (gameState.offsideEnabled !== false);
        btn.className = active
          ? 'offside-btn py-1.5 rounded-lg text-[11px] font-bold uppercase bg-amber-400 text-slate-950 shadow transition'
          : 'offside-btn py-1.5 rounded-lg text-[11px] font-bold uppercase text-slate-400 hover:text-white transition';
      });

      document.querySelectorAll('.quality-btn').forEach(btn => {
        const active = btn.dataset.quality === GFX.mode;
        btn.className = active
          ? 'quality-btn py-1.5 rounded-lg text-[11px] font-bold uppercase bg-cyan-500 text-slate-950 shadow transition'
          : 'quality-btn py-1.5 rounded-lg text-[11px] font-bold uppercase text-slate-400 hover:text-white transition';
      });

      const diffHints = {
        easy: 'Easy: slow reactions, loose marking, stray passes.',
        medium: 'Medium: fair press, sharper passing and shooting.',
        hard: 'Hard: fast reactions, tight marking, clinical shots.',
        legend: 'Legend: cup final level. Fast, tight and clinical.'
      };
      const diffHintEl = document.getElementById('difficultyHint');
      if (diffHintEl) {
        if (V19Session.gameMode === 'practice') diffHintEl.textContent = 'Practice: very easy AI. Free play with no match end.';
        else if (V19Session.gameMode === 'online') diffHintEl.textContent = 'Online: human opponent. AI controls the teammates on both sides.';
        else if (V19Session.gameMode === 'tournament' && isTournamentInProgress()) {
          const rd = V20Tournament.rounds[V20Tournament.roundIndex];
          diffHintEl.textContent = `${rd.name}: AI ${rd.difficulty.toUpperCase()}. Win to advance in the cup.`;
        } else if (V19Session.gameMode === 'tournament') diffHintEl.textContent = 'Knockout Cup: AI difficulty rises every round: Easy, Medium, Hard, Legend.';
        else diffHintEl.textContent = diffHints[gameState.difficulty] || diffHints.medium;
      }

      const hasStartedMatch = gameState.phase !== 'menu' || gameState.score.home > 0 || gameState.score.away > 0;
      document.getElementById('closeMenuBtn').classList.toggle('hidden', !hasStartedMatch || gameState.phase === 'gameover');
      const startBtnEl = document.getElementById('startMatchBtn');
      if (startBtnEl) {
        let startLabel = 'Kick Off Match';
        if (hasStartedMatch && gameState.phase !== 'gameover') startLabel = 'Continue Match';
        else if (V19Session.gameMode === 'online') startLabel = 'Open Online Lobby';
        else if (V19Session.gameMode === 'practice') startLabel = 'Start Practice';
        else if (V19Session.gameMode === 'tournament') {
          if (isTournamentInProgress()) startLabel = 'Cup Bracket';
          else if (V20Tournament && V20Tournament.finished) startLabel = 'New Tournament';
          else startLabel = 'Start Tournament';
        }
        startBtnEl.textContent = startLabel;
      }

      // V19: main menu matchup summary + Team Select / Tactics buttons
      const homeTeamEl = document.getElementById('homeTeamName');
      if (homeTeamEl) {
        const homeTeam = teamOfSide('home'), awayTeam = teamOfSide('away');
        updateBadgeEl(document.getElementById('homeTeamBadge'), homeTeam);
        updateBadgeEl(document.getElementById('awayTeamBadge'), awayTeam);
        homeTeamEl.textContent = homeTeam.name;
        const awayTeamEl = document.getElementById('awayTeamName');
        if (awayTeamEl) awayTeamEl.textContent = awayTeam.name;
        const hk = document.getElementById('homeTeamKit'), ak = document.getElementById('awayTeamKit');
        if (hk) hk.innerHTML = v19KitChipsHtml(homeTeam);
        if (ak) ak.innerHTML = v19KitChipsHtml(awayTeam);
        const teamBtn = document.getElementById('openTeamSelectBtn'), tacBtn = document.getElementById('openTacticsBtn');
        if (teamBtn) teamBtn.disabled = hasStartedMatch || isTournamentInProgress();
        if (tacBtn) tacBtn.disabled = hasStartedMatch || isTournamentInProgress();
        const noteEl = document.getElementById('setupPicksNote');
        if (noteEl) {
          const form = formationFor('home'), th = tacticsFor('home');
          const pickTxt = `${form.name} · ${TACTIC_MENTALITIES[th.mentality].name.toUpperCase()} · ${TACTIC_PRESSING[th.pressing].name.toUpperCase()} PRESS`;
          if (V19Session.gameMode === 'tournament') {
            const rdNow = V20Tournament && V20Tournament.rounds[V20Tournament.roundIndex];
            noteEl.textContent = hasStartedMatch && rdNow
              ? `TOURNAMENT · ${rdNow.name.toUpperCase()} · ${pickTxt}`
              : `TOURNAMENT · ${pickTxt} · OPPONENTS DRAWN BY ROUND`;
          } else if (V19Session.gameMode === 'practice') {
            noteEl.textContent = hasStartedMatch
              ? `PRACTICE · ${pickTxt}`
              : `PRACTICE · ${pickTxt} · VERY EASY AI · NO MATCH END`;
          } else if (V19Session.gameMode === 'online') {
            noteEl.textContent = hasStartedMatch ? `ONLINE · ${pickTxt}` : `ONLINE PLAY · ${pickTxt} · 1v1 LIVE`;
          } else {
            noteEl.textContent = hasStartedMatch ? `IN PLAY · ${pickTxt} · TEAMS AND TACTICS LOCK AT KICKOFF` : `YOUR TACTICS · ${pickTxt}`;
          }
        }
      }

      // V17: pause menu Subs section state
      const subsInfoEl = document.getElementById('subsInfo');
      const openSubsEl = document.getElementById('openSubsBtn');
      if (subsInfoEl && openSubsEl) {
        const st = gameState.subs && gameState.subs.home;
        const left = st ? Math.max(0, st.max - st.used) : V17.humanMaxSubs;
        const reason = subBlockReason('home');
        subsInfoEl.textContent = reason ? `${reason} - SUBS LEFT ${left}` : `SUBS LEFT ${left} OF ${V17.humanMaxSubs} - OPEN SUBSTITUTIONS`;
        openSubsEl.disabled = !!reason;
      }
      refreshModeUI();
    }

    function togglePauseMenu(forceOpen = null) {
      if (Net.inMatch && !Net.disconnected && (Net.role === 'host' || Net.role === 'guest')) {
        v21ToggleOnlinePause();
        return;
      }
      const overlay = document.getElementById('setupOverlay');
      if (gameState.phase === 'gameover') return;
      const shouldOpen = forceOpen !== null ? forceOpen : overlay.classList.contains('hidden');
      if (shouldOpen) {
        shotCharge.active = false;
        shotCharge.power = 0;
        cancelPassCharge();
        refreshSetupUI();
        overlay.classList.remove('hidden');
        menuNeedsDraw = true;
        updateHUD();
      } else {
        const wasOpen = !overlay.classList.contains('hidden');
        overlay.classList.add('hidden');
        closeSubsPanel();
        closeV19Overlays();
        if (gameState.phase === 'menu') {
          startCountdown('KICKOFF', 'match', COUNTDOWN_LENGTH);
        } else if (wasOpen && gameState.phase === 'playing') {
          // V19: resuming from pause starts a short GET READY countdown.
          // If a countdown was already running when the menu opened, it simply continues.
          startCountdown('GET READY', 'pause', COUNTDOWN_LENGTH);
        }
      }
    }

    function resizeCanvas() {
      const dpr = (window.ISO_GFX && window.ISO_GFX.gameDpr) ? window.ISO_GFX.gameDpr() : Math.min(window.devicePixelRatio || 1, 2);
      viewState.width = window.innerWidth;
      viewState.height = window.innerHeight;
      const tw = Math.floor(viewState.width * dpr), th = Math.floor(viewState.height * dpr);
      if (canvas.width !== tw || canvas.height !== th) { canvas.width = tw; canvas.height = th; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      menuNeedsDraw = true;
      gfxResetPerf(24);
    }

    canvas.addEventListener('pointerdown', () => { if (gameState.phase === 'replay') replay.t = 1e9; });

    document.addEventListener('click', (e) => e.target.closest('button')?.blur());

    // Event bindings
    window.addEventListener('resize', resizeCanvas);

    window.addEventListener('keydown', (e) => {
      sfx.unlock();
      if (e.code === 'Escape') {
        e.preventDefault();
        if (v21HandleOnlineEscape()) return;
        if (isV19OverlayOpen()) { closeV19Overlays(); refreshSetupUI(); return; }
        if (subsPanelOpen()) { closeSubsPanel(); refreshSetupUI(); return; }
        togglePauseMenu();
        return;
      }

      if (v21OnlineInputBlocked()) { keysDown.delete(e.code); return; }

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code) && document.getElementById('setupOverlay').classList.contains('hidden')) {
        e.preventDefault();
      }

      const alreadyDown = keysDown.has(e.code);
      keysDown.add(e.code);

      if (gameState.phase === 'replay' && (e.code === 'Space' || e.code === 'Enter')) replay.t = 1e9;
      if (gameState.phase === 'restart') {
        if (!alreadyDown && controlledPlayer && document.getElementById('setupOverlay').classList.contains('hidden')) {
          handleRestartKeyDown(e.code);
        }
        return;
      }
      if (gameState.phase !== 'playing' || !controlledPlayer || !document.getElementById('setupOverlay').classList.contains('hidden')) return;

      if (!alreadyDown) {
        if (e.code === 'Space') {
          if (ball.owner === controlledPlayer) {
            cancelPassCharge();
            shotCharge.active = true;
            shotCharge.power = 0.25;
          }
        } else if (e.code === 'KeyX') {
          if (ball.owner === controlledPlayer) {
            startPassCharge(false);
          } else {
            switchControlledPlayer();
          }
        } else if (e.code === 'KeyQ' || e.code === 'Tab') {
          switchControlledPlayer();
        } else if (e.code === 'KeyC') {
          if (ball.owner !== controlledPlayer) performStandTackle(controlledPlayer);
        } else if (e.code === 'KeyV') {
          if (ball.owner !== controlledPlayer) performSlideTackle(controlledPlayer);
        } else if (e.code === 'KeyR') {
          if (ball.owner === controlledPlayer) startPassCharge(true);
        } else if (e.code === 'KeyF') {
          if (v21IsOnlineGuestMatch()) {
            v21GuestSendAction('run', {});
          } else {
            const mates = players.filter(m => m.team === 'home' && m.role === 'outfield' && m !== controlledPlayer && !(m.stumbleTimer > 0) && !(m.slideTimer > 0));
            if (mates.length && ball.owner === controlledPlayer) {
              const runScore = (m) => m.x + (m.position === 'FWD' ? 320 : m.position === 'AM' ? 180 : m.position === 'MID' ? 60 : 0);
              mates.sort((a, b) => runScore(b) - runScore(a));
              const mate = mates[0];
              mate.runTimer = 2.2;
              spawnPopup(mate.x, mate.y, 44, 'Run', '#f8fafc', 0.6);
            }
          }
        } else if (e.code === 'KeyJ') {
          triggerSkillMove(controlledPlayer, 'roulette');
        } else if (e.code === 'KeyL') {
          triggerSkillMove(controlledPlayer, 'feint_cut');
        } else if (e.code === 'KeyK') {
          triggerSkillMove(controlledPlayer, 'chop_drag');
        } else if (e.code === 'KeyI') {
          triggerSkillMove(controlledPlayer, 'rainbow_flick');
        }
      }
    });

    window.addEventListener('blur', () => {
      keysDown.clear(); shotCharge.active = false; touchInput.sprint = false; cancelPassCharge();
    });

    window.addEventListener('keyup', (e) => {
      keysDown.delete(e.code);
      if ((e.code === 'KeyX' || e.code === 'KeyR') && passCharge.active) {
        if ((e.code === 'KeyX' && !passCharge.through) || (e.code === 'KeyR' && passCharge.through)) releasePassCharge();
      }
      if (e.code === 'Space' && shotCharge.active) {
        const finalPower = shotCharge.power;
        shotCharge.active = false;
        shotCharge.power = 0;
        if ((gameState.phase === 'playing' || gameState.phase === 'restart') && controlledPlayer && ball.owner === controlledPlayer) {
          performShot(controlledPlayer, finalPower);
        }
      }
    });

    document.querySelectorAll('.diff-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        gameState.difficulty = btn.dataset.diff;
        refreshSetupUI();
        updateHUD();
      });
    });

    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const restart = gameState.mode !== btn.dataset.mode && (gameState.phase !== 'menu' || gameState.score.home + gameState.score.away > 0);
        gameState.mode = btn.dataset.mode;
        if (restart) resetMatch(false);
        if (gameState.mode === 'timed3') {
          gameState.clock = 180;
          gameState.goldenGoal = false;
        }
        refreshSetupUI();
        updateHUD();
      });
    });

    document.querySelectorAll('.speed-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        gameState.gameSpeed = btn.dataset.speed;
        refreshSetupUI();
      });
    });

    document.querySelectorAll('.zoom-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        gameState.cameraZoom = btn.dataset.zoom;
        refreshSetupUI();
      });
    });

    document.querySelectorAll('.assist-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        gameState.shotAssist = btn.dataset.assist;
        refreshSetupUI();
      });
    });

    document.querySelectorAll('.offside-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        gameState.offsideEnabled = btn.dataset.offside === 'on';
        if (!gameState.offsideEnabled) clearOffsideState();
        refreshSetupUI();
        updateHUD();
      });
    });

    document.querySelectorAll('.quality-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        gfxSetMode(btn.dataset.quality);
        refreshSetupUI();
      });
    });

    document.getElementById('startMatchBtn').addEventListener('click', () => {
      sfx.unlock();
      handleMainStartAction();
    });

    document.getElementById('restartMatchBtn').addEventListener('click', () => {
      sfx.unlock();
      handleRestartAction();
    });

    document.getElementById('closeMenuBtn').addEventListener('click', () => {
      togglePauseMenu(false);
    });

    document.getElementById('menuBtn').addEventListener('click', () => {
      togglePauseMenu(true);
    });

    // V17: substitutions panel bindings
    document.getElementById('openSubsBtn').addEventListener('click', () => { sfx.unlock(); openSubsPanel(); });
    document.getElementById('closeSubsBtn').addEventListener('click', () => { closeSubsPanel(); refreshSetupUI(); });
    document.getElementById('subsOnList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sub-off]');
      if (!btn) return;
      subsSel.offId = btn.dataset.subOff;
      subsMsgText = ''; subsMsgCls = 'subs-msg';
      renderSubsPanel();
    });
    document.getElementById('subsBenchList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sub-bench]');
      if (!btn || btn.disabled) return;
      subsSel.benchId = btn.dataset.subBench;
      subsMsgText = ''; subsMsgCls = 'subs-msg';
      renderSubsPanel();
    });
    document.getElementById('confirmSubBtn').addEventListener('click', () => {
      const res = substitutePlayer('home', subsSel.offId, subsSel.benchId);
      if (res.ok) {
        const h = gameState.subs.home.history[gameState.subs.home.history.length - 1];
        subsMsgText = `SUB: ${h.offName} off, ${h.onName} on`;
        subsMsgCls = 'subs-msg ok';
        subsSel = { offId: null, benchId: null };
      } else {
        subsMsgText = res.reason || 'SUB FAILED';
        subsMsgCls = 'subs-msg warn';
      }
      renderSubsPanel();
      refreshSetupUI();
      updateHUD();
    });

    document.getElementById('openMenuFromEndBtn').addEventListener('click', () => {
      if (v21IsOnlineActiveSession()) { v21OnlineExitToMenu(); return; }
      document.getElementById('gameoverOverlay').classList.add('hidden');
      resetMatch(false);
      refreshV20UI();
    });

    document.getElementById('playAgainBtn').addEventListener('click', () => {
      sfx.unlock();
      handlePlayAgainAction();
    });

    document.getElementById('soundToggleBtn').addEventListener('click', () => {
      sfx.enabled = !sfx.enabled;
      document.getElementById('soundToggleBtn').textContent = sfx.enabled ? 'Sound on' : 'Sound off';
      if (sfx.enabled) sfx.unlock();
      else sfx.crowd(0);
    });

    // Touch pad & action buttons
    const touchPad = document.getElementById('touchPad');
    const touchKnob = document.getElementById('touchKnob');
    if (touchPad && touchKnob) {
      const updatePad = (clientX, clientY) => {
        const rect = touchPad.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const maxR = rect.width * 0.36;
        const dx = clientX - cx;
        const dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        const clampedDist = Math.min(maxR, dist);
        const ang = Math.atan2(dy, dx);
        const kx = dist > 0.01 ? Math.cos(ang) * clampedDist : 0;
        const ky = dist > 0.01 ? Math.sin(ang) * clampedDist : 0;
        touchKnob.style.transform = `translate(${kx}px, ${ky}px)`;
        touchInput.active = true;
        touchInput.dx = maxR > 0 ? kx / maxR : 0;
        touchInput.dy = maxR > 0 ? ky / maxR : 0;
      };

      const resetPad = () => {
        touchInput.active = false;
        touchInput.dx = 0;
        touchInput.dy = 0;
        touchKnob.style.transform = 'translate(0px, 0px)';
      };

      touchPad.addEventListener('touchstart', (e) => {
        e.preventDefault();
        sfx.unlock();
        if (e.targetTouches[0]) updatePad(e.targetTouches[0].clientX, e.targetTouches[0].clientY);
      }, { passive: false });

      touchPad.addEventListener('touchmove', (e) => {
        e.preventDefault();
        if (e.targetTouches[0]) updatePad(e.targetTouches[0].clientX, e.targetTouches[0].clientY);
      }, { passive: false });

      touchPad.addEventListener('touchend', resetPad);
      touchPad.addEventListener('touchcancel', resetPad);
    }

    // V13: Pass / Through buttons charge while held (touch) and also work as a normal click on mouse.
    let lastButtonTouchAt = 0;
    const bindChargeButton = (id, through) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        sfx.unlock();
        lastButtonTouchAt = performance.now();
        if (!canUseBallControls() || !controlledPlayer) return;
        if (ball.owner === controlledPlayer) startPassCharge(through);
      }, { passive: false });
      btn.addEventListener('touchend', (e) => {
        e.preventDefault();
        lastButtonTouchAt = performance.now();
        if (passCharge.active && passCharge.through === through && controlledPlayer) {
          releasePassCharge();
        } else if (!through && gameState.phase === 'restart' && restartState.active && restartState.state === 'ready' && restartState.team === v21LocalTeam() && controlledPlayer && controlledPlayer.id === restartState.takerId) {
          takeRestartNow('pass');
        } else if (!through && gameState.phase === 'playing' && controlledPlayer && ball.owner !== controlledPlayer) {
          switchControlledPlayer();
        }
      }, { passive: false });
      btn.addEventListener('touchcancel', () => { cancelPassCharge(); });
      btn.addEventListener('click', () => {
        if (performance.now() - lastButtonTouchAt < 600) return;
        sfx.unlock();
        if (canUseBallControls() && controlledPlayer) {
          if (ball.owner === controlledPlayer) performPass(controlledPlayer, through, 0);
          else if (gameState.phase === 'restart' && !through) takeRestartNow('pass');
          else if (!through) switchControlledPlayer();
        }
      });
    };
    bindChargeButton('touchPass', false);
    bindChargeButton('touchThrough', true);

    document.getElementById('touchSlide').addEventListener('click', () => {
      sfx.unlock();
      if (gameState.phase === 'playing' && controlledPlayer && ball.owner !== controlledPlayer) {
        performSlideTackle(controlledPlayer);
      }
    });

    document.getElementById('touchShoot').addEventListener('touchstart', (e) => {
      e.preventDefault();
      sfx.unlock();
      if (gameState.phase === 'restart' && restartState.active && restartState.state === 'ready' && restartState.team === v21LocalTeam() &&
          controlledPlayer && controlledPlayer.id === restartState.takerId &&
          (restartState.type === 'throw_in' || restartState.type === 'corner' || restartState.type === 'goal_kick')) {
        takeRestartNow('alt');
      } else if (canUseBallControls() && controlledPlayer && ball.owner === controlledPlayer) {
        shotCharge.active = true;
        shotCharge.power = 0.22;
      }
    }, { passive: false });

    document.getElementById('touchShoot').addEventListener('touchend', (e) => {
      e.preventDefault();
      if (shotCharge.active) {
        const pwr = Math.max(0.26, shotCharge.power);
        shotCharge.active = false;
        shotCharge.power = 0;
        if ((gameState.phase === 'playing' || gameState.phase === 'restart') && controlledPlayer && ball.owner === controlledPlayer) {
          performShot(controlledPlayer, pwr);
        }
      }
    }, { passive: false });

    document.getElementById('touchShoot').addEventListener('touchcancel', () => { shotCharge.active = false; shotCharge.power = 0; });
    document.getElementById('touchSprint').addEventListener('touchcancel', () => { touchInput.sprint = false; });
    const touchSprintBtn = document.getElementById('touchSprint');
    touchSprintBtn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      touchInput.sprint = true;
    }, { passive: false });
    touchSprintBtn.addEventListener('touchend', () => {
      touchInput.sprint = false;
    });

    document.getElementById('touchSkill').addEventListener('click', () => {
      sfx.unlock();
      if (gameState.phase === 'playing' && controlledPlayer && ball.owner === controlledPlayer) {
        const skills = ['roulette', 'feint_cut', 'chop_drag', 'rainbow_flick'];
        triggerSkillMove(controlledPlayer, skills[Math.floor(Math.random() * skills.length)]);
      } else if (gameState.phase === 'playing') performStandTackle(controlledPlayer);
    });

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

    // =========================================================================
    // 8. MAIN SIMULATION & ANIMATION LOOP
    // =========================================================================
    let lastTimestamp = 0;

    const replay = { frames: [], t: 0 };
    const KEYS = ['x','y','vx','vy','facingX','facingY','animPhase','kickTimer','skillTimer','skillType','skillDur','slideTimer','diveTimer','diveDirY','stumbleTimer'];
    function record(dt) {
      replay.frames.push({ dt, b: [ball.x, ball.y, ball.z, ball.vx, ball.vy], p: players.map(p => KEYS.map(k => p[k])) });
      let total = replay.frames.reduce((n, f) => n + f.dt, 0);
      while (total > 2.5) total -= replay.frames.shift().dt;
    }
    function stepReplay(dt) {
      replay.t += dt * 0.5;
      let acc = 0;
      const f = replay.frames.find(fr => (acc += fr.dt) >= replay.t);
      if (!f) {
        replay.frames = [];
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
      const setupVisible = !document.getElementById('setupOverlay').classList.contains('hidden');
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
      const overlayPaused = !document.getElementById('setupOverlay').classList.contains('hidden')
        || !document.getElementById('gameoverOverlay').classList.contains('hidden');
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
  