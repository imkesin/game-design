import { MAT, MAT_COLUMNS, MAT_GUTTER, MAT_WIDTH } from "~/games/brine/archive/components/matSize"
import { COLOR } from "~/games/brine/colors"
import { CORNER } from "~/games/brine/components/cardMarks"
import { WindBezel } from "~/games/brine/components/WindBezel"
import { type Suit, SUITS } from "~/games/brine/suits"
import { css } from "~/generated/styled-system/css"

/**
 * A smuggler's ship mat, schooner version (2026-12-03, parked for a more abstract design), in `--u` mm. Four wind columns in one row (N E S W, clockwise
 * round the rose), each one sleeved card wide, so tableau cards tuck under the bottom edge in their
 * wind's column with only the 20mm ability strip showing. Above them, a schooner seen from the side
 * (bow left): the hold is a grid of cargo squares in the hull, and the sails carry token slots.
 */

type Pt = readonly [number, number]

const frame = css({
  boxSizing: "border-box",
  display: "grid",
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
  gridTemplateAreas: `". ship ."`
})

/**
 * The hull's profile (mm): `depths` of `square` stations hung from the deck, bow to stern, that the
 * hull is shaped around; the shallow ends let it curve in. x = 0 at the bow station, y = 0 at the deck.
 */
const PROFILE = { depths: [1, 2, 2, 2, 2, 2, 2, 1], square: 16 }
const PROFILE_W = PROFILE.depths.length * PROFILE.square
const PROFILE_H = Math.max(...PROFILE.depths) * PROFILE.square

/** Each station's outer bottom corners, plus the deck-level corners at either end. */
const PROFILE_CORNERS: readonly Pt[] = [
  [0, 0],
  [PROFILE_W, 0],
  ...PROFILE.depths.flatMap((d, c): Pt[] => [
    [c * PROFILE.square, d * PROFILE.square],
    [(c + 1) * PROFILE.square, d * PROFILE.square]
  ])
]

/**
 * The hold: rows of cargo squares, deck to keel, each centred over the profile's stations so rows
 * of unequal length stagger by half a square. The stations beyond the widest row are hull only,
 * split off by a soft bulkhead.
 */
const HOLD_ROWS = [6, 6]
const HOLD = HOLD_ROWS.map((columns, r) => ({
  columns,
  x0: ((PROFILE.depths.length - columns) / 2) * PROFILE.square,
  y0: r * PROFILE.square
}))
const HOLD_X0 = Math.min(...HOLD.map((row) => row.x0))
const HOLD_X1 = PROFILE_W - HOLD_X0

/**
 * The hull around the hold (mm). The sheer sits `rail` above the hold, rising to `bowSheer` at the
 * stem head `bow` ahead of it; the transom top is `stern` behind it. The keel runs `keel` below the
 * hold, and the stem and stern curves are solved to clear every hold corner by `margin`.
 */
const HULL = { bow: 22, bowSheer: 10, stern: 8, rail: 4, keel: 5, margin: 3, plank: 2.6 }

/**
 * Hull-end curve shapes, as fractions of the end's run (top to keel landing) and drop: `lead` and
 * `drop` place the first handle, `flat` the second (on the keel line). The bow rakes; the stern falls
 * nearly plumb from the transom.
 */
const BOW_END = { lead: 0.3, drop: 0.55, flat: 0.55 }
const STERN_END = { lead: 0.08, drop: 0.6, flat: 0.5 }

/**
 * Rig (mm, up is −y). Gaff sails: luff up the mast from the boom, gaff `reach` aft and `rise` up to
 * the peak, leech down to the clew at the boom's end. Masts stand `top` above the hold. Headsails are
 * triangles; each one's stay runs from its tack through its head to the foremast. Rig x is measured
 * from the hold's forward edge in 20mm-square units, so the rig stretches with the hold while sail
 * heights stay put; the bowsprit hangs off the stem head.
 */
const BOOM_Y = -(HULL.rail + 5)
const rig = (x: number) => HOLD_X0 + (x * PROFILE.square) / 20
const FORE = { mast: rig(30), luff: 46, reach: rig(34) - rig(0), rise: 18, clew: rig(74), top: 84 }
const MAIN = { mast: rig(76), luff: 52, reach: rig(56) - rig(0), rise: 24, clew: rig(162), top: 92 }
const STEM_HEAD: Pt = [-HULL.bow, -HULL.bowSheer]
/** The bowsprit runs out through the stem head; its heel, as far inboard, hides under the hull. */
const BOWSPRIT: Pt = [STEM_HEAD[0] - 24, STEM_HEAD[1] - 8]
const STAYSAIL: readonly Pt[] = [STEM_HEAD, [rig(24), -60], [rig(20), -12]]
/** The outer jib is decoration: no slots, its clew tucked a little behind the staysail's luff. */
const JIB: readonly Pt[] = [BOWSPRIT, [rig(6), -68], [rig(-18), -26]]

