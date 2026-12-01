/**
 * Physical trim size of a printed card, in millimetres: 63x88 poker trim.
 * Single source for both `panda.config.ts`'s `trimW`/`trimH` tokens (used by
 * Card.tsx) and any plain-JS print-sheet math that needs the raw number
 * (PrintPage.tsx's page grid, BoardPrintPage.tsx's card outlines and Labor
 * Market sleeve width).
 */
export const CARD_TRIM_W_MM = 63
export const CARD_TRIM_H_MM = 88

/**
 * Outer size of a sleeved poker card (standard 66×91mm sleeves). Any card outline, slot or column on
 * a board or mat is sized to this, never to trim, so sleeved cards fit.
 */
export const SLEEVE_W_MM = 66
export const SLEEVE_H_MM = 91

/** 6×4in landscape, for player aids. */
export const AID_TRIM_W_MM = 152.4
export const AID_TRIM_H_MM = 101.6
