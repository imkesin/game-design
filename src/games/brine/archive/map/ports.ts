import { island, ISLANDS, type Lane, LANES } from "~/games/brine/archive/map/map"

/**
 * Every lane leaves and arrives at one of 8 fixed compass ports on its islands' rims, square to the
 * rim, like Fiber's pad sides.
 *
 *   - **Exits own their port.** A lane's suit badges sit near its start, so two exits sharing a port
 *     would make its badges ambiguous.
 *   - **Arrivals may share a port.** Lanes arriving at the same port merge just outside it and come in
 *     as one stub with one arrowhead.
 *   - **A two-way pair shares one port at each end** (2026-11-27): A→B leaves A where B→A arrives,
 *     and the two are drawn side by side (see `MapArt`). That port is the pair's alone: no other exit
 *     or arrival uses it. Otherwise a port is never both an exit and an arrival.
 *
 * Ports are assigned automatically: the compass point nearest the straight line to the other island.
 * `PINS` overrides any end by hand; for a pair, a pin on either lane sets the shared port.
 */

/** Clockwise from east, 45° apart; SVG y points down, so "s" is +y. */
export const COMPASS = ["e", "se", "s", "sw", "w", "nw", "n", "ne"] as const
export type Compass = (typeof COMPASS)[number]

export const compassVec = (c: Compass) => {
  const a = (COMPASS.indexOf(c) * Math.PI) / 4
  return { x: Math.cos(a), y: Math.sin(a) }
}

/**
 * Hand overrides, keyed `"from>to"`: `out` is the port at `from`, `in` the port at `to`, `bend` the
 * lane's handle length as a share of its span (default in `MapArt`, 0.4): lower is flatter.
 */
export const PINS: Partial<Record<string, { out?: Compass; in?: Compass; bend?: number }>> = {
  // Unwinding crossings by hand (2026-11-27): ports chosen to bend lanes around each other.
  "breakers>sugar": { out: "nw", in: "nw", bend: 0.225 },
  "breakers>bazaar": { out: "w", in: "e" },
  "sugar>hideaway": { out: "sw", in: "n" },
  "hideaway>reef": { out: "s", in: "w" },
  "wharf>hideaway": { out: "sw", in: "se" },
  "wharf>driftwood": { out: "w", in: "s" },
  "driftwood>sugar": { out: "nw", in: "s" },
  "saltmarsh>driftwood": { out: "s", in: "n" },
  // Leaving east, the badge run met the fold before it cleared S Market.
  "wharf>shoals": { out: "ne", in: "w" },
  "spice>coral": { out: "nw", in: "e" },
  // Leaving west lengthens the lane to Saltmarsh.
  "coral>saltmarsh": { out: "w", in: "ne" }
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

/** Whether a lane has a twin running the other way (a two-way pair). */
export const isPair = ({ from, to }: { from: string; to: string }) => LANES.some((l) => l.from === to && l.to === from)

/** The pinned port at `id` for its end of the corridor to `other`, from either lane's pin. */
function pinAt(id: string, other: string, pair: boolean): Compass | undefined {
  const own = PINS[`${id}>${other}`]?.out
  const twin = pair ? PINS[`${other}>${id}`]?.in : undefined
  if (own !== undefined && twin !== undefined && own !== twin) {
    throw new Error(`${id}⇄${other}: pins disagree on the shared port at ${id} (${own} vs ${twin})`)
  }
  return own ?? twin
}

function assign(): Map<string, { out: Compass; in: Compass }> {
  const out = new Map<string, Compass>()
  const into = new Map<string, Compass>()

  for (const { id } of ISLANDS) {
    // Ends that own a port here: every exit, which for a pair also carries its twin's arrival.
    const owned = LANES.filter((l) => l.from === id).map((l) => ({ other: l.to, pair: isPair(l) }))
    const arrivals = LANES.filter((l) => l.to === id && !isPair(l))
    const used = new Set<Compass>()
    // Ports pinned for one-way arrivals are off limits to exits, pinned or not, so moving an island never
    // lets an automatic exit take a port a pin is waiting for.
    const arrivalPins = new Set(arrivals.flatMap((l) => PINS[laneKey(l)]?.in ?? []))
    const claim = (other: string, pair: boolean, c: Compass) => {
      used.add(c)
      out.set(`${id}>${other}`, c)
      if (pair) into.set(`${other}>${id}`, c)
    }

    for (const { other, pair } of owned) {
      const pinned = pinAt(id, other, pair)
      if (pinned === undefined) continue
      if (used.has(pinned)) throw new Error(`${id}: two exits pinned to ${pinned}`)
      if (arrivalPins.has(pinned)) throw new Error(`${id}: exit and arrival both pinned to ${pinned}`)
      claim(other, pair, pinned)
    }
    // Greedy over every (end, port) pair, best fit first, each port taken once.
    const options = owned
      .filter(({ other }) => !out.has(`${id}>${other}`))
      .flatMap((end) => COMPASS.map((c) => ({ ...end, c, cost: miss(angleOf(id, end.other), c) })))
      .sort((p, q) => p.cost - q.cost)
    for (const { other, pair, c } of options) {
      if (out.has(`${id}>${other}`) || used.has(c) || arrivalPins.has(c)) continue
      claim(other, pair, c)
    }

    for (const lane of arrivals) {
      const pinned = PINS[laneKey(lane)]?.in
      if (pinned !== undefined && used.has(pinned)) throw new Error(`${id}: arrival pinned to exit port ${pinned}`)
      const ideal = angleOf(lane.to, lane.from)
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
