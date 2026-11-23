/**
 * Suits are shapes. Color, if it comes, layers on top of the shapes and never replaces them. Grey is
 * not a suit: it never sails a lane, it only pads packets.
 */
export const SUITS = ["circle", "triangle", "square"] as const
export type Suit = (typeof SUITS)[number]

/** A card or badge mark: a suit, or grey's bar. */
export type Mark = Suit | "grey"
