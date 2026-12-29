import { buildTerrainLayout, createRng, type DeckSimConfig, DEFAULT_DECK_CONFIG, type WeatherCard } from "./engine.ts"

export interface Layer2Config {
  players: number
  rounds: number
  startCash: number
  /** Perceived Fire Risk Track (index 0 = max panic, last index = terminal complacency) */
  riskTrack: number[]
  startRiskIndex: number
  /** Min & max rate chips allowed on the board for normal policies */
  minRateChip?: number | undefined
  maxRateChip: number
  /** Escalating damage for [1, 2, 3, 4] touching burned squares */
  damageCurve: [number, number, number, number]
  /** Actions per player per round */
  actionsPerRound: number
  /** Cottage Row size (e.g., players + 2) */
  rowSize: number
  /** Per-player base risk aversion (>1 cautious, 1 balanced, <1 aggressive) */
  botRiskAversions: number[]
  /** Endgame Book-of-Business valuation multiple applied to active per-round premium revenue (0 = cash only) */
  bookMultiple: number
}

export const DEFAULT_LAYER2_CONFIG: Layer2Config = {
  players: 4,
  rounds: 10,
  startCash: 15,
  riskTrack: [6, 4, 3, 2, 2, 2, 1],
  startRiskIndex: 3, // first "2" on 6-4-3-2-2-2-1
  maxRateChip: 6,
  damageCurve: [3, 6, 10, 15],
  actionsPerRound: 2,
  rowSize: 6,
  botRiskAversions: [1.35, 1.0, 1.0, 0.7],
  bookMultiple: 0
}

interface RowCard {
  vertexIdx: number
  coins: number
}

interface OwnedPolicy {
  owner: number
  rate: number
}

export interface Layer2GameResult {
  roundsPlayed: number
  endedByBankruptcy: boolean
  bankruptPlayers: number[]
  winner: number | null // null if everyone busted simultaneously
  finalCash: number[]
  finalBookValue: number[]
  finalScores: number[]
  finalCottages: number[]
  undercuts: number
  newPolicies: number
  passes: number
  latePasses: number // passes in rounds 9-10
  fires: number
  totalLosses: number
  riskRoundsComplacent: number // risk == 1
  riskRoundsNormal: number // risk == 2
  riskRoundsPanic: number // risk >= 3
  avgRiskLevel: number
}

export interface Layer2BatchStats {
  games: number
  pctBankruptcyEnd: number
  avgEndRound: number
  winRateByBot: number[]
  bustRateByBot: number[]
  avgWinnerCash: number
  avgWinnerScore: number
  avgRunnerUpScore: number
  avgLoserScore: number
  avgBookValue: number
  avgFinalCottages: number
  avgNewPolicies: number
  avgUndercuts: number
  avgPasses: number
  avgLatePasses: number
  avgFires: number
  avgTotalLosses: number
  pctRoundsComplacent: number
  pctRoundsNormal: number
  pctRoundsPanic: number
  avgRiskLevel: number
}

function randInt(rng: () => number, maxExclusive: number): number {
  return Math.floor(rng() * maxExclusive)
}

function shuffle<T>(rng: () => number, items: T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = randInt(rng, i + 1)
    const tmp = out[i]!
    out[i] = out[j]!
    out[j] = tmp
  }
  return out
}

/** Computes connected forest component IDs (for tiles with density >= 1) and component stats. */
function analyzeClusters(
  cols: number,
  rows: number,
  density: number[],
  blocked: boolean[]
): { compId: Int16Array; compSize: number[]; compSparks: number[] } {
  const n = cols * rows
  const compId = new Int16Array(n).fill(-1)
  const compSize: number[] = []
  const compSparks: number[] = []

  for (let i = 0; i < n; i++) {
    if (compId[i] !== -1 || blocked[i] || (density[i] ?? 0) < 1) continue
    const id = compSize.length
    let size = 0
    let sparks = 0
    const queue = [i]
    compId[i] = id
    while (queue.length > 0) {
      const idx = queue.pop()!
      size++
      if ((density[idx] ?? 0) >= 2) sparks++
      const r = Math.floor(idx / cols)
      const c = idx % cols
      const neighbors: Array<[number, number]> = [
        [r - 1, c],
        [r + 1, c],
        [r, c - 1],
        [r, c + 1]
      ]
      for (const [nr, nc] of neighbors) {
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
        const nIdx = nr * cols + nc
        if (compId[nIdx] === -1 && !blocked[nIdx] && (density[nIdx] ?? 0) >= 1) {
          compId[nIdx] = id
          queue.push(nIdx)
        }
      }
    }
    compSize.push(size)
    compSparks.push(sparks)
  }

  return { compId, compSize, compSparks }
}

