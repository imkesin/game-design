import { MAT, MAT_WIDTH } from "~/games/brine/components/matSize"
import { ShipMat } from "~/games/brine/components/ShipMat"
import { css } from "~/generated/styled-system/css"

/**
 * Ship mats for home print: US Legal landscape (Letter is too narrow once columns fit sleeves), two per sheet, centred, the mat's outline as the cut
 * line. Print one sheet per two smugglers at 100% / "Actual size" with no margins.
 */

const PAGE = { width: 355.6, height: 215.9 }
const PER_PAGE = 2

const printCss = `
  :root { --u: 1mm; }
  @page { size: legal landscape; margin: 0; }
  @media print {
    html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; }
    .print-root { padding: 0 !important; gap: 0 !important; background: #fff !important; }
    .print-page { box-shadow: none !important; }
  }
`

const root = css({ display: "grid", justifyItems: "center", gap: "24px", padding: "24px", background: "#404040" })

const pageBox = css({
  display: "grid",
  justifyContent: "center",
  alignContent: "space-evenly",
  background: "white",
  boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
  breakAfter: "page"
})

export function MatPrintPage() {
  return (
    <div className={`print-root ${root}`}>
      <style>{printCss}</style>
      <div
        className={`print-page ${pageBox}`}
        style={{
          width: `${PAGE.width}mm`,
          height: `${PAGE.height}mm`,
          gridTemplateRows: `repeat(${PER_PAGE}, ${MAT.height}mm)`,
          gridTemplateColumns: `${MAT_WIDTH}mm`
        }}
      >
        {Array.from({ length: PER_PAGE }, (_, i) => <ShipMat key={i} />)}
      </div>
    </div>
  )
}
