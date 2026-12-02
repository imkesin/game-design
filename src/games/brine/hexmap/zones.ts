import type { Pt } from "~/shared/map/geometry"
import type { Grid } from "./grids"
import { VERTEX_BY_KEY, VERTEX_NEIGHBOURS, vertexKey } from "./lattice"
import { distanceToSegment, type Edge, inside, type Shape } from "./warp"

/**
 * Sea zones: one connected body of water inside a group of cells joined across dissolved borders.
 * Land can cut a group into several bodies (a strait between two islands is its own zone), so water
 * is traced dot to dot on the land lattice: two neighbouring sea dots in the group are one body.
 * Numbers run in reading order, by group (its first cell on the undistorted grid), then by each
 * body's topmost dot, so they shift only when a dissolve or a repaint changes which bodies exist.
 */

export type Zone = {
  number: number
  cells: string[]
  /** The body's sea dots, including dots on its rim shared with neighbouring zones. */
  vertices: string[]
  /** Open water for the label: the body's sea dot farthest from land and from its borders. */
  label: Pt
}

export function seaZones(
  grid: Grid,
  shapes: ReadonlyMap<string, Shape>,
  edges: readonly Edge[],
  dissolved: ReadonlySet<string>,
  land: ReadonlySet<string>
): Zone[] {
  const parent = new Map(grid.cells.map((c) => [c.key, c.key]))
  const root = (k: string): string => {
    const p = parent.get(k)!
    if (p === k) return k
    const r = root(p)
    parent.set(k, r)
    return r
  }
  for (const e of edges) {
    if (e.cells.length === 2 && dissolved.has(e.key)) parent.set(root(e.cells[0]!), root(e.cells[1]!))
  }
  const groups = new Map<string, string[]>()
  for (const cell of grid.cells) {
    const r = root(cell.key)
    groups.set(r, [...(groups.get(r) ?? []), cell.key])
  }

  const landPoints = [...land].flatMap((k) => {
    const v = VERTEX_BY_KEY.get(k)
    return v === undefined ? [] : [v.p]
  })
  const firstCell = (cells: string[]) =>
    cells.map((k) => grid.cellByKey.get(k)!.center).reduce((a, b) =>
      b[1] < a[1] - 0.01 || (Math.abs(b[1] - a[1]) <= 0.01 && b[0] < a[0]) ? b : a
    )
  const readingOrder = (a: Pt, b: Pt) => (Math.abs(a[1] - b[1]) > 0.01 ? a[1] - b[1] : a[0] - b[0])

  const bodies = [...groups.values()]
    .sort((a, b) => readingOrder(firstCell(a), firstCell(b)))
    .flatMap((cells) =>
      waterBodies(cells, shapes, land)
        .map((vertices) => ({ cells, vertices, top: topmost(vertices) }))
        .sort((a, b) => readingOrder(a.top, b.top))
    )
  return bodies.map(({ cells, vertices }, k) => ({
    number: k + 1,
    cells,
    vertices,
    label: labelSpot(cells, vertices, edges, dissolved, landPoints)
  }))
}

/**
 * The group's sea dots split into connected bodies. A body counts only if some dot of it lies inside
 * the group's cells, not just on their rim: a rim-only body is the edge of a neighbour's water.
 */
function waterBodies(cells: string[], shapes: ReadonlyMap<string, Shape>, land: ReadonlySet<string>): string[][] {
  const polys = cells.map((k) => shapes.get(k)!.corners)
  const sea = new Set(cells.flatMap((k) => shapes.get(k)!.vertices).filter((k) => !land.has(k)))
  const seen = new Set<string>()
  const out: string[][] = []
  for (const start of sea) {
    if (seen.has(start)) continue
    const body: string[] = []
    const queue = [start]
    seen.add(start)
    while (queue.length > 0) {
      const key = queue.pop()!
      body.push(key)
      const { i, j } = VERTEX_BY_KEY.get(key)!
      for (const [di, dj] of VERTEX_NEIGHBOURS) {
        const next = vertexKey(i + di, j + dj)
        if (sea.has(next) && !seen.has(next)) {
          seen.add(next)
          queue.push(next)
        }
      }
    }
    if (body.some((k) => polys.some((poly) => inside(VERTEX_BY_KEY.get(k)!.p, poly)))) out.push(body)
  }
  return out
}

const topmost = (vertices: string[]) =>
  vertices.map((k) => VERTEX_BY_KEY.get(k)!.p).reduce((a, b) => (b[1] < a[1] || (b[1] === a[1] && b[0] < a[0]) ? b : a))

function labelSpot(
  cells: string[],
  vertices: string[],
  edges: readonly Edge[],
  dissolved: ReadonlySet<string>,
  landPoints: readonly Pt[]
): Pt {
  const mine = new Set(cells)
  const rim = edges.filter((e) => !dissolved.has(e.key) && e.cells.some((c) => mine.has(c)))
  let best: Pt = VERTEX_BY_KEY.get(vertices[0]!)!.p
  let bestScore = -1
  for (const key of vertices) {
    const p = VERTEX_BY_KEY.get(key)!.p
    let score = Infinity
    for (const e of rim) score = Math.min(score, distanceToSegment(p, e.a, e.b))
    for (const q of landPoints) {
      if (score <= bestScore) break
      score = Math.min(score, Math.hypot(p[0] - q[0], p[1] - q[1]))
    }
    if (score > bestScore) [best, bestScore] = [p, score]
  }
  return best
}

/** The zone under `p`: among the bodies in the group of the cell under it, the one with the nearest dot. */
export function zoneAt(zones: readonly Zone[], cellUnder: string | undefined, p: Pt): Zone | undefined {
  if (cellUnder === undefined) return undefined
  let best: Zone | undefined
  let bestD = Infinity
  for (const zone of zones) {
    if (!zone.cells.includes(cellUnder)) continue
    for (const key of zone.vertices) {
      const q = VERTEX_BY_KEY.get(key)!.p
      const d = Math.hypot(p[0] - q[0], p[1] - q[1])
      if (d < bestD) [best, bestD] = [zone, d]
    }
  }
  return best
}

/** The zone a hint end names: the body holding that dot, within the group of the cell that holds it. */
export const zoneOfDot = (zones: readonly Zone[], cell: string, dot: string) =>
  zones.find((z) => z.cells.includes(cell) && z.vertices.includes(dot))
