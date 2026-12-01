import type { SpeechScore } from '../types'

type SpeechScoreMode = 'latin' | 'hanzi' | 'pinyin'

const pinyinToneMap: Record<string, string> = {
  ā: 'a', á: 'a', ǎ: 'a', à: 'a',
  ō: 'o', ó: 'o', ǒ: 'o', ò: 'o',
  ē: 'e', é: 'e', ě: 'e', è: 'e', ê: 'e',
  ī: 'i', í: 'i', ǐ: 'i', ì: 'i',
  ū: 'u', ú: 'u', ǔ: 'u', ù: 'u',
  ǖ: 'v', ǘ: 'v', ǚ: 'v', ǜ: 'v', ü: 'v',
}

export const normalizeSpeechText = (text: string) =>
  text
    .toLowerCase()
    .replace(/[āáǎàōóǒòēéěèêīíǐìūúǔùǖǘǚǜü]/g, (char) => pinyinToneMap[char] ?? char)
    .replace(/[’']/g, '')
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

export const normalizeChineseSpeechText = (text: string) =>
  text
    .replace(/[^\p{Script=Han}]/gu, '')
    .trim()

const levenshtein = (left: string, right: string) => {
  const matrix = Array.from({ length: left.length + 1 }, () =>
    Array.from({ length: right.length + 1 }, () => 0),
  )

  for (let index = 0; index <= left.length; index += 1) matrix[index][0] = index
  for (let index = 0; index <= right.length; index += 1) matrix[0][index] = index

  for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
    for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
      const cost = left[leftIndex - 1] === right[rightIndex - 1] ? 0 : 1
      matrix[leftIndex][rightIndex] = Math.min(
        matrix[leftIndex - 1][rightIndex] + 1,
        matrix[leftIndex][rightIndex - 1] + 1,
        matrix[leftIndex - 1][rightIndex - 1] + cost,
      )
    }
  }

  return matrix[left.length][right.length]
}

export const scoreSpeech = (
  target: string,
  transcript: string,
  confidence = 0.7,
  mode: SpeechScoreMode = 'latin',
): SpeechScore => {
  const normalizedTarget = mode === 'hanzi' ? normalizeChineseSpeechText(target) : normalizeSpeechText(target)
  const normalizedTranscript = mode === 'hanzi' ? normalizeChineseSpeechText(transcript) : normalizeSpeechText(transcript)

  if (mode === 'pinyin') {
    const targetHanzi = normalizeChineseSpeechText(target)
    const transcriptHanzi = normalizeChineseSpeechText(transcript)
    const targetLatin = normalizeSpeechText(target)
    const transcriptLatin = normalizeSpeechText(transcript)
    const hanziMatched = Boolean(targetHanzi && transcriptHanzi && (transcriptHanzi.includes(targetHanzi) || targetHanzi.includes(transcriptHanzi)))
    const latinMatched = Boolean(targetLatin && transcriptLatin && (transcriptLatin.includes(targetLatin) || targetLatin.includes(transcriptLatin)))

    if (hanziMatched || latinMatched) {
      return {
        stars: 3,
        score: 96,
        transcript,
        message: '听到啦！拼音读法很棒，获得 3 颗星！',
      }
    }

    if (!transcriptHanzi && !transcriptLatin) {
      return {
        stars: 0,
        score: 0,
        transcript,
        message: '没有听清楚，再试一次吧。',
      }
    }

    const distance = levenshtein(targetLatin || targetHanzi, transcriptLatin || transcriptHanzi)
    const maxLength = Math.max((targetLatin || targetHanzi).length, (transcriptLatin || transcriptHanzi).length, 1)
    const similarity = 1 - distance / maxLength
    const score = Math.round(Math.min(1, similarity * 0.82 + confidence * 0.18) * 100)
    const stars = score >= 70 ? 2 : 1
    return {
      stars,
      score,
      transcript,
      message: stars === 2 ? '听到你的声音啦，很接近，再慢一点会更好。' : '听到啦，我们再跟读一遍。',
    }
  }

  if (!normalizedTranscript) {
    return {
      stars: 0,
      score: 0,
      transcript,
      message: '没有听清楚，再试一次吧。',
    }
  }

  if (mode === 'hanzi') {
    const includesTarget = Boolean(
      normalizedTarget
      && normalizedTranscript
      && (normalizedTranscript.includes(normalizedTarget) || normalizedTarget.includes(normalizedTranscript)),
    )
    if (includesTarget) {
      return {
        stars: 3,
        score: 96,
        transcript,
        message: '好棒呀！',
      }
    }
  }

  const distance = levenshtein(normalizedTarget, normalizedTranscript)
  const maxLength = Math.max(normalizedTarget.length, normalizedTranscript.length, 1)
  const similarity = 1 - distance / maxLength
  const containsBonus = normalizedTranscript.includes(normalizedTarget) ? 0.08 : 0
  const score = Math.round(Math.min(1, similarity * 0.82 + confidence * 0.18 + containsBonus) * 100)
  const stars = score >= 86 ? 3 : score >= 68 ? 2 : 1
  const message =
    stars === 3
      ? '太棒啦！发音很标准，获得 3 颗星！'
      : stars === 2
        ? '很接近啦！再慢慢说一次会更好。'
        : '勇敢开口就是胜利，我们再练一次。'

  return { stars, score, transcript, message }
}
