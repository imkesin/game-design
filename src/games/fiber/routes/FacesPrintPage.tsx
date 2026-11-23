import { useMemo } from "react"
import { findFaces } from "~/games/fiber/faces/faces"
import { LAYOUT_SPEC } from "~/games/fiber/faces/map"
import { layoutMap } from "~/games/fiber/map/layout"
import { printParams, TilePages } from "~/shared/print/boards/TilePages"
import { FacesArt } from "./FacesPage"

/** The faces map as Letter tiles: `?seed=N`, `?q=nw|ne|sw|se` for one quadrant. Pure art, no zone numbers. */
export function FacesPrintPage() {
  const { seed, quadrant } = printParams()
  const map = useMemo(() => layoutMap(LAYOUT_SPEC, seed), [seed])
  const faces = useMemo(() => findFaces(map), [map])
  return <TilePages art={<FacesArt map={map} faces={faces} zoneLabels={false} />} quadrant={quadrant} />
}
