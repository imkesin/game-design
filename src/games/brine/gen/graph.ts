/**
 * Map generator core: a directed graph of islands with rough positions in the unit square, plus the
 * measurements constraints read. Shared by the Node search and the preview page.
 */

export type Role = "hideaway" | "portRoyal" | "sugar" | "rum" | "spice" | "market" | "filler"
export type Resource = "sugar" | "rum" | "spice"
export const RESOURCES: readonly Resource[] = ["sugar", "rum", "spice"]

/** Islands every map has, in index order; the rest are fillers. */
export const FIXED_ROLES: readonly Role[] = ["hideaway", "portRoyal", "sugar", "rum", "spice", "market", "market"]

export interface State {
  n: number
  roles: Role[]
  /** x0, y0, x1, y1, … in [0, 1]. */
  xy: Float64Array
  /** Row-major n × n; adj[a * n + b] = 1 is a lane a → b. */
  adj: Uint8Array
}

export const rolesFor = (n: number): Role[] => [
  ...FIXED_ROLES,
  ...Array.from({ length: n - FIXED_ROLES.length }, () => "filler" as const)
]

/** Typical spacing between islands spread evenly over the unit square. */
export const spacing = (n: number) => 1 / Math.sqrt(n)

/** Measurements of one state, computed lazily and cached. */
export class Ctx {
  readonly n: number
  readonly s: State
  private readonly cache = new Map<string, Int32Array>()
  private corridorList: [number, number][] | undefined

  constructor(s: State) {
    this.s = s
    this.n = s.n
  }

  has(a: number, b: number) {
    return this.s.adj[a * this.n + b] === 1
  }

  of(role: Role): number[] {
    const out: number[] = []
    this.s.roles.forEach((r, i) => {
      if (r === role) out.push(i)
    })
    return out
  }

  outDegree(a: number) {
    let d = 0
    for (let b = 0; b < this.n; b++) d += this.s.adj[a * this.n + b]!
    return d
  }

  inDegree(b: number) {
    let d = 0
    for (let a = 0; a < this.n; a++) d += this.s.adj[a * this.n + b]!
    return d
  }

  /** Hops from `from` to every island (-1: unreachable). */
  from(from: number): Int32Array {
    return this.cached(from, false)
  }

  /** Hops from every island to `to` (-1: unreachable). */
  to(to: number): Int32Array {
    return this.cached(to, true)
  }

  private cached(start: number, reverse: boolean): Int32Array {
    const key = `${start}${reverse ? "<" : ">"}`
    let d = this.cache.get(key)
    if (!d) this.cache.set(key, d = this.bfs(start, reverse))
    return d
  }

  private bfs(start: number, reverse: boolean, avoid: readonly number[] = []): Int32Array {
    const { n } = this
    const adj = this.s.adj
    const dist = new Int32Array(n).fill(-1)
    const queue = [start]
    dist[start] = 0
    for (let head = 0; head < queue.length; head++) {
      const a = queue[head]!
      for (let b = 0; b < n; b++) {
        const lane = reverse ? adj[b * n + a] : adj[a * n + b]
        if (lane && dist[b] === -1 && !avoid.includes(b)) {
          dist[b] = dist[a]! + 1
          queue.push(b)
        }
      }
    }
    return dist
  }

  /** Shortest resource → `market` → same resource loop (-1: none), never entering `avoid`. */
  loopVia(resource: number, market: number, avoid: readonly number[] = []): number {
    if (avoid.length === 0) {
      const there = this.from(resource)[market]!
      const back = this.to(resource)[market]!
      return there < 0 || back < 0 ? -1 : there + back
    }
    const there = this.bfs(resource, false, avoid)[market]!
    const back = this.bfs(resource, true, avoid)[market]!
    return there < 0 || back < 0 ? -1 : there + back
  }

  /** Shortest resource → nearest market → same resource loop (-1: none). */
  loop(resource: number): number {
    let best = -1
    for (const m of this.of("market")) {
      const loop = this.loopVia(resource, m)
      if (loop >= 0 && (best < 0 || loop < best)) best = loop
    }
    return best
  }

  /** Shortest resource → market → same resource loop that passes Hideaway or Port Royal on either leg (-1: none). */
  loopViaBase(resource: number): number {
    const bases = [...this.of("hideaway"), ...this.of("portRoyal")]
    let best = -1
    for (const m of this.of("market")) {
      for (const b of bases) {
        const out = this.from(resource)[b]! < 0 || this.from(b)[m]! < 0 || this.from(m)[resource]! < 0
          ? -1
          : this.from(resource)[b]! + this.from(b)[m]! + this.from(m)[resource]!
        const back = this.from(resource)[m]! < 0 || this.from(m)[b]! < 0 || this.from(b)[resource]! < 0
          ? -1
          : this.from(resource)[m]! + this.from(m)[b]! + this.from(b)[resource]!
        for (const loop of [out, back]) if (loop >= 0 && (best < 0 || loop < best)) best = loop
      }
    }
    return best
  }

  /** Islands reachable from `start` within `moves` sails (excluding `start`), never entering `avoid`. */
  reach(start: number, moves: number, avoid = -1): number {
    const { n } = this
    const dist = new Int32Array(n).fill(-1)
    const queue = [start]
    dist[start] = 0
    let count = 0
    for (let head = 0; head < queue.length; head++) {
      const a = queue[head]!
      if (dist[a]! >= moves) continue
      for (let b = 0; b < n; b++) {
        if (b === avoid || !this.has(a, b) || dist[b] !== -1) continue
        dist[b] = dist[a]! + 1
        count++
        queue.push(b)
      }
    }
    return count
  }

