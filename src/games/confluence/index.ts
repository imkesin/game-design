import type { Game } from "~/shared/game"
import { Era1PrintPage } from "./routes/Era1PrintPage"
import { MatPrintPage } from "./routes/MatPrintPage"
import { PreviewPage } from "./routes/PreviewPage"
import { PrintPage } from "./routes/PrintPage"
import { StarterPrintPage } from "./routes/StarterPrintPage"
import { CONFLUENCE_THEME_ID } from "./theme"

export const confluence: Game = {
  id: CONFLUENCE_THEME_ID,
  name: "Knowledge Confluence",
  routes: {
    "/": PreviewPage,
    "/print/era1": Era1PrintPage,
    "/print/cards": PrintPage,
    "/print/mats": MatPrintPage,
    "/print/starters": StarterPrintPage
  }
}
