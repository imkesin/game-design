# Brine (working title)

- **Status:** seed (2026-11-23). Interview in progress; nothing numbered, mapped or playtested.
  2026-11-24: map visuals parked as good enough; now rebuilding from the smugglers' economic loop
  (designed as a smugglers-only Euro first, the Navy added afterwards as tension).
- **Hook:** a many-vs-one game built on the
  [Two Generals Problem](https://en.wikipedia.org/wiki/Two_Generals%27_Problem): coordinating over
  an unreliable channel.
- **Players:** 3–7 (1 Navy vs 2–6 Smugglers).

## Fantasy

You and the other players are a team of **smugglers** (the "many") trying to slip past the **Royal
Navy** (the "one").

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

- **Four goods (2026-12-04),** lowest to highest value: **Sugar, Tobacco, Spices, Pearls**. Rum is
  gone; Pearls are back. Scarcer goods have fewer producers and lower top levels (see Buildings).
- **Buy at an open producer:** up to its level in goods, per visit. Price: ? (likely a market table
  beside the board).
- _Superseded 2026-12-04:_ a finite stock pool per source; loading at "first good free, each extra
  1 + 1 per other smuggler there"; the Sugar/Rum/Spices table.

#### 2. Sell

- **Where (2026-12-04):** harbors buy every good; villages buy Sugar and Tobacco, at a lower margin.
  Whether prices move at all is open ("not sure we'll even have a dynamic market"). Tiles hold no
  state, so any prices live in a market table beside the board.
- **Global market board (2026-11-25):** one price track per good, shared by every island with a
  market symbol ⚓ (sell OR that island's other action). Many outlets, so the Navy can't blockade
  the only source of gold. _Superseded below:_ per-market prices.
- _Open (was the plan before 2026-12-04):_ each market has a price per good that **drops with every
  sale and does not recover** (except through special effects), down to a **minimum** value. Selling
  the same good in the same place wears it out, so smugglers are pushed to other markets for their
  demand.
- _Open:_ starting prices per market and good (does each market crave one good?), the drop per sale,
  the floor.

#### 3. Invest

- **Purse:** gold is per ship, so loading costs are personal choices. Smugglers in the **same zone**
  may pool gold to invest: investing is a rendezvous.
- **Backing producers (2026-12-04):** spend sailors to raise an exhausted producer a level (see
  Buildings). Economy only: no Legitimacy.
- **Trade drives growth (2026-12-04):** selling at villages or harbors, and hiring sailors, advance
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
  purpose): 36 slots, drawn in the map editor. Three kinds: **producers, villages, harbors.**
- **Arrival = one building's action, your choice** ("1 mission"). A zone with several buildings adds
  options, not actions.
- **No state on tiles.** A tile's pips are its level; it changes only by flipping or being swapped.
  Prices, if any, live beside the board.

#### Producers

- **One good each; level N = buy up to N per visit.** Two sides: **open** (clean white) and
  **exhausted** (partly dark).
- **Buying all N flips it** to exhausted; N − 1 or fewer leaves it open. Exhausting is always the
  buyer's choice: a bigger haul now, and the producer is shut for everyone.
- **Top level by good:** Sugar IV, Tobacco III, Spices II, Pearls I (Pearls never upgrade).
- **Upgrade (smugglers):** at an exhausted producer below its top level, one ship spends L sailors
  to raise it to level L (2 to reach II, 3 to reach III). Swap in that good's level-L tile, open
  side up; the old tile leaves the game. The ship loads L of the good free. No level-L tile left: no
  upgrade.
  - **Upgrades grow with the ship:** sailors take hold squares, so a starting ship (level 3, 2
    squares) can only reach II. Level III needs sails 4+, IV needs 5+: raise your sails at a harbor
    first. Intended.
  - **One ship's sailors only,** no pooling: tiles hold no partial progress. A crowd chains it
    instead, one arrival each: Sugar I exhausted → (2 sailors) Sugar II → (buy 2) exhausted → (3
    sailors) Sugar III.
  - **The free load isn't a purchase,** so the new tile stays open for the next ship.
  - **Sailors become cargo** in the same hold squares: the hold doesn't fill further.
- **Charters (Navy):** on the Navy's own round, for each good whose producers are **all** exhausted:
  every producer of that good flips open (level kept), then the Navy charters the **lowest level**
  of that good left in supply into any empty slot. None left: the flip still happens.
  - **Why:** the Navy is forced to create business (its Authority rests on taxable commerce), but it
    picks the place, so new producers land where they're hardest on the smugglers.
  - Smugglers set the timing: only they exhaust producers, so they decide when a good dries up.
  - **Goal: the incentives push smugglers to reach every source.** A good only resets when all its
    producers are exhausted, so a pack that only works the near ones never gets a refresh.
  - _Open:_ cadence. The check runs once per lap (every 7th round at 6 smugglers, ~3 times a game),
    so a dried-up good can wait ~6 rounds. Hard to fix without a fixed trigger, which would undercut
    the goal above.
- **Supply** (level I, II, …): Sugar 7/6/5/4, Tobacco 4/3/2, Spices 3/2, Pearls 2: 38 tiles.
  Upgrades and charters draw from the same stacks, so every upgrade brings the last charter of a
  good closer.

#### Villages and harbors

- **Pips = how much a place deals with you per visit** (2026-12-04), on every tile: a producer sells
  you up to N; a village recruits up to N sailors and buys up to N goods. One meaning to learn.
- **Village:** always open, never flips. Up to N recruits and up to N Sugar or Tobacco bought, at a
  lower margin than a harbor. New villages develop as the economic activity track advances (see
  Invest).
  - _Open:_ in one visit, both (each up to N), both sharing N, or one or the other. The user wants
    to play the flow before deciding.
  - **Recruit by barter (2026-12-04):** 1 good of any kind per sailor. Sugar is the efficient
    currency, so sailors are how cheap goods climb the value ladder: 2 Sugar → 2 sailors → upgrade
    Spices I to II → 2 Spices and a better tile. That's the reason to haul Sugar to a village rather
    than straight to a harbor. (Gold was the first thought.)
  - **Recruiting is economic activity:** each sailor hired advances the economic activity track,
    like a sale.
- **Harbor:** a market and a shipyard in one. Sell any good; raise your sail level. More enter play
  after setup (how: ?).

#### Setup

- **12 tiles:** Sugar I ×4, Tobacco I ×2, Spices I, Pearls I, 2 villages, 2 harbors. That leaves
  Level I for charters: Sugar 3, Tobacco 2, Spices 2, Pearls 1.
- **The Navy and the smugglers alternate,** picking a tile from the set and a slot for it. Who goes
  first and how the smugglers choose: TBD.
- **At setup only, 1 tile per zone,** so the opening map has no strange clumps. After setup, zones
  may hold several.

#### Tile print

- 20mm square, greyscale, on Letter sticker sheets (`/brine/print/tiles`): faces butted edge to edge
  with cut ticks in the margin, a producer's two sides side by side. Villages and harbors are
  one-sided.
- **Icon:** mid grey (`#737373`, a step lighter than the dark half), 14mm, dead centre, outlined in
  paper so it stands out on the dark half. **No icon yet: the name** (the user finds it clearer),
  treated the same.
- **Pips** (the level): small ink marks, two to a row. **Producers: squares** (like the goods cubes
  they sell), top-left. **Villages: dots,** bottom-right: the corner alone tells the kind, each
  ringed in paper. They stay on the white half, so the level reads on both sides (upgrading needs
  it).
- **Open side** all white; **exhausted side** dark from halfway down.
- Village levels and counts and harbor counts are placeholders in `tiles/tiles.ts`.

#### Open

- Where cards are bought (the hand faucet; near Hideout).
- How harbors enter play after setup.
- Buy and sell prices; recruiting cost; village levels and counts; harbor counts.
- When in the Navy's round the charter check happens; whether chartering earns Authority.

_Superseded 2026-12-04:_ a source sharing a zone with a market for its good has no demand there (not
carried into the tiles; revisit with prices). The named-island catalog (Gull Rock, Docks, Reef, …)
is archived with the lane map; don't build on it.

Hand management is Concordia-style (all cards in hand or played pile, no deck).

### Navy's core loop

TBD. Lead from the aspiration: revenue from controlled trade pays for the fleet.

- **Charters (2026-12-04):** forced to create business when a good dries up, but it picks where (see
  Buildings).

Seeds (2026-12-04, all open):

- **Its own dial,** like the smugglers' but maybe another shape. The Navy's speed comes from
  upgrades it buys.
- **Jetsam:** it may haul cargo that a chased smuggler throws overboard. That fills its hold and
  slows it, and gives it a side mission: take recovered goods to a market.
- **Prisoners (2026-12-04):** a capture takes every sailor aboard. The Navy hauls them in its own
  hold and delivers them to Fort for Authority (how much: ?; the parked Gaol could be where they
  go). Any that don't fit its hold go back to the supply.

## Kernel

### Messages (the unreliable channel)

Rewritten 2026-11-28. Smugglers have two kinds of card with the same back:

- **Winds** (N/E/S/W) and the Anchor: dealt to hands.
- **Skulls** (were Misses): never dealt. They start in one face-up **Skull pile** shared by the
  table. The pile is the clock (see Winning).

Every round a smuggler is active, they **must** send one message, to a smuggler in **another zone**.
If every smuggler shares one zone, there is no message that round (2026-12-01). The step order
within the round is in [RULES.md](./RULES.md), Sailing selection; the steps below are the packet's
own life.

Discards go to **the deep sea** (was: the box), out of the game.

1. Take **3+ Skulls** from the pile (was 2+; 2026-12-01).
2. Add exactly 1 Wind from your hand: the **orders** (never the Anchor). Shuffle face-down; this is
   the packet.
3. **Intercept** (Navy, optional, instant card): take 1 packet card blind, look at it, put it in the
   deep sea. Then openly add 1 Skull from the pile. The Navy never forges.
4. **Loss:** 1 random card goes to the deep sea, unseen.
5. The receiver looks at the packet and takes 1 card as orders, then either:
   - **Follows:** plays it face-down as this round's sail card. A public ack, but nobody knows if
     it's a Wind or a Skull. Once revealed and resolved, it goes into the receiver's **tableau**
     instead of their played pile: a free move and a free build.
   - **Refuses:** puts it in the deep sea and sails from their own hand as normal.
6. Either way, **return 1 Skull** to the pile (mandatory) and put the rest in the deep sea.

**Why 3+ Skulls (2026-12-01):** after the loss the receiver holds 3 cards, at least 2 of them
Skulls, so they can always follow with any card (Wind or Skull) and still return a Skull. With 2+ a
receiver holding 1 Skull + 1 Wind who followed the Skull had none to return: an exception, and a
tell that broke the bluff. Cost: the Wind survives the loss 3/4 of the time (was 2/3); if that's too
safe, lose 2 cards rather than going back to 2+.

_Superseded 2026-12-01:_ **same-island messages** (orders handed straight over, no Skulls). The
receiver must be in another zone; a table all in one zone sends nothing.

**A Skull as orders** (the Wind was lost or intercepted, or the ack is a bluff): when revealed in
the sail phase, the ship **holds** (no arrival, no action). The Skull goes to the deep sea, not the
pile, so the clock math holds. **Anything more: TBD (2026-12-04).** Deadliness (+1 combat strength,
the Pirate side) is gone: smugglers no longer fight (see Conflict), and there's no good use yet.

**Clock math:** a message with k Skulls costs the pile exactly k − 1 (so 2 at minimum), plus 1 per
intercept. No exceptions. A round with no message costs nothing. Extra Skulls buy reliability with
time.

**Empty-handed sender (2026-11-29):** an active smuggler with no Wind in hand (likely with 4
starters) reveals their hand to prove it, and **3 Skulls** (?) go from the pile to the deep sea (was
2; raised 2026-12-01 with the 3+ packet). Deliberately harsh, to punish poor planning: more than the
clock cost of the cheapest message (2 Skulls plus a Wind), so emptying your hand on purpose never
pays. It also tells the Navy, before it chooses, that this ship must Anchor. Distinct from the
game-end case below (fewer than 3 Skulls).

### Table talk

Open talk, hidden hands (like _Not Alone_). Smugglers may talk freely, but **all talk happens in
front of the Navy**. Packets are the only private channel, and they are lossy and interceptable.

- **Acks are bluffable.** Only the receiver knows whether a Wind or a Skull made it across, so
  following orders (or "I didn't get it") may be a bluff aimed at the Navy.
- **Risk (watch in playtest):** private codes ("same as my favorite fruit") could make packets
  redundant. Consider a soft rule against them if it happens.

### Round

The step-by-step round is the reference in [RULES.md](./RULES.md) (2026-12-01): sailing selection,
sail, chase, end of round. Why it runs that way:

- **Smugglers commit before the packet's fate is known.** Every smuggler but the receiver, sender
  included, commits a sail card right after the packet is built, before the intercept and the loss.
  Nobody gets to react to what survived except the receiver.
- **The receiver plays once (2026-12-01):** no fallback committed early. They commit at follow or
  decline, a packet card or a hand card, so no one ever picks a committed card back up.
- **Follow or decline is declared aloud.** It's a public ack, but whether a Wind or a Skull made it
  across stays hidden until the reveal, so it may be a bluff.
- **The Navy commits last (2026-12-01),** after watching the whole table: body language, the
  receiver's declaration, any careless talk ("I'm sailing east"). A loose-lipped receiver gets
  hunted. This replaced simultaneous selection for everyone.
- **Resolution starts with the active player,** then runs round the table, the Navy included. The
  Navy's place shifts as the active seat moves (first on its own round, last when the smuggler after
  it is active, second when the one before it is). That shift sets who lurks (see Conflict).
