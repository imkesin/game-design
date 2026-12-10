# Brine (working title)

- **Status:** seed (2026-11-23). Interview in progress; nothing numbered, mapped or playtested.
  2026-11-24: map visuals parked as good enough; now rebuilding from the smugglers' economic loop
  (designed as a smugglers-only Euro first, the Navy added afterwards as tension). 2026-12-04: first
  self-play. **Two Generals parked** (packets, Skulls, orders, the tableau, card buying), now in
  [archive/DESIGN-two-generals.md](./archive/DESIGN-two-generals.md); movement is a fixed hand (see
  Movement).
- **Hook:** many-vs-one smuggling. It started as a
  [Two Generals Problem](https://en.wikipedia.org/wiki/Two_Generals%27_Problem) game (coordinating
  over an unreliable channel), now parked; what hook replaces it: ?
- **Players:** 3–7 (1 Navy vs 2–6 Smugglers).

## Fantasy

You and the other players are a team of **smugglers** (the "many") trying to slip past the **Royal
Navy** (the "one").

### Setting (2026-12-07)

Inspired by traders in the **Visayas, 1820s–1840s**: Spain holds Luzon, and the Visayas are more
loosely controlled. A thematic setting to inspire the game, **not a historical game**.

### Aspiration (2026-11-24)

Thematic north star; not all of it needs to be on the table.

- **Smugglers** want profit and **Legitimacy**: to be respected as a distinct entity, not criminals.
- **The Royal Navy** wants to cement its **Authority** over the same region, so it can tax commerce.

### Smugglers' core loop

Design it as a smugglers-only Euro first: it must be satisfying with no Navy on the board. The Navy
is then an added, strong tension.

1. **Acquire** goods.
2. **Sell** goods.
3. **Invest** the money: buy Legitimacy, found Free Ports. These advance the smugglers toward
   victory.

**Design principle:** smugglers should sometimes want to work together and sometimes want to spread
out. Rules that make being together good in one place and costly in another drive that interplay
(e.g. cover in numbers against the Navy vs. crowding at sources).

#### 1. Acquire

- **Four goods (2026-12-07),** lowest to highest value: **Sugar, Hemp, Tobacco, Pearls**. Hemp
  replaced Spices. Scarcer goods have fewer producers and lower top levels (see Buildings).
  (2026-12-04: Sugar, Tobacco, Spices, Pearls; Rum gone, Pearls back.)
- **Buy at an open producer:** up to its level in goods, per visit, at a fixed price.
- **Fixed prices (2026-12-07),** in **silver**, printed in a table on the board; they never move.
  Code: `PRICE` in `tiles/tiles.ts`.

  | Good    | Buy                | Sell | Profit per good |
  | ------- | ------------------ | ---- | --------------- |
  | Sugar   | 1 per 2 (odd 1: 1) | 2    | 1.5             |
  | Hemp    | 1                  | 3    | 2               |
  | Tobacco | 2                  | 5    | 3               |
  | Pearls  | 5                  | 10   | 5               |

  Sugar comes in pairs: 2 for 1 silver, and an odd one costs a full 1 (3 Sugar = 2 silver).
- _Superseded 2026-12-04:_ a finite stock pool per source; loading at "first good free, each extra
  1 + 1 per other smuggler there"; the Sugar/Rum/Spices table.

#### 2. Sell

- **Where (2026-12-09): only merchant ships buy goods,** at the board's fixed prices (see Merchant
  ships). **Harbors are gone** (user): "this is a game about smugglers, and they want to visit
  merchant ships." Villages buy nothing.
- _Superseded 2026-12-09:_ harbors bought every good at the fixed price (2026-12-07); before that,
  villages bought Sugar and Tobacco at a lower margin (2026-12-04).
- _Superseded 2026-12-07 by fixed prices:_ a global market board (2026-11-25: one price track per
  good, shared by every ⚓ market), then per-market prices that **dropped with every sale** down to a
  floor, pushing smugglers to other markets. Revisit if one merchant spot turns into the only stop.

#### 3. Invest

- **Purse:** silver is per ship, so loading costs are personal choices. Smugglers in the **same
  zone** may pool silver to invest: investing is a rendezvous.
- **Backing producers (2026-12-04):** pay (?, likely tools; was sailors) to raise an exhausted
  producer a level (see Buildings). Economy only: no Legitimacy.
- **Trade drives growth (2026-12-04):** selling to merchant ships, and hiring sailors, advance
  an **economic activity track**, separate from Legitimacy; as it advances, new villages develop on
  the board. Keep Legitimacy and economic activity apart: upgrades were +1 Legitimacy for a moment
  and that mixed them. Track steps, and which village level each step brings: ?
- _Superseded:_ team-built spots with their own cost and effect (a source's Warehouse, a market's
  Trading House); Free Ports.
- **Legitimacy** is the smugglers' general goal: to be respected as a business competing with the
  monopoly. A track the smugglers advance; like _Not Alone_, the Navy advances from the other side
  as it boosts its Authority over the islands.

### Buildings (2026-12-02; tiles 2026-12-04)

