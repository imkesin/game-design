import {
  BOARD_BOTTOM_GAP_MM,
  BOARD_BOTTOM_H_MM,
  BOARD_COLS,
  BOARD_FOREST_H_MM,
  BOARD_FOREST_W_MM,
  BOARD_H_MM,
  BOARD_PAD_X_MM,
  BOARD_PAD_Y_MM,
  BOARD_RAIL_GAP_MM,
  BOARD_RAIL_W_MM,
  BOARD_ROWS,
  BOARD_W_MM,
  BOARD_WEATHER_GAP_MM,
  BOARD_WEATHER_H_MM,
  CELL_MM,
  COTTAGE_SPOTS,
  DAMAGE_CURVE,
  FIRE_RISK_START_INDEX,
  FIRE_RISK_TRACK,
  REINSURANCE_TRACK,
  ROUND_TRACK
} from "~/games/mutual/domain/board"
import { css } from "~/generated/styled-system/css"

/**
 * Full Surety main board rendered at exact physical dimensions (521mm × 395mm via `--u`).
 * Built in pure print-friendly grayscale using CSS Grid + `grid-template-areas`:
 *   - `weather`: Top Wind Track (9 columns, wind icon in Box 1, eastward divider arrows, separated by 5mm white gap)
 *   - `forest`:  9×6 open 50×50mm grid (no fixed lakes, no square icons, gently thicker Row 3|4 midline)
 *                with 40 vertically-numbered (#1–#40) centered 11×13mm house outlines (1.5mm light-gray stroke)
 *   - `bottom`:  Perceived Fire Risk Track + Reinsurance Track (flush left & right with the forest grid)
 *   - `rail`:    SURETY title, 6-Round Track, Fire Claims, and Forest Costs
 */

const boardRoot = css({
  position: "relative",
  boxSizing: "border-box",
  background: "#ffffff",
  border: "0.55mm solid #525252",
  display: "grid",
  gridTemplateColumns:
    `calc(${BOARD_FOREST_W_MM} * var(--u)) calc(${BOARD_RAIL_GAP_MM} * var(--u)) calc(${BOARD_RAIL_W_MM} * var(--u))`,
  gridTemplateRows:
    `calc(${BOARD_WEATHER_H_MM} * var(--u)) calc(${BOARD_WEATHER_GAP_MM} * var(--u)) calc(${BOARD_FOREST_H_MM} * var(--u)) calc(${BOARD_BOTTOM_GAP_MM} * var(--u)) calc(${BOARD_BOTTOM_H_MM} * var(--u))`,
  gridTemplateAreas: `
    "weather . brand"
    ". . ."
    "forest . rail"
    ". . rail"
    "bottom . rail"
  `,
  padding: `calc(${BOARD_PAD_Y_MM} * var(--u)) calc(${BOARD_PAD_X_MM} * var(--u))`,
  fontFamily: "system-ui, -apple-system, sans-serif",
  color: "#171717"
})

const weatherTrackArea = css({
  gridArea: "weather",
  position: "relative",
  border: "0.45mm solid #737373",
  borderRadius: "calc(2.2 * var(--u))",
  background: "#f2f2f2",
  overflow: "hidden"
})

const forestArea = css({
  gridArea: "forest",
  position: "relative",
  width: `calc(${BOARD_FOREST_W_MM} * var(--u))`,
  height: `calc(${BOARD_FOREST_H_MM} * var(--u))`,
  display: "grid",
  gridTemplateColumns: `repeat(${BOARD_COLS}, calc(${CELL_MM} * var(--u)))`,
  gridTemplateRows: `repeat(${BOARD_ROWS}, calc(${CELL_MM} * var(--u)))`,
  border: "0.6mm solid #404040",
  background: "#f8f8f7",
  boxSizing: "border-box"
})

const forestCell = css({
  position: "relative",
  boxSizing: "border-box",
  borderRight: "0.32mm solid #c4c4c4",
  borderBottom: "0.32mm solid #c4c4c4"
})

const houseSpotOverlay = css({
  position: "absolute",
  transform: "translate(-50%, -50%)",
  pointerEvents: "none",
  zIndex: 2
})

const bottomTracksArea = css({
  gridArea: "bottom",
  display: "grid",
  gridTemplateColumns: "calc(240 * var(--u)) 1fr",
  gridTemplateAreas: `"risk reinsure"`,
  gap: "calc(7 * var(--u))",
  alignItems: "stretch"
})

const trackCard = css({
  background: "#ffffff",
  border: "0.42mm solid #737373",
  borderRadius: "calc(2.5 * var(--u))",
  padding: "calc(2.5 * var(--u)) calc(4 * var(--u))",
  display: "grid",
  gridTemplateRows: "auto 1fr auto",
  gap: "calc(1.5 * var(--u))"
})

