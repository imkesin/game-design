import { pairKey, polygonCentroid, type Pt } from "~/shared/map/geometry"
import type { Grid, GridId } from "./grids"
import { CENTER, type Frame, nearestVertex, STEP, VERTEX_BY_KEY, vertexKey } from "./lattice"
import type { Hint } from "./spec"
import { distanceToSegment, type Edge, inside, type Shape } from "./warp"
import { type Zone, zoneOfDot } from "./zones"

/**
 * Direction hints: where a zone's side is shut (land or the frame), a printed wind disc with a short
 * arrow says which zone that wind sails to instead. The wind is read off the side the author clicked:
 * the compass direction from the cell's centre out through that side, snapped to the grid's winds.
 */

/** Each grid's winds, as compass angles (counter-clockwise from east, y up). */
const WINDS: Record<GridId, readonly { wind: string; angle: number }[]> = {
  square: [{ wind: "E", angle: 0 }, { wind: "N", angle: 90 }, { wind: "W", angle: 180 }, { wind: "S", angle: 270 }],
  hex: [
    { wind: "E", angle: 0 },
    { wind: "NE", angle: 60 },
    { wind: "NW", angle: 120 },
    { wind: "W", angle: 180 },
    { wind: "SW", angle: 240 },
    { wind: "SE", angle: 300 }
  ]
}

const centre = (shape: Shape) => polygonCentroid(shape.clipped.length >= 3 ? shape.clipped : shape.corners)

function windToward(grid: Grid, from: Pt, to: Pt) {
  const angle = (Math.atan2(from[1] - to[1], to[0] - from[0]) * 180) / Math.PI
  const off = (a: number) => Math.abs(((angle - a + 540) % 360) - 180)
  return WINDS[grid.id].reduce((a, b) => (off(b.angle) < off(a.angle) ? b : a)).wind
}

export type Side = { cell: string; wind: string; a: Pt; b: Pt }

/** The drawn side of the cell under `p` nearest to it: dissolved borders are inside a zone, not sides. */
export function sideAt(
  grid: Grid,
  shapes: ReadonlyMap<string, Shape>,
  dissolved: ReadonlySet<string>,
  p: Pt
): Side | undefined {
  const shape = cellAt(shapes, p)
  if (shape === undefined) return undefined
  const { cell, corners } = shape
  let best: Side | undefined
  let bestD = Infinity
  corners.forEach((a, k) => {
    const b = corners[(k + 1) % corners.length]!
    if (dissolved.has(pairKey(cell.cornerKeys[k]!, cell.cornerKeys[(k + 1) % corners.length]!))) return
    const d = distanceToSegment(p, a, b)
    if (d < bestD) {
      bestD = d
      best = { cell: cell.key, wind: windToward(grid, centre(shape), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), a, b }
    }
  })
  return best
}

export function cellAt(shapes: ReadonlyMap<string, Shape>, p: Pt): Shape | undefined {
  for (const shape of shapes.values()) if (inside(p, shape.corners)) return shape
  return undefined
}

export type HintMarkAt = { wind: string; at: Pt; angle: number }

/** Hint mark size (mm): the map's wind disc on a paper halo, with a short arrow through it. */
export const HINT = { r: 3, halo: 0.8, tail: 1.2, head: 2.2, headHalf: 1.2, line: 0.6 }
/** How far inside the frame a mark's centre stays: its halo plus a little air. */
const FRAME_CLEAR = HINT.r + HINT.halo + 1.5
/** Dot pairs this much longer than the closest still count as where two bodies meet. */
const MEET_SLACK = 1.05

/** Marks sharing a border line up along it this far apart (centre to centre): two halos and some air. */
const SPACING = 2 * (HINT.r + HINT.halo) + 1.5
/** A hint's wind for a dead end: every wind sails to the target. Drawn as a compass star. */
export const ANY_WIND = "*"
const COMPASS = [ANY_WIND, "N", "NE", "E", "SE", "S", "SW", "W", "NW"]

/**
 * Every hint's mark (index for index; undefined where a hint's zones are gone): where it sits and which
 * way its arrow points (screen degrees, clockwise from east). See `anchor` for one mark's spot. Marks
 * between the same two zones, either way round, share that spot, so they line up along the border in
 * compass order: the first on the spot, the rest stepping back from the frame, onto water only.
 * Dragged marks stay where they were put.
 */