- **Buildings are tiles on land,** each in a slot touching exactly one sea zone (placed so on
  purpose): 36 slots, drawn in the map editor. Two kinds: **producers and villages** (harbors
  removed 2026-12-09; merchant ships took over selling).
- **Arrival = one building's action, your choice** ("1 mission"). A zone with several buildings adds
  options, not actions.
- **No state on tiles.** A tile changes only by flipping or being swapped.
  Prices live in a fixed table on the board.

#### Producers

- **One good each.** Two sides: **open** (clean white) and **exhausted** (partly dark).
- **Level and cubes are separate numbers (2026-12-07,** borrowed from Brass): a roman numeral for
  the level, and cube symbols for how many it sells per visit. Level drives upgrades; cubes drive
  buying. `PRODUCER_LEVELS` in `tiles/tiles.ts` is the source.
- **Cubes per level (2026-12-09, user):**

  | Good    | I | II | III | IV |
  | ------- | - | -- | --- | -- |
  | Sugar   | 2 | 4  | 6   | 8  |
  | Hemp    | 1 | 3  | 5   | 6  |
  | Tobacco | 1 | 2  | 3   | 4  |
  | Pearls  | – | 1  | 2   | –  |

  Every good but Pearls runs I–IV; Pearls exist only at II and III. Sugar stays even, so it always
  sells in whole 1-per-2 pairs.
  - _Superseded 2026-12-09:_ Sugar level + 1 (2/3/4/5), every other good its level; top levels
    Sugar IV, Hemp III, Tobacco II, Pearls I. (Before 2026-12-07: level N = buy up to N.)
