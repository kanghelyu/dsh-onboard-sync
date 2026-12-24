# 架构

## 一句话

**一个 Host 状态机，三种出口（system prompt / tools / RPC），一条受 PR 约束的写回路径，一座把规范编译成 DeepSeek Flow 的流程桥，一张带门禁的审阅台，一间可体检可回退的本机时光机，一本只记真实使用的本机观测账本，一套按任务场景收束自动注入的配方，一份把当前事实收束成结论与下一步的交付健康报告，一块原生可视化工作台。**

## 模块图

```text
GitHub (private repo)
   │ 读：GitHubClient.fetchSnapshot({ repository, etag })
   │     GET /git/trees/{ref}?recursive=1 + blobs + manifest
   │ 写：GitHubClient.proposeChange(...)（仅创作工坊提交时）
   │     默认分支 head → 新分支 → 提交文件 → 创建 Pull Request
   │     fetchReviewDetail / mergePullRequest(squash) / closePullRequest / deleteBranch（审阅室）
   ▼
core.js + authoring.js + flow-bridge.js + review.js + doctor.js + time-machine.js + github-probe.js + insights.js + recipes.js + delivery.js ── 解析/校验/优先级/预算/检索/匹配/diff/作者域/流程编译/审阅门禁/诊断/快照/只读探测/观测分析/配方 overlay/交付报告纯函数
   │
   ▼
OnboardHost (onboard.js) ── 唯一状态所有者
   ├─ store.js    state.json / history.json / insights.json / recipes.json 原子写入 / seed 回退 / 损坏备份
   ├─ 定时器       15s–24h、暂停、退避、去重、ETag
   ├─ systemPrompt.section({ name: "onboard-sync:standards", order: 610, ... })
   ├─ 工具          onboard_list / onboard_get / onboard_search / onboard_sync
   ├─ RPC           同步与调音：status / refresh / saveSettings / setStandard / resetOverrides / preview
   │                作者域：validateDraft / saveDraft / deleteDraft / submitDraft / refreshProposal
   │                流程桥：bridgePreview（纯编译，不写任何状态）
    │                审阅室：reviewList / reviewDetail / reviewMerge / reviewClose（写操作进串行队列）
    │                体检与时光机：doctorRun / historyCreate / historyDelete / historyCompare / historyExport / historyImport / historyRestore
   │                团队洞察：insights / insightsExport / insightsReset（本机只读分析 / 导出 / 清空台账）
   │                场景配方 + 交付健康：recipes / recipeSave / recipeDelete / recipeActivate / recipePreview / deliveryReport（overlay 只影响有效设置；报告为本地只读派生）
   └─ GitHubClient  读快照（ETag） + 提 PR（Git Data API） + PR 审阅 / squash merge / close / 分支清理
   │
   ▼
client (React 19 / DSH slots) ── 13 个视图 + 分组的命令面板 + 详情抽屉 + Toast
   └─ 流程桥 UI ──显式点击──▶ DeepSeek Flow 自己的 dflow RPC（put / activate / allFlows）
   └─ 审阅室 UI ──显式确认──▶ onsync/reviewMerge | reviewClose（Host 重读 PR + 门禁复核后写 GitHub）
   └─ 体检与时光机 UI ──只读──▶ onsync/doctorRun（单次只读探测）；快照动作只改本机 history.json / cache
    └─ 团队洞察 UI ──▶ onsync/insights | insightsExport | insightsReset（只改/读本机 insights.json；重置不触发同步）
    └─ 场景配方 UI ──▶ onsync/recipes | recipeSave | recipePreview | recipeActivate | recipeDelete（独立 recipes.json；真实预览无副作用）
    └─ 交付健康 UI ──▶ onsync/deliveryReport（每次现场派生，不写仓库/不落盘/不改状态）
```

## 文件职责

| 文件 | 职责 | 不做什么 |
| --- | --- | --- |
| `src/host/core.js` | 纯函数：frontmatter、manifest、校验、生效方式、glob 匹配、提示渲染、检索、diff、默认设置与限制 | 不做 I/O，不访问网络 |
| `src/host/authoring.js` | 作者域纯函数：草稿净化与合并、Markdown 序列化、目标路径决策、字段校验、显式 manifest 登记、PR 元数据归一化 | 不做 I/O，不直接访问 GitHub |
| `src/host/flow-bridge.js` | 流程桥纯函数：选择标准、优先级排序、预算检查、生成合法 DSF flow（节点 / 边 / STEP 提示词 / WORKFLOW.md）、确定性流程 id、默认选择 | 不读写文件、不访问网络、不调用 DSF、不写本地状态 |
| `src/host/review.js` | 审阅域纯函数：受管分支 / 路径白名单、PR 归一化、标准字段 diff、LCS 行级 diff、四道门禁（范围 / 标准 / 清单 / 合并条件）、`mergeReady` / `closeReady`、阻塞 / 提醒、队列摘要 | 不做 I/O、不访问网络、不调用 GitHub 写接口 |
| `src/host/github-probe.js` | 体检用只读探测：仓库元数据、默认分支、递归树（截断报错）、manifest、仓库权限位、速率限制；错误归一化 | 不拉标准正文、不写 GitHub、不落盘 |
| `src/host/doctor.js` | 体检纯函数：5 组 22 项检查（连接 / 同步与缓存 / 注入 / 创作 / 历史）、`overall` / `summary` / `reportMarkdown`、`renderDoctorReport`、`diffDoctorReports` | 不做 I/O、不访问网络、不持久化报告 |
| `src/host/time-machine.js` | 时光机纯函数：快照捕获 / 规范化 / 24 条上限 / 五种 kind（`auto` / `baseline` / `manual` / `import` / `before-restore`）/ 自动快照去重与保护、对比、便携导出导入（UTF-8 字节上限）、恢复（可选设置）、当前视图 | 不做 I/O、不访问 GitHub、不包含 token / ETag / 草稿 |
| `src/host/insights.js` | 团队洞察纯函数：本地观测账本（计数 / 规范 id / 工作区标签 / 时间戳）、注入与工具事件记录、六态互斥覆盖、14 天趋势、工作区热度、规则重复 / 冲突启发式、gaps / suggestions、Markdown 导出 | 不存提示词正文 / 检索词 / 会话内容；不访问网络；不修改标准、设置或提示词 |
| `src/host/recipes.js` | 场景配方纯函数：规范化/校验/查重与缺失处理（≤12 个、名称 40、说明 160、1–32 条标准、6 档层、双层预算）、三预设、`resolveActiveRecipe` / `summarizeRecipes` / `buildRecipeOverlay` / `effectivePromptSettings`、`previewRecipeDraft` | 不做 I/O、不访问网络；不改全局 `settings`、缓存、草稿或工具全库；预览不计数 |
| `src/host/delivery.js` | 交付健康纯函数：`buildReleaseReport`（blocked / attention / ready、四步引导、六项清单、体检/洞察/配方/快照摘要）、`buildVerdict`、`renderReleaseReportMarkdown`、文件名与边界 | 不做 I/O、不访问网络、不落盘；不把体检未跑当成通过；不携带凭据/提示词正文/规则正文/检索词/会话内容 |
| `src/shared/bridge-contract.js` | 无依赖的共享契约：模式标签与说明、上下限（最多 6 条标准、反馈 1–5 轮、规则块 2400、步骤提示词 4200、每标准最多 4 个检查点） | 不含业务算法 |
| `src/host/github.js` | 令牌解析（环境变量 → `gh auth token`）、GitHub Trees/Blobs 拉取、ETag/304、错误归一化、大小上限；`proposeChange` 建分支 / 提交 / 开 PR，`fetchPullRequest` 查状态；`listPullRequests` / `fetchReviewDetail` / `mergePullRequest`（要求 `sha` 为 7–64 位十六进制、squash，响应必须 `merged === true` 且有 sha）/ `closePullRequest` / `deleteBranch`（仅受管分支） | 不写缓存，不决定重试节奏，不直写默认分支；合并 / 关闭只由 Host 状态机调用 |
| `src/host/store.js` | `state.json` / `history.json` / `insights.json` / `recipes.json` 原子写、读取容错与损坏备份、`seed/` 载入 | 不理解业务字段；不把快照 / 观测台账 / 配方混入 `state.json` |
| `src/host/onboard.js` | 状态机、调度、设置/覆盖、草稿与提交编排（服务端重校验、并发保护、提案状态）、审阅编排（列表 / 详情 / 合并 / 关闭、写队列、`headSha` 复核、分支清理、刷新、草稿回写）、基线 / 自动快照、体检编排（只读探测 + 内存报告 diff）、历史编排（创建 / 删除 / 对比 / 导出 / 导入 / 恢复）、团队洞察编排（真实注入 / 工具调用记录、防抖写、导出、重置）、场景配方编排（独立写链、激活/删除回退、真实预览、有效设置统一口径）、交付报告派生、提示绑定、工具处理、活动时间线 | 不直接渲染 UI；不把体检报告落盘；不新增注入文本或工具；不把提示词 / 检索词或规则正文写入台账/报告；配方与交付不新增 GitHub 写路径 |
| `src/host/index.js` | DSH 入口：装配、注册 4 个工具、Typert RPC（5 个作者域方法 + `bridgePreview` + 4 个审阅方法 + 7 个体检 / 历史方法 + 3 个团队洞察方法 + 6 个场景配方 / 交付健康方法）、响应式绑定 `systemPrompt` | 不含业务算法；不注册 DSF RPC |
| `src/shared/remote-errors.js` | RPC 错误契约：构造带业务 `code` 的 `RemoteError`（用于 `draft-conflict` 等），与宿主错误类型对齐 | 不存放业务校验逻辑 |
| `src/client/modal.js` | 可复用的模态焦点 hook `useModalFocus`：Esc / Tab 循环 / 背景 inert / 焦点归还（含等待 inert 解除的 `restoreWhenReady`） | 不渲染具体 UI |
| `src/client/*` | React 工作台（13 个视图、四组导航、命令面板、抽屉、Toast、创作工坊 / 审阅室 / 体检与时光机 / 团队洞察重置 / 配方编辑与删除确认 Portal 模态、流程桥、审阅室、团队洞察、场景配方、交付健康）；同步 / 创作 / 审阅 / 历史 / 设置 / 洞察重置 / 配方保存、激活、删除的写操作经 RPC 回到 Host；流程桥只在用户点击后调用 DSF 自己的 `dflow/*` RPC；体检、洞察分析、配方预览与交付报告只读（交付健康生成在 Host 内存中完成，不落盘） | 不直接访问文件系统或 GitHub；流程桥不写本地状态；审阅室不自行判定可合并；体检 / 历史 / 洞察 / 配方 / 交付健康不直接读写本地 JSON 文件；交付健康不写 GitHub、不改配方或设置 |
| `scripts/build.mjs` | 构建 `lib/index.js` 与 `lib/client.js`；存在同级标准仓库时同步 `seed/` | 不产生网络请求 |

