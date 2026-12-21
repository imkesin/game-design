import { ConverterCard } from "~/games/confluence/components/ConverterCard"
import { STARTER_CARDS } from "~/games/confluence/domain/factions"
import { type CardGrid, CardSheetPage } from "~/shared/print/CardSheetPage"
import { CARD_TRIM_H_MM, CARD_TRIM_W_MM } from "~/shared/print/cardSize"

/**
 * Faction starter 0 → 6 converter cards (#1–#8), landscape poker (88×63mm),
 * all 8 cards on a single 3×3 US Letter landscape sheet.
 */
const LANDSCAPE_POKER: CardGrid = {
  width: CARD_TRIM_H_MM,
  height: CARD_TRIM_W_MM,
  cols: 3,
  rows: 3,
  landscape: true
}

export function StarterPrintPage() {
  return (
    <CardSheetPage
      cards={STARTER_CARDS}
      grid={LANDSCAPE_POKER}
      controls={<span>· Faction starter converters (#1–#8, 0 → 6)</span>}
      renderCard={(card, key) => <ConverterCard key={key} card={card} variant="trim" showMath />}
    />
  )
}
