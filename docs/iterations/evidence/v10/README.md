# v10.0.0 验收证据 · 场景配方 Context Recipes 与交付健康 Delivery Health

本目录保存 v10.0.0 **最终（R01–R18 复审后；构建冻结于 R16 整改完成，后续 R17/R18 仅文档口径修订）** 的可复核证据：真实 DSH Web GUI 的浏览器 E2E、单测、客户端 smoke、构建与布局探针。不是设计稿、不是 mock 数据。归档构建为 **`lib/client.rev = c1ba50df1a16`**；下文每个计数都可在同目录日志或 `.tmp/` 原始日志复算。复审记录见 [`../../reviews/v10.0.0.md`](../../reviews/v10.0.0.md)。

## 1. 已验证的最终状态（R16 修复后）

| 关卡 | 结果 | 归档证据 | 说明 |
| --- | --- | --- | --- |
| 构建 | PASS | `build.log` | `lib/client.js` 1,408,378 B / `f6990709…61fe90`；`lib/index.js` 432,882 B / `5815ed7a…d78b7d`；rev `c1ba50df1a16`。`build.log` 记录的实际文件长度与哈希一致。 |
| 单元 / Host 集成 | **232 / 232** | `unit.log`（尾部汇总） | v9 基线 197 项（已含 `prompt.test` 9 项）+ 旧文件 `prompt.test` 新增 1 项（缺 prompt 专项，共 10）+ 新文件 `recipes.test` 12 / `recipes-host.test` 7 / `delivery.test` 15 = 232（新增共 35 项；R16 贡献 3 项）。无 fail / skipped。含 R16 缺 prompt 的 valid/injectable 区分与交付结论、R04 继承层计数、R11 去重、R12 流程桥拒绝缺 prompt 标准等专项（R05 是写失败回滚，R07 是陈旧校验清除）。 |
| 客户端 smoke | PASS | `client-smoke.log` | rev `c1ba50df1a16`，1413 字面 `ob-*` + 16 动态前缀，loader / apply / slot / style / SSR / CSS 结构全过。 |
| 场景配方 + 交付健康 E2E | **182 / 182** | `recipes-delivery-e2e.log`（尾部） | 11 组、0 failure、0 console error / pageerror；真实点击、真实剪贴板 / 下载比对、真实配方写盘。 |
| 团队洞察回归 | **112 / 112** | `insights-e2e.log`（尾部） | 先经 UI 停用配方再跑；全局口径；最终 R12 英文 `prompt` 口径。 |
| 主 E2E | **111 / 111** | `main-e2e.log`（尾部） | 13 视图 × 6 视口 + 可访问性状态；0 console / page error。 |
| 布局探针 | 4 / 4 组干净 | `ux-probe.json` | 1440×900 与 390×844 的 recipes / delivery：`small = []`（阈值 11px）；`scrollW === mainW`（1440 内容 907/907、390 内容 383/383），13 个导航项均 40px。 |
| 私有仓库远端 | `kanghelyu/dsh-onboard-sync-standards` @ `051c500` | `.tmp/remote-v10`、`run/release-report.md` | 清单版本 `2.5.0`，11 条标准，每条有英文 `prompt`（≤160 字符）。 |

### 运行环境与时间线

- 独立 profile `onboard-v10`，独立状态目录 `D:/agent working/dsh-onboard-sync/.tmp/v10-data`，监听 56874；不连接用户日常 profile。最终 22:14 启动的验证实例（`.tmp/server-v10w.log`）跑完配方 / 洞察；Harness 重启后，同一冻结构建 `c1ba50df1a16` 于 22:26 重新启动（`.tmp/server-v10x.log`，PID 23548），22:31 完成带截图主 E2E。日志不含 token。
- 真实仓库：`https://github.com/kanghelyu/dsh-onboard-sync-standards`（私有）@ `051c500`；本地同步目录 `D:/agent working/onboard-sync-standards-repo`。
- Playwright 使用系统 Edge，真实浏览器上下文；浅色通过 `emulateMedia({ colorScheme: "light" })`，390 通过真实视口。
- 采集时间（Asia/Shanghai，2026-12-21）：配方 / 交付 E2E 22:15–22:16；洞察 22:18–22:21（首跑仅 reset 活动等待断言失败，改为按新活动 id 判定后 112/112）；主 E2E 带截图首跑仅 1 项 console error —— `ERR_PROXY_CONNECTION_FAILED` 加载公共头像，探针确认验证机系统代理已停，给验收 Chromium 加 `--no-proxy-server`（仅 `scripts/e2e.mjs`，不改产品代码）后 **111/111** 于 22:31–22:34 通过。单测 / smoke 在 22:26 对同一冻结构建复跑（`v10z-unit.log` / `v10z-smoke.log`）。