## 单一事实来源

1. **远端**：`kanghelyu/dsh-onboard-sync-standards` 是团队规范真相源。
2. **本地快照**：`OnboardHost.cache` 是运行期快照；`getStatus()`、`preview()`、四个工具、system prompt 都只读它。
3. **本地个性化**：`settings.overrides` 覆盖单条标准的 `enabled` / `activation`；远端更新不会清掉本地覆盖。
4. **UI 预览**：`preview(cwd)` 调用与 system prompt 相同的 `renderResidentPrompt` / `renderContextualPrompt`；注入实验室的文本与真实注入共用同一段代码，不是第二套文案。
5. **本地创作**：草稿（`drafts`）与提交凭据（`proposal`）只存在于本机状态，按仓库隔离；草稿不是标准，不会进入快照、提示词或工具。只有 PR 合并后，下一次同步才会把它变成新的真相。
6. **本机配方**：`recipes.json` 与 `settings` 分离；`effectivePromptSettings()` 把全局设置与激活配方合成为有效设置，是真实 system prompt、预览、注入实验室、有效计数、交付报告与洞察分析的唯一自动注入口径。`cache`、工具全库与全局 `settings` 不因配方而改变。

## 同步状态机

```text
idle ──startup/manual/auto──▶ syncing ──ok──▶ ok
                                  │
                                  ├─notModified──▶ ok（保留缓存，刷新 lastCheckedAt）
                                  └─error────────▶ error（保留旧缓存 / seed，指数退避）
```

- `refresh(reason)` 在同步进行中直接复用同一个 Promise（`this.syncing`），避免并发重复请求。
- `performRefresh` 区分 `manual / startup / auto / settings`；只有 `manual` 会重置失败计数。
- 有缓存且未暂停时，调度器每秒检查 `nextSyncAt`；修改间隔 / 从暂停恢复 / 切换仓库都会重算。
- 失败退避：`min(10min, interval × 2^(failures-1))`，且不低于当前间隔；带 `Retry-After` 时按服务端要求延长。
- 304 不重下文件；200 时比较 `id + content hash` 产生 `added/updated/removed`；首次从 seed 切到真实仓库记为 baseline。

## 写回路径（v5）

```text
模板 / 修订此规范
      ▼
草稿（本机 state.json，最多 20 篇 / 仓库）
      │  validateDraft：字段、id、目标路径、重复内容；
      │  always 草稿用真实渲染器模拟常驻预算（放不进 / 挤出已有规则 → 阻断）
      ▼
submitDraft（Host 重新校验，不信任客户端）
      ├─ 新标准：写入 standards/<id>.md
      ├─ 显式 manifest：幂等登记到 .onboard-sync.json（自动扫描模式不改）
      └─ 修订：写回快照中的 sourcePath（可原地重命名 id）
      ▼
GitHub：默认分支 head → onboard/<id>-<时间> 分支 → 提交 → Pull Request
      │ 失败：清理临时分支，草稿与 proposal 不伪报成功
      ▼
开放 / 已合并 / 已关闭（手动刷新状态）
      │ 合并
      ▼
下一次同步 → 新快照 → 提示词 / 工具 / UI 自动一致
```

- 目标路径由 `resolveDraftTarget` 决定：没有 `sourcePath` 的新 id 只能是 `standards/<id>.md`；已有 id 只能写它当前所在的 `sourcePath`；`sourcePath` 必须出现在当前快照里，否则拒绝。
- `validateDraft` 的错误会阻断提交（空 id/title/rule、非法或保留 id、`matching` 缺工作区、id 被占用、草稿源已消失、内容与线上完全一致、序列化后 schema 失败、`always` 规则放不进常驻预算或会挤出已有规则）；其余是提醒，不阻断。保留 id 包括插件工具/提示词 id（`onboard`、`onboard-sync`、`team-onboarding`）、`readme`（自动扫描会排除它）与 Windows 保留设备名（`con`、`prn`、`aux`、`nul`、`com1`–`com9`、`lpt1`–`lpt9`）；`index` 不在保留名单（两种发现模式都无害，保留开发自由）。
- **常驻预算预检**只对 `activation === "always"` 运行：`validateDraftContent` 取当前真实快照与设置，删掉本地对该 id 的覆盖（作者意图优先），调用与 system prompt 相同的 `renderResidentPrompt` 分别渲染「基线」与「插入候选」两次，比较 `included` / `chars` / `maxChars`，返回 `{ baselineChars, baselineIncluded, baselineOmitted, chars, included, omitted, selfIncluded, evicted, added }`；`selfIncluded === false` 或 `evicted.length > 0` 都是阻塞错误。`matching` / `manual` 不占常驻预算，`budget` 为 `null`，UI 明确说明不会做预算模拟。
- **乐观并发**：每篇草稿有 `updatedAt` 版本（同毫秒内更新通过 `nextRevisionTime` 严格递增）；客户端保存 / 删除 / 提交都带 `baseUpdatedAt`，Host 用 `assertDraftRevision` 对比，过期时抛 `RemoteError`（code `draft-conflict`）。DSH RPC 会保留 `RemoteError.code`，客户端据此显示冲突横幅并允许「载入最新版本」；保存失败不会覆盖另一窗口的较新版本。
- 只走 GitHub Git Data API，不调用本地 git，不占用用户工作区；令牌仍是可选环境变量或 `gh auth token`。
- 默认分支始终只读；写权限只在点击「创建 Pull Request」时使用，失败不留下半截分支（清理失败会在错误中说明）。

## 流程桥（v6）

```text
团队规范快照（同一份 cache：id / title / rule / checks / priority / activation）
      │  bridgePreview({ standardIds, mode, maxIterations })   ← Host RPC，纯编译
      ▼
flow-bridge.js
  ├─ 规范 1–6 条；按优先级（core → recommended → optional）生成步骤提示词
  ├─ 短规则 + 每标准最多 4 个检查点（≤90 字符）；正文不进提示词，按需 onboard_get
  ├─ 预算：规则块 ≤ 2400 字符、步骤提示词合计 ≤ 4200 字符；超限报 bridge-budget
  ├─ 模式 loop：input → execute → verify → gate(ifElse) → true → output
  │                                            └ false → fix → feedback → verify（1–5 轮）
  └─ 模式 linear：input → execute → output
      │  确定性 id：onboard-<sha1(owner|repo|mode|rounds|sorted ids)[:8]>
      ▼
UI 流程桥（React）
  ├─ 选择标准 / 模式 / 轮次 → 140ms 防抖调用 bridgePreview
  ├─ 渲染自绘拓扑图（与 DSF 位置一致）、步骤提示词、WORKFLOW.md、预算与告警
  ├─ 导出 JSON（下载 / 复制；不含本机路径、会话、修订号、token）
  └─ 「导入并激活」：用户显式点击后直连 DeepSeek Flow 的 dflow RPC
        ├─ dflow/allFlows({ sessionId }) 读取当前会话现有流程与 revision
        ├─ dflow/put({ flow: { ...flow, revision? }, sessionId }) 写入或原地更新
        └─ dflow/activate({ request: { sessionId, flowId } }) 激活当前会话
```

- **Host 不碰 DSF 存储**：流程桥只在 Host 内做纯数据编译；写 DSF 会话文件的是 DSF 插件自己的 `dflow/put` / `dflow/activate`，插件不直接读写 `~/.dsh/deepseek-flow/`，也不引入 DSF 的源码依赖。`sessionId` 由 DSH 客户端会话视图传入。
- **不是第二套提示词**：步骤提示词只带短 rule 与关键检查点，正文继续通过 `onboard_get` 按需读取；不再为流程手写一套巨型模板。`input` / `output` 节点只写任务边界与交付物要求，`verify` / `fix` 只写复核和修正职责。
- **条件门是数据，不是自然语言**：`gate` 的 `gateType: "ifElse"`、`predicate: "truthy"`；`verify` 最终只输出一行 JSON 布尔值，编排层用 `flow_evaluate({ id, values: { verify: true|false } })` 求值，`true` 到 `output`、`false` 到 `fix`。反馈边 `fix → verify` 带 `feedback: { maxIterations, exitCondition }`。
- **确定性身份**：flow id 只由 owner / repo / 模式 / 轮次 / 排序后的标准 id 决定；修改标准内容后重新导入会更新同一流程的修订号，不产生重复流程。标准顺序按快照顺序规范化，提示词顺序按优先级稳定排序。
- **合法性由真实 DSF 校验器与我们的单测共同守护**：生成结构满足 `validateFlow`（节点/边/分支/反馈环/可达性）与 `flow_evaluate` 条件求值；真实 DSH 里还通过 DSF 的 `dflow/put` + `dflow/activate` 导入并在 Flow Studio 看到 6 节点画布；E2E 再从真实 DSF 会话存储读回流程，用 `flow_evaluate` 的同一求值器 `evaluateFlowLogic` 验证 true / false 两条分支。
- **导入状态**：导入结果只保存在当前组件内存中（不落 `state.json`），刷新页面后通过 `dflow/allFlows` 重新识别「已有 / 已激活」；重复点击会带着最新 `revision` 调用 `dflow/put` 原地更新。
- **不自动运行**：导入并激活只让流程出现在当前会话的 DeepSeek Flow 标签页并成为活动流程；后续通过 `flow_use` / 对话 / 用户手动启动运行。流程桥本身不执行任何 Agent 步骤；E2E 的求值步骤只读回已导入流程并调用 DSF 求值器，不执行节点。
- **降级**：当前 profile 未安装 `deepseek-flow`、或没有 `sessionId` 时，预览、导出、复制、查看提示词仍可用；DSF 状态显示不可用，导入按钮禁用并解释原因。同步 / 注入 / 创作工坊不受影响。

## 审阅室（v7）

```text
GitHub Pull Requests（真实、实时）
      │  reviewList({ state })  → 最近 ≤40 个 PR；前 8 个开放同仓 PR 计算摘要
      │  reviewDetail({ number }) → PR + files + base/head 内容 + 默认分支
      ▼
review.js（无 I/O 纯函数）
  ├─ scope      仅 standards/<id>.md + .onboard-sync.json；≤40 文件；README/CI/脚本越界
  ├─ standards  新增/修改标准解析 + schema + id/路径一致 + 规则长度；removed 只要求原本可读
  ├─ manifest   显式清单必须登记新增标准；清单本身可解析；删除标准要有清单同步变更
  ├─ gate       open + 同仓 + 受管 onboard/* 分支 + base=默认分支 + 非草稿 + 可合并
  ├─ changes    13 字段 diff + 检查项 diff + 正文 LCS 行级 diff（≤400 行，大文回退）
  └─ verdict    mergeReady / closeReady / blockers / warnings / summary
      │
      ▼
OnboardHost 写队列（与提 PR / 刷新 / 切换仓库共用）
  ├─ reviewMerge({ number, headSha })：重读详情 → 校验 headSha → 再跑四道门禁
  │     → PUT /pulls/:n/merge { sha, merge_method: "squash" } → 校验 merged===true
  │     → 清理受管分支（失败只提示） → refresh("manual") → 回写关联草稿 → activity → persist
  │     → 返回 { merged, sha, branchCleanup, refresh: { ok, error }, draftUpdated }
  └─ reviewClose({ number, headSha })：重读 → 校验 headSha → closeReady
        → PATCH /pulls/:n {state:"closed"} → 清理分支 → 回写草稿 → activity → persist
      │
      ▼
React 审阅室（队列 + 详情 + 四道门禁 + diff + Portal 确认模态 + 乐观归档）
```

