import { useState } from "react"
import { MapArt } from "~/games/brine/archive/components/MapArt"
import { FIELD, IN, ISLANDS, SHEET } from "~/games/brine/archive/map/map"
import { css } from "~/generated/styled-system/css"

/**
 * Sketch: how a hex or square board (~30 large cells) sits on the 20×20in quad-fold, laid over the current
 * lane map. Hexes holding an island are shaded; a number marks a hex that would hold 2+.
 */

const page = css({
  minHeight: "100vh",
  display: "grid",
  gridTemplateAreas: `"controls" "map"`,
  justifyItems: "safe center",
  gap: "24px",
  padding: "24px",
  background: "#404040"
})
const controls = css({
  gridArea: "controls",
  position: "sticky",
  top: "12px",
  zIndex: 1,
  display: "grid",
  gridAutoFlow: "column",
  alignItems: "center",
  gap: "16px",
  padding: "8px 14px",
  borderRadius: "8px",
  background: "#262626",
  color: "#e5e5e5",
  fontSize: "14px"
})
const select = css({ background: "#404040", color: "#e5e5e5", border: "1px solid #525252", borderRadius: "4px" })
const label = css({ display: "grid", gridAutoFlow: "column", gap: "6px", alignItems: "center" })
const mapBox = css({ gridArea: "map", flex: "none", background: "white" })

const WIDTHS = [3, 3.5, 4] as const
const MARGIN = IN / 4
const AREAS = {
  board: { name: "Full 20in board", x: MARGIN, y: MARGIN, size: SHEET.width - 2 * MARGIN },
  field: { name: "17in field", x: FIELD.x, y: FIELD.y, size: FIELD.width }
} as const
type Area = keyof typeof AREAS
type Orientation = "pointy" | "flat"
type Shape = "hex" | "rect" | "square"

type Point = { x: number; y: number }

/**
 * Offset rows of pointy-top hexes (flat side to flat side = `f`) packed into a `size` square, then
 * centred in it. Tries both row parities and keeps whichever fits more. Flat-top is the transpose.
 */
function layout(f: number, size: number, orientation: Orientation, shape: Shape): Point[] {
  if (shape === "square") return squareCells(f, size)
  const r = f / Math.sqrt(3)
  const rows = size < 2 * r ? 0 : Math.floor((size - 2 * r) / (1.5 * r)) + 1
  const cells = shape === "rect" ? rectCells(f, r, size, rows) : hexCells(f, r, size, rows)
  if (cells.length === 0) return []
  const xs = cells.map((c) => c.x)
  const ys = cells.map((c) => c.y)
  const dx = (size - (Math.max(...xs) - Math.min(...xs) + f)) / 2 - (Math.min(...xs) - f / 2)
  const dy = (size - (Math.max(...ys) - Math.min(...ys) + 2 * r)) / 2 - (Math.min(...ys) - r)
  const centred = cells.map((c) => ({ x: c.x + dx, y: c.y + dy }))
  return orientation === "pointy" ? centred : centred.map(({ x, y }) => ({ x: y, y: x }))
}

/** A centred n×n grid of `f` squares; an even n puts the middle grid lines on the folds. */
function squareCells(f: number, size: number): Point[] {
  const n = Math.floor(size / f)
  const start = (size - n * f) / 2 + f / 2
  return Array.from({ length: n * n }, (_, i) => ({ x: start + (i % n) * f, y: start + Math.floor(i / n) * f }))
}

/** Catan-style: the widest row in the middle, one hex shorter per row toward the top and bottom. */
function hexCells(f: number, r: number, size: number, rows: number): Point[] {
  const odd = rows % 2 === 1 ? rows : rows - 1
  const mid = (odd - 1) / 2
  const widest = Math.floor(size / f)
  return Array.from({ length: odd }, (_, row) => {
    const count = widest - Math.abs(row - mid)
    return Array.from({ length: Math.max(0, count) }, (_, i) => ({
      x: size / 2 + (i - (count - 1) / 2) * f,
      y: r + row * 1.5 * r
    }))
  }).flat()
}

function rectCells(f: number, r: number, size: number, rows: number): Point[] {
  const pack = (shiftOdd: boolean) =>
    Array.from({ length: rows }, (_, row) => {
      const offset = (row % 2 === 1) === shiftOdd ? f / 2 : 0
      const cols = Math.floor((size - offset) / f)
      return Array.from({ length: cols }, (_, col) => ({ x: offset + f / 2 + col * f, y: r + row * 1.5 * r }))
    }).flat()
  const [a, b] = [pack(true), pack(false)]
  return a.length >= b.length ? a : b
}

