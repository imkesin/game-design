import { type Pt, ringArea } from "~/shared/map/geometry"
import { BOARD_SIZE, clipToFrame, type Frame, SQUARE_FRAME, ZONE } from "./lattice"

/**
 * The zone grid laid over the land: ZONE squares, 4 winds (N E S W). A cell is a polygon of shared
 * corners, so corners can be dragged (`warp.ts`) without changing who neighbours whom. (Hexes were
 * tried alongside and dropped, 2026-12-04.)
 */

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

/** 6×6 squares filling the board square, so tile cuts at whole zones run along grid lines. */
export const GRID: Grid = (() => {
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
  return build(f, side * side, (side / Math.SQRT2) / 2, raw)
})()
