/**
 * Physical board geometry and map definitions for Mutual.
 *
 *   - Forest grid: 9 columns × 6 rows, each square 40mm × 40mm (360mm × 240mm).
 *   - Interior cottage intersections: 8 columns × 5 rows = 40 numbered spots (#1–#40),
 *     strictly excluding outer edges so every cottage touches 4 squares.
 *   - 3 pre-printed Lakes (at most 1 touching an outer edge; here all 3 are interior),
 *     matching the simulated `oneMtnTwoLakes` coordinates: (row 1, col 1), (row 2, col 4), (row 4, col 7).
 */

export const BOARD_COLS = 9
export const BOARD_ROWS = 6
export const CELL_MM = 40

export const VERTEX_COLS = BOARD_COLS - 1 // 8
export const VERTEX_ROWS = BOARD_ROWS - 1 // 5
export const VERTEX_COUNT = VERTEX_COLS * VERTEX_ROWS // 40

// Total assembled board size in exact mm (splits cleanly into 2×2 US Letter Landscape sheets
// along the Col 5|6 seam at x=220mm and the Row 3|4 seam at y=150mm!):
//   West half: 6mm margin + 14mm row labels + 5×40mm (Cols 1-5) = 220mm
//   East half: 4×40mm (Cols 6-9) + 6mm gap + 48mm right rail + 6mm margin = 220mm
//   North half: 8mm margin + 22mm weather track + 3×40mm (Rows 1-3) = 150mm
//   South half: 3×40mm (Rows 4-6) + 8mm gap + 44mm bottom tracks + 8mm margin = 180mm
export const BOARD_WEST_W_MM = 220
export const BOARD_EAST_W_MM = 220
export const BOARD_NORTH_H_MM = 150
export const BOARD_SOUTH_H_MM = 180
export const BOARD_W_MM = BOARD_WEST_W_MM + BOARD_EAST_W_MM // 440mm
export const BOARD_H_MM = BOARD_NORTH_H_MM + BOARD_SOUTH_H_MM // 330mm

export interface LakeDef {
  row: number // 0-indexed [0..5]
  col: number // 0-indexed [0..8]
  name: string
}

export const LAKES: readonly LakeDef[] = [
  { row: 1, col: 1, name: "Mirror Pond" },
  { row: 2, col: 4, name: "Cedar Tarn" },
  { row: 4, col: 7, name: "Willow Mere" }
]

export function isLake(row: number, col: number): LakeDef | undefined {
  return LAKES.find((l) => l.row === row && l.col === col)
}

export interface CottageSpot {
  id: number // 1..40 (reading order: left-to-right, top-to-bottom)
  vRow: number // 0..4
  vCol: number // 0..7
  lakeside: boolean
  lakeName: string | null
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
  const vRow = Math.floor(idx / VERTEX_COLS)
  const vCol = idx % VERTEX_COLS
  const touchingSquares: Array<[number, number]> = [
    [vRow, vCol],
    [vRow, vCol + 1],
    [vRow + 1, vCol],
    [vRow + 1, vCol + 1]
  ]
  const lake = touchingSquares.map(([r, c]) => isLake(r, c)).find((l) => l !== undefined)
  const [critter, cottageName] = CRITTER_HOMES[idx] ?? [`Neighbor #${idx + 1}`, "Woodland Cottage"]
  return {
    id: idx + 1,
    vRow,
    vCol,
    lakeside: lake !== undefined,
    lakeName: lake?.name ?? null,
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
