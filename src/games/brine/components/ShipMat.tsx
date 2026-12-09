import { COLOR } from "~/games/brine/colors"
import { parseMarkFile } from "~/games/brine/components/cardMarks"
import { MARK_FILES } from "~/games/brine/marks"
import { FONT } from "~/games/brine/type"
import { css } from "~/generated/styled-system/css"
import { useLayoutEffect, useRef } from "react"

/**
 * A smuggler's ship mat, number-line version (2026-12-03), in `--u` mm: one number line on a gentle
 * arc, notched at each station, a cargo square up top for hull capacity and a dot below for sail
 * strength (where a tall cylinder stands). The dial is the whole mat since 2026-12-04: the tableau's
 * tuck columns were parked with Two Generals.
 */

const frame = css({
  boxSizing: "border-box",
  display: "grid",
  gridTemplateAreas: `"line"`,
  placeItems: "center",
  background: "white",
  outlineWidth: "0.25mm",
  outlineStyle: "solid",
  outlineColor: "#737373"
})

/**
 * The number line (mm): `count` stations spread evenly along an arc of `radius`, bowed up through
 * `sweep` degrees, each a notch square to the arc. Out (up), a stalk `drop` long to a square that fits a
 * 10mm cube; squares sit on the outside, so they fan apart. In (down), a stalk `rise` long ending in
 * a dot; the cylinder (`cylinder` across) stands on it. Numbers sit past the dots, clear of the
 * cylinder; the starting one, on station `start` (1-based), is a white numeral on an ink `badge`
 * disc, like the wind marks. Only stations in `dots` (1-based, inclusive) get that
 * half of the notch, so sails start above the smallest hull; only those in `numbers` are numbered,
 * counting up from `firstLabel`. `hull` gives each station's squares from the first, stacked outward
 * a stalk apart; stations past its end carry none. The first station is the line's start: bare, a
 * tick `origin` each side of the line and no overhang, so the spaces from it count as speed too.
 * Out from it, where a square would be, the captain's spot: a meeple outline fitted in a `captain`
 * box, feet on the stalk, the crew mark from `marks/`. The captain is always aboard and never cargo, so it never costs speed.
 */
const LINES = {
  count: 11,
  square: 12,
  radius: 280,
  sweep: 45,
  rise: 7,
  dot: 3,
  cylinder: 10,
  start: 5,
  drop: 3,
  font: 3.6,
  badge: 3,
  dots: [5, 11],
  numbers: [5, 11],
  firstLabel: 4,
  hull: [0, 1, 1, 1, 2, 2, 2, 3, 3, 3] as readonly number[],
  origin: 3,
  captain: 12
} as const
const within = ([from, to]: readonly [number, number], i: number) => i + 1 >= from && i + 1 <= to
/** How many squares station `i` (0-based) stacks. */
const squareCount = (i: number) => LINES.hull[i] ?? 0
/** Top (most outward) y of station `i`'s square stack, or 0 with none. */
const stackTop = (i: number) => -squareCount(i) * (LINES.drop + LINES.square)
/** The captain's spot, station-local on the first station: a box `captain` across, a stalk out. */
const CAPTAIN = { x: -LINES.captain / 2, y: -(LINES.drop + LINES.captain), size: LINES.captain }
const RADIUS = LINES.radius
/** Station `i`'s angle (radians) from the apex, clockwise. */
const angle = (i: number) => ((i - (LINES.count - 1) / 2) / (LINES.count - 1)) * ((LINES.sweep * Math.PI) / 180)
/** The arc's apex is the origin; its centre is RADIUS below. */
const onArc = (a: number): Pt => [RADIUS * Math.sin(a), RADIUS * (1 - Math.cos(a))]
/** A station-local point (x along the tangent, y down the inward normal) in mat coordinates. */
function local(i: number, [x, y]: Pt): Pt {
  const a = angle(i)
  const [cx, cy] = onArc(a)
  return [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]
}

type Pt = readonly [number, number]

const NUMBER_Y = LINES.rise + LINES.cylinder / 2 + 1.5 + LINES.font / 2

const LINE = { axis: 0.5, notch: 0.35, square: 0.35 }

/** Blank margin round the drawing (mm), so outlines aren't clipped. */
const PAD = 1

/** Everything station `i` draws, in station-local coordinates, to size the drawing. */
function stationExtent(i: number): Pt[] {
  const { square, cylinder, rise, font, dots, numbers } = LINES
  const h = square / 2
  return [
    [-h, 0],
    [h, 0],
    [-h, stackTop(i)],
    [h, stackTop(i)],
    ...(i === 0 ? [[CAPTAIN.x, CAPTAIN.y], [-CAPTAIN.x, CAPTAIN.y]] as Pt[] : []),
    ...(within(dots, i) ? [[-cylinder / 2, rise + cylinder / 2], [cylinder / 2, rise + cylinder / 2]] as Pt[] : []),
    ...(within(numbers, i) ? [[-font, NUMBER_Y + font / 2], [font, NUMBER_Y + font / 2]] as Pt[] : [])
  ]
}

