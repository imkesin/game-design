import { BOARD_COLS, BOARD_ROWS, type CottageSpot, VERTEX_COLS, VERTEX_ROWS } from "~/games/mutual/domain/board"
import { css } from "~/generated/styled-system/css"

/**
 * Cottage Location poker card (63×88mm trim, scaled via `--u`).
 * Matches one of the 40 vertically-numbered interior intersections (#1–#40) on the 9×6 board.
 *
 * Pure print-friendly grayscale using CSS Grid (`grid-template-areas`):
 *   - `top`:     Upright spot number on top-left + cottage name on top-right (visible when tucked up)
 *   - `minimap`: Clean lakeless 9×6 board mini-map with subtle Row 3|4 midline & 4 highlighted squares
 *   - `note`:    Concise setup / Cottage Row reminder
 *   - `bottom`:  Cottage name on bottom-left + upright spot number on bottom-right (visible when tucked down)
 */

const cardRoot = css({
  width: "trimW",
  height: "trimH",
  boxSizing: "border-box",
  background: "#ffffff",
  border: "0.3mm solid #737373",
  display: "grid",
  gridTemplateRows: "calc(12 * var(--u)) 1fr auto calc(12 * var(--u))",
  gridTemplateAreas: `"top" "minimap" "note" "bottom"`,
  padding: "calc(2.5 * var(--u)) calc(3.2 * var(--u))",
  gap: "calc(2 * var(--u))",
  fontFamily: "system-ui, -apple-system, sans-serif",
  color: "#171717"
})

const topBar = css({
  gridArea: "top",
  display: "grid",
  gridTemplateColumns: "auto 1fr",
  gridTemplateAreas: `"num name"`,
  alignItems: "center",
  gap: "calc(2 * var(--u))",
  borderBottom: "0.3mm solid #d4d4d4",
  paddingBottom: "calc(1.2 * var(--u))"
})

const bottomBar = css({
  gridArea: "bottom",
  display: "grid",
  gridTemplateColumns: "1fr auto",
  gridTemplateAreas: `"name num"`,
  alignItems: "center",
  gap: "calc(2 * var(--u))",
  borderTop: "0.3mm solid #d4d4d4",
  paddingTop: "calc(1.2 * var(--u))"
})

const spotNumText = css({
  gridArea: "num",
  fontSize: "calc(7.2 * var(--u))",
  fontWeight: 900,
  lineHeight: 1,
  fontVariantNumeric: "tabular-nums",
  color: "#171717"
})

const cornerNameStack = css({
  gridArea: "name",
  display: "grid",
  gap: "calc(0.3 * var(--u))",
  lineHeight: 1.1
})

const cottageTitle = css({
  fontSize: "calc(3.1 * var(--u))",
  fontWeight: 800,
  color: "#262626"
})

const critterSub = css({
  fontSize: "calc(2.1 * var(--u))",
  fontWeight: 600,
  color: "#737373"
})

const miniMapArea = css({
  gridArea: "minimap",
  display: "grid",
  placeItems: "center"
})

// 9×6 mini-map at 5.2mm/cell = 46.8 × 31.2mm
const miniMapFrame = css({
  position: "relative",
  width: "calc(46.8 * var(--u))",
  height: "calc(31.2 * var(--u))",
  display: "grid",
  gridTemplateColumns: `repeat(${BOARD_COLS}, 1fr)`,
  gridTemplateRows: `repeat(${BOARD_ROWS}, 1fr)`,
  border: "0.45mm solid #404040",
  borderRadius: "calc(1 * var(--u))",
  overflow: "visible",
  background: "#f8f8f7"
})

const miniCell = css({
  borderRight: "0.2mm solid #c4c4c4",
  borderBottom: "0.2mm solid #c4c4c4",
  boxSizing: "border-box"
})

const noteArea = css({
  gridArea: "note",
  display: "grid",
  placeItems: "center",
  textAlign: "center",
  fontSize: "calc(2.05 * var(--u))",
  lineHeight: 1.3,
  color: "#525252"
})

export function LocationCard({ spot }: { spot: CottageSpot }) {
  const leftPct = ((spot.vCol + 1) / BOARD_COLS) * 100
  const topPct = ((spot.vRow + 1) / BOARD_ROWS) * 100

  return (
    <div className={cardRoot}>
      {/* Top strip: upright number top-left + cottage name top-right */}
      <div className={topBar}>
        <span className={spotNumText}>{spot.id}</span>
        <div className={cornerNameStack} style={{ textAlign: "right" }}>
          <span className={cottageTitle}>{spot.cottageName}</span>
          <span className={critterSub}>{spot.critter}</span>
        </div>
      </div>

      {/* Lakeless 9×6 grayscale mini-map */}
      <div className={miniMapArea}>
        <div className={miniMapFrame}>
          {Array.from({ length: BOARD_ROWS * BOARD_COLS }, (_, idx) => {
            const r = Math.floor(idx / BOARD_COLS)
            const c = idx % BOARD_COLS
            const adjacentToSpot = (r === spot.vRow || r === spot.vRow + 1) && (c === spot.vCol || c === spot.vCol + 1)
            return (
              <div
                key={idx}
                className={miniCell}
                style={{
                  background: adjacentToSpot ? "#dedede" : "#f8f8f7",
                  borderRightWidth: c === BOARD_COLS - 1 ? 0 : undefined,
                  borderBottomWidth: r === BOARD_ROWS - 1 ? 0 : r === 2 ? "0.55mm" : undefined
                }}
              />
            )
          })}

          {/* Subtle dots for all other interior intersections */}
          {Array.from({ length: VERTEX_ROWS * VERTEX_COLS }, (_, vi) => {
            const vc = Math.floor(vi / VERTEX_ROWS)
            const vr = vi % VERTEX_ROWS
            if (vr === spot.vRow && vc === spot.vCol) return null
            return (
              <div
                key={`v-${vi}`}
                style={{
                  position: "absolute",
                  left: `${((vc + 1) / BOARD_COLS) * 100}%`,
                  top: `${((vr + 1) / BOARD_ROWS) * 100}%`,
                  width: "calc(1.1 * var(--u))",
                  height: "calc(1.1 * var(--u))",
                  borderRadius: "999px",
                  background: "#b5b5b5",
                  transform: "translate(-50%, -50%)",
                  pointerEvents: "none"
                }}
              />
            )
          })}

          {/* High-contrast monochrome target marker */}
          <div
            style={{
              position: "absolute",
              left: `${leftPct}%`,
              top: `${topPct}%`,
              width: "calc(5.6 * var(--u))",
              height: "calc(5.6 * var(--u))",
              borderRadius: "999px",
              background: "#171717",
              border: "0.45mm solid #ffffff",
              boxShadow: "0 0 0 0.35mm #171717",
              color: "#ffffff",
              fontSize: "calc(2.3 * var(--u))",
              fontWeight: 900,
              display: "grid",
              placeItems: "center",
              transform: "translate(-50%, -50%)",
              pointerEvents: "none"
            }}
          >
            {spot.id}
          </div>
        </div>
      </div>

      <div className={noteArea}>
        <span>
          <strong>Setup:</strong> +1 tree in each shaded square
        </span>
      </div>

      {/* Bottom strip: cottage name bottom-left + upright number bottom-right (same orientation!) */}
      <div className={bottomBar}>
        <div className={cornerNameStack} style={{ textAlign: "left" }}>
          <span className={cottageTitle}>{spot.cottageName}</span>
          <span className={critterSub}>{spot.critter}</span>
        </div>
        <span className={spotNumText}>{spot.id}</span>
      </div>
    </div>
  )
}