- **The Navy's round (2026-12-04):** the active marker reaches the Navy in turn. That round sends no
  message (a break in the rhythm of message passing), the Navy sails first, and charters are checked
  (see Buildings). It costs the clock nothing, so games run a round longer per lap of the table.
  Fine for now: see the whole game come together before trimming length.
- With 2 smugglers, sender and receiver alternate, so an ack can land next round at the earliest.

### Royal Navy

- **One flagship.** Moving several ships is too much cognitive load.
- **Same suits.** The Navy deck uses the same four winds, so it sails the same board. Plus Navy
  specials, e.g. instant Intercept. It never puts its own cards in a packet, so its deck needn't
  look like the smugglers'.
- Sits in the **rotating order** like everyone else. Its seat decides which arrivals lurk and which
  act, in the zone it leaves and the one it lands in (see Conflict).
- Unique actions instead of more ships, e.g. **reinforce a port** with soldiers so smugglers who go
  there don't easily get the building's benefit.

### The board: sea zones (2026-12-02; default 2026-12-04)

The board is a grid of sea zones over freeform land, edited at `/brine/map` (`map/`) and printed at
`/brine/print/map`. It replaced the lane graph, now in [archive/](./archive/README.md).

- **Grid:** a 24in square board, 6×6 squares of 4in (`ZONE` in `map/lattice.ts`), sized for room to
  play. Home print for self-play: 12 Letter-landscape tiles of 8×6in. Hexes (6 winds) were tried
  alongside and dropped 2026-12-04.
