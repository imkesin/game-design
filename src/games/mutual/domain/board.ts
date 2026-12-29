/**
 * Physical board geometry and map definitions for Surety (formerly Mutual).
 *
 *   - Forest grid: 9 columns × 6 rows, each square 50mm × 50mm (450mm × 300mm).
 *   - Interior cottage intersections: 8 columns × 5 rows = 40 numbered spots (#1–#40),
 *     numbered VERTICALLY (column-major: 1–5, 6–10, ..., 36–40) so closing East columns for
 *     fewer players cleanly slices off contiguous card ranges (2p: 1–30, 3p: 1–35, 4p: 1–40).
 *   - Lakes are movable tokens placed during setup (no fixed lakes baked into the grid).
 */

export const BOARD_COLS = 9
export const BOARD_ROWS = 6
export const CELL_MM = 50

export const VERTEX_COLS = BOARD_COLS - 1 // 8
export const VERTEX_ROWS = BOARD_ROWS - 1 // 5
export const VERTEX_COUNT = VERTEX_COLS * VERTEX_ROWS // 40

// Total assembled board size in exact mm (tiles cleanly onto 3×2 = 6 US Letter Landscape sheets
// with seams at x = 181mm / 331mm and y = 200mm — zero intersections split!):
//   Width:  6mm pad + 450mm (9×50mm forest) + 7mm gap + 52mm right rail + 6mm pad = 521mm
//   Height: 7mm pad + 22mm wind track + 5mm gap + 300mm (6×50mm forest) + 8mm gap + 46mm bottom tracks + 7mm pad = 395mm
export const BOARD_PAD_X_MM = 6
export const BOARD_PAD_Y_MM = 7
export const BOARD_WEATHER_H_MM = 22
export const BOARD_WEATHER_GAP_MM = 5
export const BOARD_FOREST_W_MM = BOARD_COLS * CELL_MM // 450mm
export const BOARD_FOREST_H_MM = BOARD_ROWS * CELL_MM // 300mm
export const BOARD_RAIL_GAP_MM = 7
export const BOARD_RAIL_W_MM = 52
export const BOARD_BOTTOM_GAP_MM = 8
export const BOARD_BOTTOM_H_MM = 46

export const BOARD_W_MM = BOARD_PAD_X_MM + BOARD_FOREST_W_MM + BOARD_RAIL_GAP_MM + BOARD_RAIL_W_MM + BOARD_PAD_X_MM // 521mm
export const BOARD_H_MM = BOARD_PAD_Y_MM +
  BOARD_WEATHER_H_MM +
  BOARD_WEATHER_GAP_MM +
  BOARD_FOREST_H_MM +
  BOARD_BOTTOM_GAP_MM +
  BOARD_BOTTOM_H_MM +
  BOARD_PAD_Y_MM // 395mm

// Compact Map + Wind Track only footprint (tiles cleanly onto 2×2 = 4 US Letter Landscape sheets!):
//   Width:  6mm pad + 450mm forest + 6mm pad = 462mm
//   Height: 7mm pad + 22mm wind track + 5mm gap + 300mm forest + 7mm pad = 341mm
export const MAP_ONLY_W_MM = BOARD_PAD_X_MM + BOARD_FOREST_W_MM + BOARD_PAD_X_MM // 462mm
export const MAP_ONLY_H_MM = BOARD_PAD_Y_MM +
  BOARD_WEATHER_H_MM +
  BOARD_WEATHER_GAP_MM +
  BOARD_FOREST_H_MM +
  BOARD_PAD_Y_MM // 341mm

export interface CottageSpot {
  id: number // 1..40 (column-major vertical order: 1–5 down Col 1|2, 6–10 down Col 2|3, ..., 36–40)
  vRow: number // 0..4
  vCol: number // 0..7
  critter: string
  cottageName: string
}

