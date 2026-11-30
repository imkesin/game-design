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

Rewritten 2026-11-28. Smugglers have two kinds of card with the same back:

- **Winds** (N/E/S/W) and the Anchor: dealt to hands.
- **Skulls** (were Misses): never dealt. They start in one face-up **Skull pile** shared by the
  table. The pile is the clock (see Winning).

Every round the active smuggler **must** send one message.

**Remote message** (receiver on another island):

1. Take 2+ Skulls from the pile.
2. Add exactly 1 Wind from your hand: the **orders** (never the Anchor). Shuffle face-down; this
   is the packet.
3. **Intercept** (Navy, optional, instant card): take 1 packet card blind, look at it, put it in
   the box. Then openly add 1 Skull from the pile. The Navy never forges.
4. **Loss:** 1 random card goes to the box, unseen.
5. The receiver looks at the packet and takes 1 card as orders, then either:
   - **Follows:** plays it face-down now as this round's sail card. A public ack, but nobody
     knows if it's a Wind or a Skull. Once revealed and resolved, it goes into the receiver's
     **tableau** instead of their played pile: a free move and a free build.
   - **Refuses:** puts it in the box and sails from their own hand as normal.
6. Either way, return 1 Skull to the pile and put the rest in the box. There is always a Skull
   to return (Skulls are at least 2 of 3 before the loss), unless the receiver took a Skull over a
   surviving Wind. That's allowed: the Wind is boxed and no Skull returns, so deadliness costs a
   tick and the table can tell.

**Same-island message:** hand the orders straight over. No Skulls, no loss, no intercept (?), so
the clock doesn't move. Followed orders still build the tableau.

**A Skull as orders** (the Wind was lost or intercepted, or the ack is a bluff): when revealed in
the sail phase, the ship **holds** (no arrival, no action). The receiver's **deadliness** track
(combat strength, on the ship mat) goes up 1: the Pirate side of the game. The Skull goes to the
box, not the pile, so the clock math holds.

**Clock math:** a remote message with k Skulls costs the pile k − 1 (k if the receiver takes a
Skull over a Wind). Each intercept costs 1 more.
Same-island messages cost nothing. Extra Skulls buy reliability with time.

**Empty-handed sender (2026-11-29):** an active smuggler with no Wind in hand (likely with 4
starters) reveals their hand to prove it, and 2 Skulls go from the pile to the box. Deliberately
harsh, to punish poor planning: twice the clock cost of the cheapest message (1 Skull plus a
Wind), so emptying your hand on purpose never pays. It also tells the Navy, before it chooses, that this ship must Anchor.
Distinct from the game-end case below (fewer than 2 Skulls).

### Table talk

Open talk, hidden hands (like _Not Alone_). Smugglers may talk freely, but **all talk happens in
front of the Navy**. Packets are the only private channel, and they are lossy and interceptable.

- **Acks are bluffable.** Only the receiver knows whether a Wind or a Skull made it across, so
  following orders (or "I didn't get it") may be a bluff aimed at the Navy.
- **Risk (watch in playtest):** private codes ("same as my favorite fruit") could make packets
  redundant. Consider a soft rule against them if it happens.

### Round

1. **Message:** the active smuggler (rotating) must send one message. The Navy may intercept.
2. **Sail:** everyone (Navy included) selects a card simultaneously and all reveal at once. Then
   each player resolves in rotating order; the Navy has a seat like everyone else (see Ship mat
   and tableau).
3. **Fight:** at most one, at the Navy's island (see Conflict). Then the round ends.

With 2 smugglers, sender and receiver alternate, so an ack can land next round at the earliest.

### Royal Navy

- **One flagship.** Moving several ships is too much cognitive load.
- **Same suits.** The Navy deck uses the same four winds, so it sails the same graph. Plus Navy
  specials, e.g. instant Intercept. It never puts its own cards in a packet, so its deck needn't
  look like the smugglers'.
