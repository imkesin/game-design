import { SUITS } from "~/games/brine/suits"
import { SLEEVE_H_MM, SLEEVE_W_MM } from "~/shared/print/cardSize"

/**
 * Ship mat geometry (mm). Columns fit a sleeved card with a gap between neighbours. The mat is taller
 * than a tucked sleeved card's hidden part (91 − 20mm strip − 1.5mm sleeve lip ≈ 70mm), so none peeks
 * out above.
 */
export const MAT = { col: SLEEVE_W_MM, gutter: 4, height: 120, strip: 20, card: SLEEVE_H_MM } as const
export const MAT_WIDTH = SUITS.length * MAT.col + (SUITS.length - 1) * MAT.gutter
export const MAT_COLUMNS = `repeat(${SUITS.length}, calc(${MAT.col} * var(--u)))`
export const MAT_GUTTER = `calc(${MAT.gutter} * var(--u))`