- **Land is terrain, not action spaces** ("like Indonesia"): freeform coasts, painted on a fine
  lattice and seeded from real coastlines (Indonesia and the Philippines). About 37% land is fine:
  what you engage with lives on land.
- **A zone is one connected body of water** within a group of cells. Dissolved borders merge cells;
  land splits a group into several zones. Merged zones are deliberately big, to speed movement.
  Zones are numbered in the editor; use the numbers when talking about them.
- **Winds are literal directions.** A sail card moves you 1 zone that way, chosen over
  sail-until-blocked. Seas are two-way, accepting road-like reversibility.
- **Direction hints** stop soft-locks: only on a side shut by land or the board edge, a printed wind
  disc with a short arrow sends that wind to a chosen zone instead. Placed by hand (auto-flagging
  shut sides was tried and rejected: the author picks them).
- **Homes:** Hideout and Fort are islands, not buildings. Hideout touches zones 7, 14 and 18; Fort
  touches 13 and 17. Smugglers start in any Hideout zone, the Navy in any Fort zone; starting there
  triggers nothing.
- _Open:_ a wind out of a big zone whose side faces several zones (which one?); a shut side with no
  hint (hold?).

### Sailing

- **Wind order (2026-11-30):** one source, the compass rose. Lists go clockwise from N (N E S W: mat
  columns, card bezels, code).
