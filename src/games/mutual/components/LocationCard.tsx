import { Droplets, Home } from "lucide-react"
import { BOARD_COLS, BOARD_ROWS, type CottageSpot, isLake, VERTEX_COLS, VERTEX_ROWS } from "~/games/mutual/domain/board"
import { css } from "~/generated/styled-system/css"

/**
 * Cottage Location poker card (63×88mm trim, scaled via `--u`).
 * Matches one of the 40 numbered interior intersections (#1–#40) on the 9×6 board.
 *
 * Uses CSS Grid (`grid-template-areas`) for the card layout AND a nested CSS Grid
 * for the exact 9×6 board mini-map so players locate the neutral house in <1 second
 * even when numbers on the board are covered.
 */

const cardRoot = css({
  width: "trimW",
  height: "trimH",
  boxSizing: "border-box",
  background: "#fffdf8",
  border: "0.25mm solid #a8a29e",
  display: "grid",
  gridTemplateRows: "calc(12 * var(--u)) calc(14 * var(--u)) 1fr calc(12 * var(--u))",
  gridTemplateAreas: `"top" "name" "minimap" "footer"`,
  padding: "calc(3 * var(--u))",
  gap: "calc(2 * var(--u))",
  fontFamily: "system-ui, -apple-system, sans-serif",
  color: "#1c1917"
})

const topArea = css({
  gridArea: "top",
  display: "grid",
  gridTemplateColumns: "auto 1fr auto",
  gridTemplateAreas: `"id badge icon"`,
  alignItems: "center",
  gap: "calc(2 * var(--u))",
  borderBottom: "0.35mm solid #d6d3d1",
  paddingBottom: "calc(1.5 * var(--u))"
})

const spotBadge = css({
  gridArea: "id",
  fontSize: "calc(6.2 * var(--u))",
  fontWeight: 900,
  lineHeight: 1,
  fontVariantNumeric: "tabular-nums",
  color: "#1c1917"
})

const terrainPill = css({
  gridArea: "badge",
  justifySelf: "start",
  display: "grid",
  gridAutoFlow: "column",
  alignItems: "center",
  gap: "calc(0.8 * var(--u))",
  padding: "calc(0.8 * var(--u)) calc(1.8 * var(--u))",
  borderRadius: "calc(3 * var(--u))",
  fontSize: "calc(2.0 * var(--u))",
  fontWeight: 700
})

const nameArea = css({
  gridArea: "name",
  display: "grid",
  gridTemplateRows: "auto auto",
  alignContent: "center",
  textAlign: "center",
  gap: "calc(0.6 * var(--u))"
})

const cottageTitle = css({
  fontSize: "calc(4.0 * var(--u))",
  fontWeight: 800,
  lineHeight: 1.1,
  color: "#292524"
})

const critterSub = css({
  fontSize: "calc(2.4 * var(--u))",
  fontWeight: 600,
  color: "#78716c"
})

const miniMapArea = css({
  gridArea: "minimap",
  display: "grid",
  placeItems: "center"
})

// 9×6 mini-map at 5.2mm/cell = 46.8 × 31.2mm (fits comfortably inside 57mm safe width!)
const miniMapFrame = css({
  position: "relative",
  width: "calc(46.8 * var(--u))",
  height: "calc(31.2 * var(--u))",
  display: "grid",
  gridTemplateColumns: "repeat(9, 1fr)",
  gridTemplateRows: "repeat(6, 1fr)",
  border: "0.45mm solid #44403c",
  borderRadius: "calc(1 * var(--u))",
  overflow: "visible",
  background: "#f5f5f4"
})

const miniCell = css({
  borderRight: "0.2mm solid #d6d3d1",
  borderBottom: "0.2mm solid #d6d3d1",
  boxSizing: "border-box"
})

const footerArea = css({
  gridArea: "footer",
  display: "grid",
  gridTemplateRows: "auto auto",
  placeItems: "center",
  textAlign: "center",
  borderTop: "0.25mm dashed #d6d3d1",
  paddingTop: "calc(1.2 * var(--u))",
  fontSize: "calc(1.95 * var(--u))",
  lineHeight: 1.25,
  color: "#57534e"
})

export function LocationCard({ spot }: { spot: CottageSpot }) {
  const leftPct = ((spot.vCol + 1) / BOARD_COLS) * 100
  const topPct = ((spot.vRow + 1) / BOARD_ROWS) * 100

  return (
    <div className={cardRoot}>
      <div className={topArea}>
        <span className={spotBadge}>#{spot.id}</span>
        {spot.lakeside ?
          (
            <span
              className={terrainPill}
              style={{ background: "#e0f2fe", color: "#0369a1", border: "0.25mm solid #7dd3fc" }}
            >
              <Droplets style={{ width: "calc(2.5 * var(--u))", height: "calc(2.5 * var(--u))" }} />
              Lakeside · Max 3
            </span>
          ) :
          (
            <span
              className={terrainPill}
              style={{ background: "#f0fdf4", color: "#15803d", border: "0.25mm solid #86efac" }}
            >
              Woodland · 4 Sides
            </span>
          )}
        <Home
          style={{
            gridArea: "icon",
            width: "calc(5 * var(--u))",
            height: "calc(5 * var(--u))",
            color: "#78716c"
          }}
        />
      </div>

      <div className={nameArea}>
        <span className={cottageTitle}>{spot.cottageName}</span>
        <span className={critterSub}>
          {spot.critter}
          {spot.lakeName ? ` · ${spot.lakeName}` : ""}
        </span>
      </div>

      <div className={miniMapArea}>
        <div className={miniMapFrame}>
          {Array.from({ length: BOARD_ROWS * BOARD_COLS }, (_, idx) => {
            const r = Math.floor(idx / BOARD_COLS)
            const c = idx % BOARD_COLS
            const lake = isLake(r, c)
            const adjacentToSpot = (r === spot.vRow || r === spot.vRow + 1) && (c === spot.vCol || c === spot.vCol + 1)
            return (
              <div
                key={idx}
                className={miniCell}
                style={{
                  background: lake ? "#7dd3fc" : adjacentToSpot ? "#fef3c7" : "#fafaf9",
                  borderRightWidth: c === BOARD_COLS - 1 ? 0 : undefined,
                  borderBottomWidth: r === BOARD_ROWS - 1 ? 0 : undefined
                }}
              />
            )
          })}

          {/* Subtle dots for all 40 interior intersections */}
          {Array.from({ length: VERTEX_ROWS * VERTEX_COLS }, (_, vi) => {
            const vr = Math.floor(vi / VERTEX_COLS)
            const vc = vi % VERTEX_COLS
            const isTarget = vr === spot.vRow && vc === spot.vCol
            if (isTarget) return null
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
                  background: "#a8a29e",
                  transform: "translate(-50%, -50%)",
                  pointerEvents: "none"
                }}
              />
            )
          })}

          {/* Bold target marker */}
          <div
            style={{
              position: "absolute",
              left: `${leftPct}%`,
              top: `${topPct}%`,
              width: "calc(5.2 * var(--u))",
              height: "calc(5.2 * var(--u))",
              borderRadius: "999px",
              background: "#dc2626",
              border: "0.45mm solid #ffffff",
              boxShadow: "0 0 0 0.35mm #dc2626",
              color: "#ffffff",
              fontSize: "calc(2.1 * var(--u))",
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

      <div className={footerArea}>
        <span>
          <strong>Setup:</strong> +1 tree on all 4 yellow squares
        </span>
        <span>
          <strong>Row:</strong> Place neutral house · +$1 coin if skipped
        </span>
      </div>
    </div>
  )
}