- **Any purchase flips it (2026-12-09).** The buyer places all its cubes, pays for and loads what
  they take (hands and hold room), and leaves the rest on the tile; the tile flips to exhausted.
  So a few cubes sit on the map in the short term.
  - **Leftovers:** anyone (a later arrival, or an anchored ship) buys them as their action, at the
    board price. Once empty, the tile just stays exhausted. They sit **beside the tile** in its
    zone (up to 7 won't fit on a 20mm tile); goods piled at the producer read well.
  - **Why:** an open producer can't be milked a few cubes at a time, by an anchored ship or
    anyone else.
  - _Superseded 2026-12-09:_ buying all its cubes flipped it, fewer left it open; exhausting was
    the buyer's choice.
- **Levels by good:** Sugar, Hemp and Tobacco I–IV; Pearls II–III (one upgrade, II → III, for 2
  tools).
- **Upgrade (smugglers):** at an exhausted producer below its top level, **with no cubes left on
  it**, one ship delivers tools to raise it a level. Leftovers must be bought up first. Swap in that good's next-level tile, open side up; the old tile leaves the game. No
  tile left: no upgrade.
  - **Cost: tools = current level (2026-12-09),** taken from merchant ships as payment: I → II
    costs 1 tool, II → III costs 2, III → IV costs 3. Sailors are no longer spent.
  - **The producer pays cash (2026-12-09):** 5 silver per tool. No free load: the new tile is
    open, and the upgrader buys from it on a later arrival like anyone.
  - _Superseded 2026-12-09:_ a free load on upgrade, briefly. It paid only the buy price skipped
    (2–4 silver), and some upgrades were clearly worth far more than others.
  - _Superseded 2026-12-07:_ L sailors to reach level L, turning into L free goods; a crowd chained
    upgrades one arrival each.
- **Hands (2026-12-07): sailors cap loading.** At a producer a ship loads at most 1 (the captain) +
  1 per sailor aboard. No docks or cranes in this world: the crew carry the goods aboard.
  - Sugar I sells a pair, so a lone captain takes 1 (at a full 1 silver); one hire unlocks the pair.
  - Sailors take hold squares, so hands and room pull against each other. Kept on purpose (user,
    2026-12-07). **Ships start at sail level 4 (3 squares) for this:** at level 3 (2 squares) a first
    hire gave 2 hands but room for 1, so it bought nothing until a sail upgrade. At 4, captain + 1
    sailor loads 2 with room for 2. Level 3's dot is off the mat.
- **Charters (Navy):** on the Navy's own round, for each good whose producers are **all** exhausted
  **with no leftover cubes beside them** (2026-12-09: the good is truly gone): the Navy charters the
  **lowest level** of that good left in supply into any empty slot, then every other producer of
  that good flips open (level kept). None left in supply: the flip still happens.
  - Leftover cubes would be removed from play on the flip (user), but the trigger means there are
    none.
  - **Why the trigger changed:** any purchase now exhausts a producer, so "all exhausted" alone
    would fire too often.
  - **Why:** the Navy is forced to create business (its Authority rests on taxable commerce), but it
    picks the place, so new producers land where they're hardest on the smugglers.
  - Smugglers set the timing: only they exhaust producers, so they decide when a good dries up.
  - **Goal: the incentives push smugglers to reach every source.** A good only resets when all its
    producers are exhausted, so a pack that only works the near ones never gets a refresh.
  - _Open:_ cadence. The check runs once per lap (every 7th round at 6 smugglers, ~3 times a game),
    so a dried-up good can wait ~6 rounds. Hard to fix without a fixed trigger, which would undercut
    the goal above.
- **Supply** (lowest level first): Sugar 7/6/5/4, Hemp 4/3/2/1, Tobacco 3/2/2/1, Pearls (II, III)
  2/1: 43 tiles. The new rows (Hemp IV, Tobacco III–IV, Pearls III) are placeholders (2026-12-09).
  Upgrades and charters draw from the same stacks, so every upgrade brings the last charter of a
  good closer.

#### Villages

- **Village:** always open, never flips. Recruits sailors; buys no goods (2026-12-07). Its level
  is printed but means nothing yet. **Also the shipyard (2026-12-09):** raise your sail level here
  (cost ?). Recruits per visit (was up to N) is open, and its dots are dropped until it does
  (2026-12-07). New villages develop as the economic activity track advances (see Invest).
  - **Consumer goods (2026-12-09):** villages buy them for 4 silver; they cost 3 at a merchant
    ship. The asymmetry is the point (user): silver weighs nothing, but consumer goods fill the hold
    and pay a margin once you swing back to a village.
  - **Sail levels** cost ? (silver, presumably).
  - **Recruit by barter (2026-12-04):** 1 good of any kind per sailor. Sugar is the efficient
    currency: 2 Sugar (1 silver) → 2 sailors → 2 more hands at every producer. That's the reason to
    haul Sugar to a village rather than straight to a merchant ship. (Gold, now silver, was the first
    thought.)
  - **Recruiting is economic activity:** each sailor hired advances the economic activity track,
    like a sale.
- _Superseded 2026-12-09:_ **harbor** tiles (a market and a shipyard in one). Selling went to
  merchant ships, the shipyard to villages. Mark in `archive/marks/harbor.svg`.

#### Setup

- **10 tiles:** Sugar I ×4, Hemp I ×2, Tobacco I, Pearls II, 2 villages. That leaves at the
  lowest level for charters: Sugar 3, Hemp 2, Tobacco 2, Pearls 1.
- **The Navy and the smugglers alternate,** picking a tile from the set and a slot for it. Who goes
  first and how the smugglers choose: TBD.
- **At setup only, 1 tile per zone,** so the opening map has no strange clumps. After setup, zones
  may hold several.

#### Tile print

- 20mm square, greyscale, on Letter sticker sheets (`/brine/print/tiles`): faces butted edge to edge
  with cut ticks in the margin, a producer's two sides side by side. Villages are one-sided.
- **Icon:** mid grey (`#737373`, a step lighter than the dark half), 14mm, dead centre, outlined in
  paper so it stands out on the dark half. **No icon yet: the name** (the user finds it clearer),
  treated the same.
- **Level:** a roman numeral, ink, top-left, on producers and villages. It stays on the white half,
  so it reads on both sides (upgrading needs it).
- **Cubes** (producers only): small ink squares, bottom-right, filling from the corner, at most
  two rows: two to a row up to 4, then the rows grow sideways (2026-12-09, user; Sugar IV is 4 × 2,
  so a tall column no longer covers the icon). Ringed in paper, so on the exhausted side they show
  as empty outlines (sold out).
- _Superseded 2026-12-07:_ level pips (producer squares top-left, village dots bottom-right).
- **Open side** all white; **exhausted side** dark from halfway down.
- Village levels and counts are placeholders in `tiles/tiles.ts`.

#### Open

- Village levels and counts, and what a village's level means.
- When in the Navy's round the charter check happens; whether chartering earns Authority.

_Superseded 2026-12-04:_ a source sharing a zone with a market for its good has no demand there (not
carried into the tiles; revisit with prices). The named-island catalog (Gull Rock, Docks, Reef, …)
is archived with the lane map; don't build on it.

### Merchant ships (2026-12-07; the only buyers since 2026-12-09)

- **Foreign ocean-going vessels** (British, Dutch, Chinese) park **off-shore in sea zones** and act
  as **mobile trading hubs**. Smugglers sail goods out to them and load them.
- **They come and go:** ships arrive at set spots on the board; once filled they sail out to the
  deep ocean and others arrive. So where to deliver is never fully predictable.
- **6 marked spots, fewer ships (2026-12-09).** A new ship never arrives where one already is, so
  players can anticipate it: the next one comes to one of the empty spots.
  - **Ships in play scale with smugglers** (numbers: ?).
  - **Arrival:** each ship card prints **one spot number** (1–6); taken → the next number up,
    wrapping 6 → 1. Readable logic, not a random draw. (User picked this over a printed preference
    list.)
  - **Next card face-up:** the top of the ship deck is always visible, so everyone, the Navy
    included, sees where trade moves next. Filling a ship is a choice about that.
- **Trade is the zone's one action (2026-12-09),** like a building. A zone with a ship and a
  producer gives options, not two actions.
- **Filled = hold of cubes (2026-12-09).** The card prints cargo spaces; goods sold to it fill them;
  full, it leaves. Smugglers race each other to deliver, or split up.
- **Pays the board's prices (2026-12-09),** the same fixed table for every ship. **Contracts:** a
  card may promise a bonus for a set delivery (e.g. extra for 4 Sugar), for the feeling of filling
  an order. Bonus size, and whether it's one delivery or the ship's total: ?
- **Each ship has a printed card** beside the board (maybe a physical ship on the map too): its
  hull capacity, perhaps a contract, and what it sells. Some sell only tools, some
  only consumer goods.
- **Payment: silver, or imports instead (confirmed 2026-12-09).** Take some of a sale's payment as
  the ship's import, in place of its cost in silver; no separate buy step. Two imports, both cubes
  in the hold:

  | Import         | Cost at ship | Sold to  | Pays | Margin per cube |
  | -------------- | ------------ | -------- | ---- | --------------- |
  | Consumer goods | 3            | village  | 4    | 1               |
  | Tools          | 4            | producer | 5    | 1               |

  - **Small margins on purpose (2026-12-09):** a cargo for the way back, so a hold isn't sailing
    empty, not a business of its own. Keeps cash accumulation under control. (First pass that day:
    4 → 7 and 6 → 10, which out-earned every good but Pearls.)
  - **Scarcity is quantity, not price:** each ship card sells only a few imports (how many: ?).
    Finished goods were scarce on the islands; a small, contested supply says that better than a
    big markup.
  - Tools are how producers are upgraded: an upgrade takes as many tools as the producer's level.
  - **Why anyone carries tools (user):** an upgrade refreshes an exhausted producer (the new tile is
    open), so helping is a chance to load there. Not seen as a risk.
- **The Navy and merchant ships (2026-12-09, user):** no direct gain. They're foreign ships that
  shouldn't be there, and the Navy struggles to police them. **The Navy entering a merchant ship's
  zone makes it flee:** it leaves the board as if full, and the next card arrives. No Legitimacy
  from selling to ships yet.
  - **Sail order decides:** smugglers who arrive before the Navy trade (then risk the chase); after
    it, the ship is gone. Same shape as the lurk rule.
  - **The ship deck as clock (user):** every departure, full or fled, uses up a card, so the deck
    can be the game clock (see Winning). Note the Navy can speed it up by scaring ships off.
- _Open:_ ships in play per smuggler count; whether import prices vary by ship card; what a fled
  ship's sold cubes mean (nothing, if the hold is only a timer).

### Navy's core loop

TBD. Lead from the aspiration: revenue from controlled trade pays for the fleet.

- **Two jobs for one flagship (2026-12-09, user):**
  - **Scare off merchant ships:** speeds up the clock (the ship deck) and denies trade.
  - **Chase smugglers:** prisoners for Authority.

  Every round is a choice between them, and the smugglers can read which. Watch: "sit on the
  busiest ship" must not dominate; the check is one ship per move, and the next one arrives
  somewhere predictable.

- **Charters (2026-12-04):** forced to create business when a good dries up, but it picks where (see
  Buildings).

Seeds (2026-12-04, all open):

- **Its own dial,** like the smugglers' but maybe another shape. The Navy's speed comes from
  upgrades it buys.
- **Jetsam:** it may haul cargo that a chased smuggler throws overboard. That fills its hold and
  slows it, and gives it a side mission: take recovered goods to a market.
- **Prisoners (2026-12-04):** a capture takes every sailor aboard (never the captain). The Navy hauls them in its own
  hold and delivers them to Fort for Authority (how much: ?; the parked Gaol could be where they
  go). Any that don't fit its hold go back to the supply.

## Kernel

### Movement (2026-12-04)

Two Generals is parked (see [archive/DESIGN-two-generals.md](./archive/DESIGN-two-generals.md)). The
first self-play found hand management for movement too limiting, and passing cards to pick orders
and movement hid everything else emerging in the game. Playtest without it entirely; it may come
back.

- **Course cards:** every player, the Navy included, holds the same 5 all game: North, East, South,
  West and Anchor. Play one face-down each round; it comes back to hand at the end of the round. No
  played pile, no discards, nothing to buy.
- **Smugglers commit, then the Navy,** then everyone reveals at once. In practice simultaneous; the
  order is the spirit of the rule, so no smuggler re-picks after seeing the Navy commit.
- **Next: a dial.** Each player pre-sets where they're going on a dial, then all reveal. The cards
  stand in until it exists.
- **Anchor (2026-12-09, user): stay put and take your zone's action.** It represents staying put:
  sell tools to upgrade a producer one round, anchor, and load from the reopened tile the next.
  - The old objection (an anchored ship buying all but one cube every round) is gone: any purchase
    flips a producer (see Producers).
  - Whether the lurk rule applies when the Navy is in an anchored ship's zone: ?
  - _Superseded 2026-12-09:_ no action, bonus open. Candidates were +1 sail level, lie low (can't
    be chased), work the shore (an action, but a producer must be bought out), shore leave (a free
    sailor or silver).
- **The Navy's Anchor** is a plain hold for now. Leave room for a Navy perk.
- **Watch in playtest:** with every direction always in hand, a chase is a guessing game, and open
  talk is the Navy's main read. What smugglers need (a producer, a merchant ship) telegraphs where they go.

### Table talk

Open talk, hidden commits (like _Not Alone_). Smugglers may talk freely, but **all talk happens in
front of the Navy**. With no packets (2026-12-04), each player's committed card is the only secret:
plan out loud, and bluff once you've committed.

### Round

The step-by-step round is the reference in [RULES.md](./RULES.md): commit, sail, chase, end of
round. Why it runs that way:

- **Commit order:** see Movement. (Was 2026-12-01: the Navy committed last, after watching the
  receiver declare follow or decline.)
- **Resolution starts with the active player,** then runs round the table, the Navy included. The
  Navy's place shifts as the active seat moves (first on its own round, last when the smuggler after
  it is active, second when the one before it is). That shift sets who lurks (see Conflict). With no
  messages, setting this order is all the active marker does.
