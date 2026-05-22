let audioContext: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null

  if (!audioContext) {
    audioContext = new AudioContext()
  }

  return audioContext
}

export function initAudio(): void {
  const ctx = getAudioContext()
  if (ctx?.state === 'suspended') {
    ctx.resume()
  }
}

export function playReadyChime() {
  if (typeof window === 'undefined') return

  const ctx = getAudioContext()
  if (!ctx) return

  try {
    if (ctx.state === 'suspended') {
      ctx.resume()
    }

    const now = ctx.currentTime

    // Three-tone ascending chime for attention
    const tones = [
      { freq: 659, start: 0, dur: 0.15 },     // E5
      { freq: 784, start: 0.15, dur: 0.15 },   // G5
      { freq: 1047, start: 0.3, dur: 0.3 },    // C6 (held longer)
    ]

    tones.forEach(({ freq, start, dur }) => {
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = freq

      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0, now + start)
      gain.gain.linearRampToValueAtTime(0.35, now + start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.01, now + start + dur)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now + start)
      osc.stop(now + start + dur)
    })
  } catch {
    // Audio not supported
  }
}

export function announceOrderReady(tokenNumber: string) {
  if (typeof window === 'undefined') return
  if (!('speechSynthesis' in window)) return

  try {
    const utterance = new SpeechSynthesisUtterance(
      `Order ${tokenNumber} is ready for pickup`
    )
    utterance.rate = 0.9
    utterance.pitch = 1.0
    utterance.volume = 1.0

    window.speechSynthesis.speak(utterance)
  } catch {
    // Speech synthesis not supported
  }
}
