import { chineseCurriculum } from '../data/chineseCurriculum'
import type { ChineseLearningItem, ChinesePracticeTask, ChineseSkillType } from '../types'
import { todayKey } from './missionGenerator'

const pinyinToneMap: Record<string, string> = {
  ā: 'a', á: 'a', ǎ: 'a', à: 'a',
  ē: 'e', é: 'e', ě: 'e', è: 'e',
  ī: 'i', í: 'i', ǐ: 'i', ì: 'i',
  ō: 'o', ó: 'o', ǒ: 'o', ò: 'o',
  ū: 'u', ú: 'u', ǔ: 'u', ù: 'u',
  ǖ: 'v', ǘ: 'v', ǚ: 'v', ǜ: 'v', ü: 'v',
  Ā: 'a', Á: 'a', Ǎ: 'a', À: 'a',
  Ē: 'e', É: 'e', Ě: 'e', È: 'e',
  Ī: 'i', Í: 'i', Ǐ: 'i', Ì: 'i',
  Ō: 'o', Ó: 'o', Ǒ: 'o', Ò: 'o',
  Ū: 'u', Ú: 'u', Ǔ: 'u', Ù: 'u',
  Ǖ: 'v', Ǘ: 'v', Ǚ: 'v', Ǜ: 'v', Ü: 'v',
}

export type ChineseScore = {
  stars: number
  score: number
  message: string
  normalizedInput: string
  normalizedTarget: string
}

const hash = (text: string) => {
  let value = 0
  for (let index = 0; index < text.length; index += 1) {
    value = (value << 5) - value + text.charCodeAt(index)
    value |= 0
  }
  return Math.abs(value)
}

const seededSort = <T extends { id: string }>(items: T[], seed: string) =>
  [...items].sort((left, right) => hash(`${seed}-${left.id}`) - hash(`${seed}-${right.id}`))

export const normalizePinyin = (value: string) =>
  value
    .split('')
    .map((char) => pinyinToneMap[char] ?? char)
    .join('')
    .toLowerCase()
    .replace(/u:/g, 'v')
    .replace(/[^a-z0-9]/g, '')

export const normalizeHanziInput = (value: string) =>
  value.replace(/[\s\p{P}\p{S}]/gu, '')

const countSamePosition = (left: string, right: string) => {
  const length = Math.max(left.length, right.length)
  if (!length) return 0
  let same = 0
  for (let index = 0; index < Math.min(left.length, right.length); index += 1) {
    if (left[index] === right[index]) same += 1
  }
  return same / length
}

export const scorePinyinInput = (targetPinyin: string, input: string): ChineseScore => {
  const normalizedTarget = normalizePinyin(targetPinyin)
  const normalizedInput = normalizePinyin(input)
  const similarity = countSamePosition(normalizedInput, normalizedTarget)
  const score = Math.round(similarity * 100)

  if (normalizedInput === normalizedTarget) {
    return { stars: 3, score: 100, message: '拼音全对啦！声调和空格不影响得分。', normalizedInput, normalizedTarget }
  }
  if (score >= 80) {
    return { stars: 2, score, message: '很接近啦，再注意少掉或多打的字母。', normalizedInput, normalizedTarget }
  }
  if (score >= 55) {
    return { stars: 1, score, message: '已经记住一部分了，看一眼拼音再试试。', normalizedInput, normalizedTarget }
  }
  return { stars: 0, score, message: '再试试吧，可以先点“显示拼音提示”。', normalizedInput, normalizedTarget }
}

export const scoreHanziInput = (targetHanzi: string, input: string): ChineseScore => {
  const normalizedTarget = normalizeHanziInput(targetHanzi)
  const normalizedInput = normalizeHanziInput(input)
  const similarity = countSamePosition(normalizedInput, normalizedTarget)
  const score = Math.round(similarity * 100)

  if (normalizedInput === normalizedTarget) {
    return { stars: 3, score: 100, message: '汉字输入正确！中文输入法用得很棒。', normalizedInput, normalizedTarget }
  }
  if (normalizedTarget.includes(normalizedInput) && normalizedInput.length > 0) {
    return { stars: 1, score: Math.max(score, 60), message: '打对了一部分，再把完整词语输入出来。', normalizedInput, normalizedTarget }
  }
  if (score >= 70) {
    return { stars: 2, score, message: '很接近啦，检查一下每个汉字。', normalizedInput, normalizedTarget }
  }
  return { stars: 0, score, message: '再试试吧，先用拼音把目标汉字打出来。', normalizedInput, normalizedTarget }
}

export const formatPinyinSyllables = (pinyin: string) =>
  pinyin.trim().split(/\s+/).filter(Boolean).join(' · ')

export const getChineseDailyTasks = (date = todayKey(), items: ChineseLearningItem[] = chineseCurriculum): ChinesePracticeTask[] => {
  const wordItems = items.filter((item) => item.theme !== 'pinyin')
  const pinyinItems = items.filter((item) => item.theme === 'pinyin')
  const hanziItems = seededSort(wordItems, `${date}-hanzi`)
  const selected: Array<{ item: ChineseLearningItem; skill: ChineseSkillType }> = [
    ...hanziItems.slice(0, 5).map((item) => ({ item, skill: 'hanziSpeak' as const })),
    ...hanziItems.slice(5, 7).map((item) => ({ item, skill: 'imageMatch' as const })),
    ...seededSort(pinyinItems, `${date}-pinyin-speak`).slice(0, 4).map((item) => ({ item, skill: 'pinyinSpeak' as const })),
  ]

  return selected.map(({ item, skill }) => {
    return {
      id: `${date}-${item.id}-${skill}`,
      date,
      itemId: item.id,
      skill,
      completed: false,
      stars: 0,
      attempts: 0,
    }
  })
}

export const getChineseItemById = (itemId: string, items: ChineseLearningItem[] = chineseCurriculum) =>
  items.find((item) => item.id === itemId)
