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
- **Loading:** the first good is free (no cold-start problem). Each extra good costs **1 + one per
  other smuggler already on the island** gold: spend money for action efficiency, and a crowd drains
  a source expensively.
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

Every round the active smuggler **must** send one message, to a smuggler on **another island**. If
every smuggler shares one island, there is no message that round (2026-12-01). The step order within
the round is in [RULES.md](./RULES.md), Sailing selection; the steps below are the packet's own
life.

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
receiver must be on another island; a table all on one island sends nothing.

**A Skull as orders** (the Wind was lost or intercepted, or the ack is a bluff): when revealed in
the sail phase, the ship **holds** (no arrival, no action). The receiver's **deadliness** track
(combat strength, on the ship mat) goes up 1: the Pirate side of the game. The Skull goes to the
deep sea, not the pile, so the clock math holds.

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
sail, fight, end of round. Why it runs that way:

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
- **Resolution starts with the active smuggler,** then runs round the table, the Navy included.
  Today only smugglers are active, so the Navy never resolves first; its place shifts as the active
  seat moves (last when the smuggler after it is active, second when the one before it is). That
  shift sets who lurks (see Conflict).
- **Design room: a Navy round (open).** Keep space for the Navy taking the active seat: it moves
  first, and that round has no message. A break in the rhythm of message passing. Parked until the
  smugglers' core loop is interesting on its own.
- With 2 smugglers, sender and receiver alternate, so an ack can land next round at the earliest.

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

### Hand management (Concordia-style)

- Played sail cards go to your **played pile**, face-up.
- **Anchor** card: a special card, not a Wind and not a Skull. Stay put, then:
  1. You may **tuck 1 Wind from your played pile** into its tableau column (2026-11-30). Only a card
     already sailed with, never one from hand.
  2. Scoop the rest of your played pile back to hand.

  Anchoring is **not an arrival**, so it does **not** trigger the island's action. Island actions
  happen only when you sail in.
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
- **Buying cards** is the faucet that refills hands (Chartmaker, a card row, prices: ?).

### Ship mat and tableau (2026-11-30)

```
┌──────────────────────────────────┐
│             SAILS  o─o─o─o─o─o   │   sails track over hull cols 2–7
│                    ▫▪▪■▪▪▫ HULL  │   hull-shaped hold, top right
│   N   │   E   │   S   │   W      │   4 wind columns, one row
└──────────────────────────────────┘
[ N strip ][ E strip ][ S strip ][ W strip ]   cards tuck under the bottom edge
[ N strip ]           [ S strip ]              a 2nd card tucks under the 1st
```

