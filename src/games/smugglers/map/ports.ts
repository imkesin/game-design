import { island, ISLANDS, type Lane, LANES } from "~/games/smugglers/map/map"

/**
 * Every lane leaves and arrives at one of 8 fixed compass ports on its islands' rims, square to the
 * rim, like Fiber's pad sides.
 *
 *   - **Exits own their port.** A lane's suit badges sit near its start, so two exits sharing a port
 *     would make its badges ambiguous.
 *   - **Arrivals may share a port.** Lanes arriving at the same port merge just outside it and come in
 *     as one stub with one arrowhead. A port is never both an exit and an arrival.
 *
 * Ports are assigned automatically: the compass point nearest each end's ideal angle. A one-way lane
 * aims straight at its other island. A two-way pair keeps to starboard at **both** ends (30° off the
 * centre line, so it snaps to the side port): A→B leaves A and enters B on its right, B→A on its
 * right, and the two run side by side without crossing. `PINS` overrides any end by hand.
 */

/** Clockwise from east, 45° apart; SVG y points down, so "s" is +y. */
export const COMPASS = ["e", "se", "s", "sw", "w", "nw", "n", "ne"] as const
export type Compass = (typeof COMPASS)[number]

export const compassVec = (c: Compass) => {
  const a = (COMPASS.indexOf(c) * Math.PI) / 4
  return { x: Math.cos(a), y: Math.sin(a) }
}

const STARBOARD = (30 * Math.PI) / 180

/** Hand overrides, keyed `"from>to"`: `out` is the port at `from`, `in` the port at `to`. */
export const PINS: Partial<Record<string, { out?: Compass; in?: Compass }>> = {
  // Exchange has three two-way pairs; each keeps to starboard (Spice Key east, Gaol north, Reef west).
  "exchange>spice": { out: "se" },
  "spice>exchange": { in: "e" },
  "exchange>gaol": { out: "ne" },
  "gaol>exchange": { in: "nw" },
  "exchange>reef": { out: "w" },
  "reef>exchange": { in: "sw" }
}

export const laneKey = ({ from, to }: { from: string; to: string }) => `${from}>${to}`

const angleOf = (from: string, to: string) => {
  const a = island(from)
  const b = island(to)
  return Math.atan2(b.y - a.y, b.x - a.x)
}

/** Angular distance from `angle` to compass port `c`, in [0, π]. */
const miss = (angle: number, c: Compass) => {
  const d = Math.abs(angle - (COMPASS.indexOf(c) * Math.PI) / 4) % (2 * Math.PI)
  return d > Math.PI ? 2 * Math.PI - d : d
}

/** Starboard offset for a lane's ends: only a two-way pair needs one, to keep its arcs apart. */
const offset = ({ from, to }: Lane) => (LANES.some((l) => l.from === to && l.to === from) ? STARBOARD : 0)

function assign(): Map<string, { out: Compass; in: Compass }> {
  const out = new Map<string, Compass>()
  const into = new Map<string, Compass>()

  for (const { id } of ISLANDS) {
    const exits = LANES.filter((l) => l.from === id)
    const arrivals = LANES.filter((l) => l.to === id)
    const used = new Set<Compass>()

    for (const lane of exits) {
      const pinned = PINS[laneKey(lane)]?.out
      if (pinned === undefined) continue
      if (used.has(pinned)) throw new Error(`${id}: two exits pinned to ${pinned}`)
      used.add(pinned)
      out.set(laneKey(lane), pinned)
    }
    // Greedy over every (exit, port) pair, best fit first, each port taken once.
    const options = exits
      .filter((l) => !out.has(laneKey(l)))
      .flatMap((lane) => COMPASS.map((c) => ({ lane, c, cost: miss(angleOf(lane.from, lane.to) + offset(lane), c) })))
      .sort((p, q) => p.cost - q.cost)
    for (const { lane, c } of options) {
      if (out.has(laneKey(lane)) || used.has(c)) continue
      used.add(c)
      out.set(laneKey(lane), c)
    }

    for (const lane of arrivals) {
      const pinned = PINS[laneKey(lane)]?.in
      if (pinned !== undefined && used.has(pinned)) throw new Error(`${id}: arrival pinned to exit port ${pinned}`)
      const ideal = angleOf(lane.to, lane.from) - offset(lane)
      const best = pinned ??
        COMPASS.filter((c) => !used.has(c)).reduce((p, q) => (miss(ideal, q) < miss(ideal, p) ? q : p))
      into.set(laneKey(lane), best)
    }
  }

  return new Map(LANES.map((l) => [laneKey(l), { out: out.get(laneKey(l))!, in: into.get(laneKey(l))! }]))
}

export const PORTS = assign()

export function portsOf(lane: Lane) {
  const ports = PORTS.get(laneKey(lane))
  if (!ports) throw new Error(`no ports for ${laneKey(lane)}`)
  return ports
}
