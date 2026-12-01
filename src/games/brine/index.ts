import type { Game } from "~/shared/game"
import { CardsPrintPage } from "./routes/CardsPrintPage"
import { CorePage } from "./routes/CorePage"
import { GenPage } from "./routes/GenPage"
import { MapPrintPage } from "./routes/MapPrintPage"
import { MatPrintPage } from "./routes/MatPrintPage"
import { PreviewPage } from "./routes/PreviewPage"
import { BRINE_THEME_ID } from "./theme"

/** Many-vs-one Two Generals game. `/` previews map + card faces; `/print/map` is 4 Letter sheets (one quadrant each), `/print/cards` the card sheets, `/print/mats` the ship mats. */
export const brine: Game = {
  id: BRINE_THEME_ID,
  name: "Brine",
  routes: {
    "/": PreviewPage,
    "/core": CorePage,
    "/gen": GenPage,
    "/print/map": MapPrintPage,
    "/print/cards": CardsPrintPage,
    "/print/mats": MatPrintPage
  }
}
