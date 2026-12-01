import type {
  CardDrawRecord,
  CardInstance,
  CardRarity,
  CardTemplate,
  GameState,
  MasteryRecord,
} from '../types'
import {
  CARD_UPGRADE_COST,
  cardDrawPool,
  cardTemplates,
  cardUpgradeChain,
  getCardTemplate,
  MASTERY_POINTS_MAX,
  MASTERY_POINTS_PER_DRAW,
} from '../data/cards'

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

const makeDrawId = () => `card-draw-${Date.now()}-${Math.random().toString(16).slice(2)}`

/** 简单的种子随机：返回 [0,1) 的浮点数 */
const seededRandom = (seed: string) => {
  let value = 0
  for (let index = 0; index < seed.length; index += 1) {
    value = (value << 5) - value + seed.charCodeAt(index)
    value |= 0
  }
  const normalized = (Math.abs(value) % 10000) / 10000
  return normalized - Math.floor(normalized)
}

/**
 * 根据练习得分更新熟练度点数：
 * - 每次练习得分≥80，累计 1 点（与 stars 无关）
 * - 上限 100 点
 */
export const updateMasteryPoints = (
  mastery: GameState['mastery'],
  itemId: string,
  score: number,
  createdAt: string,
): GameState['mastery'] => {
  const previous = mastery[itemId]
  const nextPoints = clamp(
    (previous?.masteryPoints ?? 0) + (score >= 80 ? 1 : 0),
    0,
    MASTERY_POINTS_MAX,
  )
  return {
    ...mastery,
    [itemId]: {
      ...(previous ?? { itemId, attempts: 0, averageStars: 0, lastStars: 0, lastPracticedAt: createdAt }),
      itemId,
      masteryPoints: nextPoints,
    },
  }
}

/** 获取某单词已解锁但尚未使用的卡片抽奖次数 */
export const getAvailableCardDraws = (record?: MasteryRecord) => {
  if (!record) return 0
  const earned = Math.floor((record.masteryPoints ?? 0) / MASTERY_POINTS_PER_DRAW)
  return Math.max(earned - (record.cardDrawsUsed ?? 0), 0)
}

/** 获取某单词累计可获得的卡片抽奖总次数（含已使用） */
export const getTotalCardDraws = (record?: MasteryRecord) => {
  if (!record) return 0
  return Math.floor((record.masteryPoints ?? 0) / MASTERY_POINTS_PER_DRAW)
}

/** 消耗一次某单词的抽奖机会，并抽取一张 R 级卡片 */
export const drawCard = (
  state: GameState,
  itemId: string,
): { state: GameState; record?: CardDrawRecord } => {
  const record = state.mastery[itemId]
  const available = getAvailableCardDraws(record)
  if (available <= 0 || cardTemplates.length === 0) return { state }

  // 70% 概率抽到卡，30% 空手；抽到时从全卡片库随机（R/SR/SSR 均有可能）
  const drawRoll = seededRandom(`${itemId}-${record?.masteryPoints ?? 0}-${state.cards.length}-${Date.now()}`)
  if (drawRoll >= 0.7) {
    // 未抽中：仅消耗抽奖次数
    const nextMasteryMiss: GameState['mastery'] = {
      ...state.mastery,
      [itemId]: {
        ...(record as MasteryRecord),
        itemId,
        cardDrawsUsed: (record?.cardDrawsUsed ?? 0) + 1,
      },
    }
    return {
      state: {
        ...state,
        mastery: nextMasteryMiss,
      },
    }
  }

  const template = cardDrawPool[Math.floor(seededRandom(`pick-${itemId}-${Date.now()}-${state.cards.length}`) * cardDrawPool.length)]
  const now = new Date().toISOString()
  const date = now.slice(0, 10)

  const newRecord: CardDrawRecord = {
    id: makeDrawId(),
    date,
    templateId: template.id,
    element: template.element,
    rarity: template.rarity,
    itemId,
    createdAt: now,
  }

  const nextMastery: GameState['mastery'] = {
    ...state.mastery,
    [itemId]: {
      ...(record as MasteryRecord),
      itemId,
      cardDrawsUsed: (record?.cardDrawsUsed ?? 0) + 1,
    },
  }

  const nextCards = addCard(state.cards, template)

  const nextState: GameState = {
    ...state,
    mastery: nextMastery,
    cards: nextCards,
    cardDrawHistory: [newRecord, ...state.cardDrawHistory].slice(0, 50),
  }

  return { state: nextState, record: newRecord }
}

/** 把抽到的卡片合并进持有列表 */
const addCard = (cards: CardInstance[], template: CardTemplate): CardInstance[] => {
  const existing = cards.find((card) => card.templateId === template.id)
  if (existing) {
    return cards.map((card) =>
      card.templateId === template.id ? { ...card, amount: card.amount + 1 } : card,
    )
  }
  return [
    ...cards,
    {
      templateId: template.id,
      element: template.element,
      rarity: template.rarity,
      amount: 1,
    },
  ]
}

/** 检查能否升级某元素某稀有度卡片（10 张同稀有度合成 1 张更高稀有度） */
export const canUpgradeCard = (state: GameState, rarity: CardRarity, element: CardTemplate['element']) => {
  if (rarity === 'SSR') return false
  const card = state.cards.find((item) => item.rarity === rarity && item.element === element)
  return Boolean(card && card.amount >= CARD_UPGRADE_COST)
}

/** 把 10 张同稀有度卡片升级为 1 张更高稀有度卡片 */
export const upgradeCard = (
  state: GameState,
  rarity: CardRarity,
  element: CardTemplate['element'],
): { state: GameState; ok: boolean; upgradedTo?: CardTemplate } => {
  if (!canUpgradeCard(state, rarity, element)) return { state, ok: false }

  const nextRarityIndex = cardUpgradeChain.indexOf(rarity) + 1
  const nextRarity = cardUpgradeChain[nextRarityIndex]
  const targetTemplate = getCardTemplate(element, nextRarity)
  if (!targetTemplate) return { state, ok: false }

  // 扣除 10 张源卡片
  let nextCards = state.cards.map((card) =>
    card.rarity === rarity && card.element === element
      ? { ...card, amount: card.amount - CARD_UPGRADE_COST }
      : card,
  ).filter((card) => card.amount > 0)

  // 增加 1 张更高稀有度卡片
  const existing = nextCards.find((card) => card.templateId === targetTemplate.id)
  if (existing) {
    nextCards = nextCards.map((card) =>
      card.templateId === targetTemplate.id ? { ...card, amount: card.amount + 1 } : card,
    )
  } else {
    nextCards = [
      ...nextCards,
      {
        templateId: targetTemplate.id,
        element: targetTemplate.element,
        rarity: targetTemplate.rarity,
        amount: 1,
      },
    ]
  }

  return {
    state: { ...state, cards: nextCards },
    ok: true,
    upgradedTo: targetTemplate,
  }
}

/** 玩家持有的所有卡片总张数（用于解锁探险入口判断） */
export const getTotalCardCount = (state: GameState) =>
  state.cards.reduce((sum, card) => sum + card.amount, 0)

/** 判断玩家是否已召唤过任意伙伴（除初始 round-hero 外） */
export const hasSummonedPartner = (state: GameState) =>
  state.unlockedCharacters.some((id) => id !== 'round-hero')

/** 判断是否解锁探险入口 */
export const isAdventureUnlocked = (state: GameState) =>
  getTotalCardCount(state) >= 1
