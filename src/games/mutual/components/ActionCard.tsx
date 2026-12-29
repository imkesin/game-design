import { ArrowRight, Building2, Flame, Shield, Sun, Trees, Wind, Zap } from "lucide-react"
import { ACTION_BUCKETS, type ActionBucket, type MultiUseCardDef } from "~/games/mutual/domain/decks"
import { css } from "~/generated/styled-system/css"

/**
 * Multi-use Action / Weather poker card (63×88mm trim, scaled via `--u`).
 * Laid out with CSS Grid (`grid-template-areas`):
 *   - `header`:  color-coded action bucket title + icon + card #
 *   - `action`:  crisp list of options inside the bucket
 *   - `wild`:    compact wild-fallback strip ("or play face-down for +$2")
 *   - `weather`: bottom Weather Pile half (Eastward Wind shift + Sun/Lightning + Row 1..6 strip)
 */

const cardRoot = css({
  width: "trimW",
  height: "trimH",
  boxSizing: "border-box",
  background: "#ffffff",
  border: "0.25mm solid #a8a29e",
  display: "grid",
  gridTemplateRows: "calc(10 * var(--u)) 1fr calc(5.5 * var(--u)) calc(26 * var(--u))",
  gridTemplateAreas: `"header" "action" "wild" "weather"`,
  overflow: "hidden",
  fontFamily: "system-ui, -apple-system, sans-serif",
  color: "#1c1917"
})

const headerArea = css({
  gridArea: "header",
  display: "grid",
  gridTemplateColumns: "calc(7 * var(--u)) 1fr auto",
  gridTemplateAreas: `"icon title num"`,
  alignItems: "center",
  gap: "calc(1.5 * var(--u))",
  padding: "0 calc(3 * var(--u))",
  borderBottom: "0.4mm solid"
})

const titleStack = css({
  gridArea: "title",
  display: "grid",
  gridTemplateRows: "auto auto",
  lineHeight: 1.05
})

const titleText = css({
  fontSize: "calc(3.4 * var(--u))",
  fontWeight: 800,
  letterSpacing: "0.02em",
  textTransform: "uppercase"
})

const subText = css({
  fontSize: "calc(2.0 * var(--u))",
  fontWeight: 600,
  opacity: 0.8
})

const cardNum = css({
  gridArea: "num",
  fontSize: "calc(2.0 * var(--u))",
  fontWeight: 700,
  opacity: 0.65,
  fontVariantNumeric: "tabular-nums"
})

const actionArea = css({
  gridArea: "action",
  display: "grid",
  alignContent: "center",
  gap: "calc(2 * var(--u))",
  padding: "calc(2.2 * var(--u)) calc(3 * var(--u))"
})

const optBlock = css({
  display: "grid",
  gridTemplateRows: "auto auto",
  gap: "calc(0.5 * var(--u))",
  padding: "calc(1.4 * var(--u)) calc(2 * var(--u))",
  borderRadius: "calc(1.2 * var(--u))",
  border: "0.25mm solid #e7e5e4",
  background: "#fafaf9"
})

const optName = css({
  fontSize: "calc(2.45 * var(--u))",
  fontWeight: 800,
  lineHeight: 1.1
})

const optDetail = css({
  fontSize: "calc(1.95 * var(--u))",
  lineHeight: 1.2,
  color: "#44403c"
})

const wildStrip = css({
  gridArea: "wild",
  display: "grid",
  placeItems: "center",
  fontSize: "calc(1.85 * var(--u))",
  fontWeight: 600,
  color: "#57534e",
  background: "#f5f5f4",
  borderTop: "0.25mm dashed #d6d3d1",
  borderBottom: "0.4mm solid #44403c"
})

const weatherArea = css({
  gridArea: "weather",
  display: "grid",
  gridTemplateColumns: "calc(19 * var(--u)) 1fr calc(9.5 * var(--u))",
  gridTemplateRows: "calc(4.5 * var(--u)) 1fr",
  gridTemplateAreas: `"wlabel wlabel wlabel" "wind event depth"`,
  padding: "calc(1.5 * var(--u)) calc(2.5 * var(--u)) calc(2 * var(--u))",
  gap: "calc(1.2 * var(--u)) calc(1.5 * var(--u))",
  alignItems: "center"
})

const weatherHeader = css({
  gridArea: "wlabel",
  display: "grid",
  gridTemplateColumns: "1fr auto",
  alignItems: "center",
  fontSize: "calc(1.85 * var(--u))",
  fontWeight: 800,
  letterSpacing: "0.08em",
  textTransform: "uppercase"
})

const windBox = css({
  gridArea: "wind",
  height: "100%",
  display: "grid",
  gridTemplateRows: "auto 1fr",
  placeItems: "center",
  borderRadius: "calc(1.5 * var(--u))",
  border: "0.3mm solid #cbd5e1",
  background: "#ffffff",
  padding: "calc(1 * var(--u))"
})

const windValueRow = css({
  display: "grid",
  gridAutoFlow: "column",
  alignItems: "center",
  gap: "calc(0.6 * var(--u))",
  fontSize: "calc(4.6 * var(--u))",
  fontWeight: 900,
  lineHeight: 1
})

