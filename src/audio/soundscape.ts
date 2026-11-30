// Procedural Web Audio API soundscape for Annie's Apples
// Layers: soft window fan hum, Rothschild boulevard breeze & birdsong,
// occasional ceramic cup/saucer clinks, and an optional original warm acoustic guitar ambience.

class ShopSoundscape {
  private ctx: AudioContext | null = null;
  private fanGain: GainNode | null = null;
  private streetGain: GainNode | null = null;
  private ceramicGain: GainNode | null = null;
  private guitarGain: GainNode | null = null;
  private running = false;
  private birdTimer: number | null = null;
  private ceramicTimer: number | null = null;
  private guitarTimer: number | null = null;
  private guitarStep = 0;

  private createNoiseBuffer(ctx: AudioContext, seconds = 4, brown = false): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.025 * white) / 1.025;
        data[i] = last * 3.2;
      } else {
        // gentle pink-ish filtered noise
        last = 0.85 * last + 0.15 * white;
        data[i] = last * 1.8;
      }
    }
    return buffer;
  }

  public start(vols: { fanVol: number; streetVol: number; ceramicVol: number; guitarVol: number }): boolean {
    if (this.running && this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.setVolumes(vols);
      return this.ctx.state === 'running';
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.85, ctx.currentTime + 1.2);
    master.connect(ctx.destination);

    // 1. Soft window fan hum (warm filtered airflow + gentle muted motor fundamental)
    const fanGain = ctx.createGain();
    fanGain.gain.value = vols.fanVol * 0.24;
    fanGain.connect(master);
    this.fanGain = fanGain;

    const fanNoise = ctx.createBufferSource();
    fanNoise.buffer = this.createNoiseBuffer(ctx, 5, true);
    fanNoise.loop = true;
    const fanFilter = ctx.createBiquadFilter();
    fanFilter.type = 'lowpass';
    fanFilter.frequency.value = 210;
    fanNoise.connect(fanFilter);
    fanFilter.connect(fanGain);
    fanNoise.start();

    const motorOsc = ctx.createOscillator();
    motorOsc.type = 'sine';
    motorOsc.frequency.value = 64;
    const motorSubGain = ctx.createGain();
    motorSubGain.gain.value = 0.16;
    motorOsc.connect(motorSubGain);
    motorSubGain.connect(fanGain);
    motorOsc.start();

    // 2. Rothschild boulevard breeze + distant afternoon birdsong
    const streetGain = ctx.createGain();
    streetGain.gain.value = vols.streetVol * 0.22;
    streetGain.connect(master);
    this.streetGain = streetGain;

    const breeze = ctx.createBufferSource();
    breeze.buffer = this.createNoiseBuffer(ctx, 6, false);
    breeze.loop = true;
    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = 'bandpass';
    breezeFilter.frequency.value = 540;
    breezeFilter.Q.value = 0.85;
    // Slow leaf-rustle modulation
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.14;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(breezeFilter.frequency);
    lfo.start();
    breeze.connect(breezeFilter);
    breezeFilter.connect(streetGain);
    breeze.start();

    // 3. Occasional subtle ceramic cup/saucer clinks
    const ceramicGain = ctx.createGain();
    ceramicGain.gain.value = vols.ceramicVol * 0.22;
    ceramicGain.connect(master);
    this.ceramicGain = ceramicGain;

    // 4. Optional original warm fingerpicked nylon-guitar afternoon ambience (original chord loop)
    const guitarGain = ctx.createGain();
    guitarGain.gain.value = vols.guitarVol * 0.2;
    guitarGain.connect(master);
    this.guitarGain = guitarGain;

    this.running = true;
    this.scheduleBird();
    this.scheduleCeramic();
    this.scheduleGuitar();
    return ctx.state === 'running';
  }

  public async tryResume(): Promise<boolean> {
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        return false;
      }
    }
    return this.ctx.state === 'running';
  }

  public isRunning(): boolean {
    return this.running && this.ctx?.state === 'running';
  }

  private scheduleBird() {
    if (!this.running) return;
    const delay = 2800 + Math.random() * 5200;
    this.birdTimer = window.setTimeout(() => {
      this.playBirdChirp();
      this.scheduleBird();
    }, delay);
  }

  private playBirdChirp() {
    if (!this.ctx || !this.streetGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const notes = Math.random() > 0.45 ? 2 : 3;
    const baseFreq = 2300 + Math.random() * 1100;

    for (let i = 0; i < notes; i++) {
      const t = now + i * 0.13;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * (1.22 + Math.random() * 0.14), t + 0.055);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.96, t + 0.11);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.18, t + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);

      osc.connect(env);
      env.connect(this.streetGain);
      osc.start(t);
      osc.stop(t + 0.13);
    }
  }

  private scheduleCeramic() {
    if (!this.running) return;
    const delay = 5200 + Math.random() * 8800;
    this.ceramicTimer = window.setTimeout(() => {
      this.playCeramicClink();
      this.scheduleCeramic();
    }, delay);
  }

  private playCeramicClink() {
    if (!this.ctx || !this.ceramicGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    // Porcelain cup gently touching saucer: two short resonant partials
    const partials = [2140 + Math.random() * 180, 3920 + Math.random() * 260];
    partials.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const env = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(idx === 0 ? 0.22 : 0.1, now + 0.004);
      env.gain.exponentialRampToValueAtTime(0.0001, now + (idx === 0 ? 0.16 : 0.09));
      osc.connect(env);
      env.connect(this.ceramicGain!);
      osc.start(now);
      osc.stop(now + 0.18);
    });
  }

  private scheduleGuitar() {
    if (!this.running) return;
    // Original, calm afternoon fingerpicking arpeggio (Dmaj9 -> Bm7 -> Gmaj7 -> A6)
    const chords = [
      [146.83, 220.0, 293.66, 369.99, 329.63, 293.66], // Dmaj9
      [123.47, 185.0, 246.94, 293.66, 369.99, 246.94], // Bm7
      [98.0, 196.0, 246.94, 369.99, 293.66, 246.94], // Gmaj7
      [110.0, 220.0, 277.18, 329.63, 369.99, 277.18], // A6
    ];
    const bar = Math.floor(this.guitarStep / 6) % chords.length;
    const noteIdx = this.guitarStep % 6;
    const freq = chords[bar][noteIdx];
    this.guitarStep++;

    this.playWarmPluck(freq);

    const stepMs = 460 + (noteIdx === 5 ? 90 : 0);
    this.guitarTimer = window.setTimeout(() => this.scheduleGuitar(), stepMs);
  }

  private playWarmPluck(freq: number) {
    if (!this.ctx || !this.guitarGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(340, now + 0.85);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.22, now + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

    const h2Gain = this.ctx.createGain();
    h2Gain.gain.value = 0.28;

    osc.connect(filter);
    osc2.connect(h2Gain);
    h2Gain.connect(filter);
    filter.connect(env);
    env.connect(this.guitarGain);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 1.4);
    osc2.stop(now + 1.4);
  }

  public setVolumes(vols: { fanVol: number; streetVol: number; ceramicVol: number; guitarVol: number }) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.fanGain?.gain.setTargetAtTime(vols.fanVol * 0.24, t, 0.15);
    this.streetGain?.gain.setTargetAtTime(vols.streetVol * 0.22, t, 0.15);
    this.ceramicGain?.gain.setTargetAtTime(vols.ceramicVol * 0.22, t, 0.15);
    this.guitarGain?.gain.setTargetAtTime(vols.guitarVol * 0.2, t, 0.15);
  }

  public stop() {
    this.running = false;
    if (this.birdTimer !== null) clearTimeout(this.birdTimer);
    if (this.ceramicTimer !== null) clearTimeout(this.ceramicTimer);
    if (this.guitarTimer !== null) clearTimeout(this.guitarTimer);
    this.birdTimer = null;
    this.ceramicTimer = null;
    this.guitarTimer = null;

    if (this.ctx) {
      const c = this.ctx;
      this.ctx = null;
      void c.close();
    }
    this.fanGain = null;
    this.streetGain = null;
    this.ceramicGain = null;
    this.guitarGain = null;
  }
}

export const soundscape = new ShopSoundscape();
