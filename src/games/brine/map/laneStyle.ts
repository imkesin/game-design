/**
 * Experiments, switchable on the preview page. `gap`: how far (mm) every lane stops short of the rim.
 * Direction is settled (2026-11-23): an open chevron tail and head at each lane's ends.
 */
export type LaneStyle = { gap: number }
export const DEFAULT_LANE_STYLE: LaneStyle = { gap: 3 }