- **Ship mat:** one per smuggler. Four wind columns in one row, clockwise round the rose (N E S W),
  each a sleeved card wide (66mm, 4mm gaps): 276mm, so it prints on Legal landscape, 1 per sheet.
  Each column's tuck slot is a short trapezoid standing on the bottom edge, its top edge through the
  centre of the card's own wind mark (same compass bezel as the cards).
  - **Hold:** cargo cube squares laid out as a hull seen from above, columns bow→stern [1 2 2 3 2 2
    1] (13), tapered at both ends. 20mm hatches edge to edge on a planked deck (pointed bow,
    bowsprit, transom stern, gunwale rail), top right (left side of the mat stays open).
  - **Sails track:** labelled SAILS, above the hull, a line through 11mm circles (fit a 10mm disc
    marker), one centred on each hull column from column 2 to the stern (6). The marker starts on
    the first circle. Mat 120mm tall.
  - **Sails rules (2026-12-01):** you may fill hull columns from the bow (left) up to the column
    under your sails marker. **Speed = empty open columns** (up to the marker; locked ones don't
    count; a partly filled column isn't empty). Each step up adds room or, left empty, speed: cargo
    vs speed is the ship's trade-off.
  - **Crew (2026-12-01):** crew sit in hull squares like cargo. At a source, take 1 of its good free
    per N crew aboard ("stealing"; N = Sugar 1, Rum 2, Spices 3, drawn on the island as a meeple
    cluster), then buy more (price ?). So crew compete with cargo for room and, filling a column,
    cost speed. Crew symbol: a meeple, `marks/crew.svg`.
  - **Weapons (2026-12-01)** sit in hull squares too, adding combat strength. Bought at Gull Rock,
    dearer in company (ISLANDS.md). The hull holds cargo, crew, damage and weapons: one budget.
  - **Start (2026-12-01):** 0 crew and some gold (?). Opening choice: Driftwood first (free hand, a
    1-gold second) for free goods later, or straight to a source to buy goods now. Tune starting
    gold so both openings are live.
  - **Damage tokens (2026-12-01)** also sit in hull squares. Repair them, or refit Sails, at the
    Docks (one OR the other per visit; see ISLANDS.md).
  - **Sails costs:** 3, 4, 5, 6, 7 gold per step (25 to max). Flatter than 3/6/9/12/15 (last step 15
    gold for one square) and 3/5/7/9/11; value is half room, half speed. Tune once sell prices
    exist. Printed inside each circle after the first (the price to move onto it): the marker hides
    paid steps, so the next number showing is the next price. A badge between circles fought the
    shape.
  - _No deadliness track (2026-12-01):_ deadliness is being reworked; not a mat track.
  - **Gold** stays loose coins: smugglers pool it by handing it over on the same island.
- **Tableau = tucked cards.** A card tucks under the mat's bottom edge in its wind's column, only
  its 20mm ability strip showing. A 2nd card tucks under the 1st, 20mm lower. **No cap** for now
  (see how inflow plays out).
- **Abilities are per card.** Symbol-first: one large icon on the strip, rules on a player aid.
  Reactive abilities (e.g. **Evade**: skip a fight with the Navy) get a distinct border so the Navy
  can spot them across the table.
- **Activation: the order column (2026-11-30).** When the round's orders are revealed as a Wind,
  **every smuggler** fires that wind's column. A Skull, refusal, loss or intercept means **no one
  fires** this round. Your own sail card is only movement. The Navy's wind never counts. Activation
  is free.
- **Picking the order wind is a table decision:** move the receiver well, and open the column that
  pays the most tableaus. Open talk can announce it early, but tells the Navy where the receiver
  lands.
- **Your turn** (sequential resolution): fire your column's abilities in any order, each before or
  after moving; then take the island action.
- _Superseded 2026-11-30:_ the compass-rose mat with full cards above and below (2 per wind, 8 max);
  choosing one quadrant, your sail wind or the delivered order wind, with same-island orders opening
  it only to their pair. _Superseded 2026-11-29:_ activation by matching sail winds; firing both
  quadrants.
- _Open:_
  - Is the Anchor tuck enough inflow at 6 smugglers? Backups: buy straight to tableau at the
    Chartmaker; buildings that grant a tuck.
  - Does a followed card join the tableau before or after its own turn (can it fire itself)?
  - Can abilities come after the island action?
  - Evade's exact effect (sit out the end-of-round fight? slip to a neighbouring island?). Cheap
    Evades could defang the Navy's threat.
  - Losing a fight: does deadliness drop? Are crew and deadliness the same stat?
  - Deadliness track cap.

### Conflict (rewritten 2026-11-29)

Two rules and one exception. Smooth and deterministic; no elimination.

1. **Lurk:** a smuggler who arrives where the Navy is takes no action.
2. **Fight:** at the end of the round, the Navy fights every smuggler on its island, strength
   pooled. At most one fight per round, in one place.
3. **Home turf:** a fight at Hideout or Fort is won by the home side, whatever the strengths.

- **The Navy's seat sets who lurks.**
  - Island it leaves: smugglers arriving before it lurk; after it, they act.
  - Island it lands on: arriving before it, they act (then fight); after it, they lurk (then fight).
  - Holding (Anchor): every arrival lurks, then fights.
- **Lurkers never act**, even if they win: no resuming turn order after the fight. A lurk at an
  island the Navy then leaves is wasted, the price of guessing wrong.
- **Reinforcement is the Two Generals bet:** "I'm going to Sugar; if the Navy comes, join me."
  Everyone on the island at the end counts, lurkers included. Delivered orders also pay the whole
  table through activation (see Ship mat and tableau).
- **Strength:** the Navy beats any lone smuggler. Strength grows on both sides (deadliness, crew,
  upgrades, port soldiers). Values and the tie rule: ?
- **Packs:** pooling applies everywhere, so a pack is safe in a fight. Counters: the Navy should
  beat 2 smugglers early (?), so a pack needs 3 or grown deadliness; the Navy denies what the pack
  needs by sitting on it; crowd loading costs; solo-island abilities; skewed starting hands.

| Fight result  | Effect                                                                    |
| ------------- | ------------------------------------------------------------------------- |
| Smugglers win | Navy retreats to Fort. Legitimacy ↑ (?)                                   |
| Navy wins     | Smugglers retreat to Hideout and lose their cargo. Authority ↑. Catch-up? |

A catch-up gift (?) must be worth less than lost cargo, or sacrificial lurks pay.

#### Homes and raids

- **Homes are enterable.** A smuggler reaching Fort while the Navy is away takes its action
  (Legitimacy). If the Navy sails home later that round, the raider keeps that action but loses the
  end-of-round fight on home turf. Same for a Navy raiding an empty Hideout (Authority, ?).
- **One flagship can't guard and hunt.** Fort is open every round the Navy is away, while the
  smugglers guard Hideout cheaply (any one ship there). Cap raid payoffs per round (e.g. +1
  Legitimacy per raid, however many raiders; ?) so pack raids don't force the Navy to camp home. If
  Navy raids prove useless, make them rarer but bigger.
- **No spawn camping:** the Navy can't hold Hideout against any smuggler, and each home has 3+
  distinct exits (generator rule `base-exits`), so one flagship can't cork it.
- **Gaol parked (2026-11-29):** jailing crew in Fort and breaking them out. Cool, deferred.

_Superseded 2026-11-29:_ capture (lose cargo and hand, crew to the Gaol); defense-only pooling;
fights on arrival; the Navy always last.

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
  rounds. A table all on one island sends no message, so it can't trigger the end. **Stalls are kept
  on purpose (2026-12-01):** the epic finish is the whole team sailing as one pack to win; don't add
  a no-message Skull cost. Like football's last play at 0:00: smugglers who huddle together at the
  end keep the game alive.
- _Open:_ what moves each marker. Can either side push the other's marker back (race vs. tug of
  war)?
