import { COLOR } from "~/games/brine/colors"
import { CONSTRAINTS } from "~/games/brine/gen/constraints"
import type { GeneratedMap, GeneratorOutput, Role } from "~/games/brine/gen/graph"
import data from "~/games/brine/gen/maps.json"
import { css } from "~/generated/styled-system/css"

/** Generated maps by island count (`npm run brine:gen`). Topology and rough placement only: no suits yet. */

const OUT = data as unknown as GeneratorOutput

const SIZE = 360
const PAD = 34
const R = { named: 17, filler: 8 }
/** Gap between the two lines of a two-way pair. */
const PAIR = 4.5

const page = css({
  minHeight: "100vh",
  display: "grid",
  gridTemplateColumns: "minmax(0, 1600px)",
  justifyContent: "center",
  alignContent: "start",
  gap: "24px",
  padding: "24px",
  background: "#404040",
  color: "#4d4d4d"
})

const panel = css({
  display: "grid",
  gridTemplateAreas: `"intro" "rules"`,
  gap: "8px",
  padding: "16px 20px",
  borderRadius: "8px",
  background: "white",
  fontSize: "14px",
  lineHeight: 1.45
})

const size = css({
  display: "grid",
  gridTemplateAreas: `"head" "maps"`,
  gap: "12px"
})
const sizeHead = css({ gridArea: "head", color: "white", fontFamily: "Georgia, serif", fontSize: "20px" })
const mapsRow = css({
  gridArea: "maps",
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
  gap: "16px"
})

const card = css({
  display: "grid",
  gridTemplateAreas: `"art" "stats"`,
  gap: "6px",
  padding: "12px",
  borderRadius: "8px",
  background: "white",
  fontSize: "12px",
  lineHeight: 1.4
})
const stats = css({
  gridArea: "stats",
  display: "grid",
  gridTemplateColumns: "auto 1fr",
  columnGap: "10px"
})
const statKey = css({ color: "#a3a3a3" })

const LABEL: Record<Exclude<Role, "filler">, string> = {
  hideaway: "Hideaway",
  portRoyal: "Port Royal",
  sugar: "Sugar",
  rum: "Rum",
  spice: "Spice",
  market: "Market"
}

