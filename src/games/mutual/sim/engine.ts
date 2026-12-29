export type TerrainPreset = "open" | "lakes" | "valleys" | "oneMtnTwoLakes"
export type RimStepMode = "fixed1" | "d3" | "d6" | "matchDepth" | "uniform"
export type StormMode = "prevailing" | "random"
export type StormFootprint = "1x1" | "2x2" | "plus"
export type IgnitionModel = "d6" | "d4" | "d3" | "threshold2" | "quad"

export interface SimConfig {
  cols: number
  rows: number
  turns: number
  initialDrops: number
  /** If true, seed 2 trees on cardinal sides of each mountain */
  useRingSeed?: boolean | undefined
  /** If > 0, seed the starting forest procedurally by flipping this many cards from the deck (Wind + Row + overflow, ignoring Lightning) */
  cardSeedCount?: number | undefined
  /** If > 0, seed by flipping this many Policy Location Cards (interior intersections), placing +1 tree in each of its 4 surrounding squares */
  locationSeedCount?: number | undefined
  terrain: TerrainPreset
  maxDensity: number
  growthDrops: number
  rimStep: RimStepMode
  rerollBlocked: boolean
  stormMode: StormMode
  stormFootprint: StormFootprint
  strikesPerTurn: number
  ignition: IgnitionModel
  spreadThreshold: number
}

export interface BagToken {
  kind: "sun" | "wind" | "lightning"
  value: number
}

export interface BagSimConfig {
  cols: number
  rows: number
  /** Total token pulls in one simulated game (e.g., 50 pulls = ~25 turns of 2 pulls) */
  pulls: number
  initialDrops: number
  /** If true, seed 2 trees on cardinal sides of each mountain */
  useRingSeed?: boolean | undefined
  /** If > 0, seed the starting forest procedurally by flipping this many cards from the deck (Wind + Row + overflow, ignoring Lightning) */
  cardSeedCount?: number | undefined
  /** If > 0, seed by flipping this many Policy Location Cards (interior intersections), placing +1 tree in each of its 4 surrounding squares */
  locationSeedCount?: number | undefined
  terrain: TerrainPreset
  maxDensity: number
  /** Sun token depth values included in each bag refill (e.g., [1,2,3,4,5,6]) */
  sunTokens: number[]
  /** Wind token step values included in each bag refill (e.g., [1,1,2,2,3,4]) */
  windTokens: number[]
  /** Lightning token depth values included in each bag refill (e.g., [1,2,3,4,5,6]) */
  lightningTokens: number[]
  /** If true, pulling a Wind token moves the marker and immediately draws another token in the same turn */
  windRepull: boolean
  /** If true, Sun hitting a square at maxDensity seeds 1 tree into a nearby non-full square instead of wasting it */
  overflowSeed: boolean
  /** Refill bag when <= this many tokens remain (0 = completely empty) */
  refillAt: number
  ignition: IgnitionModel
  spreadThreshold: number
}

export const DEFAULT_CONFIG: SimConfig = {
  cols: 6,
  rows: 6,
  turns: 25,
  initialDrops: 6,
  terrain: "lakes",
  maxDensity: 3,
  growthDrops: 2,
  rimStep: "d3",
  rerollBlocked: false,
  stormMode: "prevailing",
  stormFootprint: "2x2",
  strikesPerTurn: 1,
  ignition: "d6",
  spreadThreshold: 1
}

export interface WeatherCard {
  kind: "sun" | "lightning"
  row: number
  wind: number
}

export type OverflowMode = "none" | "bfs" | "compass4" | "slideEast"

export interface DeckSimConfig {
  cols: number
  rows: number
  rounds: number
  cardsPerRound: number
  discardUnseenPerRound: number
  initialDrops: number
  /** If true, seed 2 trees on cardinal sides of each mountain */
  useRingSeed?: boolean | undefined
  /** If > 0, seed the starting forest procedurally by flipping this many cards from the deck (Wind + Row + overflow, ignoring Lightning) */
  cardSeedCount?: number | undefined
  /** If > 0, seed by flipping this many Policy Location Cards (interior intersections), placing +1 tree in each of its 4 surrounding squares */
  locationSeedCount?: number | undefined
  terrain: TerrainPreset
  maxDensity: number
  overflowMode: OverflowMode
  sunCopiesPerRow: number
  lightningCopiesPerRow: number
  windPool: number[]
  ignition: IgnitionModel
  spreadThreshold: number
}

export const DEFAULT_DECK_CONFIG: DeckSimConfig = {
  cols: 9,
  rows: 6,
  rounds: 10,
  cardsPerRound: 6,
  discardUnseenPerRound: 1,
  initialDrops: 18,
  terrain: "lakes",
  maxDensity: 2,
  overflowMode: "slideEast",
  sunCopiesPerRow: 9,
  lightningCopiesPerRow: 3,
  // Per-row 12-card pattern (9 Sun + 3 Lightning) × 6 rows = 72 cards exact:
  // Sun: 4×0, 2×1, 2×2, 1×3 (High Pressure gust) -> mean 1.00 | Lightning: 1×0, 1×1, 1×2 -> mean 1.00
  windPool: [0, 0, 0, 0, 1, 1, 2, 2, 3, 0, 1, 2],
  ignition: "threshold2",
  spreadThreshold: 1
}

export const DEFAULT_BAG_CONFIG: BagSimConfig = {
  cols: 10,
  rows: 6,
  pulls: 60,
  initialDrops: 8,
  terrain: "lakes",
  maxDensity: 3,
  sunTokens: [1, 2, 3, 4, 5, 6, 1, 2, 3, 4, 5, 6],
  windTokens: [1, 1, 2, 2, 3, 4],
  lightningTokens: [1, 2, 3, 4, 5, 6],
  windRepull: true,
  overflowSeed: true,
  refillAt: 0,
  ignition: "threshold2",
  spreadThreshold: 1
}

