import { parseArgs } from "node:util"
import {
  type BagSimConfig,
  type BatchStats,
  buildTerrainLayout,
  type DeckSimConfig,
  DEFAULT_BAG_CONFIG,
  DEFAULT_CONFIG,
  DEFAULT_DECK_CONFIG,
  describeRimPos,
  type IgnitionModel,
  type RimStepMode,
  runBagBatch,
  runBatch,
  type SimConfig,
  simulateBagGame,
  simulateDeckGame,
  simulateGame,
  type TerrainPreset,
  type TurnSnapshot
} from "./engine.ts"
import { DEFAULT_FULL_CONFIG, type FullGameConfig, runFullBatch } from "./fullgame.ts"
import { DEFAULT_LAYER2_CONFIG, type Layer2Config, runLayer2Batch } from "./market.ts"
import { runMitigationStudy, runReinsuranceStudy } from "./mitigation.ts"

/**
 * Forest-fire percolation simulator & parameter sweep for Mutual.
 *
 * Examples:
 *   pnpm mutual:sim                              # Weather Bag sweep (rectangular boards & wind mixes)
 *   pnpm mutual:sim --mode bag-trace --seed 3    # turn-by-turn ASCII trace of Weather Bag mode
 *   pnpm mutual:sim --mode rim-sweep             # original 4-side rim + storm cloud sweep
 */

const rawArgs = process.argv.slice(2)
const cliArgs = rawArgs[0] === "--" ? rawArgs.slice(1) : rawArgs

const { values } = parseArgs({
  args: cliArgs,
  options: {
    mode: { type: "string", default: "bag-sweep" },
    games: { type: "string", default: "1000" },
    seed: { type: "string", default: "1" },
    cols: { type: "string", default: String(DEFAULT_BAG_CONFIG.cols) },
    rows: { type: "string", default: String(DEFAULT_BAG_CONFIG.rows) },
    pulls: { type: "string", default: String(DEFAULT_BAG_CONFIG.pulls) },
    turns: { type: "string", default: String(DEFAULT_CONFIG.turns) },
    initial: { type: "string", default: String(DEFAULT_BAG_CONFIG.initialDrops) },
    terrain: { type: "string", default: DEFAULT_BAG_CONFIG.terrain },
    maxDensity: { type: "string", default: String(DEFAULT_BAG_CONFIG.maxDensity) },
    growth: { type: "string", default: String(DEFAULT_CONFIG.growthDrops) },
    rimStep: { type: "string", default: DEFAULT_CONFIG.rimStep },
    rerollBlocked: { type: "boolean", default: DEFAULT_CONFIG.rerollBlocked },
    storm: { type: "string", default: DEFAULT_CONFIG.stormMode },
    footprint: { type: "string", default: DEFAULT_CONFIG.stormFootprint },
    strikes: { type: "string", default: String(DEFAULT_CONFIG.strikesPerTurn) },
    ignition: { type: "string", default: DEFAULT_BAG_CONFIG.ignition },
    spread: { type: "string", default: String(DEFAULT_BAG_CONFIG.spreadThreshold) }
  }
})

const games = Number(values.games)
const seed = Number(values.seed)

function pad(s: string, width: number, right = false): string {
  return right ? s.padStart(width) : s.padEnd(width)
}

function fmtPct(v: number): string {
  return `${v.toFixed(0)}%`
}

function fmtBuckets(b: [number, number, number, number, number]): string {
  const total = b.reduce((a, x) => a + x, 0)
  if (total === 0) return "no fires"
  const pct = (x: number) => `${Math.round((x / total) * 100)}%`.padStart(3)
  return `1-2:${pct(b[0])} 3-5:${pct(b[1])} 6-10:${pct(b[2])} 11-18:${pct(b[3])} 19+:${pct(b[4])}`
}

function printBagTable(title: string, rows: Array<{ label: string; stats: BatchStats }>) {
  console.log(`\n=== ${title} ===`)
  const header = [
    pad("Scenario", 32),
    pad("Fires", 6, true),
    pad("Mean", 5, true),
    pad("Big%", 5, true),
    pad("Wipe%", 6, true),
    pad("Stall", 6, true),
    pad("VStr%", 6, true),
    pad("H/W", 5, true),
    pad("Fill", 5, true),
    "  Fire Sizes"
  ].join(" ")
  console.log(header)
  console.log("-".repeat(header.length + 28))

  for (const { label, stats } of rows) {
    const line = [
      pad(label, 32),
      pad(stats.firesPerGame.toFixed(1), 6, true),
      pad(stats.meanBurn.toFixed(1), 5, true),
      pad(fmtPct(stats.pctBigFires), 5, true),
      pad(fmtPct(stats.pctWipeFires), 6, true),
      pad(stats.avgStallPulls.toFixed(1), 6, true),
      pad(fmtPct(stats.pctVerticalStripes), 6, true),
      pad(stats.meanAspectRatio.toFixed(2), 5, true),
      pad(fmtPct(stats.avgFillFraction * 100), 5, true),
      `  ${fmtBuckets(stats.sizeBuckets)}`
    ].join(" ")
    console.log(line)
  }
}

function renderSnapshot(snap: TurnSnapshot) {
  const burnedSet = new Set<number>()
  for (const f of snap.fires) {
    for (const c of f.burnedCells) burnedSet.add(c)
  }
  const grownSet = new Set(snap.grownCells)
  const strikeSet = new Set(snap.strikeCells)

  const fireNote = snap.fires.length > 0
    ? `  🔥 FIRE! burned=${
      snap.fires.map((f) => `${f.burnedCells.length} tiles (${f.spanCols}w×${f.spanRows}h)`).join(", ")
    }`
    : ""

  if (snap.note) {
    console.log(
      `\nPull ${String(snap.turn).padStart(2)} | Col ${snap.rimPos + 1} -> ${
        snap.nextRimPos + 1
      } | ${snap.note}${fireNote}`
    )
  } else {
    console.log(
      `\nTurn ${String(snap.turn).padStart(2)} | Sun: ${describeRimPos(snap.cols, snap.rimPos)} -> ${
        describeRimPos(snap.cols, snap.nextRimPos)
      } | Cloud: (${snap.cloudRow + 1},${snap.cloudCol + 1})${fireNote}`
    )
  }

  // Top weather marker indicator for bag mode
  if (snap.note) {
    const pointer = Array.from({ length: snap.cols }, (_, c) => (c === snap.nextRimPos ? " v " : "   ")).join(" ")
    console.log(`  ${pointer}`)
  }

  for (let r = 0; r < snap.rows; r++) {
    const rowChars: string[] = []
    for (let c = 0; c < snap.cols; c++) {
      const idx = r * snap.cols + c
      if (snap.blocked[idx]) {
        rowChars.push(" ~ ")
      } else if (burnedSet.has(idx)) {
        rowChars.push(" * ")
      } else {
        const d = snap.density[idx] ?? 0
        const glyph = d === 0 ? "." : String(d)
        const left = strikeSet.has(idx) ? "!" : grownSet.has(idx) ? "+" : " "
        const right = r === snap.cloudRow && c === snap.cloudCol ? "c" : " "
        rowChars.push(`${left}${glyph}${right}`)
      }
    }
    console.log(`  ${rowChars.join(" ")}`)
  }
}

const bagBase: BagSimConfig = {
  ...DEFAULT_BAG_CONFIG,
  cols: Number(values.cols),
  rows: Number(values.rows),
  pulls: Number(values.pulls),
  initialDrops: Number(values.initial),
  terrain: values.terrain as TerrainPreset,
  maxDensity: Number(values.maxDensity),
  ignition: values.ignition as IgnitionModel,
  spreadThreshold: Number(values.spread)
}

