import { COLOR } from "~/games/brine/colors"
import { parseMarkFile } from "~/games/brine/components/cardMarks"
import { MARK_FILES } from "~/games/brine/marks"
import { GOOD_NAME, producerCubes, TILE, type TileFace } from "~/games/brine/tiles/tiles"
import { FONT } from "~/games/brine/type"
import { css } from "~/generated/styled-system/css"

/**
 * One tile face, sized in `--u` (1mm in print), in layers. The art (the thing's mark from `marks/`
 * or, until that file lands, its name) is light and dead centre. Over it, two separate numbers: the
 * level as a roman numeral in the top-left corner, which stays white when the bottom half goes dark,
 * and a producer's cubes (what it sells per visit) in the bottom-right, filling from that corner, at
 * most two rows: two to a row up to 4 cubes, then the rows grow sideways. Numeral and cubes are ringed in paper, so they stay whole over the art and the dark half.
 * The art is outlined in paper, drawn under its fill, so it stands out against the dark half.
 */

const SIZE = {
  mark: 14,
  outline: 0.3,
  numeral: 3.4,
  cube: 1.7,
  cubeCorner: 0.25,
  cubeGap: 0.7,
  cubeRows: 2,
  ring: 0.35,
  inset: 1.2,
  name: 3,
  rim: 0.2
}

const u = (mm: number) => `calc(${mm} * var(--u))`

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI"]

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
const numeral = css({ gridArea: "top", alignSelf: "start", justifySelf: "start", lineHeight: 1 })
const cubeBlock = css({ gridArea: "bottom", alignSelf: "end", justifySelf: "end", display: "grid" })

/** Cube `i` of `n` (1-based grid lines), filling rows from the bottom-right so a short row sits on top, away from the corner. */
const cubeColumns = (n: number) => Math.min(n, Math.max(SIZE.cubeRows, Math.ceil(n / SIZE.cubeRows)))

function cubeCell(i: number, n: number) {
  const cols = cubeColumns(n)
  const rows = Math.ceil(n / cols)
  const j = n - 1 - i
  return { row: rows - Math.floor(j / cols), col: cols - (j % cols) }
}

type Content = { mark: string; label: string; level: number; cubes: number; exhausted: boolean }

function content(face: TileFace): Content {
  switch (face.kind) {
    case "producer":
      return {
        mark: face.good,
        label: GOOD_NAME[face.good],
        level: face.level,
        cubes: producerCubes(face.good, face.level),
        exhausted: face.side === "exhausted"
      }
    case "village":
      return { mark: "village", label: "Village", level: face.level, cubes: 0, exhausted: false }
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
  const { mark, label, level, cubes, exhausted } = content(face)
  const cubeSize = u(SIZE.cube)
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
        <span
          className={numeral}
          style={{
            margin: u(SIZE.inset),
            fontFamily: FONT.numerals,
            fontSize: u(SIZE.numeral),
            color: COLOR.ink,
            WebkitTextStroke: `${u(2 * SIZE.ring)} ${COLOR.paper}`,
            paintOrder: "stroke fill"
          }}
        >
          {ROMAN[level]}
        </span>
      )}
      {cubes > 0 && (
        <div
          className={cubeBlock}
          style={{
            gridTemplateColumns: `repeat(${cubeColumns(cubes)}, ${cubeSize})`,
            gap: u(SIZE.cubeGap),
            margin: u(SIZE.inset)
          }}
        >
          {Array.from({ length: cubes }, (_, i) => {
            const { row, col } = cubeCell(i, cubes)
            return (
              <div
                key={i}
                style={{
                  gridRow: row,
                  gridColumn: col,
                  width: cubeSize,
                  height: cubeSize,
                  borderRadius: u(SIZE.cubeCorner),
                  background: COLOR.ink,
                  boxShadow: `0 0 0 ${u(SIZE.ring)} ${COLOR.paper}`
                }}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}