const windTag = css({
  fontSize: "calc(1.65 * var(--u))",
  fontWeight: 700,
  textTransform: "uppercase",
  color: "#475569",
  display: "grid",
  gridAutoFlow: "column",
  alignItems: "center",
  gap: "calc(0.5 * var(--u))"
})

const eventBox = css({
  gridArea: "event",
  height: "100%",
  display: "grid",
  gridTemplateRows: "auto auto auto",
  placeItems: "center",
  borderRadius: "calc(1.5 * var(--u))",
  border: "0.35mm solid",
  padding: "calc(1 * var(--u))"
})

const eventBig = css({
  fontSize: "calc(3.4 * var(--u))",
  fontWeight: 900,
  lineHeight: 1.05
})

const eventSub = css({
  fontSize: "calc(1.7 * var(--u))",
  fontWeight: 700,
  textAlign: "center",
  lineHeight: 1.1
})

const depthTrack = css({
  gridArea: "depth",
  height: "100%",
  display: "grid",
  gridTemplateRows: "repeat(6, 1fr)",
  gap: "calc(0.45 * var(--u))"
})

const depthCell = css({
  display: "grid",
  placeItems: "center",
  fontSize: "calc(1.8 * var(--u))",
  fontWeight: 800,
  borderRadius: "calc(0.6 * var(--u))",
  border: "0.2mm solid #cbd5e1",
  lineHeight: 1
})

function BucketIcon({ bucket, color }: { bucket: ActionBucket; color: string }) {
  const style = { width: "calc(5.2 * var(--u))", height: "calc(5.2 * var(--u))", color }
  if (bucket === "underwrite") return <Building2 style={style} />
  if (bucket === "mitigate") return <Trees style={style} />
  if (bucket === "reinsure") return <Shield style={style} />
  return <Flame style={style} />
}

export function ActionCard({ card }: { card: MultiUseCardDef }) {
  const meta = ACTION_BUCKETS[card.action]
  const isLightning = card.weather === "lightning"
  const weatherBg = isLightning ? "#fef2f2" : "#fffbeb"
  const weatherAccent = isLightning ? "#b91c1c" : "#b45309"
  const weatherBorder = isLightning ? "#fca5a5" : "#fcd34d"

  return (
    <div className={cardRoot}>
      <div
        className={headerArea}
        style={{ background: meta.tint, borderBottomColor: meta.border }}
      >
        <div style={{ gridArea: "icon", display: "grid", placeItems: "center" }}>
          <BucketIcon bucket={card.action} color={meta.accent} />
        </div>
        <div className={titleStack}>
          <span className={titleText} style={{ color: meta.accent }}>
            {meta.title}
          </span>
          <span className={subText} style={{ color: meta.accent }}>
            {meta.subtitle}
          </span>
        </div>
        <span className={cardNum}>{card.id}</span>
      </div>

      <div className={actionArea}>
        {meta.options.map((opt) => (
          <div key={opt.name} className={optBlock}>
            <span className={optName} style={{ color: meta.accent }}>
              {opt.name}
            </span>
            <span className={optDetail}>{opt.detail}</span>
          </div>
        ))}
      </div>

      <div className={wildStrip}>Wild ($2 + $1/in pile): Face-down → Weather · Any action</div>

      <div className={weatherArea} style={{ background: weatherBg }}>
        <div className={weatherHeader} style={{ color: weatherAccent }}>
          <span>1. Move → 2. Event</span>
          <span>{isLightning ? "Spark on 2 Trees" : "Grow (+Slide E)"}</span>
        </div>

        <div className={windBox}>
          <span className={windTag}>
            <Wind style={{ width: "calc(2.3 * var(--u))", height: "calc(2.3 * var(--u))" }} />
            1. East
          </span>
          <span className={windValueRow} style={{ color: card.wind >= 3 ? "#b91c1c" : "#0f172a" }}>
            <ArrowRight style={{ width: "calc(3.4 * var(--u))", height: "calc(3.4 * var(--u))" }} />
            {card.wind}
          </span>
        </div>

        <div
          className={eventBox}
          style={{ background: "#ffffff", borderColor: weatherBorder, color: weatherAccent }}
        >
          {isLightning ?
            <Zap style={{ width: "calc(5.4 * var(--u))", height: "calc(5.4 * var(--u))", fill: "#fef08a" }} /> :
            <Sun style={{ width: "calc(5.4 * var(--u))", height: "calc(5.4 * var(--u))", fill: "#fde68a" }} />}
          <span className={eventBig}>Row {card.row}</span>
          <span className={eventSub}>
            {isLightning ? "Lightning" : card.wind >= 3 ? "High Pressure" : "Sunshine"}
          </span>
        </div>

        <div className={depthTrack}>
          {[1, 2, 3, 4, 5, 6].map((r) => {
            const active = r === card.row
            return (
              <div
                key={r}
                className={depthCell}
                style={{
                  background: active ? weatherAccent : "#ffffff",
                  color: active ? "#ffffff" : "#94a3b8",
                  borderColor: active ? weatherAccent : "#e2e8f0"
                }}
              >
                {r}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
