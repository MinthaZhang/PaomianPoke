// 检查线上 GitHub Pages 站点是否正常（资源 404 / JS 报错 / DOM 是否渲染）
import fsLib from "node:fs";
const PORT = 9223;
const URL = process.argv[2] || "https://minthazhang.github.io/PaomianPoke/";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const ws = new WebSocket(list.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0;
const pending = new Map();
const errs = [];
const failed = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
  if (m.method === "Runtime.exceptionThrown") errs.push("EXC " + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).slice(0, 200));
  if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errs.push("ERR " + m.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 200));
  if (m.method === "Network.loadingFailed") failed.push(m.params.errorText + " " + (m.params.requestId || ""));
  if (m.method === "Network.responseReceived" && m.params.response.status >= 400) failed.push("HTTP " + m.params.response.status + " " + m.params.response.url);
};
const send = (method, params = {}) => new Promise((res, rej) => { const mid = ++id; pending.set(mid, (m) => (m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result))); ws.send(JSON.stringify({ id: mid, method, params })); });
const evalJs = async (expr) => (await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true })).result?.value;

await send("Page.enable");
await send("Network.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send("Page.navigate", { url: URL });
await sleep(4000);

console.log("title:", await evalJs("document.title"));
console.log("buttons:", JSON.stringify(await evalJs(`[...document.querySelectorAll("button")].map(b => b.textContent.trim()).slice(0, 6)`)));
console.log("hasCardSvg:", await evalJs(`document.querySelectorAll("svg").length`));
console.log("base path assets:", await evalJs(`[...document.querySelectorAll("script")].map(s => s.src).join(" | ")`));
await send("Page.captureScreenshot", { format: "png" }).then((r) => fsLib.writeFileSync(".tmp/shots/20-live-pages.png", Buffer.from(r.data, "base64")));
console.log("errors:", errs.length ? errs.join("\n") : "(none)");
console.log("failed:", failed.length ? failed.join("\n") : "(none)");
ws.close();
process.exit(0);
