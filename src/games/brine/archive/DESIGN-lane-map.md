# Brine: the lane-graph map (archived)

Moved out of [../DESIGN.md](../DESIGN.md) on 2026-12-04, when the square zone board became the
default. Kept for reference: the lane graph, its loop math and the v0 print layout. The named
islands live in [ISLANDS.md](./ISLANDS.md). Paths below are as they were (`map/` is now
`archive/map/`).

### Sailing (a state machine over islands)

- Islands form a graph. Each lane out of an island is keyed to **one or more suits**.
- **Wind order (2026-11-30):** one source, the compass rose. Lists go clockwise from N (N E S W: mat
  columns, card bezels, code); pairs are named as compass points (NE SE SW NW on lane badges).
- **Lanes are sea routes, not currents (2026-11-30):** a lane is the route a ship can take when
  riding a given wind. One-way because that wind only carries you that way.
  - e.g. one lane = N **or** W; another = E **or** S.
- **Suits are winds (2026-11-27):** N, E, S, W. Theme only: riding the northern wind. A lane's
  letters say nothing about which way it points on the board (geometric letters were tried and
  dropped the same day: edge islands can't have every direction).
- **Wind = orders (2026-11-28).** The sender picks where the receiver sails this round; the receiver
  reads the map to see where that lands them. (Was: the sender's own intent.)
- **Face-down selection:** every player plays one card face-down to choose where they sail;
  smugglers first, the Navy last (see Round).
- **Simultaneous reveal, sequential resolution (2026-11-29):** all cards flip at once, so every wind
  match is known up front. Then, in **rotating first-player order**, each ship moves along the
  matching path and takes the action at its new location, unless the Navy is there (it lurks; see
  Conflict). Everyone knows their own priority before choosing, so all the surprise is in the
  commit. (Was: reveal one at a time. Libertalia-style card initiative was rejected as too much
  load; card numbers stay open as design space.)

### Loop speed and double-wind cards (2026-12-01)

- **Target:** a pick-up-and-deliver loop (source → market → back) in **3–5 rounds**, like most PnD
  games. A quick sim (one greedy bot on this map, random hand, Anchoring when stuck) measured rounds
  per loop: **7.5 with 4 Winds in hand**, 5.3 with 6, 4.7 with 8. The map isn't the problem (every
  source is 1–2 hops from a market); matching winds is. Growing hands fix most of it; the start is
  slow (starting hand size: open, 6 Winds suggested).
- **Double-wind cards:** a card ability that sails **2 hops on its own wind**, passing through the
  middle island with no action. A double never skips the source or the market: both are stops. No
  two-actions-per-turn (rejected: two turns for one card, and two arrivals break lurking). Universal
  1–2 hop riding was rejected too: every source becomes 1 move from a market.
- **Fast loops on every wind (rule):** each wind has a loop that a double on it brings to 2 cards.
  Ideal shape: a single-wind 4-cycle with source and market on opposite corners and a blank islet
  between, so both doubles land on action islands:
  `Source ─w─▶ islet ─w─▶ Market ─w─▶ islet ─w─▶ Source`.
- **Current map (re-lettered at N Market and Shoals, 2026-12-01):**

  | Wind | Loop                                                               | Cards |
  | ---- | ------------------------------------------------------------------ | ----- |
  | N    | Sugar =N⇒ N Market ═NN═▶ Sugar (via Breakers)                      | 2     |
  | E    | Sugar =N⇒ N Market ═EE═▶ Sugar (via Breakers)                      | 2     |
  | S    | Sugar ═SS═▶ S Market ═SS═▶ Sugar (via Saltmarsh, Hideout)          | 2     |
  | W    | Rum ═WW═▶ S Market ═WW═▶ Rum (via Saltmarsh, Driftwood)            | 2     |
  | —    | Spice =E⇒ Coral ═WW═▶ S Market ═NN═▶ Spice (via Saltmarsh, Shoals) | 3     |

  Spice is 3 cards on purpose (scarce, valuable): its shortest loop is 5 hops. Lopsided: N and E
  share Sugar–N Market, and N Market serves only Sugar. Fix on the next map (generator backlog 3).

### Islands and action spaces

Every island has a purpose: an action on arrival and one building of its own. The stack-ranked
catalog, troops and bribery live in [ISLANDS.md](./ISLANDS.md), built for quick iteration. Hand
management is Concordia-style (all cards in hand or played pile, no deck).

## First prototype (v0 layout)

Routes: `/brine` (preview, with a tucked-mat demo), `/brine/print/map` (4 Letter sheets),
`/brine/print/cards`, `/brine/print/mats` (2 ship mats per Letter landscape sheet).

- **Board:** TGC 20×20in quad-fold. Each 10in panel uses only its 8.5×8.5in square anchored to the
  folds, so the map is one 17×17in field (7.5in → 8in → 8.5in on 2026-11-27). Nothing leaves the
  field (checked on the preview). **Home print is no longer a goal:** 8.5in fills Letter's width
  with no margin; a split into 8 sheets is the likely way back.
- **Map (2026-11-27):** generator seed 114000, 14 islands: Hideout (Pirate home), Fort (Navy home;
  its Gaol is parked), Sugar, Rum, Spices, 2 markets (N Market north, S Market south), 7 blank
  islets. Islands on the 1in grid, every one ≥2in off both folds. See the generator backlog for how
  it was bridged.
- **Directed lanes:** each lane is a one-way arrow; A→B says nothing about B→A. Some lanes have no
  return. Each runs from open water to an open chevron head, with clear water between both ends and
  the rims. **No tail chevrons** (dropped 2026-11-27): the head and the badges ringing each island
  already say which end is which.
- **Crossings are bridges** (2026-11-27): the lane underneath is cut with 1mm of paper either side
  of the lane over it (longer at shallow angles, so the paper looks even). Pairs always pass over
  one-way lanes; cuts closer than 2mm merge so no sliver survives. Only one-way lanes merging into
  the same arrival port are exempt. **Chips never sit on a crossing:** a badge run slides along its
  lane until it clears every crossing, as it does for the folds.
- **Compass ports** (`map/ports.ts`): every island has 8 ports (N … NW); lanes leave and arrive
  square to their port. Exits own their port; arrivals may share one and merge just outside it into
  one stub and head. A **two-way pair shares one port at each end** (2026-11-27): each lane takes
  its own rim point to starboard of it, so the pair runs side by side without touching (5mm apart:
  chip radius + halo + half a line + ½mm to round, so a chip on one keeps clear of the other), each
  with its own head. Ports are auto-assigned (nearest the straight line); `PINS` overrides any end
  by hand, and for a pair a pin on either lane sets the shared port. A pin may also set `bend`
  (handle length as a share of the span, default 0.4) to flatten a lane that would leave the field.
- **Lane badges** (2026-11-27: suits are now letter chips, a solid disc with N/E/S/W knocked out;
  the shape notes below are history): each suit that takes a lane sits on it as the solid, upright
  shape (same as on the cards); its own lane stops 1mm short of the chip, and no other lane is cut
  (2026-11-27: white halo discs dropped, they broke the opposite lane of a pair). Direction comes
  from the chevrons alone; rotated shapes read as jitter (tried and dropped 2026-11-23). Circle,
  square and triangle are matched by height (square a touch shorter, triangle a touch taller), as on
  ski trail maps. Badges sit a quarter of the way along, near the island they leave (each island is
  ringed by its exit choices), sliding toward the start to stay off the fold bands. Pairs are spaced
  edge to edge.
- **Badge reading order (2026-11-29):** a two-wind run reads like a compass point (NE, SE, SW, NW):
  N/S before E/W, left to right on a mostly horizontal lane, top to bottom on a mostly vertical one,
  whichever way the lane flows. Compass roses were tried as badges the same day and lost: letter
  discs read like subway bullets.
- **Invariants** (checked in `map/map.ts`): every island's exits cover each suit exactly once; every
  island can reach every other.
