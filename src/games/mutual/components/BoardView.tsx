import { ArrowRight, Droplets, Flame, Shield, Trees, Wind } from "lucide-react"
import {
  BOARD_COLS,
  BOARD_H_MM,
  BOARD_ROWS,
  BOARD_W_MM,
  CELL_MM,
  COTTAGE_SPOTS,
  DAMAGE_CURVE,
  FIRE_RISK_START_INDEX,
  FIRE_RISK_TRACK,
  isLake,
  REINSURANCE_TRACK,
  ROUND_TRACK
} from "~/games/mutual/domain/board"
import { css } from "~/generated/styled-system/css"

/**
 * Full Mutual main board rendered at exact physical dimensions (440mm × 330mm via `--u`).
 *
 * Geometry guarantees clean 2×2 US Letter Landscape tiling with seams strictly on grid edges:
 *   Columns (440mm):  6mm pad | 14mm rowLabels | 360mm (9 × 40mm forest) | 6mm gap | 48mm rightRail | 6mm pad
 *                     └── West half = 6 + 14 + 200 (Cols 1-5) = 220mm ──┘└── East half = 160 + 6 + 48 + 6 = 220mm ──┘
 *   Rows (330mm):     8mm pad | 22mm topTrack | 240mm (6 × 40mm forest) | 8mm gap | 44mm bottomTracks | 8mm pad
 *                     └── North half = 8 + 22 + 120 (Rows 1-3) = 150mm ─┘└── South half = 120 + 8 + 44 + 8 = 180mm ─┘
 *
 * Every forest square is an exact 40mm × 40mm (`calc(40 * var(--u))`), with 2 subtle tree-cube
 * landing spots centered inside so 1-tree vs 2-tree hotspots read instantly across the table.
 * All 40 interior intersections sit cleanly on the 8×5 grid corners as paired Bus-style
 * [Cottage Spot + Price Chip Spot] clearings numbered #1–#40.
 */

const boardRoot = css({
  position: "relative",
  boxSizing: "border-box",
  background: "#f7f5ee",
  border: "0.5mm solid #44403c",
  display: "grid",
  gridTemplateColumns: "calc(14 * var(--u)) calc(360 * var(--u)) calc(6 * var(--u)) calc(48 * var(--u))",
  gridTemplateRows: "calc(22 * var(--u)) calc(240 * var(--u)) calc(8 * var(--u)) calc(44 * var(--u))",
  gridTemplateAreas: `"corner weather . rail" "rows forest . rail" ". . . rail" "bottom bottom . rail"`,
  padding: "calc(8 * var(--u)) calc(6 * var(--u))",
  fontFamily: "system-ui, -apple-system, sans-serif",
  color: "#1c1917"
})

const cornerArea = css({
  gridArea: "corner",
  display: "grid",
  placeItems: "center",
  color: "#57534e"
})

const weatherTrackArea = css({
  gridArea: "weather",
  display: "grid",
  gridTemplateColumns: "repeat(9, calc(40 * var(--u)))",
  alignItems: "stretch",
  border: "0.35mm solid #78716c",
  borderRadius: "calc(2 * var(--u))",
  background: "#eef2f6",
  overflow: "hidden"
})

const weatherColCell = css({
  display: "grid",
  gridTemplateColumns: "1fr auto",
  alignItems: "center",
  padding: "0 calc(2.5 * var(--u))",
  borderRight: "0.25mm dashed #94a3b8",
  fontSize: "calc(3.2 * var(--u))",
  fontWeight: 800,
  color: "#334155"
})

const rowGuideArea = css({
  gridArea: "rows",
  display: "grid",
  gridTemplateRows: "repeat(6, calc(40 * var(--u)))",
  alignItems: "center",
  justifyItems: "center"
})

const rowLabelBadge = css({
  width: "calc(8.5 * var(--u))",
  height: "calc(8.5 * var(--u))",
  borderRadius: "999px",
  border: "0.3mm solid #a8a29e",
  background: "#ffffff",
  display: "grid",
  placeItems: "center",
  fontSize: "calc(3.8 * var(--u))",
  fontWeight: 800,
  color: "#44403c"
})

