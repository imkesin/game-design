import { Hammer, type LucideIcon, Sailboat } from "lucide-react"
import { useLayoutEffect, useRef, useState } from "react"
import { DEFAULT_LANE_STYLE, type LaneStyle } from "~/games/brine/archive/map/laneStyle"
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
  type Role,
  ROLE_LABEL,
  SHEET
} from "~/games/brine/archive/map/map"
import { COMPASS, type Compass, compassVec, isPair, laneKey, PINS, portsOf } from "~/games/brine/archive/map/ports"
import { COLOR } from "~/games/brine/colors"
import { parseMarkFile } from "~/games/brine/components/cardMarks"
import { SuitShape } from "~/games/brine/components/SuitShape"
import { MARK_FILES } from "~/games/brine/marks"
import type { Suit } from "~/games/brine/suits"
import { FONT } from "~/games/brine/type"

/**
 * The whole board in sheet mm (0,0 = trim top-left), for any `<svg>` viewBox to frame.
 *
 * Each lane is an arrow from one island's exit port to another's arrival port (see `ports.ts`),
 * leaving and arriving square to the rim with handles a fixed share of the span, like Fiber's links.
 * It starts in open water and ends at a head chevron, with clear water between both ends and the rim.
 * Lanes arriving at the same port merge just outside it into one stub with one head. A two-way pair
 * shares one port at each end: each lane takes its own point on the rim, to starboard of the port
 * (as seen travelling), so the two run side by side and never touch, each with its own head. Each
 * suit that takes a lane sits on it as its chip, as on the cards, near the lane's start; the lane
 * stops a little short of each chip.
 */

const LANE = {
  width: 1,
  /** Handle length as a share of the port-to-port span (Fiber's preferred tension). */
  tension: 0.4
}

/** The open chevron for an arrow's head, and the air between either end of a lane and the rim gap. */
const CHEVRON = { arm: 3, halfAngle: (42 * Math.PI) / 180, endInset: 2 }
/** Length of the shared stub between where arrivals merge and the head's tip. */
const MERGE = 7

/**
 * A suit badge on a lane: the suit's chip (as on the cards). Its own lane stops `halo` mm short of it
 * either side; nothing else is cut, so a lane running past keeps its line. `r` is the chip's radius.
 * Chips in a run sit `gap` mm of paper apart. `reach` bounds a chip plus halo from its centre.
 */
const BADGE = { r: 3, halo: 1, gap: 2, reach: 6 }
/**
 * Centre-to-centre spacing (mm) of a two-way pair's lanes: a chip on one keeps at least a halo of paper
 * from the other's line, whatever the chip size. The extra half mm rounds it to a whole number (5mm,
 * 4mm of paper between the lines).
 */
const PAIR_SPACING = BADGE.r + BADGE.halo + LANE.width / 2 + 0.5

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
function from(p0: Vec, c0: Vec, c1: Vec, p1: Vec, t0: number) {
  const ab = lerp(p0, c0, t0), bc = lerp(c0, c1, t0), cd = lerp(c1, p1, t0)
  const abc = lerp(ab, bc, t0), bcd = lerp(bc, cd, t0)
  return { p0: lerp(abc, bcd, t0), c0: bcd, c1: cd, p1 }
}

/**
 * A port's rim point pushed `beyond` mm out from the island, and its outward direction. `side` slides
 * it along the rim: +1 is clockwise on screen (starboard of a lane leaving), -1 counter-clockwise
 * (starboard of a lane arriving), each half a pair's spacing from the port.
 */
function portPoint(id: string, port: Compass, gap: number, beyond = 0, side = 0) {
  const n = turn(compassVec(port), side * (PAIR_SPACING / 2) / (ISLAND_R + gap))
  return { point: add(island(id), n, ISLAND_R + gap + beyond), n }
}

/**
 * The lane's curve: from its exit port out to where it merges into its arrival port's stub, or for a
 * pair, from its own starboard point to its own head's tip.
 */