export interface FireEvent {
  turn: number
  strikeRow: number
  strikeCol: number
  strikeDensity: number
  burnedCells: number[]
  verticesHit: number
  vertexSeverityTotal: number
  spanCols: number
  spanRows: number
}

export interface TurnSnapshot {
  turn: number
  cols: number
  rows: number
  blocked: boolean[]
  density: number[]
  rimPos: number
  nextRimPos: number
  grownCells: number[]
  cloudRow: number
  cloudCol: number
  strikeCells: number[]
  fires: FireEvent[]
  note?: string | undefined
}

export interface GameSummary {
  turns: number
  playableCells: number
  fires: FireEvent[]
  calmStreaks: number[]
  avgFillFraction: number
  avgDensityOnForest: number
  peakClusterSize: number
  avgStallPulls: number
  maxStallPulls: number
  snapshots?: TurnSnapshot[] | undefined
}

export interface BatchStats {
  games: number
  playableCells: number
  firesPerGame: number
  pctGamesWithZeroFires: number
  meanBurn: number
  medianBurn: number
  p90Burn: number
  maxBurn: number
  pctBigFires: number
  pctWipeFires: number
  meanVerticesHit: number
  meanVertexSeverity: number
  avgCalmStreak: number
  meanMaxCalm: number
  avgFillFraction: number
  avgDensityOnForest: number
  meanPeakCluster: number
  meanAspectRatio: number
  pctVerticalStripes: number
  avgStallPulls: number
  meanMaxStallPulls: number
  sizeBuckets: [number, number, number, number, number]
}

export function createRng(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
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

export interface TerrainLayout {
  blocked: boolean[]
  mountains: number[]
  lakes: number[]
}

export function buildTerrainLayout(cols: number, rows: number, preset: TerrainPreset): TerrainLayout {
  const blocked = Array.from({ length: cols * rows }, () => false)
  const mountains: number[] = []
  const lakes: number[] = []
  if (preset === "open") return { blocked, mountains, lakes }

  const mark = (r: number, c: number, kind: "mtn" | "lake") => {
    if (r >= 0 && r < rows && c >= 0 && c < cols) {
      const idx = r * cols + c
      if (!blocked[idx]) {
        blocked[idx] = true
        if (kind === "mtn") mountains.push(idx)
        else lakes.push(idx)
      }
    }
  }

  if (preset === "oneMtnTwoLakes") {
    // Default 9x6 working layout: 1 Mountain (central-west) + 2 Lakes (north-west & south-east),
    // obeying the rule that at most 1 feature of a type touches the outer edge (here all 3 are interior).
    const midR = Math.floor(rows / 2)
    mark(midR - 1, Math.floor(cols / 2), "mtn") // (row 2, col 4) on 9x6
    mark(1, 1, "lake") // (row 1, col 1)
    mark(rows - 2, cols - 2, "lake") // (row 4, col 7)
  } else if (preset === "lakes") {
    const rTop = Math.floor(rows / 4)
    const rBot = rows - 1 - rTop
    const c1 = Math.floor(cols / 5)
    const cMid = Math.floor(cols / 2)
    const c2 = cols - 1 - c1
    mark(rTop, c1, "lake")
    mark(rBot, c1 + 1, "lake")
    mark(rTop, c2, "lake")
    mark(rBot - 1, c2, "lake")
    if (cols >= 8) {
      mark(Math.floor(rows / 2), cMid, "mtn")
      mark(rTop, cMid - 1, "lake")
    }
  } else if (preset === "valleys") {
    const dividers = cols >= 9 ? [Math.floor(cols / 3), Math.floor((2 * cols) / 3)] : [Math.floor(cols / 2)]
    for (let i = 0; i < dividers.length; i++) {
      const col = dividers[i]!
      if (i % 2 === 0) {
        mark(0, col, "mtn")
        mark(1, col, "mtn")
        mark(rows - 1, col, "lake")
      } else {
        mark(0, col, "lake")
        mark(rows - 2, col, "mtn")
        mark(rows - 1, col, "mtn")
      }
    }
  }

  return { blocked, mountains, lakes }
}

export function buildTerrain(cols: number, rows: number, preset: TerrainPreset): boolean[] {
  return buildTerrainLayout(cols, rows, preset).blocked
}

export function seedRingForest(cols: number, rows: number, layout: TerrainLayout, maxDensity: number): number[] {
  const density = Array.from({ length: cols * rows }, () => 0)
  // Mountains start surrounded on their 4 cardinal sides by 2-tree hotspots (8 trees per mountain);
  // Lakes stay clear (0 trees) so lakeside cottages are genuinely safer early on!
  for (const idx of layout.mountains) {
    const r = Math.floor(idx / cols)
    const c = idx % cols
    const cardinals: Array<[number, number]> = [
      [r - 1, c],
      [r + 1, c],
      [r, c - 1],
      [r, c + 1]
    ]
    for (const [nr, nc] of cardinals) {
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      const nIdx = nr * cols + nc
      if (!layout.blocked[nIdx]) density[nIdx] = Math.min(2, maxDensity)
    }
  }
  return density
}

export function rimToCell(cols: number, rows: number, rimPos: number, depth: number): { row: number; col: number } {
  // Only used by square-rim mode (assumes cols === rows)
  const size = cols
  const perimeter = 4 * size
  const p = ((rimPos % perimeter) + perimeter) % perimeter
  const side = Math.floor(p / size)
  const offset = p % size

  if (side === 0) return { row: depth % rows, col: offset }
  if (side === 1) return { row: offset % rows, col: size - 1 - depth }
  if (side === 2) return { row: rows - 1 - (depth % rows), col: size - 1 - offset }
  return { row: rows - 1 - (offset % rows), col: depth }
}

export function describeRimPos(size: number, rimPos: number): string {
  const perimeter = 4 * size
  const p = ((rimPos % perimeter) + perimeter) % perimeter
  const side = Math.floor(p / size)
  const offset = p % size
  if (side === 0) return `N col ${offset + 1}`
  if (side === 1) return `E row ${offset + 1}`
  if (side === 2) return `S col ${size - offset}`
  return `W row ${size - offset}`
}

function ignitionProbability(density: number, ignition: IgnitionModel, maxDensity: number): number {
  if (density <= 0) return 0
  switch (ignition) {
    case "d6":
      return Math.min(density, 6) / 6
    case "d4":
      return Math.min(density, 4) / 4
    case "d3":
      return Math.min(density, 3) / 3
    case "threshold2":
      return density >= 2 ? 1 : 0
    case "quad": {
      const x = Math.min(density, maxDensity) / maxDensity
      return x * x
    }
  }
}

function getFootprintCells(
  cols: number,
  rows: number,
  cloudRow: number,
  cloudCol: number,
  footprint: StormFootprint
): Array<{ row: number; col: number }> {
  const cells: Array<{ row: number; col: number }> = []
  const pushIfValid = (r: number, c: number) => {
    if (r >= 0 && r < rows && c >= 0 && c < cols) cells.push({ row: r, col: c })
  }

  if (footprint === "1x1") {
    pushIfValid(cloudRow, cloudCol)
  } else if (footprint === "2x2") {
    const r0 = Math.min(cloudRow, rows - 2)
    const c0 = Math.min(cloudCol, cols - 2)
    pushIfValid(r0, c0)
    pushIfValid(r0, c0 + 1)
    pushIfValid(r0 + 1, c0)
    pushIfValid(r0 + 1, c0 + 1)
  } else {
    pushIfValid(cloudRow, cloudCol)
    pushIfValid(cloudRow - 1, cloudCol)
    pushIfValid(cloudRow + 1, cloudCol)
    pushIfValid(cloudRow, cloudCol - 1)
    pushIfValid(cloudRow, cloudCol + 1)
  }

  return cells
}

function floodBurn(
  cols: number,
  rows: number,
  density: number[],
  blocked: boolean[],
  startRow: number,
  startCol: number,
  spreadThreshold: number
): number[] {
  const startIdx = startRow * cols + startCol
  const visited = new Uint8Array(cols * rows)
  const queue: number[] = [startIdx]
  visited[startIdx] = 1
  const burned: number[] = []

  while (queue.length > 0) {
    const idx = queue.pop()!
    burned.push(idx)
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
      if (visited[nIdx] || blocked[nIdx]) continue
      if ((density[nIdx] ?? 0) >= spreadThreshold) {
        visited[nIdx] = 1
        queue.push(nIdx)
      }
    }
  }

  return burned
}

