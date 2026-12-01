import { COLOR } from "~/games/brine/colors"
import { CORNER } from "~/games/brine/components/cardMarks"
import { MAT, MAT_COLUMNS, MAT_GUTTER, MAT_WIDTH } from "~/games/brine/components/matSize"
import { WindBezel } from "~/games/brine/components/WindBezel"
import { type Suit, SUITS } from "~/games/brine/suits"
import { FONT } from "~/games/brine/type"
import { css } from "~/generated/styled-system/css"

/**
 * A smuggler's ship mat (2026-11-30), in `--u` mm. Four wind columns in one row (N E S W, clockwise
 * round the rose), each one sleeved card wide, so tableau cards tuck under the bottom edge in their
 * wind's column with only the 20mm ability strip showing. The hull-shaped hold, with its size track above, runs along the top.
 */

/** The hold as a hull seen from above: cargo squares per column, bow (left) to stern. */
const HULL = [1, 2, 2, 3, 2, 2, 1]

const frame = css({
  boxSizing: "border-box",
  display: "grid",
  /** Equal spacers above the size track and between the hull and the wind marks' tops. */
  gridTemplateRows: "minmax(0, 1fr) auto minmax(0, 1fr) auto",
  gridTemplateAreas: `". . . ." "top top top top" ". . . ." "N E S W"`,
  background: "white",
  outlineWidth: "0.25mm",
  outlineStyle: "solid",
  outlineColor: "#737373"
})

/** The hull sits at the right, leaving the mat's left side open. */
const band = css({
  gridArea: "top",
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) auto",
  gridTemplateAreas: `". hold"`,
  paddingInline: "calc(5 * var(--u))"
})

/** Cargo hatches (mm): edge-to-edge squares, each column centred on the keel. */
const CARGO = { square: 20 }

/**
 * The ship around the hatches (mm). The deck's half-width along the keel is `beam · shape(t)`, t
 * running 0 at the bow tip to 1 at the transom; `beam` is solved so every hatch corner clears the
 * rail by `margin`, whatever the HULL profile.
 */
const SHIP = { bow: 26, stern: 5, margin: 3, rail: 2, plank: 2.6, bowsprit: 9 }

/** Pointed bow swelling to full beam at 55%, then easing to a 0.72-beam transom. */
function shape(t: number) {
  const full = 0.55
  if (t <= full) return Math.sin((Math.PI / 2) * (t / full)) ** 0.75
  return 1 - 0.28 * ((t - full) / (1 - full)) ** 2
}

/**
 * Sails track above the ship: a line through circles, each centred on a hull column from column
 * `from` (1-based) to the stern. A 10mm disc marker starts on the first circle; every later circle
 * shows the gold to move onto it, in the card coin's type, so the marker hides what's paid and the
 * next number showing is the next price. Labelled in the card-name style, `label` mm left.
 */
const SIZE_TRACK = { from: 2, circle: 11, gap: 3, label: 3, text: 4, price: 4.5 }
const SAIL_COSTS = [3, 4, 5, 6, 7]

const LINE = { hull: 0.5, rail: 0.25, hatch: 0.35, plank: 0.2, track: 0.25 }

function shipGeometry() {
  const { square } = CARGO
  const { bow, stern, margin, rail } = SHIP
  const length = HULL.length * square
  const tip = -bow
  const transom = length + stern
  const t = (x: number) => (x - tip) / (transom - tip)
  const beam = Math.max(
    ...HULL.flatMap((depth, c) =>
      [c, c + 1].map((edge) => ((depth * square) / 2 + rail + margin) / shape(t(edge * square)))
    )
  )
  const half = (x: number, inset = 0) => Math.max(0, beam * shape(t(x)) - inset)
  const outline = (inset: number) => {
    const end = transom - inset
    const xs = Array.from({ length: 161 }, (_, k) => tip + ((end - tip) * k) / 160)
    const top = xs.map((x) => `${x.toFixed(2)},${(-half(x, inset)).toFixed(2)}`)
    const bottom = xs.toReversed().map((x) => `${x.toFixed(2)},${half(x, inset).toFixed(2)}`)
    return `M ${top.join(" L ")} L ${bottom.join(" L ")} Z`
  }
  return { length, tip, transom, beam, deck: outline(0), rail: outline(rail) }
}

/** Every hatch edge once (shared edges included), so no line is drawn twice. */
function hatchEdges() {
  const { square } = CARGO
  const edges = new Set<string>()
  HULL.forEach((depth, c) => {
    const x0 = c * square
    const x1 = x0 + square
    for (let i = 0; i < depth; i++) {
      const y0 = -(depth * square) / 2 + i * square
      const y1 = y0 + square
      for (const e of [[x0, y0, x1, y0], [x0, y1, x1, y1], [x0, y0, x0, y1], [x1, y0, x1, y1]]) {
        edges.add(e.join(" "))
      }
    }
  })
  return [...edges].map((e) => e.split(" ").map(Number))
}