function laneGeometry(lane: Lane, gap: number) {
  const { out, in: arrive } = portsOf(lane)
  const pair = isPair(lane)
  const start = portPoint(lane.from, out, gap, 0, pair ? 1 : 0)
  const end = pair
    ? portPoint(lane.to, arrive, gap, CHEVRON.endInset, -1)
    : portPoint(lane.to, arrive, gap, CHEVRON.endInset + MERGE)
  const span = Math.hypot(end.point.x - start.point.x, end.point.y - start.point.y)
  const tension = PINS[laneKey(lane)]?.bend ?? LANE.tension
  return {
    p0: start.point,
    c0: add(start.point, start.n, span * tension),
    c1: add(end.point, end.n, span * tension),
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
  // Interpolated between samples, so anything placed by distance lands exactly where asked.
  const at = (s: number) => {
    const c = Math.min(total, Math.max(0, s))
    const i = Math.max(1, lengths.findIndex((l) => l >= c))
    const span = lengths[i]! - lengths[i - 1]!
    const f = span > 0 ? (c - lengths[i - 1]!) / span : 0
    const a = points[i - 1]!, b = points[i]!
    return { point: lerp(a.point, b.point, f), tangent: norm(lerp(a.tangent, b.tangent, f)), t: (i - 1 + f) / SAMPLES }
  }
  return { total, at, points, lengths }
}

const clearsFolds = ({ x, y }: Vec) => {
  const keep = BADGE.reach + SHEET.fold / 2 + FOLD_AIR
  return Math.abs(x - FOLD.x) >= keep && Math.abs(y - FOLD.y) >= keep
}

/** Arc position where a lane's drawing starts: `endInset` past the exit port, the same water the head leaves. */
const START = CHEVRON.endInset

/** Where other lanes cross `lane`, and how far a chip's centre must keep from each along it. */
function crossingsOn(lane: Lane, gap: number) {
  const key = laneKey(lane)
  return crossings(gap).flatMap((c) => {
    // The chip and its halo, plus the other lane's line and paper, stretched along this lane by the angle.
    const keep = BADGE.reach + Math.min(12, (LANE.width / 2 + CROSS_AIR) / Math.max(c.sin, 0.15))
    if (laneKey(c.over) === key) return [{ s: c.overAt, keep }]
    if (laneKey(c.under) === key) return [{ s: c.underAt, keep }]
    return []
  })
}

/** Reading order within a run, as compass points are named (NE, SE, SW, NW): N/S before E/W. */
const READ_ORDER: Record<Suit, number> = { N: 0, S: 1, E: 2, W: 3 }

/**
 * Where each suit badge sits: a run centred a quarter of the way along (kept clear of the start and of
 * the merge point), slid the least distance that clears both fold bands and every crossing on the lane,
 * toward the start first, or flagged (`stuck`) if none does. A run reads in `READ_ORDER` left to right
 * on a mostly horizontal lane, top to bottom on a mostly vertical one, whichever way the lane flows.
 */
function badgePlacement(lane: Lane, gap: number) {
  const { total, at } = sampleCurve(lane, gap)
  const suits = [...lane.suits].sort((a, b) => READ_ORDER[a] - READ_ORDER[b])
  // Offsets along the lane from the run's centre: chips a fixed paper gap apart, edge to edge.
  const step = 2 * BADGE.r + BADGE.gap
  const offsets = suits.map((_, i) => (i - (suits.length - 1) / 2) * step)
  const run = (centre: number) => {
    const { tangent } = at(centre)
    const forward = Math.abs(tangent.x) >= Math.abs(tangent.y) ? tangent.x >= 0 : tangent.y >= 0
    const ordered = forward ? suits : [...suits].reverse()
    return ordered.map((suit, i) => ({ suit, s: centre + offsets[i]!, ...at(centre + offsets[i]!) }))
  }
  const halfRun = Math.max(...offsets.map(Math.abs)) + BADGE.reach + BADGE_END_CLEAR
  const lo = START + halfRun
  const hi = total - halfRun
  // Too short to keep clear of both ends: centre it.
  const clamp = (c: number) => (lo > hi ? total / 2 : Math.min(hi, Math.max(lo, c)))
  const preferred = clamp(total * BADGE_AT)
  const crossed = crossingsOn(lane, gap)
  const clear = (b: { s: number; point: Vec }) =>
    clearsFolds(b.point) && crossed.every((c) => Math.abs(b.s - c.s) >= c.keep)
  for (let d = 0; d <= BADGE_SLIDE.max; d += BADGE_SLIDE.step) {
    // Toward the start first: a badge that drifts toward the far island reads as the wrong lane's.
    for (const c of d === 0 ? [preferred] : [preferred - d, preferred + d]) {
      const badges = run(clamp(c))
      if (badges.every(clear)) return { badges, stuck: false }
    }
  }
  return { badges: run(preferred), stuck: true }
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

/** Whether any of a lane's art (curve, badges) strays out of the field. */
function escapes(lane: Lane, gap: number) {
  const { total, at } = sampleCurve(lane, gap)
  const curve = Array.from({ length: SAMPLES + 1 }, (_, i) => at((total * i) / SAMPLES).point)
  const { badges } = badgePlacement(lane, gap)
  return curve.some((p) => !inField(p, CHEVRON.arm)) || badges.some((b) => !inField(b.point, BADGE.reach))
}

/** The lane from its start to its merge point (the head lives on the arrival port's stub), or for a pair to its own head. */
function LaneArt({ lane, gap, guides }: { lane: Lane; gap: number; guides: boolean }) {
  const { p0, c0, c1, p1 } = laneGeometry(lane, gap)
  const { at } = sampleCurve(lane, gap)
  const line = from(p0, c0, c1, p1, at(START).t)
  const d = `M ${pt(line.p0)} C ${pt(line.c0)} ${pt(line.c1)} ${pt(line.p1)}`
  return (
    <g>
      {guides && escapes(lane, gap) && (
        <path d={d} data-escapes={laneKey(lane)} fill="none" stroke={COLOR.guide} strokeWidth={4} opacity={0.4} />
      )}
      <path
        d={d}
        fill="none"
        stroke={COLOR.lane}
        strokeWidth={LANE.width}
      />
      {isPair(lane) && <Chevron tip={p1} dir={norm({ x: p1.x - c1.x, y: p1.y - c1.y })} />}
    </g>
  )
}

/** Each one-way arrival port once: the stub every lane arriving there merges into, and its head. */
function ArrivalStubs({ gap }: { gap: number }) {
  const ports = new Map<string, { id: string; port: Compass }>()
  for (const lane of LANES.filter((l) => !isPair(l))) {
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

/** Paper (mm) either side of a lane where another passes over it, like the badge halos. */
const CROSS_AIR = 1
/** Gaps on one lane closer than this (mm) merge, so no sliver of line survives between them. */
const CROSS_MERGE = 2
/** One-way lanes into the same port meet where they merge; within this (mm) of their ends it's that merge. */
const CROSS_END_CLEAR = 4
/** Width of the paper that cuts a lane: the line plus half a mm each side, so no edge survives. */
const CUT_WIDTH = LANE.width + 1

type Crossing = { over: Lane; under: Lane; overAt: number; underAt: number; sin: number }

/** Pairs pass over one-way lanes so their two lines stay whole; otherwise a stable arbitrary order. */
const overFirst = (a: Lane, b: Lane) => isPair(a) !== isPair(b) ? isPair(a) : laneKey(a) < laneKey(b)

const crossingsByGap = new Map<number, Crossing[]>()

/** Every place two lanes' drawn curves cross, with where along each it happens. */
function crossings(gap: number): Crossing[] {
  const cached = crossingsByGap.get(gap)
  if (cached) return cached
  const curves = LANES.map((lane) => {
    const { points, lengths, total } = sampleCurve(lane, gap)
    const xs = points.map((p) => p.point.x)
    const ys = points.map((p) => p.point.y)
    return {
      lane,
      points,
      lengths,
      total,
      box: { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }
    }
  })
  const drawn = (s: number) => s >= START
  // Only one-way lanes into the same arrival port meet on purpose, at their merge point.
  const merging = (a: Lane, b: Lane) => !isPair(a) && !isPair(b) && a.to === b.to && portsOf(a).in === portsOf(b).in
  const found: Crossing[] = []
  for (let i = 0; i < curves.length; i++) {
    for (let j = i + 1; j < curves.length; j++) {
      const a = curves[i]!, b = curves[j]!
      if (a.box.x1 < b.box.x0 || b.box.x1 < a.box.x0 || a.box.y1 < b.box.y0 || b.box.y1 < a.box.y0) continue
      const merge = merging(a.lane, b.lane)
      for (let p = 1; p < a.points.length; p++) {
        const a0 = a.points[p - 1]!.point, a1 = a.points[p]!.point
        for (let q = 1; q < b.points.length; q++) {
          const b0 = b.points[q - 1]!.point, b1 = b.points[q]!.point
          const da = { x: a1.x - a0.x, y: a1.y - a0.y }, db = { x: b1.x - b0.x, y: b1.y - b0.y }
          const den = da.x * db.y - da.y * db.x
          if (den === 0) continue
          const u = ((b0.x - a0.x) * db.y - (b0.y - a0.y) * db.x) / den
          const v = ((b0.x - a0.x) * da.y - (b0.y - a0.y) * da.x) / den
          if (u < 0 || u >= 1 || v < 0 || v >= 1) continue
          const sa = a.lengths[p - 1]! + u * (a.lengths[p]! - a.lengths[p - 1]!)
          const sb = b.lengths[q - 1]! + v * (b.lengths[q]! - b.lengths[q - 1]!)
          if (!drawn(sa) || !drawn(sb)) continue
          if (merge && sa > a.total - CROSS_END_CLEAR && sb > b.total - CROSS_END_CLEAR) continue
          const sin = Math.abs(den) / (Math.hypot(da.x, da.y) * Math.hypot(db.x, db.y))
          found.push(
            overFirst(a.lane, b.lane)
              ? { over: a.lane, under: b.lane, overAt: sa, underAt: sb, sin }
              : { over: b.lane, under: a.lane, overAt: sb, underAt: sa, sin }
          )
        }
      }
    }
  }
  crossingsByGap.set(gap, found)
  return found
}

/** The lane's curve between two arc positions, as polyline points. */
function stretch(lane: Lane, gap: number, from: number, to: number) {
  const { at } = sampleCurve(lane, gap)
  const steps = Math.max(1, Math.ceil((to - from) / BRIDGE_STEP))
  return Array.from({ length: steps + 1 }, (_, i) => at(from + ((to - from) * i) / steps).point)
}

/**
 * Crossings as bridges: the lane underneath is cut with paper `CROSS_AIR` either side of the lane
 * over it (longer at shallow angles, so the paper is even), then the lane over is redrawn whole.
 */
function CrossingGaps({ gap }: { gap: number }) {
  const all = crossings(gap)
  const cuts = new Map<string, { lane: Lane; spans: [number, number][] }>()
  for (const c of all) {
    // Along the lane underneath, the over-lane's line plus air either side, stretched by the angle.
    const half = Math.min(12, (LANE.width / 2 + CROSS_AIR) / Math.max(c.sin, 0.15))
    const entry = cuts.get(laneKey(c.under)) ?? { lane: c.under, spans: [] }
    entry.spans.push([c.underAt - half, c.underAt + half])
    cuts.set(laneKey(c.under), entry)
  }
  const merged = [...cuts.values()].flatMap(({ lane, spans }) => {
    spans.sort((p, q) => p[0] - q[0])
    const out: [number, number][] = []
    for (const span of spans) {
      const last = out[out.length - 1]
      if (last && span[0] - last[1] < CROSS_MERGE) last[1] = Math.max(last[1], span[1])
      else out.push([...span])
    }
    return out.map(([a, b]) => ({ lane, a, b }))
  })
  return (
    <g>
      {merged.map(({ lane, a, b }) => (
        <polyline
          key={`cut-${laneKey(lane)}-${a.toFixed(1)}`}
          points={stretch(lane, gap, a, b).map(pt).join(" ")}
          fill="none"
          stroke={COLOR.paper}
          strokeWidth={CUT_WIDTH}
        />
      ))}
      {all.map((c) => {
        // Enough of the over-lane to span the paper cut across it, at any angle.
        const half = Math.min(12, CUT_WIDTH / Math.max(c.sin, 0.15)) + 1
        return (
          <polyline
            key={`over-${laneKey(c.over)}-${c.overAt.toFixed(1)}`}
            data-crossing={`${laneKey(c.over)} over ${laneKey(c.under)}`}
            points={stretch(c.over, gap, c.overAt - half, c.overAt + half).map(pt).join(" ")}
            fill="none"
            stroke={COLOR.lane}
            strokeWidth={LANE.width}
          />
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

/** Sample spacing (mm) for paper cuts along a curve, fine enough to follow it. */
const BRIDGE_STEP = 0.5

function LaneBadges({ lane, gap, guides }: { lane: Lane; gap: number; guides: boolean }) {
  const { badges, stuck } = badgePlacement(lane, gap)
  // Cut the lane itself from a halo before the first chip to a halo past the last, along the curve: the
  // run reads as one unit at any spacing or angle, and no other lane is touched.
  const clear = BADGE.r + BADGE.halo
  const cut = stretch(lane, gap, badges[0]!.s - clear, badges[badges.length - 1]!.s + clear)
  return (
    <g>
      <polyline points={cut.map(pt).join(" ")} fill="none" stroke={COLOR.paper} strokeWidth={CUT_WIDTH} />
      {badges.map(({ suit, point }) => <SuitShape key={suit} suit={suit} cx={point.x} cy={point.y} r={BADGE.r} />)}
      {guides && stuck &&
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

/**
 * An island's name tag (mm): a dark tag hanging from the island's top tangent (its top edge on the
 * rim's outer edge), white uppercase text in the card-name style, leaving the island's centre for
 * iconography. The tag hugs the rendered text (measured, not estimated).
 */
const RIM = 1
const TAG_TEXT = 3.8
const TAG = {
  text: TAG_TEXT,
  padX: 1.1 * TAG_TEXT,
  height: 1.75 * TAG_TEXT,
  top: ISLAND_R + RIM / 2,
  corner: 0.8,
  roleGap: 4
}

function IslandTag({ x, y, name }: { x: number; y: number; name: string }) {
  const text = useRef<SVGTextElement>(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => setWidth(text.current?.getComputedTextLength() ?? 0), [name])
  const w = width + 2 * TAG.padX
  const cy = y - TAG.top + TAG.height / 2
  return (
    <g>
      <rect
        x={x - w / 2}
        y={y - TAG.top}
        width={w}
        height={TAG.height}
        rx={TAG.corner}
        fill={COLOR.ink}
        visibility={width ? "visible" : "hidden"}
      />
      <text
        ref={text}
        x={x}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={TAG.text}
        fontWeight={700}
        letterSpacing={TAG.text * 0.05}
        fill={COLOR.paper}
        fontFamily="Georgia, serif"
      >
        {name.toUpperCase()}
      </text>
    </g>
  )
}

/**
 * Role symbols (mm): a square `size` box centred on the island, clear of the tag, in `lane` grey so
 * they sit back behind the name tag. Markets show the `marks/trade-exchange.svg` symbol.
 */
const SYMBOL = { size: 20 }

/** A mark's art: a `marks/<name>.svg`, or a Lucide stand-in until that file lands. */
type MarkArt = ({ kind: "file" } & ReturnType<typeof parseMarkFile>) | { kind: "icon"; icon: LucideIcon }

function markFile(name: string, standIn?: LucideIcon): MarkArt | undefined {
  const raw = MARK_FILES[name]
  if (raw !== undefined) return { kind: "file", ...parseMarkFile(raw) }
  return standIn && { kind: "icon", icon: standIn }
}

const TRADE = markFile("trade-exchange")
const CREW = markFile("crew")
const REPAIR = markFile("repair", Hammer)
const SAILS = markFile("sails", Sailboat)
const WEAPONS = markFile("weapons")
const SHIP = markFile("smuggler-ship")

/** A source island's good and how many crew earn one free, by island id. */
const SOURCES: Record<string, { good: MarkArt | undefined; crew: number }> = {
  sugar: { good: markFile("sugar"), crew: 1 },
  rum: { good: markFile("rum-barrel"), crew: 2 },
  spice: { good: markFile("spices"), crew: 3 }
}

/** One mark file drawn in an `size` mm square at (x, y), its top-left corner. */
function Mark(
  { file, x, y, size, halo }: {
    file: MarkArt | undefined
    x: number
    y: number
    size: number
    /** A land-coloured outline (mm) cut round the art, to part it from art behind. */
    halo?: number | undefined
  }
) {
  if (!file) return null
  if (file.kind === "icon") return <file.icon x={x} y={y} width={size} height={size} strokeWidth={2} />
  const units = Number(file.viewBox.split(/\s+/)[2] ?? 24) / size
  return (
    <svg
      x={x}
      y={y}
      width={size}
      height={size}
      viewBox={file.viewBox}
      overflow="visible"
      style={halo ? { stroke: COLOR.land, strokeWidth: 2 * halo * units, paintOrder: "stroke" } : undefined}
      dangerouslySetInnerHTML={{ __html: file.inner }}
    />
  )
}

/**
 * `count` copies of a mark (crew, ships) in a `size` mm column centred at (cx, cy): one meeple, or a tight cluster, each meeple
 * in front of the ones listed before it and parted from them by a land-coloured halo. Two step
 * down-right; three form a triangle, two behind and one in front. Offsets are in column widths.
 */
type ClusterLayout = {
  scale: number
  at: readonly (readonly [number, number])[]
  /** Depth by tone instead of a halo: copies behind the front one in `muted`, nothing cut away. */
  fade?: boolean
}

const CLUSTERS: Record<number, ClusterLayout> = {
  2: { scale: 0.78, at: [[-0.1, -0.1], [0.1, 0.1]] },
  3: { scale: 0.66, at: [[-0.17, -0.12], [0.17, -0.12], [0, 0.12]] }
}
const CLUSTER_HALO = 0.6

type ClusterLayouts = typeof CLUSTERS

/**
 * Ships are wide, with fine rigging a halo would bite into, so two sail staggered (one behind,
 * up and to the left) and the one behind is faded rather than cut. They need a wider column
 * (`SHIP_COLUMN` marks) than the upright meeples.
 */
const SHIP_COLUMN = 1.5
const SHIP_CLUSTERS: ClusterLayouts = {
  2: { scale: 0.85, at: [[-0.28, -0.2], [0.22, 0.16]], fade: true }
}

function Cluster(
  { art, count, cx, cy, size, layouts = CLUSTERS }: {
    art: MarkArt | undefined
    count: number
    cx: number
    cy: number
    size: number
    layouts?: ClusterLayouts | undefined
  }
) {
  const cluster = layouts[count]
  if (!cluster) return <Mark file={art} x={cx - size / 2} y={cy - size / 2} size={size} />
  const s = size * cluster.scale
  return (
    <g>
      {cluster.at.map(([dx, dy], k) => (
        <g key={k} color={cluster.fade && k < cluster.at.length - 1 ? COLOR.muted : undefined}>
          <Mark
            file={art}
            x={cx + dx * size - s / 2}
            y={cy + dy * size - s / 2}
            size={s}
            halo={k > 0 && !cluster.fade ? CLUSTER_HALO : undefined}
          />
        </g>
      ))}
    </g>
  )
}

/**
 * A source's rules in two rows split by a hairline (mm), on three shared columns so the rows line up:
 * on top `good PER crew` (1 good free per crew aboard), below `coin → good` (buy more), the arrow
 * (the rule rows' length) centred under PER. The middle column is PER's rendered width, measured; the outer two are one mark wide.
 * The coin is a ring around a "$".
 */
const SOURCE_MARK = 12
const SOURCE = {
  mark: SOURCE_MARK,
  coin: 0.85 * SOURCE_MARK,
  /** The coin's "$", as a share of the coin's width. */
  coinText: 0.62,
  gap: 1.6,
  text: 3,
  /** Each row's centre sits this far from the hairline, so marks clear it by 1.5mm. */
  row: SOURCE_MARK / 2 + 1.5,
  line: 0.3
}

function SourceRules(
  { x, y, good, crew }: { x: number; y: number; good: MarkArt | undefined; crew: number }
) {
  const text = useRef<SVGTextElement>(null)
  const [per, setPer] = useState(0)
  useLayoutEffect(() => setPer(text.current?.getComputedTextLength() ?? 0), [])
  const { mark, coin, coinText, gap, text: size, row, line } = SOURCE
  const half = mark + gap + per / 2
  const left = x - half + mark / 2
  const right = x + half - mark / 2
  const top = y - row
  const bottom = y + row
  // The rule rows' arrow, scaled with the marks so it keeps its proportion beside larger art.
  const k = mark / RULE.mark
  const arrow = RULE.arrow * k
  const head = RULE.head * k
  return (
    <g visibility={per ? "visible" : "hidden"}>
      <Mark file={good} x={left - mark / 2} y={top - mark / 2} size={mark} />
      <text
        ref={text}
        x={x}
        y={top}
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="Georgia, serif"
        fontWeight={700}
        fontSize={size}
        letterSpacing={size * 0.05}
        fill="currentColor"
      >
        PER
      </text>
      <Cluster art={CREW} count={crew} cx={right} cy={top} size={mark} />
      <line x1={x - half} y1={y} x2={x + half} y2={y} stroke="currentColor" strokeWidth={line} />
      <circle cx={left} cy={bottom} r={coin / 2 - 0.35} fill={COLOR.paper} stroke="currentColor" strokeWidth={0.7} />
      <text
        x={left}
        y={bottom}
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily={FONT.numerals}
        fontWeight={700}
        fontSize={coin * coinText}
        fill="currentColor"
      >
        $
      </text>
      <Arrow x1={x - arrow / 2} x2={x + arrow / 2} y={bottom} head={head} weight={0.6 * k} />
      <Mark file={good} x={right - mark / 2} y={bottom - mark / 2} size={mark} />
    </g>
  )
}

/**
 * A row of rule parts (mm) centred at (x, y), laid out left to right from their widths: marks one
 * `mark` wide, the coin `coin` wide, the arrow `arrow` long, words as rendered (measured).
 */
type RulePart =
  | { kind: "mark"; art: MarkArt | undefined }
  /** `columns`: the part's width in marks (default 1), kept the same across rows so they align. */
  | {
    kind: "cluster"
    art: MarkArt | undefined
    count: number
    layouts?: ClusterLayouts
    columns?: number
    /** A lone copy in a wide column sits at its end, by the next part; clusters fill it. */
    hug?: boolean
  }
  /** `tight` closes the gap on its inner side, for parentheses hugging what they hold. */
  | { kind: "word"; text: string; size?: number; weight?: number; tight?: "left" | "right" }
  /** A coin showing `label` (a price), or "$" for "gold, per unit". */
  | { kind: "coin"; label?: string }
  | { kind: "arrow" }
  /** "Nothing": a cross the size of a coin. */
  | { kind: "none" }
  /** Wind cards: one, or a fan of two (the back one faded), one mark tall. */
  | { kind: "card"; count: 1 | 2 }

const RULE_MARK = 7.5
/**
 * `arrowPad`: clear space inside the arrow's slot on each side. The coin fills its slot edge to edge
 * while mark art sits inset in its square, so without it the arrow reads crammed against the coin.
 */
const RULE = {
  mark: RULE_MARK,
  coin: 0.85 * RULE_MARK,
  arrow: 3.2,
  arrowPad: 0.9,
  gap: 1,
  tight: 0.3,
  text: 3,
  head: 1.2
}

function Coin({ cx, cy, d, label = "$" }: { cx: number; cy: number; d: number; label?: string | undefined }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={d / 2 - 0.35} fill={COLOR.paper} stroke="currentColor" strokeWidth={0.7} />
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily={FONT.numerals}
        fontWeight={700}
        fontSize={d * 0.62}
        fill="currentColor"
        style={{ fontVariantNumeric: "lining-nums" }}
      >
        {label}
      </text>
    </g>
  )
}

function Arrow(
  { x1, x2, y, head, weight = 0.6 }: { x1: number; x2: number; y: number; head: number; weight?: number }
) {
  return (
    <g fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round">
      <line x1={x1} y1={y} x2={x2} y2={y} />
      <polyline points={`${x2 - head},${y - head} ${x2},${y} ${x2 - head},${y + head}`} />
    </g>
  )
}

function Word(
  { x, y, text, size, weight = 700, measure }: {
    x: number
    y: number
    text: string
    size: number
    weight?: number | undefined
    measure?: (w: number) => void
  }
) {
  const ref = useRef<SVGTextElement>(null)
  const report = useRef(measure)
  report.current = measure
  // Measure once per text and size; the callback is read through a ref so a new closure each render
  // doesn't re-run this (and loop through the parent's state).
  useLayoutEffect(() => report.current?.(ref.current?.getComputedTextLength() ?? 0), [text, size, weight])
  return (
    <text
      ref={ref}
      x={x}
      y={y}
      textAnchor="middle"
      dominantBaseline="central"
      fontFamily="Georgia, serif"
      fontWeight={weight}
      fontSize={size}
      letterSpacing={size * 0.05}
      fill="currentColor"
    >
      {text}
    </text>
  )
}

/**
 * A generic wind card (mm): a rounded card `height` tall with a four-point compass star, standing for
 * "a Wind" of any suit. Two fan out from a shared foot, the back one faded like a ship pair's.
 */
const CARD = { aspect: 0.66, corner: 0.8, line: 0.5, star: 0.32, fan: 11 }

function WindCard(
  { cx, cy, height, angle = 0, color }: { cx: number; cy: number; height: number; angle?: number; color?: string }
) {
  const w = height * CARD.aspect
  const r = w * CARD.star
  const t = r * 0.28
  const star = `M ${cx} ${cy - r} L ${cx + t} ${cy - t} L ${cx + r} ${cy} L ${cx + t} ${cy + t} L ${cx} ${cy + r} L ${
    cx - t
  } ${cy + t} L ${cx - r} ${cy} L ${cx - t} ${cy - t} Z`
  return (
    <g color={color} transform={`rotate(${angle} ${cx} ${cy + height / 2})`}>
      <rect
        x={cx - w / 2}
        y={cy - height / 2}
        width={w}
        height={height}
        rx={CARD.corner}
        fill={COLOR.paper}
        stroke="currentColor"
        strokeWidth={CARD.line}
      />
      <path d={star} fill="currentColor" />
    </g>
  )
}

function WindCards({ cx, cy, height, count }: { cx: number; cy: number; height: number; count: 1 | 2 }) {
  if (count === 1) return <WindCard cx={cx} cy={cy} height={height} />
  const shift = height * 0.12
  return (
    <g>
      <WindCard cx={cx - shift} cy={cy} height={height} angle={-CARD.fan} color={COLOR.muted} />
      <WindCard cx={cx + shift} cy={cy} height={height} angle={CARD.fan} />
    </g>
  )
}

/** `scale` enlarges the whole row about its centre, strokes included, for a lone row with room. */
function RuleRow({ x, y, parts, scale = 1 }: { x: number; y: number; parts: readonly RulePart[]; scale?: number }) {
  const [words, setWords] = useState<Record<number, number>>({})
  const { mark, coin, arrow, arrowPad, gap, tight, text, head } = RULE
  const width = (p: RulePart, k: number) =>
    p.kind === "mark"
      ? mark
      : p.kind === "cluster"
      ? mark * (p.columns ?? 1)
      : p.kind === "coin"
      ? coin
      : p.kind === "arrow"
      ? arrow + 2 * arrowPad
      : p.kind === "none"
      ? coin
      : p.kind === "card"
      ? mark * (p.count === 2 ? 1.1 : 0.7)
      : words[k] ?? 0
  /** The gap after part k: tight when either side asks to hug the other. */
  const after = (k: number) => {
    const a = parts[k]
    const b = parts[k + 1]
    const hug = (a?.kind === "word" && a.tight === "left") || (b?.kind === "word" && b.tight === "right")
    return hug ? tight : gap
  }
  const ready = parts.every((p, k) => p.kind !== "word" || words[k] !== undefined)
  const total = parts.reduce((sum, p, k) => sum + width(p, k) + (k < parts.length - 1 ? after(k) : 0), 0)
  let left = x - total / 2
  return (
    <g
      visibility={ready ? "visible" : "hidden"}
      transform={scale === 1 ? undefined : `translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})`}
    >
      {parts.map((p, k) => {
        const w = width(p, k)
        const at = left
        left += w + after(k)
        const cx = at + w / 2
        switch (p.kind) {
          case "mark":
            return <Mark key={k} file={p.art} x={at} y={y - mark / 2} size={mark} />
          case "coin":
            return <Coin key={k} cx={cx} cy={y} d={coin} label={p.label} />
          case "none": {
            const r = coin * 0.18
            return (
              <g key={k} stroke="currentColor" strokeWidth={0.7} strokeLinecap="round">
                <line x1={cx - r} y1={y - r} x2={cx + r} y2={y + r} />
                <line x1={cx - r} y1={y + r} x2={cx + r} y2={y - r} />
              </g>
            )
          }
          case "card":
            return <WindCards key={k} cx={cx} cy={y} height={mark} count={p.count} />
          case "cluster":
            return (
              <Cluster
                key={k}
                art={p.art}
                count={p.count}
                cx={p.hug && p.count === 1 ? at + w - mark / 2 : cx}
                cy={y}
                size={mark}
                layouts={p.layouts}
              />
            )
          case "arrow":
            return <Arrow key={k} x1={at + arrowPad} x2={at + w - arrowPad} y={y} head={head} />
          case "word":
            return (
              <Word
                key={k}
                x={cx}
                y={y}
                text={p.text}
                size={p.size ?? text}
                weight={p.weight}
                measure={(m) => setWords((ws) => (ws[k] === m ? ws : { ...ws, [k]: m }))}
              />
            )
        }
      })}
    </g>
  )
}

/**
 * The shipyard (mm): repair, or (below the hairline) refit; the line itself reads as OR. Top: one
 * repair free + (a repair PER coin). Bottom: pay (the mat's sails price) for the next sails level.
 */
/** Both rows at full size, centred on the hairline; the long repair row may run close to the rim. */
const YARD = { row: RULE.mark / 2 + 2.5, rule: 30, line: 0.3, paren: RULE.mark * 0.6, plus: 3.4 }

function ShipyardRules({ x, y }: { x: number; y: number }) {
  const { row, rule, line, paren, plus } = YARD
  return (
    <g>
      <RuleRow
        x={x}
        y={y - row}
        parts={[
          { kind: "mark", art: REPAIR },
          { kind: "word", text: "+", size: plus },
          { kind: "word", text: "(", size: paren, weight: 400, tight: "left" },
          { kind: "mark", art: REPAIR },
          { kind: "word", text: "PER" },
          { kind: "coin" },
          { kind: "word", text: ")", size: paren, weight: 400, tight: "right" }
        ]}
      />
      <line x1={x - rule / 2} y1={y} x2={x + rule / 2} y2={y} stroke="currentColor" strokeWidth={line} />
      <RuleRow x={x} y={y + row} parts={[{ kind: "coin" }, { kind: "arrow" }, { kind: "mark", art: SAILS }]} />
    </g>
  )
}

/** The recruiting island (mm): one row, (coin PER crew) → crew: a new hand costs 1 per crew aboard. */
function RecruitRules({ x, y }: { x: number; y: number }) {
  const { paren } = YARD
  return (
    <RuleRow
      x={x}
      y={y}
      parts={[
        { kind: "word", text: "(", size: paren, weight: 400, tight: "left" },
        { kind: "coin" },
        { kind: "word", text: "PER" },
        { kind: "mark", art: CREW },
        { kind: "word", text: ")", size: paren, weight: 400, tight: "right" },
        { kind: "arrow" },
        { kind: "mark", art: CREW }
      ]}
    />
  )
}

/**
 * The arms dealer (mm): weapons cost more in company. Top, alone (just your ship): `alone` gold per
 * weapon; below the hairline, with another smuggler on the island: `crowd`. Both rows share the same
 * column widths so they line up; the lone ship hugs the end of its wide column, by the coin.
 */
const ARMS = { alone: 2, crowd: 4 }

function ArmoryRules({ x, y }: { x: number; y: number }) {
  const { row, rule, line } = YARD
  const price = (ships: number, cost: number): RulePart[] => [
    { kind: "cluster", art: SHIP, count: ships, layouts: SHIP_CLUSTERS, columns: SHIP_COLUMN, hug: true },
    { kind: "coin", label: String(cost) },
    { kind: "arrow" },
    { kind: "mark", art: WEAPONS }
  ]
  return (
    <g>
      <RuleRow x={x} y={y - row} parts={price(1, ARMS.alone)} />
      <line x1={x - rule / 2} y1={y} x2={x + rule / 2} y2={y} stroke="currentColor" strokeWidth={line} />
      <RuleRow x={x} y={y + row} parts={price(2, ARMS.crowd)} />
    </g>
  )
}

/**
 * The reef (mm): dive for wreckage, 1 gold, but only alone; in company, nothing. Same grammar as the
 * arms dealer: one ship over the hairline, a pair below.
 */
const SALVAGE = { alone: 1 }

function SalvageRules({ x, y }: { x: number; y: number }) {
  const { row, rule, line } = YARD
  const ships = (count: number): RulePart => ({
    kind: "cluster",
    art: SHIP,
    count,
    layouts: SHIP_CLUSTERS,
    columns: SHIP_COLUMN,
    hug: true
  })
  return (
    <g>
      <RuleRow
        x={x}
        y={y - row}
        parts={[ships(1), { kind: "arrow" }, { kind: "coin", label: String(SALVAGE.alone) }]}
      />
      <line x1={x - rule / 2} y1={y} x2={x + rule / 2} y2={y} stroke="currentColor" strokeWidth={line} />
      <RuleRow x={x} y={y + row} parts={[ships(2), { kind: "arrow" }, { kind: "none" }]} />
    </g>
  )
}

/**
 * The breakers (mm): draw 2 Winds, keep 1 (the other to the deep sea): two cards → one. A lone short
 * row, so it's drawn `DRAW_SCALE` times the rule rows' size.
 */
const DRAW_SCALE = 1.5

function DrawRules({ x, y }: { x: number; y: number }) {
  return (
    <RuleRow
      x={x}
      y={y}
      scale={DRAW_SCALE}
      parts={[{ kind: "card", count: 2 }, { kind: "arrow" }, { kind: "card", count: 1 }]}
    />
  )
}

/**
 * The chartmaker (mm): buy a card from the off-map card row, gold → card. Prices live on the row (slot
 * prices), not here, so they can change without reprinting the map. Drawn at the breakers' scale.
 */
function BuyCardRules({ x, y }: { x: number; y: number }) {
  return (
    <RuleRow
      x={x}
      y={y}
      scale={DRAW_SCALE}
      parts={[{ kind: "coin" }, { kind: "arrow" }, { kind: "card", count: 1 }]}
    />
  )
}

function IslandSymbol({ id, x, y, role }: { id: string; x: number; y: number; role: Role }) {
  const { size } = SYMBOL
  return (
    <g color={COLOR.lane}>
      {role === "market" && <Mark file={TRADE} x={x - size / 2} y={y - size / 2} size={size} />}
      {role === "shipyard" && <ShipyardRules x={x} y={y} />}
      {role === "recruit" && <RecruitRules x={x} y={y} />}
      {role === "armory" && <ArmoryRules x={x} y={y} />}
      {role === "salvage" && <SalvageRules x={x} y={y} />}
      {role === "draw" && <DrawRules x={x} y={y} />}
      {role === "chartmaker" && <BuyCardRules x={x} y={y} />}
      {SOURCES[id] && <SourceRules x={x} y={y} good={SOURCES[id].good} crew={SOURCES[id].crew} />}
    </g>
  )
}

function IslandArt({ id }: { id: string }) {
  const { x, y, name, role } = island(id)
  const label = ROLE_LABEL[role]
  return (
    <g>
      <circle cx={x} cy={y} r={ISLAND_R} fill={COLOR.land} stroke={COLOR.ink} strokeWidth={RIM} />
      <IslandTag x={x} y={y} name={name} />
      <IslandSymbol id={id} x={x} y={y} role={role} />
      {label && (
        <text
          x={x}
          y={y - TAG.top + TAG.height + TAG.roleGap}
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

/** Screen-only: the fold bands and the 17×17in field. */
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
      <CrossingGaps gap={style.gap} />
      {ISLANDS.map(({ id }) => <IslandArt key={id} id={id} />)}
      {guides && <PortDots gap={style.gap} />}
      {LANES.map((lane) => <LaneBadges key={`${lane.from}-${lane.to}`} lane={lane} gap={style.gap} guides={guides} />)}
    </g>
  )
}