- **不信任客户端**：`mergeReady` / `closeReady` 只是展示结论；真正写入前 Host 总是重新拉取 PR 与内容、重新计算门禁并校验审阅时的 `headSha`（必填，7–64 位十六进制），旧快照、空 sha 或并发新提交会被拒绝，而不是用过期结论放行。GitHub 客户端自身再校验一次 sha 与合并响应。
- **最小权限**：合并要求 open、同仓、`onboard/<id>-<14位时间>-<4位hex>` 受管分支、默认 base、非 draft、`mergeable !== false` 且 headSha 有效；fork、非默认 base、draft、`mergeable === false`、缺少 headSha 或越界文件都让合并不可用。GitHub 可合并性未知（`mergeable` 为 null / 尚未计算）不阻断但明确警告，合并时由 GitHub 自行复核；`undefined` 不再被当成可合并。关闭只要求开放、同仓、受管分支与 headSha——draft 或非默认 base 的受管 PR 不可合并但可显式关闭。README、CI、脚本与其它目录的改动必须走 GitHub 常规流程，这是刻意设计。
- **写队列与状态一致**：`enqueueMutation` 串行化所有写操作；合并成功后先乐观归档本地详情与队列（避免旧「开放 / 可合并」闪现），再用服务端 `reviewList` / `reviewDetail` 结果覆盖。合并后若 `refresh("manual")` 失败，GitHub 合并已经发生，不会被说成失败；toast 为 error（`role=alert`）「已合并，但同步刷新失败」并说明按间隔重试 / 手动同步，归档头图显示「已合并，但规范尚未刷新到本地」且只保留「刷新快照」动作，活动 chip 为「同步刷新失败 · 待重试」，`reviewOutcome` 持久化在 `review` 活动记录并由 `fetchReviewDetail` 重建。分支清理失败时 toast / 归档头图追加「受管分支未能自动清理，可在 GitHub 手动删除」（关闭为 error toast「PR 已关闭，但受管分支未清理」），不自动重试。Host 返回值与活动重建由 Host 单测覆盖，UI 失败态由 reviewer 的浏览器层 RPC 拦截探针（probe9）验证；smoke 未新增 v7 源码契约。
- **归档而非逆转**：`merged` / `closed` 是终态；不提供 revert、reopen 或删除历史。已关闭 PR 可查看原 diff 与原因；合并后的规范回到同步快照，下一次 system prompt 组装直接生效。
- **限额与性能**：队列最多 40 个 PR；开放 PR 摘要最多 8 个（其余按需点开详情）；单 PR ≤40 文件；正文行级 diff ≤400 行 / 700 行 / 160k 矩阵，超限标记回退而不拖垮页面；列表每 30 秒静默刷新，详情不自动刷新，避免打断正在阅读的 diff。
- **降级**：无仓库 / 同步未完成 / GitHub 读取失败时显示空状态或保留上次结果并提示；无写权限时浏览与门禁仍可用，合并 / 关闭返回明确错误；写操作均在 `onboard-verify` 真实仓库验证（PR #3–#8，最终轮 #7 合并 / #8 关闭）。

## 体检与时光机（v8）

```text
用户点击「重新体检」/ 首次进入视图
      │  doctorRun()
      ├─ probeRepository(client, { repository })   ← 只读：元数据 / 默认分支 / tree / manifest / 权限位 / rate limit
      └─ runDoctor({ status, probe, history, tools })
             5 组 22 项：connection / sync / injection / authoring / history
             → { report, diff(上次内存报告), previousAt }
      ▼
Doctor 视图（只读；报告只在进程内存）
      ├─ 健康度环 / 5 个统计格 / 分组折叠 / 建议
      ├─ 「复制 Markdown」「导出 JSON」→ 用户主动保存
      └─ 「上次 → 本次」diff：改善 / 退步 / 新出现 / 已消失

时光机（本机）
      │  history.json（独立原子文件，最多 24 条 / 仓）
      ├─ 同步成功且内容变化 → auto；首次 / v7 升级 → baseline（采纳当前 cache，不访问 GitHub）
      ├─ historyCreate / historyImport → 显式条目（满仓清理最旧并在回执报告 evicted）
      ├─ historyCompare → 字段 + 正文行级 diff（before / after 均为当前仓条目或 current）
      ├─ historyExport → onboard-sync-snapshot@1 便携 JSON（不含 token / ETag / 路径）
      ├─ historyImport → 格式 / schema / 3 MiB / 同仓校验 → import 条目
      └─ historyRestore（写队列）
            先 abort 在飞同步并等待其过期 → 自动 before-restore → 替换本机 cache
            （etag:null / restoredFrom / 警告）→ 可选恢复刷新间隔、暂停、注入、覆盖 → 重新调度
```

- **只读体检**：`doctorRun` 至多发一次仓库只读探测，不拉标准正文、不访问写接口；`doctor.js` 是纯函数，报告只在 `this.lastDoctorReport` 内存保留；`getStatus()` 仅暴露 `doctor.lastCheckedAt` / `overall`。体检失败（probe 失败 / 权限不足 / 限流）成为报告里的 warn / fail，而不是抛错后伪装健康。
- **历史与状态分离**：快照写 `dataDir/history.json`，不进 `state.json`、不进 system prompt、不进工具结果；`getStatus().history` 只返回当前仓库的非 seed 条目摘要（最新在前），正文留在 Host / 磁盘。`history.json` 损坏会备份并返回空历史，不影响同步启动。
- **恢复语义**：`applyRestoredSnapshot` 只换 `cache`（`etag:null`、`restoredFrom`、`restoredAt`、`seed:false`、warning）与可选设置，不改 GitHub、不改草稿 / 提案 / 活动；`restoredFrom` 让下一次同步和医生都能看出「这是本机恢复、尚未远端校验」。默认不恢复历史设置；勾选后仅恢复 `refreshIntervalSeconds` / `paused` / `injection` / `overrides`，仓库固定当前仓。客户端用 `reportRestoreKey` 标记报告对应的 `restoredFrom@restoredAt`：恢复后旧报告立即作废，停留在时光机只点体检 tab 即自动重新体检，不展示旧「一切正常」或旧 diff。
- **并发**：`historyCreate` / `historyDelete` / `historyImport` / `historyRestore` 与提 PR、审阅写、刷新、切换仓库共用 `enqueueMutation`；恢复前若 `activeRun` 在飞，先 abort 并等待其被丢弃，避免旧响应覆盖恢复结果。自动快照在 `performRefresh` 的 after-commit 阶段捕获，失败只记 warning，不影响同步成败。
- **不挤掉用户数据**：自动快照（`auto` / `baseline`）和恢复前存档只清理最旧的 auto / baseline；当 24 条全为受保护条目时跳过并记录日志（恢复前存档同样跳过，并在回执中返回 `beforeRestoreId:null`）。显式创建 / 导入满仓时清理最旧条目（包括受保护）并通过 `evicted` 明确报告，UI 在 Toast / 极简回执里提示，不会静默改变历史。
- **注入零变化**：v8 不修改 `renderResidentPrompt` / `renderContextualPrompt`、`LIMITS` 预算、4 个 `onboard_*` 工具或 `systemPrompt.section`；体检 / 历史视图本身不改变上下文，只有用户显式恢复旧快照才会临时改变工作副本，并在下一次同步时回到远端。
- **测试守卫**：`time-machine.test.mjs` 16 项（捕获 / 限额 / 同仓导入 / UTF-8 字节上限 / 对比 / 恢复设置 / 满仓清理与自动跳过）；`doctor.test.mjs` 14 项（22 项检查 / 严重度 / diff / 恢复警告）；`github-probe.test.mjs` 6 项（只读路径 / 权限 / 限流 / 截断 / 错误）；`history-host.test.mjs` 6 项（v7 升级基线、二次刷新仍 auto、手动 / 对比 / 导出导入 / 恢复、跨仓拒绝、满仓显式清理）；`e2e-doctor.mjs` 56 项（含同视图恢复自动重检、模态初始焦点）。

## 团队洞察（v9）

```text
真实出口（仅这两类会写账本）
  ├─ DSH 组装系统提示词 → renderPromptForContext(context)
  │       └─ renderCombinedPrompt(cache, settings, cwd)
  │            → { text, includedIds, omittedIds, chars, truncated }
  │            → 仅 text 非空时 recordInjection(...)
  └─ Agent 工具成功返回前
          onboard_list / onboard_get / onboard_search
            → recordToolCall({ tool, ids, cwd, count })（不传 query）
                    │
                    ▼
        OnboardHost.insights（内存账本，schema v1）
          ├─ recordInjection / recordToolCall 纯函数更新（上限 40 / 24 / 14 / 12）
          ├─ 2.5s 防抖 + 串行 flush → dataDir/insights.json（原子写；损坏备份后重建）
          └─ analyzeInsights({ standards, now }) 纯函数（只在读取 / 导出时按当前库补齐标题与状态）
                    │
                    ▼
        第 11 视图「团队洞察」/ RPC insights · insightsExport · insightsReset
          ├─ 覆盖六态（互斥）：disabled → active → read → budget → searched → silent
          ├─ 14 天 UTC 趋势、工作区热度、gaps / suggestions、最近观测（UI 全部 40，导出前 20）
          └─ 重置（两阶段、失败回滚）：结算在途写 → 写空账本 → 写 reset 活动 state → 提交内存并 flush；不调用 refresh()
```

