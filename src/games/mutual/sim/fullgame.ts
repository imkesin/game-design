import { buildTerrainLayout, createRng } from "./engine.ts"

export type ActionBucket = "underwrite" | "mitigate" | "reinsure" | "operations"

export interface MultiUseCard {
  action: ActionBucket
  weatherKind: "sun" | "lightning"
  row: number
  wind: number
}

export interface FullGameConfig {
  players: number
  /** Board width in columns (default 9; height is always 6 rows) */
  cols?: number | undefined
  rounds: number
  startCash: number
  riskTrack: number[]
  startRiskIndex: number
  minRateChip: number
  maxRateChip: number
  damageCurve: [number, number, number, number]
  bookMultiple: number
  actionsPerRound: number
  handSize: number
  rowSize: number
  /** Weather cards flipped each round (defaults to 6; e.g., set to `players + 2` to scale with action budget!) */
  weatherCardsPerRound?: number | undefined
  /** Optional per-round actions schedule (e.g., [1, 2, 3, 4, 5, 6]); handSize = actions + 1 each round */
  actionsSchedule?: number[] | undefined
  /** Optional per-round weather card count schedule (fixed count, ignoring Wild additions) */
  weatherSchedule?: number[] | undefined
  /** Optional blind deck cards added to the Weather Pile each round (on top of P leftover + Wilds, minus 1 unseen) */
  deckWeatherPerRound?: number[] | undefined
  /** If true, Wild actions cost wildBaseCost + wildStep*count per round, send the card to the Weather Pile, and let you take any of the 4 actions */
  useEscalatingWild?: boolean | undefined
  wildBaseCost?: number | undefined
  wildStep?: number | undefined
  /** If true, Wild cost escalates across ALL Wilds played at the table this round (shared market price!) */
  sharedWildMarket?: boolean | undefined
  /** If true, Seat 0 always starts every round (diagnostic for measuring raw turn-order advantage) */
  fixedTurnOrder?: boolean | undefined
  /** Optional extra upfront cash switching/onboarding fee paid to the bank when undercutting a rival */
  undercutFee?: number | undefined
  /** Rate drop when undercutting (default 1) */
  undercutDrop?: number | undefined
  /** If true, undercutting is a once-per-round Buyout: pay the rival their current chip upfront, lock the cottage for this round, take ownership immediately */
  undercutBuyout?: boolean | undefined
  useDistanceCost: boolean
  startMarketingLevel?: number | undefined
  marketingUpgradeCost: number
  maxMarketingLevel: number
  /** Max distinct squares thinned per Mitigate action (always max 1 cube per square) */
  maxThinSpots: number
  thinCost: number
  /** Base cost of hiring a 1-time Firefighter, plus `firefighterStep` for each firefighter already on the map */
  firefighterBaseCost: number
  firefighterStep: number
  /** Cost to upgrade Back-Office Efficiency (+1 level, max 2: +$1 per 3 insured homes per level during Income) */
  backOfficeUpgradeCost: number
  maxBackOfficeLevel: number
  reinsuranceTrack: number[]
  /** Action bucket counts summing to 72: [underwrite, mitigate, reinsure, operations] */
  bucketCounts: [number, number, number, number]
  botRiskAversions: number[]
}

export const DEFAULT_FULL_CONFIG: FullGameConfig = {
  players: 4,
  rounds: 6,
  startCash: 20,
  riskTrack: [2, 2, 3, 3, 4, 5, 6],
  startRiskIndex: 3, // upper "$3" on 2-2-3-[3]-4-5-6
  minRateChip: 2,
  maxRateChip: 7,
  damageCurve: [4, 8, 14, 20],
  bookMultiple: 2,
  actionsPerRound: 2,
  handSize: 3,
  rowSize: 6,
  actionsSchedule: [1, 2, 3, 4, 5, 6],
  deckWeatherPerRound: [2, 3, 4, 5, 6, 7],
  useEscalatingWild: true,
  sharedWildMarket: true,
  wildBaseCost: 2,
  wildStep: 1,
  undercutBuyout: true,
  useDistanceCost: true,
  startMarketingLevel: 0,
  marketingUpgradeCost: 2,
  maxMarketingLevel: 3,
  maxThinSpots: 1,
  thinCost: 1,
  firefighterBaseCost: 3,
  firefighterStep: 2,
  backOfficeUpgradeCost: 2,
  maxBackOfficeLevel: 2,
  reinsuranceTrack: [3, 4, 5, 6, 7, 8],
  bucketCounts: [32, 16, 12, 12],
  botRiskAversions: [1.35, 1.0, 1.0, 0.7]
}

interface RowCard {
  vertexIdx: number
  coins: number
}

interface OwnedPolicy {
  owner: number
  rate: number
  reinsuredSlot: number | null
}

