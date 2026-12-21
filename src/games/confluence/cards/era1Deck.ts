import type { StructureCard } from "~/games/confluence/domain/resources"

/**
 * Era I v1 Baseline Deck (24 unique singleton cards).
 *
 * Synced with `Card Design Workbench.md` (Era I: In = 4..7):
 *   - Strict visual ordering: Small (Y, G, B) -> Medium (O, P) -> High (W)
 *   - Zero self-color outputs; max 4 output cubes per card
 *   - `OR` input uniqueness: `1W / 1O + 1P` merges the cut `1O + 1P` input into `1W`
 *   - Aggregate audit:
 *       In  = 132 (5.50 avg) | 13Y · 13G · 13B / 8O · 8P / 1W (alt: 1O+1P)
 *       Out = 206 (8.58 avg, 1.56x, +3.08 net)
 *           = 9Y · 10G · 9B (27.2% S) / 19O · 19P (55.3% M) / 6W (17.5% W)
 *   - Note on E1-13 (`1W / 1O + 1P`): `1Y + 2G + 1B` (4S) introduces a +1G drift
 *     across Smalls (`9Y · 10G · 9B`); revisit if `Any 1S` is preferred later.
 */
export const ERA1_CARDS: readonly StructureCard[] = [
  // --- Input = 4 (6 cards | Out = 6, +2 net, 1.50x) ---
  {
    id: "e1-01",
    code: "E1-01",
    era: 1,
    inputs: [{ resource: "yellow", count: 2 }],
    outputs: [
      { resource: "orange", count: 1 },
      { resource: "purple", count: 1 }
    ]
  },
  {
    id: "e1-02",
    code: "E1-02",
    era: 1,
    inputs: [{ resource: "green", count: 2 }],
    outputs: [
      { resource: "orange", count: 1 },
      { resource: "purple", count: 1 }
    ]
  },
  {
    id: "e1-03",
    code: "E1-03",
    era: 1,
    inputs: [{ resource: "blue", count: 2 }],
    outputs: [
      { resource: "orange", count: 1 },
      { resource: "purple", count: 1 }
    ]
  },
  {
    id: "e1-04",
    code: "E1-04",
    era: 1,
    inputs: [
      { resource: "yellow", count: 1 },
      { resource: "green", count: 1 }
    ],
    outputs: [{ resource: "white", count: 1 }]
  },
  {
    id: "e1-05",
    code: "E1-05",
    era: 1,
    inputs: [
      { resource: "yellow", count: 1 },
      { resource: "blue", count: 1 }
    ],
    outputs: [{ resource: "white", count: 1 }]
  },
  {
    id: "e1-06",
    code: "E1-06",
    era: 1,
    inputs: [
      { resource: "green", count: 1 },
      { resource: "blue", count: 1 }
    ],
    outputs: [{ resource: "white", count: 1 }]
  },

  // --- Input = 5 (6 cards | Out = 8, +3 net, 1.60x) ---
  {
    id: "e1-07",
    code: "E1-07",
    era: 1,
    inputs: [
      { resource: "yellow", count: 1 },
      { resource: "orange", count: 1 }
    ],
    outputs: [
      { resource: "green", count: 1 },
      { resource: "purple", count: 2 }
    ]
  },
  {
    id: "e1-08",
    code: "E1-08",
    era: 1,
    inputs: [
      { resource: "green", count: 1 },
      { resource: "orange", count: 1 }
    ],
    outputs: [
      { resource: "blue", count: 1 },
      { resource: "purple", count: 2 }
    ]
  },
  {
    id: "e1-09",
    code: "E1-09",
    era: 1,
    inputs: [
      { resource: "blue", count: 1 },
      { resource: "orange", count: 1 }
    ],
    outputs: [
      { resource: "yellow", count: 1 },
      { resource: "purple", count: 2 }
    ]
  },
  {
    id: "e1-10",
    code: "E1-10",
    era: 1,
    inputs: [
      { resource: "yellow", count: 1 },
      { resource: "purple", count: 1 }
    ],
    outputs: [
      { resource: "blue", count: 1 },
      { resource: "orange", count: 2 }
    ]
  },
  {
    id: "e1-11",
    code: "E1-11",
    era: 1,
    inputs: [
      { resource: "green", count: 1 },
      { resource: "purple", count: 1 }
    ],
    outputs: [
      { resource: "yellow", count: 1 },
      { resource: "orange", count: 2 }
    ]
  },
  {
    id: "e1-12",
    code: "E1-12",
    era: 1,
    inputs: [
      { resource: "blue", count: 1 },
      { resource: "purple", count: 1 }
    ],
    outputs: [
      { resource: "green", count: 1 },
      { resource: "orange", count: 2 }
    ]
  },

  // --- Input = 6 (6 cards | Out = 8..10, +2..+4 net, 1.33..1.67x) ---
  {
    id: "e1-13",
    code: "E1-13",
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
    id: "e1-14",
    code: "E1-14",
    era: 1,
    inputs: [{ resource: "orange", count: 2 }],
    outputs: [
      { resource: "yellow", count: 1 },
      { resource: "green", count: 1 },
      { resource: "blue", count: 1 },
      { resource: "purple", count: 1 }
    ]
  },
  {
    id: "e1-15",
    code: "E1-15",
    era: 1,
    inputs: [{ resource: "purple", count: 2 }],
    outputs: [
      { resource: "yellow", count: 1 },
      { resource: "green", count: 1 },
      { resource: "blue", count: 1 },
      { resource: "orange", count: 1 }
    ]
  },
  {
    id: "e1-16",
    code: "E1-16",
    era: 1,
    inputs: [{ resource: "yellow", count: 3 }],
    outputs: [
      { resource: "green", count: 1 },
      { resource: "blue", count: 1 },
      { resource: "white", count: 1 }
    ]
  },
  {
    id: "e1-17",
    code: "E1-17",
    era: 1,
    inputs: [{ resource: "green", count: 3 }],
    outputs: [
      { resource: "yellow", count: 1 },
      { resource: "blue", count: 1 },
      { resource: "white", count: 1 }
    ]
  },
  {
    id: "e1-18",
    code: "E1-18",
    era: 1,
    inputs: [{ resource: "blue", count: 3 }],
    outputs: [
      { resource: "yellow", count: 1 },
      { resource: "green", count: 1 },
      { resource: "white", count: 1 }
    ]
  },

  // --- Input = 7 (6 cards | Out = 11, +4 net, 1.57x) ---
  {
    id: "e1-19",
    code: "E1-19",
    era: 1,
    inputs: [
      { resource: "yellow", count: 2 },
      { resource: "orange", count: 1 }
    ],
    outputs: [
      { resource: "blue", count: 1 },
      { resource: "purple", count: 3 }
    ]
  },
  {
    id: "e1-20",
    code: "E1-20",
    era: 1,
    inputs: [
      { resource: "green", count: 2 },
      { resource: "orange", count: 1 }
    ],
    outputs: [
      { resource: "yellow", count: 1 },
      { resource: "purple", count: 3 }
    ]
  },
  {
    id: "e1-21",
    code: "E1-21",
    era: 1,
    inputs: [
      { resource: "blue", count: 2 },
      { resource: "orange", count: 1 }
    ],
    outputs: [
      { resource: "green", count: 1 },
      { resource: "purple", count: 3 }
    ]
  },
  {
    id: "e1-22",
    code: "E1-22",
    era: 1,
    inputs: [
      { resource: "yellow", count: 2 },
      { resource: "purple", count: 1 }
    ],
    outputs: [
      { resource: "green", count: 1 },
      { resource: "orange", count: 3 }
    ]
  },
  {
    id: "e1-23",
    code: "E1-23",
    era: 1,
    inputs: [
      { resource: "green", count: 2 },
      { resource: "purple", count: 1 }
    ],
    outputs: [
      { resource: "blue", count: 1 },
      { resource: "orange", count: 3 }
    ]
  },
  {
    id: "e1-24",
    code: "E1-24",
    era: 1,
    inputs: [
      { resource: "blue", count: 2 },
      { resource: "purple", count: 1 }
    ],
    outputs: [
      { resource: "yellow", count: 1 },
      { resource: "orange", count: 3 }
    ]
  }
]
