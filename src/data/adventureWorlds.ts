import type {
  AdventureBoss,
  AdventureDifficultyConfig,
  AdventureSkill,
  AdventureWorldConfig,
  CardRarity,
} from '../types'

/* ==================== 卡片基础伤害 ==================== */

/** 卡片稀有度对应基础伤害 */
export const CARD_BASE_DAMAGE: Record<CardRarity, number> = {
  R: 20,
  SR: 35,
  SSR: 55,
}

/* ==================== 发音评分系数 ==================== */

/** 主词发音等级 */
export interface PronunciationGrade {
  minScore: number
  label: string
  /** 伤害系数 */
  multiplier: number
}

/** 主词发音系数表（从高到低排列） */
export const MAIN_WORD_GRADES: PronunciationGrade[] = [
  { minScore: 90, label: '完美', multiplier: 1.2 },
  { minScore: 75, label: '良好', multiplier: 1.0 },
  { minScore: 60, label: '一般', multiplier: 0.7 },
  { minScore: 40, label: '较差', multiplier: 0.4 },
  { minScore: 0, label: '失败', multiplier: 0.1 },
]

/** 辅助词加成等级 */
export interface AssistWordGrade {
  minScore: number
  label: string
  /** 最终伤害加成比例（如 0.25 表示 +25%） */
  bonus: number
}

/** 辅助词加成表（从高到低排列） */
export const ASSIST_WORD_GRADES: AssistWordGrade[] = [
  { minScore: 90, label: '完美', bonus: 0.25 },
  { minScore: 75, label: '良好', bonus: 0.15 },
  { minScore: 60, label: '一般', bonus: 0.08 },
  { minScore: 0, label: '未加成', bonus: 0 },
]

/* ==================== 伙伴技能 ==================== */

/** 卡比：雪风闪避 */
export const SKILL_KIRBY_DODGE: AdventureSkill = {
  skillId: 'kirby-dodge',
  name: '雪风闪避',
  description: 'Boss 攻击前 25% 概率完全闪避',
  owner: 'hero',
  trigger: 'beforeBossAttack',
  effectType: 'dodge',
  value: 1,
  chance: 0.25,
  cooldown: 0,
  maxUses: 0,
}

/** 魅塔骑士：圣剑暴击 */
export const SKILL_KNIGHT_CRITICAL: AdventureSkill = {
  skillId: 'knight-critical',
  name: '圣剑暴击',
  description: '基础暴击率 15%，完美发音时 30%，暴击伤害 1.8 倍',
  owner: 'hero',
  trigger: 'beforePlayerDamage',
  effectType: 'critical',
  value: 1.8,
  chance: 0.15,
  cooldown: 0,
  maxUses: 0,
}

/** 魅塔骑士完美发音时额外暴击率 */
export const KNIGHT_PERFECT_CRITICAL_BONUS = 0.15

/** 瓦豆鲁迪：守护冲锋 */
export const SKILL_WADDLE_GUARD: AdventureSkill = {
  skillId: 'waddle-guard',
  name: '守护冲锋',
  description: '最终伤害 +10%，受到 Boss 伤害 -15%',
  owner: 'hero',
  trigger: 'beforePlayerDamage',
  effectType: 'damage',
  value: 0.1,
  chance: 1,
  cooldown: 0,
  maxUses: 0,
}

/** 瓦豆鲁迪减伤比例 */
export const WADDLE_DAMAGE_REDUCTION = 0.15

/** 帝帝帝大王：王者终结 */
export const SKILL_KING_FINISHER: AdventureSkill = {
  skillId: 'king-finisher',
  name: '王者终结',
  description: 'Boss HP ≤ 25% 或连续 2 次完美发音时，8% 概率一击毙命',
  owner: 'hero',
  trigger: 'beforePlayerDamage',
  effectType: 'finisher',
  value: 0.2,
  chance: 0.08,
  cooldown: 0,
  maxUses: 1,
}

/** 大王终结技能触发条件：Boss HP 比例阈值 */
export const KING_FINISHER_HP_THRESHOLD = 0.25

/** 大王终结技能触发条件：连续完美发音次数 */
export const KING_FINISHER_PERFECT_STREAK = 2

/* ==================== Boss 技能池 ==================== */

/** 普通攻击 */
export const SKILL_BOSS_NORMAL_ATTACK: AdventureSkill = {
  skillId: 'boss-normal-attack',
  name: '普通攻击',
  description: '造成基础攻击伤害',
  owner: 'boss',
  trigger: 'beforeBossAttack',
  effectType: 'damage',
  value: 1,
  chance: 1,
  cooldown: 0,
  maxUses: 0,
}

