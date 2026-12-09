/**
 * Four suits named for the winds: N, E, S, W, listed clockwise round the rose. On the zone board a
 * wind is a literal direction (N is up).
 */
export const SUITS = ["N", "E", "S", "W"] as const
export type Suit = (typeof SUITS)[number]
