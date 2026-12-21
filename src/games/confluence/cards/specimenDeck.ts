import type { StructureCard } from "~/games/confluence/domain/resources"

/**
 * LAYOUT SPECIMENS ONLY — PLACEHOLDER OUTPUTS.
 *
 * 18-card layout stress-test set (2 US Letter landscape sheets at 3×3):
 *   - Inputs & `In -> Out` value targets match kept (✅) rows in `Card Design Workbench.md`
 *   - Specific output colors/splits are TEMPORARY PLACEHOLDERS to test card layout
 *     (1..4 colors, hybrids, pure VP). Real balanced outputs have NOT been assigned yet.
 *   - No fake thematic names (`CARD 01`..`CARD 18` until themed).
 *   - Zero `In = 0` cards (free `0 -> 6` baselines live on Faction Mats #1-#8).
 */
export const specimenDeck: readonly StructureCard[] = [
  // --- Era I (In = 4..7 | pure knowledge cubes, no ★) ---
  {
    id: "e1-in4-mono",
    code: "Card 01",
    era: 1,
    inputs: [{ resource: "green", count: 2 }],
    outputs: [
      { resource: "orange", count: 1 },
      { resource: "purple", count: 1 }
    ]
  },
  {
    id: "e1-in4-pair",
    code: "Card 02",
    era: 1,
    inputs: [
      { resource: "blue", count: 1 },
      { resource: "yellow", count: 1 }
    ],
    outputs: [{ resource: "white", count: 1 }]
  },
  {
    id: "e1-in5-mix",
    code: "Card 03",
    era: 1,
    inputs: [
      { resource: "orange", count: 1 },
      { resource: "green", count: 1 }
    ],
    outputs: [
      { resource: "white", count: 1 },
      { resource: "blue", count: 1 }
    ]
  },
  {
    id: "e1-in6-mono",
    code: "Card 04",
    era: 1,
    inputs: [{ resource: "green", count: 3 }],
    outputs: [
      { resource: "orange", count: 2 },
      { resource: "purple", count: 1 }
    ]
  },
  {
    id: "e1-in6-white-valve",
    code: "Card 05",
    era: 1,
    inputs: [{ resource: "white", count: 1 }],
    altInputs: [
      { resource: "orange", count: 1 },
      { resource: "purple", count: 1 }
    ],
    outputs: [
      { resource: "yellow", count: 1 },
      { resource: "green", count: 2 },
      { resource: "blue", count: 1 }
    ]
  },
  {
    id: "e1-in7-capstone",
    code: "Card 06",
    era: 1,
    inputs: [
      { resource: "purple", count: 1 },
      { resource: "blue", count: 2 }
    ],
    outputs: [
      { resource: "white", count: 1 },
      { resource: "orange", count: 1 },
      { resource: "green", count: 1 }
    ]
  },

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
