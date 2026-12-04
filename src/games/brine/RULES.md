# Brine: rules

What you do. Why each rule exists lives in [DESIGN.md](./DESIGN.md). `?` marks an open rule.

## Overview

One player is the Royal Navy, sailing a single flagship; everyone else is a smuggler on one team.
The smugglers want profit and Legitimacy, to be respected as a distinct entity. The Navy wants to
cement its Authority over the same islands, so it can tax their commerce.

Each round, one smuggler sends orders to another in a face-down packet padded with Skulls. The Navy
may intercept it and the sea loses part of it, so orders don't always arrive. Talk is open, but the
Navy hears every word. Then everyone sails, and the Navy chases one smuggler it catches up with:
smugglers never fight back, and only speed gets them away.

Legitimacy and Authority race toward one shared centre space; the first to reach it wins. The Skull
pile is the clock: if it runs out, the Navy wins (?).

## The board

The board is a grid of sea zones around islands. A **zone** is one body of water inside the printed
borders; your ship is always in exactly one. Winds are directions: N is up the board.

- **Buildings** stand on islands, each touching one zone.
- **Start:** each smuggler in any zone touching Hideout, the Navy in any zone touching Fort.

## Your ship

Your mat's arc is a number line, counted from 0 at its left end.

- **Sail level:** your tall cylinder stands on one dot (3 to 10). Everyone starts on 3.
- **Hold:** cargo cubes go in the squares on ticks 1–9, only on ticks below your cylinder.
- **Speed** = your cylinder's number − the furthest tick holding any cube (0 if your hold is empty).
  A part-filled stack still counts.

## Round

The **active smuggler** holds the active marker. Discards go to **the deep sea**, out of the game.

### 1. Sailing selection

1. **Pick a receiver.** The active smuggler picks another smuggler in a **different zone**. If every
   smuggler is in the same zone, there is no message this round: skip to step 3.
2. **Build the packet.** Take 3+ Skulls from the pile and add exactly 1 Wind from your hand (the
   orders; never the Anchor). Shuffle them face-down and hand the packet to the receiver.
3. **Smugglers commit.** Every smuggler except the receiver, the sender included, plays one sail
   card face-down.
4. **Intercept.** The Navy may intercept the packet (how: ?).
5. **Loss.** 1 random packet card goes to the deep sea, unseen.
6. **Follow or decline.** The receiver looks at the packet and says which, aloud:
   - **Follow:** play 1 packet card face-down as your sail card.
   - **Decline:** play 1 card from your hand face-down as your sail card.

   Either way, return 1 Skull to the pile; the rest of the packet goes to the deep sea.
7. **Navy commits** its sail card face-down, last, having watched the whole table.

### 2. Sail

1. **Reveal** every sail card.
2. **Activation:** if the receiver followed and revealed a Wind, every smuggler fires that wind's
   column of their tableau during their own turn below, before or after sailing.
3. **Sail in order:** the active smuggler first, then round the table, the Navy included. On your
   turn:
   - **Wind:** move 1 zone that way. If that side is shut, follow its hint arrow instead (no arrow:
     stay put, ?). Then take the action of one building touching your new zone, your choice.
   - **Anchor:** stay put; tuck 1 played Wind into your tableau; take the rest of your played pile
     back to hand. No action.
   - **Skull** (a followed packet card): hold; no move, no action. More: TBD.
   - **Lurk:** if the Navy is already in the zone you arrive in, take no action.

### 3. Chase

If any smugglers end the round where the Navy is:

1. The Navy picks **one** of them to chase. The others are left alone.
2. If the target's speed beats the Navy's speed (?), it escapes and stays put.
3. If not, it jettisons its furthest stack, then the next, until its speed beats the Navy's. The
   Navy may haul jettisoned cubes into its own hold (?); the rest go back to the supply.
4. If its hold is empty and it still isn't faster, it's **captured**: the Navy takes prisoners (?),
   and the ship restarts in a zone touching Hideout (?).

### 4. End of round

Pass the active marker to the next smuggler.
