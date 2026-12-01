export type SkillType = 'listen' | 'speak' | 'spell'

export type ChineseSkillType = 'hanziSpeak' | 'pinyinSpeak' | 'pinyinType' | 'imageMatch'

export type Level = 'pre-a1' | 'a1'

export type RewardKind = 'seed' | 'drink' | 'sticker' | 'decor'

export type IngredientKind = 'strawberry' | 'pearl' | 'tea' | 'milk'

export type InventoryKey =
  | 'sunlight'
  | 'raindrop'
  | 'chickenFeed'
  | 'strawberrySeed'
  | 'wheatSeed'
  | 'teaLeafSeed'
  | 'chicken'
  | 'strawberry'
  | 'wheat'
  | 'teaLeaf'
  | 'flour'
  | 'egg'
  | 'pearl'
  | 'tea'
  | 'milk'
  | 'iceCube'
  | 'sapphire'
  | 'strawberryBoba'
  | 'iceStrawberryBoba'
  | 'eggTart'
  | 'strawberryCake'

export type GardenPlotKind = 'empty' | 'strawberry' | 'wheat' | 'teaLeaf' | 'chicken'

export type PracticeSource = 'daily' | 'free'

export interface LearningItem {
  id: string
  level: Level
  theme: string
  unit: string
  type: 'word' | 'phrase'
  text: string
  meaning: string
  emoji: string
  prompt: string
  tags: string[]
  ageRange: [number, number]
  difficulty: 1 | 2 | 3 | 4 | 5
  priority: number
  source: 'core' | 'extended' | 'custom'
  reviewIntervalDays: number
  audioSrc?: string
  imageSrc?: string
}

export interface ChineseLearningItem {
  id: string
  theme: string
  hanzi: string
  pinyin: string
  meaning: string
  emoji: string
  prompt: string
  tags: string[]
  ageRange: [number, number]
  difficulty: 1 | 2 | 3 | 4 | 5
  audioText?: string
}

export interface ChinesePracticeTask {
  id: string
  date: string
  itemId: string
  skill: ChineseSkillType
  completed: boolean
  stars: number
  attempts: number
}

export interface ChinesePracticeResult {
  id: string
  itemId: string
  skill: ChineseSkillType
  target: string
  input: string
  stars: number
  score: number
  createdAt: string
}

export interface MissionTask {
  id: string
  itemId: string
  skill: SkillType
  completed: boolean
  stars: number
}

export interface DailyMission {
  date: string
  tasks: MissionTask[]
  completed: boolean
  rewardId: string
  lotteryClaimed: boolean
  lotteryClaimedCount: number
}

export interface PracticeResult {
  id: string
  itemId: string
  skill: SkillType
  source: PracticeSource
  target: string
  heardText?: string
  stars: number
  score: number
  createdAt: string
}

export interface MasteryRecord {
  itemId: string
  attempts: number
  averageStars: number
  lastStars: number
  lastPracticedAt: string
  /** 每次练习得分≥80 累计 1 点，满 100 上限；每 10 点解锁 1 次卡片抽奖 */
  masteryPoints?: number
  /** 已用抽奖次数（masteryPoints/10 取整为可用次数，已使用次数从其中扣减） */
  cardDrawsUsed?: number
}

export interface Reward {
  id: string
  kind: RewardKind
  name: string
  emoji: string
  description: string
  owned: number
}

export interface GardenPlot {
  id: string
  kind: GardenPlotKind
  ready: boolean
  sunlight: number
  raindrop: number
  fed: number
  chickens?: number
  chickenEggs?: number[]
}

export interface LotteryRecord {
  id: string
  date: string
  label: string
  key?: InventoryKey
  emoji: string
  amount: number
  stars?: number
  createdAt: string
  guaranteed?: boolean
}

export interface LotteryPrize {
  key?: InventoryKey
  amount?: number
  stars?: number
  weight: number
}

export interface ShopItem {
  key: InventoryKey
  cost: number
  featured?: boolean
  shortcut?: boolean
}

export interface Recipe {
  id: string
  name: string
  emoji: string
  output: InventoryKey
  outputAmount: number
  inputs: Partial<Record<InventoryKey, number>>
  treatPoints: number
  description: string
}