- Sits in the **rotating order** like everyone else. Its seat decides which arrivals lurk and which
  act, at the island it leaves and the one it lands on (see Conflict).
- Unique actions instead of more ships, e.g. **reinforce a port** with soldiers so smugglers who go
  there don't easily get the island benefit.

### Sailing (a state machine over islands)

- Islands form a graph. Each lane out of an island is keyed to **one or more suits**.
  - e.g. one lane = N **or** W; another = E **or** S.
- **Suits are winds (2026-11-27):** N, E, S, W. Theme only: riding the northern wind. A lane's
  letters say nothing about which way it points on the board (geometric letters were tried and
  dropped the same day: edge islands can't have every direction).
- **Wind = orders (2026-11-28).** The sender picks where the receiver sails this round; the
  receiver reads the map to see where that lands them. (Was: the sender's own intent.)
- **Simultaneous selection:** every player plays one card face-down to choose where they sail.
- **Simultaneous reveal, sequential resolution (2026-11-29):** all cards flip at once, so every
  wind match is known up front. Then, in **rotating first-player order**, each ship moves along the
  matching path and takes the action at its new location, unless the Navy is there (it lurks; see
  Conflict). Everyone knows their own priority before choosing, so all the surprise is in the
  commit. (Was: reveal one at a time. Libertalia-style card initiative was rejected as too much
  load; card numbers stay open as design space.)

### Hand management (Concordia-style)

- Played sail cards go to your **played pile**, face-up.
- **Anchor** card: a special card, not a Wind and not a Skull. Stay put and scoop your whole played
  pile back to hand. Anchoring is **not an
  arrival**, so it does **not** trigger the island's action (no loading, selling or pearls). Island
  actions happen only when you sail in.
- **Multi-use cards (2026-11-28):** in hand, a card is movement (its wind). In a **tableau**, it's
  an ability fired by your sail wind or the delivered orders (see Ship mat and tableau). Tableau cards never come back to
  hand. Tension: keep Winds for movement
  economy, or get them built for power.
- **The only way into a tableau is followed orders** (?): the Wind leaves the sender's hand for
  good, moves the receiver, then joins the receiver's tableau. Refused, lost or intercepted Winds
  go in the box, so hands shrink every round.
- **Buying cards** is the faucet that refills hands (Chartmaker, a card row, prices: ?).

### Ship mat and tableau (2026-11-29)

```
   [N][N]  [E][E]
 ┌─╵──╵╵──╵──╵──╵╵──╵─┐
 │ HOLD ■■□▨▨    ✦    │   rose tipped 45° left: N↖ E↗ S↘ W↙
 │ ☠ 0 1 2 3 4 5 …    │   deadliness track
 └─╷──╷╷──╷──╷──╷╷──╷─┘
   [W][W]  [S][S]
```

- **Ship mat:** one per smuggler, a strip with a compass rose in the middle, tipped 45° left so
  each wind points into its own quadrant.
  - **Hold:** cargo cube slots. 3 open (?), the rest locked; hull upgrades unlock them (?).
  - **Deadliness track:** combat strength. Skulls taken as orders move it, and so may crew and
    upgrades. Skull cards no longer sit in the tableau.
  - **Gold** stays loose coins: smugglers pool it by handing it over on the same island.
- **Tableau:** up to 2 cards per wind, 8 total. N and E above the mat, W and S below, each on the
  side its rose arrow points. Full cards, upright. Tick marks on the mat edges align them (no
  tucking, no outlines).
- **Abilities are per card.** Symbol-first: one large icon on the card, rules on a player aid.
  Reactive abilities (e.g. **Evade**: skip a fight with the Navy) get a distinct border so the
  Navy can spot them across the table.
- **Activation: choose one quadrant (2026-11-29).** Each turn, a smuggler fires **one** quadrant
  (at most 2 cards), either:
  - **the wind they sailed**, or
  - **the delivered order wind**: the round's orders, if the receiver reveals that Wind. A remote
    order opens this option to **every** smuggler; a same-island order only to its sender and
    receiver (else a pack trades free orders and the clock never moves). A Skull, refusal, loss
    or intercept opens it to no one.
  - The Navy's wind never counts. Activation is free.
- **Orders decouple ability from movement.** The sender can order East to fire their own East
  quadrant (and offer East to the table) while sailing North. Picking the order wind is a table
  decision: move the receiver well, and open the quadrants that pay the most tableaus.
- **Your turn** (sequential resolution): fire your quadrant's abilities in any order, each before
  or after moving; then take the island action.
- Open talk can announce the order wind early, but tells the Navy where the receiver lands.
- _Superseded 2026-11-29:_ activation by matching sail winds between smugglers (cross-checks every
  reveal, fed packs); firing both quadrants (up to 4 cards: scanning, power curve, double-fire
  wording).
- _Open:_
  - Does a followed card join the tableau before or after its own turn (can it fire itself)?
  - Overflow: a 3rd card of one wind (box it, replace one, or must refuse).
  - Can abilities come after the island action?
  - Evade's exact effect (sit out the end-of-round fight? slip to a neighbouring island?). Cheap
    Evades could defang the Navy's threat.
  - Losing a fight: does deadliness drop? Are crew and deadliness the same stat?
  - Deadliness track cap; 8-slot cap vs. card inflow, once the Skull pile size is known.

### Conflict (rewritten 2026-11-29)

Two rules and one exception. Smooth and deterministic; no elimination.

1. **Lurk:** a smuggler who arrives where the Navy is takes no action.
2. **Fight:** at the end of the round, the Navy fights every smuggler on its island, strength
   pooled. At most one fight per round, in one place.
3. **Home turf:** a fight at Hideaway or Port Royal is won by the home side, whatever the
   strengths.

- **The Navy's seat sets who lurks.**
  - Island it leaves: smugglers arriving before it lurk; after it, they act.
  - Island it lands on: arriving before it, they act (then fight); after it, they lurk (then
    fight).
  - Holding (Anchor): every arrival lurks, then fights.
- **Lurkers never act**, even if they win: no resuming turn order after the fight. A lurk at an
  island the Navy then leaves is wasted, the price of guessing wrong.
- **Reinforcement is the Two Generals bet:** "I'm going to Sugar Cay; if the Navy comes, join me."
  Everyone on the island at the end counts, lurkers included. Delivered orders also pay
  the whole table through activation (see Ship mat and tableau).
- **Strength:** the Navy beats any lone smuggler. Strength grows on both sides (deadliness, crew,
  upgrades, port soldiers). Values and the tie rule: ?
- **Packs:** pooling applies everywhere, so a pack is safe in a fight. Counters: the Navy should
  beat 2 smugglers early (?), so a pack needs 3 or grown deadliness; the Navy denies what the pack
  needs by sitting on it; crowd loading costs; solo-island abilities; skewed starting hands.

| Fight result  | Effect                                                                     |
| ------------- | -------------------------------------------------------------------------- |
| Smugglers win | Navy retreats to Port Royal. Legitimacy ↑ (?)                              |
| Navy wins     | Smugglers retreat to Hideaway and lose their cargo. Authority ↑. Catch-up? |

A catch-up gift (?) must be worth less than lost cargo, or sacrificial lurks pay.

#### Homes and raids

- **Homes are enterable.** A smuggler reaching Port Royal while the Navy is away takes its action
  (Legitimacy). If the Navy sails home later that round, the raider keeps that action but loses the
  end-of-round fight on home turf. Same for a Navy raiding an empty Hideaway (Authority, ?).
- **One flagship can't guard and hunt.** Port Royal is open every round the Navy is away, while the
  smugglers guard Hideaway cheaply (any one ship there). Cap raid payoffs per round (e.g. +1
  Legitimacy per raid, however many raiders; ?) so pack raids don't force the Navy to camp home.
  If Navy raids prove useless, make them rarer but bigger.
- **No spawn camping:** the Navy can't hold Hideaway against any smuggler, and each home has 3+
  distinct exits (generator rule `base-exits`), so one flagship can't cork it.
- **Gaol parked (2026-11-29):** jailing crew in Port Royal and breaking them out. Cool, deferred.

_Superseded 2026-11-29:_ capture (lose cargo and hand, crew to the Gaol); defense-only pooling;
fights on arrival; the Navy always last.

## Winning

**Shape only (2026-11-28); numbers and triggers deliberately undefined.** Borrowed from _Not
Alone_: one track with Smuggler **Legitimacy** at one end and Navy **Authority** at the other. Both
markers race toward a shared centre space; first to reach it wins.

- **Smugglers** win by reaching the centre before the clock runs out: enough domination across the
  islands.
- **Navy** wins by reaching the centre first (suppression), or when the **clock** runs out. The
  clock is a backstop, not the Navy's main path.
- **Clock = the Skull pile** (2026-11-28). The game ends when the active smuggler must send a
  message and can't: fewer than 2 Skulls left and no smuggler on their island (?). Like football's
  last play at 0:00: smugglers who huddle together at the end keep the game alive.
- _Open:_ what moves each marker. Can either side push the other's marker back (race vs. tug of
  war)?
- **Camping isn't dominant:** the clock helps the one (unlike _Not Alone_), but the map's two
  markets (rule `E-markets`) mean a Navy sitting on one cedes the other side. It has to chase.

_Superseded 2026-11-24:_ smugglers' cargo quota; Navy wins on a clock that captures advance.

## First prototype (v0 layout)

Routes: `/brine` (preview), `/brine/print/map` (4 Letter sheets), `/brine/print/cards`.

- **Board:** TGC 20×20in quad-fold. Each 10in panel uses only its 8.5×8.5in square anchored to the
  folds, so the map is one 17×17in field (7.5in → 8in → 8.5in on 2026-11-27). Nothing leaves the
  field (checked on the preview). **Home print is no longer a goal:** 8.5in fills Letter's width with
  no margin; a split into 8 sheets is the likely way back.
- **Map (2026-11-27):** generator seed 114000, 14 islands: Hideaway (Pirate home), Port Royal (Navy
  home; its Gaol is parked), Sugar Cay, Rum Cove, Spice Key, 2 markets (Bazaar north, Wharf south), 7
  blank islets. Islands on the 1in grid, every one ≥2in off both folds. See the generator backlog for how it was bridged.
- **Directed lanes:** each lane is a one-way arrow; A→B says nothing about B→A. Some lanes have no
  return (currents). Each runs from open water to an open chevron head, with clear water between
  both ends and the rims. **No tail chevrons** (dropped 2026-11-27): the head and the badges ringing
  each island already say which end is which.
- **Crossings are bridges** (2026-11-27): the lane underneath is cut with 1mm of paper either side
  of the lane over it (longer at shallow angles, so the paper looks even). Pairs always pass over
  one-way lanes; cuts closer than 2mm merge so no sliver survives. Only one-way lanes merging into the same
  arrival port are exempt. **Chips never sit on a crossing:** a badge run slides along its lane
  until it clears every crossing, as it does for the folds.
- **Compass ports** (`map/ports.ts`): every island has 8 ports (N … NW); lanes leave and arrive
  square to their port. Exits own their port; arrivals may share one and merge just outside it into
  one stub and head. A **two-way pair shares one port at each end** (2026-11-27): each lane takes its
  own rim point to starboard of it, so the pair runs side by side without touching (5mm apart:
  chip radius + halo + half a line + ½mm to round, so a chip on one keeps clear of the other),
  each with its own head. Ports are auto-assigned (nearest the straight line); `PINS` overrides any
  end by hand, and for a pair a pin on either lane sets the shared port. A pin may also set `bend`
  (handle length as a share of the span, default 0.4) to flatten a lane that would leave the field.
- **Lane badges** (2026-11-27: suits are now letter chips, a solid disc with N/E/S/W knocked out;
  the shape notes below are history):
  each suit that takes a lane sits on it as the solid, upright shape (same as on
  the cards); its own lane stops 1mm short of the chip, and no other lane is cut (2026-11-27:
  white halo discs dropped, they broke the opposite lane of a pair). Direction comes from the chevrons
  alone; rotated shapes read as jitter (tried and dropped 2026-11-23). Circle, square and triangle
  are matched by height (square a touch shorter, triangle a touch taller), as on ski trail maps.
  Badges sit a quarter of the way along, near the island they leave (each island is ringed by its
  exit choices), sliding toward the start to stay off the fold bands. Pairs are spaced edge to edge.
- **Badge reading order (2026-11-29):** a two-wind run reads like a compass point (NE, SE, SW, NW):
  N/S before E/W, left to right on a mostly horizontal lane, top to bottom on a mostly vertical one,
  whichever way the lane flows. Compass roses were tried as badges the same day and lost: letter
  discs read like subway bullets.
- **Invariants** (checked in `map/map.ts`): every island's exits cover each suit exactly once; every
  island can reach every other.
- **Black and white first.** Suits are letter chips N, E, S, W; a Skull card shows a skull
  (Lucide placeholder until `marks/skull.svg` lands; any `marks/<name>.svg` replaces its mark). Color, if it comes later, layers on top and never replaces
  them.
- **Card layout (2026-11-29, `components/CardFace.tsx`):** 2mm margin. A 16mm wind mark top-left:
  the map's letter disc inside a thin compass ring, its own wind's tick a solid pointer
  (`WindBezel`, card only). The name beside it in an 8mm band (caps, 3.2mm, right-aligned, ~17
  characters); the cost coin under the mark. The art is one rectangle laid underneath (59 × 54mm);
  mark and coin sit on it ringed in the card's background, so the art seems to flow around them. A
  fixed 20mm ability strip across the bottom. (Was sized for tucking under the ship mat; the mat
  now sits between full cards, so the strip is free to change.)
- **Card faces (2026-11-29):** smuggler cards (Winds, Skulls, Anchor) are mid grey at the top with white
  names, fading to white from 10% to 90% of the art zone; the Navy's are white throughout (its ship
  is the white one). Every card's ability text is dark on white. Every corner mark sits in the same 16mm paper well; dropped-in SVGs are inscribed in it. Hatching
  and a dark Skull were tried the same day and dropped.