function largestCluster(
  cols: number,
  rows: number,
  density: number[],
  blocked: boolean[],
  spreadThreshold: number
): number {
  const visited = new Uint8Array(cols * rows)
  let best = 0
  for (let i = 0; i < cols * rows; i++) {
    if (visited[i] || blocked[i] || (density[i] ?? 0) < spreadThreshold) continue
    let count = 0
    const queue = [i]
    visited[i] = 1
    while (queue.length > 0) {
      const idx = queue.pop()!
      count++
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
        if (!visited[nIdx] && !blocked[nIdx] && (density[nIdx] ?? 0) >= spreadThreshold) {
          visited[nIdx] = 1
          queue.push(nIdx)
        }
      }
    }
    if (count > best) best = count
  }
  return best
}

function measureBurnShape(cols: number, burnedCells: number[]): { spanCols: number; spanRows: number } {
  let minR = Infinity
  let maxR = -Infinity
  let minC = Infinity
  let maxC = -Infinity
  for (const idx of burnedCells) {
    const r = Math.floor(idx / cols)
    const c = idx % cols
    if (r < minR) minR = r
    if (r > maxR) maxR = r
    if (c < minC) minC = c
    if (c > maxC) maxC = c
  }
  return {
    spanCols: maxC - minC + 1,
    spanRows: maxR - minR + 1
  }
}

function countAffectedVertices(
  cols: number,
  rows: number,
  burnedCells: number[]
): { verticesHit: number; severityTotal: number } {
  const vCols = cols - 1
  const vRows = rows - 1
  const counts = new Uint8Array(vCols * vRows)
  for (const idx of burnedCells) {
    const r = Math.floor(idx / cols)
    const c = idx % cols
    for (const vr of [r - 1, r]) {
      for (const vc of [c - 1, c]) {
        if (vr >= 0 && vr < vRows && vc >= 0 && vc < vCols) {
          const vIdx = vr * vCols + vc
          counts[vIdx] = (counts[vIdx] ?? 0) + 1
        }
      }
    }
  }
  let verticesHit = 0
  let severityTotal = 0
  for (const c of counts) {
    if (c > 0) {
      verticesHit++
      severityTotal += c
    }
  }
  return { verticesHit, severityTotal }
}

