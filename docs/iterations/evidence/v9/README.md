# v9.0.0 验收证据归档（Team Insights）

本目录是 v9.0.0 最终冻结构建上的关键日志、导出物、大型夹具记录与原始夹具脚本，便于脱离 `.tmp/` 回查。11 张界面截图在 [`docs/screenshots/v9/`](../../../screenshots/v9/)，逐张大小与哈希见 [`docs/screenshots/README.md`](../../../screenshots/README.md)。

- **采集时间**：2026-12-21 12:35–12:50 为 R01–R09 整改后的官方归档运行（旧冻结构建 `f8541a803f10` / index `142ded…`）；**14:36–14:52 为 R10–R12 终审整改后的最终冻结运行**。R10 修复单测 / smoke 14:36；重建与重启 14:37；洞察 E2E 14:38；R09 并发探针 14:39；洞察复跑 14:40；主 E2E 14:42–14:43；创作工坊 14:43；流程桥（单独重跑）14:48–14:49；体检（单独重跑）14:50；大型夹具 14:51–14:52；随后恢复 profile `state.json`/`insights.json` 并重启最终验证实例（PID 40296 / `.tmp/server-v9n.log`）。
- **环境**：独立 `onboard-verify` profile，DSH Web GUI，端口 56873。**最终归档运行**使用 R10 重建后的 PID **40216**、日志 **`.tmp/server-v9m.log`**；大型夹具期间临时使用 PID **22556**、`.tmp/server-v9-large.log`；最终实例为 PID **40296**、`.tmp/server-v9n.log`。真实私有标准仓库 `kanghelyu/dsh-onboard-sync-standards`（11 条标准，rev `bb852c2`，v9 无写入）；同时装载真实 `deepseek-flow@0.11.0`（v9 未修改 DSF）。早先 R01–R09 轮的 PID 3044 / 28648 / 36964 等仅属于历史运行，不是本次冻结证据。
- **冻结构建**：`lib/client.rev = f8541a803f10`（R10 只改 Host reset 串行化，client 源码与产物未变）
  - `lib/client.js` **1,182,356** 字节，sha256 `3cc5bd181f94dae2debeaf94d84ee4113868ab069e0ab18427815a45fea897ee`
  - `lib/index.js` **374,528** 字节，sha256 `3da9b5f60709e7e72ec61f4bf0b00c7fba21ac9dc8bf02e3d5b34354f079bd37`
  - `lib/client.rev` 13 字节，sha256 `2a490065f0439dd076dbd45d93c6ffbbc64398c768888df622639a2ffd6083df`
  - `package.json` version `9.0.0`，许可证 `SEE LICENSE IN LICENSE`（根 `LICENSE` 为 MITNC-1.0，README 标注 `MITNC-1.0`）；包内文件哈希：`package.json` 1,779 B / `c37178266e81942b4a2cc219eca27da1e88ad1442a2c13365e929a676ce21960`，`package-lock.json` 28,977 B / `1ce5dcdcdbe3d65741f0ecea3a6fc4eb7a8bd00408de515a2c812a2783b99c46`，`LICENSE` 5,169 B / `fc66b00fb2a05343860530f44ad34d1c1606641bf96de6fb0c9785b5c43cc167`。
- **复审**：`v9-reviewer` 首轮 `PASS WITH FIXES`（R01–R09，9 项）；终审新增 R10（P2）/ R11（P2）/ R12（P3），全部整改后最终复核 **PASS — 0 P0 / 0 P1 / 0 P2 / 0 P3 未关闭**（累计 12 项全部关闭）。本归档是 **R10–R12 整改后的最终构建证据**；完整复核记录见 [`docs/iterations/reviews/v9.0.0.md`](../../reviews/v9.0.0.md) 与 [`docs/iterations/v9.0.0.md`](../../v9.0.0.md)。
- **日志编码**：全部为 UTF-8（`unit-tests.log` 带 UTF-8 BOM，E2E 日志为无 BOM UTF-8）。未改变日志正文，只统一编码。
- **首轮运行的两处瞬时失败**：14:44–14:45 连续执行主 E2E → 工坊 → 流程桥 → 体检时，流程桥 63/64、体检 56 项检查中 1 项（均为“全程 0 console error”捕获 `Failed to load resource: net::ERR_CONNECTION_CLOSED`）失败；相隔后单独重跑分别 **64/64** 与 **56/56** 通过。未复现、未定位根因（疑为快速连续大规模 Playwright 轮次下的连接回收）；流程桥脚本仅增加了 `requestfailed` 诊断输出，未放宽任何断言。详见 `v9.0.0.md` §4.4。

