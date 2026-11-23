import { COLOR } from "~/games/smugglers/colors"
import { SuitShape } from "~/games/smugglers/components/SuitShape"
import { DEFAULT_LANE_STYLE, type LaneStyle } from "~/games/smugglers/map/laneStyle"
import {
  FIELD,
  FIELD_AIR,
  FOLD,
  IN,
  island,
  ISLAND_R,
  ISLANDS,
  type Lane,
  LANES,
  ROLE_LABEL,
  SHEET
} from "~/games/smugglers/map/map"
import { COMPASS, type Compass, compassVec, portsOf } from "~/games/smugglers/map/ports"
import { reach } from "~/games/smugglers/suitGeometry"

/**
 * The whole board in sheet mm (0,0 = trim top-left), for any `<svg>` viewBox to frame.
 *
 * Each lane is an arrow from one island's exit port to another's arrival port (see `ports.ts`),
 * leaving and arriving square to the rim with handles a fixed share of the span, like Fiber's links.
 * It starts at a tail chevron and ends at a head chevron, with clear water between both and the rim.
 * Lanes arriving at the same port merge just outside it into one stub with one head. Each suit that
 * takes a lane sits on it upright and solid, as on the cards, in a paper halo, near the lane's start.
 */

const LANE = {
  width: 1,
  /** Handle length as a share of the port-to-port span (Fiber's preferred tension). */
  tension: 0.4
}

/** Open chevrons for an arrow's tail and head, and the air between the head's tip and the rim gap. */
const CHEVRON = { arm: 2.6, halfAngle: (42 * Math.PI) / 180, endInset: 1.5 }
/** How far a chevron's arms reach back from its tip, along the lane. */
const CHEVRON_DEPTH = CHEVRON.arm * Math.cos(CHEVRON.halfAngle)
/** Length of the shared stub between where arrivals merge and the head's tip. */
const MERGE = 7

/**
 * A suit badge on a lane: the solid, upright shape (as on the cards) inside a paper halo that breaks
 * the lane around it. `r` is SuitShape's size (a circle's radius). A pair is spaced by its shapes'
 * actual edges along the lane, `gap` mm of paper between them whatever the shapes or the lane's angle,
 * less than two halos so they merge (no line shows between). `reach` bounds a shape plus halo from its
 * centre.
 */
const BADGE = { r: 3, halo: 1.2, gap: 1.8, reach: 5.6 }

type Vec = { x: number; y: number }
const add = (a: Vec, b: Vec, k = 1): Vec => ({ x: a.x + b.x * k, y: a.y + b.y * k })
const neg = (v: Vec): Vec => ({ x: -v.x, y: -v.y })
const norm = (v: Vec): Vec => {
  const l = Math.hypot(v.x, v.y)
  return { x: v.x / l, y: v.y / l }
}
/** `u` turned by `a` radians clockwise on screen (SVG y points down). */
const turn = (u: Vec, a: number): Vec => ({
  x: u.x * Math.cos(a) - u.y * Math.sin(a),
  y: u.x * Math.sin(a) + u.y * Math.cos(a)
})
const lerp = (a: Vec, b: Vec, t: number): Vec => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })

function bezier(p0: Vec, c0: Vec, c1: Vec, p1: Vec, t: number) {
  const m = 1 - t
  const point = {
    x: m ** 3 * p0.x + 3 * m ** 2 * t * c0.x + 3 * m * t ** 2 * c1.x + t ** 3 * p1.x,
    y: m ** 3 * p0.y + 3 * m ** 2 * t * c0.y + 3 * m * t ** 2 * c1.y + t ** 3 * p1.y
  }
  const tangent = norm({
    x: 3 * m ** 2 * (c0.x - p0.x) + 6 * m * t * (c1.x - c0.x) + 3 * t ** 2 * (p1.x - c1.x),
    y: 3 * m ** 2 * (c0.y - p0.y) + 6 * m * t * (c1.y - c0.y) + 3 * t ** 2 * (p1.y - c1.y)
  })
  return { point, tangent }
}

/** The part of a cubic from `t0` to its end, as its own cubic (de Casteljau). */
function tail(p0: Vec, c0: Vec, c1: Vec, p1: Vec, t0: number) {
  const ab = lerp(p0, c0, t0), bc = lerp(c0, c1, t0), cd = lerp(c1, p1, t0)
  const abc = lerp(ab, bc, t0), bcd = lerp(bc, cd, t0)
  return { p0: lerp(abc, bcd, t0), c0: bcd, c1: cd, p1 }
}

/** A port's rim point pushed `beyond` mm out from the island, and its outward direction. */
function portPoint(id: string, port: Compass, gap: number, beyond = 0) {
  const n = compassVec(port)
  return { point: add(island(id), n, ISLAND_R + gap + beyond), n }
}

