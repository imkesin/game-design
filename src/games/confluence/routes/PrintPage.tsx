import { specimenDeck } from "~/games/confluence/cards/specimenDeck"
import { ConverterCard } from "~/games/confluence/components/ConverterCard"
import { CARD_TRIM_H_MM, CARD_TRIM_W_MM } from "~/shared/print/cardSize"
import { type CardGrid, CardSheetPage } from "~/shared/print/CardSheetPage"

/**
 * Landscape poker cards (88×63mm) packed 3×3 on US Letter landscape
 * (279.4×215.9mm -> 264×189mm grid with 7.7mm / 13.45mm margins for cut ticks).
 */
const LANDSCAPE_POKER: CardGrid = {
  width: CARD_TRIM_H_MM,
  height: CARD_TRIM_W_MM,
  cols: 3,
  rows: 3,
  landscape: true
}

export function PrintPage() {
  return (
    <CardSheetPage
      cards={specimenDeck}
      grid={LANDSCAPE_POKER}
      controls={<span> · Layout specimens (placeholder outputs)</span>}
      renderCard={(card, key) => (
        <ConverterCard key={key} card={card} variant="trim" showMath />
      )}
    />
  )
}
