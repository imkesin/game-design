import type { Game } from "~/shared/game"
import { brine } from "./brine"
import { civilService } from "./civil-service"
import { confluence } from "./confluence"
import { fated } from "./fated"
import { fiber } from "./fiber"
import { graft } from "./graft"
import { meepleSyrup } from "./meeple-syrup"
import { mutual } from "./mutual"
import { regolith } from "./regolith"
import { relativism } from "./relativism"
import { revival } from "./revival"
import { tigersPath } from "./tigers-path"

/** Registry of all games. Add a game module here to mount it at `/<id>/…`. */
export const games: Record<string, Game> = {
  [graft.id]: graft,
  [civilService.id]: civilService,
  [relativism.id]: relativism,
  [meepleSyrup.id]: meepleSyrup,
  [tigersPath.id]: tigersPath,
  [regolith.id]: regolith,
  [fated.id]: fated,
  [revival.id]: revival,
  [fiber.id]: fiber,
  [brine.id]: brine,
  [confluence.id]: confluence,
  [mutual.id]: mutual
}
