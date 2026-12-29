import { buildTerrainLayout, createRng, DEFAULT_DECK_CONFIG, type WeatherCard } from "./engine.ts"

export type ToolKind =
  | "thin1"
  | "thin2"
  | "edgeBarrierOnce"
  | "edgeBarrierPerm"
  | "firefighterOnce"
  | "reinsureZeroInc"
  | "reinsureOneInc"

export interface ToolMeasurement {
  tool: ToolKind
  label: string
  avgClaimsSaved: number
  avgBookSaved: number
  avgIncomeLost: number
  netValue: number
  pctGamesTriggered: number
  pctSavedTotalLoss: number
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

function edgeKey(a: number, b: number): string {
  return a < b ? `${a}-${b}` : `${b}-${a}`
}

interface SimState {
  cols: number
  rows: number
  blocked: boolean[]
  density: number[]
  weatherCol: number
  /** Remaining weather rounds (each round = 6 cards already drawn & shuffled so paired runs see IDENTICAL weather!) */
  futureRounds: WeatherCard[][]
  /** Player's active cottages: vertexIdx -> per-round rate */
  portfolio: Map<number, number>
  damageCurve: [number, number, number, number]
  bookMultiple: number
  /** Mitigation attachments */
  edgeBarriers: Map<string, "once" | "perm">
  firefighters: Set<number> // tile indices protected by a 1-time firefighter
  reinsured: Map<number, { deductible: number; incomeCap: number }>
}

interface Outcome {
  claimsPaid: number
  incomeEarned: number
  bookValue: number
  totalLosses: number
  triggered: boolean
}

function cloneState(s: SimState): SimState {
  return {
    ...s,
    density: [...s.density],
    portfolio: new Map(s.portfolio),
    edgeBarriers: new Map(s.edgeBarriers),
    firefighters: new Set(s.firefighters),
    reinsured: new Map(s.reinsured)
  }
}

function runRemainder(state: SimState): Outcome {
  const { cols, rows, blocked, density, damageCurve, bookMultiple } = state
  const vCols = cols - 1
  const vRows = rows - 1
  const vCount = vCols * vRows
  let weatherCol = state.weatherCol

  let claimsPaid = 0
  let incomeEarned = 0
  let totalLosses = 0
  let triggered = false

  for (const activeCards of state.futureRounds) {
    // 1. Income before weather
    for (const [vi, rate] of state.portfolio) {
      const rInfo = state.reinsured.get(vi)
      incomeEarned += rInfo ? rInfo.incomeCap : rate
    }

    // 2. Weather cards
    for (const card of activeCards) {
      weatherCol = (weatherCol + card.wind) % cols
      const targetRow = (card.row - 1) % rows
      const idx = targetRow * cols + weatherCol

      if (card.kind === "sun") {
        if (!blocked[idx] && (density[idx] ?? 0) < 2) {
          density[idx] = (density[idx] ?? 0) + 1
        } else {
          for (let step = 1; step < cols; step++) {
            const nc = (weatherCol + step) % cols
            const nIdx = targetRow * cols + nc
            if (blocked[nIdx]) continue
            const nd = density[nIdx] ?? 0
            if (nd < 2) {
              density[nIdx] = nd + 1
              break
            }
          }
        }
      } else if (!blocked[idx] && (density[idx] ?? 0) >= 2) {
        // Check if a Firefighter is directly on the lightning strike square!
        if (state.firefighters.has(idx)) {
          state.firefighters.delete(idx)
          triggered = true
          continue
        }

        // Flood-burn respecting Edge Barriers and Firefighters
        const visited = new Uint8Array(cols * rows)
        const queue = [idx]
        visited[idx] = 1
        const burned: number[] = []
        const touchedBarriers = new Set<string>()
        const touchedFirefighters = new Set<number>()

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
            if (visited[nIdx] || blocked[nIdx] || (density[nIdx] ?? 0) < 1) continue

            const ek = edgeKey(bIdx, nIdx)
            if (state.edgeBarriers.has(ek)) {
              touchedBarriers.add(ek)
              triggered = true
              continue
            }
            if (state.firefighters.has(nIdx)) {
              touchedFirefighters.add(nIdx)
              triggered = true
              continue
            }

            visited[nIdx] = 1
            queue.push(nIdx)
          }
        }

        // Consume one-time barriers & firefighters that actually blocked the fire
        for (const ek of touchedBarriers) {
          if (state.edgeBarriers.get(ek) === "once") state.edgeBarriers.delete(ek)
        }
        for (const fIdx of touchedFirefighters) {
          state.firefighters.delete(fIdx)
        }

        for (const bIdx of burned) density[bIdx] = 0

        // Score claims against portfolio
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

        for (const [vi] of [...state.portfolio]) {
          const sides = vBurnCounts[vi] ?? 0
          if (sides === 0) continue
          const rawClaim = damageCurve[Math.min(3, sides - 1)] ?? damageCurve[3]
          const rInfo = state.reinsured.get(vi)
          if (rInfo && rawClaim > rInfo.deductible) {
            claimsPaid += rInfo.deductible
            state.reinsured.delete(vi)
            triggered = true
          } else {
            claimsPaid += rawClaim
          }
          if (sides >= 4) {
            totalLosses++
            state.portfolio.delete(vi)
            state.reinsured.delete(vi)
          }
        }
      }
    }
  }

  let bookValue = 0
  for (const [vi, rate] of state.portfolio) {
    const rInfo = state.reinsured.get(vi)
    bookValue += (rInfo ? rInfo.incomeCap : rate) * bookMultiple
  }

  return { claimsPaid, incomeEarned, bookValue, totalLosses, triggered }
}

