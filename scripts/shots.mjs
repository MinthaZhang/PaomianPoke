// 用 CDP 驱动无头 Edge：截图 + 模拟点击，验证真实浏览器里的表现
// 用法（先启动 vite 5173 与 headless edge 9223）：
//   node scripts/shots.mjs            → 全流程截图
//   node scripts/shots.mjs title shop → 只截指定场景
import fs from "node:fs";

const PORT = 9223;
const BASE = "http://127.0.0.1:5173/";
const OUT = ".tmp/shots";
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getWs() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find((t) => t.type === "page");
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error("CDP 未就绪");
}

const ws = new WebSocket(await getWs());
await new Promise((res, rej) => {
  ws.onopen = res;
  ws.onerror = rej;
});

let id = 0;
const pending = new Map();
const logs = [];
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  } else if (msg.method === "Runtime.exceptionThrown") {
    logs.push(`[EXCEPTION] ${msg.params.exceptionDetails?.exception?.description ?? JSON.stringify(msg.params.exceptionDetails)}`);
  } else if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error") {
    logs.push(`[LOG-ERR] ${msg.params.entry.text}`);
  }
};

const send = (method, params = {}) =>
  new Promise((res, rej) => {
    const mid = ++id;
    pending.set(mid, (m) => (m.error ? rej(new Error(method + ": " + JSON.stringify(m.error))) : res(m.result)));
    ws.send(JSON.stringify({ id: mid, method, params }));
  });

const evalJs = async (expr) => {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error("eval fail: " + JSON.stringify(r.exceptionDetails).slice(0, 300));
  return r.result?.value;
};

const shot = async (name) => {
  const r = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(r.data, "base64"));
  console.log("shot", name);
};

const viewport = (width, height) =>
  send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 2, mobile: width < 600 });

// 只点“真按钮”，按文字匹配
const click = (text, nth = 0) =>
  evalJs(`(() => {
    const bs = [...document.querySelectorAll("button")].filter(b => b.textContent.includes(${JSON.stringify(text)}) && !b.disabled);
    const b = bs[${nth}];
    if (!b) return "NOTFOUND:" + ${JSON.stringify(text)};
    b.click(); return "ok";
  })()`);

// 手牌 = 高度 > 40 且带 aria-label 的按钮（排除顶部图标按钮）
const handCards = (n = 5) =>
  evalJs(`(() => {
    const cards = [...document.querySelectorAll("button[aria-label]")].filter(b => b.getBoundingClientRect().height > 40);
    cards.slice(0, ${n}).forEach(c => c.click());
    return cards.map(c => c.getAttribute("aria-label")).join(",");
  })()`);

const only = process.argv.slice(2);
const runAll = only.length === 0;
const want = (name) => runAll || only.includes(name);

await send("Page.enable");
await send("Runtime.enable");
await send("Log.enable");
await viewport(390, 844);

// ---------- 标题 / 说明 ----------
if (want("title")) {
  await send("Page.navigate", { url: BASE });
  await sleep(2500);
  await shot("01-title-mobile");
  console.log("click 概念对照:", await click("概念对照"));
  await sleep(700);
  await shot("01b-terms-mobile");
  console.log("close:", await click("关闭"));
  await sleep(400);
}

// ---------- 盲注选择 ----------
if (want("blind")) {
  console.log("click 开始游戏:", await click("开始游戏"));
  await sleep(800);
  await shot("02-blind-mobile");
}

// ---------- 牌桌：选中 → 出牌 → 结算 → 过关 ----------
if (want("table")) {
  console.log("click 开始挑战:", await click("开始挑战"));
  await sleep(1000);
  await shot("03-play-mobile");

  console.log("hand:", await handCards(5));
  await sleep(650);
  await shot("04-selected-mobile");

  console.log("click 出牌:", await click("出牌"));
  await sleep(450);
  await shot("05-scoring-mid-mobile");
  await sleep(3800);
  await shot("06-after-mobile");
}

// ---------- 小卖部（真实结算进入） ----------
if (want("shop")) {
  const entered = await evalJs(`(async () => {
    const g = window.__game.getState();
    if (g.phase !== "playing" && g.phase !== "blindSelect") return "skip:" + g.phase;
    if (!g.blind) window.__game.setState({ blind: window.__game.getState().blind ?? null });
    await g.settleRound(true);
    return window.__game.getState().phase + "|offers=" + window.__game.getState().shop.length;
  })()`);
  console.log("settleRound →", entered);
  await sleep(900);
  await shot("07-shop-mobile");

  console.log("click offer:", await evalJs(`(() => {
    const b = document.querySelector('[data-testid="offer"]');
    if (!b) return "no-offer";
    b.click(); return "ok";
  })()`));
  await sleep(700);
  await shot("08-shop-detail-mobile");
  console.log("close:", await click("关闭"));
  await sleep(400);

  // 买一张，验证经济与槽位
  console.log("click 买:", await click("买下"));
  await sleep(700);
  await shot("09-shop-bought-mobile");
}

// ---------- 桌面宽屏 ----------
if (want("desktop")) {
  await viewport(1440, 900);
  await sleep(800);
  await shot("10-shop-desktop");
  console.log("click 下一关:", await click("下一关"));
  await sleep(900);
  await shot("11-blind-desktop");
  console.log("click 开始挑战:", await click("开始挑战"));
  await sleep(1100);
  await shot("12-table-desktop");
  console.log("click 牌型:", await click("牌型"));
  await sleep(800);
  await shot("13-hands-desktop");
  console.log("close:", await click("关闭"));
  await sleep(300);
  console.log("click 牌堆:", await click("牌堆"));
  await sleep(700);
  await shot("14-deck-desktop");
  console.log("close:", await click("关闭"));
  await sleep(300);
  await handCards(3);
  await sleep(600);
  await shot("15-selected-desktop");
}

console.log("--- errors ---");
console.log(logs.slice(0, 20).join("\n") || "(none)");
ws.close();
process.exit(0);
