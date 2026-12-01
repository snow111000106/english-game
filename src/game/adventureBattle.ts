import type {
  AdventureAttackResult,
  AdventureBattleCard,
  AdventureBattleState,
  AdventureBoss,
  AdventureBossAttackResult,
  AdventureDifficultyConfig,
  AdventurePartner,
  AdventureStatusEffect,
  AdventureWorldConfig,
  CardElement,
  CardRarity,
  GameState,
  LearningItem,
} from '../types'
import {
  ADVENTURE_PARTNERS,
  ASSIST_WORD_GRADES,
  BOSS_SKILL_WEIGHTS,
  CARD_BASE_DAMAGE,
  KING_FINISHER_HP_THRESHOLD,
  KING_FINISHER_PERFECT_STREAK,
  KNIGHT_PERFECT_CRITICAL_BONUS,
  MAIN_WORD_GRADES,
  PARTNER_POWER_DAMAGE_RATIO,
  PARTNER_POWER_DEFENSE_RATIO,
  SKILL_BOSS_BLIZZARD_STRIKE,
  SKILL_BOSS_COLD_WIND,
  SKILL_BOSS_FROST_CURSE,
  SKILL_BOSS_FROST_LOCK,
  SKILL_BOSS_ICE_SHIELD,
  SKILL_BOSS_NORMAL_ATTACK,
  SKILL_KING_FINISHER,
  SKILL_KIRBY_DODGE,
  SKILL_KNIGHT_CRITICAL,
  SKILL_WADDLE_GUARD,
  WADDLE_DAMAGE_REDUCTION,
  adventureSkills,
} from '../data/adventureWorlds'
import { getCardTemplate } from '../data/cards'

/* ==================== 工具函数 ==================== */

/** 简单的种子随机（与 cards.ts 保持一致风格） */
const seededRandom = (seed: string) => {
  let value = 0
  for (let index = 0; index < seed.length; index += 1) {
    value = (value << 5) - value + seed.charCodeAt(index)
    value |= 0
  }
  const normalized = (Math.abs(value) % 10000) / 10000
  return normalized - Math.floor(normalized)
}

/* ==================== 发音评分 ==================== */

/** 根据主词得分获取伤害系数 */
export const getMainWordMultiplier = (score: number): { multiplier: number; label: string } => {
  const grade = MAIN_WORD_GRADES.find((item) => score >= item.minScore) ?? MAIN_WORD_GRADES[MAIN_WORD_GRADES.length - 1]
  return { multiplier: grade.multiplier, label: grade.label }
}

/** 根据辅助词得分获取加成比例 */
export const getAssistWordBonus = (score: number): { bonus: number; label: string } => {
  const grade = ASSIST_WORD_GRADES.find((item) => score >= item.minScore) ?? ASSIST_WORD_GRADES[ASSIST_WORD_GRADES.length - 1]
  return { bonus: grade.bonus, label: grade.label }
}

/* ==================== 战斗初始化 ==================== */

/** 从世界 Boss 池随机选一个 Boss */
export const pickRandomBoss = (world: AdventureWorldConfig, seed: string): AdventureBoss => {
  const index = Math.floor(seededRandom(`boss-${world.id}-${seed}`) * world.bosses.length)
  return world.bosses[index]
}

/** 卡片元素 → 主词（使用该卡时要念的元素单词，如火牌念 fire） */
const ELEMENT_MAIN_WORD: Record<CardElement, { word: string; meaning: string }> = {
  fire: { word: 'fire', meaning: '火' },
  water: { word: 'water', meaning: '水' },
  electric: { word: 'electric', meaning: '电' },
  wood: { word: 'tree', meaning: '树' },
  rain: { word: 'rain', meaning: '雨' },
}

/** 玩家选中的一张卡片（模板 + 元素 + 稀有度） */
export interface SelectedBattleCard {
  templateId: string
  element: CardElement
  rarity: CardRarity
}

/**
 * 根据玩家选中的卡片生成战斗卡片。
 * 主词 = 卡片元素对应单词（火牌→fire）；辅助词 = 随机一个练习过的单词。
 */
