// ============================================================================
// isoSoccer V21 — Online play transport, room codes and message routing.
// Uses Supabase Realtime broadcast + presence on channel room:<CODE>.
// No login, no secret keys. The Supabase client is created only when a player
// creates or joins a room, so offline modes make zero network calls.
// ============================================================================
const V21_SUPABASE_URL = 'https://gikcrsaodswpveshplzc.supabase.co';
const V21_SUPABASE_KEY = 'sb_publishable_pFotlCHDo_2jgwH97QfNqQ_4NrwZHsi';
const V21_ROOM_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0, O, 1, I
const V21_SKILLS = ['roulette', 'feint_cut', 'chop_drag', 'rainbow_flick'];
const V21_P_FIELDS = [
  'id', 'team', 'role', 'position', 'slot', 'number', 'name',
  'x', 'y', 'vx', 'vy', 'facingX', 'facingY', 'animPhase',
  'kickTimer', 'kickMaxTimer', 'kickPower', 'skillTimer', 'skillType', 'skillDur',
  'slideTimer', 'slideCooldown', 'tackleCooldown', 'stumbleTimer', 'diveTimer', 'diveDirY',
  'stamina', 'staminaRate', 'sprintActive', 'sprintLocked', 'jockeying',
  // V22 movement / first touch / physicality state for matching physics in both browsers
  'gkRecoverTimer', 'firstTouchTimer', 'firstTouchPower', 'firstTouchSide',
  'effortTouchTimer', 'effortTouchPower', 'turnLean', 'brakeLean', 'shield', 'shielding'
];

const Net = {
  active: false,
  role: null,              // 'host' | 'guest'
  code: null,
  peerId: null,
  topic: null,
  transport: null,
  transportFactory: null,  // test hook: returns a transport object
  client: null,
  status: 'idle',          // idle | connecting | subscribed | connected | opponent_left | error
  connected: false,
  offline: false,
  overlayOpen: false,
  roomView: false,
  inMatch: false,
  disconnected: false,
  matchPaused: false,
  pausedBy: null,
  pauseReqLocal: false,
  pingMs: null,
  pingAcc: 0,
  seq: 0,
  lastSnap: null,
  lastSnapAt: 0,
  hostPicks: null,
  guestPicks: null,
  hostPicksReceived: false,
  lastSentHostSig: '',
  lastSentGuestSig: '',
  remoteInput: { rawX: 0, rawY: 0, sprint: false, jockey: false },
  events: [],
  hostSnapshotAcc: 0,
  guestInputAcc: 0,
  handshakeAcc: 0,
  sawOpponent: false,
  opponentPeerId: null,
  opponentRole: null,
  guestGameoverShown: false,
  lastGuestInputAt: 0,
  lastGuestActionAt: 0,
  connectTimer: null,
  intentionalClose: false,
  lastError: null
};

function v21Num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}
function v21ClampNum(v, a, b) { return Math.max(a, Math.min(b, v)); }
function v21NewPeerId() {
  return 'p' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}
