import { type Pt, ringArea, round } from "~/shared/map/geometry"

/**
 * The hex-board experiment (2026-12-02): pointy-top 3in hexes over an 18in square inscribed on the
 * 20in sheet, hexes clipped at its edge. Land is painted on a finer triangular lattice: each hex
 * splits exactly into 6 equilateral triangles, each into SUBDIVISIONS² more, and the small triangles
 * line up across hex borders. A lattice vertex on a hex border belongs to both hexes, so painting it
 * is what joins land across that border.
 *
 * Lattice basis: `a` points down-right at 30° (SVG y runs down), `b` straight down; both one STEP
 * long, 60° apart. Hex (q, r) is centred on lattice vertex q·(2N, −N) + r·(N, N).
 */

const SQ3 = Math.sqrt(3)
const IN = 25.4

/** The 20×20in quad-fold trim (as `SHEET` in map/map.ts, kept free of its SVG import so Node can load this). */
export const SHEET_SIZE = 20 * IN

export const HEX_WIDTH = 3 * IN
export const HEX_R = HEX_WIDTH / SQ3
export const SUBDIVISIONS = 4
export const STEP = HEX_R / SUBDIVISIONS
export const BOARD_SIZE = 18 * IN
export const CENTER: Pt = [SHEET_SIZE / 2, SHEET_SIZE / 2]
/**
 * 18in wide, but the top and bottom edges sit on the points of the hex rows beyond (5 hex radii from
 * the centre row), so no row is left poking in as a sliver of a tip.
 */
const BOARD_HEIGHT = 10 * HEX_R
export const BOARD = {
  x: CENTER[0] - BOARD_SIZE / 2,
  y: CENTER[1] - BOARD_HEIGHT / 2,
  width: BOARD_SIZE,
  height: BOARD_HEIGHT
}

export const vertexKey = (i: number, j: number) => `${i},${j}`
export const vertexPoint = (i: number, j: number): Pt => [
  CENTER[0] + STEP * i * (SQ3 / 2),
  CENTER[1] + STEP * (i / 2 + j)
]

/** Lattice neighbours, all one STEP away. */
export const VERTEX_NEIGHBOURS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]] as const

/** Lattice distance (the triangular lattice is a hex grid of points). */
export const latticeDistance = (di: number, dj: number) => Math.max(Math.abs(di), Math.abs(dj), Math.abs(di + dj))

const inBoard = (p: Pt, margin: number) =>
  p[0] >= BOARD.x - margin && p[0] <= BOARD.x + BOARD.width + margin
  && p[1] >= BOARD.y - margin && p[1] <= BOARD.y + BOARD.height + margin

export type Vertex = { key: string; i: number; j: number; p: Pt; onBoard: boolean }

/** Half-range of lattice indices that covers the board plus a margin. */
export const RANGE = {
  i: Math.ceil((BOARD_SIZE / 2 + 2 * STEP) / (STEP * SQ3 / 2)),
  j: Math.ceil((BOARD_SIZE / 2 + 2 * STEP) / STEP + (BOARD_SIZE / 2 + 2 * STEP) / (STEP * SQ3))
}

/**
 * Paintable vertices: on the board, plus one STEP beyond it, so land can run off the edge rather than
 * stopping in a visible ring just inside it. Only `onBoard` ones count toward hex labels.
 */
export const VERTICES: readonly Vertex[] = (() => {
  const out: Vertex[] = []
  for (let i = -RANGE.i; i <= RANGE.i; i++) {
    for (let j = -RANGE.j; j <= RANGE.j; j++) {
      const p = vertexPoint(i, j)
      if (inBoard(p, STEP)) out.push({ key: vertexKey(i, j), i, j, p, onBoard: inBoard(p, 1e-6) })
    }
  }
  return out
})()
export const VERTEX_BY_KEY = new Map(VERTICES.map((v) => [v.key, v]))

