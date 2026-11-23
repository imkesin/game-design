import { mkdirSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { parseArgs } from "node:util"
import { chromium } from "playwright"

/**
 * Writes the Letter-tile PDF of a Fiber board from the running dev server:
 * `npx tsx src/games/fiber/print.node.ts [--map faces] [--quadrant nw] [--seed 0] [--url http://localhost:5173] [--out fiber-map.pdf]`.
 * `--map faces` prints the faces map instead of the regional map; `--quadrant` prints one 10 × 10in panel.
 */

const { values } = parseArgs({
  options: {
    map: { type: "string", default: "regional" },
    quadrant: { type: "string" },
    seed: { type: "string", default: "0" },
    url: { type: "string", default: "http://localhost:5173" },
    out: { type: "string", default: "fiber-map.pdf" }
  }
})

const out = resolve(values.out)
mkdirSync(dirname(out), { recursive: true })
const browser = await chromium.launch({ channel: "chrome" })
try {
  const page = await browser.newPage()
  const path = values.map === "faces" ? "/fiber/faces/print" : "/fiber/print"
  const quadrant = values.quadrant ? `&q=${values.quadrant}` : ""
  await page.goto(`${values.url}${path}?seed=${values.seed}${quadrant}`, { waitUntil: "networkidle" })
  await page.emulateMedia({ media: "print" })
  await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true })
  console.log(`Wrote ${out}`)
} finally {
  await browser.close()
}
