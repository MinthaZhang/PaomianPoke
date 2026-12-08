// 验证 BGM：真实点击手势后 AudioContext 启动、调度器在跑、无异常
const PORT = 9223;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const ws = new WebSocket(list.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0;
const pending = new Map();
const errs = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
  if (m.method === "Runtime.exceptionThrown") errs.push("EXC " + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).slice(0, 300));
  if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errs.push("ERR " + m.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 300));
};
const send = (method, params = {}) => new Promise((res, rej) => { const mid = ++id; pending.set(mid, (m) => (m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result))); ws.send(JSON.stringify({ id: mid, method, params })); });
const evalJs = async (expr) => {
  const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
  return r.result?.value;
};

await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send("Page.navigate", { url: "http://127.0.0.1:5173/" });
await sleep(2500);

// 真实点击一下（用户手势），触发 armBgmOnFirstGesture
await send("Input.dispatchMouseEvent", { type: "mousePressed", x: 200, y: 100, button: "left", clickCount: 1 });
await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: 200, y: 100, button: "left", clickCount: 1 });
await sleep(1200);

console.log("playing:", await evalJs("window.__bgm && window.__bgm.playing"));
console.log("ctxState:", await evalJs("(() => { try { return window.__bgm.__proto__ && 'ok'; } catch (e) { return 'x'; } })()"));
const nodes = await evalJs(`(() => {
  const b = window.__bgm;
  return b ? { playing: b.playing, enabled: b.enabled, vol: b.volume } : null;
})()`);
console.log("state:", JSON.stringify(nodes));

// 切一次开关
console.log("toggle1:", await evalJs("window.__bgm.toggle()"));
await sleep(400);
console.log("toggle2:", await evalJs("window.__bgm.toggle()"));
await sleep(600);
console.log("errors:", errs.length ? errs.join("\n") : "(none)");
ws.close();
process.exit(0);
