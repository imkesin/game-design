/**
 * Every grey in Brine, named by role and taken from Fiber's palette (`fiber/colors.ts`): no true
 * black anywhere, it reads too harsh. Black and white first; color layers on later.
 */
export const COLOR = {
  paper: "#ffffff",
  /** Fiber's cable grey: suit chips (cards and lanes), island names and rims. */
  ink: "#4d4d4d",
  /** Fiber's board grey: lanes and arrowheads. Lighter than cable: lanes are wide and many. */
  lane: "#737373",
  /** Fiber's board grey: card cut lines. */
  rim: "#737373",
  /** Fiber's minor-grid grey: island fill, so land reads against the white sea. */
  land: "#f0f0f0",
  /** Fiber's grid-label grey: secondary text (island roles). */
  muted: "#a3a3a3",
  /** Fiber's board grey: building tile art, a step off the exhausted half's ink (its paper outline parts them). */
  tileArt: "#737373",
  /** Screen-only guides (folds, field, ports). Never printed. */
  guide: "#d9480f",
  /** Screen-only 1in positioning grid: Fiber's major-grid grey. */
  grid: "#d4d4d4"
} as const
