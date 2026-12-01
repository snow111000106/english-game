import type { AdventureWorld, CardRarity, CardTemplate } from '../types'

/**
 * 卡片库：火牌、水牌、电牌、树牌、雨牌，分 R / SR / SSR 三档。
 * 抽奖只能抽到 R 级卡片；10 个 R 可升 SR，10 个 SR 可升 SSR。
 */
export const cardTemplates: CardTemplate[] = [
  {
    id: 'fire-r',
    element: 'fire',
    rarity: 'R',
    name: '火牌',
    imageSrc: '/items/火牌R.png',
  },
  {
    id: 'fire-sr',
    element: 'fire',
    rarity: 'SR',
    name: '火牌',
    imageSrc: '/items/火牌SR.png',
  },
  {
    id: 'fire-ssr',
    element: 'fire',
    rarity: 'SSR',
    name: '火牌',
    imageSrc: '/items/火牌SSR.png',
  },
  {
    id: 'water-r',
    element: 'water',
    rarity: 'R',
    name: '水牌',
    imageSrc: '/items/水牌R.png',
  },
  {
    id: 'water-sr',
    element: 'water',
    rarity: 'SR',
    name: '水牌',
    imageSrc: '/items/水牌SR.png',
  },
  {
    id: 'water-ssr',
    element: 'water',
    rarity: 'SSR',
    name: '水牌',
    imageSrc: '/items/水牌SSR.png',
  },
  {
    id: 'electric-r',
    element: 'electric',
    rarity: 'R',
    name: '电牌',
    imageSrc: '/items/电牌R.png',
  },
  {
    id: 'electric-sr',
    element: 'electric',
    rarity: 'SR',
    name: '电牌',
    imageSrc: '/items/电牌SR.png',
  },
  {
    id: 'electric-ssr',
    element: 'electric',
    rarity: 'SSR',
    name: '电牌',
    imageSrc: '/items/电牌SSR.png',
  },
  {
    id: 'wood-r',
    element: 'wood',
    rarity: 'R',
    name: '树牌',
    imageSrc: '/items/树牌R.png',
  },
  {
    id: 'wood-sr',
    element: 'wood',
    rarity: 'SR',
    name: '树牌',
    imageSrc: '/items/树牌SR.png',
  },
  {
    id: 'wood-ssr',
    element: 'wood',
    rarity: 'SSR',
    name: '树牌',
    imageSrc: '/items/树牌SSR.png',
  },
  {
    id: 'rain-r',
    element: 'rain',
    rarity: 'R',
    name: '雨牌',
    imageSrc: '/items/雨牌R.png',
  },
  {
    id: 'rain-sr',
    element: 'rain',
    rarity: 'SR',
    name: '雨牌',
    imageSrc: '/items/雨牌SR.png',
  },
  {
    id: 'rain-ssr',
    element: 'rain',
    rarity: 'SSR',
    name: '雨牌',
    imageSrc: '/items/雨牌SSR.png',
  },
]

/** 根据稀有度查找模板 */
export const getCardTemplate = (element: CardTemplate['element'], rarity: CardRarity) =>
  cardTemplates.find((template) => template.element === element && template.rarity === rarity)

/** 抽奖池：R 级卡片（火牌、水牌、电牌、树牌、雨牌） */
export const cardDrawPool: CardTemplate[] = cardTemplates.filter((template) => template.rarity === 'R')

/** 升级链：R → SR → SSR */
export const cardUpgradeChain: CardRarity[] = ['R', 'SR', 'SSR']

/** 升级所需同稀有度卡片数量 */
export const CARD_UPGRADE_COST = 10

/** 熟练度上限 */
export const MASTERY_POINTS_MAX = 100

/** 每多少熟练度解锁一次卡片抽奖 */
export const MASTERY_POINTS_PER_DRAW = 10

/** 解锁探险入口所需最少卡片数（按张数累加，含 R/SR/SSR） */
export const ADVENTURE_UNLOCK_TOTAL_CARDS = 3

/** 探险世界列表（目前入口不可点击） */
export const adventureWorlds: AdventureWorld[] = [
  { id: 'ice', name: '冰雪世界', description: '雪花飘飘的冒险之地。', imageSrc: '/items/冰雪世界入口.png' },
  { id: 'fire', name: '火焰山', description: '燃烧着炽热岩浆的试炼场。', imageSrc: '/items/火焰山入口.png' },
  { id: 'rainbow', name: '彩虹世界', description: '横跨天空的七色奇景。', imageSrc: '/items/彩虹世界入口.png' },
  { id: 'candy', name: '糖果世界', description: '由糖果搭建的甜蜜乐园。', imageSrc: '/items/糖果世界入口.png' },
]

/** 稀有度顺序标签 */
export const rarityLabel: Record<CardRarity, string> = {
  R: 'R',
  SR: 'SR',
  SSR: 'SSR',
}
