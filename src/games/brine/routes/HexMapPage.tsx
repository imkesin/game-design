import { type PointerEvent, useEffect, useMemo, useRef, useState } from "react"
import { GREY, ZoneMapArt } from "~/games/brine/components/ZoneMapArt"
import { coastRings, ringsToPath } from "~/games/brine/hexmap/coast"
import { GRIDS, type GridId } from "~/games/brine/hexmap/grids"
import {
  CENTER,
  inFrame,
  latticeDistance,
  nearestVertex,
  SHEET_SIZE,
  STEP,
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
  cellEdges,
  cellKind,
  drawnEdges,
  edgeAt,
  clampOffset,
  type CornerOffsets,
  cornerPoint,
  shapes as warpShapes,
  validAround
} from "~/games/brine/hexmap/warp"
import type { Pt } from "~/shared/map/geometry"
import { css } from "~/generated/styled-system/css"

/**
 * Zone-board experiment editor. One land map, painted as dots on a fine triangular lattice, with a
 * zone grid over it: hexes or squares, each with its own dissolved borders and corner moves. Coastlines are
 * traced from the dots; cells label themselves sea, coast (sailable) or land (no water). Dissolve
 * edges: click a border between two zones to hide it (click again to restore). Real map: drag and scroll a window
 * onto real coastlines (Indonesia + Philippines); switching to any other tool keeps it as painted
 * land. Move corners: drag a corner to bend its borders (frame corners slide along the frame);
 * alt-click puts it back. Save writes `hexmap/hexmap.json` through the dev server.
 */

type Tool = "land" | "sea" | "dissolve" | "corners" | "real"

