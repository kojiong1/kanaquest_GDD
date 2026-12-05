import { AudioSettings } from '../types/game';

const AUDIO_STORAGE_KEY = 'kanaquest_audio_settings_v1';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmTimer: number | null = null;
  private currentTrack: 'none' | 'title' | 'camp' | 'battle' = 'none';
  private stepIndex = 0;
  private settings: AudioSettings = { volume: 65, muted: false };

  constructor() {
    this.loadSettings();
  }

  private loadSettings() {
    try {
      const raw = localStorage.getItem(AUDIO_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AudioSettings>;
        this.settings = {
          volume: typeof parsed.volume === 'number' ? Math.max(0, Math.min(100, parsed.volume)) : 65,
          muted: Boolean(parsed.muted),
        };
      }
    } catch {
      // Ignore storage errors
    }
  }

  private saveSettings() {
    try {
      localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(this.settings));
    } catch {
      // Ignore storage errors
    }
  }

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  public setVolume(volume: number) {
    this.settings.volume = Math.max(0, Math.min(100, Math.round(volume)));
    this.applyGain();
    this.saveSettings();
  }

  public setMuted(muted: boolean) {
    this.settings.muted = muted;
    this.applyGain();
    this.saveSettings();
  }

  public toggleMute(): AudioSettings {
    this.setMuted(!this.settings.muted);
    return this.getSettings();
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
      this.applyGain();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private applyGain() {
    if (!this.masterGain || !this.ctx) return;
    const target = this.settings.muted ? 0 : (this.settings.volume / 100) * 0.45;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.03);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainLevel = 0.25,
    delay = 0,
    slideToFreq?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideToFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainLevel, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playTick() {
    this.playTone(760, 0.06, 'sine', 0.14, 0, 920);
  }

  public playConfirm() {
    this.playTone(523.25, 0.11, 'triangle', 0.18, 0);
    this.playTone(783.99, 0.16, 'triangle', 0.16, 0.06);
  }

  public playError() {
    this.playTone(210, 0.14, 'sawtooth', 0.12, 0, 155);
    this.playTone(165, 0.16, 'triangle', 0.14, 0.08, 120);
  }

  public playSlash() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Crisp noise swoosh for sword slash
    const bufferSize = Math.floor(ctx.sampleRate * 0.18);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(600, now + 0.16);
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);

    // Steel ring harmonic
    this.playTone(1046.5, 0.12, 'triangle', 0.18, 0.01, 520);
    this.playTone(1567.98, 0.14, 'sine', 0.1, 0.03, 980);
  }

  public playMonsterHit() {
    this.playTone(150, 0.22, 'sawtooth', 0.22, 0, 58);
    this.playTone(95, 0.24, 'triangle', 0.28, 0.02, 42);
  }

  public playBossHit() {
    if (this.settings.muted || this.settings.volume === 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;

    // 1. Deep Sub-Bass Drop (115Hz -> 30Hz)
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'triangle';
    subOsc.frequency.setValueAtTime(115, now);
    subOsc.frequency.exponentialRampToValueAtTime(30, now + 0.45);

    subGain.gain.setValueAtTime(0.65, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subOsc.start(now);
    subOsc.stop(now + 0.5);

    // 2. Heavy Low-End Rumble (Sawtooth through Lowpass)
    const rumbleOsc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const rumbleGain = ctx.createGain();

    rumbleOsc.type = 'sawtooth';
    rumbleOsc.frequency.setValueAtTime(68, now);
    rumbleOsc.frequency.exponentialRampToValueAtTime(24, now + 0.42);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, now);
    filter.frequency.exponentialRampToValueAtTime(60, now + 0.42);

    rumbleGain.gain.setValueAtTime(0.45, now);
    rumbleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    rumbleOsc.connect(filter);
    filter.connect(rumbleGain);
    rumbleGain.connect(this.masterGain);
    rumbleOsc.start(now);
    rumbleOsc.stop(now + 0.46);
  }


  public playHeal() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'sine', 0.14, idx * 0.065);
    });
  }

  public playCoin() {
    this.playTone(987.77, 0.09, 'sine', 0.18, 0);
    this.playTone(1318.51, 0.24, 'sine', 0.2, 0.07);
    this.playTone(1975.53, 0.16, 'triangle', 0.06, 0.07);
  }

  public playLevelUp() {
    const fanfare = [
      { f: 523.25, d: 0.14, t: 0 },
      { f: 659.25, d: 0.14, t: 0.11 },
      { f: 783.99, d: 0.14, t: 0.22 },
      { f: 1046.5, d: 0.45, t: 0.34 },
      { f: 783.99, d: 0.14, t: 0.56 },
      { f: 1046.5, d: 0.55, t: 0.7 },
    ];
    fanfare.forEach((n) => {
      this.playTone(n.f, n.d, 'triangle', 0.2, n.t);
      this.playTone(n.f * 0.5, n.d, 'sine', 0.12, n.t);
    });
  }

  public playKanaChime(index = 0) {
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0];
    const freq = pentatonic[index % pentatonic.length];
    this.playTone(freq, 0.28, 'sine', 0.15, 0);
    this.playTone(freq * 2, 0.18, 'triangle', 0.05, 0.02);
  }

  public speakKana(text: string, fallbackIndex = 0) {
    this.playKanaChime(fallbackIndex);
    if (this.settings.muted || this.settings.volume === 0) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ja-JP';
      utter.rate = 0.85;
      utter.volume = Math.max(0.1, Math.min(1, this.settings.volume / 100));
      const voices = window.speechSynthesis.getVoices();
      const jaVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ja'));
      if (jaVoice) {
        utter.voice = jaVoice;
      }
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore Web Speech unavailability
    }
  }

  public startAmbience(track: 'title' | 'camp' | 'battle') {
    if (this.currentTrack === track && this.bgmTimer !== null) return;
    this.stopAmbience();
    this.currentTrack = track;
    this.stepIndex = 0;

    // Gentle procedural JRPG progressions
    const campChords = [
      [220.0, 261.63, 329.63, 440.0], // Am
      [174.61, 220.0, 261.63, 349.23], // F
      [196.0, 246.94, 293.66, 392.0], // G
      [164.81, 246.94, 329.63, 493.88], // Em
    ];

    const battleNotes = [
      220.0, 261.63, 329.63, 293.66,
      246.94, 293.66, 392.0, 329.63,
      196.0, 246.94, 329.63, 293.66,
      174.61, 220.0, 261.63, 329.63,
    ];

    const intervalMs = track === 'battle' ? 420 : 850;

    this.bgmTimer = window.setInterval(() => {
      if (this.settings.muted || this.settings.volume === 0) return;
      if (!this.ctx || this.ctx.state !== 'running') return;

      if (track === 'battle') {
        const note = battleNotes[this.stepIndex % battleNotes.length];
        this.playTone(note, 0.34, 'triangle', 0.055, 0);
        if (this.stepIndex % 4 === 0) {
          this.playTone(note * 0.5, 0.55, 'sine', 0.06, 0);
        }
      } else {
        const chord = campChords[Math.floor(this.stepIndex / 4) % campChords.length];
        const note = chord[this.stepIndex % chord.length];
        this.playTone(note, 0.9, 'sine', 0.05, 0);
        if (this.stepIndex % 4 === 0) {
          this.playTone(chord[0] * 0.5, 1.8, 'triangle', 0.035, 0);
        }
      }

      this.stepIndex += 1;
    }, intervalMs);
  }

  public stopAmbience() {
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.currentTrack = 'none';
  }
}


export const audioEngine = new AudioEngine();
