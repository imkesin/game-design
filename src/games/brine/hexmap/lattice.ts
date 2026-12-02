import { type Pt, round } from "~/shared/map/geometry"

/**
 * The land lattice for the zone-board experiment (2026-12-02): land is painted on a fine triangular
 * lattice of dots, independent of the zone grid laid over it (hexes or squares, see `grids.ts`). The
 * lattice is sized so a ZONE-wide pointy-top hex splits exactly into 6 equilateral triangles, each into
 * SUBDIVISIONS² more, so on the undistorted hex grid every hex corner and border lands on dots.
 *
 * Lattice basis: `a` points down-right at 30° (SVG y runs down), `b` straight down; both one STEP
 * long, 60° apart.
 */

const SQ3 = Math.sqrt(3)
export const IN = 25.4

/** A zone's size: a square's side, a hex's flat-to-flat width (2026-12-02: 3in → 4in, for room to play). */
export const ZONE = 4 * IN
/** The board: 6 zones across. */
export const BOARD_SIZE = 6 * ZONE
/** The drawing area: the board plus an inch all round (no longer a print trim; see ZonesPrintPage). */
export const SHEET_SIZE = BOARD_SIZE + 2 * IN

export const HEX_WIDTH = ZONE
export const HEX_R = HEX_WIDTH / SQ3
export const SUBDIVISIONS = 4
export const STEP = HEX_R / SUBDIVISIONS
export const CENTER: Pt = [SHEET_SIZE / 2, SHEET_SIZE / 2]

export type Frame = { x: number; y: number; width: number; height: number }

/** The board square every zone grid lives inside; a grid's own frame may trim it. */
export const SQUARE_FRAME: Frame = {
  x: CENTER[0] - BOARD_SIZE / 2,
  y: CENTER[1] - BOARD_SIZE / 2,
  width: BOARD_SIZE,
  height: BOARD_SIZE
}

export const inFrame = (p: Pt, frame: Frame, margin = 1e-6) =>
  p[0] >= frame.x - margin && p[0] <= frame.x + frame.width + margin
  && p[1] >= frame.y - margin && p[1] <= frame.y + frame.height + margin

export const vertexKey = (i: number, j: number) => `${i},${j}`
export const vertexPoint = (i: number, j: number): Pt => [
  CENTER[0] + STEP * i * (SQ3 / 2),
  CENTER[1] + STEP * (i / 2 + j)
]

/** Lattice neighbours, all one STEP away. */
export const VERTEX_NEIGHBOURS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]] as const

/** Lattice distance (the triangular lattice is a hex grid of points). */
export const latticeDistance = (di: number, dj: number) => Math.max(Math.abs(di), Math.abs(dj), Math.abs(di + dj))

export type Vertex = { key: string; i: number; j: number; p: Pt }

/** Half-range of lattice indices that covers the board plus a margin. */
export const RANGE = {
  i: Math.ceil((BOARD_SIZE / 2 + 2 * STEP) / (STEP * SQ3 / 2)),
  j: Math.ceil((BOARD_SIZE / 2 + 2 * STEP) / STEP + (BOARD_SIZE / 2 + 2 * STEP) / (STEP * SQ3))
}

/**
 * Paintable dots: the whole board square plus one STEP beyond it, so land can run off the edge rather
 * than stopping in a visible ring just inside it. Labels only count dots inside the grid's frame.
 */
export const VERTICES: readonly Vertex[] = (() => {
  const out: Vertex[] = []
  for (let i = -RANGE.i; i <= RANGE.i; i++) {
    for (let j = -RANGE.j; j <= RANGE.j; j++) {
      const p = vertexPoint(i, j)
      if (inFrame(p, SQUARE_FRAME, STEP)) out.push({ key: vertexKey(i, j), i, j, p })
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

/** Sutherland–Hodgman against a frame. */
export function clipToFrame(poly: readonly Pt[], frame: Frame): Pt[] {
  const [x0, x1, y0, y1] = [frame.x, frame.x + frame.width, frame.y, frame.y + frame.height]
  const planes: [(p: Pt) => number, 0 | 1, number][] = [
    [(p) => p[0] - x0, 0, x0],
    [(p) => x1 - p[0], 0, x1],
    [(p) => p[1] - y0, 1, y0],
    [(p) => y1 - p[1], 1, y1]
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