- **Matching backs:** Winds, Anchor and Skulls share one back so a packet is blind. Faces no longer
  need to match across decks (no forging since 2026-11-28): Navy cards and upgraded Winds may look
  different.
- **Decks:** each Wind will carry its own tableau ability, so Winds stop being identical (?).
  Skull pile = ? (tuned to game length; 23 in the print run, a placeholder). Navy = 3 of each suit
  + 1 Anchor (13). The Intercept card was pulled from the print 2026-11-29: the Navy's asymmetric
  play is being rethought, and its rule in Messages step 3 stays only as reference.

#### Smuggler starters (2026-11-29)

- **Hand: 4 random Winds + 1 Anchor**, dealt from two pools: 3 level-0 + 1 level-1 (?). Every hand
  has exactly one good card, so the randomness stays fair. Hands skew by wind by chance; skew
  splits packs (rounds two ships can sail together per Anchor cycle = sum of per-suit minimums).
  Rebalancing is by buying cards (followed orders go to the tableau, not the hand). Was 2 of each
  suit, then a seat-rotated 3/3/1/1.
- **Deliberately weak,** so buying cards is an early priority and every bought card can be
  stronger. Level 0 = no cost coin.
- **Gift economy:** abilities only work in a tableau, and the only way in is someone else's
  followed orders. A starting hand's power is what it can *give*. "Who gets my one level-1 card?"
  is the first real decision, and it travels in a lossy, interceptable packet: a Two Generals bet
  from round 1. Level 1 starters also get tableaus building from the first message.
