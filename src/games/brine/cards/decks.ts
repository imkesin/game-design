import { type Suit, SUITS } from "~/games/brine/suits"

/**
 * A sail card. In hand its wind moves you; once tucked into a tableau (followed orders, or the Anchor
 * tuck) its ability fires whenever the round's orders are its wind. Starters have no cost.
 */
export type Wind = { kind: "wind"; suit: Suit; name: string; cost?: number; ability?: string }

/**
 * Winds, Anchor and Skulls share one back so a packet is blind. Faces may differ between decks: the
 * Navy never puts its own cards in a packet.
 */
export type Card = (Wind | { kind: "skull" } | { kind: "anchor" }) & { navy?: true }

const WIND_NAME: Record<Suit, string> = { N: "North Wind", E: "East Wind", S: "South Wind", W: "West Wind" }

const starter = (suit: Suit): Wind => ({ kind: "wind", suit, name: WIND_NAME[suit] })

const times = (n: number, card: Card): Card[] => Array.from({ length: n }, () => card)

/**
 * Level-0 Winds, shared by the table: each smuggler draws 3 at random, plus 1 from a level-1 pool
 * (not defined yet) and their own Anchor. Four per suit keeps lopsided hands rare.
 */
export const STARTER_POOL: readonly Card[] = SUITS.flatMap((suit) => times(4, starter(suit)))

const SMUGGLERS = 2

/**
 * The clock (2026-12-01): 45 Skulls, at every player count. Minimum packets net −2 each, so about 22
 * messages; with intercepts and padding, about 20 rounds.
 */
export const SKULL_PILE: readonly Card[] = times(45, { kind: "skull" })

const navy = (card: Card): Card => ({ ...card, navy: true })

export const NAVY_STARTER: readonly Card[] = [
  ...SUITS.flatMap((suit) => times(3, starter(suit))),
  { kind: "anchor" } as const
].map(navy)

/** Placeholder market Winds, only to try the layout: short, medium and long names and abilities. */
export const MARKET_SAMPLES: readonly Wind[] = [
  { kind: "wind", suit: "E", name: "Deep Hold", cost: 2, ability: "+1 Hull." },
  { kind: "wind", suit: "S", name: "Rum Runner", cost: 3, ability: "Load 1 extra Rum free." },
  {
    kind: "wind",
    suit: "W",
    name: "Harbourmaster's Writ",
    cost: 5,
    ability: "When you sell with another smuggler on the same island, each of you gains 1 gold."
  }
]

/** v0 print run: 2 smugglers + Skull pile + Navy. */
export const PRINT_RUN: readonly Card[] = [
  ...STARTER_POOL,
  ...times(SMUGGLERS, { kind: "anchor" }),
  ...SKULL_PILE,
  ...NAVY_STARTER
]

/** One of each distinct face, for preview. */
export const FACES: readonly Card[] = [
  starter("N"),
  ...MARKET_SAMPLES,
  { kind: "skull" },
  { kind: "anchor" },
  { ...starter("E"), navy: true }
]