const forestArea = css({
  gridArea: "forest",
  position: "relative",
  width: "calc(360 * var(--u))",
  height: "calc(240 * var(--u))",
  display: "grid",
  gridTemplateColumns: "repeat(9, calc(40 * var(--u)))",
  gridTemplateRows: "repeat(6, calc(40 * var(--u)))",
  border: "0.5mm solid #44403c",
  background: "#eef5e8"
})

const forestCell = css({
  position: "relative",
  boxSizing: "border-box",
  borderRight: "0.25mm solid #a3b18a",
  borderBottom: "0.25mm solid #a3b18a",
  display: "grid",
  placeItems: "center"
})

const cubeSlotPair = css({
  display: "grid",
  gridTemplateColumns: "calc(10.5 * var(--u)) calc(10.5 * var(--u))",
  gap: "calc(2.5 * var(--u))",
  alignItems: "center",
  justifyItems: "center"
})

const cubeSlot = css({
  width: "calc(10.5 * var(--u))",
  height: "calc(10.5 * var(--u))",
  borderRadius: "calc(1.4 * var(--u))",
  border: "0.25mm dashed #84a98c",
  background: "rgba(255,255,255,0.45)",
  display: "grid",
  placeItems: "center",
  color: "#84a98c"
})

const lakeCard = css({
  width: "calc(32 * var(--u))",
  height: "calc(32 * var(--u))",
  borderRadius: "calc(6 * var(--u))",
  background: "#bae6fd",
  border: "0.45mm solid #0284c7",
  display: "grid",
  gridTemplateRows: "auto auto",
  placeItems: "center",
  alignContent: "center",
  gap: "calc(1.2 * var(--u))",
  color: "#0369a1",
  textAlign: "center"
})

const lakeNameText = css({
  fontSize: "calc(2.6 * var(--u))",
  fontWeight: 800,
  lineHeight: 1.05
})

// Bus-style paired clearing sitting cleanly centered on each 8×5 interior intersection:
// left circle = Cottage house (10mm), right circle = Price chip / Reinsurance shield (9mm),
// tiny subtle ID pill below so it stays readable even when houses sit on top!
const vertexPair = css({
  position: "absolute",
  transform: "translate(-50%, -50%)",
  display: "grid",
  gridTemplateColumns: "calc(9.5 * var(--u)) calc(8.5 * var(--u))",
  gridTemplateRows: "auto",
  alignItems: "center",
  gap: "calc(0.8 * var(--u))",
  padding: "calc(1 * var(--u)) calc(1.4 * var(--u))",
  borderRadius: "calc(6 * var(--u))",
  background: "rgba(255, 253, 245, 0.94)",
  border: "0.35mm solid #78716c",
  boxShadow: "0 0 0 0.35mm rgba(247, 245, 238, 0.9)",
  zIndex: 2
})

const houseSlot = css({
  width: "calc(9.5 * var(--u))",
  height: "calc(9.5 * var(--u))",
  borderRadius: "999px",
  border: "0.3mm solid #78716c",
  background: "#ffffff",
  display: "grid",
  placeItems: "center",
  fontSize: "calc(2.8 * var(--u))",
  fontWeight: 900,
  color: "#44403c",
  fontVariantNumeric: "tabular-nums"
})

const chipSlot = css({
  width: "calc(8.5 * var(--u))",
  height: "calc(8.5 * var(--u))",
  borderRadius: "999px",
  border: "0.28mm dashed #a8a29e",
  background: "#fafaf9",
  display: "grid",
  placeItems: "center",
  fontSize: "calc(2.3 * var(--u))",
  fontWeight: 700,
  color: "#a8a29e"
})

const bottomTracksArea = css({
  gridArea: "bottom",
  display: "grid",
  gridTemplateColumns: "1.18fr 1fr",
  gridTemplateAreas: `"risk reinsure"`,
  gap: "calc(6 * var(--u))",
  alignItems: "stretch"
})

const trackCard = css({
  background: "#ffffff",
  border: "0.35mm solid #78716c",
  borderRadius: "calc(2.5 * var(--u))",
  padding: "calc(2.5 * var(--u)) calc(3.5 * var(--u))",
  display: "grid",
  gridTemplateRows: "auto 1fr auto",
  gap: "calc(1.5 * var(--u))"
})