function MapArt({ map }: { map: GeneratedMap }) {
  const xs = map.xy.map(([x]) => x)
  const ys = map.xy.map(([, y]) => y)
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const k = (SIZE - 2 * PAD) / Math.max(x1 - x0, y1 - y0, 1e-6)
  const pos = map.xy.map(([x, y]) =>
    [
      PAD + (x - x0) * k + (SIZE - 2 * PAD - (x1 - x0) * k) / 2,
      PAD + (y - y0) * k + (SIZE - 2 * PAD - (y1 - y0) * k) / 2
    ] as const
  )
  const radius = (i: number) => map.roles[i] === "filler" ? R.filler : R.named
  const laneSet = new Set(map.lanes.map(([a, b]) => `${a}>${b}`))
  const markerId = `head-${map.seed}`

  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} style={{ gridArea: "art", width: "100%" }}>
      <defs>
        <marker
          id={markerId}
          viewBox="0 0 10 10"
          refX={9}
          refY={5}
          markerWidth={7}
          markerHeight={7}
          markerUnits="userSpaceOnUse"
          orient="auto"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill={COLOR.lane} />
        </marker>
      </defs>
      {map.lanes.map(([a, b]) => {
        const [px, py] = pos[a]!
        const [qx, qy] = pos[b]!
        const len = Math.hypot(qx - px, qy - py)
        const ux = (qx - px) / len
        const uy = (qy - py) / len
        // Two-way pairs keep to starboard: each line shifts right of its own heading.
        const off = laneSet.has(`${b}>${a}`) ? PAIR : 0
        const ox = -uy * off
        const oy = ux * off
        const ra = Math.sqrt(radius(a) ** 2 - off ** 2)
        const rb = Math.sqrt(radius(b) ** 2 - off ** 2) + 2
        return (
          <line
            key={`${a}>${b}`}
            x1={px + ux * ra + ox}
            y1={py + uy * ra + oy}
            x2={qx - ux * rb + ox}
            y2={qy - uy * rb + oy}
            stroke={COLOR.lane}
            strokeWidth={1.4}
            markerEnd={`url(#${markerId})`}
          />
        )
      })}
      {pos.map(([x, y], i) => {
        const role = map.roles[i]!
        return (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r={radius(i)}
              fill={role === "filler" ? COLOR.paper : COLOR.land}
              stroke={COLOR.ink}
              strokeWidth={role === "filler" ? 1 : 1.6}
            />
            {role !== "filler" && (
              <text
                x={x}
                y={y + 3 - (LABEL[role].split(" ").length - 1) * 4.5}
                textAnchor="middle"
                fontSize={Math.min(
                  8.5,
                  (2 * R.named - 5) / (Math.max(...LABEL[role].split(" ").map((w) => w.length)) * 0.6)
                )}
                fontWeight={700}
                fill={COLOR.ink}
              >
                {LABEL[role].split(" ").map((word, i) => <tspan key={word} x={x} dy={i ? 9 : 0}>{word}</tspan>)}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

function Stats({ map }: { map: GeneratedMap }) {
  const m = map.metrics
  const fillers = map.roles.filter((r) => r === "filler").length
  const exits = [2, 3, 4].map((d) => `${m.exits.filter((e) => e === d).length}×${d}`).join(" ")
  const rows: [string, string][] = [
    ["islands", `${map.n} (${fillers} filler)`],
    ["lanes", `${m.lanes} one-way · ${m.corridors} corridors · ${m.twoWay} two-way pairs`],
    ["crossings", String(m.crossings)],
    ["exits", exits],
    [
      "entries",
      [1, 2, 3, 4, 5, 6].map((d) => [d, m.entries.filter((e) => e === d).length]).filter(([, c]) => c).map(([d, c]) =>
        `${c}×${d}`
      ).join(" ")
    ],
    ["Hideaway ↔ Port Royal", `${m.hideawayToPortRoyal} / ${m.portRoyalToHideaway} hops`],
    ["reach 1/2/3", `Smugglers ${m.reach.smugglers.join("/")} · Navy ${m.reach.navy.join("/")} of ${map.n - 1}`],
    ["loops", `Sugar ${m.loops.sugar} · Rum ${m.loops.rum} · Spice ${m.loops.spice}`],
    [
      "by market (no bases)",
      `Sugar ${m.marketLoops.sugar.join("/")} · Rum ${m.marketLoops.rum.join("/")} · Spice ${
        m.marketLoops.spice.join("/")
      }`
    ],
    [
      "via a base",
      `Sugar ${m.viaBaseLoops.sugar} · Rum ${m.viaBaseLoops.rum} · Spice ${m.viaBaseLoops.spice}`
    ],
    ["wish score", `${map.score} (seed ${map.seed})`]
  ]
  return (
    <div className={stats}>
      {rows.map(([k, v]) => [
        <span key={`${k}-k`} className={statKey}>{k}</span>,
        <span key={`${k}-v`}>{v}</span>
      ])}
    </div>
  )
}

export function GenPage() {
  const { params } = OUT
  return (
    <div className={page}>
      <section className={panel}>
        <div style={{ gridArea: "intro" }}>
          <strong>Generated maps.</strong> {params.restarts} searches per island count ({params.iterations}{" "}
          steps each, seed{" "}
          {params.seed}); the best few that meet every rule. Lines are one-way lanes; a two-way pair is drawn as two
          parallel lines. Unlabeled dots are fillers. Positions are rough: the arrangement is what matters.
        </div>
        <ul style={{ gridArea: "rules", margin: 0, paddingLeft: "18px" }}>
          {CONSTRAINTS.map((c) => (
            <li key={c.id}>
              <strong>{c.kind === "rule" ? "Rule" : "Wish"}</strong> {c.label}
            </li>
          ))}
        </ul>
      </section>
      {OUT.sizes.map((s) => (
        <section key={s.n} className={size}>
          <h2 className={sizeHead}>
            {s.n} islands · graph rules met {s.graphSolved}/{s.restarts} · all rules met {s.solved}/{s.restarts}
          </h2>
          <div className={mapsRow}>
            {s.maps.map((m) => (
              <figure key={m.seed} className={card} style={{ margin: 0 }}>
                <MapArt map={m} />
                <Stats map={m} />
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
