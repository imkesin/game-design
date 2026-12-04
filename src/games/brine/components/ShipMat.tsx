import { COLOR } from "~/games/brine/colors"
import { CORNER } from "~/games/brine/components/cardMarks"
import { MAT, MAT_COLUMNS, MAT_GUTTER, MAT_WIDTH } from "~/games/brine/components/matSize"
import { WindBezel } from "~/games/brine/components/WindBezel"
import { type Suit, SUITS } from "~/games/brine/suits"
import { FONT } from "~/games/brine/type"
import { css } from "~/generated/styled-system/css"

/**
 * A smuggler's ship mat, number-line version (2026-12-03), in `--u` mm. Four wind columns in one row
 * (N E S W, clockwise round the rose), each one sleeved card wide, so tableau cards tuck under the
 * bottom edge in their wind's column with only the 20mm ability strip showing. Above them, one
 * number line on a gentle arc, notched at each station: a cargo square up top for hull capacity, a
 * dot below for sail strength (where a tall cylinder stands).
 */

const frame = css({
  boxSizing: "border-box",
  display: "grid",
  /** Spacers above the line and between it and the wind marks' tops, 2 : 1 so the arc sits low. */
  gridTemplateRows: "minmax(0, 2fr) auto minmax(0, 1fr) auto",
  gridTemplateAreas: `". . . ." "top top top top" ". . . ." "N E S W"`,
  background: "white",
  outlineWidth: "0.25mm",
  outlineStyle: "solid",
  outlineColor: "#737373"
})

const band = css({
  gridArea: "top",
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) auto minmax(0, 1fr)",
  gridTemplateAreas: `". line ."`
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
 */
const LINES = {
  count: 11,
  square: 12,
  radius: 280,
  sweep: 45,
  rise: 7,
  dot: 3,
  cylinder: 10,
  start: 4,
  drop: 3,
  font: 3.6,
  badge: 3,
  dots: [4, 11],
  numbers: [4, 11],
  firstLabel: 3,
  hull: [0, 1, 1, 1, 2, 2, 2, 3, 3, 3] as readonly number[],
  origin: 3
} as const
const within = ([from, to]: readonly [number, number], i: number) => i + 1 >= from && i + 1 <= to
/** How many squares station `i` (0-based) stacks. */
const squareCount = (i: number) => LINES.hull[i] ?? 0
/** Top (most outward) y of station `i`'s square stack, or 0 with none. */
const stackTop = (i: number) => -squareCount(i) * (LINES.drop + LINES.square)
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
            y1={i === 0 ? -LINES.origin : squareCount(i) ? stackTop(i) + square : 0}
            x2={0}
            y2={i === 0 ? LINES.origin : within(dots, i) ? rise : 0}
            stroke={COLOR.ink}
            strokeWidth={LINE.notch}
          />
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

/**
 * A column's tuck slot (mm): a short trapezoid standing on the tuck edge, its base exactly a sleeve
 * wide. Its top edge runs through the wind mark's centre, so the mark sits half in, half above.
 */
const TUCK = { height: 10, inset: 4, line: 0.35 }

/**
 * The wind's tuck slot, filled like a card's art with the card's own wind mark in a paper well (same
 * `WindBezel`, same 16mm box), so mat and card read as one. Its base marks where the card's edges go;
 * the bottom side is the mat's own edge, so it isn't stroked.
 */
function TuckSlot({ suit }: { suit: Suit }) {
  const { col } = MAT
  const { height, inset, line } = TUCK
  const mark = CORNER.box
  const top = mark / 2
  const total = top + height
  return (
    <svg
      viewBox={`0 0 ${col} ${total}`}
      overflow="visible"
      style={{ gridArea: suit, width: `calc(${col} * var(--u))`, height: `calc(${total} * var(--u))` }}
    >
      <path
        d={`M 0 ${total} L ${inset} ${top} L ${col - inset} ${top} L ${col} ${total}`}
        fill={COLOR.land}
        stroke={COLOR.lane}
        strokeWidth={line}
        strokeLinejoin="round"
      />
      <svg x={(col - mark) / 2} y={0} width={mark} height={mark} viewBox="0 0 20 20" overflow="visible">
        <WindBezel suit={suit} cx={10} cy={10} r={10} halo={CORNER.well / (CORNER.box / 2)} />
      </svg>
    </svg>
  )
}

export function ShipMat() {
  return (
    <div
      className={frame}
      style={{
        width: `calc(${MAT_WIDTH} * var(--u))`,
        height: `calc(${MAT.height} * var(--u))`,
        gridTemplateColumns: MAT_COLUMNS,
        columnGap: MAT_GUTTER
      }}
    >
      <div className={band}>
        <NumberLine />
      </div>
      {SUITS.map((suit) => <TuckSlot key={suit} suit={suit} />)}
    </div>
  )
}
