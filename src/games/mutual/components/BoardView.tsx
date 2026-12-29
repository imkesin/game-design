import { useId } from "react"
import {
  BOARD_COLS,
  BOARD_FOREST_H_MM,
  BOARD_FOREST_W_MM,
  BOARD_H_MM,
  BOARD_ROWS,
  BOARD_W_MM,
  BOARD_WEATHER_H_MM,
  CELL_MM,
  COTTAGE_SPOTS,
  DAMAGE_CURVE,
  FIRE_RISK_START_INDEX,
  FIRE_RISK_TRACK,
  MAP_ONLY_H_MM,
  MAP_ONLY_W_MM,
  REINSURANCE_TRACK,
  ROUND_TRACK
} from "~/games/mutual/domain/board"
import { css } from "~/generated/styled-system/css"

/**
 * Surety main board rendered at exact physical dimensions (`--u` mm), built in crisp B&W-print
 * styling with pure white grounds, seeded organic pine clusters, and flowing wind trails.
 *
 * Supports two modes:
 *   - Full board (`mapOnly = false`, 521×395mm): Wind Track + 9×6 Forest Grid + Bottom Tracks + Right Rail
 *   - Map + Wind only (`mapOnly = true`, 462×341mm): Wind Track + 9×6 Forest Grid (tiles cleanly onto 2×2 = 4 sheets!)
 */

const boardRootFull = css({
  position: "relative",
  boxSizing: "border-box",
  background: "#ffffff",
  boxShadow: "inset 0 0 0 0.55mm #525252",
  display: "grid",
  gridTemplateColumns: "calc(450 * var(--u)) calc(7 * var(--u)) calc(52 * var(--u))",
  gridTemplateRows:
    "calc(22 * var(--u)) calc(5 * var(--u)) calc(300 * var(--u)) calc(8 * var(--u)) calc(46 * var(--u))",
  gridTemplateAreas: `"weather . brand" ". . ." "forest . rail" ". . rail" "bottom . rail"`,
  padding: "calc(7 * var(--u)) calc(6 * var(--u))",
  fontFamily: "system-ui, -apple-system, sans-serif",
  color: "#171717"
})

const boardRootMapOnly = css({
  position: "relative",
  boxSizing: "border-box",
  background: "#ffffff",
  boxShadow: "inset 0 0 0 0.55mm #525252",
  display: "grid",
  gridTemplateColumns: "calc(450 * var(--u))",
  gridTemplateRows: "calc(22 * var(--u)) calc(5 * var(--u)) calc(300 * var(--u))",
  gridTemplateAreas: `"weather" "." "forest"`,
  padding: "calc(7 * var(--u)) calc(6 * var(--u))",
  fontFamily: "system-ui, -apple-system, sans-serif",
  color: "#171717"
})

const weatherTrackArea = css({
  gridArea: "weather",
  position: "relative",
  width: "calc(450 * var(--u))",
  height: "calc(22 * var(--u))",
  outline: "0.5mm solid #525252",
  borderRadius: "calc(2.2 * var(--u))",
  background: "#ffffff",
  overflow: "hidden",
  boxSizing: "border-box"
})

const forestArea = css({
  gridArea: "forest",
  position: "relative",
  width: "calc(450 * var(--u))",
  height: "calc(300 * var(--u))",
  display: "grid",
  gridTemplateColumns: "repeat(9, calc(50 * var(--u)))",
  gridTemplateRows: "repeat(6, calc(50 * var(--u)))",
  outline: "0.6mm solid #404040",
  background: "#ffffff",
  boxSizing: "border-box"
})

const forestPinesLayer = css({
  position: "absolute",
  left: 0,
  top: 0,
  width: "calc(450 * var(--u))",
  height: "calc(300 * var(--u))",
  pointerEvents: "none",
  zIndex: 0
})

const forestCell = css({
  position: "relative",
  boxSizing: "border-box",
  borderRight: "0.34mm solid #b8b8b8",
  borderBottom: "0.34mm solid #b8b8b8",
  zIndex: 1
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
  border: "0.45mm solid #525252",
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
  border: "0.42mm solid",
  display: "grid",
  gridTemplateRows: "1fr auto",
  placeItems: "center",
  padding: "calc(1 * var(--u))"
})

