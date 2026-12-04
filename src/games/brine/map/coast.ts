import { pointKey, type Pt, round, stitch } from "~/shared/map/geometry"
import { RANGE, VERTEX_NEIGHBOURS, vertexKey, vertexPoint } from "./lattice"

/**
 * Coastlines from painted lattice vertices: marching triangles over a lightly smoothed field, then
 * Chaikin rounding. The field weights a vertex's own paint above its neighbours' (0.6 vs 0.4), so it
 * never crosses the 0.5 threshold against its paint: every land vertex stays inside land, every sea
 * vertex in water, and a cell's label always agrees with the art.
 */

const THRESHOLD = 0.5
const SMOOTHING = 3

function field(land: ReadonlySet<string>) {
  const cache = new Map<string, number>()
  const has = (i: number, j: number) => (land.has(vertexKey(i, j)) ? 1 : 0)
  return (i: number, j: number) => {
    const key = vertexKey(i, j)
    let v = cache.get(key)
    if (v === undefined) {
      const around = VERTEX_NEIGHBOURS.reduce((sum, [di, dj]) => sum + has(i + di, j + dj), 0)
      v = 0.6 * has(i, j) + (0.4 * around) / 6
      cache.set(key, v)
    }
    return v
  }
}

function chaikin(ring: Pt[]): Pt[] {
  const out: Pt[] = []
  ring.forEach((a, k) => {
    const b = ring[(k + 1) % ring.length]!
    out.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]])
    out.push([0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]])
  })
  return out
}

/** Closed, smoothed coast rings. Fill them even-odd so lakes come out as holes. */
export function coastRings(land: ReadonlySet<string>): Pt[][] {
  const v = field(land)
  const segments: [Pt, Pt][] = []

  const crossing = (a: [number, number], b: [number, number]): Pt => {
    // Canonical order, so both triangles sharing this edge compute the identical point.
    const [p, q] = vertexKey(...a) < vertexKey(...b) ? [a, b] : [b, a]
    const [vp, vq] = [v(...p), v(...q)]
    const t = (THRESHOLD - vp) / (vq - vp)
    const [pp, pq] = [vertexPoint(...p), vertexPoint(...q)]
    return [round(pp[0] + t * (pq[0] - pp[0])), round(pp[1] + t * (pq[1] - pp[1]))]
  }

  const triangle = (tri: [number, number][]) => {
    const inside = tri.map((c) => v(...c) > THRESHOLD)
    if (inside.every(Boolean) || !inside.some(Boolean)) return
    const points: Pt[] = []
    for (let k = 0; k < 3; k++) {
      if (inside[k] !== inside[(k + 1) % 3]) points.push(crossing(tri[k]!, tri[(k + 1) % 3]!))
    }
    if (points.length === 2) segments.push([points[0]!, points[1]!])
  }

  // Two rings past the paintable margin are always sea, so every coast closes.
  for (let i = -RANGE.i - 2; i < RANGE.i + 2; i++) {
    for (let j = -RANGE.j - 2; j < RANGE.j + 2; j++) {
      triangle([[i, j], [i + 1, j], [i, j + 1]])
      triangle([[i + 1, j], [i + 1, j + 1], [i, j + 1]])
    }
  }

  return stitch(segments)
    .filter((chain) => chain.length > 3 && pointKey(chain[0]!) === pointKey(chain[chain.length - 1]!))
    .map((chain) => {
      let ring = chain.slice(0, -1)
      for (let k = 0; k < SMOOTHING; k++) ring = chaikin(ring)
      return ring
    })
}

export const ringsToPath = (rings: readonly Pt[][]) =>
  rings
    .map((ring) => ring.map((p, k) => `${k === 0 ? "M" : "L"}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(" ") + " Z")
    .join(" ")
