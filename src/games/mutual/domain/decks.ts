import { BOARD_ROWS } from "./board"

/**
 * Complete 72-card Multi-Use Action/Weather deck + 6 Woodland Mutual companies.
 *
 * Deck math (verified in `src/games/mutual/sim/`):
 *   - 72 total cards = 54 Sun + 18 Lightning (exact 3:1 ratio; 8 full 3×3 print sheets!).
 *   - Rows 1..6 appear identically: 9 Sun + 3 Lightning per row (12 cards/row).
 *   - Exact-1.00 Eastward Wind with High-Pressure ->3 Sunny Gusts (per-row pattern × 6):
 *       Sun (54):       ->0 (×24), ->1 (×12), ->2 (×12), ->3 (×6 High Pressure) -> mean = 1.00 exact!
 *       Lightning (18): ->0 (×6),  ->1 (×6),  ->2 (×6)                          -> mean = 1.00 exact!
 *     Every row 1..6 has Lightning on ->0, ->1, and ->2 (67%–80% safe Sun on 0/1/2),
 *     while High-Pressure ->3 gusts always bring Sunshine and push the storm front ahead.
 *   - Evaluation order: 1. Move Storm East by Wind -> 2. Resolve Sun/Lightning on Row.
 *   - 4 Action Buckets (exact 3:1 Sun:Lightning inside every bucket):
 *       32 Underwrite (24 Sun / 8 Lightning)
 *       16 Mitigate   (12 Sun / 4 Lightning)
 *       12 Reinsure   ( 9 Sun / 3 Lightning)
 *       12 Operations ( 9 Sun / 3 Lightning)
 */

export type ActionBucket = "underwrite" | "mitigate" | "reinsure" | "operations"
export type WeatherKind = "sun" | "lightning"

export interface ActionBucketMeta {
  id: ActionBucket
  title: string
  subtitle: string
  accent: string
  tint: string
  border: string
  options: readonly { name: string; detail: string }[]
}

export const ACTION_BUCKETS: Record<ActionBucket, ActionBucketMeta> = {
  underwrite: {
    id: "underwrite",
    title: "Underwrite",
    subtitle: "Write or Steal Policy",
    accent: "#1d4ed8",
    tint: "#eff6ff",
    border: "#93c5fd",
    options: [
      {
        name: "Insure Neutral Cottage",
        detail: "Take a card from the Cottage Row; place house + chip (Risk Track + Coins, max $7)."
      },
      {
        name: "Buy Out / Undercut Rival",
        detail: "Needs ≥1 home. Pay rival their chip (+ dist fee), drop chip $1 (min $2), tap card (1×/rd)."
      }
    ]
  },
  mitigate: {
    id: "mitigate",
    title: "Mitigate",
    subtitle: "Forest Stewardship",
    accent: "#15803d",
    tint: "#f0fdf4",
    border: "#86efac",
    options: [
      {
        name: "Thin 1 Tree · $1",
        detail: "Pay $1 to remove 1 tree cube from any forest square (max 1 cube per action)."
      },
      {
        name: "Hire Firefighter · $3 + $2/on map",
        detail: "Place 1 firefighter on any forest square. Blocks all 4 sides once, then leaves."
      }
    ]
  },
  reinsure: {
    id: "reinsure",
    title: "Reinsure",
    subtitle: "Downside Shield",
    accent: "#6d28d9",
    tint: "#f5f3ff",
    border: "#c4b5fd",
    options: [
      {
        name: "Buy Next Track Token",
        detail: "Pay the cheapest open Reinsurance Track slot ($3–$8) and cover one of your rate chips."
      },
      {
        name: "Shield Effect",
        detail: "Income & 2× Book drop to $1/rd; locked vs. undercuts; $0 fire claim (returns when hit)."
      }
    ]
  },
  operations: {
    id: "operations",
    title: "Operations",
    subtitle: "Build Your Company",
    accent: "#b45309",
    tint: "#fffbeb",
    border: "#fcd34d",
    options: [
      {
        name: "Brand · $2",
        detail: "Advance Brand +1 (0→3). Cuts distance fee: max(0, Dist − Brand)."
      },
      {
        name: "Back-Office · $2",
        detail: "Advance Back-Office +1 (max 2). Earn +$1 per 3 homes/level each Income."
      },
      {
        name: "Customer Service · Free",
        detail: "Raise the rate chip +$1 on 1 of your un-reinsured cottages (max $7)."
      }
    ]
  }
}

export interface MultiUseCardDef {
  id: string
  number: number // 1..72
  action: ActionBucket
  weather: WeatherKind
  row: number // 1..6
  wind: number // 0..3
}

