import { useState } from "react"
import { BoardView } from "~/games/mutual/components/BoardView"
import { BOARD_H_MM, BOARD_W_MM, MAP_ONLY_H_MM, MAP_ONLY_W_MM } from "~/games/mutual/domain/board"
import { css } from "~/generated/styled-system/css"

/**
 * Tiled US Letter Landscape print layouts for Surety (`--u: 1mm`, exact 50×50mm squares):
 *
 *   1. Map + Wind Track Only (`mapOnly = true`, 462×341mm) -> 4 sheets (2×2)!
 *      Seams at x = 231mm (midpoint of Col 5) and y = 159mm (midpoint of Row 3):
 *      every seam sits 25mm away from every house intersection with 17–28mm margins!
 *
 *   2. Full Board with Tracks & Rail (`mapOnly = false`, 521×395mm) -> 6 sheets (3×2)!
 *      Seams at x = 181mm / 331mm and y = 200mm (zero intersections split!).
 */

const PAGE_W = 279.4 // US Letter Landscape (11in)
const PAGE_H = 215.9 // US Letter Landscape (8.5in)

interface PanelDef {
  id: string
  title: string
  x: number
  y: number
  w: number
  h: number
  seamNotes: string
}

const MAP_SPLIT_X = 231 // Exact midpoint of Col 5 (6 + 4.5*50 = 231mm)
const MAP_SPLIT_Y = 159 // Exact midpoint of Row 3 (34 + 2.5*50 = 159mm)

const MAP_ONLY_PANELS: readonly PanelDef[] = [
  {
    id: "NW",
    title: "Sheet 1 / 4 · North-West (Cols 1–4.5, Rows 1–2.5 + Wind Track)",
    x: 0,
    y: 0,
    w: MAP_SPLIT_X,
    h: MAP_SPLIT_Y,
    seamNotes: "Trim right & bottom edges to butt against NE & SW"
  },
  {
    id: "NE",
    title: "Sheet 2 / 4 · North-East (Cols 4.5–9, Rows 1–2.5 + Wind Track)",
    x: MAP_SPLIT_X,
    y: 0,
    w: MAP_ONLY_W_MM - MAP_SPLIT_X,
    h: MAP_SPLIT_Y,
    seamNotes: "Trim left & bottom edges to butt against NW & SE"
  },
  {
    id: "SW",
    title: "Sheet 3 / 4 · South-West (Cols 1–4.5, Rows 2.5–6)",
    x: 0,
    y: MAP_SPLIT_Y,
    w: MAP_SPLIT_X,
    h: MAP_ONLY_H_MM - MAP_SPLIT_Y,
    seamNotes: "Trim top & right edges to butt against NW & SE"
  },
  {
    id: "SE",
    title: "Sheet 4 / 4 · South-East (Cols 4.5–9, Rows 2.5–6)",
    x: MAP_SPLIT_X,
    y: MAP_SPLIT_Y,
    w: MAP_ONLY_W_MM - MAP_SPLIT_X,
    h: MAP_ONLY_H_MM - MAP_SPLIT_Y,
    seamNotes: "Trim top & left edges to butt against NE & SW"
  }
]

const FULL_SPLIT_X1 = 181
const FULL_SPLIT_X2 = 331
const FULL_SPLIT_Y = 200