## 文件与校验和

| 文件 | 字节 | SHA-256 | 说明 |
| --- | ---: | --- | --- |
| `unit-tests.log` | 17,510 | `b3e4764c4d6f0b37ca752aab0189c5f78b27c7dc98033e024189fa802af8a9e0` | `node --test test/*.test.mjs`：**197/197** pass（v8 的 171 项全部保留；v9 净增 26 项：`test/insights.test.mjs` 18 项、`test/insights-host.test.mjs` 8 项；其中 R02 失败原子性 + R10 并发 reset/flush 共新增 3 项 Host 测试，R03 导出转义新增 1 项纯函数测试） |
| `client-smoke.log` | 402 | `4dd25edf5b96a1bf71f151e1996bd93394e5bef1e7e76c09a0eeb306fd77d71e` | `node scripts/client-smoke.mjs`：PASS，rev `f8541a803f10`，1227 字面 `ob-*` 类 + 15 动态前缀 |
| `e2e-insights.log` | 9,486 | `f187919fcfa6fd5333dcfc90da00fb8047c5f8f756af516c4eb234126170865b` | 团队洞察真实浏览器验收 **112/112**（10 组：3 + 28 + 14 + 43 + 3 + 9 + 3 + 2 + 3 + 4）。覆盖重置模态与本地不变量 → 空态 → 真实验收会话 5 次工具调用播种 → 逐项对账（含 R01 全部 recent、R04 工作区不截断、R05 累计口径、R07 趋势无障碍、R08 文案、R09 序列守卫的页面级断言）→ 隐私 → 导出 / 剪贴板 → 390 可读性（14 个字号探针、≥5 个主操作 ≥44×44、无横向溢出）→ 截图 → 终态一致性 |
| `e2e-insights-race.log` | 1,383 | `257c702920324ff25fed1f532b852b6c8fefc6d672802eaf2a29b32e7bb295df` | R09/R10 并发探针 **12/12、0 failures、0 console/page error**（最终构建 PID 40216）。前置台账为播种态；在浏览器里拦截下一次刷新并挂起真实旧响应（11,795 B，含重置前覆盖数据）→ 打开重置模态并确认（302 ms）→ 释放旧响应（挂起 863 ms，重置后 528 ms）→ 界面仍为空态（0%、0-11「尚未用到」）、磁盘账本为空；详见 `race-timeline.json` |
| `e2e-insights-rerun.log` | 9,553 | `1fd6f44dc34a2d3b456d29b8fc3e8c16c9411b0b1e7609e22b9aa97af910c673` | R09 探针清空台账后复跑的洞察 E2E：**112/112**，重新播种并恢复验证 profile 的播种终态（6 renders / 6252 chars / 5 tools / active 8 + read 1 + silent 2 / recent 11）；归档 `insights-ledger.json` / `insights-report.md` / `insights-summary.json` 即来自本轮 |
| `race-timeline.json` | 970 | `e1410fa7a5b9d5b84c311688984f055d11ad57a4e84badc1dc43d2330f1dde64` | R09/R10 探针时间线：`before`（renders 6 / recent 11 / reached 82%）、seeded → 拦截 refresh → 捕获预重置响应 → 确认重置 → 空态 → 释放 → 稳定 → 磁盘为空 |
| `e2e-insights-large.log` | 960 | `33455d5266637ff23fa79d6d55754657b75e75fac414cfac4e064aaffb8b6767` | 大型夹具浏览器核验 **15/15**（19 行摘要日志，完整 DOM 实测在 `large/large-summary.json`）：40 条 recent 全量 DOM、24 个工作区（两列布局与 390 单列）、累计注入 9 / active 8 的 R05 口径、互斥六态含 disabled=1、390 操作热区 ≥44px。**14:51–14:52 在最终构建上重跑**，临时 PID 22556 / `.tmp/server-v9-large.log`；细节见 `large/` |
| `e2e-main.log` | 5,830 | `a4ab3701c52a4d54b2b9c0411b7e8292c538ae5bf640f9b4ecd78784e00915ba` | 十一视图 × 六视口主 E2E **99/99**（含焦点 / inert / 命令面板 / 剪贴板失败降级 / 窄屏导航）；14:42–14:43 |
| `e2e-authoring.log` | 2,826 | `8a4c9bac65e2d450aed1e1a7ef2a452a92a0a75c5537f5403f68deeb4eaa7baf` | 创作工坊回归 **34/34**（模板 / 校验 / 预算 / 冲突 / 预览 / 真模态 PR / 删除）；14:43 |
| `e2e-bridge.log` | 3,761 | `4920172296314ea2a1aef32bf92633c765ed07a2e162a34db5943c0067d5ae38` | 流程桥回归 **64/64**（真实 DSF 导入 / 激活 / Flow Studio / 同一求值器双分支 / 不可用守卫）；14:48 单独重跑 |
| `e2e-doctor.log` | 3,273 | `717d623ed17d9fb57cb40e51a626ff3ac0007be7a38dea79fef7fbd73339517d` | 体检与时光机回归 **56/56**（8 组；真实只读 GitHub 探测与真实快照链路）；14:50 单独重跑 |
| `insights-ledger.json` | 8,258 | `cf21047a2c1b1d103cf8c8180ff40f79a8b596f2ade3a99439366ea7f10f29ba` | 最终 E2E 复跑结束时的真实本机 `insights.json` 副本：6 次渲染 / 6252 字符 / 5 次工具调用（get 2、search 2、list 1），11 条 recent；无提示词 / 检索词 / 会话正文 / token |
| `insights-report.md` | 3,478 | `47239be2baba140e4912fed963c8622052c783c0ae808e2a28a396c8f5cf0f20` | 由界面「导出 Markdown」下载后归档的报告：总览、11 条覆盖、工作区、质量缺口、建议与 11 条最近活动；无提示词 / 检索词 / token |
| `insights-summary.json` | 924 | `461b20f4fe2b677d6d1a94dbc9cb615eb52f82c05699f76f5fdeeb6d57560dc1` | E2E 从真实台账 / 分析结果提取的摘要：totals、互斥 coverage（active 8 / read 1 / silent 2，injectedStandards 8、readStandards 2，reached 9/11=82%）、workspace、gapKinds、suggestionIds、recentKinds |

