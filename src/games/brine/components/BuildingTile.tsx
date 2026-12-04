import { COLOR } from "~/games/brine/colors"
import { parseMarkFile } from "~/games/brine/components/cardMarks"
import { MARK_FILES } from "~/games/brine/marks"
import { GOOD_NAME, TILE, type TileFace } from "~/games/brine/tiles/tiles"
import { FONT } from "~/games/brine/type"
import { css } from "~/generated/styled-system/css"

/**
 * One tile face, sized in `--u` (1mm in print), in layers. The art (the thing's mark from `marks/`
 * or, until that file lands, its name) is light and dead centre; the pips (the level) sit over it,
 * two to a row. A producer's pips are squares, like the goods cubes it sells, in the top-left corner,
 * which stays white when its bottom half goes dark, so the level reads on both sides. A village's are
 * round, in the bottom-right corner, so the corner alone tells the kind. Each pip is ringed in paper,
 * so it stays whole wherever the art runs under it. The art is outlined in paper, drawn under its fill,
 * so it stands out against the dark half.
 */

const SIZE = {
  mark: 14,
  outline: 0.3,
  pip: 1.8,
  cube: 1.7,
  cubeCorner: 0.25,
  pipGap: 0.7,
  pipColumns: 2,
  pipRing: 0.35,
  pipInset: 1.2,
  name: 3,
  rim: 0.2
}

const u = (mm: number) => `calc(${mm} * var(--u))`

const tile = css({
  display: "grid",
  gridTemplateAreas: `"top" "bottom"`,
  gridTemplateRows: "1fr 1fr",
  gridTemplateColumns: "1fr",
  boxSizing: "border-box",
  overflow: "hidden"
})

const art = css({ gridRow: "1 / -1", gridColumn: "1", display: "grid", placeItems: "center" })
const name = css({ textTransform: "uppercase", lineHeight: 1, textAlign: "center" })
const half = css({ gridArea: "bottom" })
type PipKind = "cube" | "dot"

/** Per pip kind: its shape, and the corner its block sits in, filling from that corner. */
const PIPS = {
  cube: {
    size: SIZE.cube,
    radius: u(SIZE.cubeCorner),
    corner: "start",
    block: css({ gridArea: "top", alignSelf: "start", justifySelf: "start", display: "grid" })
  },
  dot: {
    size: SIZE.pip,
    radius: "50%",
    corner: "end",
    block: css({ gridArea: "bottom", alignSelf: "end", justifySelf: "end", display: "grid" })
  }
} as const

/** Pip `i` of `n` (1-based grid lines), filling rows from the block's corner so a short row sits away from it. */
function pipCell(i: number, n: number, corner: "start" | "end") {
  const cols = Math.min(n, SIZE.pipColumns)
  const rows = Math.ceil(n / cols)
  if (corner === "start") return { row: Math.floor(i / cols) + 1, col: (i % cols) + 1 }
  const j = n - 1 - i
  return { row: rows - Math.floor(j / cols), col: cols - (j % cols) }
}

type Content = { mark: string; label: string; level: number; exhausted: boolean; pips: PipKind }

function content(face: TileFace): Content {
  switch (face.kind) {
    case "producer":
      return {
        mark: face.good,
        label: GOOD_NAME[face.good],
        level: face.level,
        exhausted: face.side === "exhausted",
        pips: "cube"
      }
    case "village":
      return { mark: "village", label: "Village", level: face.level, exhausted: false, pips: "dot" }
    case "harbor":
      return { mark: "harbor", label: "Harbor", level: 0, exhausted: false, pips: "dot" }
  }
}

function Art({ mark, label }: { mark: string; label: string }) {
  const raw = MARK_FILES[mark]
  if (raw === undefined) {
    return (
      <span
        className={name}
        style={{
          fontFamily: FONT.text,
          fontSize: u(SIZE.name),
          color: COLOR.tileArt,
          WebkitTextStroke: `${u(2 * SIZE.outline)} ${COLOR.paper}`,
          paintOrder: "stroke fill"
        }}
      >
        {label}
      </span>
    )
  }
  const { viewBox, inner } = parseMarkFile(raw)
  // The stroke is centred on the art's edge and painted first, so only its outer half shows.
  const unitsPerMm = Number(viewBox.split(/[\s,]+/)[2]) / SIZE.mark
  return (
    <svg
      viewBox={viewBox}
      style={{
        width: u(SIZE.mark),
        height: u(SIZE.mark),
        color: COLOR.tileArt,
        stroke: COLOR.paper,
        strokeWidth: 2 * SIZE.outline * unitsPerMm,
        strokeLinejoin: "round",
        paintOrder: "stroke fill"
      }}
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  )
}

export function BuildingTile({ face }: { face: TileFace | undefined }) {
  const size = { width: u(TILE), height: u(TILE) }
  if (face === undefined) return <div style={size} />
  const { mark, label, level, exhausted, pips } = content(face)
  const pip = PIPS[pips]
  const pipSize = u(pip.size)
  return (
    <div
      className={tile}
      style={{ ...size, background: COLOR.paper, border: `${u(SIZE.rim)} solid ${COLOR.rim}` }}
    >
      {exhausted && <div className={half} style={{ background: COLOR.ink }} />}
      <div className={art}>
        <Art mark={mark} label={label} />
      </div>
      {level > 0 && (
        <div
          className={pip.block}
          style={{
            gridTemplateColumns: `repeat(${Math.min(level, SIZE.pipColumns)}, ${pipSize})`,
            gap: u(SIZE.pipGap),
            margin: u(SIZE.pipInset)
          }}
        >
          {Array.from({ length: level }, (_, i) => {
            const { row, col } = pipCell(i, level, pip.corner)
            return (
              <div
                key={i}
                style={{
                  gridRow: row,
                  gridColumn: col,
                  width: pipSize,
                  height: pipSize,
                  borderRadius: pip.radius,
                  background: COLOR.ink,
                  boxShadow: `0 0 0 ${u(SIZE.pipRing)} ${COLOR.paper}`
                }}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}