- **Wind = orders (2026-11-28).** The sender picks where the receiver sails this round; the receiver
  reads the board to see where that lands them. (Was: the sender's own intent.)
- **Face-down selection:** every player plays one card face-down to choose where they sail;
  smugglers first, the Navy last (see Round).
- **Simultaneous reveal, sequential resolution (2026-11-29):** all cards flip at once, so every move
  is known up front. Then, in **rotating first-player order**, each ship moves and takes an action
  where it arrives, unless the Navy is there (it lurks; see Conflict). Everyone knows their own
  priority before choosing, so all the surprise is in the commit. (Was: reveal one at a time.
  Libertalia-style card initiative was rejected as too much load; card numbers stay open as design
  space.)

### Hand management (Concordia-style)

- Played sail cards go to your **played pile**, face-up.
- **Anchor** card: a special card, not a Wind and not a Skull. Stay put, then:
  1. You may **tuck 1 Wind from your played pile** into its tableau column (2026-11-30). Only a card
     already sailed with, never one from hand.
  2. Scoop the rest of your played pile back to hand.

  Anchoring is **not an arrival**, so it does **not** trigger an action. Actions happen only when
  you sail in.
- **The Anchor is precious design space:** it's the natural home for any future ramp. Spend it
  carefully; don't pile more onto it without weighing what it displaces.
- **Multi-use cards (2026-11-28):** in hand, a card is movement (its wind). In a **tableau**, it's
  an ability fired by the delivered orders (see Ship mat and tableau). Tableau cards never come back
  to hand. Tension: keep Winds for movement economy, or get them built for power.
- **Two ways into a tableau (2026-11-30):**
  - **Followed orders:** the Wind leaves the sender's hand for good, moves the receiver, then joins
    the receiver's tableau. The receiver builds for free; the sender pays. Refused, lost or
    intercepted Winds go in the deep sea, so hands shrink every round.
  - **Anchor tuck:** 1 card from your own played pile. Scales with player count (everyone Anchors on
    their own cycle), but costs your own movement.
- **Buying cards** is the faucet that refills hands (a card row, prices: ?).

### Ship mat and tableau (2026-11-30; dial 2026-12-04)

```
┌──────────────────────────────────┐
│          ▫ ▫  ▫▫▫▫▫▫▫▫▫▫▫▫▫▫▫    │   hull squares stacked out from the arc: 1 1 1 2 2 2 3 3 3
│   ├──┴──┴──┼──┼──┼──┼──┼──┼──┤   │   number line, ticks 0–10, gently arced
│            ❸  4  5  6  7  8  9 10 │   dots: sail levels (the cylinder), start ❸
│   N   │   E   │   S   │   W      │   4 wind columns, one row
└──────────────────────────────────┘
[ N strip ][ E strip ][ S strip ][ W strip ]   cards tuck under the bottom edge
[ N strip ]           [ S strip ]              a 2nd card tucks under the 1st
```

- **Ship mat:** one per smuggler. Four wind columns in one row, clockwise round the rose (N E S W),
  each a sleeved card wide (66mm, 4mm gaps): 276mm, so it prints on Legal landscape, 1 per sheet.
  Each column's tuck slot is a short trapezoid standing on the bottom edge, its top edge through the
  centre of the card's own wind mark (same compass bezel as the cards).
  - **The dial (2026-12-04, `components/ShipMat.tsx`):** one number line on a 1/8-circle arc (45°,
    280mm radius), ticks 0–10, each a notch square to the arc. Tick 0 is a bare start tick. Out from
    the arc, squares that fit 10mm cubes: ticks 1–9 hold 1, 1, 1, 2, 2, 2, 3, 3, 3 (18). In, dots on
    ticks 3–10 where the tall cylinder (sail level) stands, numbered past the dots; the start (3) is
    a white numeral on an ink disc, like the wind marks. Mat 120mm tall. Rules wording: RULES.md,
    Your ship.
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

  - **What speed buys:** escaping the Navy's chase (see Conflict). Not movement: a sail card is
    still one step.
  - **Crew (2026-12-01; reworked 2026-12-04):** sailors sit in hull squares like cargo, so they cost
    room and speed. Recruit them at villages; spend them to upgrade exhausted producers, where they
    turn into that many goods (see Buildings). **Never jettisoned** (2026-12-04): on capture the
    Navy takes them all (see Conflict). Crew symbol: a meeple, `marks/crew.svg`. _Superseded:_
    "stealing" 1 good free per N crew at a source.
  - _Open (2026-12-04):_ **weapons** (2026-12-01) sat in hull squares as combat strength. Smugglers
    no longer fight: drop them (?).
  - **Start (2026-12-01):** 0 crew and some gold (?). Opening choice: hire crew first for free goods
    later, or straight to a source to buy goods now. Tune starting gold so both openings are live.
  - **No damage in v0 (2026-12-04).** (Was: damage tokens in hull squares, repaired at a shipyard.)
  - **Sail costs:** ? for each of 7 steps (3 → 10), paid at a harbor. The old 5-step track cost 3,
    4, 5, 6, 7 (25 to max; value half room, half speed); retune once sell prices exist.
  - _Superseded 2026-12-04:_ a hull seen from above [1 2 2 3 2 2 1] under a sails track; a schooner
    in side view (parked as `components/SchoonerShipMat.tsx`, not on any route); deadliness as a mat
    track.
  - **Gold** stays loose coins: smugglers pool it by handing it over in the same zone.
- **Tableau = tucked cards.** A card tucks under the mat's bottom edge in its wind's column, only
  its 20mm ability strip showing. A 2nd card tucks under the 1st, 20mm lower. **No cap** for now
  (see how inflow plays out).
- **Abilities are per card.** Symbol-first: one large icon on the strip, rules on a player aid.
  Reactive abilities (e.g. **Evade**: skip a chase) get a distinct border so the Navy can spot them
  across the table.
- **Activation: the order column (2026-11-30).** When the round's orders are revealed as a Wind,
  **every smuggler** fires that wind's column. A Skull, refusal, loss or intercept means **no one
  fires** this round. Your own sail card is only movement. The Navy's wind never counts. Activation
  is free.
- **Picking the order wind is a table decision:** move the receiver well, and open the column that
  pays the most tableaus. Open talk can announce it early, but tells the Navy where the receiver
  lands.
- **Your turn** (sequential resolution): fire your column's abilities in any order, each before or
  after moving; then take your arrival action.
- _Superseded 2026-11-30:_ the compass-rose mat with full cards above and below (2 per wind, 8 max);
  choosing one quadrant, your sail wind or the delivered order wind, with same-island orders opening
  it only to their pair. _Superseded 2026-11-29:_ activation by matching sail winds; firing both
  quadrants.
- _Open:_
  - Is the Anchor tuck enough inflow at 6 smugglers? Backups: buy straight to tableau at a card
    building; buildings that grant a tuck.
  - Does a followed card join the tableau before or after its own turn (can it fire itself)?
  - Can abilities come after the arrival action?
  - Evade's exact effect (sit out the chase? +speed? slip to a neighbouring zone?). Cheap Evades
    could defang the Navy's threat.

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
- **Clock = the Skull pile** (2026-11-28). The game ends when the active smuggler must send a
  message and can't: fewer than 3 Skulls left (2026-12-01).
- **Pile size: 45 Skulls, at every player count (2026-12-01).** Target ~20 rounds: a message costs k
  − 1, so minimum packets give ⌊(45 − 1) / 2⌋ = 22 messages, and intercepts and padding bring it to
  ~20. Estimated play: 45–60 min at 3–4 players, 65–90 at 6–7. Loops per smuggler don't depend on
  player count (everyone sails every round): ~4 at 20 rounds with 6 Winds in hand, more with double
  cards. Fixed, not scaled per smuggler: scaling made 7-player games 18+ rounds with the longest
  rounds. A table all in one zone sends no message, so it can't trigger the end. **Stalls are kept
  on purpose (2026-12-01):** the epic finish is the whole team sailing as one pack to win; don't add
  a no-message Skull cost. Like football's last play at 0:00: smugglers who huddle together at the
  end keep the game alive.
- _Open:_ what moves each marker. Can either side push the other's marker back (race vs. tug of
  war)?