export function placeHints(
  zones: readonly Zone[],
  shapes: ReadonlyMap<string, Shape>,
  edges: readonly Edge[],
  frame: Frame,
  hints: readonly Hint[]
): (HintMarkAt | undefined)[] {
  const anchors = hints.map((h) => anchor(zones, shapes, edges, frame, h))
  const out: (HintMarkAt | undefined)[] = anchors.map((a) =>
    a === undefined ? undefined : { wind: a.wind, at: a.dragged ?? a.spot, angle: a.angle }
  )
  const groups = new Map<string, number[]>()
  anchors.forEach((a, k) => {
    if (a !== undefined && a.dragged === undefined) groups.set(a.pair, [...(groups.get(a.pair) ?? []), k])
  })
  for (const group of groups.values()) {
    if (group.length < 2) continue
    group.sort((i, j) => COMPASS.indexOf(anchors[i]!.wind) - COMPASS.indexOf(anchors[j]!.wind))
    const { spot, back, water } = anchors[group[0]!]!
    const at = (step: number): Pt => [spot[0] + back[0] * step * SPACING, spot[1] + back[1] * step * SPACING]
    const fits = (p: Pt) => frameDistance(p, frame) >= FRAME_CLEAR - 0.01 && water.has(vertexKey(...nearestVertex(p)))
    // Walk back from the frame while it's water, then the other way; never across land.
    const steps = [0]
    for (let n = 1; steps.length < group.length && fits(at(n)); n++) steps.push(n)
    for (let n = -1; steps.length < group.length && fits(at(n)); n--) steps.push(n)
    // Not enough water along the border: the rest just keep stepping back.
    while (steps.length < group.length) steps.push(Math.max(...steps) + 1)
    group.forEach((k, slot) => (out[k] = { ...out[k]!, at: at(steps[slot]!) }))
  }
  return out
}

type Anchor = {
  wind: string
  angle: number
  /** The two zone numbers, sorted: marks between the same zones share a border. */
  pair: string
  spot: Pt
  /** Unit vector along the border, away from the frame: where further marks go. */
  back: Pt
  water: ReadonlySet<string>
  dragged?: Pt
}

/**
 * One mark on its own. The bodies meet along every pair of their dots (inside their own cells, so
 * pairs straddle the border) about as close as the closest pair. The mark takes the meeting spot
 * nearest the board's edge, since a shut side is often the edge itself; on a drawn border between the
 * two it snaps onto the line, then slides along it to just inside the frame if that's still water. The
 * arrow points across, from source to target.
 */
function anchor(
  zones: readonly Zone[],
  shapes: ReadonlyMap<string, Shape>,
  edges: readonly Edge[],
  frame: Frame,
  hint: Hint
): Anchor | undefined {
  const [from, to] = [zoneOfDot(zones, hint.cell, hint.dot), zoneOfDot(zones, hint.toCell, hint.toDot)]
  if (from === undefined || to === undefined || from === to) return undefined
  const [as, bs] = [innerDots(from, shapes), innerDots(to, shapes)]
  const pairs: { a: Pt; b: Pt; d: number }[] = []
  for (const a of as) for (const b of bs) pairs.push({ a, b, d: Math.hypot(a[0] - b[0], a[1] - b[1]) })
  const closest = Math.min(...pairs.map((q) => q.d))
  const mid = ({ a, b }: { a: Pt; b: Pt }): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const meets = pairs.filter((q) => q.d <= closest * MEET_SLACK).map(mid)
  const water = new Set([...from.vertices, ...to.vertices])

  // One dot pair can straddle a slanted border diagonally; each side's dots near where they meet,
  // averaged, give the real crossing direction.
  const across = (p: Pt): Pt => {
    const [a, b] = [meanNear(as, p), meanNear(bs, p)]
    return a === undefined || b === undefined ? [0, 1] : [b[0] - a[0], b[1] - a[1]]
  }
  const onBorder = (p: Pt) => {
    const [x, y] = across(p)
    return sharedBorder(edges, from, to, p) ?? { at: p, along: [-y, x] as Pt }
  }

  // Open water to the frame: slide out to it from the meeting spot nearest the edge. Otherwise sit
  // mid-way along where the zones meet (the meeting spot nearest their average), clear of the coasts.
  const edgeMost = meets.reduce((x, y) => (frameDistance(y, frame) < frameDistance(x, frame) ? y : x))
  const edge = onBorder(edgeMost)
  const slid = towardFrame(edge.at, edge.along, frame, water)
  let spot = slid.at
  let meet = edgeMost
  if (!slid.reached) {
    const centre: Pt = [
      meets.reduce((t, p) => t + p[0], 0) / meets.length,
      meets.reduce((t, p) => t + p[1], 0) / meets.length
    ]
    meet = meets.reduce((x, y) => (dist(y, centre) < dist(x, centre) ? y : x))
    spot = onBorder(meet).at
  }
  const [dx, dy] = across(meet)
  return {
    wind: hint.wind,
    angle: (Math.atan2(dy, dx) * 180) / Math.PI,
    pair: [from.number, to.number].sort((x, y) => x - y).join("|"),
    spot,
    back: [-slid.toward[0], -slid.toward[1]],
    water,
    ...(hint.at === undefined ? {} : { dragged: [CENTER[0] + hint.at[0], CENTER[1] + hint.at[1]] as Pt })
  }
}

