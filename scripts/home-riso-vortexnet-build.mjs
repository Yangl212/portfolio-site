// Builds the VortexNet layers for the home page's featured stage
// (app/home-riso/FeaturedStacks.jsx) into public/home-riso/.
//
//   node scripts/home-riso-vortexnet-build.mjs
//
// The dashboard is code-native (vortexnet-source/capture-tool/
// shipped-dashboard.cjs: the build that shipped and was tested), so instead
// of cropping it out of a flat screenshot - which left the stage a set of
// pale rectangles once shrunk - it is rendered again here, on a transparent
// page, as the four objects the stage lays out:
//
//   vortexnet-laptop  the whole screen inside a flat laptop, drawn in CSS
//   vortexnet-nav     the task-grouped sidebar on its own card, admin cut
//   vortexnet-kpi     the primary total, Net cash flow
//   vortexnet-chart   the Cash movement panel
//
// Each is captured with alpha and written as WebP, so the stage's drop
// shadows follow the shapes themselves. Chrome is found at the usual mac
// and Windows locations, or set CHROME to its path.
import { spawn } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { createRequire } from "node:module"
import { fileURLToPath, pathToFileURL } from "node:url"
import sharp from "sharp"

const require = createRequire(import.meta.url)
const { shippedStyles, renderShippedDashboard } = require("../vortexnet-source/capture-tool/shipped-dashboard.cjs")

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const out = path.join(root, "public", "home-riso")
fs.mkdirSync(out, { recursive: true })

const CHROME = process.env.CHROME || [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome"
].find((p) => fs.existsSync(p))
if (!CHROME) { console.error("Chrome not found; set CHROME=/path/to/chrome"); process.exit(1) }

/* Every piece is a clone taken out of the one rendered dashboard, so the
   three cards are exactly what is on the laptop's screen. The sidebar
   loses its admin block (the stage shows the three task groups, which is
   the point), and the cards get a slightly larger radius than they have
   in the UI, so the corners still read once the card is a third of a
   300px stage. */
const page = `<!doctype html><meta charset="utf-8"><title>VortexNet · stage pieces</title>
<style>
html, body { margin: 0; background: transparent; }
body { padding: 40px; display: flex; flex-direction: column; align-items: flex-start; gap: 80px; }
${shippedStyles}

/* A flat laptop, front on: a dark lid round the screen and a lighter base
   a little wider than it, with the hinge notch. The site adds the shadow. */
.laptop { width: 1440px; }
.lid { margin: 0 60px; padding: 26px 26px 30px; background: #17191c; border-radius: 30px 30px 0 0; position: relative; }
.lid::before { content: ""; position: absolute; top: 10px; left: 50%; width: 8px; height: 8px; margin-left: -4px; border-radius: 50%; background: #30353b; box-shadow: inset 0 0 0 2px #0b0c0e; }
.display { display: flex; min-height: 860px; border-radius: 10px; overflow: hidden; background: #f5f7f7; }
.display .vn { flex: 1; display: flex; flex-direction: column; border: 0; border-radius: 0; }
.display .vn-body { flex: 1; }
.base { height: 36px; background: linear-gradient(180deg, #eef0f2 0%, #d5d8dc 48%, #b7bbc0 100%); border-bottom: 4px solid #969ba0; border-radius: 0 0 28px 28px / 0 0 36px 36px; position: relative; box-shadow: inset 0 1px 0 #fbfcfd; }
.base::before { content: ""; position: absolute; left: 50%; top: 0; width: 230px; height: 13px; margin-left: -115px; background: linear-gradient(#a9adb2, #c4c8cc); border-radius: 0 0 12px 12px; }

/* The pieces: no sheet of their own, each object carries its own paper. */
.piece { background: transparent; border: 0; }
.piece .vn-sidebar { width: 214px; padding: 20px 12px 14px; border: 1px solid #d3dcdd; border-right-width: 1px; border-radius: 14px; background: #fff; }
.piece .vn-sidebar .vn-admin { display: none; }
.piece .vn-kpi { width: 276px; border-radius: 14px; padding: 18px 20px; }
.piece .vn-cash { width: 620px; border-radius: 14px; }
</style>
<div class="laptop" data-piece="laptop"><div class="lid"><div class="display">${renderShippedDashboard()}</div></div><div class="base"></div></div>
<div class="vn vn-shipped piece" data-piece="nav"></div>
<div class="vn vn-shipped piece" data-piece="kpi"></div>
<div class="vn vn-shipped piece" data-piece="chart"></div>
<script>
  const take = (selector) => document.querySelector(".laptop " + selector).cloneNode(true)
  document.querySelector('[data-piece="nav"]').append(take(".vn-sidebar"))
  document.querySelector('[data-piece="kpi"]').append(take(".vn-kpi.vn-primary"))
  document.querySelector('[data-piece="chart"]').append(take(".vn-cash"))
  document.documentElement.dataset.ready = ""
</script>`

