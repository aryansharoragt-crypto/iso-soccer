// ============================================================================
// isoSoccer V21 — Online lobby, waiting room, pause and disconnect UI.
// ============================================================================

function v21InjectUI() {
  const app = document.getElementById('app') || document.body;
  if (!app || document.getElementById('onlineOverlay')) return;
  const html = `
    <div id="onlineOverlay" class="v21-online-overlay hidden" aria-hidden="true">
      <div class="v21-online-panel">
        <div class="v21-online-head">
          <div><div class="v19-kicker">ONLINE PLAY · V23</div><h2 class="v19-title">Online Match</h2></div>
          <button id="onlineCloseBtn" type="button" class="v19-btn">Back</button>
        </div>
        <div class="v21-conn">
          <span id="onlineConnDot" class="v21-conn-dot"></span>
          <span id="onlineConnText" class="v21-conn-text">Not connected</span>
        </div>
        <div id="onlineEntry" class="v21-online-view">
          <p class="v21-online-copy">Play a live 1v1 match. Create a room and share the 5-character code, or enter a friend's code to join.</p>
          <button id="onlineCreateBtn" type="button" class="v19-btn primary v21-online-create">Create Room</button>
          <div class="v21-join-row">
            <input id="onlineCodeInput" class="v21-code-input" type="text" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ROOM CODE" aria-label="Room code">
            <button id="onlineJoinBtn" type="button" class="v19-btn">Join Room</button>
          </div>
          <div id="onlineEntryMsg" class="v21-online-msg" role="status"></div>
          <div class="v21-online-help">Codes use letters and numbers only (no 0, O, 1 or I). Both players pick a team and tactics; the host starts the match.</div>
        </div>
        <div id="onlineRoom" class="v21-online-view hidden">
          <div class="v21-room-top">
            <div><div class="v21-room-label">ROOM CODE</div><div id="onlineRoomCode" class="v21-room-code">-----</div></div>
            <button id="onlineCopyCodeBtn" type="button" class="v19-btn">Copy Code</button>
          </div>
          <div id="onlineRoomStatus" class="v21-room-status" role="status">Waiting for opponent...</div>
          <div class="v21-online-sides">
            <div class="v21-online-side home">
              <div id="onlineSideHomeRole" class="v21-side-role">HOME · YOU</div>
              <div id="onlineSideHomeTeam" class="v21-side-team">—</div>
              <div id="onlineSideHomeTactics" class="v21-side-tactics">—</div>
            </div>
            <div class="v21-online-vs">VS</div>
            <div class="v21-online-side away">
              <div id="onlineSideAwayRole" class="v21-side-role">AWAY · OPPONENT</div>
              <div id="onlineSideAwayTeam" class="v21-side-team">—</div>
              <div id="onlineSideAwayTactics" class="v21-side-tactics">—</div>
            </div>
          </div>
          <div class="v21-online-actions">
            <button id="onlineTeamBtn" type="button" class="v19-btn">Change Team</button>
            <button id="onlineTacticsBtn" type="button" class="v19-btn">Change Tactics</button>
          </div>
          <div class="v21-online-startbox">
            <button id="onlineStartBtn" type="button" class="v19-btn primary">Start Match</button>
            <div id="onlineStartHint" class="v21-online-msg">Waiting for opponent to join...</div>
          </div>
          <div class="v21-online-actions">
            <button id="onlineLeaveBtn" type="button" class="v19-btn">Leave Room</button>
          </div>
        </div>
        <div class="v21-online-footnote">1v1 live · host runs the match · same controls for both players</div>
      </div>
    </div>
    <div id="onlinePauseOverlay" class="v21-pause-overlay hidden" aria-hidden="true">
      <div class="v21-pause-card">
        <div class="v19-kicker">ONLINE MATCH</div>
        <h2 id="onlinePauseTitle" class="v19-title">PAUSED</h2>
        <div id="onlinePauseText" class="v21-pause-text">The match is frozen for both players.</div>
        <div class="v21-pause-actions">
          <button id="onlineResumeBtn" type="button" class="v19-btn primary">Resume Match</button>
          <button id="onlineSubsBtn" type="button" class="v19-btn">Substitutions</button>
          <button id="onlinePauseLeaveBtn" type="button" class="v19-btn">Leave Match</button>
        </div>
      </div>
    </div>
    <div id="onlineDisconnectOverlay" class="v21-disconnect-overlay hidden" aria-hidden="true">
      <div class="v21-pause-card">
        <div class="v19-kicker">ONLINE MATCH</div>
        <h2 id="onlineDisconnectTitle" class="v19-title">OPPONENT DISCONNECTED</h2>
        <div id="onlineDisconnectText" class="v21-pause-text">The other player left the match.</div>
        <div id="onlineDisconnectSub" class="v21-pause-sub"></div>
        <div class="v21-pause-actions">
          <button id="onlineDisconnectBackBtn" type="button" class="v19-btn primary">Back to Menu</button>
        </div>
      </div>
    </div>`;
  app.insertAdjacentHTML('beforeend', html);
}
function v21TeamNameById(id) {
  if (!id) return '—';
  const t = (typeof v20TeamById === 'function' && v20TeamById(id)) || CREW_COLORS.find(x => x.id === id);
  return t ? t.name : '—';
}
function v21SetEntryMsg(text, isError) {
  const el = document.getElementById('onlineEntryMsg');
  if (!el) return;
  el.textContent = text || '';
  el.classList.toggle('error', !!isError);
  el.classList.toggle('ok', !isError && !!text);
}
function v21RefreshOnlineUI() {
  const ov = document.getElementById('onlineOverlay');
  if (!ov) return;
  const inRoom = !!(Net.active && Net.code && Net.roomView);
  const entry = document.getElementById('onlineEntry');
  const room = document.getElementById('onlineRoom');
  if (entry) entry.classList.toggle('hidden', inRoom);
  if (room) room.classList.toggle('hidden', !inRoom);
  const closeBtn = document.getElementById('onlineCloseBtn');
  if (closeBtn) closeBtn.classList.toggle('hidden', inRoom);

  const connText = document.getElementById('onlineConnText');
  const dot = document.getElementById('onlineConnDot');
  let conn = 'Not connected';
  if (Net.disconnected) conn = 'Opponent left';
  else if (Net.offline || (typeof navigator !== 'undefined' && navigator.onLine === false)) conn = 'No internet connection';
  else if (Net.active && Net.connected) conn = Net.pingMs != null ? ('Connected · ' + v21SignalWord(Net.pingMs) + ' · ' + Math.round(Net.pingMs) + ' ms') : 'Connected';
  else if (Net.active) conn = Net.role === 'host' ? 'Waiting for opponent...' : 'Connecting to room...';
  if (connText) connText.textContent = conn;
  if (dot) {
    dot.classList.toggle('ok', !!Net.connected && !Net.disconnected);
    dot.classList.toggle('wait', !!Net.active && !Net.connected && !Net.disconnected);
    dot.classList.toggle('bad', !!Net.disconnected || !!(Net.active && (Net.offline || Net.lastError)));
  }
  ov.dataset.role = Net.role || '';
  ov.dataset.connected = Net.connected ? '1' : '0';
  ov.dataset.room = Net.code || '';

  const codeEl = document.getElementById('onlineRoomCode');
  if (codeEl) codeEl.textContent = Net.code || '-----';
  const statusEl = document.getElementById('onlineRoomStatus');
  if (statusEl) {
    let status = '';
    if (Net.disconnected) status = Net.lastError || 'Opponent left the room.';
    else if (Net.connected) {
      if (Net.role === 'host') {
        status = Net.guestPicks
          ? 'Both players connected. Pick teams and tactics, then start the match.'
          : 'Opponent connected. Waiting for their team pick...';
      } else {
        status = Net.hostPicksReceived
          ? 'Connected. Pick your team and tactics. The host starts the match.'
          : 'Connected. Waiting for host picks...';
      }
    } else if (Net.role === 'host') status = 'Waiting for opponent. Share room code ' + (Net.code || '') + '.';
    else status = 'Joining room ' + (Net.code || '') + '...';
    statusEl.textContent = status;
  }

  const localSide = v21OnlineLocalSide();
  const homeRole = document.getElementById('onlineSideHomeRole');
  const awayRole = document.getElementById('onlineSideAwayRole');
  if (homeRole) homeRole.textContent = localSide === 'home' ? 'HOME · YOU' : 'HOME · HOST';
  if (awayRole) awayRole.textContent = localSide === 'away' ? 'AWAY · YOU' : 'AWAY · OPPONENT';
  let homeTeamId = null, homeTactics = null, awayTeamId = null, awayTactics = null;
  if (Net.role === 'host') {
    homeTeamId = V19Session.homeTeamId; homeTactics = V19Session.tactics.home;
    if (Net.guestPicks) { awayTeamId = Net.guestPicks.awayTeamId; awayTactics = Net.guestPicks.tactics; }
  } else if (Net.role === 'guest') {
    if (Net.hostPicks) { homeTeamId = Net.hostPicks.homeTeamId; homeTactics = Net.hostPicks.tactics; }
    awayTeamId = V19Session.awayTeamId; awayTactics = V19Session.tactics.away;
  }
  const hTeamEl = document.getElementById('onlineSideHomeTeam');
  const aTeamEl = document.getElementById('onlineSideAwayTeam');
  const hTacEl = document.getElementById('onlineSideHomeTactics');
  const aTacEl = document.getElementById('onlineSideAwayTactics');
  if (hTeamEl) hTeamEl.textContent = homeTeamId ? v21TeamNameById(homeTeamId) : 'CHOOSING...';
  if (aTeamEl) aTeamEl.textContent = awayTeamId ? v21TeamNameById(awayTeamId) : 'CHOOSING...';
  if (hTacEl) hTacEl.textContent = homeTactics ? v21TacticsSummary(homeTactics) : '—';
  if (aTacEl) aTacEl.textContent = awayTactics ? v21TacticsSummary(awayTactics) : 'WAITING FOR PICK...';

  const startBtn = document.getElementById('onlineStartBtn');
  const hint = document.getElementById('onlineStartHint');
  const teamBtn = document.getElementById('onlineTeamBtn');
  const tacticsBtn = document.getElementById('onlineTacticsBtn');
  const leaveBtn = document.getElementById('onlineLeaveBtn');
  const canPick = !!Net.active && !Net.disconnected;
  if (teamBtn) teamBtn.disabled = !canPick;
  if (tacticsBtn) tacticsBtn.disabled = !canPick;
  if (leaveBtn) leaveBtn.textContent = (Net.role === 'host' && !Net.connected) ? 'Cancel Room' : 'Leave Room';
  if (startBtn) {
    const isHost = Net.role === 'host';
    startBtn.classList.toggle('hidden', !isHost);
    const ready = isHost && Net.connected && !!Net.guestPicks && !Net.disconnected;
    startBtn.disabled = !ready;
    if (hint) {
      if (!isHost) hint.textContent = Net.hostPicksReceived ? 'Ready. Waiting for host to start the match...' : 'Connected. Waiting for host picks...';
      else if (!Net.connected) hint.textContent = 'Waiting for opponent to join...';
      else if (!Net.guestPicks) hint.textContent = 'Waiting for opponent to pick a team...';
      else hint.textContent = 'Both players ready. Start the match when you want.';
    }
  }
  if (Net.inMatch) ov.classList.add('hidden');
  else if (Net.overlayOpen && !(typeof isV19OverlayOpen === 'function' && isV19OverlayOpen())) {
    ov.classList.remove('hidden');
    ov.setAttribute('aria-hidden', 'false');
  }
}
function v21ShowOnlinePause(title, text) {
  const el = document.getElementById('onlinePauseOverlay');
  if (!el) return;
  const t = document.getElementById('onlinePauseTitle');
  const tx = document.getElementById('onlinePauseText');
  if (t) t.textContent = title || 'PAUSED';
  if (tx) tx.textContent = text || '';
  const subsBtn = document.getElementById('onlineSubsBtn');
  if (subsBtn) {
    const host = Net.role === 'host';
    subsBtn.classList.toggle('hidden', !host);
    if (host) {
      const reason = (typeof subBlockReason === 'function') ? subBlockReason('home') : '';
      subsBtn.disabled = !Net.matchPaused || !!reason;
      subsBtn.title = reason || 'Make a substitution while the match is paused';
    }
  }
  const resume = document.getElementById('onlineResumeBtn');
  if (resume) resume.textContent = (Net.role === 'guest' && Net.pauseReqLocal && !Net.matchPaused) ? 'Cancel Pause Request' : 'Resume Match';
  el.classList.remove('hidden');
  el.setAttribute('aria-hidden', 'false');
}
function v21HideOnlinePause() {
  const el = document.getElementById('onlinePauseOverlay');
  if (el) { el.classList.add('hidden'); el.setAttribute('aria-hidden', 'true'); }
}
function v21ShowDisconnectOverlay(title, text, sub) {
  const el = document.getElementById('onlineDisconnectOverlay');
  if (!el) return;
  const t = document.getElementById('onlineDisconnectTitle');
  const tx = document.getElementById('onlineDisconnectText');
  const sb = document.getElementById('onlineDisconnectSub');
  if (t) t.textContent = title || 'OPPONENT DISCONNECTED';
  if (tx) tx.textContent = text || 'The other player left the match.';
  if (sb) sb.textContent = sub || '';
  el.classList.remove('hidden');
  el.setAttribute('aria-hidden', 'false');
}
function v21HideOnlineOverlaysForMatch() {
  for (const id of ['onlineOverlay', 'onlinePauseOverlay', 'onlineDisconnectOverlay']) {
    const el = document.getElementById(id);
    if (el) { el.classList.add('hidden'); el.setAttribute('aria-hidden', 'true'); }
  }
  Net.overlayOpen = false;
}
function v21OnlineInputBlocked() {
  const ov = document.getElementById('onlineOverlay');
  if (ov && !ov.classList.contains('hidden')) return true;
  const po = document.getElementById('onlinePauseOverlay');
  if (po && !po.classList.contains('hidden')) return true;
  const d = document.getElementById('onlineDisconnectOverlay');
  if (d && !d.classList.contains('hidden')) return true;
  if (Net.inMatch && (Net.matchPaused || Net.disconnected || Net.pauseReqLocal)) return true;
  return false;
}
function v21HandleOnlineEscape() {
  if (isV19OverlayOpen()) {
    closeV19Overlays();
    if (V19Session.gameMode === 'online' && v21OnlineInRoom() && !Net.inMatch) v21OpenOnlineLobby();
    else refreshSetupUI();
    return true;
  }
  const dis = document.getElementById('onlineDisconnectOverlay');
  if (dis && !dis.classList.contains('hidden')) return true;
  const po = document.getElementById('onlinePauseOverlay');
  if (po && !po.classList.contains('hidden')) { v21ToggleOnlinePause(); return true; }
  const ov = document.getElementById('onlineOverlay');
  if (ov && !ov.classList.contains('hidden')) {
    if (Net.active && Net.roomView) v21OnlineExitToMenu();
    else v21CloseLobbyToMenu();
    return true;
  }
  return false;
}
function v21BindUI() {
  const on = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
  const codeInput = document.getElementById('onlineCodeInput');
  if (codeInput) {
    codeInput.addEventListener('input', () => {
      codeInput.value = codeInput.value.toUpperCase().replace(/[^ABCDEFGHJKLMNPQRSTUVWXYZ23456789]/g, '').slice(0, 5);
    });
    codeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); sfx.unlock(); v21JoinRoom(codeInput.value); }
    });
  }
  on('onlineCreateBtn', () => { sfx.unlock(); v21CreateRoom(); });
  on('onlineJoinBtn', () => { sfx.unlock(); v21JoinRoom(codeInput ? codeInput.value : ''); });
  on('onlineCopyCodeBtn', () => {
    if (!Net.code) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(Net.code).catch(() => {});
    } catch (e) {}
    const btn = document.getElementById('onlineCopyCodeBtn');
    if (btn) { btn.textContent = 'Copied!'; setTimeout(() => { btn.textContent = 'Copy Code'; }, 1200); }
  });
  on('onlineTeamBtn', () => { sfx.unlock(); openTeamSelectOverlay(); });
  on('onlineTacticsBtn', () => { sfx.unlock(); openTacticsOverlay(v21OnlineLocalSide()); });
  on('onlineStartBtn', () => { sfx.unlock(); v21StartOnlineMatch(); });
  on('onlineLeaveBtn', () => { sfx.unlock(); v21OnlineExitToMenu(); });
  on('onlineCloseBtn', () => {
    sfx.unlock();
    if (Net.active && Net.roomView) v21OnlineExitToMenu();
    else v21CloseLobbyToMenu();
  });
  on('onlineResumeBtn', () => { sfx.unlock(); v21OnlineResumeClick(); });
  on('onlineSubsBtn', () => { sfx.unlock(); v21HostOnlineSubs(); });
  on('onlinePauseLeaveBtn', () => { sfx.unlock(); v21OnlineExitToMenu(); });
  on('onlineDisconnectBackBtn', () => { sfx.unlock(); v21OnlineExitToMenu(); });
  window.addEventListener('offline', v21OnBrowserOffline);
  window.addEventListener('online', () => { Net.offline = false; v21RefreshOnlineUI(); });
}

