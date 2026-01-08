
class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientOsc: OscillatorNode | null = null;

  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.3;
    this.masterGain.connect(this.ctx.destination);
    this.startAmbient();
  }

  private startAmbient() {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(55, this.ctx.currentTime); // Low A hum
    g.gain.setValueAtTime(0, this.ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.05, this.ctx.currentTime + 5);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start();
    this.ambientOsc = osc;
  }

  playInteraction(type: 'tap' | 'swipe' | 'complete' | 'hover', xPercent: number) {
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const panner = this.ctx.createStereoPanner();
    panner.pan.value = (xPercent * 2) - 1; // Convert 0-1 to -1 to 1
    panner.connect(this.masterGain);

    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.connect(g);
    g.connect(panner);

    const now = this.ctx.currentTime;

    switch (type) {
      case 'tap':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880 + Math.random() * 200, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.1);
        g.gain.setValueAtTime(0.5, now);
        g.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
        break;
      case 'swipe':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(440, now + 0.2);
        g.gain.setValueAtTime(0.3, now);
        g.gain.linearRampToValueAtTime(0, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
        break;
      case 'hover':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1760, now);
        g.gain.setValueAtTime(0, now);
        g.gain.linearRampToValueAtTime(0.02, now + 0.05);
        g.gain.linearRampToValueAtTime(0, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;
      case 'complete':
        const freqs = [440, 554.37, 659.25, 880]; // A Major chord
        freqs.forEach((f, i) => {
          const o = this.ctx!.createOscillator();
          const gn = this.ctx!.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(f, now + i * 0.1);
          gn.gain.setValueAtTime(0, now + i * 0.1);
          gn.gain.linearRampToValueAtTime(0.2, now + i * 0.1 + 0.1);
          gn.gain.exponentialRampToValueAtTime(0.01, now + 2);
          o.connect(gn);
          gn.connect(panner);
          o.start(now + i * 0.1);
          o.stop(now + 2);
        });
        break;
    }
  }

  updateAmbientIntensity(sync: number) {
    if (!this.ambientOsc || !this.ctx) return;
    this.ambientOsc.frequency.setTargetAtTime(55 + sync * 110, this.ctx.currentTime, 0.5);
  }
}

export const sound = new SoundEngine();
