# Brine archive

Everything here is **unrouted** but still type-checked, so it keeps compiling. To look at a page
again, add its route back in `../index.ts` for as long as you need it.

## Lane map (retired 2026-12-04)

Retired when the square zone board (`../map/`, edited at `/brine/map`) became the default map.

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

## Two Generals (parked 2026-12-04)

Parked after the first self-play: movement is now a fixed hand of 4 Winds + Anchor.

- **Design:** `DESIGN-two-generals.md`, the packet, Skull clock, orders, tableau, hand management
  and starter sections moved out of `../DESIGN.md`.
- **Skull mark:** `marks/skull.svg` (out of `../marks/`, so the card loader doesn't warn about it).
- **Tuck-column sizes:** `components/matSize.ts`, now used only by the schooner mat.
- **Removed, in git at 053e665:** the Skull card and 45-card pile, the starter pool and placeholder
  market Winds (`cards/decks.ts`), the ship mat's tuck columns (`TuckSlot` in
  `components/ShipMat.tsx`) and the tucked-tableau preview (`components/MatTableau.tsx`).

## Harbors (removed 2026-12-09)

Merchant ships took over selling, villages the shipyard. Mark: `marks/harbor.svg`.