function vertexSquares(cols: number, vCols: number, vi: number): [number, number, number, number] {
  const vr = Math.floor(vi / vCols)
  const vc = vi % vCols
  return [
    vr * cols + vc,
    vr * cols + vc + 1,
    (vr + 1) * cols + vc,
    (vr + 1) * cols + vc + 1
  ]
}

/**
 * Heuristic value function for a bot evaluating insuring or undercutting a vertex at a given rate.
 * Bots dynamically become more aggressive when trailing the leader and more cautious when leading or cash-tight.
 */
function evaluateCottage(params: {
  player: number
  baseRiskAversion: number
  vi: number
  rate: number
  isUndercut: boolean
  rivalOwner: number | null
  roundsLeft: number
  cash: number[]
  policies: Map<number, OwnedPolicy>
  cols: number
  vCols: number
  density: number[]
  blocked: boolean[]
  clusters: { compId: Int16Array; compSize: number[]; compSparks: number[] }
  damageCurve: [number, number, number, number]
  bookMultiple: number
  rng: () => number
}): number {
  const {
    player,
    baseRiskAversion,
    vi,
    rate,
    isUndercut,
    rivalOwner,
    roundsLeft,
    cash,
    policies,
    cols,
    vCols,
    density,
    blocked,
    clusters,
    damageCurve,
    bookMultiple,
    rng
  } = params

  const myCash = cash[player] ?? 0
  const maxCash = Math.max(...cash)
  const cashGap = maxCash - myCash

  // Dynamic aggression: trailing players lower their risk aversion; leaders stay disciplined
  const catchupFactor = cashGap > 0 ? Math.max(0.55, 1 - cashGap / 45) : 1.05
  const riskAversion = baseRiskAversion * catchupFactor

  // 1. Expected remaining income + endgame Book-of-Business valuation (high-rate cottages are more likely to get undercut sooner)
  const retention = rate >= 5 ? 0.55 : rate === 4 ? 0.68 : rate === 3 ? 0.8 : rate === 2 ? 0.92 : 1.0
  const effectiveRounds = Math.max(1, roundsLeft * retention)
  const endgameBookBonus = rate * bookMultiple * retention
  const expectedIncome = rate * effectiveRounds + endgameBookBonus

  // 2. Local + cluster fire risk estimate
  const sqs = vertexSquares(cols, vCols, vi)
  let forestSides = 0
  let currentWoodSides = 0
  let hotSides = 0
  const touchedComps = new Map<number, number>() // compId -> how many sides of this vertex touch that cluster

  for (const sq of sqs) {
    if (blocked[sq]) continue
    forestSides++
    const d = density[sq] ?? 0
    if (d >= 1) currentWoodSides++
    if (d >= 2) hotSides++
    const cid = clusters.compId[sq] ?? -1
    if (cid >= 0) touchedComps.set(cid, (touchedComps.get(cid) ?? 0) + 1)
  }

  // Baseline background risk over remaining rounds (lakes reduce max sides & total-loss exposure)
  const horizonFrac = roundsLeft / 10
  const maxPossibleDmg = damageCurve[Math.max(0, forestSides - 1)] ?? damageCurve[3]
  const typicalDmg = currentWoodSides > 0
    ? (damageCurve[Math.min(3, Math.max(0, currentWoodSides - 1))] ?? damageCurve[1])
    : damageCurve[0]

  // Probability of burning scales with how many 2-tree sparks sit in the connected clusters touching this cottage
  let sparkLoad = 0
  let clusterLoad = 0
  for (const cid of touchedComps.keys()) {
    sparkLoad += clusters.compSparks[cid] ?? 0
    clusterLoad += clusters.compSize[cid] ?? 0
  }

  // Approximate per-game burn hazard: background growth hazard + live cluster spark hazard
  const backgroundProb = (forestSides / 4) * 0.65 * horizonFrac
  const liveSparkProb = Math.min(0.85, sparkLoad * 0.12 + clusterLoad * 0.015 + hotSides * 0.08)
  const burnProb = Math.min(0.95, backgroundProb * 0.65 + liveSparkProb * 0.75)

  const blendedClaim = 0.55 * typicalDmg + 0.45 * (maxPossibleDmg * (forestSides === 4 ? 0.7 : 0.8))
  let expectedLoss = burnProb * blendedClaim

  // 3. Correlated portfolio / solvency check: how much damage would I take if the clusters touching `vi` burned right now?
  let correlatedBurst = currentWoodSides > 0 ? (damageCurve[currentWoodSides - 1] ?? damageCurve[0]) : damageCurve[0]
  for (const [otherVi, pol] of policies) {
    if (pol.owner !== player || otherVi === vi) continue
    const otherSqs = vertexSquares(cols, vCols, otherVi)
    let sharedHits = 0
    for (const osq of otherSqs) {
      const ocid = clusters.compId[osq] ?? -1
      if (ocid >= 0 && touchedComps.has(ocid)) sharedHits++
    }
    if (sharedHits > 0) {
      correlatedBurst += damageCurve[Math.min(3, sharedHits - 1)] ?? damageCurve[0]
    }
  }

  // Extra penalty if a correlated fire on this cluster would threaten bankruptcy (cash + next income < burst)
  let myCurrentIncome = rate
  for (const pol of policies.values()) {
    if (pol.owner === player) myCurrentIncome += pol.rate
  }
  const bufferAfterIncome = myCash + myCurrentIncome
  const solvencyShortfall = Math.max(0, correlatedBurst - bufferAfterIncome)
  const solvencyPenalty = solvencyShortfall * 0.9 * riskAversion

  // Slight strategic bonus for undercutting the current leader (denying their juicy income)
  let denialBonus = 0
  if (isUndercut && rivalOwner !== null) {
    const rivalCash = cash[rivalOwner] ?? 0
    denialBonus = rivalCash >= maxCash ? 1.5 : 0.6
  }

  // Tiny random jitter so bots break near-ties organically
  const jitter = (rng() - 0.5) * 0.6
  return expectedIncome - riskAversion * expectedLoss - solvencyPenalty + denialBonus + jitter
}