/**
 * Generates a realistic mid-game snapshot (after `warmupRounds` of our frozen Layer 1 `9x6` world)
 * with a player holding `portfolioSize` cottages (clustered slightly realistically) and pre-rolled future weather.
 */
function buildMidGameSnapshot(
  seed: number,
  warmupRounds: number,
  totalRounds: number,
  portfolioSize: number
): SimState {
  const rng = createRng(seed)
  const cols = 9
  const rows = 6
  const vCols = cols - 1
  const vRows = rows - 1
  const vCount = vCols * vRows
  const { blocked } = buildTerrainLayout(cols, rows, "oneMtnTwoLakes")
  const density = Array.from({ length: cols * rows }, () => 0)

  // Layer 1 Setup: 5 Location Cards
  const allVertices = Array.from({ length: vCount }, (_, i) => i)
  const seedCards = shuffle(rng, allVertices).slice(0, 5)
  for (const vi of seedCards) {
    for (const sq of vertexSquares(cols, vCols, vi)) {
      if (!blocked[sq] && (density[sq] ?? 0) < 2) density[sq] = (density[sq] ?? 0) + 1
    }
  }

  // Build 48-card Option B Weather Deck
  const windPool = DEFAULT_DECK_CONFIG.windPool
  const templateDeck: WeatherCard[] = []
  let wCur = 0
  const nextWind = () => windPool[wCur++ % windPool.length] ?? 1
  for (let r = 1; r <= rows; r++) {
    for (let i = 0; i < 6; i++) templateDeck.push({ kind: "sun", row: r, wind: nextWind() })
    for (let i = 0; i < 2; i++) templateDeck.push({ kind: "lightning", row: r, wind: nextWind() })
  }
  let draw = shuffle(rng, templateDeck)
  let discard: WeatherCard[] = []
  const drawOne = (): WeatherCard => {
    if (draw.length === 0) {
      draw = shuffle(rng, discard)
      discard = []
    }
    return draw.pop()!
  }

  const drawRoundCards = (): WeatherCard[] => {
    const pile: WeatherCard[] = []
    for (let i = 0; i < 7; i++) pile.push(drawOne())
    const shuf = shuffle(rng, pile)
    const active = shuf.slice(0, 6)
    discard.push(...shuf.slice(6))
    discard.push(...active)
    return active
  }

  // Advance warmupRounds to reach a genuine mid-game forest state
  let weatherCol = 0
  for (let r = 0; r < warmupRounds; r++) {
    const active = drawRoundCards()
    for (const card of active) {
      weatherCol = (weatherCol + card.wind) % cols
      const tr = (card.row - 1) % rows
      const idx = tr * cols + weatherCol
      if (card.kind === "sun") {
        if (!blocked[idx] && (density[idx] ?? 0) < 2) {
          density[idx] = (density[idx] ?? 0) + 1
        } else {
          for (let step = 1; step < cols; step++) {
            const nc = (weatherCol + step) % cols
            const nIdx = tr * cols + nc
            if (!blocked[nIdx] && (density[nIdx] ?? 0) < 2) {
              density[nIdx] = (density[nIdx] ?? 0) + 1
              break
            }
          }
        }
      } else if (!blocked[idx] && (density[idx] ?? 0) >= 2) {
        const visited = new Uint8Array(cols * rows)
        const q = [idx]
        visited[idx] = 1
        while (q.length > 0) {
          const cur = q.pop()!
          density[cur] = 0
          const cr = Math.floor(cur / cols)
          const cc = cur % cols
          for (
            const [nr, nc] of [
              [cr - 1, cc],
              [cr + 1, cc],
              [cr, cc - 1],
              [cr, cc + 1]
            ] as Array<[number, number]>
          ) {
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
            const nIdx = nr * cols + nc
            if (!visited[nIdx] && !blocked[nIdx] && (density[nIdx] ?? 0) >= 1) {
              visited[nIdx] = 1
              q.push(nIdx)
            }
          }
        }
      }
    }
  }

  // Pick a realistic portfolio of `portfolioSize` cottages (mix of risky & moderate spots, rates $2-$4)
  const candidates = shuffle(rng, allVertices)
  // Bias slightly toward spots with at least 1 touching tree so mitigation is evaluated in a real game context
  candidates.sort((a, b) => {
    const treesA = vertexSquares(cols, vCols, a).reduce((s, sq) => s + ((density[sq] ?? 0) > 0 ? 1 : 0), 0)
    const treesB = vertexSquares(cols, vCols, b).reduce((s, sq) => s + ((density[sq] ?? 0) > 0 ? 1 : 0), 0)
    return treesB - treesA
  })
  const picked = shuffle(rng, candidates.slice(0, 14)).slice(0, portfolioSize)
  const portfolio = new Map<number, number>()
  const sampleRates = [2, 3, 3, 4, 2]
  for (let i = 0; i < picked.length; i++) {
    portfolio.set(picked[i]!, sampleRates[i % sampleRates.length] ?? 3)
  }

  // Pre-draw remaining rounds so EVERY tool sees the exact same future weather
  const futureRounds: WeatherCard[][] = []
  for (let r = warmupRounds; r < totalRounds; r++) {
    futureRounds.push(drawRoundCards())
  }

  return {
    cols,
    rows,
    blocked,
    density,
    weatherCol,
    futureRounds,
    portfolio,
    damageCurve: [3, 6, 10, 15],
    bookMultiple: 2,
    edgeBarriers: new Map(),
    firefighters: new Set(),
    reinsured: new Map()
  }
}