/** The lane's curve: from its exit port out to where it merges into its arrival port's stub. */
function laneGeometry(lane: Lane, gap: number) {
  const { out, in: arrive } = portsOf(lane)
  const start = portPoint(lane.from, out, gap)
  const end = portPoint(lane.to, arrive, gap, CHEVRON.endInset + MERGE)
  const span = Math.hypot(end.point.x - start.point.x, end.point.y - start.point.y)
  return {
    p0: start.point,
    c0: add(start.point, start.n, span * LANE.tension),
    c1: add(end.point, end.n, span * LANE.tension),
    p1: end.point
  }
}

/** Air between a badge and the fold band. */
const FOLD_AIR = 2
/**
 * Badges sit a quarter of the way along, near the island they leave: the symbols are the rule for
 * leaving, so each island is ringed by its own exit choices and paired lanes never look ambiguous.
 */
const BADGE_AT = 1 / 4
/** Least air between the badge run and either end of the curve, so short lanes don't collide. */
const BADGE_END_CLEAR = 2
/** How far (mm) the run may slide from its preferred spot to dodge a fold, in steps. */
const BADGE_SLIDE = { step: 3, max: 60 }
const SAMPLES = 120

/** The curve as a polyline with cumulative arc length, so badges and chevrons can be placed by distance. */
function sampleCurve(lane: Lane, gap: number) {
  const { p0, c0, c1, p1 } = laneGeometry(lane, gap)
  const points = Array.from({ length: SAMPLES + 1 }, (_, i) => bezier(p0, c0, c1, p1, i / SAMPLES))
  const lengths = [0]
  for (let i = 1; i < points.length; i++) {
    lengths.push(
      lengths[i - 1]! +
        Math.hypot(points[i]!.point.x - points[i - 1]!.point.x, points[i]!.point.y - points[i - 1]!.point.y)
    )
  }
  const total = lengths[SAMPLES]!
  const at = (s: number) => {
    const found = lengths.findIndex((l) => l >= s)
    const i = found === -1 ? SAMPLES : Math.max(1, found)
    return { ...points[i]!, t: i / SAMPLES }
  }
  return { total, at }
}

const clearsFolds = ({ x, y }: Vec) => {
  const keep = BADGE.reach + SHEET.fold / 2 + FOLD_AIR
  return Math.abs(x - FOLD.x) >= keep && Math.abs(y - FOLD.y) >= keep
}

/** Arc position of the tail chevron's tip: its arms end `endInset` past the exit port. */
const TAIL_TIP = CHEVRON.endInset + CHEVRON_DEPTH

/**
 * Where each suit badge sits: a run centred a quarter of the way along (kept clear of the tail and of
 * the merge point), slid the least distance that clears both fold bands, toward the start first, or
 * flagged if none does.
 */
function badgePlacement(lane: Lane, gap: number) {
  const { total, at } = sampleCurve(lane, gap)
  // Offsets along the lane from the run's centre: each shape a fixed paper gap past the last one's edge,
  // measured along the lane's direction where the run sits (a short run is all but straight).
  const offsets = (centre: number) => {
    const dir = at(centre).tangent
    const back = neg(dir)
    const s: number[] = [0]
    for (let i = 1; i < lane.suits.length; i++) {
      s.push(s[i - 1]! + reach(lane.suits[i - 1]!, BADGE.r, dir) + BADGE.gap + reach(lane.suits[i]!, BADGE.r, back))
    }
    const mid = (s[0]! + s[s.length - 1]!) / 2
    return s.map((x) => x - mid)
  }
  const run = (centre: number) => {
    const off = offsets(centre)
    return lane.suits.map((suit, i) => {
      const s = centre + off[i]!
      return { suit, s, ...at(s) }
    })
  }
  const halfRun = Math.max(...offsets(total * BADGE_AT).map(Math.abs)) + BADGE.reach + BADGE_END_CLEAR
  const lo = TAIL_TIP + halfRun
  const hi = total - halfRun
  // Too short to keep clear of both ends: centre it.
  const clamp = (c: number) => (lo > hi ? total / 2 : Math.min(hi, Math.max(lo, c)))
  const preferred = clamp(total * BADGE_AT)
  for (let d = 0; d <= BADGE_SLIDE.max; d += BADGE_SLIDE.step) {
    // Toward the start first: a badge that drifts toward the far island reads as the wrong lane's.
    for (const c of d === 0 ? [preferred] : [preferred - d, preferred + d]) {
      const badges = run(clamp(c))
      if (badges.every((b) => clearsFolds(b.point))) return { badges, onFold: false }
    }
  }
  return { badges: run(preferred), onFold: true }
}