function bounds() {
  const pts = Array.from({ length: LINES.count }, (_, i) => stationExtent(i).map((p) => local(i, p))).flat()
  const xs = pts.map(([x]) => x)
  const ys = pts.map(([, y]) => y)
  // Symmetric about the apex, so the arc stays centred on the mat whatever each end carries.
  const half = Math.max(...xs.map(Math.abs)) + PAD
  const top = Math.min(...ys) - PAD
  return { left: -half, top, width: 2 * half, height: Math.max(...ys) + PAD - top }
}

const BOUNDS = bounds()

/** Paper round the drawing (mm). */
const MARGIN = 6

/** The mat's outer size (mm), its cut line: the drawing plus its margin, so it follows `LINES`. */
export const MAT = { width: BOUNDS.width + 2 * MARGIN, height: BOUNDS.height + 2 * MARGIN } as const

function NumberLine() {
  const { count, square, rise, dot, start, drop, font, dots, numbers } = LINES
  const { left, top, width, height } = BOUNDS
  const stations = Array.from({ length: count }, (_, i) => i)
  /** The axis starts at the first station and runs half a square past the last. */
  const overhang = square / 2 / RADIUS
  const [ax, ay] = onArc(angle(0))
  const [bx, by] = onArc(angle(count - 1) + overhang)
  const at = (i: number) => {
    const [x, y] = onArc(angle(i))
    return `translate(${x} ${y}) rotate(${(angle(i) * 180) / Math.PI})`
  }
  return (
    <svg
      viewBox={`${left} ${top} ${width} ${height}`}
      style={{ gridArea: "line", width: `calc(${width} * var(--u))`, height: `calc(${height} * var(--u))` }}
    >
      <path
        d={`M ${ax} ${ay} A ${RADIUS} ${RADIUS} 0 0 1 ${bx} ${by}`}
        fill="none"
        stroke={COLOR.ink}
        strokeWidth={LINE.axis}
      />
      {stations.map((i) => (
        <g key={i} transform={at(i)}>
          <line
            x1={0}
            y1={i === 0 ? -drop : squareCount(i) ? stackTop(i) + square : 0}
            x2={0}
            y2={i === 0 ? LINES.origin : within(dots, i) ? rise : 0}
            stroke={COLOR.ink}
            strokeWidth={LINE.notch}
          />
          {i === 0 && <Captain />}
          {within(dots, i) && <circle cx={0} cy={rise} r={dot / 2} fill={COLOR.ink} />}
          {Array.from({ length: squareCount(i) }, (_, k) => (
            <rect
              key={k}
              x={-square / 2}
              y={-(k + 1) * (drop + square)}
              width={square}
              height={square}
              fill={COLOR.paper}
              stroke={COLOR.lane}
              strokeWidth={LINE.square}
            />
          ))}
          {i === start - 1 && <circle cx={0} cy={NUMBER_Y} r={LINES.badge} fill={COLOR.ink} />}
          {within(numbers, i) && (
            <text
              x={0}
              y={NUMBER_Y}
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily={FONT.numerals}
              fontWeight={700}
              fontSize={font}
              fill={i === start - 1 ? COLOR.paper : COLOR.ink}
            >
              {i + 1 - numbers[0] + LINES.firstLabel}
            </text>
          )}
        </g>
      ))}
    </svg>
  )
}

const CREW = MARK_FILES["crew"]

/**
 * The captain's outline: the crew mark in paper, stroked like the cargo squares. The file's art is
 * inset in its viewBox, so the viewBox is cropped to the art's measured box before paint, putting
 * the feet on the stalk whatever the file's margins.
 */
function Captain() {
  const svg = useRef<SVGSVGElement>(null)
  const art = useRef<SVGGElement>(null)
  useLayoutEffect(() => {
    if (svg.current === null || art.current === null) return
    const { x, y, width, height } = art.current.getBBox()
    svg.current.setAttribute("viewBox", `${x} ${y} ${width} ${height}`)
    svg.current.setAttribute("stroke-width", String((LINE.square * Math.max(width, height)) / CAPTAIN.size))
  }, [])
  if (CREW === undefined) return null
  const { viewBox, inner } = parseMarkFile(CREW)
  return (
    <svg
      ref={svg}
      x={CAPTAIN.x}
      y={CAPTAIN.y}
      width={CAPTAIN.size}
      height={CAPTAIN.size}
      viewBox={viewBox}
      preserveAspectRatio="xMidYMax meet"
      overflow="visible"
      color={COLOR.paper}
      stroke={COLOR.lane}
      strokeLinejoin="round"
    >
      <g ref={art} dangerouslySetInnerHTML={{ __html: inner }} />
    </svg>
  )
}

export function ShipMat() {
  return (
    <div className={frame} style={{ width: `calc(${MAT.width} * var(--u))`, height: `calc(${MAT.height} * var(--u))` }}>
      <NumberLine />
    </div>
  )
}