- **The Navy's round (2026-12-04):** the active marker reaches the Navy in turn. The Navy sails
  first, and charters are checked (see Buildings). Fine for now: see the whole game come together
  before trimming length.

### Royal Navy

- **One flagship.** Moving several ships is too much cognitive load.
- **Same Course cards (2026-12-04)** as a smuggler, on white faces, so it sails the same board.
- Sits in the **rotating order** like everyone else. Its seat decides which arrivals lurk and which
  act, in the zone it leaves and the one it lands in (see Conflict).
- Unique actions instead of more ships, e.g. **reinforce a port** with soldiers so smugglers who go
  there don't easily get the building's benefit.

### The board: sea zones (2026-12-02; default 2026-12-04)

The board is a grid of sea zones over freeform land, edited at `/brine/map` (`map/`) and printed at
`/brine/print/map`. It replaced the lane graph, now in [archive/](./archive/README.md).

- **Grid:** a 24in square board, 6×6 squares of 4in (`ZONE` in `map/lattice.ts`), sized for room to
  play. Home print for self-play: 9 Letter-portrait tiles of 8in square, 2×2 zones each so seams
  follow grid lines, not zone middles (2026-12-04; was 12 tiles of 8×6in). Hexes (6 winds) were
  tried alongside and dropped 2026-12-04.