## 2. 最终读数

- **场景配方 E2E（182 项）** 终态：3 条配方 `验收配方 · 发布与交付 2`（3 条标准，主 1300 / 情境 460）、`发版检查`（5 条，2400 / 300）、`发版检查 · 2`（5 条，2400 / 300）；`发版检查 · 2`（`recipe-d6b37dab`）处于激活。`deactivate.log` 记录随后从 UI 停用；之后洞察与主 E2E 在全局口径运行。
- **交付健康报告**：真实下载 `onboard-release-kanghelyu-dsh-onboard-sync-standards-2026-12-21.md`（归档为 `run/release-report.md`，**2,690 字节 / 1,415 个 JS 字符串单位**；批次里 `downloads.bytes = 1415` 是 `Blob.text().length`，不是 UTF-8 字节数）。内容为「先看提醒」、四步引导 2/4（未体检）、六项清单；「发版检查 · 2」生效时显示 5 条标准自动注入 5 条、常驻 846/2400 字符。下载 / 复制内容与页面 raw Markdown 归一后逐字一致。
- **`run/v10-summary.json`** 是 E2E 在收尾前写下的快照：`checks = 181`（最终日志为 **182**），`downloads.bytes = 1415` 同上为字符单位；`mobileRecipes` / `mobileDelivery` 的 `minFont 11 / smallVisible 0` 与脚本断言一致。`recipes-delivery-e2e.log` 才是最终计数依据。
- **洞察（112 项）** 最终 totals：`promptRenders 6`、`promptChars 7776`、`avgPromptChars 1296`、`toolCalls 5`（gets 2、searches 2、lists 1）、`searchMisses 0`、`omitted 0`、`truncatedRenders 0`；覆盖 `total 11 / active 8 / read 1 / silent 2 / injectedStandards 8`；recent 11 条全量显示。
  - **不要把字符数当 token 数**：英文短 `prompt` 比中文规则正文更省行内词元，但 ASCII 字符/字节数更多（旧版同口径 `promptChars 6252`）。本版不宣称具体 token 降幅；上下文成本证据是“每条自动注入只渲染 ≤160 字符的英文 `prompt`，中文标题 / 规则正文不进上下文，详情按需用工具读”。真实会话中观察到的英文 `Team Standards` 注入块是运行期旁证（该会话加载的构建未在此取证），不混入隔离验证日志。
- **主 E2E（111 项）**：13 视图（新增「场景配方」「交付健康」）全量覆盖；六视口、390 导航抽屉、命令面板叠层、抽屉 / 模态焦点归还与 Escape；0 console / page error。
- **布局探针**：`small` 只统计视口内、可见且字号 < 11px 的文本，4 组均 `[]`；`ux-probe.json` 为 20:46 对当前布局的测量（R12/R16 只改文案字段、计数语义与测试，不改变 recipes/delivery 布局）。截图见 `docs/screenshots/v10/`；E2E 明确断言的是“视口内无 < 32px 的操作按钮”与移动端标签字号，不宣称所有桌面按钮 ≥44px。

## 3. R12 + R16（英文短提示词与有效计数）改了什么、怎么证明

用户要求（原文）：“插件里所有给agent的提示词也应该非常简洁且均为英文（减少token开销），用户利用这个插件自动注入的提示词也应该是非常consice的。要求可以移植，有些通用做法以后可以调用，减少不必要复杂度。”