function gaffSail(s: typeof FORE): readonly Pt[] {
  const throat = BOOM_Y - s.luff
  return [[s.mast, BOOM_Y], [s.mast, throat], [s.mast + s.reach, throat - s.rise], [s.clew, BOOM_Y]]
}

/**
 * Token slots: each sail holds one numbered disc per value in a line parallel to its leech (`edge`,
 * the aft side, as point indices), joined by a thin line. The values are the ship's cumulative
 * speed, climbing from the foot of the line to its head.
 */
const SAILS: readonly { points: readonly Pt[]; edge: readonly [number, number]; values: readonly number[] }[] = [
  { points: JIB, edge: [1, 2], values: [] },
  { points: STAYSAIL, edge: [1, 2], values: [19, 20] },
  { points: gaffSail(FORE), edge: [2, 3], values: [14, 16, 18] },
  { points: gaffSail(MAIN), edge: [2, 3], values: [3, 6, 9, 12] }
]
/** Slot discs (mm): `size` across (an 8mm token), `inset` off the leech, `gap` between discs. */
const TOKEN = { size: 8, inset: 3, gap: 4, margin: 2, font: 3.4 }

const LINE = {
  hull: 0.5,
  plank: 0.2,
  hatch: 0.35,
  bulkhead: 0.3,
  sail: 0.35,
  mast: 1.2,
  spar: 0.8,
  stay: 0.25,
  slot: 0.35,
  disc: 1
}

/** Disc radius with its outline drawn inside the token's footprint. */
const DISC_R = (TOKEN.size - LINE.disc) / 2

type Cubic = readonly [Pt, Pt, Pt, Pt]

function bezier([p0, p1, p2, p3]: Cubic, t: number): Pt {
  const u = 1 - t
  const [a, b, c, d] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]
  return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]
}

/**
 * A hull end: from `top` down to the keel, landing `dir`-ward (+1 aft from the bow, −1 forward from
 * the stern). The landing point starts well inboard and slides out until the curve clears each hold
 * corner by the margin, so the end hugs the hold as tightly as the margin allows.
 */
function hullEnd(top: Pt, dir: 1 | -1, corners: readonly Pt[], shape: typeof BOW_END): Cubic {
  const keelY = PROFILE_H + HULL.keel
  const curve = (x: number): Cubic => {
    const d = Math.abs(x - top[0])
    return [
      top,
      [top[0] + dir * shape.lead * d, top[1] + shape.drop * (keelY - top[1])],
      [top[0] + dir * shape.flat * d, keelY],
      [x, keelY]
    ]
  }
  const clears = (c: Cubic) => {
    const pts = Array.from({ length: 241 }, (_, k) => bezier(c, k / 240))
    return corners.every(([cx, cy]) => {
      const nearest = pts.reduce((a, b) => (Math.abs(b[1] - cy) < Math.abs(a[1] - cy) ? b : a))
      const outside = dir * (cx - nearest[0]) >= HULL.margin
      return outside && pts.every(([x, y]) => Math.hypot(x - cx, y - cy) >= HULL.margin)
    })
  }
  const inboard = Math.max(...corners.map(([cx]) => dir * cx))
  for (let x = dir * (inboard + 80); dir * (x - top[0]) > 0; x -= dir * 0.25) {
    if (clears(curve(x))) return curve(x)
  }
  throw new Error("hull end never clears the hold")
}

function hullPath() {
  const sternTop: Pt = [PROFILE_W + HULL.stern, -HULL.rail]
  const bow = hullEnd(STEM_HEAD, 1, PROFILE_CORNERS.filter(([x]) => x <= PROFILE_W / 2), BOW_END)
  const [, s1, s2, s3] = hullEnd(sternTop, -1, PROFILE_CORNERS.filter(([x]) => x >= PROFILE_W / 2), STERN_END)
  const sag: Pt = [PROFILE_W * 0.45, -HULL.rail + 2]
  const p = (q: Pt) => `${q[0].toFixed(2)},${q[1].toFixed(2)}`
  return `M ${p(bow[0])} C ${p(bow[1])} ${p(bow[2])} ${p(bow[3])} L ${p(s3)} C ${p(s2)} ${p(s1)} ${p(sternTop)} Q ${
    p(sag)
  } ${p(STEM_HEAD)} Z`
}