/**
 * Picks a smart, player-like tactical placement for each tool using ONLY current visible board state
 * (no peeking into the future!).
 */
function applySmartTool(state: SimState, tool: ToolKind): boolean {
  const { cols, rows, blocked, density, portfolio } = state
  const vCols = cols - 1

  // Map each square -> how many of our portfolio cottages touch it
  const myExposure = new Uint8Array(cols * rows)
  for (const vi of portfolio.keys()) {
    for (const sq of vertexSquares(cols, vCols, vi)) {
      if (!blocked[sq]) myExposure[sq] = (myExposure[sq] ?? 0) + 1
    }
  }

  if (tool === "thin1" || tool === "thin2") {
    const count = tool === "thin1" ? 1 : 2
    let applied = false
    for (let k = 0; k < count; k++) {
      // Score each forested square: prioritize 2-tree spark hotspots touching our houses, or 1-tree tiles touching multiple houses
      let bestSq = -1
      let bestScore = -1
      for (let i = 0; i < cols * rows; i++) {
        const d = density[i] ?? 0
        if (blocked[i] || d <= 0) continue
        const exp = myExposure[i] ?? 0
        // Count forested neighbors (bridge value)
        const r = Math.floor(i / cols)
        const c = i % cols
        let woodNeighbors = 0
        for (
          const [nr, nc] of [
            [r - 1, c],
            [r + 1, c],
            [r, c - 1],
            [r, c + 1]
          ] as Array<[number, number]>
        ) {
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && (density[nr * cols + nc] ?? 0) >= 1) woodNeighbors++
        }
        const score = exp * 10 + (d >= 2 ? 8 : 3) + woodNeighbors * 1.5
        if (score > bestScore) {
          bestScore = score
          bestSq = i
        }
      }
      if (bestSq >= 0) {
        density[bestSq] = (density[bestSq] ?? 1) - 1
        applied = true
      }
    }
    return applied
  }

  if (tool === "firefighterOnce") {
    // Place firefighter on the forested square touching the MOST of our cottages (bonus if density >= 2 or near big woods)
    let bestSq = -1
    let bestScore = -1
    for (let i = 0; i < cols * rows; i++) {
      if (blocked[i]) continue
      const exp = myExposure[i] ?? 0
      if (exp === 0) continue
      const d = density[i] ?? 0
      const score = exp * 12 + d * 4
      if (score > bestScore) {
        bestScore = score
        bestSq = i
      }
    }
    if (bestSq >= 0) {
      state.firefighters.add(bestSq)
      return true
    }
    return false
  }

  if (tool === "edgeBarrierOnce" || tool === "edgeBarrierPerm") {
    // Place an edge barrier on the boundary between a forested square touching our cottages
    // and an adjacent forested square (preferring edges between our exposed side and an external hot/dense forest!)
    let bestEdge = ""
    let bestScore = -1
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const a = r * cols + c
        if (blocked[a]) continue
        for (
          const [nr, nc] of [
            [r, c + 1],
            [r + 1, c]
          ] as Array<[number, number]>
        ) {
          if (nr >= rows || nc >= cols) continue
          const b = nr * cols + nc
          if (blocked[b]) continue
          const expA = myExposure[a] ?? 0
          const expB = myExposure[b] ?? 0
          if (expA === 0 && expB === 0) continue
          const dA = density[a] ?? 0
          const dB = density[b] ?? 0
          // Prefer edges where at least one side touches our cottages and both sides have trees (or are likely to)
          const oneSideExternal = (expA > 0 && expB === 0) || (expB > 0 && expA === 0) ? 6 : 0
          const score = (expA + expB) * 5 + (dA + dB) * 3 + (dA > 0 && dB > 0 ? 6 : 0) + oneSideExternal
          if (score > bestScore) {
            bestScore = score
            bestEdge = edgeKey(a, b)
          }
        }
      }
    }
    if (bestEdge) {
      state.edgeBarriers.set(bestEdge, tool === "edgeBarrierOnce" ? "once" : "perm")
      return true
    }
    return false
  }

  if (tool === "reinsureZeroInc" || tool === "reinsureOneInc") {
    // Reinsure the cottage with the highest immediate fire danger (most touching trees & 2-tree hotspots, prioritizing non-lakeside)
    let bestVi = -1
    let bestScore = -1
    for (const [vi, rate] of portfolio) {
      const sqs = vertexSquares(cols, vCols, vi)
      let forestSides = 0
      let wood = 0
      let sparks = 0
      for (const sq of sqs) {
        if (!blocked[sq]) forestSides++
        const d = density[sq] ?? 0
        if (d >= 1) wood++
        if (d >= 2) sparks++
      }
      // Prefer dangerous cottages where we aren't giving up an insane rate unless risk is huge
      const score = forestSides * 4 + wood * 5 + sparks * 6 - rate * 1.5
      if (score > bestScore) {
        bestScore = score
        bestVi = vi
      }
    }
    if (bestVi >= 0) {
      state.reinsured.set(bestVi, {
        deductible: 3,
        incomeCap: tool === "reinsureZeroInc" ? 0 : 1
      })
      return true
    }
    return false
  }

  return false
}