const pagePath = path.join(os.tmpdir(), `vortexnet-stage-${Date.now()}.html`)
fs.writeFileSync(pagePath, page)

const userData = path.join(os.tmpdir(), `vortexnet-stage-${Date.now()}`)
const port = 9400 + Math.floor(Math.random() * 200)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--allow-file-access-from-files", `--remote-debugging-port=${port}`, `--user-data-dir=${userData}`, "--window-size=1600,1600", "about:blank"], { stdio: "ignore" })
const die = (message) => { console.error(message); try { chrome.kill() } catch {} process.exit(1) }
const guard = setTimeout(() => die("TIMEOUT"), 90000)

let list
for (let i = 0; i < 80; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (list.length) break } catch {} await sleep(250) }
if (!list) die("devtools never responded")

const ws = new WebSocket(list.find((t) => t.type === "page").webSocketDebuggerUrl)
await new Promise((r) => { ws.onopen = r })
let id = 0
const pending = new Map()
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id) } }
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })) })
const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true })).result?.result?.value

await send("Page.enable")
await send("Emulation.setDeviceMetricsOverride", { width: 1600, height: 1600, deviceScaleFactor: 2, mobile: false })
/* Transparent canvas: what the pieces do not paint stays clear. */
await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } })
await send("Page.navigate", { url: pathToFileURL(pagePath).href })
for (let i = 0; i < 80; i++) { if (await evaluate("'ready' in document.documentElement.dataset && document.fonts.status === 'loaded'")) break; await sleep(200) }
await sleep(500)

/* name → [extra capture scale on top of the 2x device, output width]. The
   cards are small on the stage but shown at 2x and 3x screens, so they are
   taken at 3x and kept large; the laptop is long and needs less. */
const pieces = { laptop: [1, 1400], nav: [1.5, 640], kpi: [1.5, 800], chart: [1.5, 1200] }
const PAD = 6

for (const [name, [extra, width]] of Object.entries(pieces)) {
  const rect = await evaluate(`(() => { const r = document.querySelector('[data-piece="${name}"]').getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height } })()`)
  if (!rect) die(`${name} not found`)
  const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: rect.x - PAD, y: rect.y - PAD, width: rect.w + PAD * 2, height: rect.h + PAD * 2, scale: extra } })
  if (!shot.result?.data) die(`${name}: ${JSON.stringify(shot)}`)
  const target = path.join(out, `vortexnet-${name}.webp`)
  const info = await sharp(Buffer.from(shot.result.data, "base64"))
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 })
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 86, alphaQuality: 94, effort: 5 })
    .toFile(target)
  console.log(`${path.basename(target)} ${info.width}x${info.height} ${Math.round(info.size / 1024)} KB`)
}

ws.close()
chrome.kill()
clearTimeout(guard)
await sleep(300)
fs.rmSync(pagePath, { force: true })
try { fs.rmSync(userData, { recursive: true, force: true, maxRetries: 3 }) } catch {}
