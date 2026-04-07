let audioContext: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null

  if (!audioContext) {
    audioContext = new AudioContext()
  }

  return audioContext
}

export function playNotificationSound() {
  if (typeof window === 'undefined') return
  if (document.visibilityState !== 'visible') return

  const ctx = getAudioContext()
  if (!ctx) return

  try {
    // Resume context if suspended (autoplay policy)
    if (ctx.state === 'suspended') {
      ctx.resume()
    }

    const now = ctx.currentTime

    // Two-tone notification beep (pleasant chord)
    const duration = 0.25

    // First tone — 880Hz
    const osc1 = ctx.createOscillator()
    osc1.type = 'sine'
    osc1.frequency.value = 880

    // Second tone — 1108Hz (major third above)
    const osc2 = ctx.createOscillator()
    osc2.type = 'sine'
    osc2.frequency.value = 1108

    // Gain envelope: quick attack, smooth decay
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(0.3, now + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.01, now + duration)

    osc1.connect(gain)
    osc2.connect(gain)
    gain.connect(ctx.destination)

    osc1.start(now)
    osc2.start(now)
    osc1.stop(now + duration)
    osc2.stop(now + duration)
  } catch {
    // Audio not supported
  }
}