- **Land is terrain, not action spaces** ("like Indonesia"): freeform coasts, painted on a fine
  lattice and seeded from real coastlines (Indonesia and the Philippines). About 37% land is fine:
  what you engage with lives on land.
- **A zone is one connected body of water** within a group of cells. Dissolved borders merge cells;
  land splits a group into several zones. Merged zones are deliberately big, to speed movement.
  Zones are numbered in the editor; use the numbers when talking about them.
- **Directions are literal.** North, East, South or West moves you 1 zone that way, chosen over
  sail-until-blocked. Seas are two-way, accepting road-like reversibility.
- **Direction hints** stop soft-locks: only on a side shut by land or the board edge, a printed wind
  disc with a short arrow sends that direction to a chosen zone instead. Placed by hand
  (auto-flagging shut sides was tried and rejected: the author picks them).
- **Homes:** Hideout and Fort are islands, not buildings. Hideout touches zones 7, 14 and 18; Fort
  touches 13 and 17. Smugglers start in any Hideout zone, the Navy in any Fort zone; starting there
  triggers nothing.
- _Open:_ a direction out of a big zone whose side faces several zones (which one?); a shut side
  with no hint (hold?).

### Sailing

- **Direction order (2026-11-30):** one source, the compass rose. Lists go clockwise from N (N E S
  W: card bezels, code).
- **Face-down selection:** every player plays one card face-down to choose where they sail;
  smugglers first, the Navy last (see Movement).
- **Simultaneous reveal, sequential resolution (2026-11-29):** all cards flip at once, so every move
  is known up front. Then, in **rotating first-player order**, each ship moves and takes an action
  where it arrives, unless the Navy is there (it lurks; see Conflict). Everyone knows their own
  priority before choosing, so all the surprise is in the commit. (Was: reveal one at a time.
  Libertalia-style card initiative was rejected as too much load; card numbers stay open as design
  space.)

### Ship mat (dial 2026-12-04)

```
┌──────────────────────────────────┐
│          ▫ ▫  ▫▫▫▫▫▫▫▫▫▫▫▫▫▫▫    │   hull squares stacked out from the arc: 1 1 1 2 2 2 3 3 3
│   ├──┴──┴──┼──┼──┼──┼──┼──┼──┤   │   number line, ticks 0–10, gently arced
│            ❸  4  5  6  7  8  9 10 │   dots: sail levels (the cylinder), start ❸
└──────────────────────────────────┘
```