- **Camping isn't dominant:** the clock helps the one (unlike _Not Alone_), but the map's two
  markets (rule `E-markets`) mean a Navy sitting on one cedes the other side. It has to chase.

_Superseded 2026-11-24:_ smugglers' cargo quota; Navy wins on a clock that captures advance.

## First prototype

Routes: `/brine` (preview: the zone board, a tucked-mat demo, every card face), `/brine/map` (board
editor), `/brine/print/map` (12 Letter tiles), `/brine/print/cards`, `/brine/print/mats` (1 ship mat
per Legal landscape sheet). The v0 lane map's layout notes are archived.

- **Black and white first.** Suits are letter chips N, E, S, W; a Skull card shows a skull (Lucide
  placeholder until `marks/skull.svg` lands; any `marks/<name>.svg` replaces its mark). Color, if it
  comes later, layers on top and never replaces them.
- **Card layout (2026-11-29, `components/CardFace.tsx`):** 2mm margin. A 16mm wind mark top-left:
  the map's letter disc inside a thin compass ring, its own wind's tick a solid pointer
  (`WindBezel`, card only). The name beside it in an 8mm band (caps, 3.2mm, right-aligned, ~17
  characters); the cost coin under the mark. The art is one rectangle laid underneath (59 × 54mm);
  mark and coin sit on it ringed in the card's background, so the art seems to flow around them. A
  fixed 20mm ability strip across the bottom. (Was sized for tucking under the ship mat; the mat now
  sits between full cards, so the strip is free to change.)
