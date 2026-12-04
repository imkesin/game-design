import { SUBDIVISIONS, VERTEX_BY_KEY, ZONE } from "./lattice"
import raw from "./map.json"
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

/** The grid's hand edits: dissolved borders, dragged corners and direction hints. */
export type GridLayout = {
  /** Borders not drawn, as "cornerA|cornerB" (sorted). */
  dissolved: string[]
  /** Corner key → how far it was dragged off its regular spot, in mm. */
  corners: Record<string, [number, number]>
  hints: Hint[]
}

/** What the editor saves: the land map plus the square grid's edits. */
export type MapSpec = {
  version: 3
  subdivisions: number
  /** The zone size (mm) the saved mm offsets were drawn at; loading rescales them to today's ZONE. */
  zone: number
  /** Land lattice vertices as "i,j". */
  land: string[]
  layout: GridLayout
  /** The last real-map window, so a framing can be found again. */
  real?: GeoWindow
  /** Building placeholders' centres, in mm from the board's centre. */
  buildings?: [number, number][]
}

/** Rescales mm offsets drawn at another zone size; land is lattice dots, so it scales by itself. */
function load(spec: MapSpec): MapSpec {
  const k = ZONE / spec.zone
  const scale = ([x, y]: [number, number]): [number, number] => [x * k, y * k]
  const { dissolved, corners, hints } = spec.layout
  return {
    ...spec,
    zone: ZONE,
    layout: {
      dissolved,
      corners: Object.fromEntries(Object.entries(corners).map(([key, d]) => [key, scale(d)])),
      hints: hints.map(({ at, ...h }) => (at === undefined ? h : { ...h, at: scale(at) }))
    },
    buildings: (spec.buildings ?? []).map(scale)
  }
}

// JSON imports widen tuples to number[]; the editor is the only writer, so trust its shape.
export const SAVED = load(raw as unknown as MapSpec)

/** Land from a spec painted on this lattice; anything else (a changed SUBDIVISIONS) is dropped. */
export function savedLand(spec: MapSpec): Set<string> | undefined {
  if (spec.subdivisions !== SUBDIVISIONS || spec.land.length === 0) return undefined
  return new Set(spec.land.filter((k) => VERTEX_BY_KEY.has(k)))
}
