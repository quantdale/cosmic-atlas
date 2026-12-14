/**
 * Dreamy Web Audio pentatonic celesta & harp synthesizer for Starlight Storybook.
 * Lazily initializes AudioContext on first user interaction and degrades cleanly
 * if Web Audio is unavailable.
 */
export class CelestialSynth {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private activeTimeouts = new Set<number>();

  isEnabled(): boolean {
    return this.enabled;
  }

  setEnabled(next: boolean): void {
    this.enabled = next;
    if (!next) {
      this.cancelScheduled();
    }
  }

  toggle(): boolean {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') {
      return null;
    }
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) {
        return null;
      }
      this.ctx = new AudioCtor();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  /**
   * Plays a sparkling layered celesta + harp pluck note.
   * @param frequency Note frequency in Hz
   * @param pan Stereo pan from -1 (left) to 1 (right)
   * @param volume Relative gain multiplier (0..1)
   */
  playStarNote(frequency: number, pan = 0, volume = 1): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.18 * volume, now + 0.015);
    masterGain.gain.exponentialRampToValueAtTime(0.045 * volume, now + 0.35);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(frequency * 7, 7200), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(frequency * 2.2, 1100), now + 1.4);

    let destination: AudioNode = ctx.destination;
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-0.75, Math.min(0.75, pan)), now);
      panner.connect(ctx.destination);
      destination = panner;
    }

    filter.connect(masterGain);
    masterGain.connect(destination);

    // Warm harp body (triangle)
    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(frequency, now);
    bodyGain.gain.setValueAtTime(0.65, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 1.7);
    bodyOsc.connect(bodyGain);
    bodyGain.connect(filter);

    // Celesta bell fundamental (sine)
    const bellOsc = ctx.createOscillator();
    const bellGain = ctx.createGain();
    bellOsc.type = 'sine';
    bellOsc.frequency.setValueAtTime(frequency * 2, now);
    bellGain.gain.setValueAtTime(0.28, now);
    bellGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    bellOsc.connect(bellGain);
    bellGain.connect(filter);

    // Crystalline sparkle harmonic (3x slightly detuned)
    const shimmerOsc = ctx.createOscillator();
    const shimmerGain = ctx.createGain();
    shimmerOsc.type = 'sine';
    shimmerOsc.frequency.setValueAtTime(frequency * 3.004, now);
    shimmerGain.gain.setValueAtTime(0.11, now);
    shimmerGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    shimmerOsc.connect(shimmerGain);
    shimmerGain.connect(filter);

    bodyOsc.start(now);
    bellOsc.start(now);
    shimmerOsc.start(now);

    const stopTime = now + 1.95;
    bodyOsc.stop(stopTime);
    bellOsc.stop(stopTime);
    shimmerOsc.stop(stopTime);
  }

  /**
   * Soft 3-note ascending bloom when entering a new realm.
   */
  playRealmChime(frequencies: readonly number[]): void {
    if (!this.enabled || frequencies.length === 0) return;
    const picks = [frequencies[0], frequencies[2], frequencies[4]].filter(
      (f): f is number => typeof f === 'number'
    );
    picks.forEach((freq, idx) => {
      const id = window.setTimeout(() => {
        this.activeTimeouts.delete(id);
        this.playStarNote(freq, (idx - 1) * 0.35, 0.52);
      }, idx * 105);
      this.activeTimeouts.add(id);
    });
  }

  /**
   * Plays a sparkling arpeggio across all stars in a constellation.
   * Returns a cancel function.
   */
  playConstellationMelody(
    notes: readonly { readonly frequency: number; readonly x: number }[],
    onStep?: (index: number) => void,
    onDone?: () => void
  ): () => void {
    this.cancelScheduled();
    const localIds: number[] = [];
    const stepMs = 240;

    notes.forEach((note, idx) => {
      const id = window.setTimeout(() => {
        this.activeTimeouts.delete(id);
        const pan = (note.x / 100) * 1.4 - 0.7;
        this.playStarNote(note.frequency, pan, 0.95);
        onStep?.(idx);
      }, idx * stepMs);
      localIds.push(id);
      this.activeTimeouts.add(id);
    });

    // Final shimmering octave echo of the top note
    const last = notes[notes.length - 1];
    if (last) {
      const echoId = window.setTimeout(() => {
        this.activeTimeouts.delete(echoId);
        this.playStarNote(last.frequency * 1.5, 0, 0.55);
      }, notes.length * stepMs + 110);
      localIds.push(echoId);
      this.activeTimeouts.add(echoId);
    }

    const doneId = window.setTimeout(() => {
      this.activeTimeouts.delete(doneId);
      onDone?.();
    }, notes.length * stepMs + 520);
    localIds.push(doneId);
    this.activeTimeouts.add(doneId);

    return () => {
      for (const id of localIds) {
        window.clearTimeout(id);
        this.activeTimeouts.delete(id);
      }
    };
  }

  /**
   * Celebratory major-9th celesta flourish for stamping a cosmic postcard
   * or completing a constellation.
   */
  playStampFanfare(): void {
    if (!this.enabled) return;
    const chord = [523.25, 659.25, 783.99, 987.77, 1174.66];
    chord.forEach((freq, idx) => {
      const id = window.setTimeout(() => {
        this.activeTimeouts.delete(id);
        this.playStarNote(freq, (idx - 2) * 0.25, 0.72);
      }, idx * 72);
      this.activeTimeouts.add(id);
    });
  }

  cancelScheduled(): void {
    for (const id of this.activeTimeouts) {
      window.clearTimeout(id);
    }
    this.activeTimeouts.clear();
  }

  dispose(): void {
    this.cancelScheduled();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
