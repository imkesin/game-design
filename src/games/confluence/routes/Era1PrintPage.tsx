import { ERA1_CARDS } from "~/games/confluence/cards/era1Deck"
import { ConverterCard } from "~/games/confluence/components/ConverterCard"
import { type CardGrid, CardSheetPage } from "~/shared/print/CardSheetPage"
import { CARD_TRIM_H_MM, CARD_TRIM_W_MM } from "~/shared/print/cardSize"

/**
 * Era I v1 Baseline deck (24 unique cards), landscape poker (88×63mm),
 * packed 3×3 on US Letter landscape (3 sheets).
 */
const LANDSCAPE_POKER: CardGrid = {
  width: CARD_TRIM_H_MM,
  height: CARD_TRIM_W_MM,
  cols: 3,
  rows: 3,
  landscape: true
}

export function Era1PrintPage() {
  return (
    <CardSheetPage
      cards={ERA1_CARDS}
      grid={LANDSCAPE_POKER}
      controls={<span>· Era I v1 baseline (24 cards)</span>}
      renderCard={(card, key) => <ConverterCard key={key} card={card} variant="trim" showMath />}
    />
  )
}
