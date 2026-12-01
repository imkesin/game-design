import { type CSSProperties, useState } from "react"
import { type Card, FACES, MARKET_SAMPLES } from "~/games/brine/cards/decks"
import { CardFace } from "~/games/brine/components/CardFace"
import { MapArt } from "~/games/brine/components/MapArt"
import { MatTableau } from "~/games/brine/components/MatTableau"
import { DEFAULT_LANE_STYLE, type LaneStyle } from "~/games/brine/map/laneStyle"
import { SHEET } from "~/games/brine/map/map"
import { css } from "~/generated/styled-system/css"

const page = css({
  minHeight: "100vh",
  display: "grid",
  gridTemplateAreas: `"links" "map" "mat" "cards"`,
  justifyItems: "safe center",
  gap: "24px",
  padding: "24px",
  background: "#404040"
})

// Sticky, so the experiment switches stay in reach while comparing parts of the true-size board.
const links = css({
  gridArea: "links",
  position: "sticky",
  top: "12px",
  zIndex: 1,
  display: "flex",
  alignItems: "center",
  gap: "16px",
  padding: "8px 14px",
  borderRadius: "8px",
  background: "#262626",
  color: "#e5e5e5",
  fontSize: "14px"
})
const select = css({ background: "#404040", color: "#e5e5e5", border: "1px solid #525252", borderRadius: "4px" })

const GAPS = [0, 2, 3, 5]
const link = css({ color: "#e5e5e5", textDecoration: "underline" })

const mapBox = css({ gridArea: "map", flex: "none" })
const matBox = css({ gridArea: "mat", padding: "16px", background: "#d4d4d4" })

const [, RUM_RUNNER, WRIT] = MARKET_SAMPLES as [Card, Card, Card]
const SWEET_DEAL: Card = { kind: "wind", suit: "N", name: "Sweet Deal", ability: "When you sell Sugar, +1 gold." }
/** A mid-game tableau: one empty column, one two deep. */
const DEMO_TABLEAU = {
  N: [SWEET_DEAL],
  E: [],
  S: [RUM_RUNNER, { ...RUM_RUNNER, name: "Rum Runner II" }],
  W: [WRIT]
} as const
const toggle = css({ display: "flex", gap: "6px", alignItems: "center" })

const cards = css({
  gridArea: "cards",
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, calc(63 * var(--u)))",
  justifyContent: "center",
  width: "100%",
  gap: "16px"
})

export function PreviewPage() {
  const [guides, setGuides] = useState(true)
  const [style, setStyle] = useState<LaneStyle>(DEFAULT_LANE_STYLE)
  const { bleed, width, height } = SHEET
  return (
    <div className={page}>
      <nav className={links}>
        <a className={link} href="/brine/print/map">Print map (4 sheets)</a>
        <a className={link} href="/brine/print/cards">Print cards</a>
        <a className={link} href="/brine/print/mats">Print mats</a>
        <label className={toggle}>
          <input type="checkbox" checked={guides} onChange={(e) => setGuides(e.target.checked)} />
          Folds, field + ports
        </label>
        <label className={toggle}>
          End gap
          <select
            className={select}
            value={style.gap}
            onChange={(e) => setStyle({ gap: Number(e.target.value) })}
          >
            {GAPS.map((gap) => <option key={gap} value={gap}>{gap}mm</option>)}
          </select>
        </label>
      </nav>
      <svg
        className={mapBox}
        viewBox={`${-bleed} ${-bleed} ${width + 2 * bleed} ${height + 2 * bleed}`}
        style={{ width: `${width + 2 * bleed}mm`, height: `${height + 2 * bleed}mm` }}
      >
        <MapArt guides={guides} style={style} />
      </svg>
      <div className={matBox} style={{ "--u": "1mm" } as CSSProperties}>
        <MatTableau tableau={DEMO_TABLEAU} />
      </div>
      <div className={cards} style={{ "--u": "1.1mm" } as CSSProperties}>
        {FACES.map((card, i) => <CardFace key={i} card={card} />)}
      </div>
    </div>
  )
}
