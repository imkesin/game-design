import { type PointerEvent, useEffect, useMemo, useRef, useState } from "react"
import { GREY, ZoneMapArt } from "~/games/brine/components/ZoneMapArt"
import { BUILDING_GRID, onBuilding, overlapping, snapBuilding } from "~/games/brine/hexmap/buildings"
import { coastRings, ringsToPath } from "~/games/brine/hexmap/coast"
import { type GridId, GRIDS } from "~/games/brine/hexmap/grids"
import { ANY_WIND, cellAt, HINT, placeHints, type Side, sideAt } from "~/games/brine/hexmap/hints"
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
  VERTICES,
  ZONE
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
import { type HexMapSpec, type Hint, SAVED, savedLand } from "~/games/brine/hexmap/spec"
import {
  cellEdges,
  cellKind,
  clampOffset,
  type CornerOffsets,
  cornerPoint,
  drawnEdges,
  edgeAt,
  shapes as warpShapes,
  validAround
} from "~/games/brine/hexmap/warp"
import { seaZones, zoneAt, zoneOfDot } from "~/games/brine/hexmap/zones"
import { css } from "~/generated/styled-system/css"
import type { Pt } from "~/shared/map/geometry"

/**
 * Zone-board experiment editor. One land map, painted as dots on a fine triangular lattice, with a
 * zone grid over it: hexes or squares, each with its own dissolved borders and corner moves. Coastlines are
 * traced from the dots; cells label themselves sea, coast (sailable) or land (no water). Dissolve
 * edges: click a border between two zones to hide it (click again to restore). Real map: drag and scroll a window
 * onto real coastlines (Indonesia + Philippines); switching to any other tool keeps it as painted
 * land. Move corners: drag a corner to bend its borders (frame corners slide along the frame);
 * alt-click puts it back. Direction hints: click a zone near a shut side (that picks the wind), then
 * click the zone it should sail to; drag a mark to move it, alt-click to delete it. Numbers label the
 * sea zones for talking about them (editor only). Save writes `hexmap/hexmap.json` through the dev
 * server.
 */

type Tool = "land" | "sea" | "dissolve" | "corners" | "hints" | "buildings" | "real"

const TOOL_NAMES: Record<Tool, string> = {
  land: "Paint land",
  sea: "Paint sea",
  dissolve: "Dissolve edges",
  corners: "Move corners",
  hints: "Direction hints",
  buildings: "Buildings",
  real: "Real map"
}

function nearestDot(dots: readonly string[], p: Pt) {
  const d = (k: string) => {
    const q = VERTEX_BY_KEY.get(k)!.p
    return Math.hypot(q[0] - p[0], q[1] - p[1])
  }
  return dots.reduce((a, b) => (d(b) < d(a) ? b : a))
}

/** Zoom the window by `factor`, keeping the real point under `p` where it is. */
function zoomAt(w: GeoWindow, p: Pt, factor: number): GeoWindow {
  const [lon, lat] = toGeo(w, p[0], p[1])
  const next = { ...w, km: Math.min(2500, Math.max(60, w.km * factor)) }
  const [lon2, lat2] = toGeo(next, p[0], p[1])
  return { ...next, lon: next.lon + lon - lon2, lat: next.lat + lat - lat2 }
}

const STATUS_KEY = "brine:hexmap-save-status"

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
const input = css({
  width: "64px",
  background: "#404040",
  color: "#e5e5e5",
  border: "1px solid #525252",
  borderRadius: "4px"
})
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

type Layout = { dissolved: ReadonlySet<string>; offsets: CornerOffsets; hints: readonly Hint[] }
type Layouts = Record<GridId, Layout>

