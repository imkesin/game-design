import { Flame, Shield, Wind } from "lucide-react"
import { MAT_H_MM, MAT_W_MM, PlayerMat } from "~/games/mutual/components/PlayerMat"
import { COMPANIES } from "~/games/mutual/domain/decks"
import { css } from "~/generated/styled-system/css"

/**
 * Print sheets (US Letter Landscape, pure grayscale) for:
 *   - 6 Surety Player Mats (3 US Letter Landscape sheets, 2 mats per sheet at 271.5×100mm)
 *   - 1 Cut-Out Token Sheet (Ø15mm bare-numeral Pricing Discs 2–7, 3 movable Lake tokens,
 *     6 Reinsurance Shield discs, 6 Woodland Firefighters, and board track markers).
 */

const PAGE_W = 279.4
const PAGE_H = 215.9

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
  display: "grid",
  alignContent: "center",
  justifyItems: "center",
  gap: "5mm",
  padding: "4mm",
  fontFamily: "system-ui, -apple-system, sans-serif",
  color: "#171717"
})

const tokenSheetBody = css({
  width: "260mm",
  display: "grid",
  gap: "5mm",
  alignContent: "start"
})

const tokenSection = css({
  display: "grid",
  gap: "2.5mm"
})

const tokenHeading = css({
  fontSize: "3.1mm",
  fontWeight: 900,
  textTransform: "uppercase",
  letterSpacing: "0.06em",
  borderBottom: "0.3mm solid #d4d4d4",
  paddingBottom: "1mm",
  color: "#171717"
})

const priceGrid = css({
  display: "grid",
  gridTemplateColumns: "repeat(15, 15mm)",
  gap: "2.4mm",
  justifyContent: "start"
})

const discToken = css({
  width: "15mm",
  height: "15mm",
  borderRadius: "999px",
  border: "0.45mm solid #262626",
  background: "#ffffff",
  display: "grid",
  placeItems: "center",
  fontSize: "6.4mm",
  fontWeight: 900,
  color: "#171717"
})

const bottomTokensRow = css({
  display: "grid",
  gridTemplateColumns: "auto auto 1fr",
  gridTemplateAreas: `"lakes shields markers"`,
  gap: "7mm",
  alignItems: "start"
})

const specialRow = css({
  display: "grid",
  gridAutoFlow: "column",
  gap: "3.5mm",
  justifyContent: "start"
})

const shieldToken = css({
  width: "15mm",
  height: "15mm",
  borderRadius: "999px",
  border: "0.5mm solid #171717",
  background: "#dedede",
  display: "grid",
  gridTemplateRows: "auto auto",
  placeItems: "center",
  alignContent: "center",
  color: "#171717",
  fontWeight: 900,
  fontSize: "3.2mm",
  lineHeight: 1
})

const ffToken = css({
  width: "18mm",
  height: "18mm",
  borderRadius: "2.5mm",
  border: "0.5mm solid #262626",
  background: "#f0f0f0",
  display: "grid",
  gridTemplateRows: "auto auto",
  placeItems: "center",
  alignContent: "center",
  color: "#171717",
  fontWeight: 900,
  fontSize: "2.3mm",
  lineHeight: 1.1,
  textAlign: "center"
})

const markerToken = css({
  width: "18mm",
  height: "18mm",
  borderRadius: "999px",
  border: "0.5mm solid #171717",
  background: "#f5f5f5",
  display: "grid",
  gridTemplateRows: "auto auto",
  placeItems: "center",
  alignContent: "center",
  color: "#171717",
  fontWeight: 900,
  fontSize: "2.3mm",
  textAlign: "center"
})

// 60 shared neutral pricing discs (4 full rows of 15): 14× 2, 14× 3, 10× 4, 8× 5, 8× 6, 6× 7 (no "$" sign)
const PRICE_DISCS: readonly number[] = [
  ...Array.from({ length: 14 }, () => 2),
  ...Array.from({ length: 14 }, () => 3),
  ...Array.from({ length: 10 }, () => 4),
  ...Array.from({ length: 8 }, () => 5),
  ...Array.from({ length: 8 }, () => 6),
  ...Array.from({ length: 6 }, () => 7)
]

