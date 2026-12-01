import { scoreSpeech } from './scoring'
import { stopSpeaking } from './tts'

type SpeechRecognitionConstructor = new () => SpeechRecognition

interface SpeechRecognitionAlternative {
  transcript: string
  confidence: number
}

interface SpeechRecognitionResult {
  0: SpeechRecognitionAlternative
  [index: number]: SpeechRecognitionAlternative
  isFinal: boolean
  length: number
}

interface SpeechRecognitionResultList {
  0: SpeechRecognitionResult
  [index: number]: SpeechRecognitionResult
  length: number
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string
}

interface SpeechRecognition extends EventTarget {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  start: () => void
  stop: () => void
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
}

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor
    webkitSpeechRecognition?: SpeechRecognitionConstructor
  }
}

export const isSpeechRecognitionSupported = () =>
  Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)

export const startHoldToScore = (target: string, lang = 'en-US', mode: 'latin' | 'hanzi' | 'pinyin' = 'latin') => {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!Recognition) {
    return {
      stop: () => undefined,
      promise: Promise.reject(new Error('这个浏览器暂时不支持语音识别，请使用 Chrome 或 Edge。')),
    }
  }

  const recognition = new Recognition()
  recognition.lang = lang
  recognition.continuous = true
  recognition.interimResults = true
  recognition.maxAlternatives = 10

  let settled = false
  let stopRequested = false
  let bestScore: ReturnType<typeof scoreSpeech> | null = null
  const timeoutIds: number[] = []
  let noSpeechRetries = 3
  let restartOnEnd = false

  const fallbackScore = () => scoreSpeech(target, '', 0, mode)

  const settle = (resolve: (score: ReturnType<typeof scoreSpeech>) => void, score: ReturnType<typeof scoreSpeech>) => {
    if (settled) return
    settled = true
    timeoutIds.forEach((timeoutId) => window.clearTimeout(timeoutId))
    resolve(score)
  }

  const rememberBestScore = (event: SpeechRecognitionEvent) => {
    for (let resultIndex = 0; resultIndex < event.results.length; resultIndex += 1) {
      const result = event.results[resultIndex]
      for (let alternativeIndex = 0; alternativeIndex < result.length; alternativeIndex += 1) {
        const alternative = result[alternativeIndex]
        const candidate = scoreSpeech(target, alternative.transcript, alternative.confidence, mode)
        if (!bestScore || candidate.score > bestScore.score) bestScore = candidate
      }
    }
  }

  const startRecognition = () => {
    if (settled || stopRequested) return
    try {
      recognition.start()
    } catch {
      // 可能是上一次 recognition 还没完全关闭，等待后重试
      if (!settled && !stopRequested) {
        timeoutIds.push(window.setTimeout(startRecognition, 100))
      }
    }
  }

  /** 主动重启 recognition（先 stop 再在 onend 里 start） */
  const restartRecognition = () => {
    if (settled || stopRequested) return
    restartOnEnd = true
    try {
      recognition.stop()
    } catch {
      // 已经停了，直接重启
      restartOnEnd = false
      startRecognition()
    }
  }

  let stopRecognition = () => undefined
  const promise = new Promise<ReturnType<typeof scoreSpeech>>((resolve, reject) => {
    recognition.onresult = rememberBestScore
    recognition.onerror = (event) => {
      if (event.error === 'no-speech' || event.error === 'audio-capture') {
        // 按住说话模式下 no-speech 很常见（用户还没开口或停顿），自动重启继续监听
        if (noSpeechRetries > 0 && !settled && !stopRequested) {
          noSpeechRetries -= 1
          restartRecognition()
          return
        }
        // 重试用完，如果已有结果就用结果，否则等用户松手时再 settle
        if (!settled && !stopRequested) return
        settle(resolve, bestScore ?? fallbackScore())
        return
      }
      if (event.error === 'aborted') {
        // 用户松手导致的 aborted，不算错误
        if (!settled) settle(resolve, bestScore ?? fallbackScore())
        return
      }
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        if (!settled) reject(new Error('麦克风权限被拒绝，请在浏览器设置中允许使用麦克风。'))
        return
      }
      if (event.error === 'network') {
        // 网络波动，尝试重启
        if (!settled && !stopRequested) {
          restartRecognition()
          return
        }
      }
      if (!settled) reject(new Error(event.error || '语音识别失败，请再试一次。'))
    }
    recognition.onend = () => {
      if (settled) return
      if (restartOnEnd && !stopRequested) {
        restartOnEnd = false
        timeoutIds.push(window.setTimeout(startRecognition, 50))
        return
      }
      if (stopRequested) settle(resolve, bestScore ?? fallbackScore())
    }

    stopRecognition = () => {
      if (settled || stopRequested) return
      stopRequested = true
      try {
        recognition.stop()
      } catch {
        settle(resolve, bestScore ?? fallbackScore())
      }
      // 缩短兜底超时：recognition.stop() 后 onend 通常很快触发，
      // 600ms 兜底足够覆盖异常情况
      timeoutIds.push(window.setTimeout(() => settle(resolve, bestScore ?? fallbackScore()), 600))
    }

    // 按住说话最长 15 秒自动结束
    timeoutIds.push(window.setTimeout(stopRecognition, lang.startsWith('zh') ? 15000 : 12000))
    // 立即停止 TTS，但不延迟启动 recognition —— 用户按住时应尽快调起麦克风
    stopSpeaking()
    startRecognition()
  })

  return { stop: stopRecognition, promise }
}

