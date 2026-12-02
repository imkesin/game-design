import { type PointerEvent, useEffect, useMemo, useRef, useState } from "react"
import { coastRings, ringsToPath } from "~/games/brine/hexmap/coast"
import {
  BOARD,
  HEXES,
  latticeDistance,
  type Merges,
  nearestVertex,
  STEP,
  SHEET_SIZE,
  SUBDIVISIONS,
  VERTEX_BY_KEY,
  vertexKey,
  VERTICES
} from "~/games/brine/hexmap/lattice"
import {
  geoDelta,
  geoMatrix,
  type GeoWindow,
  PRESETS,
  rasterize,
  REGION_PATH,
  toGeo
} from "~/games/brine/hexmap/realMap"
import { type HexMapSpec, SAVED, savedLand } from "~/games/brine/hexmap/spec"
import {
  clampOffset,
  type CornerOffsets,
  cornerPoint,
  CORNERS,
  hexEdges,
  hexKind,
  shapeAt,
  shapes as warpShapes,
  validAround
} from "~/games/brine/hexmap/warp"
import type { Pt } from "~/shared/map/geometry"
import { css } from "~/generated/styled-system/css"

/**
 * Hex-board experiment editor. Paint land on the fine triangular lattice (each dot is a corner of the
 * small triangles that tile every hex); coastlines are traced from it. Hexes label themselves: sea,
 * coast (sailable), land (no water). Merge tool: click a clipped edge hex to cycle which neighbour it
 * joins. Real map: drag and scroll a window onto real coastlines (Indonesia + Philippines) until the
 * board looks right; switching to any other tool keeps it as painted land. Move corners: drag a hex
 * corner (up to half a hex radius) to bend its borders; alt-click puts it back. Save writes
 * `hexmap/hexmap.json` through the dev server.
 */

type Tool = "land" | "sea" | "merge" | "corners" | "real"

const TOOL_NAMES: Record<Tool, string> = {
  land: "Paint land",
  sea: "Paint sea",
  merge: "Merge slivers",
  corners: "Move corners",
  real: "Real map"
}

/** Zoom the window by `factor`, keeping the real point under `p` where it is. */
function zoomAt(w: GeoWindow, p: Pt, factor: number): GeoWindow {
  const [lon, lat] = toGeo(w, p[0], p[1])
  const next = { ...w, km: Math.min(2500, Math.max(60, w.km * factor)) }
  const [lon2, lat2] = toGeo(next, p[0], p[1])
  return { ...next, lon: next.lon + lon - lon2, lat: next.lat + lat - lat2 }
}

const STATUS_KEY = "brine:hexmap-save-status"
const GREY = { dark: "#4d4d4d", mid: "#737373", light: "#a3a3a3", faint: "#d4d4d4" }

const page = css({
  minHeight: "100vh",
  display: "grid",
  gridTemplateAreas: `"toolbar" "canvas"`,
  gridTemplateRows: "auto 1fr",
  justifyItems: "center",
  gap: "12px",
  padding: "12px",
  background: "#404040"
})
const toolbar = css({
  gridArea: "toolbar",
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "14px",
  padding: "8px 14px",
  borderRadius: "8px",
  background: "#262626",
  color: "#e5e5e5",
  fontSize: "13px"
})
const group = css({ display: "flex", alignItems: "center", gap: "6px" })
const button = css({
  padding: "2px 10px",
  borderRadius: "4px",
  border: "1px solid #525252",
  background: "#404040",
  color: "#e5e5e5",
  cursor: "pointer",
  _disabled: { opacity: 0.4, cursor: "default" }
})
const active = css({ background: "#e5e5e5", color: "#262626" })
const input = css({ width: "64px", background: "#404040", color: "#e5e5e5", border: "1px solid #525252", borderRadius: "4px" })
const canvas = css({ gridArea: "canvas", background: "white", touchAction: "none", cursor: "crosshair" })

function readStatus() {
  try {
    const saved = sessionStorage.getItem(STATUS_KEY)
    if (saved !== null) sessionStorage.removeItem(STATUS_KEY)
    return saved
  } catch {
    return null
  }
}

