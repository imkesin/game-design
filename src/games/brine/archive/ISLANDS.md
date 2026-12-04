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

### Saltmarsh: Chartmaker (2026-12-01)

- **Smuggler action:** buy 1 card from the **card row** (more per visit: ?).
- **Card row (off-map):** ~4 face-up cards in slots priced **1 · 2 · 3 · 4** (?). New cards enter at
  the 4 end; when one is bought, those behind it slide toward the 1 end and a new card fills the 4.
  A card nobody wants gets cheaper until it's a bargain, so the row finds prices for us.
- **Playtest:** ignore printed card costs; the slot is the price. Note which cards go the moment
  they appear (worth more) and which drift to 1 (worth less), then print real costs.
- Sanity check for printed costs later: an ability fires ~1 round in 4 (~5 times a game); price ≈
  half its expected payoff.
- Breakers is the free, random faucet; the row sells choice and abilities.
- **Build:** ?

### Docks: the shipyard (was Shoals, 2026-12-01)

- **Smuggler action:** **refit:** pay the next sail price (?) and move your cylinder up 1.
- _No damage in v0 (2026-12-04):_ Repair (remove damage tokens) is gone, so the Docks only refit.
- No ⚓ (selling moved to the markets). **Build:** ?

### Gull Rock: arms dealer (2026-12-01)

- **Smuggler action:** buy weapons, as many as you can afford: 2 gold each alone (?), 4 each (?) if
  another smuggler is on the island. Prices rise with buyers. "Company" = other smugglers here when
  you act (reveal order, so arriving first can mean buying alone; ?).
- **Weapons** sit in hull squares like cargo and crew, and add combat strength.
- _Open (2026-12-04):_ smugglers never fight now (DESIGN.md, Conflict), so weapons do nothing.
  Repurpose Gull Rock or drop it.
- One lane from the Fort (its S lane): arming is risky.
- **Build:** ?

### Reef: salvage (2026-12-01)

- **Smuggler action:** alone, dive the wreck: gain 1 gold. With another smuggler here: nothing.
  ("Company" timing: same open question as Gull Rock.)
- **Build:** ?

### Breakers: draw (2026-12-01)

- **Smuggler action:** draw 2 Winds, keep 1, put the other in the deep sea. The deep sea never comes
  back. Draw from where: a Wind supply deck (?), its size and refill (?).
- **Build:** ?

### Hideout (Pirate home)

- Every smuggler starts here. No home turf: the Navy can chase here too. A captured ship restarts at
  a home base (?); several non-adjacent ones may fix the spawn trap (DESIGN.md, Conflict).
- **Smuggler action:** ?
- **Build:** ?

### Fort (Navy home)

- The flagship starts here. No home turf needed: smugglers never attack.
- **Smuggler action (raid, only while the Navy is away):** buy Legitimacy: pay ? gold per step
  (pooled by smugglers here?). The only direct gold → Legitimacy, in the Crown's own den. Gold may
  already cap raids; if not, cap Legitimacy per round (DESIGN.md, Homes and raids).
- Risk: the Navy camps at home guarding it. Its revenue loop must pull it out to sea.
- _Parked 2026-11-29:_ **Gaol** (captured crew jailed here, smugglers break them out).

### Driftwood: recruit (2026-12-01)

- **Smuggler action:** hire crew one at a time, as many as you can afford. Each costs 1 gold per
  crew already aboard at that moment, so from 0 crew: 0, then 1, then 2 … (n hires from 0 cost
  n(n−1)/2). Crew go in hull squares; each earns free goods at sources (see DESIGN.md, Crew).
- **Build:** ?

## Candidates (not on the map yet)

_None yet: brainstorming card-play islands._

## Parked

Rejected 2026-11-25: Treasure · Black market · Trade (face-to-face card swap) · Signal post (packet
loses no card) · Retire (crew → Legitimacy).

Pearl Island (first arrival each round takes 1 Pearl; dropped with Pearls 2026-11-25) · Moneylender
· contracts · charts (wild card) · hideout cache · tavern rumours · bribe the harbour · careen
(cull).