export const buildBattleCards = (
  state: GameState,
  items: LearningItem[],
  selectedCards: SelectedBattleCard[],
  seed: string,
): AdventureBattleCard[] => {
  if (selectedCards.length === 0) return []

  // 练习过的单词池（mastery 里有记录的 word 类型条目）
  const practicedWordPool = Object.keys(state.mastery)
    .map((itemId) => items.find((item) => item.id === itemId))
    .filter((item): item is LearningItem => Boolean(item && item.type === 'word'))

  // 兜底：没有练习记录时用全部单词
  const assistPool = practicedWordPool.length > 0
    ? practicedWordPool
    : items.filter((item) => item.type === 'word')

  const battleCards: AdventureBattleCard[] = selectedCards.map((card, index) => {
    const mainWord = ELEMENT_MAIN_WORD[card.element]
    const assistWordItem = assistPool.length > 0
      ? assistPool[Math.floor(seededRandom(`assist-${seed}-${index}`) * assistPool.length)]
      : undefined

    return {
      templateId: card.templateId,
      element: card.element,
      rarity: card.rarity,
      baseDamage: CARD_BASE_DAMAGE[card.rarity],
      imageSrc: getCardTemplate(card.element, card.rarity)?.imageSrc ?? '',
      mainWord: mainWord.word,
      mainWordMeaning: mainWord.meaning,
      assistWord: assistWordItem?.text ?? 'star',
      assistWordMeaning: assistWordItem?.meaning ?? '星星',
    }
  })

  return battleCards
}

/** 获取玩家可出战的伙伴（不含卡比，卡比默认出战） */
export const getAvailablePartners = (state: GameState): AdventurePartner[] =>
  ADVENTURE_PARTNERS
    .filter((config) => config.id !== 'round-hero' && state.unlockedCharacters.includes(config.id))
    .map((config) => ({
      id: config.id,
      name: config.name,
      imageSrc: config.imageSrc,
      power: config.basePower + (state.partnerPowers[config.id] ?? 0),
      skill: config.skill,
    }))

/** 初始化战斗状态 */
export const createBattleState = (params: {
  world: AdventureWorldConfig
  difficulty: AdventureDifficultyConfig
  boss: AdventureBoss
  cards: AdventureBattleCard[]
  partner: AdventurePartner | null
}): AdventureBattleState => {
  const { world, difficulty, boss, cards, partner } = params

  let bossHp = Math.round(boss.hp * difficulty.bossHpMultiplier)
  if (world.id === 'ice') {
    bossHp = partner ? 200 : 100
  }

  return {
    worldId: world.id,
    difficultyId: difficulty.id,
    boss,
    bossHp,
    bossMaxHp: bossHp,
    heroHp: difficulty.playerHp,
    heroMaxHp: difficulty.playerHp,
    partnerHp: partner ? difficulty.playerHp : 0,
    partnerMaxHp: partner ? difficulty.playerHp : 0,
    currentTurn: 1,
    maxTurns: difficulty.maxTurns,
    turnTimeLimit: difficulty.turnTimeLimit,
    phase: 'playerTurn',
    selectedCardIndex: 0,
    cards,
    partner,
    playerEffects: [],
    bossEffects: [],
    perfectStreak: 0,
    finisherUsed: false,
    log: [`⚔️ ${boss.name} 出现了！战斗开始！`],
  }
}

/* ==================== 玩家攻击计算 ==================== */

