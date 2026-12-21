import { type ResourceId, RESOURCES } from "~/games/confluence/domain/resources"
import { css } from "~/generated/styled-system/css"

/**
 * 1:1 physical-scale resource tokens rendered in card-unit millimetres (`--u`).
 *
 * Exact outer inked bounds mirror the 3 : 2 : 1 physical proportions:
 *   - Small (G/B/Y, val 2):   8.0 × 8.0mm rounded square
 *   - Medium (O/P, val 3):    12.0 × 12.0mm rounded square
 *   - High (W, val 6):        12.0 × 24.0mm rounded column
 *   - Prosperity (★, val 6):  spiky black 10-point starburst
 *
 * Single cubes (count === 1) render as clean silhouettes with no numeral;
 * counts of 2+ inscribe a centered integer using `dy="0.35em"` (half cap-height).
 */

const tokenBox = css({
  display: "block",
  flex: "none"
})

export function ResourceToken({
  resource,
  count,
  scale = 1
}: {
  resource: ResourceId
  /** Integer cube count rendered centered inside the shape (omitted when 1 or undefined). */
  count?: number
  scale?: number
}) {
  const spec = RESOURCES[resource]
  const label = count !== undefined ? `${count} ${spec.name}` : spec.name
  const showCount = count !== undefined && count > 1

  if (spec.tier === "small") {
    const size = 8 * scale
    return (
      <svg
        className={tokenBox}
        style={{ width: `calc(${size} * var(--u))`, height: `calc(${size} * var(--u))` }}
        viewBox="0 0 32 32"
        aria-label={label}
      >
        <rect
          x="1.3"
          y="1.3"
          width="29.4"
          height="29.4"
          rx="4.4"
          fill={spec.fill}
          stroke={spec.stroke}
          strokeWidth="2.6"
        />
        {showCount && (
          <text
            x="16"
            y="16"
            dy="0.35em"
            textAnchor="middle"
            fill={spec.ink}
            fontSize="19"
            fontWeight="800"
            fontFamily="system-ui, -apple-system, sans-serif"
          >
            {count}
          </text>
        )}
      </svg>
    )
  }

  if (spec.tier === "medium") {
    const size = 12 * scale
    return (
      <svg
        className={tokenBox}
        style={{ width: `calc(${size} * var(--u))`, height: `calc(${size} * var(--u))` }}
        viewBox="0 0 36 36"
        aria-label={label}
      >
        <rect
          x="1.2"
          y="1.2"
          width="33.6"
          height="33.6"
          rx="4.8"
          fill={spec.fill}
          stroke={spec.stroke}
          strokeWidth="2.4"
        />
        {showCount && (
          <text
            x="18"
            y="18"
            dy="0.35em"
            textAnchor="middle"
            fill={spec.ink}
            fontSize="20"
            fontWeight="800"
            fontFamily="system-ui, -apple-system, sans-serif"
          >
            {count}
          </text>
        )}
      </svg>
    )
  }

  // Tier 3 — White High Column (fluted classical column, exact 12.0 × 24.0mm outer bounding box).
  const w = 12 * scale
  const h = 24 * scale
  return (
    <svg
      className={tokenBox}
      style={{ width: `calc(${w} * var(--u))`, height: `calc(${h} * var(--u))` }}
      viewBox="0 0 36 72"
      aria-label={label}
    >
      <rect
        x="1.2"
        y="1.2"
        width="33.6"
        height="6.4"
        rx="1.6"
        fill={spec.fill}
        stroke={spec.stroke}
        strokeWidth="2.4"
      />
      <rect
        x="4.2"
        y="7.6"
        width="27.6"
        height="56.8"
        fill={spec.fill}
        stroke={spec.stroke}
        strokeWidth="2.4"
      />
      <rect
        x="1.2"
        y="64.4"
        width="33.6"
        height="6.4"
        rx="1.6"
        fill={spec.fill}
        stroke={spec.stroke}
        strokeWidth="2.4"
      />
      <line x1="8.8" y1="11" x2="8.8" y2="61" stroke="#d4d4d4" strokeWidth="1.3" />
      <line x1="27.2" y1="11" x2="27.2" y2="61" stroke="#d4d4d4" strokeWidth="1.3" />
      {showCount && (
        <text
          x="18"
          y="36"
          dy="0.35em"
          textAnchor="middle"
          fill={spec.ink}
          fontSize="22"
          fontWeight="800"
          fontFamily="system-ui, -apple-system, sans-serif"
        >
          {count}
        </text>
      )}
    </svg>
  )
}

function starburstPoints(spikes: number, outerR: number, innerR: number, cx = 26, cy = 26): string {
  const pts: string[] = []
  for (let i = 0; i < spikes * 2; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / spikes
    const radius = i % 2 === 0 ? outerR : innerR
    const x = cx + Math.cos(angle) * radius
    const y = cy + Math.sin(angle) * radius
    pts.push(`${x.toFixed(2)},${y.toFixed(2)}`)
  }
  return pts.join(" ")
}

const PROSPERITY_STARBURST = starburstPoints(10, 24.2, 17.6)

/**
 * Retained Prosperity token (`★ = 6 VP`).
 * Solid spiky black 10-point starburst — distinct in both color and silhouette
 * from all 6 knowledge cubes, with a bold centered white count inside.
 */
export function ProsperityMedallion({ count, size = 18.6 }: { count: number; size?: number }) {
  return (
    <svg
      className={tokenBox}
      style={{ width: `calc(${size} * var(--u))`, height: `calc(${size} * var(--u))` }}
      viewBox="0 0 52 52"
      aria-label={`${count} Prosperity`}
    >
      <polygon
        points={PROSPERITY_STARBURST}
        fill="#18181b"
        stroke="#09090b"
        strokeWidth="1.2"
        strokeLinejoin="miter"
      />
      <text
        x="26"
        y="26"
        dy="0.35em"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="19"
        fontWeight="900"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        {count}
      </text>
    </svg>
  )
}