- **Ship mat:** one per smuggler, the dial alone (2026-12-04): the drawing plus a 6mm margin, about
  239 × 94mm, 2 to a Letter landscape sheet. The 4 tuck columns went with the tableau.
  - **The dial (2026-12-04, `components/ShipMat.tsx`):** one number line on a 1/8-circle arc (45°,
    280mm radius), ticks 0–10, each a notch square to the arc. Tick 0 is a bare start tick with the captain's outline. Out from
    the arc, squares that fit 10mm cubes: ticks 1–9 hold 1, 1, 1, 2, 2, 2, 3, 3, 3 (18). In, dots on
    ticks 4–10 (3 removed 2026-12-07) where the tall cylinder (sail level) stands, numbered past the
    dots; the start (4) is a white numeral on an ink disc, like the wind marks. Rules wording: RULES.md, Your ship.
  - **Speed = cylinder − furthest tick holding any cube** (0 if empty). Cargo only goes below the
    cylinder, so speed is at least 1. A part-filled stack blocks, so speed comes a whole stack at a
    time, and no fill-from-the-left rule is needed: gaps only waste your own room. You may rearrange
    your hold at any time (2026-12-04), so gaps never last.
  - **Counting arc spaces** (a subtraction), not empty ticks between cargo and cylinder (the first
    intent; the same rule shifted one tick). Tick 0 exists so an empty hold has something to count
    from.
  - **Why the stacks grow:** big ships must dump more cargo to speed up; early speed is cheap. From
    a full hold, +1 speed costs 1 cube at levels 3–4, 2 at 5–7, 3 at 8–10. As a share of the hold it
    falls (50% → 17%), which is fine while every cube sells for about the same.

    | Level     | 3 | 4 | 5 | 6 | 7 | 8  | 9  | 10 |
    | --------- | - | - | - | - | - | -- | -- | -- |
    | Max cargo | 2 | 3 | 5 | 7 | 9 | 12 | 15 | 18 |

  - **What speed buys:** escaping the Navy's chase (see Conflict). Not movement: a Course card is
    still one step.
  - **Crew (2026-12-01; reworked 2026-12-07):** sailors sit in hull squares like cargo, so they cost
    room and speed. Recruit them at villages; each is a hand for loading at producers (see
    Buildings, Hands).
  - **Captain (2026-12-07):** every ship has one, always: a meeple in its own outline above tick 0
    on the mat. 1 hand, never cargo, never taken. **Never jettisoned** (2026-12-04): on capture the
    Navy takes them all (see Conflict). Crew symbol: a meeple, `marks/crew.svg`. _Superseded:_
    "stealing" 1 good free per N crew at a source.
  - _Open (2026-12-04):_ **weapons** (2026-12-01) sat in hull squares as combat strength. Smugglers
    no longer fight: drop them (?).
  - **Start (2026-12-01):** the captain, 0 sailors and some silver (?). Opening choice: hire crew
    first for more hands, or straight to a source to load 1 now. Tune starting silver so both openings
    are live.
  - **No damage in v0 (2026-12-04).** (Was: damage tokens in hull squares, repaired at a shipyard.)
  - **Sail costs:** ? for each of 6 steps (4 → 10), paid at a village (2026-12-09; was a harbor).
    The old 5-step track cost 3, 4, 5, 6, 7 (25 to max; value half room, half speed);
    retune against the fixed prices.
  - _Superseded 2026-12-04:_ a hull seen from above [1 2 2 3 2 2 1] under a sails track; a schooner
    in side view (parked as `archive/components/SchoonerShipMat.tsx`); deadliness as a mat track.
  - **Silver** stays loose coins: smugglers pool it by handing it over in the same zone. It takes no
    hold room; **imports (tools, consumer goods) are cubes in the hold** (2026-12-09), like goods.

### Conflict: the chase (rewritten 2026-12-04)

Smugglers are **never on offense**. The speed dial exists so they get away, not so they win. Two
rules; wording in [RULES.md](./RULES.md), Chase.

1. **Lurk:** a smuggler who arrives where the Navy is takes no action.
2. **Chase:** at the end of the round, the Navy picks **one** smuggler sharing its location and
   chases it. Faster than the Navy, it escapes; otherwise it rearranges its hold and throws goods
   overboard, its choice, until it is. Sailors can't be thrown overboard. Out of goods and still not
   faster: captured, and the Navy takes every sailor aboard as prisoners.

- **Sail level decides whether you can escape; cargo decides what it costs.** An empty hold's speed
  is your sail level, so a ship whose level beats the Navy's speed always gets away, at some price.
- **One target is the pack rule.** Only one ship per round is at risk, and the Navy picks. A pack
  can't fight back, but it can sacrifice: an empty decoy beside a loaded ship splits the Navy's
  choice, and the rest slip through. Coordination is about who gets exposed.
- **Company is cover:** "I'm going to Sugar; if the Navy comes, join me" now means a second target
  the Navy has to choose between. Everyone there at the end counts, lurkers included.
- **The Navy's seat sets who lurks.**
  - Zone it leaves: smugglers arriving before it lurk; after it, they act.
  - Zone it lands in: arriving before it, they act (then risk the chase); after it, they lurk.
  - Holding (Anchor): every arrival lurks.
- **Lurkers never act**, even if they escape. A lurk where the Navy then leaves is wasted, the price
  of guessing wrong.
