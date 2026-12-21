import { useEffect, useState } from "react"
import { ERA1_CARDS } from "~/games/confluence/cards/era1Deck"
import { specimenDeck } from "~/games/confluence/cards/specimenDeck"
import { ConverterCard } from "~/games/confluence/components/ConverterCard"
import { PlayerMat } from "~/games/confluence/components/PlayerMat"
import { ProsperityMedallion, ResourceToken } from "~/games/confluence/components/ResourceToken"
import { FACTIONS, factionStarterCard } from "~/games/confluence/domain/factions"
import {
  cardDisplayName,
  type Era,
  ERAS,
  formatMathSummary,
  RESOURCE_ORDER,
  RESOURCES
} from "~/games/confluence/domain/resources"
import { css } from "~/generated/styled-system/css"
import { ZoomControl } from "~/shared/components/ZoomControl"

/**
 * Interactive card-design workbench preview.
 *   - Top inspector shows any single specimen card at full-bleed (94×69mm) with
 *     optional trim/safe guides and a toggleable playtest math footer.
 *   - Resource legend verifies the compressed height hierarchy & pillar symbols.
 *   - Era I / II / III specimen grids show every card side by side at trim size.
 */

const page = css({
  minHeight: "100vh",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "24px",
  padding: "24px"
})

const controlsRow = css({
  display: "flex",
  alignItems: "center",
  gap: "12px",
  flexWrap: "wrap",
  justifyContent: "center"
})

const togglePill = css({
  display: "flex",
  alignItems: "center",
  gap: "8px",
  padding: "12px 16px",
  borderRadius: "8px",
  background: "#262626",
  color: "#e5e5e5",
  fontSize: "14px",
  userSelect: "none"
})

const select = css({
  background: "#262626",
  color: "#e5e5e5",
  border: "1px solid #404040",
  borderRadius: "6px",
  padding: "6px 10px",
  fontSize: "14px"
})

const heading = css({
  color: "#a3a3a3",
  fontSize: "12px",
  fontWeight: 700,
  letterSpacing: "0.16em",
  textTransform: "uppercase"
})

const legendBar = css({
  display: "flex",
  alignItems: "flex-end",
  gap: "20px",
  flexWrap: "wrap",
  justifyContent: "center",
  padding: "16px 24px",
  borderRadius: "10px",
  background: "#ffffff",
  color: "#171717"
})

const legendItem = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "6px",
  fontSize: "11px",
  fontWeight: 700,
  color: "#334155"
})

const cardGrid = css({
  display: "flex",
  gap: "14px",
  alignItems: "flex-start",
  flexWrap: "wrap",
  justifyContent: "center",
  maxWidth: "1500px"
})

const banner = css({
  maxWidth: "760px",
  padding: "8px 14px",
  borderRadius: "6px",
  border: "1px solid #525252",
  background: "#262626",
  color: "#d4d4d4",
  fontSize: "12px",
  textAlign: "center"
})

const linkRow = css({
  display: "grid",
  gridAutoFlow: "column",
  gap: "20px",
  alignItems: "center",
  justifyContent: "center"
})

const link = css({
  color: "#e5e5e5",
  fontSize: "14px",
  textDecoration: "underline"
})

const factionSection = css({
  display: "grid",
  justifyItems: "center",
  gap: "16px",
  width: "100%",
  maxWidth: "1500px"
})

const factionPairGrid = css({
  display: "grid",
  gridAutoFlow: "row",
  gap: "16px",
  justifyItems: "center"
})

const factionPair = css({
  display: "grid",
  gridTemplateColumns: "auto auto",
  gridTemplateAreas: `"card mat"`,
  alignItems: "center",
  gap: "14px"
})

const ALL_PREVIEW_CARDS = [...ERA1_CARDS, ...specimenDeck]
const SPECIMEN_ERAS: readonly Era[] = [2, 3]

