import { type Suit, SUITS } from "~/games/brine/suits"
import { SHEETS } from "~/shared/print/boards/sheets"

/**
 * The archipelago on the 20×20in quad-fold, 1 SVG unit = 1mm, origin at the trim's top-left. Bridged
 * from generator seed 114000 (`gen/`): its lanes as found, islands nudged off the folds, scaled ×8/7.5 when the field grew, then snapped to whole inches; suits chosen
 * so following one suit forever cycles through 3–4 islands (never a ping-pong), and re-lettered at
 * N Market and Shoals (2026-12-01) so every wind has a 2-card trade loop with a double-wind card (N, E:
 * Sugar–N Market; S: Sugar–S Market; W: Rum–S Market) and Spice has a 3-card one (E, WW, NN via S Market).
 *
 * Lanes are **directed**: each island lists its own exits, and A→B says nothing about B→A. Some lanes
 * are one-way: the wind only carries you that way. Invariants, checked below:
 *   - every island's exits cover each suit exactly once, so a suit card always sails somewhere;
 *   - every island can reach every other (strongly connected), so nobody is ever stranded.
 */

export const IN = 25.4
const BOARD = SHEETS.quadFold

export const SHEET = {
  width: BOARD.tile.width * BOARD.panels.cols,
  height: BOARD.tile.height * BOARD.panels.rows,
  bleed: BOARD.bleed,
  fold: BOARD.fold,
  template: BOARD.template
}

export const FOLD = { x: SHEET.width / 2, y: SHEET.height / 2 }

/**
 * Each 10in panel holds its map in 8.5×8.5in anchored to the folds: one 17×17in field in the middle.
 * Everything printed stays inside it (checked on the preview), so a home print is 4 Letter sheets, one
 * quadrant each, and the same art still sits on the 20×20in board.
 */
export const PANEL_FIELD = 8.5 * IN
export const FIELD = {
  x: FOLD.x - PANEL_FIELD,
  y: FOLD.y - PANEL_FIELD,
  width: 2 * PANEL_FIELD,
  height: 2 * PANEL_FIELD
}
/** Least air between any art and the field's edge (the home-print cut line). */
export const FIELD_AIR = 3

export const ISLAND_R = 22

export type Role =
  | "hideaway"
  | "portRoyal"
  | "source"
  | "market"
  | "shipyard"
  | "recruit"
  | "armory"
  | "salvage"
  | "draw"
  | "chartmaker"
  | "islet"

export type Island = { id: string; name: string; role: Role; x: number; y: number }

/**
 * Islands sit on the board's 1in grid, counted in inches from the trim's top-left (the folds are at
 * 10). The preview draws the grid with these numbers, so a position is just "column, row".
 */
const at = (col: number, row: number) => ({ x: col * IN, y: row * IN })

export const ISLANDS: readonly Island[] = [
  // NW
  { id: "bazaar", name: "N Market", role: "market", ...at(7, 3) },
  { id: "sugar", name: "Sugar", role: "source", ...at(4, 5) },
  { id: "coral", name: "Coral Spit", role: "islet", ...at(8, 6) },
  { id: "saltmarsh", name: "Saltmarsh", role: "chartmaker", ...at(6, 8) },
  // NE
  { id: "breakers", name: "Breakers", role: "draw", ...at(14, 3) },
  { id: "spice", name: "Spices", role: "source", ...at(14, 6) },
  { id: "rum", name: "Rum", role: "source", ...at(12, 8) },
  { id: "portRoyal", name: "Fort", role: "portRoyal", ...at(17, 8) },
  // SW
  { id: "driftwood", name: "Driftwood", role: "recruit", ...at(6, 12) },
  { id: "hideaway", name: "Hideout", role: "hideaway", ...at(3, 13) },
  { id: "wharf", name: "S Market", role: "market", ...at(8, 14) },
  // SE
  { id: "shoals", name: "Docks", role: "shipyard", ...at(12, 13) },
  { id: "gull", name: "Gull Rock", role: "armory", ...at(16, 14) },
  { id: "reef", name: "Reef", role: "salvage", ...at(12, 17) }
]

export const ROLE_LABEL: Record<Role, string> = {
  hideaway: "Pirate home",
  portRoyal: "Navy home",
  source: "",
  market: "",
  shipyard: "",
  recruit: "",
  armory: "",
  salvage: "",
  draw: "",
  chartmaker: "",
  islet: ""
}

/** Each island's exits: destination id → the suits that sail that lane from here. */
export const EXITS: Record<string, Record<string, readonly Suit[]>> = {
  bazaar: { breakers: ["N", "E"], saltmarsh: ["S"], coral: ["W"] },
  sugar: { hideaway: ["E"], bazaar: ["N"], saltmarsh: ["S", "W"] },
  coral: { rum: ["E"], breakers: ["S"], saltmarsh: ["N", "W"] },
  saltmarsh: { rum: ["E"], wharf: ["S", "W"], driftwood: ["N"] },
  breakers: { sugar: ["N", "E"], rum: ["S"], bazaar: ["W"] },
  spice: { portRoyal: ["S"], breakers: ["N", "W"], coral: ["E"] },
  rum: { shoals: ["E", "S"], saltmarsh: ["W"], coral: ["N"] },
  portRoyal: { spice: ["N"], shoals: ["W"], breakers: ["E", "S"] },
  driftwood: { sugar: ["N", "E"], rum: ["W"], wharf: ["S"] },
  hideaway: { sugar: ["S"], reef: ["E"], driftwood: ["N", "W"] },
  wharf: { hideaway: ["S"], shoals: ["N", "E"], driftwood: ["W"] },
  shoals: { spice: ["N", "W"], gull: ["E"], reef: ["S"] },
  gull: { portRoyal: ["S"], spice: ["N", "W"], reef: ["E"] },
  reef: { wharf: ["E", "S"], gull: ["N"], shoals: ["W"] }
}

const ISLAND_BY_ID = new Map(ISLANDS.map((i) => [i.id, i]))

export function island(id: string): Island {
  const found = ISLAND_BY_ID.get(id)
  if (!found) throw new Error(`unknown island ${id}`)
  return found
}

export type Lane = { from: string; to: string; suits: readonly Suit[] }

export const LANES: readonly Lane[] = Object.entries(EXITS).flatMap(([from, exits]) =>
  Object.entries(exits).map(([to, suits]) => ({ from, to, suits }))
)

for (const [from, exits] of Object.entries(EXITS)) {
  island(from)
  Object.keys(exits).forEach(island)
  const suits = Object.values(exits).flat()
  if (suits.length !== SUITS.length || SUITS.some((s) => !suits.includes(s))) {
    throw new Error(`${from}: exits must cover each suit exactly once (got ${suits.join(",")})`)
  }
}

function reachable(start: string): Set<string> {
  const seen = new Set([start])
  const queue = [start]
  for (let id = queue.shift(); id !== undefined; id = queue.shift()) {
    for (const to of Object.keys(EXITS[id] ?? {})) {
      if (!seen.has(to)) {
        seen.add(to)
        queue.push(to)
      }
    }
  }
  return seen
}

for (const { id } of ISLANDS) {
  if (reachable(id).size !== ISLANDS.length) throw new Error(`${id} cannot reach every island`)
}
