import { useEffect, useMemo, useRef, useState } from 'react'
import type {
  AdventureAttackResult,
  AdventureBattleReward,
  AdventureBattleState,
  GameState,
  LearningItem,
} from '../types'
import {
  ICE_WORLD_CONFIG,
} from '../data/adventureWorlds'
import {
  applyBossAttack,
  applyPlayerAttack,
  buildBattleCards,
  calculateBossAttack,
  calculatePlayerAttack,
  canUseAssistWord,
  createBattleState,
  getAvailablePartners,
  pickBossSkill,
  pickRandomBoss,
} from '../game/adventureBattle'
import type { SelectedBattleCard } from '../game/adventureBattle'
import { calculateBattleReward } from '../game/adventureRewards'
import { inventoryCatalog } from '../data/economy'
import { startHoldToScore } from '../speech/recognition'
import { speakSequence, speakText } from '../speech/tts'

/* ==================== 组件 Props ==================== */

interface AdventureBattleProps {
  state: GameState
  items: LearningItem[]
  /** 入口弹窗选中的伙伴 ID（可选） */
  selectedPartnerId?: string | null
  /** 入口弹窗选中的卡片列表 */
  selectedCards: SelectedBattleCard[]
  onBattleEnd: (reward: AdventureBattleReward) => void
  onExit: () => void
}

/* ==================== 战斗阶段 ==================== */

type BattleUiPhase = 'prepare' | 'battle' | 'result'

/** Boss 技能 ID → 特效图路径（护盾类改为代码生成，不在此列） */
const BOSS_SKILL_EFFECT_SRC: Record<string, string> = {
  'boss-cold-wind': '/adventures/ice/effect-cold-wind.png',
  'boss-frost-lock': '/adventures/ice/effect-cold-wind.png',
  'boss-blizzard-strike': '/adventures/ice/effect-cold-wind.png',
  'boss-frost-curse': '/adventures/ice/effect-ice-shield.png',
}

/* ==================== 主组件 ==================== */