export function HexMapPage() {
  const [land, setLand] = useState<Set<string>>(() => savedLand(SAVED) ?? new Set())
  const [merges, setMerges] = useState<Merges>(SAVED.merges)
  const [offsets, setOffsets] = useState<CornerOffsets>(SAVED.corners ?? {})
  const [tool, setTool] = useState<Tool>("land")
  const [brush, setBrush] = useState(1)
  const [showDots, setShowDots] = useState(true)
  const [hover, setHover] = useState<[number, number] | null>(null)
  const [status, setStatus] = useState<string | null>(readStatus)
  const [geo, setGeo] = useState<GeoWindow>(PRESETS[0]!.window)

  const svg = useRef<SVGSVGElement>(null)
  const painting = useRef<"land" | "sea" | null>(null)
  const dragging = useRef<{ from: Pt; window: GeoWindow } | null>(null)
  const moving = useRef<{ key: string; from: Pt; start: readonly [number, number] } | null>(null)
  const undo = useRef<{ land: Set<string>; merges: Merges; offsets: CornerOffsets }[]>([])

  const snapshot = () => {
    undo.current.push({ land, merges, offsets })
    if (undo.current.length > 100) undo.current.shift()
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "z") {
        const last = undo.current.pop()
        if (last === undefined) return
        e.preventDefault()
        setLand(last.land)
        setMerges(last.merges)
        setOffsets(last.offsets)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  useEffect(() => {
    const el = svg.current
    if (tool !== "real" || el === null) return
    // Native and non-passive: React's onWheel can't preventDefault the page scroll.
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const m = el.getScreenCTM()
      if (!m) return
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
      setGeo((w) => zoomAt(w, [p.x, p.y], Math.exp(e.deltaY * 0.002)))
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [tool])

  /** While the real map is open, the board shows its land; leaving it paints that land in. */
  const realLand = useMemo(() => (tool === "real" ? rasterize(geo) : null), [tool, geo])
  const shown = realLand ?? land

  const coast = useMemo(() => ringsToPath(coastRings(shown)), [shown])
  const shapes = useMemo(() => warpShapes(offsets), [offsets])
  const kinds = useMemo(() => new Map([...shapes].map(([k, shape]) => [k, hexKind(shape, shown)])), [shapes, shown])
  const edges = useMemo(() => hexEdges(shapes, merges), [shapes, merges])

  const onBoard = VERTICES.filter((v) => v.onBoard)
  const landShare = onBoard.filter((v) => shown.has(v.key)).length / onBoard.length
  const counts = { sea: 0, coast: 0, land: 0 }
  for (const kind of kinds.values()) counts[kind]++

  const toBoard = (e: PointerEvent): Pt | null => {
    const m = svg.current?.getScreenCTM()
    if (!m) return null
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    return [p.x, p.y]
  }

  const paint = (center: [number, number], mode: "land" | "sea") => {
    setLand((prev) => {
      const next = new Set(prev)
      for (let di = -brush; di <= brush; di++) {
        for (let dj = -brush; dj <= brush; dj++) {
          if (latticeDistance(di, dj) > brush) continue
          const key = vertexKey(center[0] + di, center[1] + dj)
          if (!VERTEX_BY_KEY.has(key)) continue
          if (mode === "land") next.add(key)
          else next.delete(key)
        }
      }
      return next
    })
  }

  const cycleMerge = (p: Pt) => {
    const hex = shapeAt(shapes, p)?.hex
    if (hex === undefined || hex.fraction > 0.999) return
    snapshot()
    setMerges((prev) => {
      const options = [undefined, ...hex.neighbours]
      const next = options[(options.indexOf(prev[hex.key]) + 1) % options.length]
      const { [hex.key]: _, ...rest } = prev
      return next === undefined ? rest : { ...rest, [hex.key]: next }
    })
  }

  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    const p = toBoard(e)
    if (p === null) return
    if (tool === "merge") return cycleMerge(p)
    if (tool === "corners") return grabCorner(e, p)
    e.currentTarget.setPointerCapture(e.pointerId)
    if (tool === "real") {
      dragging.current = { from: p, window: geo }
      return
    }
    snapshot()
    painting.current = e.altKey ? (tool === "land" ? "sea" : "land") : tool
    paint(nearestVertex(p), painting.current)
  }

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const p = toBoard(e)
    if (p === null) return
    const corner = moving.current
    if (corner !== null) {
      const next = {
        ...offsets,
        [corner.key]: clampOffset([corner.start[0] + p[0] - corner.from[0], corner.start[1] + p[1] - corner.from[1]])
      }
      // A move that would fold or collapse a hex is refused; the corner stays at its last good spot.
      if (validAround(corner.key, next)) setOffsets(next)
      return
    }
    const drag = dragging.current
    if (drag !== null) {
      const [dLon, dLat] = geoDelta(drag.window, p[0] - drag.from[0], p[1] - drag.from[1])
      setGeo({ ...drag.window, lon: drag.window.lon - dLon, lat: drag.window.lat - dLat })
      return
    }
    const v = nearestVertex(p)
    setHover((h) => (h?.[0] === v[0] && h[1] === v[1] ? h : v))
    if (painting.current !== null) paint(v, painting.current)
  }

  /** Grabs the nearest corner within reach; alt-click sends it home. */
  const grabCorner = (e: PointerEvent<SVGSVGElement>, p: Pt) => {
    let best: string | null = null
    let bestD = 8
    for (const c of CORNERS) {
      const q = cornerPoint(c.key, offsets)
      const d = Math.hypot(q[0] - p[0], q[1] - p[1])
      if (d < bestD) [best, bestD] = [c.key, d]
    }
    if (best === null) return
    snapshot()
    if (e.altKey) {
      const { [best]: _, ...rest } = offsets
      setOffsets(rest)
      return
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    moving.current = { key: best, from: p, start: offsets[best] ?? [0, 0] }
  }

  /** Leaving the real map keeps its land as painted land (Cmd+Z brings the old painting back). */
  const selectTool = (next: Tool) => {
    if (tool === "real" && next !== "real" && realLand !== null) {
      snapshot()
      setLand(realLand)
    }
    setTool(next)
  }

  const save = async () => {
    const spec: HexMapSpec = {
      version: 1,
      subdivisions: SUBDIVISIONS,
      // What's on screen, so saving with the real map still open keeps its land.
      land: [...shown].sort(),
      merges,
      corners: Object.fromEntries(
        Object.entries(offsets)
          .filter(([, [dx, dy]]) => Math.hypot(dx, dy) > 0.05)
          .map(([k, [dx, dy]]) => [k, [Math.round(dx * 10) / 10, Math.round(dy * 10) / 10]])
      )
    }
    const report = (message: string) => {
      try {
        sessionStorage.setItem(STATUS_KEY, message)
      } catch { /* status just won't survive the reload */ }
      setStatus(message)
    }
    setStatus("Saving…")
    try {
      const response = await fetch("/__brine-hexmap", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(spec)
      })
      const body = await response.json() as { ok: boolean; error?: string }
      report(body.ok ? "Saved." : body.error ?? "Save failed.")
    } catch (error) {
      report(`Save failed: ${String(error)}`)
    }
  }

  const brushDots = hover === null || tool === "merge" || tool === "corners" || tool === "real"
    ? []
    : VERTICES.filter((v) => latticeDistance(v.i - hover[0], v.j - hover[1]) <= brush)

  const [width, height] = [SHEET_SIZE, SHEET_SIZE]
  return (
    <div className={page}>
      <nav className={toolbar}>
        <div className={group}>
          {(Object.keys(TOOL_NAMES) as Tool[]).map((t) => (
            <button key={t} type="button" className={`${button} ${tool === t ? active : ""}`} onClick={() => selectTool(t)}>
              {TOOL_NAMES[t]}
            </button>
          ))}
        </div>
        {tool === "real" && (
          <div className={group}>
            <select
              className={input}
              style={{ width: "auto" }}
              value=""
              onChange={(e) => {
                const preset = PRESETS.find((x) => x.name === e.target.value)
                if (preset) setGeo(preset.window)
              }}
            >
              <option value="" disabled>Jump to…</option>
              {PRESETS.map((x) => <option key={x.name} value={x.name}>{x.name}</option>)}
            </select>
            Turn
            <input
              type="range"
              min={-180}
              max={180}
              step={5}
              value={geo.rotation}
              onChange={(e) => setGeo({ ...geo, rotation: Number(e.target.value) })}
            />
            <span style={{ width: "3em" }}>{geo.rotation}°</span>
            <span>{Math.round(geo.km)} km across</span>
          </div>
        )}
        <label className={group}>
          Brush
          <select className={input} value={brush} onChange={(e) => setBrush(Number(e.target.value))}>
            {[0, 1, 2, 3].map((b) => <option key={b} value={b}>{b + 1}</option>)}
          </select>
        </label>
        <label className={group}>
          <input type="checkbox" checked={showDots} onChange={(e) => setShowDots(e.target.checked)} />
          Dots
        </label>
        <button type="button" className={button} onClick={() => void save()}>Save</button>
        <span>
          {Math.round(landShare * 100)}% land · {counts.sea} sea · {counts.coast} coast · {counts.land} land hexes
          {status !== null && ` · ${status}`}
        </span>
      </nav>
      <svg
        ref={svg}
        className={canvas}
        viewBox={`0 0 ${width} ${height}`}
        style={{
          width: "min(94vw, calc(100vh - 90px))",
          aspectRatio: "1",
          cursor: tool === "real" ? "grab" : undefined
        }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={() => {
          painting.current = null
          dragging.current = null
          moving.current = null
        }}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <clipPath id="hexmap-board">
            <rect x={BOARD.x} y={BOARD.y} width={BOARD.width} height={BOARD.height} />
          </clipPath>
          {/* Sea: rows of dashes, every other row shifted half a dash, like a chart's water lines. */}
          <pattern id="hexmap-sea" patternUnits="userSpaceOnUse" width={16} height={6}>
            <line x1={0} y1={1.5} x2={16} y2={1.5} stroke={GREY.light} strokeWidth={0.35} strokeDasharray="6 2" />
            <line
              x1={0}
              y1={4.5}
              x2={16}
              y2={4.5}
              stroke={GREY.light}
              strokeWidth={0.35}
              strokeDasharray="6 2"
              strokeDashoffset={4}
            />
          </pattern>
        </defs>
        {/* Hexes are a sea-only idea: drawn under the land, which hides them. */}
        <g clipPath="url(#hexmap-board)">
          <rect x={BOARD.x} y={BOARD.y} width={BOARD.width} height={BOARD.height} fill="url(#hexmap-sea)" />
          {edges.map(([a, b], k) => (
            <line key={k} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GREY.mid} strokeWidth={0.6} />
          ))}
          <path d={coast} fill="white" fillRule="evenodd" stroke={GREY.dark} strokeWidth={0.8} strokeLinejoin="round" />
        </g>
        {tool === "real" && (
          <path
            d={REGION_PATH}
            transform={geoMatrix(geo)}
            fill="none"
            stroke={GREY.mid}
            strokeWidth={0.5}
            vectorEffect="non-scaling-stroke"
            pointerEvents="none"
          />
        )}
        <g pointerEvents="none" stroke={GREY.faint} strokeDasharray="4 4">
          <line x1={width / 2} y1={0} x2={width / 2} y2={height} />
          <line x1={0} y1={height / 2} x2={width} y2={height / 2} />
        </g>
        {showDots && (
          <g pointerEvents="none" clipPath="url(#hexmap-board)">
            {VERTICES.filter((v) => shown.has(v.key)).map((v) => (
              <circle key={v.key} cx={v.p[0]} cy={v.p[1]} r={0.9} fill={GREY.dark} />
            ))}
          </g>
        )}
        {Object.entries(merges).map(([from, to]) => {
          const [a, b] = [shapes.get(from), shapes.get(to)]
          if (a === undefined || b === undefined) return null
          const c = centroid(a.clipped)
          const t = centroid(b.corners)
          return (
            <g key={from} pointerEvents="none" stroke={GREY.dark} strokeWidth={1}>
              <line x1={c[0]} y1={c[1]} x2={(c[0] + t[0]) / 2} y2={(c[1] + t[1]) / 2} />
              <circle cx={c[0]} cy={c[1]} r={1.5} fill={GREY.dark} />
            </g>
          )
        })}
        {tool === "merge" && HEXES.filter((h) => h.fraction <= 0.999).map((h) => (
          <polygon
            key={h.key}
            points={shapes.get(h.key)!.clipped.join(" ")}
            fill="none"
            stroke={GREY.dark}
            strokeWidth={0.8}
            strokeDasharray="3 2"
            pointerEvents="none"
          />
        ))}
        <rect x={BOARD.x} y={BOARD.y} width={BOARD.width} height={BOARD.height} fill="none" stroke={GREY.dark} strokeWidth={0.8} />
        {tool === "corners" && (
          <g pointerEvents="none">
            {CORNERS.map((c) => {
              const [x, y] = cornerPoint(c.key, offsets)
              const moved = offsets[c.key] !== undefined
              return (
                <g key={c.key}>
                  {moved && <line x1={c.home[0]} y1={c.home[1]} x2={x} y2={y} stroke={GREY.light} strokeWidth={0.5} />}
                  <circle cx={x} cy={y} r={2.2} fill={moved ? GREY.dark : "white"} stroke={GREY.dark} strokeWidth={0.6} />
                </g>
              )
            })}
          </g>
        )}
        <g pointerEvents="none" clipPath="url(#hexmap-board)">
          {brushDots.map((v) => (
            <circle key={v.key} cx={v.p[0]} cy={v.p[1]} r={STEP * 0.45} fill="none" stroke={GREY.dark} strokeWidth={0.5} />
          ))}
        </g>
      </svg>
    </div>
  )
}

function centroid(ring: readonly Pt[]): Pt {
  const n = ring.length
  return [ring.reduce((s, p) => s + p[0], 0) / n, ring.reduce((s, p) => s + p[1], 0) / n]
}
