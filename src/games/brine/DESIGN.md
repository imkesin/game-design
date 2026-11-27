# Brine (working title)

- **Status:** seed (2026-11-23). Interview in progress; nothing numbered, mapped or playtested.
  2026-11-24: map visuals parked as good enough; now rebuilding from the smugglers' economic loop
  (designed as a smugglers-only Euro first, the Navy added afterwards as tension).
- **Hook:** a many-vs-one game built on the
  [Two Generals Problem](https://en.wikipedia.org/wiki/Two_Generals%27_Problem): coordinating over
  an unreliable channel.
- **Players:** 3+ (minimum: 2 Smugglers vs 1 Navy).

## Fantasy

You and the other players are a team of **smugglers** (the "many") trying to slip past the **Royal
Navy** (the "one").

### Aspiration (2026-11-24)

Thematic north star; not all of it needs to be on the table.

- **Smugglers** extract enough economic value through contraband to buy **Legitimacy** and found
  **independent Free Ports** that compete with the Crown's.
- **The Royal Navy** is a regional monopoly: it must control trade to pay for its fleet, and needs
  that revenue to defend its own legitimacy.

### Smugglers' core loop

Design it as a smugglers-only Euro first: it must be satisfying with no Navy on the board. The Navy
is then an added, strong tension.

1. **Acquire** goods.
2. **Sell** goods.
3. **Invest** the money: buy Legitimacy, found Free Ports. These advance the smugglers toward
   victory.

**Design principle:** smugglers should sometimes want to work together and sometimes want to spread
out. Rules that make being together good in one place and costly in another drive that interplay
(e.g. strength in numbers against the Navy vs. crowding at sources).

#### 1. Acquire

- Three goods, lowest to highest value. Scarcer goods are worth more. (Pearls dropped 2026-11-25.)

  | Good       | Sources | Stock (finite) |
  | ---------- | ------- | -------------- |
  | **Sugar**  | 1       | large          |
  | **Rum**    | 1       | medium         |
  | **Spices** | 1       | small          |

- **Stock:** each source holds a finite pool of cubes. Loading takes from it, and a crowd empties
  it.
- **Loading:** the first good is free (no cold-start problem). Each extra good
  costs **1 + one per other smuggler already on the island** gold: spend money for action
  efficiency, and a crowd drains a source expensively.
  - Alone: free, 1, 1, … With one ally there: free, 2, 2, …
- _Open:_ stock sizes and refill rule (per round? when emptied? never?); hold size (suggest 3);
  starting prices per good.

#### 2. Sell

- **Global market board (2026-11-25):** one price track per good, shared by every island with a
  market symbol ⚓ (sell OR that island's other action). Many outlets, so the Navy can't blockade
  the only source of gold. _Superseded below:_ per-market prices.
- Each market has a price per good that **drops with every sale and does not recover** (except
  through special effects), down to a **minimum** value. Selling the same good in the same place
  wears it out, so smugglers are pushed to other markets for their demand.
- _Open:_ starting prices per market and good (does each market crave one good?), the drop per sale,
  the floor.

#### 3. Invest

- **Purse:** gold is per ship, so loading costs are personal choices. Smugglers on the **same
  island** may pool gold to invest: investing is a rendezvous.
- **Buildings:** each island has **one building of its own**, printed on it with its own cost and
  effect: you can't put a Lighthouse everywhere. Constructing it (shared, for the whole team) makes
  that island more powerful (team engine building) and advances the Legitimacy track. Whether "Free
  Port" survives as a concept is unclear.
  - e.g. a source's **Warehouse**: +1 free good when loading there.
  - e.g. a market's **Trading House**: each sale there also advances Legitimacy directly.
- **Legitimacy** is the smugglers' general goal: to be respected as a business competing with the
  monopoly. A track the smugglers advance; like _Not Alone_, the Navy advances from the other side
  as it boosts its Authority over the islands.

### Islands and action spaces

Every island has a purpose: an action on arrival and one building of its own. The stack-ranked
catalog, troops and bribery live in [ISLANDS.md](./ISLANDS.md), built for quick iteration. Hand
management is Concordia-style (all cards in hand or played pile, no deck).

### Navy's core loop

TBD. Lead from the aspiration: revenue from controlled trade pays for the fleet.

## Kernel

### Messages (the unreliable channel)

- Each turn, the **active smuggler** sends a **message packet** to another smuggler.
- A packet holds **1+ cards**. The ideal shape is 0+ cards of **one suit** plus 0+ **Misses**.
- **Packet cards are fuel.** The receiver adds the packet to their hand, so sending N also hands
  over the means to sail N. The sender gives up mobility to talk.
- **Loss (random):** one card is removed from the packet and leaves the game. A bigger packet makes
  it more likely the message gets through.
- **Interception (Navy choice):** the Navy has its own deck with **instant** Intercept cards, played
  after the sender finalizes a packet.
  - The Navy looks at 1 card from the packet.
  - **Miss:** must put it back (the intercept failed).
  - **Suit:** the Navy **may replace** it, forging the message. So the receiver can never fully
    trust a packet.

### Table talk

Open talk, hidden hands (like _Not Alone_). Smugglers may talk freely, but **all talk happens in
front of the Navy**. Packets are the only private channel, and they are lossy and forgeable.

- **Acks are bluffable.** Only the receiver knows whether a Miss or a suit card made it across,
  so "I didn't get it" may be a lie aimed at the Navy.
- **Risk (watch in playtest):** private codes ("same as my favorite fruit") could make packets
  redundant. Consider a soft rule against them if it happens.

### Round

1. **Message:** the active smuggler (rotating) sends one packet. The Navy may intercept.
2. **Sail:** everyone selects a card simultaneously, then reveals in sequence.

With 2 smugglers, sender and receiver alternate, so an ack can land next round at the earliest.

### Royal Navy

- **One flagship.** Moving several ships is too much cognitive load.
- **Same suits.** The Navy deck uses the same four suits, so it sails the same graph and can forge
  a packet by swapping in a real suit card. Plus Navy specials, e.g. instant Intercept.
- Sits in the **rotating order** like everyone else: some rounds it moves first (a wall), some last
  (it pounces).
- Unique actions instead of more ships, e.g. **reinforce a port** with soldiers so smugglers who go
  there don't easily get the island benefit.

### Sailing (a state machine over islands)

- Islands form a graph. Each lane out of an island is keyed to **one or more suits**.
  - e.g. one lane = N **or** W; another = E **or** S.
- **Suits are winds (2026-11-27):** N, E, S, W. Theme only: riding the northern wind. A lane's
  letters say nothing about which way it points on the board (geometric letters were tried and
  dropped the same day: edge islands can't have every direction).
- **Suit = intent.** A packet of N means "next round I play N". The receiver reads the map to
  work out where that lands the sender.
- **Simultaneous selection:** every player plays one card face-down to choose where they sail.
- **Sequential reveal:** cards are revealed one at a time in **rotating first-player order**; each
  ship moves along the matching path, then takes the action at its new location. Everyone knows
  their own priority before choosing. (Libertalia-style card initiative was rejected as too much
  load; card numbers stay open as design space.)
- Revealing in order creates collisions: smugglers can sail into the Navy, and the Navy can move
  into a harbor that holds smugglers.

### Hand management (Concordia-style)

- Played sail cards go to your **played pile**, face-up.
- **Anchor** card: a special card, not a suit and not a Miss. Stay put and scoop your whole played
  pile back to hand. Anchoring is **not an
  arrival**, so it does **not** trigger the island's action (no loading, selling or pearls). Island
  actions happen only when you sail in.
- Packet cards are a **transfer**: they leave your hand for good and join the receiver's. Lost or
  intercepted cards leave the game, so decks shrink over time.
- **Upgrades:** market islands show a card row. Buy by **spending contraband** instead of delivering
  it, so every upgrade delays the quota.

### Conflict

- Must be smooth and deterministic.
- The Royal Navy generally beats any single smuggler 1-on-1.
- **Strength in numbers:** smugglers on the same island add their strength together against the
  Navy. Coordinated arrival is the whole point, which is the literal Two Generals setup.
- **Strength grows on both sides** over the game (smuggler crew and upgrades, Navy upgrades and port
  soldiers). Exact values and tie rules are TBD; the Navy should beat any lone smuggler.
- **Smugglers win a fight:** the Navy is **driven off** (the flagship retreats to its home port and
  loses its action).
- **Capture** (Navy catches a lone smuggler): lose your cargo and hand, your **crew goes to the
  Gaol** in Port Royal, then respawn at Hideaway. No elimination, no turns without moving.
- **Gaol** (inside Port Royal): smugglers sail into the Navy's home to break jailed crew out. Players
  are never jailed.

## Winning

> **2026-11-24:** superseded in direction by the core loop above (victory through Legitimacy and
> Free Ports); kept until the new win condition is written.

- **Smugglers:** cargo quota. Load contraband at **source** islands and deliver N of it to
  **market** islands (or spend it there on upgrades). A few of each, so the Navy has chokepoints.
- **Navy:** the clock runs out first. **Each capture advances the clock**, so a big fight (the Navy
  catching 3+ pirates at once) can swing the game.

## First prototype (v0 layout)

Routes: `/brine` (preview), `/brine/print/map` (4 Letter sheets), `/brine/print/cards`.

- **Board:** TGC 20×20in quad-fold. Each 10in panel uses only its 7.5×7.5in square anchored to the
  folds, so the map is one 15×15in field. Nothing leaves the field (checked on the preview), so a
  **home print is 4 Letter sheets**, one quadrant each, cut and butted into a 15×15in board.
- **Map:** 12 islands, 3 per quadrant. Hideaway (Pirate home), Port Royal (Navy home), Gaol (Jail),
  3 Sources, 3 Markets, 3 islets.
- **Directed lanes:** each lane is a one-way arrow; A→B says nothing about B→A. Some lanes have no
  return (currents). Each runs from an open chevron tail to an open chevron head, with clear water
  between both ends and the rims.
- **Compass ports** (`map/ports.ts`): every island has 8 ports (N … NW); lanes leave and arrive
  square to their port. Exits own their port; arrivals may share one and merge just outside it into
  one stub and head. Ports are auto-assigned (two-way pairs keep to starboard at both ends so they
  never cross); `PINS` overrides any end by hand.
- **Lane badges** (2026-11-27: suits are now letter chips, a solid disc with N/E/S/W knocked out;
  the shape notes below are history): each suit that takes a lane sits on it as the solid, upright shape (same as on
  the cards) in a white halo that breaks the line around it. Direction comes from the chevrons
  alone; rotated shapes read as jitter (tried and dropped 2026-11-23). Circle, square and triangle
  are matched by height (square a touch shorter, triangle a touch taller), as on ski trail maps.
  Badges sit a quarter of the way along, near the island they leave (each island is ringed by its
  exit choices), sliding toward the start to stay off the fold bands. Pairs are spaced edge to edge.
- **Invariants** (checked in `map/map.ts`): every island's exits cover each suit exactly once; every
  island can reach every other.
- **Black and white first.** Suits are letter chips N, E, S, W; a Miss is a skull (placeholder icon
  until the real SVG). Color, if it comes later, layers on top and never replaces them.
- **Anonymous faces:** suit, Miss and Anchor cards are identical in every deck, so forged cards
  can't be detected.
- **Decks:** smuggler starter = 2 of each suit + 2 Miss + 1 Anchor (11). Navy = 3 of each suit + 1
  Anchor + 2 Intercept (15). Print run: 2 smugglers + Navy = 37 cards.
- Pawns and contraband: any cubes or meeples.

## Map generator (v0 built, 2026-11-25)

`npm run brine:gen` → `gen/maps.json` → view at `/brine/gen`. Constraints live in
`gen/constraints.ts` (rules must be 0, wishes rank). Findings:

- The A–E constraints already solve at 7 islands with no fillers; 14 islands is the preferred size.
- **Two-way pairs aren't needed.** A "few two-way pairs" wish drops them to 0 (an easy retreat is
  dull) at the cost of ~30 corridors for 14 islands. Maps then read as currents, not roads: every
  non-base island keeps exactly 2 exits, the quickest way back is a 3-hop loop, and some fillers
  become whirlpools with 5+ lanes in (natural Navy ambush spots).
- **Lanes in: 2–4**, like lanes out (a choice of approach, no whirlpools). This makes the map tight
  (almost every island is 2 in / 2 out), so 0 two-way pairs then costs 2–3 crossings.
- **Two-way pairs are tolerated, not banned:** up to 10% of corridors cheaply, hard cap at a third
  (a supermajority stays one-way). Maps settle on exactly 2 pairs with 0 crossings.

Search for maps instead of hand-placing them. Island count and positions are free; the search scans
island counts to find roughly how few islands the wanted properties need.

- **Terms:** a **lane** is one-way (A→B) and carries 1–3 suits (of 4); a **shared lane** carries 2+; a
  **two-way pair** is A→B plus B→A; a **corridor** is any island pair joined by lanes.
- **Two-way pairs** are drawn as two parallel lines (as in v0), but count as one corridor for
  crossings.
- **Drawability:** corridors = 4n − suits merged into shared lanes − two-way pairs. A readable map
  needs roughly 1.5n–2n corridors, so shared lanes and two-way pairs are load-bearing.
- **Crossings** are allowed but rare (start at ≤10% of corridors); survivors become deliberate
  currents. Corridors default to natural neighbors (Delaunay), with long ones penalized.
- **Pipeline:** search graph + rough positions (annealing) → rank → polish the winners with the
  existing layout relaxation, keeping each island's lane order.

### Generator backlog (2026-11-25)

1. **Pin favorite maps.** A seed only reproduces a map under the same constraints; every rule change
   reshuffles results. Add a "save this map" step before relying on any one.
2. **Fillers become actions.** 7 of 14 islands are blank. As island actions get defined (Shipyard,
   Gaol, Pearl, …), give them roles, and likely their own rules (e.g. Pearl as a remote dead end).
3. **Suits.** With 2 exits and 4 suits, a 2-exit island's lanes carry two suits each. Assign suits
   as a separate, smaller search once the map structure settles.
4. **Print bridge.** Positions are rough sketches; the printable board (`map/`) still draws from the
   hand-made `map/map.ts`. A chosen map must be converted into that format.
5. **Readable ranking.** 8+ weighted wishes pull against each other. If the ranking stops matching
   the eye, show a per-wish breakdown on each card.

## Open questions

- Combat numbers: base strengths, tie rule, how each side upgrades.
- What does the Jail pirate give as crew (strength? an ability? a card)?
- Island actions: full list (source, market, supply, Jail, Pirate Island, Navy home port).
- Clock: length, and how far each capture advances it.
- Packet limits: max size? Is a mixed-suit packet legal (as a decoy)?
- Order of loss vs. intercept within a packet. Does the Navy keep the card it replaces?
- Navy specials beyond Intercept and Reinforce Port.
- **Miss in the sail phase:** is it unplayable (dead weight in hand), "hold position" without
  retrieving, or something else?
- **Misses as the clock:** Misses exist to drive the message flow; they may also count down to the
  game's end (e.g. each Miss lost or intercepted advances the clock?).
- Can the Navy hold Misses, so it can **suppress** a message by swapping one in instead of
  forging?
- Island actions for plain islets (supply/draw?), and market stock (which cards are for sale).
- Navy Anchor: same rule as smugglers?
