// Audio & Web Speech Service for RoboBuddy

class AudioService {
  private audioCtx: AudioContext | null = null;
  private isMuted: boolean = false;
  private currentUtterance: SpeechSynthesisUtterance | null = null;

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  // Pre-reminder friendly chime (Two-tone uplifting bell)
  public playChime(): void {
    if (this.isMuted) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      // Tone 1
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, now); // D5
      gain1.gain.setValueAtTime(0.25, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.5);

      // Tone 2
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880, now + 0.15); // A5
      gain2.gain.setValueAtTime(0.3, now + 0.15);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.15);
      osc2.stop(now + 0.7);
    } catch (e) {
      console.warn('Audio chime error:', e);
    }
  }

  // Task Completed Fanfare (Upbeat 4-note victory chord)
  public playSuccess(): void {
    if (this.isMuted) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      const start = ctx.currentTime;

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start + idx * 0.1);
        gain.gain.setValueAtTime(0.3, start + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, start + idx * 0.1 + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start + idx * 0.1);
        osc.stop(start + idx * 0.1 + 0.4);
      });
    } catch (e) {
      console.warn('Success audio error:', e);
    }
  }

  // Soft UI tap
  public playTap(): void {
    if (this.isMuted) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.08);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    } catch {
      // Ignore
    }
  }

  // Speak out loud with kid-friendly voice settings
  public speak(
    text: string,
    options?: {
      pitch?: number;
      rate?: number;
      voiceName?: string;
      onEnd?: () => void;
      playChimeFirst?: boolean;
    }
  ): Promise<void> {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        console.warn('Speech synthesis not supported');
        resolve();
        return;
      }

      if (options?.playChimeFirst !== false) {
        this.playChime();
      }

      // Small delay after chime for speech to start cleanly
      setTimeout(() => {
        try {
          window.speechSynthesis.cancel(); // Cancel any ongoing speech

          const utterance = new SpeechSynthesisUtterance(text);
          this.currentUtterance = utterance;

          // Default values for cute, warm persona
          utterance.pitch = options?.pitch ?? 1.25; // Slightly higher pitch for playful friendly robot/buddy
          utterance.rate = options?.rate ?? 0.95; // Clear pacing for kids
          utterance.volume = 1.0;

          // Find suitable voice if specified or choose good English voice
          const voices = window.speechSynthesis.getVoices();
          if (options?.voiceName) {
            const selected = voices.find((v) => v.name === options.voiceName);
            if (selected) utterance.voice = selected;
          } else {
            // Find English female/cheerful voice or default
            const friendlyVoice = voices.find(
              (v) =>
                v.lang.startsWith('en') &&
                (v.name.includes('Samantha') ||
                  v.name.includes('Google') ||
                  v.name.includes('Zira') ||
                  v.name.includes('Victoria') ||
                  v.name.includes('Natural'))
            ) || voices.find((v) => v.lang.startsWith('en'));

            if (friendlyVoice) utterance.voice = friendlyVoice;
          }

          utterance.onend = () => {
            this.currentUtterance = null;
            if (options?.onEnd) options.onEnd();
            resolve();
          };

          utterance.onerror = (err) => {
            console.warn('SpeechSynthesis error:', err);
            this.currentUtterance = null;
            resolve();
          };

          window.speechSynthesis.speak(utterance);
        } catch (err) {
          console.warn('Speak error:', err);
          resolve();
        }
      }, options?.playChimeFirst !== false ? 350 : 0);
    });
  }

  public stopSpeaking(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      this.currentUtterance = null;
    }
  }

  public getAvailableVoices(): SpeechSynthesisVoice[] {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return [];
    }
    return window.speechSynthesis.getVoices();
  }

  // Request browser audio permission unlock
  public unlockAudio(): void {
    const ctx = this.getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
    // Speak empty string to unlock iOS/Android TTS
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0.01;
      window.speechSynthesis.speak(u);
    }
  }
}

export const audioService = new AudioService();
