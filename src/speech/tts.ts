export const stopSpeaking = () => {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel()
}

type SpeakTextOptions = {
  rate?: number
  pitch?: number
}

export const speakText = (text: string, lang = 'en-US', options: SpeakTextOptions = {}) => {
  if (!('speechSynthesis' in window)) {
    return Promise.resolve(false)
  }

  return new Promise<boolean>((resolve) => {
    let settled = false
    const finish = (ok: boolean) => {
      if (settled) return
      settled = true
      window.clearTimeout(timeoutId)
      resolve(ok)
    }

    window.speechSynthesis.cancel()
    window.speechSynthesis.resume()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang
    utterance.rate = options.rate ?? (lang.startsWith('zh') ? 0.92 : 0.82)
    utterance.pitch = options.pitch ?? (lang.startsWith('zh') ? 1.22 : 1.08)
    const timeoutId = window.setTimeout(() => finish(false), Math.max(5000, text.length * 420))
    utterance.onend = () => finish(true)
    utterance.onerror = () => finish(false)

    window.speechSynthesis.speak(utterance)
  })
}

export const speakSequence = (
  parts: Array<{ text: string; lang?: string; options?: SpeakTextOptions }>,
  gapMs = 160,
) => {
  if (!('speechSynthesis' in window) || parts.length === 0) {
    return Promise.resolve(false)
  }

  return new Promise<boolean>((resolve) => {
    const queue = [...parts]
    let activeIndex = 0
    let settled = false

    const finish = (ok: boolean) => {
      if (settled) return
      settled = true
      window.speechSynthesis.cancel()
      resolve(ok)
    }

    const speakNext = () => {
      if (activeIndex >= queue.length) {
        finish(true)
        return
      }

      const part = queue[activeIndex]
      const utterance = new SpeechSynthesisUtterance(part.text)
      const lang = part.lang ?? 'en-US'
      utterance.lang = lang
      utterance.rate = part.options?.rate ?? (lang.startsWith('zh') ? 0.92 : 0.82)
      utterance.pitch = part.options?.pitch ?? (lang.startsWith('zh') ? 1.22 : 1.08)
      utterance.onend = () => {
        activeIndex += 1
        if (activeIndex >= queue.length) {
          finish(true)
          return
        }
        window.setTimeout(speakNext, gapMs)
      }
      utterance.onerror = () => finish(false)

      window.speechSynthesis.cancel()
      window.speechSynthesis.resume()
      window.speechSynthesis.speak(utterance)
    }

    speakNext()
  })
}
