/**
 * Bottom-up map design, step 1: the core triangle of Hideaway (smugglers' start), Port Royal (Navy's start)
 * and the Rich Source, with plain stepping stones between them. Each variant is a candidate distance
 * in sails (one lane per round); the page draws them side by side to compare the tension. Lanes are
 * two-way and suit-less here: suits and one-way currents come once the distances are right.
 */

export type CoreRole = "hideaway" | "portRoyal" | "source" | "stone"

export type CoreNode = { id: string; role: CoreRole; col: number; row: number }

export type Core = {
  id: string
  title: string
  /** What the distances do to the opening, in a sentence. */
  note: string
  nodes: readonly CoreNode[]
  /** Two-way lanes. */
  lanes: readonly (readonly [string, string])[]
}

/** A straight line of islands from Hideaway to Port Royal, `before` stones, the source, then `after` stones. */
function line(id: string, title: string, note: string, before: number, after: number): Core {
  const ids = [
    "hideaway",
    ...Array.from({ length: before }, (_, i) => `h${i + 1}`),
    "source",
    ...Array.from({ length: after }, (_, i) => `f${after - i}`),
    "portRoyal"
  ]
  const role = (n: string): CoreRole => (n === "hideaway" || n === "portRoyal" || n === "source" ? n : "stone")
  return {
    id,
    title,
    note,
    nodes: ids.map((n, col) => ({ id: n, role: role(n), col, row: 0 })),
    lanes: ids.slice(1).map((n, i) => [ids[i]!, n] as const)
  }
}

export const CORES: readonly Core[] = [
  line(
    "even2",
    "2 from both",
    "Both can arrive on round 2: turn order decides who is first, and a lone smuggler loses, so taking it safely means arriving together.",
    1,
    1
  ),
  line(
    "navy1",
    "2 from Hideaway, 1 from Port Royal",
    "The Navy can sit on it from round 1. Smugglers must lure it away or arrive in force.",
    1,
    0
  ),
  line(
    "smug1",
    "1 from Hideaway, 2 from Port Royal",
    "Smugglers can grab it on round 1; the Navy arrives a round later. The fight is getting away with the cargo.",
    0,
    1
  ),
  line(
    "even3",
    "3 from both",
    "A slower build: a round of positioning and messaging before either side can reach it.",
    2,
    2
  )
]

/** Fewest sails from `start` to every node it can reach. */
export function sails(core: Core, start: string): Map<string, number> {
  const next = (id: string) => core.lanes.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []))
  const dist = new Map([[start, 0]])
  const queue = [start]
  for (let id = queue.shift(); id !== undefined; id = queue.shift()) {
    for (const n of next(id)) {
      if (!dist.has(n)) {
        dist.set(n, dist.get(id)! + 1)
        queue.push(n)
      }
    }
  }
  return dist
}

/** Contested: both sides can be there within this many rounds. */
export const CONTESTED_WITHIN = 2
