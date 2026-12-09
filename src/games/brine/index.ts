import type { Game } from "~/shared/game"
import { CardsPrintPage } from "./routes/CardsPrintPage"
import { GenPage } from "./routes/GenPage"
import { MapEditorPage } from "./routes/MapEditorPage"
import { MatPrintPage } from "./routes/MatPrintPage"
import { PreviewPage } from "./routes/PreviewPage"
import { TilesPrintPage } from "./routes/TilesPrintPage"
import { ZonesPrintPage } from "./routes/ZonesPrintPage"
import { BRINE_THEME_ID } from "./theme"

/**
 * Many-vs-one smuggling game (Two Generals parked 2026-12-04). `/` previews the zone board, a ship mat and the card faces; `/map`
 * edits the board; `/print/map` is the board as 9 Letter tiles, `/print/cards` the card sheets,
 * `/print/mats` the ship mats, `/print/tiles` the building tile stickers. The lane-graph map that came before lives unrouted in `archive/`.
 */
export const brine: Game = {
  id: BRINE_THEME_ID,
  name: "Brine",
  routes: {
    "/": PreviewPage,
    "/gen": GenPage,
    "/map": MapEditorPage,
    "/print/map": ZonesPrintPage,
    "/print/cards": CardsPrintPage,
    "/print/mats": MatPrintPage,
    "/print/tiles": TilesPrintPage
  }
}
