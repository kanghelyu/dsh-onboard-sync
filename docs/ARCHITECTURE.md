# 架构

## 一句话

**一个 Host 状态机，三种出口（system prompt / tools / RPC），一条受 PR 约束的写回路径，一座把规范编译成 DeepSeek Flow 的流程桥，一张带门禁的审阅台，一块原生可视化工作台。**

## 模块图

```text
GitHub (private repo)
   │ 读：GitHubClient.fetchSnapshot({ repository, etag })
   │     GET /git/trees/{ref}?recursive=1 + blobs + manifest
   │ 写：GitHubClient.proposeChange(...)（仅创作工坊提交时）
   │     默认分支 head → 新分支 → 提交文件 → 创建 Pull Request
   │     fetchReviewDetail / mergePullRequest(squash) / closePullRequest / deleteBranch（审阅室）
   ▼
core.js + authoring.js + flow-bridge.js + review.js ── 解析/校验/优先级/预算/检索/匹配/diff/作者域/流程编译/审阅门禁纯函数
   │
   ▼
OnboardHost (onboard.js) ── 唯一状态所有者
   ├─ store.js    state.json 原子写入 / seed 回退 / 损坏备份
   ├─ 定时器       15s–24h、暂停、退避、去重、ETag
   ├─ systemPrompt.section({ name: "onboard-sync:standards", order: 610, ... })
   ├─ 工具          onboard_list / onboard_get / onboard_search / onboard_sync
   ├─ RPC           同步与调音：status / refresh / saveSettings / setStandard / resetOverrides / preview
   │                作者域：validateDraft / saveDraft / deleteDraft / submitDraft / refreshProposal
   │                流程桥：bridgePreview（纯编译，不写任何状态）
   │                审阅室：reviewList / reviewDetail / reviewMerge / reviewClose（写操作进串行队列）
   └─ GitHubClient  读快照（ETag） + 提 PR（Git Data API） + PR 审阅 / squash merge / close / 分支清理
   │
   ▼
client (React 19 / DSH slots) ── 9 个视图 + 命令面板 + 详情抽屉 + Toast
   └─ 流程桥 UI ──显式点击──▶ DeepSeek Flow 自己的 dflow RPC（put / activate / allFlows）
   └─ 审阅室 UI ──显式确认──▶ onsync/reviewMerge | reviewClose（Host 重读 PR + 门禁复核后写 GitHub）
```

## 文件职责