const trackBigVal = css({
  fontSize: "calc(5.9 * var(--u))",
  fontWeight: 900,
  lineHeight: 1,
  color: "#171717",
  padding: "calc(0.4 * var(--u)) calc(1.4 * var(--u))",
  borderRadius: "calc(1 * var(--u))"
})

const trackSmallTag = css({
  fontSize: "calc(2.05 * var(--u))",
  fontWeight: 800,
  textTransform: "uppercase",
  color: "#262626",
  padding: "0 calc(1 * var(--u))",
  borderRadius: "calc(0.7 * var(--u))"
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
  border: "0.45mm solid #525252",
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
  borderBottom: "0.35mm solid #b8b8b8",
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
  border: "0.4mm solid #8a8a8a",
  background: "#ffffff",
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

// Crisp 1-bit diagonal hatch CSS background for panic / R6 slots (zero solid gray fills!)
const SLOT_HATCH_BG = "repeating-linear-gradient(-45deg, #ffffff 0, #ffffff 2.4mm, #b8b8b8 2.4mm, #b8b8b8 2.75mm)"

// Deterministic Mulberry32 PRNG for organic, reproducible pine scatter
function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface PineMark {
  x: number
  y: number
  s: number
}

function generateOrganicPines(seed: number): PineMark[] {
  const rng = mulberry32(seed)
  const pines: PineMark[] = []

  const isClear = (px: number, py: number, minSpacing: number) => {
    if (px < 5.5 || px > BOARD_FOREST_W_MM - 5.5 || py < 5.5 || py > BOARD_FOREST_H_MM - 5.5) return false
    const mx = px % CELL_MM
    const my = py % CELL_MM
    if (mx < 4.2 || mx > CELL_MM - 4.2 || my < 4.2 || my > CELL_MM - 4.2) return false
    for (let vc = 1; vc < BOARD_COLS; vc++) {
      for (let vr = 1; vr < BOARD_ROWS; vr++) {
        const dx = px - vc * CELL_MM
        const dy = py - vr * CELL_MM
        if (dx * dx + dy * dy < 11.2 * 11.2) return false
      }
    }
    for (const p of pines) {
      const dx = px - p.x
      const dy = py - p.y
      if (dx * dx + dy * dy < minSpacing * minSpacing) return false
    }
    return true
  }

  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const clustersInCell = rng() < 0.25 ? 1 : rng() < 0.8 ? 2 : 3
      for (let k = 0; k < clustersInCell; k++) {
        for (let tries = 0; tries < 14; tries++) {
          const ax = c * CELL_MM + 5 + rng() * (CELL_MM - 10)
          const ay = r * CELL_MM + 5 + rng() * (CELL_MM - 10)
          if (!isClear(ax, ay, 8.5)) continue
          pines.push({ x: ax, y: ay, s: 0.62 + rng() * 0.34 })
          if (rng() < 0.55) {
            const ang = rng() * Math.PI * 2
            const dist = 4.2 + rng() * 3.2
            const bx = ax + Math.cos(ang) * dist
            const by = ay + Math.sin(ang) * dist
            if (isClear(bx, by, 3.8)) {
              pines.push({ x: bx, y: by, s: 0.48 + rng() * 0.26 })
            }
          }
          break
        }
      }
    }
  }
  return pines
}

const ORGANIC_PINES: readonly PineMark[] = generateOrganicPines(4207)

// Mixed-amplitude light wind currents (calm central breeze + medium & wide edge-crossing gusts)
const WIND_TRAILS: readonly { d: string; dash: string; stroke: string; w: number }[] = [
  {
    d: "M -8 12 C 45 7, 95 16, 155 11 C 215 6, 275 16, 335 10 C 388 5, 425 14, 462 11",
    dash: "6 3",
    stroke: "#cdcdcd",
    w: 0.34
  },
  {
    d: "M -8 4 C 48 -8, 96 22, 160 15 C 216 9, 258 -10, 318 14 C 365 30, 412 -4, 462 8",
    dash: "4.2 2.4",
    stroke: "#d4d4d4",
    w: 0.32
  },
  {
    d: "M -10 18 C 30 44, 68 -20, 128 9 C 178 38, 218 42, 268 -16 C 316 -24, 362 44, 414 7 C 438 -10, 452 -5, 464 5",
    dash: "5.2 2.8",
    stroke: "#c4c4c4",
    w: 0.36
  },
  {
    d: "M -6 32 C 42 2, 82 38, 138 18 C 184 -12, 226 -18, 268 34 C 312 44, 358 -14, 408 32 C 432 40, 448 8, 464 -6",
    dash: "2.8 2.6",
    stroke: "#d9d9d9",
    w: 0.28
  }
]

