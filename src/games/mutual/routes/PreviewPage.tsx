import { useEffect, useState } from "react"
import { ActionCard } from "~/games/mutual/components/ActionCard"
import { BoardView } from "~/games/mutual/components/BoardView"
import { LocationCard } from "~/games/mutual/components/LocationCard"
import { MAT_H_MM, MAT_W_MM, PlayerMat } from "~/games/mutual/components/PlayerMat"
import {
  BOARD_H_MM,
  BOARD_W_MM,
  CELL_MM,
  COTTAGE_SPOTS,
  MAP_ONLY_H_MM,
  MAP_ONLY_W_MM
} from "~/games/mutual/domain/board"
import { ACTION_DECK, COMPANIES } from "~/games/mutual/domain/decks"
import { css } from "~/generated/styled-system/css"
import { ZoomControl } from "~/shared/components/ZoomControl"

/**
 * Interactive preview hub for Surety (Woodland Fire Insurance) at `/mutual`.
 * Uses CSS Grid (`grid-template-areas`) throughout and links directly to all 4 print-and-play routes.
 */

const page = css({
  minHeight: "100vh",
  display: "grid",
  justifyItems: "center",
  alignContent: "start",
  gap: "24px",
  padding: "24px",
  fontFamily: "system-ui, -apple-system, sans-serif",
  color: "#e5e5e5"
})

const headerBar = css({
  width: "100%",
  maxWidth: "1360px",
  display: "grid",
  gridTemplateColumns: "1fr auto",
  gridTemplateAreas: `"intro controls"`,
  alignItems: "center",
  gap: "16px",
  padding: "16px 20px",
  borderRadius: "10px",
  background: "#262626",
  border: "1px solid #404040"
})

const linkGrid = css({
  width: "100%",
  maxWidth: "1360px",
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
  gap: "12px"
})

const printLinkCard = css({
  display: "grid",
  gap: "4px",
  padding: "14px 16px",
  borderRadius: "8px",
  background: "#262626",
  border: "1px solid #525252",
  color: "#f5f5f4",
  textDecoration: "none"
})

const sectionWrap = css({
  width: "100%",
  maxWidth: "1500px",
  display: "grid",
  justifyItems: "center",
  gap: "14px"
})

const sectionHeading = css({
  color: "#a3a3a3",
  fontSize: "12px",
  fontWeight: 700,
  letterSpacing: "0.16em",
  textTransform: "uppercase"
})

const sampleGrid = css({
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(200px, auto))",
  gap: "14px",
  justifyContent: "center"
})

const boardStage = css({
  padding: "16px",
  borderRadius: "10px",
  background: "#333333",
  overflowX: "auto",
  maxWidth: "100%"
})

const SAMPLE_ACTIONS = [
  ACTION_DECK[0]!, // Underwrite Sun ->0
  ACTION_DECK[25]!, // Mitigate Sun ->1
  ACTION_DECK[48]!, // High Pressure Sun ->3
  ACTION_DECK[54]!, // Lightning ->0
  ACTION_DECK[62]!, // Lightning ->1
  ACTION_DECK[71]! // Lightning ->2
]

const SAMPLE_LOCATIONS = [
  COTTAGE_SPOTS[0]!, // #1 (Col 1|2, Row 1|2)
  COTTAGE_SPOTS[6]!, // #7 (Col 2|3, Row 2|3)
  COTTAGE_SPOTS[19]!, // #20 (Col 4|5, Row 5|6)
  COTTAGE_SPOTS[30]! // #31 (Col 7|8, Row 1|2)
]

