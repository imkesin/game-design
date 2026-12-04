import { BUILDING } from "~/games/brine/map/buildings"

/**
 * Building tiles (DESIGN.md, Buildings): producers flip between open and exhausted and are swapped
 * for the next level when upgraded; villages and harbors never change, so they're one-sided.
 */

/** A tile's side in mm: the board's building slot. */
export const TILE = BUILDING.size

export const GOODS = ["sugar", "tobacco", "spices", "pearls"] as const
export type Good = (typeof GOODS)[number]

export const GOOD_NAME: Record<Good, string> = {
  sugar: "Sugar",
  tobacco: "Tobacco",
  spices: "Spices",
  pearls: "Pearls"
}

/** Producer tiles per level, I first; a good's top level is the list's length. */
export const PRODUCER_SUPPLY: Record<Good, readonly number[]> = {
  sugar: [7, 6, 5, 4],
  tobacco: [4, 3, 2],
  spices: [3, 2],
  pearls: [2]
}

/** Placeholders: village levels and counts and harbor counts are still open. */
export const VILLAGE_LEVELS: readonly number[] = [1, 1, 2, 2, 3, 3]
export const HARBORS = 4

export type TileFace =
  | { kind: "producer"; good: Good; level: number; side: "open" | "exhausted" }
  | { kind: "village"; level: number }
  | { kind: "harbor" }

/** One printed piece: a producer's two sides kept side by side, or a one-sided tile. */
export type Sticker = readonly TileFace[]

const repeat = <T>(n: number, make: () => T): T[] => Array.from({ length: n }, make)

export const STICKERS: readonly Sticker[] = [
  ...GOODS.flatMap((good) =>
    PRODUCER_SUPPLY[good].flatMap((count, i) =>
      repeat(count, (): Sticker => [
        { kind: "producer", good, level: i + 1, side: "open" },
        { kind: "producer", good, level: i + 1, side: "exhausted" }
      ])
    )
  ),
  ...VILLAGE_LEVELS.map((level): Sticker => [{ kind: "village", level }]),
  ...repeat(HARBORS, (): Sticker => [{ kind: "harbor" }])
]
