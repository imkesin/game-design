import { COLOR } from "~/games/smugglers/colors"
import { CONTESTED_WITHIN, type Core, type CoreNode, CORES, sails } from "~/games/smugglers/core/cores"
import { css } from "~/generated/styled-system/css"

/**
 * Bottom-up step 1: the core triangle, one panel per candidate distance. Each island shows how many
 * rounds each side needs to reach it; islands both sides reach within 2 rounds are ringed (contested).
 */

const STEP = 46
const R = { start: 15, source: 15, stone: 6 }
const PAD = 24

const page = css({
  minHeight: "100vh",
  display: "grid",
  gridTemplateColumns: "minmax(0, 900px)",
  justifyContent: "center",
  alignContent: "start",
  gap: "20px",
  padding: "24px",
  background: "#404040"
})

const panel = css({
  display: "grid",
  gridTemplateAreas: `"title" "art" "note"`,
  gap: "8px",
  padding: "16px 20px",
  borderRadius: "8px",
  background: "white",
  color: "#4d4d4d"
})
const title = css({ gridArea: "title", fontFamily: "Georgia, serif", fontWeight: 700, fontSize: "18px" })
const note = css({ gridArea: "note", fontSize: "14px", lineHeight: 1.4 })

const LABEL: Record<string, string> = { hideaway: "Hideaway", portRoyal: "Port Royal", source: "Rich Source" }

function NodeArt({ node, s, n }: { node: CoreNode; s: number | undefined; n: number | undefined }) {
  const x = PAD + node.col * STEP
  const y = PAD + 18 + node.row * STEP
  const r = node.role === "stone" ? R.stone : node.role === "source" ? R.source : R.start
  const contested = s !== undefined && n !== undefined && s <= CONTESTED_WITHIN && n <= CONTESTED_WITHIN
  const fill = node.role === "stone" ? COLOR.paper : COLOR.land
  return (
    <g>
      {contested && (
        <circle cx={x} cy={y} r={r + 5} fill="none" stroke={COLOR.ink} strokeWidth={1.2} strokeDasharray="3 2" />
      )}
      <circle cx={x} cy={y} r={r} fill={fill} stroke={COLOR.ink} strokeWidth={node.role === "stone" ? 1 : 1.6} />
      {LABEL[node.role] && (
        <text
          x={x}
          y={y + 3.5}
          textAnchor="middle"
          fontSize={node.role === "source" ? 7 : 8}
          fontWeight={700}
          fill={COLOR.ink}
        >
          {node.role === "source" ? "Source" : LABEL[node.role]}
        </text>
      )}
      <text x={x} y={y + r + 14} textAnchor="middle" fontSize={8} fill={COLOR.ink}>
        S {s ?? "–"} · N {n ?? "–"}
      </text>
    </g>
  )
}

function CoreArt({ core }: { core: Core }) {
  const fromHideaway = sails(core, "hideaway")
  const fromPortRoyal = sails(core, "portRoyal")
  const pos = new Map(core.nodes.map((n) => [n.id, { x: PAD + n.col * STEP, y: PAD + 18 + n.row * STEP }]))
  const cols = Math.max(...core.nodes.map((n) => n.col))
  const width = PAD * 2 + cols * STEP
  return (
    <svg viewBox={`0 0 ${width} 80`} style={{ gridArea: "art", width: "100%", maxWidth: `${width * 2.2}px` }}>
      {core.lanes.map(([a, b]) => {
        const p = pos.get(a)!
        const q = pos.get(b)!
        return <line key={`${a}-${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={COLOR.lane} strokeWidth={1.2} />
      })}
      {core.nodes.map((node) => (
        <NodeArt key={node.id} node={node} s={fromHideaway.get(node.id)} n={fromPortRoyal.get(node.id)} />
      ))}
    </svg>
  )
}

export function CorePage() {
  return (
    <div className={page}>
      {CORES.map((core) => (
        <section key={core.id} className={panel}>
          <div className={title}>{core.title}</div>
          <CoreArt core={core} />
          <div className={note}>{core.note}</div>
        </section>
      ))}
    </div>
  )
}