const trackHeader = css({
  display: "grid",
  gridTemplateColumns: "1fr auto",
  alignItems: "center",
  gap: "calc(1.5 * var(--u))",
  fontSize: "calc(3.6 * var(--u))",
  fontWeight: 900,
  textTransform: "uppercase",
  letterSpacing: "0.04em",
  color: "#171717"
})

const trackNote = css({
  fontSize: "calc(2.5 * var(--u))",
  color: "#525252",
  fontWeight: 600
})

const riskSlotsRow = css({
  display: "grid",
  gridTemplateColumns: "repeat(7, 1fr)",
  gap: "calc(2.5 * var(--u))",
  alignItems: "center"
})

const reinsSlotsRow = css({
  display: "grid",
  gridTemplateColumns: "repeat(6, 1fr)",
  gap: "calc(2.5 * var(--u))",
  alignItems: "center"
})

const trackBox = css({
  height: "calc(21.5 * var(--u))",
  borderRadius: "calc(2 * var(--u))",
  border: "0.4mm solid",
  display: "grid",
  gridTemplateRows: "1fr auto",
  placeItems: "center",
  padding: "calc(1 * var(--u))"
})

const trackBigVal = css({
  fontSize: "calc(5.9 * var(--u))",
  fontWeight: 900,
  lineHeight: 1,
  color: "#171717"
})

const trackSmallTag = css({
  fontSize: "calc(2.05 * var(--u))",
  fontWeight: 800,
  textTransform: "uppercase",
  color: "#404040"
})

const brandBox = css({
  gridArea: "brand",
  background: "#171717",
  color: "#ffffff",
  borderRadius: "calc(2.2 * var(--u))",
  padding: "calc(2 * var(--u))",
  display: "grid",
  placeItems: "center",
  alignContent: "center",
  textAlign: "center",
  gap: "calc(0.4 * var(--u))"
})

const rightRailArea = css({
  gridArea: "rail",
  display: "grid",
  gridTemplateRows: "auto auto 1fr",
  gridTemplateAreas: `"rounds" "damage" "mitigate"`,
  gap: "calc(5 * var(--u))"
})

const railPanel = css({
  background: "#ffffff",
  border: "0.42mm solid #737373",
  borderRadius: "calc(2.2 * var(--u))",
  padding: "calc(3 * var(--u))",
  display: "grid",
  alignContent: "start",
  gap: "calc(2 * var(--u))"
})

const railTitle = css({
  fontSize: "calc(3.2 * var(--u))",
  fontWeight: 900,
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  color: "#171717",
  borderBottom: "0.32mm solid #d4d4d4",
  paddingBottom: "calc(1.2 * var(--u))"
})

const roundGrid = css({
  display: "grid",
  gridTemplateColumns: "1fr",
  gridTemplateRows: "repeat(6, calc(14.2 * var(--u)))",
  gap: "calc(2.2 * var(--u))"
})

const roundBox = css({
  borderRadius: "calc(1.6 * var(--u))",
  border: "0.36mm solid #a3a3a3",
  background: "#fafafa",
  display: "grid",
  gridTemplateColumns: "calc(8.5 * var(--u)) 1fr auto",
  alignItems: "center",
  gap: "calc(1.2 * var(--u))",
  padding: "0 calc(2.2 * var(--u))",
  fontSize: "calc(2.8 * var(--u))",
  fontWeight: 700,
  color: "#262626"
})

const damageRow = css({
  display: "grid",
  gridTemplateColumns: "auto 1fr auto",
  alignItems: "center",
  gap: "calc(1.5 * var(--u))",
  fontSize: "calc(2.85 * var(--u))",
  fontWeight: 700
})

const RISK_FILLS = ["#fafafa", "#fafafa", "#f5f5f5", "#e5e5e5", "#ededed", "#dedede", "#cfcfcf"] as const