const CRITTER_HOMES: readonly [string, string][] = [
  ["Pip Squirrel", "Acorn Loft"],
  ["Bram Otter", "Reed Bend"],
  ["Wren Finch", "Birch Perch"],
  ["Milo Hare", "Clover Nook"],
  ["Tansy Fox", "Fern Hollow"],
  ["Otis Badger", "Root Cellar"],
  ["Nora Owl", "High Pine"],
  ["Bramble Bear", "Moss Den"],
  ["Clover Duck", "Lily Dock"],
  ["Fennel Beaver", "Alder Dam"],
  ["Hazel Mouse", "Thistle Snug"],
  ["Rowan Deer", "Glade Roost"],
  ["Juniper Toad", "Pebble Cove"],
  ["Sorrel Mink", "Brookside"],
  ["Linden Jay", "Spruce Crest"],
  ["Burdock Mole", "Loam Cottage"],
  ["Thistle Rabbit", "Briar Burrow"],
  ["Alder Raccoon", "Hollow Stump"],
  ["Vesper Bat", "Belfry Oak"],
  ["Trout Kingfisher", "Cove Perch"],
  ["Pebble Turtle", "Sedge Bank"],
  ["Maple Dormouse", "Amber Nest"],
  ["Cinder Weasel", "Bracken Hut"],
  ["Gorse Hedgehog", "Bramble Lodge"],
  ["Lark Robin", "Thorn Canopy"],
  ["Moss Salamander", "Lichen Stone"],
  ["Briar Vole", "Meadow Tunnel"],
  ["Kestrel Hawk", "Ridge Eyrie"],
  ["Saffron Marten", "Bough House"],
  ["Dusk Possum", "Persimmon Fork"],
  ["Reed Heron", "Rush Landing"],
  ["Beryl Frog", "Cattail Pad"],
  ["Acorn Chipmunk", "Nut Pantry"],
  ["Spruce Lynx", "Timber Bluff"],
  ["Nettle Shrew", "Sedge Warrens"],
  ["Birch Woodpecker", "Bark Studio"],
  ["Flint Crow", "Cedar Spire"],
  ["Willow Newt", "Stillwater"],
  ["Orchard Skunk", "Berry Patch"],
  ["Aspen Elk", "Clearwater Hall"]
]

export const COTTAGE_SPOTS: readonly CottageSpot[] = Array.from({ length: VERTEX_COUNT }, (_, idx) => {
  const vCol = Math.floor(idx / VERTEX_ROWS) // 0..7
  const vRow = idx % VERTEX_ROWS // 0..4
  const [critter, cottageName] = CRITTER_HOMES[idx] ?? [`Neighbor #${idx + 1}`, "Woodland Cottage"]
  return {
    id: idx + 1,
    vRow,
    vCol,
    critter,
    cottageName
  }
})

export const FIRE_RISK_TRACK = [2, 2, 3, 3, 4, 5, 6] as const
export const FIRE_RISK_START_INDEX = 3 // upper "$3"
export const REINSURANCE_TRACK = [3, 4, 5, 6, 7, 8] as const
export const DAMAGE_CURVE = [
  { sides: 1, cost: 4, label: "Singe" },
  { sides: 2, cost: 8, label: "Burn" },
  { sides: 3, cost: 14, label: "Blaze" },
  { sides: 4, cost: 20, label: "Total Loss" }
] as const

export interface RoundSpec {
  round: number
  season: string
  actions: number
  handSize: number
  natureCards: number
}

export const ROUND_TRACK: readonly RoundSpec[] = [
  { round: 1, season: "Early Spring", actions: 1, handSize: 2, natureCards: 2 },
  { round: 2, season: "Late Spring", actions: 2, handSize: 3, natureCards: 3 },
  { round: 3, season: "Early Summer", actions: 3, handSize: 4, natureCards: 4 },
  { round: 4, season: "High Summer", actions: 4, handSize: 5, natureCards: 5 },
  { round: 5, season: "Dry Autumn", actions: 5, handSize: 6, natureCards: 6 },
  { round: 6, season: "Fire Season", actions: 6, handSize: 7, natureCards: 7 }
] as const
