import { ProsperityMedallion, ResourceToken } from "~/games/confluence/components/ResourceToken"
import {
  cardDisplayName,
  ERAS,
  formatMathSummary,
  type ResourceGroup,
  RESOURCES,
  type ResourceTier,
  sortResourceGroups,
  type StructureCard
} from "~/games/confluence/domain/resources"
import { css, cx } from "~/generated/styled-system/css"
import { Guides } from "~/shared/components/Guides"

/**
 * Landscape poker converter card (88×63mm trim, 94×69mm full bleed).
 *
 * Universal token layout rule:
 *   - Tokens are arranged left-to-right into ordered tier columns:
 *       Small (8mm) -> Medium (12mm) -> Large (24mm) -> VP (★)
 *   - Multiple colors of the same size stack top-to-bottom in strict order:
 *       Yellow -> Green -> Blue (Small) · Orange -> Purple (Medium)
 *   - All columns, tokens, and the conversion arrow are vertically centered.
 *   - Alternative (`OR`) inputs split into two centered columns separated by a
 *     thin diagonal slash with a white-knockout upright `OR` label.
 */

export type CardVariant = "bleed" | "trim"

const TIER_ORDER: readonly ResourceTier[] = ["small", "medium", "high"]

const cardFrame = css({
  position: "relative",
  boxSizing: "border-box",
  background: "#ffffff",
  color: "#171717",
  overflow: "hidden",
  display: "grid",
  gridTemplateColumns: "var(--gutter) 1fr var(--gutter)",
  gridTemplateRows: "var(--gutter) auto calc(2.4 * var(--u)) 1fr var(--gutter)",
  gridTemplateAreas: `
    ". .      ."
    ". header ."
    ". .      ."
    ". stage  ."
    ". .      ."
  `
})

const bleedFrame = css({
  width: "cardH",
  height: "cardW",
  "--gutter": "calc(6 * var(--u))"
})

const trimFrame = css({
  width: "trimH",
  height: "trimW",
  "--gutter": "calc(3 * var(--u))",
  outlineWidth: "0.2mm",
  outlineStyle: "solid",
  outlineColor: "#a3a3a3"
})

const headerGrid = css({
  gridArea: "header",
  display: "grid",
  gridTemplateColumns: "1fr auto",
  gridTemplateRows: "auto auto",
  gridTemplateAreas: `
    "title era"
    "math  era"
  `,
  alignItems: "start",
  columnGap: "calc(2.4 * var(--u))",
  rowGap: "calc(1 * var(--u))"
})

const titleText = css({
  gridArea: "title",
  fontSize: "calc(4.3 * var(--u))",
  fontWeight: 900,
  textTransform: "uppercase",
  letterSpacing: "0.04em",
  lineHeight: 1.05,
  color: "#0f172a",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis"
})

const mathText = css({
  gridArea: "math",
  fontSize: "calc(3.1 * var(--u))",
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
  fontWeight: 700,
  fontVariantNumeric: "tabular-nums",
  lineHeight: 1.05,
  color: "#475569"
})

const eraNumeral = css({
  gridArea: "era",
  alignSelf: "start",
  fontFamily: "Georgia, \"Times New Roman\", serif",
  fontSize: "calc(4.3 * var(--u))",
  fontWeight: 800,
  letterSpacing: "0.02em",
  lineHeight: 1.05,
  color: "#0f172a"
})

const starterBadge = css({
  gridArea: "era",
  alignSelf: "start",
  display: "grid",
  placeItems: "center",
  paddingInline: "calc(2 * var(--u))",
  paddingBlock: "calc(0.9 * var(--u))",
  borderRadius: "calc(1.2 * var(--u))",
  background: "#0f172a",
  color: "#ffffff",
  fontSize: "calc(3.4 * var(--u))",
  fontWeight: 900,
  letterSpacing: "0.04em",
  lineHeight: 1
})

const zeroInput = css({
  fontSize: "calc(11 * var(--u))",
  fontWeight: 900,
  lineHeight: 1,
  color: "#94a3b8",
  fontVariantNumeric: "tabular-nums"
})

// --- Open Equation Stage ---

// Keeps the arrow centered (37 | 8 | 37mm) for normal outputs while allowing
// 3-column hybrid outputs (e.g. Medium | Large | VP) to claim extra room smoothly.
const stageGrid = css({
  gridArea: "stage",
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) calc(8 * var(--u)) minmax(calc(37 * var(--u)), auto)",
  gridTemplateAreas: `"input arrow output"`,
  alignItems: "center",
  justifyItems: "center",
  minHeight: 0
})

const inputArea = css({
  gridArea: "input",
  display: "grid",
  placeItems: "center",
  width: "100%",
  height: "100%"
})

const arrowArea = css({
  gridArea: "arrow",
  display: "grid",
  placeItems: "center"
})

const outputArea = css({
  gridArea: "output",
  display: "grid",
  placeItems: "center",
  width: "100%",
  height: "100%"
})