// Per-row wind patterns (repeated cleanly across all 6 rows = 72 cards):
//   Sun:       4×0, 2×1, 2×2, 1×3 (9 cards/row × 6 = 54 Sun, mean = 1.00 exact)
//   Lightning: 1×0, 1×1, 1×2      (3 cards/row × 6 = 18 Lightning, mean = 1.00 exact)
const SUN_WINDS_PER_ROW: readonly number[] = [0, 0, 0, 0, 1, 1, 2, 2, 3]
const LIGHTNING_WINDS_PER_ROW: readonly number[] = [0, 1, 2]

// Action bucket counts (exact 3:1 Sun:Lightning per bucket):
//   32 Underwrite (24S/8L) · 16 Mitigate (12S/4L) · 12 Reinsure (9S/3L) · 12 Operations (9S/3L)
const SUN_BUCKETS_54: readonly ActionBucket[] = [
  ...Array.from({ length: 24 }, (): ActionBucket => "underwrite"),
  ...Array.from({ length: 12 }, (): ActionBucket => "mitigate"),
  ...Array.from({ length: 9 }, (): ActionBucket => "reinsure"),
  ...Array.from({ length: 9 }, (): ActionBucket => "operations")
]

const LIGHTNING_BUCKETS_18: readonly ActionBucket[] = [
  ...Array.from({ length: 8 }, (): ActionBucket => "underwrite"),
  ...Array.from({ length: 4 }, (): ActionBucket => "mitigate"),
  ...Array.from({ length: 3 }, (): ActionBucket => "reinsure"),
  ...Array.from({ length: 3 }, (): ActionBucket => "operations")
]

function buildActionDeck(): MultiUseCardDef[] {
  const cards: MultiUseCardDef[] = []
  let num = 1

  // 54 Sun cards: 9 per row (1..6), exact 4×0 / 2×1 / 2×2 / 1×3 per row.
  // Stride by 11 (coprime to 54) so every Action Bucket gets a balanced spread across rows & winds.
  for (let i = 0; i < 54; i++) {
    const row = (i % BOARD_ROWS) + 1
    const copyInRow = Math.floor(i / BOARD_ROWS) // 0..8
    const wind = SUN_WINDS_PER_ROW[copyInRow] ?? 1
    const action = SUN_BUCKETS_54[(i * 11) % SUN_BUCKETS_54.length] ?? "underwrite"
    cards.push({
      id: `M-${String(num).padStart(2, "0")}`,
      number: num,
      action,
      weather: "sun",
      row,
      wind
    })
    num++
  }

  // 18 Lightning cards: 3 per row (1..6), exact 1×0 / 1×1 / 1×2 per row.
  // Stride by 5 (coprime to 18) to spread buckets evenly across rows & winds.
  for (let i = 0; i < 18; i++) {
    const row = (i % BOARD_ROWS) + 1
    const copyInRow = Math.floor(i / BOARD_ROWS) // 0..2
    const wind = LIGHTNING_WINDS_PER_ROW[copyInRow] ?? 1
    const action = LIGHTNING_BUCKETS_18[(i * 5) % LIGHTNING_BUCKETS_18.length] ?? "underwrite"
    cards.push({
      id: `M-${String(num).padStart(2, "0")}`,
      number: num,
      action,
      weather: "lightning",
      row,
      wind
    })
    num++
  }

  return cards
}

export const ACTION_DECK: readonly MultiUseCardDef[] = buildActionDeck()

export interface CompanyDef {
  id: string
  name: string
  motto: string
  color: string
  tint: string
  dark: string
}

export const COMPANIES: readonly CompanyDef[] = [
  {
    id: "badger",
    name: "Badger Mutual",
    motto: "Deep Roots, Solid Reserves",
    color: "#dc2626",
    tint: "#fef2f2",
    dark: "#991b1b"
  },
  {
    id: "otter",
    name: "Otter Reserve",
    motto: "Calm Waters, Steady Rates",
    color: "#2563eb",
    tint: "#eff6ff",
    dark: "#1e40af"
  },
  {
    id: "owl",
    name: "Owl & Acorn",
    motto: "Long Sight, Clear Skies",
    color: "#d97706",
    tint: "#fffbeb",
    dark: "#92400e"
  },
  {
    id: "fox",
    name: "Foxfire Indemnity",
    motto: "Fast Quotes, Bold Coverage",
    color: "#7c3aed",
    tint: "#f5f3ff",
    dark: "#5b21b6"
  },
  {
    id: "pine",
    name: "Pinecone Trust",
    motto: "Good Neighbors, Fair Claims",
    color: "#059669",
    tint: "#ecfdf5",
    dark: "#065f46"
  },
  {
    id: "bear",
    name: "Bear Creek Co-op",
    motto: "Built to Weather Anything",
    color: "#475569",
    tint: "#f8fafc",
    dark: "#1e293b"
  }
]
