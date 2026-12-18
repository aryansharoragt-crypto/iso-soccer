// isoSoccer V23 - Team select, tactics and countdown UI (V19).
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

