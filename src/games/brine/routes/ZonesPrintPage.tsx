import { savedZoneArt, ZoneMapArt } from "~/games/brine/components/ZoneMapArt"
import { BOARD_SIZE, IN } from "~/games/brine/map/lattice"
import { css } from "~/generated/styled-system/css"

/**
 * The saved zone map (`/brine/map`) for home printing: the board cut into 8in squares, 2×2 grid
 * squares each, so seams run along grid lines rather than across squares (warped borders wander near
 * them; a dissolved border leaves a seam inside a merged zone). 3 across and 3 down for the 24in
 * board, one per US Letter portrait page in reading order. The margins are 0.25in at the sides, where
 * printers reach nearest the edge, and 1.5in top and bottom. Pure art and a cut line; cut on the
 * lines and butt the tiles together.
 *
 * Print at 100% / "Actual size", borderless off.
 */

const PAGE = { width: 8.5 * IN, height: 11 * IN }
const TILE = { width: 8 * IN, height: 8 * IN }
const ORIGIN = { x: (PAGE.width - TILE.width) / 2, y: (PAGE.height - TILE.height) / 2 }
/** Cut line around each tile (mm). */
const CUT = 0.25

const printCss = `
  @page { size: letter portrait; margin: 0; }
  @media print {
    html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; }
    .print-root { padding: 0 !important; gap: 0 !important; background: #fff !important; }
    .print-page { box-shadow: none !important; }
  }
`

const root = css({ display: "grid", justifyItems: "center", gap: "24px", padding: "24px", background: "#404040" })
const pageBox = css({ background: "white", boxShadow: "0 8px 24px rgba(0,0,0,0.4)", breakAfter: "page" })

export function ZonesPrintPage() {
  const art = savedZoneArt()
  const [cols, rows] = [Math.ceil(BOARD_SIZE / TILE.width - 1e-6), Math.ceil(BOARD_SIZE / TILE.height - 1e-6)]
  const tiles = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      x: art.frame.x + c * TILE.width,
      y: art.frame.y + r * TILE.height,
      // The last row or column is shorter when the board isn't a whole number of tiles.
      width: Math.min(TILE.width, BOARD_SIZE - c * TILE.width),
      height: Math.min(TILE.height, BOARD_SIZE - r * TILE.height)
    }))).flat()

  return (
    <div className={`print-root ${root}`}>
      <style>{printCss}</style>
      {tiles.map(({ x, y, width, height }, k) => (
        <svg
          key={k}
          className={`print-page ${pageBox}`}
          viewBox={`0 0 ${PAGE.width} ${PAGE.height}`}
          style={{ width: `${PAGE.width}mm`, height: `${PAGE.height}mm` }}
        >
          <svg x={ORIGIN.x} y={ORIGIN.y} width={width} height={height} viewBox={`${x} ${y} ${width} ${height}`}>
            <ZoneMapArt id={`zones-${k}`} {...art} />
          </svg>
          <rect x={ORIGIN.x} y={ORIGIN.y} width={width} height={height} fill="none" stroke="#000" strokeWidth={CUT} />
        </svg>
      ))}
    </div>
  )
}