if (values.mode === "ramp") {
  // Compare 7-round Ramping Actions [1,2,2,3,3,4,4] (19 actions/player) with:
  //   - Flat 6 weather/rd (42 total)
  //   - Flat 8 weather/rd (56 total)
  //   - Seasonal Ramp weather [4,6,6,8,8,9,9] (50 total) and [4,6,8,8,10,10,10] (56 total)
  //   - Baseline 10 flat rounds (20 actions/player, 60 weather)
  const actRamp = [1, 2, 2, 3, 3, 4, 4]
  const scenarios: Array<{ label: string; cfg: FullGameConfig }> = [
    {
      label: "Ref: 10 flat rds (2a, 6w = 60w)",
      cfg: { ...DEFAULT_FULL_CONFIG, rounds: 10, weatherCardsPerRound: 6 }
    },
    {
      label: "7r ramp + FLAT 6w (42w total)",
      cfg: { ...DEFAULT_FULL_CONFIG, rounds: 7, actionsSchedule: actRamp, weatherCardsPerRound: 6 }
    },
    {
      label: "7r ramp + FLAT 8w (56w total)",
      cfg: { ...DEFAULT_FULL_CONFIG, rounds: 7, actionsSchedule: actRamp, weatherCardsPerRound: 8 }
    },
    {
      label: "7r ramp + RAMP [4,6,6,8,8,9,9] (50w)",
      cfg: { ...DEFAULT_FULL_CONFIG, rounds: 7, actionsSchedule: actRamp, weatherSchedule: [4, 6, 6, 8, 8, 9, 9] }
    },
    {
      label: "7r ramp + RAMP [4,6,8,8,10,10,10] (56w)",
      cfg: { ...DEFAULT_FULL_CONFIG, rounds: 7, actionsSchedule: actRamp, weatherSchedule: [4, 6, 8, 8, 10, 10, 10] }
    },
    {
      label: "7r ramp + RAMP 50w + 3x Book Value",
      cfg: {
        ...DEFAULT_FULL_CONFIG,
        rounds: 7,
        actionsSchedule: actRamp,
        weatherSchedule: [4, 6, 6, 8, 8, 9, 9],
        bookMultiple: 3
      }
    }
  ]

  console.log(`\n=== 7-Round Ramping Action Arc [1,2,2,3,3,4,4] vs 10 Flat Rounds (4p, ${games} games/row) ===`)
  console.log("Scenario                                 Fires  50%F  BustEnd  EndRd  Win(C/B/A)  Cott/P  WinSc  2ndSc")
  console.log("-".repeat(106))

  for (const { label, cfg } of scenarios) {
    const s = runFullBatch(cfg, games, seed)
    const cau = s.winRateByBot[0] ?? 0
    const bal = ((s.winRateByBot[1] ?? 0) + (s.winRateByBot[2] ?? 0)) / 2
    const agg = s.winRateByBot[3] ?? 0
    console.log(
      [
        pad(label, 40),
        pad(s.avgFires.toFixed(2), 6, true),
        pad(fmtPct(s.pctGamesWith50Fire), 5, true),
        pad(fmtPct(s.pctBankruptcyEnd), 8, true),
        pad(s.avgEndRound.toFixed(1), 6, true),
        pad(`${cau.toFixed(0)}/${bal.toFixed(0)}/${agg.toFixed(0)}`, 11, true),
        pad(s.avgFinalCottages.toFixed(1), 7, true),
        pad(`$${s.avgWinnerScore.toFixed(0)}`, 6, true),
        pad(`$${s.avgRunnerUpScore.toFixed(0)}`, 6, true)
      ].join(" ")
    )
  }
} else if (values.mode === "scaling") {
  // Compare Hand of 4 -> Play 2 -> Toss 2 (discard 1 unseen -> flip 2P - 1 weather cards, zero blind Nature cards!)
  // across 3, 4, 5, 6 players under three round-count philosophies:
  //   A) Strict 3 Deck Passes (12 / 9 / 7 / 6 rounds)
  //   B) Brass-style gentle curve (10 / 9 / 8 / 7 rounds)
  //   C) Fixed 9 rounds for everyone (zero lookup table!)
  const aversionsByCount: Record<number, number[]> = {
    3: [1.35, 1.0, 0.7],
    4: [1.35, 1.0, 1.0, 0.7],
    5: [1.35, 1.1, 1.0, 0.85, 0.7],
    6: [1.35, 1.15, 1.0, 1.0, 0.85, 0.7]
  }

  const runTable = (title: string, roundsByP: Record<number, number>) => {
    console.log(`\n=== ${title} (Hand 4 -> Play 2 -> Toss 2, flip 2P-1 | ${games} games/row) ===`)
    console.log("Players  Rds  W/Rd  TotalW  Fires  50%F  BustEnd  EndRd  Cott/P  WinSc  2ndSc  Wld%")
    console.log("-".repeat(88))

    for (const p of [3, 4, 5, 6]) {
      const rds = roundsByP[p]!
      const wPerRd = 2 * p - 1
      const cfg: FullGameConfig = {
        ...DEFAULT_FULL_CONFIG,
        players: p,
        rounds: rds,
        handSize: 4,
        actionsPerRound: 2,
        weatherCardsPerRound: wPerRd,
        rowSize: p + 2,
        botRiskAversions: aversionsByCount[p]!
      }
      const s = runFullBatch(cfg, games, seed)
      const totalActs = s.actions.newPolicy +
        s.actions.undercut +
        s.actions.thin +
        s.actions.firefighter +
        s.actions.reinsure +
        s.actions.marketing +
        s.actions.custService +
        s.actions.backOffice +
        s.actions.wildFallback
      const wldPct = totalActs > 0 ? (s.actions.wildFallback / totalActs) * 100 : 0

      console.log(
        [
          pad(`${p}p`, 7),
          pad(String(rds), 4, true),
          pad(String(wPerRd), 5, true),
          pad(String(rds * wPerRd), 7, true),
          pad(s.avgFires.toFixed(2), 6, true),
          pad(fmtPct(s.pctGamesWith50Fire), 5, true),
          pad(fmtPct(s.pctBankruptcyEnd), 8, true),
          pad(s.avgEndRound.toFixed(1), 6, true),
          pad(s.avgFinalCottages.toFixed(1), 7, true),
          pad(`$${s.avgWinnerScore.toFixed(0)}`, 6, true),
          pad(`$${s.avgRunnerUpScore.toFixed(0)}`, 6, true),
          pad(fmtPct(wldPct), 5, true)
        ].join(" ")
      )
    }
  }

  runTable("A. Strict 3 Deck Passes (12 / 9 / 7 / 6 rounds)", { 3: 12, 4: 9, 5: 7, 6: 6 })
  runTable("B. Brass-Style Gentle Curve (10 / 9 / 8 / 7 rounds)", { 3: 10, 4: 9, 5: 8, 6: 7 })
  runTable("C. Fixed 9 Rounds for Everyone", { 3: 9, 4: 9, 5: 9, 6: 9 })
} else if (values.mode === "full") {
  // Full v0.3 Simulation: 3-card private hands, 1-cube thinning ($1), escalating Firefighters ($3 + $2/on map),
  // Reinsurance Track ($3..$8), and Operations (Marketing / Back-Office / Customer Service).
  const scenarios: Array<{ label: string; cfg: FullGameConfig }> = [
    {
      label: "1. 20/12/8/8  | 4/8/14/20 | $15",
      cfg: { ...DEFAULT_FULL_CONFIG, bucketCounts: [20, 12, 8, 8], damageCurve: [4, 8, 14, 20], startCash: 15 }
    },
    {
      label: "2. 18/12/9/9  | 4/8/14/20 | $15",
      cfg: { ...DEFAULT_FULL_CONFIG, bucketCounts: [18, 12, 9, 9], damageCurve: [4, 8, 14, 20], startCash: 15 }
    },
    {
      label: "3. 12/12/12/12| 4/8/14/20 | $15",
      cfg: { ...DEFAULT_FULL_CONFIG, bucketCounts: [12, 12, 12, 12], damageCurve: [4, 8, 14, 20], startCash: 15 }
    },
    {
      label: "4. 20/12/8/8  | 6/10/16/24| $15",
      cfg: { ...DEFAULT_FULL_CONFIG, bucketCounts: [20, 12, 8, 8], damageCurve: [6, 10, 16, 24], startCash: 15 }
    },
    {
      label: "5. 20/12/8/8  | 4/8/14/20 | $12",
      cfg: { ...DEFAULT_FULL_CONFIG, bucketCounts: [20, 12, 8, 8], damageCurve: [4, 8, 14, 20], startCash: 12 }
    }
  ]

  console.log(
    `\n=== Full v0.3 Simulation: Operations + Escalating Firefighters ($3+$2/map) + 1-Cube Thinning (${games} games/row) ===`
  )
  console.log(
    "Scenario                           Bust  EndRd  50%F  Win(C/B/A)  WinSc  2ndSc  New / Cut / Thn / FF / Rei / Mkt / CS / BO / Wld"
  )
  console.log("-".repeat(134))

  for (const { label, cfg } of scenarios) {
    const s = runFullBatch(cfg, games, seed)
    const cau = s.winRateByBot[0] ?? 0
    const bal = ((s.winRateByBot[1] ?? 0) + (s.winRateByBot[2] ?? 0)) / 2
    const agg = s.winRateByBot[3] ?? 0
    const a = s.actions
    const actStr = [
      a.newPolicy,
      a.undercut,
      a.thin,
      a.firefighter,
      a.reinsure,
      a.marketing,
      a.custService,
      a.backOffice,
      a.wildFallback
    ]
      .map((x) => x.toFixed(1).padStart(4))
      .join("/")

    console.log(
      [
        pad(label, 34),
        pad(fmtPct(s.pctBankruptcyEnd), 5, true),
        pad(s.avgEndRound.toFixed(1), 6, true),
        pad(fmtPct(s.pctGamesWith50Fire), 5, true),
        pad(`${cau.toFixed(0)}/${bal.toFixed(0)}/${agg.toFixed(0)}`, 11, true),
        pad(`$${s.avgWinnerScore.toFixed(0)}`, 6, true),
        pad(`$${s.avgRunnerUpScore.toFixed(0)}`, 6, true),
        ` ${actStr}`
      ].join(" ")
    )
  }
} else if (values.mode === "reinsure") {
  const simGames = Math.max(games, 2000)
  for (
    const curve of [
      { name: "3 / 6 / 10 / 15", dmg: [3, 6, 10, 15] as [number, number, number, number] },
      { name: "4 / 8 / 14 / 20", dmg: [4, 8, 14, 20] as [number, number, number, number] }
    ]
  ) {
    for (const warmup of [3, 6]) {
      const roundsLeft = 10 - warmup
      console.log(
        `\n=== Reinsurance Study (${curve.name} | Placed with ${roundsLeft} Rounds Left | ${simGames} paired games) ===`
      )
      console.log("Variant                             ClaimsSaved  BookDelta  IncLost  NET VALUE  Trig%")
      console.log("-".repeat(88))
      const rows = runReinsuranceStudy(simGames, seed, warmup, curve.dmg)
      for (const r of rows) {
        console.log(
          [
            pad(r.label, 35),
            pad(`$${r.claimsSaved.toFixed(2)}`, 11, true),
            pad(`$${r.bookDelta.toFixed(2)}`, 10, true),
            pad(`$${r.incomeLost.toFixed(2)}`, 8, true),
            pad(`$${r.netValue.toFixed(2)}`, 10, true),
            pad(fmtPct(r.pctTriggered), 6, true)
          ].join(" ")
        )
      }
    }
  }

  // Also check how a $2 minimum rate floor (no undercutting below $2, risk track 6-4-3-2-2-2-2) affects Layer 2!
  console.log(`\n=== Layer 2 Check With $2 Minimum Rate Floor (track 6-4-3-2-2-2-2, 2x book, $15 start cash) ===`)
  console.log("Damage Curve      Floor  BustEnd  EndRd  Win%(Cau/Bal/Agg)  Undercuts  WinScore  2ndScore")
  console.log("-".repeat(92))
  const checks: Array<{ label: string; dmg: [number, number, number, number]; minRate: number; track: number[] }> = [
    { label: "3 / 6 / 10 / 15", dmg: [3, 6, 10, 15], minRate: 1, track: [6, 4, 3, 2, 2, 2, 1] },
    { label: "3 / 6 / 10 / 15", dmg: [3, 6, 10, 15], minRate: 2, track: [6, 4, 3, 2, 2, 2, 2] },
    { label: "4 / 8 / 14 / 20", dmg: [4, 8, 14, 20], minRate: 2, track: [6, 4, 3, 2, 2, 2, 2] },
    { label: "4 / 8 / 14 / 20", dmg: [4, 8, 14, 20], minRate: 2, track: [6, 5, 4, 3, 2, 2, 2] }
  ]
  for (const ch of checks) {
    const s = runLayer2Batch(
      {
        ...DEFAULT_LAYER2_CONFIG,
        damageCurve: ch.dmg,
        startCash: 15,
        riskTrack: ch.track,
        minRateChip: ch.minRate,
        bookMultiple: 2
      },
      games,
      seed
    )
    const cau = s.winRateByBot[0] ?? 0
    const bal = ((s.winRateByBot[1] ?? 0) + (s.winRateByBot[2] ?? 0)) / 2
    const agg = s.winRateByBot[3] ?? 0
    console.log(
      [
        pad(ch.label, 17),
        pad(`$${ch.minRate}`, 5, true),
        pad(fmtPct(s.pctBankruptcyEnd), 8, true),
        pad(s.avgEndRound.toFixed(1), 6, true),
        pad(`${cau.toFixed(0)}/${bal.toFixed(0)}/${agg.toFixed(0)}`, 18, true),
        pad(s.avgUndercuts.toFixed(1), 10, true),
        pad(`$${s.avgWinnerScore.toFixed(0)}`, 9, true),
        pad(`$${s.avgRunnerUpScore.toFixed(0)}`, 9, true)
      ].join(" ")
    )
  }
} else if (values.mode === "mitigation") {
  // Controlled paired-seed study: exact expected dollar value of 1 mitigation tool placed at Round 4 (7 rounds left)
  // vs Round 7 (4 rounds left), on our locked 9x6 (3 Lakes, 5 Location Cards, 3/6/10/15, 2x book value) world.
  const simGames = Math.max(games, 2000)
  for (const warmup of [3, 6]) {
    const roundsLeft = 10 - warmup
    console.log(
      `\n=== Layer 3 Mitigation Value Study: Placed with ${roundsLeft} Rounds Left (5-cottage portfolio, ${simGames} paired games) ===`
    )
    console.log("Tool                            ClaimsSaved  BookSaved  IncLost  NET VALUE  Helped%  SavedTotalLoss%")
    console.log("-".repeat(102))
    const results = runMitigationStudy(simGames, seed, warmup)
    for (const r of results) {
      console.log(
        [
          pad(r.label, 31),
          pad(`$${r.avgClaimsSaved.toFixed(2)}`, 11, true),
          pad(`$${r.avgBookSaved.toFixed(2)}`, 10, true),
          pad(`$${r.avgIncomeLost.toFixed(2)}`, 8, true),
          pad(`$${r.netValue.toFixed(2)}`, 10, true),
          pad(fmtPct(r.pctGamesTriggered), 8, true),
          pad(fmtPct(r.pctSavedTotalLoss), 16, true)
        ].join(" ")
      )
    }
  }
} else if (values.mode === "valuation") {
  // Compare endgame Book-of-Business valuation multiples (0x, 1x, 2x, 3x active per-round premiums)
  // on our locked Layer 2 baseline: 3 / 6 / 10 / 15 damage, $15 starting cash.
  const multiples = [0, 1, 2, 3]
  console.log(`\n=== Endgame Portfolio Valuation Study (3/6/10/15, $15 start cash, ${games} games/row) ===`)
  console.log(
    "Book Mult  BustEnd  Win%(Cau/Bal/Agg)  WinScore  2ndScore  LowSolvent  AvgBook  Undercuts  LatePass(R9-10)"
  )
  console.log("-".repeat(108))

  for (const mult of multiples) {
    const cfg: Layer2Config = {
      ...DEFAULT_LAYER2_CONFIG,
      damageCurve: [3, 6, 10, 15],
      startCash: 15,
      bookMultiple: mult
    }
    const s = runLayer2Batch(cfg, games, seed)
    const cauWin = s.winRateByBot[0] ?? 0
    const balWin = ((s.winRateByBot[1] ?? 0) + (s.winRateByBot[2] ?? 0)) / 2
    const aggWin = s.winRateByBot[3] ?? 0

    console.log(
      [
        pad(`${mult}x book`, 9),
        pad(fmtPct(s.pctBankruptcyEnd), 8, true),
        pad(`${cauWin.toFixed(0)}/${balWin.toFixed(0)}/${aggWin.toFixed(0)}`, 18, true),
        pad(`$${s.avgWinnerScore.toFixed(0)}`, 9, true),
        pad(`$${s.avgRunnerUpScore.toFixed(0)}`, 9, true),
        pad(`$${s.avgLoserScore.toFixed(0)}`, 11, true),
        pad(`$${s.avgBookValue.toFixed(0)}`, 8, true),
        pad(s.avgUndercuts.toFixed(1), 10, true),
        pad(s.avgLatePasses.toFixed(1), 15, true)
      ].join(" ")
    )
  }
} else if (values.mode === "layer2") {
  // Layer 2 Pricing Sweep: Frozen Layer 1 (9x6, 3 Lakes, 5 Location Cards, Option B 48-card deck, Slide-East)
  // 4 value-function bots: [Cautious 1.35, Balanced 1.0, Balanced 1.0, Aggressive 0.7] with dynamic catch-up aggression.
  const curves: Array<{ label: string; dmg: [number, number, number, number] }> = [
    { label: "3 / 6 / 10 / 15", dmg: [3, 6, 10, 15] },
    { label: "4 / 8 / 14 / 22", dmg: [4, 8, 14, 22] },
    { label: "6 / 8 / 12 / 20", dmg: [6, 8, 12, 20] },
    { label: "8 / 12 / 18 / 28", dmg: [8, 12, 18, 28] },
    { label: "10 / 15 / 20 / 30", dmg: [10, 15, 20, 30] }
  ]

  const cashes = [15, 20, 25]
  const simGames = games

  console.log(
    `\n=== Layer 2 Pricing & Bankruptcy Sweep (${simGames} games/row | Bots: Cautious / Bal / Bal / Aggr) ===`
  )
  console.log(
    "Damage Curve      Cash  BustEnd  EndRd  Win%(Cau/Bal/Agg)   Bust%(C/A)  Undercuts  Passes  Cott/P  Risk(1/2/3+)"
  )
  console.log("-".repeat(112))

  for (const { label, dmg } of curves) {
    for (const startCash of cashes) {
      const cfg: Layer2Config = {
        ...DEFAULT_LAYER2_CONFIG,
        damageCurve: dmg,
        startCash
      }
      const s = runLayer2Batch(cfg, simGames, seed)
      const cauWin = s.winRateByBot[0] ?? 0
      const balWin = ((s.winRateByBot[1] ?? 0) + (s.winRateByBot[2] ?? 0)) / 2
      const aggWin = s.winRateByBot[3] ?? 0
      const cauBust = s.bustRateByBot[0] ?? 0
      const aggBust = s.bustRateByBot[3] ?? 0

      console.log(
        [
          pad(label, 17),
          pad(`$${startCash}`, 5, true),
          pad(fmtPct(s.pctBankruptcyEnd), 8, true),
          pad(s.avgEndRound.toFixed(1), 6, true),
          pad(`${cauWin.toFixed(0)}/${balWin.toFixed(0)}/${aggWin.toFixed(0)}`, 18, true),
          pad(`${cauBust.toFixed(0)}/${aggBust.toFixed(0)}`, 11, true),
          pad(s.avgUndercuts.toFixed(1), 10, true),
          pad(s.avgPasses.toFixed(1), 7, true),
          pad(s.avgFinalCottages.toFixed(1), 7, true),
          pad(
            `${s.pctRoundsComplacent.toFixed(0)}/${s.pctRoundsNormal.toFixed(0)}/${s.pctRoundsPanic.toFixed(0)}`,
            13,
            true
          )
        ].join(" ")
      )
    }
  }
} else if (values.mode === "setup") {
  // Compare card-driven procedural setup (flipping 12, 15, 18, 21 cards from the 48-card deck)
  // vs Mountain-only setup on 9x6 (1 Mountain + 2 Lakes)
  const windOptB = [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 2, 2, 2, 3, 4, 5]
  const base: DeckSimConfig = {
    ...DEFAULT_DECK_CONFIG,
    cols: 9,
    rows: 6,
    rounds: 10,
    cardsPerRound: 6,
    discardUnseenPerRound: 1,
    terrain: "oneMtnTwoLakes",
    initialDrops: 0,
    maxDensity: 2,
    overflowMode: "slideEast",
    sunCopiesPerRow: 6,
    lightningCopiesPerRow: 2,
    windPool: windOptB,
    ignition: "threshold2",
    spreadThreshold: 1
  }

  const scenarios: Array<{ label: string; cfg: DeckSimConfig }> = [
    { label: "18 weather cards (ref)", cfg: { ...base, cardSeedCount: 18 } },
    { label: "3 location cards (~12 trees)", cfg: { ...base, locationSeedCount: 3 } },
    { label: "4 location cards (~16 trees)", cfg: { ...base, locationSeedCount: 4 } },
    { label: "5 location cards (~20 trees)", cfg: { ...base, locationSeedCount: 5 } },
    { label: "6 location cards (~24 trees)", cfg: { ...base, locationSeedCount: 6 } }
  ]

  const simGames = Math.max(games, 2000)
  const layout = buildTerrainLayout(base.cols, base.rows, base.terrain)
  const mtnSet = new Set(layout.mountains)
  const lakeSet = new Set(layout.lakes)
  const vCols = base.cols - 1
  const vRows = base.rows - 1
  const vCount = vCols * vRows
  const vType: Array<"mtn" | "lake" | "forest"> = []
  for (let vr = 0; vr < vRows; vr++) {
    for (let vc = 0; vc < vCols; vc++) {
      const cells = [
        vr * base.cols + vc,
        vr * base.cols + vc + 1,
        (vr + 1) * base.cols + vc,
        (vr + 1) * base.cols + vc + 1
      ]
      if (cells.some((id) => mtnSet.has(id))) vType.push("mtn")
      else if (cells.some((id) => lakeSet.has(id))) vType.push("lake")
      else vType.push("forest")
    }
  }

  console.log(`\n=== Card-Driven Procedural Setup on 9x6 (1 Mtn + 2 Lakes, ${simGames} games x 10 rounds) ===`)
  console.log("Scenario                     Fires  0-Fire  Mean  Has25%  Has50%  LakeHits  ForestHits  MtnHits")
  console.log("-".repeat(96))

  for (const { label, cfg } of scenarios) {
    let totalFires = 0
    let zeroFires = 0
    let burnSum = 0
    let hit25 = 0
    let hit50 = 0
    const hitsByCat = { lake: 0, forest: 0, mtn: 0 }
    const countByCat = {
      lake: vType.filter((t) => t === "lake").length,
      forest: vType.filter((t) => t === "forest").length,
      mtn: vType.filter((t) => t === "mtn").length
    }

    for (let g = 0; g < simGames; g++) {
      const res = simulateDeckGame(cfg, seed * 100_003 + g * 7919)
      if (res.fires.length === 0) zeroFires++
      totalFires += res.fires.length
      const t25 = Math.ceil(res.playableCells * 0.25)
      const t50 = Math.ceil(res.playableCells * 0.5)
      let g25 = false
      let g50 = false
      for (const f of res.fires) {
        const n = f.burnedCells.length
        burnSum += n
        if (n >= t25) g25 = true
        if (n >= t50) g50 = true
        const vHit = new Uint8Array(vCount)
        for (const idx of f.burnedCells) {
          const r = Math.floor(idx / cfg.cols)
          const c = idx % cfg.cols
          for (const vr of [r - 1, r]) {
            for (const vc of [c - 1, c]) {
              if (vr >= 0 && vr < vRows && vc >= 0 && vc < vCols) vHit[vr * vCols + vc] = 1
            }
          }
        }
        for (let vi = 0; vi < vCount; vi++) {
          if (vHit[vi]) hitsByCat[vType[vi]!]++
        }
      }
      if (g25) hit25++
      if (g50) hit50++
    }

    console.log(
      [
        pad(label, 27),
        pad((totalFires / simGames).toFixed(2), 6, true),
        pad(fmtPct((zeroFires / simGames) * 100), 7, true),
        pad((burnSum / Math.max(1, totalFires)).toFixed(1), 5, true),
        pad(fmtPct((hit25 / simGames) * 100), 7, true),
        pad(fmtPct((hit50 / simGames) * 100), 7, true),
        pad((hitsByCat.lake / (simGames * countByCat.lake)).toFixed(2), 9, true),
        pad((hitsByCat.forest / (simGames * countByCat.forest)).toFixed(2), 11, true),
        pad((hitsByCat.mtn / (simGames * countByCat.mtn)).toFixed(2), 8, true)
      ].join(" ")
    )
  }
} else if (values.mode === "pricing") {
  // Actuarial pricing study on 9x6 (1 Mountain + 2 Lakes, lake-safe setup: 4 cardinal 2-tree spots on mountain + 10 random trees)
  // Tests 6/8/12/20 alongside other escalating curves, comparing 3:1 vs 2:1 Sun-to-Lightning.
  const windOptB = [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 2, 2, 2, 3, 4, 5]
  const configs: Array<{ title: string; cfg: DeckSimConfig }> = [
    {
      title: "3:1 Sun:Light (36S/12L) | Mtn-4 + 10 random trees",
      cfg: {
        ...DEFAULT_DECK_CONFIG,
        cols: 9,
        rows: 6,
        rounds: 10,
        cardsPerRound: 6,
        discardUnseenPerRound: 1,
        terrain: "oneMtnTwoLakes",
        useRingSeed: true,
        initialDrops: 10,
        maxDensity: 2,
        overflowMode: "slideEast",
        sunCopiesPerRow: 6,
        lightningCopiesPerRow: 2,
        windPool: windOptB,
        ignition: "threshold2",
        spreadThreshold: 1
      }
    },
    {
      title: "2:1 Sun:Light (36S/18L) | Mtn-4 + 10 random trees",
      cfg: {
        ...DEFAULT_DECK_CONFIG,
        cols: 9,
        rows: 6,
        rounds: 10,
        cardsPerRound: 6,
        discardUnseenPerRound: 1,
        terrain: "oneMtnTwoLakes",
        useRingSeed: true,
        initialDrops: 10,
        maxDensity: 2,
        overflowMode: "slideEast",
        sunCopiesPerRow: 6,
        lightningCopiesPerRow: 3,
        windPool: windOptB,
        ignition: "threshold2",
        spreadThreshold: 1
      }
    }
  ]

  const curves: Array<{ name: string; dmg: [number, number, number, number] }> = [
    { name: "3 / 6 / 10 / 15", dmg: [3, 6, 10, 15] },
    { name: "4 / 8 / 14 / 22", dmg: [4, 8, 14, 22] },
    { name: "6 / 8 / 12 / 20", dmg: [6, 8, 12, 20] },
    { name: "6 / 10 / 16 / 24", dmg: [6, 10, 16, 24] }
  ]

  const simGames = Math.max(games, 2000)

  for (const { title, cfg } of configs) {
    const vCols = cfg.cols - 1
    const vRows = cfg.rows - 1
    const vCount = vCols * vRows
    const layout = buildTerrainLayout(cfg.cols, cfg.rows, cfg.terrain)
    const mtnSet = new Set(layout.mountains)
    const lakeSet = new Set(layout.lakes)

    const vType: Array<"mtn" | "lake" | "forest"> = []
    for (let vr = 0; vr < vRows; vr++) {
      for (let vc = 0; vc < vCols; vc++) {
        const cells = [
          vr * cfg.cols + vc,
          vr * cfg.cols + vc + 1,
          (vr + 1) * cfg.cols + vc,
          (vr + 1) * cfg.cols + vc + 1
        ]
        if (cells.some((id) => mtnSet.has(id))) vType.push("mtn")
        else if (cells.some((id) => lakeSet.has(id))) vType.push("lake")
        else vType.push("forest")
      }
    }

    const hitsByVertex: Array<[number, number, number, number]> = Array.from({ length: vCount }, () => [0, 0, 0, 0])
    let totalFires = 0
    let zeroFireGames = 0
    let gamesWith25 = 0
    let gamesWith50 = 0
    let burnSum = 0

    // Track worst single-round claim hit for a random 4-cottage portfolio under 6/8/12/20
    let bustAt15 = 0
    let bustAt20 = 0
    let bustAt25 = 0
    let portfolioNetAt2 = 0
    let portfolioNetAt3 = 0
    const dmg68: [number, number, number, number] = [6, 8, 12, 20]

    for (let g = 0; g < simGames; g++) {
      const res = simulateDeckGame(cfg, seed * 100_003 + g * 7919)
      if (res.fires.length === 0) zeroFireGames++
      totalFires += res.fires.length
      const t25 = Math.ceil(res.playableCells * 0.25)
      const t50 = Math.ceil(res.playableCells * 0.5)
      let hit25 = false
      let hit50 = false

      // Sample a fixed spread of 4 cottages (1 lake, 2 forest, 1 mountain) held from Round 1
      const samplePortfolio = [0, 11, 21, 12] // (0,0)=lake, (1,3)=mtn, (2,5)=forest, (1,4)=mtn/forest
      let cash15 = 15
      let cash20 = 20
      let cash25 = 25
      let active = new Set(samplePortfolio)
      let busted15 = false
      let busted20 = false
      let busted25 = false

      // Group fires by round for cash-flow check
      const firesByRound = new Map<number, typeof res.fires>()
      for (const f of res.fires) {
        const n = f.burnedCells.length
        burnSum += n
        if (n >= t25) hit25 = true
        if (n >= t50) hit50 = true
        const list = firesByRound.get(f.turn) ?? []
        list.push(f)
        firesByRound.set(f.turn, list)

        const vCounts = new Uint8Array(vCount)
        for (const idx of f.burnedCells) {
          const r = Math.floor(idx / cfg.cols)
          const c = idx % cfg.cols
          for (const vr of [r - 1, r]) {
            for (const vc of [c - 1, c]) {
              if (vr >= 0 && vr < vRows && vc >= 0 && vc < vCols) {
                const vIdx = vr * vCols + vc
                vCounts[vIdx] = (vCounts[vIdx] ?? 0) + 1
              }
            }
          }
        }
        for (let vi = 0; vi < vCount; vi++) {
          const k = vCounts[vi] ?? 0
          if (k >= 1 && k <= 4) hitsByVertex[vi]![k - 1]!++
        }
      }

      // Simulate simple 4-cottage passive insurer at $2/rd (for bust check) and $3/rd
      let net2 = 0
      let net3 = 0
      for (let r = 1; r <= cfg.rounds; r++) {
        // Income before weather
        const inc2 = active.size * 2
        const inc3 = active.size * 3
        cash15 += inc2
        cash20 += inc2
        cash25 += inc2
        net2 += inc2
        net3 += inc3

        for (const f of firesByRound.get(r) ?? []) {
          const vCounts = new Uint8Array(vCount)
          for (const idx of f.burnedCells) {
            const rr = Math.floor(idx / cfg.cols)
            const cc = idx % cfg.cols
            for (const vr of [rr - 1, rr]) {
              for (const vc of [cc - 1, cc]) {
                if (vr >= 0 && vr < vRows && vc >= 0 && vc < vCols) {
                  const vIdx = vr * vCols + vc
                  vCounts[vIdx] = (vCounts[vIdx] ?? 0) + 1
                }
              }
            }
          }
          for (const vi of [...active]) {
            const k = vCounts[vi] ?? 0
            if (k >= 1 && k <= 4) {
              const claim = dmg68[k - 1]!
              cash15 -= claim
              cash20 -= claim
              cash25 -= claim
              net2 -= claim
              net3 -= claim
              if (k === 4) active.delete(vi)
            }
          }
        }
        if (cash15 < 0) busted15 = true
        if (cash20 < 0) busted20 = true
        if (cash25 < 0) busted25 = true
      }

      if (busted15) bustAt15++
      if (busted20) bustAt20++
      if (busted25) bustAt25++
      portfolioNetAt2 += net2
      portfolioNetAt3 += net3

      if (hit25) gamesWith25++
      if (hit50) gamesWith50++
    }

    console.log(`\n=== ${title} (${simGames} games x ${cfg.rounds} rounds) ===`)
    console.log(
      `Fire summary: ${(totalFires / simGames).toFixed(2)} fires/game | 0-fire=${
        fmtPct((zeroFireGames / simGames) * 100)
      } | meanBurn=${(burnSum / Math.max(1, totalFires)).toFixed(1)} | Has25%=${
        fmtPct((gamesWith25 / simGames) * 100)
      } | Has50%=${fmtPct((gamesWith50 / simGames) * 100)}`
    )

    const cats: Array<"lake" | "forest" | "mtn"> = ["lake", "forest", "mtn"]
    console.log("  Hits/game:  Type     1-side  2-side  3-side  4-side  AnyHit")
    for (const cat of cats) {
      const idxs = vType.map((t, i) => (t === cat ? i : -1)).filter((i) => i >= 0)
      const totals = [0, 0, 0, 0]
      for (const vi of idxs) {
        for (let k = 0; k < 4; k++) totals[k]! += hitsByVertex[vi]![k]!
      }
      const denom = simGames * idxs.length
      const rates = totals.map((t) => t / denom)
      const anyHit = rates.reduce((a, b) => a + b, 0)
      console.log(
        `              ${pad(cat, 7)}  ${pad(rates[0]!.toFixed(2), 6, true)}  ${pad(rates[1]!.toFixed(2), 6, true)}  ${
          pad(rates[2]!.toFixed(2), 6, true)
        }  ${pad(rates[3]!.toFixed(2), 6, true)}  ${pad(anyHit.toFixed(2), 6, true)}`
      )
    }

    console.log("  Fair Price ($/rd over 10r | over 6r mid-game):")
    console.log("    Damage Curve        Lake $/rd        Forest $/rd      Mtn $/rd         Overall (10r | 6r)")
    for (const { name, dmg } of curves) {
      const byCat: Record<string, number> = {}
      let grandLoss = 0
      for (const cat of cats) {
        const idxs = vType.map((t, i) => (t === cat ? i : -1)).filter((i) => i >= 0)
        let loss = 0
        for (const vi of idxs) {
          const h = hitsByVertex[vi]!
          loss += h[0] * dmg[0] + h[1] * dmg[1] + h[2] * dmg[2] + h[3] * dmg[3]
        }
        grandLoss += loss
        byCat[cat] = loss / (simGames * idxs.length)
      }
      const overall10 = grandLoss / (simGames * vCount)
      const fmt = (l: number) => `$${(l / 10).toFixed(2)} ($${l.toFixed(1)})`
      console.log(
        `    ${pad(name, 18)}  ${pad(fmt(byCat["lake"]!), 15)}  ${pad(fmt(byCat["forest"]!), 15)}  ${
          pad(fmt(byCat["mtn"]!), 15)
        }  $${(overall10 / 10).toFixed(2)} | $${(overall10 / 6).toFixed(2)}`
      )
    }

    console.log(
      `  4-Cottage Passive Insurer @ $2/rd (under 6/8/12/20): avgNet=$${
        (portfolioNetAt2 / simGames).toFixed(1)
      } (at $3/rd: $${(portfolioNetAt3 / simGames).toFixed(1)}) | Bust% w/ startCash $15=${
        fmtPct((bustAt15 / simGames) * 100)
      }, $20=${fmtPct((bustAt20 / simGames) * 100)}, $25=${fmtPct((bustAt25 / simGames) * 100)}`
    )
  }
} else if (values.mode === "overflow") {
  // Compare overflow rules on our locked-in 9x6 Option B deck (48 cards: 36 Sun, 12 Lightning, Wind skew avg 1.5)
  const windOptB = [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 2, 2, 2, 3, 4, 5]
  const base9x6: DeckSimConfig = {
    ...DEFAULT_DECK_CONFIG,
    cols: 9,
    rows: 6,
    rounds: 10,
    terrain: "lakes",
    initialDrops: 18,
    maxDensity: 2,
    sunCopiesPerRow: 6,
    lightningCopiesPerRow: 2,
    windPool: windOptB
  }

  const scenarios: Array<{ label: string; cfg: DeckSimConfig }> = [
    { label: "9x6 lakes: NO overflow", cfg: { ...base9x6, overflowMode: "none" } },
    { label: "9x6 lakes: slideEast (wrap)", cfg: { ...base9x6, overflowMode: "slideEast" } },
    { label: "9x6 lakes: compass4 (E/S/N/W)", cfg: { ...base9x6, overflowMode: "compass4" } },
    { label: "9x6 lakes: nearest-empty (BFS)", cfg: { ...base9x6, overflowMode: "bfs" } },
    { label: "9x6 open:  slideEast (wrap)", cfg: { ...base9x6, terrain: "open", overflowMode: "slideEast" } },
    { label: "9x6 open:  compass4 (E/S/N/W)", cfg: { ...base9x6, terrain: "open", overflowMode: "compass4" } }
  ]

  console.log(`\n=== Overflow Rule Comparison on 9x6 Option B Deck (${games} games/row) ===`)
  console.log(
    [
      pad("Scenario", 32),
      pad("Fires", 6, true),
      pad("0-Fire", 7, true),
      pad("Mean", 5, true),
      pad("Has25%", 7, true),
      pad("Has50%", 7, true),
      pad("H/W", 5, true),
      pad("VStr%", 6, true),
      pad("HStr%", 6, true),
      pad("Fill", 5, true)
    ].join(" ")
  )
  console.log("-".repeat(96))

  for (const { label, cfg } of scenarios) {
    let totalFires = 0
    let zeroFires = 0
    let gamesWith25 = 0
    let gamesWith50 = 0
    let burnSum = 0
    let multiFires = 0
    let aspectSum = 0
    let vStripes = 0
    let hStripes = 0
    let fillSum = 0

    for (let g = 0; g < games; g++) {
      const res = simulateDeckGame(cfg, seed * 100_003 + g * 7919)
      fillSum += res.avgFillFraction
      if (res.fires.length === 0) zeroFires++
      totalFires += res.fires.length
      const t25 = Math.ceil(res.playableCells * 0.25)
      const t50 = Math.ceil(res.playableCells * 0.5)
      let hit25 = false
      let hit50 = false
      for (const f of res.fires) {
        const n = f.burnedCells.length
        burnSum += n
        if (n >= t25) hit25 = true
        if (n >= t50) hit50 = true
        if (n >= 3) {
          multiFires++
          aspectSum += f.spanRows / f.spanCols
          if (f.spanCols === 1 && f.spanRows >= 3) vStripes++
          if (f.spanRows === 1 && f.spanCols >= 3) hStripes++
        }
      }
      if (hit25) gamesWith25++
      if (hit50) gamesWith50++
    }

    console.log(
      [
        pad(label, 32),
        pad((totalFires / games).toFixed(1), 6, true),
        pad(fmtPct((zeroFires / games) * 100), 7, true),
        pad(totalFires > 0 ? (burnSum / totalFires).toFixed(1) : "0.0", 5, true),
        pad(fmtPct((gamesWith25 / games) * 100), 7, true),
        pad(fmtPct((gamesWith50 / games) * 100), 7, true),
        pad(multiFires > 0 ? (aspectSum / multiFires).toFixed(2) : "1.00", 5, true),
        pad(fmtPct(multiFires > 0 ? (vStripes / multiFires) * 100 : 0), 6, true),
        pad(fmtPct(multiFires > 0 ? (hStripes / multiFires) * 100 : 0), 6, true),
        pad(fmtPct((fillSum / games) * 100), 5, true)
      ].join(" ")
    )
  }
} else if (values.mode === "deck") {
  // Compare 8x6, 9x6, 10x6, 12x6 with 6 weather cards flipped per round (from 7-card pile, 1 unseen discard)
  // Using combined Wind+Event cards and nearest-empty overflow seeding at maxDensity=2.
  const scenarios: Array<{ label: string; cfg: DeckSimConfig }> = [
    // 9x6 (54 squares, avg wind = 1.5 -> 9 cols/round)
    {
      label: "9x6 lakes  8r (48c)  3:1 S:L w=1.5",
      cfg: {
        ...DEFAULT_DECK_CONFIG,
        cols: 9,
        rounds: 8,
        terrain: "lakes",
        initialDrops: 18,
        sunCopiesPerRow: 6,
        lightningCopiesPerRow: 2,
        windPool: [0, 1, 2, 3]
      }
    },
    {
      label: "9x6 lakes 10r (60c)  3:1 S:L w=1.5",
      cfg: {
        ...DEFAULT_DECK_CONFIG,
        cols: 9,
        rounds: 10,
        terrain: "lakes",
        initialDrops: 18,
        sunCopiesPerRow: 6,
        lightningCopiesPerRow: 2,
        windPool: [0, 1, 2, 3]
      }
    },
    {
      label: "9x6 lakes 10r (60c)  4:1 S:L w=1.5",
      cfg: {
        ...DEFAULT_DECK_CONFIG,
        cols: 9,
        rounds: 10,
        terrain: "lakes",
        initialDrops: 18,
        sunCopiesPerRow: 8,
        lightningCopiesPerRow: 2,
        windPool: [0, 1, 2, 3]
      }
    },
    {
      label: "9x6 lakes 10r (60c)  2:1 S:L w=1.5",
      cfg: {
        ...DEFAULT_DECK_CONFIG,
        cols: 9,
        rounds: 10,
        terrain: "lakes",
        initialDrops: 18,
        sunCopiesPerRow: 6,
        lightningCopiesPerRow: 3,
        windPool: [0, 1, 2, 3]
      }
    },
    {
      label: "9x6 open  10r (60c)  3:1 S:L w=1.5",
      cfg: {
        ...DEFAULT_DECK_CONFIG,
        cols: 9,
        rounds: 10,
        terrain: "open",
        initialDrops: 18,
        sunCopiesPerRow: 6,
        lightningCopiesPerRow: 2,
        windPool: [0, 1, 2, 3]
      }
    },
    // 10x6 (60 squares)
    {
      label: "10x6 lakes 10r (60c) 3:1 S:L w=1.5",
      cfg: {
        ...DEFAULT_DECK_CONFIG,
        cols: 10,
        rounds: 10,
        terrain: "lakes",
        initialDrops: 20,
        sunCopiesPerRow: 6,
        lightningCopiesPerRow: 2,
        windPool: [0, 1, 2, 3]
      }
    },
    {
      label: "10x6 lakes 10r (60c) 4:1 S:L w=1.5",
      cfg: {
        ...DEFAULT_DECK_CONFIG,
        cols: 10,
        rounds: 10,
        terrain: "lakes",
        initialDrops: 20,
        sunCopiesPerRow: 8,
        lightningCopiesPerRow: 2,
        windPool: [0, 1, 2, 3]
      }
    },
    {
      label: "10x6 open  10r (60c) 3:1 S:L w=1.5",
      cfg: {
        ...DEFAULT_DECK_CONFIG,
        cols: 10,
        rounds: 10,
        terrain: "open",
        initialDrops: 20,
        sunCopiesPerRow: 6,
        lightningCopiesPerRow: 2,
        windPool: [0, 1, 2, 3]
      }
    },
    // 12x6 (72 squares, avg wind = 2.0 -> 12 cols/round)
    {
      label: "12x6 lakes 10r (60c) 3:1 S:L w=2.0",
      cfg: {
        ...DEFAULT_DECK_CONFIG,
        cols: 12,
        rounds: 10,
        terrain: "lakes",
        initialDrops: 24,
        sunCopiesPerRow: 6,
        lightningCopiesPerRow: 2,
        windPool: [1, 2, 3]
      }
    },
    {
      label: "12x6 lakes 10r (60c) 4:1 S:L w=2.0",
      cfg: {
        ...DEFAULT_DECK_CONFIG,
        cols: 12,
        rounds: 10,
        terrain: "lakes",
        initialDrops: 24,
        sunCopiesPerRow: 8,
        lightningCopiesPerRow: 2,
        windPool: [1, 2, 3]
      }
    },
    {
      label: "12x6 lakes 12r (72c) 4:1 S:L w=2.0",
      cfg: {
        ...DEFAULT_DECK_CONFIG,
        cols: 12,
        rounds: 12,
        terrain: "lakes",
        initialDrops: 24,
        sunCopiesPerRow: 8,
        lightningCopiesPerRow: 2,
        windPool: [1, 2, 3]
      }
    },
    {
      label: "12x6 open  10r (60c) 4:1 S:L w=2.0",
      cfg: {
        ...DEFAULT_DECK_CONFIG,
        cols: 12,
        rounds: 10,
        terrain: "open",
        initialDrops: 24,
        sunCopiesPerRow: 8,
        lightningCopiesPerRow: 2,
        windPool: [1, 2, 3]
      }
    }
  ]

  console.log(
    `\n=== Combined Wind+Event Card Deck Sweep (6 cards/round, nearest-empty overflow, ${games} games/row) ===`
  )
  console.log(
    [
      pad("Scenario", 36),
      pad("Fires", 6, true),
      pad("0-Fire", 7, true),
      pad("Mean", 5, true),
      pad("Has25%", 7, true),
      pad("Has50%", 7, true),
      pad("VStr%", 6, true),
      pad("Fill", 5, true)
    ].join(" ")
  )
  console.log("-".repeat(88))

  for (const { label, cfg } of scenarios) {
    let totalFires = 0
    let zeroFires = 0
    let gamesWith25 = 0
    let gamesWith50 = 0
    let burnSum = 0
    let multiFires = 0
    let vStripes = 0
    let fillSum = 0

    for (let g = 0; g < games; g++) {
      const res = simulateDeckGame(cfg, seed * 100_003 + g * 7919)
      fillSum += res.avgFillFraction
      if (res.fires.length === 0) zeroFires++
      totalFires += res.fires.length
      const t25 = Math.ceil(res.playableCells * 0.25)
      const t50 = Math.ceil(res.playableCells * 0.5)
      let hit25 = false
      let hit50 = false
      for (const f of res.fires) {
        const n = f.burnedCells.length
        burnSum += n
        if (n >= t25) hit25 = true
        if (n >= t50) hit50 = true
        if (n >= 3) {
          multiFires++
          if (f.spanCols === 1 && f.spanRows >= 3) vStripes++
        }
      }
      if (hit25) gamesWith25++
      if (hit50) gamesWith50++
    }

    console.log(
      [
        pad(label, 36),
        pad((totalFires / games).toFixed(1), 6, true),
        pad(fmtPct((zeroFires / games) * 100), 7, true),
        pad(totalFires > 0 ? (burnSum / totalFires).toFixed(1) : "0.0", 5, true),
        pad(fmtPct((gamesWith25 / games) * 100), 7, true),
        pad(fmtPct((gamesWith50 / games) * 100), 7, true),
        pad(fmtPct(multiFires > 0 ? (vStripes / multiFires) * 100 : 0), 6, true),
        pad(fmtPct((fillSum / games) * 100), 5, true)
      ].join(" ")
    )
  }
} else if (values.mode === "target") {
  // Test maxDensity=2 + overflowSeed ON vs OFF over realistic game lengths (30, 40, 50 weather turns)
  // Looking for: 15%-40% of games hitting a 50%+ board fire, healthy fire count, low vertical striping.
  const rows6 = [1, 2, 3, 4, 5, 6]
  const sun12 = [...rows6, ...rows6]
  const sun18 = [...rows6, ...rows6, ...rows6]
  const wind10 = [1, 1, 1, 1, 1, 1, 2, 2, 2, 2]
  const light3 = [1, 3, 5]
  const light4 = [1, 2, 4, 6]
  const light6 = rows6

  const scenarios: Array<{ label: string; cfg: BagSimConfig }> = [
    // Compare overflow OFF vs ON on 6x6 lakes (40 turns)
    {
      label: "6x6 lakes 40t NO-overflow 12S/6L",
      cfg: {
        ...bagBase,
        cols: 6,
        rows: 6,
        terrain: "lakes",
        maxDensity: 2,
        initialDrops: 12,
        pulls: 40,
        windRepull: true,
        overflowSeed: false,
        sunTokens: sun12,
        windTokens: wind10,
        lightningTokens: light6
      }
    },
    {
      label: "6x6 lakes 40t OVERFLOW    12S/6L",
      cfg: {
        ...bagBase,
        cols: 6,
        rows: 6,
        terrain: "lakes",
        maxDensity: 2,
        initialDrops: 12,
        pulls: 40,
        windRepull: true,
        overflowSeed: true,
        sunTokens: sun12,
        windTokens: wind10,
        lightningTokens: light6
      }
    },
    {
      label: "6x6 lakes 40t OVERFLOW    12S/4L",
      cfg: {
        ...bagBase,
        cols: 6,
        rows: 6,
        terrain: "lakes",
        maxDensity: 2,
        initialDrops: 12,
        pulls: 40,
        windRepull: true,
        overflowSeed: true,
        sunTokens: sun12,
        windTokens: wind10,
        lightningTokens: light4
      }
    },
    {
      label: "6x6 lakes 30t OVERFLOW    12S/4L",
      cfg: {
        ...bagBase,
        cols: 6,
        rows: 6,
        terrain: "lakes",
        maxDensity: 2,
        initialDrops: 12,
        pulls: 30,
        windRepull: true,
        overflowSeed: true,
        sunTokens: sun12,
        windTokens: wind10,
        lightningTokens: light4
      }
    },
    {
      label: "6x6 lakes 30t OVERFLOW    12S/3L",
      cfg: {
        ...bagBase,
        cols: 6,
        rows: 6,
        terrain: "lakes",
        maxDensity: 2,
        initialDrops: 12,
        pulls: 30,
        windRepull: true,
        overflowSeed: true,
        sunTokens: sun12,
        windTokens: wind10,
        lightningTokens: light3
      }
    },
    // 8x6 lakes with overflow
    {
      label: "8x6 lakes 40t OVERFLOW    12S/4L",
      cfg: {
        ...bagBase,
        cols: 8,
        rows: 6,
        terrain: "lakes",
        maxDensity: 2,
        initialDrops: 16,
        pulls: 40,
        windRepull: true,
        overflowSeed: true,
        sunTokens: sun12,
        windTokens: wind10,
        lightningTokens: light4
      }
    },
    {
      label: "8x6 lakes 40t OVERFLOW    18S/4L",
      cfg: {
        ...bagBase,
        cols: 8,
        rows: 6,
        terrain: "lakes",
        maxDensity: 2,
        initialDrops: 16,
        pulls: 40,
        windRepull: true,
        overflowSeed: true,
        sunTokens: sun18,
        windTokens: wind10,
        lightningTokens: light4
      }
    },
    {
      label: "8x6 lakes 50t OVERFLOW    18S/4L",
      cfg: {
        ...bagBase,
        cols: 8,
        rows: 6,
        terrain: "lakes",
        maxDensity: 2,
        initialDrops: 16,
        pulls: 50,
        windRepull: true,
        overflowSeed: true,
        sunTokens: sun18,
        windTokens: wind10,
        lightningTokens: light4
      }
    },
    // 10x6 lakes & open with overflow
    {
      label: "10x6 lakes 40t OVERFLOW   18S/4L",
      cfg: {
        ...bagBase,
        cols: 10,
        rows: 6,
        terrain: "lakes",
        maxDensity: 2,
        initialDrops: 20,
        pulls: 40,
        windRepull: true,
        overflowSeed: true,
        sunTokens: sun18,
        windTokens: wind10,
        lightningTokens: light4
      }
    },
    {
      label: "10x6 lakes 50t OVERFLOW   18S/4L",
      cfg: {
        ...bagBase,
        cols: 10,
        rows: 6,
        terrain: "lakes",
        maxDensity: 2,
        initialDrops: 20,
        pulls: 50,
        windRepull: true,
        overflowSeed: true,
        sunTokens: sun18,
        windTokens: wind10,
        lightningTokens: light4
      }
    },
    {
      label: "10x6 open  50t OVERFLOW   18S/4L",
      cfg: {
        ...bagBase,
        cols: 10,
        rows: 6,
        terrain: "open",
        maxDensity: 2,
        initialDrops: 20,
        pulls: 50,
        windRepull: true,
        overflowSeed: true,
        sunTokens: sun18,
        windTokens: wind10,
        lightningTokens: light4
      }
    }
  ]

  console.log(`\n=== Target Sweet-Spot Sweep: Max 2 Trees + Overflow Seeding (${games} games/row) ===`)
  console.log(
    [
      pad("Scenario", 34),
      pad("Fires", 6, true),
      pad("0-Fire", 7, true),
      pad("Mean", 5, true),
      pad("Has25%", 7, true),
      pad("Has50%", 7, true),
      pad("VStr%", 6, true),
      pad("Fill", 5, true)
    ].join(" ")
  )
  console.log("-".repeat(86))

  for (const { label, cfg } of scenarios) {
    let totalFires = 0
    let zeroFires = 0
    let gamesWith25 = 0
    let gamesWith50 = 0
    let burnSum = 0
    let multiFires = 0
    let vStripes = 0
    let fillSum = 0

    for (let g = 0; g < games; g++) {
      const res = simulateBagGame(cfg, seed * 100_003 + g * 7919)
      fillSum += res.avgFillFraction
      if (res.fires.length === 0) zeroFires++
      totalFires += res.fires.length
      const t25 = Math.ceil(res.playableCells * 0.25)
      const t50 = Math.ceil(res.playableCells * 0.5)
      let hit25 = false
      let hit50 = false
      for (const f of res.fires) {
        const n = f.burnedCells.length
        burnSum += n
        if (n >= t25) hit25 = true
        if (n >= t50) hit50 = true
        if (n >= 3) {
          multiFires++
          if (f.spanCols === 1 && f.spanRows >= 3) vStripes++
        }
      }
      if (hit25) gamesWith25++
      if (hit50) gamesWith50++
    }

    console.log(
      [
        pad(label, 34),
        pad((totalFires / games).toFixed(1), 6, true),
        pad(fmtPct((zeroFires / games) * 100), 7, true),
        pad(totalFires > 0 ? (burnSum / totalFires).toFixed(1) : "0.0", 5, true),
        pad(fmtPct((gamesWith25 / games) * 100), 7, true),
        pad(fmtPct((gamesWith50 / games) * 100), 7, true),
        pad(fmtPct(multiFires > 0 ? (vStripes / multiFires) * 100 : 0), 6, true),
        pad(fmtPct((fillSum / games) * 100), 5, true)
      ].join(" ")
    )
  }
} else if (values.mode === "milestone") {
  // Measure how many weather events (pulls) it takes to see a fire burning >=25% or >=50% of the playable board
  // (plus >=50% of currently forested squares), across board sizes, starting trees, and ignition models.
  const rows6 = [1, 2, 3, 4, 5, 6]
  const sun12 = [...rows6, ...rows6]
  const wind10 = [1, 1, 1, 1, 1, 1, 2, 2, 2, 2]
  const horizon = 250

  const scenarios: Array<{ label: string; cfg: BagSimConfig }> = [
    {
      label: "6x6 open, start=6, 12S/6L",
      cfg: {
        ...bagBase,
        cols: 6,
        rows: 6,
        terrain: "open",
        initialDrops: 6,
        pulls: horizon,
        windRepull: true,
        sunTokens: sun12,
        windTokens: wind10,
        lightningTokens: rows6
      }
    },
    {
      label: "6x6 open, start=16, 12S/6L",
      cfg: {
        ...bagBase,
        cols: 6,
        rows: 6,
        terrain: "open",
        initialDrops: 16,
        pulls: horizon,
        windRepull: true,
        sunTokens: sun12,
        windTokens: wind10,
        lightningTokens: rows6
      }
    },
    {
      label: "6x6 lakes, start=14, 12S/6L",
      cfg: {
        ...bagBase,
        cols: 6,
        rows: 6,
        terrain: "lakes",
        initialDrops: 14,
        pulls: horizon,
        windRepull: true,
        sunTokens: sun12,
        windTokens: wind10,
        lightningTokens: rows6
      }
    },
    {
      label: "6x6 lakes, start=14, 12S/3L",
      cfg: {
        ...bagBase,
        cols: 6,
        rows: 6,
        terrain: "lakes",
        initialDrops: 14,
        pulls: horizon,
        windRepull: true,
        sunTokens: sun12,
        windTokens: wind10,
        lightningTokens: [1, 3, 5]
      }
    },
    {
      label: "8x6 lakes, start=20, 12S/6L",
      cfg: {
        ...bagBase,
        cols: 8,
        rows: 6,
        terrain: "lakes",
        initialDrops: 20,
        pulls: horizon,
        windRepull: true,
        sunTokens: sun12,
        windTokens: wind10,
        lightningTokens: rows6
      }
    },
    {
      label: "8x6 lakes, start=20, 12S/3L",
      cfg: {
        ...bagBase,
        cols: 8,
        rows: 6,
        terrain: "lakes",
        initialDrops: 20,
        pulls: horizon,
        windRepull: true,
        sunTokens: sun12,
        windTokens: wind10,
        lightningTokens: [1, 3, 5]
      }
    },
    {
      label: "10x6 open, start=25, 12S/6L",
      cfg: {
        ...bagBase,
        cols: 10,
        rows: 6,
        terrain: "open",
        initialDrops: 25,
        pulls: horizon,
        windRepull: true,
        sunTokens: sun12,
        windTokens: wind10,
        lightningTokens: rows6
      }
    },
    {
      label: "10x6 lakes, start=25, 12S/6L",
      cfg: {
        ...bagBase,
        cols: 10,
        rows: 6,
        terrain: "lakes",
        initialDrops: 25,
        pulls: horizon,
        windRepull: true,
        sunTokens: sun12,
        windTokens: wind10,
        lightningTokens: rows6
      }
    },
    {
      label: "10x6 lakes, start=25, 12S/3L",
      cfg: {
        ...bagBase,
        cols: 10,
        rows: 6,
        terrain: "lakes",
        initialDrops: 25,
        pulls: horizon,
        windRepull: true,
        sunTokens: sun12,
        windTokens: wind10,
        lightningTokens: [1, 3, 5]
      }
    },
    {
      label: "10x6 open, start=25, 18S/3L",
      cfg: {
        ...bagBase,
        cols: 10,
        rows: 6,
        terrain: "open",
        initialDrops: 25,
        pulls: horizon,
        windRepull: true,
        sunTokens: [...sun12, ...rows6],
        windTokens: wind10,
        lightningTokens: [1, 3, 5]
      }
    }
  ]

  const med = (xs: number[]) => {
    if (xs.length === 0) return "never"
    const s = [...xs].sort((a, b) => a - b)
    return String(s[Math.floor(s.length / 2)]!)
  }

  console.log(`\n=== Median Weather Events Until First Big Fire (${games} games, horizon=${horizon} events) ===`)
  console.log(
    [
      pad("Scenario", 30),
      pad("Play", 5, true),
      pad("1stFire", 8, true),
      pad(">=25%Map", 9, true),
      pad("Hit25%", 7, true),
      pad(">=50%Map", 9, true),
      pad("Hit50%", 7, true),
      pad("MaxBurn", 8, true)
    ].join(" ")
  )
  console.log("-".repeat(92))

  for (const { label, cfg } of scenarios) {
    const firstFire: number[] = []
    const first25: number[] = []
    const first50: number[] = []
    let maxBurnSum = 0
    let playable = 0

    for (let g = 0; g < games; g++) {
      const res = simulateBagGame(cfg, seed * 100_003 + g * 7919)
      playable = res.playableCells
      const t25 = Math.ceil(playable * 0.25)
      const t50 = Math.ceil(playable * 0.5)
      let f1 = -1
      let f25 = -1
      let f50 = -1
      let maxB = 0
      for (const f of res.fires) {
        const n = f.burnedCells.length
        if (n > maxB) maxB = n
        if (f1 < 0) f1 = f.turn
        if (f25 < 0 && n >= t25) f25 = f.turn
        if (f50 < 0 && n >= t50) f50 = f.turn
      }
      if (f1 > 0) firstFire.push(f1)
      if (f25 > 0) first25.push(f25)
      if (f50 > 0) first50.push(f50)
      maxBurnSum += maxB
    }

    console.log(
      [
        pad(label, 30),
        pad(String(playable), 5, true),
        pad(med(firstFire), 8, true),
        pad(med(first25), 9, true),
        pad(fmtPct((first25.length / games) * 100), 7, true),
        pad(med(first50), 9, true),
        pad(fmtPct((first50.length / games) * 100), 7, true),
        pad((maxBurnSum / games).toFixed(1), 8, true)
      ].join(" ")
    )
  }
} else if (values.mode === "bag-trace") {
  console.log(
    "Weather Bag ASCII Trace | . = empty, 1..3 = density, ~ = lake, + = sun grew, ! = lightning, * = burned, v = weather col"
  )
  const result = simulateBagGame({ ...bagBase, pulls: Number(values.pulls) }, seed, true)
  for (const snap of result.snapshots ?? []) renderSnapshot(snap)
  console.log(
    `\nSummary: ${result.fires.length} fires | burns=[${
      result.fires.map((f) => f.burnedCells.length).join(", ")
    }] | avgStall=${result.avgStallPulls.toFixed(1)} | maxStall=${result.maxStallPulls} | avgFill=${
      (result.avgFillFraction * 100).toFixed(0)
    }%`
  )
} else if (values.mode === "rim-trace") {
  const rimCfg: SimConfig = {
    ...DEFAULT_CONFIG,
    cols: Number(values.cols),
    rows: Number(values.rows),
    turns: Number(values.turns),
    terrain: values.terrain as TerrainPreset,
    growthDrops: Number(values.growth),
    rimStep: values.rimStep as RimStepMode,
    ignition: values.ignition as IgnitionModel,
    spreadThreshold: Number(values.spread)
  }
  const result = simulateGame(rimCfg, seed, true)
  for (const snap of result.snapshots ?? []) renderSnapshot(snap)
} else if (values.mode === "rim-sweep") {
  const rimCfg: SimConfig = { ...DEFAULT_CONFIG }
  const rows = [
    { label: "rim=d3, ign=d6, spread>=1", stats: runBatch(rimCfg, games, seed) },
    { label: "rim=d3, ign=d4, spread>=1", stats: runBatch({ ...rimCfg, ignition: "d4" }, games, seed) },
    { label: "rim=d3, ign=thresh2, spread>=1", stats: runBatch({ ...rimCfg, ignition: "threshold2" }, games, seed) }
  ]
  printBagTable("Rim Orbit Baseline (6x6)", rows)
} else {
  console.log(`Mutual Weather-Bag Sweep (${games} games/row, ${bagBase.pulls} bag pulls/game)`)
  console.log(
    "Columns: Fires/game | Mean burned | Big% (>=25%) | Wipe% (>=60%) | Stall (avg non-wind pulls in 1 col) | VStr% (% of 3+ fires stuck in 1 col) | H/W (height/width ratio) | Fill"
  )

  const sweep = (title: string, variants: Array<{ label: string; patch: Partial<BagSimConfig> }>) => {
    const rows = variants.map(({ label, patch }) => ({
      label,
      stats: runBagBatch({ ...bagBase, ...patch }, games, seed)
    }))
    printBagTable(title, rows)
  }

  const rows6 = [1, 2, 3, 4, 5, 6]
  const sun12 = [...rows6, ...rows6]
  const sun18 = [...rows6, ...rows6, ...rows6]

  // 1. Testing Wind scarcity & column-stalling correlation risk (10x6 board, 12 Sun + 6 Lightning per bag)
  sweep("1. How Wind Count & Step Size Affects Column Stalling (10x6, 12 Sun, 6 Light, ign=thresh>=2)", [
    { label: "LOW wind: [2,4] (2 tokens)", patch: { sunTokens: sun12, lightningTokens: rows6, windTokens: [2, 4] } },
    {
      label: "MOD wind: [1,2,3,4] (4 tok)",
      patch: { sunTokens: sun12, lightningTokens: rows6, windTokens: [1, 2, 3, 4] }
    },
    {
      label: "BAL wind: [1,1,2,2,3,4] (6)",
      patch: { sunTokens: sun12, lightningTokens: rows6, windTokens: [1, 1, 2, 2, 3, 4] }
    },
    {
      label: "HIGH wind: 10×[1] (10 tok)",
      patch: { sunTokens: sun12, lightningTokens: rows6, windTokens: Array(10).fill(1) }
    },
    {
      label: "HIGH wind: 6×[1]+4×[2] (10)",
      patch: { sunTokens: sun12, lightningTokens: rows6, windTokens: [1, 1, 1, 1, 1, 1, 2, 2, 2, 2] }
    },
    {
      label: "VERY HIGH: 12×[1..3] (12)",
      patch: { sunTokens: sun12, lightningTokens: rows6, windTokens: [1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3] }
    }
  ])

  // 2. Comparing Board Shapes (6x6 vs 8x6 vs 10x6) with balanced wind
  sweep("2. Board Width Comparison (12 Sun, 6 Lightning, 8 Wind [1,1,1,1,2,2,3,4], ign=thresh>=2)", [
    {
      label: "6x6 open",
      patch: { cols: 6, rows: 6, terrain: "open", initialDrops: 6, windTokens: [1, 1, 1, 1, 2, 2, 3, 4] }
    },
    {
      label: "6x6 lakes",
      patch: { cols: 6, rows: 6, terrain: "lakes", initialDrops: 6, windTokens: [1, 1, 1, 1, 2, 2, 3, 4] }
    },
    {
      label: "8x6 lakes",
      patch: { cols: 8, rows: 6, terrain: "lakes", initialDrops: 8, windTokens: [1, 1, 1, 1, 2, 2, 3, 4] }
    },
    {
      label: "10x6 open",
      patch: { cols: 10, rows: 6, terrain: "open", initialDrops: 10, windTokens: [1, 1, 1, 1, 2, 2, 3, 4] }
    },
    {
      label: "10x6 lakes",
      patch: { cols: 10, rows: 6, terrain: "lakes", initialDrops: 10, windTokens: [1, 1, 1, 1, 2, 2, 3, 4] }
    },
    {
      label: "10x6 valleys",
      patch: { cols: 10, rows: 6, terrain: "valleys", initialDrops: 10, windTokens: [1, 1, 1, 1, 2, 2, 3, 4] }
    }
  ])

  // 3. Ignition rules inside Bag Mode (Zero-Dice threshold>=2 vs probabilistic d6/d4)
  sweep("3. Ignition Rules in Bag Mode (10x6 lakes, 18 Sun, 8 Wind, 6 Lightning, 75 pulls)", [
    {
      label: "zero-dice: ign if density>=2",
      patch: {
        pulls: 75,
        sunTokens: sun18,
        windTokens: [1, 1, 1, 1, 2, 2, 3, 4],
        lightningTokens: rows6,
        ignition: "threshold2"
      }
    },
    {
      label: "d6 roll: density/6 spark",
      patch: {
        pulls: 75,
        sunTokens: sun18,
        windTokens: [1, 1, 1, 1, 2, 2, 3, 4],
        lightningTokens: rows6,
        ignition: "d6"
      }
    },
    {
      label: "d4 roll: density/4 spark",
      patch: {
        pulls: 75,
        sunTokens: sun18,
        windTokens: [1, 1, 1, 1, 2, 2, 3, 4],
        lightningTokens: rows6,
        ignition: "d4"
      }
    },
    {
      label: "12 Sun + 3 Light (thresh>=2)",
      patch: {
        pulls: 75,
        sunTokens: sun12,
        windTokens: [1, 1, 1, 1, 2, 2, 3, 4],
        lightningTokens: [1, 3, 5],
        ignition: "threshold2"
      }
    },
    {
      label: "12 Sun + 6 Light (thresh>=2)",
      patch: {
        pulls: 75,
        sunTokens: sun12,
        windTokens: [1, 1, 1, 1, 2, 2, 3, 4],
        lightningTokens: rows6,
        ignition: "threshold2"
      }
    }
  ])

  // 4. Wind Re-Pull Mode (every turn pulls until Sun or Lightning; Wind moves & re-pulls!)
  sweep("4. Wind Re-Pull Mode (50 weather events/game, 12 Sun + 6 Light, ign=thresh>=2)", [
    {
      label: "repull OFF (60 raw pulls, 8W)",
      patch: {
        pulls: 60,
        windRepull: false,
        sunTokens: sun12,
        lightningTokens: rows6,
        windTokens: [1, 1, 1, 1, 2, 2, 3, 4]
      }
    },
    {
      label: "repull ON  (50 events, 6W)",
      patch: {
        pulls: 50,
        windRepull: true,
        sunTokens: sun12,
        lightningTokens: rows6,
        windTokens: [1, 1, 2, 2, 3, 4]
      }
    },
    {
      label: "repull ON  (50 events, 10W)",
      patch: {
        pulls: 50,
        windRepull: true,
        sunTokens: sun12,
        lightningTokens: rows6,
        windTokens: [1, 1, 1, 1, 1, 1, 2, 2, 2, 2]
      }
    },
    {
      label: "repull ON  (50 events, 14W)",
      patch: {
        pulls: 50,
        windRepull: true,
        sunTokens: sun12,
        lightningTokens: rows6,
        windTokens: [1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3]
      }
    },
    {
      label: "repull ON  (50 ev, 10W, 6x6)",
      patch: {
        cols: 6,
        rows: 6,
        initialDrops: 6,
        pulls: 50,
        windRepull: true,
        sunTokens: sun12,
        lightningTokens: rows6,
        windTokens: [1, 1, 1, 1, 1, 1, 2, 2, 2, 2]
      }
    },
    {
      label: "repull ON  (50 ev, 10W, 8x6)",
      patch: {
        cols: 8,
        rows: 6,
        initialDrops: 8,
        pulls: 50,
        windRepull: true,
        sunTokens: sun12,
        lightningTokens: rows6,
        windTokens: [1, 1, 1, 1, 1, 1, 2, 2, 2, 2]
      }
    },
    {
      label: "repull ON  (70 ev, 10W, 10x6)",
      patch: {
        cols: 10,
        rows: 6,
        initialDrops: 10,
        pulls: 70,
        windRepull: true,
        sunTokens: sun12,
        lightningTokens: rows6,
        windTokens: [1, 1, 1, 1, 1, 1, 2, 2, 2, 2]
      }
    }
  ])
}
