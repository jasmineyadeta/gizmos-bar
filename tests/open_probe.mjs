// Compares what the live page thinks (open/closed) with the settings it was given. Look only.
import { chromium } from "playwright";
const b = await chromium.launch(); const p = await b.newPage();
const out = [];
p.on("response", async (r) => { if (/rest\/v1\/settings/.test(r.url())) { const j = await r.json().catch(() => null); out.push([r.status(), r.headers()["date"], JSON.stringify(j)]); } });
await p.goto(process.env.SITE, { waitUntil: "networkidle" }); await p.waitForTimeout(3000);
console.log("settings seen by page:", JSON.stringify(out));
console.log(JSON.stringify(await p.evaluate(async () => {
  const c = await import("./common.js");
  const { data: s } = await c.sb.from("settings").select("*").eq("id", 1).single();
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: s.timezone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  return { now: new Date().toISOString(), parts: parts.map((x) => x.value), isOpen: c.isOpen(s), hours: c.hoursText(s), src: c.isOpen.toString(), pill: document.querySelector("#status").textContent, rpc: (await c.sb.rpc("bar_is_open")).data };
}), null, 1));
await b.close();
