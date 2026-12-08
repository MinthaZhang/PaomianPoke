# 泡面牌 · PaomianPoke

浏览器端 Roguelike 卡牌构筑游戏，玩法与数值严格对齐《小丑牌（Balatro）》，全部术语与美术换成「泡面」世界观。
纯前端，零外部图片：所有卡面、花色、盲注图标都是代码生成的内联 SVG。

- 电脑宽屏与手机竖屏同一套代码自适应
- 数据与逻辑完全分离：卡牌名称 / 描述 / 数值 / 插画全在 `src/data/*.json`
- 表格驱动：改 `cards_design.xlsx` 后跑一个脚本就能重生成全部数据
- 音效与 BGM 全部用 Web Audio 现场合成，没有任何音频文件；右上角 🎵 可开关 BGM（记住选择）
- **线上版：https://minthazhang.github.io/PaomianPoke/**

## 快速开始

```bash
pnpm install          # 首次
pnpm dev              # http://localhost:5173
pnpm build            # 产物在 dist/
pnpm typecheck        # tsc --noEmit
```

> 本机没装 Node 时，可用随 DSH 附带的运行时：
> `node <runtime>/node/bin/node.exe node_modules/vite/bin/vite.js --host 0.0.0.0 --port 5173`

## 目录结构

```
cards_design.xlsx          # 唯一数据源（三个工作表：核心小丑牌 / 消耗品与改造卡 / 基础体系与Boss关卡）
scripts/
  sync_excel.py            # 读 xlsx → 生成 src/data/*.json（含程序化生成的 SVG 插画）
  art.py                   # 全部矢量美术：45 张泡面牌、34 张消耗品、4 花色、人头牌 J/Q/K、盲注
  preview.py               # 生成 .tmp/preview.html，一屏看全部卡面（美术 QA 用）
  sim.ts                   # 无头文字模拟（打包后跑，验证经济与算分闭环）
  check-effects.cjs        # 校验 JSON 里每种效果类型都被引擎实现
  decorate.py              # 文本装饰：花色补符号、牌型补原术语
  handtest.ts              # 牌型判定回归测试
  deploy_api.py            # 用 GitHub REST API 发布 dist 到 gh-pages
  push_source.py           # 用 GitHub REST API 同步源码到 main
  shots.mjs / probe.mjs / errcheck.mjs   # 无头 Edge 截图 / 布局量测 / 控制台报错
src/
  data/                    # 由 sync_excel.py 生成，勿手改
    jokers.json            # 45 张泡面牌（名字、描述、数值、效果、svgContent）
    consumables.json       # 34 张消耗品（候面牌 / 219牌 / 社死牌）
    gameConfig.json        # 术语、花色、点数、牌型、关卡、盲注、规则、插画
  engine/
    types.ts               # 全部类型
    data.ts                # 读 JSON + 索引与格式化（fmtNum / fmtScore / rankChips …）
    rng.ts                 # 可复现随机（种子）
    hands.ts               # 牌型判定（含四指、捷径、同色、万能牌）
    scoring.ts             # 结算流水线 buildPlan：基础牌型 → 逐张 → 留手牌 → 泡面牌
    store.ts               # zustand 全局状态：开局/出牌/弃牌/商店/结算/道具
  audio/sfx.ts             # Web Audio 合成音效（无音频文件，导出共享 AudioContext）
  audio/music.ts           # lo-fi 循环 BGM（pad + 贝斯 + 拨弦 + 打点，全部现场合成）
  components/              # CardView / JokerView / Sheets / Sheet / Toasts / Svg
  screens/                 # Title / BlindSelect / Table / Shop
  App.tsx  main.tsx  index.css
```

## 数据流水线

```bash
# 用装了 openpyxl 的 python 跑（系统 python 可能没有）
"C:/Users/admin/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/python/python.exe" scripts/sync_excel.py
```

规则：

- 只读取【你的设计】列填了内容的卡；没填名字的跳过。
- 名字 / 描述 / 价格 / 稀有度 / 触发时机 来自表格，效果数值解析自「原版效果与数值公式」列。
- 插画由 `scripts/art.py` 按 ID 程序化绘制，写进 JSON 的 `svgContent`；改了美术要重新 sync。
- 关卡目标、牌型基础分、规则常数在 `gameConfig.json`，可直接手调。

