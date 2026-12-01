import type { AdventureBattleReward, AdventureBattleState } from '../types'
import {
  ADVENTURE_FAIL_MIN_REWARD_RATIO,
  ADVENTURE_FAIL_REWARD_TIERS,
  ADVENTURE_REWARDS,
} from '../data/adventureWorlds'

/**
 * 根据战斗结果计算奖励。
 * - 胜利：发放完整奖励
 * - 失败：根据 Boss 剩余 HP 比例发放部分奖励
 */
export const calculateBattleReward = (state: AdventureBattleState): AdventureBattleReward => {
  const baseReward = ADVENTURE_REWARDS[state.difficultyId] ?? ADVENTURE_REWARDS.normal
  const isVictory = state.phase === 'victory'

  if (state.worldId === 'ice') {
    const rewardItems: AdventureBattleReward['rewardItems'] = [{ key: 'iceCube', amount: 1 }]
    if (Math.random() < 0.3) {
      rewardItems.push({ key: 'sapphire', amount: 1 })
    }

    return {
      stars: 0,
      cardFragments: 0,
      partnerExp: 0,
      worldCurrency: 0,
      rewardItems,
      isVictory,
      rewardRatio: 1,
    }
  }

  if (isVictory) {
    return {
      stars: baseReward.stars,
      cardFragments: baseReward.cardFragments,
      partnerExp: baseReward.partnerExp,
      worldCurrency: baseReward.worldCurrency,
      rewardItems: [],
      isVictory: true,
      rewardRatio: 1,
    }
  }

  // 失败：根据 Boss 剩余 HP 比例决定奖励比例
  const bossHpRatio = state.bossHp / state.bossMaxHp
  let rewardRatio = ADVENTURE_FAIL_MIN_REWARD_RATIO

  for (const tier of ADVENTURE_FAIL_REWARD_TIERS) {
    if (bossHpRatio <= tier.bossHpRatio) {
      rewardRatio = tier.rewardRatio
      break
    }
  }

  return {
    stars: Math.max(1, Math.round(baseReward.stars * rewardRatio)),
    cardFragments: Math.round(baseReward.cardFragments * rewardRatio),
    partnerExp: Math.round(baseReward.partnerExp * rewardRatio),
    worldCurrency: Math.round(baseReward.worldCurrency * rewardRatio),
    rewardItems: [],
    isVictory: false,
    rewardRatio,
  }
}