export function simulateGame(config: SimConfig, seed: number, recordSnapshots = false): GameSummary {
  const rng = createRng(seed)
  const { cols, rows } = config
  const blocked = buildTerrain(cols, rows, config.terrain)
  const playableCells = blocked.reduce((acc, b) => acc + (b ? 0 : 1), 0)
  const density = Array.from({ length: cols * rows }, () => 0)
  const perimeter = 4 * cols

  let seeded = 0
  let guard = 0
  while (seeded < config.initialDrops && guard < 1000) {
    guard++
    const idx = randInt(rng, cols * rows)
    const cur = density[idx] ?? 0
    if (blocked[idx] || cur >= config.maxDensity) continue
    density[idx] = cur + 1
    seeded++
  }

  let rimPos = randInt(rng, perimeter)
  let cloudRow = randInt(rng, rows)
  let cloudCol = config.stormMode === "prevailing" ? 0 : randInt(rng, cols)

  const fires: FireEvent[] = []
  const calmStreaks: number[] = []
  let currentCalm = 0
  let fillSum = 0
  let forestDensitySum = 0
  let forestDensitySamples = 0
  let peakClusterSize = 0
  const snapshots: TurnSnapshot[] | undefined = recordSnapshots ? [] : undefined

  for (let turn = 1; turn <= config.turns; turn++) {
    const turnStartRim = rimPos
    const grownCells: number[] = []
    let firstDepth = 1

    for (let d = 0; d < config.growthDrops; d++) {
      for (let attempt = 0; attempt < 20; attempt++) {
        let row: number
        let col: number
        if (config.rimStep === "uniform") {
          row = randInt(rng, rows)
          col = randInt(rng, cols)
        } else {
          const depth = randInt(rng, rows)
          if (d === 0 && attempt === 0) firstDepth = depth + 1
          const cell = rimToCell(cols, rows, rimPos, depth)
          row = cell.row
          col = cell.col
        }
        const idx = row * cols + col
        if (blocked[idx]) {
          if (config.rerollBlocked) continue
          break
        }
        const cur = density[idx] ?? 0
        if (cur < config.maxDensity) {
          density[idx] = cur + 1
          grownCells.push(idx)
        }
        break
      }
    }

    if (config.rimStep === "fixed1") {
      rimPos = (rimPos + 1) % perimeter
    } else if (config.rimStep === "d3") {
      rimPos = (rimPos + 1 + randInt(rng, 3)) % perimeter
    } else if (config.rimStep === "d6") {
      rimPos = (rimPos + 1 + randInt(rng, 6)) % perimeter
    } else if (config.rimStep === "matchDepth") {
      rimPos = (rimPos + firstDepth) % perimeter
    }

    if (turn > 1) {
      if (config.stormMode === "prevailing") {
        cloudCol++
        if (cloudCol >= cols) {
          cloudCol = 0
          cloudRow = randInt(rng, rows)
        } else {
          const dr = randInt(rng, 3) - 1
          cloudRow = Math.max(0, Math.min(rows - 1, cloudRow + dr))
        }
      } else {
        cloudRow = randInt(rng, rows)
        cloudCol = randInt(rng, cols)
      }
    }

    const footprint = getFootprintCells(cols, rows, cloudRow, cloudCol, config.stormFootprint)
    const strikeCells: number[] = []
    const turnFires: FireEvent[] = []

    const wholeStrikes = Math.floor(config.strikesPerTurn)
    const extraStrike = rng() < config.strikesPerTurn - wholeStrikes ? 1 : 0
    const totalStrikes = wholeStrikes + extraStrike

    for (let s = 0; s < totalStrikes; s++) {
      const target = footprint[randInt(rng, footprint.length)]
      if (!target) continue
      const idx = target.row * cols + target.col
      strikeCells.push(idx)
      if (blocked[idx]) continue
      const cellDensity = density[idx] ?? 0
      const pIgnite = ignitionProbability(cellDensity, config.ignition, config.maxDensity)
      if (pIgnite > 0 && rng() < pIgnite) {
        const burnedCells = floodBurn(cols, rows, density, blocked, target.row, target.col, config.spreadThreshold)
        for (const bIdx of burnedCells) density[bIdx] = 0
        const { verticesHit, severityTotal } = countAffectedVertices(cols, rows, burnedCells)
        const { spanCols, spanRows } = measureBurnShape(cols, burnedCells)
        const event: FireEvent = {
          turn,
          strikeRow: target.row,
          strikeCol: target.col,
          strikeDensity: cellDensity,
          burnedCells,
          verticesHit,
          vertexSeverityTotal: severityTotal,
          spanCols,
          spanRows
        }
        fires.push(event)
        turnFires.push(event)
      }
    }

    if (turnFires.length > 0) {
      calmStreaks.push(currentCalm)
      currentCalm = 0
    } else {
      currentCalm++
    }

    let filled = 0
    let densitySum = 0
    for (let i = 0; i < cols * rows; i++) {
      const d = density[i] ?? 0
      if (!blocked[i] && d > 0) {
        filled++
        densitySum += d
      }
    }
    fillSum += filled / playableCells
    if (filled > 0) {
      forestDensitySum += densitySum / filled
      forestDensitySamples++
    }
    const cluster = largestCluster(cols, rows, density, blocked, config.spreadThreshold)
    if (cluster > peakClusterSize) peakClusterSize = cluster

    if (snapshots) {
      snapshots.push({
        turn,
        cols,
        rows,
        blocked,
        density: [...density],
        rimPos: turnStartRim,
        nextRimPos: rimPos,
        grownCells,
        cloudRow,
        cloudCol,
        strikeCells,
        fires: turnFires
      })
    }
  }

  calmStreaks.push(currentCalm)

  return {
    turns: config.turns,
    playableCells,
    fires,
    calmStreaks,
    avgFillFraction: fillSum / config.turns,
    avgDensityOnForest: forestDensitySamples > 0 ? forestDensitySum / forestDensitySamples : 0,
    peakClusterSize,
    avgStallPulls: 0,
    maxStallPulls: 0,
    snapshots
  }
}

