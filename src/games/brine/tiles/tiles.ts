import { BUILDING } from "~/games/brine/map/buildings"

/**
 * Building tiles (DESIGN.md, Buildings): producers flip between open and exhausted and are swapped
 * for the next level when upgraded; villages and harbors never change, so they're one-sided.
 */

/** A tile's side in mm: the board's building slot. */
export const TILE = BUILDING.size

/** Lowest value first. */
export const GOODS = ["sugar", "hemp", "tobacco", "pearls"] as const
export type Good = (typeof GOODS)[number]

export const GOOD_NAME: Record<Good, string> = {
  sugar: "Sugar",
  hemp: "Hemp",
  tobacco: "Tobacco",
  pearls: "Pearls"
}

/**
 * Per level, I first: how many tiles are printed and how many cubes one sells per visit. The level
 * and the cubes are separate numbers on the tile; a good's top level is the list's length.
 */
export const PRODUCER_LEVELS: Record<Good, readonly { supply: number; cubes: number }[]> = {
  sugar: [
    { supply: 7, cubes: 2 },
    { supply: 6, cubes: 3 },
    { supply: 5, cubes: 4 },
    { supply: 4, cubes: 5 }
  ],
  hemp: [
    { supply: 4, cubes: 1 },
    { supply: 3, cubes: 2 },
    { supply: 2, cubes: 3 }
  ],
  tobacco: [
    { supply: 3, cubes: 1 },
    { supply: 2, cubes: 2 }
  ],
  pearls: [{ supply: 2, cubes: 1 }]
}

export function producerCubes(good: Good, level: number): number {
  const row = PRODUCER_LEVELS[good][level - 1]
  if (row === undefined) throw new Error(`${good} has no level ${level}`)
  return row.cubes
}

/**
 * Fixed prices in silver (DESIGN.md, Economy), printed beside the board. Buying at a producer
 * costs `buy.silver` per `buy.lot` goods, and a part lot costs a whole one; harbors pay `sell` each.
 */
export const PRICE: Record<Good, { buy: { silver: number; lot: number }; sell: number }> = {
  sugar: { buy: { silver: 1, lot: 2 }, sell: 2 },
  hemp: { buy: { silver: 1, lot: 1 }, sell: 3 },
  tobacco: { buy: { silver: 2, lot: 1 }, sell: 5 },
  pearls: { buy: { silver: 5, lot: 1 }, sell: 10 }
}

export const buyCost = (good: Good, count: number): number =>
  Math.ceil(count / PRICE[good].buy.lot) * PRICE[good].buy.silver

/** Placeholders: village levels and counts and harbor counts are still open. A village's level has no rule yet. */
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
    PRODUCER_LEVELS[good].flatMap(({ supply }, i) =>
      repeat(supply, (): Sticker => [
        { kind: "producer", good, level: i + 1, side: "open" },
        { kind: "producer", good, level: i + 1, side: "exhausted" }
      ])
    )
  ),
  ...VILLAGE_LEVELS.map((level): Sticker => [{ kind: "village", level }]),
  ...repeat(HARBORS, (): Sticker => [{ kind: "harbor" }])
]
