import { type Suit, SUITS } from "~/games/smugglers/suits"
import { SHEETS } from "~/shared/print/boards/sheets"

/**
 * The archipelago on the 20×20in quad-fold, 1 SVG unit = 1mm, origin at the trim's top-left.
 *
 * Lanes are **directed**: each island lists its own exits, and A→B says nothing about B→A. Some lanes
 * are one-way (currents). Invariants, checked below:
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
 * Each 10in panel holds its map in 7.5×7.5in anchored to the folds: one 15×15in field in the middle.
 * Everything printed stays inside it (checked on the preview), so a home print is 4 Letter sheets, one
 * quadrant each, and the same art still sits on the 20×20in board.
 */
export const PANEL_FIELD = 7.5 * IN
export const FIELD = {
  x: FOLD.x - PANEL_FIELD,
  y: FOLD.y - PANEL_FIELD,
  width: 2 * PANEL_FIELD,
  height: 2 * PANEL_FIELD
}
/** Least air between any art and the field's edge (the home-print cut line). */
export const FIELD_AIR = 3

export const ISLAND_R = 22

export type Role = "hideaway" | "portRoyal" | "gaol" | "source" | "market" | "islet"

export type Island = { id: string; name: string; role: Role; x: number; y: number }

/**
 * Islands sit on the board's 1in grid, counted in inches from the trim's top-left (the folds are at
 * 10). The preview draws the grid with these numbers, so a position is just "column, row".
 */
const at = (col: number, row: number) => ({ x: col * IN, y: row * IN })

export const ISLANDS: readonly Island[] = [
  // NW
  { id: "rum", name: "Rum Cove", role: "source", ...at(5, 4) },
  { id: "shoals", name: "Shoals", role: "islet", ...at(8, 5) },
  { id: "hideaway", name: "Hideaway", role: "hideaway", ...at(4, 8) },
  // NE
  { id: "gull", name: "Gull Rock", role: "islet", ...at(12, 4) },
  { id: "bazaar", name: "Bazaar", role: "market", ...at(15, 5) },
  { id: "portRoyal", name: "Port Royal", role: "portRoyal", ...at(15, 8) },
  // SW
  { id: "silk", name: "Silk Bay", role: "source", ...at(5, 12) },
  { id: "reef", name: "Reef", role: "islet", ...at(8, 15) },
  { id: "wharf", name: "Wharf", role: "market", ...at(5, 16) },
  // SE
  { id: "gaol", name: "Gaol", role: "gaol", ...at(12, 12) },
  { id: "exchange", name: "Exchange", role: "market", ...at(12, 16) },
  { id: "spice", name: "Spice Key", role: "source", ...at(16, 15) }
]

export const ROLE_LABEL: Record<Role, string> = {
  hideaway: "Pirate home",
  portRoyal: "Navy home",
  gaol: "Jail",
  source: "Source",
  market: "Market",
  islet: ""
}

/** Each island's exits: destination id → the suits that sail that lane from here. */
export const EXITS: Record<string, Record<string, readonly Suit[]>> = {
  rum: { shoals: ["circle"], hideaway: ["triangle", "square"] },
  shoals: { gull: ["triangle"], rum: ["square"], gaol: ["circle"] },
  hideaway: { rum: ["circle"], shoals: ["square"], silk: ["triangle"] },
  gull: { bazaar: ["circle", "square"], gaol: ["triangle"] },
  bazaar: { portRoyal: ["triangle"], gull: ["square", "circle"] },
  portRoyal: { bazaar: ["square"], spice: ["circle"], gaol: ["triangle"] },
  silk: { hideaway: ["square"], wharf: ["circle"], reef: ["triangle"] },
  reef: { silk: ["circle"], exchange: ["square"], shoals: ["triangle"] },
  wharf: { reef: ["triangle", "square"], silk: ["circle"] },
  gaol: { reef: ["square"], exchange: ["circle"], gull: ["triangle"] },
  exchange: { spice: ["triangle"], reef: ["circle"], gaol: ["square"] },
  spice: { portRoyal: ["square"], exchange: ["circle", "triangle"] }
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