export interface ReinsureVariantResult {
  label: string
  claimsSaved: number
  bookDelta: number
  incomeLost: number
  netValue: number
  pctTriggered: number
  pctTotalLossBlocked: number
}

/**
 * Deep dive on Reinsurance when normal cottages have a $2/rd minimum floor (sample portfolio rates $2-$5)
 * and Reinsurance drops income to $1/rd. Compares deductibles ($0, $2, $3), damage curves, and whether
 * Reinsurance also prevents Total Loss removal or still removes the house on a 4-side blaze.
 */
export function runReinsuranceStudy(
  games: number,
  baseSeed: number,
  warmupRounds: number,
  damageCurve: [number, number, number, number]
): ReinsureVariantResult[] {
  const variants: Array<{
    label: string
    deductible: number
    incomeCap: number
    /** If true, reinsure ONLY covers cottages on the highest-risk spot (3-4 wooded sides); else normal risky spot */
    targetRate: number
    triggersOn1Side: boolean
  }> = [
    { label: "$0 ded, $1/rd cap (on $2 cottage)", deductible: 0, incomeCap: 1, targetRate: 2, triggersOn1Side: true },
    { label: "$0 ded, $1/rd cap (on $3 cottage)", deductible: 0, incomeCap: 1, targetRate: 3, triggersOn1Side: true },
    { label: "$0 ded, $1/rd cap (on $4 cottage)", deductible: 0, incomeCap: 1, targetRate: 4, triggersOn1Side: true },
    { label: "$2 ded, $1/rd cap (on $2 cottage)", deductible: 2, incomeCap: 1, targetRate: 2, triggersOn1Side: true },
    { label: "$2 ded, $1/rd cap (on $3 cottage)", deductible: 2, incomeCap: 1, targetRate: 3, triggersOn1Side: true },
    { label: "$3 ded, $1/rd cap (on $2 cottage)", deductible: 3, incomeCap: 1, targetRate: 2, triggersOn1Side: false },
    { label: "$3 ded, $1/rd cap (on $3 cottage)", deductible: 3, incomeCap: 1, targetRate: 3, triggersOn1Side: false }
  ]

  const acc = variants.map(() => ({
    claimsSaved: 0,
    bookDelta: 0,
    incomeLost: 0,
    triggered: 0,
    tlBlocked: 0,
    count: 0
  }))

  for (let g = 0; g < games; g++) {
    const base = buildMidGameSnapshot(baseSeed * 100_003 + g * 7919, warmupRounds, 10, 5)
    base.damageCurve = damageCurve
    const { cols, blocked, density, portfolio } = base
    const vCols = cols - 1

    // Pick the single scariest cottage in the portfolio (most touching woods + 2-tree sparks, non-lake preferred)
    let scariestVi = -1
    let bestRisk = -1
    for (const vi of portfolio.keys()) {
      const sqs = vertexSquares(cols, vCols, vi)
      let forestSides = 0
      let wood = 0
      let sparks = 0
      for (const sq of sqs) {
        if (!blocked[sq]) forestSides++
        const d = density[sq] ?? 0
        if (d >= 1) wood++
        if (d >= 2) sparks++
      }
      const risk = forestSides * 4 + wood * 5 + sparks * 7
      if (risk > bestRisk) {
        bestRisk = risk
        scariestVi = vi
      }
    }
    if (scariestVi < 0) continue

    for (let i = 0; i < variants.length; i++) {
      const v = variants[i]!
      const refState = cloneState(base)
      refState.portfolio.set(scariestVi, v.targetRate)
      const baseline = runRemainder(refState)

      const modState = cloneState(base)
      modState.portfolio.set(scariestVi, v.targetRate)
      modState.reinsured.set(scariestVi, { deductible: v.deductible, incomeCap: v.incomeCap })
      const res = runRemainder(modState)

      const e = acc[i]!
      e.count++
      e.claimsSaved += baseline.claimsPaid - res.claimsPaid
      e.bookDelta += res.bookValue - baseline.bookValue
      e.incomeLost += baseline.incomeEarned - res.incomeEarned
      if (res.triggered) e.triggered++
      if (res.totalLosses < baseline.totalLosses) e.tlBlocked++
    }
  }

  return variants.map((v, i) => {
    const e = acc[i]!
    const n = Math.max(1, e.count)
    const claimsSaved = e.claimsSaved / n
    const bookDelta = e.bookDelta / n
    const incomeLost = e.incomeLost / n
    return {
      label: v.label,
      claimsSaved,
      bookDelta,
      incomeLost,
      netValue: claimsSaved + bookDelta - incomeLost,
      pctTriggered: (e.triggered / n) * 100,
      pctTotalLossBlocked: (e.tlBlocked / n) * 100
    }
  })
}