/** The lattice vertex nearest a board point. */
export function nearestVertex([x, y]: Pt): [number, number] {
  const fi = (x - CENTER[0]) / (STEP * SQ3 / 2)
  const fj = (y - CENTER[1]) / STEP - fi / 2
  let best: [number, number] = [Math.round(fi), Math.round(fj)]
  let bestD = Infinity
  for (const i of [Math.floor(fi), Math.ceil(fi)]) {
    for (const j of [Math.floor(fj), Math.ceil(fj)]) {
      const p = vertexPoint(i, j)
      const d = (p[0] - x) ** 2 + (p[1] - y) ** 2
      if (d < bestD) [best, bestD] = [[i, j], d]
    }
  }
  return best
}

export type Hex = {
  key: string
  q: number
  r: number
  center: Pt
  /** Lattice keys of the six corners (pointy-top, clockwise from the top). Shared corners share keys. */
  cornerKeys: string[]
  /** Share of an undistorted hex left after clipping to the board; under 1 means an edge sliver. */
  fraction: number
  /** Keys of neighbouring hexes that exist on the board. */
  neighbours: string[]
}

export const hexKey = (q: number, r: number) => `${q},${r}`
const AXIAL = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]] as const

/** Corner k as a lattice offset from the centre: hex corners are lattice vertices N steps out. */
const CORNER_OFFSETS = (() => {
  const n = SUBDIVISIONS
  return [[0, -n], [n, -n], [n, 0], [0, n], [-n, n], [-n, 0]] as const
})()

/** Sutherland–Hodgman against the board square. */
export function clipToBoard(poly: readonly Pt[]): Pt[] {
  const planes: [(p: Pt) => number, 0 | 1, number][] = [
    [(p) => p[0] - BOARD.x, 0, BOARD.x],
    [(p) => BOARD.x + BOARD.width - p[0], 0, BOARD.x + BOARD.width],
    [(p) => p[1] - BOARD.y, 1, BOARD.y],
    [(p) => BOARD.y + BOARD.height - p[1], 1, BOARD.y + BOARD.height]
  ]
  let out: Pt[] = [...poly]
  for (const [side, axis, at] of planes) {
    const input = out
    out = []
    input.forEach((cur, k) => {
      const prev = input[(k + input.length - 1) % input.length]!
      const [sc, sp] = [side(cur), side(prev)]
      if (sc >= 0 !== sp >= 0) {
        const t = (at - prev[axis]) / (cur[axis] - prev[axis])
        out.push([round(prev[0] + t * (cur[0] - prev[0])), round(prev[1] + t * (cur[1] - prev[1]))])
      }
      if (sc >= 0) out.push(cur)
    })
    if (out.length === 0) return out
  }
  return out
}

export const FULL_AREA = (SQ3 / 2) * HEX_WIDTH ** 2

export const HEXES: readonly Hex[] = (() => {
  const n = SUBDIVISIONS
  const span = Math.ceil(BOARD_SIZE / HEX_WIDTH) + 1
  const out: Hex[] = []
  for (let q = -span * 2; q <= span * 2; q++) {
    for (let r = -span; r <= span; r++) {
      const [ci, cj] = [2 * n * q + n * r, -n * q + n * r]
      const cornerKeys = CORNER_OFFSETS.map(([di, dj]) => vertexKey(ci + di, cj + dj))
      const clipped = clipToBoard(CORNER_OFFSETS.map(([di, dj]) => vertexPoint(ci + di, cj + dj)))
      const fraction = clipped.length < 3 ? 0 : ringArea(clipped) / FULL_AREA
      if (fraction < 0.005) continue
      out.push({ key: hexKey(q, r), q, r, center: vertexPoint(ci, cj), cornerKeys, fraction, neighbours: [] })
    }
  }
  const keys = new Set(out.map((h) => h.key))
  for (const hex of out) {
    hex.neighbours = AXIAL.map(([dq, dr]) => hexKey(hex.q + dq, hex.r + dr)).filter((k) => keys.has(k))
  }
  return out
})()
export const HEX_BY_KEY = new Map(HEXES.map((h) => [h.key, h]))

export type Merges = Readonly<Record<string, string>>
