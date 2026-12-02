import type { Pt } from "~/shared/map/geometry"
import { clipToBoard, FULL_AREA, HEX_BY_KEY, HEX_R, type Hex, HEXES, type Merges, STEP, VERTICES, vertexPoint } from "./lattice"

/**
 * Hand-warped hexes: every hex corner (shared by up to 3 hexes) can be dragged off its regular spot,
 * at most MAX_SHIFT. Adjacency never changes, so each hex keeps its 6 neighbours and the winds still
 * mean the same neighbour. Land doesn't move: a hex's dots are whichever land-lattice vertices fall
 * inside its warped outline, or within half a STEP of it, so a dot on a border counts for both sides
 * (on the regular grid that's exactly the rim dots).
 */

export type Offset = readonly [number, number]
export type CornerOffsets = Readonly<Record<string, Offset>>

export const MAX_SHIFT = HEX_R / 2

export type Corner = { key: string; home: Pt; hexes: string[] }

export const CORNERS: readonly Corner[] = (() => {
  const byKey = new Map<string, Corner>()
  for (const hex of HEXES) {
    for (const key of hex.cornerKeys) {
      const corner = byKey.get(key)
      if (corner !== undefined) corner.hexes.push(hex.key)
      else {
        const [i, j] = key.split(",").map(Number) as [number, number]
        byKey.set(key, { key, home: vertexPoint(i, j), hexes: [hex.key] })
      }
    }
  }
  return [...byKey.values()]
})()
const CORNER_BY_KEY = new Map(CORNERS.map((c) => [c.key, c]))

export function cornerPoint(key: string, offsets: CornerOffsets): Pt {
  const home = CORNER_BY_KEY.get(key)!.home
  const [dx, dy] = offsets[key] ?? [0, 0]
  return [home[0] + dx, home[1] + dy]
}

/** Caps an offset at MAX_SHIFT, keeping its direction. */
export function clampOffset([dx, dy]: Offset): Offset {
  const d = Math.hypot(dx, dy)
  return d <= MAX_SHIFT ? [dx, dy] : [(dx * MAX_SHIFT) / d, (dy * MAX_SHIFT) / d]
}

export type Shape = { hex: Hex; corners: Pt[]; clipped: Pt[]; vertices: string[] }

function inside([x, y]: Pt, poly: readonly Pt[]) {
  let c = false
  for (let k = 0; k < poly.length; k++) {
    const [x1, y1] = poly[k]!
    const [x2, y2] = poly[(k + 1) % poly.length]!
    if (y1 > y !== y2 > y && x1 + ((y - y1) * (x2 - x1)) / (y2 - y1) > x) c = !c
  }
  return c
}

function distanceToSegment([x, y]: Pt, [x1, y1]: Pt, [x2, y2]: Pt) {
  const [dx, dy] = [x2 - x1, y2 - y1]
  const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy))
}

const nearRim = (p: Pt, poly: readonly Pt[]) =>
  poly.some((a, k) => distanceToSegment(p, a, poly[(k + 1) % poly.length]!) <= STEP / 2)

const ON_BOARD = VERTICES.filter((v) => v.onBoard)

function shapeOf(hex: Hex, offsets: CornerOffsets): Shape {
  const corners = hex.cornerKeys.map((k) => cornerPoint(k, offsets))
  const xs = corners.map((c) => c[0])
  const ys = corners.map((c) => c[1])
  const [x0, x1, y0, y1] = [Math.min(...xs) - STEP, Math.max(...xs) + STEP, Math.min(...ys) - STEP, Math.max(...ys) + STEP]
  const vertices = ON_BOARD
    .filter(({ p }) => p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1)
    .filter(({ p }) => inside(p, corners) || nearRim(p, corners))
    .map((v) => v.key)
  return { hex, corners, clipped: clipToBoard(corners), vertices }
}

export function shapes(offsets: CornerOffsets): Map<string, Shape> {
  return new Map(HEXES.map((h) => [h.key, shapeOf(h, offsets)]))
}

/** Sea: no land. Coast: land and water, sailable. Land: no water, not sailable. */
export type HexKind = "sea" | "coast" | "land"

export function hexKind(shape: Shape, land: ReadonlySet<string>): HexKind {
  const count = shape.vertices.filter((k) => land.has(k)).length
  return count === 0 ? "sea" : count === shape.vertices.length ? "land" : "coast"
}

const merged = (merges: Merges, a: string, b: string) => merges[a] === b || merges[b] === a

/** Every hex border once (keyed by its two corners), minus the ones a merge erases. */
export function hexEdges(all: Map<string, Shape>, merges: Merges): [Pt, Pt][] {
  const owners = new Map<string, { edge: [Pt, Pt]; hexes: string[] }>()
  for (const { hex, corners } of all.values()) {
    hex.cornerKeys.forEach((a, k) => {
      const b = hex.cornerKeys[(k + 1) % 6]!
      const key = a < b ? `${a}|${b}` : `${b}|${a}`
      const entry = owners.get(key)
      if (entry === undefined) owners.set(key, { edge: [corners[k]!, corners[(k + 1) % 6]!], hexes: [hex.key] })
      else entry.hexes.push(hex.key)
    })
  }
  return [...owners.values()]
    .filter(({ hexes: [a, b] }) => b === undefined || !merged(merges, a!, b))
    .map(({ edge }) => edge)
}

/** The hex whose warped outline holds `p`, else the one with the nearest centre. */
export function shapeAt(all: Map<string, Shape>, p: Pt): Shape | undefined {
  let best: Shape | undefined
  let bestD = Infinity
  for (const shape of all.values()) {
    if (inside(p, shape.corners)) return shape
    const d = (shape.hex.center[0] - p[0]) ** 2 + (shape.hex.center[1] - p[1]) ** 2
    if (d < bestD) [best, bestD] = [shape, d]
  }
  return best
}

const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

function segmentsCross(a: Pt, b: Pt, c: Pt, d: Pt) {
  const [d1, d2, d3, d4] = [cross(c, d, a), cross(c, d, b), cross(a, b, c), cross(a, b, d)]
  return d1 * d2 < 0 && d3 * d4 < 0
}

/** Same winding as a regular hex, no edges crossing, and not collapsed. */
function healthy(corners: readonly Pt[]) {
  const signed = corners.reduce((sum, a, k) => {
    const b = corners[(k + 1) % corners.length]!
    return sum + a[0] * b[1] - b[0] * a[1]
  }, 0) / 2
  if (signed < FULL_AREA * 0.25) return false
  for (let i = 0; i < 6; i++) {
    for (let j = i + 2; j < 6; j++) {
      if (i === 0 && j === 5) continue
      if (segmentsCross(corners[i]!, corners[(i + 1) % 6]!, corners[j]!, corners[(j + 1) % 6]!)) return false
    }
  }
  return true
}

/** Whether every hex around `key` stays a sound polygon with these offsets. */
export function validAround(key: string, offsets: CornerOffsets): boolean {
  return CORNER_BY_KEY.get(key)!.hexes.every((h) => {
    const hex = HEX_BY_KEY.get(h)!
    return healthy(hex.cornerKeys.map((k) => cornerPoint(k, offsets)))
  })
}
