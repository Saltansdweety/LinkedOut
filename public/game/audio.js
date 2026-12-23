/**
 * Audio engine for LinkedOut 3D.
 * - Plays real user-supplied MP3 voice lines cleanly.
 * - Synthesizes isolated stem audio previews (Web Audio API) for Lost CD Players
 *   so matching vocal + beat stems feels tactile and musical.
 */

class GameAudio {
  constructor() {
    this.muted = false;
    this.activeVoice = null;
    this.ctx = null;
    this.stemTimer = null;
    this.activeStemKey = null;
    this.step = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopVoice();
      this.stopStem();
    }
    return this.muted;
  }

  stopVoice() {
    if (this.activeVoice) {
      this.activeVoice.pause();
      this.activeVoice.currentTime = 0;
      this.activeVoice = null;
    }
  }

  playVoice(url) {
    if (this.muted || !url) return;
    this.stopVoice();
    this.stopStem();
    const audio = new Audio(url);
    audio.volume = 0.9;
    this.activeVoice = audio;
    audio.play().catch(() => {
      // Ignore autoplay restrictions before user gesture
    });
    audio.addEventListener('ended', () => {
      if (this.activeVoice === audio) this.activeVoice = null;
    });
  }

  stopStem() {
    if (this.stemTimer !== null) {
      window.clearInterval(this.stemTimer);
      this.stemTimer = null;
    }
    this.activeStemKey = null;
    this.step = 0;
  }

  playStemPreview(pairGroup, stemRole, bpm) {
    if (this.muted) return;
    this.stopStem();
    this.stopVoice();
    const ctx = this.ensureContext();
    if (!ctx) return;

    const key = `${pairGroup}:${stemRole}`;
    this.activeStemKey = key;
    this.step = 0;
    const stepMs = Math.max(85, (60 / bpm / 4) * 1000);
    let loops = 0;

    const tick = () => {
      if (this.activeStemKey !== key || this.muted) return;
      const now = ctx.currentTime;
      const s = this.step % 16;

      if (pairGroup === 'hiphop') {
        if (stemRole === 'beat' || stemRole === 'both') {
          if (s === 0 || s === 7 || s === 10) this.kick(ctx, now, 108, 42, 0.25);
          if (s === 4 || s === 12) this.snare(ctx, now, 0.14);
          if (s % 2 === 0) this.hat(ctx, now, 0.04);
        }
        if (stemRole === 'vocal' || stemRole === 'both') {
          const melody = [220, 0, 261.63, 0, 293.66, 0, 261.63, 0, 220, 0, 196, 0, 220, 0, 0, 0];
          if (melody[s]) this.tone(ctx, now, melody[s], 0.16, 0.075, 'triangle');
        }
      } else {
        // Duet / UK Garage Alt-Pop (112 BPM)
        if (stemRole === 'beat' || stemRole === 'both') {
          if (s === 0 || s === 6 || s === 10) this.kick(ctx, now, 118, 48, 0.22);
          if (s === 4 || s === 12) this.snare(ctx, now, 0.11);
          if (s % 2 === 1) this.hat(ctx, now, 0.045);
        }
        if (stemRole === 'vocal' || stemRole === 'both') {
          const notes = [329.63, 0, 392.0, 440.0, 0, 392.0, 329.63, 0, 293.66, 0, 329.63, 0, 392.0, 0, 0, 0];
          if (notes[s]) this.tone(ctx, now, notes[s], 0.22, 0.08, 'sine');
        }
      }

      this.step += 1;
      if (this.step >= 16) {
        this.step = 0;
        loops += 1;
        if (loops >= (stemRole === 'both' ? 2 : 1)) {
          this.stopStem();
        }
      }
    };

    tick();
    this.stemTimer = window.setInterval(tick, stepMs);
  }

  playSfx(type) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (type === 'jump') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.14);
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    } else if (type === 'grab') {
      this.tone(ctx, now, 440, 0.09, 0.08, 'triangle');
      this.tone(ctx, now + 0.06, 587.33, 0.12, 0.08, 'triangle');
    } else if (type === 'match') {
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((f, i) => {
        this.tone(ctx, now + i * 0.055, f, 0.35, 0.085, 'triangle');
      });
    } else if (type === 'warning') {
      this.tone(ctx, now, 220, 0.14, 0.1, 'sawtooth');
      this.tone(ctx, now + 0.14, 175, 0.2, 0.1, 'sawtooth');
    } else if (type === 'bump') {
      this.kick(ctx, now, 160, 50, 0.26);
    } else if (type === 'pitchGood') {
      this.tone(ctx, now, 523.25, 0.18, 0.09, 'triangle');
      this.tone(ctx, now + 0.09, 783.99, 0.28, 0.09, 'triangle');
    } else if (type === 'pitchBad') {
      this.tone(ctx, now, 210, 0.22, 0.08, 'sawtooth');
    }
  }

  kick(ctx, t, start, end, vol) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(start, t);
    osc.frequency.exponentialRampToValueAtTime(end, t + 0.18);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.24);
  }

  snare(ctx, t, vol) {
    const size = Math.floor(ctx.sampleRate * 0.1);
    const buf = ctx.createBuffer(1, size, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < size; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1600;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    src.connect(f);
    f.connect(g);
    g.connect(ctx.destination);
    src.start(t);
  }

  hat(ctx, t, vol) {
    const size = Math.floor(ctx.sampleRate * 0.035);
    const buf = ctx.createBuffer(1, size, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < size; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 6500;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
    src.connect(f);
    f.connect(g);
    g.connect(ctx.destination);
    src.start(t);
  }

  tone(ctx, t, freq, dur, vol, type) {
    const osc = ctx.createOscillator();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    f.type = 'lowpass';
    f.frequency.value = 1400;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(f);
    f.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }
}

export const gameAudio = new GameAudio();