/** 计算玩家攻击（核心伤害公式） */
export const calculatePlayerAttack = (params: {
  state: AdventureBattleState
  world: AdventureWorldConfig
  card: AdventureBattleCard
  mainWordScore: number
  assistWordScore: number | null
  randomSeed: string
}): AdventureAttackResult => {
  const { state, world, card, mainWordScore, assistWordScore, randomSeed } = params
  const log: string[] = []

  // 1. 应用霜冻诅咒（发音分数扣减）
  let effectiveMainScore = mainWordScore
  const curseEffect = state.playerEffects.find((effect) => effect.type === 'scoreDown')
  if (curseEffect) {
    effectiveMainScore = Math.max(0, mainWordScore - curseEffect.value)
    log.push(`❄️ 霜冻诅咒生效，发音分数 -${curseEffect.value}`)
  }

  // 2. 主词伤害
  const { multiplier: mainMultiplier, label: mainGrade } = getMainWordMultiplier(effectiveMainScore)
  let damage = card.baseDamage * mainMultiplier
  log.push(`📖 主词「${card.mainWord}」发音${mainGrade}（${effectiveMainScore}分），系数 ×${mainMultiplier}`)

  // 3. 辅助词加成
  let assistGrade: string | null = null
  if (assistWordScore !== null) {
    const { bonus, label } = getAssistWordBonus(assistWordScore)
    if (bonus > 0) {
      damage *= (1 + bonus)
      assistGrade = label
      log.push(`✨ 辅助词「${card.assistWord}」发音${label}，伤害 +${Math.round(bonus * 100)}%`)
    }
  }

  // 4. 元素克制
  if (world.strongElement && card.element === world.strongElement) {
    damage *= (1 + world.strongElementBonus)
    log.push(`🔥 元素克制！伤害 +${Math.round(world.strongElementBonus * 100)}%`)
  }

  // 5. 伙伴武力值加成
  const partner = state.partner
  const kirbyPower = 5 // 卡比默认出战
  const totalPower = kirbyPower + (partner?.power ?? 0)
  const partnerDamageBonus = totalPower * PARTNER_POWER_DAMAGE_RATIO
  damage += partnerDamageBonus

  // 6. 伙伴技能
  let isCritical = false
  let isFinisher = false

  // 瓦豆鲁迪：伤害 +10%
  if (partner?.id === 'hammer-king') {
    damage *= (1 + SKILL_WADDLE_GUARD.value)
    log.push(`🛡️ 瓦豆鲁迪「守护冲锋」伤害 +${Math.round(SKILL_WADDLE_GUARD.value * 100)}%`)
  }

  // 寒风吹袭 debuff：伤害 -15%
  const damageDownEffect = state.playerEffects.find((effect) => effect.type === 'damageDown')
  if (damageDownEffect) {
    damage *= (1 - damageDownEffect.value)
    log.push(`🌬️ 寒风吹袭生效，伤害 -${Math.round(damageDownEffect.value * 100)}%`)
  }

  // 帝帝帝大王：一击毙命
  if (partner?.id === 'orange-helper' && !state.finisherUsed) {
    const bossHpRatio = state.bossHp / state.bossMaxHp
    const canTrigger = bossHpRatio <= KING_FINISHER_HP_THRESHOLD || state.perfectStreak >= KING_FINISHER_PERFECT_STREAK
    if (canTrigger) {
      const roll = seededRandom(`finisher-${randomSeed}`)
      if (roll < SKILL_KING_FINISHER.chance) {
        isFinisher = true
        damage = state.bossHp // 直接击杀
        log.push(`👑 帝帝帝大王「王者终结」发动！一击毙命！`)
      } else {
        damage *= (1 + SKILL_KING_FINISHER.value)
        log.push(`👑 王者终结未触发，伤害补偿 +${Math.round(SKILL_KING_FINISHER.value * 100)}%`)
      }
    }
  }

  // 魅塔骑士：暴击
  if (partner?.id === 'star-knight' && !isFinisher) {
    const isPerfect = effectiveMainScore >= 90
    const critChance = SKILL_KNIGHT_CRITICAL.chance + (isPerfect ? KNIGHT_PERFECT_CRITICAL_BONUS : 0)
    const roll = seededRandom(`crit-${randomSeed}`)
    if (roll < critChance) {
      isCritical = true
      damage *= SKILL_KNIGHT_CRITICAL.value
      log.push(`⚡ 魅塔骑士「圣剑暴击」！伤害 ×${SKILL_KNIGHT_CRITICAL.value}`)
    }
  }

  // 7. Boss 护盾
  const shieldEffect = state.bossEffects.find((effect) => effect.type === 'shield')
  if (shieldEffect && !isFinisher) {
    damage *= (1 - shieldEffect.value)
    log.push(`🧊 Boss 冰甲护盾生效，伤害 -${Math.round(shieldEffect.value * 100)}%`)
  }

  // 8. 取整
  const finalDamage = Math.max(1, Math.round(damage))

  return {
    damage: finalDamage,
    isCritical,
    isFinisher,
    mainWordScore: effectiveMainScore,
    assistWordScore,
    mainWordGrade: mainGrade,
    assistWordGrade: assistGrade,
    log,
  }
}

/* ==================== Boss 攻击计算 ==================== */