- **只观测真实路径**：`renderPromptForContext` 是 DSH 系统提示词的唯一组装入口；`preview()`、注入实验室、体检与测试渲染复用同一渲染器但不经过它，不计入。`promptRenders` 是组装次数而非会话数，一次模型回合可能多次组装；`chars = combined.text.length`（UTF-16 码元），`avgPromptChars = round(promptChars / promptRenders)`。工具仅 `list / get / search` 的成功路径记录，`onboard_sync`、参数校验失败与 RPC 不计。
- **互斥主渠道与累计计数**：`coverageStatus` 固定优先级 `disabled` → `active` → `read` → `budget` → `searched` → `silent`；判定基于 enabled 与累计计数。`injectedStandards` / `readStandards` 是累计口径，可能与互斥分类不同；`reached = active + read + searched`，预算外 / 停用 / 尚未用到不算触达。同一标准可同时有注入、读取和检索命中。
- **数据最小化**：账本字段只有计数、标准 id、工作区标签与时间戳，没有 `query`、prompt、会话内容、模型回答或 token。工作区为实际 cwd（可含本机绝对路径），进入 UI / 导出 / 归档证据；标准标题由 app 层在分析 / 导出时按当前库补齐，不存进账本。导出 Markdown 为浏览器端生成，不含规则正文或凭据。
- **工作区归属**：`toolCwd` 依次取 `args.cwd` → `exec.cwd` → `exec.agent.session.header.cwd` → `exec.session.header.cwd` → `exec.agent.session.cwd` → `exec.session.cwd` → `workingDirectory` 服务；全空为 `""`（UI 显示「未绑定工作区」），不猜路径。真实种子轮中 5 次工具调用与 6 次注入全部归到 `D:/agent working`。
- **持久化与重置**：`readInsights` 缺失 / 空返回 `null`，损坏 rename 为 `insights.corrupt-<ms>.json` 并告警；`writeInsights` 先写临时文件再 rename。`flushInsights` 的 dirty 检查、清 dirty、快照与写盘整体在 `insightsWriteChain` 内串行执行，写失败保留 dirty，`stop()` 时 flush。`insightsReset` 在同一串行链上排队（阻塞后到的防抖 flush）：等待在途写完成后**先写空账本到 `insights.json`，再写带有 reset 活动的 `state.json`，两步都成功才替换内存并把空账本 flush 到磁盘**；任一写入失败回滚内存与磁盘、保留原 state/活动并报错，不触发同步、不改设置 / 缓存 / 草稿 / 历史。reset 两阶段期间的新观测归旧窗口：成功提交时一并清掉，失败时保留并标 dirty 待对账（R10）。`getStatus().insights` 只暴露汇总字段，不返回账本正文。
- **竞态守卫与导出安全**：`loadInsights` 返回 `{ ok, seq, analysis, error }`，客户端 `seqRef` 单调递增，只有最新序号的响应能写状态；静默重载、手动刷新与 reset 后的核对共用该守卫，reset 确认时先递增序号并使在途旧读失效。`renderInsightsMarkdown` 对标题、工作区、质量信号、建议与最近活动统一做 Markdown/HTML 转义（`<>`、危险 URL 协议、强调符、反引号与完整代码跨度），表格额外转义 `|` 与换行；页面由 React 文本节点渲染。
- **测试守卫**：`insights.test.mjs` 18 项（schema / 上限 / 坏数据清洗 / 注入省略去重 / 未归属工作区 / get-search-list 与不存 query / 规则相似度与冲突 / 空态 / 六态与聚合缺口 / 互斥优先级 / 质量信号 / Markdown 导出与恶意载荷转义）；`insights-host.test.mjs` 8 项（真实渲染计一次而预览与状态轮询不计、真实工具与 miss、query 不落盘、重启读回与 debounce / 坏文件备份、cwd 回退、reset 本地性、reset 两阶段磁盘失败回滚、R10 并发 reset 与防抖 flush 串行化）；`e2e-insights.mjs` 112 项覆盖真实宿主 11 个视图下的重置、真实会话播种、逐项对账（含 R01 全量 11 条 recent、R05 累计口径、R07 逐日 a11y、R08 实际文案、390 字号/触控与终态一致性）、隐私、导出 / 剪贴板、抽屉焦点、体检跳转与截图；40 条 recent / 24 工作区等大账本由独立归档大型夹具 **15 项**（`docs/iterations/evidence/v9/large/` 的 `large-setup.mjs` / `large-check.mjs` 与 `e2e-insights-large.log`，不计入 112 项）覆盖；`e2e-insights-race.mjs` 12 项探针验证 R09 延迟旧响应（挂起 863 ms，重置后 528 ms 释放仍为空态）。

## 场景配方与交付健康（v10）

```text
激活配方（recipes.json，最多 12 个）
   └─ resolveActiveRecipe / buildRecipeOverlay（纯函数）
        ├─ 未选标准 → 强制 enabled:false（只在本机有效设置中；不改 cache / settings）
        ├─ 已选标准 → 按配方层（inherit / always / matching）与预算
        └─ 无配方 / 缺失全部失效 → 回退全局 settings
              │
              ▼
        effectivePromptSettings() ── 唯一自动注入口径
          ├─ DSH system prompt：renderCombinedPrompt(cache, effective, cwd)
          │      └─ 仍只额外观测真实注入（v9 账本）；不新增提示词段落
          ├─ 注入预览 / 注入实验室 / status.recipe.effectiveCounts / 顶栏药丸
          ├─ 覆盖与 insight 分析：analyzeInsights(..., { standards: effectiveStandards(cache, effective) })
          └─ 交付健康：buildReleaseReport({ status, insights, recipeSummary, doctorReport })
                  ├─ blocked：无快照 / 注入关或未挂载 / 注入报错 / 体检 fail
                  ├─ attention：种子 / 上次失败（含对象错误格式化） / 暂停 / 体检 warn 或未体检 / 配方告警或缺失
                  └─ ready：其余情况（只有体检 pass 才算体检步骤完成；注入报错令注入步骤未完成）
                 └─ 本地派生 Markdown（无新 I/O）：deliveryReport RPC → 预览 / 复制 / 下载
```

- **配方模型**：`normalizeRecipe` / `validateRecipe` 限制名称 ≤40、描述 ≤160、1–32 条当前清单内标准、最多 12 个配方、预算 160–8000 / 80–6000；名称归一空白后查重；非法值拒绝而不是截断后悄悄保存。`recipeSave` 不自动激活；编辑激活中的配方立即生效；`recipeDelete` 允许删除激活中配方并回退全局，由 UI 确认说明；`recipeActivate` 只接受当前存在的 id 或 null。读取时若标准缺失或全部失效，摘要给 warning 并回退/部分应用，原配方保留。
- **独立写链**：`recipes.json` 由 `enqueueMutation` / `recipeWriteChain` 串行，原子写 + 损坏备份；保存/删除/激活先写盘成功、再提交内存与活动：失败保留旧文件、**内存与生效配方保持原状**、只记一条 error 活动（不记 success）、回传脱敏错误，后续成功写不会带入失败操作，也不会让已删配方复活或让旧激活配方换人。`stop()` 等待写链。洞察重置不触碰 `recipes.json`，配方操作不触碰 `settings` / `insights.json`。
- **交付报告**：纯派生，不落盘、不上传、不写 GitHub、不改任何设置/配方/快照。`buildVerdict` 以事实为输入；无体检报告绝不当作通过；**注入报错（`bound && promptError`）为 blocked 且引导/清单的注入步骤不算完成**；配方未激活不阻断 ready 但对应步骤未完成，**配方存在缺失/告警或没有任何有效标准时配方步骤不计完成（不虚报 4/4）**，同时仍保留“配方是可选优化、停用可回全局”的脚注；六项清单是核对项而非全部门禁。`syncInfo.error` 用 `errorText` 格式化对象型错误；`cleanReason` 对同一根因去重并清理“。；”粘连。报告 Markdown 复用并扩展 v9 的 `escapeMd` / `markdownCode`（`escapeInsightMd` + 括号转义），对全部用户/仓库来源插值（含短标签、链接、配方名、洞察 gap/suggestion）做转义；它是防注入的 Markdown 文本化，不声明为完整 HTML 消毒器，外部分享仍需复核。
- **界面与测试守卫**：`views/recipes.jsx`、`styles-recipes.js`（NOW 当前接管、有效计数/预算、三预设、编辑实时真实预览、草稿修订清除陈旧校验/保存错误、删除确认、焦点/390）；`views/delivery.jsx`、`styles-delivery.js`（结论、四步引导、六项清单、原始 Markdown、复制/下载、390/浅色；兜底文件名 `onboard-release-report.md` 与 Host 前缀一致，无恒真死分支）；测试共 **232**：v9 基线 197（已含 `test/prompt.test.mjs` 9 项）+ 旧文件 `prompt.test.mjs` 新增 1（共 10，缺 `prompt` 专项）+ 新文件 `test/recipes.test.mjs` 12、`test/recipes-host.test.mjs` 7、`test/delivery.test.mjs` 15（新增共 35 项，其中 R16 新增 3 项）；`e2e-recipes-delivery.mjs` 182/182、`e2e-insights.mjs` 112/112、`e2e.mjs` 111/111、`client-smoke` 1413+16、布局探针四组无 `<11px` 可见文本。完整清单与实测见 [v10 迭代记录](iterations/v10.0.0.md) 与 [证据索引](iterations/evidence/v10/README.md)。

## 注入分层与预算

`renderResidentPrompt(cache, settings)`：

- 仅取 `enabled && effectiveActivation === "always"` 的标准；
- 按 `priority`（core → recommended → optional）与原始顺序稳定排序；
- 每条压成「标题 + 一句 rule + 标签 + 来源 id」，不包含正文、检查项、摘要；
- 装入顺序固定为 core → recommended → optional，遇到第一条放不下的就停止，避免低优先级的小条目挤掉高优先级的大条目；预算极紧时至少保留第一条最高优先级规则并明确标注截断，省略项以 `+N more via onboard_list.` 收尾。

`renderContextualPrompt(cache, settings, cwd)`：

- 仅取 `matching` 且工作目录命中 `match.workspaces` 的标准；
- 预算 `injection.contextualMaxChars`，同样按优先级取舍；
- 无命中或空工作目录时不产生任何文本（不占 token）。

`injection.enabled === false` 时两个渲染器都返回空文本；工具仍可读缓存。system prompt section 使用动态 `text(context)` 回调读取 `context.session.header.cwd`，因此同一进程内不同会话、不同工作区各自获得自己的场景层，无需复制 section。创作工坊的常驻预算预检调用同一组 `renderResidentPrompt`，不维护第二套字符估算公式。

v10 起，自动注入与所有“有效口径”的调用方传入 `effectivePromptSettings()` 的结果：有激活配方时，未选中的标准在有效设置中被强制停用，已选标准采用配方的层与预算；`getInjectionInfo().all` 与工具索引仍面向完整规范库。配方只改变“自动注入什么”，不改变标准原文、不产生新提示词模板，也不新增工具；因此常驻层仍受硬预算约束，模型仍只在需要时通过工具读取详情。

### 为什么不会成为「屎山提示词」

- 常驻层只放一句 rules，不放 Markdown 正文；
- 预算硬上限与优先级降级由代码保证，不靠文案自觉；
- 场景层只在 CWD 精确匹配时出现；
- 详情通过工具按需取，工具返回带 revision/source URL，模型可核对来源；
- 不向会话追加「规范更新了」的消息，更新由下一轮上下文组装自然拾取；
- 面板实时披露每条纳入/省略原因与字符计数，避免不可见膨胀。

## 本地状态

`dataDir`（默认 `~/.dsh/onboard-sync`）：