/** 寒风吹袭：玩家下一回合最终伤害 -15% */
export const SKILL_BOSS_COLD_WIND: AdventureSkill = {
  skillId: 'boss-cold-wind',
  name: '寒风吹袭',
  description: '玩家下一回合最终伤害 -15%',
  owner: 'boss',
  trigger: 'beforeBossAttack',
  effectType: 'debuff',
  value: 0.15,
  chance: 1,
  cooldown: 0,
  maxUses: 0,
}

/** 冰霜封锁：玩家下一回合不能使用辅助词 */
export const SKILL_BOSS_FROST_LOCK: AdventureSkill = {
  skillId: 'boss-frost-lock',
  name: '冰霜封锁',
  description: '玩家下一回合不能使用辅助词',
  owner: 'boss',
  trigger: 'beforeBossAttack',
  effectType: 'control',
  value: 1,
  chance: 1,
  cooldown: 0,
  maxUses: 0,
}

/** 冰甲护盾：Boss 接下来 2 回合受到伤害 -20% */
export const SKILL_BOSS_ICE_SHIELD: AdventureSkill = {
  skillId: 'boss-ice-shield',
  name: '冰甲护盾',
  description: 'Boss 接下来 2 回合受到伤害 -20%',
  owner: 'boss',
  trigger: 'beforeBossAttack',
  effectType: 'shield',
  value: 0.2,
  chance: 1,
  cooldown: 0,
  maxUses: 0,
}

/** 暴雪重击：本回合 Boss 伤害 +50% */
export const SKILL_BOSS_BLIZZARD_STRIKE: AdventureSkill = {
  skillId: 'boss-blizzard-strike',
  name: '暴雪重击',
  description: '本回合 Boss 伤害 +50%',
  owner: 'boss',
  trigger: 'beforeBossAttack',
  effectType: 'damage',
  value: 1.5,
  chance: 1,
  cooldown: 0,
  maxUses: 0,
}

/** 霜冻诅咒：玩家下一次主词发音分数 -10 */
export const SKILL_BOSS_FROST_CURSE: AdventureSkill = {
  skillId: 'boss-frost-curse',
  name: '霜冻诅咒',
  description: '玩家下一次主词发音分数 -10',
  owner: 'boss',
  trigger: 'beforeBossAttack',
  effectType: 'debuff',
  value: 10,
  chance: 1,
  cooldown: 0,
  maxUses: 0,
}

/** 所有 Boss 技能（按 ID 索引） */
export const adventureSkills: Record<string, AdventureSkill> = {
  [SKILL_KIRBY_DODGE.skillId]: SKILL_KIRBY_DODGE,
  [SKILL_KNIGHT_CRITICAL.skillId]: SKILL_KNIGHT_CRITICAL,
  [SKILL_WADDLE_GUARD.skillId]: SKILL_WADDLE_GUARD,
  [SKILL_KING_FINISHER.skillId]: SKILL_KING_FINISHER,
  [SKILL_BOSS_NORMAL_ATTACK.skillId]: SKILL_BOSS_NORMAL_ATTACK,
  [SKILL_BOSS_COLD_WIND.skillId]: SKILL_BOSS_COLD_WIND,
  [SKILL_BOSS_FROST_LOCK.skillId]: SKILL_BOSS_FROST_LOCK,
  [SKILL_BOSS_ICE_SHIELD.skillId]: SKILL_BOSS_ICE_SHIELD,
  [SKILL_BOSS_BLIZZARD_STRIKE.skillId]: SKILL_BOSS_BLIZZARD_STRIKE,
  [SKILL_BOSS_FROST_CURSE.skillId]: SKILL_BOSS_FROST_CURSE,
}

/** Boss 技能权重（用于随机选择） */
export const BOSS_SKILL_WEIGHTS: Record<string, number> = {
  [SKILL_BOSS_NORMAL_ATTACK.skillId]: 20,
  [SKILL_BOSS_COLD_WIND.skillId]: 20,
  [SKILL_BOSS_FROST_LOCK.skillId]: 15,
  [SKILL_BOSS_ICE_SHIELD.skillId]: 20,
  [SKILL_BOSS_BLIZZARD_STRIKE.skillId]: 15,
  [SKILL_BOSS_FROST_CURSE.skillId]: 10,
}

/* ==================== Boss 定义 ==================== */

/** 雪原狼王 */
export const BOSS_SNOW_WOLF: AdventureBoss = {
  id: 'snow-wolf',
  name: '雪原狼王',
  description: '冰雪世界的守护者，用寒风和暴雪考验冒险者。',
  hp: 100,
  attack: 12,
  imageSrc: '/adventures/ice/boss-snow-wolf.png',
  attackImageSrc: '/adventures/ice/boss-snow-wolf-attack.png',
  hitImageSrc: '/adventures/ice/boss-snow-wolf-hit.png',
  skillIds: [
    SKILL_BOSS_NORMAL_ATTACK.skillId,
    SKILL_BOSS_COLD_WIND.skillId,
    SKILL_BOSS_FROST_LOCK.skillId,
    SKILL_BOSS_ICE_SHIELD.skillId,
    SKILL_BOSS_BLIZZARD_STRIKE.skillId,
    SKILL_BOSS_FROST_CURSE.skillId,
  ],
}