export function simulateBagGame(config: BagSimConfig, seed: number, recordSnapshots = false): GameSummary {
  const rng = createRng(seed)
  const { cols, rows } = config
  const blocked = buildTerrain(cols, rows, config.terrain)
  const playableCells = blocked.reduce((acc, b) => acc + (b ? 0 : 1), 0)
  const density = Array.from({ length: cols * rows }, () => 0)

  let seeded = 0
  let guard = 0
  while (seeded < config.initialDrops && guard < 1000) {
    guard++
    const idx = randInt(rng, cols * rows)
    const cur = density[idx] ?? 0
    if (blocked[idx] || cur >= config.maxDensity) continue
    density[idx] = cur + 1
    seeded++
  }

  const templateBag: BagToken[] = [
    ...config.sunTokens.map((value): BagToken => ({ kind: "sun", value })),
    ...config.windTokens.map((value): BagToken => ({ kind: "wind", value })),
    ...config.lightningTokens.map((value): BagToken => ({ kind: "lightning", value }))
  ]

  let bag: BagToken[] = shuffle(rng, templateBag)
  let weatherCol = 0

  const fires: FireEvent[] = []
  const calmStreaks: number[] = []
  let currentCalm = 0
  const stallStreaks: number[] = []
  let currentStall = 0

  let fillSum = 0
  let forestDensitySum = 0
  let forestDensitySamples = 0
  let peakClusterSize = 0
  const snapshots: TurnSnapshot[] | undefined = recordSnapshots ? [] : undefined

  for (let pull = 1; pull <= config.pulls; pull++) {
    const startCol = weatherCol
    const grownCells: number[] = []
    const strikeCells: number[] = []
    const turnFires: FireEvent[] = []
    const pulledNotes: string[] = []

    let guardPulls = 0
    while (guardPulls < 20) {
      guardPulls++
      if (bag.length <= config.refillAt) {
        bag = shuffle(rng, templateBag)
      }
      const token = bag.pop()!
      pulledNotes.push(`${token.kind.toUpperCase()} ${token.value}`)

      if (token.kind === "wind") {
        stallStreaks.push(currentStall)
        currentStall = 0
        weatherCol = (weatherCol + token.value) % cols
        if (config.windRepull) continue
        break
      }

      currentStall++
      const targetRow = (token.value - 1) % rows
      const idx = targetRow * cols + weatherCol

      if (token.kind === "sun") {
        if (!blocked[idx]) {
          const cur = density[idx] ?? 0
          if (cur < config.maxDensity) {
            density[idx] = cur + 1
            grownCells.push(idx)
          } else if (config.overflowSeed) {
            // Find an orthogonal neighbor with room (< maxDensity); prefer empty (0) squares if available
            const candidates: number[] = []
            const emptyCandidates: number[] = []
            const neighbors: Array<[number, number]> = [
              [targetRow - 1, weatherCol],
              [targetRow + 1, weatherCol],
              [targetRow, weatherCol - 1],
              [targetRow, weatherCol + 1]
            ]
            for (const [nr, nc] of neighbors) {
              if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
              const nIdx = nr * cols + nc
              if (blocked[nIdx]) continue
              const nd = density[nIdx] ?? 0
              if (nd < config.maxDensity) {
                candidates.push(nIdx)
                if (nd === 0) emptyCandidates.push(nIdx)
              }
            }
            const pool = emptyCandidates.length > 0 ? emptyCandidates : candidates
            if (pool.length > 0) {
              const pick = pool[randInt(rng, pool.length)]!
              density[pick] = (density[pick] ?? 0) + 1
              grownCells.push(pick)
            }
          }
        }
      } else {
        strikeCells.push(idx)
        if (!blocked[idx]) {
          const cellDensity = density[idx] ?? 0
          const pIgnite = ignitionProbability(cellDensity, config.ignition, config.maxDensity)
          if (pIgnite > 0 && rng() < pIgnite) {
            const burnedCells = floodBurn(cols, rows, density, blocked, targetRow, weatherCol, config.spreadThreshold)
            for (const bIdx of burnedCells) density[bIdx] = 0
            const { verticesHit, severityTotal } = countAffectedVertices(cols, rows, burnedCells)
            const { spanCols, spanRows } = measureBurnShape(cols, burnedCells)
            const event: FireEvent = {
              turn: pull,
              strikeRow: targetRow,
              strikeCol: weatherCol,
              strikeDensity: cellDensity,
              burnedCells,
              verticesHit,
              vertexSeverityTotal: severityTotal,
              spanCols,
              spanRows
            }
            fires.push(event)
            turnFires.push(event)
          }
        }
      }
      break
    }

    const note = `${pulledNotes.join(" -> ")} (bag left: ${bag.length})`

    if (turnFires.length > 0) {
      calmStreaks.push(currentCalm)
      currentCalm = 0
    } else {
      currentCalm++
    }

    let filled = 0
    let densitySum = 0
    for (let i = 0; i < cols * rows; i++) {
      const d = density[i] ?? 0
      if (!blocked[i] && d > 0) {
        filled++
        densitySum += d
      }
    }
    fillSum += filled / playableCells
    if (filled > 0) {
      forestDensitySum += densitySum / filled
      forestDensitySamples++
    }
    const cluster = largestCluster(cols, rows, density, blocked, config.spreadThreshold)
    if (cluster > peakClusterSize) peakClusterSize = cluster

    if (snapshots) {
      snapshots.push({
        turn: pull,
        cols,
        rows,
        blocked,
        density: [...density],
        rimPos: startCol,
        nextRimPos: weatherCol,
        grownCells,
        cloudRow: -1,
        cloudCol: weatherCol,
        strikeCells,
        fires: turnFires,
        note
      })
    }
  }

  calmStreaks.push(currentCalm)
  stallStreaks.push(currentStall)

  const avgStall = stallStreaks.reduce((a, b) => a + b, 0) / stallStreaks.length
  const maxStall = stallStreaks.reduce((a, b) => Math.max(a, b), 0)

  return {
    turns: config.pulls,
    playableCells,
    fires,
    calmStreaks,
    avgFillFraction: fillSum / config.pulls,
    avgDensityOnForest: forestDensitySamples > 0 ? forestDensitySum / forestDensitySamples : 0,
    peakClusterSize,
    avgStallPulls: avgStall,
    maxStallPulls: maxStall,
    snapshots
  }
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0
  const idx = Math.min(sorted.length - 1, Math.floor(p * sorted.length))
  return sorted[idx] ?? 0
}

