import { coastRings, ringsToPath } from "~/games/brine/hexmap/coast"
import { GRIDS } from "~/games/brine/hexmap/grids"
import { type Frame, SHEET_SIZE } from "~/games/brine/hexmap/lattice"
import { SAVED, savedLand } from "~/games/brine/hexmap/spec"
import { cellEdges, drawnEdges, shapes } from "~/games/brine/hexmap/warp"
import type { Pt } from "~/shared/map/geometry"

/**
 * The zone map's printed art, shared by the editor and the print pages: sparse dashed sea that stops
 * short of the coast, two ripple lines round every shore, zone borders under white land, and the
 * frame. Drawn in sheet mm (0–SHEET_SIZE); `id` prefixes the clip so several copies can share a page.
 *
 * Plain lines and strokes only: no SVG patterns or masks, which Chrome's print path drops (the masked
 * ripple fills printed as flat grey sea). Ripples are stacked strokes of the coast, wide to narrow,
 * alternating white and grey, so each grey ring survives as a thin line at its distance offshore.
 */

export const GREY = { dark: "#4d4d4d", mid: "#737373", light: "#a3a3a3", faint: "#d4d4d4" }

/** Coast ripple lines: distances off the shore, in mm, and line weight. */
const RIPPLES = [4.5, 2] as const
const RIPPLE_WEIGHT = 0.35
/** Clear water between the coast and where the dashes start. */
const CLEAR = 6.5

/** Sea dashes: rows this far apart, every other row shifted, phased to the sheet so strips line up. */
const ROW = 5
const DASH = "7 5"
const DASH_SHIFT = 6

const SEA_ROWS = Array.from({ length: Math.floor(SHEET_SIZE / ROW) }, (_, k) => ({ y: ROW / 2 + k * ROW, odd: k % 2 === 1 }))

export function ZoneMapArt({ id, coast, edges, frame }: { id: string; coast: string; edges: [Pt, Pt][]; frame: Frame }) {
  const box = { x: frame.x, y: frame.y, width: frame.width, height: frame.height }
  const ring = (width: number, stroke: string) => (
    <path d={coast} fill="none" stroke={stroke} strokeWidth={width} strokeLinejoin="round" />
  )
  return (
    <g>
      <defs>
        <clipPath id={`${id}-board`}>
          <rect {...box} />
        </clipPath>
      </defs>
      {/* Zones are a sea-only idea: drawn under the land, which hides them. */}
      <g clipPath={`url(#${id}-board)`}>
        <g stroke={GREY.light} strokeWidth={0.35} strokeDasharray={DASH}>
          {SEA_ROWS.filter(({ y }) => y >= frame.y && y <= frame.y + frame.height).map(({ y, odd }) => (
            <line key={y} x1={0} y1={y} x2={SHEET_SIZE} y2={y} strokeDashoffset={odd ? DASH_SHIFT : 0} />
          ))}
        </g>
        {ring(2 * CLEAR, "white")}
        {RIPPLES.map((d) => (
          <g key={d}>
            {ring(2 * d + RIPPLE_WEIGHT, GREY.light)}
            {ring(2 * d - RIPPLE_WEIGHT, "white")}
          </g>
        ))}
        {edges.map(([a, b], k) => (
          <line key={k} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GREY.mid} strokeWidth={0.6} />
        ))}
        <path d={coast} fill="white" fillRule="evenodd" stroke={GREY.dark} strokeWidth={0.8} strokeLinejoin="round" />
      </g>
      <rect {...box} fill="none" stroke={GREY.dark} strokeWidth={0.8} />
    </g>
  )
}

/** The saved map (`hexmap/hexmap.json`) as art inputs: its land, on its last-shown grid. */
export function savedZoneArt() {
  const grid = GRIDS[SAVED.grid]
  const layout = SAVED.layouts[SAVED.grid]
  const coast = ringsToPath(coastRings(savedLand(SAVED) ?? new Set()))
  const edges = drawnEdges(cellEdges(shapes(grid, layout.corners)), new Set(layout.dissolved))
  return { coast, edges, frame: grid.frame }
}