- 标准 schema 增加可选 **`prompt`**（自动注入用短英文；`title` 仍可母语显示 / 索引用；`rule` 为详细正文，工具按需读）。非空 `prompt` 必须 ≤160 字符、单行可打印 ASCII 且含至少 2 个连续字母，否则校验拒绝，**不截断 / 不清洗**；缺失时保留标准并告警、仍可检索 / 读取，但**不进入自动注入、预览注入、流程桥或 `onboard_get` 的自动文本，也不回退 `rule`**。
- R16 终审发现并修复的集成缺口：缺英文 `prompt` 的标准此前仍被配方当作“有效”并计入注入数，交付健康可能对 0 条实际注入的配方报 `ready` / 4/4。修复后：`countsFor()` 把 `injectable` / `missingPrompt` 写入 `status.counts`、`effectiveCounts` 与 `status.globalCounts`（`getInjectionInfo()` 本体返回结构不变）；`effectiveCounts.enabled` 仍是原始启用数，只有 `injectable` / `missingPrompt` 与生效分层 `always/matching/manual` 排除缺 `prompt`；`recipes.js` overview 的 `selectedCount` 为被选数、`validCount === injectableCount === 可注入数`、`uninjectableCount = overlay.selectedIds.length − injectableIds.length`（只计当前清单中存在但缺有效 prompt 的被选标准；等价于 `selectedCount − missingCount − injectableCount`，缺失项只计 `missingCount`）；`delivery.js` 配方健康（`recipeHealthyForAuto`）/ `ready` / 引导完成度与报告、`flow-bridge.js` 编译门槛、`app.jsx` 配方态顶栏计数、`overview.jsx` 与 `injection.jsx` 的展示相应区分：配方态顶栏取 `recipe.injectableCount`；概览的常驻 / 匹配 / 按需数值与分层分布、注入实验室的预览 / 按需列表按可注入标准展示。**但原始启用数仍单独显示**：全局态顶栏 / 注入实验室为原始 `enabled`，概览标准总数卡的 `counts.enabled`（`overview.jsx:187`）与注入实验室的 `enabled:` footer（`injection.jsx:687`）在配方态也仍取 `effectiveCounts.enabled`（tooltip 已说明“当前在设置中启用的标准”），不表示实际注入条数。当配方有标准但 0 条可注入时，配方步骤未完成、结论不虚报 `ready` 或 4/4，并写下恰当中文原因。
- 自动注入（`renderCombinedPrompt` / 注入实验室预览 / 场景配方预览 / 洞察记录 / 交付报告）只使用 `prompt`；页脚 `Details: onboard_get(id). Index: onboard_list.`；未选中的标准不出现。所有 host → agent 文本（`onboard_get/search/list`、`onboard_status`、`flow_*` 指令、错误与返回值）为英文；人类 UI 仍中文。`src/client/authoring.jsx` 增加「英文短提示词 prompt」编辑框与实时帮助；`seed/` 与私有 GitHub 仓库 11 条标准全部补齐英文 `prompt`（远端 `051c500`）。
- 验证：
  - `unit.log`：`test/prompt.test.mjs`（10 项：缺 `prompt` 告警 / 保留 / 排除注入 / 仍可检索 / 非 ASCII 拒绝等）、`test/recipes-host.test.mjs`、`test/delivery.test.mjs`、`test/recipes.test.mjs`、`test/flow-bridge.test.mjs`、`test/authoring.test.mjs`、`test/authoring-host.test.mjs` 全部通过（**232 总数**）。
  - `recipes-delivery-e2e.log` 182 项包括预览 / 注入实验室 / 报告只出现英文 `prompt`、不出现中文 `rule`、页脚精确串、有效计数与预算、配方生效结论；缺 `prompt` 的结论与计数由归档单测 `test/recipes-host.test.mjs`（混合 / 全缺两组）与 `test/delivery.test.mjs` 锁定，复审者的独立探针与输出见 [`reviews/v10.0.0.md`](../../reviews/v10.0.0.md) §6.7.1。
  - `insights-e2e.log` 112 项以新短 prompt 渲染；真实宿主会话中出现英文 `Team Standards` 短 prompt 注入块是运行期旁证。

## 4. 产物清单与 SHA-256

下表覆盖本目录除本 README 外所有文件；`run/` 为真实页面复制 / 下载或浏览器写出的文件。`docs/screenshots/v10` 的 37 张与校验表另见 [`../../../screenshots/README.md`](../../../screenshots/README.md)。

