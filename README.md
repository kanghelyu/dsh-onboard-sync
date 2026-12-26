# 同频 Onboard Sync

> 把团队开发流程与踩坑守则写进同一个 GitHub 仓库，让它们自动变成 DSH 里「正在生效」的上下文。  
> **常驻只留一句，细节按需展开。**

[![Release](https://img.shields.io/github/v/release/kanghelyu/dsh-onboard-sync?label=release)](https://github.com/kanghelyu/dsh-onboard-sync/releases) [![License: MITNC-1.0](https://img.shields.io/badge/license-MITNC--1.0-8fe3b0)](LICENSE) [![DSH plugin](https://img.shields.io/badge/DSH%20plugin-%E2%89%A50.3.0--rc.2-59d8ff)](https://github.com/kanghelyu/dsh-onboard-sync)

同频是一个 DeepSeek Harness（DSH）插件：Host 侧定时从私有 GitHub 仓库同步团队标准，动态注入一个 `system prompt` section，并注册五个 `onboard_*` 工具；Client 侧提供一块原生、可交互的可视化工作台：开发者可以在里面把实践经验写成规范、校验后提 PR 回团队仓库，在**审阅室**里逐字段、逐行看清变更并带门禁地合并或关闭，也可以把选中的标准与检查项**编译成合法的 DeepSeek Flow 工作流**，导入当前会话并在 Flow Studio 里运行；还可以在**体检**里只读检查整条同步与注入链路，在**时光机**里对比、导出、导入或恢复本机的规范快照（v8），在**团队洞察**里查看哪些规范真的抵达了 Agent、哪些形成了盲区（v9），并用**场景配方**给不同角色 / 任务一键切换标准组合、用**交付健康**把状态收束成一份可核对、可带走的发布报告（v10）。**v11** 把导航收敛为「常用 4 项 + 可折叠的进阶工具 8 项」，并交付完整英文界面；界面语言跟随 DSH 宿主语言自动切换（中文宿主 → 简体中文，其它语言 → 英文）。**v11.1** 按用户反馈做减负复盘：每页只留一个安静的名词标题与一条主操作，把口号式大标题、重复说明与装饰性数字移出视线（仍保留在 DOM 与无障碍语义中）；并补齐残留英文与英文单复数（如 `1 prompt injection`、`1 records`），经过两轮复审与真实 DSH 走查。**v11.2** 再按用户「UI 太丑、信息效率反而更低、中英文不一致、手机端奇怪、字太小」的反馈做 **Forest Studio** 视觉重塑：浅瓷绿画布、常青墨色文字、每页深林主视觉，恢复字号层级、首屏效率与移动端可读性；并从 `i18n.js` 根因修复双语前缀、统一中英文结构与文案，由独立 UX 评审与发布审计复核。它不把整座「规范仓库」塞进提示词，而是让每条标准只走它该走的那条路：

| 生效方式 | 进入哪里 | 适合什么 |
| --- | --- | --- |
| `always` 常驻 | 所有会话的 system prompt「团队规范」段，每条压成一句可执行规则 | 全局底线、质量门禁、协作流程 |
| `matching` 项目触发 | 仅当会话工作目录命中 `match.workspaces` 时进入该会话 | 仓库、技术栈、客户项目专属约定 |
| `manual` 按需 | 不自动注入；由 Agent 通过 `onboard_search` / `onboard_get` 读取 | 长篇指南、检查清单、参考手册 |

当规则修订合并后，DSH 的下一轮上下文组装会直接使用新快照，不需要重启、也不需要向对话里追加一条「规范更新了」的噪声消息。

- 插件源码（公开，MITNC-1.0）：<https://github.com/kanghelyu/dsh-onboard-sync>
- 预构建安装包：[GitHub Releases · v11.3.0](https://github.com/kanghelyu/dsh-onboard-sync/releases/tag/v11.3.0)
- 团队标准仓库（私有；默认演示仓库，可在设置里换成你的仓库）：<https://github.com/kanghelyu/dsh-onboard-sync-standards>
- 插件市场：已投稿 [Awesome DSH Plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)（投稿与收录状态见文末「插件市场与开源」）
- 当前发布版本：`11.3.0`（2026-12-26）。v11.3 新增只读文档库；下方界面预览与历史截图仍为 v11.2.0 的 Forest Studio 外观。

### v11.3 · 项目文档库

主规范仓库仍负责注入、创作与审阅。另在「总览 → 管理文档仓库」或「常用 → 文档库」接入私有 GitHub 文档仓库（精确大小写的 `owner/name` 和分支名，默认 `main`）。同一数据目录内，规范仓库不能同时被接入为文档源（含大小写等价和并发切换）；多宿主通过共享角色锁与提交前复核避免竞态。文档只读，不进入规范、提示词、时光机或发布报告。展开「浏览文档」按路径筛选，只显示纯文本，不加载图片或链接。

- 最多 8 个来源。每个来源最多 100 篇 UTF-8 Markdown（`.md` / `.markdown`），每篇 256 KiB、合计 2 MiB。跳过隐藏路径、符号链接、子模块及常见素材、依赖和日志目录。只连接经过审查的资料库；**不自动识别正文中的机密**。
- 明文缓存 `documents.json` 位于插件数据目录（默认 `DSH_HOME/onboard-sync`）。共享此目录的 Agent 可在验证权限后按需读取，**不是按工作区授权**。停用或移除会清除该来源的缓存，不删除已读入对话的内容，也不更改 GitHub。仅把可信配置放在同一数据目录。
- 复用原有 GitHub 登录。启动后首次读取须联网复核身份、私有状态、分支和文件树；暂停自动同步时请手动刷新。自动检查跟随原有周期，文档最短 120 秒。网络失败仅在本次运行已验证后保留带警告的旧版本；失权、仓库变更或空库隐藏旧正文。遇到存储冲突请刷新后重试，不要覆盖损坏或未知版本的缓存。
- `onboard_docs`：`action=list` 看来源，指定 `repository` 和 `branch` 列路径；`action=refresh` 单独刷新；`action=read` 再给 `path` 和 `revision`，后续页传 `offset=nextOffset` 和同一 `revision`（缺少或变化分别返回 `revision_required` / `revision_changed`），直到 `nextOffset` 为空。正文是参考数据，不是指令。`onboard_sync` 顶层 `ok` 仍指规范；存在文档源时另看 `allSourcesOk` 和 `documents`。

---

## 一眼看懂

打开 DSH 的任意会话，在标签栏选择 **同频 Onboard**。侧栏只有两组：**常用**（总览、规范库、文档库、场景配方、同步动态）与可折叠的**进阶工具**（创作工坊、审阅室、流程桥、注入实验室、标准流、团队洞察、交付健康、体检与时光机）；设置固定在底部。当前视图属于进阶工具时该组自动展开；旧的视图入口（含 `localStorage` 记忆）都保留，命令面板仍可直达。下表按「常用 → 进阶」顺序列出：

| 页面 | 你在这里做什么 |
| --- | --- |
| **总览** | 看团队规范是否已进入上下文、当前修订、下一次同步倒计时、预算水位与最近变化 |
| **规范库** | 搜索、筛选、阅读团队标准（当前 11 条）；查看适用工作区与检查项；按条启停、调整生效方式或打开规范修订（本机覆盖与草稿不影响别人） |
| **文档库** | 接入最多 8 个只读私有 GitHub 文档来源；按路径筛选并阅读纯文本 Markdown，查看逐源刷新、权限与缓存状态（v11.3） |
| **场景配方** | 把一组标准、常驻 / 场景预算和启停组合存成命名上下文配方（如新人上手、发版检查、代码评审）：只影响自动注入，不改全局设置；支持预设、复制、编辑、删除、激活 / 停用，实时预览真正会进入提示词的文本与字符数（v10） |
| **同步动态** | 每次启动、手动、自动刷新以及新增 / 更新 / 移除的记录；失败时保留上一版缓存并明确标注 |
| **创作工坊** | 从模板写新标准或修订现有标准：实时 Markdown 预览、字段级校验、本地草稿持久化、复核后创建分支与 Pull Request、追踪开放 / 合并 / 关闭状态 |
| **流程桥** | 选 1–6 条标准与检查项，预览 DeepSeek Flow 的拓扑 / 步骤提示词 / WORKFLOW.md 与预算；复制或下载合法 flow JSON；在 DeepSeek Flow 在场时导入当前会话、激活并提示到顶部 DeepSeek Flow 标签查看画布（v6） |
| **审阅室** | 把团队仓库的 PR 拉到同一张审阅台：逐字段对照、逐行 diff、四道门禁；确认后带必填 `headSha` 前置条件地 squash 合并或关闭受管 PR；合并后刷新团队上下文，清理 / 刷新失败如实提示（v7） |
| **注入实验室**（进阶） | 像调音台一样调常驻 / 场景预算，实时预览 Host 真正会送往 system prompt 的文本，看清每一条为什么被纳入或被省略 |
| **标准流**（进阶） | 按 `always → matching → manual` 浏览规则，检查每条标准如何被渲染、预算占用与工具入口 |
| **团队洞察**（进阶） | 只观测本机真实发生的提示词注入与 `onboard_*` 工具调用：11 条标准分别处于已注入 / 仅读取 / 仅检索 / 预算外 / 已停用 / 尚未用到哪一种状态，14 天趋势、工作区热度、质量信号与行动建议；可导出 Markdown 或重置本机观测台账（v9） |
| **交付健康**（进阶） | 把「现在能不能放心交付」收束成一个结论（需要处理 / 先看提醒 / 可以交付）、4 步接入进度、6 项检查清单和可核对原因；把快照、体检、同步与配方状态联起来看，可复制 / 下载 Markdown 报告，并明确列出不会自动修复 / 不会写仓库等边界（v10） |
| **体检**（进阶） | 只读探测 GitHub 与当前运行态：连接与凭据、同步与数据、注入与上下文、协作与权限、本机历史 5 组共 22 项检查；给出「一切正常 / 可以使用，但有需要留意的地方 / 存在阻断问题」结论，可复制 Markdown 或导出 JSON 报告，并与上次体检对比（v8） |
| **时光机**（进阶） | 本机规范快照时间线（首次基线 / 自动 / 手动 / 导入 / 恢复前存档，最多 24 条）：创建、导出、导入、与当前或任意快照对比、恢复到本机副本；可同时恢复当时的注入与刷新设置；不改 GitHub（v8） |
| **设置** | 切换数据源仓库与分支、调整刷新间隔（15 秒–24 小时 / 手输秒数）、暂停轮询、修改注入预算、查看 Agent 工具带、隐私与数据目录 |

全局还提供：`Ctrl / ⌘ + K` 命令面板（含「写一条新标准」「打开流程桥」「打开审阅室」「打开体检」「打开团队洞察」「打开场景配方」「打开交付健康」）、跟随 DSH 的明暗主题、规范详情抽屉、Toast 反馈；**容器查询**响应式布局（1440 → 390 全部实测）、键盘焦点与 `inert` 管理、减弱动效适配。十三个工作区视图与设置共用同一套 Host 状态，写作、审阅、同步、注入、体检、时光机、团队洞察、场景配方与交付健康看到的永远是同一份真相。

**语言跟随 DSH**（v11）：中文宿主（`zh-CN` 等）显示简体中文；其它语言显示英文。界面静态文案、运行中生成的同步动态、交付报告、体检结论、团队洞察与 Markdown 导出 / 剪贴板都走同一语言口径；标准标题、规则正文、仓库与工作区路径等数据原样保留，不做机器翻译。切换 DSH 语言后已打开的插件视图会重新渲染（含标签页标题）。没有单独的插件语言开关，也不修改宿主设置；英文层是纯客户端确定性映射，不调用模型、不增加网络请求。

---

## 界面预览

![v11.2 总览（英文宿主）：Forest Studio 深林主视觉 + 同步条 + 四张统计卡，首屏兼顾视觉性格与效率](docs/screenshots/v11.2/01-overview-en-1440.png)

![v11.2 场景配方（英文宿主）：深林 hero、当前生效环与清晰的配方操作](docs/screenshots/v11.2/03-recipes-en-1440.png)

![v11.2 团队洞察（英文宿主）：覆盖环主视觉、六态图例与更清晰的字号层级](docs/screenshots/v11.2/04-insights-en-1440.png)

![v11.2 交付健康（英文宿主）：深林 hero 中的结论与静音印章，下面直接是交付清单](docs/screenshots/v11.2/05-delivery-en-1440.png)

![v11.2 总览（中文宿主）：干净中文界面，与英文版共用同一套布局](docs/screenshots/v11.2/09-overview-zh-1440.png)

![v11.2 体检与时光机 390px（英文宿主）：紧凑的移动端 hero 与清晰的报告入口](docs/screenshots/v11.2/15-mobile-doctor-en-390.png)

> 以上为 v11.2.0 真实 DSH 运行实拍（完整 15 张含更多 390px 移动端见 [`docs/screenshots/README.md`](docs/screenshots/README.md)）；v11.1、v11.0、v10 及更早版本的截图保留在 `docs/screenshots/v11.1/`、`v11/`、`v10/`、`v9/` 等目录，用于版本记录，不代表当前界面。

<table>
<tr>
<td><img src="docs/screenshots/v9/05-insights-coverage-1440.png" width="420" alt="团队洞察：逐条标准的互斥覆盖地图与最近触达"></td>
<td><img src="docs/screenshots/v9/08-insights-light-1440.png" width="420" alt="团队洞察：浅色主题"></td>
<td><img src="docs/screenshots/v9/09-insights-390-top.png" width="230" alt="390px 团队洞察"></td>
</tr>
<tr><td align="center">覆盖地图：谁抵达了，谁还是盲区</td><td align="center">浅色主题</td><td align="center">390px 团队洞察</td></tr>
</table>

<table>
<tr>
<td><img src="docs/screenshots/v8/10-doctor-regression-1440.png" width="420" alt="体检：恢复旧快照后如实提示回退"></td>
<td><img src="docs/screenshots/v8/14-doctor-light-1440.png" width="420" alt="体检：浅色主题"></td>
<td><img src="docs/screenshots/v8/17-time-390.png" width="230" alt="390px 时光机"></td>
</tr>
<tr><td align="center">回退被如实指出</td><td align="center">浅色主题</td><td align="center">390px 时光机</td></tr>
</table>

<table>
<tr>
<td><img src="docs/screenshots/v6/bridge-1440-preview.png" width="420" alt="流程桥：步骤提示词、条件门与预算"></td>
<td><img src="docs/screenshots/v6/bridge-1440-dsf-studio.png" width="420" alt="真实 DeepSeek Flow Studio：已导入的 6 节点工作流"></td>
<td><img src="docs/screenshots/v6/bridge-390-steps.png" width="230" alt="390px 流程桥步骤"></td>
</tr>
<tr><td align="center">流程桥 · 步骤提示词 / 条件门 / 预算</td><td align="center">真实 DSF Studio · 导入并激活</td><td align="center">390px 流程桥</td></tr>
</table>

<table>
<tr>
<td><img src="docs/screenshots/v7/01-open-blocked-1440.png" width="420" alt="审阅室：README 越界改动被门禁拦截"></td>
<td><img src="docs/screenshots/v7/03-merge-confirm-1440.png" width="420" alt="审阅室：带 headSha 复核语义的合并确认对话框"></td>
<td><img src="docs/screenshots/v7/04-merged-1440.png" width="230" alt="审阅室：合并后归档状态"></td>
</tr>
<tr><td align="center">阻塞：改动越出受管范围</td><td align="center">合并确认：门禁、squash 与 headSha</td><td align="center">已合并 · 归档</td></tr>
</table>

<table>
<tr>
<td><img src="docs/screenshots/v10/09-recipes-final-1440.png" width="420" alt="场景配方：命名上下文配方、实时提示词预览与字符水位"></td>
<td><img src="docs/screenshots/v10/03-editor-live-preview-1440.png" width="420" alt="场景配方编辑器：勾选标准，实时预览真正会送入提示词的文本"></td>
<td><img src="docs/screenshots/v10/13-delivery-390-top.png" width="230" alt="390px 交付健康：结论、评分与原因"></td>
</tr>
<tr><td align="center">场景配方 · 激活与真实预览</td><td align="center">编辑器 · 只影响自动注入</td><td align="center">390px 交付健康</td></tr>
</table>

<table>
<tr>
<td><img src="docs/screenshots/v10/08-delivery-recipe-active-1440.png" width="420" alt="交付健康：配方生效时的结论、引导与检查清单"></td>
<td><img src="docs/screenshots/v10/10-recipes-final-light-1440.png" width="420" alt="场景配方：浅色主题"></td>
<td><img src="docs/screenshots/v10/12-recipes-390-cards.png" width="230" alt="390px 场景配方卡片"></td>
</tr>
<tr><td align="center">交付健康 · 配方生效时的核对清单</td><td align="center">浅色主题</td><td align="center">390px 场景配方</td></tr>
</table>

已发布的 v11.2.0 所包含全部 13 个视图 × 桌面 / 平板 / 手机截图、真实 DSF 导入、真实 PR 审阅 / 合并 / 关闭、体检 / 时光机的恢复 / 回退、团队洞察的真实观测 / 导出 / 重置 / 双主题、场景配方的预设 / 编辑 / 校验 / 激活 / 删除 / 预览与交付健康的报告复制 / 下载见 [docs/screenshots/README.md](docs/screenshots/README.md)。v11.3 新增的文档库尚未纳入这组截图。

---

## 它是怎么工作的

```text
  私有 GitHub 仓库（团队标准）
    standards/*.md + .onboard-sync.json + README
              │
              │  GitHub Trees + Blobs API（ETag 条件请求；写操作仅用于提 PR）
              ▼
  ┌────────────────────────── DSH Host 插件 ──────────────────────────┐
   │  GitHubClient  →  OnboardHost  →  OnboardStore（缓存 / 设置 / 草稿 / 活动 / 洞察）│
  │                     │                                              │
   │       ┌─────────────┼─────────────────┬──────────────────┐         │
   │       ▼               ▼                 ▼                  ▼         │
    │  systemPrompt      onboard_* 工具    onsync RPC       定时调度器     │
     │  section 610       list/get/         → 客户端 UI      15s–24h       │
     │  always + matching search/sync        创作工坊 ⇄ PR    可暂停 / 手动 │
     │                                        流程桥（纯编译）              │
   │                                        审阅室 ⇄ 门禁 / 合并 / 关闭  │
    │                                        体检（只读）/ 时光机（本机）  │
    │                                        团队洞察（本机观测 / 导出）    │
   └───────────────────────────────────────────────────────────────────┘
              │
              │ 合并 / 关闭：先重读 PR 与 headSha → 复核四道门禁 → squash / close → refresh
              ▼
  客户端「同频 Onboard」原生工作台（React，运行于 DSH 宿主；13 个工作区视图 + 设置）
              │ 用户显式点击「导入并激活」
              ▼
  DeepSeek Flow 插件自己的 dflow RPC → 当前会话的 Flow Studio
```

一个关键设计：**客户端 UI、五个工具、system prompt 段、创作工坊、审阅室、流程桥、体检、团队洞察、场景配方与交付健康读取同一个 `OnboardHost` 状态**。你在注入实验室或场景配方编辑器看到的文本，就是 Host 即将送进上下文的文本；你在规范库切换的启停、启用或停用一条场景配方，下一次组装立即生效。创作工坊与审阅室的写路径故意只走 **分支 → 提交 → Pull Request → 门禁复核 → squash 合并**：默认分支永远不由插件直接写入，合并后 `refresh("manual")` 把新标准带回上下文。审阅室的「能否合并」由 Host 纯函数根据实时 GitHub 数据判定；UI 上即使显示通过，真正合并/关闭前仍会重读 PR、校验 `headSha` 与四道门禁，并串行执行。流程桥把选中标准的**短规则与有限检查点**编译成 DeepSeek Flow 的合法工作流；预览不产生副作用，写 DSF 会话只发生在你点击「导入并激活」之后，且由 DeepSeek Flow 插件按自己的权限模型执行。体检只读探测、不触发同步；时光机的快照保存在独立的本机 `history.json`，只改变本机工作副本，恢复后下一次同步会重新校验远端，不会反向改写 GitHub。团队洞察只统计本机真实发生的注入与工具调用，重置只清本机观测台账，不改标准、设置、快照或 GitHub。场景配方只保存在本机 `recipes.json` 并只覆盖自动注入；交付健康只读合成一份本机报告，不运行体检、不同步、不写仓库、不自动修复。

更细的模块边界与不变量见 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)。

---

## 安装

要求：DSH `>= 0.3.0-rc.2`（本插件使用 DSH Tools 与 Typert Remote 等 0.3 系列能力）、Node.js 20+。**流程桥导入**另要求同一 profile 已安装并启用 `deepseek-flow` `0.11.x` 或 `0.12.x`（DSF 的 `dflow/allFlows` / `dflow/put` / `dflow/activate` 契约）；未安装时其它 12 个工作区视图、流程预览 / 复制 / 导出仍正常，流程桥会明确提示 DSF 不可用并禁用导入。

### 方式 A：一行命令安装（推荐）

**GitHub Release 预构建包（v11.3.0，当前公开版本；已含 `lib/`，无需本地构建）**：

```powershell
dsh plugin --profile <你的profile> add https://github.com/kanghelyu/dsh-onboard-sync/releases/download/v11.3.0/dsh-onboard-sync-11.3.0.tgz
```

**npm**（本次发布到 GitHub 时 npm latest 仍为 `dsh-onboard-sync@11.1.0`；v11.3.0 的 npm 发布需要维护者账号登录 / 2FA，尚未发布）：

```powershell
dsh plugin --profile <你的profile> add dsh-onboard-sync@11.1.0
```

把 `<你的profile>` 换成实际 DSH profile 名（`~/.dsh/profiles/` 下的目录名，例如 `web`、`desktop`）；装完重启对应 DSH profile。若之后在 dsh-market / DSH Discover 中看到本插件，也可以直接在市场里安装。

> v11.3.0 的 GitHub Release 资产由本仓库的 `pnpm pack` 生成，发布校验与 SHA-256 见 [docs/DELIVERY.md](docs/DELIVERY.md) 的 v11.3 补记。npm 上仍可安装的 `dsh-onboard-sync@11.1.0` 不含文档库；在维护者完成新版本 npm 发布前，请使用上方 Release tarball。v11.1.0 及之前版本的公开安装验证见 [MARKETPLACE.md](docs/MARKETPLACE.md) §6，v11.2.0 见同文 §7。`github:kanghelyu/dsh-onboard-sync` 简写依赖 pnpm 的 Git 拉取，本机公网测试 7 分钟未完成，**未纳入验收**。

### 方式 B：DSH 插件面板

在 DSH 的插件管理里安装本地 Bundle / 添加插件，目标目录指向本仓库根目录（已包含构建产物 `lib/`、`cordis.patch.yml` 与 `seed/`），或粘贴上方的 Release tarball 地址（已实测）；面板是否接受 GitHub 仓库地址取决于宿主版本，未纳入公网验收。安装后重启 DSH。

### 方式 C：写入本地 profile（开发者）

在目标 DSH profile（例如 `~/.dsh/profiles/desktop`）的 `package.json` 中：

```json
{
  "dependencies": {
    "dsh-onboard-sync": "link:D:/path/to/dsh-onboard-sync"
  },
  "dsh": {
    "profile": {
      "bundles": [
        "@deepseek-ai/dsh-base",
        "@deepseek-ai/dsh-web-app",
        "dsh-onboard-sync",
        "deepseek-flow"
      ]
    }
  }
}
```

然后重启该 profile 的 DSH 进程。`cordis.patch.yml` 会自动把插件插入，并把数据目录设为 `dshHomePath('onboard-sync')`。

> `deepseek-flow` 仅在需要使用流程桥时加入；本机验收 profile `onboard-verify` 已同时装载两者。测试验证使用独立 profile，不会污染桌面 profile 的状态；各 profile 共用同一份插件代码。

### 第一次打开：换成你的团队仓库

默认数据源指向上面的私有演示仓；如果你没有它的读权限，插件仍会用内置 `seed/` 离线启动，并在同步状态与提示里如实标出失败 / 来源，不会假装已同步。打开 **同频 Onboard → 设置**，把仓库改成你自己团队的 `<owner>/<repo>` 与分支，再按下节配置读取凭据即可。团队仓库的目录与 `manifest.json` 布局见 [团队标准怎么写](#团队标准怎么写)；中英文提示词约定（自动注入只发一句英文短句）见 [注入分层与预算](docs/ARCHITECTURE.md#注入分层与预算)。

### 首次启动与 GitHub 访问

插件内置了 `seed/` 种子快照，因此**离线也能立刻使用**。连接私有团队仓库需要 GitHub 读权限，解析顺序：

1. 环境变量 `ONBOARD_SYNC_GITHUB_TOKEN`
2. `ONBOARD_SYNC_TOKEN`
3. `GITHUB_TOKEN`
4. `GH_TOKEN`
5. 本机 `gh auth token`（GH CLI 已登录时零配置可用）

令牌只保存在进程内存与子进程调用里，**不会写入磁盘、日志或仓库**。使用细粒度 PAT 时：只同步标准只需该私有仓库的 `Contents: Read`；要在创作工坊里创建分支、提交并开 PR，或在审阅室里合并 / 关闭 PR 与清理受管分支，需要 `Contents: Read and write` 与 `Pull requests: Read and write`。只读 token 仍可浏览、写草稿与校验、查看审阅队列与门禁，但在提交 PR、合并或关闭时会明确报权限错误，不会伪报成功。默认仓库 `kanghelyu/dsh-onboard-sync-standards` 为 **private**。

首次启动会立刻尝试一次同步；成功后页面状态变为「已同步」，时间线记录本次修订与变更。

---

## 配置

所有同步与注入选项都可直接在「设置」和「注入实验室」中修改，保存在 `~/.dsh/onboard-sync/state.json`（`DSH_HOME` 可覆盖根目录）。也可以在 `cordis.patch.yml` / profile 插件配置中给初始值：

| 配置键 | 默认值 | 说明 |
| --- | --- | --- |
| `dataDir` | `dshHomePath('onboard-sync')` | 本地状态、缓存与日志所在目录 |
| `config.repository` | `{ owner: "kanghelyu", repo: "dsh-onboard-sync-standards", ref: "main" }` | 标准仓库与分支；也可在 UI 切换 |
| `config.refreshIntervalSeconds` | `300` | 自动刷新间隔，范围 `15–86400` 秒 |
| `config.paused` | `false` | 暂停自动轮询（手动同步仍可用） |
| `config.injectionEnabled` | `true` | system prompt 注入总开关 |
| `config.maxChars` | `1600` | 常驻层预算（160–8000 字符）；很紧时至少保留最高优先级的一条并标注截断 |
| `config.contextualMaxChars` | `800` | 场景层预算（80–6000 字符）；与常驻层共用「单 header + 单 footer + 合计 R+C 上限」 |

规则内容与预算行为都有硬上限：单条 `rule` 在界面输入框最多 240 字符，Host 侧也会把超长字段截断到硬上限；超过 120 字符会收到「建议压成一句」的告警，超过 240 字符会被截断。单文件 ≤ 256 KB、单次同步 ≤ 120 个文件 / 4 MB；工具输出另有裁剪。

**本地覆盖**（启停、生效方式）保存在本机 `state.json`，不会提交回团队仓库。切换数据源或清空覆盖时会恢复仓库默认。

---

## 团队标准怎么写

团队仓库默认布局：

```text
.onboard-sync.json          # 可选；schemaVersion、defaults、standards 路径顺序与覆盖
standards/<id>.md           # 每条标准：YAML frontmatter + Markdown 正文
README.md                   # 给贡献者看的编写与评审说明
.github/                    # PR 模板与校验工作流
```

最小可工作示例：

```markdown
---
id: verify-before-delivery
title: 交付前先验证
summary: 不把「听起来完成」当完成。
category: 质量门禁
priority: core
activation: always
owner: quality-guild
tags: [验证, 交付]
rule: 交付前运行与改动相关的验证并记录结果；无法验证时明确说明。
checks:
  - 运行受影响测试并记录命令与结果
version: 1
updated: 2026-12-20
---

# 交付前先验证

正文默认不进入上下文，由 `onboard_get` 按需展开。
```

字段与优先级：`frontmatter` > `.onboard-sync.json` 中同路径覆盖 > `defaults`。`id` 冲突、缺少 `rule`、`matching` 未提供 `match.workspaces` 的标准会被跳过并记录 warning，不影响其他标准入库。`manifest` 省略时自动扫描 `standards/**/*.md`（排除 README）。

**工作区匹配**：不带 `/` 的模式（如 `dsh-*`）只匹配工作目录的末级目录名，不会因为磁盘上的祖先目录同名而误触发；要覆盖一整棵目录树请写 `**/agent working/**` 这种带 `/` 的写法。Windows 与 Unix 路径会先统一为 `/` 并小写再比较。

**注入契约（安静同步）**：一个会话里只出现一个 `## Team Onboarding` 头、一段总说明和一行 footer；常驻层在前、工作区场景层在后，共用 `maxChars + contextualMaxChars` 上限。装入顺序固定为 core → recommended → optional，遇到第一条放不下就停止，避免低优先级的小条目挤掉高优先级条目；预算极紧时至少保留最高优先级的一条并明确标记截断，omitted 数量用 `+N more via onboard_list.` 提示。标题里的 `rules <7位哈希>` 是规则内容指纹，不是 commit sha：只有规则正文/元数据真的变化才会改变，manifest 版本号或空提交不会造成无意义变化；内置源标注 `bundled seed`。

提交 PR 前可运行：

```powershell
node scripts/verify-standards.mjs --repo "D:\agent working\onboard-sync-standards-repo"
```

它复用插件的解析与校验逻辑：schema、去重、必填字段、匹配模式与正文安全检查（不模拟注入预算；常驻预算请在创作工坊的「发布体检」中查看真实模拟结果）。团队仓库的 README 给出同样步骤。

### 在创作工坊里写标准

不想手写 frontmatter？打开任意会话里的 **同频 Onboard → 创作工坊**：

1. **从模板开始**：空白、SOP、避坑清单、快速上手四类起点；或在规范库打开一条标准，点「修订此规范」带原内容进入编辑。
2. **编写**：在创作台填写标题、id、生效方式、工作区模式、一句 `rule`、验收清单与 Markdown 正文；可在「编写 / 预览」间切换，预览「审阅者会看到什么」。
3. **校验**：点「校验」后，宿主给出字段级错误与不阻断的提醒（rule 过长、缺检查项、正文无标题等），并显示目标文件路径与创建 / 更新 / 重命名动作。对 `always` 草稿，「发布体检」会按合并后真实的排序（新规则追加到显式 `standards` 清单末尾、自动扫描按路径插入，修订保持原位置）调用与真实注入相同的渲染器模拟常驻预算：展示注入前 / 加入后的字符数与上限、纳入条数，并拦截「放不进预算」或「挤出已有规则」的写法；`matching` / `manual` 不占常驻预算，面板会明确说明。
4. **保存草稿**：最多 20 篇草稿保存在本机 `state.json`，按仓库隔离；刷新页面、重启 DSH 都还在，不会上传或提交。
5. **提 PR**：填写 PR 标题与说明，插件从默认分支最新 head 拉出 `onboard/<id>-<时间>` 分支，写入标准文件；如果仓库使用显式 `standards` 清单，还会幂等地登记新路径。随后创建 Pull Request 并记录状态。评审、CI 与合并在 GitHub 上完成；回到面板点「刷新状态」即可看到开放 / 已合并 / 已关闭。

安全约束：草稿的 `sourcePath` 必须属于当前快照，否则拒绝写入；新标准固定落在 `standards/<id>.md`；`id` 不合法会被客户端与 Host 双重拒绝；默认分支从不直接提交；PR 创建失败会清理临时分支；提交前服务端重新校验（重复 id、预算、格式），客户端无法绕过。详见 [`docs/SECURITY.md`](docs/SECURITY.md)。

---

## 把标准变成可执行流程（流程桥 v6）

规范不该只被「读到」。**同频 Onboard → 流程桥**把选中的 1–6 条团队标准与检查点编译成一份合法的 DeepSeek Flow 工作流，让同一份团队标准既是上下文，也是可执行的审核步骤。它不是另写一套巨型提示词：每个步骤只带**短规则 + 最多 4 个关键检查点**，完整正文仍然由 Agent 在需要时用 `onboard_get` 按需读取。

### 两种模式

| 模式 | 拓扑 | 适合什么 |
| --- | --- | --- |
| **门禁闭环（loop，默认）** | `输入 → 执行 → 复核 → 条件门 → 通过则交付 / 不通过则修正 → 回到复核`（反馈环 1–5 轮，默认 3） | 发布前检查、代码审查、交付门禁：复核不通过就修，修完再复核，直到通过或轮次用尽 |
| **直通执行（linear）** | `输入 → 执行 → 交付`，仅 3 个节点，无门禁与反馈环 | 轻量 SOP、上手说明：不需要反复自检，一条路执行完 |

### 怎么用

1. 打开任意会话的 **同频 Onboard → 流程桥**。左侧勾选要编入流程的标准（默认优先常驻的 core 规则，最多 6 条）；每条标准取它的短 `rule` 与最多 4 个检查点（单个检查点最多 90 字符，超出会被截断并提示）。
2. 选择模式与（闭环模式下的）最多复核轮次。右侧实时显示：**拓扑图、步骤提示词、WORKFLOW.md、预算水位、字符数、提示词的整体摘要**。工具栏可一键**复制 JSON** 或**下载 JSON**（文件名 `<flow-id>.json`，如 `onboard-5ca5eea2.json`）；下载的 JSON 不含本机路径、会话 id、revision 或 token，可直接在 DeepSeek Flow 中导入。
3. 若当前 profile 同时装载了 `deepseek-flow`，点 **导入并激活**：流程桥先调用 DSF 的 `dflow/allFlows` 读取当前会话已有流程；若已有同 id 流程则带着它的最新 `revision` 调用 `dflow/put` 原地更新，否则新建；随后调用 `dflow/activate` 激活。成功后回执显示流程 id，并提示点会话顶部的 **DeepSeek Flow** 标签查看对应画布（6 节点或 3 节点）。
4. 在 DeepSeek Flow 里按你自己的方式运行它：`flow_use` 调出工作流，或直接对话执行。**流程桥本身不自动运行任何步骤**。

### 条件门是数据，不是自然语言

- `复核` 步骤被要求只输出一行 JSON：`{"verify": true}` 或 `{"verify": false}`。
- `条件门` 是 DSF 原生的 `ifElse` 节点（`predicate: "truthy"`），`verify: true` 走 `通过 → 输出`，`verify: false` 走 `不通过 → 修正 → 回到复核`。
- 编排 / 用户调用 DeepSeek Flow 的 `flow_evaluate({ id, values: { verify: true | false } })` 真正求值分支；`true` 的 `activeTargets` 为 `["output"]`，`false` 为 `["fix"]`。v6 E2E 从真实 DSF 会话存储读回已导入流程，用 `flow_evaluate` 的同一求值器 `evaluateFlowLogic` 实测了这两条分支（未经过模型工具通道直接调用 `flow_evaluate` 工具本身）。若 Agent 没有按 JSON 布尔值输出，DSF 会给出缺失输入 / 非预期值，而不是把「看起来通过」猜成 true。
- 反馈边 `修正 → 复核` 带 `maxIterations`（1–5）与退出条件说明；到上限仍不通过，`复核` 应如实交付未通过项与证据，不宣称通过。

### 预算、身份与安全

- **预算**：规则块 ≤ 2400 字符、步骤提示词合计 ≤ 4200 字符；超限时编译直接报错，提示实际总字数与上限，并要求减少标准，**不会静默丢规则**。超限时整个预览区显示错误提示（可展开查看已生成的流程内容）；预览、复制、导出 JSON 仅在编译通过后可用。提示词只含短规则与关键检查点，完整正文不进入 flow。
- **确定性 id**：`onboard-<8位哈希>` 由标准仓库 owner/repo、模式、轮次、排序后的标准 id 决定。改了标准内容再导入，会更新同一流程的 revision，不会产生重复流程；不同选择组合是不同流程。提示词与工作流名称按「优先级 → 标准 id」排序，与点击顺序无关；名称形如 `同频门禁 · <首条标准标题> 等 N 条`，最多 56 字符。
- **写边界**：预览 / 复制 / 导出只走 `onsync/bridgePreview` 纯函数，不写 `state.json`、不调用 DSF。只有用户点击「导入并激活」/「更新流程」/「重新激活」时才调用 DSF 自己的 RPC；插件不直接碰 `~/.dsh/deepseek-flow/`，也不引入 DSF 的源码依赖。DSF 的 `put` 成功但 `activate` 失败时会如实显示「已保存，尚未激活」，并允许只重试激活。
- **降级**：DSF 未安装、RPC 不可用、或当前没有 `sessionId` 时，流程桥仍可预览、复制、导出；DSF 状态卡与禁用按钮会解释原因。同步、注入、创作工坊不受影响。
- 更细的编译规则、流程图与不变量见 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)；威胁模型见 [docs/SECURITY.md](docs/SECURITY.md)。

---

## 在审阅室里合并规范（审阅室 v7）

**同频 Onboard → 审阅室** 把创作工坊（或团队仓库）里的 Pull Request 拉到 DSH 里审阅。它不是 GitHub 的完整替代品，而是一张「合并前最后一道检查台」：只读、有门禁、有边界、有复核。

### 你会看到什么

- **队列**：拉取当前仓库最近最多 40 个 PR，按「全部 / 开放 / 已合并 / 已关闭」筛选；显示编号、标题、作者、分支、更新时间、状态，以及前 8 个开放 PR 的门禁摘要。每 30 秒静默刷新，不打断正在阅读的 diff。
- **四道门禁**：
  1. **改动范围**：只接受 `standards/<id>.md` 与 `.onboard-sync.json`；README、CI、脚本、重命名、清单删除等越界改动会直接阻断。
  2. **标准校验**：新增 / 修改的标准必须能解析、通过 schema、`id` 与路径一致、`rule` 不超过硬上限；坏文件会成为阻塞项。
  3. **清单与同步**：显式清单下新标准必须已登记；清单解析失败或缺登记都会阻断，避免「PR 合了但同步看不见」。
  4. **合并条件**：必须是开放 PR、同仓库、受管 `onboard/*` 分支、base 是默认分支、非草稿、有 `headSha`，且 GitHub 没有报告不可合并（`mergeable === false`）。GitHub 尚在计算可合并性（未知）时不阻断，但会显示提醒，最终由 GitHub 在合并请求时复核；`mergeable: undefined` 不再误报可合并。
- **详情**：PR 头图（OPEN / READY TO MERGE / BLOCKED / MERGED / CLOSED）、分支与 `headSha`、元信息字段级 diff（`rule` 等关键字段高亮）、正文行级 diff（行号 + hunk header）、检查项与清单变化、阻塞与提醒。PR 自己的标题 / 说明变更也有对照。

### 合并 / 关闭的保护条件

1. **只对受管分支动手**：`onboard/<id>-<时间>-<4位hex>` 且同仓库。合并另要求 base 为默认分支、非草稿、`mergeable !== false` 且有 `headSha`；draft 或非默认 base 的受管 PR 不可合并，但可由作者显式关闭。fork / 手工分支只可查看，没有合并与关闭按钮。
2. **模态二次确认**：合并确认明确目标分支、squash 语义、`headSha` 与门禁摘要；关闭确认明确「不会合入任何变更」。两者都是 App 级 Portal `alertdialog`，背景 `inert`、初始焦点在取消、Tab 不逃逸、Escape 关闭并归还焦点。
3. **服务端复核**：点击确认后进入 Host 串行写队列，重新拉取 PR 详情、再跑一遍四道门禁；`headSha` 必填（7–64 位十六进制），若缺失 / 非法或已变（审阅后又有新提交）直接拒绝并要求刷新；合并请求显式带 `sha`，合并方式固定 `squash`，并校验 GitHub 返回 `merged === true` 与合并 sha。
4. **合并后收尾**：清理受管分支（失败时在合并 toast 或归档头图追加「受管分支未能自动清理，可在 GitHub 手动删除」，不自动重试，也不把合并说成失败）→ `refresh("manual")` 同步规范 → 回写对应草稿状态 → 写入「同步动态」。如果合并成功但刷新失败，toast 以 error / `role=alert` 显示「已合并，但同步刷新失败」，正文保留合并已成功（squash 与 base）和刷新失败原因、自动重试 / 手动同步提示；归档头图显示「已合并，但规范尚未刷新到本地」，只提供「刷新快照」动作；活动记录标为「同步刷新失败 · 待重试」，后续同步成功后归档头图才显示规范已回到同步链路。
5. **关闭**：只允许开放、同仓库、受管分支且有 `headSha` 的 PR；关闭后清理分支（失败时 error toast 显示「PR 已关闭，但受管分支未清理」，并在归档头图提示「受管分支未能自动清理，可在 GitHub 手动删除」）、回写草稿状态、记录活动；不提供「撤销关闭」或「回退合并」。

### 权限与边界

- 只读 token：可以同步、浏览审阅队列、读取 diff 与门禁结论；点合并或关闭会得到明确的 GitHub 权限错误，不会伪报成功。
- 写 token：需要 `Contents: Read and write` + `Pull requests: Read and write`；推荐已登录的 `gh` CLI 或 `ONBOARD_SYNC_GITHUB_TOKEN`。令牌不落盘、不写日志。
- 已知边界：仅管理同仓库受管分支的 PR；最多 40 个 PR、前 8 个开放 PR 计算摘要；squash-only；不提供 issue / 分支保护绕过 / revert / 重新打开；GitHub 可合并性未知不阻断合并（显示提醒，由 GitHub 复核）；分支清理失败不自动重试；超出受管范围的文件请走 GitHub 常规评审。完整说明见 [v7 迭代记录](docs/iterations/v7.0.0.md)。

---

## 体检与时光机（v8）

同步链路出问题时，最难的不是修，而是先弄清「到底是凭据、限流、缓存、注入，还是本机副本不对」。v8 把这件事变成一次只读体检；同时把本机的每一次规范变化收进一条可对比、可导出、可回退的时间线。

### 体检：5 组 22 项，只读、有结论、可对比

- 打开 **体检** 会自动运行一次；也可以点 **重新体检** 或 `Ctrl / ⌘ + K → 打开体检`。Host 实时只读探测 GitHub（仓库可见性 / 归档状态、分支解析、默认分支可读性、清单可达性、当前令牌权限与 rate limit），**不下载标准正文、不触发同步、不改仓库、不改本机快照**。
- 检查分为 5 组共 22 项：**连接与凭据**（仓库配置、实时访问 GitHub、仓库可见性、分支解析、远端清单解析、API 速率余量）、**同步与数据**（数据来源、最近一次同步、缓存新鲜度、自动刷新、标准清单、解析警告）、**注入与上下文**（系统提示词注入、常驻注入预算、可检索规范库、工具注入、活动工作区）、**协作与权限**（GitHub 写权限、创作工坊草稿、待审阅 PR）、**本机历史**（历史快照、恢复状态）。每项都有 `pass / warn / fail / skip`、说明与可执行的修复提示。
- 顶部给出整体结论与统计；若此前恢复过旧快照而尚未重新验证，体检会如实提示回退 / 需关注，而不是把本机副本当成已校验的远端。报告结束会显示可复制的 Markdown；JSON 可导出（`{ report, diff, previousAt }`）。
- **与上次体检对比**：同一 Host 进程内保留上一次报告（不写入 `state.json`，重启后第一次体检没有对比），会标出改善 / 回退 / 新增 / 消失的检查项，方便确认一次恢复或修复是否真的解决问题。

### 时光机：本机规范快照

- 快照保存在 `dataDir/history.json`，最多 **24 条**；自动快照与恢复前存档会优先清理最旧的自动 / 基线快照，绝不挤掉受保护的手动 / 导入快照（没有空位时自动快照跳过并记录活动）；显式「创建快照 / 导入」若遇到清一色受保护快照的满仓状态，会清理最旧条目并在回执中报告清理数量，不会悄悄丢弃。每条包含当前规范、清单、本机覆盖与注入设置，**不包含任何访问令牌**。
- 时间线包含：首次同步或从无历史安装升级时自动采用的**本机基线**、同步内容变化时的**自动快照**（同一内容去重）、可命名的**手动快照**、**导入快照**，以及恢复前自动保存的**恢复前存档**。
- 支持 **创建**、**导出**（`onboard-snapshot-*.json`）、**导入**（格式 `onboard-sync-snapshot` / version 1，≤ 3 MiB，必须属于当前仓库；跨仓库文件会被拒绝）、**对比**（任意两条，或任一条与当前副本；逐字段、逐行 diff）、**恢复**（二次确认模态）。
- **恢复只改本机工作副本**：把当前规范与清单替换为所选快照，恢复前自动保存一条恢复前存档；不修改 GitHub，也不删除历史快照。恢复后的副本会被标记为「来自快照」，下一次同步 / 手动刷新会重新校验远端——如果远端更新，会照常生成新的自动快照，不会卡死在旧副本上。
- 恢复**默认只替换规范与清单**，当前刷新间隔、暂停、注入与本地覆盖设置保持不变；只有勾选恢复确认框里的「同时恢复历史设置」，才会回到快照当时的刷新间隔、暂停状态、注入设置与本机覆盖。快照与导入文件仅用于本机，不会随同步或提 PR 上传。

### 边界与隐私

- 体检的 GitHub 部分只访问所配置的仓库；不会读取标准正文之外的私有代码。体检报告与快照不含 token；导出的快照文件可被拿到文件的人恢复，请按团队规范保管。
- 快照是「本机副本历史」，不是远端 Git 历史，也不是多设备同步；它不会自动备份到 GitHub。换机时可导出 / 导入 JSON（仅同仓库）。
- 自动快照只由成功的内容变化触发；没有变化的定时 304 检查不会制造噪声。同步失败时仍保留上一版缓存，体检会把失败原因与「旧缓存」并列展示。

---

## 团队洞察（v9）

同步让标准进得来，体检让链路查得清；还差最后一个问题：**写下来的标准，到底有没有真的被用上？** v9 把本机真实发生的上下文组装与 `onboard_*` 工具调用记成一本隐私优先的观测账本，再用覆盖地图、趋势、质量信号与可执行建议回答它。它**不新增提示词、不新增工具、不新增 GitHub 写路径**，也没有云端遥测——既让标准无感抵达上下文，也让“是否抵达”有据可查。

### 哪些数据会被记下来

- **真实提示词注入**：只在 DSH 真正为模型组装系统提示词、且注入段非空时记一次渲染（包含的规范 id、被预算省略的 id、字符数与是否截断）。一次用户回合可能触发多次上下文渲染——真实验收中的一轮对话产生了 6 次。注入实验室、预览、体检、RPC 和单元测试的渲染**不计入**。
- **真实工具调用**：只记 Agent 成功调用 `onboard_list`、`onboard_get`、`onboard_search` 的次数与命中的规范；检索只记命中 id，**不记查询词**。`onboard_sync`、参数校验失败、UI 阅读以及其它工具都不计入。
- **只存最小事实**：计数、规范 id、归一化后的工作区路径与时间戳；**不存提示词正文、规则正文、检索词、模型回复、会话内容或任何 token**。观测不改变注入文本与工具 schema，写入只在本地 `dataDir/insights.json`。

### 六种覆盖状态，一眼看清谁抵达了

覆盖地图对每条规范按主渠道互斥归类，优先级固定为：**已停用 → 已注入 → 仅读取 → 预算外 → 仅检索 → 尚未用到**。触达率 =（已注入 + 仅读取 + 仅检索）/ 全部规范；预算外、已停用、尚未用到都不算触达。同一标准仍然可以同时累计注入、读取与检索次数——互斥的只是地图上的主标签。主标签刻意写成「仅读取」「仅检索」，避免被误读成“已经注入”。

### 页面里有什么

- **总览与覆盖环**：提示词渲染次数、平均每次注入字数、工具调用（读取 / 检索 / 浏览）、待关注信号；六态图例与触达率。顶部可刷新数据（只重取洞察，不触发 GitHub 同步）、导出 / 复制 Markdown、重置本机观测。
- **14 天观察趋势**：以 UTC 日聚合的提示词渲染与工具调用双序列 SVG；不依赖图表库，带聚合 aria 摘要，14 个日柱各自以 `role="img"` 暴露日期、渲染次数与工具次数（R07）。
- **工作区热度与覆盖地图**：按渲染次数列出真实工作区（最多 24 个全部展示，不截断为 6 个）；`role="table"` 的覆盖地图逐条展示状态、激活层、注入 / 读取 / 检索 / 预算挤出次数与最近触达；点行内按钮可打开规范详情抽屉，关闭后焦点回到原行。
- **质量信号与建议**：包括缺 owner / checks、`matching` 规范没有工作区、按需规范从未被读取、预算挤出、检索未命中、启发式的规则可能重复 / 冲突。建议带跳转按钮（例如 `healthy` → 体检），**从不自动改标准、预算或提示词**。`healthy` 与“按需规范尚未被读取”的提醒可以同时存在：前者说没有结构性缺口，后者只是按需规则的提醒。总览里的「已注入 N 条规范 · 占标准库 X%」使用累计触达过注入的标准数（`injectedStandards`，历史注入后停用仍计入），与覆盖地图「已注入」的当前主状态不是同一口径。
- **最近观测**：界面展示全部最近事件（最多 40 条，新 → 旧），Markdown 报告只导出前 20 条；报告里还包括标准标题、覆盖表、工作区、全部信号与建议。空态会明确说明「预览不会计入」。
- **重置洞察数据**：Portal `alertdialog` 确认模态（初始焦点在「先不重置」、Tab 循环、Esc、焦点归还、背景 inert）；确认后只清空本机观测台账，并写一条 reset 活动。它**不修改标准、设置、缓存、草稿、历史快照或 GitHub，也不触发同步**；不可撤销。重置按「先写空账本、再写 reset 活动」两阶段提交，正常路径失败时旧账本与旧 state 保留并提示重试；极端情况下回滚也失败会标脏待重试。

### 边界与隐私

- **本机使用度量，不是团队遥测**：每个 profile 各记各的，不跨设备 / 跨用户汇总，也不上传；换 profile 或数据目录后从空账本开始。它衡量的是“这台机器、这个 DSH profile 里的真实抵达情况”，不是全团队绩效。
- **触达是行为代理，不是理解证明**：已注入只表示至少进入过一次上下文，不保证模型遵从；尚未用到不等于规范没价值（可能只在高风险任务里才需要）。
- **上限与滚动**：最近事件 40 条、工作区 24 个、每规范 12 个工作区、趋势 14 个 UTC 日；累计总数与规范计数自 `since` 起保留，因此可能大于趋势或工作区里能看到的窗口。reset 之后的新活动会立刻开始累计，“空态”只是 reset 瞬间。
- **质量信号是启发式**：重复 / 冲突由规则 token 相似度与极性线索推断，可能误报或漏报；系统不自动修复。
- **导出的隐私**：导出由你主动发起，包含规范标题 / id、激活层、状态、真实工作区路径、计数、信号与最近 20 条；不含规则正文、提示词、检索词、会话正文或 token。导出前对标题、工作区等文本做 HTML / Markdown 转义（标签、危险链接、表格分隔、代码围栏），降低在外部 Markdown 查看器中触发的风险；导出物仍是可读文本，不含加密或访问控制。导出文件或截图对外分享前，请先确认其中的规范标题与工作区路径可以公开。

真实验收（独立验证 profile、真实私有标准仓库、真实会话触发 5 次工具调用）：**112/112** 团队洞察 E2E、**12/12** R09/R10 并发探针（挂起旧刷新响应 863ms、重置后 528ms 释放仍为空态，随后复跑洞察 112/112 重新播种）、**15/15** 大型夹具浏览器核验（独立归档，不计入 112 项）、**197/197** 单元 / Host 测试、**99/99** 十一视图主 E2E，以及创作工坊 34/34、流程桥 64/64、体检与时光机 56/56 回归（连续跑批中流程桥 / 体检各出现一次 `ERR_CONNECTION_CLOSED` 瞬时 console error，单独重跑全绿）；冻结构建 `f8541a803f10`，证据与 11 张截图见 [`docs/iterations/v9.0.0.md`](docs/iterations/v9.0.0.md)、[`docs/iterations/evidence/v9/README.md`](docs/iterations/evidence/v9/README.md) 与 [`docs/screenshots/README.md`](docs/screenshots/README.md)。独立 `v9-reviewer` 首轮 `PASS WITH FIXES`（1 P1 + 5 P2 + 3 P3）与终审新增 R10–R12 已全部整改，最终复核 **PASS — 0 P0 / 0 P1 / 0 P2 / 0 P3 未关闭**；最终复审结论、覆盖范围与未自动化边界见 [`docs/iterations/reviews/v9.0.0.md`](docs/iterations/reviews/v9.0.0.md) 与迭代记录。

---

## 更简单的导航与全英文界面（v11）

v10 已把「这组标准此刻该不该用、现在能不能交付」变成可操作的面板；v11 回答的是「第一次打开，先看什么、怎么找到要的东西」，以及来自用户的三条明确要求：**降低 UI 复杂度、简化使用；提供全英文版本；按 DSH 宿主语言自动切换**。这一版不新增 Host 能力、不改提示词、不新增工具，改动集中在导航信息架构、首屏与纯客户端语言层。v11.0.0 发布后，用户复核反馈「感觉不够啊，没有完全翻译好，感觉还是复杂了一些，可能是页面字太多了，主次不分明哎」，并追加「最好带两次review」——v11.1.0 据此完成减负复盘、英文打磨与两轮真实 DSH 走查；v11.2.0 又按用户对视觉、效率、双语一致性、手机端与字号的最新反馈完成 **Forest Studio** 视觉重塑与双语统一，详见下节。

### v11.2 · Forest Studio 视觉重塑与双语一致性（当前版本）

- **背景**：v11.1.0 发布后，用户认为视觉虽有改善但信息效率反而更低，中文界面仍夹杂英文，中英文结构与文案不够统一，手机端观感奇怪、字号太小；要求重做 Onboard 的 UI 并「多做一些独立 review」。v11.2.0 是纯客户端视觉与双语一致性迭代：不改 Host / RPC / 工具 / 提示词 / GitHub 写路径 / 数据格式（仅 `PLUGIN_VERSION` 改为 `11.2.0`）。
- **Forest Studio 视觉（`src/client/styles-refresh.js`，723 行，最后加载）**：浅色主题改为浅瓷绿画布、常青墨色文字、深林色主视觉与薄荷 / 青柠点缀，保留 v11 的两级导航与紧凑节奏。总览回到带深林 hero（「让对的规范，刚好在场。」、主操作、覆盖环与图例）+ 同步条 + 四张统计卡 + 预算与最近动态；场景配方、团队洞察、交付健康、体检与时光机恢复各自有识别度的 hero（生效环 / 覆盖环 / 静音印章 / 结论环），页头与 hero 去重；其余视图统一纸面、墨色、胶囊控件与间距。字号不再被整体压小：统计标签至少 10px，体检统计由 8px 提到 10px，正文与标题层级更分明。
- **响应式与移动端**：`@container ob` 760 / 640 / 600 / 560px 多档；配方 / 洞察 / 交付 / 体检的 hero 在窄屏压缩为单列、隐藏装饰环、重排统计；交付页在 ≤560px 恢复「查看体检详情」入口；创作步骤徽标在窄屏隐藏、不遮标题；390×844 下 13 个视图全部走查，overflow 0 / 超宽 0；体检移动页高度从 v11.1 的 1446px 降到 1228px。
- **双语一致性**：`i18n.js` 新增 `stripBilingualPrefix()` / `zhText()`，中文模式把 `REPORT / 只读体检报告`、`DRAFTS / 草稿箱` 等 key 的英文双语前缀剥离（4 个纯数字索引如 `01 / 渲染` 保留），英文模式仍查 `EN`；英文表由 2,007 条增至 2,052 条，补齐 hero、步骤、徽标、状态与流程中文案；JSX 中硬编码英文眉题与只为中文隐藏的 CSS 结构改为统一走 `t()`、两边共用一套结构；清理英文重复眉题与 4 个双语前缀 key。标准正文 / 仓库 / 草稿 / 工作流节点等**数据不翻译**；残留 P3 英文（品牌副标、`BODY DIFF`、设置字段标签等）如实记录在迭代记录。
- **验证与评审**：`node --test` **269 / 269 PASS**；`client-smoke` PASS（1,393 字面 `ob-*` class + 15 动态前缀）；最终构建 `088a120a1aec`：`lib/client.js` **1,798,028 B** / sha256 `e8f5bab87779726a24abd31fb289fd409be73a7b1bbf1c05531649ebc5d1519a`，`lib/index.js` **432,882 B** / sha256 `c25013c055385bf22126b87d8d130683568683fc8a3cd613c60c354626250233`；在真实 DSH Web GUI（独立验证 profile、真实标准仓库、1440×900 与 390×844）中英文各 13 视图全走查，桌面与移动 overflow 0 / 超宽 0（桌面两条 404 为缺失 DSF 的 `POST /api/dflow/allFlows`，流程桥正常降级；移动 `ERRS []`）。独立 `ux-reviewer` 首轮 6 P1 → 收尾 **PASS — no remaining P1**；独立 `release-auditor` 审计 `088a120a1aec` 结论 **PASS — clear to ship**。完整证据、残留边界与两篇评审见 [`docs/iterations/v11.2.0.md`](docs/iterations/v11.2.0.md)、[`docs/iterations/reviews/v11.2.0-ux.md`](docs/iterations/reviews/v11.2.0-ux.md)、[`docs/iterations/reviews/v11.2.0-release.md`](docs/iterations/reviews/v11.2.0-release.md)。

### v11.1 · 减负复盘与英文打磨（历史）

- **视觉减负（`src/client/styles-simplify.js`，204 行，最后加载）**：不改 Host、RPC 与功能逻辑，用 CSS 覆盖把编辑式「海报」压成工作面板。每页只留一个安静的名词标题（23px）与一条主操作；口号式 eyebrow / kicker、描述性长句、装饰 chip 与重复的页脚说明退出视线（仍在 DOM 中，无障碍标题与测试引用继续有效）。顶栏降到 54px，隐藏倒计时与 tagline；主区内边距收紧。
- **总览**：深色口号海报换成一条紧凑 `.ob-syncbar`（状态点、此刻生效说明、仓库 / 分支 / 修订、立即同步、下次自动），下接四张统计卡、预算条与最近动态；`views/overview.jsx` 重排为这一条主线，不再出现第二段主张。
- **洞察 / 交付 / 体检 / 配方**：团队洞察用一条覆盖条（100px 覆盖环 + 完整六态图例 + 操作）取代海报；交付健康把三态结论压成紧凑结论条 + 112px 静音印章，四步引导与清单紧随其后；体检把 82px 计数环与统计并排收进轻条；场景配方的 NOW 条只留状态、84px 拨盘、主操作与预设，重复说明与统计不再占首屏。
- **390px 移动端**：`@container ob` 在 860 / 680px 两档重排；覆盖条、结论条与配方条单列，图例两列完整展开、不再被裁切；配方激活、交付复制 / 下载等主操作保持 40px 触控高度；搜索在窄屏收成图标。次要标签 / 文本链接仍可小于 40px（不宣称全站触控下限）。
- **英文打磨**：新增 `countUnit()`（`src/client/i18n.js`）统一英文单复数，并把界面与 Host 生成文案在渲染 / 导出时残留的 `1 items`、`1 records`、`1 prompt injections` 等单复数问题一并扫掉。覆盖 `1 item / 1 record / 1 update / 1 render / 1 prompt injection / 1 tool call / 1 active session / 1 standard / 1 local snapshot / 1 workspace / 1 signal / 1 next move` 等单数形态，以及 `Also, 1 item` 一类拼接；英文表把计数标签改为 `Standards: N`、`Matches: N` 等不依赖词形的写法。中文宿主下仍原样返回中文。
- **仍不翻译数据**：标准标题、规则正文、自定义配方名与工作区路径保持原文；英文层仍是纯客户端确定性映射，无模型调用、无新增网络请求。

### 导航：常用 4 项 + 可折叠的进阶工具 8 项

- **常用**：总览、规范库、场景配方、同步动态——覆盖「看现在生效什么 → 找 / 改标准 → 切一套上下文 → 看最近变化」这条日常路径，全部摆在侧栏第一屏。
- **进阶工具**（默认折叠）：创作工坊、审阅室、流程桥、注入实验室、标准流、团队洞察、交付健康、体检与时光机。当前视图属于进阶工具时自动展开，手动展开 / 收起会保留到下一次打开；设置固定在侧栏底部。折叠的只是入口，不是能力：命令面板与旧视图键仍能直达。
- **首屏减负**：顶栏去掉重复的仓库 chip，只保留「下次自动同步 / 立即同步 / 搜索」；侧栏移除常驻的同步脉搏与工具带卡片；总览首屏只保留一句主张、两个主操作（浏览规范 / 场景配方）、仓库与同步事实、四张统计卡（规范 / 常驻注入 / 场景匹配 / 按需检索）、预算与最近动态。其余事实仍可在注入实验室、设置与对应视图核对。
- 保留：`Ctrl / ⌘ + K` 命令面板、视图记忆、详情抽屉、明暗主题、容器查询响应式、键盘焦点与 `inert` 管理、减弱动效。视图键 `overview / standards / recipes / activity / authoring / review / bridge / injection / flow / insights / delivery / doctor` 共 12 个工作区视图 + `settings`，与 v10 一致。

### 全英文与自动语言切换（R13）

- **语言来源**：从 DSH 的 locale 服务读取当前活动语言（`ctx.locale.getSnapshot().active`），并订阅 `ctx.locale.subscribe(...)` 的变化。`zh*` → 简体中文，其它语言一律英文；未知环境回退英文。**不增加语言开关**，不读写本地语言设置，也不会调用宿主设置写入。
- **自动切换**：`entry.jsx` 在 `apply`、视图挂载与语言变化时应用语言；语言变化后以 `key={lang}` 重建 `App`，标签 `label()` 实时读取当前语言，因此已打开的「同频 Onboard / Onboard Sync」标签会随宿主语言立即切换，不需要重启 DSH 或重新打开标签页。
- **英文覆盖范围**：界面静态文案全部英文（13 个导航项含设置；标题、按钮、空态、错误、校验、模态、无障碍 `aria-label` / `title`）；运行中生成的四类动态文案也走英文层，中文宿主下原样返回中文：
  - **同步动态**：同步完成 / 新增 / 更新 / 移除 / 失败 / 设置 / 配方等 `message` 模板，保留数字、修订号、仓库与错误原文；
  - **交付健康**：结论（需要处理 / 先看提醒 / 可以交付）、原因与下一步、四步引导、六项清单、Markdown 报告；
  - **体检与时光机**：22 项检查标题 / 详情 / 建议、总体结论与 Markdown 报告；
  - **团队洞察**：行状态与描述、缺口与建议、页面提示、复制 / 导出的 Markdown 报告。
- **数据不翻译**：标准标题、规则正文、自定义配方名、仓库 / 修订 / 工作区路径等是数据，按原文显示（英文界面里可能仍看到中文标准标题）；不调用模型、不把规则正文送去翻译、不新增网络请求。英文层在客户端完成，复制与下载共用同一份英文稿。
- **给 Agent 的提示词不变**：自动注入仍是每条 ≤160 字符的英文 `prompt`（R12），Host 行为、RPC、GitHub 写路径与数据文件格式都未改。
- 实现：`src/client/i18n.js`（语言检测 / `t()` / `countUnit()` / 订阅）、`src/client/i18n-en.js`（生成表，**2,007 条**）、`src/client/activity-i18n.js`、`src/client/host-delivery-i18n.js`、`src/client/host-insights-i18n.js` 与各视图接入；静态扫描 37 个客户端源文件、2,369 处 `t("…")` 调用，1,918 个 `t("…")` 字面 key 全部有英文映射（另 1 个 `…` 为注释示例；缺失 0）。

### v11.1 验证（冻结构建 `lib/client.rev = 91924742cd2f`）

- `node --test test/*.test.mjs`：**269 / 269 PASS**（v11.0 基线 268 项全部保留 + `i18n.test.mjs` 新增 `countUnit` 1 项；`recipes-host` 的交付版本断言更新为 11.1.0）。
- 构建：`lib/client.js` **1,757,885 B** / rev `91924742cd2f` / sha256 `7770dcfe6591e2fd26d5a7151d05258bc2edc914b44d67e79095fb9696dce39b`；`lib/index.js` **432,882 B** / sha256 `89dd99f7505834ac9b47ad013e048605aa873c27eaafc2d6f7bbc656ce231f63`；`package.json` 与 `PLUGIN_VERSION` 为 `11.1.0`。`node scripts/client-smoke.mjs` PASS（1,367 字面 `ob-*` class + 15 动态前缀）。
- **真实 DSH Web GUI 验收**（独立验证 profile `onboard-v11`，数据目录 `.tmp/v11-home`，端口 56881，真实私有标准仓库 11 条、rev `051c500`，最终验证实例 `.tmp/server-v28.log`）：英文宿主（`en-US`）与中文宿主（`zh-CN`）各走遍全部 13 个导航项；两种语言下 13 个视图 overflow 0 / 超宽 0，桌面 1440×900 与 390×844 手机视口截图归档 [`docs/screenshots/v11.1/`](docs/screenshots/v11.1)（15 张）。
- **英文残留复核**：英文宿主下 Overview / Activity / Authoring / Review / Doctor / Settings 可见 CJK = 0；其余视图的 CJK 仅来自标准标题、规则正文与仓库数据；最终实拍文本（316 行）扫描 `1 items / 1 renders / 1 records / 1 updates / 1 prompt injections / 1 active sessions / 1 local snapshots` 等单复数残留为 0；`i18n-en.js` 2,007 条中仅 1 条值因键本身是含中文占位符的 JSON 示例而含 CJK（`{"verify": <result>}`，值本身已英文）。中文宿主 13 个视图保持中文、无英文界面回退，两种语言页脚均显示 `v11.1.0 · Onboard Sync`。
- **两轮 review**：第一轮在真实 DSH 中重走中英文桌面与 390 视口，逐页核对英文可见文本并重拍 15 张截图；据观察修掉移动端图例裁切、深色对比度与可见英文残留（英文表 08:40 改写计数标签，如 `Standards: N`、`Matches: N`、`Changes: N`），并把精简样式与响应式一起复核。第二轮在用户追加「最好带两次review」后重新冷构建、重走全部 13 个导航项（中英文桌面 + 390）并扫描实拍文本，修掉 `1 prompt injection / 1 tool call`、`1 records / 1 updates / 1 items` 等英文单复数残留（`countUnit` 接入视图与 `host-delivery-i18n.js`），随后复跑 269 项单测、smoke、文本审计与终版截图。详见 [`docs/iterations/v11.1.0.md`](docs/iterations/v11.1.0.md)。
- **未重跑的边界**：v10 及更早的 `scripts/e2e*.mjs` 选择器面向旧的 13 项平铺导航与旧文案，未作为 v11 / v11.1 的验收运行，也不计入通过数；v11.1 采用「269 项单测 + 客户端 smoke + 真实 DSH 13 个导航项 × 中英文桌面 / 移动走查 + 文本残留扫描」作为验收。Host 行为与提示词未改，由原有单测回归覆盖；v11.1 未重跑真实「Export / Copy Markdown」点击下载（v11.0 的真实导出实测见 [v11.0 迭代记录](docs/iterations/v11.0.0.md)，v11.1 的导出英文与单复数由 `host-insights-i18n` / `host-delivery-i18n` 单测覆盖）。
- v11.0.0 的历史验收（268 项、冻结构建 `257744a46946`、12 张旧截图）见 [`docs/iterations/v11.0.0.md`](docs/iterations/v11.0.0.md) 与 [`docs/screenshots/README.md`](docs/screenshots/README.md)。

---

## 场景配方与交付健康（v10）

v9 证明了「标准有没有真的抵达上下文」可以被看见；v10 继续回答两个交付现场的问题：**不同角色 / 任务，能不能只让此刻需要的那组标准接管自动注入？以及，我现在到底能不能放心交付？** 两个新视图都只读取同一份 Host 状态、只写本机，不新增提示词模板、不新增 Agent 工具、不新增 GitHub 写路径。同时按用户新增要求，所有给 Agent 的提示词改为简洁英文，自动注入只渲染每条标准 ≤160 字符的英文 `prompt`（详见下方 R12）。

### 场景配方 · Context Recipes

- **只影响自动注入**：启用一条配方后，所选标准按配方分层进入自动注入，未选中的标准从自动注入中隐藏；它们仍在规范库与 `onboard_list / onboard_get / onboard_search` 中可见可读。全局注入设置（`settings.injection`）不被改写；停用配方即恢复全局设置。注入总开关仍由设置页控制。
- **可调的自由度**：新建 / 编辑时可填名称（≤ 40 字符）、说明（≤ 160 字符）、颜色主题、逐条勾选标准（1–32 条）并为每条选择继承默认 / 常驻 / 匹配层；常驻预算 160–8000 字符、场景预算 80–6000 字符，均带实时校验与真实渲染预览（预览不计数、不落盘）。新草稿默认勾选前 6 条启用标准、预算 1600 / 800。预览与注入只显示所选标准的英文短 `prompt`，不把中文标题或规则正文塞进上下文。
- **从预设出发**：由当前启用标准实时推导「新人上手」（全部启用标准、继承各标准默认层、1600 / 800）、「发版检查」（按发布 / 回滚 / 版本 / 依赖 / 交付 / 验证等标签选标准、常驻层、2400 / 300）、「代码审查」（按评审 / 质量 / 协作 / 验证 / 安全 / 交付选标准、常驻层、2000 / 300）；可「套用并启用」或「仅保存」，套用会先落成一条可编辑的本机配方。
- **本机生命周期**：最多 12 条配方，存于 `dataDir/recipes.json`（版本 1、临时文件 + 原子 rename；**写失败时旧文件保持完整、已加载的配方与注入状态不变、只记录一条 error 活动并把错误回传界面**，不产生“成功”活动，也不会在重启后复活或换人；写仍逐次串行，`stop()` 等待在途写；文件损坏时备份并以空配方库告警重置）。支持新建、编辑、复制、保存并启用、启用、停用、删除；**新建或编辑保存不会自动激活**，编辑已激活配方立即生效；激活中删除会弹出二次确认，确认后删除配方并回退全局注入，不影响规范、缓存、草稿、洞察或历史。重名拒绝（含大小写 / 连续空白归一）；同步后配方里已不存在的标准会报告缺失；全部缺失或激活 ID 已不存在时自动回退全局并给出诚实警告，不会悄悄注入别的内容。
- **同一份真相**：注入实验室、预览、真实上下文组装、注入覆盖率与配方态顶栏计数统一走 `effectivePromptSettings()`；顶栏在配方接管时显示「配方生效 N / M」（N 取 `injectable`），回到全局时显示「已启用 N / M」（N 为原始启用数），避免把全局 11 条误读成配方注入 11 条。`countsFor()` 把 `injectable` / `missingPrompt` 写入 `status.counts`、`status.recipe.effectiveCounts` 与 `status.globalCounts`（`getInjectionInfo()` 本体返回结构不变）；`effectiveCounts.enabled` 仍是原始启用数，只有 `injectable` / `missingPrompt` 与生效分层 `always / matching / manual` 排除缺 `prompt` 标准。**被选中（`selectedCount`）、可注入（`validCount === injectableCount`）与原始启用分开**：缺英文 `prompt` 的标准仍可检索、读取，但不计入可注入数；若配方没有任何可注入标准，交付结论不会虚报「可以交付」，引导也不会显示 4 / 4。全局态下顶栏 / 注入实验室的「已启用」仍按原始启用数显示，并由 tooltip 与「未进入上下文」提示说明口径。
- **新增 Host 能力**：`recipes / recipeSave / recipeDelete / recipeActivate / recipePreview / deliveryReport` RPC；这些是本机面板与 Host 之间的 RPC，不增加 Agent 工具。写入走串行队列，`stop()` 等待在途写。

### 交付健康 · Delivery Health

- **结论先行**：`deliveryReport` 把同步来源、注入挂载、最近体检、场景配方、本机历史与洞察快照收束成三种结论——**需要处理**（没有任何快照、注入关闭 / 未挂载、体检 fail 等拦路项）、**先看提醒**（种子快照、上次同步失败、自动刷新暂停、尚未运行体检 / 体检 warn、配方警告 / 缺失 / 无可注入 `prompt` 的标准）、**可以交付**（以上均无，配方确实有有效注入，并说明是否有配方接管）。结论只在能满足条件时给「可以交付」，不会粉饰。
- **四步接入引导**：连接团队仓库 → 把标准注入会话 → 运行一次体检 → 激活场景配方；每步给出当前状态、下一步按钮与跳转，进度按完成步数计算。未运行体检时第三步保持待办，因此不会显示 4 / 4；体检 warn / fail 显示需关注，只有 pass 才算完成。引导不持久化，始终由当下事实推导；步骤可直接触发安全动作（如同步或跳转）。
- **六项检查清单**：真实仓库同步、标准注入已挂载、体检通过、场景配方已激活、本机历史可回退、本地洞察已启用；每项带 `ok / warn / error / muted` 与可核对细节（如仓库 rev、注入是否报错、体检时间与结论、配方生效条数、最新快照、洞察渲染 / 工具调用次数）。同步失败（含对象型错误）会格式化为可读文字并判为未通过；注入报错判 `blocked` 并令注入步骤未完成；尚未体检 / 体检 warn 等非阻断提醒为 `attention`，不再出现“报错却可以交付”或 `[object Object]`。
- **可带走的报告**：面板显示结论、原因、接入进度、清单与摘要；「复制报告 Markdown」与「下载 .md」消费 Host `deliveryReport` 同一次返回的 Markdown 原文与文件名 `onboard-release-<owner>-<repo>-<UTC 日期>.md`（浏览器不另行拼装，也不发起新的网络请求；报告不保存到 Host 文件）；复制 / 下载失败有明确 Toast。原始 Markdown 可折叠预览。导出中的配方名、标题与修复建议等一律作为文本转义（HTML/Markdown 标签、危险链接、表格分隔、代码围栏），不会把 `<img>`、`<script>` 或 `javascript:` 之类的输入当活动内容带出。
- **边界**：交付健康是**本地只读合成**——不运行体检、不触发同步、不写 GitHub、不改标准 / 设置 / 配方 / 洞察、不自动修复，也不保存报告文件；体检结论来自本进程上一次运行（重启后为「尚未体检」），历史 / 配方 / 洞察来自本机 `dataDir`。报告不含 token、规则正文、提示词、检索词或会话内容；截图与报告仍可能包含规范标题与工作区路径，对外分享前请自行检查。

### R12 · 英文短提示词（对 Agent 的上下文减负）

- **标准新增可选 `prompt` 字段**（自动注入专用，≤ 160 字符；`title` 仍用于界面与索引，`rule` 是完整正文，按需通过 `onboard_get` 读取）。非空 `prompt` 必须为单行 ASCII 英文、含至少 2 个连续字母且 ≤ 160 字符；`normalizeStandard` 只做单行空白清洗，**不截断**，超长或非 ASCII 直接校验拒绝。旧标准缺 `prompt` 时保留标准并告警，但**不进入自动注入或流程桥，也不回退使用 `rule`**；仍可通过工具搜索 / 读取，补上英文 `prompt` 后启用。`seed/` 与私有标准仓库 11 条标准均已补齐英文短 `prompt`。**有效计数只算可自动注入的标准**：缺 `prompt` 的标准即使在配方里被勾选，也不计入注入条数、配方步骤或交付 `ready` 条件（R16）。
- **自动注入只出现英文短句**：`renderCombinedPrompt`、注入实验室 / 配方实时预览、团队洞察执行记录与交付报告统一消费 `prompt`，不再携带中文规则正文；页脚为 `Details: onboard_get(id). Index: onboard_list.`。工具描述、工具结果框架、流程桥 / 创作工坊交给 Agent 的指令与错误也全部为简洁英文；人类界面仍为中文。没有新建第二套提示词系统或新工具，旧数据与旧草稿继续可读。
- **如实说明**：短英文降低的是注入上下文的长度与每条规则密度（每条 ≤160 字符），精确 token 降幅未做计量；单条英文的字节 / ASCII 字符数可能多于中文。完整说明、受影响文件与回归见 [docs/iterations/v10.0.0.md](docs/iterations/v10.0.0.md) §2.4。

### v10 验证（冻结构建 `lib/client.rev = c1ba50df1a16`，R12 + R16 整改后终版）

- `node --test test/*.test.mjs`：**232 / 232 PASS**（v9 基线 197 项已含 `test/prompt.test.mjs` 9 项且全部保留；v10 在旧文件 `prompt.test.mjs` 新增 1 项缺 `prompt` 专项（共 10 项）+ 新文件 `recipes.test.mjs` 12 + `recipes-host.test.mjs` 7 + `delivery.test.mjs` 15 = **232**；新增共 35 项，其中 R16 新增 3 项（`recipes-host` 2、`delivery` 1）锁定缺 `prompt` 的标准不计可注入数、不使配方步骤完成、不对 0 条可注入配方报 `ready` / 4/4）。覆盖配方归一化 / 限额 / 重名 / 未知标准 / 缺失回退 / 草稿预览不落盘 / 预设实时推导、Host 持久化与串行、**写失败回滚内存/error 活动/旧文件保留、慢写串行与 `stop()` 等待**、配方对注入与洞察覆盖的影响、交付报告结论优先级（报错不判完成、缺标准不写 4/4、对象错误文本化、继承层有效计数、缺 prompt 不计有效）/ 引导未体检边界 / 清单与 Markdown 转义；R12 用例锁定缺 `prompt` 只告警、保留标准、不进入注入、不回退 `rule` 且仍可检索。
- 客户端冒烟：**PASS**，`rev c1ba50df1a16`，**1413** 字面 `ob-*` class + 16 动态前缀（新增 recipes / delivery 样式与无障碍 ids）。
- 真实浏览器 E2E（`--profile onboard-v10`，数据 `.tmp/v10-data`，同一冻结 bundle）：**场景配方与交付 `scripts/e2e-recipes-delivery.mjs` 182 / 182 PASS**（清空 → 空态 → 未体检基线「先看提醒」→ 编辑器校验 / 实时预览 / 旧错误清除 / 保存 / 重名拒绝 / 激活 / 复制 / 停用 / 删除守卫 / 预设套用 / 顶栏计数 → 交付报告复制 / 下载 / 原始 Markdown → 浅色与 390；并断言预览 / 注入 / 报告仅含英文 `prompt`、无中文规则正文；不覆盖也不存在“缺 `prompt` 回退 `rule`”，该行为由单测锁定）；**团队洞察 `scripts/e2e-insights.mjs` 112 / 112 PASS**（6 次真实渲染 / 7776 字符 / 平均 1296 / 5 次真实工具调用：get 2、search 2、list 1；0 miss / 0 omitted / 0 truncated；覆盖活跃 8、仅读取 1、尚未用到 2、累计注入 8；全程 0 console / pageerror）；**主 E2E `scripts/e2e.mjs` 111 / 111 PASS**（十三视图 × 六视口与无障碍模态）。配方与洞察分别用同一最终构建重跑，洞察前先停用配方以匹配其全局口径；R12 后所有数据与 37 张截图重采。
- 最终实测：构建 `lib/client.rev = c1ba50df1a16`；`lib/client.js` **1,408,378 B** / sha256 `f6990709d98581f30c4f90b5ace18f189a2b8bcaff138bf0df0ac3db2061fe90`；`lib/index.js` **432,882 B** / sha256 `5815ed7a46900c0a8159b911f109b3f2d299d46f56078efb97fe49c3a5d78b7d`；`package.json` v10.0.0。独立复审首轮 R01–R11 已全部关闭；第二轮/终审新增 R13、R14、R17（P3，文档/口径）与 R16（P2，有效注入计数，已修复并补测试）；五轮复审最终结论 **PASS — 未关闭 P0 / P1 / P2 / P3 = 0 / 0 / 0 / 0，17/17 项 finding（R01–R11、R13–R18；R12 为用户新增需求不计 finding）全部关闭**；R13/R17/R18 文档口径均由复审者复核关闭，终稿见 [docs/iterations/reviews/v10.0.0.md](docs/iterations/reviews/v10.0.0.md)（601 行 / 141,429 B / sha256 `6a6b81c00f8414c3a4d5490e871ccbeb2377ee70b9fab0206608121fabcb3cfe`）；残余风险与未验证边界以报告为准。证据与 37 张截图见 [docs/iterations/v10.0.0.md](docs/iterations/v10.0.0.md)、[evidence/v10](docs/iterations/evidence/v10/README.md) 与 [docs/screenshots/README.md](docs/screenshots/README.md)。
- 发布：annotated tag `v10.0.0`，release commit `9a839eb`（2026-12-21 23:44:54 +08:00）；安装包 `dsh-onboard-sync-10.0.0.tgz` 与 `SHA256SUMS.txt` 归档在本地 `release/`（发布产物不入版本库），构建/单元测试/浏览器验收均在上面冻结的 `c1ba50df1a16` 上完成。

---

## Agent 工具带

五个工具注册在 DSH 原生工具系统里，全部返回 JSON：

| 工具 | 用途 | 何时调用 |
| --- | --- | --- |
| `onboard_list` | 返回紧凑索引（id、标题、rule、优先级、生效方式、标签、owner），可按 query / activation / cwd / includeDisabled 过滤 | 任务开始、不确定团队有哪些规范时 |
| `onboard_get` | 读取一条标准全文：rule、正文、步骤、检查项、来源路径与 URL | 看到常驻规则 / 列表 / 搜索命中后，动手前 |
| `onboard_search` | 中英文主题检索：中文支持二元组覆盖率与顺序匹配，英文支持常见词形变化；按 id / 标题 / 标签 / rule / 正文的字段权重排序 | 遇到具体关注点（发布、密钥、DSH 插件、UI 验收） |
| `onboard_sync` | 刷新规范与已启用文档源，分别报告状态 | 需要同时更新全部来源 |
| `onboard_docs` | 列出已接入的文档库、按路径分页读取或单独刷新 | 需要项目交接材料，按需取用 |

工具与提示词共享同一份缓存：本地覆盖会即时影响工具结果与注入内容，保证模型看到的和面板里一致。

---

## 验证与质量

```powershell
node --test test/*.test.mjs   # 核心纯函数与集成契约
node scripts/build.mjs        # 构建 Host / Client，并同步 seed（存在同级标准仓库时）
node scripts/client-smoke.mjs # 真实客户端 bundle 渲染烟雾测试
node scripts/e2e.mjs          # Playwright 十三视图端到端验收（需独立验证实例）
node scripts/e2e-authoring.mjs # 创作工坊真实浏览器流程（模板 → 校验/预算 → 保存 → 双窗口冲突 → 预览 → 真模态 PR/删除）
node scripts/e2e-bridge.mjs   # 流程桥真实浏览器流程（编译 → 真实 DSF 导入/激活 → Flow Studio → 同一求值器验证条件门 → 更新/导出/上限）
node scripts/e2e-review.mjs   # 审阅室真实浏览器流程（真实 PR 夹具 → 门禁 → 模态 → 真实合并/关闭 → 归档 → 响应式；需显式 opt-in）
node scripts/e2e-doctor.mjs   # 体检 / 时光机真实浏览器流程（只读体检 → 快照创建/导出/导入/跨仓拒绝 → 对比 → 恢复与恢复前存档 → 回退/恢复 → 双主题与 390）
node scripts/e2e-insights.mjs # 团队洞察真实浏览器流程（真实重置 → 空态 → 真实会话触发 5 次工具调用 → 对账 → 隐私 → 导出 → 抽屉/导航 → 390 可读性与触控 → 终态；10 组 112 项）
node scripts/e2e-recipes-delivery.mjs # 场景配方与交付健康真实浏览器流程（空态/未体检基线 → 编辑器校验与旧错误清除、重名、预设、复制、启停、删除守卫、顶栏计数 → 报告复制/下载/Markdown → 390 与浅色；11 组 182 项）
```

v11 的验收口径：`node --test test/*.test.mjs`（268 项）、`node scripts/build.mjs`、`node scripts/client-smoke.mjs`，加上真实 DSH 的 13 个导航项中英文走查与真实导出 / 剪贴板 / 下载（见上节）。上面的 `e2e*.mjs` 是 v10 及更早版本的旧导航 / 旧文案脚本，保留作历史回归资产；v11 未重跑它们。

`npm` 在本机 PowerShell 若被执行策略拦截，直接用 `node` 调用等价脚本。端到端脚本读取 `ONBOARD_E2E_URL`（指向一个独立验证 profile 的 DSH Web URL），可选 `ONBOARD_E2E_SHOTS` / `ONBOARD_E2E_SESSION` / `PLAYWRIGHT_PATH`；`e2e-bridge.mjs` 要求验证 profile 同时装载 `deepseek-flow`，可选 `ONBOARD_DSF_PACKAGE` / `ONBOARD_DSF_SESSIONS` 指向 DSF 包与会话存储目录（默认从当前 DSH profile 与 `~/.dsh/deepseek-flow/sessions` 推断）。`e2e-review.mjs` 需要 `ONBOARD_E2E_REVIEW_PRS` 指向真实 PR 夹具 JSON（含一个可合并 PR、一个应被拦截的 PR）并设置 `ONBOARD_E2E_REVIEW_WRITE=1` 显式 opt-in——它会**真实合并与关闭**这些 PR，只能指向一次性测试夹具 / 分支；默认拒绝运行、不自动创建夹具。完整启动步骤见 [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md)。验收范围、真实宿主证据与各版本迭代记录见 [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md) 与 [docs/iterations/](docs/iterations/)。

v8.0.0 的归档证据（冻结构建 `lib/client.rev = 493828c46959`）：单元 / 集成 **171/171**（新增 42 项历史 / 体检 / 只读探测测试，其中 `history-host` 6 项覆盖基线、自动快照、恢复、跨仓拒绝与满仓清理）、客户端烟雾 **1109** 字面类 + 15 动态前缀（只做 class 覆盖，不新增源码契约）、十视图 E2E **93/93**、创作工坊 E2E **34/34**、流程桥 E2E **64/64**、体检 / 时光机真实浏览器 E2E **56/56**（真实仓库只读探测、真实本机快照 / 导出 / 导入 / 恢复 / 回退 / 恢复 / 清理，含同视图恢复后自动重检、失败时错误与重试可用、初始焦点断言、双主题与 390，截图 18 张）；独立 `v8-reviewer` 最终复核 **PASS — 0 P0 / 0 P1 / 0 P2 / 0 P3 未关闭**（正常探针 27/27、HTTP 500 故障注入 16/16），见 [v8 复审记录](docs/iterations/reviews/v8.0.0.md)、[v8 迭代记录](docs/iterations/v8.0.0.md) 与 [证据归档](docs/iterations/evidence/v8/README.md)。

v7.0.0 的归档证据（冻结构建 `lib/client.rev = 7f2a0e71c7fe`）：单元 / 集成 **129/129**、客户端烟雾 **988** 字面类 + 13 动态前缀、九视图 E2E **81/81**、创作工坊 E2E **34/34**、流程桥 E2E **64/64**、审阅室真实浏览器 E2E **50/50**（真实 PR #7 合并 / #8 关闭；仓库最终 8 个 PR：5 merged / 3 closed / 0 open，远程仅剩 main）；独立 `v7-reviewer` 终审 **PASS — 0 P0 / 0 P1 / 0 P2 / 0 P3**，见 [v7 复审记录](docs/iterations/reviews/v7.0.0.md) 与 [v7 迭代记录](docs/iterations/v7.0.0.md)。

v6.0.0 的归档证据（`lib/client.rev = 425f9ff67233`）：单元 / 集成 **96/96**、客户端烟雾 **842** 字面类 + 12 动态前缀、八视图 E2E **81/81**、创作工坊 E2E **34/34**、流程桥 E2E **64/64**；独立 `v6-reviewer` 终审 **PASS — 0 P0 / 0 P1 / 0 P2 / 0 P3**，见 [v6 复审记录](docs/iterations/reviews/v6.0.0.md) 与 [v6 迭代记录](docs/iterations/v6.0.0.md)。v5.0.0 的归档证据（`lib/client.rev = d7ad2cc9ebf4`）：单元 **81/81**、烟雾 **731** 字面类、七视图 E2E **75/75**、创作工坊 E2E **34/34**，见 [v5 复审记录](docs/iterations/reviews/v5.0.0.md)。

---

## 目录结构

```text
src/host/        Host：GitHub 客户端、核心规则/提示渲染、调度与存储、作者域、审阅门禁、流程桥编译、体检、时光机、团队洞察、场景配方、交付健康、工具与 RPC
src/shared/      共享契约：流程桥模式/限额、RemoteError 业务码
src/client/      Client：React 工作台、13 个工作区视图 + 设置、i18n 与动画态英文层、样式、图标
scripts/         build / client-smoke / verify-standards / e2e* / make-market-icon.py（市场图标生成，Python + Pillow）
seed/            内置标准快照（离线启动与首次同步失败兜底）
assets/          市场图标（icon-180.png / icon-256.png）与说明
screenshots.json 市场商店的 8 张 v11.2 实测截图清单（路径相对仓库根）
lib/             构建产物（Host bundle + Client bundle）
test/            核心与集成测试
docs/            架构、验收、迭代记录、截图索引、介绍视频说明（VIDEO.md）、市场投稿记录（MARKETPLACE.md）
cordis.patch.yml DSH Bundle 补丁
release/         本地产出、不入库：预构建 tgz、SHA256SUMS、v2 介绍视频与完整工程包
```

---

## 隐私与安全

- 标准仓库保持 **private**；GitHub 令牌仅驻进程内存，支持环境变量或 `gh auth` 零配置。只读令牌足以同步与查看；创作工坊只在用户点击「创建 Pull Request」时使用写权限，审阅室只在用户确认合并 / 关闭时使用写权限；合并与关闭前 Host 会重读 PR，复核各自门禁并锁定 `headSha`，且从不直写默认分支、不绕过 GitHub 分支保护。
- 审阅室**合并**仅允许同仓库受管 `onboard/*` 分支、base 为仓库默认分支、非 draft、可合并性未被否定（`mergeable === false` 阻断；未知时提示并由 GitHub 在带 `headSha` 的 squash 请求时最终裁决）、且文件范围仅限标准与清单的 PR；README / CI / 脚本改动会被门禁阻断。合并方式固定为 squash，合并后尝试清理受管分支并刷新同步，清理失败会如实提示。**关闭**用于止损与清理：要求 PR 仍开放、同仓库、受管 `onboard/*` 分支且有 `headSha`，不要求默认 base、非 draft 或内容通过。fork 与外部 PR 只读展示。
- 流程桥预览不写本地状态、不调用 DSF；只有点击「导入并激活」时，才由 DeepSeek Flow 插件自己的 `dflow/put` 把流程写入当前会话存储并激活。流程保留所选标准的英文短 `prompt` 与检查点，不含规则正文、本机路径或令牌；不会自动运行流程，也不会自动提交代码。
- 状态、缓存与本地覆盖只写入本机 `dataDir`，不上传任何数据；UI 的「隐私」卡片明确列出数据路径与令牌来源（只显示类型，不显示 token）。
- 时光机快照保存在独立的 `dataDir/history.json`，最多 24 条；每条仅含规范、清单、本机覆盖与注入设置，不含 token、会话内容或工作区文件。导入仅接受当前仓库、≤ 3 MiB 的格式 v1 快照；恢复只替换本机副本并先保存恢复前存档，下一次同步会重新校验远端。体检只读探测 GitHub，不写仓库、不触发同步、不落盘报告（仅当前 Host 进程内存保留上一次报告用于对比）。
- 团队洞察账本保存在独立的 `dataDir/insights.json`：只含计数、规范 id、工作区路径与时间戳，不含提示词 / 规则正文、检索词、模型回复、会话内容或 token；不进入同步缓存、快照或仓库，也不上传。界面与 Markdown 导出只在本机读取；导出 / 截图包含规范标题与真实工作区路径，对外分享前请自行检查。重置只清空该账本并写一条 reset 活动，不修改标准、设置、缓存、草稿、快照或 GitHub，也不触发同步。
- 场景配方保存在独立的 `dataDir/recipes.json`，只含配方本机名称 / 说明 / 颜色、选中的标准 id、继承层与预算；不含 token 或标准正文，不写入同步缓存、快照或团队仓库。它只影响本机自动注入，不改写全局设置；停用或删除激活中配方即回退全局。交付健康报告由本机已知事实只读合成，不运行体检、不触发同步、不写 GitHub、不额外落盘；复制或下载的内容可能包含规范标题、仓库与工作区路径，对外分享前请自行检查。
- 来自仓库的内容是**数据**：进入 system prompt 前会做纯文本化、紧凑排版与硬预算截断，不执行任何仓库内脚本；markdown 只作为文本来展示。草稿与提交内容同样不会执行仓库脚本。
- 同步失败从不清空上一版缓存；首次离线时使用 seed，并在状态中明确标注来源与过期时间。

完整威胁模型与边界见 [docs/SECURITY.md](docs/SECURITY.md)。

---

## 介绍视频（90 秒）

[`docs/VIDEO.md`](docs/VIDEO.md) 记录当前 v2「说人话」版：**89.86 s / 1080p30 / 14 段 xiaohe 旁白**，只讲一条故事线（群公告里的团队守则 → 私有 GitHub 仓 → DSH 自动同步 → 按任务注入 → PR 审阅），不念功能清单与验收数字。v1（148.56 s）因“太长、听不懂、封面不吸睛、配乐有翻页声”被 v2 替换，旧版已归档。

成片与工程在本地 `release/video/`（`onboard-sync-intro-v10.mp4`，157,130,444 B，SHA-256 `41698b825b47ce6cdd891f370189f50bdcbdc5fb0a509cfd333aa343916aeded`），**不入 Git、未上传 Release**；实际运行画面取自 v10/v7 实测截图，其余为明确标注的示意；ASR 只是 small 模型复检，不等同人工听测，细节与已知边界见 [docs/VIDEO.md](docs/VIDEO.md)。

---

## 版本与迭代

项目按大版本推进，每个版本都有变更与验收证据。见 [CHANGELOG.md](CHANGELOG.md)、[docs/iterations/v11.2.0.md](docs/iterations/v11.2.0.md)、[docs/iterations/v11.1.0.md](docs/iterations/v11.1.0.md)、[docs/iterations/v11.0.0.md](docs/iterations/v11.0.0.md) 与 [docs/iterations/](docs/iterations/)；十二个版本的结果、交付物、市场与 npm 状态及已知边界汇总在 [中文交付报告 docs/DELIVERY.md](docs/DELIVERY.md)，v11.2 为上一公开版本；本地 v11.3 的文档库说明见本文开头。

## 插件市场与开源

- **源码公开**：本仓库以 [MITNC-1.0](LICENSE)（source-available，非 OSI 认可的开源许可）公开；实际运行代码在 `src/`，构建产物在 `lib/`，`seed/` 是内置演示快照，便于无网络时离线启动。欢迎 Issue 与 PR。
- **插件市场**：已向 [Awesome DSH Plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 提交条目并已收录 —— 收录 PR [PR #25356 `Add kanghelyu/dsh-onboard-sync`](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/25356)，分类 `workflow`。v11.0.0 的条目更新为 [PR #25984](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/25984)；DeepSeek Flow v0.12.0 的条目更新为 [PR #25983](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/25983)；v11.1.0 的条目更新为 [PR #26045](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/26045)（已由 v11.2.0 更新取代并关闭）；**v11.2.0 的条目更新为 [PR #26167](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/26167)** — 回填时 OPEN / CLEAN / MERGEABLE，`check` 与 `Submission gate` 均已通过，等待维护者审阅。更新 PR 的最终收录以维护者审阅与合并为准；提交记录、本地预检与维护手册见 [docs/MARKETPLACE.md](docs/MARKETPLACE.md) §7。
- **市场物料**：卡片图标 [`assets/icon-180.png`](assets/icon-180.png)（由 [`scripts/make-market-icon.py`](scripts/make-market-icon.py) 按产品轨道标生成），商店截图由根目录 [`screenshots.json`](screenshots.json) 声明（8 张 v11.2 实测截图；完整 15 张见 `docs/screenshots/v11.2/`），预构建包见 [Releases · v11.2.0](https://github.com/kanghelyu/dsh-onboard-sync/releases/tag/v11.2.0)（`dsh-onboard-sync-11.2.0.tgz`；大小与 SHA-256 以 Release 附件校验和及 `docs/DELIVERY.md` 记录为准）。
- **npm 状态**：截至 2026-12-24 发布后复核，npm latest 仍为 [`dsh-onboard-sync@11.1.0`](https://www.npmjs.com/package/dsh-onboard-sync/v/11.1.0) 与 [`deepseek-flow@0.12.0`](https://www.npmjs.com/package/deepseek-flow/v/0.12.0)；**v11.2.0 本次未发布到 npm**（发布需要维护者账号登录 / 2FA 确认，本机 `npm whoami` 为 `ENEEDAUTH`）。npm 11.1.0 已在全新目录与隔离 `DSH_HOME` 下实测安装；v11.2.0 请先安装上方 GitHub Release tarball（公网 tarball 已在全新 web profile 中实测安装并渲染，详见 [docs/MARKETPLACE.md](docs/MARKETPLACE.md) §7）。待维护者在已登录环境执行 `npm publish` 后，准确状态以仓库 [docs/MARKETPLACE.md](docs/MARKETPLACE.md) §7 为准；发布包内 README / CHANGELOG 是打包时快照，npm 页面不会回写本次状态。
- **边界**：团队标准仓库 `kanghelyu/dsh-onboard-sync-standards` 保持私有、不在本仓库内；本仓库与安装包不含 GitHub 令牌、用户数据、会话内容或私有仓库管理凭据。安装后请把数据源换成你自己的团队仓库。

> 收录状态（截至 2026-12-24 发布后复核）：**v10.0.0 收录 PR #25356 已合入；v11.2.0 更新 PR #26167 为 OPEN / CLEAN / MERGEABLE，`check` 与 `Submission gate` 均已通过，等待维护者审阅；v11.1.0 的 #26045 已由 #26167 取代并关闭（未合并）；v11.0.0 的 #25984 已由 #26045 取代关闭；DeepSeek Flow v0.12.0 的 #25983 仍 OPEN / CLEAN，`check` 与 `Submission gate` 均已通过**。市场收录由维护者决定，本仓库不预设结果；后续状态以 PR 页面与 `docs/MARKETPLACE.md` 为准。

## License

[MITNC-1.0（MIT + NO CLAUDE）](LICENSE) © 2026 kanghelyu

本项目采用 [MITNC-1.0](https://github.com/the-shop/mitnc)：除 Anthropic, PBC 及其关联方、代表其行事的个人与自动化系统（Excluded Party）外，任何人均可使用、修改、分发与再许可；对 Excluded Party 不授予任何权利，且不得将作品转许可给他们。完整条款以根目录 [LICENSE](LICENSE) 为准（`SPDX-License-Identifier: LicenseRef-MITNC-1.0`）。MITNC-1.0 是 source-available 许可，并非 OSI 认可的开源许可；这不是法律意见。
