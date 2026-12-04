# Brine archive

Retired on 2026-12-04, when the square zone board (`../map/`, edited at `/brine/map`) became the
default map. Everything here is **unrouted** but still type-checked, so it keeps compiling. To look
at a page again, add its route back in `../index.ts` for as long as you need it.

- **Lane-graph map** ("flow chart"): `map/` (islands, one-way lanes, ports),
  `components/MapArt.tsx`, `routes/MapPrintPage.tsx` (was `/print/map`, 4 Letter sheets) and
  `routes/HexPage.tsx` (was `/hex`, hex and square grids sketched over the lane map). The lane
  generator stays live at `../gen/` (`/brine/gen`).
- **Core triangle**: `core/cores.ts` and `routes/CorePage.tsx` (was `/core`), Hideout–Fort–source
  distance sketches on two-way lanes.
- **Named islands**: `ISLANDS.md` (Gull Rock, Docks, Reef, …) and `DESIGN-lane-map.md`, the lane-map
  sections moved out of `../DESIGN.md`.
- **Schooner ship mat**: `components/SchoonerShipMat.tsx`, a side-view hull with sail token slots;
  replaced by the arc dial in `../components/ShipMat.tsx`.
