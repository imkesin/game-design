import type { Mark } from "~/games/smugglers/suits"

/**
 * Suit shape geometry, shared by the drawing (`SuitShape`) and anything that needs to know how far a
 * shape reaches (badge spacing on lanes). `r` is the circle's radius throughout.
 *
 * Like a ski trail map, the shapes are matched by **height**, not area (equal area made the triangle
 * look far bigger: its points reach out), with the usual optical corrections: the square, which fills
 * its box, a little shorter; the triangle, which tapers to a point, a little taller.
 */
const SQUARE_HALF = 0.93
const TRIANGLE_HEIGHT = 2.17
/** Share of the triangle's height above its centre: between the centroid (2/3) and the box (1/2). */
const TRIANGLE_RISE = 0.58

type Vec = { x: number; y: number }

/** Polygon corners relative to the centre (circle: none). */
export function corners(suit: Mark, r: number): Vec[] {
  switch (suit) {
    case "circle":
      return []
    case "square": {
      const s = r * SQUARE_HALF
      return [{ x: -s, y: -s }, { x: s, y: -s }, { x: s, y: s }, { x: -s, y: s }]
    }
    case "triangle": {
      const h = r * TRIANGLE_HEIGHT
      const half = h / Math.sqrt(3)
      const top = -h * TRIANGLE_RISE
      return [{ x: 0, y: top }, { x: half, y: top + h }, { x: -half, y: top + h }]
    }
    case "grey":
      return [{ x: -r, y: -r * 0.3 }, { x: r, y: -r * 0.3 }, { x: r, y: r * 0.3 }, { x: -r, y: r * 0.3 }]
  }
}

/** How far the shape reaches from its centre in direction `dir` (a unit vector). */
export function reach(suit: Mark, r: number, dir: Vec): number {
  if (suit === "circle") return r
  return Math.max(...corners(suit, r).map((c) => c.x * dir.x + c.y * dir.y))
}
