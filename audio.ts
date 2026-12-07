/* Tiny generative dream-pop sound system built with the Web Audio API.
 * Audio is created lazily after a gesture to satisfy browser autoplay rules.
 */
import type { Phase } from './engine'

type Voice = { oscillator: OscillatorNode; gain: GainNode }

export class Sfx {
  muted = false
  musicOn = true
  private audio: AudioContext | null = null
  private master: GainNode | null = null
  private drone: GainNode | null = null
  private droneOsc: OscillatorNode | null = null
  private musicGain: GainNode | null = null
  private musicTimer = 0
  private step = 0
  private voices: Voice[] = []
  private disposed = false

  ensure() {
    if (this.disposed) return
    const AudioCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtor) return
    if (!this.audio) {
      this.audio = new AudioCtor()
      this.master = this.audio.createGain()
      this.master.gain.value = this.muted ? 0 : .55
      this.master.connect(this.audio.destination)

      this.drone = this.audio.createGain()
      this.drone.gain.value = 0
      this.drone.connect(this.master)
      this.droneOsc = this.audio.createOscillator()
      this.droneOsc.type = 'sine'
      this.droneOsc.frequency.value = 55
      this.droneOsc.connect(this.drone)
      this.droneOsc.start()

      this.musicGain = this.audio.createGain()
      this.musicGain.gain.value = 0
      this.musicGain.connect(this.master)
      this.startMusicLoop()
    }
    if (this.audio.state === 'suspended') void this.audio.resume()
  }

  private tone(freq: number, duration: number, type: OscillatorType, volume: number, endFreq?: number) {
    if (!this.audio || !this.master || this.muted) return
    const osc = this.audio.createOscillator()
    const gain = this.audio.createGain()
    const now = this.audio.currentTime
    osc.type = type
    osc.frequency.setValueAtTime(Math.max(20, freq), now)
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration)
    gain.gain.setValueAtTime(.0001, now)
    gain.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), now + .015)
    gain.gain.exponentialRampToValueAtTime(.0001, now + duration)
    osc.connect(gain); gain.connect(this.master)
    osc.start(now); osc.stop(now + duration + .03)
    this.voices.push({ oscillator: osc, gain })
    if (this.voices.length > 24) this.voices.splice(0, 8)
  }

  play(event: string, mass = 0) {
    this.ensure()
    if (this.muted) return
    switch (event) {
      case 'hatch': this.tone(330, .45, 'sine', .12, 660); break
      case 'born':
      case 'egg': this.tone(523, .55, 'triangle', .09, 784); break
      case 'pet': this.tone(500 + Math.random() * 120, .09, 'sine', .035); break
      case 'chomp': this.tone(180, .16, 'triangle', .1, 90); break
      case 'soothe': this.tone(440, .65, 'sine', .08, 330); break
      case 'sing': this.tone(660, .7, 'sine', .08, 880); break
      case 'warning': this.tone(110 + mass * 35, 1.2, 'sawtooth', .055, 42); break
      case 'pop': this.tone(95, .8, 'sawtooth', .18, 28); break
      case 'died': this.tone(260, 1.6, 'sine', .1, 48); break
      case 'wheel': this.tone(220, 1.1, 'triangle', .07, 440); break
    }
  }

  setMuted(value: boolean) {
    this.muted = value
    if (this.master && this.audio) {
      this.master.gain.setTargetAtTime(value ? 0 : .55, this.audio.currentTime, .04)
    }
  }

  setMusicOn(value: boolean) {
    this.musicOn = value
    if (this.musicGain && this.audio) {
      this.musicGain.gain.setTargetAtTime(value && !this.muted ? .16 : 0, this.audio.currentTime, .2)
    }
  }

  setDrone(mass: number) {
    if (!this.audio || !this.drone || !this.droneOsc) return
    const now = this.audio.currentTime
    this.drone.gain.setTargetAtTime(this.muted ? 0 : Math.max(0, Math.min(.12, mass * .085)), now, .25)
    this.droneOsc.frequency.setTargetAtTime(48 + mass * 30, now, .35)
  }

  updateMusic(mass: number, phase: Phase, phaseT: number) {
    if (!this.audio || !this.musicGain) return
    const active = this.musicOn && !this.muted && (phase === 'alive' || phase === 'critical')
    const target = active ? .13 * (1 - Math.min(.55, mass * .38)) : 0
    this.musicGain.gain.setTargetAtTime(target, this.audio.currentTime, .35)
    if (phase === 'critical') {
      this.musicGain.gain.setTargetAtTime(Math.max(0, target * (1 - phaseT / 4)), this.audio.currentTime, .08)
    }
  }

  private startMusicLoop() {
    if (!this.audio || !this.musicGain) return
    const notes = [261.63, 329.63, 392, 493.88, 392, 329.63, 293.66, 392]
    const tick = () => {
      if (!this.audio || this.disposed) return
      const phaseNote = notes[this.step % notes.length]
      if (this.musicOn && !this.muted) {
        this.tone(phaseNote, 1.35, 'sine', .025)
        if (this.step % 4 === 0) this.tone(phaseNote / 2, 2.4, 'triangle', .018)
      }
      this.step++
      this.musicTimer = window.setTimeout(tick, 720)
    }
    this.musicTimer = window.setTimeout(tick, 200)
  }

  dispose() {
    this.disposed = true
    window.clearTimeout(this.musicTimer)
    for (const voice of this.voices) {
      try { voice.oscillator.stop() } catch { /* already stopped */ }
      voice.oscillator.disconnect(); voice.gain.disconnect()
    }
    this.voices = []
    if (this.audio) void this.audio.close()
    this.audio = null
  }
}
