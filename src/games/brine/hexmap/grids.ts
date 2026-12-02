import { type Pt, ringArea } from "~/shared/map/geometry"
import {
  BOARD_SIZE,
  CENTER,
  clipToFrame,
  type Frame,
  HEX_R,
  HEX_WIDTH,
  SQUARE_FRAME,
  SUBDIVISIONS,
  vertexKey,
  vertexPoint,
  ZONE
} from "./lattice"

/**
 * Zone grids laid over the land: ZONE-wide pointy-top hexes (6 winds: NE NW SE SW E W) or ZONE squares
 * (4 winds: N E S W). Either way a cell is a polygon of shared corners, so corners can be dragged
 * (`warp.ts`) without changing who neighbours whom.
 */

export type GridId = "hex" | "square"

export type Cell = {
  key: string
  center: Pt
  /** Corner keys, clockwise on screen. Shared corners share keys. */
  cornerKeys: string[]
  /** Share of an undistorted cell left after clipping to the frame; under 1 means an edge sliver. */
  fraction: number
  /** Keys of neighbouring cells that exist on the board. */
  neighbours: string[]
}

export type Corner = {
  key: string
  home: Pt
  cells: string[]
  /** Corners on the frame slide along it ("x" or "y" is the free axis); frame corners never move. */
  slide: "free" | "x" | "y" | "fixed"
}

export type Grid = {
  id: GridId
  name: string
  frame: Frame
  cellArea: number
  /** How far a corner may leave home, in mm. */
  maxShift: number
  cells: readonly Cell[]
  cellByKey: ReadonlyMap<string, Cell>
  corners: readonly Corner[]
  cornerByKey: ReadonlyMap<string, Corner>
}

function build(
  id: GridId,
  name: string,
  frame: Frame,
  cellArea: number,
  maxShift: number,
  raw: { key: string; center: Pt; corners: { key: string; home: Pt }[]; neighbourKeys: string[] }[]
): Grid {
  const cells: Cell[] = []
  const corners = new Map<string, Corner>()
  for (const c of raw) {
    const clipped = clipToFrame(c.corners.map((k) => k.home), frame)
    const fraction = clipped.length < 3 ? 0 : ringArea(clipped) / cellArea
    if (fraction < 0.005) continue
    cells.push({
      key: c.key,
      center: c.center,
      cornerKeys: c.corners.map((k) => k.key),
      fraction,
      neighbours: c.neighbourKeys
    })
    for (const { key, home } of c.corners) {
      const corner = corners.get(key)
      if (corner !== undefined) corner.cells.push(c.key)
      else corners.set(key, { key, home, cells: [c.key], slide: slideOf(home, frame) })
    }
  }
  const keys = new Set(cells.map((c) => c.key))
  for (const cell of cells) cell.neighbours = cell.neighbours.filter((k) => keys.has(k))
  return {
    id,
    name,
    frame,
    cellArea,
    maxShift,
    cells,
    cellByKey: new Map(cells.map((c) => [c.key, c])),
    corners: [...corners.values()],
    cornerByKey: corners
  }
}

function slideOf([x, y]: Pt, f: Frame): Corner["slide"] {
  const near = (a: number, b: number) => Math.abs(a - b) < 0.01
  const onX = near(x, f.x) || near(x, f.x + f.width)
  const onY = near(y, f.y) || near(y, f.y + f.height)
  return onX && onY ? "fixed" : onX ? "y" : onY ? "x" : "free"
}

/**
 * Hexes: the board's width, with the top and bottom edges on the points of the rows beyond (5 radii from the
 * centre row), so no row pokes in as a sliver of a tip. Hex (q, r) is centred on lattice vertex
 * q·(2N, −N) + r·(N, N); its corners are lattice vertices N steps out.
 */
export const HEX_GRID: Grid = (() => {
  const n = SUBDIVISIONS
  const frame: Frame = {
    x: CENTER[0] - BOARD_SIZE / 2,
    y: CENTER[1] - 5 * HEX_R,
    width: BOARD_SIZE,
    height: 10 * HEX_R
  }
  const cornerOffsets = [[0, -n], [n, -n], [n, 0], [0, n], [-n, n], [-n, 0]] as const
  const axial = [[1, -1], [1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1]] as const
  const span = Math.ceil(BOARD_SIZE / HEX_WIDTH) + 1
  const raw = []
  for (let q = -span * 2; q <= span * 2; q++) {
    for (let r = -span; r <= span; r++) {
      const [ci, cj] = [2 * n * q + n * r, -n * q + n * r]
      raw.push({
        key: `${q},${r}`,
        center: vertexPoint(ci, cj),
        corners: cornerOffsets.map(([di, dj]) => ({
          key: vertexKey(ci + di, cj + dj),
          home: vertexPoint(ci + di, cj + dj)
        })),
        neighbourKeys: axial.map(([dq, dr]) => `${q + dq},${r + dr}`)
      })
    }
  }
  return build("hex", "Hex", frame, (Math.sqrt(3) / 2) * HEX_WIDTH ** 2, HEX_R / 2, raw)
})()

/** Squares: 6×6 filling the board square, so tile cuts at whole zones run along grid lines. */
export const SQUARE_GRID: Grid = (() => {
  const side = ZONE
  const n = Math.round(BOARD_SIZE / side)
  const f = SQUARE_FRAME
  const at = (i: number, j: number): Pt => [f.x + i * side, f.y + j * side]
  const raw = []
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      raw.push({
        key: `${c},${r}`,
        center: [f.x + (c + 0.5) * side, f.y + (r + 0.5) * side] as Pt,
        corners: [[c, r], [c + 1, r], [c + 1, r + 1], [c, r + 1]].map(([i, j]) => ({
          key: `s${i},${j}`,
          home: at(i!, j!)
        })),
        neighbourKeys: [`${c},${r - 1}`, `${c + 1},${r}`, `${c},${r + 1}`, `${c - 1},${r}`]
      })
    }
  }
  return build("square", "Square", f, side * side, (side / Math.SQRT2) / 2, raw)
})()

export const GRIDS: Record<GridId, Grid> = { hex: HEX_GRID, square: SQUARE_GRID }
