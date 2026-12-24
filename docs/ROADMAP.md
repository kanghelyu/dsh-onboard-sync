# 同频 Onboard Sync · 十二个大版本路线图

> 从「把规范同步到本机」到「让规范在正确的时候、以正确的方式，进入正确的上下文」。
> 每个大版本都必须有真实功能、真实 DSH 宿主验收、独立 reviewer 与可回查的证据；不做只改版本号的空迭代。

| 版本 | 主题 | 解决的核心问题 | 关键交付 |
| --- | --- | --- | --- |
| v1–v4 | 同步 · 上下文 · 可靠 · 响应式 | 把 GitHub 仓库里的团队标准稳定、克制地带进 DSH | 定时同步 + ETag、always / matching / manual 三层注入与硬预算、4 个 Agent 工具、可视化工作台（v4 为 6 视图，后续版本扩展至 13 视图）、容器查询与可访问性 |
| v5 | **创作工坊 · Authoring Studio** | 标准只能读、不能写，一线经验回流太慢 | 模板 / 校验 / 预算模拟 / 草稿 / 分支 → PR / PR 状态，不直写默认分支 |
| v6 | **流程桥 · DeepSeek Flow Bridge** | 规范只有「文字」，缺少可执行的流程；「可基于 DeepSeek Flow」尚未落地 | 将任意标准或选中的检查项编译成合法的 DeepSeek Flow 工作流：步骤预览、选择步骤、导入当前会话并激活、JSON 导出；在真实的 Flow Studio 中可见可运行 |
| v7 | **审阅室 · Review Room** | 写了 PR 还要切到 GitHub 才能看变更、判断风险、合并 | 在 DSH 内查看开放 PR、逐条标准 diff、规则级变更、四道门禁；受保护的 squash 合并 / 关闭（仅同仓 `onboard/*` 受管分支、默认 base、非 draft / 可合并性未被否定，二次确认 + Host 重校验 + 必填 `headSha`），合并后回到同步链路，刷新 / 分支清理失败如实提示；真实合并 PR #3/#5/#7、关闭 PR #4/#6/#8 |
| v8 | **体检与时光机 · Doctor & Time Machine** | 同步出问题只能看日志；误改本地覆盖或配置无法回退 | 一键诊断（连接 / 权限 / 分支 / 清单 / 缓存 / 注入 / 工具 / Flow 桥），给出可操作修复；快照历史、对比、恢复与便携导出导入 |
| v9 | **团队洞察 · Team Insights** | 不知道哪些规范真正生效、哪些没人用、哪些有冲突 | ✅ 已发布（tag `v9.0.0`，2026-12-21 15:35；v9-reviewer 最终复核 PASS — 0 P0 / 0 P1 / 0 P2 / 0 P3 未关闭）：本机观测账本（真实提示词注入 + `onboard_*` 工具调用）、六态互斥覆盖地图、14 天趋势、工作区热度、冲突 / 重复 / 缺口启发式、可导出 Markdown 与重置；数据只在本机，无新增提示词 / 工具 / 网络面 |
| v10 | **场景配方与交付 · Context Recipes & Finale** | 不同角色 / 任务需要不同标准组合，逐个开关太累；状态分散，不知道此刻能不能交付 | ✅ 已发布（tag `v10.0.0`，2026-12-21 23:45；release commit `9a839eb`；v10-reviewer 五轮终审 PASS — 未关闭 0 P0 / 0 P1 / 0 P2 / 0 P3；17/17 项 finding 全部关闭）：**场景配方**（≤12 个命名配方、标准 / 层 / 预算、三预设、独立 `recipes.json`、只作用于自动注入的 overlay 与真实预览、6 个新 RPC）+ **交付健康**（blocked / attention / ready 三态、四步引导、六项清单、本地 Markdown 报告与复制 / 下载；新增只读视图）；导航四组 13 视图、首屏重排、标签字号与触控下限整改；按用户要求完成 **R12 英文短提示词**（`prompt` ≤160 字符，仅英文短句注入）与 **R16 可注入计数**（缺 `prompt` 的标准不计可注入、不虚报 `ready` / 4/4）；终版构建 `lib/client.rev = c1ba50df1a16`：232 单测、182 配方/交付 E2E、112 洞察回归、111 主 E2E 全绿；R01–R18（含 R12 用户新需求）处置见 `docs/iterations/reviews/v10.0.0.md` 与 v10 迭代记录 |
| v11 | **更简单的导航 · 全英文 · 跟随 DSH 语言（R13）** | 13 个平铺入口让第一次打开的人不知从何下手；界面只有中文，非中文宿主无法使用 | ✅ 已发布（tag `v11.0.0`，2026-12-23）：侧栏收敛为**常用 4 项**（总览 / 规范库 / 场景配方 / 同步动态）+ **可折叠进阶工具 8 项**，当前进阶视图自动展开，设置固定底部；顶栏与首屏减负（去仓库 chip 与重复卡片，保留一句主张、两个主操作、四张统计卡与预算 / 最近动态）；新增 `src/client/i18n.js` + 2,006 条英文表，13 个导航项（含设置）与 1,957 个 `t()` 字面 key 全英文，**语言跟随 DSH 宿主 locale**（`zh*` → 中文、其它 → 英文，切换即时重渲染，无语言开关）；同步动态 / 交付 / 体检 / 团队洞察及 Markdown 导出与剪贴板都走客户端英文层，数据（规范标题 / 规则正文 / 路径）不翻译；不新增 Host 能力、不改提示词。终版构建 `lib/client.rev = 257744a46946`：**268/268** 单测、客户端 smoke PASS、真实 DSH 13 个导航项 × 中英文走查（overflow 0 / wide 0）、真实 Markdown 导出 / 剪贴板 / 下载验证；12 张 v11 截图。详见 `docs/iterations/v11.0.0.md` |
| v11.1 | **界面减负复盘 · 英文打磨（用户反馈）** | 发布后用户反馈「没有完全翻译好，感觉还是复杂了一些，可能是页面字太多了，主次不分明」，并追加「最好带两次review」 | ✅ 已发布（tag `v11.1.0`，2026-12-24）：最后加载 `src/client/styles-simplify.js`（204 行纯 CSS 覆盖层，不改 Host / RPC / 功能）把海报式首屏压成工作面板，每页名词标题 + 紧凑同步条 / 覆盖条 / 结论条 / 拨盘 / 印章；总览重排为同步条 + 四张卡 + 预算 + 最近动态；390px 下 860 / 680px 两档重排、图例完整展开；新增 `countUnit()` 并接入 12 个视图与 `host-delivery-i18n.js`，清掉 `1 items / 1 records / 1 prompt injections` 等单复数残留，`i18n-en.js` 2,007 条、计数标签改为 count-neutral（`Standards: N` 等）；中文模式原样返回，数据不翻译。终版 `lib/client.rev = 91924742cd2f`：**269/269** 单测、客户端 smoke PASS（1,367 字面 class）、真实 DSH 中英文桌面 × 13 项与英文 390px 走查（overflow 0 / wide 0）、实拍文本审计（316 行；可见 CJK 仅规范数据，单复数残留 0）；15 张终版实拍；两轮均为自审，未独立第三方复审。详见 `docs/iterations/v11.1.0.md` |

