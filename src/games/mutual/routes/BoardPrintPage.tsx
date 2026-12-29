import { BoardView } from "~/games/mutual/components/BoardView"
import { BOARD_H_MM, BOARD_W_MM } from "~/games/mutual/domain/board"
import { css } from "~/generated/styled-system/css"

/**
 * 4-sheet tiled US Letter Landscape print layout for the Mutual main board (440mm × 330mm).
 * Every forest square prints at an exact 40mm × 40mm (`--u: 1mm`).
 *
 * Seams are placed at x = 240mm (center of Col 6) and y = 170mm (center of Row 4) so that
 * ZERO cottage intersections, ZERO lakes, and ZERO track boxes are ever cut by a page seam!
 *   - NW: 240mm × 170mm   - NE: 200mm × 170mm
 *   - SW: 240mm × 160mm   - SE: 200mm × 160mm
 */

const PAGE_W = 279.4 // US Letter Landscape (11in)
const PAGE_H = 215.9 // US Letter Landscape (8.5in)
const SPLIT_X = 240
const SPLIT_Y = 170

interface PanelDef {
  id: string
  title: string
  x: number
  y: number
  w: number
  h: number
  seamNotes: string
}

const PANELS: readonly PanelDef[] = [
  {
    id: "NW",
    title: "Sheet 1 / 4 · North-West (Cols 1–5.5, Rows 1–3.5)",
    x: 0,
    y: 0,
    w: SPLIT_X,
    h: SPLIT_Y,
    seamNotes: "Trim right & bottom edges to butt against NE & SW"
  },
  {
    id: "NE",
    title: "Sheet 2 / 4 · North-East (Cols 5.5–9 + Rail, Rows 1–3.5)",
    x: SPLIT_X,
    y: 0,
    w: BOARD_W_MM - SPLIT_X,
    h: SPLIT_Y,
    seamNotes: "Trim left & bottom edges to butt against NW & SE"
  },
  {
    id: "SW",
    title: "Sheet 3 / 4 · South-West (Cols 1–5.5, Rows 3.5–6 + Risk Track)",
    x: 0,
    y: SPLIT_Y,
    w: SPLIT_X,
    h: BOARD_H_MM - SPLIT_Y,
    seamNotes: "Trim top & right edges to butt against NW & SE"
  },
  {
    id: "SE",
    title: "Sheet 4 / 4 · South-East (Cols 5.5–9 + Rail, Rows 3.5–6 + Reinsure)",
    x: SPLIT_X,
    y: SPLIT_Y,
    w: BOARD_W_MM - SPLIT_X,
    h: BOARD_H_MM - SPLIT_Y,
    seamNotes: "Trim top & left edges to butt against NE & SW"
  }
]

const printCss = `
  :root { --u: 1mm; }
  @page { size: letter landscape; margin: 0; }
  @media print {
    html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; }
    .screen-only { display: none !important; }
    .print-root { background: #fff !important; padding: 0 !important; gap: 0 !important; display: block !important; }
    .sheet { box-shadow: none !important; margin: 0 !important; }
    .sheet:not(:first-of-type) { break-before: page; }
  }
`

const screen = css({
  background: "#525252",
  minHeight: "100vh",
  display: "grid",
  justifyItems: "center",
  gap: "24px",
  padding: "24px"
})

const note = css({
  position: "fixed",
  top: "12px",
  left: "50%",
  transform: "translateX(-50%)",
  zIndex: 10,
  background: "#262626",
  color: "#e5e5e5",
  fontSize: "13px",
  padding: "8px 14px",
  borderRadius: "8px"
})

const sheetStyle = css({
  position: "relative",
  background: "#ffffff",
  boxSizing: "border-box",
  boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
  overflow: "hidden",
  fontFamily: "system-ui, -apple-system, sans-serif"
})

const labelText = css({
  position: "absolute",
  left: 0,
  right: 0,
  textAlign: "center",
  fontSize: "2.8mm",
  fontWeight: 600,
  color: "#737373"
})

export function BoardPrintPage() {
  return (
    <>
      <style>{printCss}</style>
      <div className={`print-root ${screen}`}>
        <div className={`${note} screen-only`}>
          Print → Letter Landscape · Margins: None · Scale: 100% · 4 sheets (exact 40×40mm squares; zero intersections
          split!)
        </div>
        {PANELS.map((p) => {
          const marginX = (PAGE_W - p.w) / 2
          const marginY = (PAGE_H - p.h) / 2
          return (
            <div
              key={p.id}
              className={`sheet ${sheetStyle}`}
              style={{ width: `${PAGE_W}mm`, height: `${PAGE_H}mm` }}
            >
              <div className={labelText} style={{ top: `${Math.max(4, marginY - 8)}mm` }}>
                {p.title}
              </div>

              {/* Clipped viewport showing just this panel of the full BoardView at exact 1:1 mm */}
              <div
                style={{
                  position: "absolute",
                  left: `${marginX}mm`,
                  top: `${marginY}mm`,
                  width: `${p.w}mm`,
                  height: `${p.h}mm`,
                  overflow: "hidden",
                  outline: "0.25mm solid #000"
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: `${-p.x}mm`,
                    top: `${-p.y}mm`
                  }}
                >
                  <BoardView />
                </div>
              </div>

              {/* Corner registration ticks extending 5mm into margins */}
              {[
                { left: `${marginX}mm`, top: `${marginY - 5}mm`, width: "0.2mm", height: "5mm" },
                { left: `${marginX + p.w}mm`, top: `${marginY - 5}mm`, width: "0.2mm", height: "5mm" },
                { left: `${marginX}mm`, top: `${marginY + p.h}mm`, width: "0.2mm", height: "5mm" },
                { left: `${marginX + p.w}mm`, top: `${marginY + p.h}mm`, width: "0.2mm", height: "5mm" },
                { left: `${marginX - 5}mm`, top: `${marginY}mm`, width: "5mm", height: "0.2mm" },
                { left: `${marginX - 5}mm`, top: `${marginY + p.h}mm`, width: "5mm", height: "0.2mm" },
                { left: `${marginX + p.w}mm`, top: `${marginY}mm`, width: "5mm", height: "0.2mm" },
                { left: `${marginX + p.w}mm`, top: `${marginY + p.h}mm`, width: "5mm", height: "0.2mm" }
              ].map((tick, ti) => <div key={ti} style={{ position: "absolute", background: "#000", ...tick }} />)}

              <div className={labelText} style={{ top: `${marginY + p.h + 5.5}mm` }}>
                {p.seamNotes}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}