const trackHeader = css({
  display: "grid",
  gridTemplateColumns: "auto 1fr auto",
  alignItems: "center",
  gap: "calc(1.5 * var(--u))",
  fontSize: "calc(3.1 * var(--u))",
  fontWeight: 900,
  textTransform: "uppercase",
  letterSpacing: "0.04em"
})

const trackNote = css({
  fontSize: "calc(2.1 * var(--u))",
  color: "#57534e",
  fontWeight: 600
})

const riskSlotsRow = css({
  display: "grid",
  gridTemplateColumns: "repeat(7, 1fr)",
  gap: "calc(2 * var(--u))",
  alignItems: "center"
})

const reinsSlotsRow = css({
  display: "grid",
  gridTemplateColumns: "repeat(6, 1fr)",
  gap: "calc(2 * var(--u))",
  alignItems: "center"
})

const trackCircle = css({
  height: "calc(19 * var(--u))",
  borderRadius: "calc(2 * var(--u))",
  border: "0.35mm solid",
  display: "grid",
  gridTemplateRows: "1fr auto",
  placeItems: "center",
  padding: "calc(1 * var(--u))"
})

const trackBigVal = css({
  fontSize: "calc(5.2 * var(--u))",
  fontWeight: 900,
  lineHeight: 1
})

const trackSmallTag = css({
  fontSize: "calc(1.75 * var(--u))",
  fontWeight: 700,
  textTransform: "uppercase"
})

const rightRailArea = css({
  gridArea: "rail",
  display: "grid",
  gridTemplateRows: "auto 1fr auto auto",
  gridTemplateAreas: `"brand" "rounds" "damage" "mitigate"`,
  gap: "calc(4 * var(--u))"
})

const brandBox = css({
  gridArea: "brand",
  background: "#1c1917",
  color: "#fafaf9",
  borderRadius: "calc(2.5 * var(--u))",
  padding: "calc(3 * var(--u))",
  display: "grid",
  placeItems: "center",
  textAlign: "center",
  gap: "calc(0.6 * var(--u))"
})

const railPanel = css({
  background: "#ffffff",
  border: "0.35mm solid #78716c",
  borderRadius: "calc(2.2 * var(--u))",
  padding: "calc(2.5 * var(--u))",
  display: "grid",
  alignContent: "start",
  gap: "calc(1.8 * var(--u))"
})

const railTitle = css({
  fontSize: "calc(2.8 * var(--u))",
  fontWeight: 900,
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  color: "#1c1917",
  borderBottom: "0.25mm solid #e7e5e4",
  paddingBottom: "calc(1 * var(--u))"
})

const roundGrid = css({
  display: "grid",
  gridTemplateColumns: "1fr",
  gridTemplateRows: "repeat(6, calc(11.4 * var(--u)))",
  gap: "calc(1.3 * var(--u))"
})

const roundBox = css({
  borderRadius: "calc(1.4 * var(--u))",
  border: "0.3mm solid #a8a29e",
  background: "#fafaf9",
  display: "grid",
  gridTemplateColumns: "calc(7 * var(--u)) 1fr auto",
  alignItems: "center",
  gap: "calc(1.2 * var(--u))",
  padding: "0 calc(1.8 * var(--u))",
  fontSize: "calc(2.3 * var(--u))",
  fontWeight: 700,
  color: "#44403c"
})

const damageRow = css({
  display: "grid",
  gridTemplateColumns: "auto 1fr auto",
  alignItems: "center",
  gap: "calc(1.5 * var(--u))",
  fontSize: "calc(2.5 * var(--u))",
  fontWeight: 700
})

