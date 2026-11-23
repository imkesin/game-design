import { type Suit, SUITS } from "~/games/smugglers/suits"

/**
 * Suit, grey and Anchor faces are identical across every deck with no owner mark, so a card the
 * Navy forges into a packet cannot be told apart from a genuine one.
 */
export type Card =
  | { kind: "suit"; suit: Suit }
  | { kind: "grey" }
  | { kind: "anchor" }
  | { kind: "intercept" }

const times = (n: number, card: Card): Card[] => Array.from({ length: n }, () => card)

export const SMUGGLER_STARTER: readonly Card[] = [
  ...SUITS.flatMap((suit) => times(2, { kind: "suit", suit })),
  ...times(2, { kind: "grey" }),
  { kind: "anchor" }
]

export const NAVY_STARTER: readonly Card[] = [
  ...SUITS.flatMap((suit) => times(3, { kind: "suit", suit })),
  { kind: "anchor" },
  ...times(2, { kind: "intercept" })
]

/** v0 print run: 2 smugglers + 1 Navy. */
export const PRINT_RUN: readonly Card[] = [...SMUGGLER_STARTER, ...SMUGGLER_STARTER, ...NAVY_STARTER]

/** One of each distinct face, for preview. */
export const FACES: readonly Card[] = [
  ...SUITS.map((suit) => ({ kind: "suit", suit }) as const),
  { kind: "grey" },
  { kind: "anchor" },
  { kind: "intercept" }
]
