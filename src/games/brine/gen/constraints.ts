import { Ctx, pointSegmentDistance, type Resource, RESOURCES, spacing } from "./graph.ts"

/**
 * Every constraint the search scores. `measure` returns 0 when satisfied, larger the further off, so
 * the search can be steered toward it. **Rules** must all be 0 for a map to count; **wishes** rank
 * the maps that pass. Add, drop or reweight entries here; nothing else changes.
 */
export interface Constraint {
  id: string
  label: string
  kind: "rule" | "wish"
  /** Rules: graph rules decide feasibility by island count; geometry rules only drawability. */
  scope: "graph" | "geometry"
  weight: number
  measure: (ctx: Ctx) => number
}

const LOOP_LENGTH: Record<Resource, number> = { sugar: 3, rum: 4, spice: 5 }
const BASE_HOPS = 3
const EXITS = { min: 3, max: 4 }
const BASE_MIN_EXITS = 3
const ENTRIES = { min: 2, max: 4 }
/** Islands each side should reach from its base within 2 and 3 moves (Smugglers never via Port Royal). */
const REACH = { 2: 8, 3: 11 } as const
/** Share of corridors that may be two-way pairs: cheaply up to `tolerated`, never beyond `max`. */
const TWO_WAY = { tolerated: 0.25, max: 1 / 3 }
const MAX_CROSSING_SHARE = 0.15

/** Hop count with unreachable treated as far off, so the search still has a gradient. */
const hops = (ctx: Ctx, d: number) => d < 0 ? ctx.n + 1 : d

/** Bounding box of every island's position. */
function bounds(ctx: Ctx) {
  let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity]
  for (let i = 0; i < ctx.n; i++) {
    const [x, y] = ctx.point(i)
    x0 = Math.min(x0, x)
    x1 = Math.max(x1, x)
    y0 = Math.min(y0, y)
    y1 = Math.max(y1, y)
  }
  return { x0, x1, y0, y1 }
}

/** How far `base` is from being the westmost (side -1) or eastmost (side 1) island, in island spacings. */
function sideOff(ctx: Ctx, base: number, side: -1 | 1) {
  const s = spacing(ctx.n)
  const bx = ctx.point(base)[0]
  let off = 0
  for (let k = 0; k < ctx.n; k++) if (k !== base) off += Math.max(0, side * (ctx.point(k)[0] - bx)) / s
  return off
}

/** How far `base` sits outside the middle half of the map's height, in island spacings. */
function middleOff(ctx: Ctx, base: number) {
  const { y0, y1 } = bounds(ctx)
  const y = ctx.point(base)[1]
  const quarter = (y1 - y0) / 4
  return (Math.max(0, y0 + quarter - y) + Math.max(0, y - (y1 - quarter))) / spacing(ctx.n)
}

/** Signed distance of island `k` from the Hideaway → Port Royal line, in island spacings (+: north). */
function northOfBaseLine(ctx: Ctx, k: number) {
  const [hx, hy] = ctx.point(ctx.of("hideaway")[0]!)
  const [fx, fy] = ctx.point(ctx.of("portRoyal")[0]!)
  const [px, py] = ctx.point(k)
  // y grows downward (south), so a negative cross product is north of the line.
  const cross = (fx - hx) * (py - hy) - (fy - hy) * (px - hx)
  return -cross / (Math.hypot(fx - hx, fy - hy) || 1) / spacing(ctx.n)
}

/** Lanes between islands of the same role group, either direction. */
function lanesWithin(ctx: Ctx, group: number[]) {
  let count = 0
  for (const a of group) for (const b of group) if (a !== b && ctx.has(a, b)) count++
  return count
}

