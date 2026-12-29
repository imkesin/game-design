import type { CompanyDef } from "~/games/mutual/domain/decks"
import { css } from "~/generated/styled-system/css"
import { SLEEVE_W_MM } from "~/shared/print/cardSize"

/**
 * Surety Player Mat (271.5mm × 100mm — prints 2 cleanly per US Letter Landscape sheet!).
 * Pure grayscale design with Smugglers-style trapezoid card-tucking slots on both edges:
 *   - Top edge:    3 centered slots (5, 6, 7) sized to exact 66mm sleeved poker cards
 *   - Bottom edge: 4 slots (1 [REINSURED], 2, 3, 4) sized to exact 66mm sleeved poker cards
 *   - Center band: Clean company title block + Brand Level (0–3) + Back-Office Efficiency (0–2)
 */

const TUCK_COL_MM = SLEEVE_W_MM // 66mm
const TUCK_GUTTER_MM = 2.5
const TUCK_H_MM = 10
const TUCK_INSET_MM = 4.5
const BADGE_R_MM = 6.2

export const MAT_W_MM = TUCK_COL_MM * 4 + TUCK_GUTTER_MM * 3 // 271.5mm
export const MAT_H_MM = 100

const TOP_SPAN_MM = TUCK_COL_MM * 3 + TUCK_GUTTER_MM * 2 // 203mm
const TOP_EDGE_PAD_MM = (MAT_W_MM - TOP_SPAN_MM) / 2 // 34.25mm

const matRoot = css({
  boxSizing: "border-box",
  background: "#ffffff",
  border: "0.55mm solid #525252",
  display: "grid",
  gridTemplateColumns: "1fr",
  gridTemplateRows: `calc(${TUCK_H_MM + BADGE_R_MM + 1.5} * var(--u)) 1fr calc(${
    TUCK_H_MM + BADGE_R_MM + 1.5
  } * var(--u))`,
  gridTemplateAreas: `"top" "center" "bottom"`,
  fontFamily: "system-ui, -apple-system, sans-serif",
  color: "#171717",
  overflow: "hidden"
})

const topTuckRow = css({
  gridArea: "top",
  display: "grid",
  gridTemplateColumns:
    `calc(${TOP_EDGE_PAD_MM} * var(--u)) repeat(3, calc(${TUCK_COL_MM} * var(--u))) calc(${TOP_EDGE_PAD_MM} * var(--u))`,
  gridTemplateAreas: `". s5 s6 s7 ."`,
  columnGap: `calc(${TUCK_GUTTER_MM} * var(--u))`,
  alignItems: "start"
})

const bottomTuckRow = css({
  gridArea: "bottom",
  display: "grid",
  gridTemplateColumns: `repeat(4, calc(${TUCK_COL_MM} * var(--u)))`,
  gridTemplateAreas: `"s1 s2 s3 s4"`,
  columnGap: `calc(${TUCK_GUTTER_MM} * var(--u))`,
  alignItems: "end"
})

const centerBand = css({
  gridArea: "center",
  display: "grid",
  gridTemplateColumns: "calc(58 * var(--u)) calc(110 * var(--u)) 1fr",
  gridTemplateAreas: `"identity brand backoffice"`,
  gap: "calc(5 * var(--u))",
  padding: "calc(2 * var(--u)) calc(6 * var(--u))",
  alignItems: "stretch"
})

const identityBox = css({
  gridArea: "identity",
  background: "#1f1f1f",
  borderRadius: "calc(2 * var(--u))",
  display: "grid",
  placeItems: "center",
  alignContent: "center",
  textAlign: "center",
  padding: "calc(3 * var(--u))",
  gap: "calc(1 * var(--u))"
})

const trackPanel = css({
  display: "grid",
  gridTemplateRows: "auto auto 1fr",
  gap: "calc(1.2 * var(--u))",
  padding: "calc(2.5 * var(--u)) calc(3.8 * var(--u))",
  borderRadius: "calc(2 * var(--u))",
  border: "0.4mm solid #b5b5b5",
  background: "#fafafa"
})

const panelTitle = css({
  fontSize: "calc(3.6 * var(--u))",
  fontWeight: 900,
  textTransform: "uppercase",
  letterSpacing: "0.04em",
  color: "#171717"
})

const panelSub = css({
  fontSize: "calc(2.7 * var(--u))",
  color: "#525252",
  lineHeight: 1.2
})

const trackRow4 = css({
  display: "grid",
  gridTemplateColumns: "repeat(4, 1fr)",
  gap: "calc(2.4 * var(--u))",
  alignItems: "stretch"
})

const trackRow3 = css({
  display: "grid",
  gridTemplateColumns: "repeat(3, 1fr)",
  gap: "calc(2.4 * var(--u))",
  alignItems: "stretch"
})

const trackStep = css({
  borderRadius: "calc(1.8 * var(--u))",
  border: "0.38mm solid #a3a3a3",
  background: "#ffffff",
  display: "grid",
  gridTemplateRows: "1fr auto",
  placeItems: "center",
  textAlign: "center",
  padding: "calc(2 * var(--u)) calc(1 * var(--u))"
})

const stepNum = css({
  fontSize: "calc(7.2 * var(--u))",
  fontWeight: 900,
  lineHeight: 1,
  color: "#171717"
})

const stepLabel = css({
  fontSize: "calc(2.6 * var(--u))",
  fontWeight: 700,
  color: "#525252",
  lineHeight: 1.1
})