/** 按权重随机选择 Boss 技能 */
export const pickBossSkill = (boss: AdventureBoss, seed: string): string => {
  const availableSkills = boss.skillIds.filter((id) => adventureSkills[id])
  const totalWeight = availableSkills.reduce((sum, id) => sum + (BOSS_SKILL_WEIGHTS[id] ?? 10), 0)
  let roll = seededRandom(`boss-skill-${seed}`) * totalWeight

  for (const skillId of availableSkills) {
    roll -= (BOSS_SKILL_WEIGHTS[skillId] ?? 10)
    if (roll <= 0) return skillId
  }
  return availableSkills[0] ?? SKILL_BOSS_NORMAL_ATTACK.skillId
}

/** 计算 Boss 攻击 */
export const calculateBossAttack = (params: {
  state: AdventureBattleState
  skillId: string
  randomSeed: string
}): AdventureBossAttackResult => {
  const { state, skillId, randomSeed } = params
  const skill = adventureSkills[skillId] ?? SKILL_BOSS_NORMAL_ATTACK
  const log: string[] = []
  let damage = state.boss.attack
  let isDodged = false

  // 随机选择受击目标：有伙伴时 50% 概率攻击伙伴
  const hasPartner = state.partner !== null && state.partnerHp > 0
  const target: 'hero' | 'partner' =
    hasPartner && seededRandom(`target-${randomSeed}`) < 0.5 ? 'partner' : 'hero'

  // 技能效果
  switch (skillId) {
    case SKILL_BOSS_BLIZZARD_STRIKE.skillId:
      damage *= skill.value
      log.push(`🌨️ ${state.boss.name} 使用「暴雪重击」！伤害 +50%`)
      break
    case SKILL_BOSS_COLD_WIND.skillId:
      log.push(`🌬️ ${state.boss.name} 使用「寒风吹袭」！你下回合伤害降低`)
      break
    case SKILL_BOSS_FROST_LOCK.skillId:
      log.push(`🔒 ${state.boss.name} 使用「冰霜封锁」！下回合无法使用辅助词`)
      break
    case SKILL_BOSS_ICE_SHIELD.skillId:
      log.push(`🧊 ${state.boss.name} 使用「冰甲护盾」！接下来 2 回合受到伤害降低`)
      break
    case SKILL_BOSS_FROST_CURSE.skillId:
      log.push(`❄️ ${state.boss.name} 使用「霜冻诅咒」！你下次发音分数降低`)
      break
    default:
      log.push(`🐺 ${state.boss.name} 发起攻击！`)
      break
  }

  // 卡比闪避
  const dodgeRoll = seededRandom(`dodge-${randomSeed}`)
  if (dodgeRoll < SKILL_KIRBY_DODGE.chance) {
    isDodged = true
    damage = 0
    log.push(`💨 卡比「雪风闪避」成功！完全躲开了攻击！`)
  }

  // 瓦豆鲁迪减伤
  if (!isDodged && state.partner?.id === 'hammer-king') {
    damage *= (1 - WADDLE_DAMAGE_REDUCTION)
    log.push(`🛡️ 瓦豆鲁迪减伤 ${Math.round(WADDLE_DAMAGE_REDUCTION * 100)}%`)
  }

  // 伙伴防御加成
  const partner = state.partner
  const kirbyPower = 5
  const totalPower = kirbyPower + (partner?.power ?? 0)
  const defenseReduction = totalPower * PARTNER_POWER_DEFENSE_RATIO * 0.01
  if (!isDodged && defenseReduction > 0) {
    damage *= (1 - Math.min(defenseReduction, 0.3))
  }

  const finalDamage = isDodged ? 0 : Math.max(1, Math.round(damage))

  return {
    damage: finalDamage,
    skillName: skill.name,
    isDodged,
    target,
    log,
  }
}

/* ==================== 状态效果管理 ==================== */

/** Boss 技能产生的玩家状态效果 */
export const getPlayerEffectFromBossSkill = (skillId: string): AdventureStatusEffect | null => {
  switch (skillId) {
    case SKILL_BOSS_COLD_WIND.skillId:
      return { id: 'cold-wind', name: '寒风吹袭', remainingTurns: 1, value: 0.15, type: 'damageDown' }
    case SKILL_BOSS_FROST_LOCK.skillId:
      return { id: 'frost-lock', name: '冰霜封锁', remainingTurns: 1, value: 1, type: 'assistBlocked' }
    case SKILL_BOSS_FROST_CURSE.skillId:
      return { id: 'frost-curse', name: '霜冻诅咒', remainingTurns: 1, value: 10, type: 'scoreDown' }
    default:
      return null
  }
}