function v21GenerateRoomCode() {
  let out = '';
  for (let i = 0; i < 5; i++) out += V21_ROOM_ALPHABET[Math.floor(Math.random() * V21_ROOM_ALPHABET.length)];
  return out;
}
function v21NormalizeRoomCode(raw) {
  return String(raw == null ? '' : raw).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
}
function v21IsValidRoomCode(code) {
  if (typeof code !== 'string' || code.length !== 5) return false;
  for (let i = 0; i < code.length; i++) if (V21_ROOM_ALPHABET.indexOf(code[i]) < 0) return false;
  return true;
}
function v21SanitizeTactics(t) {
  t = (t && typeof t === 'object') ? t : {};
  return {
    formation: validFormationId(t.formation) ? t.formation : 'f3211',
    mentality: TACTIC_MENTALITIES[t.mentality] ? t.mentality : 'balanced',
    pressing: TACTIC_PRESSING[t.pressing] ? t.pressing : 'medium'
  };
}
function v21TacticsSummary(t) {
  if (!t) return 'CHOOSING TACTICS...';
  const st = v21SanitizeTactics(t);
  const f = FORMATIONS[st.formation] || FORMATIONS.f3211;
  return `${f.name} · ${TACTIC_MENTALITIES[st.mentality].name} · ${TACTIC_PRESSING[st.pressing].name} PRESS`;
}
function v21OnlineLocalSide() {
  return (Net.active && Net.role === 'guest') ? 'away' : 'home';
}
function v21OnlineInRoom() {
  return !!(Net.active && Net.code && !Net.inMatch && !Net.disconnected);
}
function v21IsOnlineActiveSession() {
  return !!(Net.active || Net.inMatch || Net.disconnected);
}
function v21LocalTeam() {
  return (Net.active && Net.role === 'guest') ? 'away' : 'home';
}
function v21IsOnlineHost() {
  return !!(Net.active && Net.role === 'host' && Net.inMatch && !Net.disconnected);
}
function v21IsOnlineGuestMatch() {
  return !!(Net.active && Net.role === 'guest' && Net.inMatch && !Net.disconnected);
}
function v21IsHumanControlled(p) {
  return !!p && (p === controlledPlayer || (v21IsOnlineHost() && p === awayControlledPlayer));
}
function v21HumanTakerForTeam(team) {
  if (team === 'home') return controlledPlayer || null;
  if (v21IsOnlineHost() && team === 'away') return awayControlledPlayer || null;
  return null;
}
function v21SwitchAwayControlledPlayer(preferredTarget = null) {
  const outfield = players.filter(p => p.team === 'away' && p.role === 'outfield');
  if (!outfield.length) return;
  if (preferredTarget && outfield.includes(preferredTarget)) { awayControlledPlayer = preferredTarget; return; }
  const cands = outfield
    .filter(p => p !== awayControlledPlayer && !(p.stumbleTimer > 0) && !(p.slideTimer > 0))
    .sort((a, b) => Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y));
  if (cands[0]) awayControlledPlayer = cands[0];
}
function v21QueueEvent(name) {
  if (!(Net.active && Net.role === 'host' && Net.inMatch && !Net.disconnected)) return;
  Net.events.push(name);
  if (Net.events.length > 40) Net.events.splice(0, Net.events.length - 40);
}
function v21SignalWord(ms) {
  if (ms == null) return 'CONNECTED';
  if (ms < 80) return 'EXCELLENT SIGNAL';
  if (ms < 160) return 'GOOD SIGNAL';
  if (ms < 300) return 'FAIR SIGNAL';
  return 'WEAK SIGNAL';
}
function v21SignalText() {
  if (Net.disconnected) return 'OPPONENT LEFT';
  if (!Net.active) return 'NOT CONNECTED';
  if (Net.offline || (typeof navigator !== 'undefined' && navigator.onLine === false)) return 'NO INTERNET CONNECTION';
  if (Net.connected) return Net.pingMs != null ? `${v21SignalWord(Net.pingMs)} · ${Math.round(Net.pingMs)} ms` : 'CONNECTED';
  return Net.role === 'host' ? 'WAITING FOR OPPONENT' : 'CONNECTING';
}
function v21SignalBadgeText() {
  if (!Net.active || Net.disconnected) return 'ONLINE · DISCONNECTED';
  const sig = Net.pingMs != null ? `${v21SignalWord(Net.pingMs)} ${Math.round(Net.pingMs)}MS` : 'CONNECTED';
  return `ONLINE · ROOM ${Net.code || '-----'} · ${sig}`;
}
function v21CurrentHostPicks() {
  return { homeTeamId: V19Session.homeTeamId, tactics: v21SanitizeTactics(V19Session.tactics.home) };
}
function v21CurrentGuestPicks() {
  return { awayTeamId: V19Session.awayTeamId, tactics: v21SanitizeTactics(V19Session.tactics.away) };
}
function v21GetOnlineState() {
  return JSON.parse(JSON.stringify({
    active: Net.active, role: Net.role, code: Net.code, peerId: Net.peerId, status: Net.status,
    connected: Net.connected, inMatch: Net.inMatch, disconnected: Net.disconnected, matchPaused: Net.matchPaused,
    pausedBy: Net.pausedBy, pingMs: Net.pingMs, hostPicks: Net.hostPicks, guestPicks: Net.guestPicks,
    hostPicksReceived: Net.hostPicksReceived, lastError: Net.lastError, seq: Net.seq,
    overlayOpen: Net.overlayOpen, roomView: Net.roomView
  }));
}