function LakeToken({ idx }: { idx: number }) {
  return (
    <svg
      key={idx}
      viewBox="-20 -18 40 36"
      style={{ width: "34mm", height: "30mm", display: "block" }}
    >
      <path
        d="M -13 -8 C -9 -15, 7 -16, 13 -8 C 18 -2, 15 10, 8 13 C -1 17, -12 13, -15 6 C -18 0, -16 -3, -13 -8 Z"
        fill="#dfdfdf"
        stroke="#404040"
        strokeWidth={0.75}
      />
      <path
        d="M -7 -3.5 Q -3.5 -5.5, 0 -3.5 T 7 -3.5 M -8.5 1.8 Q -4.2 -0.3, 0 1.8 T 8.5 1.8 M -5 7 Q -1.5 5.2, 2 7 T 6 7"
        fill="none"
        stroke="#737373"
        strokeWidth={0.65}
        strokeLinecap="round"
      />
    </svg>
  )
}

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
          Print → Letter Landscape · Margins: None · Scale: 100% · 6 Player Mats ({MAT_W_MM}×{MAT_H_MM}mm) + 1 Token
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

        {/* Sheet 4: Grayscale Cut-out Token Sheet (Letter Landscape) */}
        <div
          className={`sheet ${sheetStyle}`}
          style={{ width: `${PAGE_W}mm`, height: `${PAGE_H}mm`, alignContent: "start", paddingTop: "10mm" }}
        >
          <div className={tokenSheetBody}>
            <div className={tokenSection}>
              <span className={tokenHeading}>Shared Neutral Pricing Discs (60× · 2–7 · Ø15mm)</span>
              <div className={priceGrid}>
                {PRICE_DISCS.map((val, idx) => (
                  <div
                    key={idx}
                    className={discToken}
                    style={{
                      background: val >= 6 ? "#e0e0e0" : val >= 4 ? "#f2f2f2" : "#ffffff"
                    }}
                  >
                    {val}
                  </div>
                ))}
              </div>
            </div>

            <div className={bottomTokensRow}>
              <div className={tokenSection} style={{ gridArea: "lakes" }}>
                <span className={tokenHeading}>Movable Lake Tokens (3×)</span>
                <div className={specialRow}>
                  {[0, 1, 2].map((i) => <LakeToken key={i} idx={i} />)}
                </div>
              </div>

              <div className={tokenSection} style={{ gridArea: "shields" }}>
                <span className={tokenHeading}>Reinsurance Shields (6× · Ø15mm)</span>
                <div className={specialRow}>
                  {[3, 4, 5, 6, 7, 8].map((slot) => (
                    <div key={slot} className={shieldToken}>
                      <Shield style={{ width: "5mm", height: "5mm" }} />
                      <span>1</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={tokenSection} style={{ gridArea: "markers" }}>
                <span className={tokenHeading}>Board Markers (4×)</span>
                <div className={specialRow}>
                  <div className={markerToken}>
                    <Wind style={{ width: "6mm", height: "6mm" }} />
                    <span>Wind</span>
                  </div>
                  <div className={markerToken}>
                    <Flame style={{ width: "6mm", height: "6mm" }} />
                    <span>Risk</span>
                  </div>
                  <div className={markerToken}>
                    <span style={{ fontSize: "4.8mm" }}>R</span>
                    <span>Round</span>
                  </div>
                  <div className={markerToken}>
                    <span style={{ fontSize: "4.8mm" }}>1st</span>
                    <span>Lead</span>
                  </div>
                </div>
              </div>
            </div>

            <div className={tokenSection}>
              <span className={tokenHeading}>
                Woodland Firefighters (6× · $3 + $2 per Fighter on Map · 1-Time Tile Shield)
              </span>
              <div className={specialRow}>
                {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className={ffToken}>
                    <Flame style={{ width: "5.5mm", height: "5.5mm" }} />
                    <span>Firefighter</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
