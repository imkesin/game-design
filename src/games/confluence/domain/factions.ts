import type { ResourceGroup, StructureCard } from "~/games/confluence/domain/resources"

/**
 * Ordered Factions (#1–#8) using the 6 + 6 starting split:
 *   - One-Time Round 1 Seed (val 6): printed on the 6×4" player mat (setup only, placed into Outbox)
 *   - Permanent 0 → 6 Baseline: printed on its own matching starter converter card
 *
 * For a P-player game, hand out Factions #1 through #P (#1–#3 guarantee >= 2 producers
 * of every non-White color in Round 1).
 */
export type Faction = {
  number: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
  minPlayers: 3 | 4 | 5 | 6 | 7 | 8
  /** Thematic faction name (defaults to `Faction N` until named). */
  name?: string
  /** Future asymmetric faction power printed on the left rail of the player mat. */
  specialRule?: string
  /** One-time setup cubes placed into the Outbox before Round 1 (val 6). */
  startingResources: readonly ResourceGroup[]
  /** Permanent 0 -> Outbound production printed on the faction's starter card (val 6). */
  starterOutputs: readonly ResourceGroup[]
}

export const FACTIONS: readonly Faction[] = [
  {
    number: 1,
    minPlayers: 3,
    startingResources: [
      { resource: "green", count: 2 },
      { resource: "yellow", count: 1 }
    ],
    starterOutputs: [
      { resource: "orange", count: 1 },
      { resource: "purple", count: 1 }
    ]
  },
  {
    number: 2,
    minPlayers: 3,
    startingResources: [
      { resource: "orange", count: 1 },
      { resource: "purple", count: 1 }
    ],
    starterOutputs: [
      { resource: "blue", count: 2 },
      { resource: "green", count: 1 }
    ]
  },
  {
    number: 3,
    minPlayers: 3,
    startingResources: [
      { resource: "blue", count: 2 },
      { resource: "yellow", count: 1 }
    ],
    starterOutputs: [
      { resource: "yellow", count: 2 },
      { resource: "green", count: 1 }
    ]
  },
  {
    number: 4,
    minPlayers: 4,
    startingResources: [
      { resource: "orange", count: 1 },
      { resource: "purple", count: 1 }
    ],
    starterOutputs: [
      { resource: "green", count: 1 },
      { resource: "blue", count: 1 },
      { resource: "yellow", count: 1 }
    ]
  },
  {
    number: 5,
    minPlayers: 5,
    startingResources: [
      { resource: "green", count: 1 },
      { resource: "blue", count: 1 },
      { resource: "yellow", count: 1 }
    ],
    starterOutputs: [{ resource: "white", count: 1 }]
  },
  {
    number: 6,
    minPlayers: 6,
    startingResources: [{ resource: "green", count: 3 }],
    starterOutputs: [{ resource: "orange", count: 2 }]
  },
  {
    number: 7,
    minPlayers: 7,
    startingResources: [{ resource: "blue", count: 3 }],
    starterOutputs: [{ resource: "purple", count: 2 }]
  },
  {
    number: 8,
    minPlayers: 8,
    startingResources: [
      { resource: "orange", count: 1 },
      { resource: "purple", count: 1 }
    ],
    starterOutputs: [{ resource: "yellow", count: 3 }]
  }
]

export function factionDisplayName(faction: Faction): string {
  return faction.name ?? `Faction ${faction.number}`
}

export function factionPlayerBadge(faction: Faction): string {
  return faction.minPlayers === 8 ? "8P" : `${faction.minPlayers}P+`
}

export function factionStarterCard(faction: Faction): StructureCard {
  return {
    id: `starter-${faction.number}`,
    code: factionDisplayName(faction),
    ...(faction.name !== undefined ? { name: faction.name } : {}),
    era: 0,
    badge: `#${faction.number}`,
    inputs: [],
    outputs: faction.starterOutputs
  }
}

export const STARTER_CARDS: readonly StructureCard[] = FACTIONS.map(factionStarterCard)
