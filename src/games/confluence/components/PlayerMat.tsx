import { ResourceToken } from "~/games/confluence/components/ResourceToken"
import { type Faction, factionDisplayName, factionPlayerBadge } from "~/games/confluence/domain/factions"
import { sortResourceGroups } from "~/games/confluence/domain/resources"
import { css } from "~/generated/styled-system/css"
import { AID_TRIM_H_MM, AID_TRIM_W_MM } from "~/shared/print/cardSize"

/**
 * 6" × 4" (152.4 × 101.6mm) landscape player mat.
 *
 * Follows the game-wide left-to-right flow (input/setup on the left, output on the right):
 *   - Left rail (50mm): Faction badge & name, one-time Round 1 starting resources,
 *     and open room reserved for future asymmetric special rules.
 *   - Right zone (~90.4mm): Dedicated Outbox trading tray with per-color decay reminder.
 */

export const MAT_W_MM = AID_TRIM_W_MM
export const MAT_H_MM = AID_TRIM_H_MM

const matFrame = css({
  position: "relative",
  boxSizing: "border-box",
  background: "#ffffff",
  color: "#0f172a",
  overflow: "hidden",
  outlineWidth: "0.2mm",
  outlineStyle: "solid",
  outlineColor: "#a3a3a3",
  display: "grid",
  gridTemplateColumns: "calc(4 * var(--u)) calc(50 * var(--u)) calc(4 * var(--u)) 1fr calc(4 * var(--u))",
  gridTemplateRows: "calc(4 * var(--u)) 1fr calc(4 * var(--u))",
  gridTemplateAreas: `
    ". .    . .      ."
    ". rail . outbox ."
    ". .    . .      ."
  `
})

const leftRail = css({
  gridArea: "rail",
  display: "grid",
  gridTemplateRows: "auto auto 1fr",
  gridTemplateAreas: `
    "identity"
    "setup"
    "power"
  `,
  rowGap: "calc(3.2 * var(--u))",
  minHeight: 0
})

const identityGrid = css({
  gridArea: "identity",
  display: "grid",
  gridTemplateColumns: "auto 1fr",
  gridTemplateRows: "auto auto",
  gridTemplateAreas: `
    "num title"
    "num meta"
  `,
  columnGap: "calc(2.4 * var(--u))",
  rowGap: "calc(0.6 * var(--u))",
  alignItems: "center",
  paddingBottom: "calc(2.4 * var(--u))",
  borderBottomWidth: "calc(0.35 * var(--u))",
  borderBottomStyle: "solid",
  borderBottomColor: "#cbd5e1"
})

const factionNum = css({
  gridArea: "num",
  display: "grid",
  placeItems: "center",
  minWidth: "calc(10 * var(--u))",
  height: "calc(10 * var(--u))",
  paddingInline: "calc(1.6 * var(--u))",
  borderRadius: "calc(1.6 * var(--u))",
  background: "#0f172a",
  color: "#ffffff",
  fontSize: "calc(4.4 * var(--u))",
  fontWeight: 900,
  letterSpacing: "0.02em",
  lineHeight: 1
})

const factionTitle = css({
  gridArea: "title",
  fontSize: "calc(4.4 * var(--u))",
  fontWeight: 900,
  textTransform: "uppercase",
  letterSpacing: "0.04em",
  lineHeight: 1.05,
  color: "#0f172a",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis"
})

const factionMeta = css({
  gridArea: "meta",
  fontSize: "calc(2.4 * var(--u))",
  fontWeight: 700,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "#64748b",
  lineHeight: 1.1
})

const setupCard = css({
  gridArea: "setup",
  display: "grid",
  gridTemplateColumns: "1fr auto",
  gridTemplateRows: "auto auto",
  gridTemplateAreas: `
    "label  label"
    "tokens arrow"
  `,
  rowGap: "calc(2.2 * var(--u))",
  columnGap: "calc(2 * var(--u))",
  alignItems: "center",
  padding: "calc(2.6 * var(--u)) calc(3 * var(--u))",
  borderRadius: "calc(2 * var(--u))",
  borderWidth: "calc(0.3 * var(--u))",
  borderStyle: "solid",
  borderColor: "#cbd5e1",
  background: "#f8fafc"
})

const setupLabel = css({
  gridArea: "label",
  fontSize: "calc(2.3 * var(--u))",
  fontWeight: 800,
  letterSpacing: "0.09em",
  textTransform: "uppercase",
  color: "#475569",
  lineHeight: 1.1
})

