import type { Game } from "~/shared/game"
import { PreviewPage } from "./routes/PreviewPage"
import { PrintPage } from "./routes/PrintPage"
import { CONFLUENCE_THEME_ID } from "./theme"

export const confluence: Game = {
  id: CONFLUENCE_THEME_ID,
  name: "Knowledge Confluence",
  routes: {
    "/": PreviewPage,
    "/print/cards": PrintPage
  }
}
