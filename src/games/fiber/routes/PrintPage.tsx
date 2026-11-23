import { PRINT_LAYERS, useSolvedMap } from "~/games/fiber/map/view"
import { printParams, TilePages } from "~/shared/print/boards/TilePages"
import { MapArt } from "./MapPage"

/**
 * The board as Letter tiles (see `TilePages`). `?seed=N` prints that reroll (the map page's "Print tiles"
 * link passes it). Or run `npx tsx src/games/fiber/print.node.ts` for the PDF.
 */

export function PrintPage() {
  const { seed, quadrant } = printParams()
  const view = useSolvedMap(seed)
  return <TilePages art={<MapArt view={view} layers={PRINT_LAYERS} />} quadrant={quadrant} />
}