- **Card faces (2026-11-29):** smuggler cards (Winds, Skulls, Anchor) are mid grey at the top with
  white names, fading to white from 10% to 90% of the art zone; the Navy's are white throughout (its
  ship is the white one). Every card's ability text is dark on white. Every corner mark sits in the
  same 16mm paper well; dropped-in SVGs are inscribed in it. Hatching and a dark Skull were tried
  the same day and dropped.
- **Matching backs:** Winds, Anchor and Skulls share one back so a packet is blind. Faces no longer
  need to match across decks (no forging since 2026-11-28): Navy cards and upgraded Winds may look
  different.
- **Decks:** each Wind will carry its own tableau ability, so Winds stop being identical (?). Skull
  pile = **45** (2026-12-01; see Winning, clock). Navy = 3 of each suit plus 1 Anchor (13). The
  Intercept card was pulled from the print 2026-11-29: the Navy's asymmetric play is being
  rethought, and its rule in Messages step 3 stays only as reference.

#### Smuggler starters (2026-11-29)

- **Hand: 4 random Winds + 1 Anchor**, dealt from two pools: 3 level-0 + 1 level-1 (?). Every hand
  has exactly one good card, so the randomness stays fair. Hands skew by wind by chance; skew splits
  packs (rounds two ships can sail together per Anchor cycle = sum of per-suit minimums).
  Rebalancing is by buying cards (followed orders go to the tableau, not the hand). Was 2 of each
  suit, then a seat-rotated 3/3/1/1.
