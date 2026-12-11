export type AudioSourceMode = 'preview' | 'local';

export interface SoundState {
  isPlaying: boolean;
  autoplayBlocked: boolean;
  mode: AudioSourceMode;
  title: string;
  subtitle: string;
  coverSrc: string;
  volume: number;
  sfxEnabled: boolean;
  usingFallbackSynth: boolean;
}

function mtof(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class NightDancerSoundEngine {
  private ctx: AudioContext | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private mediaSource: MediaElementAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private freqBuf: Uint8Array<ArrayBuffer> | null = null;

  private isPlaying = false;
  private autoplayBlocked = false;
  private gestureArmed = false;
  private mode: AudioSourceMode = 'preview';
  private title = 'NIGHT DANCER';
  private subtitle = 'imase · 117 BPM · Gm';
  private coverSrc = './audio/night-dancer-cover.jpg';
  private localUrl: string | null = null;
  private volume = 0.68;
  private sfxEnabled = true;
  private usingFallbackSynth = false;
  private synthTimer: number | null = null;
  private synthStep = 0;

  private listeners = new Set<() => void>();

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  getState(): SoundState {
    return {
      isPlaying: this.isPlaying,
      autoplayBlocked: this.autoplayBlocked,
      mode: this.mode,
      title: this.title,
      subtitle: this.subtitle,
      coverSrc: this.coverSrc,
      volume: this.volume,
      sfxEnabled: this.sfxEnabled,
      usingFallbackSynth: this.usingFallbackSynth,
    };
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.78;
      this.freqBuf = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = this.volume;

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.28;

      this.bgmGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private ensureAudioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioEl) {
      const audio = new Audio('./audio/night-dancer.m4a');
      audio.loop = true;
      audio.crossOrigin = 'anonymous';
      audio.preload = 'auto';
      audio.volume = this.volume;
      this.audioEl = audio;
    }
    return this.audioEl;
  }

  private connectMediaToAnalyser() {
    const ctx = this.ensureContext();
    const audio = this.audioEl;
    if (ctx && audio && this.bgmGain && !this.mediaSource) {
      try {
        this.mediaSource = ctx.createMediaElementSource(audio);
        this.mediaSource.connect(this.bgmGain);
        audio.volume = 1;
      } catch {
        // Keep HTMLAudio direct playback if MediaElementSource fails
      }
    }
  }

  private armFirstGestureUnlock() {
    if (this.gestureArmed || typeof window === 'undefined') return;
    this.gestureArmed = true;

    const unlock = () => {
      this.gestureArmed = false;
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
      window.removeEventListener('touchstart', unlock, true);
      window.removeEventListener('wheel', unlock, true);
      if (!this.isPlaying) {
        void this.play();
      }
    };

    window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    window.addEventListener('keydown', unlock, { capture: true, passive: true });
    window.addEventListener('touchstart', unlock, { capture: true, passive: true });
    window.addEventListener('wheel', unlock, { capture: true, passive: true });
  }

  async tryAutoplay() {
    if (this.isPlaying) return;
    const audio = this.ensureAudioElement();
    if (!audio) return;
    try {
      audio.volume = this.volume;
      await audio.play();
      this.isPlaying = true;
      this.autoplayBlocked = false;
      this.stopFallbackGroove();
      this.notify();
    } catch {
      // Browser autoplay policy blocked unmuted playback before user gesture: arm instant first-gesture unlock
      this.autoplayBlocked = true;
      this.armFirstGestureUnlock();
      this.notify();
    }
  }

  setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
    this.notify();
  }

  setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
    }
    if (this.audioEl && !this.mediaSource) {
      this.audioEl.volume = this.volume;
    }
    this.notify();
  }

  getSpectrum(): Uint8Array | null {
    if (!this.analyser || !this.freqBuf || !this.isPlaying) return null;
    this.analyser.getByteFrequencyData(this.freqBuf);
    return this.freqBuf;
  }

  getBeatEnergy(): number {
    if (!this.isPlaying) return 0;
    const spec = this.getSpectrum();
    if (spec && spec.length >= 6) {
      let sum = 0;
      for (let i = 0; i < 6; i++) sum += spec[i];
      const norm = sum / (6 * 255);
      if (norm > 0.02) return Math.min(1, norm * 1.45);
    }
    const phase = (performance.now() / 1000) * (117 / 60) * Math.PI * 2;
    return 0.25 + 0.35 * (0.5 + 0.5 * Math.cos(phase));
  }

  private playSynthNote(
    freq: number,
    duration: number,
    type: OscillatorType,
    gainLevel: number,
    dest: 'bgm' | 'sfx',
    slideToFreq?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = dest === 'bgm' ? this.bgmGain : this.sfxGain;
    if (!target) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideToFreq), now + duration);
    }
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(Math.max(0.002, gainLevel), now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(g);
    g.connect(target);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private startFallbackGroove() {
    this.stopFallbackGroove();
    this.usingFallbackSynth = true;
    this.synthStep = 0;
    const intervalMs = Math.round((60 / 117 / 2) * 1000);
    const bass = [51, 0, 51, 58, 50, 0, 50, 57, 43, 0, 43, 50, 41, 0, 41, 48];
    const lead = [67, 70, 74, 0, 72, 70, 69, 0, 67, 70, 74, 77, 74, 72, 70, 69];

    const tick = () => {
      const s = this.synthStep % 16;
      if (bass[s] > 0) this.playSynthNote(mtof(bass[s] - 12), 0.22, 'triangle', 0.28, 'bgm');
      if (lead[s] > 0) this.playSynthNote(mtof(lead[s]), 0.2, 'sine', 0.14, 'bgm');
      if (s % 2 === 0) this.playSynthNote(85, 0.07, 'sine', 0.24, 'bgm', 42);
      this.synthStep += 1;
    };
    tick();
    this.synthTimer = window.setInterval(tick, intervalMs);
  }

  private stopFallbackGroove() {
    if (this.synthTimer !== null) {
      clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
    this.usingFallbackSynth = false;
  }

  async play() {
    this.ensureContext();
    const audio = this.ensureAudioElement();
    this.connectMediaToAnalyser();
    if (!audio) {
      this.startFallbackGroove();
      this.isPlaying = true;
      this.autoplayBlocked = false;
      this.notify();
      return;
    }

    try {
      await audio.play();
      this.stopFallbackGroove();
      this.isPlaying = true;
      this.autoplayBlocked = false;
    } catch {
      this.startFallbackGroove();
      this.isPlaying = true;
      this.autoplayBlocked = false;
    }
    this.notify();
  }

  pause() {
    this.audioEl?.pause();
    this.stopFallbackGroove();
    this.isPlaying = false;
    this.autoplayBlocked = false;
    this.notify();
  }

  togglePlay() {
    if (this.isPlaying) {
      this.pause();
    } else {
      void this.play();
    }
  }

  setMode(nextMode: AudioSourceMode) {
    this.mode = nextMode;
    if (nextMode === 'preview' && this.audioEl) {
      this.audioEl.src = './audio/night-dancer.m4a';
      this.title = 'NIGHT DANCER';
      this.subtitle = 'imase · 117 BPM · Gm';
    }
    void this.play();
  }

  loadLocalAudio(file: File) {
    if (this.localUrl) URL.revokeObjectURL(this.localUrl);
    this.localUrl = URL.createObjectURL(file);
    const audio = this.ensureAudioElement();
    if (audio) {
      audio.src = this.localUrl;
      audio.load();
    }
    this.mode = 'local';
    this.title = file.name.replace(/\.[^.]+$/, '') || 'NIGHT DANCER (本地完整版)';
    this.subtitle = '本地音频 · 实时律动同步';
    void this.play();
  }

  // ---- Anime Micro & Ultimate SFX ----
  playHover() {
    if (!this.sfxEnabled) return;
    this.playSynthNote(980, 0.04, 'triangle', 0.06, 'sfx', 1240);
  }

  playClick() {
    if (!this.sfxEnabled) return;
    this.playSynthNote(540, 0.055, 'sine', 0.13, 'sfx', 880);
  }

  playLightboxOpen() {
    if (!this.sfxEnabled) return;
    this.playSynthNote(440, 0.11, 'triangle', 0.12, 'sfx', 880);
    setTimeout(() => this.playSynthNote(660, 0.13, 'sine', 0.11, 'sfx', 1180), 40);
  }

  playDomainSlash() {
    if (!this.sfxEnabled) return;
    this.playSynthNote(210, 0.22, 'sawtooth', 0.14, 'sfx', 980);
    setTimeout(() => this.playSynthNote(720, 0.2, 'triangle', 0.12, 'sfx', 180), 65);
  }

  playUltimateSfx(kind: string) {
    if (!this.sfxEnabled) return;
    if (kind === 'gojo') {
      this.playSynthNote(140, 0.75, 'sine', 0.3, 'sfx', 92);
      setTimeout(() => this.playSynthNote(880, 0.5, 'triangle', 0.18, 'sfx', 1320), 90);
    } else if (kind === 'bocchi') {
      [780, 520, 960, 420, 1120].forEach((f, i) =>
        setTimeout(() => this.playSynthNote(f, 0.07, 'square', 0.12, 'sfx', f * 0.7), i * 50)
      );
    } else if (kind === 'frieren') {
      [523, 659, 784, 1046, 1318].forEach((f, i) =>
        setTimeout(() => this.playSynthNote(f, 0.3, 'sine', 0.15, 'sfx'), i * 65)
      );
    } else {
      // High-impact shonen burst
      this.playSynthNote(120, 0.35, 'sawtooth', 0.26, 'sfx', 680);
      setTimeout(() => this.playSynthNote(640, 0.38, 'triangle', 0.18, 'sfx', 220), 110);
    }
  }

  playGachaSfx(isUr: boolean) {
    if (!this.sfxEnabled) return;
    const notes = isUr ? [523, 659, 784, 1046, 1318, 1568] : [440, 554, 659, 880];
    notes.forEach((f, i) =>
      setTimeout(() => this.playSynthNote(f, 0.24, isUr ? 'triangle' : 'sine', 0.16, 'sfx'), i * 65)
    );
  }
}

export const soundEngine = new NightDancerSoundEngine();