function cellPoints({ x, y }: Point, f: number, orientation: Orientation, shape: Shape) {
  if (shape === "square") {
    const h = f / 2
    return `${x - h},${y - h} ${x + h},${y - h} ${x + h},${y + h} ${x - h},${y + h}`
  }
  const r = f / Math.sqrt(3)
  const start = orientation === "pointy" ? -90 : 0
  return Array.from({ length: 6 }, (_, i) => {
    const a = ((start + 60 * i) * Math.PI) / 180
    return `${x + r * Math.cos(a)},${y + r * Math.sin(a)}`
  }).join(" ")
}

/** Hexes are the Voronoi cells of their centres, so the nearest centre holds the point. */
function nearest(cells: Point[], p: Point) {
  let best = -1
  let bestD = Infinity
  cells.forEach((c, i) => {
    const d = (c.x - p.x) ** 2 + (c.y - p.y) ** 2
    if (d < bestD) [best, bestD] = [i, d]
  })
  return best
}

export function HexPage() {
  const [width, setWidth] = useState<number>(3)
  const [area, setArea] = useState<Area>("board")
  const [orientation, setOrientation] = useState<Orientation>("pointy")
  const [shape, setShape] = useState<Shape>("hex")
  const [showMap, setShowMap] = useState(true)

  const f = width * IN
  const a = AREAS[area]
  const cells = layout(f, a.size, orientation, shape).map((c) => ({ x: c.x + a.x, y: c.y + a.y }))
  const islandsPer = new Map<number, number>()
  for (const island of ISLANDS) {
    const i = nearest(cells, island)
    islandsPer.set(i, (islandsPer.get(i) ?? 0) + 1)
  }
  const shared = [...islandsPer.values()].filter((n) => n > 1).length

  const { bleed, width: w, height: h } = SHEET
  return (
    <div className={page}>
      <nav className={controls}>
        <label className={label}>
          Cell
          <select className={select} value={width} onChange={(e) => setWidth(Number(e.target.value))}>
            {WIDTHS.map((v) => <option key={v} value={v}>{v}in</option>)}
          </select>
        </label>
        <label className={label}>
          Area
          <select className={select} value={area} onChange={(e) => setArea(e.target.value as Area)}>
            {Object.entries(AREAS).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
          </select>
        </label>
        <label className={label}>
          Shape
          <select className={select} value={shape} onChange={(e) => setShape(e.target.value as Shape)}>
            <option value="hex">Hexagon</option>
            <option value="rect">Hex rectangle</option>
            <option value="square">Square grid</option>
          </select>
        </label>
        <label className={label}>
          Top
          <select
            className={select}
            value={orientation}
            disabled={shape === "square"}
            onChange={(e) => setOrientation(e.target.value as Orientation)}
          >
            <option value="pointy">Pointy</option>
            <option value="flat">Flat</option>
          </select>
        </label>
        <label className={label}>
          <input type="checkbox" checked={showMap} onChange={(e) => setShowMap(e.target.checked)} />
          Map
        </label>
        <span>
          {cells.length} cells · {ISLANDS.length} islands in {islandsPer.size} cells ({shared} shared)
        </span>
      </nav>
      <svg
        className={mapBox}
        viewBox={`${-bleed} ${-bleed} ${w + 2 * bleed} ${h + 2 * bleed}`}
        style={{ width: `${w + 2 * bleed}mm`, height: `${h + 2 * bleed}mm` }}
      >
        {cells.map((c, i) =>
          islandsPer.has(i) && (
            <polygon
              key={`fill-${i}`}
              points={cellPoints(c, f, orientation, shape)}
              fill="#a3a3a3"
              fillOpacity={0.35}
            />
          )
        )}
        {showMap && (
          <g opacity={0.35}>
            <MapArt guides />
          </g>
        )}
        {cells.map((c, i) => (
          <polygon
            key={i}
            points={cellPoints(c, f, orientation, shape)}
            fill="none"
            stroke="#4d4d4d"
            strokeWidth={0.8}
          />
        ))}
        {cells.map((c, i) => {
          const n = islandsPer.get(i) ?? 0
          return n > 1 && (
            <text
              key={`n-${i}`}
              x={c.x}
              y={c.y - f * 0.32}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={9}
              fontWeight={700}
              fill="#4d4d4d"
            >
              {n}
            </text>
          )
        })}
      </svg>
    </div>
  )
}
