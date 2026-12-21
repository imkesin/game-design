/**
 * Core resource economy and card data model for Knowledge Confluence.
 *
 * 3-2-1 Knowledge Pyramid + Retained Prosperity (2 / 3 / 6 / 6):
 *   - Tier 1 Small (val 2):  Green (Food & Land), Blue (Maritime), Yellow (Engineering)
 *   - Tier 2 Medium (val 3): Orange (Military), Purple (Culture & Law)
 *   - Tier 3 High (val 6):   White (Wisdom / Science)
 *   - Retained VP (val 6):   Prosperity (★) — never Outbound, never traded
 */

export type ResourceId = "green" | "blue" | "yellow" | "orange" | "purple" | "white"

export type ResourceTier = "small" | "medium" | "high"

export type ResourceSpec = {
  id: ResourceId
  code: "G" | "B" | "Y" | "O" | "P" | "W"
  name: string
  pillar: string
  tier: ResourceTier
  value: number
  /** Primary fill color for the printed token silhouette. */
  fill: string
  /** High-contrast border stroke color. */
  stroke: string
  /** Numeral color (chosen for high print/grayscale contrast). */
  ink: string
}

export const PROSPERITY_VALUE = 6

export const RESOURCES: Record<ResourceId, ResourceSpec> = {
  green: {
    id: "green",
    code: "G",
    name: "Green",
    pillar: "Food & Land",
    tier: "small",
    value: 2,
    fill: "#2c7a4b",
    stroke: "#164228",
    ink: "#ffffff"
  },
  blue: {
    id: "blue",
    code: "B",
    name: "Blue",
    pillar: "Maritime",
    tier: "small",
    value: 2,
    fill: "#1d6fa5",
    stroke: "#0e3e5e",
    ink: "#ffffff"
  },
  yellow: {
    id: "yellow",
    code: "Y",
    name: "Yellow",
    pillar: "Engineering",
    tier: "small",
    value: 2,
    fill: "#facc15",
    stroke: "#854d0e",
    ink: "#1c1404"
  },
  orange: {
    id: "orange",
    code: "O",
    name: "Orange",
    pillar: "Military",
    tier: "medium",
    value: 3,
    fill: "#ea580c",
    stroke: "#7c2d12",
    ink: "#ffffff"
  },
  purple: {
    id: "purple",
    code: "P",
    name: "Purple",
    pillar: "Culture & Law",
    tier: "medium",
    value: 3,
    fill: "#7239a8",
    stroke: "#3c195e",
    ink: "#ffffff"
  },
  white: {
    id: "white",
    code: "W",
    name: "White",
    pillar: "Wisdom & Science",
    tier: "high",
    value: 6,
    fill: "#ffffff",
    stroke: "#171717",
    ink: "#171717"
  }
}

export const RESOURCE_ORDER: readonly ResourceId[] = [
  "yellow",
  "green",
  "blue",
  "orange",
  "purple",
  "white"
]

const RESOURCE_RANK: Record<ResourceId, number> = {
  yellow: 0,
  green: 1,
  blue: 2,
  orange: 3,
  purple: 4,
  white: 5
}

/** Canonical display order: Small (Y, G, B) -> Medium (O, P) -> High (W). */
export function sortResourceGroups(groups: readonly ResourceGroup[]): ResourceGroup[] {
  return [...groups].sort((a, b) => RESOURCE_RANK[a.resource] - RESOURCE_RANK[b.resource])
}

export type ResourceGroup = {
  resource: ResourceId
  count: number
}

export type Era = 0 | 1 | 2 | 3

export type EraSpec = {
  era: Era
  roman: "S" | "I" | "II" | "III"
  label: string
}

export const ERAS: Record<Era, EraSpec> = {
  0: { era: 0, roman: "S", label: "Starter" },
  1: { era: 1, roman: "I", label: "Era I" },
  2: { era: 2, roman: "II", label: "Era II" },
  3: { era: 3, roman: "III", label: "Era III" }
}

export type StructureCard = {
  id: string
  /** Neutral playtest identifier shown when no final thematic `name` is set yet. */
  code: string
  /** Final thematic structure name (omit until themed in Card Design Workbench). */
  name?: string
  era: Era
  /** Optional corner badge override (e.g. `#1`..`#8` for faction starter cards). */
  badge?: string
  /** Inbound cubes required to activate (empty for 0-cost baseline converters). */
  inputs: readonly ResourceGroup[]
  /** Optional alternative input set (`inputs` OR `altInputs`, rendered with a centered `/` OR divider). */
  altInputs?: readonly ResourceGroup[]
  /** Outbound cubes produced (trade-only; avoid pure mono-color self-loops, mixed amplifiers allowed). */
  outputs: readonly ResourceGroup[]
  /** Retained Prosperity tokens (★ = 6 VP each, permanent, never traded). */
  prosperity?: number
}

export type CardMath = {
  inputValue: number
  outputValue: number
  net: number
  efficiency: number | null
  inputPieces: number
  outputCubes: number
  prosperity: number
}

export function cardDisplayName(card: StructureCard): string {
  return card.name ?? card.code
}

export function sumGroups(groups: readonly ResourceGroup[]): number {
  let total = 0
  for (const g of groups) {
    total += RESOURCES[g.resource].value * g.count
  }
  return total
}

export function countPieces(groups: readonly ResourceGroup[]): number {
  let total = 0
  for (const g of groups) {
    total += g.count
  }
  return total
}

export function cardMath(card: StructureCard): CardMath {
  const inputValue = sumGroups(card.inputs)
  const prosperity = card.prosperity ?? 0
  const outputValue = sumGroups(card.outputs) + prosperity * PROSPERITY_VALUE
  const net = outputValue - inputValue
  const efficiency = inputValue > 0 ? outputValue / inputValue : null
  return {
    inputValue,
    outputValue,
    net,
    efficiency,
    inputPieces: countPieces(card.inputs),
    outputCubes: countPieces(card.outputs),
    prosperity
  }
}

export function formatMathSummary(card: StructureCard): string {
  const m = cardMath(card)
  return `${m.inputValue} → ${m.outputValue}`
}
