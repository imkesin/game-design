import { COLOR } from "~/games/smugglers/colors"
import { corners } from "~/games/smugglers/suitGeometry"
import type { Mark } from "~/games/smugglers/suits"

/** A suit's shape (or grey's bar) centred on (cx, cy), upright; sizes in `suitGeometry`. */
export function SuitShape(
  { suit, cx, cy, r, fill = COLOR.ink, stroke = COLOR.ink, strokeWidth = 0 }: {
    suit: Mark
    fill?: string
    cx: number
    cy: number
    r: number
    stroke?: string
    strokeWidth?: number
  }
) {
  const common = { fill, stroke, strokeWidth, strokeLinejoin: "round" as const }
  if (suit === "circle") return <circle cx={cx} cy={cy} r={r} {...common} />
  // The grey bar keeps its rounded ends.
  if (suit === "grey") {
    return <rect x={cx - r} y={cy - r * 0.3} width={r * 2} height={r * 0.6} rx={r * 0.3} {...common} />
  }
  const points = corners(suit, r).map((c) => `${cx + c.x},${cy + c.y}`)
  return <polygon points={points.join(" ")} {...common} />
}