const setupTokens = css({
  gridArea: "tokens",
  display: "grid",
  gridAutoFlow: "column",
  alignItems: "center",
  justifyContent: "start",
  columnGap: "calc(2 * var(--u))"
})

const setupArrow = css({
  gridArea: "arrow",
  display: "grid",
  placeItems: "center"
})

const powerBox = css({
  gridArea: "power",
  display: "grid",
  gridTemplateRows: "auto 1fr",
  gridTemplateAreas: `
    "heading"
    "body"
  `,
  rowGap: "calc(1.4 * var(--u))",
  alignContent: "start",
  minHeight: 0
})

const powerHeading = css({
  gridArea: "heading",
  fontSize: "calc(2.2 * var(--u))",
  fontWeight: 800,
  letterSpacing: "0.09em",
  textTransform: "uppercase",
  color: "#64748b"
})

const powerBody = css({
  gridArea: "body",
  fontSize: "calc(2.7 * var(--u))",
  lineHeight: 1.32,
  color: "#1e293b"
})

const outboxZone = css({
  gridArea: "outbox",
  display: "grid",
  gridTemplateRows: "auto 1fr auto",
  gridTemplateAreas: `
    "header"
    "floor"
    "footer"
  `,
  padding: "calc(3 * var(--u)) calc(3.4 * var(--u))",
  borderRadius: "calc(2.4 * var(--u))",
  borderWidth: "calc(0.45 * var(--u))",
  borderStyle: "dashed",
  borderColor: "#64748b",
  background: "#f8fafc",
  minHeight: 0
})

const outboxHeader = css({
  gridArea: "header",
  display: "grid",
  gridTemplateColumns: "1fr auto",
  gridTemplateAreas: `"title tag"`,
  alignItems: "baseline",
  columnGap: "calc(2 * var(--u))"
})

const outboxTitle = css({
  gridArea: "title",
  fontSize: "calc(4.4 * var(--u))",
  fontWeight: 900,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "#0f172a",
  lineHeight: 1
})

const outboxTag = css({
  gridArea: "tag",
  fontSize: "calc(2.2 * var(--u))",
  fontWeight: 700,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "#64748b",
  lineHeight: 1
})

const outboxFloor = css({
  gridArea: "floor",
  minHeight: 0
})

const outboxFooter = css({
  gridArea: "footer",
  paddingTop: "calc(2 * var(--u))",
  borderTopWidth: "calc(0.25 * var(--u))",
  borderTopStyle: "solid",
  borderTopColor: "#e2e8f0",
  fontSize: "calc(2.25 * var(--u))",
  fontWeight: 600,
  lineHeight: 1.25,
  color: "#475569"
})

function SetupArrow() {
  return (
    <svg
      style={{ width: "calc(4.6 * var(--u))", height: "calc(4.6 * var(--u))" }}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        d="M3 10 H13 V6 L21 12 L13 18 V14 H3 Z"
        fill="#64748b"
      />
    </svg>
  )
}

export function PlayerMat({ faction }: { faction: Faction }) {
  const starting = sortResourceGroups(faction.startingResources)

  return (
    <div
      className={matFrame}
      style={{
        width: `calc(${MAT_W_MM} * var(--u))`,
        height: `calc(${MAT_H_MM} * var(--u))`
      }}
    >
      <aside className={leftRail}>
        <header className={identityGrid}>
          <div className={factionNum}>#{faction.number}</div>
          <div className={factionTitle}>{factionDisplayName(faction)}</div>
          <div className={factionMeta}>{factionPlayerBadge(faction)} · Setup + Outbox</div>
        </header>

        <section className={setupCard} aria-label="Round 1 starting resources">
          <div className={setupLabel}>Round 1 Setup → Outbox</div>
          <div className={setupTokens}>
            {starting.map((g) => <ResourceToken key={g.resource} resource={g.resource} count={g.count} />)}
          </div>
          <div className={setupArrow}>
            <SetupArrow />
          </div>
        </section>

        <section className={powerBox} aria-label="Faction special rule">
          {faction.specialRule !== undefined && (
            <>
              <div className={powerHeading}>Special Rule</div>
              <div className={powerBody}>{faction.specialRule}</div>
            </>
          )}
        </section>
      </aside>

      <section className={outboxZone} aria-label="Outbox trading zone">
        <header className={outboxHeader}>
          <div className={outboxTitle}>Outbox</div>
          <div className={outboxTag}>Trade Only</div>
        </header>

        <div className={outboxFloor} />

        <footer className={outboxFooter}>
          End of Confluence: keep half of each color (rounded down). Discard untraded blueprints.
        </footer>
      </section>
    </div>
  )
}