- **Deliberately weak,** so buying cards is an early priority and every bought card can be stronger.
  Level 0 = no cost coin.
- **Gift economy:** abilities only work in a tableau, and the only way in is someone else's followed
  orders. A starting hand's power is what it can _give_. "Who gets my one level-1 card?" is the
  first real decision, and it travels in a lossy, interceptable packet: a Two Generals bet from
  round 1. Level 1 starters also get tableaus building from the first message.
- **Level-0 abilities: simple, not weak.** One clause, on the everyday economy, no new concepts,
  since new players meet these first. The niche comes from firing the right wind (your own sail, or
  orders someone sent that way) while in the right place, not from rules complexity. Never strictly
  worse than a bought card, just narrower. Example:
  - **Sweet Deal:** when you sell Sugar, +1 gold.
  - Likely family: +1 on one basic action for one good (load or sell × Sugar, Tobacco, Spices,
    Pearls). ?
- No Wind to send: see Messages, **Empty-handed sender**.
- _Open:_ the level-1 pool (cards, count); whether the pools stay 4 per suit.
- _Open:_ the card faucet must be within a move or two of Hideout, or weak starts stall.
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
- **Pack (2026-12-01):** a table all in one zone sends no message: the clock stalls, but nobody
  activates and no tableau grows. The pack pays in engine, not time. Watch whether that's enough to
  split packs, or whether stalling the clock is worth it late. Other pressure: crowd loading costs,
  falling market prices, the Navy denying the pack's next stop. A pack of 2 out of 4 still messages
  (to the others), so only a whole-table huddle stalls.
- **Navy asymmetry (open, 2026-11-29):** how the Navy plays differently from the smugglers.
  Intercept (card pulled) and Reinforce Port are the only ideas so far.
- Building tiles: see Buildings, Open (card shop, new harbors, prices).
- Navy Anchor: same rule as smugglers?