function aggregateBatch(games: number, runner: (seed: number) => GameSummary, baseSeed: number): BatchStats {
  const allBurnSizes: number[] = []
  const allCalmStreaks: number[] = []
  const maxCalms: number[] = []
  const sizeBuckets: [number, number, number, number, number] = [0, 0, 0, 0, 0]

  let playableCells = 0
  let totalFires = 0
  let zeroFireGames = 0
  let bigFires = 0
  let wipeFires = 0
  let verticesSum = 0
  let severitySum = 0
  let fillSum = 0
  let densSum = 0
  let peakClusterSum = 0
  let aspectSum = 0
  let multiTileFires = 0
  let verticalStripes = 0
  let avgStallSum = 0
  let maxStallSum = 0

  for (let g = 0; g < games; g++) {
    const res = runner(baseSeed * 100_003 + g * 7919)
    playableCells = res.playableCells
    if (res.fires.length === 0) zeroFireGames++
    totalFires += res.fires.length
    fillSum += res.avgFillFraction
    densSum += res.avgDensityOnForest
    peakClusterSum += res.peakClusterSize
    avgStallSum += res.avgStallPulls
    maxStallSum += res.maxStallPulls

    const bigThreshold = Math.ceil(res.playableCells * 0.25)
    const wipeThreshold = Math.ceil(res.playableCells * 0.6)

    for (const f of res.fires) {
      const n = f.burnedCells.length
      allBurnSizes.push(n)
      if (n >= bigThreshold) bigFires++
      if (n >= wipeThreshold) wipeFires++
      verticesSum += f.verticesHit
      severitySum += f.vertexSeverityTotal

      if (n >= 3) {
        multiTileFires++
        aspectSum += f.spanRows / f.spanCols
        // "Vertical stripe" = fire of 3+ squares that stays completely inside 1 single column
        if (f.spanCols === 1 && f.spanRows >= 3) verticalStripes++
      }

      if (n <= 2) sizeBuckets[0]++
      else if (n <= 5) sizeBuckets[1]++
      else if (n <= 10) sizeBuckets[2]++
      else if (n <= 18) sizeBuckets[3]++
      else sizeBuckets[4]++
    }

    let gameMaxCalm = 0
    for (const c of res.calmStreaks) {
      allCalmStreaks.push(c)
      if (c > gameMaxCalm) gameMaxCalm = c
    }
    maxCalms.push(gameMaxCalm)
  }

  allBurnSizes.sort((a, b) => a - b)
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)

  return {
    games,
    playableCells,
    firesPerGame: totalFires / games,
    pctGamesWithZeroFires: (zeroFireGames / games) * 100,
    meanBurn: allBurnSizes.length > 0 ? sum(allBurnSizes) / allBurnSizes.length : 0,
    medianBurn: percentile(allBurnSizes, 0.5),
    p90Burn: percentile(allBurnSizes, 0.9),
    maxBurn: allBurnSizes.length > 0 ? (allBurnSizes[allBurnSizes.length - 1] ?? 0) : 0,
    pctBigFires: totalFires > 0 ? (bigFires / totalFires) * 100 : 0,
    pctWipeFires: totalFires > 0 ? (wipeFires / totalFires) * 100 : 0,
    meanVerticesHit: totalFires > 0 ? verticesSum / totalFires : 0,
    meanVertexSeverity: totalFires > 0 ? severitySum / totalFires : 0,
    avgCalmStreak: allCalmStreaks.length > 0 ? sum(allCalmStreaks) / allCalmStreaks.length : 0,
    meanMaxCalm: sum(maxCalms) / games,
    avgFillFraction: fillSum / games,
    avgDensityOnForest: densSum / games,
    meanPeakCluster: peakClusterSum / games,
    meanAspectRatio: multiTileFires > 0 ? aspectSum / multiTileFires : 1,
    pctVerticalStripes: multiTileFires > 0 ? (verticalStripes / multiTileFires) * 100 : 0,
    avgStallPulls: avgStallSum / games,
    meanMaxStallPulls: maxStallSum / games,
    sizeBuckets
  }
}

