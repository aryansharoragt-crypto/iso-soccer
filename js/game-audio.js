// isoSoccer V23 - Web Audio sound effects (no external audio files).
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

