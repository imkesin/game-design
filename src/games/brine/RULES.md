# Brine: rules

What you do. Why each rule exists lives in [DESIGN.md](./DESIGN.md). `?` marks an open rule.

## Overview

One player is the Royal Navy, sailing a single flagship; everyone else is a smuggler on one team.
The smugglers want profit and Legitimacy, to be respected as a distinct entity. The Navy wants to
cement its Authority over the same islands, so it can tax their commerce.

Each round, everyone secretly picks where to sail, then all reveal and sail. Talk is open, but the
Navy hears every word. Then the Navy chases one smuggler it caught up with: smugglers never fight
back, and only speed gets them away.

Legitimacy and Authority race toward one shared centre space; the first to reach it wins. No clock
in self-play (?).

## The board

The board is a grid of sea zones around islands. A **zone** is one body of water inside the printed
borders; your ship is always in exactly one. North is up the board.

- **Buildings** are tiles on islands, each in a slot touching one zone: producers, villages and
  harbors (see Buildings).
- **Setup:** the 12 starting tiles are Sugar I ×4, Hemp I ×2, Tobacco I, Pearls I, 2 villages and
  2 harbors. The Navy and the smugglers take turns picking one and placing it in an empty slot (who
  first: ?), never in a zone that already has a tile. The rest of the producer tiles form a supply,
  in stacks by good and level.
- **Start:** each smuggler in any zone touching Hideout, the Navy in any zone touching Fort.

## Your ship

Your mat's arc is a number line, counted from 0 at its left end.

- **Sail level:** your tall cylinder stands on one dot (4 to 10). Everyone starts on 4.
- **Captain:** your captain meeple stands in the outline above tick 0, always. It isn't cargo.
- **Hold:** goods (cubes) and sailors (meeples) go in the squares on ticks 1–9, only on ticks below
  your cylinder.
- **Hands:** at a producer you load at most 1 cube (your captain) + 1 per sailor aboard.
- **Speed** = your cylinder's number − the furthest tick holding anything (0 if your hold is empty).
  A part-filled stack still counts.
- **Rearrange** your hold whenever you like, a chase included.

## Buildings

A tile's roman numeral is its level; a producer's cubes are how many it sells per visit. When you
arrive in a zone, take the action of one building touching it.

- **Producer, open:** buy up to its cubes of its good at its price (see Prices), no more than your
  hands. If you buy them all, flip it to exhausted.
- **Producer, exhausted:** if its good goes higher (Sugar IV, Hemp III, Tobacco II, Pearls I),
  upgrade it: pay ? (likely tools), swap in that good's next-level tile from the supply, open side
  up, and put the old tile in the box. Nothing loads free.
- **Village:** recruit sailors (how many: ?), paying 1 good of any kind for each.
- **Harbor:** sell any goods at their price (see Prices), or raise your sail level (cost ?).

Every sale at a harbor, and every sailor hired, advances the economic activity track
(steps ?); new villages develop as it advances (which, where: ?).

### Prices

Fixed, in silver, printed on the board.

| Good    | Buy           | Sell |
| ------- | ------------- | ---- |
| Sugar   | 1 per 2 Sugar | 2    |
| Hemp    | 1             | 3    |
| Tobacco | 2             | 5    |
| Pearls  | 5             | 10   |

Sugar: an odd one costs a full 1 (3 Sugar = 2 silver).

## Your Course cards

Every player, the Navy included, holds the same 5 Course cards all game: North, East, South, West
and Anchor.

## Round

The **active player** holds the active marker; it goes round the table, the Navy included, and sets
who sails first.

### 1. Commit

1. Every smuggler plays 1 Course card face-down.
2. Then the Navy plays 1 face-down.

### 2. Sail

1. **Reveal** every card at once.
2. **Sail in order:** the active player first, then round the table, the Navy included. On your
   turn:
   - **North, East, South or West:** move 1 zone that way. If that side is shut, follow its hint
     arrow instead (no arrow: stay put, ?). Then take the action of one building touching your new
     zone, your choice.
   - **Anchor:** stay put. No action. Smugglers also get: ?
   - **Lurk:** if the Navy is already in the zone you arrive in, take no action.

### The Navy's round

When the Navy holds the active marker (so it sails first), it also:

- **Charter** (when in the round: ?): for each good whose producers are **all** exhausted, flip them
  all open. Then the Navy takes the lowest-level tile of that good left in the supply and places it,
  open, in any empty slot. If none is left, only the flip happens.

### 3. Chase

If any smugglers end the round where the Navy is:

1. The Navy picks **one** of them to chase. The others are left alone.
2. If the target's speed beats the Navy's speed (?), it escapes and stays put.
3. If not, it throws goods overboard, any it likes (rearranging as it goes), until its speed beats
   the Navy's. Sailors are never thrown overboard. The Navy may haul jettisoned cubes into its own
   hold (?); the rest go back to the supply.
4. If it has no goods left and still isn't faster, it's **captured**: the Navy takes every sailor
   (never the captain) aboard into its own hold as prisoners (any that don't fit go back to the
   supply), to deliver to Fort for Authority (?), and the ship restarts in a zone touching Hideout
   (?).

### 4. End of round

Everyone takes their card back to hand. Pass the active marker to the next player, the Navy
included.
