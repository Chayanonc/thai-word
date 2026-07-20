export class FeedbackService {
  private context: AudioContext | null = null

  unlock() {
    this.getContext()
  }

  correct() {
    this.tone(660, 0.09, 0)
    this.tone(880, 0.12, 0.08)
  }

  incorrect() {
    this.tone(220, 0.12, 0, 'triangle', 0.04)
  }

  complete() {
    this.tone(523, 0.12, 0)
    this.tone(659, 0.12, 0.12)
    this.tone(784, 0.18, 0.24)
  }

  dispose() {
    void this.context?.close()
    this.context = null
  }

  private getContext() {
    if (!this.context) {
      this.context = new AudioContext()
    }
    void this.context.resume()
    return this.context
  }

  private tone(
    frequency: number,
    duration: number,
    delay: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
  ) {
    try {
      const context = this.getContext()
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      const startAt = context.currentTime + delay
      const endAt = startAt + duration

      oscillator.frequency.value = frequency
      oscillator.type = type
      gain.gain.setValueAtTime(0.0001, startAt)
      gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, endAt)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start(startAt)
      oscillator.stop(endAt)
    } catch {
      // เสียงเป็น feedback เสริม เกมยังต้องเล่นต่อได้เมื่อ browser ปิดเสียง
    }
  }
}
