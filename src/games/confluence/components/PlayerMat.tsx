import { ResourceToken } from "~/games/confluence/components/ResourceToken"
import { type Faction, factionDisplayName } from "~/games/confluence/domain/factions"
import { sortResourceGroups } from "~/games/confluence/domain/resources"
import { css } from "~/generated/styled-system/css"
import { AID_TRIM_H_MM, AID_TRIM_W_MM } from "~/shared/print/cardSize"

/**
 * 6" × 4" (152.4 × 101.6mm) landscape player mat.
 *
 * Follows the game-wide left-to-right flow (setup on the left, trade tray on the right):
 *   - Shared top baseline row: Faction title (left) aligned with muted tray label (right).
 *   - Left rail (50mm): Open room for future asymmetric special rules above a fixed-height
 *     bottom-left Setup box (label above the box, scaled-down cubes pointing into the tray).
 *   - Right zone (~90.4mm): Dedicated To Trade tray with per-color decay reminder.
 */

export const MAT_W_MM = AID_TRIM_W_MM
export const MAT_H_MM = AID_TRIM_H_MM

const SETUP_TOKEN_SCALE = 0.7

const matFrame = css({
  position: "relative",
  boxSizing: "border-box",
  background: "#ffffff",
  color: "#171717",
  overflow: "hidden",
  outlineWidth: "0.2mm",
  outlineStyle: "solid",
  outlineColor: "#a3a3a3",
  display: "grid",
  gridTemplateColumns: "calc(4 * var(--u)) calc(50 * var(--u)) calc(4 * var(--u)) 1fr calc(4 * var(--u))",
  gridTemplateRows:
    "calc(4 * var(--u)) auto calc(2.2 * var(--u)) calc(2.8 * var(--u)) 1fr auto calc(1.6 * var(--u)) calc(13 * var(--u)) calc(4 * var(--u))",
  gridTemplateAreas: `
    ". .          . .      ."
    ". title      . trayId ."
    ". rule       . .      ."
    ". .          . tray   ."
    ". power      . tray   ."
    ". setupLabel . tray   ."
    ". .          . tray   ."
    ". setupBox   . tray   ."
    ". .          . .      ."
  `
})

const factionTitle = css({
  gridArea: "title",
  alignSelf: "baseline",
  fontSize: "calc(4.6 * var(--u))",
  fontWeight: 900,
  textTransform: "uppercase",
  letterSpacing: "0.04em",
  lineHeight: 1,
  color: "#171717",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis"
})

const headerRule = css({
  gridArea: "rule",
  alignSelf: "end",
  borderBottomWidth: "calc(0.35 * var(--u))",
  borderBottomStyle: "solid",
  borderBottomColor: "#d4d4d4"
})

const trayTitle = css({
  gridArea: "trayId",
  alignSelf: "baseline",
  justifySelf: "end",
  fontSize: "calc(3.1 * var(--u))",
  fontWeight: 800,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
  color: "#a3a3a3",
  lineHeight: 1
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
  paddingBottom: "calc(3 * var(--u))",
  minHeight: 0
})

const powerHeading = css({
  gridArea: "heading",
  fontSize: "calc(2.2 * var(--u))",
  fontWeight: 800,
  letterSpacing: "0.09em",
  textTransform: "uppercase",
  color: "#737373"
})

const powerBody = css({
  gridArea: "body",
  fontSize: "calc(2.7 * var(--u))",
  lineHeight: 1.32,
  color: "#262626"
})

const setupLabel = css({
  gridArea: "setupLabel",
  alignSelf: "end",
  fontSize: "calc(2.4 * var(--u))",
  fontWeight: 800,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
  color: "#a3a3a3",
  lineHeight: 1
})

const setupBox = css({
  gridArea: "setupBox",
  display: "grid",
  gridTemplateColumns: "1fr auto",
  gridTemplateAreas: `"tokens arrow"`,
  alignItems: "center",
  columnGap: "calc(2.4 * var(--u))",
  paddingInline: "calc(3 * var(--u))",
  borderRadius: "calc(2 * var(--u))",
  borderWidth: "calc(0.3 * var(--u))",
  borderStyle: "solid",
  borderColor: "#d4d4d4",
  background: "#fafafa"
})

const setupTokens = css({
  gridArea: "tokens",
  display: "grid",
  gridAutoFlow: "column",
  alignItems: "center",
  justifyContent: "start",
  columnGap: "calc(1.8 * var(--u))"
})

const setupArrow = css({
  gridArea: "arrow",
  display: "grid",
  placeItems: "center"
})

const trayZone = css({
  gridArea: "tray",
  display: "grid",
  gridTemplateRows: "1fr auto",
  gridTemplateAreas: `
    "floor"
    "footer"
  `,
  padding: "calc(2.8 * var(--u)) calc(3.4 * var(--u))",
  borderRadius: "calc(2.4 * var(--u))",
  borderWidth: "calc(0.45 * var(--u))",
  borderStyle: "dashed",
  borderColor: "#737373",
  background: "#fafafa",
  minHeight: 0
})

const trayFloor = css({
  gridArea: "floor",
  minHeight: 0
})

const trayFooter = css({
  gridArea: "footer",
  paddingTop: "calc(2 * var(--u))",
  borderTopWidth: "calc(0.25 * var(--u))",
  borderTopStyle: "solid",
  borderTopColor: "#e5e5e5",
  fontSize: "calc(2.25 * var(--u))",
  fontWeight: 600,
  lineHeight: 1.25,
  color: "#525252"
})

function SetupArrow() {
  return (
    <svg
      style={{ width: "calc(3.8 * var(--u))", height: "calc(3.8 * var(--u))" }}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        d="M3 10 H13 V6 L21 12 L13 18 V14 H3 Z"
        fill="#737373"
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
      <div className={factionTitle}>{factionDisplayName(faction)}</div>
      <div className={headerRule} aria-hidden="true" />
      <div className={trayTitle}>To Trade</div>

      <section className={powerBox} aria-label="Faction special rule">
        {faction.specialRule !== undefined && (
          <>
            <div className={powerHeading}>Special Rule</div>
            <div className={powerBody}>{faction.specialRule}</div>
          </>
        )}
      </section>

      <div className={setupLabel}>Setup Only</div>
      <section className={setupBox} aria-label="Setup Only starting resources">
        <div className={setupTokens}>
          {starting.map((g) => (
            <ResourceToken key={g.resource} resource={g.resource} count={g.count} scale={SETUP_TOKEN_SCALE} />
          ))}
        </div>
        <div className={setupArrow}>
          <SetupArrow />
        </div>
      </section>

      <section className={trayZone} aria-label="To Trade zone">
        <div className={trayFloor} />

        <footer className={trayFooter}>
          End of Confluence: keep half of each color (rounded down). Discard untraded blueprints.
        </footer>
      </section>
    </div>
  )
}
