// isoSoccer V23 - Public game hooks (window.ISO_V17..ISO_V22) for menus, online sync and tests. Loaded after all game functions exist.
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