export function BoardView() {
  const trackMidY = BOARD_WEATHER_H_MM / 2

  return (
    <div
      className={boardRoot}
      style={{
        width: `calc(${BOARD_W_MM} * var(--u))`,
        height: `calc(${BOARD_H_MM} * var(--u))`
      }}
    >
      {/* Top Wind Track (no Col labels; wind icon in Box 1; eastward arrows straddling column dividers) */}
      <div className={weatherTrackArea}>
        <svg
          viewBox={`0 0 ${BOARD_FOREST_W_MM} ${BOARD_WEATHER_H_MM}`}
          style={{ width: "100%", height: "100%", display: "block" }}
        >
          {/* Wind icon centered inside Box 1 (marks Wind Track & Col 1 start) */}
          <g transform={`translate(${CELL_MM / 2}, ${trackMidY})`}>
            <path
              d="M -6.2 -3.0 L 2.8 -3.0 C 4.5 -3.0, 4.5 -5.2, 2.8 -5.2 C 1.8 -5.2, 1.3 -4.5, 1.3 -3.9 M -6.2 0 L 5.2 0 C 6.9 0, 6.9 2.3, 5.2 2.3 C 4.2 2.3, 3.7 1.6, 3.7 1.0 M -6.2 3.0 L 1.0 3.0 C 2.4 3.0, 2.4 4.9, 1.0 4.9"
              fill="none"
              stroke="#737373"
              strokeWidth={1.0}
              strokeLinecap="round"
            />
          </g>

          {/* Dashed column dividers + straddling eastward arrows */}
          {Array.from({ length: BOARD_COLS - 1 }, (_, i) => {
            const divX = (i + 1) * CELL_MM
            return (
              <g key={i}>
                <line
                  x1={divX}
                  y1={0.5}
                  x2={divX}
                  y2={trackMidY - 4.4}
                  stroke="#b5b5b5"
                  strokeWidth={0.4}
                  strokeDasharray="1.6 1.2"
                />
                <line
                  x1={divX}
                  y1={trackMidY + 4.4}
                  x2={divX}
                  y2={BOARD_WEATHER_H_MM - 0.5}
                  stroke="#b5b5b5"
                  strokeWidth={0.4}
                  strokeDasharray="1.6 1.2"
                />
                <path
                  d={`M ${divX - 4.2} ${trackMidY} L ${divX + 3.2} ${trackMidY} M ${divX + 0.4} ${trackMidY - 2.6} L ${
                    divX + 3.4
                  } ${trackMidY} L ${divX + 0.4} ${trackMidY + 2.6}`}
                  fill="none"
                  stroke="#737373"
                  strokeWidth={0.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            )
          })}
        </svg>
      </div>

      {/* Brand Box aligned with Top Wind Track */}
      <div className={brandBox}>
        <span style={{ fontSize: "calc(6.4 * var(--u))", fontWeight: 900, letterSpacing: "0.1em", lineHeight: 1 }}>
          SURETY
        </span>
        <span style={{ fontSize: "calc(2.35 * var(--u))", color: "#d4d4d4", fontWeight: 600 }}>
          Woodland Fire Insurance
        </span>
      </div>

      {/* Main 9×6 Forest Grid (clean open 50×50mm squares; subtle thicker Row 3|4 light-gray midline) */}
      <div className={forestArea}>
        {Array.from({ length: BOARD_ROWS * BOARD_COLS }, (_, idx) => {
          const r = Math.floor(idx / BOARD_COLS)
          const c = idx % BOARD_COLS
          return (
            <div
              key={idx}
              className={forestCell}
              style={{
                borderRightWidth: c === BOARD_COLS - 1 ? 0 : undefined,
                borderBottomWidth: r === BOARD_ROWS - 1 ? 0 : r === 2 ? "0.95mm" : undefined
              }}
            />
          )
        })}

        {/* 40 Vertically-Numbered Centered House Outlines (#1–#40) */}
        {COTTAGE_SPOTS.map((spot) => {
          const isTwoDigit = spot.id >= 10
          return (
            <svg
              key={spot.id}
              viewBox="-7.5 -8.5 15 17"
              className={houseSpotOverlay}
              style={{
                left: `calc(${(spot.vCol + 1) * CELL_MM} * var(--u))`,
                top: `calc(${(spot.vRow + 1) * CELL_MM} * var(--u))`,
                width: "calc(15 * var(--u))",
                height: "calc(17 * var(--u))"
              }}
            >
              {/* 11×13mm house path (5.2mm roof + 7.8mm base), 1.5mm light-gray outline, white center */}
              <polygon
                points="0,-6.5 5.5,-1.3 5.5,6.5 -5.5,6.5 -5.5,-1.3"
                fill="#ffffff"
                stroke="#d6d6d6"
                strokeWidth={1.5}
                strokeLinejoin="round"
              />
              <text
                x={0}
                y={isTwoDigit ? 3.55 : 3.7}
                textAnchor="middle"
                fontFamily="system-ui, -apple-system, sans-serif"
                fontSize={isTwoDigit ? 6.1 : 6.9}
                fontWeight={900}
                letterSpacing={isTwoDigit ? -0.35 : 0}
                fill="#171717"
              >
                {spot.id}
              </text>
            </svg>
          )
        })}
      </div>

      {/* Bottom Tracks: Perceived Fire Risk + Reinsurance (Pure Grayscale Value Scale) */}
      <div className={bottomTracksArea}>
        <div className={trackCard} style={{ gridArea: "risk" }}>
          <div className={trackHeader}>
            <span>Perceived Fire Risk</span>
            <span
              style={{ fontSize: "calc(2.55 * var(--u))", color: "#525252", textTransform: "none", fontWeight: 600 }}
            >
              ← Calm · +1/hit house →
            </span>
          </div>
          <div className={riskSlotsRow}>
            {FIRE_RISK_TRACK.map((val, idx) => {
              const isStart = idx === FIRE_RISK_START_INDEX
              const isPanic = idx >= 4
              return (
                <div
                  key={idx}
                  className={trackBox}
                  style={{
                    background: RISK_FILLS[idx] ?? "#fafafa",
                    borderColor: isStart || isPanic ? "#262626" : "#a3a3a3",
                    borderWidth: isStart ? "0.8mm" : "0.4mm"
                  }}
                >
                  <span className={trackBigVal}>${val}</span>
                  <span className={trackSmallTag}>
                    {isStart ? "Start" : idx === 0 ? "Floor" : idx === 6 ? "Panic" : ""}
                  </span>
                </div>
              )
            })}
          </div>
          <span className={trackNote}>Rate = Track + Coins (max $7; &gt;$7 priced out). Floor: $2.</span>
        </div>

        <div className={trackCard} style={{ gridArea: "reinsure" }}>
          <div className={trackHeader}>
            <span>Reinsurance Track</span>
            <span
              style={{ fontSize: "calc(2.55 * var(--u))", color: "#525252", textTransform: "none", fontWeight: 600 }}
            >
              Returns on fire
            </span>
          </div>
          <div className={reinsSlotsRow}>
            {REINSURANCE_TRACK.map((cost) => (
              <div
                key={cost}
                className={trackBox}
                style={{
                  background: "#f2f2f2",
                  borderColor: "#737373"
                }}
              >
                <span className={trackBigVal}>${cost}</span>
                <span className={trackSmallTag}>Shield</span>
              </div>
            ))}
          </div>
          <span className={trackNote}>Covers rate → $1/rd &amp; $1 Book · $0 claim · No undercuts.</span>
        </div>
      </div>

      {/* Right Rail: 6-Round Track + Fire Claims + Forest Costs */}
      <div className={rightRailArea}>
        <div className={railPanel} style={{ gridArea: "rounds" }}>
          <span className={railTitle}>6-Round Track</span>
          <div className={roundGrid}>
            {ROUND_TRACK.map((r) => {
              const isFinal = r.round === 6
              return (
                <div
                  key={r.round}
                  className={roundBox}
                  style={{
                    background: isFinal ? "#dedede" : r.round >= 4 ? "#efefef" : "#fafafa",
                    borderColor: isFinal ? "#262626" : "#a3a3a3",
                    borderWidth: isFinal ? "0.65mm" : "0.36mm"
                  }}
                >
                  <span style={{ fontWeight: 900, fontSize: "calc(3.5 * var(--u))", color: "#171717" }}>
                    R{r.round}
                  </span>
                  <span>{r.actions} Act</span>
                  <span style={{ fontSize: "calc(2.55 * var(--u))", color: "#525252" }}>+{r.natureCards} Deck</span>
                </div>
              )
            })}
          </div>
          <span style={{ fontSize: "calc(2.25 * var(--u))", color: "#525252", lineHeight: 1.28 }}>
            Draw R+1 · Wx = Leftover + Wilds + Deck − 1 unseen.
          </span>
        </div>

        <div className={railPanel} style={{ gridArea: "damage" }}>
          <span className={railTitle}>Fire Claims</span>
          {DAMAGE_CURVE.map((d) => (
            <div key={d.sides} className={damageRow}>
              <span style={{ color: "#171717" }}>
                {d.sides} side{d.sides > 1 ? "s" : ""}
              </span>
              <span style={{ fontSize: "calc(2.4 * var(--u))", color: "#737373" }}>{d.label}</span>
              <span style={{ fontWeight: 900, color: "#171717" }}>${d.cost}</span>
            </div>
          ))}
          <span style={{ fontSize: "calc(2.45 * var(--u))", color: "#171717", fontWeight: 800 }}>
            4 sides = Remove house!
          </span>
        </div>

        <div className={railPanel} style={{ gridArea: "mitigate" }}>
          <span className={railTitle}>Forest Costs</span>
          <span style={{ fontSize: "calc(2.7 * var(--u))", lineHeight: 1.3 }}>
            <strong>Thin 1 tree:</strong> $1 (1/action)
          </span>
          <span style={{ fontSize: "calc(2.7 * var(--u))", lineHeight: 1.3 }}>
            <strong>Firefighter:</strong> $3 + $2/on map
          </span>
          <span style={{ fontSize: "calc(2.35 * var(--u))", color: "#525252", lineHeight: 1.3 }}>
            2 trees spark · spreads to all 1+ trees. Sun on 2 → slide East.
          </span>
        </div>
      </div>
    </div>
  )
}
