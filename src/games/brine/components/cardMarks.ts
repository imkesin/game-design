import { Anchor, type LucideIcon, Skull } from "lucide-react"
import { type ComponentType, createElement } from "react"
import { MARK_FILES } from "~/games/brine/marks"

/** Anything drawn to fill its box in the card's ink: a Lucide icon or a dropped-in SVG. */
export type CardMark = ComponentType<{ color: string }>

const SVG_OPEN = /^[\s\S]*?<svg[^>]*>/
const SVG_CLOSE = /<\/svg>[\s\S]*$/
const VIEW_BOX = /viewBox="([^"]+)"/
// Sourced icons often ship a full-canvas background layer. Left in, it paints
// over the whole mark, so drop the common form of it.
const BACKGROUND = /<path[^>]*\sd="M0 0h[\d.]+v[\d.]+H0z"[^>]*\/>/g
const BLACK = /\b(fill|stroke)="(?:#000(?:000)?|black)"/gi
/** The card's corner (mm): a 16mm box holding a paper well every corner mark sits in. */
export const CORNER = { box: 16, well: 8 }

// A file's square is inscribed in the well, corners on its rim, so no art can spill past it.
const FILE_BOX = `${((CORNER.well * Math.SQRT2) / CORNER.box) * 100}%`

/**
 * A dropped-in SVG's viewBox and inner markup. Black fills and strokes become `currentColor` so it
 * takes the ink it's drawn in; the file's other colours and stroke widths are kept.
 */
export function parseMarkFile(raw: string) {
  return {
    viewBox: VIEW_BOX.exec(raw)?.[1] ?? "0 0 24 24",
    inner: raw
      .replace(SVG_OPEN, "")
      .replace(SVG_CLOSE, "")
      .replace(BACKGROUND, "")
      .replace(BLACK, "$1=\"currentColor\"")
  }
}

/** A dropped-in `marks/<name>.svg` as a card mark. */
function fileMark(raw: string): CardMark {
  const { viewBox, inner } = parseMarkFile(raw)
  return function FileMark({ color }) {
    return createElement("svg", {
      viewBox,
      width: FILE_BOX,
      height: FILE_BOX,
      style: { color },
      dangerouslySetInnerHTML: { __html: inner }
    })
  }
}

function builtin(icon: LucideIcon): CardMark {
  return function BuiltinMark({ color }) {
    return createElement(icon, { width: "100%", height: "100%", color, strokeWidth: 1.6 })
  }
}

/** A `../marks/<name>.svg` if there is one, else the built-in. Built once at load so marks keep their identity. */
const mark = (name: string, icon: LucideIcon): CardMark => {
  const raw = MARK_FILES[name]
  return raw === undefined ? builtin(icon) : fileMark(raw)
}

/** The corner mark of every non-wind card, by card kind. */
export const CARD_MARKS = {
  skull: mark("skull", Skull),
  anchor: mark("anchor", Anchor)
} as const

/** Marks drawn outside card corners (map, mats, aids): required files, read straight from `marks/`. */
export const MAP_MARKS = [
  "trade-exchange",
  "sugar",
  "rum-barrel",
  "spices",
  "crew",
  "repair",
  "sails",
  "weapons"
] as const

/** Building tile marks (`tiles/`): optional, a tile prints its name until its file lands. */
export const TILE_MARKS = ["sugar", "tobacco", "spices", "pearls", "village", "harbor"] as const

for (const name of MAP_MARKS) {
  if (MARK_FILES[name] === undefined) console.warn(`brine/marks/${name}.svg is missing; nothing is drawn there`)
}

for (const name of Object.keys(MARK_FILES)) {
  const known: readonly string[] = [...MAP_MARKS, ...TILE_MARKS]
  if (!(name in CARD_MARKS) && !known.includes(name)) {
    console.warn(`brine/marks/${name}.svg matches no mark; see marks/README.md`)
  }
}