- **Camping isn't dominant:** the clock helps the one (unlike _Not Alone_), but the map's two
  markets (rule `E-markets`) mean a Navy sitting on one cedes the other side. It has to chase.

_Superseded 2026-11-24:_ smugglers' cargo quota; Navy wins on a clock that captures advance.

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
  - Likely family: +1 on one basic action for one good (load or sell × Sugar, Rum, Spices). ?
- No Wind to send: see Messages, **Empty-handed sender**.
- _Open:_ the level-1 pool (cards, count); whether the pools stay 4 per suit.
- _Open:_ the card faucet must be within a move or two of Hideout, or weak starts stall.
- Pawns and contraband: any cubes or meeples.

## Map generator (v0 built, 2026-11-25)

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

- Combat numbers: base strengths, tie rule, how each side upgrades.
- Island actions: full list (source, market, supply, Pirate Island, Navy home port).
- **Pack (2026-12-01):** a table all on one island sends no message: the clock stalls, but nobody
  activates and no tableau grows. The pack pays in engine, not time. Watch whether that's enough to
  split packs, or whether stalling the clock is worth it late. Other pressure: crowd loading costs,
  falling market prices, the Navy denying the pack's next stop. A pack of 2 out of 4 still messages
  (to the others), so only a whole-table huddle stalls.
- **Navy asymmetry (open, 2026-11-29):** how the Navy plays differently from the smugglers.
  Intercept (card pulled) and Reinforce Port are the only ideas so far.
- Island actions for plain islets (supply/draw?), and market stock (which cards are for sale).
- Navy Anchor: same rule as smugglers?
