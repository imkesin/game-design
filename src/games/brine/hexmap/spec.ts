import type { GridId } from "./grids"
import raw from "./hexmap.json"
import { IN, SUBDIVISIONS, VERTEX_BY_KEY, ZONE } from "./lattice"
import type { GeoWindow } from "./realMap"

/**
 * A direction hint: in one zone, the `wind` whose side is shut sails to another zone instead ("*" for
 * every wind: a dead end you can leave on any card). Each
 * zone is named by a cell in it and a sea dot of its body (land can split a cell group into several
 * bodies), not by its number, so renumbering never moves a hint.
 */
export type Hint = {
  wind: string
  cell: string
  dot: string
  toCell: string
  toDot: string
  /** Where its mark sits once dragged, in mm from the board's centre; otherwise where the zones meet. */
  at?: [number, number]
}

/** One grid's hand edits: dissolved borders, dragged corners and direction hints. */
export type GridLayout = {
  /** Borders not drawn, as "cornerA|cornerB" (sorted). */
  dissolved: string[]
  /** Corner key → how far it was dragged off its regular spot, in mm. */
  corners: Record<string, [number, number]>
  hints: Hint[]
}

/** What the editor saves: one land map shared by every grid, plus each grid's own edits. */
export type HexMapSpec = {
  version: 2
  subdivisions: number
  /** The zone size (mm) the saved mm offsets were drawn at; loading rescales them to today's ZONE. */
  zone?: number
  /** Land lattice vertices as "i,j". */
  land: string[]
  /** The grid last shown. */
  grid: GridId
  layouts: Record<GridId, GridLayout>
  /** The last real-map window, so a framing can be found again. */
  real?: GeoWindow
  /** Building placeholders' centres, in mm from the board's centre. Land-based, so shared by every grid. */
  buildings?: [number, number][]
}

type SpecV1 = {
  version: 1
  subdivisions: number
  land: string[]
  merges: Record<string, string>
  corners?: Record<string, [number, number]>
}

const EMPTY: GridLayout = { dissolved: [], corners: {}, hints: [] }

/** Older saves: version 1 held only the hex grid's edits; sliver merges (never used) are dropped. */
function upgrade(spec: SpecV1 | HexMapSpec): HexMapSpec {
  if (spec.version === 1) {
    return {
      version: 2,
      subdivisions: spec.subdivisions,
      land: spec.land,
      grid: "hex",
      layouts: { hex: { dissolved: [], corners: spec.corners ?? {}, hints: [] }, square: EMPTY }
    }
  }
  // Saves before the zone field were drawn at 3in zones. Land is lattice dots, so it scales by itself.
  const k = ZONE / (spec.zone ?? 3 * IN)
  const scale = ([x, y]: [number, number]): [number, number] => [x * k, y * k]
  const layout = (l: Partial<GridLayout> | undefined): GridLayout => ({
    dissolved: l?.dissolved ?? [],
    corners: Object.fromEntries(Object.entries(l?.corners ?? {}).map(([key, d]) => [key, scale(d)])),
    hints: (l?.hints ?? []).map(({ at, ...h }) => (at === undefined ? h : { ...h, at: scale(at) }))
  })
  return {
    ...spec,
    zone: ZONE,
    layouts: { hex: layout(spec.layouts.hex), square: layout(spec.layouts.square) },
    buildings: (spec.buildings ?? []).map(scale)
  }
}

// JSON imports widen tuples to number[]; the editor is the only writer, so trust its shape.
export const SAVED = upgrade(raw as unknown as SpecV1 | HexMapSpec)

/** Land from a spec painted on this lattice; anything else (a changed SUBDIVISIONS) is dropped. */
export function savedLand(spec: HexMapSpec): Set<string> | undefined {
  if (spec.subdivisions !== SUBDIVISIONS || spec.land.length === 0) return undefined
  return new Set(spec.land.filter((k) => VERTEX_BY_KEY.has(k)))
}
