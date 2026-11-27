import { Anchor, Eye, Skull } from "lucide-react"
import type { ReactNode } from "react"
import type { Card } from "~/games/brine/cards/decks"
import { COLOR } from "~/games/brine/colors"
import { SuitShape } from "~/games/brine/components/SuitShape"
import { css } from "~/generated/styled-system/css"

/**
 * One card at trim size (63×88 in `--u`). Corner badges carry the identity so a fanned hand reads
 * from any corner; the centre repeats it large.
 */

const frame = css({
  boxSizing: "border-box",
  width: "calc(63 * var(--u))",
  height: "calc(88 * var(--u))",
  display: "grid",
  gridTemplateColumns: "calc(13 * var(--u)) 1fr calc(13 * var(--u))",
  gridTemplateRows: "calc(13 * var(--u)) 1fr calc(13 * var(--u))",
  gridTemplateAreas: `"tl . tr" "mid mid mid" "bl . br"`,
  padding: "calc(3 * var(--u))",
  outlineWidth: "0.2mm",
  outlineStyle: "solid",
  outlineColor: "#737373",
  overflow: "hidden"
})

const corner = css({ display: "grid", placeItems: "center", padding: "calc(1.5 * var(--u))" })
const flipped = css({ transform: "rotate(180deg)" })

const mid = css({
  gridArea: "mid",
  display: "grid",
  gridTemplateRows: "1fr auto auto",
  gridTemplateAreas: `"art" "title" "sub"`,
  placeItems: "center",
  rowGap: "calc(1 * var(--u))",
  paddingBlock: "calc(2 * var(--u))"
})

const art = css({ gridArea: "art", width: "70%", height: "100%", display: "grid", placeItems: "center" })

const title = css({
  gridArea: "title",
  fontFamily: "Georgia, serif",
  fontWeight: 700,
  fontSize: "calc(6 * var(--u))",
  letterSpacing: "0.08em",
  textTransform: "uppercase"
})

const sub = css({
  gridArea: "sub",
  fontFamily: "sans-serif",
  fontSize: "calc(3 * var(--u))",
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  opacity: 0.75
})

function Mark({ card, color }: { card: Card; color: string }) {
  switch (card.kind) {
    case "suit":
      return (
        <svg viewBox="0 0 20 20" width="100%" height="100%">
          <SuitShape suit={card.suit} cx={10} cy={10} r={9} />
        </svg>
      )
    // Placeholder skull until the real SVG lands.
    case "miss":
      return <Skull width="100%" height="100%" color={color} strokeWidth={1.6} />
    case "anchor":
      return <Anchor width="100%" height="100%" color={color} strokeWidth={1.6} />
    case "intercept":
      return <Eye width="100%" height="100%" color={color} strokeWidth={1.6} />
  }
}

function look(card: Card): { background: string; color: string; title?: string; sub?: string } {
  switch (card.kind) {
    case "suit":
      return { background: COLOR.paper, color: COLOR.ink }
    case "miss":
      return { background: COLOR.paper, color: COLOR.ink, title: "Miss" }
    case "anchor":
      return { background: COLOR.paper, color: COLOR.ink, title: "Anchor" }
    case "intercept":
      return { background: COLOR.ink, color: COLOR.paper, title: "Intercept", sub: "Instant" }
  }
}

export function CardFace({ card }: { card: Card }) {
  const { background, color, title: name, sub: subtitle } = look(card)
  const badge = (area: string, flip: boolean): ReactNode => (
    <div className={`${corner} ${flip ? flipped : ""}`} style={{ gridArea: area }}>
      <Mark card={card} color={color} />
    </div>
  )
  return (
    <div className={frame} style={{ background, color }}>
      {badge("tl", false)}
      {badge("tr", false)}
      <div className={mid}>
        <div className={art}>
          <Mark card={card} color={color} />
        </div>
        {name && <div className={title}>{name}</div>}
        {subtitle && <div className={sub}>{subtitle}</div>}
      </div>
      {badge("bl", true)}
      {badge("br", true)}
    </div>
  )
}
