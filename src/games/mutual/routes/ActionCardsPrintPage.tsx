import { ActionCard } from "~/games/mutual/components/ActionCard"
import { ACTION_DECK } from "~/games/mutual/domain/decks"
import { CardSheetPage } from "~/shared/print/CardSheetPage"

/**
 * Print sheet for all 72 Multi-Use Action/Weather cards (8 full US Letter pages, 3×3 poker 63×88mm).
 * Composition: 32 Underwrite / 16 Mitigate / 12 Reinsure / 12 Operations · 54 Sun / 18 Lightning · Wind 1.00 (+ High-Pressure ->3 gusts).
 */
export function ActionCardsPrintPage() {
  return (
    <CardSheetPage
      cards={ACTION_DECK}
      controls={<span>· 72 Action/Weather cards (32 Underwrite · 16 Mitigate · 12 Reinsure · 12 Operations)</span>}
      renderCard={(card, key) => <ActionCard key={key} card={card} />}
    />
  )
}