### 大型夹具（`large/`）

R04 / R05 / R01 的 24 工作区与 40 条上限无法靠一次正常播种触发，因此在最终构建上再次用合成账本做了真实浏览器核验：30 个工作区保留最新 24 个、40 条 recent 全量渲染、一个历史注入后停用的规范（`injectedStandards=9`、`active=8`）、disabled=1，并在 390 下复核 2 个工作区块尺寸与操作热区。夹具在核对前把验证 profile 的 `state.json`/`insights.json` 备份到 `.tmp/v9q-state-backup/`，核对后回滚；归档的常规 E2E 日志与 `insights-*.json/md` 来自 14:40 的正常播种运行，回滚后 profile 终态即该播种态。运行脚本为 `.tmp/v9-large-setup.mjs` 与 `.tmp/v9-large-check.mjs`（由本目录 `large/` 副本复制到 `.tmp/` 后从仓库根目录执行，原因见下方说明）。

| 文件 | 字节 | SHA-256 | 说明 |
| --- | ---: | --- | --- |
| `large/large-summary.json` | 1,615 | `5f1368b513b117f04de4b48f0641afe0e5324a187bbd28eb935071cb9e13d070` | 15 项断言结果与 DOM 实测（caps、recentVisible、wsLayout、mobile actions） |
| `large/large-1440-top.png` | 534,089 | `b6bf63f85df98359e5ba056b498abdbd034cac8afa2c9e816123b8f1283b5615` | 夹具顶部：40 条记录文案、累计注入 9 条 / 82%、趋势与六态图例 |
| `large/large-1440-recent.png` | 423,120 | `b627bd7e2774ac6a9aa40f442f07fd7aa9c57d832aecad4fddc5099fdf13b89b` | 夹具「最近观测」：40 条全部渲染 |
| `large/large-1440-workspaces.png` | 472,518 | `328d195a439556368d3f80c8840dc1fb0c6119bfbece5f0fcc4262a7279973ce` | 夹具「工作区热度」：不截断 6，展示 24 个（高度已拆除旧 360px 上限） |
| `large/large-390-top.png` | 212,623 | `359d0c62388d87528044e3e87bef85c3ae2373e0e337438989f33c07db892fd2` | 夹具 390 顶部：无横向溢出，操作热区 ≥44px |
| `large/large-setup.mjs` | 2,675 | `e2f331c18899c2e466f8fcb92464f4f9edc1514164ff92cd511da4462c04757b` | 夹具构造脚本（仅针对独立验证 profile） |
| `large/large-check.mjs` | 10,044 | `3a3121f358a8ac784708ea6df82c6a90534642527cc3b86c2e11f3f272cc4d93` | 夹具浏览器核验脚本（默认读 `.tmp/server-v9h.log`；本次用 `ONBOARD_E2E_LOG=.tmp/server-v9-large.log` 覆盖） |