export interface GameState {
  missions: DailyMission[]
  results: PracticeResult[]
  chineseTasks: ChinesePracticeTask[]
  chineseResults: ChinesePracticeResult[]
  speechSettings: {
    englishRate: number
    chineseRate: number
    pinyinRate: number
  }
  mastery: Record<string, MasteryRecord>
  rewards: Record<string, Reward>
  ingredients: Record<IngredientKind, number>
  inventory: Record<InventoryKey, number>
  gardenPlots: GardenPlot[]
  lotteryHistory: LotteryRecord[]
  treatPoints: number
  eggTarts: number
  bobaCups: number
  strawberryCakes: number
  unlockedCharacters: string[]
  partnerPowers: Record<string, number>
  customCurriculum: LearningItem[]
  learnerProfile: {
    age: number
    level: Level
    focusThemes: string[]
  }
  streak: number
  totalStars: number
  starBank: number
  lastVisitDate?: string
  /** 玩家持有的卡片列表（按模板聚合） */
  cards: CardInstance[]
  /** 卡片抽奖历史记录 */
  cardDrawHistory: CardDrawRecord[]
  /** 探险获得的卡片碎片 */
  cardFragments?: number
  /** 探险世界货币（如冰晶） */
  worldCurrency?: number
  /** 伙伴探险经验 */
  partnerExp?: number
  /** 每个世界每天的探险次数记录：worldId -> { date, count } */
  worldAdventureRuns?: Record<string, { date: string; count: number }>
}

/** 卡片抽奖记录 */
export interface CardDrawRecord {
  id: string
  date: string
  templateId: string
  element: CardElement
  rarity: CardRarity
  itemId: string
  createdAt: string
}

export interface SpeechScore {
  stars: number
  score: number
  transcript: string
  message: string
}

/** 卡片稀有度：R 基础，SR 进阶，SSR 最高 */
export type CardRarity = 'R' | 'SR' | 'SSR'

/** 卡片元素：火牌、水牌、电牌、树牌、雨牌 */
export type CardElement = 'fire' | 'water' | 'electric' | 'wood' | 'rain'

/** 卡片模板：火/水/电/树/雨牌，各分 R/SR/SSR 三档 */
export interface CardTemplate {
  id: string
  element: CardElement
  rarity: CardRarity
  name: string
  imageSrc: string
}

/** 用户实际持有的某张卡片（同模板可叠加数量） */
export interface CardInstance {
  templateId: string
  element: CardElement
  rarity: CardRarity
  amount: number
}

/** 探险世界（先只做入口，不可点击） */
export type AdventureWorldId = 'ice' | 'fire' | 'rainbow' | 'candy'

export interface AdventureWorld {
  id: AdventureWorldId
  name: string
  description: string
  imageSrc: string
}

/* ==================== 探险战斗系统类型 ==================== */

/** 技能归属：英雄/伙伴、Boss、卡片、世界环境 */
export type AdventureSkillOwner = 'hero' | 'boss' | 'card' | 'world'

/** 技能触发时机 */
export type AdventureSkillTrigger =
  | 'battleStart'
  | 'turnStart'
  | 'afterPronunciation'
  | 'beforePlayerDamage'
  | 'beforeBossAttack'
  | 'afterBossAttack'
  | 'battleEnd'

/** 技能效果类型 */
export type AdventureSkillEffectType =
  | 'damage'
  | 'heal'
  | 'shield'
  | 'dodge'
  | 'critical'
  | 'debuff'
  | 'control'
  | 'finisher'

/** 通用技能定义（英雄和 Boss 共用） */
export interface AdventureSkill {
  skillId: string
  name: string
  description: string
  owner: AdventureSkillOwner
  trigger: AdventureSkillTrigger
  effectType: AdventureSkillEffectType
  /** 效果数值（伤害加成比例、闪避概率、暴击倍率等） */
  value: number
  /** 触发概率 0-1 */
  chance: number
  /** 冷却回合数 */
  cooldown: number
  /** 每场最大使用次数，0 表示不限 */
  maxUses: number
}

