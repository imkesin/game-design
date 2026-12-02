import { BUILDING } from "~/games/brine/hexmap/buildings"
import { coastRings, ringsToPath } from "~/games/brine/hexmap/coast"
import { GRIDS } from "~/games/brine/hexmap/grids"
import { ANY_WIND, HINT, type HintMarkAt, placeHints } from "~/games/brine/hexmap/hints"
import { CENTER, type Frame, SHEET_SIZE } from "~/games/brine/hexmap/lattice"
import { SAVED, savedLand } from "~/games/brine/hexmap/spec"
import { cellEdges, drawnEdges, shapes } from "~/games/brine/hexmap/warp"
import { seaZones } from "~/games/brine/hexmap/zones"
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

const SEA_ROWS = Array.from(
  { length: Math.floor(SHEET_SIZE / ROW) },
  (_, k) => ({ y: ROW / 2 + k * ROW, odd: k % 2 === 1 })
)

/** Hint mark: the map's wind disc (as the old lane map's badges) on a paper halo, with a short arrow through it. */

export function HintMark({ wind, at: [x, y], angle }: HintMarkAt) {
  const rim = HINT.r + HINT.halo
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <circle r={rim} fill="white" />
      <line x1={-rim - HINT.tail} y1={0} x2={rim + 0.2} y2={0} stroke={GREY.dark} strokeWidth={HINT.line} />
      <path
        d={`M ${rim} ${-HINT.headHalf} L ${rim + HINT.head} 0 L ${rim} ${HINT.headHalf} Z`}
        fill={GREY.dark}
      />
      <circle r={HINT.r} fill={GREY.dark} />
      {wind === ANY_WIND
        ? <path d={COMPASS_STAR} fill="white" transform={`rotate(${-angle})`} />
        : (
          <text
            transform={`rotate(${-angle})`}
            fill="white"
            fontFamily="Georgia, serif"
            fontWeight={700}
            fontSize={wind.length > 1 ? HINT.r * 0.95 : (HINT.r * 4) / 3}
            textAnchor="middle"
            dominantBaseline="central"
          >
            {wind}
          </text>
        )}
    </g>
  )
}

/** "Any wind": a four-point compass star, points on N E S W. */
const COMPASS_STAR = (() => {
  const [outer, inner] = [HINT.r * 0.72, HINT.r * 0.22]
  const points = Array.from({ length: 8 }, (_, k) => {
    const [radius, a] = [k % 2 === 0 ? outer : inner, (k * Math.PI) / 4]
    return `${(radius * Math.sin(a)).toFixed(3)} ${(-radius * Math.cos(a)).toFixed(3)}`
  })
  return `M ${points.join(" L ")} Z`
})()

export function ZoneMapArt(
  { id, coast, edges, frame, hints = [], buildings = [] }: {
    id: string
    coast: string
    edges: [Pt, Pt][]
    frame: Frame
    hints?: HintMarkAt[]
    /** Building placeholder centres, in sheet mm. */
    buildings?: readonly Pt[]
  }
) {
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
      {buildings.map(([x, y], k) => (
        <rect
          key={k}
          x={x - BUILDING.size / 2}
          y={y - BUILDING.size / 2}
          width={BUILDING.size}
          height={BUILDING.size}
          rx={BUILDING.corner}
          fill="white"
          stroke={GREY.dark}
          strokeWidth={BUILDING.line}
        />
      ))}
      {hints.map((h, k) => <HintMark key={k} {...h} />)}
    </g>
  )
}

/** The saved map (`hexmap/hexmap.json`) as art inputs: its land, on its last-shown grid. */
export function savedZoneArt() {
  const grid = GRIDS[SAVED.grid]
  const layout = SAVED.layouts[SAVED.grid]
  const land = savedLand(SAVED) ?? new Set<string>()
  const coast = ringsToPath(coastRings(land))
  const dissolved = new Set(layout.dissolved)
  const all = shapes(grid, layout.corners)
  const borders = cellEdges(all)
  const edges = drawnEdges(borders, dissolved)
  const zones = seaZones(grid, all, borders, dissolved, land)
  const hints = placeHints(zones, all, borders, grid.frame, layout.hints).flatMap((m) => m ?? [])
  const buildings = (SAVED.buildings ?? []).map(([dx, dy]): Pt => [CENTER[0] + dx, CENTER[1] + dy])
  return { coast, edges, frame: grid.frame, hints, buildings }
}
