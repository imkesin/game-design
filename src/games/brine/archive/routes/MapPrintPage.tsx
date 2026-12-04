import { MapArt } from "~/games/brine/archive/components/MapArt"
import { FOLD, IN, PANEL_FIELD } from "~/games/brine/archive/map/map"
import { css } from "~/generated/styled-system/css"

/**
 * The home-print map: 4 US Letter portrait pages, one quadrant each. Every quadrant's art lives in a
 * 8.5×8.5in square against the folds (see `FIELD`), so each page holds one square, centred, with a
 * thin cut line and nothing else. Cut on the lines and butt the four squares together: the cut edges
 * that met at the folds meet again, giving a 17×17in board.
 *
 * The square now fills Letter's width edge to edge, so most printers clip it. Home print is no longer
 * a goal (2026-11-27); a split into 8 sheets is the likely replacement.
 *
 * Order: NW, NE, SW, SE. Print at 100% / "Actual size" with no margins.
 */

const PAGE = { width: 8.5 * IN, height: 11 * IN }
const ORIGIN = { x: (PAGE.width - PANEL_FIELD) / 2, y: (PAGE.height - PANEL_FIELD) / 2 }
/** Cut line around each square (mm). */
const CUT = 0.25

const QUADRANTS = [
  { name: "nw", x: FOLD.x - PANEL_FIELD, y: FOLD.y - PANEL_FIELD },
  { name: "ne", x: FOLD.x, y: FOLD.y - PANEL_FIELD },
  { name: "sw", x: FOLD.x - PANEL_FIELD, y: FOLD.y },
  { name: "se", x: FOLD.x, y: FOLD.y }
]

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

export function MapPrintPage() {
  return (
    <div className={`print-root ${root}`}>
      <style>{printCss}</style>
      {QUADRANTS.map(({ name, x, y }) => (
        <svg
          key={name}
          className={`print-page ${pageBox}`}
          viewBox={`0 0 ${PAGE.width} ${PAGE.height}`}
          style={{ width: `${PAGE.width}mm`, height: `${PAGE.height}mm` }}
        >
          <svg
            x={ORIGIN.x}
            y={ORIGIN.y}
            width={PANEL_FIELD}
            height={PANEL_FIELD}
            viewBox={`${x} ${y} ${PANEL_FIELD} ${PANEL_FIELD}`}
          >
            <MapArt />
          </svg>
          <rect
            x={ORIGIN.x}
            y={ORIGIN.y}
            width={PANEL_FIELD}
            height={PANEL_FIELD}
            fill="none"
            stroke="#000"
            strokeWidth={CUT}
          />
        </svg>
      ))}
    </div>
  )
}