const pt = (p: Vec) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`

/** An open chevron with its tip on `tip`, pointing along `dir`. */
function Chevron({ tip, dir }: { tip: Vec; dir: Vec }) {
  const back = neg(dir)
  const a = add(tip, turn(back, CHEVRON.halfAngle), CHEVRON.arm)
  const b = add(tip, turn(back, -CHEVRON.halfAngle), CHEVRON.arm)
  return (
    <polyline
      points={[a, tip, b].map(pt).join(" ")}
      fill="none"
      stroke={COLOR.lane}
      strokeWidth={LANE.width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )
}

/** Whether `p`, padded by `pad` mm, stays inside the field with `FIELD_AIR` to spare. */
const inField = (p: Vec, pad: number) => {
  const m = FIELD_AIR + pad
  return p.x >= FIELD.x + m && p.x <= FIELD.x + FIELD.width - m && p.y >= FIELD.y + m &&
    p.y <= FIELD.y + FIELD.height - m
}

/** Whether any of a lane's art (curve, tail, badges) strays out of the field. */
function escapes(lane: Lane, gap: number) {
  const { total, at } = sampleCurve(lane, gap)
  const curve = Array.from({ length: SAMPLES + 1 }, (_, i) => at((total * i) / SAMPLES).point)
  const { badges } = badgePlacement(lane, gap)
  return curve.some((p) => !inField(p, CHEVRON.arm)) || badges.some((b) => !inField(b.point, BADGE.reach))
}

/** The lane from its tail chevron to its merge point; the head lives on the arrival port's stub. */
function LaneArt({ lane, gap, guides }: { lane: Lane; gap: number; guides: boolean }) {
  const { p0, c0, c1, p1 } = laneGeometry(lane, gap)
  const { at } = sampleCurve(lane, gap)
  const tailTip = at(TAIL_TIP)
  const line = tail(p0, c0, c1, p1, tailTip.t)
  const d = `M ${pt(line.p0)} C ${pt(line.c0)} ${pt(line.c1)} ${pt(line.p1)}`
  return (
    <g>
      {guides && escapes(lane, gap) && (
        <path d={d} data-escapes fill="none" stroke={COLOR.guide} strokeWidth={4} opacity={0.4} />
      )}
      <path
        d={d}
        fill="none"
        stroke={COLOR.lane}
        strokeWidth={LANE.width}
      />
      <Chevron tip={tailTip.point} dir={tailTip.tangent} />
    </g>
  )
}

/** Each arrival port once: the stub every lane arriving there merges into, and its head. */
function ArrivalStubs({ gap }: { gap: number }) {
  const ports = new Map<string, { id: string; port: Compass }>()
  for (const lane of LANES) {
    const port = portsOf(lane).in
    ports.set(`${lane.to}:${port}`, { id: lane.to, port })
  }
  return (
    <g>
      {[...ports.entries()].map(([key, { id, port }]) => {
        const head = portPoint(id, port, gap, CHEVRON.endInset)
        const merge = portPoint(id, port, gap, CHEVRON.endInset + MERGE)
        return (
          <g key={key}>
            <line
              x1={merge.point.x}
              y1={merge.point.y}
              x2={head.point.x}
              y2={head.point.y}
              stroke={COLOR.lane}
              strokeWidth={LANE.width}
            />
            <Chevron tip={head.point} dir={neg(head.n)} />
          </g>
        )
      })}
    </g>
  )
}

/** Screen-only: every island's 8 ports, so pins in `ports.ts` are easy to choose. */
function PortDots({ gap }: { gap: number }) {
  return (
    <g>
      {ISLANDS.flatMap(({ id }) =>
        COMPASS.map((port) => {
          const { point } = portPoint(id, port, gap)
          return <circle key={`${id}-${port}`} cx={point.x} cy={point.y} r={0.8} fill={COLOR.guide} />
        })
      )}
    </g>
  )
}

/** Width of the paper strip that erases a lane between a run's first and last badge. */
const BRIDGE_WIDTH = LANE.width + 1.5
/** Sample spacing (mm) for the bridge, fine enough to follow the curve. */
const BRIDGE_STEP = 0.5

function LaneBadges({ lane, gap, guides }: { lane: Lane; gap: number; guides: boolean }) {
  const { badges, onFold } = badgePlacement(lane, gap)
  // Halos only pad each shape, so beside a triangle's narrow tip, or where the lane curves, the line
  // could peek between two badges. The bridge erases the lane along the curve itself from the first
  // badge to the last, so a run reads as one unit at any spacing or angle.
  const { at } = sampleCurve(lane, gap)
  const first = badges[0]!.s
  const last = badges[badges.length - 1]!.s
  const steps = Math.ceil((last - first) / BRIDGE_STEP)
  const bridge = badges.length > 1
    ? Array.from({ length: steps + 1 }, (_, i) => at(first + ((last - first) * i) / steps).point)
    : []
  return (
    <g>
      {bridge.length > 0 && (
        <polyline points={bridge.map(pt).join(" ")} fill="none" stroke={COLOR.paper} strokeWidth={BRIDGE_WIDTH} />
      )}
      {
        /* Every halo before any shape, so neither halo clips its neighbour's shape. */
      }
      {badges.map(({ suit, point }) => (
        <SuitShape
          key={`halo-${suit}`}
          suit={suit}
          cx={point.x}
          cy={point.y}
          r={BADGE.r}
          fill={COLOR.paper}
          stroke={COLOR.paper}
          strokeWidth={BADGE.halo * 2}
        />
      ))}
      {badges.map(({ suit, point }) => <SuitShape key={suit} suit={suit} cx={point.x} cy={point.y} r={BADGE.r} />)}
      {guides && onFold &&
        badges.map(({ suit, point }) => (
          <circle
            key={suit}
            cx={point.x}
            cy={point.y}
            r={BADGE.reach + 2}
            fill="none"
            stroke={COLOR.guide}
            strokeWidth={0.8}
          />
        ))}
    </g>
  )
}

function IslandArt({ id }: { id: string }) {
  const { x, y, name, role } = island(id)
  const label = ROLE_LABEL[role]
  return (
    <g>
      <circle cx={x} cy={y} r={ISLAND_R} fill={COLOR.land} stroke={COLOR.ink} strokeWidth={1} />
      <text
        x={x}
        y={label ? y - 0.5 : y + 2}
        textAnchor="middle"
        fontSize={5.6}
        fontWeight={700}
        fill={COLOR.ink}
        fontFamily="Georgia, serif"
      >
        {name}
      </text>
      {label && (
        <text
          x={x}
          y={y + 6}
          textAnchor="middle"
          fontSize={3}
          letterSpacing={0.35}
          fill={COLOR.muted}
          fontFamily="sans-serif"
        >
          {label.toUpperCase()}
        </text>
      )}
    </g>
  )
}

/** Screen-only: the 1in grid islands snap to, numbered in inches from the trim's top-left. */
function Grid() {
  const count = Math.round(SHEET.width / IN)
  const lines = Array.from({ length: count + 1 }, (_, i) => i)
  const label = { fontSize: 3.2, fill: COLOR.muted, fontFamily: "sans-serif", textAnchor: "middle" as const }
  return (
    <g>
      <g stroke={COLOR.grid} strokeWidth={0.25}>
        {lines.map((i) => <line key={`x${i}`} x1={i * IN} y1={0} x2={i * IN} y2={SHEET.height} />)}
        {lines.map((i) => <line key={`y${i}`} x1={0} y1={i * IN} x2={SHEET.width} y2={i * IN} />)}
      </g>
      {lines.slice(1, -1).map((i) => (
        <g key={`l${i}`}>
          <text x={i * IN} y={FIELD.y - 3} {...label}>{i}</text>
          <text x={FIELD.x - 4} y={i * IN + 1.1} {...label}>{i}</text>
        </g>
      ))}
    </g>
  )
}

/** Screen-only: the fold bands and the 15×15in field. */
function Guides() {
  const band = SHEET.fold
  const guide = { fill: COLOR.guide, opacity: 0.12 }
  return (
    <g>
      <rect x={FOLD.x - band / 2} y={0} width={band} height={SHEET.height} {...guide} />
      <rect x={0} y={FOLD.y - band / 2} width={SHEET.width} height={band} {...guide} />
      <rect
        x={FIELD.x}
        y={FIELD.y}
        width={FIELD.width}
        height={FIELD.height}
        fill="none"
        stroke={COLOR.guide}
        strokeWidth={0.6}
        strokeDasharray="4 3"
      />
    </g>
  )
}

export function MapArt({ guides = false, style = DEFAULT_LANE_STYLE }: { guides?: boolean; style?: LaneStyle }) {
  return (
    <g>
      <rect
        x={-SHEET.bleed}
        y={-SHEET.bleed}
        width={SHEET.width + 2 * SHEET.bleed}
        height={SHEET.height + 2 * SHEET.bleed}
        fill={COLOR.paper}
      />
      {guides && <Grid />}
      {guides && <Guides />}
      {LANES.map((lane) => <LaneArt key={`${lane.from}-${lane.to}`} lane={lane} gap={style.gap} guides={guides} />)}
      <ArrivalStubs gap={style.gap} />
      {ISLANDS.map(({ id }) => <IslandArt key={id} id={id} />)}
      {guides && <PortDots gap={style.gap} />}
      {LANES.map((lane) => <LaneBadges key={`${lane.from}-${lane.to}`} lane={lane} gap={style.gap} guides={guides} />)}
    </g>
  )
}