export function runMitigationStudy(games: number, baseSeed = 1, warmupRounds = 3): ToolMeasurement[] {
  const tools: Array<{ tool: ToolKind; label: string }> = [
    { tool: "edgeBarrierOnce", label: "Edge Barrier (1-time, burned)" },
    { tool: "edgeBarrierPerm", label: "Edge Barrier (permanent)" },
    { tool: "firefighterOnce", label: "Firefighter on Tile (1-time)" },
    { tool: "thin1", label: "Thin 1 Tree Cube" },
    { tool: "thin2", label: "Thin 2 Tree Cubes" },
    { tool: "reinsureOneInc", label: "Reinsure ($3 ded, $1/rd cap)" },
    { tool: "reinsureZeroInc", label: "Reinsure ($3 ded, $0/rd cap)" }
  ]

  const acc = new Map<
    ToolKind,
    { claimsSaved: number; bookSaved: number; incomeLost: number; triggered: number; savedTL: number; count: number }
  >()
  for (const t of tools) {
    acc.set(t.tool, { claimsSaved: 0, bookSaved: 0, incomeLost: 0, triggered: 0, savedTL: 0, count: 0 })
  }

  for (let g = 0; g < games; g++) {
    const base = buildMidGameSnapshot(baseSeed * 100_003 + g * 7919, warmupRounds, 10, 5)
    const baseline = runRemainder(cloneState(base))

    for (const { tool } of tools) {
      const mod = cloneState(base)
      if (!applySmartTool(mod, tool)) continue
      const res = runRemainder(mod)
      const entry = acc.get(tool)!
      entry.count++
      entry.claimsSaved += baseline.claimsPaid - res.claimsPaid
      entry.bookSaved += res.bookValue - baseline.bookValue
      entry.incomeLost += baseline.incomeEarned - res.incomeEarned
      if (res.triggered || baseline.claimsPaid > res.claimsPaid) entry.triggered++
      if (res.totalLosses < baseline.totalLosses) entry.savedTL++
    }
  }

  return tools.map(({ tool, label }) => {
    const e = acc.get(tool)!
    const n = Math.max(1, e.count)
    const avgClaimsSaved = e.claimsSaved / n
    const avgBookSaved = e.bookSaved / n
    const avgIncomeLost = e.incomeLost / n
    return {
      tool,
      label,
      avgClaimsSaved,
      avgBookSaved,
      avgIncomeLost,
      netValue: avgClaimsSaved + avgBookSaved - avgIncomeLost,
      pctGamesTriggered: (e.triggered / n) * 100,
      pctSavedTotalLoss: (e.savedTL / n) * 100
    }
  })
}
