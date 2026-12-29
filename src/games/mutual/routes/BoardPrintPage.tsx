import { BoardView } from "~/games/mutual/components/BoardView"
import { BOARD_H_MM, BOARD_W_MM } from "~/games/mutual/domain/board"
import { css } from "~/generated/styled-system/css"

/**
 * 6-sheet (3×2) tiled US Letter Landscape print layout for the Surety main board (521mm × 395mm).
 * Every forest square prints at an exact 50mm × 50mm (`--u: 1mm`).
 *
 * Seams are placed at x = 181mm (midpoint of Col 4), x = 331mm (midpoint of Col 7),
 * and y = 200mm (inside Row 4, 8.75mm clear of Row 3|4 houses and 26.75mm clear of Row 4|5 houses)
 * so ZERO cottage intersections are ever cut by a page seam!
 *   - Row 1 (North, h = 200mm): W (181mm) · M (150mm) · E (190mm)
 *   - Row 2 (South, h = 195mm): W (181mm) · M (150mm) · E (190mm)
 */

const PAGE_W = 279.4 // US Letter Landscape (11in)
const PAGE_H = 215.9 // US Letter Landscape (8.5in)
const SPLIT_X1 = 181
const SPLIT_X2 = 331
const SPLIT_Y = 200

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
    title: "Sheet 1 / 6 · North-West (Cols 1–3.5, Rows 1–3.3)",
    x: 0,
    y: 0,
    w: SPLIT_X1,
    h: SPLIT_Y,
    seamNotes: "Trim right & bottom edges to butt against NM & SW"
  },
  {
    id: "NM",
    title: "Sheet 2 / 6 · North-Middle (Cols 3.5–6.5, Rows 1–3.3)",
    x: SPLIT_X1,
    y: 0,
    w: SPLIT_X2 - SPLIT_X1,
    h: SPLIT_Y,
    seamNotes: "Trim left, right & bottom edges to butt against NW, NE & SM"
  },
  {
    id: "NE",
    title: "Sheet 3 / 6 · North-East (Cols 6.5–9 + Rail, Rows 1–3.3)",
    x: SPLIT_X2,
    y: 0,
    w: BOARD_W_MM - SPLIT_X2,
    h: SPLIT_Y,
    seamNotes: "Trim left & bottom edges to butt against NM & SE"
  },
  {
    id: "SW",
    title: "Sheet 4 / 6 · South-West (Cols 1–3.5, Rows 3.3–6 + Risk Track)",
    x: 0,
    y: SPLIT_Y,
    w: SPLIT_X1,
    h: BOARD_H_MM - SPLIT_Y,
    seamNotes: "Trim top & right edges to butt against NW & SM"
  },
  {
    id: "SM",
    title: "Sheet 5 / 6 · South-Middle (Cols 3.5–6.5, Rows 3.3–6 + Tracks)",
    x: SPLIT_X1,
    y: SPLIT_Y,
    w: SPLIT_X2 - SPLIT_X1,
    h: BOARD_H_MM - SPLIT_Y,
    seamNotes: "Trim top, left & right edges to butt against NM, SW & SE"
  },
  {
    id: "SE",
    title: "Sheet 6 / 6 · South-East (Cols 6.5–9 + Rail, Rows 3.3–6 + Reinsure)",
    x: SPLIT_X2,
    y: SPLIT_Y,
    w: BOARD_W_MM - SPLIT_X2,
    h: BOARD_H_MM - SPLIT_Y,
    seamNotes: "Trim top & left edges to butt against NE & SM"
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
  fontSize: "2.6mm",
  fontWeight: 600,
  color: "#737373"
})

export function BoardPrintPage() {
  return (
    <>
      <style>{printCss}</style>
      <div className={`print-root ${screen}`}>
        <div className={`${note} screen-only`}>
          Print → Letter Landscape · Margins: None · Scale: 100% · 6 sheets (3×2 · exact 50×50mm squares; zero
          intersections split!)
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
              <div className={labelText} style={{ top: `${Math.max(2, marginY - 5.2)}mm` }}>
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

              <div className={labelText} style={{ top: `${marginY + p.h + 2.5}mm` }}>
                {p.seamNotes}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}