  /** Island pairs joined by a lane either way, a < b. */
  corridors(): [number, number][] {
    if (this.corridorList) return this.corridorList
    const out: [number, number][] = []
    for (let a = 0; a < this.n; a++) {
      for (let b = a + 1; b < this.n; b++) if (this.has(a, b) || this.has(b, a)) out.push([a, b])
    }
    return this.corridorList = out
  }

  lanes() {
    let count = 0
    for (const v of this.s.adj) count += v
    return count
  }

  twoWay() {
    return this.corridors().filter(([a, b]) => this.has(a, b) && this.has(b, a)).length
  }

  point(i: number): [number, number] {
    return [this.s.xy[2 * i]!, this.s.xy[2 * i + 1]!]
  }

  length(a: number, b: number) {
    const [ax, ay] = this.point(a)
    const [bx, by] = this.point(b)
    return Math.hypot(bx - ax, by - ay)
  }

  /** Corridor pairs whose straight segments properly cross (shared endpoints don't count). */
  crossings(): number {
    const cs = this.corridors()
    let count = 0
    for (let i = 0; i < cs.length; i++) {
      const [a, b] = cs[i]!
      for (let j = i + 1; j < cs.length; j++) {
        const [c, d] = cs[j]!
        if (a === c || a === d || b === c || b === d) continue
        if (segmentsCross(this.point(a), this.point(b), this.point(c), this.point(d))) count++
      }
    }
    return count
  }
}

const orient = (p: [number, number], q: [number, number], r: [number, number]) =>
  Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]))

function segmentsCross(p: [number, number], q: [number, number], r: [number, number], s: [number, number]) {
  return orient(p, q, r) * orient(p, q, s) < 0 && orient(r, s, p) * orient(r, s, q) < 0
}

export function pointSegmentDistance(p: [number, number], a: [number, number], b: [number, number]) {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)
}

/** JSON shape of one generated map. */
export interface GeneratedMap {
  n: number
  seed: number
  score: number
  roles: Role[]
  xy: [number, number][]
  lanes: [number, number][]
  metrics: {
    lanes: number
    corridors: number
    twoWay: number
    crossings: number
    hideawayToPortRoyal: number
    portRoyalToHideaway: number
    loops: Record<Resource, number>
    /** Shortest loop through each market, in market order, never via Hideaway or Port Royal. */
    marketLoops: Record<Resource, number[]>
    /** Shortest such loop that passes through Hideaway or Port Royal. */
    viaBaseLoops: Record<Resource, number>
    /** Islands reachable within 1, 2, 3 moves from each side's base, never via the other side's base. */
    reach: { smugglers: number[]; navy: number[] }
    exits: number[]
    entries: number[]
  }
}

export interface SizeResult {
  n: number
  restarts: number
  /** Restarts meeting every graph rule (ignoring geometry). */
  graphSolved: number
  /** Restarts meeting every rule, geometry included. */
  solved: number
  maps: GeneratedMap[]
}

export interface GeneratorOutput {
  params: { min: number; max: number; restarts: number; iterations: number; seed: number }
  sizes: SizeResult[]
}

export function exportMap(s: State, seed: number, score: number): GeneratedMap {
  const ctx = new Ctx(s)
  const [hideaway] = ctx.of("hideaway")
  const [portRoyal] = ctx.of("portRoyal")
  const lanes: [number, number][] = []
  for (let a = 0; a < s.n; a++) for (let b = 0; b < s.n; b++) if (ctx.has(a, b)) lanes.push([a, b])
  const round = (v: number) => Math.round(v * 1000) / 1000
  return {
    n: s.n,
    seed,
    score: Math.round(score * 100) / 100,
    roles: s.roles,
    xy: Array.from({ length: s.n }, (_, i) => [round(s.xy[2 * i]!), round(s.xy[2 * i + 1]!)]),
    lanes,
    metrics: {
      lanes: ctx.lanes(),
      corridors: ctx.corridors().length,
      twoWay: ctx.twoWay(),
      crossings: ctx.crossings(),
      hideawayToPortRoyal: ctx.from(hideaway!)[portRoyal!]!,
      portRoyalToHideaway: ctx.from(portRoyal!)[hideaway!]!,
      loops: {
        sugar: ctx.loop(ctx.of("sugar")[0]!),
        rum: ctx.loop(ctx.of("rum")[0]!),
        spice: ctx.loop(ctx.of("spice")[0]!)
      },
      marketLoops: {
        sugar: ctx.of("market").map((m) => ctx.loopVia(ctx.of("sugar")[0]!, m, [hideaway!, portRoyal!])),
        rum: ctx.of("market").map((m) => ctx.loopVia(ctx.of("rum")[0]!, m, [hideaway!, portRoyal!])),
        spice: ctx.of("market").map((m) => ctx.loopVia(ctx.of("spice")[0]!, m, [hideaway!, portRoyal!]))
      },
      viaBaseLoops: {
        sugar: ctx.loopViaBase(ctx.of("sugar")[0]!),
        rum: ctx.loopViaBase(ctx.of("rum")[0]!),
        spice: ctx.loopViaBase(ctx.of("spice")[0]!)
      },
      reach: {
        smugglers: [1, 2, 3].map((k) => ctx.reach(hideaway!, k, portRoyal)),
        navy: [1, 2, 3].map((k) => ctx.reach(portRoyal!, k, hideaway))
      },
      exits: Array.from({ length: s.n }, (_, i) => ctx.outDegree(i)),
      entries: Array.from({ length: s.n }, (_, i) => ctx.inDegree(i))
    }
  }
}
