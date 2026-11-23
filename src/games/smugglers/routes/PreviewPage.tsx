import { type CSSProperties, useState } from "react"
import { FACES } from "~/games/smugglers/cards/decks"
import { CardFace } from "~/games/smugglers/components/CardFace"
import { MapArt } from "~/games/smugglers/components/MapArt"
import { DEFAULT_LANE_STYLE, type LaneStyle } from "~/games/smugglers/map/laneStyle"
import { SHEET } from "~/games/smugglers/map/map"
import { css } from "~/generated/styled-system/css"

const page = css({
  minHeight: "100vh",
  display: "grid",
  gridTemplateAreas: `"links" "map" "cards"`,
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
        <a className={link} href="/smugglers/print/map">Print map (4 sheets)</a>
        <a className={link} href="/smugglers/print/cards">Print cards</a>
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
      <div className={cards} style={{ "--u": "1.1mm" } as CSSProperties}>
        {FACES.map((card, i) => <CardFace key={i} card={card} />)}
      </div>
    </div>
  )
}
