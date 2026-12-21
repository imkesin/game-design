import type { StructureCard } from "~/games/confluence/domain/resources"

/**
 * LAYOUT SPECIMENS ONLY — PLACEHOLDER OUTPUTS (ERA II & ERA III).
 *
 * Era I now lives in `era1Deck.ts` (full 24-card v1 baseline).
 * This file holds the remaining 12 Era II / Era III layout stress-test cards:
 *   - Inputs & `In -> Out` value targets match kept (✅) rows in `Card Design Workbench.md`
 *   - Specific output colors/splits are TEMPORARY PLACEHOLDERS to test card layout
 *     (1..4 colors, hybrids, pure VP). Real Era II & III outputs have NOT been assigned yet.
 *   - Zero `In = 0` cards (free `0 -> 6` baselines live on Faction Starter Cards #1-#8).
 */
export const specimenDeck: readonly StructureCard[] = [
  // --- Era II (In = 8..11 | White/Medium ramp + light ★ hybrids) ---
  {
    id: "e2-in8-mono",
    code: "Card 07",
    era: 2,
    inputs: [{ resource: "yellow", count: 4 }],
    outputs: [
      { resource: "white", count: 1 },
      { resource: "orange", count: 1 },
      { resource: "blue", count: 2 }
    ]
  },
  {
    id: "e2-in8-mix",
    code: "Card 08",
    era: 2,
    inputs: [
      { resource: "orange", count: 2 },
      { resource: "blue", count: 1 }
    ],
    outputs: [
      { resource: "white", count: 2 },
      { resource: "green", count: 1 }
    ]
  },
  {
    id: "e2-in9-mono",
    code: "Card 09",
    era: 2,
    inputs: [{ resource: "purple", count: 3 }],
    outputs: [
      { resource: "white", count: 2 },
      { resource: "orange", count: 1 }
    ]
  },
  {
    id: "e2-in10-hybrid",
    code: "Card 10",
    era: 2,
    inputs: [
      { resource: "orange", count: 2 },
      { resource: "green", count: 2 }
    ],
    outputs: [{ resource: "white", count: 2 }],
    prosperity: 1
  },
  {
    id: "e2-in11-hybrid",
    code: "Card 11",
    era: 2,
    inputs: [
      { resource: "orange", count: 1 },
      { resource: "green", count: 4 }
    ],
    outputs: [
      { resource: "white", count: 1 },
      { resource: "purple", count: 1 }
    ],
    prosperity: 2
  },

  // --- Era III (In = 12..18 | Golden Age Prosperity + Round 5 side cubes) ---
  {
    id: "e3-in12-pure",
    code: "Card 12",
    era: 3,
    inputs: [
      { resource: "purple", count: 2 },
      { resource: "blue", count: 3 }
    ],
    outputs: [],
    prosperity: 4
  },
  {
    id: "e3-in13-hybrid",
    code: "Card 13",
    era: 3,
    inputs: [
      { resource: "orange", count: 3 },
      { resource: "green", count: 2 }
    ],
    outputs: [{ resource: "blue", count: 1 }],
    prosperity: 4
  },
  {
    id: "e3-in14-hybrid",
    code: "Card 14",
    era: 3,
    inputs: [
      { resource: "white", count: 2 },
      { resource: "yellow", count: 1 }
    ],
    outputs: [{ resource: "orange", count: 1 }],
    prosperity: 4
  },
  {
    id: "e3-in15-pure",
    code: "Card 15",
    era: 3,
    inputs: [
      { resource: "white", count: 2 },
      { resource: "orange", count: 1 }
    ],
    outputs: [],
    prosperity: 5
  },
  {
    id: "e3-in16-hybrid",
    code: "Card 16",
    era: 3,
    inputs: [
      { resource: "white", count: 2 },
      { resource: "blue", count: 2 }
    ],
    outputs: [{ resource: "green", count: 2 }],
    prosperity: 5
  },
  {
    id: "e3-in18-mono",
    code: "Card 17",
    era: 3,
    inputs: [{ resource: "white", count: 3 }],
    outputs: [{ resource: "green", count: 1 }],
    prosperity: 6
  },
  {
    id: "e3-in18-dense",
    code: "Card 18",
    era: 3,
    inputs: [
      { resource: "white", count: 1 },
      { resource: "orange", count: 4 }
    ],
    outputs: [
      { resource: "purple", count: 2 },
      { resource: "green", count: 2 }
    ],
    prosperity: 5
  }
]
