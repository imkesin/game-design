import { COLOR } from "~/games/brine/colors"
import type { Suit } from "~/games/brine/suits"

/**
 * A suit chip centred on (cx, cy): a solid disc of radius `r` with the suit's letter knocked out.
 */
export function SuitShape(
  { suit, cx, cy, r }: { suit: Suit; cx: number; cy: number; r: number }
) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={COLOR.ink} />
      <text
        x={cx}
        y={cy}
        fill={COLOR.paper}
        fontFamily="Georgia, serif"
        fontWeight={700}
        fontSize={(r * 4) / 3}
        textAnchor="middle"
        dominantBaseline="central"
      >
        {suit}
      </text>
    </g>
  )
}