| 文件 | 职责 | 不做什么 |
| --- | --- | --- |
| `src/host/core.js` | 纯函数：frontmatter、manifest、校验、生效方式、glob 匹配、提示渲染、检索、diff、默认设置与限制 | 不做 I/O，不访问网络 |
| `src/host/authoring.js` | 作者域纯函数：草稿净化与合并、Markdown 序列化、目标路径决策、字段校验、显式 manifest 登记、PR 元数据归一化 | 不做 I/O，不直接访问 GitHub |
| `src/host/flow-bridge.js` | 流程桥纯函数：选择标准、优先级排序、预算检查、生成合法 DSF flow（节点 / 边 / STEP 提示词 / WORKFLOW.md）、确定性流程 id、默认选择 | 不读写文件、不访问网络、不调用 DSF、不写本地状态 |
| `src/host/review.js` | 审阅域纯函数：受管分支 / 路径白名单、PR 归一化、标准字段 diff、LCS 行级 diff、四道门禁（范围 / 标准 / 清单 / 合并条件）、`mergeReady` / `closeReady`、阻塞 / 提醒、队列摘要 | 不做 I/O、不访问网络、不调用 GitHub 写接口 |
| `src/shared/bridge-contract.js` | 无依赖的共享契约：模式标签与说明、上下限（最多 6 条标准、反馈 1–5 轮、规则块 2400、步骤提示词 4200、每标准最多 4 个检查点） | 不含业务算法 |
| `src/host/github.js` | 令牌解析（环境变量 → `gh auth token`）、GitHub Trees/Blobs 拉取、ETag/304、错误归一化、大小上限；`proposeChange` 建分支 / 提交 / 开 PR，`fetchPullRequest` 查状态；`listPullRequests` / `fetchReviewDetail` / `mergePullRequest`（要求 `sha` 为 7–64 位十六进制、squash，响应必须 `merged === true` 且有 sha）/ `closePullRequest` / `deleteBranch`（仅受管分支） | 不写缓存，不决定重试节奏，不直写默认分支；合并 / 关闭只由 Host 状态机调用 |
| `src/host/store.js` | `state.json` 原子写、读取容错与损坏备份、`seed/` 载入 | 不理解业务字段 |
| `src/host/onboard.js` | 状态机、调度、设置/覆盖、草稿与提交编排（服务端重校验、并发保护、提案状态）、审阅编排（列表 / 详情 / 合并 / 关闭、写队列、`headSha` 复核、分支清理、刷新、草稿回写）、提示绑定、工具处理、活动时间线 | 不直接渲染 UI |
| `src/host/index.js` | DSH 入口：装配、注册 4 个工具、Typert RPC（5 个作者域方法 + `bridgePreview` + 4 个审阅方法）、响应式绑定 `systemPrompt` | 不含业务算法；不注册 DSF RPC |
| `src/shared/remote-errors.js` | RPC 错误契约：构造带业务 `code` 的 `RemoteError`（用于 `draft-conflict` 等），与宿主错误类型对齐 | 不存放业务校验逻辑 |
| `src/client/modal.js` | 可复用的模态焦点 hook `useModalFocus`：Esc / Tab 循环 / 背景 inert / 焦点归还（含等待 inert 解除的 `restoreWhenReady`） | 不渲染具体 UI |
| `src/client/*` | React 工作台（9 个视图、命令面板、抽屉、Toast、创作工坊 / 审阅室 Portal 模态、流程桥、审阅室）；同步 / 创作 / 审阅 / 设置的写操作经 RPC 回到 Host；流程桥只在用户点击后调用 DSF 自己的 `dflow/*` RPC | 不直接访问文件系统或 GitHub；流程桥不写本地状态；审阅室不自行判定可合并 |
| `scripts/build.mjs` | 构建 `lib/index.js` 与 `lib/client.js`；存在同级标准仓库时同步 `seed/` | 不产生网络请求 |

## 单一事实来源