export function simulateLayer2Game(cfg: Layer2Config, seed: number): Layer2GameResult {
  const rng = createRng(seed)

  // Locked Layer 1 parameters: 9x6, 3 Lakes (via oneMtnTwoLakes layout -> 3 blocked terrain lakes),
  // 5-Location-Card procedural setup, Option B 48-card deck, 6 weather cards/round, slideEast overflow.
  const worldCfg: DeckSimConfig = {
    ...DEFAULT_DECK_CONFIG,
    cols: 9,
    rows: 6,
    rounds: cfg.rounds,
    cardsPerRound: 6,
    discardUnseenPerRound: 1,
    terrain: "oneMtnTwoLakes",
    maxDensity: 2,
    overflowMode: "slideEast",
    sunCopiesPerRow: 6,
    lightningCopiesPerRow: 2,
    windPool: [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 2, 2, 2, 3, 4, 5],
    ignition: "threshold2",
    spreadThreshold: 1
  }

  const { cols, rows } = worldCfg
  const vCols = cols - 1
  const vRows = rows - 1
  const vCount = vCols * vRows
  const { blocked } = buildTerrainLayout(cols, rows, worldCfg.terrain)
  const density = Array.from({ length: cols * rows }, () => 0)

  // Layer 1 Setup: Flip 5 Location Cards -> place +1 tree on all 4 surrounding squares, then reshuffle into Cottage Deck
  const allVertices = Array.from({ length: vCount }, (_, i) => i)
  const seedCards = shuffle(rng, allVertices).slice(0, 5)
  for (const vi of seedCards) {
    for (const sq of vertexSquares(cols, vCols, vi)) {
      if (!blocked[sq] && (density[sq] ?? 0) < worldCfg.maxDensity) {
        density[sq] = (density[sq] ?? 0) + 1
      }
    }
  }

  // Cottage Deck & Row
  let cottageDraw = shuffle(rng, allVertices)
  let cottageDiscard: number[] = []
  const policies = new Map<number, OwnedPolicy>() // vertexIdx -> owned policy
  const row: RowCard[] = []

  const drawCottage = (): number | null => {
    const occupied = new Set<number>([...policies.keys(), ...row.map((r) => r.vertexIdx)])
    for (let attempt = 0; attempt < vCount * 2; attempt++) {
      if (cottageDraw.length === 0) {
        if (cottageDiscard.length === 0) return null
        cottageDraw = shuffle(rng, cottageDiscard)
        cottageDiscard = []
      }
      const next = cottageDraw.pop()!
      if (!occupied.has(next)) return next
      cottageDiscard.push(next)
    }
    return null
  }

  const refillRow = () => {
    while (row.length < cfg.rowSize) {
      const next = drawCottage()
      if (next === null) break
      row.push({ vertexIdx: next, coins: 0 })
    }
  }
  refillRow()

  // Weather Deck (48-card Option B)
  const templateDeck: WeatherCard[] = []
  let windCursor = 0
  const nextWind = () => {
    const w = worldCfg.windPool[windCursor % worldCfg.windPool.length] ?? 1
    windCursor++
    return w
  }
  for (let r = 1; r <= rows; r++) {
    for (let i = 0; i < worldCfg.sunCopiesPerRow; i++) templateDeck.push({ kind: "sun", row: r, wind: nextWind() })
    for (let i = 0; i < worldCfg.lightningCopiesPerRow; i++) {
      templateDeck.push({ kind: "lightning", row: r, wind: nextWind() })
    }
  }
  let weatherDraw = shuffle(rng, templateDeck)
  let weatherDiscard: WeatherCard[] = []
  const drawWeather = (): WeatherCard => {
    if (weatherDraw.length === 0) {
      weatherDraw = shuffle(rng, weatherDiscard)
      weatherDiscard = []
    }
    return weatherDraw.pop()!
  }

  // Player state
  const cash = Array.from({ length: cfg.players }, () => cfg.startCash)
  let riskIdx = cfg.startRiskIndex
  let weatherCol = 0

  let undercuts = 0
  let newPolicies = 0
  let passes = 0
  let latePasses = 0
  let fires = 0
  let totalLosses = 0
  let riskRoundsComplacent = 0
  let riskRoundsNormal = 0
  let riskRoundsPanic = 0
  let riskSum = 0
  let roundsPlayed = 0
  let endedByBankruptcy = false
  let bankruptPlayers: number[] = []

  for (let round = 1; round <= cfg.rounds; round++) {
    roundsPlayed = round
    const baseRisk = cfg.riskTrack[riskIdx] ?? 2
    riskSum += baseRisk
    if (baseRisk <= 1) riskRoundsComplacent++
    else if (baseRisk === 2) riskRoundsNormal++
    else riskRoundsPanic++

    const roundsLeft = cfg.rounds - round + 1
    const startPlayer = (round - 1) % cfg.players

    // 1. Action Phase (2 actions per player, 1 per turn around the table)
    for (let passIdx = 0; passIdx < cfg.actionsPerRound; passIdx++) {
      for (let offset = 0; offset < cfg.players; offset++) {
        const player = (startPlayer + offset) % cfg.players
        const baseAversion = cfg.botRiskAversions[player] ?? 1.0
        const clusters = analyzeClusters(cols, rows, density, blocked)

        let bestScore = 0 // Pass = 0
        let bestAction:
          | { kind: "new"; rowIdx: number; rate: number }
          | { kind: "undercut"; vi: number; rate: number }
          | null = null

        // Evaluate all neutral cottages in the Cottage Row
        for (let ri = 0; ri < row.length; ri++) {
          const card = row[ri]!
          const rate = Math.min(cfg.maxRateChip, baseRisk + card.coins)
          const score = evaluateCottage({
            player,
            baseRiskAversion: baseAversion,
            vi: card.vertexIdx,
            rate,
            isUndercut: false,
            rivalOwner: null,
            roundsLeft,
            cash,
            policies,
            cols,
            vCols,
            density,
            blocked,
            clusters,
            damageCurve: cfg.damageCurve,
            bookMultiple: cfg.bookMultiple,
            rng
          })
          if (score > bestScore) {
            bestScore = score
            bestAction = { kind: "new", rowIdx: ri, rate }
          }
        }

        // Evaluate undercutting any rival cottage with rate > minRateChip
        const minRate = cfg.minRateChip ?? 1
        for (const [vi, pol] of policies) {
          if (pol.owner === player || pol.rate <= minRate) continue
          const newRate = pol.rate - 1
          const score = evaluateCottage({
            player,
            baseRiskAversion: baseAversion,
            vi,
            rate: newRate,
            isUndercut: true,
            rivalOwner: pol.owner,
            roundsLeft,
            cash,
            policies,
            cols,
            vCols,
            density,
            blocked,
            clusters,
            damageCurve: cfg.damageCurve,
            bookMultiple: cfg.bookMultiple,
            rng
          })
          if (score > bestScore) {
            bestScore = score
            bestAction = { kind: "undercut", vi, rate: newRate }
          }
        }

        if (!bestAction) {
          passes++
          if (round >= cfg.rounds - 1) latePasses++
        } else if (bestAction.kind === "new") {
          const [taken] = row.splice(bestAction.rowIdx, 1)
          if (taken) {
            policies.set(taken.vertexIdx, { owner: player, rate: bestAction.rate })
            cottageDiscard.push(taken.vertexIdx)
            newPolicies++
          }
        } else {
          policies.set(bestAction.vi, { owner: player, rate: bestAction.rate })
          undercuts++
        }
      }
    }

    // 2. Income Phase (steady cadence right before Weather)
    for (const pol of policies.values()) {
      cash[pol.owner] = (cash[pol.owner] ?? 0) + pol.rate
    }

    // 3. Weather Phase (7 cards -> discard 1 unseen -> flip 6)
    const pile: WeatherCard[] = []
    for (let i = 0; i < worldCfg.cardsPerRound + worldCfg.discardUnseenPerRound; i++) pile.push(drawWeather())
    const shuffled = shuffle(rng, pile)
    const activeCards = shuffled.slice(0, worldCfg.cardsPerRound)
    weatherDiscard.push(...shuffled.slice(worldCfg.cardsPerRound))

    let housesDamagedThisRound = 0

    for (const card of activeCards) {
      weatherCol = (weatherCol + card.wind) % cols
      const targetRow = (card.row - 1) % rows
      const idx = targetRow * cols + weatherCol

      if (card.kind === "sun") {
        if (!blocked[idx] && (density[idx] ?? 0) < worldCfg.maxDensity) {
          density[idx] = (density[idx] ?? 0) + 1
        } else {
          // Slide East along row
          for (let step = 1; step < cols; step++) {
            const nc = (weatherCol + step) % cols
            const nIdx = targetRow * cols + nc
            if (blocked[nIdx]) continue
            const nd = density[nIdx] ?? 0
            if (nd < worldCfg.maxDensity) {
              density[nIdx] = nd + 1
              break
            }
          }
        }
      } else if (!blocked[idx] && (density[idx] ?? 0) >= 2) {
        // Lightning sparks! Flood-burn all connected tiles with density >= 1
        fires++
        const visited = new Uint8Array(cols * rows)
        const queue = [idx]
        visited[idx] = 1
        const burned: number[] = []
        while (queue.length > 0) {
          const bIdx = queue.pop()!
          burned.push(bIdx)
          const br = Math.floor(bIdx / cols)
          const bc = bIdx % cols
          const neighbors: Array<[number, number]> = [
            [br - 1, bc],
            [br + 1, bc],
            [br, bc - 1],
            [br, bc + 1]
          ]
          for (const [nr, nc] of neighbors) {
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
            const nIdx = nr * cols + nc
            if (!visited[nIdx] && !blocked[nIdx] && (density[nIdx] ?? 0) >= 1) {
              visited[nIdx] = 1
              queue.push(nIdx)
            }
          }
        }

        for (const bIdx of burned) density[bIdx] = 0

        // Count burning sides per vertex
        const vBurnCounts = new Uint8Array(vCount)
        for (const bIdx of burned) {
          const br = Math.floor(bIdx / cols)
          const bc = bIdx % cols
          for (const vr of [br - 1, br]) {
            for (const vc of [bc - 1, bc]) {
              if (vr >= 0 && vr < vRows && vc >= 0 && vc < vCols) {
                const vIdx = vr * vCols + vc
                vBurnCounts[vIdx] = (vBurnCounts[vIdx] ?? 0) + 1
              }
            }
          }
        }

        // Resolve claims on insured houses
        for (const [vi, pol] of [...policies]) {
          const sides = vBurnCounts[vi] ?? 0
          if (sides === 0) continue
          housesDamagedThisRound++
          const claim = cfg.damageCurve[Math.min(3, sides - 1)] ?? cfg.damageCurve[3]
          cash[pol.owner] = (cash[pol.owner] ?? 0) - claim
          if (sides >= 4) {
            totalLosses++
            policies.delete(vi)
          }
        }

        // Resolve damage on neutral houses in the Cottage Row (4 sides removes them; any damage bumps risk!)
        for (let ri = row.length - 1; ri >= 0; ri--) {
          const cardRow = row[ri]!
          const sides = vBurnCounts[cardRow.vertexIdx] ?? 0
          if (sides === 0) continue
          housesDamagedThisRound++
          if (sides >= 4) {
            totalLosses++
            cottageDiscard.push(cardRow.vertexIdx)
            row.splice(ri, 1)
          }
        }
      }

      weatherDiscard.push(card)
    }

    // Update Perceived Fire Risk Track
    if (housesDamagedThisRound === 0) {
      riskIdx = Math.min(cfg.riskTrack.length - 1, riskIdx + 1)
    } else {
      riskIdx = Math.max(0, riskIdx - housesDamagedThisRound)
    }

    // Check Bankruptcy -> game ends immediately!
    bankruptPlayers = []
    for (let p = 0; p < cfg.players; p++) {
      if ((cash[p] ?? 0) < 0) bankruptPlayers.push(p)
    }
    if (bankruptPlayers.length > 0) {
      endedByBankruptcy = true
      break
    }

    // 4. Cottage Row Maintenance: +1 coin to skipped cards, refill to rowSize
    for (const c of row) c.coins++
    refillRow()
  }

  // Compute final Book-of-Business values and total scores (Cash + bookMultiple * active per-round premiums)
  const finalCottages = Array.from({ length: cfg.players }, () => 0)
  const activePremiums = Array.from({ length: cfg.players }, () => 0)
  for (const pol of policies.values()) {
    finalCottages[pol.owner] = (finalCottages[pol.owner] ?? 0) + 1
    activePremiums[pol.owner] = (activePremiums[pol.owner] ?? 0) + pol.rate
  }
  const finalBookValue = activePremiums.map((rev) => rev * cfg.bookMultiple)
  const finalScores = cash.map((c, p) => c + (finalBookValue[p] ?? 0))

  // Determine winner (highest score among solvent companies)
  let winner: number | null = null
  let bestScore = -Infinity
  for (let p = 0; p < cfg.players; p++) {
    if ((cash[p] ?? 0) < 0) continue
    const sc = finalScores[p] ?? 0
    if (sc > bestScore) {
      bestScore = sc
      winner = p
    }
  }

  return {
    roundsPlayed,
    endedByBankruptcy,
    bankruptPlayers,
    winner,
    finalCash: cash,
    finalBookValue,
    finalScores,
    finalCottages,
    undercuts,
    newPolicies,
    passes,
    latePasses,
    fires,
    totalLosses,
    riskRoundsComplacent,
    riskRoundsNormal,
    riskRoundsPanic,
    avgRiskLevel: riskSum / Math.max(1, roundsPlayed)
  }
}

