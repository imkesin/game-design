import { LocationCard } from "~/games/mutual/components/LocationCard"
import { COTTAGE_SPOTS } from "~/games/mutual/domain/board"
import { CardSheetPage } from "~/shared/print/CardSheetPage"

/**
 * Print sheet for all 40 Cottage Location cards (#1–#40, 5 US Letter pages, 3×3 poker 63×88mm).
 * Used both for 5-card procedural forest setup and for the P + 2 Cottage Row.
 */
export function LocationCardsPrintPage() {
  return (
    <CardSheetPage
      cards={COTTAGE_SPOTS}
      controls={<span>· 40 Cottage Location cards (#1–#40 with 9×6 mini-maps)</span>}
      renderCard={(spot, key) => <LocationCard key={key} spot={spot} />}
    />
  )
}