function injectV21UI() { v21InjectUI(); }
function bindV21UI() { v21BindUI(); }

window.ISO_V23 = Object.assign(window.ISO_V22 || window.ISO_V21 || window.ISO_V20 || {}, {
  version: 'V23',
  onlineTransport: 'supabase-realtime-broadcast-presence',
  supabaseProjectUrl: V21_SUPABASE_URL,
  online: {
    roomCodeAlphabet: V21_ROOM_ALPHABET,
    generateRoomCode: v21GenerateRoomCode,
    normalizeRoomCode: v21NormalizeRoomCode,
    isValidRoomCode: v21IsValidRoomCode,
    state: v21GetOnlineState,
    signalText: v21SignalText,
    openLobby: v21OpenOnlineLobby,
    createRoom: v21CreateRoom,
    joinRoom: v21JoinRoom,
    leaveRoom: v21OnlineExitToMenu,
    exitToMenu: v21OnlineExitToMenu,
    startMatch: v21StartOnlineMatch,
    togglePause: v21ToggleOnlinePause,
    rematch: v21OnlinePlayAgain,
    setTransportFactory: function (fn) { Net.transportFactory = typeof fn === 'function' ? fn : null; },
    _buildSnapshot: v21BuildSnapshot,
    _applySnapshot: function (snap) { v21GuestApplySnapshot(snap); },
    _handleMessage: function (payload) { v21HandleWireMessage(payload); },
    _sendWire: function (payload) { return v21SendWire(payload); },
    _net: Net
  }
});
// V23 keeps the V22 and V21 globals as aliases so older checks keep resolving the online API.
window.ISO_V22 = window.ISO_V23;
window.ISO_V21 = window.ISO_V23;
if (window.ISO_V17) window.ISO_V17.version = 'V23';
