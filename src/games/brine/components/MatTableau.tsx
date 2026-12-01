import type { Card } from "~/games/brine/cards/decks"
import { CardFace } from "~/games/brine/components/CardFace"
import { MAT, MAT_COLUMNS, MAT_GUTTER } from "~/games/brine/components/matSize"
import { ShipMat } from "~/games/brine/components/ShipMat"
import { type Suit, SUITS } from "~/games/brine/suits"
import { css } from "~/generated/styled-system/css"
import { CARD_TRIM_H_MM } from "~/shared/print/cardSize"

/**
 * A mat with cards tucked under it, to judge the tableau at a glance. Mat and cards share one grid
 * cell row so they overlap: each column's cards start under the mat, the k-th one 20mm lower than
 * the one before and beneath it, so only ability strips show. Cards here are bare (trim size), centred
 * in sleeve-wide columns.
 */
const grid = css({
  display: "grid",
  gridTemplateRows: "auto",
  alignItems: "start"
})

export function MatTableau({ tableau }: { tableau: Partial<Record<Suit, readonly Card[]>> }) {
  return (
    <div className={grid} style={{ gridTemplateColumns: MAT_COLUMNS, columnGap: MAT_GUTTER }}>
      <div style={{ gridRow: 1, gridColumn: "1 / -1", zIndex: 100 }}>
        <ShipMat />
      </div>
      {SUITS.flatMap((suit, col) =>
        (tableau[suit] ?? []).map((card, k) => (
          <div
            key={`${suit}${k}`}
            style={{
              gridRow: 1,
              gridColumn: col + 1,
              zIndex: 50 - k,
              justifySelf: "center",
              marginTop: `calc(${MAT.height - (CARD_TRIM_H_MM - MAT.strip) + k * MAT.strip} * var(--u))`
            }}
          >
            <CardFace card={card} />
          </div>
        ))
      )}
    </div>
  )
}