export const listenAndScore = (target: string, lang = 'en-US', mode: 'latin' | 'hanzi' | 'pinyin' = 'latin') =>
  new Promise<ReturnType<typeof scoreSpeech>>((resolve, reject) => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition) {
      reject(new Error('这个浏览器暂时不支持语音识别，请使用 Chrome 或 Edge。'))
      return
    }

    const recognition = new Recognition()
    const isChinesePractice = lang.startsWith('zh')
    const isShortPinyinPractice = lang.startsWith('zh') && mode === 'pinyin'
    recognition.lang = lang
    recognition.continuous = false
    recognition.interimResults = true
    recognition.maxAlternatives = 10

    let settled = false
    const timeoutIds: number[] = []
    let restartOnEnd = false
    let noSpeechRetries = isChinesePractice ? 1 : 0
    let bestScore: ReturnType<typeof scoreSpeech> | null = null

    const fallbackScore = (): ReturnType<typeof scoreSpeech> => {
      return scoreSpeech(target, '', 0, mode)
    }

    const startRecognition = () => {
      try {
        recognition.start()
      } catch {
        if (!settled) settle(() => resolve(bestScore ?? scoreSpeech(target, '', 0, mode)))
      }
    }

    const settle = (callback: () => void) => {
      if (settled) return
      settled = true
      timeoutIds.forEach((timeoutId) => window.clearTimeout(timeoutId))
      callback()
    }

    const rememberBestScore = (event: SpeechRecognitionEvent) => {
      for (let resultIndex = 0; resultIndex < event.results.length; resultIndex += 1) {
        const result = event.results[resultIndex]
        for (let alternativeIndex = 0; alternativeIndex < result.length; alternativeIndex += 1) {
          const alternative = result[alternativeIndex]
          const candidate = scoreSpeech(target, alternative.transcript, alternative.confidence, mode)
          if (!bestScore || candidate.score > bestScore.score) bestScore = candidate
        }
      }
    }

    recognition.onresult = (event) => {
      rememberBestScore(event)
      const hasFinalResult = Array.from({ length: event.results.length }).some((_, index) => event.results[index].isFinal)
      const finalScore = bestScore
      if (hasFinalResult && finalScore && finalScore.score > 0) {
        settle(() => resolve(finalScore))
        recognition.stop()
      }
    }

    recognition.onerror = (event) => {
      if (event.error === 'no-speech') {
        if (noSpeechRetries > 0 && !settled) {
          noSpeechRetries -= 1
          restartOnEnd = true
          return
        }
        settle(() => resolve(fallbackScore()))
        return
      }
      settle(() => reject(new Error(event.error || '语音识别失败，请再试一次。')))
    }

    recognition.onend = () => {
      if (restartOnEnd && !settled) {
        restartOnEnd = false
        window.setTimeout(startRecognition, 300)
        return
      }
      if (!settled) {
        settle(() => resolve(bestScore ?? fallbackScore()))
      }
    }

    stopSpeaking()
    const timeoutMs = isShortPinyinPractice ? 9000 : isChinesePractice ? 6500 : 7000
    // 先调用 stop()，期望浏览器触发 onend/onerror 来 settle
    timeoutIds.push(window.setTimeout(() => {
      if (!settled) {
        try {
          recognition.stop()
        } catch {
          // 忽略重复 stop，兜底超时会强制 settle
        }
      }
    }, timeoutMs))
    // 硬性兜底：即使 stop() 后浏览器不触发 onend/onerror，也强制 settle，避免 Promise 永久悬挂导致按钮卡死
    timeoutIds.push(window.setTimeout(() => {
      settle(() => resolve(bestScore ?? fallbackScore()))
    }, timeoutMs + 1200))
    startRecognition()
  })