/** Boss 定义 */
export interface AdventureBoss {
  id: string
  name: string
  description: string
  hp: number
  attack: number
  imageSrc: string
  attackImageSrc?: string
  hitImageSrc?: string
  /** Boss 可用技能 ID 列表 */
  skillIds: string[]
}

/** 难度配置 */
export interface AdventureDifficultyConfig {
  id: 'easy' | 'normal' | 'hard' | 'elite'
  name: string
  bossHpMultiplier: number
  playerHp: number
  maxTurns: number
  turnTimeLimit: number
}

/** 世界战斗配置（扩展 AdventureWorld） */
export interface AdventureWorldConfig extends AdventureWorld {
  /** 该世界克制元素（使用克制元素伤害加成） */
  strongElement?: CardElement
  /** 克制元素伤害加成系数 */
  strongElementBonus: number
  /** Boss 池 */
  bosses: AdventureBoss[]
  /** 难度配置 */
  difficulties: AdventureDifficultyConfig[]
  /** 战斗背景 */
  battleBgSrc: string
}

/** 战斗卡片（绑定单词） */
export interface AdventureBattleCard {
  templateId: string
  element: CardElement
  rarity: CardRarity
  baseDamage: number
  /** 卡片原型图 */
  imageSrc: string
  /** 主词 */
  mainWord: string
  mainWordMeaning: string
  /** 辅助词（可选读） */
  assistWord: string
  assistWordMeaning: string
}

/** 战斗中的伙伴信息 */
export interface AdventurePartner {
  id: string
  name: string
  imageSrc: string
  power: number
  skill: AdventureSkill
}

/** 战斗状态效果 */
export interface AdventureStatusEffect {
  id: string
  name: string
  /** 剩余回合数 */
  remainingTurns: number
  /** 效果数值 */
  value: number
  type: 'damageDown' | 'assistBlocked' | 'shield' | 'scoreDown' | 'burning'
}

/** 战斗阶段 */
export type AdventureBattlePhase =
  | 'prepare'
  | 'playerTurn'
  | 'pronouncing'
  | 'playerAttackResult'
  | 'bossTurn'
  | 'bossAttackResult'
  | 'victory'
  | 'defeat'
  | 'timeout'

/** 战斗状态 */
export interface AdventureBattleState {
  worldId: AdventureWorldId
  difficultyId: AdventureDifficultyConfig['id']
  boss: AdventureBoss
  bossHp: number
  bossMaxHp: number
  /** 英雄（卡比）血量 */
  heroHp: number
  heroMaxHp: number
  /** 伙伴血量（无伙伴时为 0） */
  partnerHp: number
  partnerMaxHp: number
  currentTurn: number
  maxTurns: number
  turnTimeLimit: number
  phase: AdventureBattlePhase
  /** 当前选中的卡片索引 */
  selectedCardIndex: number
  /** 出战卡片 */
  cards: AdventureBattleCard[]
  /** 出战伙伴（不含卡比） */
  partner: AdventurePartner | null
  /** 玩家身上的状态效果 */
  playerEffects: AdventureStatusEffect[]
  /** Boss 身上的状态效果 */
  bossEffects: AdventureStatusEffect[]
  /** 连续完美发音次数 */
  perfectStreak: number
  /** 大王终结技能是否已使用 */
  finisherUsed: boolean
  /** 战斗日志 */
  log: string[]
}

/** 单回合攻击结果 */
export interface AdventureAttackResult {
  damage: number
  isCritical: boolean
  isFinisher: boolean
  mainWordScore: number
  assistWordScore: number | null
  mainWordGrade: string
  assistWordGrade: string | null
  log: string[]
}

/** Boss 攻击结果 */
export interface AdventureBossAttackResult {
  damage: number
  skillName: string
  isDodged: boolean
  /** 受击目标：英雄或伙伴 */
  target: 'hero' | 'partner'
  log: string[]
}

/** 战斗结算 */
export interface AdventureBattleReward {
  stars: number
  cardFragments: number
  partnerExp: number
  worldCurrency: number
  rewardItems: Array<{ key: InventoryKey; amount: number }>
  isVictory: boolean
  /** 失败时的奖励比例 */
  rewardRatio: number
}