1. **远端**：`kanghelyu/dsh-onboard-sync-standards` 是团队规范真相源。
2. **本地快照**：`OnboardHost.cache` 是运行期快照；`getStatus()`、`preview()`、四个工具、system prompt 都只读它。
3. **本地个性化**：`settings.overrides` 覆盖单条标准的 `enabled` / `activation`；远端更新不会清掉本地覆盖。
4. **UI 预览**：`preview(cwd)` 调用与 system prompt 相同的 `renderResidentPrompt` / `renderContextualPrompt`；注入实验室的文本与真实注入共用同一段代码，不是第二套文案。
5. **本地创作**：草稿（`drafts`）与提交凭据（`proposal`）只存在于本机状态，按仓库隔离；草稿不是标准，不会进入快照、提示词或工具。只有 PR 合并后，下一次同步才会把它变成新的真相。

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
```

`seed` 来自安装包自带 `seed/`（随标准仓库同步，当前 11 条）；首次离线/远端不可用时可立即展示种子标准，并在状态中标记 `source: "seed"`。草稿以及已提交 PR 的 `proposal` 元数据保存在同一状态文件，按 `repositoryKey` 隔离；不保存令牌，也不保存 GitHub 响应中的敏感头。

## 客户端

- 入口 `src/client/entry.jsx` 通过 DSH slots 注册会话级标签页；在 viewArea 之上做一次最小高度适配（`flex:1 1 0; height:100%; min-height:0`），卸载时恢复，避免 DSH 外层布局变化导致滚动裁切。布局以 `.ob-root` 为 **inline-size 容器**，所有响应式规则使用 `@container ob (...)`，不依赖浏览器视口宽度，因此嵌入 DSH 侧栏旁时仍按实际可用宽度排版。
- `src/client/app.jsx` 负责取数（`connection.rpc.call("/api", "onsync/<method>", { args: { request } })`）、状态轮询（页面可见时每 3s 读一次 `status` 对齐倒计时；GitHub 轮询完全由 Host 调度器负责，客户端只负责显示与手动触发）、命令面板（含「写一条新标准」「打开流程桥」「打开审阅室」动作）、规范抽屉、Toast 与主题探测。应用通过 `ResizeObserver` 观察根节点宽度：`<=900px` 进入紧凑导航，`hasData` 变化时重新观察；`sessionId` 从 `entry.jsx` 透传给流程桥。审阅室接入同一 `call` / `mutate` / `pushToast`，写请求一律发送 `{ request: { ... } }`（Typert RPC 约定）。
- 导航抽屉、规范抽屉、命令面板、创作工坊的删除确认 / PR 表单与审阅室的合并 / 关闭确认可以叠层，统一登记在 **modal 栈**：只有最上层响应 Esc / Tab，Tab 在层内循环；打开期间背景 `inert`（布尔值 / `undefined` —— React 19 不再把空字符串当作 `inert` 真值），关闭后焦点归还到仍然可见的触发按钮。创作工坊与审阅室的对话框都经 `createPortal` 渲染到 `.ob-root` 顶层（不在会被 `inert` 的 `.ob-shell` 内），共享 `src/client/modal.js` 的 `useModalFocus`；焦点归还等待关闭中的子树解除 `inert` 后重试（`restoreWhenReady`），PR 对话框通过 `returnFocusRef` 记住提交按钮，即使它在准备提交时被暂时禁用也能准确归还。正文 Markdown 编辑器有显式 `:focus-visible` 环。
- 复制按钮调用异步剪贴板并检查 Promise；失败时保留原文、Toast 提示「复制失败」，不会把按钮改成「已复制」。亮色/暗色跟随 DSH 的 `data-theme` / `prefers-color-scheme`，通过 `--ob-*` 令牌与 DSH `--dsw-*` 变量对齐。
- 视图主体为展示组件；所有写操作（暂停、预算、覆盖、切换仓库、草稿保存/删除、提交与刷新 PR、审阅合并 / 关闭）经 RPC 落到 Host 后重新读取 `status`。Host 返回新对象后，状态较旧的子视图通过 `key={u}` 重挂，避免尺寸/局部状态残留。创作工坊的本地表单态专门处理脏状态、跨视图修订跳转与离开确认。审阅室在 `mutate` 成功后先乐观归档详情与队列（终态、禁用动作、切换筛选），再以 `reviewList` / `reviewDetail` 的实时结果覆盖；详情加载带序号令牌，快速切换 PR 时旧响应不会覆盖新选择；列表每 30 秒静默刷新，详情仅按需 / 显式刷新。
- 样式分 9 个模块（`styles-core` 令牌与布局、`styles-overview`、`styles-standards`、`styles-flow`、`styles-settings`、`styles-overlays`、`styles-authoring`、`styles-bridge`、`styles-review`，由聚合入口 `styles.js` 引入），全部以 `ob-` 前缀隔离，避免污染 DSH 宿主；支持容器查询（1180 / 1080 / 900 / 760 / 640 / 400 等宽度带）、明暗主题与 `prefers-reduced-motion`。

## 扩展点

- **新增标准**：只改团队仓库 `standards/` + manifest，无需发版。
- **在客户端新增标准**：创作工坊的模板与校验错误是纯数据/纯函数；模板列表在 `src/client/views/authoring.jsx`，校验规则集中在 `src/host/authoring.js`，两边无需各写一套真相。
- **切换团队/分支**：设置页切换 owner/repo/ref；缓存重置后立即拉取新源，失败时回退到该源 seed（如有）。
- **自定义呈现**：`core.js` 的渲染函数是纯函数，可单测与替换；UI 只消费 `status` 结构。
- **流程桥扩展点**：`flow-bridge.js` 的 prompt 生成、节点布局、模式与预算都是纯函数；新增节点类型或门型时同步更新单测与 `docs/SECURITY.md` 的信任边界，并在真实 DSF Studio 中复验。
- **审阅室扩展点**：`review.js` 的路径白名单、分支正则、字段对比、行级 diff 与四道门禁都是纯函数；新增受管文件类型或合并策略时，必须同时更新白名单、门禁、单测、`docs/SECURITY.md` 与真实 E2E 夹具。写动作只应在 `enqueueMutation` 内、重读并重校验之后发生。
- **后续路线**：v8 诊断与时间机器、v9 团队洞察、v10 场景配方与交付，见 `CHANGELOG.md` 与 `docs/ROADMAP.md`。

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