// Default Supabase Realtime transport. One channel per room, one client instance.
function v21DefaultTransport(code) {
  if (!window.supabase || typeof window.supabase.createClient !== 'function') throw new Error('Supabase library missing');
  if (!Net.client) {
    Net.client = window.supabase.createClient(V21_SUPABASE_URL, V21_SUPABASE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    });
  }
  const client = Net.client;
  let msgFn = null, presenceFn = null, statusFn = null;
  const channel = client.channel('room:' + code, {
    config: { broadcast: { self: false, ack: true }, presence: { key: Net.peerId || ('p' + Math.random().toString(36).slice(2)) } }
  });
  channel.on('broadcast', { event: 'iso-msg' }, (msg) => {
    if (msgFn) msgFn(msg && msg.payload ? msg.payload : msg);
  });
  channel.on('presence', { event: 'sync' }, () => {
    if (presenceFn) presenceFn();
  });
  return {
    subscribe(cb) { statusFn = cb; channel.subscribe((status, err) => { if (statusFn) statusFn(status, err); }); },
    track(meta) {
      try { const p = channel.track(meta); if (p && p.catch) p.catch(() => {}); return p; }
      catch (e) { return null; }
    },
    send(payload) {
      try {
        const p = channel.send({ type: 'broadcast', event: 'iso-msg', payload: payload });
        if (p && p.catch) p.catch((err) => { Net.lastError = String((err && err.message) || err); });
        return p;
      } catch (e) { Net.lastError = String((e && e.message) || e); return null; }
    },
    presenceState() { try { return channel.presenceState() || {}; } catch (e) { return {}; } },
    onMessage(fn) { msgFn = fn; },
    onPresence(fn) { presenceFn = fn; },
    unsubscribe() { try { client.removeChannel(channel); } catch (e) {} }
  };
}
function v21CreateTransport(code) {
  if (typeof Net.transportFactory === 'function') return Net.transportFactory(code, { role: Net.role, peerId: Net.peerId });
  return v21DefaultTransport(code);
}
function v21SendWire(payload) {
  if (!Net.active || Net.disconnected || !Net.transport) return false;
  if (!payload || typeof payload !== 'object') return false;
  if (!payload.from) payload.from = Net.peerId;
  try { Net.transport.send(payload); return true; }
  catch (e) { Net.lastError = String((e && e.message) || e); return false; }
}
function v21ClearConnectTimeout() {
  if (Net.connectTimer) { try { clearTimeout(Net.connectTimer); } catch (e) {} Net.connectTimer = null; }
}
function v21CloseTransport() {
  v21ClearConnectTimeout();
  Net.intentionalClose = true;
  if (Net.transport) {
    try { Net.transport.unsubscribe(); } catch (e) {}
    Net.transport = null;
  }
  Net.intentionalClose = false;
}
function v21ResetNetState() {
  Net.active = false; Net.role = null; Net.code = null; Net.peerId = null; Net.topic = null;
  Net.status = 'idle'; Net.connected = false; Net.offline = (typeof navigator !== 'undefined' && navigator.onLine === false);
  Net.roomView = false; Net.inMatch = false; Net.disconnected = false; Net.matchPaused = false; Net.pausedBy = null;
  Net.pauseReqLocal = false; Net.pingMs = null; Net.pingAcc = 0; Net.seq = 0; Net.lastSnap = null; Net.lastSnapAt = 0;
  Net.hostPicks = null; Net.guestPicks = null; Net.hostPicksReceived = false;
  Net.lastSentHostSig = ''; Net.lastSentGuestSig = '';
  Net.remoteInput = { rawX: 0, rawY: 0, sprint: false, jockey: false };
  Net.events = []; Net.hostSnapshotAcc = 0; Net.guestInputAcc = 0; Net.handshakeAcc = 0;
  Net.sawOpponent = false; Net.opponentPeerId = null; Net.opponentRole = null;
  Net.guestGameoverShown = false; Net.lastGuestInputAt = 0; Net.lastGuestActionAt = 0;
  Net.lastError = null;
}
function v21MarkConnected(oppPeerId, oppRole) {
  if (!Net.active) return;
  if (oppPeerId) Net.opponentPeerId = oppPeerId;
  if (oppRole) Net.opponentRole = oppRole;
  Net.sawOpponent = true;
  if (!Net.connected) {
    Net.connected = true;
    Net.status = 'connected';
    v21ClearConnectTimeout();
  }
  if (typeof v21RefreshOnlineUI === 'function') v21RefreshOnlineUI();
}