**进度（2026-12-24）**：v2–v11.1 已打 tag 发布，仓库已开源并提交市场收录。v1 有独立复审与迭代记录，未单独打 tag；v6 终审 PASS — 0 P0 / 0 P1 / 0 P2 / 0 P3；v7 最终复核 PASS — 0 P0 / 0 P1 / 0 P2 / 0 P3，release commit `30eae48`，tag `v7.0.0`；v8 最终复核 **PASS — 0 P0 / 0 P1 / 0 P2 / 0 P3**，release commit `a9d652a`，tag `v8.0.0`，2026-12-21 09:58 发布；v9 最终复核 PASS — 0 P0 / 0 P1 / 0 P2 / 0 P3 未关闭，release commit `2662559`，tag `v9.0.0`，2026-12-21 15:35 发布。v8（体检与时光机）最终构建 `lib/client.rev = 493828c46959`，单测 171/171、十视图 E2E 93/93、创作工坊 34/34、流程桥 64/64、体检与时光机 56/56，独立探针 27/27 + 故障注入 16/16。v9（团队洞察）构建 `lib/client.rev = f8541a803f10`，单测 197/197、十一视图 E2E 99/99、团队洞察 112/112、并发探针 12/12、大型账本夹具 15/15、创作工坊 34/34、流程桥 64/64、体检与时光机 56/56；v9 将许可证统一为 **MITNC-1.0（MIT + NO CLAUDE）**。**v10（场景配方与交付健康）** 首轮 `v10-reviewer` 复审为 PASS WITH FIXES（11 项，R01–R11）→ 全部整改；用户新增 R12（英文短提示词）后第二轮复审通过 R12 主行为、指出 R13/R14（P3）与 **R16（P2 缺 `prompt` 仍计可注入数）**；第三轮终审复核 **PASS（0 P0 / 0 P1 / 0 P2）**、R16 与 R14 关闭，第四、五轮复核 R13、R17、R18 文档口径后关闭；**五轮最终结论 PASS — 未关闭 0 P0 / 0 P1 / 0 P2 / 0 P3，17/17 项 finding 全部关闭**。终版构建 **`lib/client.rev = c1ba50df1a16`**：单测 **232/232**、配方/交付浏览器 E2E **182/182**、洞察回归 **112/112**、十三视图主 E2E **111/111**、smoke PASS（1413 字面 + 16 动态前缀）、布局探针四组无 `<11px` 可见文本。**已发布：release commit `9a839eb`、annotated tag `v10.0.0`，2026-12-21 23:45 推送 main 与 tag。2026-12-22 仓库公开（`kanghelyu/dsh-onboard-sync`，MITNC-1.0），创建 GitHub Release 并上传公开重打包 `release/dsh-onboard-sync-10.0.0.tgz`（501,623 B / sha256 `783f873f27e9b9482cf9135c703b774dcb9756cb0273d9f4f2c0efd0a5088d57`）与 `SHA256SUMS.txt`；冻结构建 `c1ba50df1a16` 与验收未变。已向 `awesome-dsh-plugin` 提交条目 PR [#25356](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/25356)（`workflow`，已合入，见 [MARKETPLACE.md](MARKETPLACE.md)）。** **v11（更简单导航 · 全英文 · 跟随 DSH 语言）**：构建 `lib/client.rev = 257744a46946`，**268/268** 单测、客户端 smoke PASS、真实 DSH 13 导航项 × 中英文走查与真实导出验讫；详见 [docs/iterations/v11.0.0.md](iterations/v11.0.0.md)。 **v11.1（界面减负复盘 · 英文打磨）**：构建 `lib/client.rev = 91924742cd2f`，**269/269** 单测、客户端 smoke PASS、真实 DSH 13 个导航项 × 中英文桌面 + 英文 390px 走查、实拍文本审计与终版 15 张截图验讫；两轮均为自审。详见 [docs/iterations/v11.1.0.md](iterations/v11.1.0.md)。 路线图描述的是目标能力，实际交付与已知边界以各版本迭代记录和 `ACCEPTANCE.md` 为准。

## 约束

- **克制优先**：常驻层依然只放一句可执行规则；任何新能力都不能偷偷把长文塞进 system prompt。
- **同一份真相**：UI、工具、system prompt、Flow 桥、审阅室读取同一份 Host 状态；任何写入都走可审计的路径。
- **权限最小化**：只读令牌可完成同步和上下文注入；审阅 / 创作才需要写权限，且必须由用户显式点击并二次确认。
- **诚实边界**：每个版本在 `docs/ACCEPTANCE.md` 与 `docs/iterations/vX.0.0.md` 写明已验证与未验证范围；reviewer 报告只由独立 reviewer 撰写或确认。

## 版本验收最低门槛

1. `node --test test/*.test.mjs` 全绿，新增功能有纯函数与 Host 集成测试。
2. 构建、客户端 smoke 与实际 DSH `onboard-verify` profile 的浏览器 E2E 全绿；保留关键截图。
3. 至少一名独立 reviewer 在不改产品代码的前提下复核，结论与发现写入 `docs/iterations/reviews/vX.0.0.md`；阻塞问题修复后复核。
4. README / CHANGELOG / ARCHITECTURE / SECURITY / ACCEPTANCE / 截图索引与代码一致。
5. 真实 GitHub 只读或写路径按版本需要验证；版本提交、打 tag、推送到远端仓库（2026-12-22 起为公开仓库），并维护插件市场条目。
