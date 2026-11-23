# Fiber: actions (thinking doc, not for print)

State as of 2026-11-20. Unknowns are `TBD`, not invented numbers. The old 6-tile Day/Night shell is
in git history (`8c1d01d`). Companion to [DESIGN.md](./DESIGN.md).

## On the board

- **Terminal:** one per town, player color. Capacity to work from. (Hub and Terminal merged; "Hub"
  is retired.)
- **Cable:** one per edge (feeder fiber).
- **Home:** a connected customer, in a **zone** (a map face enclosed by links).
- **Commissioner:** neutral pawn in a zone.

## The 10 verbs

| Verb           | Does                                                             | Costs                                  |
| -------------- | ---------------------------------------------------------------- | -------------------------------------- |
| **Build**      | Place your Terminal in a town your cable reaches                 | cash `TBD`                             |
| **Rent**       | Put your cube in a rival's Terminal sidecar; use it as your own  | `$n` to the owner + agreement card     |
| **Lay**        | Cable along an edge out of your own or rented Terminal           | cash `TBD`                             |
| **Market**     | Stage your own homes on the off-map side board (not by zone)     | cash + **attention**                   |
| **Connect**    | Move staged homes into a zone your own or rented Terminal touches | the action only                       |
| **Lobby**      | Move the Commissioner to an adjacent zone                        | `$base + $h × homes there`, to bank    |
| **Capitalize** | Take cash (by your row); move right on the credit track          | leverage                               |
| **Collect**    | Move left on the credit track, by homes                          | none                                   |
| **Refinance**  | Move up a row on the credit track                                | cash + 1 proof                         |
| **Reinvest**   | Upgrade your company (mat)                                       | mainly **Incentives**                  |

Chain: `Capitalize → Build | Rent → Lay → Market → Connect → Collect → Refinance`.
Side loop: board verbs near the Commissioner → Incentives → Reinvest. Lobby steers the side loop.

## Rent

- The owner can't refuse (regulated open access). Access is permanent.
- The renter hands the owner an **agreement card** in the renter's color. Pay the owner **$1 per own
  card held by others**, new one included (nth live agreement costs `$n`). Player to player.
- Rent is its own action on purpose: building your own Terminal is faster than renting first.

## Market and attention

- Staged homes are the marketer's own; only they can Connect them.
- Rivals' staged homes make your Market cost more. Formula: **the user is designing it.**

## Commissioner and Incentives

- **Build, Lay or Connect** touching the Commissioner's zone earns **1 Incentive per action** (a
  Terminal on its corner, a cable on its border, a home inside it).
- **Lobby** to an adjacent zone; more homes there (any color) costs more. Empty ground is cheap, so
  the Commissioner drifts to the frontier.

## Credit track (2D)

Rows = rating (up is better). Columns = leverage (right = more borrowed). One token per player.

- **Capitalize:** move right. Past the last column → **fall a row**, pinned to its last column.
- **Bottom row, last column:** Capitalize still pays **1 coin** (no soft-lock).
- **Collect (to playtest):** earn 1 step left per `h` homes; each step you can't take becomes **$1**.
  Subscriber income is small next to capital, on purpose.
- **Refinance:** up a row, same column, at any leverage. Proofs `TBD` (candidates: agreements held,
  homes connected).
- **End:** highest row wins; tiebreak further left.

## Action selection (open, the big one)

**Goal:** roundless. No upkeep, income phase or draw step; few moments that recall all workers.

**Why the old shell failed:** Day/Night faces held **steps of one chain** (Build | Lay), so a
face-up state could lock a step out, and the start did.

Candidates:

1. **Flip shell, repaired:** flipping a tile returns its workers to the flipper; faces pair
   **alternatives** (Build/Rent, Capitalize/Collect, Lobby/Reinvest); Lay and Connect always open.
2. **Bump-back:** placing on an occupied space sends that worker home.
3. **Place one, take one:** place a worker and act, then pick up another of yours and act there.
4. **Rondel:** no workers; move a marker around a ring of the 10 verbs.

## Open

- Build and Lay costs; where play starts (backbone exits?).
- Attention formula (user's).
- Refinance proofs; Reinvest upgrades and whether they also cost cash.
- `h` (homes per Collect step); Capitalize amounts per row; ladder size.
