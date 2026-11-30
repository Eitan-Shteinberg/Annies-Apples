import type { SceneStopId } from '../data/shopData';

// Scene-aware spatial acoustics multipliers so crossing the Rothschild doorway feels physically real!
const SCENE_MIX: Record<
  SceneStopId,
  { fan: number; street: number; ceramic: number; guitar: number }
> = {
  corner: { fan: 0.25, street: 1.0, ceramic: 0.14, guitar: 0.28 },
  window: { fan: 1.0, street: 0.78, ceramic: 0.22, guitar: 0.38 },
  inside: { fan: 0.42, street: 0.26, ceramic: 0.95, guitar: 0.88 },
  teawall: { fan: 0.32, street: 0.18, ceramic: 1.0, guitar: 0.95 },
  waiting: { fan: 0.88, street: 0.36, ceramic: 0.78, guitar: 0.76 },
  table: { fan: 0.24, street: 0.44, ceramic: 0.72, guitar: 0.98 },
};

// Procedural Web Audio API soundscape for Annie's Apples
// Layers: soft window fan hum, Rothschild boulevard breeze & birdsong,
// occasional ceramic cup/saucer clinks, original warm acoustic guitar,
// plus tactile tea-pour & cotton-paper sleeve unfold micro-sounds.

class ShopSoundscape {
  private ctx: AudioContext | null = null;
  private fanGain: GainNode | null = null;
  private streetGain: GainNode | null = null;
  private ceramicGain: GainNode | null = null;
  private fxGain: GainNode | null = null;
  private guitarEl: HTMLAudioElement | null = null;
  private guitarFadeTimer: number | null = null;
  private running = false;
  private birdTimer: number | null = null;
  private ceramicTimer: number | null = null;
  private activeScene: SceneStopId = 'corner';
  private baseVols = { fanVol: 0.45, streetVol: 0.52, ceramicVol: 0.45, guitarVol: 0.48 };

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

    // 4. Real recorded Pixabay Music indie-folk fingerpicking acoustic guitar MP3 (works reliably on iOS Safari & desktop!)
    if (!this.guitarEl) {
      const el = new Audio('./audio/indie-folk-guitar.mp3');
      el.loop = true;
      el.preload = 'auto';
      el.volume = 0;
      this.guitarEl = el;
    }

    // 5. Tactile interaction effects bus (tea pour, porcelain clink, cotton sleeve unfold)
    const fxGain = ctx.createGain();
    fxGain.gain.value = 0.28;
    fxGain.connect(master);
    this.fxGain = fxGain;

    this.baseVols = { ...vols };
    this.applySceneMix(0.25);

    this.running = true;
    this.scheduleBird();
    this.scheduleCeramic();

    // Attempt autoplay of recorded guitar; if browser blocks before first gesture, tryResume() unlocks it seamlessly
    this.guitarEl.play().catch(() => {
      // Waiting for first user tap/click
    });

    return ctx.state === 'running' && !this.guitarEl.paused;
  }

  public setScene(scene: SceneStopId) {
    this.activeScene = scene;
    this.applySceneMix(0.75);
  }

  private getTargetGuitarVolume(): number {
    const m = SCENE_MIX[this.activeScene] ?? SCENE_MIX.corner;
    return Math.max(0, Math.min(1, this.baseVols.guitarVol * 0.42 * m.guitar));
  }

  private rampGuitarVolume(durationMs: number) {
    if (!this.guitarEl) return;
    if (this.guitarFadeTimer !== null) clearInterval(this.guitarFadeTimer);
    const target = this.getTargetGuitarVolume();
    const start = this.guitarEl.volume;
    const steps = Math.max(1, Math.round(durationMs / 40));
    let step = 0;
    this.guitarFadeTimer = window.setInterval(() => {
      step++;
      if (!this.guitarEl) {
        if (this.guitarFadeTimer !== null) clearInterval(this.guitarFadeTimer);
        return;
      }
      const p = Math.min(1, step / steps);
      this.guitarEl.volume = Math.max(0, Math.min(1, start + (target - start) * p));
      if (p >= 1 && this.guitarFadeTimer !== null) {
        clearInterval(this.guitarFadeTimer);
        this.guitarFadeTimer = null;
      }
    }, 40);
  }

  private applySceneMix(rampSeconds: number) {
    const m = SCENE_MIX[this.activeScene] ?? SCENE_MIX.corner;
    if (this.ctx) {
      const t = this.ctx.currentTime;
      this.fanGain?.gain.setTargetAtTime(this.baseVols.fanVol * 0.25 * m.fan, t, rampSeconds);
      this.streetGain?.gain.setTargetAtTime(this.baseVols.streetVol * 0.24 * m.street, t, rampSeconds);
      this.ceramicGain?.gain.setTargetAtTime(this.baseVols.ceramicVol * 0.22 * m.ceramic, t, rampSeconds);
    }
    this.rampGuitarVolume(Math.max(160, rampSeconds * 900));
  }

  /** Soft warm tea pouring into ceramic cup followed by a delicate saucer clink */
  public playTeaPourAndClink() {
    if (!this.ctx || !this.fxGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(this.ctx, 1.4, false);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    // Rising resonance mimics a ceramic cup filling with hot tea!
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(1450, now + 1.15);
    filter.Q.value = 3.2;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.45, now + 0.14);
    env.gain.setValueAtTime(0.38, now + 0.95);
    env.gain.exponentialRampToValueAtTime(0.001, now + 1.25);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.fxGain);
    src.start(now);
    src.stop(now + 1.3);

    window.setTimeout(() => this.playCeramicClink(), 1080);
  }

  /** Delicate warm cotton-paper unfold rustle when opening the pastry sleeve */
  public playPaperUnfold() {
    if (!this.ctx || !this.fxGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(this.ctx, 0.5, false);

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(1850, now);
    hp.Q.value = 1.4;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.24, now + 0.06);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    src.connect(hp);
    hp.connect(env);
    env.connect(this.fxGain);
    src.start(now);
    src.stop(now + 0.4);
  }

  public async tryResume(): Promise<boolean> {
    let ctxOk = false;
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        try {
          await this.ctx.resume();
        } catch {
          ctxOk = false;
        }
      }
      ctxOk = this.ctx.state === 'running';
    }
    let guitarOk = true;
    if (this.guitarEl && this.guitarEl.paused) {
      try {
        await this.guitarEl.play();
        this.rampGuitarVolume(650);
        guitarOk = true;
      } catch {
        guitarOk = false;
      }
    }
    return ctxOk && guitarOk;
  }

  public isRunning(): boolean {
    return this.running && this.ctx?.state === 'running' && !(this.guitarEl?.paused ?? false);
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

  public setVolumes(vols: { fanVol: number; streetVol: number; ceramicVol: number; guitarVol: number }) {
    this.baseVols = { ...vols };
    this.applySceneMix(0.15);
  }

  public stop() {
    this.running = false;
    if (this.birdTimer !== null) clearTimeout(this.birdTimer);
    if (this.ceramicTimer !== null) clearTimeout(this.ceramicTimer);
    if (this.guitarFadeTimer !== null) clearInterval(this.guitarFadeTimer);
    this.birdTimer = null;
    this.ceramicTimer = null;
    this.guitarFadeTimer = null;

    if (this.guitarEl) {
      this.guitarEl.pause();
      this.guitarEl.volume = 0;
    }

    if (this.ctx) {
      const c = this.ctx;
      this.ctx = null;
      void c.close();
    }
    this.fanGain = null;
    this.streetGain = null;
    this.ceramicGain = null;
    this.fxGain = null;
  }
}

export const soundscape = new ShopSoundscape();