export const AdventureBattle = ({ state, items, selectedPartnerId, selectedCards, onBattleEnd, onExit }: AdventureBattleProps) => {
  const world = ICE_WORLD_CONFIG
  const difficulty = world.difficulties[0]

  // UI 阶段（选择已在入口弹窗完成，直接进入战斗）
  const [uiPhase, setUiPhase] = useState<BattleUiPhase>('battle')

  // 可用伙伴（用于解析选中的伙伴）
  const availablePartners = useMemo(() => getAvailablePartners(state), [state])

  // 战斗状态
  const [battle, setBattle] = useState<AdventureBattleState | null>(null)

  // 发音阶段
  const [pronunciationStep, setPronunciationStep] = useState<'selectCard' | 'mainWord' | 'assistWord'>('selectCard')
  const [isListening, setIsListening] = useState(false)
  const [mainWordScore, setMainWordScore] = useState<number | null>(null)
  const [lastAttackResult, setLastAttackResult] = useState<AdventureAttackResult | null>(null)

  // 倒计时
  const [timeLeft, setTimeLeft] = useState(difficulty.turnTimeLimit)

  // 结算
  const [reward, setReward] = useState<AdventureBattleReward | null>(null)

  // 动画
  const [bossShake, setBossShake] = useState(false)
  // 受击抖动的目标：英雄或伙伴
  const [playerShakeTarget, setPlayerShakeTarget] = useState<'hero' | 'partner' | null>(null)
  // Boss 姿态：idle=站立, attack=攻击, hit=受击
  const [bossPose, setBossPose] = useState<'idle' | 'attack' | 'hit'>('idle')
  // 技能特效叠加层
  const [activeEffectSrc, setActiveEffectSrc] = useState<string | null>(null)
  const effectTimerRef = useRef<number | null>(null)
  // 护盾特效目标（代码生成护盾，罩在目标角色身上）
  const [shieldTarget, setShieldTarget] = useState<'boss' | 'hero' | 'partner' | null>(null)
  const shieldTimerRef = useRef<number | null>(null)

  // 退出二次确认
  const [showExitConfirm, setShowExitConfirm] = useState(false)

  /** 短暂显示技能特效图 */
  const showEffect = (src: string) => {
    if (effectTimerRef.current) window.clearTimeout(effectTimerRef.current)
    setActiveEffectSrc(src)
    effectTimerRef.current = window.setTimeout(() => setActiveEffectSrc(null), 900)
  }

  /** 在目标角色身上显示代码生成的护盾特效 */
  const showShield = (target: 'boss' | 'hero' | 'partner') => {
    if (shieldTimerRef.current) window.clearTimeout(shieldTimerRef.current)
    setShieldTarget(target)
    shieldTimerRef.current = window.setTimeout(() => setShieldTarget(null), 1200)
  }

  // 组件卸载时清理特效计时器
  useEffect(() => {
    return () => {
      if (effectTimerRef.current) window.clearTimeout(effectTimerRef.current)
      if (shieldTimerRef.current) window.clearTimeout(shieldTimerRef.current)
    }
  }, [])

  // 用 ref 同步最新状态，避免异步回调中的闭包过期
  const battleRef = useRef(battle)
  battleRef.current = battle
  const holdToSpeakRef = useRef<ReturnType<typeof startHoldToScore> | null>(null)
  // 防止 StrictMode 下超时重复触发
  const timeoutHandledRef = useRef(false)

  /* ==================== 准备阶段 ==================== */

  const handleStartBattle = () => {
    const seed = `${Date.now()}-${Math.random().toString(16).slice(2)}`
    const boss = pickRandomBoss(world, seed)
    const cards = buildBattleCards(state, items, selectedCards, seed)

    if (cards.length === 0) return

    const partner = selectedPartnerId
      ? availablePartners.find((p) => p.id === selectedPartnerId) ?? null
      : null

    const battleState = createBattleState({ world, difficulty, boss, cards, partner })
    setBattle(battleState)
    setUiPhase('battle')
    setPronunciationStep('selectCard')
    setTimeLeft(difficulty.turnTimeLimit)
  }

  // 挂载时直接开始战斗（英雄与卡片已在入口弹窗选好）
  useEffect(() => {
    handleStartBattle()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* ==================== 倒计时 ==================== */

  useEffect(() => {
    if (uiPhase !== 'battle' || !battle) return
    // 只在玩家回合计时；发音期间暂停倒计时，避免打断朗读
    if (battle.phase !== 'playerTurn' || isListening) return

    if (timeLeft <= 0) {
      handleTimeout()
      return
    }

    const timerId = window.setTimeout(() => setTimeLeft((prev) => prev - 1), 1000)
    return () => window.clearTimeout(timerId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uiPhase, battle, timeLeft, isListening])

  const handleTimeout = () => {
    if (timeoutHandledRef.current) return
    const current = battleRef.current
    if (!current || current.phase !== 'playerTurn') return
    timeoutHandledRef.current = true
    // 超时视为 0 伤害攻击
    const result: AdventureAttackResult = {
      damage: 0,
      isCritical: false,
      isFinisher: false,
      mainWordScore: 0,
      assistWordScore: null,
      mainWordGrade: '超时',
      assistWordGrade: null,
      log: ['⏰ 时间到！本回合未能发动攻击。'],
    }
    setLastAttackResult(result)
    setPronunciationStep('selectCard')
    const nextState = applyPlayerAttack(current, result)
    setBattle(nextState)

    if (nextState.phase === 'bossTurn') {
      window.setTimeout(() => executeBossTurn(nextState), 800)
    } else if (nextState.phase === 'victory' || nextState.phase === 'defeat' || nextState.phase === 'timeout') {
      window.setTimeout(() => handleBattleEnd(nextState), 800)
    }
  }

  /* ==================== 发音流程 ==================== */

  const handleSelectCard = (index: number) => {
    if (!battle || battle.phase !== 'playerTurn') return
    setBattle({ ...battle, selectedCardIndex: index })
    setPronunciationStep('mainWord')
    setMainWordScore(null)
  }

  /** 朗读途中返回重新选卡 */
  const handleBackToSelectCard = () => {
    if (isListening) return
    setPronunciationStep('selectCard')
    setMainWordScore(null)
  }

  const startHoldMainWord = () => {
    const current = battleRef.current
    if (!current || current.phase !== 'playerTurn' || isListening || holdToSpeakRef.current) return
    const card = current.cards[current.selectedCardIndex]
    if (!card) return

    setIsListening(true)
    const session = startHoldToScore(card.mainWord, 'en-US', 'latin')
    holdToSpeakRef.current = session
    session.promise
      .then(async (result) => {
        const latest = battleRef.current
        if (!latest || latest.phase !== 'playerTurn') return
        setMainWordScore(result.score)

        // 判断是否可以使用辅助词
        if (canUseAssistWord(latest)) {
          setPronunciationStep('assistWord')
        } else {
          // 不能使用辅助词，直接计算
          await finishAttack(result.score, null)
        }
      })
      .catch(async () => {
        // 识别失败，给 0 分
        setMainWordScore(0)
        await finishAttack(0, null)
      })
      .finally(() => {
        holdToSpeakRef.current = null
        setIsListening(false)
      })
  }

  const startHoldAssistWord = () => {
    const current = battleRef.current
    if (!current || isListening || holdToSpeakRef.current) return
    const card = current.cards[current.selectedCardIndex]
    if (!card) return

    setIsListening(true)
    const session = startHoldToScore(card.assistWord, 'en-US', 'latin')
    holdToSpeakRef.current = session
    session.promise
      .then(async (result) => {
        await finishAttack(mainWordScore ?? 0, result.score)
      })
      .catch(async () => {
        await finishAttack(mainWordScore ?? 0, 0)
      })
      .finally(() => {
        holdToSpeakRef.current = null
        setIsListening(false)
      })
  }

  const stopHoldBattleSpeech = () => {
    holdToSpeakRef.current?.stop()
  }

  const handleSkipAssistWord = async () => {
    await finishAttack(mainWordScore ?? 0, null)
  }

  const finishAttack = async (mainScore: number, assistScore: number | null) => {
    const current = battleRef.current
    if (!current || current.phase !== 'playerTurn') return

    const card = current.cards[current.selectedCardIndex]
    const seed = `${Date.now()}-${current.currentTurn}-${Math.random().toString(16).slice(2)}`

    const result = calculatePlayerAttack({
      state: current,
      world,
      card,
      mainWordScore: mainScore,
      assistWordScore: assistScore,
      randomSeed: seed,
    })

    setLastAttackResult(result)
    setBossShake(true)
    setBossPose('hit')
    window.setTimeout(() => {
      setBossShake(false)
      setBossPose('idle')
    }, 500)

    // 播放攻击特效
    if (result.isFinisher) {
      showEffect('/adventures/ice/effect-finisher.png')
    } else if (result.isCritical) {
      showEffect('/adventures/ice/effect-knight-critical.png')
    } else if (card.element === 'fire') {
      showEffect('/adventures/ice/effect-fire-attack.png')
    } else if (result.mainWordScore >= 75) {
      showEffect('/adventures/ice/effect-pronounce-success.png')
    }

    const nextState = applyPlayerAttack(current, result)
    setBattle(nextState)
    setPronunciationStep('selectCard')
    setTimeLeft(difficulty.turnTimeLimit)
    timeoutHandledRef.current = false

    if (nextState.phase === 'victory') {
      window.setTimeout(() => handleBattleEnd(nextState), 1000)
    } else if (nextState.phase === 'bossTurn') {
      // 延迟执行 Boss 回合
      window.setTimeout(() => executeBossTurn(nextState), 1200)
    }
  }

  /* ==================== Boss 回合 ==================== */

  const executeBossTurn = (currentBattle: AdventureBattleState) => {
    if (!currentBattle || currentBattle.phase !== 'bossTurn') return

    setLastAttackResult(null)
    setBossPose('attack')
    const seed = `${Date.now()}-boss-${currentBattle.currentTurn}`
    const skillId = pickBossSkill(currentBattle.boss, seed)
    const result = calculateBossAttack({ state: currentBattle, skillId, randomSeed: seed })

    // 播放 Boss 技能特效：护盾类直接罩在目标角色身上（代码生成）
    const bossEffectSrc = BOSS_SKILL_EFFECT_SRC[skillId]
    if (skillId === 'boss-ice-shield') {
      showShield('boss')
    } else if (result.isDodged) {
      showEffect('/adventures/ice/effect-kirby-dodge.png')
    } else if (currentBattle.partner?.skill.skillId === 'waddle-guard' && result.damage > 0) {
      showShield(result.target)
    } else if (bossEffectSrc) {
      showEffect(bossEffectSrc)
    }

    if (result.damage > 0) {
      setPlayerShakeTarget(result.target)
      window.setTimeout(() => setPlayerShakeTarget(null), 500)
    }

    const nextState = applyBossAttack(currentBattle, result, skillId)
    setBattle(nextState)
    window.setTimeout(() => setBossPose('idle'), 800)

    if (nextState.phase === 'defeat' || nextState.phase === 'timeout') {
      window.setTimeout(() => handleBattleEnd(nextState), 1000)
    } else {
      setTimeLeft(difficulty.turnTimeLimit)
    }
  }

  /* ==================== 战斗结束 ==================== */

  const handleBattleEnd = (finalState: AdventureBattleState) => {
    const battleReward = calculateBattleReward(finalState)
    setReward(battleReward)
    setUiPhase('result')
    onBattleEnd(battleReward)
  }

  /* ==================== 播放标准发音 ==================== */

  const handlePlayWord = (word: string, meaning?: string) => {
    if (!meaning) {
      void speakText(word, 'en-US', { rate: 0.8 })
      return
    }

    void speakSequence([
      { text: word, lang: 'en-US', options: { rate: 0.8 } },
      { text: meaning, lang: 'zh-CN', options: { rate: 0.9, pitch: 1.12 } },
    ])
  }

  /* ==================== 渲染：结算阶段 ==================== */

  if (uiPhase === 'result' && reward && battle) {
    const isVictory = reward.isVictory
    const resultBgSrc = isVictory
      ? '/adventures/ice/bg-result-victory.png'
      : '/adventures/ice/bg-result-defeat.png'
    return (
      <div className="adventure-battle-overlay">
        <div
          className={`adventure-result-panel ${isVictory ? 'victory' : 'defeat'}`}
          style={{ backgroundImage: `url(${resultBgSrc})` }}
        >
          <div className="adventure-result-icon">{isVictory ? '🎉' : '💪'}</div>
          <h2>{isVictory ? '胜利！' : battle.phase === 'timeout' ? '时间到！' : '挑战失败'}</h2>
          <p className="soft-text">
            {isVictory
              ? `成功击败了 ${battle.boss.name}！`
              : battle.phase === 'timeout'
                ? `${difficulty.maxTurns} 回合用完了，${battle.boss.name} 还剩 ${battle.bossHp} HP`
                : `被 ${battle.boss.name} 击败了，再接再厉！`}
          </p>

          <div className="adventure-reward-grid">
            {reward.rewardItems.length > 0 ? (
              reward.rewardItems.map(({ key, amount }) => {
                const meta = inventoryCatalog[key]
                return (
                  <div className="adventure-reward-item" key={key}>
                    {meta.iconSrc
                      ? <img src={meta.iconSrc} alt="" className="reward-item-img" />
                      : <span className="reward-emoji">{meta.emoji}</span>}
                    <span>{meta.label} ×{amount}</span>
                  </div>
                )
              })
            ) : (
              <>
                <div className="adventure-reward-item">
                  <span className="reward-emoji">⭐</span>
                  <span>星星 ×{reward.stars}</span>
                </div>
                <div className="adventure-reward-item">
                  <span className="reward-emoji">🃏</span>
                  <span>卡片碎片 ×{reward.cardFragments}</span>
                </div>
                <div className="adventure-reward-item">
                  <span className="reward-emoji">💎</span>
                  <span>冰晶 ×{reward.worldCurrency}</span>
                </div>
              </>
            )}
            {!isVictory && (
              <p className="soft-text">失败奖励比例：{Math.round(reward.rewardRatio * 100)}%</p>
            )}
          </div>

          <button type="button" className="primary-button" onClick={onExit}>
            返回
          </button>
        </div>
      </div>
    )
  }

  /* ==================== 渲染：战斗阶段 ==================== */

  if (!battle) return null

  const currentCard = battle.cards[battle.selectedCardIndex]
  const isPlayerTurn = battle.phase === 'playerTurn'

  // Boss 冰甲护盾是否生效中（持续 2 回合）
  const bossShieldEffect = battle.bossEffects.find((effect) => effect.type === 'shield') ?? null

  // 战斗快结束时边框变红：最后一回合，或任一方血量 ≤ 30%
  const isBattleEnding =
    battle.currentTurn >= battle.maxTurns ||
    battle.heroHp <= battle.heroMaxHp * 0.3 ||
    (battle.partnerMaxHp > 0 && battle.partnerHp <= battle.partnerMaxHp * 0.3) ||
    battle.bossHp <= battle.bossMaxHp * 0.3

  return (
    <div className="adventure-battle-overlay">
      {/* 大背景：显示在装饰边框内部 */}
      <div className="adventure-battle-bg" style={{ backgroundImage: `url(${world.battleBgSrc})` }} />
      {/* 全屏装饰边框：战斗中蓝色，快结束时红色 */}
      <img
        src="/adventures/ice/battle-frame.png"
        alt=""
        className={`adventure-battle-frame${isBattleEnding ? ' danger' : ''}`}
      />
      <button type="button" className="adventure-exit-btn" aria-label="退出" onClick={() => setShowExitConfirm(true)}>✕</button>
      <div className="adventure-battle-container">
        {/* 顶部状态栏 */}
        <div className="adventure-battle-topbar">
          <div className="adventure-turn-info">
            <span className="adventure-turn-badge">第 {battle.currentTurn}/{battle.maxTurns} 回合</span>
            <span className={`adventure-timer${timeLeft <= 5 ? ' urgent' : ''}`}>
              <img src="/adventures/ice/icon-turn-timer.png" alt="" className="adventure-timer-icon" />
              {timeLeft}s
            </span>
          </div>
        </div>

        {/* 对战区域：英雄在左，Boss 在右 */}
        <div className="adventure-battle-row">
          {/* 玩家区域（左）：每个英雄单独血条 */}
          <div className="adventure-player-area">
            <div className="adventure-player-sprites">
              <div className={`adventure-hero-unit${playerShakeTarget === 'hero' ? ' shake' : ''}`}>
                <div className="adventure-hp-bar player-hp compact">
                  <div className="adventure-hp-fill player" style={{ width: `${(battle.heroHp / battle.heroMaxHp) * 100}%` }} />
                  <span className="adventure-hp-text">{battle.heroHp}/{battle.heroMaxHp}</span>
                </div>
                <div className="adventure-sprite-wrap">
                  <img src="/partners/kabi.png" alt="卡比" className="adventure-player-img" />
                  {shieldTarget === 'hero' && <div className="shield-bubble guard" />}
                </div>
                <span className="adventure-hero-name">卡比</span>
              </div>
              {battle.partner && (
                <div className={`adventure-hero-unit${playerShakeTarget === 'partner' ? ' shake' : ''}`}>
                  <div className="adventure-hp-bar player-hp compact">
                    <div className="adventure-hp-fill player" style={{ width: `${(battle.partnerHp / battle.partnerMaxHp) * 100}%` }} />
                    <span className="adventure-hp-text">{battle.partnerHp}/{battle.partnerMaxHp}</span>
                  </div>
                  <div className="adventure-sprite-wrap">
                    <img src={battle.partner.imageSrc} alt={battle.partner.name} className="adventure-player-img partner" />
                    {shieldTarget === 'partner' && <div className="shield-bubble guard" />}
                  </div>
                  <span className="adventure-hero-name">{battle.partner.name}</span>
                </div>
              )}
            </div>
            {battle.playerEffects.length > 0 && (
              <div className="adventure-effects-row">
                {battle.playerEffects.map((effect) => (
                  <span key={effect.id} className="adventure-effect-badge debuff">❄️ {effect.name}</span>
                ))}
              </div>
            )}
          </div>

          {/* Boss 区域（右） */}
          <div className="adventure-boss-area">
            <div className="adventure-hp-bar boss-hp">
              <div className="adventure-hp-fill" style={{ width: `${(battle.bossHp / battle.bossMaxHp) * 100}%` }} />
              <span className="adventure-hp-text">{battle.bossHp}/{battle.bossMaxHp}</span>
            </div>
            <div className={`adventure-boss-sprite${bossShake ? ' shake' : ''}`}>
              <img
                src={
                  bossPose === 'attack' && battle.boss.attackImageSrc
                    ? battle.boss.attackImageSrc
                    : bossPose === 'hit' && battle.boss.hitImageSrc
                      ? battle.boss.hitImageSrc
                      : battle.boss.imageSrc
                }
                alt={battle.boss.name}
              />
              {(shieldTarget === 'boss' || bossShieldEffect) && (
                <div className={`shield-bubble ice${bossShieldEffect ? ' active' : ''}`}>
                  {bossShieldEffect && <span className="shield-turns">🧊 {bossShieldEffect.remainingTurns} 回合</span>}
                </div>
              )}
            </div>
            <span className="adventure-boss-name">{battle.boss.name}</span>
            {battle.bossEffects.length > 0 && (
              <div className="adventure-effects-row">
                {battle.bossEffects.map((effect) => (
                  <span key={effect.id} className="adventure-effect-badge">🧊 {effect.name}</span>
                ))}
              </div>
            )}
          </div>

          {/* 技能特效叠加层：显示在英雄与 Boss 之间 */}
          {activeEffectSrc && (
            <div className="adventure-effect-overlay">
              <img src={activeEffectSrc} alt="" className="adventure-effect-img" />
            </div>
          )}
        </div>

        {/* 攻击结果展示 */}
        {lastAttackResult && battle.phase !== 'victory' && (
          <div className="adventure-attack-result">
            {lastAttackResult.damage > 0 ? (
              <span className={`damage-number${lastAttackResult.isCritical ? ' critical' : ''}${lastAttackResult.isFinisher ? ' finisher' : ''}`}>
                {lastAttackResult.isCritical && (
                  <img src="/adventures/ice/icon-critical.png" alt="" className="adventure-result-icon-img" />
                )}
                -{lastAttackResult.damage}{lastAttackResult.isCritical ? ' 暴击!' : ''}{lastAttackResult.isFinisher ? ' 终结!' : ''}
              </span>
            ) : (
              <span className="damage-number miss">
                <img src="/adventures/ice/icon-dodge.png" alt="" className="adventure-result-icon-img" />
                MISS
              </span>
            )}
          </div>
        )}

        {/* 操作区域 */}
        <div className="adventure-action-area">
          {pronunciationStep === 'selectCard' && isPlayerTurn && (
            <div className="adventure-card-select">
              <p className="adventure-action-hint">选择一张卡片发动攻击</p>
              <div className="adventure-card-row">
                {battle.cards.map((card, index) => (
                  <button
                    key={`${card.templateId}-${index}`}
                    type="button"
                    className={`adventure-battle-card${battle.selectedCardIndex === index ? ' selected' : ''}`}
                    onClick={() => handleSelectCard(index)}
                  >
                    <img src={card.imageSrc} alt={card.mainWord} className="card-art" />
                    <span className="card-word">{card.mainWord}</span>
                    <small>伤害 {card.baseDamage}</small>
                  </button>
                ))}
              </div>
            </div>
          )}

          {pronunciationStep === 'mainWord' && currentCard && (
            <div className="adventure-pronunciation-panel">
              <p className="adventure-action-hint">读出主词造成伤害！</p>
              <div className="adventure-word-display">
                <span className="adventure-word-text">{currentCard.mainWord}</span>
                <span className="adventure-word-meaning">{currentCard.mainWordMeaning}</span>
              </div>
              <div className="adventure-word-actions">
                <button type="button" className="ghost-button" onClick={handleBackToSelectCard} disabled={isListening}>
                  ← 返回选卡
                </button>
                <button type="button" className="ghost-button" onClick={() => handlePlayWord(currentCard.mainWord, currentCard.mainWordMeaning)}>
                  🔊 听发音
                </button>
                <button
                  type="button"
                  className="primary-button"
                  onPointerDown={(event) => {
                    event.currentTarget.setPointerCapture(event.pointerId)
                    startHoldMainWord()
                  }}
                  onPointerUp={stopHoldBattleSpeech}
                  onPointerCancel={stopHoldBattleSpeech}
                >
                  {isListening ? '🎤 松开就攻击...' : '🎤 按住朗读'}
                </button>
              </div>
            </div>
          )}

          {pronunciationStep === 'assistWord' && currentCard && (
            <div className="adventure-pronunciation-panel">
              <p className="adventure-action-hint">
                主词得分：{mainWordScore} 分 ✨ 读出辅助词获得额外加成！
              </p>
              <div className="adventure-word-display">
                <span className="adventure-word-text">{currentCard.assistWord}</span>
                <span className="adventure-word-meaning">{currentCard.assistWordMeaning}</span>
              </div>
              <div className="adventure-word-actions">
                <button type="button" className="ghost-button" onClick={handleBackToSelectCard} disabled={isListening}>
                  ← 返回选卡
                </button>
                <button type="button" className="ghost-button" onClick={() => handlePlayWord(currentCard.assistWord, currentCard.assistWordMeaning)}>
                  🔊 听发音
                </button>
                <button
                  type="button"
                  className="primary-button"
                  onPointerDown={(event) => {
                    event.currentTarget.setPointerCapture(event.pointerId)
                    startHoldAssistWord()
                  }}
                  onPointerUp={stopHoldBattleSpeech}
                  onPointerCancel={stopHoldBattleSpeech}
                >
                  {isListening ? '🎤 松开就加成...' : '🎤 按住读辅助词'}
                </button>
                <button type="button" className="ghost-button" onClick={handleSkipAssistWord}>
                  跳过
                </button>
              </div>
            </div>
          )}

          {!isPlayerTurn && battle.phase === 'bossTurn' && (
            <div className="adventure-boss-turn-hint">
              <p>🐺 {battle.boss.name} 正在行动...</p>
            </div>
          )}
        </div>

        {/* 战斗日志 */}
        <div className="adventure-battle-log">
          {battle.log.slice(-5).map((entry, index) => (
            <p key={index} className="adventure-log-entry">{entry}</p>
          ))}
        </div>
      </div>

      {/* 退出二次确认弹窗 */}
      {showExitConfirm && (
        <div className="adventure-exit-confirm-overlay">
          <div className="adventure-exit-confirm-card">
            <h3>确定要退出战斗吗？</h3>
            <p>现在退出将<strong>不会获得任何奖励</strong>哦！</p>
            <div className="adventure-exit-confirm-actions">
              <button type="button" className="ghost-button" onClick={() => setShowExitConfirm(false)}>
                继续战斗
              </button>
              <button type="button" className="primary-button danger" onClick={onExit}>
                退出战斗
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