/** The ship drawing's box (mm, keel at y = 0): sails track on top, bowsprit to transom. */
function shipLayout() {
  const { circle, gap } = SIZE_TRACK
  const g = shipGeometry()
  const trackY = -g.beam - gap - circle / 2
  const left = g.tip - SHIP.bowsprit - LINE.hull
  const top = trackY - circle / 2 - LINE.track
  return { g, trackY, left, top, width: g.transom + LINE.hull - left, height: g.beam + LINE.hull - top }
}

const LAYOUT = shipLayout()

function Ship() {
  const { square } = CARGO
  const { bowsprit, plank } = SHIP
  const { from, circle, label, text, price } = SIZE_TRACK
  const { g, trackY, left, top, width, height } = LAYOUT
  const planks = Array.from({ length: Math.floor((2 * g.beam) / plank) + 1 }, (_, k) => -g.beam + k * plank)
  const centres = HULL.map((_, c) => (c + 0.5) * square).slice(from - 1)
  return (
    <svg
      viewBox={`${left} ${top} ${width} ${height}`}
      style={{ gridArea: "hold", width: `calc(${width} * var(--u))`, height: `calc(${height} * var(--u))` }}
    >
      <defs>
        <clipPath id="brine-deck">
          <path d={g.rail} />
        </clipPath>
      </defs>
      <line x1={g.tip - bowsprit} y1={0} x2={g.tip + 4} y2={0} stroke={COLOR.ink} strokeWidth={LINE.hull} />
      <path d={g.deck} fill="white" stroke={COLOR.ink} strokeWidth={LINE.hull} strokeLinejoin="round" />
      <g clipPath="url(#brine-deck)" stroke={COLOR.muted} strokeWidth={LINE.plank}>
        {planks.map((y) => <line key={y} x1={g.tip} y1={y} x2={g.transom} y2={y} />)}
      </g>
      <path d={g.rail} fill="none" stroke={COLOR.lane} strokeWidth={LINE.rail} strokeLinejoin="round" />
      {HULL.map((depth, c) => (
        <rect key={c} x={c * square} y={-(depth * square) / 2} width={square} height={depth * square} fill="white" />
      ))}
      <g stroke={COLOR.lane} strokeWidth={LINE.hatch} strokeLinecap="square">
        {hatchEdges().map(([x1, y1, x2, y2]) => (
          <line
            key={`${x1} ${y1} ${x2} ${y2}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
          />
        ))}
      </g>
      <line
        x1={centres[0]}
        y1={trackY}
        x2={centres.at(-1)}
        y2={trackY}
        stroke={COLOR.lane}
        strokeWidth={LINE.track}
      />
      {centres.map((x, i) => (
        <g key={x}>
          <circle cx={x} cy={trackY} r={circle / 2} fill={COLOR.paper} stroke={COLOR.lane} strokeWidth={LINE.track} />
          {i > 0 && (
            <text
              x={x}
              y={trackY}
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily={FONT.numerals}
              fontWeight={700}
              fontSize={price}
              style={{ fontVariantNumeric: "lining-nums" }}
              fill={COLOR.ink}
            >
              {SAIL_COSTS[i - 1]}
            </text>
          )}
        </g>
      ))}
      <text
        x={centres[0]! - circle / 2 - label}
        y={trackY}
        textAnchor="end"
        dominantBaseline="central"
        fontFamily="Georgia, serif"
        fontWeight={700}
        fontSize={text}
        letterSpacing={text * 0.05}
        fill={COLOR.ink}
      >
        SAILS
      </text>
    </svg>
  )
}

/**
 * A column's tuck slot (mm): a short trapezoid standing on the tuck edge, its base exactly a sleeve
 * wide. Its top edge runs through the wind mark's centre, so the mark sits half in, half above.
 */
const SLOT = { height: 10, inset: 4, line: 0.35 }

/**
 * The wind's tuck slot, filled like a card's art with the card's own wind mark in a paper well (same
 * `WindBezel`, same 16mm box), so mat and card read as one. Its base marks where the card's edges go;
 * the bottom side is the mat's own edge, so it isn't stroked.
 */
function TuckSlot({ suit }: { suit: Suit }) {
  const { col } = MAT
  const { height, inset, line } = SLOT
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
        <Ship />
      </div>
      {SUITS.map((suit) => <TuckSlot key={suit} suit={suit} />)}
    </div>
  )
}
