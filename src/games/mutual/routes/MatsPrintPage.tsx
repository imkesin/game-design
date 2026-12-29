import { Flame, Shield, Wind } from "lucide-react"
import { MAT_H_MM, MAT_W_MM, PlayerMat } from "~/games/mutual/components/PlayerMat"
import { COMPANIES } from "~/games/mutual/domain/decks"
import { css } from "~/generated/styled-system/css"

/**
 * Print sheets for:
 *   - 6 Woodland Mutual Player Mats (3 US Letter portrait pages, 2 mats per page at 190×125mm)
 *   - 1 Cut-Out Token Sheet (shared neutral Price Chips $2–$7, 6 Reinsurance Shields,
 *     6 Woodland Firefighters, and board track markers for Weather, Fire Risk, and Round).
 */

const PAGE_W = 215.9
const PAGE_H = 279.4

const printCss = `
  :root { --u: 1mm; }
  @page { size: letter portrait; margin: 0; }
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
  display: "grid",
  alignContent: "center",
  justifyItems: "center",
  gap: "8mm",
  padding: "10mm",
  fontFamily: "system-ui, -apple-system, sans-serif",
  color: "#1c1917"
})

const tokenSheetBody = css({
  width: "190mm",
  display: "grid",
  gap: "7mm",
  alignContent: "start"
})

const tokenSection = css({
  display: "grid",
  gap: "3mm"
})

const tokenHeading = css({
  fontSize: "3.4mm",
  fontWeight: 900,
  textTransform: "uppercase",
  letterSpacing: "0.06em",
  borderBottom: "0.3mm solid #d6d3d1",
  paddingBottom: "1.5mm",
  color: "#292524"
})

const priceGrid = css({
  display: "grid",
  gridTemplateColumns: "repeat(10, 14mm)",
  gap: "3.5mm",
  justifyContent: "start"
})

const chipToken = css({
  width: "14mm",
  height: "14mm",
  borderRadius: "999px",
  border: "0.4mm solid #44403c",
  background: "#fffdf8",
  display: "grid",
  placeItems: "center",
  fontSize: "5.2mm",
  fontWeight: 900,
  color: "#1c1917"
})

const specialGrid = css({
  display: "grid",
  gridTemplateColumns: "repeat(6, 22mm)",
  gap: "4mm",
  justifyContent: "start"
})

const shieldToken = css({
  width: "20mm",
  height: "20mm",
  borderRadius: "999px",
  border: "0.5mm solid #6d28d9",
  background: "#f5f3ff",
  display: "grid",
  gridTemplateRows: "auto auto",
  placeItems: "center",
  alignContent: "center",
  color: "#5b21b6",
  fontWeight: 900,
  fontSize: "3.1mm",
  lineHeight: 1.05
})

const ffToken = css({
  width: "22mm",
  height: "22mm",
  borderRadius: "3mm",
  border: "0.5mm solid #b91c1c",
  background: "#fef2f2",
  display: "grid",
  gridTemplateRows: "auto auto",
  placeItems: "center",
  alignContent: "center",
  color: "#b91c1c",
  fontWeight: 900,
  fontSize: "2.8mm",
  lineHeight: 1.1,
  textAlign: "center"
})

const markerToken = css({
  width: "22mm",
  height: "22mm",
  borderRadius: "999px",
  border: "0.5mm solid #1c1917",
  background: "#fef3c7",
  display: "grid",
  gridTemplateRows: "auto auto",
  placeItems: "center",
  alignContent: "center",
  color: "#1c1917",
  fontWeight: 900,
  fontSize: "2.6mm",
  textAlign: "center"
})

// 60 shared neutral price chips (6 full rows of 10): 14× $2, 14× $3, 10× $4, 8× $5, 8× $6, 6× $7
const PRICE_CHIPS: readonly number[] = [
  ...Array.from({ length: 14 }, () => 2),
  ...Array.from({ length: 14 }, () => 3),
  ...Array.from({ length: 10 }, () => 4),
  ...Array.from({ length: 8 }, () => 5),
  ...Array.from({ length: 8 }, () => 6),
  ...Array.from({ length: 6 }, () => 7)
]

export function MatsPrintPage() {
  const matPairs = [
    [COMPANIES[0]!, COMPANIES[1]!],
    [COMPANIES[2]!, COMPANIES[3]!],
    [COMPANIES[4]!, COMPANIES[5]!]
  ]

  return (
    <>
      <style>{printCss}</style>
      <div className={`print-root ${screen}`}>
        <div className={`${note} screen-only`}>
          Print → Letter Portrait · Margins: None · Scale: 100% · 6 Player Mats ({MAT_W_MM}×{MAT_H_MM}mm) + 1 Token
          Sheet
        </div>

        {matPairs.map((pair, pi) => (
          <div
            key={pi}
            className={`sheet ${sheetStyle}`}
            style={{ width: `${PAGE_W}mm`, height: `${PAGE_H}mm` }}
          >
            {pair.map((co) => <PlayerMat key={co.id} company={co} />)}
          </div>
        ))}

        {/* Sheet 4: Cut-out Token Sheet */}
        <div
          className={`sheet ${sheetStyle}`}
          style={{ width: `${PAGE_W}mm`, height: `${PAGE_H}mm`, alignContent: "start", paddingTop: "14mm" }}
        >
          <div className={tokenSheetBody}>
            <div className={tokenSection}>
              <span className={tokenHeading}>Shared Neutral Rate Chips (60× · $2–$7 · 14mm)</span>
              <div className={priceGrid}>
                {PRICE_CHIPS.map((val, idx) => (
                  <div
                    key={idx}
                    className={chipToken}
                    style={{
                      background: val >= 7 ? "#fef2f2" : val >= 5 ? "#fef3c7" : val >= 4 ? "#f5f5f4" : "#ffffff",
                      borderColor: val >= 7 ? "#dc2626" : val >= 5 ? "#b45309" : "#44403c",
                      color: val >= 7 ? "#b91c1c" : "#1c1917"
                    }}
                  >
                    ${val}
                  </div>
                ))}
              </div>
            </div>

            <div className={tokenSection}>
              <span className={tokenHeading}>Reinsurance Shield Tokens (6× · Cover Rate Chip → $1/rd, $0 Claim)</span>
              <div className={specialGrid}>
                {[3, 4, 5, 6, 7, 8].map((slot) => (
                  <div key={slot} className={shieldToken}>
                    <Shield style={{ width: "6.5mm", height: "6.5mm" }} />
                    <span>$1/rd · $0</span>
                  </div>
                ))}
              </div>
            </div>

            <div className={tokenSection}>
              <span className={tokenHeading}>
                Woodland Firefighters (6× · $3 + $2 per Fighter on Map · 1-Time Tile Shield)
              </span>
              <div className={specialGrid}>
                {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className={ffToken}>
                    <Flame style={{ width: "6.5mm", height: "6.5mm" }} />
                    <span>Firefighter</span>
                  </div>
                ))}
              </div>
            </div>

            <div className={tokenSection}>
              <span className={tokenHeading}>Board Track Markers (Weather, Fire Risk, Round, 1st Player)</span>
              <div className={specialGrid}>
                <div
                  className={markerToken}
                  style={{ background: "#e0f2fe", borderColor: "#0284c7", color: "#0369a1" }}
                >
                  <Wind style={{ width: "7mm", height: "7mm" }} />
                  <span>Weather</span>
                </div>
                <div
                  className={markerToken}
                  style={{ background: "#fef2f2", borderColor: "#dc2626", color: "#b91c1c" }}
                >
                  <Flame style={{ width: "7mm", height: "7mm" }} />
                  <span>Fire Risk</span>
                </div>
                <div className={markerToken} style={{ background: "#f5f5f4", borderColor: "#44403c" }}>
                  <span style={{ fontSize: "5.5mm" }}>R</span>
                  <span>Round</span>
                </div>
                <div
                  className={markerToken}
                  style={{ background: "#fef3c7", borderColor: "#d97706", color: "#92400e" }}
                >
                  <span style={{ fontSize: "5.5mm" }}>1st</span>
                  <span>Lead</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