const dist = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1])

/** The drawn border between the two zones' cells nearest `p` (within a STEP): `p` on it, and its direction. */
function sharedBorder(edges: readonly Edge[], from: Zone, to: Zone, p: Pt): { at: Pt; along: Pt } | undefined {
  let best: { at: Pt; along: Pt } | undefined
  let bestD = STEP
  for (const e of edges) {
    if (e.cells.length !== 2) continue
    const [c, d] = e.cells as [string, string]
    const between = (from.cells.includes(c) && to.cells.includes(d)) || (from.cells.includes(d) && to.cells.includes(c))
    if (!between) continue
    const dist = distanceToSegment(p, e.a, e.b)
    if (dist >= bestD) continue
    const [dx, dy] = [e.b[0] - e.a[0], e.b[1] - e.a[1]]
    const t = Math.max(0, Math.min(1, ((p[0] - e.a[0]) * dx + (p[1] - e.a[1]) * dy) / (dx * dx + dy * dy || 1)))
    best = { at: [e.a[0] + t * dx, e.a[1] + t * dy], along: [dx, dy] }
    bestD = dist
  }
  return best
}

function frameDistance([x, y]: Pt, f: Frame) {
  return Math.min(x - f.x, f.x + f.width - x, y - f.y, f.y + f.height - y)
}

/**
 * Slides `p` along the border (direction `border`, either way round) toward the nearest frame side,
 * returning the spot, that direction (unit) and whether it got there,
 * stopping FRAME_CLEAR inside it, as long as the new spot's nearest dot is water of either zone. A
 * border running along the frame, or one ending in land, leaves `p` where it is (pulled in to
 * FRAME_CLEAR).
 */
function towardFrame(
  p: Pt,
  border: Pt,
  f: Frame,
  water: ReadonlySet<string>
): { at: Pt; toward: Pt; reached: boolean } {
  const sides: { gap: number; inward: Pt }[] = [
    { gap: p[0] - f.x, inward: [1, 0] },
    { gap: f.x + f.width - p[0], inward: [-1, 0] },
    { gap: p[1] - f.y, inward: [0, 1] },
    { gap: f.y + f.height - p[1], inward: [0, -1] }
  ]
  const { gap, inward } = sides.reduce((x, y) => (y.gap < x.gap ? y : x))
  const len = Math.hypot(border[0], border[1]) || 1
  let along: Pt = [border[0] / len, border[1] / len]
  let rate = -(along[0] * inward[0] + along[1] * inward[1])
  if (rate < 0) [along, rate] = [[-along[0], -along[1]], -rate]
  const clamp = (q: Pt): Pt => [
    Math.min(Math.max(q[0], f.x + FRAME_CLEAR), f.x + f.width - FRAME_CLEAR),
    Math.min(Math.max(q[1], f.y + FRAME_CLEAR), f.y + f.height - FRAME_CLEAR)
  ]
  if (gap <= FRAME_CLEAR) return { at: clamp(p), toward: along, reached: true }
  // Nearly parallel to the frame: sliding would run along it, not toward it.
  if (rate < 0.5) return { at: clamp(p), toward: along, reached: false }
  const s = (gap - FRAME_CLEAR) / rate
  const at = (t: number): Pt => [p[0] + along[0] * t, p[1] + along[1] * t]
  // Water the whole way, checked every half STEP, so the slide never crosses a spit of land.
  for (let t = 0; t < s; t += STEP / 2) {
    if (!water.has(vertexKey(...nearestVertex(at(t))))) return { at: clamp(p), toward: along, reached: false }
  }
  if (!water.has(vertexKey(...nearestVertex(at(s))))) return { at: clamp(p), toward: along, reached: false }
  return { at: clamp(at(s)), toward: along, reached: true }
}

const NEAR = 2 * STEP

function meanNear(dots: readonly Pt[], at: Pt): Pt | undefined {
  const near = dots.filter((p) => Math.hypot(p[0] - at[0], p[1] - at[1]) <= NEAR)
  if (near.length === 0) return undefined
  return [near.reduce((s, p) => s + p[0], 0) / near.length, near.reduce((s, p) => s + p[1], 0) / near.length]
}

function innerDots(zone: Zone, shapes: ReadonlyMap<string, Shape>): Pt[] {
  const polys = zone.cells.map((k) => shapes.get(k)!.corners)
  const dots = zone.vertices.map((k) => VERTEX_BY_KEY.get(k)!.p)
  const inner = dots.filter((p) => polys.some((poly) => inside(p, poly)))
  return inner.length > 0 ? inner : dots
}