const FULL_PANELS: readonly PanelDef[] = [
  {
    id: "NW",
    title: "Sheet 1 / 6 · North-West (Cols 1–3.5, Rows 1–3.3)",
    x: 0,
    y: 0,
    w: FULL_SPLIT_X1,
    h: FULL_SPLIT_Y,
    seamNotes: "Trim right & bottom edges to butt against NM & SW"
  },
  {
    id: "NM",
    title: "Sheet 2 / 6 · North-Middle (Cols 3.5–6.5, Rows 1–3.3)",
    x: FULL_SPLIT_X1,
    y: 0,
    w: FULL_SPLIT_X2 - FULL_SPLIT_X1,
    h: FULL_SPLIT_Y,
    seamNotes: "Trim left, right & bottom edges to butt against NW, NE & SM"
  },
  {
    id: "NE",
    title: "Sheet 3 / 6 · North-East (Cols 6.5–9 + Rail, Rows 1–3.3)",
    x: FULL_SPLIT_X2,
    y: 0,
    w: BOARD_W_MM - FULL_SPLIT_X2,
    h: FULL_SPLIT_Y,
    seamNotes: "Trim left & bottom edges to butt against NM & SE"
  },
  {
    id: "SW",
    title: "Sheet 4 / 6 · South-West (Cols 1–3.5, Rows 3.3–6 + Risk Track)",
    x: 0,
    y: FULL_SPLIT_Y,
    w: FULL_SPLIT_X1,
    h: BOARD_H_MM - FULL_SPLIT_Y,
    seamNotes: "Trim top & right edges to butt against NW & SM"
  },
  {
    id: "SM",
    title: "Sheet 5 / 6 · South-Middle (Cols 3.5–6.5, Rows 3.3–6 + Tracks)",
    x: FULL_SPLIT_X1,
    y: FULL_SPLIT_Y,
    w: FULL_SPLIT_X2 - FULL_SPLIT_X1,
    h: BOARD_H_MM - FULL_SPLIT_Y,
    seamNotes: "Trim top, left & right edges to butt against NM, SW & SE"
  },
  {
    id: "SE",
    title: "Sheet 6 / 6 · South-East (Cols 6.5–9 + Rail, Rows 3.3–6 + Reinsure)",
    x: FULL_SPLIT_X2,
    y: FULL_SPLIT_Y,
    w: BOARD_W_MM - FULL_SPLIT_X2,
    h: BOARD_H_MM - FULL_SPLIT_Y,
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
  padding: "64px 24px 24px"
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
  borderRadius: "8px",
  display: "grid",
  gridAutoFlow: "column",
  alignItems: "center",
  gap: "12px",
  boxShadow: "0 4px 16px rgba(0,0,0,0.35)"
})

const modeBtn = css({
  border: "1px solid #525252",
  borderRadius: "6px",
  padding: "4px 10px",
  fontSize: "12px",
  fontWeight: 700,
  cursor: "pointer"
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

function initialMapOnly(): boolean {
  if (typeof window === "undefined") return true
  const mode = new URLSearchParams(window.location.search).get("mode")
  return mode !== "full"
}

export function BoardPrintPage() {
  const [mapOnly, setMapOnly] = useState<boolean>(initialMapOnly)
  const panels = mapOnly ? MAP_ONLY_PANELS : FULL_PANELS

  return (
    <>
      <style>{printCss}</style>
      <div className={`print-root ${screen}`}>
        <div className={`${note} screen-only`}>
          <div style={{ display: "grid", gridAutoFlow: "column", gap: "6px" }}>
            <button
              type="button"
              className={modeBtn}
              onClick={() => setMapOnly(true)}
              style={{
                background: mapOnly ? "#ffffff" : "#171717",
                color: mapOnly ? "#171717" : "#d4d4d4"
              }}
            >
              Map + Wind Only (4 sheets)
            </button>
            <button
              type="button"
              className={modeBtn}
              onClick={() => setMapOnly(false)}
              style={{
                background: !mapOnly ? "#ffffff" : "#171717",
                color: !mapOnly ? "#171717" : "#d4d4d4"
              }}
            >
              Full Board w/ Tracks (6 sheets)
            </button>
          </div>
          <span>
            Print → Letter Landscape · Margins: None · Scale: 100% · exact 50×50mm squares
          </span>
        </div>

        {panels.map((p) => {
          const marginX = (PAGE_W - p.w) / 2
          const marginY = (PAGE_H - p.h) / 2
          return (
            <div
              key={`${mapOnly ? "map" : "full"}-${p.id}`}
              className={`sheet ${sheetStyle}`}
              style={{ width: `${PAGE_W}mm`, height: `${PAGE_H}mm` }}
            >
              <div className={labelText} style={{ top: `${Math.max(2, marginY - 5.2)}mm` }}>
                {p.title}
              </div>

              {/* Clipped viewport showing just this panel at exact 1:1 mm */}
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
                  <BoardView mapOnly={mapOnly} />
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