export function runLayer2Batch(cfg: Layer2Config, games: number, baseSeed = 1): Layer2BatchStats {
  const wins = Array.from({ length: cfg.players }, () => 0)
  const busts = Array.from({ length: cfg.players }, () => 0)
  let bankruptcyEnds = 0
  let roundSum = 0
  let winnerCashSum = 0
  let winnerScoreSum = 0
  let runnerUpScoreSum = 0
  let loserScoreSum = 0
  let bookValSum = 0
  let validWinnerGames = 0
  let cottagesSum = 0
  let newPolSum = 0
  let undercutSum = 0
  let passSum = 0
  let latePassSum = 0
  let fireSum = 0
  let totalLossSum = 0
  let rComp = 0
  let rNorm = 0
  let rPanic = 0
  let rTotal = 0
  let riskAvgSum = 0

  for (let g = 0; g < games; g++) {
    const res = simulateLayer2Game(cfg, baseSeed * 100_003 + g * 7919)
    if (res.endedByBankruptcy) bankruptcyEnds++
    for (const bp of res.bankruptPlayers) busts[bp] = (busts[bp] ?? 0) + 1
    if (res.winner !== null) {
      wins[res.winner] = (wins[res.winner] ?? 0) + 1
      winnerCashSum += res.finalCash[res.winner] ?? 0
      winnerScoreSum += res.finalScores[res.winner] ?? 0
      const solventScores = res.finalScores.filter((_, p) => (res.finalCash[p] ?? 0) >= 0).sort((a, b) => b - a)
      runnerUpScoreSum += solventScores[1] ?? solventScores[0] ?? 0
      loserScoreSum += solventScores[solventScores.length - 1] ?? 0
      validWinnerGames++
    }
    bookValSum += res.finalBookValue.reduce((a, b) => a + b, 0) / cfg.players
    roundSum += res.roundsPlayed
    cottagesSum += res.finalCottages.reduce((a, b) => a + b, 0) / cfg.players
    newPolSum += res.newPolicies
    undercutSum += res.undercuts
    passSum += res.passes
    latePassSum += res.latePasses
    fireSum += res.fires
    totalLossSum += res.totalLosses
    rComp += res.riskRoundsComplacent
    rNorm += res.riskRoundsNormal
    rPanic += res.riskRoundsPanic
    rTotal += res.roundsPlayed
    riskAvgSum += res.avgRiskLevel
  }

  return {
    games,
    pctBankruptcyEnd: (bankruptcyEnds / games) * 100,
    avgEndRound: roundSum / games,
    winRateByBot: wins.map((w) => (w / games) * 100),
    bustRateByBot: busts.map((b) => (b / games) * 100),
    avgWinnerCash: validWinnerGames > 0 ? winnerCashSum / validWinnerGames : 0,
    avgWinnerScore: validWinnerGames > 0 ? winnerScoreSum / validWinnerGames : 0,
    avgRunnerUpScore: validWinnerGames > 0 ? runnerUpScoreSum / validWinnerGames : 0,
    avgLoserScore: validWinnerGames > 0 ? loserScoreSum / validWinnerGames : 0,
    avgBookValue: bookValSum / games,
    avgFinalCottages: cottagesSum / games,
    avgNewPolicies: newPolSum / games,
    avgUndercuts: undercutSum / games,
    avgPasses: passSum / games,
    avgLatePasses: latePassSum / games,
    avgFires: fireSum / games,
    avgTotalLosses: totalLossSum / games,
    pctRoundsComplacent: (rComp / Math.max(1, rTotal)) * 100,
    pctRoundsNormal: (rNorm / Math.max(1, rTotal)) * 100,
    pctRoundsPanic: (rPanic / Math.max(1, rTotal)) * 100,
    avgRiskLevel: riskAvgSum / games
  }
}
