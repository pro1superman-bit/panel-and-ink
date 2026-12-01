/**
 * Lean, zero-copyright Web Audio API synthesizer.
 * Adrenaline katana finisher SFX (whip + 135Hz->28Hz bass drop + steel ring) + ambient loop.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private ambientTimer: number | null = null;
  private noteIdx = 0;

  private getCtx(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  public setEnabled(next: boolean): boolean {
    this.enabled = next;
    if (next) {
      this.getCtx();
      this.playKatanaSlice();
      this.startAmbient();
    } else {
      this.stopAmbient();
    }
    return this.enabled;
  }

  public playKatanaSlice(): void {
    if (!this.enabled) return;
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const len = Math.floor(ctx.sampleRate * 0.34);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8);
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 3.2;
    bp.frequency.setValueAtTime(6800, now);
    bp.frequency.exponentialRampToValueAtTime(720, now + 0.18);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.42, now + 0.018);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    noise.connect(bp).connect(nGain).connect(ctx.destination);
    noise.start(now);

    const sub = ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(135, now + 0.03);
    sub.frequency.exponentialRampToValueAtTime(28, now + 0.44);
    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.001, now + 0.03);
    subGain.gain.linearRampToValueAtTime(0.55, now + 0.048);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    sub.connect(subGain).connect(ctx.destination);
    sub.start(now + 0.03);
    sub.stop(now + 0.5);

    [1860, 2790, 4180].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(f, now + 0.02);
      osc.frequency.exponentialRampToValueAtTime(f * 0.91, now + 0.52);
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 1400;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + 0.02);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.14 : 0.07, now + 0.035);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.54);
      osc.connect(hp).connect(g).connect(ctx.destination);
      osc.start(now + 0.02);
      osc.stop(now + 0.56);
    });
  }

  public playInkTap(): void {
    if (!this.enabled) return;
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.05);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  private startAmbient(): void {
    this.stopAmbient();
    const notes = [293.66, 329.63, 392, 440, 523.25, 440, 392];
    const play = () => {
      if (!this.enabled) return;
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = notes[this.noteIdx++ % notes.length];
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 880;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.03, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
      osc.connect(lp).connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.4);
    };
    play();
    this.ambientTimer = window.setInterval(play, 1550);
  }

  private stopAmbient(): void {
    if (this.ambientTimer !== null) {
      window.clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();
