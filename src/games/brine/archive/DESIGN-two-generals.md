# Brine archive: Two Generals

Parked 2026-12-04 after the first self-play. Hand management for movement was too limiting, and
passing cards to pick orders and movement hid everything else emerging in the game. Every player now
holds a fixed hand of 4 Winds + 1 Anchor (see `../DESIGN.md`, Movement). Kept here to return to.

The sections below are as they stood in `../DESIGN.md` that day, headings demoted one level. The
code they describe (Skull cards and the 45-card pile, the starter pool, placeholder market Winds,
the ship mat's tuck columns, the `MatTableau` preview) was removed; it's in git at 053e665. The
Skull mark is kept at `marks/skull.svg` (this folder).

## Hook

A many-vs-one game built on the
[Two Generals Problem](https://en.wikipedia.org/wiki/Two_Generals%27_Problem): coordinating over an
unreliable channel.

## Messages (the unreliable channel)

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

## Table talk (the packet parts)

- **Acks are bluffable.** Only the receiver knows whether a Wind or a Skull made it across, so
  following orders (or "I didn't get it") may be a bluff aimed at the Navy.
- **Risk (watch in playtest):** private codes ("same as my favorite fruit") could make packets
  redundant. Consider a soft rule against them if it happens.

## Round (the packet parts)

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
- With 2 smugglers, sender and receiver alternate, so an ack can land next round at the earliest.

## Royal Navy deck

- **Same suits.** The Navy deck uses the same four winds, so it sails the same board. Plus Navy
  specials, e.g. instant Intercept. It never puts its own cards in a packet, so its deck needn't
  look like the smugglers'.

## Sailing: orders

- **Wind = orders (2026-11-28).** The sender picks where the receiver sails this round; the receiver
  reads the board to see where that lands them. (Was: the sender's own intent.)

## Hand management (Concordia-style)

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

Also: Hand management is Concordia-style (all cards in hand or played pile, no deck). Open: where
cards are bought (the hand faucet; near Hideout).

## Ship mat tableau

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

## Clock: the Skull pile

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

## Cards

- **Matching backs:** Winds, Anchor and Skulls share one back so a packet is blind. Faces no longer
  need to match across decks (no forging since 2026-11-28): Navy cards and upgraded Winds may look
  different.
- **Decks:** each Wind will carry its own tableau ability, so Winds stop being identical (?). Skull
  pile = **45** (2026-12-01; see Winning, clock). Navy = 3 of each suit plus 1 Anchor (13). The
  Intercept card was pulled from the print 2026-11-29: the Navy's asymmetric play is being
  rethought, and its rule in Messages step 3 stays only as reference.

### Smuggler starters (2026-11-29)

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

## Open questions

- **Pack (2026-12-01):** a table all in one zone sends no message: the clock stalls, but nobody
  activates and no tableau grows. The pack pays in engine, not time. Watch whether that's enough to
  split packs, or whether stalling the clock is worth it late. Other pressure: crowd loading costs,
  falling market prices, the Navy denying the pack's next stop. A pack of 2 out of 4 still messages
  (to the others), so only a whole-table huddle stalls.
- **Navy asymmetry (open, 2026-11-29):** how the Navy plays differently from the smugglers.
  Intercept (card pulled) and Reinforce Port are the only ideas so far.
