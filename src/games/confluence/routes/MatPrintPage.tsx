import { MAT_H_MM, MAT_W_MM, PlayerMat } from "~/games/confluence/components/PlayerMat"
import { FACTIONS } from "~/games/confluence/domain/factions"
import { type CardGrid, CardSheetPage } from "~/shared/print/CardSheetPage"

/**
 * 6" × 4" (152.4 × 101.6mm) player mats packed 1×2 on US Letter portrait
 * (215.9 × 279.4mm -> 31.75mm side margins, 38.1mm top/bottom margins for cut ticks).
 * All 8 ordered factions print across 4 sheets.
 */
const PLAYER_MAT_GRID: CardGrid = {
  width: MAT_W_MM,
  height: MAT_H_MM,
  cols: 1,
  rows: 2,
  landscape: false
}

export function MatPrintPage() {
  return (
    <CardSheetPage
      cards={FACTIONS}
      grid={PLAYER_MAT_GRID}
      controls={<span>· 6×4" player mats (#1–#8, 2 per sheet)</span>}
      renderCard={(faction, key) => <PlayerMat key={key} faction={faction} />}
    />
  )
}