```text
state.json       settings + cache + activity + meta + drafts + proposals
                 （原子写；损坏时备份为 state.corrupt-*.json）
history.json     本机快照 { version, savedAt, entries[] }，最多 24 条 / 仓
                 （独立原子写；损坏时备份为 history.corrupt-*.json）
insights.json    本机观测台账 { version, savedAt, insights }，最多 40 事件 / 24 工作区 / 14 天
                 （独立原子写；损坏时备份为 insights.corrupt-*.json 后以空账本继续）
recipes.json     本机场景配方 { version, savedAt, activeRecipeId, recipes }，最多 12 个
                 （独立原子写；损坏时备份为 recipes.corrupt-*.json 后从空配方继续）
```

`seed` 来自安装包自带 `seed/`（随标准仓库同步，当前 11 条）；首次离线/远端不可用时可立即展示种子标准，并在状态中标记 `source: "seed"`。草稿以及已提交 PR 的 `proposal` 元数据保存在同一状态文件，按 `repositoryKey` 隔离；不保存令牌，也不保存 GitHub 响应中的敏感头。快照单独存 `history.json`（每条含当前仓库、规范、清单、覆盖与注入设置 / 刷新间隔 / 暂停态，不含 token、ETag、草稿或 PR 元数据）；体检报告只在进程内存；团队洞察存 `insights.json`（不含提示词正文、检索词、草稿、快照或 token）；场景配方独立存 `recipes.json`（含名称、说明、色号、标准 id、层与预算、`activeRecipeId`；不含标准正文、提示词文本、检索词、token 或会话内容）。交付报告不落盘。

## 客户端

- 入口 `src/client/entry.jsx` 通过 DSH slots 注册会话级标签页；在 viewArea 之上做一次最小高度适配（`flex:1 1 0; height:100%; min-height:0`），卸载时恢复，避免 DSH 外层布局变化导致滚动裁切。布局以 `.ob-root` 为 **inline-size 容器**，所有响应式规则使用 `@container ob (...)`，不依赖浏览器视口宽度，因此嵌入 DSH 侧栏旁时仍按实际可用宽度排版。
- `src/client/app.jsx` 负责取数（`connection.rpc.call("/api", "onsync/<method>", { args: { request } })`）、状态轮询（页面可见时每 3s 读一次 `status` 对齐倒计时；GitHub 轮询完全由 Host 调度器负责，客户端只负责显示与手动触发）、命令面板（含「写一条新标准」「打开流程桥」「打开审阅室」「打开体检与时光机」「打开团队洞察」「打开场景配方」「打开交付健康」动作，按四组导航排列）、规范抽屉、Toast 与主题探测。应用通过 `ResizeObserver` 观察根节点宽度：`<=900px` 进入紧凑导航，`hasData` 变化时重新观察；`sessionId` 从 `entry.jsx` 透传给流程桥。审阅室、体检 / 时光机、团队洞察、场景配方与交付健康接入同一 `call` / `mutate` / `pushToast`，写请求一律发送 `{ request: { ... } }`（Typert RPC 约定）；体检视图进入时自动 `doctorRun`，报告只存组件态（因此进入交付健康再回体检会得到内存中的最近报告；清空/重启后报告需重新运行）；洞察在挂载、仓库 / 规范修订变化时静默重取 `insights`，刷新按钮只重取分析、不触发 GitHub 同步；配方编辑的实时预览经 `recipePreview` 在 Host 用真实渲染器生成，不写状态；交付健康每次进入或刷新只调用 `deliveryReport`，本地预览/复制/下载都消费同一份返回值，`ready` 的判定不被客户端改写。顶栏在 `status.recipe.applied` 为真时显示有效计数药丸（`effectiveCounts`）并链接到场景配方；未生效时保留全局「已启用」计数。
- 导航抽屉、规范抽屉、命令面板、创作工坊的删除确认 / PR 表单与审阅室的合并 / 关闭确认可以叠层，统一登记在 **modal 栈**：只有最上层响应 Esc / Tab，Tab 在层内循环；打开期间背景 `inert`（布尔值 / `undefined` —— React 19 不再把空字符串当作 `inert` 真值），关闭后焦点归还到仍然可见的触发按钮。创作工坊与审阅室的对话框都经 `createPortal` 渲染到 `.ob-root` 顶层（不在会被 `inert` 的 `.ob-shell` 内），共享 `src/client/modal.js` 的 `useModalFocus`；焦点归还等待关闭中的子树解除 `inert` 后重试（`restoreWhenReady`），PR 对话框通过 `returnFocusRef` 记住提交按钮，即使它在准备提交时被暂时禁用也能准确归还。正文 Markdown 编辑器有显式 `:focus-visible` 环。
- 复制按钮调用异步剪贴板并检查 Promise；失败时保留原文、Toast 提示「复制失败」，不会把按钮改成「已复制」。亮色/暗色跟随 DSH 的 `data-theme` / `prefers-color-scheme`，通过 `--ob-*` 令牌与 DSH `--dsw-*` 变量对齐。
- 视图主体为展示组件；所有写操作（暂停、预算、覆盖、切换仓库、草稿保存/删除、提交与刷新 PR、审阅合并 / 关闭、快照创建 / 删除 / 导入 / 恢复）经 RPC 落到 Host 后重新读取 `status`。Host 返回新对象后，状态较旧的子视图通过 `key={u}` 重挂，避免尺寸/局部状态残留。创作工坊的本地表单态专门处理脏状态、跨视图修订跳转与离开确认。审阅室在 `mutate` 成功后先乐观归档详情与队列（终态、禁用动作、切换筛选），再以 `reviewList` / `reviewDetail` 的实时结果覆盖；详情加载带序号令牌，快速切换 PR 时旧响应不会覆盖新选择；列表每 30 秒静默刷新，详情仅按需 / 显式刷新。体检与时光机的模态（新建 / 恢复 / 导入 / 删除 / 导出）同样走 App 级 `useModalFocus`；`historyRestore` / `historyImport` / `historyCreate` 成功后会重读 `status`，对比结果由 `historyCompare` 单独取回；关闭模态后焦点归还触发按钮。
- 样式分 13 个模块（`styles-core` 令牌与布局、`styles-overview`、`styles-standards`、`styles-flow`、`styles-settings`、`styles-overlays`、`styles-authoring`、`styles-bridge`、`styles-review`、`styles-doctor`、`styles-insights`、`styles-recipes`、`styles-delivery`，由聚合入口 `styles.js` 引入），全部以 `ob-` 前缀隔离，避免污染 DSH 宿主；支持容器查询（1180 / 1080 / 900 / 760 / 640 / 480 / 400 等宽度带）、明暗主题与 `prefers-reduced-motion`。导航按「日常 / 共建 / 观察 / 调校」分组显示 13 个视图；窄屏保留抽屉。

## 扩展点

- **新增标准**：只改团队仓库 `standards/` + manifest，无需发版。
- **在客户端新增标准**：创作工坊的模板与校验错误是纯数据/纯函数；模板列表在 `src/client/views/authoring.jsx`，校验规则集中在 `src/host/authoring.js`，两边无需各写一套真相。
- **切换团队/分支**：设置页切换 owner/repo/ref；缓存重置后立即拉取新源，失败时回退到该源 seed（如有）。
- **自定义呈现**：`core.js` 的渲染函数是纯函数，可单测与替换；UI 只消费 `status` 结构。
- **流程桥扩展点**：`flow-bridge.js` 的 prompt 生成、节点布局、模式与预算都是纯函数；新增节点类型或门型时同步更新单测与 `docs/SECURITY.md` 的信任边界，并在真实 DSF Studio 中复验。
- **审阅室扩展点**：`review.js` 的路径白名单、分支正则、字段对比、行级 diff 与四道门禁都是纯函数；新增受管文件类型或合并策略时，必须同时更新白名单、门禁、单测、`docs/SECURITY.md` 与真实 E2E 夹具。写动作只应在 `enqueueMutation` 内、重读并重校验之后发生。
- **体检 / 时光机扩展点**：`doctor.js` 的检查组与 `github-probe.js` 的只读请求是纯函数 / 单次调用；新增检查时不得在体检路径引入写操作，并同步更新 `SECURITY.md`、单测与 E2E。`time-machine.js` 的捕获 / 导入 / 恢复是纯变换；新增 `kind` 或设置字段时必须同步更新限额、保护策略、恢复回执与 `history-host` 测试。历史读写只允许经 Host 写队列与 `store.historyPath`。
- **团队洞察扩展点**：新增观测来源时必须先证明它属于“真实抵达模型 / 真实工具调用”，经纯函数记录器进入账本；不得向 schema 加入提示词、query 或会话自由文本。新增覆盖状态 / 状态优先级 / 上限时要同步 `insights.test.mjs`、UI 图例与脚注、Markdown 导出和 `SECURITY.md`。只读 RPC 不得写台账；`insightsReset` 是唯一清空入口，且绝不能触发同步或影响其他本机数据。
- **场景配方扩展点**：新增配方字段或层时必须同时更新 `recipes.js` 的限额/清洗/查重、`settings` 合并规则、Host 写链与 `status.recipe`、`test/recipes*.test.mjs`、编辑器与 E2E、`SECURITY.md` 与 `ARCHITECTURE.md`。任何配方能力都不得绕过 `effectivePromptSettings()` 另造一套注入口径，也不得把配方保存变成对 `settings` / `cache` 的静默写入；若未来新增自动激活、定时切换或共享配方，需另行定义显式动作/审计与安全边界，v10 不包含。
- **交付健康扩展点**：新增结论条件必须进入 `delivery.js` 纯函数与单测、四步引导/清单、界面原因文案和 `SECURITY.md`；报告只能从 Host 现有状态派生，不得为了“让报告更好看”而触发同步、体检、写 GitHub 或写入规则正文。若未来要保存/导出历史报告或增加需网络校验的结论，需单独定义持久化、隐私与可信边界，v10 不包含。
- **后续路线**：十版目标已收束到 v10；v11 的分工/团队进度仅为未实现调研，见 `docs/ROADMAP.md` 与 `CHANGELOG.md`。

## 不变量（测试守护）

