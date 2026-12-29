import type { CompanyDef } from "~/games/mutual/domain/decks"
import { css } from "~/generated/styled-system/css"

/**
 * Woodland Mutual Player Mat (190mm × 125mm, fits 2 cleanly on US Letter portrait).
 * Built with CSS Grid + `grid-template-areas`:
 *   - `header`:     Company name, motto, starting cash badge ($15)
 *   - `marketing`:  Marketing Level track (1 -> 2 -> 3 -> 4) + Manhattan distance rule
 *   - `backoffice`: Back-Office Efficiency track (0 -> 1 -> 2)
 *   - `reference`:  Turn order, Damage curve (4/8/14/20), Wild fallback, Endgame 2× Book
 */

export const MAT_W_MM = 190
export const MAT_H_MM = 125

const matRoot = css({
  boxSizing: "border-box",
  background: "#ffffff",
  border: "0.4mm solid #44403c",
  borderRadius: "calc(2.5 * var(--u))",
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gridTemplateRows: "calc(18 * var(--u)) calc(42 * var(--u)) 1fr",
  gridTemplateAreas: `"header header" "marketing backoffice" "reference reference"`,
  gap: "calc(3 * var(--u))",
  padding: "calc(4 * var(--u))",
  fontFamily: "system-ui, -apple-system, sans-serif",
  color: "#1c1917"
})

const headerArea = css({
  gridArea: "header",
  display: "grid",
  gridTemplateColumns: "calc(10 * var(--u)) 1fr auto",
  gridTemplateAreas: `"swatch name start"`,
  alignItems: "center",
  gap: "calc(3 * var(--u))",
  padding: "0 calc(3 * var(--u))",
  borderRadius: "calc(2 * var(--u))",
  border: "0.35mm solid"
})

const swatchBox = css({
  gridArea: "swatch",
  width: "calc(9 * var(--u))",
  height: "calc(9 * var(--u))",
  borderRadius: "999px",
  border: "0.4mm solid #ffffff",
  boxShadow: "0 0 0 0.3mm rgba(0,0,0,0.2)"
})

const companyName = css({
  fontSize: "calc(5.2 * var(--u))",
  fontWeight: 900,
  lineHeight: 1.05
})

const companyMotto = css({
  fontSize: "calc(2.5 * var(--u))",
  fontWeight: 600,
  opacity: 0.8
})

const startBadge = css({
  gridArea: "start",
  padding: "calc(1.2 * var(--u)) calc(2.8 * var(--u))",
  borderRadius: "calc(1.5 * var(--u))",
  background: "#ffffff",
  border: "0.3mm solid #d6d3d1",
  fontSize: "calc(2.6 * var(--u))",
  fontWeight: 800,
  color: "#1c1917"
})

const trackPanel = css({
  display: "grid",
  gridTemplateRows: "auto auto 1fr",
  gap: "calc(1.6 * var(--u))",
  padding: "calc(2.5 * var(--u)) calc(3 * var(--u))",
  borderRadius: "calc(2 * var(--u))",
  border: "0.3mm solid #d6d3d1",
  background: "#fafaf9"
})

const panelTitle = css({
  fontSize: "calc(3.1 * var(--u))",
  fontWeight: 800,
  textTransform: "uppercase",
  letterSpacing: "0.04em"
})

const panelSub = css({
  fontSize: "calc(2.1 * var(--u))",
  color: "#57534e",
  lineHeight: 1.25
})

const trackRow4 = css({
  display: "grid",
  gridTemplateColumns: "repeat(4, 1fr)",
  gap: "calc(2 * var(--u))",
  alignItems: "center"
})

const trackRow3 = css({
  display: "grid",
  gridTemplateColumns: "repeat(3, 1fr)",
  gap: "calc(2 * var(--u))",
  alignItems: "center"
})

const trackStep = css({
  height: "calc(18 * var(--u))",
  borderRadius: "calc(1.6 * var(--u))",
  border: "0.35mm solid #a8a29e",
  background: "#ffffff",
  display: "grid",
  gridTemplateRows: "auto auto",
  placeItems: "center",
  textAlign: "center",
  padding: "calc(1 * var(--u))"
})

const stepNum = css({
  fontSize: "calc(4.6 * var(--u))",
  fontWeight: 900,
  lineHeight: 1
})

const stepLabel = css({
  fontSize: "calc(1.9 * var(--u))",
  fontWeight: 700,
  color: "#57534e",
  lineHeight: 1.1
})

const refArea = css({
  gridArea: "reference",
  display: "grid",
  gridTemplateColumns: "1.15fr 1fr 1fr",
  gridTemplateAreas: `"round dmg end"`,
  gap: "calc(2.5 * var(--u))"
})