// -------- Handshake messages
function v21SendHostPicks(force) {
  if (!(Net.active && Net.role === 'host') || Net.inMatch || Net.disconnected) return;
  const picks = v21CurrentHostPicks();
  Net.hostPicks = picks;
  const sig = JSON.stringify(picks);
  if (!force && sig === Net.lastSentHostSig) return;
  Net.lastSentHostSig = sig;
  v21SendWire({ t: 'hostPicks', from: Net.peerId, picks: picks });
}
function v21SendGuestPicks(force) {
  if (!(Net.active && Net.role === 'guest') || Net.inMatch || Net.disconnected) return;
  const picks = v21CurrentGuestPicks();
  Net.guestPicks = picks;
  const sig = JSON.stringify(picks);
  if (!force && sig === Net.lastSentGuestSig) return;
  Net.lastSentGuestSig = sig;
  v21SendWire({ t: 'picks', from: Net.peerId, picks: picks });
}
function v21SendHello() {
  if (!(Net.active && Net.role === 'guest') || Net.inMatch || Net.disconnected) return;
  const picks = v21CurrentGuestPicks();
  Net.guestPicks = picks;
  Net.lastSentGuestSig = JSON.stringify(picks);
  v21SendWire({ t: 'hello', from: Net.peerId, role: 'guest', picks: picks });
}
function v21OnLocalPicksChanged(side) {
  if (!Net.active || !Net.code || Net.inMatch || Net.disconnected) return;
  if (V19Session.gameMode !== 'online') return;
  if (side !== v21OnlineLocalSide()) return;
  if (Net.role === 'host') {
    Net.hostPicks = v21CurrentHostPicks();
    v21SendHostPicks(false);
  } else if (Net.role === 'guest') {
    Net.guestPicks = v21CurrentGuestPicks();
    v21SendGuestPicks(false);
  }
  if (typeof v21RefreshOnlineUI === 'function') v21RefreshOnlineUI();
}
function v21HostOnGuestMsg(payload) {
  if (Net.role !== 'host' || Net.disconnected) return;
  if (payload.from && payload.from === Net.peerId) return;
  v21MarkConnected(payload.from, 'guest');
  const pk = payload.picks;
  if (pk && validTeamId(pk.awayTeamId)) {
    const tactics = v21SanitizeTactics(pk.tactics);
    if (pk.awayTeamId === V19Session.homeTeamId) {
      // Same team conflict: keep host home team; guest re-picks after seeing hostPicks.
      Net.guestPicks = null;
      v21SendHostPicks(true);
    } else {
      Net.guestPicks = { awayTeamId: pk.awayTeamId, tactics: tactics };
      const awayT = V19Session.tactics.away || {};
      if (V19Session.awayTeamId !== pk.awayTeamId || JSON.stringify(awayT) !== JSON.stringify(tactics)) {
        V19Session.awayTeamId = pk.awayTeamId;
        V19Session.tactics.away = tactics;
        applySessionToGame();
        saveV19Session();
        refreshTeamSelectUI();
        refreshTacticsUI();
        refreshSetupUI();
        updateHUD();
      }
      v21SendHostPicks(true);
    }
  } else {
    v21SendHostPicks(true);
  }
  if (typeof v21RefreshOnlineUI === 'function') v21RefreshOnlineUI();
}
function v21GuestOnHostPicks(payload) {
  if (Net.role !== 'guest' || Net.inMatch || Net.disconnected) return;
  if (payload.from && payload.from === Net.peerId) return;
  v21MarkConnected(payload.from, 'host');
  const pk = payload.picks;
  if (!pk || !validTeamId(pk.homeTeamId)) return;
  const homeId = pk.homeTeamId;
  const tactics = v21SanitizeTactics(pk.tactics);
  Net.hostPicks = { homeTeamId: homeId, tactics: tactics };
  Net.hostPicksReceived = true;
  let changed = false;
  let collision = false;
  if (V19Session.homeTeamId !== homeId) { V19Session.homeTeamId = homeId; changed = true; }
  if (JSON.stringify(V19Session.tactics.home) !== JSON.stringify(tactics)) {
    V19Session.tactics.home = tactics; changed = true;
  }
  if (V19Session.awayTeamId === homeId) {
    const pool = CREW_COLORS.filter(t => t.id !== homeId);
    const pick = pool[Math.floor(Math.random() * pool.length)] || CREW_COLORS[0];
    V19Session.awayTeamId = pick.id;
    collision = true; changed = true;
  }
  if (changed) {
    applySessionToGame();
    saveV19Session();
    refreshSetupUI();
    refreshTeamSelectUI();
    refreshTacticsUI();
    updateHUD();
    menuNeedsDraw = true;
  }
  Net.guestPicks = v21CurrentGuestPicks();
  if (collision) v21SendGuestPicks(true);
  if (typeof v21RefreshOnlineUI === 'function') v21RefreshOnlineUI();
}
function v21HandleChannelStatus(status, err) {
  if (!Net.active || Net.intentionalClose) return;
  if (status === 'SUBSCRIBED') {
    Net.status = 'subscribed';
    v21ClearConnectTimeout();
    if (Net.transport) {
      try { Net.transport.track({ role: Net.role, peerId: Net.peerId, joinedAt: Date.now() }); } catch (e) {}
    }
    if (Net.role === 'host') v21SendHostPicks(true);
    else v21SendHello();
    v21HandlePresenceSync();
    if (typeof v21RefreshOnlineUI === 'function') v21RefreshOnlineUI();
  } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
    Net.lastError = status + (err && err.message ? ': ' + err.message : '');
    if (Net.connected || Net.inMatch) v21HandleOpponentLeft('Connection lost. ' + Net.lastError);
    else v21OnlineFail('Could not connect to the online service. Check your internet connection and try again.');
  }
}
function v21HandlePresenceSync() {
  if (!Net.active || Net.disconnected || !Net.transport) return;
  const state = Net.transport.presenceState() || {};
  let opp = null;
  for (const key of Object.keys(state)) {
    const metas = state[key] || [];
    for (const m of metas) {
      if (!m || typeof m !== 'object') continue;
      if (m.peerId && m.peerId === Net.peerId) continue;
      if ((m.role === 'host' || m.role === 'guest') && m.role !== Net.role) { opp = m; break; }
    }
    if (opp) break;
  }
  if (opp) {
    const wasConnected = Net.connected;
    Net.sawOpponent = true;
    Net.opponentPeerId = opp.peerId || Net.opponentPeerId;
    Net.opponentRole = opp.role || Net.opponentRole;
    v21MarkConnected(opp.peerId, opp.role);
    if (!wasConnected || !Net.inMatch) {
      if (Net.role === 'host') v21SendHostPicks(true);
      else v21SendHello();
    }
  } else if (Net.sawOpponent) {
    v21HandleOpponentLeft('Opponent left the room.');
  }
  if (typeof v21RefreshOnlineUI === 'function') v21RefreshOnlineUI();
}
function v21HandleWireMessage(payload) {
  if (!payload || typeof payload !== 'object' || !Net.active) return;
  if (payload.from && payload.from === Net.peerId) return;
  switch (payload.t) {
    case 'hello':
    case 'picks':
      if (Net.role === 'host') v21HostOnGuestMsg(payload);
      break;
    case 'hostPicks':
      if (Net.role === 'guest') v21GuestOnHostPicks(payload);
      break;
    case 'start':
      if (Net.role === 'guest') v21GuestOnStart(payload);
      break;
    case 'state':
      if (Net.role === 'guest') v21GuestOnState(payload);
      break;
    case 'rematch':
      if (Net.role === 'guest') v21GuestOnRematch(payload);
      else if (Net.role === 'host') v21HostOnGuestRematch(payload);
      break;
    case 'input':
      if (Net.role === 'host') v21HostOnGuestInput(payload);
      break;
    case 'action':
      if (Net.role === 'host') v21HostOnGuestAction(payload);
      break;
    case 'pause':
      if (Net.role === 'host') v21HostOnPauseRequest(payload);
      break;
    case 'resume':
      if (Net.role === 'host') v21HostOnResumeRequest(payload);
      break;
    case 'leave':
      v21HandleOpponentLeft(typeof payload.reason === 'string' && payload.reason ? payload.reason : 'Opponent left the match.');
      break;
    case 'ping':
      v21SendWire({ t: 'pong', from: Net.peerId, t0: payload.t0 });
      break;
    case 'pong':
      if (payload.t0 != null) {
        const rtt = Math.max(0, Date.now() - Number(payload.t0));
        if (Number.isFinite(rtt)) {
          Net.pingMs = Net.pingMs == null ? rtt : Math.round(Net.pingMs * 0.6 + rtt * 0.4);
          if (typeof v21RefreshOnlineUI === 'function' && !Net.inMatch) v21RefreshOnlineUI();
        }
      }
      break;
    default:
      break;
  }
}
