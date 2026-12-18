// isoSoccer V23 - Mode menu, knockout cup, practice, setup screen and pause helpers (V20).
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