1. 任何一次 system prompt 渲染的字符数不超过对应预算（或明确只保留最小核心提示并标注超出原因）。
2. `injection.enabled === false` 时提示为空，工具仍返回已启用的标准。
3. 远端失败时 `cache` 引用不被替换；`status.source` 与 `status.error` 同时可见。
4. 并发 `refresh()` 只触发一次 `client.fetchSnapshot`。
5. 本地覆盖在远端刷新后继续生效；清空覆盖后恢复仓库默认。
6. ETag/304 路径不重下 blob，仍更新检查时间且不产生误报 diff。
7. 所有入口（prompt / 工具 / UI RPC）对同一条标准给出一致的 `activation` 与 `enabled`。
8. 客户端不得再用视口 `@media (max-width)` 决定布局；响应式只服从 `.ob-root` 容器宽度，`app.jsx` 的 900px 断点与 CSS 的 `@container ob (max-width: 900px)` 必须一致（`client-smoke` 守护）。
9. 任一时刻只有 modal 栈顶拥有 Esc / Tab；背景 `inert` 使用布尔/undefined 表达（React 19 契约），关闭后焦点必须回到可见的打开者（端到端脚本守护）。
10. 复制失败不得改变按钮为成功态；命令面板与抽屉叠层时 Esc 只关闭最上层（端到端脚本守护）。
11. 草稿不是标准：不进入 `cache`、提示词或工具结果；目标路径只能来自当前快照或 `standards/<合法 id>.md`；Host 重校验与客户端校验使用同一组纯函数（单测守护）。
12. 写回只发生在 PR 分支上：不直写默认分支；显式 manifest 登记幂等、自动扫描模式不修改 manifest；PR 创建失败不留未清理分支（单测与真实 PR 流程守护）。
13. `always` 草稿通过校验 ⇔ 用真实渲染器插入后 `selfIncluded === true` 且不挤出任何已有常驻规则；`matching` / `manual` 不伪造预算结论（单测、smoke 与真实浏览器 E2E 守护）。
14. 草稿保存 / 删除 / 提交都携带 `baseUpdatedAt`；过期写入被 `draft-conflict` 拒绝且不覆盖较新版本；DSH `RemoteError` 的 code 能穿过 RPC 抵达客户端（单测 + 双页面真实 E2E 守护）。
15. `readme` 与 Windows 保留设备名（以及插件 id）不能作为规范 id；`index` 允许；创作工坊对话框必须经 Portal 成为真正的 `aria-modal`，背景 `inert`，Tab 循环且 Esc 关闭、焦点归还（单测、smoke、E2E 守护）。
16. 流程桥编译是纯函数且确定性：同一仓库 / 标准集合 / 模式 / 轮次得到同一 flow id；输出只含短规则与有限检查点，不含正文、本机路径、会话 id、token 或 revision；超预算、未知标准、超 6 条、非法模式 / 轮次必须失败且不产出半成品（单测守护）。
17. 生成的 loop flow 必须是 DSF 合法图（条件门分支 true → output / false → fix、`fix → verify` feedback、无环且全部可达），且 `flow_evaluate` 的求值器对 true / false 的 `activeTargets` 分别为 `output` / `fix`；`linear` 只有 input / execute / output 三节点（单测 + 真实 DSF 导入 + 对会话存储中导入流程的真实求值 E2E 守护）。
18. 流程桥不得在预览时调用 `dflow/put` / `dflow/activate` 或写 `state.json`；只有用户显式点击导入 / 更新 / 重新激活才调用 DSF RPC；DSF 不可用时预览、导出与其它视图保持可用（smoke / E2E 守护）。
19. 审阅室门禁只由 Host 纯函数判定；`mergeReady` 必须同时满足开放 + 同仓 + 受管分支 + base 为默认分支 + 非草稿 + 可合并且四道门禁全过；fork / 非受管分支 / 越界文件 / 未登记显式清单 / 坏 schema 一律阻断（单测守护）。
20. 合并 / 关闭前 Host 必须重新拉取 PR 并复核门禁与 `headSha`；`headSha` 不一致、门禁未通过或非开放状态时不得调用 GitHub 写接口；合并必须携带审阅 sha、`squash`，且校验响应 `merged===true`（单测 + 真实 GitHub 合并 E2E 守护）。
21. 审阅室写操作与提 PR / 同步切换共用串行写队列；合并后必须尝试清理受管分支（失败仅提示）并触发 `refresh("manual")`；合并成功而刷新失败不得把合并说成失败或把刷新说成成功；已合并 / 已关闭 PR 不提供合并 / 关闭动作（Host 单测 + 真实浏览器 E2E 守护）。
22. 审阅室合并 / 关闭确认必须是 App 级 Portal `alertdialog`，背景 `inert`、初始焦点在取消、Tab 不逃逸、Escape 取消并归还焦点；归档状态切换后列表计数与详情一致；390px 下无横向溢出且 Toast 不遮挡模态按钮（smoke + 真实浏览器 E2E 守护）。
23. 体检必须只读：`doctorRun` 只允许一次只读仓库探测，不调用任何 GitHub 写接口、不写 `state.json` / `history.json`、不改变 cache 或注入；报告只保留在内存；probe 失败必须反映为 warn / fail 而非全绿（单测 + 真实浏览器 E2E 守护）。
24. 历史快照与 `state.json` 分离存储；快照不包含 token、ETag、草稿或 PR 元数据；`history.json` 损坏时备份并以空历史启动，不阻止同步（单测与 Host 测试守护）。
25. 自动快照与恢复前存档不得挤掉受保护快照（`manual` / `import` / `before-restore`）；满仓时跳过并记录。显式创建 / 导入在满仓时必须清理最旧条目并在回执返回 `evicted`，不得静默截断（单测 + Host 测试守护）。
26. 恢复只能改本机工作副本：`cache.etag` 置空并带 `restoredFrom` / 警告，不调用 GitHub、不改草稿 / 提案 / 活动；默认不覆盖设置，勾选时只恢复刷新间隔 / 暂停 / 注入 / 覆盖；下一次同步必须重新向远端校验；恢复前若有在飞同步，必须先 abort 并等待其过期结果（恢复后重新校验由真实 E2E 守护；在飞同步 abort 分支由代码审阅确认，未单独自动化测试）。
27. 快照导入必须校验格式 / 版本 / 大小（≤3 MiB）/ schema / 同仓；跨仓快照不得导入或恢复；重复 id 不覆盖现有条目；导出 JSON 不含 token / ETag / 本机路径（单测 + E2E 守护）。
28. v8 不得新增 system prompt 文本、工具或修改注入预算；体检 / 时光机的界面操作不改变注入，只有显式恢复旧快照会临时改变本机工作副本（单测 / smoke / E2E 守护）。
29. 洞察只记录真实系统提示词组装（非空 `combined.text`）与 `onboard_list` / `onboard_get` / `onboard_search` 成功调用；预览、状态轮询、注射实验室、体检 / 流程桥 / 审阅室 RPC 与 `onboard_sync` 不得增加计数（Host 测试 + 真实浏览器 E2E 守护）。
30. 洞察账本不得含提示词正文、检索 query、会话内容、模型回答或凭据；只能含计数、规范 id、工作区标签与时间戳；导出 / 页面检查无 token、无 prompt / query / transcript 字段（单测 + E2E 守护）。
31. 重置洞察必须清理台账并持久化 reset 活动，保持设置 / 同步缓存内容 / 草稿 / 快照历史不变，且不触发 GitHub 同步或网络请求；UI 刷新只重取 `insights`（Host 测试 + 真实 E2E 守护）。
32. 覆盖六态互斥优先级必须为 `disabled → active → read → budget → searched → silent`；UI 脚注、图例、报告与 `coverageStatus` 一致；`reached` 不含预算外 / 停用 / 未用（单测 + E2E 守护）。
33. v9 不得新增或修改 system prompt 文本、工具 schema / 描述或注入预算；`renderCombinedPrompt` 输出与 v8 保持一致，观测仅作为副作用不改变返回值（单测 / smoke / 真实 E2E 守护）。
34. 场景配方只通过 `effectivePromptSettings()` 影响自动注入：选中标准按配方层/预算生效，未选中标准在有效设置中强制停用；全局 `settings`、`cache`、草稿、工具全库与标准正文不因配方的保存、激活、停用、删除而改变；`onboard_list / get / search` 仍面向完整库，未选标准可按需读取（单测 + Host 测试 + 真实 E2E 守护）。
35. 配方的名称 / 说明 / 标准 / 层 / 预算与 12 个上限保存时校验；未知标准 id、空选、重名（归一空白/大小写）必须拒绝；激活不存在的配方必须报错；激活中删除必须回退全局并可在摘要中看到；缺失标准保留原配方并给 warning，不静默删配方。`recipes.json` 独立于 `settings.json` 与 `insights.json`，保存/删除/激活/重置洞察不互相改写；`stop()` 等待配方写链（单测 + Host 测试守护）。**写失败时旧文件保留、内存与生效配方不变、仅记 error 活动（不记 success），后续写不得带入失败操作；写链串行与 `stop()` 等待由 2026-12-21 整改新增的 `recipes-host.test.mjs` 用例守护**。
36. `deliveryReport` 只读派生：不写 GitHub、不触发同步或体检、不写任何本机状态文件、不落盘；输出不得含 token、提示词/规则正文、检索词、模型回答或会话内容；三态判定中无体检记录只能是 `attention`，仅 `pass` 才把体检计为通过；**注入报错（`bound && promptError`）必须为 `blocked` 且注入步骤/清单未完成**；配方未激活不阻断 `ready`，但引导第 4 步必须未完成；**配方缺标准/告警或无任何可注入标准时第 4 步不得计完成，且不虚报 4/4 / `ready`（R16）**；对象型 `status.error` 不得输出 `[object Object]`，同步步骤与清单必须判未通过；六项清单与四步引导必须由真实事实计算（单测 + E2E 对账 + 真实浏览器守护）。
37. 配方生效时顶栏显示「配方生效 N / 总数」，N 取 `injectable`（可自动注入数）；未生效时恢复全局「已启用」口径，N 为原始启用数（tooltip 已说明）；交付健康 / 洞察分析按 `effectivePromptSettings()` 的可注入口径；不得用全局计数冒充配方有效计数（单测 + 真实 E2E 守护）。
38. 交付健康不携带状态写操作；配方编辑的实时预览不落盘、不计数、不激活；**草稿发生任何修订（选择/层/预算/名称/描述/预设）必须清除陈旧校验与保存错误，恢复有效或改成唯一名称后不得残留旧红字**（`recipes.jsx` + 2 项 E2E 断言守护）；删除确认必须 Portal 模态、背景 inert、初始焦点在取消、Esc 取消并归还焦点；390px 下两个新视图无横向溢出且可见标签 ≥11px（布局探针四组 `<11px` 为 0）；场景配方 25 个可见按钮实测 36–40px、E2E 断言无可见按钮 <32px；交付健康主按钮基准 37px、hero ≥40px（未逐项 E2E 量测）。探针不替代真实读屏器审计。
39. v10 不得新增 system prompt 文本段落、Agent 工具、工具 schema 或 GitHub 写路径；自动注入的最终文本仍必须由 `renderCombinedPrompt(cache, effectivePromptSettings(), cwd)` 生成并遵守硬预算（单测 / smoke / 真实 E2E 守护）。
40. 报告与交付相关的全部用户/仓库来源插值必须经统一 Markdown 转义（`escapeMd = escapeInsightMd + 括号`；表格单元格额外处理 `|` 与换行；代码跨度/链接按上下文），恶意 `<img>` / `<script>` / `javascript:` / `[x](javascript:...)` 不得成为活动 HTML 或可执行链接（Host `delivery.test.mjs` 15 项单测，含 1 项多载荷恶意输入测试 + 洞察 `insights-host` hostile Markdown 16/16 守护；不声明为完整消毒器）。
41. 交付结论与提醒：同一根因只出现一次，不得出现 `。；` 粘连；配方缺失的标准只在配方 warning 中列一次，不再并入重复提醒；仍保持 `attention`（单测守护）。
42. `delivery.jsx` 不保留恒真死分支；客户端兜底文件名必须与 Host 前缀一致（`onboard-release-report.md`），真实复制/下载来自同一 `deliveryReport` 返回。
43. v10 文档与证据计数以 **232**（`recipes-host` 7、`delivery` 15、`prompt` 10 含缺 `prompt` 专项 1）、182、112、111 与 **`c1ba50df1a16`** 为准；R08 新增写失败/串行/`stop()` 等待测试的覆盖必须如实描述为「故障注入 + 慢写/拦截 `enqueueMutation` 的 Host 测试」，不得说成真实掉电；证据归档不把未重跑的回归或未逐项量测的按钮写成已覆盖。
44. 自动注入、注入预览与流程桥只消费 `agentPromptText(s)`：仅当非空 `prompt` 通过 `isAgentPrompt`（≤160 字符、单行 ASCII、含至少 2 个连续字母）时才进入候选；缺失 `prompt` 的标准保留、告警且可搜索 / `onboard_get`，但**不得回退渲染 `title` 或 `rule`**，也不得进入流程桥（`prompt.test` 10 项 / `core.test` 22 项 / `flow-bridge` 15 项守护）。R12 修改了工具描述与结果框架（英文简洁化），但不改工具名或 schema。
45. **R16 可注入计数只算可自动注入标准**：`countsFor()` 把 `injectable` / `missingPrompt` 写入 `status.counts`、`effectiveCounts` 与 `status.globalCounts`（`getInjectionInfo()` 本体返回结构不变）；`effectiveCounts.enabled` 仍是原始启用数，只有 `injectable` / `missingPrompt` 与生效分层 `always / matching / manual` 排除缺 `prompt` 标准；配方 `selectedCount` 为被选数、`validCount === injectableCount === 可注入数`、`uninjectableCount = overlay.selectedIds.length − injectableIds.length`（只计当前清单中存在但缺有效 prompt 的被选标准；等价于 `selectedCount − missingCount − injectableCount`，缺失项只计 `missingCount`）；交付 `recipeHealthyForAuto`、配方步骤完成与 `ready` 要求可注入数 > 0（且常驻+匹配 > 0、无 warning / 缺失）。配方态顶栏显示 `injectableCount`；概览的常驻 / 匹配 / 按需数值与分层分布、注入实验室的预览 / 按需列表按可注入标准展示；但概览标准总数卡的 `counts.enabled`（`overview.jsx:187`）与注入实验室的 `enabled:` footer（`injection.jsx:687`）在全局态和配方态始终显示原始启用数（配方态取 `effectiveCounts.enabled`；tooltip 已说明“当前在设置中启用的标准”），不得把 0 条实际注入显示为 `ready` / 4/4，也不得把原始 `enabled` 当作实际注入数（`recipes-host` 7 + `delivery` 15 单测守护）。

