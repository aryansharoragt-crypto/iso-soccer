// isoSoccer V23 - Fallback 2D player drawing (used only when WebGL is not ready).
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
