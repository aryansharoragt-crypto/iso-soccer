// isoSoccer V23 - HUD cache and updateHUD.
    // =========================================================================
    // 7. HUD, MENU CONTROLS, KEYBOARD & TOUCH INPUTS
    // =========================================================================
    // V16: HUD cache - DOM text / classes / styles / html are written only when a value changes
    const _hudEls = {};
    const _hudVals = {};
    const _crewFirstWord = CREW_COLORS.map(t => t.name.split(' ')[0]);
    let _hudStamWidth = '';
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
      _hudText('homeLabel', _crewFirstWord[gameState.homeColorIdx]);
      _hudText('awayLabel', _crewFirstWord[gameState.awayColorIdx]);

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
      const stamWidth = `${stamNow.toFixed(1)}%`; // V18: smooth 0.1 % steps instead of jumping whole %
      if (_hudStamWidth !== stamWidth) { _hudStamWidth = stamWidth; _hudStyle('staminaBar', 'width', stamWidth); }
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
      for (const id in discH) {
        const d = discH[id];
        if (!d) continue;
        if (d.red) homeHtml += '<span style="display:inline-block;width:8px;height:12px;border-radius:1px;margin-right:2px;background:#f43f5e"></span>';
        else if ((d.yellow || 0) > 0) homeHtml += '<span style="display:inline-block;width:8px;height:12px;border-radius:1px;margin-right:2px;background:#facc15"></span>';
      }
      for (const id in discA) {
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

