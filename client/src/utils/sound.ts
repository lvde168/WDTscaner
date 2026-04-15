class AudioAlerts {
  private context: AudioContext | null = null;
  private unlocked = false;

  unlock() {
    if (typeof window === 'undefined') {
      return;
    }

    const AudioContextCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) {
      return;
    }

    this.context ??= new AudioContextCtor();
    if (this.context.state === 'suspended') {
      void this.context.resume();
    }
    this.unlocked = true;
  }

  private beep(
    frequency: number,
    startDelay: number,
    duration: number,
    gainValue: number,
    type: OscillatorType = 'square',
    endFrequency?: number,
  ) {
    if (!this.context || !this.unlocked) {
      return;
    }

    const startAt = this.context.currentTime + startDelay;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startAt);
    if (typeof endFrequency === 'number') {
      oscillator.frequency.exponentialRampToValueAtTime(endFrequency, startAt + duration);
    }
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(gainValue, startAt + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

    oscillator.connect(gain);
    gain.connect(this.context.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.02);
  }

  playSuccess() {
    this.unlock();
    this.beep(1040, 0, 0.12, 0.06, 'triangle');
  }

  playWarning() {
    this.unlock();
    // Short, sharp double-alert tuned for noisy PDA/warehouse environments.
    this.beep(1820, 0, 0.07, 0.24, 'square', 1320);
    this.beep(1680, 0.1, 0.08, 0.28, 'square', 1180);
  }
}

export const audioAlerts = new AudioAlerts();