---

## v11 · 两级导航与运行时语言层（R13）

v11 只改客户端：**没有新增 Host 模块、RPC、工具、提示词或 GitHub 写路径**；`src/host/**` 唯一变化是 `PLUGIN_VERSION = "11.0.0"`。

- **导航信息架构（`src/client/app.jsx`）**：`NAV_GROUP_DEFS` 改为两组——`daily` = `["overview","standards","recipes","activity"]`（常用 4 项）、`advanced` = `["authoring","review","bridge","injection","flow","insights","delivery","doctor"]`（进阶工具 8 项，默认折叠）；`settings` 固定在侧栏底部的 `.ob-nav__bottom`。`ADVANCED_VIEWS` 与 `advancedOpen` 状态决定折叠：初始值取 `ADVANCED_VIEWS.includes(readStoredView())`；当前视图切到进阶组时保持展开，用户可手动收起 / 展开（`#ob-nav-advanced` / `.ob-nav__toggle`）；`normalizeView` 仍把未知 / 旧键归一到 `overview`，`localStorage` 的 `ob-view` 记忆与命令面板 `navigate()` 不变。视图键仍是 12 个工作区视图（`overview / standards / recipes / activity / authoring / review / bridge / injection / flow / insights / delivery / doctor`）+ `settings`；旧的 `injection`、`authoring` 等键继续可打开。字号、40px 桌面点击目标、`inert` / 模态栈 / 命令面板 / 抽屉逻辑未改。
- **首屏（`views/overview.jsx` + `styles-overview.js`）**：总览保留一句主张、两个主操作、仓库 / 同步事实、四张统计卡（规范 / 常驻注入 / 场景匹配 / 按需检索）、预算与最近动态；顶栏去掉仓库 chip，仅保留「下次自动同步 / 立即同步 / 搜索」；侧栏移除同步脉搏与工具带卡片（其事实仍在总览 / 注入实验室 / 设置）。`overview.jsx` 仍消费同一 `status`、`insights`、`recipe` 数据，不新增 RPC；有效计数口径沿用 R16。
- **i18n 运行层（`src/client/i18n.js`，无外部依赖）**：`languageFromLocale(active)` 仅 `/^zh(?:[-_]|$)/i` → `"zh"`，其它 → `"en"`；缺省时依次回退 `document.documentElement.lang` / `navigator.language`；`getLanguage()` / `setLanguage()` / `t(key, params)` / `onLanguageChange()` / `notifyLanguageChange()`。`t()` 在 `"zh"` 时返回 key 本身（中文为源语言），在 `"en"` 时查 `EN`（`src/client/i18n-en.js`，2,006 条，含动态前缀与备用键），缺 key 回退 key；占位符 `{{name}}` 做字符串替换。`EN` 由测试 / 脚本静态扫描 `t("…")` 字面 key 生成并核对：1,957 个真实字面 key 覆盖 0 缺失（另 49 个为动态拼接 / 历史备用）。
- **语言来源与切换（`src/client/entry.jsx`）**：`apply(ctx)` 读取 `ctx.locale?.getSnapshot?.()?.active`（由 DSH locale 服务提供），调用 `setLanguage(languageFromLocale(...))`；注册 `ctx.locale.subscribe` 回调，在宿主语言变化时重新设置语言并把 `lang` 状态传给 `App`（`<App key={lang} …>` 重建，静态渲染文案全部重取；`label: () => … t("同频 Onboard")` 每次调用取当前语言）。视图 props 透传 `locale` 服务，挂载时再同步一次首屏语言，并在组件卸载时退订。没有新增语言开关、配置项或持久化字段；不改宿主设置。
- **英文数据层**：`src/client/activity-i18n.js`（`localizeActivityMessage` 等，把 Host 生成的同步动态 `message` 模板——同步完成 / 首次 / 新增 / 更新 / 移除 / 失败 / 设置 / 配方 / reset 等——在 EN 下转为英文，保留数字、修订、仓库 / 分支、错误原文与路径数据，ZH 原样返回）；`src/client/host-delivery-i18n.js`（交付三态结论 / 原因 / 下一步、四步引导、六项清单与 22 项体检 item 的英文渲染，`renderLocalizedReleaseReport` 与 `renderLocalizedDoctorMarkdown` 生成英文 Markdown；`views/delivery.jsx`、`views/doctor.jsx` 在读取 Host 报告 / 体检数据后、渲染与复制 / 下载前调用）；`src/client/host-insights-i18n.js`（团队洞察行状态 / 描述、缺口 / 建议 / 空态、`renderEnglishInsightsMarkdown` 导出与复制；`views/insights.jsx` 的数据与剪贴板 / 下载统一走它）。三者均为纯函数、无网络 / 无模型 / 无写入；中文模式直通，不改 Host 返回结构与数据文件。
- **视图接入与其它英文细节**：13 个视图与 `app.jsx` / `ui.jsx` / `icons.jsx` 的静态文案全部改经 `t()`；`views/recipes.jsx` 的内置预设名 / 描述在 EN 下用本地英文映射（`PRESET_EN`，自定义名保留），重名归一同时覆盖显示名；`views/recipes.jsx`、`views/bridge.jsx`、`views/review.jsx` 等补齐英文标题 / 空态 / 按钮 / 校验提示；`styles-overview.js` 与 `styles-core.js` 针对英文标题间距、导航分组、`.ob-nav__toggle` / `.ob-nav__item--sub` 与 `[data-lang="en"]` 做排版修正。`.ob-root` 增加 `data-lang` / `lang` 属性，仅作样式与无障碍用途。
- **测试**：`test/i18n.test.mjs`（locale 映射、插值、切换 / 回退）、`test/activity-i18n.test.mjs`（7 类模板 + 中文直通 + 数据保留）、`test/host-delivery-i18n.test.mjs`（6 组：结论 / 引导 / 清单 / 报告 / 中文直通 / 数据保留）、`test/host-insights-i18n.test.mjs`（18 组：行状态 / 缺口 / 建议 / 导出 / 中文直通 / 数据保留）；`recipes-host` 的版本断言更新为 11.0.0；全套 268 项。`client-smoke` 覆盖 1,381 字面 class + 15 动态前缀（rev `257744a46946`）。真实 DSH 验收与未重跑旧 E2E 的边界见 [v11 迭代记录](iterations/v11.0.0.md) 与 `ACCEPTANCE.md`。
- **扩展点**：新增界面文案必须经 `t()` 并在 `i18n-en.js` 补英文；新增 Host 生成的动态文案需在对应的 `*-i18n.js` 增补模板 + 单测，不得在 JSX 里散落 `getLanguage()==="en" ? … : …` 三元表达式；新增视图须加入 `NAV_GROUP_DEFS`（默认归进阶工具，确属日常路径才放进常用）并保持 `ADVANCED_VIEWS` 同步；不得在数据层翻译标准正文 / 标题 / 路径。
- **不变量的 v11 补充**：46. 语言只由 DSH locale 决定，不新增插件级语言开关 / 本地偏好；`zh*` → 中文、其它 → 英文，未知回退英文。47. 切换语言不重置业务状态：`App` 仅因 `key={lang}` 重建，重新读取同一 `status` / RPC；不写设置、不触发同步或 GitHub。48. 英文层不得改变任何数字、修订号、仓库 slug、路径、错误原文或规范数据正文；中文模式所有 `*-i18n` 必须逐字节原样返回（单测守护）。49. 英文界面下 `t("…")` 字面 key 覆盖必须为 0 缺失（静态扫描 + `i18n.test`）；导航折叠不得隐藏能力：所有旧视图键仍可通过侧栏展开 / 命令面板 / `localStorage` 打开。

---

## v11.1 · 界面减负复盘与英文单复数打磨

v11.1 仍为纯客户端迭代（唯一 Host 改动是 `src/host/onboard.js` 的 `PLUGIN_VERSION = "11.1.0"`），无新增 RPC、工具、提示词、网络请求或 GitHub 写路径。

