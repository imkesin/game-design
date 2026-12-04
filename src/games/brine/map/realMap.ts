import { BOARD_SIZE, CENTER, VERTICES } from "./lattice"
import region from "./regions/indonesia-philippines.json"

/**
 * Real coastlines as a starting point: a window (centre, width in km, rotation) onto Natural Earth's
 * land for Indonesia and the Philippines, projected onto the board. Every lattice vertex that lands on
 * real land becomes land. Equirectangular around the window's centre: fine at these widths and
 * latitudes. Rebuild the region file with `regions/clip.py`.
 */

export type GeoWindow = { lon: number; lat: number; km: number; rotation: number }

export const PRESETS: readonly { name: string; window: GeoWindow }[] = [
  { name: "Visayas", window: { lon: 123.4, lat: 10.4, km: 450, rotation: 0 } },
  { name: "Halmahera", window: { lon: 128.0, lat: 0.9, km: 380, rotation: 0 } },
  { name: "Seram & Ambon", window: { lon: 129.2, lat: -3.2, km: 480, rotation: 0 } },
  { name: "Lesser Sunda", window: { lon: 119.5, lat: -8.6, km: 650, rotation: 0 } },
  { name: "Gulf of Tomini", window: { lon: 122.0, lat: -0.6, km: 500, rotation: 0 } }
]

export const REGION_BOX = region.box as [number, number, number, number]
const RINGS = region.rings as number[][]

const KM_PER_DEG_LAT = 110.574
const kmPerDegLon = (lat: number) => 111.32 * Math.cos((lat * Math.PI) / 180)

/** Board mm per degree, each axis. */
function scales(w: GeoWindow) {
  const mmPerKm = BOARD_SIZE / w.km
  return { kx: mmPerKm * kmPerDegLon(w.lat), ky: mmPerKm * KM_PER_DEG_LAT }
}

/** SVG `matrix(...)` taking (lon, lat) to board mm. */
export function geoMatrix(w: GeoWindow) {
  const { kx, ky } = scales(w)
  const [cos, sin] = [Math.cos((w.rotation * Math.PI) / 180), Math.sin((w.rotation * Math.PI) / 180)]
  const [a, b, c, d] = [cos * kx, sin * kx, sin * ky, -cos * ky]
  const e = CENTER[0] - a * w.lon - c * w.lat
  const f = CENTER[1] - b * w.lon - d * w.lat
  return `matrix(${a} ${b} ${c} ${d} ${e} ${f})`
}

/** Board mm → (lon, lat). */
export function toGeo(w: GeoWindow, x: number, y: number): [number, number] {
  const { kx, ky } = scales(w)
  const [cos, sin] = [Math.cos((w.rotation * Math.PI) / 180), Math.sin((w.rotation * Math.PI) / 180)]
  const [X, Y] = [x - CENTER[0], y - CENTER[1]]
  const dx = X * cos + Y * sin
  const dy = -X * sin + Y * cos
  return [w.lon + dx / kx, w.lat - dy / ky]
}

/** A board-mm drag as a (lon, lat) offset. */
export function geoDelta(w: GeoWindow, dX: number, dY: number): [number, number] {
  const [lon, lat] = toGeo(w, CENTER[0] + dX, CENTER[1] + dY)
  return [lon - w.lon, lat - w.lat]
}

export const REGION_PATH = RINGS.map((ring) => {
  let d = ""
  for (let k = 0; k < ring.length; k += 2) d += `${k === 0 ? "M" : "L"}${ring[k]} ${ring[k + 1]}`
  return d + "Z"
}).join("")

/** Edges bucketed into latitude bands, so a ray cast only meets the few edges that cross its band. */
const BAND = 0.05
const BANDS: number[][] = (() => {
  const bands: number[][] = Array.from({ length: Math.ceil((REGION_BOX[3] - REGION_BOX[1]) / BAND) + 1 }, () => [])
  RINGS.forEach((ring, r) => {
    const n = ring.length / 2
    for (let k = 0; k < n; k++) {
      const [x1, y1] = [ring[2 * k]!, ring[2 * k + 1]!]
      const [x2, y2] = [ring[(2 * k + 2) % ring.length]!, ring[(2 * k + 3) % ring.length]!]
      if (y1 === y2) continue
      const lo = Math.floor((Math.min(y1, y2) - REGION_BOX[1]) / BAND)
      const hi = Math.floor((Math.max(y1, y2) - REGION_BOX[1]) / BAND)
      for (let b = Math.max(0, lo); b <= Math.min(bands.length - 1, hi); b++) bands[b]!.push(r, x1, y1, x2, y2)
    }
  })
  return bands
})()

/** Inside any ring (rings may overlap: main land and minor islands come from separate files). */
export function landAt(lon: number, lat: number): boolean {
  if (lon < REGION_BOX[0] || lon > REGION_BOX[2] || lat < REGION_BOX[1] || lat > REGION_BOX[3]) return false
  const band = BANDS[Math.floor((lat - REGION_BOX[1]) / BAND)]
  if (band === undefined) return false
  const odd = new Set<number>()
  for (let k = 0; k < band.length; k += 5) {
    const [r, x1, y1, x2, y2] = [band[k]!, band[k + 1]!, band[k + 2]!, band[k + 3]!, band[k + 4]!]
    if (y1 > lat === y2 > lat) continue
    if (x1 + ((lat - y1) * (x2 - x1)) / (y2 - y1) > lon) {
      if (odd.has(r)) odd.delete(r)
      else odd.add(r)
    }
  }
  return odd.size > 0
}

export function rasterize(w: GeoWindow): Set<string> {
  return new Set(VERTICES.filter((v) => landAt(...toGeo(w, v.p[0], v.p[1]))).map((v) => v.key))
}