function edgeDistance([x, y]: Pt, poly: readonly Pt[]) {
  return Math.min(
    ...poly.map((a, i) => {
      const b = poly[(i + 1) % poly.length]!
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)))
      return Math.hypot(x - (a[0] + t * dx), y - (a[1] + t * dy))
    })
  )
}

function inside([x, y]: Pt, poly: readonly Pt[]) {
  let hit = false
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length]!
    if (a[1] > y !== b[1] > y && x < a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1])) hit = !hit
  })
  return hit
}

type Slot = Pt

/**
 * A sail's slots: discs on a line `inset` inside the leech. The line's stretch where a disc clears the
 * sail by `margin` is found by sampling; the run sits centred in that stretch.
 */
function sailSlots(poly: readonly Pt[], [i, j]: readonly [number, number], n: number): Slot[] {
  if (n === 0) return []
  const [a, b] = [poly[i]!, poly[j]!]
  const length = Math.hypot(b[0] - a[0], b[1] - a[1])
  const u: Pt = [(b[0] - a[0]) / length, (b[1] - a[1]) / length]
  const cx = poly.reduce((acc, p) => acc + p[0], 0) / poly.length
  const cy = poly.reduce((acc, p) => acc + p[1], 0) / poly.length
  const side = Math.sign((cx - a[0]) * -u[1] + (cy - a[1]) * u[0])
  const inward: Pt = [-u[1] * side, u[0] * side]
  const half = TOKEN.size / 2
  const at = (t: number, d: number): Pt => [a[0] + u[0] * t + inward[0] * d, a[1] + u[1] * t + inward[1] * d]
  const fits = (t: number) => {
    const c = at(t, TOKEN.inset + half)
    return inside(c, poly) && edgeDistance(c, poly) >= half + TOKEN.margin
  }
  const ok = Array.from({ length: Math.floor(length * 4) + 1 }, (_, k) => k / 4).filter(fits)
  const [t0, t1] = [Math.min(...ok), Math.max(...ok)]
  const pitch = TOKEN.size + TOKEN.gap
  const run = (n - 1) * pitch
  if (!ok.length || t1 - t0 < run) throw new Error("sail too small for its slots")
  return Array.from({ length: n }, (_, k) => at((t0 + t1) / 2 - run / 2 + k * pitch, TOKEN.inset + half))
}

/** Extends tack→head to the foremast, where the stay is made fast. */
function stayEnd([tack, head]: readonly Pt[]): Pt {
  const t = (FORE.mast - tack![0]) / (head![0] - tack![0])
  return [FORE.mast, tack![1] + t * (head![1] - tack![1])]
}

/** The schooner needs a taller mat than `MAT.height`. */
const SCHOONER_MAT_HEIGHT = 175

/** Blank margin round the ship's drawing (mm), so round caps and outlines aren't clipped. */
const SHIP_PAD = 1

function shipLayout() {
  // sailSlots runs head to foot; values climb foot to head.
  const slots = SAILS.filter((s) => s.values.length > 0).map((s) =>
    sailSlots(s.points, s.edge, s.values.length).map((at, k) => ({ at, value: s.values.at(-1 - k)! }))
  )
  const pad = SHIP_PAD
  // Centred on the hold's middle, the ship's visual middle: the frame widens to the far side.
  const anchor = (HOLD_X0 + HOLD_X1) / 2
  const half = Math.max(anchor - BOWSPRIT[0], MAIN.clew - anchor) + pad
  const top = -MAIN.top - pad
  const bottom = PROFILE_H + HULL.keel + pad
  return { hull: hullPath(), slots, left: anchor - half, top, width: 2 * half, height: bottom - top }
}

const LAYOUT = shipLayout()

