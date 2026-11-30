# Islands

One block per island on the map. Each says exactly what a smuggler does on arrival, step by step.
`?` marks a number or rule that's still open. Rough on purpose: edit freely.

## Terms

- **Arrive:** sail into an island with a sail card. The **Smuggler action** happens only on arrival,
  in reveal order. Anchoring is not an arrival: no action.
- **Gold:** per ship. Smugglers on the same island may pool gold for a **Build**.
- **Hull:** cargo slots on your ship (start ?). A full hull can't take goods.
- **Stock:** finite goods printed on a source. An empty stock gives nothing.
- **Goods** (low → high value): Sugar · Rum · Spices. (Pearls dropped 2026-11-25.)
- **Build:** each island has one building. The team builds it once, it changes that island's action
  for everyone, and it advances **Legitimacy** (team victory track, raced against Navy Authority).
- **OR:** an island with two actions; pick one on arrival.
- **Market ⚓:** a symbol, not an island. Any island showing it may sell instead of its other action
  (OR). Several outlets so the Navy can't blockade the only source of gold.
- **Troops:** the flagship may leave troops on an island it ends on. A smuggler arriving there skips
  the action unless they **bribe** (? gold, lost).

## On the map

Target **14+** islands. 9 decided. Bundle as **OR** when crowded, pairing actions from different
systems so the choice is real. Island count is also a Navy balance knob: one flagship covers fewer
islands better.

### Sugar Island

- **Stock:** ? Sugar (large).
- **Smuggler action:**
  1. Put 1 Sugar from Stock in your Hull, free.
  2. Then you may buy more Sugar, one at a time. Each costs 1 gold + 1 per other smuggler here.
- **Build: Warehouse** (? gold): step 1 gives 2 Sugar.

### Rum Island

- **Stock:** ? Rum (medium).
- **Smuggler action:**
  1. Put 1 Rum from Stock in your Hull, free.
  2. Then you may buy more Rum, one at a time. Each costs 1 gold + 1 per other smuggler here.
- **Build: Warehouse** (? gold): step 1 gives 2 Rum.

### Spice Island

- **Stock:** ? Spices (small).
- **Smuggler action:**
  1. Put 1 Spices from Stock in your Hull, free.
  2. Then you may buy more Spices, one at a time. Each costs 1 gold + 1 per other smuggler here.
- **Build: Warehouse** (? gold): step 1 gives 2 Spices.

### Market board (off-map, global)

- **Prices:** one track per good, shared by every ⚓, starting at ?.
- **Sell (⚓ action):** sell goods from your Hull, one at a time. For each one:
  1. Gain gold equal to that good's current price.
  2. Lower that price one step, never below its floor (?).
- Prices never recover.
- ⚓ symbols sell any good; slight per-symbol differences possible (?).
- **Build: Trading House** (? gold, where?): each sale also advances Legitimacy 1.

### ⚓ Market (name ?)

- **Smuggler action:** Sell.
- **Build:** ?

### Chartmaker (cards)

- The only card faucet: packet loss and intercepts drain hands every round.
- **Smuggler action:** choose one:
  - Gain 1 sail card (from ?).
  - Upgrade 1 card in hand (stronger, with a side effect: ?). An upgraded card may look different:
    the Navy no longer forges (2026-11-28), only backs must match.
- **Build:** ?

### ⚓ Shipyard

- **Smuggler action (OR):**
  - Sell, or
  - buy 1 ship upgrade (larger hull, … : list and prices ?).
- **Build:** ?

### Hideaway (Pirate home)

- Every smuggler starts here and retreats here after losing a fight. Home turf: smugglers win any
  fight here (DESIGN.md, Conflict).
- **Smuggler action:** ?
- **Build:** ?

### Port Royal (Navy home)

- The flagship starts here and retreats here after losing a fight. Home turf: the Navy wins any
  fight here.
- **Smuggler action (raid, only while the Navy is away):** buy Legitimacy: pay ? gold per step
  (pooled by smugglers here?). The only direct gold → Legitimacy, in the Crown's own den. Gold may
  already cap raids; if not, cap Legitimacy per round (DESIGN.md, Homes and raids).
- Risk: the Navy camps at home guarding it. Its revenue loop must pull it out to sea.
- _Parked 2026-11-29:_ **Gaol** (captured crew jailed here, smugglers break them out).

### Recruit (name ?)

- **Smuggler action:** pay ? gold for 1 crew (strength or capacity).
- **Build:** ?

## Candidates (not on the map yet)

_None yet: brainstorming card-play islands._

## Parked

Rejected 2026-11-25: Treasure · Black market · Trade (face-to-face card swap) · Signal post
(packet loses no card) · Retire (crew → Legitimacy).

Pearl Island (first arrival each round takes 1 Pearl; dropped with Pearls 2026-11-25) · Moneylender · contracts · charts (wild card) · hideout cache · tavern rumours · bribe the harbour · careen (cull).