const TOOL_NAMES: Record<Tool, string> = {
  land: "Paint land",
  sea: "Paint sea",
  dissolve: "Dissolve edges",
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
/** A typical token, for scale. */
const DISC_DIAMETER = 16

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

type Layouts = Record<GridId, { dissolved: ReadonlySet<string>; offsets: CornerOffsets }>

const savedLayouts = (): Layouts => ({
  hex: { dissolved: new Set(SAVED.layouts.hex.dissolved), offsets: SAVED.layouts.hex.corners },
  square: { dissolved: new Set(SAVED.layouts.square.dissolved), offsets: SAVED.layouts.square.corners }
})

export function HexMapPage() {
  const [land, setLand] = useState<Set<string>>(() => savedLand(SAVED) ?? new Set())
  const [gridId, setGridId] = useState<GridId>(SAVED.grid)
  const [layouts, setLayouts] = useState<Layouts>(savedLayouts)
  const [tool, setTool] = useState<Tool>("land")
  const [brush, setBrush] = useState(1)
  const [showDots, setShowDots] = useState(true)
  const [hover, setHover] = useState<[number, number] | null>(null)
  const [status, setStatus] = useState<string | null>(readStatus)
  const [geo, setGeo] = useState<GeoWindow>(SAVED.real ?? PRESETS[0]!.window)
  const [showDisc, setShowDisc] = useState(true)
  const [disc, setDisc] = useState<Pt>(CENTER)

  const grid = GRIDS[gridId]
  const { frame } = grid
  const { dissolved, offsets } = layouts[gridId]
  const setOffsets = (next: CornerOffsets) => setLayouts((l) => ({ ...l, [gridId]: { ...l[gridId], offsets: next } }))

  const svg = useRef<SVGSVGElement>(null)
  const painting = useRef<"land" | "sea" | null>(null)
  const dragging = useRef<{ from: Pt; window: GeoWindow } | null>(null)
  const moving = useRef<{ key: string; from: Pt; start: readonly [number, number] } | null>(null)
  const discDrag = useRef<{ from: Pt; start: Pt } | null>(null)
  const undo = useRef<{ land: Set<string>; layouts: Layouts }[]>([])

  const snapshot = () => {
    undo.current.push({ land, layouts })
    if (undo.current.length > 100) undo.current.shift()
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "z") {
        const last = undo.current.pop()
        if (last === undefined) return
        e.preventDefault()
        setLand(last.land)
        setLayouts(last.layouts)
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
  const shapes = useMemo(() => warpShapes(grid, offsets), [grid, offsets])
  const kinds = useMemo(() => new Map([...shapes].map(([k, shape]) => [k, cellKind(shape, shown)])), [shapes, shown])
  const allEdges = useMemo(() => cellEdges(shapes), [shapes])
  const edges = useMemo(() => drawnEdges(allEdges, dissolved), [allEdges, dissolved])

  const onBoard = VERTICES.filter((v) => inFrame(v.p, frame))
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

  /** Click a border between two zones to hide it; click again to bring it back. */
  const toggleEdge = (p: Pt) => {
    const edge = edgeAt(allEdges, p, 6)
    if (edge === undefined) return
    snapshot()
    const next = new Set(dissolved)
    if (next.has(edge.key)) next.delete(edge.key)
    else next.add(edge.key)
    setLayouts((l) => ({ ...l, [gridId]: { ...l[gridId], dissolved: next } }))
  }

  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    const p = toBoard(e)
    if (p === null) return
    // The scale disc sits above every tool: grab it wherever it is.
    if (showDisc && Math.hypot(p[0] - disc[0], p[1] - disc[1]) <= DISC_DIAMETER / 2 + 2) {
      e.currentTarget.setPointerCapture(e.pointerId)
      discDrag.current = { from: p, start: disc }
      return
    }
    if (tool === "dissolve") return toggleEdge(p)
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
    const held = discDrag.current
    if (held !== null) {
      setDisc([held.start[0] + p[0] - held.from[0], held.start[1] + p[1] - held.from[1]])
      return
    }
    const corner = moving.current
    if (corner !== null) {
      const next = {
        ...offsets,
        [corner.key]: clampOffset(grid, corner.key, [
          corner.start[0] + p[0] - corner.from[0],
          corner.start[1] + p[1] - corner.from[1]
        ])
      }
      // A move that would fold or collapse a cell is refused; the corner stays at its last good spot.
      if (validAround(grid, corner.key, next)) setOffsets(next)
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
    for (const c of grid.corners) {
      if (c.slide === "fixed") continue
      const q = cornerPoint(grid, c.key, offsets)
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
    const corners = (o: CornerOffsets): Record<string, [number, number]> =>
      Object.fromEntries(
        Object.entries(o)
          .filter(([, [dx, dy]]) => Math.hypot(dx, dy) > 0.05)
          .map(([k, [dx, dy]]) => [k, [Math.round(dx * 10) / 10, Math.round(dy * 10) / 10]])
      )
    const spec: HexMapSpec = {
      version: 2,
      subdivisions: SUBDIVISIONS,
      // What's on screen, so saving with the real map still open keeps its land.
      land: [...shown].sort(),
      grid: gridId,
      layouts: {
        hex: { dissolved: [...layouts.hex.dissolved].sort(), corners: corners(layouts.hex.offsets) },
        square: { dissolved: [...layouts.square.dissolved].sort(), corners: corners(layouts.square.offsets) }
      },
      real: geo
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

  const brushDots = hover === null || tool === "dissolve" || tool === "corners" || tool === "real"
    ? []
    : VERTICES.filter((v) => latticeDistance(v.i - hover[0], v.j - hover[1]) <= brush)

  const [width, height] = [SHEET_SIZE, SHEET_SIZE]
  return (
    <div className={page}>
      <nav className={toolbar}>
        <label className={group}>
          Grid
          <select
            className={input}
            style={{ width: "auto" }}
            value={gridId}
            onChange={(e) => {
              setGridId(e.target.value as GridId)
            }}
          >
            {(Object.keys(GRIDS) as GridId[]).map((g) => <option key={g} value={g}>{GRIDS[g].name}</option>)}
          </select>
        </label>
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
        <label className={group}>
          <input type="checkbox" checked={showDisc} onChange={(e) => setShowDisc(e.target.checked)} />
          {DISC_DIAMETER}mm disc
        </label>
        <button type="button" className={button} onClick={() => void save()}>Save</button>
        <span>
          {Math.round(landShare * 100)}% land · {counts.sea} sea · {counts.coast} coast · {counts.land} land cells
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
          discDrag.current = null
        }}
        onPointerLeave={() => setHover(null)}
      >
        <ZoneMapArt id="hexmap" coast={coast} edges={edges} frame={frame} />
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
              <circle key={v.key} cx={v.p[0]} cy={v.p[1]} r={0.7} fill={GREY.faint} />
            ))}
          </g>
        )}
        {tool === "dissolve" && (
          <g pointerEvents="none" stroke={GREY.dark} strokeWidth={0.8} strokeDasharray="2 2" clipPath="url(#hexmap-board)">
            {allEdges.filter((e) => dissolved.has(e.key)).map((e) => (
              <line key={e.key} x1={e.a[0]} y1={e.a[1]} x2={e.b[0]} y2={e.b[1]} />
            ))}
          </g>
        )}
        {tool === "corners" && (
          <g pointerEvents="none">
            {grid.corners.filter((c) => c.slide !== "fixed").map((c) => {
              const [x, y] = cornerPoint(grid, c.key, offsets)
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
        {showDisc && (
          <circle
            cx={disc[0]}
            cy={disc[1]}
            r={DISC_DIAMETER / 2}
            fill={GREY.mid}
            stroke={GREY.dark}
            strokeWidth={0.6}
            pointerEvents="none"
          />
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
