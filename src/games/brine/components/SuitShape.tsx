import { COLOR } from "~/games/brine/colors"
import type { Suit } from "~/games/brine/suits"

/**
 * A suit chip centred on (cx, cy): a solid disc of radius `r` with the suit's letter knocked out.
 * `halo` draws only the paper disc (with its stroke), for breaking a lane around the chip.
 */
export function SuitShape(
  { suit, cx, cy, r, halo }: { suit: Suit; cx: number; cy: number; r: number; halo?: number }
) {
  if (halo !== undefined) {
    return <circle cx={cx} cy={cy} r={r} fill={COLOR.paper} stroke={COLOR.paper} strokeWidth={halo * 2} />
  }
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={COLOR.ink} />
      <text
        x={cx}
        y={cy}
        fill={COLOR.paper}
        fontFamily="Georgia, serif"
        fontWeight={700}
        fontSize={r * 1.25}
        textAnchor="middle"
        dominantBaseline="central"
      >
        {suit}
      </text>
    </g>
  )
}