/** Boss 技能产生的 Boss 状态效果 */
export const getBossEffectFromSkill = (skillId: string): AdventureStatusEffect | null => {
  if (skillId === SKILL_BOSS_ICE_SHIELD.skillId) {
    return { id: 'ice-shield', name: '冰甲护盾', remainingTurns: 2, value: 0.2, type: 'shield' }
  }
  return null
}

/** 回合结束时衰减状态效果 */
export const tickEffects = (effects: AdventureStatusEffect[]): AdventureStatusEffect[] =>
  effects
    .map((effect) => ({ ...effect, remainingTurns: effect.remainingTurns - 1 }))
    .filter((effect) => effect.remainingTurns > 0)

/* ==================== 战斗流程辅助 ==================== */

/** 判断玩家是否可以使用辅助词 */
export const canUseAssistWord = (state: AdventureBattleState): boolean =>
  !state.playerEffects.some((effect) => effect.type === 'assistBlocked')

/** 应用玩家攻击结果到战斗状态 */
export const applyPlayerAttack = (
  state: AdventureBattleState,
  result: AdventureAttackResult,
): AdventureBattleState => {
  const newBossHp = Math.max(0, state.bossHp - result.damage)
  const isPerfect = result.mainWordScore >= 90

  return {
    ...state,
    bossHp: newBossHp,
    phase: newBossHp <= 0 ? 'victory' : 'bossTurn',
    perfectStreak: isPerfect ? state.perfectStreak + 1 : 0,
    finisherUsed: state.finisherUsed || result.isFinisher,
    // Boss 护盾持续 2 回合，由 tickEffects 自然衰减，不在此消耗
    log: [...state.log, ...result.log, `💥 造成 ${result.damage} 点伤害！Boss 剩余 HP：${newBossHp}/${state.bossMaxHp}`],
  }
}

/** 应用 Boss 攻击结果到战斗状态 */
export const applyBossAttack = (
  state: AdventureBattleState,
  result: AdventureBossAttackResult,
  bossSkillId: string,
): AdventureBattleState => {
  // 按受击目标扣血
  const newHeroHp = result.target === 'hero' ? Math.max(0, state.heroHp - result.damage) : state.heroHp
  const newPartnerHp = result.target === 'partner' ? Math.max(0, state.partnerHp - result.damage) : state.partnerHp
  const isDefeat = newHeroHp <= 0 && newPartnerHp <= 0
  const isLastTurn = state.currentTurn >= state.maxTurns

  // 生成状态效果
  const playerEffect = getPlayerEffectFromBossSkill(bossSkillId)
  const bossEffect = getBossEffectFromSkill(bossSkillId)

  const nextPlayerEffects = playerEffect
    ? [...tickEffects(state.playerEffects), playerEffect]
    : tickEffects(state.playerEffects)

  const nextBossEffects = bossEffect
    ? [...tickEffects(state.bossEffects), bossEffect]
    : tickEffects(state.bossEffects)

  let phase: AdventureBattleState['phase'] = 'playerTurn'
  if (isDefeat) {
    phase = 'defeat'
  } else if (isLastTurn) {
    phase = 'timeout'
  }

  return {
    ...state,
    heroHp: newHeroHp,
    partnerHp: newPartnerHp,
    phase,
    currentTurn: isDefeat || isLastTurn ? state.currentTurn : state.currentTurn + 1,
    playerEffects: nextPlayerEffects,
    bossEffects: nextBossEffects,
    log: [
      ...state.log,
      ...result.log,
      ...(result.damage > 0
        ? [`💔 ${result.target === 'partner' && state.partner ? state.partner.name : '卡比'} 受到 ${result.damage} 点伤害！剩余 HP：${result.target === 'partner' ? newPartnerHp : newHeroHp}/${result.target === 'partner' ? state.partnerMaxHp : state.heroMaxHp}`]
        : []),
    ],
  }
}
