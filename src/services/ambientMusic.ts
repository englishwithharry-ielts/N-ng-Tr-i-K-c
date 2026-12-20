export type MusicScene = 'farm' | 'pet_room';
export type MusicTimeOfDay = 'day' | 'sunset' | 'night';

const MUSIC_ENABLED_KEY = 'ntku_music_enabled';
const MUSIC_VOLUME_KEY = 'ntku_music_volume';
const TIME_MODE_KEY = 'ntku_time_mode';

export function resolveCurrentTimeOfDay(): MusicTimeOfDay {
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(TIME_MODE_KEY);
      if (saved === 'day' || saved === 'sunset' || saved === 'night') {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
  }
  const now = new Date();
  const h = now.getHours() + now.getMinutes() / 60;
  if (h >= 6 && h < 16.5) return 'day';
  if (h >= 16.5 && h < 18.5) return 'sunset';
  return 'night';
}

function noteFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class AmbientMusicService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private timer: number | null = null;
  private ambienceTimer: number | null = null;
  private step = 0;
  private enabled = true;
  private volume = 0.42;
  private scene: MusicScene = 'farm';
  private timeOfDay: MusicTimeOfDay = 'day';
  private unlocked = false;
  private listeners = new Set<(state: { enabled: boolean; volume: number }) => void>();

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const savedEnabled = window.localStorage.getItem(MUSIC_ENABLED_KEY);
        if (savedEnabled === '0' || savedEnabled === 'false') {
          this.enabled = false;
        }
        const savedVol = Number(window.localStorage.getItem(MUSIC_VOLUME_KEY));
        if (Number.isFinite(savedVol) && savedVol >= 0 && savedVol <= 1) {
          this.volume = savedVol;
        }
      } catch {
        // ignore storage errors
      }
      this.timeOfDay = resolveCurrentTimeOfDay();
    }
  }

  public subscribe(listener: (state: { enabled: boolean; volume: number }) => void): () => void {
    this.listeners.add(listener);
    listener({ enabled: this.enabled, volume: this.volume });
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    const snap = { enabled: this.enabled, volume: this.volume };
    this.listeners.forEach(fn => fn(snap));
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public getVolume(): number {
    return this.volume;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.value = 2600;
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.filterNode.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {
        // wait for next gesture
      });
    }
    this.unlocked = true;
    this.syncGain(0.6);
    if (this.enabled) {
      this.startLoop();
    }
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(MUSIC_ENABLED_KEY, enabled ? '1' : '0');
      } catch {
        // ignore
      }
    }
    if (enabled && this.unlocked) {
      const ctx = this.ensureContext();
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      this.startLoop();
      this.syncGain(0.4);
    } else {
      this.syncGain(0.35);
      this.stopLoop();
    }
    this.emit();
  }

  public setVolume(vol: number) {
    const clamped = Math.max(0, Math.min(1, vol));
    this.volume = clamped;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(MUSIC_VOLUME_KEY, String(clamped));
      } catch {
        // ignore
      }
    }
    this.syncGain(0.12);
    this.emit();
  }

  public setScene(scene: MusicScene) {
    if (this.scene === scene) return;
    this.scene = scene;
    this.step = 0;
    this.updateFilter();
    if (this.enabled && this.unlocked) {
      this.stopLoop();
      this.startLoop();
    }
  }

  public setTimeOfDay(time: MusicTimeOfDay) {
    if (this.timeOfDay === time) return;
    this.timeOfDay = time;
    this.updateFilter();
    if (this.enabled && this.unlocked && this.scene === 'farm') {
      this.stopLoop();
      this.startLoop();
    }
  }

  private updateFilter() {
    if (!this.ctx || !this.filterNode) return;
    const now = this.ctx.currentTime;
    const targetFreq =
      this.scene === 'pet_room'
        ? 2200
        : this.timeOfDay === 'day'
        ? 3400
        : this.timeOfDay === 'sunset'
        ? 1650
        : 1350;
    this.filterNode.frequency.cancelScheduledValues(now);
    this.filterNode.frequency.setTargetAtTime(targetFreq, now, 0.35);
  }

  private syncGain(fadeSec = 0.25) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const target = this.enabled && this.unlocked ? this.volume * 0.26 : 0;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, Math.max(0.05, fadeSec * 0.4));
  }

  private stopLoop() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ambienceTimer !== null) {
      window.clearInterval(this.ambienceTimer);
      this.ambienceTimer = null;
    }
  }

  private startLoop() {
    if (typeof window === 'undefined' || this.timer !== null) return;
    this.updateFilter();
    this.syncGain(0.5);

    const intervalMs =
      this.scene === 'pet_room'
        ? 680
        : this.timeOfDay === 'day'
        ? 490
        : this.timeOfDay === 'sunset'
        ? 860
        : 760;

    this.playCurrentStep();
    this.timer = window.setInterval(() => {
      if (!this.enabled || !this.unlocked || document.visibilityState === 'hidden') return;
      this.playCurrentStep();
    }, intervalMs);

    this.ambienceTimer = window.setInterval(() => {
      if (!this.enabled || !this.unlocked || document.visibilityState === 'hidden') return;
      if (this.scene !== 'farm') return;
      if (this.timeOfDay === 'day' && Math.random() < 0.65) {
        this.playBirdChirp();
      } else if (this.timeOfDay === 'night' && Math.random() < 0.72) {
        this.playCricketChirp();
      }
    }, 3400);
  }

  private playTone(
    midi: number,
    duration: number,
    peakGain: number,
    type: OscillatorType = 'sine',
    delay = 0,
    harmonicGain = 0
  ) {
    const ctx = this.ctx;
    const dest = this.filterNode;
    if (!ctx || !dest || ctx.state !== 'running') return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(noteFreq(midi), now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peakGain), now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.04);

    if (harmonicGain > 0) {
      const overtone = ctx.createOscillator();
      const oGain = ctx.createGain();
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(noteFreq(midi + 12), now);
      oGain.gain.setValueAtTime(0.0001, now);
      oGain.gain.exponentialRampToValueAtTime(harmonicGain, now + 0.015);
      oGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.55);
      overtone.connect(oGain);
      oGain.connect(dest);
      overtone.start(now);
      overtone.stop(now + duration * 0.6);
    }
  }

  private playCurrentStep() {
    if (this.scene === 'pet_room') {
      // Cozy Adorable Home kalimba/piano loop (Fmaj7 - Cmaj7 - Dm7 - Am7)
      const chords: number[][] = [
        [53, 57, 60, 64],
        [48, 55, 59, 64],
        [50, 57, 60, 65],
        [45, 52, 55, 60],
      ];
      const melody: (number | null)[] = [
        72, null, 69, 72, 74, null, 72, null,
        67, null, 64, 67, 69, null, 64, null,
      ];
      const chordIdx = Math.floor(this.step / 4) % chords.length;
      const inBar = this.step % 4;
      if (inBar === 0) {
        chords[chordIdx].forEach((n, i) => {
          this.playTone(n, 2.3, 0.16, 'triangle', i * 0.075, 0.04);
        });
      }
      const m = melody[this.step % melody.length];
      if (m !== null) {
        this.playTone(m, 1.35, 0.22, 'sine', 0, 0.08);
      }
    } else if (this.timeOfDay === 'day') {
      // Bright acoustic/music-box morning arpeggio (C - G - Am - F)
      const arp: number[][] = [
        [60, 64, 67, 72, 67, 64, 72, 76],
        [55, 59, 62, 67, 71, 67, 62, 67],
        [57, 60, 64, 69, 72, 69, 64, 60],
        [53, 57, 60, 65, 69, 65, 60, 64],
      ];
      const bar = Math.floor(this.step / 8) % arp.length;
      const idx = this.step % 8;
      const note = arp[bar][idx];
      this.playTone(note, 0.85, idx % 2 === 0 ? 0.2 : 0.13, 'triangle', 0, 0.07);
      if (idx === 0) {
        this.playTone(note - 12, 1.9, 0.18, 'sine');
      }
      if (idx === 4 && Math.random() < 0.7) {
        this.playTone(note + 12, 0.9, 0.1, 'sine', 0.02, 0.04);
      }
    } else if (this.timeOfDay === 'sunset') {
      // Slow warm lo-fi electric piano chords (Fmaj7 - Em7 - Dm7 - Cmaj7)
      const chords: number[][] = [
        [53, 57, 60, 64, 69],
        [52, 55, 59, 62, 67],
        [50, 53, 57, 60, 64],
        [48, 52, 55, 59, 64],
      ];
      const bar = Math.floor(this.step / 4) % chords.length;
      const sub = this.step % 4;
      if (sub === 0) {
        chords[bar].forEach((n, i) => {
          this.playTone(n, 3.0, 0.14, 'sine', i * 0.045, 0.02);
        });
      } else if (sub === 2) {
        const top = chords[bar][chords[bar].length - 1];
        this.playTone(top + (bar % 2 === 0 ? 2 : 0), 1.6, 0.11, 'triangle', 0, 0.03);
      }
    } else {
      // Soft night lullaby music-box (Am - F - C - G)
      const lullaby: (number | null)[] = [
        69, 72, 76, null, 74, 72, 69, null,
        65, 69, 72, null, 76, 72, 67, null,
      ];
      const bass = [45, 41, 48, 43];
      const idx = this.step % lullaby.length;
      const n = lullaby[idx];
      if (idx % 4 === 0) {
        this.playTone(bass[Math.floor(idx / 4) % bass.length], 2.5, 0.13, 'sine');
      }
      if (n !== null) {
        this.playTone(n, 1.5, 0.15, 'sine', 0, 0.07);
      }
    }
    this.step = (this.step + 1) % 256;
  }

  private playBirdChirp() {
    const ctx = this.ctx;
    const dest = this.masterGain;
    if (!ctx || !dest || ctx.state !== 'running') return;
    const base = 2200 + Math.random() * 700;
    const start = ctx.currentTime;
    const chirps = Math.random() < 0.5 ? 2 : 3;
    for (let i = 0; i < chirps; i++) {
      const t = start + i * 0.16;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base * 1.38, t + 0.055);
      osc.frequency.exponentialRampToValueAtTime(base * 0.92, t + 0.11);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.045, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      osc.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + 0.14);
    }
  }

  private playCricketChirp() {
    const ctx = this.ctx;
    const dest = this.masterGain;
    if (!ctx || !dest || ctx.state !== 'running') return;
    const start = ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const t = start + i * 0.085;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(3850 + Math.random() * 160, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.018, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
      osc.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + 0.065);
    }
  }

  // --- Cozy Pet Mini-Game Soft Sound FX ---
  private playSfxTone(freqFrom: number, freqTo: number, duration: number, peak = 0.08, type: OscillatorType = 'sine') {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, now);
    osc.frequency.exponentialRampToValueAtTime(freqTo, now + duration);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(peak, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playHeart() {
    this.playSfxTone(560, 880, 0.14, 0.06, 'sine');
  }

  public playBubblePop() {
    this.playSfxTone(420, 920, 0.09, 0.055, 'sine');
  }

  public playSnip() {
    this.playSfxTone(1100, 480, 0.06, 0.05, 'triangle');
  }

  public playStartle() {
    this.playSfxTone(380, 210, 0.18, 0.065, 'triangle');
  }
}

export const ambientMusic = new AmbientMusicService();
