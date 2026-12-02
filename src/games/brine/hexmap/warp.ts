import type { Pt } from "~/shared/map/geometry"
import type { Cell, Grid } from "./grids"
import { clipToFrame, inFrame, STEP, VERTICES } from "./lattice"

/**
 * Hand-warped zone grids: every cell corner (shared by up to 3 hexes or 4 squares) can be dragged off
 * its regular spot, at most the grid's maxShift; corners on the frame slide along it. Adjacency never
 * changes, so each cell keeps its neighbours and the winds still mean the same neighbour. Land doesn't
 * move: a cell's dots are whichever land-lattice dots fall inside its warped outline, or within half a
 * STEP of it, so a dot on a border counts for both sides.
 */

export type Offset = readonly [number, number]
export type CornerOffsets = Readonly<Record<string, Offset>>

export function cornerPoint(grid: Grid, key: string, offsets: CornerOffsets): Pt {
  const home = grid.cornerByKey.get(key)!.home
  const [dx, dy] = offsets[key] ?? [0, 0]
  return [home[0] + dx, home[1] + dy]
}

/** Caps an offset at the grid's maxShift (keeping its direction) and pins it to the frame if need be. */
export function clampOffset(grid: Grid, key: string, [dx, dy]: Offset): Offset {
  const slide = grid.cornerByKey.get(key)!.slide
  const [x, y] = slide === "fixed" ? [0, 0] : slide === "x" ? [dx, 0] : slide === "y" ? [0, dy] : [dx, dy]
  const d = Math.hypot(x, y)
  return d <= grid.maxShift ? [x, y] : [(x * grid.maxShift) / d, (y * grid.maxShift) / d]
}

export type Shape = { cell: Cell; corners: Pt[]; clipped: Pt[]; vertices: string[] }

export function inside([x, y]: Pt, poly: readonly Pt[]) {
  let c = false
  for (let k = 0; k < poly.length; k++) {
    const [x1, y1] = poly[k]!
    const [x2, y2] = poly[(k + 1) % poly.length]!
    if (y1 > y !== y2 > y && x1 + ((y - y1) * (x2 - x1)) / (y2 - y1) > x) c = !c
  }
  return c
}

export function distanceToSegment([x, y]: Pt, [x1, y1]: Pt, [x2, y2]: Pt) {
  const [dx, dy] = [x2 - x1, y2 - y1]
  const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy))
}

const nearRim = (p: Pt, poly: readonly Pt[]) =>
  poly.some((a, k) => distanceToSegment(p, a, poly[(k + 1) % poly.length]!) <= STEP / 2)

export function shapes(grid: Grid, offsets: CornerOffsets): Map<string, Shape> {
  const onBoard = VERTICES.filter((v) => inFrame(v.p, grid.frame))
  return new Map(grid.cells.map((cell) => {
    const corners = cell.cornerKeys.map((k) => cornerPoint(grid, k, offsets))
    const xs = corners.map((c) => c[0])
    const ys = corners.map((c) => c[1])
    const [x0, x1, y0, y1] = [
      Math.min(...xs) - STEP,
      Math.max(...xs) + STEP,
      Math.min(...ys) - STEP,
      Math.max(...ys) + STEP
    ]
    const vertices = onBoard
      .filter(({ p }) => p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1)
      .filter(({ p }) => inside(p, corners) || nearRim(p, corners))
      .map((v) => v.key)
    return [cell.key, { cell, corners, clipped: clipToFrame(corners, grid.frame), vertices }]
  }))
}

/** Sea: no land. Coast: land and water, sailable. Land: no water, not sailable. */
export type CellKind = "sea" | "coast" | "land"

export function cellKind(shape: Shape, land: ReadonlySet<string>): CellKind {
  const count = shape.vertices.filter((k) => land.has(k)).length
  return count === 0 ? "sea" : count === shape.vertices.length ? "land" : "coast"
}

/** A border, keyed by its two corners; `cells` holds 1 cell on the board's rim, else 2. */
export type Edge = { key: string; a: Pt; b: Pt; cells: string[] }

/** Every cell border once. */
export function cellEdges(all: Map<string, Shape>): Edge[] {
  const edges = new Map<string, Edge>()
  for (const { cell, corners } of all.values()) {
    const n = cell.cornerKeys.length
    cell.cornerKeys.forEach((a, k) => {
      const b = cell.cornerKeys[(k + 1) % n]!
      const key = a < b ? `${a}|${b}` : `${b}|${a}`
      const edge = edges.get(key)
      if (edge === undefined) edges.set(key, { key, a: corners[k]!, b: corners[(k + 1) % n]!, cells: [cell.key] })
      else edge.cells.push(cell.key)
    })
  }
  return [...edges.values()]
}

/** The borders still drawn: everything not dissolved. */
export const drawnEdges = (edges: readonly Edge[], dissolved: ReadonlySet<string>): [Pt, Pt][] =>
  edges.filter((e) => !dissolved.has(e.key)).map((e) => [e.a, e.b])

/** The border between two cells nearest `p`, within `reach` mm. */
export function edgeAt(edges: readonly Edge[], p: Pt, reach: number): Edge | undefined {
  let best: Edge | undefined
  let bestD = reach
  for (const e of edges) {
    if (e.cells.length < 2) continue
    const d = distanceToSegment(p, e.a, e.b)
    if (d < bestD) [best, bestD] = [e, d]
  }
  return best
}

const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

function segmentsCross(a: Pt, b: Pt, c: Pt, d: Pt) {
  const [d1, d2, d3, d4] = [cross(c, d, a), cross(c, d, b), cross(a, b, c), cross(a, b, d)]
  return d1 * d2 < 0 && d3 * d4 < 0
}

/** Same winding as a regular cell, no edges crossing, and not squashed under a quarter of its size. */
function healthy(corners: readonly Pt[], cellArea: number) {
  const n = corners.length
  const signed = corners.reduce((sum, a, k) => {
    const b = corners[(k + 1) % n]!
    return sum + a[0] * b[1] - b[0] * a[1]
  }, 0) / 2
  if (signed < cellArea * 0.25) return false
  for (let i = 0; i < n; i++) {
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue
      if (segmentsCross(corners[i]!, corners[(i + 1) % n]!, corners[j]!, corners[(j + 1) % n]!)) return false
    }
  }
  return true
}

/** Whether every cell around corner `key` stays a sound polygon with these offsets. */
export function validAround(grid: Grid, key: string, offsets: CornerOffsets): boolean {
  return grid.cornerByKey.get(key)!.cells.every((c) => {
    const cell = grid.cellByKey.get(c)!
    return healthy(cell.cornerKeys.map((k) => cornerPoint(grid, k, offsets)), grid.cellArea)
  })
}
