// 量一下牌桌各块的实际位置，定位重叠问题
import fs from "node:fs";
const PORT = 9223;
const BASE = "http://127.0.0.1:5173/";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const ws = new WebSocket(list.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0;
const pending = new Map();
ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
const send = (method, params = {}) => new Promise((res, rej) => { const mid = ++id; pending.set(mid, (m) => (m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result))); ws.send(JSON.stringify({ id: mid, method, params })); });
const evalJs = async (expr) => {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400));
  return r.result?.value;
};
const click = (text) => evalJs(`(() => { const b=[...document.querySelectorAll("button")].filter(b=>b.textContent.includes(${JSON.stringify(text)})&&!b.disabled)[0]; if(!b) return "NOTFOUND"; b.click(); return "ok"; })()`);

await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await send("Page.navigate", { url: BASE });
await sleep(2200);
console.log("开始游戏:", await click("开始游戏"));
await sleep(700);
console.log("开始挑战:", await click("开始挑战"));
await sleep(900);

const dump = `(() => {
  const root = document.querySelector(".felt-bg");
  const rows = [...root.children].map((el, i) => {
    const r = el.getBoundingClientRect();
    return { i, cls: el.className.slice(0, 42), top: Math.round(r.top), h: Math.round(r.height), bottom: Math.round(r.bottom), sh: el.scrollHeight };
  });
  const jokers = root.querySelector(".grid.grid-cols-7");
  const jr = jokers ? jokers.getBoundingClientRect() : null;
  const handGrid = [...root.querySelectorAll(".grid")].map(g => { const r = g.getBoundingClientRect(); return { cls: g.className.slice(0,40), top: Math.round(r.top), h: Math.round(r.height), cols: getComputedStyle(g).gridTemplateColumns }; });
  return JSON.stringify({ vw: innerWidth, vh: innerHeight, bodyW: document.body.scrollWidth, rows, jokerRow: jr && {top: Math.round(jr.top), h: Math.round(jr.height)}, handGrid }, null, 1);
})()`;
console.log(await evalJs(dump));
fs.writeFileSync(".tmp/probe.txt", String(await evalJs(dump)));
ws.close();
process.exit(0);
