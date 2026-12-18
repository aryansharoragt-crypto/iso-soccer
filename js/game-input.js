// isoSoccer V23 - Pause toggle, canvas resize, keyboard, pointer and touch bindings.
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

