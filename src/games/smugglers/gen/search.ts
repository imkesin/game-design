import { type Score, score } from "./constraints.ts"
import { Ctx, rolesFor, spacing, type State } from "./graph.ts"

/** Seeded PRNG (mulberry32), so a run is reproducible from its seed. */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Rand = () => number

const clone = (s: State): State => ({ n: s.n, roles: s.roles, xy: s.xy.slice(), adj: s.adj.slice() })
const clamp = (v: number) => Math.min(1, Math.max(0, v))

/** Other islands ordered nearest first. */
function nearest(s: State, i: number): number[] {
  const d = (j: number) => Math.hypot(s.xy[2 * j]! - s.xy[2 * i]!, s.xy[2 * j + 1]! - s.xy[2 * i + 1]!)
  return Array.from({ length: s.n }, (_, j) => j).filter((j) => j !== i).sort((p, q) => d(p) - d(q))
}

/** A target for a lane from `i`, biased toward near islands so lanes stay short. */
function nearTarget(s: State, i: number, rand: Rand) {
  const order = nearest(s, i)
  return order[Math.floor(rand() ** 2 * order.length)]!
}

function lanes(s: State): [number, number][] {
  const out: [number, number][] = []
  for (let a = 0; a < s.n; a++) for (let b = 0; b < s.n; b++) if (s.adj[a * s.n + b]) out.push([a, b])
  return out
}

function initial(n: number, rand: Rand): State {
  const s: State = { n, roles: rolesFor(n), xy: new Float64Array(2 * n), adj: new Uint8Array(n * n) }
  for (let i = 0; i < 2 * n; i++) s.xy[i] = rand()
  for (let a = 0; a < n; a++) for (const b of nearest(s, a).slice(0, 2)) s.adj[a * n + b] = 1
  return s
}

function propose(s: State, rand: Rand, heat: number): State {
  const t = clone(s)
  const { n } = t
  const r = rand()
  const all = lanes(t)
  const pick = <T>(xs: T[]) => xs[Math.floor(rand() * xs.length)]!
  if (r < 0.3) {
    const i = Math.floor(rand() * n)
    const step = spacing(n) * (0.03 + 0.4 * heat)
    t.xy[2 * i] = clamp(t.xy[2 * i]! + (rand() * 2 - 1) * step)
    t.xy[2 * i + 1] = clamp(t.xy[2 * i + 1]! + (rand() * 2 - 1) * step)
  } else if (r < 0.38) {
    const i = Math.floor(rand() * n)
    const j = Math.floor(rand() * n)
    for (const k of [0, 1]) {
      const v = t.xy[2 * i + k]!
      t.xy[2 * i + k] = t.xy[2 * j + k]!
      t.xy[2 * j + k] = v
    }
  } else if (r < 0.58 && all.length) {
    const [a, b] = pick(all)
    const c = nearTarget(t, a, rand)
    t.adj[a * n + b] = 0
    t.adj[a * n + c] = 1
  } else if (r < 0.7) {
    const a = Math.floor(rand() * n)
    t.adj[a * n + nearTarget(t, a, rand)] = 1
  } else if (r < 0.82 && all.length) {
    const [a, b] = pick(all)
    t.adj[a * n + b] = 0
  } else if (r < 0.91 && all.length) {
    const [a, b] = pick(all)
    t.adj[a * n + b] = 0
    t.adj[b * n + a] = 1
  } else if (all.length) {
    const [a, b] = pick(all)
    t.adj[b * n + a] = t.adj[b * n + a] ? 0 : 1
  }
  return t
}

export interface Run {
  state: State
  score: Score
}

/** Simulated annealing over lanes and positions together, for `n` islands. */
export function anneal(n: number, seed: number, iterations: number): Run {
  const rand = rng(seed)
  let cur = initial(n, rand)
  let curScore = score(new Ctx(cur))
  let best = { state: cur, score: curScore }
  const T0 = 50
  const T1 = 0.02
  for (let it = 0; it < iterations; it++) {
    const frac = it / iterations
    const T = T0 * (T1 / T0) ** frac
    const next = propose(cur, rand, 1 - frac)
    const nextScore = score(new Ctx(next))
    const delta = nextScore.total - curScore.total
    if (delta <= 0 || rand() < Math.exp(-delta / T)) {
      cur = next
      curScore = nextScore
      if (curScore.total < best.score.total) best = { state: cur, score: curScore }
    }
  }
  return best
}