export function PreviewPage() {
  const [zoom, setZoom] = useState(0.9)
  const [mapOnly, setMapOnly] = useState(true)
  const [cardZoom, setCardZoom] = useState(1.5)
  const [showGuides, setShowGuides] = useState(false)

  useEffect(() => {
    document.documentElement.style.setProperty("--u", `${cardZoom}mm`)
  }, [cardZoom])

  return (
    <div className={page}>
      <div className={headerBar}>
        <div style={{ gridArea: "intro", display: "grid", gap: "4px" }}>
          <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800 }}>
            Surety — Print-and-Play Prototype (Grayscale)
          </h1>
          <span style={{ fontSize: "13px", color: "#a3a3a3" }}>
            9×6 board ({CELL_MM}×{CELL_MM}mm squares, vertical 1–40) · 72 Action/Weather cards · 40 Location cards · 6
            Tucking Player Mats &amp; Tokens
          </span>
        </div>
        <div
          style={{ gridArea: "controls", display: "grid", gridAutoFlow: "column", gap: "12px", alignItems: "center" }}
        >
          <ZoomControl
            zoom={cardZoom}
            onZoom={setCardZoom}
            showGuides={showGuides}
            onToggleGuides={setShowGuides}
          />
        </div>
      </div>

      <div className={linkGrid}>
        <a className={printLinkCard} href="/mutual/print/board?mode=map">
          <strong>Print Map + Wind Board (4 sheets) →</strong>
          <span style={{ fontSize: "12px", color: "#a3a3a3" }}>
            US Letter Landscape · 2×2 tiled ({MAP_ONLY_W_MM}×{MAP_ONLY_H_MM}mm) · exact {CELL_MM}×{CELL_MM}mm squares
          </span>
        </a>
        <a className={printLinkCard} href="/mutual/print/board?mode=full">
          <strong>Print Full Board w/ Tracks (6 sheets) →</strong>
          <span style={{ fontSize: "12px", color: "#a3a3a3" }}>
            US Letter Landscape · 3×2 tiled ({BOARD_W_MM}×{BOARD_H_MM}mm) · includes bottom tracks &amp; right rail
          </span>
        </a>
        <a className={printLinkCard} href="/mutual/print/action-cards">
          <strong>Print 72 Action/Weather Cards (8 sheets) →</strong>
          <span style={{ fontSize: "12px", color: "#a3a3a3" }}>
            32 Underwrite · 16 Mitigate · 12 Reinsure · 12 Operations · 54 Sun / 18 Lightning
          </span>
        </a>
        <a className={printLinkCard} href="/mutual/print/location-cards">
          <strong>Print 40 Cottage Location Cards (5 sheets) →</strong>
          <span style={{ fontSize: "12px", color: "#a3a3a3" }}>
            Vertical #1–#40 · upright TL + BR indices · clean lakeless 9×6 mini-maps
          </span>
        </a>
        <a className={printLinkCard} href="/mutual/print/mats">
          <strong>Print 6 Player Mats + Token Sheet (4 sheets) →</strong>
          <span style={{ fontSize: "12px", color: "#a3a3a3" }}>
            US Letter Landscape · {MAT_W_MM}×{MAT_H_MM}mm trapezoid-tucking mats + Ø15mm discs, 3 Lakes &amp; Shields
          </span>
        </a>
      </div>

      <section className={sectionWrap}>
        <div style={{ display: "grid", gridAutoFlow: "column", gap: "16px", alignItems: "center" }}>
          <span className={sectionHeading}>
            {mapOnly ?
              `Map + Wind Board (${MAP_ONLY_W_MM} × ${MAP_ONLY_H_MM}mm · 4 sheets)` :
              `Full Assembled Board (${BOARD_W_MM} × ${BOARD_H_MM}mm · 6 sheets)`}
          </span>
          <label
            style={{
              fontSize: "12px",
              color: "#d4d4d4",
              display: "grid",
              gridAutoFlow: "column",
              gap: "6px",
              alignItems: "center",
              cursor: "pointer"
            }}
          >
            <input type="checkbox" checked={mapOnly} onChange={(e) => setMapOnly(e.target.checked)} />
            Map + Wind only
          </label>
          <label
            style={{
              fontSize: "12px",
              color: "#d4d4d4",
              display: "grid",
              gridAutoFlow: "column",
              gap: "8px",
              alignItems: "center"
            }}
          >
            Board zoom
            <input
              type="range"
              min={0.5}
              max={1.3}
              step={0.1}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
            />
            {Math.round(zoom * 100)}%
          </label>
        </div>
        <div className={boardStage} style={{ ["--u" as string]: `${zoom * 0.65}mm` }}>
          <BoardView mapOnly={mapOnly} />
        </div>
      </section>

      <section className={sectionWrap}>
        <span className={sectionHeading}>Sample Action / Weather Cards (6 of 72)</span>
        <div className={sampleGrid}>
          {SAMPLE_ACTIONS.map((card) => <ActionCard key={card.id} card={card} />)}
        </div>
      </section>

      <section className={sectionWrap}>
        <span className={sectionHeading}>Sample Cottage Location Cards (4 of 40)</span>
        <div className={sampleGrid}>
          {SAMPLE_LOCATIONS.map((spot) => <LocationCard key={spot.id} spot={spot} />)}
        </div>
      </section>

      <section className={sectionWrap}>
        <span className={sectionHeading}>Sample Player Mat (1 of 6 · {MAT_W_MM} × {MAT_H_MM}mm)</span>
        <div style={{ ["--u" as string]: `${Math.min(cardZoom, 1.05)}mm` }}>
          <PlayerMat company={COMPANIES[0]!} />
        </div>
      </section>
    </div>
  )
}

export default PreviewPage
