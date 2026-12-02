import type { GridId } from "./grids"
import raw from "./hexmap.json"
import { SUBDIVISIONS, VERTEX_BY_KEY } from "./lattice"
import type { GeoWindow } from "./realMap"

/** One grid's hand edits: dissolved borders and dragged corners. */
export type GridLayout = {
  /** Borders not drawn, as "cornerA|cornerB" (sorted). */
  dissolved: string[]
  /** Corner key → how far it was dragged off its regular spot, in mm. */
  corners: Record<string, [number, number]>
}

/** What the editor saves: one land map shared by every grid, plus each grid's own edits. */
export type HexMapSpec = {
  version: 2
  subdivisions: number
  /** Land lattice vertices as "i,j". */
  land: string[]
  /** The grid last shown. */
  grid: GridId
  layouts: Record<GridId, GridLayout>
  /** The last real-map window, so a framing can be found again. */
  real?: GeoWindow
}

type SpecV1 = {
  version: 1
  subdivisions: number
  land: string[]
  merges: Record<string, string>
  corners?: Record<string, [number, number]>
}

const EMPTY: GridLayout = { dissolved: [], corners: {} }

/** Older saves: version 1 held only the hex grid's edits; sliver merges (never used) are dropped. */
function upgrade(spec: SpecV1 | HexMapSpec): HexMapSpec {
  if (spec.version === 1) {
    return {
      version: 2,
      subdivisions: spec.subdivisions,
      land: spec.land,
      grid: "hex",
      layouts: { hex: { dissolved: [], corners: spec.corners ?? {} }, square: EMPTY }
    }
  }
  const layout = (l: Partial<GridLayout> | undefined): GridLayout => ({ dissolved: l?.dissolved ?? [], corners: l?.corners ?? {} })
  return { ...spec, layouts: { hex: layout(spec.layouts.hex), square: layout(spec.layouts.square) } }
}

// JSON imports widen tuples to number[]; the editor is the only writer, so trust its shape.
export const SAVED = upgrade(raw as unknown as SpecV1 | HexMapSpec)

/** Land from a spec painted on this lattice; anything else (a changed SUBDIVISIONS) is dropped. */
export function savedLand(spec: HexMapSpec): Set<string> | undefined {
  if (spec.subdivisions !== SUBDIVISIONS || spec.land.length === 0) return undefined
  return new Set(spec.land.filter((k) => VERTEX_BY_KEY.has(k)))
}