| 文件 | 字节 | SHA-256 |
| --- | ---: | --- |
| build.log | 238 | 498f4d26ea3b7c9c0494ab5c584022d205e646f3761add1237223d9f162fb14c |
| client-smoke.log | 402 | 27163ae40ac029cdbb570a12abf59fc315454832ea1cee781ba6d2afd08a3c8b |
| deactivate.log | 444 | afcf0d6c93849eba9c02687a55de8d735b53a4824296b578b8ad24dddb9d777d |
| insights-e2e.log | 18,184 | 8d698928ee3344ad5f7dfee6beb9536c53d2767e06a3a600d53a19ce25b04fde |
| main-e2e.log | 6,924 | 9a538ae84ec8792a646ce6578c056ce958142e7123213645ac6b349348d8b133 |
| recipes-delivery-e2e.log | 25,420 | ccbeeea91bc74a73f27d92630309eaac6bd18994aba7e3810a0efcab59f0b86d |
| run/insights-ledger.json | 8,258 | cc03b4b9934382ad3653e46c47c321e7b865234b6602fd199549d569797d218b |
| run/insights-report.md | 3,478 | ceac02fe09898318268dd8feccd8f29c02765894c19f7ade87aba2594b95cd5e |
| run/insights-summary.json | 924 | 3de177d4645470057426bdc378377e967a1ee6247152b78a57e97f48382368d4 |
| run/mobile-delivery-metrics.json | 109 | 9785a57bc877a9dcff930bb2f1fc7dd2f5efca3ab1da3ca3369c8255879a150e |
| run/mobile-recipes-metrics.json | 2,614 | 19cd122d2ade22fd460d0292380dcac1260e298825697cc0a9c77ba1908b25ef |
| run/release-report.md | 2,690 | 01e55778beb455ec507d301c0c56827654666d81f300af052c771c85b45f355a |
| run/v10-summary.json | 1,085 | dccbd8e1d863aa013942f506e62f301b4b9d3d96037e841f5b2c67533eefa1dd |
| unit.log | 41,140 | d748b9e8acfd23f5e1c6f25f9d2aa417689c15312cbcb0c920716cd01d1a332e |
| ux-probe.json | 15,681 | 881ed27fc7a01371b1f4fd040646e12de25081fb469913049eac80b87c68eeff |

## 5. 怎么复现（PowerShell，工作目录为仓库根）

```powershell
# 1) 构建、单测、smoke
node scripts/build.mjs
node --test test/*.test.mjs *> .tmp/unit.log
node scripts/client-smoke.mjs

# 2) 起隔离验证实例（配置 .tmp/v10-data；不要动日常 profile；端口 56874）
$env:DSH_HOME = "$PWD/.tmp/v10-dsh"   # 见 docs/ACCEPTANCE.md 的完整启动命令
node scripts/e2e-recipes-delivery.mjs "<隔离实例 URL 带 token>"
node .tmp/deactivate-recipe.mjs        # 从 UI 停用配方，回到全局口径
node scripts/e2e-insights.mjs "<隔离实例 URL 带 token>"
node scripts/e2e.mjs "<隔离实例 URL 带 token>"
```

当前环境中 E2E 通过 `ONBOARD_E2E_STATE_DIR` / `ONBOARD_E2E_SHOTS` / `ONBOARD_E2E_LOG` / `PLAYWRIGHT_PATH` 指向 `.tmp/v10-data`、截图目录与日志；脚本不读取日常用户数据，也不写 GitHub（真实写回 PR 属于 v5/v7 的单独 opt-in 证据）。`ux-probe.json` 由 `.tmp/ux-probe-v10t.mjs` 生成，测量 recipes / delivery 在 1440 与 390 的字号地板、按钮与滚动宽度。

## 6. 边界（不夸大）

- 182 / 112 / 111 是脚本断言数，不是“无缺陷”的证明；覆盖了本迭代声明的交互、数据、身份 / 持久化、可访问性与失败路径，未覆盖真实触屏 / 读屏、所有浏览器引擎、像素级回归、真实 token 计量、GitHub 写回（本迭代没有写 GitHub）。
- 交付健康是报告，不自动修复、不主动运行体检（`ready` 需要体检 pass；`attention` / `blocked` 是诚实结论）。体检、洞察、配方状态都在本机；报告不发明健康分数。
- R12 修改了流程桥 Host / 工具说明与创作工坊 UI / Host；R16 修改了 recipes / delivery / flow-bridge / overview / app 的计数。专属覆盖：232 单测、smoke、182 配方 / 交付 E2E、112 洞察 E2E、111 主 E2E。**未在本轮重跑**旧版专属浏览器套件：作者工坊 `e2e-authoring.mjs`、流程桥 `e2e-bridge.mjs`、体检 `e2e-doctor.mjs`、审阅室 `e2e-review.mjs`、洞察竞态 `e2e-insights-race.mjs`；它们的历史证据保留于对应版本目录，不冒充 v10 复测。这是残余风险，复审记录如实列出。
- 验证机系统代理停摆时，带截图主 E2E 曾因公共头像加载产生一次 `ERR_PROXY_CONNECTION_FAILED`；仅测试浏览器加 `--no-proxy-server` 后通过。产品本身不发起该头像请求。
- 归档日志与 `ux-probe.json` 为本机归档；哈希只证明归档未被改动，不代替第三方复现。截图在 `docs/screenshots/v10/`；隐私边界、整改历史与复审 finding 见迭代文档和复审报告。
