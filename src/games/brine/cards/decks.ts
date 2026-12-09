import { type Suit, SUITS } from "~/games/brine/suits"

/**
 * A direction Course card: it moves you 1 zone that way. `cost` and `ability` are parked with the
 * tableau (2026-12-04, `archive/DESIGN-two-generals.md`): nothing sets them, but the face still lays
 * them out.
 */
export type Direction = { kind: "direction"; suit: Suit; name: string; cost?: number; ability?: string }

export type CourseCard = (Direction | { kind: "anchor" }) & { navy?: true }

const DIRECTION_NAME: Record<Suit, string> = { N: "North", E: "East", S: "South", W: "West" }

const direction = (suit: Suit): Direction => ({ kind: "direction", suit, name: DIRECTION_NAME[suit] })

/** Every player's Course cards, all game (2026-12-04): the four directions and the Anchor. */
const HAND: readonly CourseCard[] = [...SUITS.map(direction), { kind: "anchor" }]

const NAVY_HAND: readonly CourseCard[] = HAND.map((card) => ({ ...card, navy: true }))

const SMUGGLERS = 2

/** v0 print run: one hand per smuggler, then the Navy's. */
export const PRINT_RUN: readonly CourseCard[] = [
  ...Array.from({ length: SMUGGLERS }, () => HAND).flat(),
  ...NAVY_HAND
]

/** One of each distinct face, for preview. */
export const FACES: readonly CourseCard[] = [...HAND, ...NAVY_HAND]
