/**
 * Experiments, switchable on the preview page. `gap`: how far (mm) every lane stops short of the rim.
 * Direction is settled: a lane starts in open water and ends at an open chevron head (tail chevrons
 * dropped 2026-11-27).
 */
export type LaneStyle = { gap: number }
export const DEFAULT_LANE_STYLE: LaneStyle = { gap: 3 }
