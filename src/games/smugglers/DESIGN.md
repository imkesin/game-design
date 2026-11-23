# <TITLE> (working slug: `smugglers`)

- **Status:** seed (2026-11-23). Interview in progress; nothing numbered, mapped or playtested.
- **Hook:** a many-vs-one game built on the
  [Two Generals Problem](https://en.wikipedia.org/wiki/Two_Generals%27_Problem): coordinating over
  an unreliable channel.
- **Players:** 3+ (minimum: 2 Smugglers vs 1 Navy).

## Fantasy

You and the other players are a team of **smugglers** (the "many") trying to slip past the **Royal
Navy** (the "one").

## Kernel

### Messages (the unreliable channel)

- Each turn, the **active smuggler** sends a **message packet** to another smuggler.
- A packet holds **1+ cards**. The ideal shape is 0+ cards of **one color** plus 0+ **grey** cards.
- **Packet cards are fuel.** The receiver adds the packet to their hand, so sending Pink also hands
  over the means to sail Pink. The sender gives up mobility to talk.
- **Loss (random):** one card is removed from the packet and leaves the game. A bigger packet makes
  it more likely the message gets through.
- **Interception (Navy choice):** the Navy has its own deck with **instant** Intercept cards, played
  after the sender finalizes a packet.
  - The Navy looks at 1 card from the packet.
  - **Grey:** must put it back (the intercept failed).
  - **Colored:** the Navy **may replace** it, forging the message. So the receiver can never fully
    trust a packet.

### Table talk

Open talk, hidden hands (like _Not Alone_). Smugglers may talk freely, but **all talk happens in
front of the Navy**. Packets are the only private channel, and they are lossy and forgeable.

- **Acks are bluffable.** Only the receiver knows whether a grey or a colored card made it across,
  so "I didn't get it" may be a lie aimed at the Navy.
- **Risk (watch in playtest):** private codes ("same as my favorite fruit") could make packets
  redundant. Consider a soft rule against them if it happens.

### Round

1. **Message:** the active smuggler (rotating) sends one packet. The Navy may intercept.
2. **Sail:** everyone selects a card simultaneously, then reveals in sequence.

With 2 smugglers, sender and receiver alternate, so an ack can land next round at the earliest.

### Royal Navy

- **One flagship.** Moving several ships is too much cognitive load.
- **Same suits.** The Navy deck uses the same path colors, so it sails the same graph and can forge
  a packet by swapping in a real colored card. Plus Navy specials, e.g. instant Intercept.
- Sits in the **rotating order** like everyone else: some rounds it moves first (a wall), some last
  (it pounces).
- Unique actions instead of more ships, e.g. **reinforce a port** with soldiers so smugglers who go
  there don't easily get the island benefit.

### Sailing (a state machine over islands)

- Islands form a graph. Each path out of an island is keyed to **one or more colors**.
  - e.g. West = Pink **or** Yellow; East = Green.
- **Color = intent.** A packet of Pink means "next round I play Pink". The receiver reads the map to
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
- **Anchor** card: stay put and return your whole played pile to hand.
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
- **Capture** (Navy catches a lone smuggler): lose your cargo and hand, then respawn at the home
  **Pirate Island**. No elimination, no turns without moving.
- **Jail island:** holds powerful pirates (added after encounters). Smugglers sail there to break
  them out and recruit them to their crew. Players are never jailed.

## Winning

- **Smugglers:** cargo quota. Load contraband at **source** islands and deliver N of it to
  **market** islands (or spend it there on upgrades). A few of each, so the Navy has chokepoints.
- **Navy:** the clock runs out first. **Each capture advances the clock**, so a big fight (the Navy
  catching 3+ pirates at once) can swing the game.

## First prototype (v0 layout)

Routes: `/smugglers` (preview), `/smugglers/print/map` (4 Letter sheets), `/smugglers/print/cards`.

- **Board:** TGC 20×20in quad-fold. Each 10in panel uses only its 7.5×7.5in square anchored to the
  folds, so the map is one 15×15in field. Nothing leaves the field (checked on the preview), so a
  **home print is 4 Letter sheets**, one quadrant each, cut and butted into a 15×15in board.
- **Map:** 12 islands, 3 per quadrant. Haven (Pirate home), Fort (Navy home), Gaol (Jail), 3
  Sources, 3 Markets, 3 islets.
- **Directed lanes:** each lane is a one-way arrow; A→B says nothing about B→A. Some lanes have no
  return (currents). Each runs from an open chevron tail to an open chevron head, with clear water
  between both ends and the rims.
- **Compass ports** (`map/ports.ts`): every island has 8 ports (N … NW); lanes leave and arrive
  square to their port. Exits own their port; arrivals may share one and merge just outside it into
  one stub and head. Ports are auto-assigned (two-way pairs keep to starboard at both ends so they
  never cross); `PINS` overrides any end by hand.
- **Lane badges:** each suit that takes a lane sits on it as the solid, upright shape (same as on
  the cards) in a white halo that breaks the line around it. Direction comes from the chevrons
  alone; rotated shapes read as jitter (tried and dropped 2026-11-23). Circle, square and triangle
  are matched by height (square a touch shorter, triangle a touch taller), as on ski trail maps.
  Badges sit a quarter of the way along, near the island they leave (each island is ringed by its
  exit choices), sliding toward the start to stay off the fold bands. Pairs are spaced edge to edge.
- **Invariants** (checked in `map/map.ts`): every island's exits cover each suit exactly once; every
  island can reach every other.
- **Black and white first.** Suits are shapes: circle ●, triangle ▲, square ■; grey is an outlined
  bar ▭. Color, if it comes later, layers on top of the shapes and never replaces them. (The
  interview's Pink/Yellow/Green examples map to circle/triangle/square.)
- **Anonymous faces:** suit, grey and Anchor cards are identical in every deck, so forged cards
  can't be detected.
- **Decks:** smuggler starter = 2 of each suit + 2 grey + 1 Anchor (9). Navy = 3 of each suit + 1
  Anchor + 2 Intercept (12). Print run: 2 smugglers + Navy = 30 cards.
- Pawns and contraband: any cubes or meeples.

## Open questions

- Title.
- Combat numbers: base strengths, tie rule, how each side upgrades.
- What does the Jail pirate give as crew (strength? an ability? a card)?
- Island actions: full list (source, market, supply, Jail, Pirate Island, Navy home port).
- Clock: length, and how far each capture advances it.
- Packet limits: max size? Is a mixed-color packet legal (as a decoy)?
- Order of loss vs. intercept within a packet. Does the Navy keep the card it replaces?
- Navy specials beyond Intercept and Reinforce Port.
- **Grey in the sail phase:** is it unplayable (dead weight in hand), "hold position" without
  retrieving, or something else?
- Can the Navy hold grey cards, so it can **suppress** a message by swapping one in instead of
  forging?
- Island actions for plain islets (supply/draw?), and market stock (which cards are for sale).
- Navy Anchor: same rule as smugglers?