function Ship() {
  const { square } = PROFILE
  const { hull, slots, left, top, width, height } = LAYOUT
  const planks = Array.from(
    { length: Math.ceil((PROFILE_H + HULL.keel + HULL.bowSheer) / HULL.plank) },
    (_, k) => -HULL.bowSheer + (k + 0.5) * HULL.plank
  )
  const pts = (poly: readonly Pt[]) => poly.map((p) => p.join(",")).join(" ")
  return (
    <svg
      viewBox={`${left} ${top} ${width} ${height}`}
      style={{ gridArea: "ship", width: `calc(${width} * var(--u))`, height: `calc(${height} * var(--u))` }}
    >
      <defs>
        <clipPath id="brine-schooner-hull">
          <path d={hull} />
        </clipPath>
      </defs>
      <g stroke={COLOR.lane} strokeWidth={LINE.stay}>
        {[STAYSAIL, JIB].map((s) => {
          const end = stayEnd(s)
          return <line key={s[1]!.join()} x1={s[0]![0]} y1={s[0]![1]} x2={end[0]} y2={end[1]} />
        })}
      </g>
      <line
        x1={2 * STEM_HEAD[0] - BOWSPRIT[0]}
        y1={2 * STEM_HEAD[1] - BOWSPRIT[1]}
        x2={BOWSPRIT[0]}
        y2={BOWSPRIT[1]}
        stroke={COLOR.ink}
        strokeWidth={LINE.mast}
        strokeLinecap="round"
      />
      {SAILS.map((s) => (
        <polygon
          key={s.points[1]!.join()}
          points={pts(s.points)}
          fill={COLOR.land}
          stroke={COLOR.lane}
          strokeWidth={LINE.sail}
          strokeLinejoin="round"
        />
      ))}
      <g stroke={COLOR.ink} strokeLinecap="round">
        {[FORE, MAIN].map((s) => {
          const [tack, throat, peak, clew] = gaffSail(s)
          return (
            <g key={s.mast}>
              <line x1={s.mast} y1={0} x2={s.mast} y2={-s.top} strokeWidth={LINE.mast} />
              <line x1={tack![0]} y1={tack![1]} x2={clew![0]} y2={clew![1]} strokeWidth={LINE.spar} />
              <line x1={throat![0]} y1={throat![1]} x2={peak![0]} y2={peak![1]} strokeWidth={LINE.spar} />
            </g>
          )
        })}
      </g>
      <path d={hull} fill="white" />
      <g clipPath="url(#brine-schooner-hull)" stroke={COLOR.muted} strokeWidth={LINE.plank}>
        {planks.map((y) => <line key={y} x1={left} y1={y} x2={left + width} y2={y} />)}
      </g>
      <g clipPath="url(#brine-schooner-hull)" stroke={COLOR.muted} strokeWidth={LINE.bulkhead} strokeDasharray="1.5 1">
        {[HOLD_X0, HOLD_X1].map((x) => <line key={x} x1={x} y1={top} x2={x} y2={top + height} />)}
      </g>
      <g fill="white" stroke={COLOR.lane} strokeWidth={LINE.hatch}>
        {HOLD.flatMap((row) =>
          Array.from(
            { length: row.columns },
            (_, c) => <rect key={`${row.y0} ${c}`} x={row.x0 + c * square} y={row.y0} width={square} height={square} />
          )
        )}
      </g>
      <path d={hull} fill="none" stroke={COLOR.ink} strokeWidth={LINE.hull} strokeLinejoin="round" />
      {slots.map((run) => (
        <g key={run[0]!.value}>
          <line
            x1={run[0]!.at[0]}
            y1={run[0]!.at[1]}
            x2={run.at(-1)!.at[0]}
            y2={run.at(-1)!.at[1]}
            stroke={COLOR.lane}
            strokeWidth={LINE.slot}
          />
          {run.map(({ at: [x, y], value }) => (
            <g key={value}>
              <circle cx={x} cy={y} r={DISC_R} fill={COLOR.paper} stroke={COLOR.muted} strokeWidth={LINE.disc} />
              <text
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
                fontFamily="Georgia, serif"
                fontWeight={700}
                fontSize={TOKEN.font}
                fill={COLOR.ink}
              >
                {value}
              </text>
            </g>
          ))}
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

export function SchoonerShipMat() {
  return (
    <div
      className={frame}
      style={{
        width: `calc(${MAT_WIDTH} * var(--u))`,
        height: `calc(${SCHOONER_MAT_HEIGHT} * var(--u))`,
        /** The ship sits low: its keel one tuck-slot height above the wind marks' tops. */
        gridTemplateRows: `minmax(0, 1fr) auto calc(${TUCK.height - SHIP_PAD} * var(--u)) auto`,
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