## 概念映射

| 原版 | 泡面牌 |
| --- | --- |
| Chips | **排面值**（蓝） |
| Mult | **嘴硬倍率**（红） |
| $ | **生活费**（黄） |
| Joker | **泡面牌**（上限 5） |
| 消耗品 | 候面牌 / 219牌 / 社死牌（上限 2） |
| 花色 | ♥浪漫 ♠虚荣 ♦抠门 ♣阴暗 |
| 小盲注 / 大盲注 / Boss盲注 | 小测 / 期中 / 期末（带限制词条） |
| Ante 1~8 | 大一上 ~ 大四下 |

牌型名：挽尊 / 精算 / 牌坊 / 跟风 / 消费链 / 随大流 / 小众哥 / 小丑时刻 / 小丑传说（另有三条隐藏牌型）。

**术语展示规则**（由 `scripts/decorate.py` 统一处理，表格里写「浪漫」就行，不必自己加符号）：

- 花色词永远带符号：写「浪漫」→ 显示 `♥浪漫`，写「【阴暗花色】」→ 显示 `【♣阴暗花色】`
- 牌型名永远备注原术语：`随大流(同花)`、`小众哥(葫芦)`、`精算(一对)`…（自定义名与原术语相同的隐藏牌型不带括号）
- UI 里用 `suitLabel(id)` / `handDisplayName(id)` / `card.label` 取值，别再手写花色名
人头牌：J 牛冰（肌肉中年男）、Q 洋屁（刻薄瘦中年女）、K 钟元（睿智老教授）。主角「泡面」是个穿卫衣、熬夜打牌的大二男生。

## 结算流水线（1:1 复刻）

1. 牌型基础排面值 / 嘴硬倍率（受牌型等级加成）
2. 打出的牌从左到右逐张结算（点数、强化、玻璃/幸运/钢铁、重触发）
3. 留在手里的牌结算（钢铁牌 ×1.5、留手人头牌类效果）
4. 泡面牌从左到右逐张结算（蓝图 / 头脑风暴复制左右邻位）

得分 = 总排面值 × 总嘴硬倍率。动画节奏与跳字都在 `store.playHand` 里按事件推进。

## 经济

- 过关奖励：小测 ¥3 / 期中 ¥4 / 期末 ¥5，剩余出牌次数每点换 ¥1
- 利息：每存 ¥5 得 ¥1（上限 ¥5）
- 商店：3 个货位，刷新 ¥5 起每次 +¥1，卖卡回收半价
- 生活费可以负（和原版一致），但负数无法购买

## 部署到 GitHub Pages

线上地址 https://minthazhang.github.io/PaomianPoke/ ，发布的是 `gh-pages` 分支的构建产物。

```bash
# 1) 构建（base 自动切成 /PaomianPoke/）
node node_modules/vite/bin/vite.js build --mode ghpages

# 2) 发布（走 REST API，本机 github.com:443 不通也能推）
GH_TOKEN=<你的 token> python scripts/deploy_api.py

# 3)（可选）同步源码到 main 分支
GH_TOKEN=<你的 token> python scripts/push_source.py
```

- `vite.config.ts` 里 `base` 由 `--mode ghpages` 决定，本地开发仍是 `/`
- `dist/.nojekyll` 由 `public/.nojekyll` 提供，避免 Pages 跑 Jekyll
- `scripts/deploy_pages.py` 是走 `git push` 的版本，只在 github.com 可直连时可用

## 测试

```bash
node scripts/handtest.ts        # 牌型判定回归（经 esbuild 打包后跑，见 .tmp/build_hand.cjs）
node scripts/check-effects.cjs  # 效果覆盖自检
```

## 工具链备忘

- `node scripts/shots.mjs` 全流程截图到 `.tmp/shots/`（需要无头 Edge 带 `--remote-debugging-port=9223` 在跑）
- `node scripts/check-effects.cjs` 检查有没有「表格有、引擎没实现」的效果
- 开发服务器若报 `EBUSY ... .tmpdir`，是编辑器的原子写临时目录触发了文件监听，`.gitignore` 与 `vite.config.ts` 的 `watch.ignored` 已覆盖
