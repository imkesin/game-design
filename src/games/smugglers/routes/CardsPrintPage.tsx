import { PRINT_RUN } from "~/games/smugglers/cards/decks"
import { CardFace } from "~/games/smugglers/components/CardFace"
import { CardSheetPage } from "~/shared/print/CardSheetPage"

/** v0 print run: two smuggler starter decks, then the Navy deck. */
export function CardsPrintPage() {
  return <CardSheetPage cards={PRINT_RUN} renderCard={(card, key) => <CardFace key={key} card={card} />} />
}
