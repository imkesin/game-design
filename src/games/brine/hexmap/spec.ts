import raw from "./hexmap.json"
import { SUBDIVISIONS, VERTEX_BY_KEY } from "./lattice"

/** What the hex-map editor saves: painted land vertices and sliver merges. */
export type HexMapSpec = {
  version: 1
  subdivisions: number
  /** Land lattice vertices as "i,j". */
  land: string[]
  /** Sliver hex → the neighbour it merges into. */
  merges: Record<string, string>
  /** Hex corner (lattice key) → how far it was dragged off its regular spot, in mm. */
  corners?: Record<string, [number, number]>
}

export const SAVED = raw as HexMapSpec

/** Land from a spec painted on this lattice; anything else (a changed SUBDIVISIONS) is dropped. */
export function savedLand(spec: HexMapSpec): Set<string> | undefined {
  if (spec.subdivisions !== SUBDIVISIONS || spec.land.length === 0) return undefined
  return new Set(spec.land.filter((k) => VERTEX_BY_KEY.has(k)))
}