function TuckSlot({
  area,
  edge,
  value,
  subLabel
}: {
  area: string
  edge: "top" | "bottom"
  value: string
  subLabel?: string | undefined
}) {
  const w = TUCK_COL_MM
  const h = TUCK_H_MM
  const inset = TUCK_INSET_MM
  const r = BADGE_R_MM
  const halo = r + 1.3
  const totalH = h + halo
  const cx = w / 2
  const isTop = edge === "top"
  const edgeY = isTop ? 0 : totalH
  const innerY = isTop ? h : totalH - h

  return (
    <svg
      viewBox={`0 0 ${w} ${totalH}`}
      overflow="visible"
      style={{
        gridArea: area,
        width: `calc(${w} * var(--u))`,
        height: `calc(${totalH} * var(--u))`,
        display: "block"
      }}
    >
      {/* Trapezoid flush on mat edge (open mouth along mat edge) */}
      <path
        d={`M 0 ${edgeY} L ${inset} ${innerY} L ${w - inset} ${innerY} L ${w} ${edgeY}`}
        fill={subLabel ? "#e5e5e5" : "#efefef"}
        stroke="#8a8a8a"
        strokeWidth={0.45}
        strokeLinejoin="round"
      />
      {subLabel && (
        <text
          x={inset + 2.5}
          y={isTop ? 6.4 : totalH - 3.6}
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize={2.6}
          fontWeight={900}
          letterSpacing={0.3}
          fill="#404040"
        >
          {subLabel}
        </text>
      )}
      {/* Circular rate well straddling the inner edge of the trapezoid */}
      <circle cx={cx} cy={innerY} r={halo} fill="#ffffff" />
      <circle
        cx={cx}
        cy={innerY}
        r={r}
        fill={subLabel ? "#262626" : "#ffffff"}
        stroke="#262626"
        strokeWidth={0.75}
      />
      <text
        x={cx}
        y={innerY + 2.4}
        textAnchor="middle"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontSize={7.0}
        fontWeight={900}
        fill={subLabel ? "#ffffff" : "#171717"}
      >
        {value}
      </text>
    </svg>
  )
}

export function PlayerMat({ company }: { company: CompanyDef }) {
  const nameParts = company.name.split(" ")
  const line1 = nameParts[0] ?? company.name
  const line2 = nameParts.slice(1).join(" ")

  return (
    <div
      className={matRoot}
      style={{
        width: `calc(${MAT_W_MM} * var(--u))`,
        height: `calc(${MAT_H_MM} * var(--u))`
      }}
    >
      {/* Top centered tucking row: 5, 6, 7 */}
      <div className={topTuckRow}>
        <TuckSlot area="s5" edge="top" value="5" />
        <TuckSlot area="s6" edge="top" value="6" />
        <TuckSlot area="s7" edge="top" value="7" />
      </div>

      {/* Clean center band: Company name + Brand + Back-Office */}
      <div className={centerBand}>
        <div className={identityBox}>
          <span
            style={{
              fontSize: "calc(7.2 * var(--u))",
              fontWeight: 900,
              letterSpacing: "0.05em",
              lineHeight: 1.05,
              color: "#ffffff",
              textTransform: "uppercase"
            }}
          >
            {line1}
          </span>
          {line2 && (
            <span
              style={{
                fontSize: "calc(5.6 * var(--u))",
                fontWeight: 800,
                letterSpacing: "0.09em",
                lineHeight: 1.05,
                color: "#cccccc",
                textTransform: "uppercase"
              }}
            >
              {line2}
            </span>
          )}
        </div>

        <div className={trackPanel} style={{ gridArea: "brand" }}>
          <span className={panelTitle}>Brand Level ($2)</span>
          <span className={panelSub}>Distance fee = max(0, Dist − Brand)</span>
          <div className={trackRow4}>
            {[
              { lvl: 0, tag: "Start" },
              { lvl: 1, tag: "≤1 free" },
              { lvl: 2, tag: "≤2 free" },
              { lvl: 3, tag: "≤3 free" }
            ].map((s) => (
              <div
                key={s.lvl}
                className={trackStep}
                style={{
                  borderColor: s.lvl === 0 ? "#262626" : "#a3a3a3",
                  borderWidth: s.lvl === 0 ? "0.65mm" : "0.38mm",
                  background: s.lvl === 0 ? "#e5e5e5" : "#ffffff"
                }}
              >
                <span className={stepNum}>{s.lvl}</span>
                <span className={stepLabel}>{s.tag}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={trackPanel} style={{ gridArea: "backoffice" }}>
          <span className={panelTitle}>Back-Office ($2)</span>
          <span className={panelSub}>Bonus each Income</span>
          <div className={trackRow3}>
            {[
              { lvl: 0, tag: "$0" },
              { lvl: 1, tag: "+1 / 3" },
              { lvl: 2, tag: "+2 / 3" }
            ].map((s) => (
              <div
                key={s.lvl}
                className={trackStep}
                style={{
                  borderColor: s.lvl === 0 ? "#262626" : "#a3a3a3",
                  borderWidth: s.lvl === 0 ? "0.65mm" : "0.38mm",
                  background: s.lvl === 0 ? "#e5e5e5" : "#ffffff"
                }}
              >
                <span className={stepNum}>{s.lvl}</span>
                <span className={stepLabel}>{s.tag}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom tucking row: 1 (REINSURED), 2, 3, 4 */}
      <div className={bottomTuckRow}>
        <TuckSlot area="s1" edge="bottom" value="1" subLabel="REINSURED" />
        <TuckSlot area="s2" edge="bottom" value="2" />
        <TuckSlot area="s3" edge="bottom" value="3" />
        <TuckSlot area="s4" edge="bottom" value="4" />
      </div>
    </div>
  )
}