export function BoardView() {
  return (
    <div
      className={boardRoot}
      style={{
        width: `calc(${BOARD_W_MM} * var(--u))`,
        height: `calc(${BOARD_H_MM} * var(--u))`
      }}
    >
      {/* Top-left wind compass icon */}
      <div className={cornerArea}>
        <Wind style={{ width: "calc(7 * var(--u))", height: "calc(7 * var(--u))" }} />
      </div>

      {/* Top Weather Track (Columns 1..9 West -> East) */}
      <div className={weatherTrackArea}>
        {Array.from({ length: BOARD_COLS }, (_, c) => (
          <div
            key={c}
            className={weatherColCell}
            style={{ borderRightWidth: c === BOARD_COLS - 1 ? 0 : undefined }}
          >
            <span>Col {c + 1}</span>
            <ArrowRight
              style={{
                width: "calc(4 * var(--u))",
                height: "calc(4 * var(--u))",
                color: c === BOARD_COLS - 1 ? "#b45309" : "#64748b"
              }}
            />
          </div>
        ))}
      </div>

      {/* Left Row Labels (1..6 Southward depth) */}
      <div className={rowGuideArea}>
        {Array.from({ length: BOARD_ROWS }, (_, r) => (
          <div key={r} className={rowLabelBadge}>
            {r + 1}
          </div>
        ))}
      </div>

      {/* Main 9×6 Forest Grid (exact 40mm × 40mm cells!) + 40 Interior Cottage Intersections */}
      <div className={forestArea}>
        {Array.from({ length: BOARD_ROWS * BOARD_COLS }, (_, idx) => {
          const r = Math.floor(idx / BOARD_COLS)
          const c = idx % BOARD_COLS
          const lake = isLake(r, c)
          return (
            <div
              key={idx}
              className={forestCell}
              style={{
                borderRightWidth: c === BOARD_COLS - 1 ? 0 : undefined,
                borderBottomWidth: r === BOARD_ROWS - 1 ? 0 : undefined,
                background: lake ? "#e0f2fe" : undefined
              }}
            >
              {lake ?
                (
                  <div className={lakeCard}>
                    <Droplets style={{ width: "calc(8 * var(--u))", height: "calc(8 * var(--u))" }} />
                    <span className={lakeNameText}>{lake.name}</span>
                  </div>
                ) :
                (
                  <div className={cubeSlotPair}>
                    <div className={cubeSlot}>
                      <Trees style={{ width: "calc(4.5 * var(--u))", height: "calc(4.5 * var(--u))", opacity: 0.45 }} />
                    </div>
                    <div className={cubeSlot}>
                      <Flame style={{ width: "calc(4.2 * var(--u))", height: "calc(4.2 * var(--u))", opacity: 0.4 }} />
                    </div>
                  </div>
                )}
            </div>
          )
        })}

        {/* 40 Bus-style Interior Intersections (8×5) */}
        {COTTAGE_SPOTS.map((spot) => (
          <div
            key={spot.id}
            className={vertexPair}
            style={{
              left: `calc(${(spot.vCol + 1) * CELL_MM} * var(--u))`,
              top: `calc(${(spot.vRow + 1) * CELL_MM} * var(--u))`,
              borderColor: spot.lakeside ? "#0284c7" : "#78716c"
            }}
          >
            <div
              className={houseSlot}
              style={{
                borderColor: spot.lakeside ? "#0284c7" : "#78716c",
                color: spot.lakeside ? "#0369a1" : "#44403c"
              }}
            >
              {spot.id}
            </div>
            <div className={chipSlot}>$</div>
          </div>
        ))}
      </div>

      {/* Bottom Tracks: Perceived Fire Risk + Reinsurance */}
      <div className={bottomTracksArea}>
        <div className={trackCard} style={{ gridArea: "risk" }}>
          <div className={trackHeader} style={{ color: "#b91c1c" }}>
            <Flame style={{ width: "calc(4.5 * var(--u))", height: "calc(4.5 * var(--u))" }} />
            <span>Perceived Fire Risk</span>
            <span style={{ fontSize: "calc(2 * var(--u))", color: "#57534e" }}>← Calm · +1/hit house →</span>
          </div>
          <div className={riskSlotsRow}>
            {FIRE_RISK_TRACK.map((val, idx) => {
              const isStart = idx === FIRE_RISK_START_INDEX
              const isPanic = val >= 4
              return (
                <div
                  key={idx}
                  className={trackCircle}
                  style={{
                    background: isStart ? "#fef3c7" : isPanic ? "#fef2f2" : "#fafaf9",
                    borderColor: isStart ? "#d97706" : isPanic ? "#dc2626" : "#a8a29e",
                    color: isPanic ? "#b91c1c" : "#1c1917"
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
          <span className={trackNote}>Chip = Track + Coins (max $7; &gt;$7 priced out). Floor: $2.</span>
        </div>

        <div className={trackCard} style={{ gridArea: "reinsure" }}>
          <div className={trackHeader} style={{ color: "#6d28d9" }}>
            <Shield style={{ width: "calc(4.5 * var(--u))", height: "calc(4.5 * var(--u))" }} />
            <span>Reinsurance Track</span>
            <span style={{ fontSize: "calc(2 * var(--u))", color: "#57534e" }}>Returns on fire</span>
          </div>
          <div className={reinsSlotsRow}>
            {REINSURANCE_TRACK.map((cost) => (
              <div
                key={cost}
                className={trackCircle}
                style={{
                  background: "#f5f3ff",
                  borderColor: "#7c3aed",
                  color: "#5b21b6"
                }}
              >
                <span className={trackBigVal}>${cost}</span>
                <span className={trackSmallTag}>Shield</span>
              </div>
            ))}
          </div>
          <span className={trackNote}>Covers chip → $1/rd &amp; $1 Book · $0 claim · No undercuts.</span>
        </div>
      </div>

      {/* Right Rail: Title + 6-Round Track + Damage Curve + Mitigate Costs */}
      <div className={rightRailArea}>
        <div className={brandBox}>
          <span style={{ fontSize: "calc(5.6 * var(--u))", fontWeight: 900, letterSpacing: "0.08em" }}>MUTUAL</span>
          <span style={{ fontSize: "calc(2.1 * var(--u))", opacity: 0.8 }}>Woodland Fire Insurance</span>
        </div>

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
                    background: isFinal ? "#fef2f2" : r.round >= 4 ? "#fffbeb" : "#fafaf9",
                    borderColor: isFinal ? "#dc2626" : r.round >= 4 ? "#d97706" : "#a8a29e",
                    color: isFinal ? "#b91c1c" : "#292524"
                  }}
                >
                  <span style={{ fontWeight: 900, fontSize: "calc(2.8 * var(--u))" }}>R{r.round}</span>
                  <span style={{ fontSize: "calc(2.2 * var(--u))" }}>{r.actions} Act</span>
                  <span style={{ fontSize: "calc(2.1 * var(--u))", color: "#57534e" }}>+{r.natureCards} Deck</span>
                </div>
              )
            })}
          </div>
          <span style={{ fontSize: "calc(1.8 * var(--u))", color: "#57534e", lineHeight: 1.25 }}>
            Draw R+1 · Wx = Tossed + Wilds + Deck − 1 unseen.
          </span>
        </div>

        <div className={railPanel} style={{ gridArea: "damage" }}>
          <span className={railTitle}>Fire Claims</span>
          {DAMAGE_CURVE.map((d) => (
            <div key={d.sides} className={damageRow}>
              <span style={{ color: "#b91c1c" }}>{d.sides} side{d.sides > 1 ? "s" : ""}</span>
              <span style={{ fontSize: "calc(2 * var(--u))", color: "#78716c" }}>{d.label}</span>
              <span style={{ fontWeight: 900 }}>${d.cost}</span>
            </div>
          ))}
          <span style={{ fontSize: "calc(1.85 * var(--u))", color: "#b91c1c", fontWeight: 700 }}>
            4 sides = Remove house!
          </span>
        </div>

        <div className={railPanel} style={{ gridArea: "mitigate" }}>
          <span className={railTitle}>Forest Costs</span>
          <span style={{ fontSize: "calc(2.2 * var(--u))", lineHeight: 1.3 }}>
            <strong>Thin 1 tree:</strong> $1 (1/action)
          </span>
          <span style={{ fontSize: "calc(2.2 * var(--u))", lineHeight: 1.3 }}>
            <strong>Firefighter:</strong> $3 + $2/on map
          </span>
          <span style={{ fontSize: "calc(2.0 * var(--u))", color: "#57534e", lineHeight: 1.25 }}>
            2 trees spark · spreads to all 1+ trees. Sun on 2 → slide East.
          </span>
        </div>
      </div>
    </div>
  )
}