const savedLayout = (id: GridId): Layout => ({
  dissolved: new Set(SAVED.layouts[id].dissolved),
  offsets: SAVED.layouts[id].corners,
  hints: SAVED.layouts[id].hints
})
const savedLayouts = (): Layouts => ({ hex: savedLayout("hex"), square: savedLayout("square") })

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
  const [showNumbers, setShowNumbers] = useState(true)
  /** Hints tool: the side picked by the first click, waiting for its target zone. */
  /** Building placeholder centres, in sheet mm. */
  const [buildings, setBuildings] = useState<readonly Pt[]>(() =>
    (SAVED.buildings ?? []).map(([dx, dy]) => snapBuilding([CENTER[0] + dx, CENTER[1] + dy]))
  )
  const [pending, setPending] = useState<(Side & { zone: number; dot: string }) | null>(null)
  const [pointer, setPointer] = useState<Pt | null>(null)

  const grid = GRIDS[gridId]
  const { frame } = grid
  const { dissolved, offsets, hints } = layouts[gridId]
  const setOffsets = (next: CornerOffsets) => setLayouts((l) => ({ ...l, [gridId]: { ...l[gridId], offsets: next } }))
  const setHints = (next: readonly Hint[]) => setLayouts((l) => ({ ...l, [gridId]: { ...l[gridId], hints: next } }))

  const svg = useRef<SVGSVGElement>(null)
  const painting = useRef<"land" | "sea" | null>(null)
  const dragging = useRef<{ from: Pt; window: GeoWindow } | null>(null)
  const moving = useRef<{ key: string; from: Pt; start: readonly [number, number] } | null>(null)
  const hintDrag = useRef<{ index: number; from: Pt; start: Pt } | null>(null)
  const buildingDrag = useRef<{ index: number; from: Pt; start: Pt } | null>(null)
  const undo = useRef<{ land: Set<string>; layouts: Layouts; buildings: readonly Pt[] }[]>([])

  const snapshot = () => {
    undo.current.push({ land, layouts, buildings })
    if (undo.current.length > 100) undo.current.shift()
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPending(null)
      if ((e.metaKey || e.ctrlKey) && e.key === "z") {
        const last = undo.current.pop()
        if (last === undefined) return
        e.preventDefault()
        setLand(last.land)
        setLayouts(last.layouts)
        setBuildings(last.buildings)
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
  const zones = useMemo(() => seaZones(grid, shapes, allEdges, dissolved, shown), [
    grid,
    shapes,
    allEdges,
    dissolved,
    shown
  ])
  const marks = useMemo(() => placeHints(zones, shapes, allEdges, frame, hints), [
    zones,
    shapes,
    allEdges,
    frame,
    hints
  ])
  const hoverSide = tool === "hints" && pending === null && pointer !== null
    ? sideAt(grid, shapes, dissolved, pointer)
    : undefined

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
    if (tool === "dissolve") return toggleEdge(p)
    if (tool === "corners") return grabCorner(e, p)
    if (tool === "hints") return clickHint(e, p)
    if (tool === "buildings") return clickBuilding(e, p)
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
    if (tool === "hints") setPointer(p)
    const building = buildingDrag.current
    if (building !== null) {
      const at = snapBuilding([
        building.start[0] + p[0] - building.from[0],
        building.start[1] + p[1] - building.from[1]
      ])
      // A drag that would overlap another square leaves it where it was.
      if (buildings.some((b, k) => k !== building.index && overlapping(b, at))) return
      setBuildings(buildings.map((b, k) => (k === building.index ? at : b)))
      return
    }
    const mark = hintDrag.current
    if (mark !== null) {
      const at: [number, number] = [
        mark.start[0] + p[0] - mark.from[0] - CENTER[0],
        mark.start[1] + p[1] - mark.from[1] - CENTER[1]
      ]
      setHints(hints.map((h, k) => (k === mark.index ? { ...h, at } : h)))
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

  /**
   * Hints: a mark under the pointer is dragged (alt-click deletes it). Otherwise the first click picks
   * a cell's side, and so its wind; the second picks the zone that wind sails to, replacing any hint
   * already on that side. Clicking the same cell again cancels.
   */
  const clickHint = (e: PointerEvent<SVGSVGElement>, p: Pt) => {
    const hit = marks.findIndex((m) =>
      m !== undefined && Math.hypot(m.at[0] - p[0], m.at[1] - p[1]) <= HINT.r + HINT.halo + 1
    )
    if (hit >= 0) {
      snapshot()
      if (e.altKey) return setHints(hints.filter((_, k) => k !== hit))
      e.currentTarget.setPointerCapture(e.pointerId)
      hintDrag.current = { index: hit, from: p, start: marks[hit]!.at }
      return
    }
    const cell = cellAt(shapes, p)?.cell.key
    const zone = zoneAt(zones, cell, p)
    if (pending === null) {
      const side = sideAt(grid, shapes, dissolved, p)
      if (side === undefined || zone === undefined) return
      // Shift: a dead end, where every wind sails to the target.
      const wind = e.shiftKey ? ANY_WIND : side.wind
      return setPending({ ...side, wind, zone: zone.number, dot: nearestDot(zone.vertices, p) })
    }
    setPending(null)
    if (cell === undefined || zone === undefined || zone.number === pending.zone) return
    const same = (h: Hint) => h.wind === pending.wind && zoneOfDot(zones, h.cell, h.dot)?.number === pending.zone
    snapshot()
    setHints([
      ...hints.filter((h) => !same(h)),
      { wind: pending.wind, cell: pending.cell, dot: pending.dot, toCell: cell, toDot: nearestDot(zone.vertices, p) }
    ])
  }

  /**
   * Buildings snap to the 0.5in grid and never overlap. Clicking a square drags it (alt-click deletes
   * it); clicking elsewhere places one on the nearest crossing, unless it would overlap.
   */
  const clickBuilding = (e: PointerEvent<SVGSVGElement>, p: Pt) => {
    const hit = buildings.findIndex((b) => onBuilding(p, b))
    if (e.altKey) {
      if (hit < 0) return
      snapshot()
      return setBuildings(buildings.filter((_, k) => k !== hit))
    }
    const at = hit >= 0 ? buildings[hit]! : snapBuilding(p)
    if (hit < 0 && buildings.some((b) => overlapping(b, at))) return
    snapshot()
    if (hit < 0) setBuildings([...buildings, at])
    e.currentTarget.setPointerCapture(e.pointerId)
    buildingDrag.current = { index: hit >= 0 ? hit : buildings.length, from: p, start: at }
  }

  /** Leaving the real map keeps its land as painted land (Cmd+Z brings the old painting back). */
  const selectTool = (next: Tool) => {
    if (tool === "real" && next !== "real" && realLand !== null) {
      snapshot()
      setLand(realLand)
    }
    setPending(null)
    setTool(next)
  }

  const save = async () => {
    const corners = (o: CornerOffsets): Record<string, [number, number]> =>
      Object.fromEntries(
        Object.entries(o)
          .filter(([, [dx, dy]]) => Math.hypot(dx, dy) > 0.05)
          .map(([k, [dx, dy]]) => [k, [Math.round(dx * 10) / 10, Math.round(dy * 10) / 10]])
      )
    const round = (n: number) => Math.round(n * 10) / 10
    const savedHints = (list: readonly Hint[]): Hint[] =>
      list.map(({ at, ...h }) => (at === undefined ? h : { ...h, at: [round(at[0]), round(at[1])] }))
    const layout = (l: Layout) => ({
      dissolved: [...l.dissolved].sort(),
      corners: corners(l.offsets),
      hints: savedHints(l.hints)
    })
    const spec: HexMapSpec = {
      version: 2,
      subdivisions: SUBDIVISIONS,
      zone: ZONE,
      // What's on screen, so saving with the real map still open keeps its land.
      land: [...shown].sort(),
      grid: gridId,
      layouts: { hex: layout(layouts.hex), square: layout(layouts.square) },
      real: geo,
      buildings: buildings.map(([x, y]) => [round(x - CENTER[0]), round(y - CENTER[1])])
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

  const brushDots = hover === null || !(tool === "land" || tool === "sea")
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
              setPending(null)
            }}
          >
            {(Object.keys(GRIDS) as GridId[]).map((g) => <option key={g} value={g}>{GRIDS[g].name}</option>)}
          </select>
        </label>
        <div className={group}>
          {(Object.keys(TOOL_NAMES) as Tool[]).map((t) => (
            <button
              key={t}
              type="button"
              className={`${button} ${tool === t ? active : ""}`}
              onClick={() => selectTool(t)}
            >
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
          <input type="checkbox" checked={showNumbers} onChange={(e) => setShowNumbers(e.target.checked)} />
          Numbers
        </label>
        <button type="button" className={button} onClick={() => void save()}>Save</button>
        <span>
          {Math.round(landShare * 100)}% land · {counts.sea} sea · {counts.coast} coast · {counts.land} land cells
          {status !== null && ` · ${status}`}
          {pending !== null &&
            ` · ${pending.wind} from zone ${pending.zone}: click its target zone (Esc cancels)`}
          {tool === "hints" && pending === null &&
            " · Click near a shut side, then its target (⇧ for any wind) · drag a mark · ⌥-click deletes"}
          {tool === "buildings" && " · Click to place a 20mm square on the 0.5in grid · drag to move · ⌥-click deletes"}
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
          hintDrag.current = null
          buildingDrag.current = null
        }}
        onPointerLeave={() => {
          setHover(null)
          setPointer(null)
        }}
      >
        <ZoneMapArt
          id="hexmap"
          coast={coast}
          edges={edges}
          frame={frame}
          hints={marks.flatMap((m) => m ?? [])}
          buildings={buildings}
        />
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
        {tool === "buildings" && (
          <g pointerEvents="none" stroke={GREY.faint}>
            {BUILDING_GRID.map(({ a, b, major }, k) => (
              <line key={k} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} strokeWidth={major ? 0.5 : 0.25} />
            ))}
          </g>
        )}
        {tool === "dissolve" && (
          <g
            pointerEvents="none"
            stroke={GREY.dark}
            strokeWidth={0.8}
            strokeDasharray="2 2"
            clipPath="url(#hexmap-board)"
          >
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
                  <circle
                    cx={x}
                    cy={y}
                    r={2.2}
                    fill={moved ? GREY.dark : "white"}
                    stroke={GREY.dark}
                    strokeWidth={0.6}
                  />
                </g>
              )
            })}
          </g>
        )}
        {showNumbers && (
          <g
            pointerEvents="none"
            fontFamily="Georgia, serif"
            fontWeight={700}
            fontSize={7}
            textAnchor="middle"
            dominantBaseline="central"
          >
            {zones.map((z) => (
              <text
                key={z.number}
                x={z.label[0]}
                y={z.label[1]}
                fill={GREY.mid}
                stroke="white"
                strokeWidth={2}
                paintOrder="stroke"
              >
                {z.number}
              </text>
            ))}
          </g>
        )}
        {[hoverSide, pending ?? undefined].map((side, k) =>
          side === undefined ? null : (
            <g key={k} pointerEvents="none">
              <line
                x1={side.a[0]}
                y1={side.a[1]}
                x2={side.b[0]}
                y2={side.b[1]}
                stroke={GREY.dark}
                strokeWidth={k === 1 ? 2.4 : 1.4}
                strokeLinecap="round"
              />
              <text
                x={(side.a[0] + side.b[0]) / 2}
                y={(side.a[1] + side.b[1]) / 2 - 4}
                fontFamily="Georgia, serif"
                fontWeight={700}
                fontSize={5}
                textAnchor="middle"
                fill={GREY.dark}
                stroke="white"
                strokeWidth={1.5}
                paintOrder="stroke"
              >
                {side.wind}
              </text>
            </g>
          )
        )}
        <g pointerEvents="none" clipPath="url(#hexmap-board)">
          {brushDots.map((v) => (
            <circle
              key={v.key}
              cx={v.p[0]}
              cy={v.p[1]}
              r={STEP * 0.45}
              fill="none"
              stroke={GREY.dark}
              strokeWidth={0.5}
            />
          ))}
        </g>
      </svg>
    </div>
  )
}
