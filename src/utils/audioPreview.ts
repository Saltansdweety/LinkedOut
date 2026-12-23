import { ArtistRole } from '../types';

/**
 * Lightweight Web Audio groove synthesizer so visitors can preview
 * each collaborator's sonic lane and exact BPM directly in the browser.
 */
class AudioPreviewEngine {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private activeId: string | null = null;
  private step = 0;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public stop(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    this.activeId = null;
    this.step = 0;
  }

  public isPlaying(id: string): boolean {
    return this.activeId === id;
  }

  public play(id: string, role: ArtistRole, bpm: number): void {
    this.stop();
    const ctx = this.ensureContext();
    this.activeId = id;
    this.step = 0;

    // 16th-note step duration in ms
    const stepMs = Math.max(70, (60 / bpm / 4) * 1000);

    const tick = () => {
      if (this.activeId !== id) return;
      const now = ctx.currentTime;
      const s = this.step % 16;

      if (role === 'producer') {
        // Trap 808 + crisp hats + dark pad pluck (138 BPM feel)
        if (s === 0 || s === 6 || s === 10) this.playKick(ctx, now, 115, 42, 0.34, 0.28);
        if (s === 8) this.playSnare(ctx, now, 0.16, 1800);
        if (s % 2 === 0 || s === 11 || s === 15) this.playHat(ctx, now, s === 11 || s === 15 ? 0.06 : 0.045);
        const notes = [174.61, 0, 207.65, 0, 261.63, 0, 207.65, 0, 155.56, 0, 207.65, 0, 233.08, 0, 0, 0];
        if (notes[s]) this.playSynth(ctx, now, notes[s], 0.2, 0.075, 'triangle');
      } else if (role === 'singer') {
        // Warm Neo-Soul Rhodes chords + gentle rim (94 BPM feel)
        if (s === 0) this.playChord(ctx, now, [261.63, 311.13, 392.0, 466.16], 1.1, 0.05);
        if (s === 8) this.playChord(ctx, now, [233.08, 293.66, 349.23, 440.0], 1.0, 0.045);
        if (s === 0 || s === 10) this.playKick(ctx, now, 95, 48, 0.22, 0.2);
        if (s === 4 || s === 12) this.playRim(ctx, now, 0.07);
        if (s % 4 === 2) this.playHat(ctx, now, 0.03);
      } else {
        // Dusty Jazz-Rap boom bap + upright bassline (88 BPM feel)
        if (s === 0 || s === 7 || s === 10) this.playKick(ctx, now, 105, 45, 0.26, 0.22);
        if (s === 4 || s === 12) this.playSnare(ctx, now, 0.14, 1400);
        if (s % 2 === 0) this.playHat(ctx, now, 0.035);
        const bass = [110, 0, 0, 130.81, 0, 0, 146.83, 0, 110, 0, 98, 0, 0, 130.81, 0, 0];
        if (bass[s]) this.playSynth(ctx, now, bass[s], 0.28, 0.11, 'sine');
        if (s === 0 || s === 8) this.playChord(ctx, now, [220, 261.63, 329.63, 392], 0.55, 0.032);
      }

      this.step += 1;
    };

    tick();
    this.timer = window.setInterval(tick, stepMs);
  }

  private playKick(
    ctx: AudioContext,
    time: number,
    startFreq: number,
    endFreq: number,
    vol: number,
    dur: number
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, time);
    osc.frequency.exponentialRampToValueAtTime(endFreq, time + dur * 0.7);
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  private playSnare(ctx: AudioContext, time: number, vol: number, freq: number) {
    const bufferSize = Math.floor(ctx.sampleRate * 0.12);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, time);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(time);
  }

  private playHat(ctx: AudioContext, time: number, vol: number) {
    const bufferSize = Math.floor(ctx.sampleRate * 0.04);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6500, time);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(time);
  }

  private playRim(ctx: AudioContext, time: number, vol: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, time);
    osc.frequency.exponentialRampToValueAtTime(380, time + 0.035);
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.05);
  }

  private playSynth(
    ctx: AudioContext,
    time: number,
    freq: number,
    dur: number,
    vol: number,
    type: OscillatorType
  ) {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(950, time);
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  private playChord(ctx: AudioContext, time: number, freqs: number[], dur: number, vol: number) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, time);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    filter.connect(gain);
    gain.connect(ctx.destination);

    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + dur + 0.05);
    });
  }
}

export const audioPreview = new AudioPreviewEngine();
