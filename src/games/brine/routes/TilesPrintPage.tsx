import { BuildingTile } from "~/games/brine/components/BuildingTile"
import { STICKERS, TILE, type TileFace } from "~/games/brine/tiles/tiles"
import { css } from "~/generated/styled-system/css"

/**
 * Building tiles on Letter sticker sheets: faces butted edge to edge so a trimmer cuts whole rows and
 * columns, with ticks in the margins at every cut. A producer's two sides stay side by side, so
 * they're cut and stuck as a pair. Print at 100% with no margins.
 */

const PAGE = { width: 215.9, height: 279.4 }
/** Kept clear around the grid, for the cut ticks and the printer's unprintable edge. */
const MIN_MARGIN = 10
const GRID = {
  cols: Math.floor((PAGE.width - 2 * MIN_MARGIN) / TILE),
  rows: Math.floor((PAGE.height - 2 * MIN_MARGIN) / TILE)
}
const MARGIN = { x: (PAGE.width - GRID.cols * TILE) / 2, y: (PAGE.height - GRID.rows * TILE) / 2 }
const TICK = { length: 5, width: 0.2, gap: 1 }

type Cell = TileFace | undefined

/** Rows of faces, first fit: each row takes the earliest stickers that still fit, so pairs never split. */
function packRows(stickers: readonly (readonly TileFace[])[], cols: number): Cell[][] {
  const queue = [...stickers]
  const rows: Cell[][] = []
  while (queue.length > 0) {
    const row: Cell[] = []
    for (let i = 0; i < queue.length;) {
      const sticker = queue[i]!
      if (row.length + sticker.length <= cols) {
        row.push(...sticker)
        queue.splice(i, 1)
      } else i++
    }
    if (row.length === 0) throw new Error(`a sticker is wider than ${cols} tiles`)
    rows.push([...row, ...Array<Cell>(cols - row.length).fill(undefined)])
  }
  return rows
}

const ROWS = packRows(STICKERS, GRID.cols)
const SHEETS = Array.from(
  { length: Math.ceil(ROWS.length / GRID.rows) },
  (_, i) => ROWS.slice(i * GRID.rows, (i + 1) * GRID.rows).flat()
)

const printCss = `
  :root { --u: 1mm; }
  @page { size: letter; margin: 0; }
  @media print {
    html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; }
    .tiles-root { background: #fff !important; padding: 0 !important; gap: 0 !important; }
    .tiles-sheet { box-shadow: none !important; }
    .tiles-sheet:not(:first-of-type) { break-before: page; }
  }
`

const root = css({
  display: "grid",
  justifyItems: "center",
  gap: "24px",
  padding: "24px",
  minHeight: "100vh",
  background: "#404040"
})

const sheet = css({
  display: "grid",
  gridTemplateAreas: `"sheet"`,
  background: "white",
  boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
  "& > *": { gridArea: "sheet" }
})

const grid = css({ display: "grid", placeSelf: "center" })

function Ticks() {
  const xs = Array.from({ length: GRID.cols + 1 }, (_, c) => MARGIN.x + c * TILE)
  const ys = Array.from({ length: GRID.rows + 1 }, (_, r) => MARGIN.y + r * TILE)
  const near = TICK.gap
  const far = TICK.gap + TICK.length
  return (
    <svg viewBox={`0 0 ${PAGE.width} ${PAGE.height}`} width={`${PAGE.width}mm`} height={`${PAGE.height}mm`}>
      <g stroke="#737373" strokeWidth={TICK.width}>
        {xs.map((x) => (
          <g key={`x${x}`}>
            <line x1={x} x2={x} y1={MARGIN.y - far} y2={MARGIN.y - near} />
            <line x1={x} x2={x} y1={PAGE.height - MARGIN.y + near} y2={PAGE.height - MARGIN.y + far} />
          </g>
        ))}
        {ys.map((y) => (
          <g key={`y${y}`}>
            <line y1={y} y2={y} x1={MARGIN.x - far} x2={MARGIN.x - near} />
            <line y1={y} y2={y} x1={PAGE.width - MARGIN.x + near} x2={PAGE.width - MARGIN.x + far} />
          </g>
        ))}
      </g>
    </svg>
  )
}

export function TilesPrintPage() {
  return (
    <>
      <style>{printCss}</style>
      <div className={`tiles-root ${root}`}>
        {SHEETS.map((cells, s) => (
          <div
            key={s}
            className={`tiles-sheet ${sheet}`}
            style={{ width: `${PAGE.width}mm`, height: `${PAGE.height}mm` }}
          >
            <Ticks />
            <div
              className={grid}
              style={{
                gridTemplateColumns: `repeat(${GRID.cols}, ${TILE}mm)`,
                gridTemplateRows: `repeat(${GRID.rows}, ${TILE}mm)`
              }}
            >
              {cells.map((face, i) => <BuildingTile key={i} face={face} />)}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