export function simulateDeckGame(config: DeckSimConfig, seed: number, recordSnapshots = false): GameSummary {
  const rng = createRng(seed)
  const { cols, rows } = config
  const layout = buildTerrainLayout(cols, rows, config.terrain)
  const { blocked } = layout
  const playableCells = blocked.reduce((acc, b) => acc + (b ? 0 : 1), 0)
  const density = config.useRingSeed
    ? seedRingForest(cols, rows, layout, config.maxDensity)
    : Array.from({ length: cols * rows }, () => 0)

  const placeTree = (targetRow: number, col: number): number | null => {
    const idx = targetRow * cols + col
    if (!blocked[idx] && (density[idx] ?? 0) < config.maxDensity) {
      density[idx] = (density[idx] ?? 0) + 1
      return idx
    }
    if (config.overflowMode === "slideEast") {
      for (let step = 1; step < cols; step++) {
        const nc = (col + step) % cols
        const nIdx = targetRow * cols + nc
        if (blocked[nIdx]) continue
        const nd = density[nIdx] ?? 0
        if (nd < config.maxDensity) {
          density[nIdx] = nd + 1
          return nIdx
        }
      }
    }
    return null
  }

  const templateDeck: WeatherCard[] = []
  let windCursor = 0
  const nextWind = () => {
    const w = config.windPool[windCursor % config.windPool.length] ?? 1
    windCursor++
    return w
  }
  for (let r = 1; r <= rows; r++) {
    for (let i = 0; i < config.sunCopiesPerRow; i++) {
      templateDeck.push({ kind: "sun", row: r, wind: nextWind() })
    }
    for (let i = 0; i < config.lightningCopiesPerRow; i++) {
      templateDeck.push({ kind: "lightning", row: r, wind: nextWind() })
    }
  }

  if ((config.locationSeedCount ?? 0) > 0) {
    // Flip N distinct interior cottage vertices (Location Cards) and place +1 tree in each of the 4 surrounding squares
    const vCols = cols - 1
    const vRows = rows - 1
    const allVertices = shuffle(
      rng,
      Array.from({ length: vCols * vRows }, (_, i) => i)
    )
    const count = Math.min(config.locationSeedCount ?? 0, allVertices.length)
    for (let i = 0; i < count; i++) {
      const vi = allVertices[i]!
      const vr = Math.floor(vi / vCols)
      const vc = vi % vCols
      for (const r of [vr, vr + 1]) {
        for (const c of [vc, vc + 1]) {
          const idx = r * cols + c
          if (!blocked[idx] && (density[idx] ?? 0) < config.maxDensity) {
            density[idx] = (density[idx] ?? 0) + 1
          }
        }
      }
    }
  } else if ((config.cardSeedCount ?? 0) > 0) {
    // Procedural setup: shuffle full deck, flip N cards using Wind + Row + Slide-East (treating every card as growth), then reshuffle.
    const setupDeck = shuffle(rng, templateDeck)
    let setupCol = 0
    const count = Math.min(config.cardSeedCount ?? 0, setupDeck.length)
    for (let i = 0; i < count; i++) {
      const c = setupDeck[i]!
      setupCol = (setupCol + c.wind) % cols
      placeTree((c.row - 1) % rows, setupCol)
    }
  } else if (config.initialDrops > 0) {
    let seeded = 0
    let guard = 0
    while (seeded < config.initialDrops && guard < 1000) {
      guard++
      const idx = randInt(rng, cols * rows)
      const cur = density[idx] ?? 0
      if (blocked[idx] || cur >= config.maxDensity) continue
      density[idx] = cur + 1
      seeded++
    }
  }

  let drawPile = shuffle(rng, templateDeck)
  let discardPile: WeatherCard[] = []
  const drawOne = (): WeatherCard => {
    if (drawPile.length === 0) {
      drawPile = shuffle(rng, discardPile)
      discardPile = []
    }
    return drawPile.pop()!
  }

  let weatherCol = 0
  const fires: FireEvent[] = []
  const calmStreaks: number[] = []
  let currentCalm = 0
  let fillSum = 0
  let forestDensitySum = 0
  let forestDensitySamples = 0
  let peakClusterSize = 0
  const snapshots: TurnSnapshot[] | undefined = recordSnapshots ? [] : undefined

  for (let round = 1; round <= config.rounds; round++) {
    const pileSize = config.cardsPerRound + config.discardUnseenPerRound
    const roundPile: WeatherCard[] = []
    for (let i = 0; i < pileSize; i++) roundPile.push(drawOne())
    const shuffledPile = shuffle(rng, roundPile)
    const activeCards = shuffledPile.slice(0, config.cardsPerRound)
    const unseenDiscards = shuffledPile.slice(config.cardsPerRound)
    discardPile.push(...unseenDiscards)

    const startCol = weatherCol
    const grownCells: number[] = []
    const strikeCells: number[] = []
    const roundFires: FireEvent[] = []
    const cardNotes: string[] = []

    for (const card of activeCards) {
      weatherCol = (weatherCol + card.wind) % cols
      const targetRow = (card.row - 1) % rows
      const idx = targetRow * cols + weatherCol
      cardNotes.push(`->${card.wind} ${card.kind === "sun" ? "S" : "L"}${card.row}`)

      if (card.kind === "sun") {
        if (!blocked[idx]) {
          const cur = density[idx] ?? 0
          if (cur < config.maxDensity) {
            density[idx] = cur + 1
            grownCells.push(idx)
          } else if (config.overflowMode === "slideEast") {
            // Slide East along the same row (wrapping around) to the first non-blocked square with < maxDensity
            for (let step = 1; step < cols; step++) {
              const nc = (weatherCol + step) % cols
              const nIdx = targetRow * cols + nc
              if (blocked[nIdx]) continue
              const nd = density[nIdx] ?? 0
              if (nd < config.maxDensity) {
                density[nIdx] = nd + 1
                grownCells.push(nIdx)
                break
              }
            }
          } else if (config.overflowMode === "compass4") {
            // Check 4 touching squares in E -> S -> N -> W order (preferring empty 0, then < maxDensity)
            const order: Array<[number, number]> = [
              [targetRow, weatherCol + 1],
              [targetRow + 1, weatherCol],
              [targetRow - 1, weatherCol],
              [targetRow, weatherCol - 1]
            ]
            let picked = -1
            for (const [nr, nc] of order) {
              if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
              const nIdx = nr * cols + nc
              if (!blocked[nIdx] && (density[nIdx] ?? 0) === 0) {
                picked = nIdx
                break
              }
            }
            if (picked < 0) {
              for (const [nr, nc] of order) {
                if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
                const nIdx = nr * cols + nc
                if (!blocked[nIdx] && (density[nIdx] ?? 0) < config.maxDensity) {
                  picked = nIdx
                  break
                }
              }
            }
            if (picked >= 0) {
              density[picked] = (density[picked] ?? 0) + 1
              grownCells.push(picked)
            }
          } else if (config.overflowMode === "bfs") {
            // Nearest empty (0) square via BFS, falling back to nearest non-full (< maxDensity)
            const visited = new Uint8Array(cols * rows)
            const queue: Array<{ r: number; c: number; dist: number }> = [{ r: targetRow, c: weatherCol, dist: 0 }]
            visited[idx] = 1
            let foundDist = Infinity
            const emptyAtDist: number[] = []
            const nonFullAtDist: number[] = []
            let nonFullDist = Infinity

            for (let head = 0; head < queue.length; head++) {
              const curNode = queue[head]!
              if (curNode.dist > foundDist && curNode.dist > nonFullDist) break
              const neighbors: Array<[number, number]> = [
                [curNode.r - 1, curNode.c],
                [curNode.r + 1, curNode.c],
                [curNode.r, curNode.c - 1],
                [curNode.r, curNode.c + 1]
              ]
              for (const [nr, nc] of neighbors) {
                if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
                const nIdx = nr * cols + nc
                if (visited[nIdx]) continue
                visited[nIdx] = 1
                const ndist = curNode.dist + 1
                if (!blocked[nIdx]) {
                  const nd = density[nIdx] ?? 0
                  if (nd === 0 && ndist <= foundDist) {
                    foundDist = ndist
                    emptyAtDist.push(nIdx)
                  }
                  if (nd < config.maxDensity && ndist <= nonFullDist) {
                    nonFullDist = ndist
                    nonFullAtDist.push(nIdx)
                  }
                }
                if (ndist < foundDist || ndist < nonFullDist) {
                  queue.push({ r: nr, c: nc, dist: ndist })
                }
              }
            }

            const pool = emptyAtDist.length > 0 ? emptyAtDist : nonFullAtDist
            if (pool.length > 0) {
              const pick = pool[randInt(rng, pool.length)]!
              density[pick] = (density[pick] ?? 0) + 1
              grownCells.push(pick)
            }
          }
        }
      } else {
        strikeCells.push(idx)
        if (!blocked[idx]) {
          const cellDensity = density[idx] ?? 0
          const pIgnite = ignitionProbability(cellDensity, config.ignition, config.maxDensity)
          if (pIgnite > 0 && rng() < pIgnite) {
            const burnedCells = floodBurn(cols, rows, density, blocked, targetRow, weatherCol, config.spreadThreshold)
            for (const bIdx of burnedCells) density[bIdx] = 0
            const { verticesHit, severityTotal } = countAffectedVertices(cols, rows, burnedCells)
            const { spanCols, spanRows } = measureBurnShape(cols, burnedCells)
            const event: FireEvent = {
              turn: round,
              strikeRow: targetRow,
              strikeCol: weatherCol,
              strikeDensity: cellDensity,
              burnedCells,
              verticesHit,
              vertexSeverityTotal: severityTotal,
              spanCols,
              spanRows
            }
            fires.push(event)
            roundFires.push(event)
          }
        }
      }

      discardPile.push(card)
    }

    if (roundFires.length > 0) {
      calmStreaks.push(currentCalm)
      currentCalm = 0
    } else {
      currentCalm++
    }

    let filled = 0
    let densitySum = 0
    for (let i = 0; i < cols * rows; i++) {
      const d = density[i] ?? 0
      if (!blocked[i] && d > 0) {
        filled++
        densitySum += d
      }
    }
    fillSum += filled / playableCells
    if (filled > 0) {
      forestDensitySum += densitySum / filled
      forestDensitySamples++
    }
    const cluster = largestCluster(cols, rows, density, blocked, config.spreadThreshold)
    if (cluster > peakClusterSize) peakClusterSize = cluster

    if (snapshots) {
      snapshots.push({
        turn: round,
        cols,
        rows,
        blocked,
        density: [...density],
        rimPos: startCol,
        nextRimPos: weatherCol,
        grownCells,
        cloudRow: -1,
        cloudCol: weatherCol,
        strikeCells,
        fires: roundFires,
        note: cardNotes.join(" | ")
      })
    }
  }

  calmStreaks.push(currentCalm)

  return {
    turns: config.rounds,
    playableCells,
    fires,
    calmStreaks,
    avgFillFraction: fillSum / config.rounds,
    avgDensityOnForest: forestDensitySamples > 0 ? forestDensitySum / forestDensitySamples : 0,
    peakClusterSize,
    avgStallPulls: 0,
    maxStallPulls: 0,
    snapshots
  }
}

export function runBatch(config: SimConfig, games: number, baseSeed = 1): BatchStats {
  return aggregateBatch(games, (seed) => simulateGame(config, seed), baseSeed)
}

export function runBagBatch(config: BagSimConfig, games: number, baseSeed = 1): BatchStats {
  return aggregateBatch(games, (seed) => simulateBagGame(config, seed), baseSeed)
}
