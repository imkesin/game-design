import { writeFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import { exportMap, type GeneratedMap, type GeneratorOutput, type SizeResult } from "./graph.ts"
import { anneal } from "./search.ts"

/**
 * Searches maps for each island count and writes the best into `maps.json` for `/smugglers/gen`:
 * `npm run smugglers:gen -- [--min 7] [--max 14] [--restarts 12] [--iterations 200000] [--keep 4] [--seed 1]`.
 * Solve rate per island count (printed) is the rough "how few islands does this need" signal.
 */

const { values } = parseArgs({
  options: {
    min: { type: "string", default: "7" },
    max: { type: "string", default: "14" },
    restarts: { type: "string", default: "12" },
    iterations: { type: "string", default: "200000" },
    keep: { type: "string", default: "4" },
    seed: { type: "string", default: "1" }
  }
})

const params = {
  min: Number(values.min),
  max: Number(values.max),
  restarts: Number(values.restarts),
  iterations: Number(values.iterations),
  seed: Number(values.seed)
}
const keep = Number(values.keep)

const sizes: SizeResult[] = []
for (let n = params.min; n <= params.max; n++) {
  const started = Date.now()
  let graphSolved = 0
  let solved = 0
  const maps: GeneratedMap[] = []
  for (let r = 0; r < params.restarts; r++) {
    const seed = params.seed * 100_000 + n * 1000 + r
    const run = anneal(n, seed, params.iterations)
    if (run.score.graphRules === 0) graphSolved++
    if (run.score.graphRules === 0 && run.score.geometryRules === 0) {
      solved++
      maps.push(exportMap(run.state, seed, run.score.total))
    }
  }
  maps.sort((a, b) => a.score - b.score)
  sizes.push({ n, restarts: params.restarts, graphSolved, solved, maps: maps.slice(0, keep) })
  const secs = ((Date.now() - started) / 1000).toFixed(1)
  console.log(
    `n=${n}: graph rules ${graphSolved}/${params.restarts}, all rules ${solved}/${params.restarts}, best ${
      maps[0]?.score ?? "–"
    } (${secs}s)`
  )
}

const out: GeneratorOutput = { params, sizes }
const file = resolve(dirname(fileURLToPath(import.meta.url)), "maps.json")
writeFileSync(file, JSON.stringify(out, null, 2) + "\n")
console.log(`wrote ${file}`)