/* ==================== 难度配置 ==================== */

export const DIFFICULTY_EASY: AdventureDifficultyConfig = {
  id: 'easy',
  name: '简单',
  bossHpMultiplier: 0.67,
  playerHp: 100,
  maxTurns: 8,
  turnTimeLimit: 30,
}

export const DIFFICULTY_NORMAL: AdventureDifficultyConfig = {
  id: 'normal',
  name: '普通',
  bossHpMultiplier: 1,
  playerHp: 100,
  maxTurns: 7,
  turnTimeLimit: 25,
}

export const DIFFICULTY_HARD: AdventureDifficultyConfig = {
  id: 'hard',
  name: '困难',
  bossHpMultiplier: 1.44,
  playerHp: 100,
  maxTurns: 6,
  turnTimeLimit: 20,
}

export const DIFFICULTY_ELITE: AdventureDifficultyConfig = {
  id: 'elite',
  name: '精英',
  bossHpMultiplier: 2,
  playerHp: 100,
  maxTurns: 6,
  turnTimeLimit: 18,
}

/* ==================== 世界配置 ==================== */

/** 冰雪世界完整配置 */
export const ICE_WORLD_CONFIG: AdventureWorldConfig = {
  id: 'ice',
  name: '冰雪世界',
  description: '雪花飘飘的冒险之地。',
  imageSrc: '/items/冰雪世界入口.png',
  strongElement: 'fire',
  strongElementBonus: 0.2,
  bosses: [BOSS_SNOW_WOLF],
  difficulties: [DIFFICULTY_NORMAL],
  battleBgSrc: '/adventures/ice/battle-bg.png',
}

/** 所有可战斗的世界配置（后续扩展火焰山等） */
export const adventureWorldConfigs: AdventureWorldConfig[] = [
  ICE_WORLD_CONFIG,
]

/** 根据世界 ID 获取战斗配置 */
export const getWorldConfig = (worldId: string): AdventureWorldConfig | undefined =>
  adventureWorldConfigs.find((config) => config.id === worldId)

/* ==================== 伙伴战斗属性 ==================== */

/** 伙伴武力值转伤害加成系数 */
export const PARTNER_POWER_DAMAGE_RATIO = 0.3

/** 伙伴武力值转防御加成系数 */
export const PARTNER_POWER_DEFENSE_RATIO = 0.2

/** 伙伴战斗配置（与 App.tsx 中 characters 对应） */
export interface AdventurePartnerConfig {
  id: string
  name: string
  imageSrc: string
  basePower: number
  skill: AdventureSkill
}

export const ADVENTURE_PARTNERS: AdventurePartnerConfig[] = [
  {
    id: 'round-hero',
    name: '星之卡比',
    imageSrc: '/partners/kabi.png',
    basePower: 5,
    skill: SKILL_KIRBY_DODGE,
  },
  {
    id: 'star-knight',
    name: '魅塔骑士',
    imageSrc: '/partners/meita.png',
    basePower: 10,
    skill: SKILL_KNIGHT_CRITICAL,
  },
  {
    id: 'hammer-king',
    name: '瓦豆鲁迪',
    imageSrc: '/partners/wadou.png',
    basePower: 20,
    skill: SKILL_WADDLE_GUARD,
  },
  {
    id: 'orange-helper',
    name: '帝帝帝大王',
    imageSrc: '/partners/king.png',
    basePower: 30,
    skill: SKILL_KING_FINISHER,
  },
]

/* ==================== 奖励配置 ==================== */

export interface AdventureRewardConfig {
  stars: number
  cardFragments: number
  partnerExp: number
  worldCurrency: number
}

/** 各难度胜利奖励 */
export const ADVENTURE_REWARDS: Record<string, AdventureRewardConfig> = {
  easy: { stars: 3, cardFragments: 1, partnerExp: 2, worldCurrency: 5 },
  normal: { stars: 5, cardFragments: 2, partnerExp: 4, worldCurrency: 10 },
  hard: { stars: 8, cardFragments: 3, partnerExp: 6, worldCurrency: 18 },
  elite: { stars: 12, cardFragments: 5, partnerExp: 10, worldCurrency: 30 },
}

/** 失败奖励比例阈值 */
export const ADVENTURE_FAIL_REWARD_TIERS = [
  { bossHpRatio: 0.25, rewardRatio: 0.5 },
  { bossHpRatio: 0.5, rewardRatio: 0.3 },
]

/** 失败保底奖励比例 */
export const ADVENTURE_FAIL_MIN_REWARD_RATIO = 0.1
