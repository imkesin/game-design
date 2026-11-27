/**
 * Four suits named for the winds: N, E, S, W. The names are flavour only; a lane's letters say
 * nothing about which way it points on the board. Misses are not a suit: they never sail a lane,
 * they only pad packets.
 */
export const SUITS = ["N", "E", "S", "W"] as const
export type Suit = (typeof SUITS)[number]
