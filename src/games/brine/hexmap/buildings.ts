import type { Pt } from "~/shared/map/geometry"
import { IN, SQUARE_FRAME } from "./lattice"

/**
 * Building placeholders: 20mm squares with slightly rounded corners, axis-aligned, outline only. Their
 * centres snap to the crossings of a 0.5in grid laid square on the board (so every 1in cell centre is
 * one, and so is every other column of land-lattice dots), and squares never overlap.
 */
export const BUILDING = { size: 20, corner: 2, line: 0.6, step: IN / 2 }

const COLS = Math.round(SQUARE_FRAME.width / BUILDING.step)
const ROWS = Math.round(SQUARE_FRAME.height / BUILDING.step)

/** The grid crossing nearest `p`, kept one step in from the frame so the square stays on the board. */
export function snapBuilding([x, y]: Pt): Pt {
  const snap = (v: number, origin: number, n: number) =>
    origin + Math.min(Math.max(Math.round((v - origin) / BUILDING.step), 1), n - 1) * BUILDING.step
  return [snap(x, SQUARE_FRAME.x, COLS), snap(y, SQUARE_FRAME.y, ROWS)]
}

/** Whether squares centred on `a` and `b` overlap (touching edges don't). */
export const overlapping = (a: Pt, b: Pt) =>
  Math.abs(a[0] - b[0]) < BUILDING.size - 0.01 && Math.abs(a[1] - b[1]) < BUILDING.size - 0.01

/** Whether `p` falls on the square centred on `c`. */
export const onBuilding = (p: Pt, c: Pt) =>
  Math.abs(p[0] - c[0]) <= BUILDING.size / 2 && Math.abs(p[1] - c[1]) <= BUILDING.size / 2

/** The grid's inner lines, for showing it while placing; `major` marks the whole inches. */
export const BUILDING_GRID: { a: Pt; b: Pt; major: boolean }[] = [
  ...Array.from({ length: COLS - 1 }, (_, k) => {
    const x = SQUARE_FRAME.x + (k + 1) * BUILDING.step
    return { a: [x, SQUARE_FRAME.y] as Pt, b: [x, SQUARE_FRAME.y + SQUARE_FRAME.height] as Pt, major: k % 2 === 1 }
  }),
  ...Array.from({ length: ROWS - 1 }, (_, k) => {
    const y = SQUARE_FRAME.y + (k + 1) * BUILDING.step
    return { a: [SQUARE_FRAME.x, y] as Pt, b: [SQUARE_FRAME.x + SQUARE_FRAME.width, y] as Pt, major: k % 2 === 1 }
  })
]