export function PreviewPage() {
  const [zoom, setZoom] = useState(2.2)
  const [showGuides, setShowGuides] = useState(true)
  const [showMath, setShowMath] = useState(true)
  const [selectedId, setSelectedId] = useState(ALL_PREVIEW_CARDS[0]?.id)
  const selected = ALL_PREVIEW_CARDS.find((c) => c.id === selectedId) ?? ALL_PREVIEW_CARDS[0]

  useEffect(() => {
    document.documentElement.style.setProperty("--u", `${zoom}mm`)
  }, [zoom])

  return (
    <div className={page}>
      <div className={controlsRow}>
        <ZoomControl
          zoom={zoom}
          onZoom={setZoom}
          showGuides={showGuides}
          onToggleGuides={setShowGuides}
        />
        <label className={togglePill}>
          <input
            type="checkbox"
            checked={showMath}
            onChange={(e) => setShowMath(e.target.checked)}
          />
          Playtest math
        </label>
        <select
          className={select}
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
        >
          {ALL_PREVIEW_CARDS.map((c) => (
            <option key={c.id} value={c.id}>
              {ERAS[c.era].label} — {cardDisplayName(c)} ({formatMathSummary(c)})
            </option>
          ))}
        </select>
      </div>

      <div className={banner}>
        <strong>Deck status:</strong> Era I (24 cards) reflects the v1 baseline from{" "}
        <code>Card Design Workbench</code>. Era II &amp; III remain layout specimens with temporary placeholder outputs.
      </div>

      <div className={linkRow}>
        <a className={link} href="/confluence/print/mats">
          Print player mats (6×4" · 2/sheet) →
        </a>
        <a className={link} href="/confluence/print/starters">
          Print starter cards (#1–#8 · 1 sheet) →
        </a>
        <a className={link} href="/confluence/print/era1">
          Print Era I deck (24 cards · 3×3) →
        </a>
        <a className={link} href="/confluence/print/cards">
          Print Era II–III specimens (12 cards · 3×3) →
        </a>
      </div>

      <section className={factionSection}>
        <span className={heading}>
          Ordered Factions (#1–#8) — 0 → 6 Starter Card + 6×4" Player Mat
        </span>
        <div className={factionPairGrid}>
          {FACTIONS.map((faction) => (
            <div key={faction.number} className={factionPair}>
              <ConverterCard
                card={factionStarterCard(faction)}
                variant="trim"
                showMath={showMath}
              />
              <PlayerMat faction={faction} />
            </div>
          ))}
        </div>
      </section>

      {selected !== undefined && (
        <ConverterCard
          card={selected}
          variant="bleed"
          showGuides={showGuides}
          showMath={showMath}
        />
      )}

      <span className={heading}>Token Scale &amp; Silhouette Legend</span>
      <div className={legendBar}>
        {RESOURCE_ORDER.map((id) => {
          const spec = RESOURCES[id]
          return (
            <div key={id} className={legendItem}>
              <ResourceToken resource={id} count={1} scale={0.65} />
              <span>
                {spec.code} ({spec.value}) · {spec.pillar}
              </span>
            </div>
          )
        })}
        <div className={legendItem}>
          <ProsperityMedallion count={1} size={9.5} />
          <span>★ (6) · Prosperity (Retained)</span>
        </div>
      </div>

      <div
        style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}
      >
        <span className={heading}>
          Era I v1 Baseline — {ERA1_CARDS.length} cards
        </span>
        <div className={cardGrid}>
          {ERA1_CARDS.map((card) => (
            <ConverterCard
              key={card.id}
              card={card}
              variant="trim"
              showMath={showMath}
            />
          ))}
        </div>
      </div>

      {SPECIMEN_ERAS.map((era) => {
        const cards = specimenDeck.filter((c) => c.era === era)
        return (
          <div
            key={era}
            style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}
          >
            <span className={heading}>
              {ERAS[era].label} Layout Specimens (Placeholder Outputs) — {cards.length} cards
            </span>
            <div className={cardGrid}>
              {cards.map((card) => (
                <ConverterCard
                  key={card.id}
                  card={card}
                  variant="trim"
                  showMath={showMath}
                />
              ))}
            </div>
          </div>
        )
      })}

      <div className={linkRow}>
        <a className={link} href="/confluence/print/mats">
          Print player mats (6×4" · 2/sheet) →
        </a>
        <a className={link} href="/confluence/print/starters">
          Print starter cards (#1–#8 · 1 sheet) →
        </a>
        <a className={link} href="/confluence/print/era1">
          Print Era I deck (24 cards · 3×3) →
        </a>
        <a className={link} href="/confluence/print/cards">
          Print Era II–III specimens (12 cards · 3×3) →
        </a>
      </div>
    </div>
  )
}

export default PreviewPage