// --- Tier-Column Layout ---

const columnsRow = css({
  display: "grid",
  gridAutoFlow: "column",
  alignItems: "center",
  justifyContent: "center",
  columnGap: "calc(2 * var(--u))"
})

const tierColumn = css({
  display: "grid",
  alignContent: "center",
  justifyItems: "center",
  rowGap: "calc(1.8 * var(--u))"
})

const orInputGrid = css({
  display: "grid",
  gridTemplateColumns: "auto calc(9.5 * var(--u)) auto",
  gridTemplateAreas: `"optA slash optB"`,
  alignItems: "center",
  justifyItems: "center"
})

const orOptA = css({
  gridArea: "optA",
  display: "grid",
  placeItems: "center"
})

const orSlashArea = css({
  gridArea: "slash",
  display: "grid",
  placeItems: "center"
})

const orOptB = css({
  gridArea: "optB",
  display: "grid",
  placeItems: "center"
})

function TierColumns({
  groups,
  prosperity = 0
}: {
  groups: readonly ResourceGroup[]
  prosperity?: number
}) {
  const sorted = sortResourceGroups(groups)
  const columns = TIER_ORDER.map((tier) => sorted.filter((g) => RESOURCES[g.resource].tier === tier)).filter((col) =>
    col.length > 0
  )

  const hasVP = prosperity > 0
  if (columns.length === 0 && !hasVP) return null

  const vpSize = columns.length === 0 ? 20.4 : 17.6

  return (
    <div className={columnsRow}>
      {columns.map((col) => (
        <div key={RESOURCES[col[0]!.resource].tier} className={tierColumn}>
          {col.map((g) => <ResourceToken key={g.resource} resource={g.resource} count={g.count} />)}
        </div>
      ))}
      {hasVP && (
        <div className={tierColumn}>
          <ProsperityMedallion count={prosperity} size={vpSize} />
        </div>
      )}
    </div>
  )
}

/** Centered diagonal slash with upright white-knockout `OR` label. */
function OrSlashDivider() {
  return (
    <svg
      style={{
        display: "block",
        width: "calc(6 * var(--u))",
        height: "calc(10.5 * var(--u))",
        pointerEvents: "none"
      }}
      viewBox="0 0 24 42"
      aria-label="or"
    >
      <line
        x1="18.5"
        y1="2"
        x2="5.5"
        y2="40"
        stroke="#94a3b8"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect x="3" y="13.5" width="18" height="15" fill="#ffffff" />
      <text
        x="12"
        y="21"
        dy="0.35em"
        textAnchor="middle"
        fill="#64748b"
        fontSize="7.6"
        fontWeight="800"
        letterSpacing="0.06em"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        OR
      </text>
    </svg>
  )
}

/** Compact, chunky solid conversion arrow. */
function ConversionArrow() {
  return (
    <svg
      style={{ width: "calc(6.4 * var(--u))", height: "calc(6.4 * var(--u))" }}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        d="M2.5 9.2 H12.2 V4.8 L21.5 12 L12.2 19.2 V14.8 H2.5 Z"
        fill="#0f172a"
      />
    </svg>
  )
}

export function ConverterCard({
  card,
  variant = "bleed",
  showGuides = false,
  showMath = true
}: {
  card: StructureCard
  variant?: CardVariant
  showGuides?: boolean
  showMath?: boolean
}) {
  const era = ERAS[card.era]
  const prosperity = card.prosperity ?? 0
  const isStarter = card.era === 0
  const badgeText = card.badge ?? era.roman

  const hasAltInputs = card.altInputs !== undefined && card.altInputs.length > 0

  return (
    <div className={cx(cardFrame, variant === "bleed" ? bleedFrame : trimFrame)}>
      <header className={headerGrid}>
        <div className={titleText}>{cardDisplayName(card)}</div>
        {showMath && <div className={mathText}>{formatMathSummary(card)}</div>}
        <div className={isStarter ? starterBadge : eraNumeral} aria-label={era.label}>
          {badgeText}
        </div>
      </header>

      <main className={stageGrid}>
        <div className={inputArea}>
          {card.inputs.length === 0
            ? <span className={zeroInput} aria-label="Zero input">0</span>
            : hasAltInputs
            ? (
              <div className={orInputGrid}>
                <div className={orOptA}>
                  <TierColumns groups={card.inputs} />
                </div>
                <div className={orSlashArea}>
                  <OrSlashDivider />
                </div>
                <div className={orOptB}>
                  <TierColumns groups={card.altInputs!} />
                </div>
              </div>
            )
            : <TierColumns groups={card.inputs} />}
        </div>

        <div className={arrowArea}>
          <ConversionArrow />
        </div>

        <div className={outputArea}>
          <TierColumns groups={card.outputs} prosperity={prosperity} />
        </div>
      </main>

      {variant === "bleed" && showGuides && <Guides />}
    </div>
  )
}