export const CONSTRAINTS: Constraint[] = [
  {
    id: "A",
    label: `every island has ${EXITS.min}–${EXITS.max} exits`,
    kind: "rule",
    scope: "graph",
    weight: 100,
    measure: (ctx) => {
      let off = 0
      for (let i = 0; i < ctx.n; i++) {
        const d = ctx.outDegree(i)
        off += Math.max(0, EXITS.min - d) + Math.max(0, d - EXITS.max)
      }
      return off
    }
  },
  {
    id: "entries",
    label: `${ENTRIES.min}–${ENTRIES.max} lanes lead into every island (a choice of approach, no whirlpools)`,
    kind: "rule",
    scope: "graph",
    weight: 100,
    measure: (ctx) => {
      let off = 0
      for (let i = 0; i < ctx.n; i++) {
        off += Math.max(0, ENTRIES.min - ctx.inDegree(i)) + Math.max(0, ctx.inDegree(i) - ENTRIES.max)
      }
      return off
    }
  },
  {
    id: "base-exits",
    label: `Hideaway and Port Royal each have ${BASE_MIN_EXITS}+ exits`,
    kind: "rule",
    scope: "graph",
    weight: 100,
    measure: (ctx) =>
      [...ctx.of("hideaway"), ...ctx.of("portRoyal")].reduce(
        (off, b) => off + Math.max(0, BASE_MIN_EXITS - ctx.outDegree(b)),
        0
      )
  },
  {
    id: "two-way-cap",
    label: `a supermajority of corridors are one-way (two-way pairs ≤ ${Math.round(TWO_WAY.max * 100)}%)`,
    kind: "rule",
    scope: "graph",
    weight: 100,
    measure: (ctx) => Math.max(0, ctx.twoWay() - Math.floor(TWO_WAY.max * ctx.corridors().length))
  },
  {
    id: "connected",
    label: "every island reaches every other",
    kind: "rule",
    scope: "graph",
    weight: 100,
    measure: (ctx) => {
      const unreached = (d: Int32Array) => d.filter((v) => v < 0).length
      return unreached(ctx.from(0)) + unreached(ctx.to(0))
    }
  },
  {
    id: "B",
    label: `Hideaway ↔ Port Royal shortest route is ${BASE_HOPS} hops, both ways`,
    kind: "rule",
    scope: "graph",
    weight: 100,
    measure: (ctx) => {
      const [h] = ctx.of("hideaway")
      const [f] = ctx.of("portRoyal")
      return Math.abs(hops(ctx, ctx.from(h!)[f!]!) - BASE_HOPS) + Math.abs(hops(ctx, ctx.from(f!)[h!]!) - BASE_HOPS)
    }
  },
  {
    id: "first-move-apart",
    label: "no island is one move from both Hideaway and Port Royal (no clash on the first move)",
    kind: "rule",
    scope: "graph",
    weight: 100,
    measure: (ctx) => {
      const [h] = ctx.of("hideaway")
      const [f] = ctx.of("portRoyal")
      let shared = 0
      for (let k = 0; k < ctx.n; k++) if (ctx.has(h!, k) && ctx.has(f!, k)) shared++
      return shared
    }
  },
  {
    id: "no-market-first",
    label: "no market is one move from Hideaway or Port Royal (an empty hold makes it a dead first move)",
    kind: "rule",
    scope: "graph",
    weight: 100,
    measure: (ctx) => {
      let off = 0
      for (const base of [...ctx.of("hideaway"), ...ctx.of("portRoyal")]) {
        for (const m of ctx.of("market")) if (ctx.has(base, m)) off++
      }
      return off
    }
  },
  {
    id: "no-spice-first",
    label: "Spice is not one move from Hideaway (no Spice on turn 1)",
    kind: "rule",
    scope: "graph",
    weight: 100,
    measure: (ctx) => {
      const [h] = ctx.of("hideaway")
      return ctx.of("spice").filter((s) => ctx.has(h!, s)).length
    }
  },
  {
    id: "C",
    label: "no lane between two resources",
    kind: "rule",
    scope: "graph",
    weight: 100,
    measure: (ctx) => lanesWithin(ctx, [...ctx.of("sugar"), ...ctx.of("rum"), ...ctx.of("spice")])
  },
  {
    id: "D",
    label: "no lane between the markets",
    kind: "rule",
    scope: "graph",
    weight: 100,
    measure: (ctx) => lanesWithin(ctx, ctx.of("market"))
  },
  {
    id: "E",
    label: "shortest resource → market → resource loop: Sugar 3, Rum 4, Spice 5",
    kind: "rule",
    scope: "graph",
    weight: 100,
    measure: (ctx) => {
      let off = 0
      for (const [resource, want] of Object.entries(LOOP_LENGTH)) {
        const loop = ctx.loop(ctx.of(resource as Resource)[0]!)
        off += Math.abs((loop < 0 ? 2 * ctx.n : loop) - want)
      }
      return off
    }
  },
  {
    id: "E-markets",
    label:
      "both markets pull: each is strictly nearest for at least one good, and the other is at most 1 hop further (loops never via Hideaway or Port Royal)",
    kind: "rule",
    scope: "graph",
    weight: 100,
    measure: (ctx) => {
      const markets = ctx.of("market")
      const bases = [...ctx.of("hideaway"), ...ctx.of("portRoyal")]
      // Per resource, the loop through each market that avoids both bases; unreachable counts as far off.
      const loops = RESOURCES.map((r) =>
        markets.map((m) => {
          const loop = ctx.loopVia(ctx.of(r)[0]!, m, bases)
          return loop < 0 ? 2 * ctx.n : loop
        })
      )
      let off = 0
      for (const row of loops) {
        const best = Math.min(...row)
        for (const loop of row) off += Math.max(0, loop - best - 1)
      }
      // Each market must beat every other outright for some good; off by how far its best chance is.
      markets.forEach((_, i) => {
        off += Math.min(...loops.map((row) => {
          const rival = Math.min(...row.filter((_, j) => j !== i))
          return Math.max(0, row[i]! - rival + 1)
        }))
      })
      return off
    }
  },
  {
    id: "E-bases",
    label: "every such loop through Hideaway or Port Royal is strictly longer (no equal base route)",
    kind: "rule",
    scope: "graph",
    weight: 100,
    measure: (ctx) => {
      let off = 0
      for (const [resource, want] of Object.entries(LOOP_LENGTH)) {
        const loop = ctx.loopViaBase(ctx.of(resource as Resource)[0]!)
        if (loop >= 0) off += Math.max(0, want + 1 - loop)
      }
      return off
    }
  },
  {
    id: "crossings-cap",
    label: `crossings ≤ ${MAX_CROSSING_SHARE * 100}% of corridors`,
    kind: "rule",
    scope: "geometry",
    weight: 100,
    measure: (ctx) => Math.max(0, ctx.crossings() - Math.floor(MAX_CROSSING_SHARE * ctx.corridors().length))
  },
  {
    id: "west-east",
    label: "Hideaway is the westmost island, Port Royal the eastmost",
    kind: "rule",
    scope: "geometry",
    weight: 100,
    measure: (ctx) => sideOff(ctx, ctx.of("hideaway")[0]!, -1) + sideOff(ctx, ctx.of("portRoyal")[0]!, 1)
  },
  {
    id: "landscape",
    label: "the map is at least as wide as it is tall",
    kind: "rule",
    scope: "geometry",
    weight: 100,
    measure: (ctx) => {
      const { x0, x1, y0, y1 } = bounds(ctx)
      return Math.max(0, y1 - y0 - (x1 - x0)) / spacing(ctx.n)
    }
  },
  {
    id: "mid-height",
    label: "Hideaway and Port Royal sit in the middle half of the map's height (not in corners)",
    kind: "rule",
    scope: "geometry",
    weight: 100,
    measure: (ctx) => middleOff(ctx, ctx.of("hideaway")[0]!) + middleOff(ctx, ctx.of("portRoyal")[0]!)
  },
  {
    id: "spacing",
    label: "islands don't crowd each other",
    kind: "rule",
    scope: "geometry",
    weight: 100,
    measure: (ctx) => {
      const min = 0.75 * spacing(ctx.n)
      let off = 0
      for (let a = 0; a < ctx.n; a++) {
        for (let b = a + 1; b < ctx.n; b++) off += Math.max(0, min - ctx.length(a, b)) / min
      }
      return off
    }
  },
  {
    id: "clearance",
    label: "lanes don't pass through other islands",
    kind: "rule",
    scope: "geometry",
    weight: 100,
    measure: (ctx) => {
      const min = 0.3 * spacing(ctx.n)
      let off = 0
      for (const [a, b] of ctx.corridors()) {
        for (let k = 0; k < ctx.n; k++) {
          if (k === a || k === b) continue
          off += Math.max(0, min - pointSegmentDistance(ctx.point(k), ctx.point(a), ctx.point(b))) / min
        }
      }
      return off
    }
  },
  {
    id: "density",
    label: "1.5–2 corridors per island",
    kind: "wish",
    scope: "geometry",
    weight: 2,
    measure: (ctx) => {
      const c = ctx.corridors().length
      return Math.max(0, 1.5 * ctx.n - c) + Math.max(0, c - 2 * ctx.n)
    }
  },
  {
    id: "markets-north-south",
    label: "one market north of the Hideaway–Port Royal line, the other south",
    kind: "wish",
    scope: "geometry",
    weight: 10,
    measure: (ctx) => {
      const margin = 0.5
      const sides = ctx.of("market").map((m) => northOfBaseLine(ctx, m))
      return Math.max(0, margin - Math.max(...sides)) + Math.max(0, margin + Math.min(...sides))
    }
  },
  {
    id: "smuggler-reach",
    label: `Smugglers reach ${REACH[2]}+ islands within 2 moves of Hideaway, ${
      REACH[3]
    }+ within 3 (not via Port Royal)`,
    kind: "wish",
    scope: "graph",
    weight: 3,
    measure: (ctx) => {
      const [h] = ctx.of("hideaway")
      const [f] = ctx.of("portRoyal")
      return Math.max(0, REACH[2] - ctx.reach(h!, 2, f)) + Math.max(0, REACH[3] - ctx.reach(h!, 3, f))
    }
  },
  {
    id: "navy-reach",
    label: `the Navy reaches ${REACH[2]}+ islands within 2 moves of Port Royal, ${
      REACH[3]
    }+ within 3 (not via Hideaway)`,
    kind: "wish",
    scope: "graph",
    weight: 1,
    measure: (ctx) => {
      const [h] = ctx.of("hideaway")
      const [f] = ctx.of("portRoyal")
      return Math.max(0, REACH[2] - ctx.reach(f!, 2, h)) + Math.max(0, REACH[3] - ctx.reach(f!, 3, h))
    }
  },
  {
    id: "sugar-west",
    label: "Sugar is in the West: western third of the map, and fewer moves from Hideaway than from Port Royal",
    kind: "wish",
    scope: "geometry",
    weight: 5,
    measure: (ctx) => {
      const [s] = ctx.of("sugar")
      const [h] = ctx.of("hideaway")
      const [f] = ctx.of("portRoyal")
      const { x0, x1 } = bounds(ctx)
      const west = Math.max(0, ctx.point(s!)[0] - (x0 + (x1 - x0) / 3)) / spacing(ctx.n)
      const fromSmugglers = hops(ctx, ctx.from(h!)[s!]!)
      const fromNavy = hops(ctx, ctx.from(f!)[s!]!)
      return west + Math.max(0, fromSmugglers - fromNavy + 1)
    }
  },
  {
    id: "first-move-sugar",
    label: "the only resource one move from Hideaway, if any, is Sugar",
    kind: "wish",
    scope: "graph",
    weight: 10,
    measure: (ctx) => {
      const [h] = ctx.of("hideaway")
      return ctx.of("rum").filter((r) => ctx.has(h!, r)).length
    }
  },
  {
    id: "few-two-way",
    label: `two-way pairs: a few are fine (up to ${TWO_WAY.tolerated * 100}% of corridors), more cost a lot`,
    kind: "wish",
    scope: "graph",
    weight: 1,
    measure: (ctx) => {
      const pairs = ctx.twoWay()
      const tolerated = Math.floor(TWO_WAY.tolerated * ctx.corridors().length)
      return Math.min(pairs, tolerated) + 10 * Math.max(0, pairs - tolerated)
    }
  },
  {
    id: "no-two-way-chains",
    label: "no chain of three two-way pairs (A ⇄ B ⇄ C ⇄ D, or a two-way triangle)",
    kind: "rule",
    scope: "graph",
    weight: 100,
    measure: (ctx) => {
      const pairs = ctx.corridors().filter(([a, b]) => ctx.has(a, b) && ctx.has(b, a))
      const pairsAt = new Array<number>(ctx.n).fill(0)
      for (const [a, b] of pairs) {
        pairsAt[a]!++
        pairsAt[b]!++
      }
      // A pair with other pairs at both ends is the middle link of a chain of three.
      return pairs.filter(([a, b]) => pairsAt[a]! > 1 && pairsAt[b]! > 1).length
    }
  },
  {
    id: "two-way-apart",
    label: "two-way pairs don't touch (no A ⇄ B ⇄ C chains)",
    kind: "wish",
    scope: "graph",
    weight: 5,
    measure: (ctx) => {
      const pairsAt = new Array<number>(ctx.n).fill(0)
      for (const [a, b] of ctx.corridors()) {
        if (ctx.has(a, b) && ctx.has(b, a)) {
          pairsAt[a]!++
          pairsAt[b]!++
        }
      }
      return pairsAt.reduce((off, p) => off + Math.max(0, p - 1), 0)
    }
  },
  {
    id: "short-lanes",
    label: "lanes run between near neighbors",
    kind: "wish",
    scope: "geometry",
    weight: 3,
    measure: (ctx) => {
      const s = spacing(ctx.n)
      return ctx.corridors().reduce((off, [a, b]) => off + Math.max(0, ctx.length(a, b) / s - 1.4), 0)
    }
  },
  {
    id: "no-crossings",
    label: "fewer crossings",
    kind: "wish",
    scope: "geometry",
    weight: 1.5,
    measure: (ctx) => ctx.crossings()
  },
  {
    id: "angles",
    label: "corridors leave an island at well-spread angles",
    kind: "wish",
    scope: "geometry",
    weight: 1,
    measure: (ctx) => {
      const minGap = (40 * Math.PI) / 180
      const around: number[][] = Array.from({ length: ctx.n }, () => [])
      for (const [a, b] of ctx.corridors()) {
        const [ax, ay] = ctx.point(a)
        const [bx, by] = ctx.point(b)
        around[a]!.push(Math.atan2(by - ay, bx - ax))
        around[b]!.push(Math.atan2(ay - by, ax - bx))
      }
      let off = 0
      for (const angles of around) {
        if (angles.length < 2) continue
        angles.sort((p, q) => p - q)
        for (let i = 0; i < angles.length; i++) {
          const next = i + 1 < angles.length ? angles[i + 1]! : angles[0]! + 2 * Math.PI
          off += Math.max(0, minGap - (next - angles[i]!)) / minGap
        }
      }
      return off
    }
  }
]

export interface Score {
  total: number
  graphRules: number
  geometryRules: number
}

export function score(ctx: Ctx): Score {
  let total = 0
  let graphRules = 0
  let geometryRules = 0
  for (const c of CONSTRAINTS) {
    const v = c.measure(ctx)
    total += c.weight * v
    if (c.kind === "rule" && c.scope === "graph") graphRules += v
    if (c.kind === "rule" && c.scope === "geometry") geometryRules += v
  }
  return { total, graphRules, geometryRules }
}
