import type { CSSProperties } from "react"
import { type Card, FACES, MARKET_SAMPLES } from "~/games/brine/cards/decks"
import { BuildingTile } from "~/games/brine/components/BuildingTile"
import { CardFace } from "~/games/brine/components/CardFace"
import { MatTableau } from "~/games/brine/components/MatTableau"
import { savedZoneArt, ZoneMapArt } from "~/games/brine/components/ZoneMapArt"
import { STICKERS } from "~/games/brine/tiles/tiles"
import { css } from "~/generated/styled-system/css"

/**
 * The game at a glance: the zone board at true size, a ship mat with a tucked tableau, every distinct
 * building tile face (enlarged), every card face.
 */

const page = css({
  minHeight: "100vh",
  display: "grid",
  gridTemplateAreas: `"links" "map" "mat" "tiles" "cards"`,
  justifyItems: "safe center",
  gap: "24px",
  padding: "24px",
  background: "#404040"
})

// Sticky, so the links stay in reach anywhere on the true-size board.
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
const link = css({ color: "#e5e5e5", textDecoration: "underline" })

const mapBox = css({ gridArea: "map", flex: "none", background: "white" })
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
/** Each distinct face once, in print order. */
const TILE_FACES = [...new Map(STICKERS.flat().map((face) => [JSON.stringify(face), face])).values()]
const tiles = css({
  gridArea: "tiles",
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, calc(20 * var(--u)))",
  justifyContent: "center",
  width: "100%",
  gap: "12px"
})
const cards = css({
  gridArea: "cards",
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, calc(63 * var(--u)))",
  justifyContent: "center",
  width: "100%",
  gap: "16px"
})

export function PreviewPage() {
  const art = savedZoneArt()
  const { x, y, width, height } = art.frame
  return (
    <div className={page}>
      <nav className={links}>
        <a className={link} href="/brine/map">Edit map</a>
        <a className={link} href="/brine/print/map">Print map (12 tiles)</a>
        <a className={link} href="/brine/print/cards">Print cards</a>
        <a className={link} href="/brine/print/mats">Print mats</a>
        <a className={link} href="/brine/print/tiles">Print tiles</a>
      </nav>
      <svg
        className={mapBox}
        viewBox={`${x} ${y} ${width} ${height}`}
        style={{ width: `${width}mm`, height: `${height}mm` }}
      >
        <ZoneMapArt id="preview" {...art} />
      </svg>
      <div className={matBox} style={{ "--u": "1mm" } as CSSProperties}>
        <MatTableau tableau={DEMO_TABLEAU} />
      </div>
      <div className={tiles} style={{ "--u": "2.5mm" } as CSSProperties}>
        {TILE_FACES.map((face, i) => <BuildingTile key={i} face={face} />)}
      </div>
      <div className={cards} style={{ "--u": "1.1mm" } as CSSProperties}>
        {FACES.map((card, i) => <CardFace key={i} card={card} />)}
      </div>
    </div>
  )
}