> **复跑注意**：`large-setup.mjs` / `large-check.mjs` 的导入路径与备份路径按运行位置写死。复跑前先停验证服务；把两个脚本复制到 `.tmp/`（仓库根下）再从仓库根执行（否则 `../src/host/insights.js` 解析失败）；务必自行把验证 profile 的 `state.json`/`insights.json` 先备份到独立目录并在结束后恢复——`large-setup.mjs` 内的 `.tmp/v9-large-backup` 有“存在则不覆盖”的保护，不能依赖它保存当前态。**不要用于日常 profile**。本次复跑即按此方式：先备份到 `.tmp/v9q-state-backup/`，再复制脚本到 `.tmp/`，结束后恢复并重启 PID 40296。

## 原始日志与截图位置

| 项目 | 原始路径（被 `.gitignore` 忽略） | 归档位置 |
| --- | --- | --- |
| 单元测试（最终） | `.tmp/v9m-unit.log`（14:36） | `unit-tests.log` |
| 客户端烟雾（最终） | `.tmp/v9-final-smoke.log`（14:36） | `client-smoke.log` |
| 团队洞察 E2E（最终首跑 / 复跑） | `.tmp/v9q-e2e.log`、`.tmp/v9q-e2e/`；`.tmp/v9q-e2e-final.log`、`.tmp/v9q-e2e-final/` | `e2e-insights.log`、`e2e-insights-rerun.log`、`insights-ledger.json`、`insights-report.md`、`insights-summary.json` |
| 大型夹具 | `.tmp/v9q-large.log`、`.tmp/v9-large/`、`.tmp/v9q-state-backup/` | `large/`（日志另存为 `e2e-insights-large.log`；4 张 PNG、summary 与 2 个脚本归档；备份不进库） |
| 主 E2E | `.tmp/v9q-main.log`、`.tmp/v9q-main/` | `e2e-main.log`（完整 11 视图矩阵截图留在 `.tmp/v9q-main/`，未全部归档） |
| 创作工坊 E2E | `.tmp/v9q-authoring.log`、`.tmp/v9q-authoring/` | `e2e-authoring.log` |
| 流程桥 E2E | `.tmp/v9q-bridge.log`、`.tmp/v9q-bridge/` | `e2e-bridge.log` |
| 体检 / 时光机 E2E | `.tmp/v9q-doctor.log`、`.tmp/v9q-doctor/` | `e2e-doctor.log` |
| 截图（11 张） | `.tmp/v9i-e2e/*.png`（12:44 官方运行；最终 E2E 也重拍了同内容图于 `.tmp/v9q-e2e/`，归档保留首套 12:44 文件） | `docs/screenshots/v9/` |
| R09/R10 并发探针 | `.tmp/v9q-race.log`、`.tmp/v9q-race.json` | `e2e-insights-race.log`、`race-timeline.json` |
| 服务日志 | `.tmp/server-v9m.log`（14:37–14:52，PID 40216）；`.tmp/server-v9-large.log`（14:51，PID 22556）；`.tmp/server-v9n.log`（最终实例，PID 40296） | 不入库（含临时 token）；地址均为 `127.0.0.1:56873` |

## 复现方式

