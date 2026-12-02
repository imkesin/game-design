import { savedZoneArt, ZoneMapArt } from "~/games/brine/components/ZoneMapArt"
import { IN } from "~/games/brine/hexmap/lattice"
import { css } from "~/generated/styled-system/css"

/**
 * The saved zone map (`/brine/hexmap`), printed an eighth of the 20×20in sheet at a time: each
 * quadrant (?q=ne|nw|se|sw, default ne) as two 10×5in strips, top then bottom, one per US Letter
 * landscape page. Pure art and a cut line; cut on the lines and butt the strips together.
 *
 * Print at 100% / "Actual size".
 */

const PAGE = { width: 11 * IN, height: 8.5 * IN }
const STRIP = { width: 10 * IN, height: 5 * IN }
const ORIGIN = { x: (PAGE.width - STRIP.width) / 2, y: (PAGE.height - STRIP.height) / 2 }
/** Cut line around each strip (mm). */
const CUT = 0.25

const QUADRANTS = { nw: [0, 0], ne: [1, 0], sw: [0, 1], se: [1, 1] } as const
type Quadrant = keyof typeof QUADRANTS

const printCss = `
  @page { size: letter landscape; margin: 0; }
  @media print {
    html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; }
    .print-root { padding: 0 !important; gap: 0 !important; background: #fff !important; }
    .print-page { box-shadow: none !important; }
    .print-nav { display: none !important; }
  }
`

const root = css({
  display: "grid",
  gridTemplateAreas: `"nav" "pages"`,
  justifyItems: "center",
  gap: "24px",
  padding: "24px",
  background: "#404040"
})
const nav = css({ gridArea: "nav", display: "grid", gridAutoFlow: "column", gap: "16px", color: "#e5e5e5", fontSize: "14px" })
const link = css({ color: "#e5e5e5", textDecoration: "underline" })
const current = css({ color: "#e5e5e5", fontWeight: 700 })
const pages = css({ gridArea: "pages", display: "grid", justifyItems: "center", gap: "24px" })
const pageBox = css({ background: "white", boxShadow: "0 8px 24px rgba(0,0,0,0.4)", breakAfter: "page" })

export function ZonesPrintPage() {
  const asked = new URLSearchParams(window.location.search).get("q")
  const q: Quadrant = asked !== null && asked in QUADRANTS ? (asked as Quadrant) : "ne"
  const [col, row] = QUADRANTS[q]
  const art = savedZoneArt()
  const strips = [0, 1].map((half) => ({ x: col * 2 * STRIP.height, y: row * 2 * STRIP.height + half * STRIP.height }))

  return (
    <div className={`print-root ${root}`}>
      <style>{printCss}</style>
      <nav className={`print-nav ${nav}`}>
        {(Object.keys(QUADRANTS) as Quadrant[]).map((k) =>
          k === q
            ? <span key={k} className={current}>{k.toUpperCase()}</span>
            : <a key={k} className={link} href={`?q=${k}`}>{k.toUpperCase()}</a>
        )}
      </nav>
      <div className={pages}>
        {strips.map(({ x, y }, k) => (
          <svg
            key={k}
            className={`print-page ${pageBox}`}
            viewBox={`0 0 ${PAGE.width} ${PAGE.height}`}
            style={{ width: `${PAGE.width}mm`, height: `${PAGE.height}mm` }}
          >
            <svg
              x={ORIGIN.x}
              y={ORIGIN.y}
              width={STRIP.width}
              height={STRIP.height}
              viewBox={`${x} ${y} ${STRIP.width} ${STRIP.height}`}
            >
              <ZoneMapArt id={`zones-${k}`} {...art} />
            </svg>
            <rect
              x={ORIGIN.x}
              y={ORIGIN.y}
              width={STRIP.width}
              height={STRIP.height}
              fill="none"
              stroke="#000"
              strokeWidth={CUT}
            />
          </svg>
        ))}
      </div>
    </div>
  )
}