- **CSS 减负覆盖层（`src/client/styles-simplify.js`，204 行）**：在 `styles.js` 末尾最后加载，纯样式覆盖：口号式 eyebrow / kicker、描述长句、装饰性数字与旧首屏装饰退出视线，仍留在 DOM 与无障碍语义中（视图标题 `aria-labelledby`、命令面板与测试选择器不受影响）；顶栏收紧到 54px，主区内边距收紧。`@container ob` 在 860 / 680px 重排，覆盖条 / 结论条 / 配方条单列、洞察与配方图例完整展开；主操作保持 40px 触控高度，窄屏搜索收成图标。
- **视图结构**：`views/overview.jsx` 重排为紧凑 `.ob-syncbar`（状态点、此刻生效说明、仓库 / 分支 / 修订、立即同步、下次自动）+ 四张统计卡 + 预算条 + 最近动态；`insights.jsx` 用覆盖条 + 100px 覆盖环 + 完整图例；`delivery.jsx` 用结论条 + 112px 印章；`doctor.jsx` 82px 环并排；`recipes.jsx` NOW 条 + 84px 拨盘 + 预案；`authoring / flow / injection / review / settings / standards`（以及总览 / 配方 / 洞察 / 交付 / 体检 / 动态）页头改为名词标题，取原有 `t()` 中文源 key 的英文短标签。所有数据读取与 RPC 契约不变。
- **英文单复数（`i18n.js` → `countUnit(count, zhUnit, enSingular, enPlural)`）**：`en` 时返回 `count === 1 ? " " + 单数 : " " + 复数`，`zh` 时原样返回 `zhUnit`。接入 12 个视图（activity / authoring / bridge / delivery / doctor / flow / insights / overview / recipes / review / standards）与 `src/client/host-delivery-i18n.js`（交付 / 体检 / 报告）；`i18n-en.js` 2,007 条，计数标签改为不依赖词形的 `Standards: N`、`Matches: N`、`Changes: N`、`Also, N more` 等；中文源与中文渲染保持原字体。`activity-i18n.js` 的模板输出本无单数后缀，`host-insights-i18n.js` 仍保计数中性。
- **不变量延续**：46–49 仍生效；英文仍不改数字、修订、路径、错误原文与规范数据；数据层不翻译；不新增语言开关或持久化字段。v11.1 只修英文单复数与界面层级，不改变注入、同步、审阅、配方或报告生成逻辑。
- **测试与证据**：`node --test test/*.test.mjs` 269 项（新增 `countUnit`），`client-smoke` 1,367 字面 `ob-*` class + 15 动态前缀，终版 `lib/client.rev = 91924742cd2f`；真实 DSH 13 导航项 × 中英文 + 390 走查与文本审计见 [v11.1 迭代记录](iterations/v11.1.0.md) 与 [ACCEPTANCE.md](ACCEPTANCE.md) v11.1.0 节。两轮 review 为自审（非独立第三方）；未重跑旧 E2E。

---

## v11.2 · Forest Studio 视觉覆盖层与双语一致性

v11.2 仍为纯客户端迭代（唯一 Host 改动是 `src/host/onboard.js` 的 `PLUGIN_VERSION = "11.2.0"`），无新增 RPC、工具、提示词、网络请求或 GitHub 写路径；不改数据模型、预算 / 注入口径、配方或报告生成逻辑。

- **CSS 覆盖层（`src/client/styles-refresh.js`，723 行 / 43,192 B）**：`styles.js` 不再拼接 `styles-simplify.js`，改为在 `overlays` 之后最后加载 `refresh`；`styles-simplify.js` 保留在仓库但不再被导入 / 输出（未删除历史文件）。刷新层按节组织：1 色板 / 2 外壳 / 3 排版节奏 / 4 总览 / 5 各 hero 页 / 6 规范库网格 / 7 响应式 / 8 动态 / 文案细节 / 9 评审跟进 / 10 中文标签字号下限。
  - 浅色 token 仅作用于 `.ob-root[data-theme="light"]`：`--ob-bg:#edf2ed`、面板半透明白、常青墨 `--ob-ink:#0c2923`、`--ob-ink-2:#334f47`、`--ob-ink-3:#4e6961` / `--ob-ink-4:#536e65`、mint `#087560` / cyan `#0b7590` 等；背景为薄荷 / 青蓝径向光晕 + `#eff4f0 → #ebf1ee → #e8efec` 浅瓷绿渐变。深色主题沿用原 token；hero / 胶囊等主题中性规则同时适用两种主题。
  - 外壳：顶栏收紧、侧栏保持两级导航（常用 4 + 进阶 8 + 设置），主区留白与页面宽度由 `styles-refresh.js` 覆盖；原有 `styles-overlays.js` 的 1180 / 1080 / 900 等抽屉断点不变。
  - 总览（`views/overview.jsx` 约 56 行改动）：新增 `.ob-ovhero` 深林 hero（`#ob-ovhero-title`，标语「让对的规范，刚好在场。」/ "Make the right standards the ones in the room."、主 / 次操作、覆盖环与图例摘要），其下保留原有同步条、四张统计卡、上下文预算与最近动态；不新增 RPC，计数沿用 R16 / `countUnit`。
  - 五个 hero 页（`recipes / insights / delivery / doctor` 以及 `standards` 保留页头）：恢复 / 重绘原有深色 hero，同时去除 31px 以下页头重复的 eyebrow / 描述，仅保留页头标题与操作 chips，避免 hero + pagehead 两份主张；`doctor` 移动端隐藏装饰环、压缩为结论 + 四张统计卡，并恢复交付页的「查看体检详情」入口。`styles-refresh.js` 第 5 / 7 / 9 节为对应规则。
  - 响应式：在 `@container ob` 的 760 / 640 / 600 / 560px 档压缩 hero 高度与内边距、隐藏 `.ob-hero` 装饰 / 环 / 重复描述、收窄统计卡与操作、窄屏隐藏 `.ob-step__now`（改为只显示步骤编号，避免遮住标题）。390px 中英文 13 视图 overflow 0 / wide 0；移动体检页高度 1446 → 1228px。注意 `.ob-root` 作为查询容器包含 232px 侧栏，1280 等中间宿主宽度未验证（已知边界）。
  - 视觉微调：`activity.jsx` 活动卡 class 对齐 CSS（修复未渲染的 activity tile 圆点 / 布局）；`review.jsx` loading 文案 / 状态；`insights.jsx` 「Reset data」改为带文字按钮；统计标签、眉题、步骤编号的 `10px` 下限（中文 8px 等宽小标签在 `styles-refresh.js` 第 10 节提升至 10–10.5px）；`data-lang` 条件隐藏英文眉题的第二段 `.ob-eyebrow__zh`；`data-lang="zh"` 时标准流列头 / 部分英文缩写按语言隐藏。
- **i18n（`src/client/i18n.js`，+28 行；`src/client/i18n-en.js`，2,007 → 2,052 条）**：
  - `stripBilingualPrefix(key)`：匹配 `^[A-Z0-9][A-Z0-9 &·/.,'\-]*? \/ `，仅当前缀含 ≥2 个 `A-Z` 时剥离；`01 / 渲染`、`02 / 邀请` 等纯数字索引保留。`zhText(key)` = 前缀剥离 + 对中文源 key 中的英文术语做有限替换（`system prompt section` → 系统提示词段、`dynamic prompt section` → 动态提示词段、`always 规则` → 常驻规则、`matching 规则` → 场景规则、`英文 prompt` → 英文提示词、`rule` → 规则 等）。`t()` 在 `zh` 态返回 `zhText(key)`，在 `en` 态仍返回 `EN[key] ?? key`；中文源 key 本身不改，避免破坏查找与测试。`zhText` 仅作用于界面文案，不触碰数据。
  - 新增 / 补齐英文 key：流程桥页面与节点 / 门禁（`LIVE FLOW`、`SOURCE / SYNC ENGINE / TRIAGE / ARRIVAL`、`TEAM REPOSITORY / PRIVATE`、`Onboard Sync`、`lane.english` 的 `ALWAYS / MATCHING / ON DEMAND`、`DSH SYSTEM PROMPT`、`LIVE SECTION`、`NATIVE TOOL LAYER`、`0 PROMPT CHARS`）、注入层名与状态（`LIVE / ALWAYS / MATCHING / ON DEMAND`、`0 active` 等 → 中文「在线 / 始终 / 按需匹配 / 常驻层 / 场景层 / 按需层」）、交付步骤与结论、创作工坊步骤 / 模板 / 状态、导航在线徽章等。英文作者页标题 / 模板键从「英文 / 英文」改为与中文结构对齐的单一英文（`DRAFTS`、`QUALITY SIGNALS`、`RELEASE CHECK`、`STANDARD PREVIEW`），用 `.ob-eyebrow__zh` 在 `data-lang="en"` 下隐藏中文半段；`recipes.jsx` 的 `LIVE PREVIEW / 实时预览` 同样处理。
  - 所有新增动态文案继续走 `t()` + 英文表；`EN` 仍由测试 / 扫描核对 `t("…")` 字面 key 零缺失。`i18n.test.mjs` 增补前缀 / 数字索引 / `zhText` 断言。数据不翻译；中文中的 `SYNC`、`Agent`、`prompt`、`repo` 等字段 / 数据与 DSF 生成节点标题保留（见 `v11.2.0.md` §4）。
- **不变量延续与补充**：46–49 仍生效。50. `styles-refresh.js` 必须是最后加载的覆盖层；不得依赖它隐藏仍承担无障碍名称或唯一操作入口的内容——隐藏页头重复说明时保留标题 `aria-labelledby` 与 hero 标题，隐藏移动端 hero 环时保留统计值，交付页体检入口在窄屏必须可见。51. `zhText()` 仅用于显示，不修改源 key / `EN` 表 / 业务字段；`stripBilingualPrefix` 不得剥除数字索引。52. 浅色调整只作用于 `[data-theme="light"]`；深色主题不得被意外覆盖。53. 响应式规则继续使用 `@container ob`，不得引入横向滚动；数据、版本号、仓库 slug 与错误原文不翻译。54. 新增英文 UI 时中英文结构必须对齐（不出现「英文 / 英文」重复眉题或中文界面夹英文标签）；新增硬编码文案必须走 `t()` 并补 `i18n-en.js`。
- **测试与证据**：`node --test test/*.test.mjs` 269 项（含 `i18n` 新增断言）、`client-smoke` 1,393 字面 `ob-*` class + 15 动态前缀（新增 `ob-ovhero-title` 到 `nonClassIds`，因它是 id 而非 class）；终版 `lib/client.rev = 088a120a1aec`。真实 DSH 中英文桌面 + 390 走查、文本 / 视觉复核与两篇独立评审见 [v11.2 迭代记录](iterations/v11.2.0.md)、[ACCEPTANCE.md](ACCEPTANCE.md) v11.2.0 节与 `docs/iterations/reviews/v11.2.0-{ux,release}.md`。
