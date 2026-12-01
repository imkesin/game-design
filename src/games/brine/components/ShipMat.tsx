import { Lock } from "lucide-react"
import { COLOR } from "~/games/brine/colors"
import { CARD_MARKS, CORNER } from "~/games/brine/components/cardMarks"
import { MAT, MAT_COLUMNS, MAT_GUTTER, MAT_WIDTH } from "~/games/brine/components/matSize"
import { WindBezel } from "~/games/brine/components/WindBezel"
import { type Suit, SUITS } from "~/games/brine/suits"
import { css } from "~/generated/styled-system/css"

/**
 * A smuggler's ship mat (2026-11-30), in `--u` mm. Four wind columns in one row (N E S W, clockwise
 * round the rose), each one sleeved card wide, so tableau cards tuck under the bottom edge in their
 * wind's column with only the 20mm ability strip showing. Hold and deadliness run along the top.
 */

/** Open hold slots, then the ones a hull upgrade unlocks (counts are placeholders). */
const HOLD = { open: 3, locked: 2 }
const DEADLINESS = 10

const frame = css({
  boxSizing: "border-box",
  display: "grid",
  gridTemplateRows: "calc(22 * var(--u)) minmax(0, 1fr)",
  gridTemplateAreas: `"hold hold dead dead" "N E S W"`,
  background: "white",
  outlineWidth: "0.25mm",
  outlineStyle: "solid",
  outlineColor: "#737373"
})

const band = css({
  display: "grid",
  gridAutoFlow: "column",
  justifyContent: "start",
  alignItems: "center",
  gap: "calc(1.5 * var(--u))",
  paddingInline: "calc(5 * var(--u))"
})

const icon = css({ width: "calc(9 * var(--u))", height: "calc(9 * var(--u))", display: "grid" })

const slot = css({
  boxSizing: "border-box",
  width: "calc(11 * var(--u))",
  height: "calc(11 * var(--u))",
  borderRadius: "calc(1.5 * var(--u))",
  borderWidth: "calc(0.5 * var(--u))",
  display: "grid",
  placeItems: "center"
})

const step = css({
  boxSizing: "border-box",
  width: "calc(8.5 * var(--u))",
  height: "calc(8.5 * var(--u))",
  borderRadius: "50%",
  borderWidth: "calc(0.35 * var(--u))",
  borderStyle: "solid",
  display: "grid",
  placeItems: "center",
  fontFamily: "Georgia, serif",
  fontWeight: 700,
  fontSize: "calc(3.6 * var(--u))",
  lineHeight: 1
})

/**
 * A column's tuck slot (mm): a short trapezoid standing on the tuck edge, its base exactly a sleeve
 * wide. Its top edge runs through the wind mark's centre, so the mark sits half in, half above.
 */
const SLOT = { height: 10, inset: 4, line: 0.35 }

const column = css({ display: "grid", gridTemplateRows: "minmax(0, 1fr) auto", gridTemplateAreas: `"." "slot"` })

/**
 * The wind's tuck slot, filled like a card's art with the card's own wind mark in a paper well (same
 * `WindBezel`, same 16mm box), so mat and card read as one. Its base marks where the card's edges go;
 * the bottom side is the mat's own edge, so it isn't stroked.
 */
function TuckSlot({ suit }: { suit: Suit }) {
  const { col } = MAT
  const { height, inset, line } = SLOT
  const mark = CORNER.box
  const top = mark / 2
  const total = top + height
  return (
    <svg
      viewBox={`0 0 ${col} ${total}`}
      overflow="visible"
      style={{ gridArea: "slot", width: `calc(${col} * var(--u))`, height: `calc(${total} * var(--u))` }}
    >
      <path
        d={`M 0 ${total} L ${inset} ${top} L ${col - inset} ${top} L ${col} ${total}`}
        fill={COLOR.land}
        stroke={COLOR.lane}
        strokeWidth={line}
        strokeLinejoin="round"
      />
      <svg x={(col - mark) / 2} y={0} width={mark} height={mark} viewBox="0 0 20 20" overflow="visible">
        <WindBezel suit={suit} cx={10} cy={10} r={10} halo={CORNER.well / (CORNER.box / 2)} />
      </svg>
    </svg>
  )
}

export function ShipMat() {
  const Skull = CARD_MARKS.skull
  return (
    <div
      className={frame}
      style={{
        width: `calc(${MAT_WIDTH} * var(--u))`,
        height: `calc(${MAT.height} * var(--u))`,
        gridTemplateColumns: MAT_COLUMNS,
        columnGap: MAT_GUTTER
      }}
    >
      <div className={band} style={{ gridArea: "hold" }}>
        {Array.from(
          { length: HOLD.open },
          (_, i) => <div key={`o${i}`} className={slot} style={{ borderStyle: "solid", borderColor: COLOR.ink }} />
        )}
        {Array.from(
          { length: HOLD.locked },
          (_, i) => (
            <div key={`l${i}`} className={slot} style={{ borderStyle: "dashed", borderColor: COLOR.muted }}>
              <Lock width="50%" height="50%" color={COLOR.muted} strokeWidth={2} />
            </div>
          )
        )}
      </div>
      <div className={band} style={{ gridArea: "dead", justifyContent: "end" }}>
        <div className={icon}>
          <Skull color={COLOR.ink} />
        </div>
        {Array.from(
          { length: DEADLINESS + 1 },
          (_, n) => <div key={n} className={step} style={{ borderColor: COLOR.ink, color: COLOR.ink }}>{n}</div>
        )}
      </div>
      {SUITS.map((suit) => (
        <div key={suit} className={column} style={{ gridArea: suit }}>
          <TuckSlot suit={suit} />
        </div>
      ))}
    </div>
  )
}
