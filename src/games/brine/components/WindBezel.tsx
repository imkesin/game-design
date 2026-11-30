import { COLOR } from "~/games/brine/colors"
import { SuitShape } from "~/games/brine/components/SuitShape"
import { type Suit, SUITS } from "~/games/brine/suits"

/**
 * Radii in shares of the mark's radius `r`. The compass sits well inside its box so the wind's pointer
 * can run out past its own paper halo; on a card the tip stops about 1mm inside the trim. `outline` is
 * the slim paper edge the pointer keeps where it crosses the ring and the art.
 */
const BEZEL = { disc: 0.66, ring: 0.8, halo: 0.88, line: 0.04 }
const POINTER = { base: 0.68, tip: 1.12, half: 0.13, outline: 0.03 }

/** Clockwise from up, where each wind's tick sits on the ring. */
const ANGLE: Record<Suit, number> = { N: 0, E: 90, S: 180, W: 270 }

/**
 * The card's wind mark: the map's letter disc inside a thin compass ring whose tick for this wind is
 * a long solid pointer. Card only: on the map the plain disc reads better, like a subway bullet. It
 * draws its own paper halo, so the pointer can paint over it and out onto the art.
 */
export function WindBezel(
  { suit, cx, cy, r, halo = BEZEL.halo }: { suit: Suit; cx: number; cy: number; r: number; halo?: number }
) {
  const line = BEZEL.line * r
  const [half, base, tip] = [POINTER.half * r, -POINTER.base * r, -POINTER.tip * r]
  const turn = (s: Suit) => `translate(${cx} ${cy}) rotate(${ANGLE[s]})`
  return (
    <g>
      <circle cx={cx} cy={cy} r={halo * r} fill={COLOR.paper} />
      <circle cx={cx} cy={cy} r={BEZEL.ring * r} fill="none" stroke={COLOR.ink} strokeWidth={line} />
      {/* Outlines: a paper stroke painted first, twice the outline wide, so the fill covers its inner half. */}
      {SUITS.filter((s) => s !== suit).map((s) => (
        <rect
          key={s}
          x={-line}
          y={-(BEZEL.ring + 0.08) * r}
          width={2 * line}
          height={0.16 * r}
          transform={turn(s)}
          fill={COLOR.ink}
          stroke={COLOR.paper}
          strokeWidth={2 * POINTER.outline * r}
          paintOrder="stroke"
        />
      ))}
      <path
        d={`M ${-half} ${base} L 0 ${tip} L ${half} ${base} Z`}
        transform={turn(suit)}
        fill={COLOR.ink}
        stroke={COLOR.paper}
        strokeWidth={2 * POINTER.outline * r}
        strokeLinejoin="round"
        paintOrder="stroke"
      />
      <SuitShape suit={suit} cx={cx} cy={cy} r={BEZEL.disc * r} />
    </g>
  )
}
