// 抓浏览器里的真实报错
import fs from "node:fs";
const PORT = 9223;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const ws = new WebSocket(list.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0;
const pending = new Map();
const events = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
  if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error")
    events.push("CONSOLE " + m.params.args.map((a) => a.value ?? a.description ?? a.type).join(" ").slice(0, 600));
  if (m.method === "Runtime.exceptionThrown")
    events.push("EXC " + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).slice(0, 900));
  if (m.method === "Log.entryAdded" && m.params.entry.level === "error")
    events.push("LOG " + m.params.entry.text.slice(0, 400) + " " + (m.params.entry.url ?? ""));
};
const send = (method, params = {}) => new Promise((res, rej) => { const mid = ++id; pending.set(mid, (m) => (m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result))); ws.send(JSON.stringify({ id: mid, method, params })); });
await send("Page.enable");
await send("Runtime.enable");
await send("Log.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send("Page.navigate", { url: "http://127.0.0.1:5173/" });
await sleep(3000);
const html = await send("Runtime.evaluate", { expression: "document.body.innerText.slice(0,300)", returnByValue: true });
console.log("BODY:", JSON.stringify(html.result?.value));
console.log(events.join("\n") || "(no errors)");
const r = await send("Page.captureScreenshot", { format: "png" });
fs.writeFileSync(".tmp/shots/err.png", Buffer.from(r.data, "base64"));
ws.close();
process.exit(0);
