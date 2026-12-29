import type { Game } from "~/shared/game"
import { ActionCardsPrintPage } from "./routes/ActionCardsPrintPage"
import { BoardPrintPage } from "./routes/BoardPrintPage"
import { LocationCardsPrintPage } from "./routes/LocationCardsPrintPage"
import { MatsPrintPage } from "./routes/MatsPrintPage"
import { PreviewPage } from "./routes/PreviewPage"
import { MUTUAL_THEME_ID } from "./theme"

export const mutual: Game = {
  id: MUTUAL_THEME_ID,
  name: "Surety",
  routes: {
    "/": PreviewPage,
    "/print/board": BoardPrintPage,
    "/print/action-cards": ActionCardsPrintPage,
    "/print/location-cards": LocationCardsPrintPage,
    "/print/mats": MatsPrintPage
  }
}