function pinePath(cx: number, cy: number, s: number): string {
  const f = (n: number) => n.toFixed(1)
  return `M ${f(cx)} ${f(cy - 3.6 * s)} L ${f(cx + 2.0 * s)} ${f(cy - 0.6 * s)} M ${f(cx)} ${f(cy - 3.6 * s)} L ${
    f(cx - 2.0 * s)
  } ${f(cy - 0.6 * s)} M ${f(cx)} ${f(cy - 1.6 * s)} L ${f(cx + 2.6 * s)} ${f(cy + 1.8 * s)} M ${f(cx)} ${
    f(cy - 1.6 * s)
  } L ${f(cx - 2.6 * s)} ${f(cy + 1.8 * s)} M ${f(cx)} ${f(cy - 3.4 * s)} L ${f(cx)} ${f(cy + 3.0 * s)}`
}

export function BoardView({ mapOnly = false }: { mapOnly?: boolean }) {
  const windClipId = useId()
  const trackMidY = BOARD_WEATHER_H_MM / 2
  const totalW = mapOnly ? MAP_ONLY_W_MM : BOARD_W_MM
  const totalH = mapOnly ? MAP_ONLY_H_MM : BOARD_H_MM

  return (
    <div
      className={mapOnly ? boardRootMapOnly : boardRootFull}
      style={{
        width: `calc(${totalW} * var(--u))`,
        height: `calc(${totalH} * var(--u))`
      }}
    >
      {/* Top Wind Track: pure white ground, light mixed-amplitude wind trails, Box 1 wind icon, borderless circled arrows */}
      <div className={weatherTrackArea}>
        <svg
          viewBox={`0 0 ${BOARD_FOREST_W_MM} ${BOARD_WEATHER_H_MM}`}
          style={{
            width: `calc(${BOARD_FOREST_W_MM} * var(--u))`,
            height: `calc(${BOARD_WEATHER_H_MM} * var(--u))`,
            display: "block"
          }}
        >
          <defs>
            <clipPath id={windClipId}>
              <rect x={0} y={0} width={BOARD_FOREST_W_MM} height={BOARD_WEATHER_H_MM} rx={2.2} />
            </clipPath>
          </defs>

          {/* Subtle mixed-amplitude wind trails clipping cleanly off top & bottom edges */}
          <g clipPath={`url(#${windClipId})`}>
            {WIND_TRAILS.map((tr, i) => (
              <path
                key={i}
                d={tr.d}
                fill="none"
                stroke={tr.stroke}
                strokeWidth={tr.w}
                strokeDasharray={tr.dash}
                strokeLinecap="round"
              />
            ))}
          </g>

          {/* Borderless white medallion + Wind icon centered inside Box 1 */}
          <circle cx={CELL_MM / 2} cy={trackMidY} r={8.2} fill="#ffffff" />
          <g transform={`translate(${CELL_MM / 2}, ${trackMidY})`}>
            <path
              d="M -5.8 -2.8 L 2.6 -2.8 C 4.2 -2.8, 4.2 -4.8, 2.6 -4.8 C 1.6 -4.8, 1.2 -4.2, 1.2 -3.6 M -5.8 0 L 4.8 0 C 6.4 0, 6.4 2.1, 4.8 2.1 C 3.8 2.1, 3.4 1.5, 3.4 1.0 M -5.8 2.8 L 1.0 2.8 C 2.3 2.8, 2.3 4.5, 1.0 4.5"
              fill="none"
              stroke="#404040"
              strokeWidth={0.9}
              strokeLinecap="round"
            />
          </g>

          {/* Crisp dashed column dividers + eastward arrows inscribed in borderless white circles */}
          {Array.from({ length: BOARD_COLS - 1 }, (_, i) => {
            const divX = (i + 1) * CELL_MM
            return (
              <g key={i}>
                <line
                  x1={divX}
                  y1={0.5}
                  x2={divX}
                  y2={BOARD_WEATHER_H_MM - 0.5}
                  stroke="#666666"
                  strokeWidth={0.55}
                  strokeDasharray="1.8 1.2"
                />
                <circle cx={divX} cy={trackMidY} r={5.0} fill="#ffffff" />
                <path
                  d={`M ${divX - 3.0} ${trackMidY} L ${divX + 2.6} ${trackMidY} M ${divX + 0.3} ${trackMidY - 2.2} L ${
                    divX + 2.8
                  } ${trackMidY} L ${divX + 0.3} ${trackMidY + 2.2}`}
                  fill="none"
                  stroke="#404040"
                  strokeWidth={0.78}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            )
          })}
        </svg>
      </div>

      {/* Main 9×6 Forest Grid: pure white ground, organic seeded pine clusters, subtle Row 3|4 midline */}
      <div className={forestArea}>
        {/* Organic seeded pine layer */}
        <svg
          viewBox={`0 0 ${BOARD_FOREST_W_MM} ${BOARD_FOREST_H_MM}`}
          className={forestPinesLayer}
        >
          {ORGANIC_PINES.map((p, idx) => (
            <path
              key={idx}
              d={pinePath(p.x, p.y, p.s)}
              fill="none"
              stroke="#8a8a8a"
              strokeWidth={0.34}
              strokeLinecap="round"
            />
          ))}
        </svg>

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
              {/* 11×13mm house path (5.2mm roof + 7.8mm base), 1.5mm light-gray outline, opaque white center */}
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

      {/* Optional Full-Board Side Tracks & Right Rail */}
      {!mapOnly && (
        <>
          <div className={brandBox}>
            <span style={{ fontSize: "calc(6.4 * var(--u))", fontWeight: 900, letterSpacing: "0.1em", lineHeight: 1 }}>
              SURETY
            </span>
            <span style={{ fontSize: "calc(2.35 * var(--u))", color: "#d4d4d4", fontWeight: 600 }}>
              Woodland Fire Insurance
            </span>
          </div>

          <div className={bottomTracksArea}>
            <div className={trackCard} style={{ gridArea: "risk" }}>
              <div className={trackHeader}>
                <span>Perceived Fire Risk</span>
                <span
                  style={{
                    fontSize: "calc(2.55 * var(--u))",
                    color: "#525252",
                    textTransform: "none",
                    fontWeight: 600
                  }}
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
                        background: isPanic ? SLOT_HATCH_BG : "#ffffff",
                        borderColor: isStart || isPanic ? "#262626" : "#8a8a8a",
                        borderWidth: isStart ? "0.9mm" : "0.42mm"
                      }}
                    >
                      <span
                        className={trackBigVal}
                        style={{ background: isPanic ? "#ffffff" : "transparent" }}
                      >
                        ${val}
                      </span>
                      <span
                        className={trackSmallTag}
                        style={{ background: isPanic && idx === 6 ? "#ffffff" : "transparent" }}
                      >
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
                  style={{
                    fontSize: "calc(2.55 * var(--u))",
                    color: "#525252",
                    textTransform: "none",
                    fontWeight: 600
                  }}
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
                      background: "#ffffff",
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
                        background: isFinal ? SLOT_HATCH_BG : "#ffffff",
                        borderColor: isFinal ? "#171717" : "#8a8a8a",
                        borderWidth: isFinal ? "0.7mm" : "0.4mm"
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 900,
                          fontSize: "calc(3.5 * var(--u))",
                          color: "#171717",
                          background: isFinal ? "#ffffff" : "transparent",
                          padding: isFinal ? "0 calc(0.8 * var(--u))" : undefined
                        }}
                      >
                        R{r.round}
                      </span>
                      <span style={{ background: isFinal ? "#ffffff" : "transparent" }}>{r.actions} Act</span>
                      <span
                        style={{
                          fontSize: "calc(2.55 * var(--u))",
                          color: "#525252",
                          background: isFinal ? "#ffffff" : "transparent",
                          padding: isFinal ? "0 calc(0.8 * var(--u))" : undefined
                        }}
                      >
                        +{r.natureCards} Deck
                      </span>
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
        </>
      )}
    </div>
  )
}
