import type { Card } from "~/games/brine/cards/decks"
import { COLOR } from "~/games/brine/colors"
import { CARD_MARKS, CORNER } from "~/games/brine/components/cardMarks"
import { WindBezel } from "~/games/brine/components/WindBezel"
import { css } from "~/generated/styled-system/css"

/**
 * One card at trim size (63×88 in `--u`). A 16mm corner mark top-left with the name beside it in an
 * 8mm band; the cost sits under the mark. The art is one rectangle laid underneath: the mark and the
 * coin sit on it in paper wells, so the art seems to flow around them. The ability strip is a fixed
 * height so every card tucks under the ship mat to the same depth. Smuggler cards have a light grey
 * face, the Navy's stay white (2026-11-29), so whose card it is reads at a glance.
 */

const frame = css({
  boxSizing: "border-box",
  width: "calc(63 * var(--u))",
  height: "calc(88 * var(--u))",
  display: "grid",
  gridTemplateColumns: "calc(16 * var(--u)) minmax(0, 1fr)",
  gridTemplateRows: "calc(8 * var(--u)) calc(8 * var(--u)) auto minmax(0, 1fr) calc(20 * var(--u))",
  gridTemplateAreas: `"wind name" "wind ." "cost ." ". ." "ability ability"`,
  columnGap: "calc(2.5 * var(--u))",
  padding: "calc(2 * var(--u))",
  outlineWidth: "0.2mm",
  outlineStyle: "solid",
  outlineColor: "#737373",
  overflow: "hidden"
})

// Spans every row from under the name to above the ability strip, gap included.
const artCell = css({
  gridColumn: "1 / -1",
  gridRow: "2 / 5",
  marginBottom: "calc(2 * var(--u))",
  borderRadius: "calc(1.5 * var(--u))"
})

// The outline in the card's background colour is the halo that cuts the badge out of the art.
const halo = css({
  zIndex: 1,
  borderRadius: "50%",
  outlineWidth: "calc(0.9 * var(--u))",
  outlineStyle: "solid"
})

// Above the art. A wind draws its own well (`WindBezel`), so its pointer can paint over it.
const windCell = css({ gridArea: "wind", zIndex: 1, display: "grid", placeItems: "center" })

const nameCell = css({
  gridArea: "name",
  lineHeight: "calc(8 * var(--u))",
  textAlign: "right",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
  fontFamily: "Georgia, serif",
  fontWeight: 700,
  fontSize: "calc(3.2 * var(--u))",
  textTransform: "uppercase",
  letterSpacing: "0.05em"
})

const costCell = css({
  gridArea: "cost",
  justifySelf: "start",
  marginTop: "calc(2 * var(--u))",
  width: "calc(9 * var(--u))",
  height: "calc(9 * var(--u))",
  display: "grid",
  placeItems: "center"
})

const coin = css({
  boxSizing: "border-box",
  width: "calc(8 * var(--u))",
  height: "calc(8 * var(--u))",
  borderWidth: "calc(0.5 * var(--u))",
  borderStyle: "solid",
  display: "grid",
  placeItems: "center",
  fontFamily: "Charter, 'Times New Roman', serif",
  fontVariantNumeric: "lining-nums",
  fontWeight: 700,
  fontSize: "calc(4.5 * var(--u))",
  lineHeight: 1
})

const abilityCell = css({
  gridArea: "ability",
  display: "grid",
  placeItems: "center",
  textAlign: "center",
  paddingInline: "calc(2 * var(--u))",
  fontFamily: "sans-serif",
  fontSize: "calc(3.2 * var(--u))",
  lineHeight: 1.3
})

/** The corner mark: a wind's compass, or the card's own mark (a drop-in from `marks/` when there is one). */
function Mark({ card, color }: { card: Card; color: string }) {
  if (card.kind === "wind") {
    return (
      <svg viewBox="0 0 20 20" width="100%" height="100%" overflow="visible">
        <WindBezel suit={card.suit} cx={10} cy={10} r={10} halo={CORNER.well / (CORNER.box / 2)} />
      </svg>
    )
  }
  const Icon = CARD_MARKS[card.kind]
  return <Icon color={color} />
}

type Look = { name: string; cost?: number | undefined; ability?: string | undefined }

function look(card: Card): Look {
  switch (card.kind) {
    case "wind":
      return { name: card.name, cost: card.cost, ability: card.ability }
    case "skull":
      return { name: "Skull", ability: "Hold: no move, no action. More: TBD." }
    case "anchor":
      return { name: "Anchor", ability: "Stay put. Tuck 1 played Wind. Return the rest to hand. No action." }
  }
}

// Smuggler face (2026-11-29): solid grey to 10% into the art zone, white from 90% of it, so the bottom
// of every card, smuggler or Navy, is dark text on white. The art zone runs 10–64mm down. The grey is
// the darkest that keeps the white name at 4.7:1 contrast.
const ART = { top: 10, height: 54 }
const SMUGGLER_FACE = `linear-gradient(to bottom, ${COLOR.lane} calc(${
  ART.top + 0.1 * ART.height
} * var(--u)), ${COLOR.paper} calc(${ART.top + 0.9 * ART.height} * var(--u)))`

export function CardFace({ card }: { card: Card }) {
  const { name, cost, ability } = look(card)
  const smuggler = card.navy !== true
  const color = COLOR.ink
  const ring = { background: COLOR.paper, outlineColor: COLOR.paper }
  const wellBehind =
    `radial-gradient(circle calc(${CORNER.well} * var(--u)) at center, ${COLOR.paper} 100%, transparent 100%)`
  return (
    <div className={frame} style={{ background: smuggler ? SMUGGLER_FACE : COLOR.paper, color }}>
      <div className={artCell} style={{ background: COLOR.land }} />
      <div className={windCell} style={card.kind === "wind" ? undefined : { background: wellBehind }}>
        <Mark card={card} color={color} />
      </div>
      <div className={nameCell} style={smuggler ? { color: COLOR.paper } : undefined}>{name}</div>
      {cost !== undefined && (
        <div className={costCell}>
          <div className={`${coin} ${halo}`} style={{ ...ring, borderColor: color }}>{cost}</div>
        </div>
      )}
      <div className={abilityCell}>{ability}</div>
    </div>
  )
}