```powershell
node --test test/*.test.mjs          # 197/197
node scripts/client-smoke.mjs        # PASS, 1227 + 15, rev f8541a803f10

# 启动独立的 onboard-verify profile 后，从日志的 "dsh web: " 行提取带 token 的 URL
$env:ONBOARD_E2E_URL = "http://127.0.0.1:56873/?token=..."
$env:PLAYWRIGHT_PATH = "D:/agent working/dsh-deepseek-flow/node_modules/playwright"

$env:ONBOARD_E2E_SHOTS = ".tmp/v9q-e2e"; node scripts/e2e-insights.mjs          # 112/112，播种；结束台账为播种态
$env:ONBOARD_E2E_SHOTS = ".tmp/v9q-e2e-final"; node scripts/e2e-insights.mjs    # 可选：复跑 112/112
$env:ONBOARD_E2E_SHOTS = ".tmp/v9q-main"; node scripts/e2e.mjs                  # 99/99
$env:ONBOARD_E2E_SHOTS = ".tmp/v9q-authoring"; node scripts/e2e-authoring.mjs   # 34/34
$env:ONBOARD_E2E_SHOTS = ".tmp/v9q-bridge"; node scripts/e2e-bridge.mjs         # 64/64（建议单独运行）
$env:ONBOARD_E2E_SHOTS = ".tmp/v9q-doctor"; node scripts/e2e-doctor.mjs         # 56/56（建议单独运行）

# R09/R10 并发探针：需已有播种态（上一行 e2e-insights 结束时），跑完台账为空；再跑一次 insights 恢复
$env:ONBOARD_E2E_RACE_JSON = ".tmp/v9q-race.json"; node scripts/e2e-insights-race.mjs   # 12/12
$env:ONBOARD_E2E_SHOTS = ".tmp/v9q-e2e-final"; node scripts/e2e-insights.mjs            # 112/112，恢复播种终态
```

> `e2e-insights.mjs` 只操作验证 profile 的本机洞察台账，并在真实验收会话「同频 Onboard Sync 插件验收测试」中发送一条会调用 5 次 `onboard_*` 工具的测试消息。它会重置本机洞察计数后重新播种，因此会覆盖该 profile 的 `insights.json` 并新增 reset / seed 活动记录；它不改标准内容、设置、草稿或快照历史（E2E 断言 settings / cache / drafts 不变且 `history.json` 字节一致，且 reset 不触发 GitHub 同步）。结束时台账保留播种后的观测数据。`e2e-insights-race.mjs` 要求台账已有播种数据，结束时台账为空；如要保留可复现的播种终态，须按上方顺序再跑一次 `e2e-insights.mjs`。`e2e-doctor.mjs` 会临时创建 / 导入 / 恢复 / 删除本机历史快照，结束时只保留采纳的基线。这些脚本都请只在独立验证 profile 上运行，不要用于日常 profile。`e2e-review.mjs` 是唯一真实写 GitHub 的脚本；v9 未修改其行为、未重跑真实写路径，审阅室证据沿用 v7 冻结轮。

## 证据边界

- 本次归档只包含脱敏日志（不含完整 DSH 会话存储）、聚合导出物、本机洞察台账副本与合成大型夹具；不包含仓库 token、提示词正文、检索词或模型回复。台账与导出报告包含标准 id、标准标题（报告）、工作区路径（本机实测为 `D:/agent working`）与时间戳；如需对外分享，请先确认路径信息可公开。
- 归档时间点：R01–R09 官方归档运行 2026-12-21 12:35–12:50（旧 Host 构建）；**最终冻结证据 14:36–14:52**（R10–R12 整改后）。`insights-ledger.json` / `insights-report.md` / `insights-summary.json` 来自 14:40 复跑轮；11 张截图仍是 12:44 采集的同一 client 构建画面（最终轮重拍同内容图未覆盖归档，统计一致、仅时间戳不同）。之后重新运行 E2E 会覆盖 `.tmp/` 与原 profile 的 `insights.json`，请以当次运行结果为准；本目录冻结的证据不随重跑自动变化。
- **E2E 已覆盖**：正常 reset → 空态 → 真实会话 5 次工具调用 → 对账 → 导出 / 剪贴板（含导出失败降级）→ 390 可读性与触控 → 11 视图主矩阵；R09/R10 并发探针以真实挂起旧响应验证重置后不被覆盖；大型夹具覆盖 40 条 recent、24 个工作区、历史注入但当前停用的累计口径与 disabled 态、390 双工作区布局。
- **未在浏览器 E2E 中做故障注入**：reset 两阶段磁盘写失败与回滚、并发 reset/flush 串行化、坏 `insights.json` 恢复、恶意 Markdown 载荷由 197 项单测 / Host 测试（含 `v9-reviewer` 探针）覆盖；R09 延迟响应竞态已由 `e2e-insights-race.mjs` 的 12 项浏览器并发探针覆盖；真实写 GitHub 的 `e2e-review` 未重跑；未做真机 / 真实读屏器 / 其它视口的人工视觉走查，最终复审的覆盖范围见 `reviews/v9.0.0.md` 与 `v9.0.0.md` §5。
