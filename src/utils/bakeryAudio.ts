class BakeryAudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private timerId: number | null = null;
  private masterGain: GainNode | null = null;

  public toggle(shouldPlay: boolean): void {
    if (shouldPlay) {
      this.start();
    } else {
      this.stop();
    }
  }

  public start(): void {
    if (this.isPlaying) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
      this.isPlaying = true;

      // Gentle French café acoustic chord progression (Fmaj7 -> Dm7 -> Bbmaj7 -> C7)
      const chords = [
        [349.23, 440.0, 523.25, 659.25],
        [293.66, 349.23, 440.0, 523.25],
        [233.08, 293.66, 349.23, 440.0],
        [261.63, 329.63, 392.0, 466.16],
      ];
      let step = 0;

      const playNote = () => {
        if (!this.isPlaying || !this.ctx || !this.masterGain) return;
        const chord = chords[Math.floor(step / 4) % chords.length];
        const freq = chord[step % chord.length];
        step += 1;

        const osc = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        noteGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
        noteGain.gain.exponentialRampToValueAtTime(0.28, this.ctx.currentTime + 0.08);
        noteGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.15);

        osc.connect(noteGain);
        noteGain.connect(this.masterGain);
        osc.start();
        osc.stop(this.ctx.currentTime + 1.2);
      };

      playNote();
      this.timerId = window.setInterval(playNote, 550);
    } catch {
      this.isPlaying = false;
    }
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
    }
  }
}

export const bakeryAudio = new BakeryAudioEngine();