export interface FullBatchStats {
  games: number
  pctBankruptcyEnd: number
  avgEndRound: number
  winRateByBot: number[]
  bustRateByBot: number[]
  avgWinnerScore: number
  avgRunnerUpScore: number
  avgFinalCottages: number
  avgMarketingLevel: number
  avgAcqCostPaid: number
  avgSpreadDist: number
  avgFires: number
  pctGamesWith50Fire: number
  actions: {
    newPolicy: number
    undercut: number
    thin: number
    firefighter: number
    reinsure: number
    marketing: number
    custService: number
    backOffice: number
    wildFallback: number
  }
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

function manhattanVertexDist(vCols: number, a: number, b: number): number {
  const ar = Math.floor(a / vCols)
  const ac = a % vCols
  const br = Math.floor(b / vCols)
  const bc = b % vCols
  return Math.abs(ar - br) + Math.abs(ac - bc)
}

function nearestOwnedDist(
  vCols: number,
  player: number,
  targetVi: number,
  policies: Map<number, OwnedPolicy>
): number | null {
  let best = Infinity
  for (const [vi, pol] of policies) {
    if (pol.owner !== player) continue
    const d = manhattanVertexDist(vCols, vi, targetVi)
    if (d < best) best = d
  }
  return best === Infinity ? null : best
}

function acquisitionCost(
  cfg: FullGameConfig,
  vCols: number,
  player: number,
  targetVi: number,
  policies: Map<number, OwnedPolicy>,
  mktLevel: number
): number {
  if (!cfg.useDistanceCost) return 0
  const dist = nearestOwnedDist(vCols, player, targetVi, policies)
  if (dist === null) return 0
  return Math.max(0, dist - mktLevel)
}

function analyzeClusters(
  cols: number,
  rows: number,
  density: number[],
  blocked: boolean[],
  firefighters: Set<number>
): { compId: Int16Array; compSize: number[]; compSparks: number[] } {
  const n = cols * rows
  const compId = new Int16Array(n).fill(-1)
  const compSize: number[] = []
  const compSparks: number[] = []

  for (let i = 0; i < n; i++) {
    if (compId[i] !== -1 || blocked[i] || firefighters.has(i) || (density[i] ?? 0) < 1) continue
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
      for (
        const [nr, nc] of [
          [r - 1, c],
          [r + 1, c],
          [r, c - 1],
          [r, c + 1]
        ] as Array<[number, number]>
      ) {
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
        const nIdx = nr * cols + nc
        if (compId[nIdx] === -1 && !blocked[nIdx] && !firefighters.has(nIdx) && (density[nIdx] ?? 0) >= 1) {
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

function buildMultiUseDeck(cfg: FullGameConfig, rows: number): MultiUseCard[] {
  const sunWindsPerRow = [0, 0, 0, 0, 1, 1, 2, 2, 3]
  const lightningWindsPerRow = [0, 1, 2]
  const weatherHalves: Array<{ weatherKind: "sun" | "lightning"; row: number; wind: number }> = []
  for (let r = 1; r <= rows; r++) {
    for (const w of sunWindsPerRow) weatherHalves.push({ weatherKind: "sun", row: r, wind: w })
    for (const w of lightningWindsPerRow) weatherHalves.push({ weatherKind: "lightning", row: r, wind: w })
  }

  // Spread action buckets evenly across Sun and Lightning cards (3:1 ratio per bucket)
  const actions: ActionBucket[] = [
    ...Array.from({ length: cfg.bucketCounts[0] }, (): ActionBucket => "underwrite"),
    ...Array.from({ length: cfg.bucketCounts[1] }, (): ActionBucket => "mitigate"),
    ...Array.from({ length: cfg.bucketCounts[2] }, (): ActionBucket => "reinsure"),
    ...Array.from({ length: cfg.bucketCounts[3] }, (): ActionBucket => "operations")
  ]

  // Interleave actions deterministically so Lightning isn't clumped in one bucket (stride 11 is coprime to 72)
  const deck: MultiUseCard[] = []
  for (let i = 0; i < weatherHalves.length; i++) {
    const wh = weatherHalves[i]!
    const action = actions[(i * 11) % actions.length] ?? "underwrite"
    deck.push({ action, ...wh })
  }
  return deck
}

function simulateOneFullGame(cfg: FullGameConfig, seed: number) {
  const rng = createRng(seed)
  const cols = cfg.cols ?? 9
  const rows = 6
  const vCols = cols - 1
  const vRows = rows - 1
  const vCount = vCols * vRows
  const { blocked } = buildTerrainLayout(cols, rows, "oneMtnTwoLakes")
  const playableCells = blocked.reduce((acc, b) => acc + (b ? 0 : 1), 0)
  const density = Array.from({ length: cols * rows }, () => 0)
  const firefighters = new Set<number>()

  // Layer 1 Setup: Flip 5 Location Cards -> 2x2 groves
  const allVertices = Array.from({ length: vCount }, (_, i) => i)
  const seedCards = shuffle(rng, allVertices).slice(0, 5)
  for (const vi of seedCards) {
    for (const sq of vertexSquares(cols, vCols, vi)) {
      if (!blocked[sq] && (density[sq] ?? 0) < 2) density[sq] = (density[sq] ?? 0) + 1
    }
  }

  // Cottage Deck & Row
  let cottageDraw = shuffle(rng, allVertices)
  let cottageDiscard: number[] = []
  const policies = new Map<number, OwnedPolicy>()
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

  // 48-Card Multi-Use Deck (Action + Weather)
  const templateDeck = buildMultiUseDeck(cfg, rows)
  let cardDraw = shuffle(rng, templateDeck)
  let cardDiscard: MultiUseCard[] = []
  const drawCard = (): MultiUseCard => {
    if (cardDraw.length === 0) {
      cardDraw = shuffle(rng, cardDiscard)
      cardDiscard = []
    }
    return cardDraw.pop()!
  }

  const reinsAvail = cfg.reinsuranceTrack.map(() => true)
  const cheapestReinsSlot = (): number => reinsAvail.findIndex((a) => a)

  const cash = Array.from({ length: cfg.players }, () => cfg.startCash)
  const mktLevel = Array.from({ length: cfg.players }, () => cfg.startMarketingLevel ?? 1)
  const backOfficeLevel = Array.from({ length: cfg.players }, () => 0)
  let riskIdx = cfg.startRiskIndex
  let weatherCol = 0

  const actCounts = {
    newPolicy: 0,
    undercut: 0,
    thin: 0,
    firefighter: 0,
    reinsure: 0,
    marketing: 0,
    custService: 0,
    backOffice: 0,
    wildFallback: 0
  }
  let totalAcqPaid = 0
  let totalAcqActions = 0
  let roundsPlayed = 0
  let endedByBankruptcy = false
  let bankruptPlayers: number[] = []
  let fires = 0
  let hit50Fire = false
  const t50 = Math.ceil(playableCells * 0.5)

  const estimateCottageRisk = (
    vi: number,
    roundsLeft: number,
    clusters: { compId: Int16Array; compSize: number[]; compSparks: number[] }
  ) => {
    const sqs = vertexSquares(cols, vCols, vi)
    let forestSides = 0
    let woodSides = 0
    let hotSides = 0
    const touchedComps = new Map<number, number>()
    for (const sq of sqs) {
      if (blocked[sq] || firefighters.has(sq)) continue
      forestSides++
      const d = density[sq] ?? 0
      if (d >= 1) woodSides++
      if (d >= 2) hotSides++
      const cid = clusters.compId[sq] ?? -1
      if (cid >= 0) touchedComps.set(cid, (touchedComps.get(cid) ?? 0) + 1)
    }
    let sparkLoad = 0
    let clusterLoad = 0
    for (const cid of touchedComps.keys()) {
      sparkLoad += clusters.compSparks[cid] ?? 0
      clusterLoad += clusters.compSize[cid] ?? 0
    }
    const horizonFrac = roundsLeft / cfg.rounds
    const maxDmg = forestSides > 0 ? (cfg.damageCurve[forestSides - 1] ?? cfg.damageCurve[3]) : 0
    const curDmg = woodSides > 0 ? (cfg.damageCurve[woodSides - 1] ?? cfg.damageCurve[0]) : cfg.damageCurve[0]
    const bgProb = (forestSides / 4) * 0.65 * horizonFrac
    const liveProb = Math.min(0.85, sparkLoad * 0.13 + clusterLoad * 0.015 + hotSides * 0.08)
    const burnProb = Math.min(0.95, bgProb * 0.65 + liveProb * 0.75)
    const expectedLoss = burnProb * (0.55 * curDmg + 0.45 * maxDmg * 0.75)
    return { forestSides, woodSides, hotSides, touchedComps, curDmg, maxDmg, burnProb, expectedLoss }
  }

  type ChosenAction =
    | { kind: "new"; rowIdx: number; rate: number; acqCost: number }
    | { kind: "undercut"; vi: number; rate: number; acqCost: number }
    | { kind: "thin"; sqs: number[]; cost: number }
    | { kind: "firefighter"; sq: number; cost: number }
    | { kind: "reinsure"; vi: number; slot: number; cost: number }
    | { kind: "marketing"; cost: number }
    | { kind: "custService"; vi: number }
    | { kind: "backOffice"; cost: number }
    | { kind: "wildCash"; gain: number }

  for (let round = 1; round <= cfg.rounds; round++) {
    roundsPlayed = round
    const baseRisk = cfg.riskTrack[riskIdx] ?? 2
    const roundsLeft = cfg.rounds - round + 1
    const startPlayer = cfg.fixedTurnOrder ? 0 : (round - 1) % cfg.players
    const roundActions = cfg.actionsSchedule?.[round - 1] ?? cfg.actionsPerRound
    const roundHandSize = cfg.actionsSchedule ? roundActions + 1 : cfg.handSize

    // Deal private hands to each player
    const hands: MultiUseCard[][] = Array.from({ length: cfg.players }, () => {
      const h: MultiUseCard[] = []
      for (let i = 0; i < roundHandSize; i++) h.push(drawCard())
      return h
    })
    const wildsThisRound = Array.from({ length: cfg.players }, () => 0)
    const roundWildWeather: MultiUseCard[] = []
    const boughtOutThisRound = new Set<number>()

    // 1. Action Phase: each player plays `roundActions` cards from their hand (1 per turn around the table)
    for (let passIdx = 0; passIdx < roundActions; passIdx++) {
      for (let offset = 0; offset < cfg.players; offset++) {
        const player = (startPlayer + offset) % cfg.players
        const hand = hands[player]!
        if (hand.length === 0) continue

        const myCash = cash[player] ?? 0
        const maxCash = Math.max(...cash)
        const cashGap = maxCash - myCash
        const catchup = cashGap > 0 ? Math.max(0.55, 1 - cashGap / 45) : 1.05
        const riskAversion = (cfg.botRiskAversions[player] ?? 1.0) * catchup
        const myMkt = mktLevel[player] ?? 1
        const myBO = backOfficeLevel[player] ?? 0
        const clusters = analyzeClusters(cols, rows, density, blocked, firefighters)

        let myIncome = 0
        let myCount = 0
        let myExposureCount = 0
        for (const [vi, pol] of policies) {
          if (pol.owner === player) {
            myCount++
            myIncome += pol.reinsuredSlot !== null ? 1 : pol.rate
            if (pol.reinsuredSlot === null) {
              const rInfo = estimateCottageRisk(vi, roundsLeft, clusters)
              if (rInfo.woodSides >= 2) myExposureCount++
            }
          }
        }

        // Compute my square exposure for Mitigate
        const myExp = new Uint8Array(cols * rows)
        for (const [vi, pol] of policies) {
          if (pol.owner !== player || pol.reinsuredSlot !== null) continue
          for (const sq of vertexSquares(cols, vCols, vi)) {
            if (!blocked[sq] && !firefighters.has(sq)) myExp[sq] = (myExp[sq] ?? 0) + 1
          }
        }

        const scoreUnderwrite = (
          vi: number,
          rate: number,
          acqCost: number,
          availCash: number,
          isUndercut: boolean,
          rivalOwner: number | null
        ) => {
          if (acqCost > availCash) return -999
          const retention = rate >= 5 ? 0.55 : rate === 4 ? 0.68 : rate === 3 ? 0.8 : 0.94
          const incomeVal = rate * Math.max(1, roundsLeft * retention) + rate * cfg.bookMultiple * retention
          const rInfo = estimateCottageRisk(vi, roundsLeft, clusters)
          let burst = rInfo.curDmg
          for (const [otherVi, pol] of policies) {
            if (pol.owner !== player || otherVi === vi || pol.reinsuredSlot !== null) continue
            let shared = 0
            for (const osq of vertexSquares(cols, vCols, otherVi)) {
              const ocid = clusters.compId[osq] ?? -1
              if (ocid >= 0 && rInfo.touchedComps.has(ocid)) shared++
            }
            if (shared > 0) burst += cfg.damageCurve[Math.min(3, shared - 1)] ?? cfg.damageCurve[0]
          }
          const shortfall = Math.max(0, burst - (availCash - acqCost + myIncome + rate))
          const solvencyPen = shortfall * 0.9 * riskAversion
          const denial = isUndercut && rivalOwner !== null
            ? (cfg.undercutBuyout
              ? ((cash[rivalOwner] ?? 0) >= maxCash ? 0.5 : 0.1)
              : ((cash[rivalOwner] ?? 0) >= maxCash ? 1.5 : 0.6))
            : 0
          return incomeVal - acqCost - riskAversion * rInfo.expectedLoss - solvencyPen + denial
        }

        const bestForBucket = (
          bucket: ActionBucket,
          availCash: number,
          allowFallback: boolean
        ): { score: number; act: ChosenAction } => {
          let best: { score: number; act: ChosenAction } = allowFallback
            ? { score: 1.5, act: { kind: "wildCash", gain: 2 } }
            : { score: -999, act: { kind: "wildCash", gain: 0 } }

          if (bucket === "underwrite") {
            for (let ri = 0; ri < row.length; ri++) {
              const card = row[ri]!
              const rate = Math.min(cfg.maxRateChip, baseRisk + card.coins)
              const acq = acquisitionCost(cfg, vCols, player, card.vertexIdx, policies, myMkt)
              if (acq > availCash) continue
              const sc = scoreUnderwrite(card.vertexIdx, rate, acq, availCash, false, null)
              if (sc > best.score) best = { score: sc, act: { kind: "new", rowIdx: ri, rate, acqCost: acq } }
            }
            if (myCount > 0) {
              const uFee = cfg.undercutFee ?? 0
              const uDrop = cfg.undercutDrop ?? 1
              for (const [vi, pol] of policies) {
                if (pol.owner === player || pol.reinsuredSlot !== null || pol.rate - uDrop < cfg.minRateChip) continue
                if (cfg.undercutBuyout && boughtOutThisRound.has(vi)) continue
                const newRate = pol.rate - uDrop
                const buyoutPay = cfg.undercutBuyout ? pol.rate : 0
                const acq = acquisitionCost(cfg, vCols, player, vi, policies, myMkt) + uFee + buyoutPay
                if (acq > availCash) continue
                const sc = scoreUnderwrite(vi, newRate, acq, availCash, true, pol.owner)
                if (sc > best.score) best = { score: sc, act: { kind: "undercut", vi, rate: newRate, acqCost: acq } }
              }
            }
          } else if (bucket === "mitigate") {
            // Option 1: Hire 1-time Firefighter ($3 + $2 per firefighter already on the map!)
            const ffCost = cfg.firefighterBaseCost + firefighters.size * cfg.firefighterStep
            if (availCash >= ffCost && myCount >= 1) {
              let bestSq = -1
              let bestVal = -999
              for (let sq = 0; sq < cols * rows; sq++) {
                const exp = myExp[sq] ?? 0
                const d = density[sq] ?? 0
                if (exp === 0 || d === 0) continue
                const val =
                  (exp * 5.8 + (d >= 2 ? 4.5 : 1.8)) * (0.5 + 0.5 * (roundsLeft / cfg.rounds)) * riskAversion - ffCost
                if (val > bestVal) {
                  bestVal = val
                  bestSq = sq
                }
              }
              if (bestSq >= 0 && bestVal > best.score) {
                best = { score: bestVal, act: { kind: "firefighter", sq: bestSq, cost: ffCost } }
              }
            }

            // Option 2: Thin up to `maxThinSpots` DIFFERENT squares (max 1 cube per spot, $1 each)
            if (availCash >= cfg.thinCost && myCount >= 1) {
              const scoredSqs: Array<{ sq: number; val: number }> = []
              for (let sq = 0; sq < cols * rows; sq++) {
                const exp = myExp[sq] ?? 0
                const d = density[sq] ?? 0
                if (exp === 0 || d === 0) continue
                const val = (exp * 2.5 + (d >= 2 ? 3.4 : 1.0)) * (0.45 + 0.55 * (roundsLeft / cfg.rounds)) *
                  riskAversion
                scoredSqs.push({ sq, val })
              }
              scoredSqs.sort((a, b) => b.val - a.val)
              const chosen: number[] = []
              let totalVal = 0
              let budget = availCash
              for (const item of scoredSqs) {
                if (chosen.length >= cfg.maxThinSpots || budget < cfg.thinCost) break
                if (item.val > cfg.thinCost) {
                  chosen.push(item.sq)
                  totalVal += item.val - cfg.thinCost
                  budget -= cfg.thinCost
                }
              }
              if (chosen.length > 0 && totalVal > best.score) {
                best = { score: totalVal, act: { kind: "thin", sqs: chosen, cost: chosen.length * cfg.thinCost } }
              }
            }
          } else if (bucket === "reinsure") {
            const rSlot = cheapestReinsSlot()
            if (rSlot >= 0) {
              const rCost = cfg.reinsuranceTrack[rSlot]!
              if (availCash >= rCost) {
                let bestVi = -1
                let bestVal = -999
                for (const [vi, pol] of policies) {
                  if (pol.owner !== player || pol.reinsuredSlot !== null) continue
                  const rInfo = estimateCottageRisk(vi, roundsLeft, clusters)
                  const rateLost = Math.max(0, pol.rate - 1)
                  const incLost = rateLost * Math.min(roundsLeft, 4.5) + rateLost * cfg.bookMultiple * 0.45
                  const cashStress = availCash < 14 ? 4.5 : availCash < 20 ? 1.8 : 0
                  const val = rInfo.expectedLoss * 1.2 * riskAversion + cashStress - incLost - rCost
                  if (val > bestVal) {
                    bestVal = val
                    bestVi = vi
                  }
                }
                if (bestVi >= 0 && bestVal > best.score) {
                  best = { score: bestVal, act: { kind: "reinsure", vi: bestVi, slot: rSlot, cost: rCost } }
                }
              }
            }
          } else if (bucket === "operations") {
            // 1. Marketing upgrade (+1 reach)
            if (
              cfg.useDistanceCost &&
              myMkt < cfg.maxMarketingLevel &&
              availCash >= cfg.marketingUpgradeCost &&
              roundsLeft >= 2
            ) {
              const futureMoves = Math.min(roundsLeft * 1.3, 8)
              const avgSaving = myMkt === 0 ? 1.0 : myMkt === 1 ? 0.85 : myMkt === 2 ? 0.6 : 0.4
              const val = futureMoves * avgSaving * (myCount >= 1 ? 1.2 : 0.9) - cfg.marketingUpgradeCost
              if (val > best.score) best = { score: val, act: { kind: "marketing", cost: cfg.marketingUpgradeCost } }
            }
            // 2. Back-Office Efficiency upgrade (+$1 per 3 insured homes per level during Income)
            if (myBO < cfg.maxBackOfficeLevel && availCash >= cfg.backOfficeUpgradeCost && roundsLeft >= 3) {
              const expectedHomes = Math.max(myCount, 3) + Math.min(3, roundsLeft * 0.4)
              const gainPerRound = Math.floor(expectedHomes / 3)
              const val = gainPerRound * roundsLeft * 0.85 - cfg.backOfficeUpgradeCost
              if (val > best.score) best = { score: val, act: { kind: "backOffice", cost: cfg.backOfficeUpgradeCost } }
            }
            // 3. Customer Service: raise price chip +$1 on 1 of your un-reinsured cottages (up to maxRateChip)
            let bestCsVi = -1
            let bestCsVal = -999
            for (const [vi, pol] of policies) {
              if (pol.owner !== player || pol.reinsuredSlot !== null || pol.rate >= cfg.maxRateChip) continue
              const rInfo = estimateCottageRisk(vi, roundsLeft, clusters)
              const retention = pol.rate + 1 >= 5 ? 0.55 : pol.rate + 1 === 4 ? 0.7 : 0.85
              const val = (roundsLeft * retention + cfg.bookMultiple * retention) * (1 - rInfo.burnProb * 0.35)
              if (val > bestCsVal) {
                bestCsVal = val
                bestCsVi = vi
              }
            }
            if (bestCsVi >= 0 && bestCsVal > best.score) {
              best = { score: bestCsVal, act: { kind: "custService", vi: bestCsVi } }
            }
          }

          return best
        }

        // Evaluate each card currently in hand, factoring in the strategic value of KEEPING vs TOSSING its Weather half!
        // Leaders / exposed players prefer PLAYING Lightning cards (keeping Lightning OUT of the Weather Pile).
        // Trailing / low-exposure players prefer SAVING Lightning cards to toss into the Weather Pile!
        const wantsCalm = cashGap === 0 || myExposureCount >= 2
        const wantsChaos = cashGap >= 8 && myExposureCount <= 1

        let bestCardIdx = 0
        let bestCardTotal = -Infinity
        let bestChosen: ChosenAction = { kind: "wildCash", gain: cfg.useEscalatingWild ? 0 : 2 }
        let bestIsWild = false
        let bestWildCost = 0

        const allBuckets: ActionBucket[] = ["underwrite", "mitigate", "reinsure", "operations"]
        const wildCountRef = cfg.sharedWildMarket ? roundWildWeather.length : (wildsThisRound[player] ?? 0)
        const nextWildCost = (cfg.wildBaseCost ?? 1) + wildCountRef * (cfg.wildStep ?? 1)

        for (let ci = 0; ci < hand.length; ci++) {
          const card = hand[ci]!
          const evaluated = bestForBucket(card.action, myCash, !cfg.useEscalatingWild)
          let weatherBonus = 0
          if (card.weatherKind === "lightning") {
            if (wantsCalm) weatherBonus = 2.2 // playing it on-suit suppresses lightning!
            else if (wantsChaos) weatherBonus = -2.2 // leaving it in hand seeds lightning into Weather Pile!
          }
          const total = evaluated.score + weatherBonus + (rng() - 0.5) * 0.5
          if (total > bestCardTotal) {
            bestCardTotal = total
            bestCardIdx = ci
            bestChosen = evaluated.act
            bestIsWild = false
            bestWildCost = 0
          }

          // New escalating Wild action: pay $1/$2/$3... and put card face-down into Weather Pile -> take ANY action!
          if (cfg.useEscalatingWild && myCash >= nextWildCost) {
            for (const altBucket of allBuckets) {
              if (altBucket === card.action) continue
              const wildEval = bestForBucket(altBucket, myCash - nextWildCost, false)
              if (wildEval.score <= -900) continue
              let wildWeatherBias = wantsCalm ? -1.4 : wantsChaos ? 0.6 : -0.5
              if (card.weatherKind === "lightning") {
                if (wantsCalm) wildWeatherBias -= 2.8 // leaders hate feeding Lightning into Weather Pile!
                else if (wantsChaos) wildWeatherBias += 2.4 // trailing players LOVE smuggling Lightning into Weather!
              }
              const wildTotal = wildEval.score - nextWildCost + wildWeatherBias + (rng() - 0.5) * 0.5
              if (wildTotal > bestCardTotal) {
                bestCardTotal = wildTotal
                bestCardIdx = ci
                bestChosen = wildEval.act
                bestIsWild = true
                bestWildCost = nextWildCost
              }
            }
          }
        }

        const [playedCard] = hand.splice(bestCardIdx, 1)
        let workingCash = myCash
        if (bestIsWild) {
          workingCash = myCash - bestWildCost
          cash[player] = workingCash
          wildsThisRound[player] = (wildsThisRound[player] ?? 0) + 1
          if (playedCard) roundWildWeather.push(playedCard)
          actCounts.wildFallback++
        } else if (playedCard) {
          cardDiscard.push(playedCard)
        }

        // Execute action
        if (bestChosen.kind === "new") {
          const [taken] = row.splice(bestChosen.rowIdx, 1)
          if (taken) {
            cash[player] = workingCash - bestChosen.acqCost
            totalAcqPaid += bestChosen.acqCost
            totalAcqActions++
            policies.set(taken.vertexIdx, { owner: player, rate: bestChosen.rate, reinsuredSlot: null })
            cottageDiscard.push(taken.vertexIdx)
            actCounts.newPolicy++
          }
        } else if (bestChosen.kind === "undercut") {
          const prevPol = policies.get(bestChosen.vi)
          cash[player] = workingCash - bestChosen.acqCost
          if (cfg.undercutBuyout && prevPol) {
            cash[prevPol.owner] = (cash[prevPol.owner] ?? 0) + prevPol.rate
            boughtOutThisRound.add(bestChosen.vi)
          }
          totalAcqPaid += bestChosen.acqCost
          totalAcqActions++
          policies.set(bestChosen.vi, { owner: player, rate: bestChosen.rate, reinsuredSlot: null })
          actCounts.undercut++
        } else if (bestChosen.kind === "marketing") {
          cash[player] = workingCash - bestChosen.cost
          mktLevel[player] = myMkt + 1
          actCounts.marketing++
        } else if (bestChosen.kind === "backOffice") {
          cash[player] = workingCash - bestChosen.cost
          backOfficeLevel[player] = myBO + 1
          actCounts.backOffice++
        } else if (bestChosen.kind === "custService") {
          const pol = policies.get(bestChosen.vi)
          if (pol && pol.rate < cfg.maxRateChip) pol.rate++
          actCounts.custService++
        } else if (bestChosen.kind === "firefighter") {
          cash[player] = workingCash - bestChosen.cost
          firefighters.add(bestChosen.sq)
          actCounts.firefighter++
        } else if (bestChosen.kind === "thin") {
          cash[player] = workingCash - bestChosen.cost
          for (const sq of bestChosen.sqs) {
            if ((density[sq] ?? 0) > 0) density[sq] = (density[sq] ?? 1) - 1
          }
          actCounts.thin++
        } else if (bestChosen.kind === "reinsure") {
          cash[player] = workingCash - bestChosen.cost
          reinsAvail[bestChosen.slot] = false
          const pol = policies.get(bestChosen.vi)
          if (pol) pol.reinsuredSlot = bestChosen.slot
          actCounts.reinsure++
        } else {
          cash[player] = workingCash + bestChosen.gain
          if (!bestIsWild && bestChosen.gain > 0) actCounts.wildFallback++
        }
      }
    }

    // 2. Income Phase (right before Weather): rate chips + Back-Office Efficiency bonus (+$1 per 3 insured homes per level)
    const homeCount = Array.from({ length: cfg.players }, () => 0)
    for (const pol of policies.values()) {
      const inc = pol.reinsuredSlot !== null ? 1 : pol.rate
      cash[pol.owner] = (cash[pol.owner] ?? 0) + inc
      homeCount[pol.owner] = (homeCount[pol.owner] ?? 0) + 1
    }
    for (let p = 0; p < cfg.players; p++) {
      const bo = backOfficeLevel[p] ?? 0
      if (bo > 0) {
        cash[p] = (cash[p] ?? 0) + Math.floor((homeCount[p] ?? 0) / 3) * bo
      }
    }

    // 3. Weather Phase: remaining 1 card from each player's hand + face-down Wilds + blind Nature cards -> discard 1 unseen -> flip rest
    const weatherPile: MultiUseCard[] = []
    for (const hand of hands) {
      while (hand.length > 0) weatherPile.push(hand.pop()!)
    }
    weatherPile.push(...roundWildWeather)
    let cardsToFlip: number
    if (cfg.deckWeatherPerRound) {
      const blindAdds = cfg.deckWeatherPerRound[round - 1] ?? 0
      for (let i = 0; i < blindAdds; i++) weatherPile.push(drawCard())
      cardsToFlip = Math.max(0, weatherPile.length - 1)
    } else {
      cardsToFlip = cfg.weatherSchedule?.[round - 1] ?? cfg.weatherCardsPerRound ?? 6
      const pileTarget = cardsToFlip + 1
      while (weatherPile.length < pileTarget) weatherPile.push(drawCard())
    }
    const shuffled = shuffle(rng, weatherPile)
    const activeCards = shuffled.slice(0, cardsToFlip)
    cardDiscard.push(...shuffled.slice(cardsToFlip))

    let housesDamaged = 0

    for (const card of activeCards) {
      weatherCol = (weatherCol + card.wind) % cols
      const targetRow = (card.row - 1) % rows
      const idx = targetRow * cols + weatherCol

      if (card.weatherKind === "sun") {
        if (!blocked[idx] && (density[idx] ?? 0) < 2) {
          density[idx] = (density[idx] ?? 0) + 1
        } else {
          for (let step = 1; step < cols; step++) {
            const nc = (weatherCol + step) % cols
            const nIdx = targetRow * cols + nc
            if (!blocked[nIdx] && (density[nIdx] ?? 0) < 2) {
              density[nIdx] = (density[nIdx] ?? 0) + 1
              break
            }
          }
        }
      } else if (!blocked[idx] && (density[idx] ?? 0) >= 2) {
        if (firefighters.has(idx)) {
          firefighters.delete(idx)
        } else {
          fires++
          const visited = new Uint8Array(cols * rows)
          const queue = [idx]
          visited[idx] = 1
          const burned: number[] = []
          const usedFf = new Set<number>()

          while (queue.length > 0) {
            const bIdx = queue.pop()!
            burned.push(bIdx)
            const br = Math.floor(bIdx / cols)
            const bc = bIdx % cols
            for (
              const [nr, nc] of [
                [br - 1, bc],
                [br + 1, bc],
                [br, bc - 1],
                [br, bc + 1]
              ] as Array<[number, number]>
            ) {
              if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
              const nIdx = nr * cols + nc
              if (visited[nIdx] || blocked[nIdx] || (density[nIdx] ?? 0) < 1) continue
              if (firefighters.has(nIdx)) {
                usedFf.add(nIdx)
                continue
              }
              visited[nIdx] = 1
              queue.push(nIdx)
            }
          }

          if (burned.length >= t50) hit50Fire = true
          for (const fIdx of usedFf) firefighters.delete(fIdx)
          for (const bIdx of burned) density[bIdx] = 0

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

          for (const [vi, pol] of [...policies]) {
            const sides = vBurnCounts[vi] ?? 0
            if (sides === 0) continue
            housesDamaged++
            if (pol.reinsuredSlot !== null) {
              reinsAvail[pol.reinsuredSlot] = true
              pol.reinsuredSlot = null
            } else {
              const claim = cfg.damageCurve[Math.min(3, sides - 1)] ?? cfg.damageCurve[3]
              cash[pol.owner] = (cash[pol.owner] ?? 0) - claim
            }
            if (sides >= 4) {
              if (pol.reinsuredSlot !== null) reinsAvail[pol.reinsuredSlot] = true
              policies.delete(vi)
            }
          }

          for (let ri = row.length - 1; ri >= 0; ri--) {
            const cardRow = row[ri]!
            const sides = vBurnCounts[cardRow.vertexIdx] ?? 0
            if (sides === 0) continue
            housesDamaged++
            // Any neutral house damaged by fire (even 1 side) leaves the market!
            cottageDiscard.push(cardRow.vertexIdx)
            row.splice(ri, 1)
          }
        }
      }

      cardDiscard.push(card)
    }

    // Update Perceived Fire Risk Track (handles both ascending 2..6 and legacy descending 6..2)
    const ascendingRisk = (cfg.riskTrack[cfg.riskTrack.length - 1] ?? 0) >= (cfg.riskTrack[0] ?? 0)
    if (housesDamaged === 0) {
      riskIdx = ascendingRisk
        ? Math.max(0, riskIdx - 1)
        : Math.min(cfg.riskTrack.length - 1, riskIdx + 1)
    } else {
      riskIdx = ascendingRisk
        ? Math.min(cfg.riskTrack.length - 1, riskIdx + housesDamaged)
        : Math.max(0, riskIdx - housesDamaged)
    }

    // Check Bankruptcy
    bankruptPlayers = []
    for (let p = 0; p < cfg.players; p++) {
      if ((cash[p] ?? 0) < 0) bankruptPlayers.push(p)
    }
    if (bankruptPlayers.length > 0) {
      endedByBankruptcy = true
      break
    }

    // 4. Cottage Row upkeep: +1 coin on remaining cards; flush any card priced above maxRateChip ($7)!
    const nextBaseRisk = cfg.riskTrack[riskIdx] ?? 2
    for (let ri = row.length - 1; ri >= 0; ri--) {
      const c = row[ri]!
      c.coins++
      if (nextBaseRisk + c.coins > cfg.maxRateChip) {
        cottageDiscard.push(c.vertexIdx)
        row.splice(ri, 1)
      }
    }
    refillRow()
  }

  const finalCottages = Array.from({ length: cfg.players }, () => 0)
  const activePremiums = Array.from({ length: cfg.players }, () => 0)
  const ownedByPlayer: number[][] = Array.from({ length: cfg.players }, () => [])
  for (const [vi, pol] of policies) {
    finalCottages[pol.owner] = (finalCottages[pol.owner] ?? 0) + 1
    activePremiums[pol.owner] = (activePremiums[pol.owner] ?? 0) + (pol.reinsuredSlot !== null ? 1 : pol.rate)
    ownedByPlayer[pol.owner]!.push(vi)
  }

  let nnSum = 0
  let nnCount = 0
  for (const list of ownedByPlayer) {
    if (list.length < 2) continue
    for (let i = 0; i < list.length; i++) {
      let best = Infinity
      for (let j = 0; j < list.length; j++) {
        if (i === j) continue
        const d = manhattanVertexDist(vCols, list[i]!, list[j]!)
        if (d < best) best = d
      }
      nnSum += best
      nnCount++
    }
  }

  const finalScores = cash.map((c, p) => c + (activePremiums[p] ?? 0) * cfg.bookMultiple)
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
    finalScores,
    finalCash: cash,
    finalCottages,
    mktLevel,
    avgAcqCost: totalAcqActions > 0 ? totalAcqPaid / totalAcqActions : 0,
    avgNNDist: nnCount > 0 ? nnSum / nnCount : 0,
    fires,
    hit50Fire,
    actCounts
  }
}

export function runFullBatch(cfg: FullGameConfig, games: number, baseSeed = 1): FullBatchStats {
  const wins = Array.from({ length: cfg.players }, () => 0)
  const busts = Array.from({ length: cfg.players }, () => 0)
  let bustEnds = 0
  let endRdSum = 0
  let winScoreSum = 0
  let runnerScoreSum = 0
  let validWinners = 0
  let cottSum = 0
  let mktSum = 0
  let acqSum = 0
  let spreadSum = 0
  let fireSum = 0
  let hit50Count = 0
  const actions = {
    newPolicy: 0,
    undercut: 0,
    thin: 0,
    firefighter: 0,
    reinsure: 0,
    marketing: 0,
    custService: 0,
    backOffice: 0,
    wildFallback: 0
  }

  for (let g = 0; g < games; g++) {
    const res = simulateOneFullGame(cfg, baseSeed * 100_003 + g * 7919)
    if (res.endedByBankruptcy) bustEnds++
    for (const bp of res.bankruptPlayers) busts[bp] = (busts[bp] ?? 0) + 1
    if (res.winner !== null) {
      wins[res.winner] = (wins[res.winner] ?? 0) + 1
      winScoreSum += res.finalScores[res.winner] ?? 0
      const solvent = res.finalScores.filter((_, p) => (res.finalCash[p] ?? 0) >= 0).sort((a, b) => b - a)
      runnerScoreSum += solvent[1] ?? solvent[0] ?? 0
      validWinners++
    }
    endRdSum += res.roundsPlayed
    cottSum += res.finalCottages.reduce((a, b) => a + b, 0) / cfg.players
    mktSum += res.mktLevel.reduce((a, b) => a + b, 0) / cfg.players
    acqSum += res.avgAcqCost
    spreadSum += res.avgNNDist
    fireSum += res.fires
    if (res.hit50Fire) hit50Count++
    actions.newPolicy += res.actCounts.newPolicy
    actions.undercut += res.actCounts.undercut
    actions.thin += res.actCounts.thin
    actions.firefighter += res.actCounts.firefighter
    actions.reinsure += res.actCounts.reinsure
    actions.marketing += res.actCounts.marketing
    actions.custService += res.actCounts.custService
    actions.backOffice += res.actCounts.backOffice
    actions.wildFallback += res.actCounts.wildFallback
  }

  return {
    games,
    pctBankruptcyEnd: (bustEnds / games) * 100,
    avgEndRound: endRdSum / games,
    winRateByBot: wins.map((w) => (w / games) * 100),
    bustRateByBot: busts.map((b) => (b / games) * 100),
    avgWinnerScore: validWinners > 0 ? winScoreSum / validWinners : 0,
    avgRunnerUpScore: validWinners > 0 ? runnerScoreSum / validWinners : 0,
    avgFinalCottages: cottSum / games,
    avgMarketingLevel: mktSum / games,
    avgAcqCostPaid: acqSum / games,
    avgSpreadDist: spreadSum / games,
    avgFires: fireSum / games,
    pctGamesWith50Fire: (hit50Count / games) * 100,
    actions: {
      newPolicy: actions.newPolicy / games,
      undercut: actions.undercut / games,
      thin: actions.thin / games,
      firefighter: actions.firefighter / games,
      reinsure: actions.reinsure / games,
      marketing: actions.marketing / games,
      custService: actions.custService / games,
      backOffice: actions.backOffice / games,
      wildFallback: actions.wildFallback / games
    }
  }
}