- **Level-0 abilities: simple, not weak.** One clause, on the everyday economy, no new concepts,
  since new players meet these first. The niche comes from firing the right wind (your own sail,
  or orders someone sent that way) while in the right place, not from rules complexity. Never strictly worse
  than a bought card, just narrower. Example:
  - **Sweet Deal:** when you sell Sugar, +1 gold.
  - Likely family: +1 on one basic action for one good (load or sell × Sugar, Rum, Spices). ?
- No Wind to send: see Messages, **Empty-handed sender**.
- _Open:_ the level-1 pool (cards, count); whether the pools stay 4 per suit.
- _Open:_ the card faucet must be within a move or two of Hideaway, or weak starts stall.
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

- **Both markets pull (2026-11-27, rule `E-markets`):** each market is **strictly** the nearest for
  at least one good (a real 2/1 split; ties don't count), and for every good the other market's
  loop is at most 1 hop longer. Market loops **never pass Hideaway or Port Royal**: a "fallback"
  through the Navy's home is no fallback. The first version counted ties and base routes, and let
  one market win everything. Every saved map before the rule already split the goods but left the
  second market 2–5 hops further.
- **3+ exits, 2+ entries (2026-11-27):** every island offers a choice of 3+ lanes out (max 4 both
  ways). 3+ entries too was tried and made the map nearly full: ≥42 lanes on 14 islands against at
  most 36 corridors without crossings, so the maps sat on the crossing cap and broke on near misses
  (0/16 solved). Dropping entries to 2+ and the crossing cap to 15% solves 14/16 (5/16 once the
  strict market rule landed). Every island ends up with exactly 3 exits.
- **Two-way pairs never chain (rule):** no pair may have pairs at both ends, so no A ⇄ B ⇄ C ⇄ D
  (nor a two-way triangle). A ⇄ B ⇄ C is legal but discouraged (wish `two-way-apart`). Two-way
  pairs themselves are fine: free up to 25% of corridors (hard cap still a third). Result: 6–8
  pairs, mostly isolated.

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
3. **Suits.** Done once, by hand-run script, for seed 114000: one exit per island carries two
   suits, chosen so following one suit forever cycles through 4–5 islands (no ping-pong). Fold into
   the generator if maps keep getting bridged.
4. **Print bridge.** Done once for seed 114000 (2026-11-27): `map/map.ts` now holds its lanes,
   islands scaled into the field and nudged ≥1.75in off the folds (crossings kept at 5, the
   generator's geometry rules still met). Fillers became named blank islets.
5. **Readable ranking.** 8+ weighted wishes pull against each other. If the ranking stops matching
   the eye, show a per-wish breakdown on each card.

## Open questions

- Combat numbers: base strengths, tie rule, how each side upgrades.
- Island actions: full list (source, market, supply, Pirate Island, Navy home port).
- Skull pile size (sets game length).
- **Pack risk (watch in playtest):** smugglers who sail as one pack only send same-island
  messages: guaranteed free builds, and the clock never moves. Kept on purpose (2026-11-28).
  Counter-pressure today: crowd loading costs, falling market prices. Same-island orders
  only open the order wind to their pair (2026-11-29), so a pack gains no extra activation.
  Counters planned: skewed starting hands, solo-island abilities, the Navy denying the pack's next
  stop (see Conflict).
- Same-island message: can the Navy intercept it? Do follow/refuse still apply?
- **Navy asymmetry (open, 2026-11-29):** how the Navy plays differently from the smugglers. Intercept
  (card pulled) and Reinforce Port are the only ideas so far.
- Island actions for plain islets (supply/draw?), and market stock (which cards are for sale).
- Navy Anchor: same rule as smugglers?