const refBox = css({
  padding: "calc(2.2 * var(--u)) calc(2.8 * var(--u))",
  borderRadius: "calc(1.6 * var(--u))",
  border: "0.25mm solid #d6d3d1",
  background: "#fafaf9",
  display: "grid",
  alignContent: "start",
  gap: "calc(1 * var(--u))",
  fontSize: "calc(2.1 * var(--u))",
  lineHeight: 1.28,
  color: "#44403c"
})

const refHeading = css({
  fontSize: "calc(2.4 * var(--u))",
  fontWeight: 800,
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  color: "#1c1917"
})

export function PlayerMat({ company }: { company: CompanyDef }) {
  return (
    <div
      className={matRoot}
      style={{
        width: `calc(${MAT_W_MM} * var(--u))`,
        height: `calc(${MAT_H_MM} * var(--u))`
      }}
    >
      <div
        className={headerArea}
        style={{ background: company.tint, borderColor: company.color }}
      >
        <div className={swatchBox} style={{ background: company.color }} />
        <div style={{ gridArea: "name", display: "grid" }}>
          <span className={companyName} style={{ color: company.dark }}>
            {company.name}
          </span>
          <span className={companyMotto} style={{ color: company.dark }}>
            {company.motto}
          </span>
        </div>
        <span className={startBadge}>Start: $20</span>
      </div>

      <div className={trackPanel} style={{ gridArea: "marketing" }}>
        <span className={panelTitle} style={{ color: company.dark }}>
          Brand Level (Upgrade: $2)
        </span>
        <span className={panelSub}>
          Acquisition cost = <strong>max(0, Manhattan Dist − Brand)</strong>. 1st home is free.
        </span>
        <div className={trackRow4}>
          {[
            { lvl: 0, tag: "Start" },
            { lvl: 1, tag: "Free ≤1" },
            { lvl: 2, tag: "Free ≤2" },
            { lvl: 3, tag: "Free ≤3" }
          ].map((s) => (
            <div
              key={s.lvl}
              className={trackStep}
              style={{
                borderColor: s.lvl === 0 ? company.color : "#a8a29e",
                background: s.lvl === 0 ? company.tint : "#ffffff"
              }}
            >
              <span className={stepNum} style={{ color: s.lvl === 0 ? company.dark : "#1c1917" }}>
                {s.lvl}
              </span>
              <span className={stepLabel}>{s.tag}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={trackPanel} style={{ gridArea: "backoffice" }}>
        <span className={panelTitle} style={{ color: company.dark }}>
          Back-Office Efficiency (Upgrade: $2)
        </span>
        <span className={panelSub}>
          Bonus cash collected each Income Phase based on your active homes.
        </span>
        <div className={trackRow3}>
          {[
            { lvl: 0, tag: "Start ($0)" },
            { lvl: 1, tag: "+$1 / 3 homes" },
            { lvl: 2, tag: "+$2 / 3 homes" }
          ].map((s) => (
            <div
              key={s.lvl}
              className={trackStep}
              style={{
                borderColor: s.lvl === 0 ? company.color : "#a8a29e",
                background: s.lvl === 0 ? company.tint : "#ffffff"
              }}
            >
              <span className={stepNum} style={{ color: s.lvl === 0 ? company.dark : "#1c1917" }}>
                {s.lvl}
              </span>
              <span className={stepLabel}>{s.tag}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={refArea}>
        <div className={refBox} style={{ gridArea: "round" }}>
          <span className={refHeading}>Round Sequence (6 Rounds)</span>
          <span>1. Draw R+1 cards → play R actions (1/turn)</span>
          <span>2. Toss 1 unused + Wilds → Weather Pile</span>
          <span>3. Collect Income (chips + Back-Office)</span>
          <span>4. Add R+1 Deck → −1 unseen → flip all</span>
        </div>

        <div className={refBox} style={{ gridArea: "dmg" }}>
          <span className={refHeading}>Fire Claims &amp; Wild</span>
          <span>
            1 side: <strong>$4</strong> · 2 sides: <strong>$8</strong> · 3 sides: <strong>$14</strong>
          </span>
          <span>
            4 sides: <strong>$20 + Remove House</strong>
          </span>
          <span>
            Reinsured: <strong>$0 claim</strong> (returns token)
          </span>
          <span>
            Wild: <strong>$2 + $1/in pile</strong> → Weather (any action)
          </span>
        </div>

        <div className={refBox} style={{ gridArea: "end" }}>
          <span className={refHeading}>Endgame &amp; Scoring</span>
          <span>
            Ends after <strong>Round 6</strong>, OR immediately if <strong>any insurer drops below $0</strong>.
          </span>
          <span>Bankrupt companies cannot win.</span>
          <span>
            <strong>Score = Cash + 2× Active Premiums</strong>
          </span>
        </div>
      </div>
    </div>
  )
}