- **Jetsam** goes back to the supply, but the Navy may haul some into its own hold first (?). That
  slows the Navy and gives it a side mission (see Navy's core loop).
- **No home turf.** Smugglers never attack, so the Fort needs no protection rule. No safe harbour
  for smugglers either: the Navy can chase anywhere.
- **Sailors are the stake (2026-12-04).** Carrying crew is a risk, not just lost speed: they can't
  be dumped to escape, and a capture takes them all. **How many** matters, not where they sit (you
  rearrange freely): if your sailors alone, packed low, leave you slower than the Navy, a chase is a
  certain capture.
- **Prisoners earn Authority** when the Navy delivers them to Fort. It carries them in its own hold,
  which slows it. Prisoners that don't fit go back to the supply: they escaped.
- **Rearrange your hold whenever** (2026-12-04), a chase included: anything stricter is too
  punishing. So jettisoning is "any goods you choose", and speed comes from what you carry, not how
  you stacked it.
- _Open:_ the Navy's speed and its upgrades; tie (caught?); how much Authority per prisoner; where a
  captured ship restarts.
- **Spawn trap (open):** a captured ship that restarts beside the Navy is caught again. Idea:
  several non-adjacent home bases, so it can always restart away from the Navy.

#### Homes and raids

- **Homes are enterable.** A smuggler reaching Fort while the Navy is away takes its action
  (Legitimacy). If the Navy sails home that round, it may chase the raider like anywhere else. Same
  for a Navy raiding an empty Hideout (Authority, ?).
- **One flagship can't guard and hunt.** Fort is open every round the Navy is away. Cap raid payoffs
  per round (e.g. +1 Legitimacy per raid, however many raiders; ?) so pack raids don't force the
  Navy to camp home.
- **Gaol parked (2026-11-29):** jailing crew in Fort and breaking them out. Cool, deferred; may come
  back as where prisoners go.

_Superseded 2026-12-04:_ fights with pooled strength on both sides; the Navy beating any lone
smuggler; home turf at Hideout and Fort; the fight-result table (retreats, Legitimacy ↑ for a
smuggler win); the 2026-12-02 zone-map rules (loser placed in a home zone, can't lose in home
waters, pushed out with 1 damage). _Superseded 2026-11-29:_ capture (lose cargo and hand, crew to
the Gaol); defense-only pooling; fights on arrival; the Navy always last.

## Winning

**Shape only (2026-11-28); numbers and triggers deliberately undefined.** Borrowed from _Not Alone_:
one track with Smuggler **Legitimacy** at one end and Navy **Authority** at the other. Both markers
race toward a shared centre space; first to reach it wins.

- **Smugglers** win by reaching the centre before the clock runs out: enough domination across the
  islands.
- **Navy** wins by reaching the centre first (suppression), or when the **clock** runs out. The
  clock is a backstop, not the Navy's main path.
- **Clock candidate (2026-12-09, user): the merchant ship deck.** Ships leave when full or when the
  Navy scares them off; when the deck runs out, the game ends (?).
- **Clock: none in self-play (2026-12-04).** The Skull pile went with the packets (archived). Play
  until you've learned what you came for, and record the round count; pick the clock once the
  economy's pace is known. The Skull pile aimed at ~20 rounds.
- _Open:_ what moves each marker. Can either side push the other's marker back (race vs. tug of
  war)?
- **Camping isn't dominant:** the clock helps the one (unlike _Not Alone_), but the map's two
  markets (rule `E-markets`) mean a Navy sitting on one cedes the other side. It has to chase.

_Superseded 2026-11-24:_ smugglers' cargo quota; Navy wins on a clock that captures advance.

## First prototype

Routes: `/brine` (preview: the zone board, a ship mat, every card face), `/brine/map` (board
editor), `/brine/print/map` (9 Letter tiles), `/brine/print/cards`, `/brine/print/mats` (2 ship mats
per Letter landscape sheet). The v0 lane map's layout notes are archived.

- **Black and white first.** Suits are letter chips N, E, S, W; the Anchor shows an anchor (any
  `marks/<name>.svg` replaces its mark). Color, if it comes later, layers on top and never replaces
  them.
- **Card layout (2026-11-29, `components/CardFace.tsx`):** 2mm margin. A 16mm direction mark
  top-left: the map's letter disc inside a thin compass ring, its own wind's tick a solid pointer
  (`WindBezel`, card only). The name beside it in an 8mm band (caps, 3.2mm, right-aligned, ~17
  characters); the cost coin under the mark. The art is one rectangle laid underneath (59 × 54mm);
  mark and coin sit on it ringed in the card's background, so the art seems to flow around them. A
  fixed 20mm ability strip across the bottom, empty while abilities are parked (2026-12-04).
- **Card faces (2026-11-29):** smuggler cards are mid grey at the top with white names, fading to
  white from 10% to 90% of the art zone; the Navy's are white throughout (its ship is the white
  one). Every card's ability text is dark on white. Every corner mark sits in the same 16mm paper
  well; dropped-in SVGs are inscribed in it. Hatching and a dark Skull were tried the same day and
  dropped.
- **Decks (2026-12-04):** 5 Course cards per player (North, East, South, West, Anchor), all the
  same; the Navy's on white faces. Print run: 2 smugglers and the Navy, 15 cards. Backs needn't
  match (no packets).
- Pawns and contraband: any cubes or meeples.

## Map generator (v0 built, 2026-11-25)

Lane graphs only: the board is now sea zones (see The board), and the lane map it fed is archived.
The generator stays runnable.

`npm run brine:gen` → `gen/maps.json` → view at `/brine/gen`. Constraints live in
`gen/constraints.ts` (rules must be 0, wishes rank). Findings:

- The A–E constraints already solve at 7 islands with no fillers; 14 islands is the preferred size.
- **Two-way pairs aren't needed.** A "few two-way pairs" wish drops them to 0 (an easy retreat is
  dull) at the cost of ~30 corridors for 14 islands. Maps then read as one-way routes, not roads:
  every non-base island keeps exactly 2 exits, the quickest way back is a 3-hop loop, and some
  fillers become whirlpools with 5+ lanes in (natural Navy ambush spots).
- **Lanes in: 2–4**, like lanes out (a choice of approach, no whirlpools). This makes the map tight
  (almost every island is 2 in / 2 out), so 0 two-way pairs then costs 2–3 crossings.
- **Two-way pairs are tolerated, not banned:** up to 10% of corridors cheaply, hard cap at a third
  (a supermajority stays one-way). Maps settle on exactly 2 pairs with 0 crossings.

- **Both markets pull (2026-11-27, rule `E-markets`):** each market is **strictly** the nearest for
  at least one good (a real 2/1 split; ties don't count), and for every good the other market's loop
  is at most 1 hop longer. Market loops **never pass Hideout or Fort**: a "fallback" through the
  Navy's home is no fallback. The first version counted ties and base routes, and let one market win
  everything. Every saved map before the rule already split the goods but left the second market 2–5
  hops further.
- **3+ exits, 2+ entries (2026-11-27):** every island offers a choice of 3+ lanes out (max 4 both
  ways). 3+ entries too was tried and made the map nearly full: ≥42 lanes on 14 islands against at
  most 36 corridors without crossings, so the maps sat on the crossing cap and broke on near misses
  (0/16 solved). Dropping entries to 2+ and the crossing cap to 15% solves 14/16 (5/16 once the
  strict market rule landed). Every island ends up with exactly 3 exits.
- **Two-way pairs never chain (rule):** no pair may have pairs at both ends, so no A ⇄ B ⇄ C ⇄ D
  (nor a two-way triangle). A ⇄ B ⇄ C is legal but discouraged (wish `two-way-apart`). Two-way pairs
  themselves are fine: free up to 25% of corridors (hard cap still a third). Result: 6–8 pairs,
  mostly isolated.

Search for maps instead of hand-placing them. Island count and positions are free; the search scans
island counts to find roughly how few islands the wanted properties need.

- **Terms:** a **lane** is one-way (A→B) and carries 1–3 suits (of 4); a **shared lane** carries 2+;
  a **two-way pair** is A→B plus B→A; a **corridor** is any island pair joined by lanes.
- **Two-way pairs** are drawn as two parallel lines (as in v0), but count as one corridor for
  crossings.
- **Drawability:** corridors = 4n − suits merged into shared lanes − two-way pairs. A readable map
  needs roughly 1.5n–2n corridors, so shared lanes and two-way pairs are load-bearing.
- **Crossings** are allowed but rare (start at ≤10% of corridors); survivors become deliberate
  features. Corridors default to natural neighbors (Delaunay), with long ones penalized.
- **Pipeline:** search graph + rough positions (annealing) → rank → polish the winners with the
  existing layout relaxation, keeping each island's lane order.

### Generator backlog (2026-11-25)

1. **Pin favorite maps.** A seed only reproduces a map under the same constraints; every rule change
   reshuffles results. Add a "save this map" step before relying on any one.
2. **Fillers become actions.** 7 of 14 islands are blank. As island actions get defined (Shipyard,
   Gaol, Pearl, …), give them roles, and likely their own rules (e.g. Pearl as a remote dead end).
3. **Suits.** Done once, by hand-run script, for seed 114000: one exit per island carries two suits,
   chosen so following one suit forever cycles through 4–5 islands (no ping-pong); re-lettered at N
   Market and Shoals 2026-12-01 for fast loops. **Fold into the generator with the fast-loop rule**
   (see Loop speed): every wind has a 2-card loop, spread across all three goods and both markets.
   The lane graph must offer the loops first: seed 114000 has only 4 candidate 2-card loops, all
   Sugar or Rum.
4. **Print bridge.** Done once for seed 114000 (2026-11-27): `map/map.ts` now holds its lanes,
   islands scaled into the field and nudged ≥1.75in off the folds (crossings kept at 5, the
   generator's geometry rules still met). Fillers became named blank islets.
5. **Readable ranking.** 8+ weighted wishes pull against each other. If the ranking stops matching
   the eye, show a per-wish breakdown on each card.

## Open questions

- Chase numbers: the Navy's speed, its dial's shape and upgrades, sail costs, the tie rule.
- Capture: what prisoners are, what they're worth, where a captured ship restarts (spawn trap).
- **Navy asymmetry (open, 2026-11-29):** how the Navy plays differently from the smugglers.
  Reinforce Port is the only idea left (Intercept went with the packets).
- Building tiles: see Buildings, Open. Merchant ships: see Merchant ships, Open.
- **Anchor:** a Navy perk later (see Movement).
- **The dial** that replaces the hand (see Movement): its shape, and whether the Navy's differs.
- **The clock** (see Winning).
