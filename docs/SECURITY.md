# 安全与隐私

## 信任边界

```text
GitHub 私有仓库（可能有写权限的贡献者）
        │  拉取快照；内容视为不可信数据
        │  写回：新分支 → 提交 → Pull Request；合并 / 关闭仅限受管分支与显式确认
        ▼
DSH Host 插件（本机用户权限；草稿与校验在本机完成）
        │  system prompt / 工具结果 / RPC / UI
        ▼
DSH Agent 与会话；PR 上的评审者只看到 Pull Request；合并后默认分支改变，下一次同步生效
```

- 仓库内容**不会被执行**：只做 YAML frontmatter 与纯文本 Markdown 解析；不 `eval`、不载入远端 JS、不运行仓库脚本、不跟随恶意路径。
- 远端内容进入 system prompt 前会经过：纯文本化（压缩空白/换行）、单行 rule 限制、字符预算截断、固定模板包裹。它可能影响模型回答（这是产品目的），但不能单独授予工具权限或改变插件代码；敏感操作仍受 DSH 自身工具权限控制。
- 本地 UI 不直接访问 GitHub 或文件系统；所有写设置/覆盖/草稿/提交/审阅动作都经 Typert RPC 校验。草稿不是标准，不会进入提示词、工具或团队仓库，直到用户显式提 PR 且被合并。审阅室的合并 / 关闭也需要用户在 Portal 模态里二次确认。
- v8 的体检只读、快照只在本地：体检对 GitHub 只做一次只读探测；时光机读写 `history.json` 并可在用户确认后替换本机 cache，不新增任何 GitHub 写动作；体检与历史都不新增提示词或工具。
- v9 的团队洞察是一本**本机、最小化**的观测账本：不访问网络、不上报、不进入 system prompt / 工具结果 / 同步缓存；只记录真实上下文注入与 `onboard_*` 工具调用的计数、规范 id、工作区标签与时间戳；不新增工具或提示词，重置只清 `insights.json`。

## 令牌

解析顺序：

1. `ONBOARD_SYNC_GITHUB_TOKEN`
2. `ONBOARD_SYNC_TOKEN`
3. `GITHUB_TOKEN`
4. `GH_TOKEN`
5. `gh auth token`（系统 keyring 登录态）

- 令牌只用于 HTTPS 请求 `Authorization: Bearer` 头与 `gh auth token` 子进程；不写入 `state.json`、日志、UI、活动时间线或错误消息。
- UI 只展示来源类型（例如 `gh auth token`）与是否已配置，展示前不回显值。
- 最小权限：只同步标准只需 fine-grained PAT 的 `Contents: Read`；审阅室读取 PR 与 diff 还需要 `Pull requests: Read`（以及实际仓库权限模型允许读取 PR 的权限）；创作工坊提 PR 需要 `Contents: Read and write` + `Pull requests: Read and write`；审阅室合并 / 关闭还需要 `Contents: Read and write`（清理受管分支）与 `Pull requests: Read and write`。只读 token 仍可浏览、写草稿、校验、查看门禁；合并按钮在没有写权限时会在提交后收到明确错误，不会伪报成功。
- 写权限只用于三条受控路径：`submitDraft` 的 `proposeChange`（建分支 / 提交 / 开 PR）、`reviewMerge` 的 `mergePullRequest`（squash + sha）与分支清理、`reviewClose` 的 `closePullRequest` 与分支清理。同步、预览、工具、状态刷新、审阅列表与详情始终只读。插件不批准 PR、不修改分支保护、不 force push，也不会自动合并或自动关闭任何 PR——每个写动作都必须由用户显式触发。
- 默认只请求 `https://api.github.com`（`apiBase` 为 Host 内部配置，不暴露给 UI 设置）；跨源重定向时 `fetch` 会移除 `Authorization` 头，令牌不会被发往其他主机；请求超时 20 秒。
- 撤销：取消环境变量或 `gh auth logout` 后，内存缓存最长 5 分钟过期；重启 DSH 立即失效。

## 输入校验与上限

| 项 | 限制 |
| --- | --- |
| repository owner / repo / ref | 正则白名单；不允许 `..`、斜杠注入或控制字符 |
| 远端路径 | 只接受 `standards/**/*.md` 与 manifest；拒绝绝对路径、`..`、反斜杠穿越 |
| 单文件 | 256 KiB |
| 单次同步 | 120 个文件、总解码体积 4 MiB、正文单条 20,000 字符 |
| 树响应 | 超过 `maxFiles`、`truncated` 直接报错，不部分接收 |
| 刷新间隔 | 15–86400 秒 |
| 常驻 / 场景预算 | 160–8000 / 80–6000 字符 |
| 活动记录 | 保留最近 60 条 |
| 工具 `onboard_search.limit` | 1–10，默认 5 |
| 草稿数量 | 每仓库最多 20 篇 |
| 草稿字段 | id 2–63 位小写字母/数字/连字符，且不能是保留 id（`readme`、`onboard`、`onboard-sync`、`team-onboarding`、Windows 设备名等）；title ≤ 120、rule ≤ 240、summary ≤ 400、description ≤ 3000、owner ≤ 80、category ≤ 60、version ≤ 24、正文 ≤ 20,000、tags ≤ 12（每个 ≤ 32）、workspaces ≤ 24（每个 ≤ 160）、checks ≤ 24（每个 ≤ 180） |
| PR 提交 | 标题 ≤ 200、说明 ≤ 20,000、单文件 ≤ 256 KiB；文件路径白名单且禁止 `.git/`；禁止客户端直接提交 `.onboard-sync.json`（仅 Host 通过固定 transform 登记） |
| 审阅列表 / 详情 | 最多 40 个 PR；开放 PR 摘要最多 8 个；单 PR ≤ 40 个文件；单文件正文 ≤ 20,000 字符；PR body 行级 diff ≤ 700 行 / 160k 矩阵；正文 diff ≤ 400 行 / 700 行 / 160k 矩阵；展示侧再裁剪 |
| 历史快照 | 每仓最多 24 条；标签 ≤ 60 字符；单条与导入文件 ≤ 3 MiB；仅接受本插件导出的 `onboard-sync-snapshot@1` 且同仓；`history.json` 损坏时备份为 `history.corrupt-*.json` |
| 体检报告导出 | 仅由用户点击「导出 JSON」触发；内容 `{ report, diff, previousAt }`，只含状态 / 检查结果 / 标准 id 摘要与 Markdown 报告，不含 token、请求头或本机路径；报告本身不落盘 |
| 团队洞察台账 | `recent` ≤ 40 条、工作区 ≤ 24 个、UTC 日桶 ≤ 14 天、每标准工作区 ≤ 12；计数为非负整数、id 限 72 字符；只存计数 / 规范 id / 工作区标签 / 时间戳，不存 prompt、query、模型输出或 token；`insights.json` 损坏时备份为 `insights.corrupt-*.json` 后从空账本继续 |
| 场景配方 | 最多 12 个；名称 ≤ 40 字符、说明 ≤ 160、标准 1–32 条且保存时必须在当前清单（未知 id 报错）、共 5 种色调 / 3 档层；常驻预算 160–8000、场景层预算 80–6000（还受核心 `LIMITS` 约束）；名称 trim + 连续空白归一 + 大小写不敏感查重；`recipes.json` 损坏时备份为 `recipes.corrupt-*.json` 后从空配方继续 |
| 英文短提示词 `prompt` | 可选；非空时必须 ≤160 字符、单行 ASCII 可打印且含至少 2 个连续字母（`isAgentPrompt`），否则标准保存 / 草稿提交返回 `ValidationError`，**不截断**；`cleanMetaString` 只做单行空白清洗。缺 `prompt` 的旧标准保留并告警，但 `agentPromptText` 为空：不进入自动注入、注入预览或流程桥，**不回退 `rule`**；仍可搜索 / 读取，补齐后启用；`rule` 只作为按需读取的完整正文 |
| 交付报告 | 仅在内存中由当前状态派生，不落盘、不上传、不写 GitHub、不触发同步或体检；不含 token、提示词/规则正文、检索词、模型回答、会话内容或 PR 原始正文；表格单元格转义 `\|` / 换行，其余短标签按纯文本数据对待，**不是通用 Markdown 消毒器**，外部分享前需自行复核；下载文件名由 Host 生成 `onboard-release-<owner>-<repo>-<UTC 日期>.md` |

YAML 解析使用 `yaml` 包的安全解析；不允许自定义 tag。畸形 frontmatter 的单条标准被跳过并进入 `warnings`，不会拖垮整次同步；**manifest 明确列出的文件缺失**则整次拒绝，避免静默丢标准。

## 写回与 Pull Request 安全（v5）

- **最小写入面**：客户端只能提交草稿内容；`sourcePath`、`localId`、时间戳、`proposal` 元数据、目标分支名都由 Host 生成或校验，客户端不能重新指向任意文件。草稿更新时 `sourcePath` 一旦创建即由 Host 锁定。
- **目标路径约束**：新 id 只能落到 `standards/<id>.md`（id 仅小写字母/数字/连字符、2–63 位）；已有 id 只能写入当前快照中该 id 的 `sourcePath`；携带 `sourcePath` 的草稿必须能在当前快照找到对应标准，否则拒绝；重命名只在原路径内改 id。
- **服务端重校验**：`validateDraft` 在提交时由 Host 用当前快照重新执行（包括非法/保留 id、重复 id、matching 缺工作区、序列化 schema、与其他线上标准内容指纹一致的无意义提交、`always` 常驻预算预检）；不信任客户端传来的校验结果。
- **常驻预算安全**：`always` 草稿通过校验意味着用真实 `renderResidentPrompt` 插入后自己会被纳入，且不会挤出任何已有常驻规则（放不进或被挤出都是阻塞错误）；`matching` / `manual` 不占用常驻预算，也不伪造预算结论。
- **并发保护**：草稿保存 / 删除 / 提交都携带 `baseUpdatedAt` 乐观锁，过期写入被 Host 以 `draft-conflict` 拒绝并提示重新读取；Host 使用严格递增的修订时间避免同毫秒写入互相覆盖，不静默覆盖队友或另一个窗口的改动。
- **对话框与渲染**：删除确认、PR 表单是经 `createPortal` 挂到 `.ob-root` 顶层的真模态（`role=alertdialog`/`dialog` + `aria-modal`、背景 `inert`、Tab 循环、Esc 关闭、关闭后焦点归还），不会让键盘焦点落到被遮挡的背景；Markdown 渲染先对全部文本 `escapeHtml`，再只拼接固定白名单元素（标题/列表/引用/代码/粗体/链接），链接仅允许 `http(s)` 并带 `noreferrer noopener`，标准正文中的原始 HTML、脚本或事件属性不会执行。
- **只走 PR 分支**：`proposeChange` 读取默认分支（或配置分支）最新 head → 创建 `onboard/<id>-<时间>` 临时分支 → 写标准文件（及必要的 manifest 登记）→ 创建 Pull Request。写请求 `write: true`，只针对目标仓库 API；不调用本地 git，不修改工作区，不使用 force push。
- **失败清理**：建分支后任一步失败（写文件、manifest、开 PR）都会 best-effort 删除临时分支；清理失败不掩盖原始错误。失败时不会把草稿标记为已提交；已成功创建的 PR 只在 GitHub 侧可见。
- **manifest 最小改动**：只有仓库存在非空显式 `standards` 清单时才登记新路径，幂等（已存在则不改）；自动扫描模式完全不动 manifest；manifest 只能由固定 `appendManifestPath` 变换写入，不接受客户端任意内容。
- **v5 阶段不越权合并**：v5 自身没有合并、关闭、批准 PR、修改分支保护的 API 调用，PR 的评审、CI 与合并全部留在 GitHub 治理流程里。v7 新增的受控合并 / 关闭见下一节；它仍然不批准 PR、不改分支保护，也不绕过 GitHub 权限模型。
- **状态刷新**：`refreshProposal` 只读 PR 状态（open/merged/closed），不修改草稿内容；PR 关闭后草稿仍可继续修改并重新提交。

## 审阅与合并安全（v7）

- **最小写面**：审阅室只允许两种 GitHub 写动作——合并一个符合全部门禁的开放 PR（`PUT /pulls/:n/merge`，`merge_method: "squash"`，携带审阅时的 `sha` 与 `title`），或关闭一个同仓受管分支的开放 PR（`PATCH /pulls/:n`，`state: "closed"`）；两者都会 best-effort 删除对应的 `onboard/*` 受管分支。不提供 approve、dismiss review、修改分支保护、reopen、revert 或任意 ref 操作。
- **受管范围白名单**：只有 `standards/<合法 id>.md` 与 `.onboard-sync.json` 是受管文件；PR 文件数 ≤ 40；出现 README、CI、脚本、`.git/`、重命名、子模块等任何越界变更时门禁阻断合并。`onboard/*` 分支名必须匹配 `^onboard/[a-z0-9][a-z0-9-]{0,62}-[0-9]{14}-[0-9a-f]{4}$`；fork PR、非受管分支、非默认 base、draft、`mergeable === false`、缺少 headSha 阻断**合并**。GitHub 尚未返回可合并性（`mergeable` 为 `null` / 未知）时不阻断，但门禁给出警告「合并请求时由 GitHub 复核 headSha 与可合并状态」，最终以 GitHub 合并响应为准；`undefined` 不再被当成可合并。
- **四道门禁**：① 范围；② 新增 / 修改标准必须能解析并通过 schema 与 id/路径一致性校验，removed 只要求旧版本可读；③ 显式 manifest 必须登记新增标准、清单变更需可解析、删除标准需同时移除登记；④ 合并条件（open、同仓、受管分支、默认 base、非 draft、`mergeable !== false`、headSha 存在）。任一阻断时 Host 与 UI 都不允许合并。**关闭**只要求开放、同仓、`onboard/*` 受管分支且有 headSha；draft 或非默认 base 的受管 PR 不可合并但可由作者显式关闭（GitHub 本身也不允许把 draft 合入）。`closed`/`merged` 终态不再提供任何写动作。
- **不信任客户端**：`mergeReady` / `closeReady` 只是展示；Host 在写队列内重新拉取 PR 与全部受管文件、重新计算门禁，并要求客户端传入的 `headSha` **必填**（`/^[0-9a-f]{7,64}$/i`，合并与关闭都校验）且等于最新 head。PR 在审阅后被更新、或门禁结论变化，会被拒绝为「审阅内容已变化」，不会用过期快照放行；空串、缺省或非法的 `headSha` 直接拒绝。合并响应必须是 `merged === true` 且返回 sha，否则报错。
- **写队列与失败语义**：合并 / 关闭与提 PR、刷新、切换仓库共用 `enqueueMutation` 串行队列，避免交错写与刷新。合并成功后清理受管分支失败只影响分支清理，不让已发生的合并显示为失败；活动记录 `branchCleanup`，合并 toast 与归档头图追加「受管分支未能自动清理，可在 GitHub 手动删除」，不承诺已清理；关闭清理失败时 error toast 标题为「PR 已关闭，但受管分支未清理」。合并后 `refresh("manual")` 失败时返回 `refresh.ok=false`，活动记录 `refreshOk:false`，toast 为 error / `role=alert`「已合并，但同步刷新失败」并提示将按间隔重试或手动同步，归档头图变为「已合并，但规范尚未刷新到本地」且只保留「刷新快照」动作，活动 chip 显示「同步刷新失败 · 待重试」；由调度器按间隔重试（无额外立即重试）。关闭不触发刷新，清理失败同样只在活动 / toast 中如实呈现，不自动重试。活动时间线记录 PR 编号、标题、合并 sha / 关闭结果、`refreshOk` 与 `branchCleanup`（不含 token）。
- **合并即受控写默认分支**：合并是唯一会改变默认分支的路径，也是 v7 最大的权限升级；它只接受用户在已读门禁与 diff 后的显式确认，没有自动合并、定时合并、Agent 工具或 RPC 批量合并。团队仍应通过 GitHub 分支保护、CODEOWNERS、CI 与最小写权限治理；私有仓库 Free 计划的分支保护限制同样适用。
- **列表 / 详情的只读边界**：`reviewList` 只返回 PR 元数据与门禁摘要（最多 8 个开放 PR 摘要）；`reviewDetail` 只读取 PR 自身的文件、base/head 内容与默认分支树，不读取任意仓库路径；请求失败保留上一次展示并提示，不把错误数据当成「无风险」。缓存只在 Host 进程内存中，不写入 `state.json`。
- **内容渲染**：PR 标题、正文、标准字段与 diff 都经纯文本转义；Markdown 预览只用 `escapeHtml` 后的白名单元素；diff 渲染不做 HTML 注入；超长正文退回字段级对比并明确提示。合并 / 关闭确认是 App 级 Portal `alertdialog`，背景 `inert`、初始焦点在取消、Tab 循环、Esc 取消并归还焦点。
- **降级**：无写权限、无仓库、读取失败、PR 不存在或已关闭时，浏览与门禁仍只读可用；写操作返回脱敏错误并保留本地状态。合并 / 关闭的成功以 GitHub 响应与乐观归档为准，再由真实列表 / 详情刷新覆盖；不伪造「已合并」。合并成功后的刷新失败、分支清理失败均不伪报为全部完成。

## 体检与时光机安全（v8）

- **只读体检**：`doctorRun` 的远程部分是 `probeRepository(client, { repository })` 的一次只读探测（仓库元数据、默认分支、递归树、manifest、仓库权限位与 rate limit）；不拉取标准正文、不写 GitHub、不修改 cache / settings / 任何文件。探测失败（401 / 403 / 404 / 限流 / 截断 / 网络）作为 `warn` / `fail` 检查项进入报告，不会退回「健康」。
- **报告不落盘且不含凭据**：最近一次报告仅保存在 Host 进程内存（`lastDoctorReport` / `lastDoctorAt`），`status` 只暴露时间与整体结论；导出的 JSON / 复制的 Markdown 由用户显式触发，经扫描不含 token / Authorization / 本机路径。报告含仓库 slug、标准 id / 标题摘要与健康信息；在共享账户上可能被同机其他用户看到导出文件，请按团队数据分级处理。
- **快照的边界**：`history.json` 与 `state.json` 分离原子写，包含当前仓库的规范正文、清单、本机覆盖、注入设置、刷新间隔与暂停态；**不含** token、ETag、草稿、提案、活动或 PR 列表。快照不加密，依赖本机账户与文件系统权限；共享电脑请使用独立 DSH profile / 系统账户。
- **导入校验（不信任文件）**：`parseImportBundle` 校验 `format: onboard-sync-snapshot`、`formatVersion: 1`、大小 ≤ 3 MiB（按 UTF-8 字节计：导入文本 / 单条；中文多字节内容不会因字符数少而绕过）、仓库与当前配置仓库一致、规范 schema / 字段长度 / id 合法 / 路径安全 / 清单可解析、总条目数合理；重复 id 重新生成、不覆盖已有条目；畸形 JSON、错仓、坏 schema、超限直接拒绝为 `ValidationError`，不产生半成品。导入内容被视为用户主动选择的本地数据，不验证其与 GitHub 一致；恢复后 `etag:null`，下一次同步会回到远端真实状态。
- **恢复只影响本机**：`historyRestore` 在写队列内执行，若存在在飞同步先 abort 并等待其过期；随后把当前有效缓存保存为 `before-restore` 存档；`applyRestoredSnapshot` 只替换 `cache`（`etag:null`、`restoredFrom`、警告、`seed:false`）与可选设置（仅刷新间隔、暂停、注入、覆盖；仓库固定当前仓），不调用 GitHub、不改草稿 / 提案 / 活动；恢复确认文案、toast 与文档明确写明「不改 GitHub，下一次同步重新校验远端」。医生读取 `restoredFrom` 后给出 warn，不把恢复后的副本当成远端确认状态；客户端在 `restoredFrom@restoredAt` 变化后立即使旧报告失效，体检 tab 自动重跑，避免展示陈旧「一切正常」或旧 diff。
- **资源与无损边界**：24 条 / 仓；自动快照与恢复前存档不会挤掉手动 / 导入 / 恢复前存档快照，满仓时跳过并记日志（恢复回执 `beforeRestoreId:null`）；显式创建 / 导入在清一色受保护条目的满仓状态下回退清理最旧条目并在回执 `evicted` 中列出，UI 在成功 toast 中明确提示清理数量；不存在「返回 25 条后 normalize 静默截断」的路径。损坏的 `history.json` 备份后以空历史启动，下一次同步可重新生成基线。
- **零新增写面与提示词面**：v8 不新增 GitHub 写入、不新增 `onboard_*` 工具或 system prompt 文本、不修改注入预算；快照与体检只在用户打开第 10 个视图 / 主动确认时使用；只有显式恢复旧快照会临时改变本机工作副本，并在下一次同步时被远端校正。
- **验证**：`time-machine.test.mjs` 16 项、`doctor.test.mjs` 14 项、`github-probe.test.mjs` 6 项、`history-host.test.mjs` 6 项；`e2e-doctor.mjs` 56 项真实浏览器验收（真实只读探测、真实快照 / 导出 / 导入 / 恢复 / 同视图自动重检退步 / 恢复 / 清理）；坏 JSON / 3 MiB 字节上限 / 满仓 UI 提示不在固定 E2E 中模拟；跨仓导入由 E2E 真实上传覆盖；恢复设置 off/on 由 `time-machine.test.mjs` 的纯函数 / Host 测试与 reviewer 探针覆盖（固定 E2E 未勾选）；恢复前等待在飞同步的 abort 分支未单独自动化测试，由代码审阅确认。

## 团队洞察安全（v9）

- **零新增网络面**：v9 的 `insights`、`insightsExport` 与 `insightsReset` 都是本地 RPC；不访问 GitHub、不发遥测、不写远端。`insightsExport` 仅返回 Markdown 文本与文件名，下载由浏览器端触发；`insightsReset` 不触发同步、不改设置 / 同步缓存 / 草稿 / 历史 / 快照。
- **只观测真实出口，不观测内容**：注入记录来自 `renderPromptForContext` 中成功且 `combined.text` 非空的真实组装，只取 `includedIds` / `omittedIds` / `chars` / `truncated`；工具记录只取成功的 `onboard_list` / `onboard_get` / `onboard_search`，不把 `query` 传给记录器。`recordToolCall` 只接受 `list` / `get` / `search`，未知工具忽略；`normalizeInsights` 拒绝坏 schema / 旧版本 / 非对象并清洗计数、id、工作区与时间。schema 中**没有**可以承载 prompt、query、模型回答或会话正文的字段。
- **工作区路径即敏感数据**：`workspaces` 与 `recent[].cwd` 保存本机真实 cwd（或空串）；工作区标签会显示在 UI、导出 Markdown 与归档证据中。分享导出文件、截图或证据前必须检查路径；`insights.json` 未加密，依赖本机账户与文件系统权限，共享电脑请使用独立 DSH profile。
- **上限与写入**：`recent` 40、`workspaces` 24、`daily` 14、每标准工作区 12；写入为 2.5 秒防抖 + 串行 flush + 原子 rename，损坏文件先备份后从空账本继续；写失败保留 dirty 并下次重试 / `stop()` 时再 flush，不假装已落盘。测试直接读取 `insights.json` 验证不含 token / prompt / 模型响应；页面与导出也断言无 token。
- **重置语义与失败原子性**：唯一清空入口 `insightsReset`，不清标准、设置、缓存、草稿、历史；UI 使用 Portal `alertdialog`（`role=alertdialog`、`aria-modal`、初始焦点取消、Tab 循环、Esc、背景 inert、焦点归还），不可撤销必须明确告知。重置在写链上排队：等待在途写 → **先写空账本，再写带 reset 活动的 state**，两步都成功后才替换内存并 flush 空账本；任一步失败回滚旧账本与 state、保留旧活动并报错，不伪报成功、不留下磁盘/内存分裂。独立 Host 测试注入 `state.json` 或 `insights.json` 写失败，确认旧账本与内存均保持且后续 `stop()` 不会把空账本写回。
- **不改变注入面**：v9 不新增或修改 system prompt 文本、工具 schema / 描述与注入预算；`recordInjection` 仅作为真实渲染的副作用，不修改 `combined` 返回值。预览 / 注入实验室 / 体检 / 流程桥 / 审阅室 / `onboard_sync` 不计入观测，避免自我观测污染。
- **Markdown 导出的注入面**：导出内容包含标准标题、工作区标签、质量信号与最近活动，这些字段可能来自仓库作者或本机路径。`renderInsightsMarkdown` 对所有文本统一做 Markdown/HTML 转义（`<`、`>`、危险链接协议、强调符、反引号、完整代码跨度），表格单元格另转义 `|` 与换行，避免导出的 `.md` 在外部查看器中执行 HTML 或生成 `javascript:` 链接；页面内仍由 React 文本节点渲染。独立测试用 `<img onerror>`、`<script>`、`[点我](javascript:alert(1))`、反引号与管道符载荷验证无原始危险序列。
- **并发读取守卫**：客户端以 `seqRef` 单调序号只接受最新 `insights` 响应；静默重载、手动刷新、`inert` 模态与 reset 后核对共用守卫，reset 确认时先递增序号使挂起的旧响应失效。真实浏览器探针（`e2e-insights-race.mjs`）挂起旧刷新响应 863 ms，确认重置（302 ms）后于重置后 528 ms 释放，验证随后 1.4 s 仍为空态、磁盘为空、无 console/page error。
- **验证**：`insights.test.mjs` 18 项（schema、清洗、上限、六态互斥优先级、预算去重、不存 query、启发式、导出与恶意载荷转义）；`insights-host.test.mjs` 8 项（预览 / 状态轮询不计、真实工具与 miss、query 不落盘、重启 / 防抖 / 坏文件备份、cwd 回退、reset 本地性与两阶段磁盘失败回滚、R10 并发 reset 与防抖 flush 串行化）；`e2e-insights.mjs` 112 项真实浏览器验收（含隐私与剪贴板 / 导出检查、390 字号/触控与逐日 a11y、全量播种 11 条 recent 与 1 个工作区）；独立归档大型夹具 15 项（40 recent / 24 工作区 / 390 单列）；`e2e-insights-race.mjs` 12 项真实并发探针。未在浏览器 E2E 中模拟：坏 `insights.json`、跨午夜翻转、300 秒自动刷新 tick；这些由单测 / Host 测试或代码审阅覆盖，并在 `ACCEPTANCE.md` 写明；并发 reset / 防抖 flush 与磁盘失败回滚由 Host 单测和 R09/R10 探针 / 复审探针覆盖。网络抓包级“重置零同步请求”未做，由代码路径与本地不变量断言支撑。

## 场景配方与交付健康安全（v10）

- **零新增远端写面 / 网络面 / 工具面**：v10 不新增 GitHub 写路径、不修改 PR / 合并 / 关闭逻辑、不新增 `onboard_*` 工具、不新增系统提示词模板段落、不引入服务器、遥测或新依赖。R12 只把工具描述 / 结果框架与流程桥 / 创作工坊的 Agent 指令精简为英文，未改工具名或 schema；自动注入仅消费通过校验的英文短 `prompt`。`recipes`、`recipeSave`、`recipeDelete`、`recipeActivate`、`recipePreview`、`deliveryReport` 都是只读写本机 Host 状态或纯派生的 RPC；交付报告不写任何文件，配方读写只触及 `dataDir/recipes.json` 与内存配方状态。
- **配方只改变本机自动注入的有效选择**：`applyRecipeOverlay` 对选中标准应用层与预算、对未选中标准在有效设置中强制 `enabled:false`；它不修改 `settings.json`、`cache`、标准正文、工具全库、`drafts` 或 `history`。`onboard_list / onboard_get / onboard_search` 仍可读取完整库（含未自动选中的标准），模型只能按需取回被选中的或主动查询的条目；配方不会把长文塞入 system prompt，仍由 `renderCombinedPrompt` 的硬预算约束。
- **输入不信任客户端**：`recipeSave` 在 Host 重新清洗并校验字段、数量、层、预算与标准存在性；未知标准 id、空选择、重名（归一空白 / 大小写）被拒绝，不截断后静默接受非法 id。`recipeActivate` 只接受 `null` 或实际存在的 id；`recipeDelete` 不存在时报错；编辑激活配方立即生效，删除激活配方回退全局须由 UI 二次确认说明。`recipePreview` 只读草稿，不写状态、不激活、不计数、不触发同步。保存/激活/删除的响应与活动记录不包含 token、提示词或标准正文。
- **独立持久化与失败语义**：`recipes.json` 经 `enqueueMutation` / `recipeWriteChain` 串行原子写，损坏文件先备份为 `recipes.corrupt-<ms>.json` 并记 warning 后从空配方继续；读取时引用标准已消失则保留原配方并告警/回退，不静默删用户配方。写失败保留旧文件并返回脱敏错误，**已加载的配方、激活状态与内存都不提交/不改变，只记一条 error 活动（不记 success）**，后续成功写不会带入失败操作，也不会让已删配方复活或让旧激活配方换人；`stop()` 等待配方写链。重置洞察不清除配方，配方操作不改 `insights.json`、`settings.json`、`history.json`、草稿或快照。
- **交付报告的数据最小化与诚实性**：报告只从当前 `status`、`insights` 分析、配方摘要、内存中的最近体检报告派生，不含规则正文、提示词、模型输出、检索词、会话 id 或 token。报告是时点快照：不存文件、不进入活动日志、不随同步保存、不自动更新；界面每次进入/刷新重新生成，复制与下载消费同一份 Host 返回值（含同一 `generatedAt`）。无体检记录只能得到 `attention`，仅体检 `pass` 才把该项标为通过；**注入报错（`bound && promptError`）为 `blocked` 且注入步骤/清单未完成**；配方未激活不阻断 `ready` 但第 4 步保持未完成；**配方缺标准/告警或没有任何可注入 `prompt` 的标准时第 4 步不得计完成，不虚报 4/4 或 `ready`（R16）**；对象型 `status.error` 格式化为文字并判同步未通过；`blocked / attention / ready` 是已知事实的提示，不是对发布内容、团队标准语义或 GitHub 状态的独立保证。
- **报告 Markdown 与文件名**：复制/下载内容来自 `renderReleaseReportMarkdown`；**全部用户/仓库来源插值（含短标签、链接、配方名、洞察 gap/suggestion）统一经 `escapeMd`（复用并扩展 v9 `escapeInsightMd`，追加括号转义）转义**，表格单元格另转义 `|` 与换行，防止表格错列与活动 HTML / `javascript:` 链接；恶意 `<img>` / `<script>` 不再原样进入导出文件。该导出**不声明**为完整 Markdown/HTML 消毒器，本地预览由 React 文本节点 / `<pre>` 呈现，不会执行 HTML；若把 `.md` 分享给第三方查看器，用户需自行确认内容与渲染环境。下载文件名只用 Host 生成的 `onboard-release-<owner>-<repo>-<UTC 日期>.md`（缺省 `team`），客户端兜底为同前缀 `onboard-release-report.md`，不接受客户端路径或任意文件名。
- **界面可访问性与只读动作**：配方编辑/删除确认都是 App 级 Portal 模态（`alertdialog`、初始焦点在取消/安全动作、Tab 循环、Esc 取消、背景 inert、焦点归还）；**草稿修订清除陈旧校验与保存错误，恢复合法后不再残留红字**；交付健康不提供任何状态写按钮（复制/下载只是读取 Host 返回的导出文本，刷新只是重新读取，不落盘为插件状态）。390px 下场景配方与交付健康的工具条/标签可换行、无横向溢出；这两页 390/1440 字号下限（探针检查可见文本 `<11px` 为 0）由布局探针验证；场景配方 390 的 25 个可见按钮实测 36–40px，E2E 断言无可见按钮 <32px；交付健康主按钮基准 37px、hero 主操作 ≥40px（未逐项量测）。探针不替代真实读屏器审计，也不声称覆盖全站其它视图。
- **验证**：`prompt.test.mjs` **10 项**（含 R12 新增缺 `prompt` 告警 / 保留 / 排除自动注入 / 仍可检索）；`recipes.test.mjs` 12 项（清洗/上限/校验/查重/缺失回退/预设/overlay 与预算/真实预览/空态）、`recipes-host.test.mjs` **7 项**（独立持久化与不污染 settings/cache/草稿、激活/删除/预览与坏文件、洞察有效口径、**写失败回滚内存/只记 error/旧文件保留**、**慢写串行与 `stop()` 等待**、R16 缺 `prompt` 不计有效注入/不使配方步骤完成/0 条可注入不报 `ready`）、`delivery.test.mjs` **15 项**（三态、未体检 attention、`pass` ready、告警优先级、四步/六项、报告内容、有效计数含继承层、缺标准/缺可注入标准不虚报完成、注入报错阻断、对象错误、提醒去重、恶意载荷转义与表格、文件名）；`e2e-recipes-delivery.mjs` **182/182**（含未体检基线、表单校验与 R07 陈旧错误清除、重名、激活与计数、预设、删除模态、报告复制/下载、390 与浅色、局部写不变式、0 console/page error；E2E 夹具的 11 条标准均有 `prompt`，缺 `prompt` 行为由单测覆盖）；`e2e-insights.mjs` 112/112（停用配方后的洞察回归）；`e2e.mjs` 111/111；单测总计 **232/232**；`client-smoke` PASS（rev `c1ba50df1a16`）；布局探针四组可见 `<11px` 为 0 且 `scrollW === mainW`（20:46，R12/R16 不改布局）。**未验证**：缺 `prompt` 标准的浏览器 UI 呈现（由 `prompt.test` / `core.test` / R16 单测覆盖，E2E 夹具 11 条标准均已补齐 `prompt`）；浏览器中由真实体检 `pass` 驱动 `ready` 的整页视觉状态（仅单测覆盖）；真实磁盘故障/断电（写失败与串行为受控故障注入 / 慢写 Host 测试，不是真实掉电）；跨机器共享/同步配方与报告；真实读屏器；Markdown 报告在第三方查看器中的渲染安全。详见 `docs/iterations/v10.0.0.md` §4.3 与 `ACCEPTANCE.md`。

## 流程桥（v6）

- **最小信任扩展**：流程桥不引入新的网络、凭据或文件写入面。编译在 Host 的 `flow-bridge.js` 纯函数中完成；预览 / 导出 / 复制只经只读 RPC `onsync/bridgePreview`，**不写 `state.json`、不调用 DSF**。用户显式点击「导入并激活」后，由客户端直接调用 DeepSeek Flow 插件自己的 `dflow/allFlows`、`dflow/put`、`dflow/activate`；DSF 按自己的权限模型把流程写入当前会话的 DSF 存储。本插件不直接读写 `~/.dsh/deepseek-flow/`，也不绕过 DSF 的校验与修订检查。
- **只编译选中标准**：`standardIds` 只能来自当前 Host 快照；一次 1–6 条，未知 id、重复 id、非数组一律拒绝；`mode` 只接受 `loop` / `linear`，`maxIterations` 只接受 1–5 的整数，其余在 Host 端报 `bridge-*` 错误。不接收客户端传入的任意 flow JSON 或自定义提示词。
- **提示词注入面受控**：R12 起步骤提示词只嵌入标准经校验的单行英文 `prompt`（≤160 字符）与最多 4 个检查点（每个 ≤90 字符，截断并标注）；缺 `prompt` 的标准不进入流程桥，也不回退使用 `title` / `rule`。规则块上限 2400 字符、步骤提示词总计 ≤4200 字符，超限返回错误而非静默截断规则；固定职责模板包裹用户数据。`flow id` 由确定性哈希生成，不接受客户端指定任意文件名或路径。
- **条件门用数据求值**：`verify` 提示词要求最终只输出一行 JSON 布尔值；`gate` 的 `ifElse` / `truthy` 是结构化数据，提示词中不写自然语言判据。真正的分支选择由 DSF 的 `flow_evaluate`（底层求值器 `evaluateFlowLogic`）按 `values.verify` 求值；模型输出 `true/false` 以外的内容不会被框架当成布尔值。
- **导入作用域**：写入 / 激活仅限当前 DSH 客户端会话（`sessionId` 由 DSH 会话视图注入，不接受 URL 参数或任意会话 id）；同一会话中相同 `flow id` 原地更新并递增 revision。DSF 流程会出现在 Flow Studio 并可能被用户 / Agent 运行，但**流程桥本身不自动运行、不自动激活其他会话、不自动提交代码**。取消 / 撤销在 DeepSeek Flow 自己的 Studio 或存储中完成。
- **导入失败语义**：`allFlows` 失败时禁用导入并显示原因；`put` 失败不调用 `activate`；`put` 成功但 `activate` 失败时如实显示「已保存到会话，尚未激活」，并允许「重新激活」；客户端不伪报完成。无 `sessionId`、当前 profile 未安装 `deepseek-flow`、`dflow` 方法不可用时，降级为预览 / 导出 / 复制。
- **导出清洁**：下载的 JSON 只含工作流本身（`id/version/name/description/language/workflowDoc/workflowContent/nodes/edges/inputs/outputs`，以及导入时附加的会话内 `revision`），不含 `sessionId`、本机 `docRoot`、路径、仓库 token、缓存或活动记录；`revision` 仅在当前会话已有对应流程时写回。
- **真实宿主验证**：在 `onboard-verify` profile 中同时装载真实 `deepseek-flow` 插件，E2E 走真实 `dflow/put` + `dflow/activate`，随后在 Flow Studio 标签页确认 6 节点画布与活动流程；再从真实 DSF 会话存储读回已导入流程，用与 `flow_evaluate` 相同的求值器（`evaluateFlowLogic`）验证 `verify:true → output`、`verify:false → fix`。脚本没有经模型工具通道直接调用 `flow_evaluate`，这点在验收文档中如实标注；不是 mock。

## 失败与降级

- 网络、认证、限流、5xx、畸形内容：保留上一版缓存（或 seed），状态变为 `error`，记录脱敏后的错误与 `keptCache`。
- 本地 `state.json` 损坏：先备份为 `state.corrupt-<ts>.json` 再以默认配置 + seed 启动，并在活动时间线说明。
- 切换仓库后拉取失败：旧仓库缓存失效，只加载新仓库可用的 seed；不会把旧仓库内容冒充新仓库内容。
- 预算不足：优先保留 core，省略项明确告知并可被工具取回；不会无界注入。
- 提交 PR 失败（权限不足、分支已存在、网络/限流、校验失败）：草稿保留，错误脱敏后回显并记录活动；不创建虚假的 `proposal`，不把失败当成已提交。
- 审阅室合并 / 关闭失败（权限不足、PR 已变化、合并冲突、分支清理失败、合并后刷新失败）：区分「未写入」「写入成功但后续失败」——前者不改本地归档，后者保留真实成功状态并如实提示；不把合并失败显示为成功，也不把刷新失败显示为合并失败。
- 体检探测失败：报告标记对应连接 / 同步项为 warn / fail 并给出脱敏建议，不抛出未处理错误、不伪报全绿；`history.json` 损坏：备份后以空历史启动并记录活动；快照导入 / 恢复失败：不改变现有历史与工作副本，返回脱敏 `ValidationError`；恢复后同步失败：保留已恢复的本机副本与 `restoredFrom` 标记，医生继续提示未远端校验。
- 洞察台账损坏 / 写失败：启动时坏 `insights.json` 备份为 `insights.corrupt-<ms>.json` 并记 warning 活动，以空账本继续；写入失败保留 dirty，下次调度或 `stop()` 时重试，失败不阻塞同步与工具；导出 / 刷新失败只在洞察视图内提示，不影响标准库与设置；重置失败时保留当前台账并提示。
- 配方文件损坏 / 写失败：坏 `recipes.json` 先备份为 `recipes.corrupt-<ms>.json` 并记 warning，从空配方继续并回退全局注入；保存/激活/删除写入失败保留旧文件并返回脱敏错误，**内存与生效配方保持原状、只记 error 活动、不记成功**；`recipePreview` 失败只影响预览并显示错误，不影响当前生效配方；读取时标准缺失显示警告并按规则回退/部分应用，不静默删除配方。交付报告派生失败时返回错误，下游界面显示错误态且不写入任何状态；无体检记录保持 `attention`，不因读取失败或数据缺失伪报 `ready`；注入报错判 `blocked`，对象型同步错误格式化为可读文字；导出对用户/仓库来源短标签同样做 Markdown 转义。
- 仓库缓存来自 v5 之前的旧版本、缺少 `manifestFiles`：先强制完整刷新再决定 manifest 为显式登记还是自动扫描，避免把显式清单误判为自动扫描。

## 隐私

- 默认采集：无遥测、无分析上报；只访问配置的 GitHub 仓库。
- 本机落盘：`dataDir/state.json` 保存设置、最新标准缓存、活动、草稿与 PR 提案元数据（编号、URL、状态、分支、标题）；v7 审阅室列表与详情仅缓存在进程内存，不写入 `state.json`。不保存令牌、会话内容、工作区文件或 GitHub 响应头；活动时间线会记录审阅动作的 PR 编号、标题与合并 sha。
- v8 新增 `dataDir/history.json` 保存本机快照（规范、清单、覆盖、注入设置、刷新间隔、暂停态；不含 token / ETag / 草稿 / PR 元数据）；最近一次体检报告只在进程内存；活动时间线会记录快照创建 / 删除 / 导入 / 恢复的动作与 id / label（不含 token）。导入 / 导出文件由用户选择路径，导出体检报告或快照 JSON 会写到用户指定位置。
- v9 新增 `dataDir/insights.json` 保存本机观测账本（计数、标准 id、UTC 日桶、工作区路径标签、最近事件类型 / id / 时间 / 截断与省略标记；**不含**提示词正文、检索词、模型回答、会话内容、token 或 GitHub 响应头）；活动时间线会记录「团队洞察已重置」一条（不含 token）。导出 Markdown 与复制内容包含规范标题 / id、覆盖与计数、真实工作区路径与启发式信号；不含规则正文或凭据。导出文件由用户保存到本地选择的位置，分享前请自行审查路径与团队信息。
- v10 新增 `dataDir/recipes.json` 保存本机配方（名称、说明、色调、标准 id、层覆盖、双层预算与当前激活 id；不含标准正文、提示词文本、检索词、token 或会话内容）；活动时间线会记录配方保存/激活/停用/删除的 id 与名称（不含 token）。交付健康报告只从现有状态在内存中派生，不写入 `state.json`、`recipes.json`、`insights.json`、`history.json` 或单独文件；复制/下载由用户显式触发，文件包含仓库 slug、配方名/摘要、规范计数与状态、工作区相关的观测摘要、最近活动标签与体检摘要（**不含**规则正文、提示词、模型回答、检索词、token 或会话内容）。可复制的内容仍可能包含团队/本机路径类信息，分享前请自行审查。
- 面板「隐私」卡片展示当前 `dataDir`、`state.json` 路径与令牌来源，便于审计与清理；清理历史可删除 `history.json` 或在界面逐条删除快照。
- 卸载/清理：删除 profile 依赖并删除 `dataDir` 即可；不修改 DSH 全局配置或其他插件。

## 已知边界

- 任何能改写团队仓库默认分支的人都能影响所有客户端下一次同步的提示词——这正是产品能力，因此仓库写权限、PR 评审与分支保护是团队治理的一部分。私有仓库在 GitHub Free 计划下无法强制分支保护，需通过评审文化、CODEOWNERS 与 CI 校验补足。
- 提示注入无法被完全「消毒」：团队标准本身即被信任的指令源。不要把不可信外部内容直接转贴进标准仓库。
- 创作工坊的写回以当前登录者的 GitHub 身份进行：谁持有写权限，谁就能开分支与 PR；插件不提供匿名或机器人账号，也不替代 GitHub 的权限模型。PR 未合并前不会影响任何人的标准库；合并权限完全由 GitHub 决定。
- 「提 PR」「合并」「关闭 PR」都是显式用户动作（表单 / 审阅室确认模态），不是自动发布；插件不会自动合并、自动关闭 PR，也不会在无人确认的情况下改写默认分支。v7 的合并路径只覆盖受管文件与受管分支，并受四道门禁、Host 重校验与 `headSha` 保护；GitHub 上仍可直接操作的合并 / 强制推送 / 分支保护变更不在本插件控制内。
- 草稿与提案元数据保存在本机 `state.json` 中；共享电脑上的其他本机用户可能读到草稿与 PR 标题，但读不到令牌。需要隔离时请使用独立的 DSH profile / 系统账户。
- 流程桥导入的流程保存在 DeepSeek Flow 的当前会话存储中，不随 `onboard-verify` 回滚或卸载本插件自动删除；它包含所选标准的短规则与检查点（不含正文）。同一台机器的其他本机用户若可读该 DSH profile 的存储，也可能读到这些流程内容。DSF 自身的权限、模型凭据与执行行为不在本插件信任边界内。
- 体检不检查 GitHub Actions / 分支保护 / CODEOWNERS / CI 状态，也不验证 token 的写权限（仅反映 GitHub 返回的 `permissions` 位）；不做后台定时体检或自动修复；最近一次报告只在 Host 进程内存，重启后 diff 重新开始。
- 本机快照不是远端备份、不跨设备同步、不加密；卸载插件或删除 dataDir 会丢失历史；恢复后若远端已前进，下一次同步会回到远端最新状态；导入快照的内容真实性由导入者自行负责。恢复时若同时勾选「恢复设置」，会一并恢复当时的注入 / 刷新间隔 / 暂停 / 覆盖设置（仓库始终固定为当前仓）。
- 体检与时光机未做真实 GitHub 写操作（v8 无写路径）；跨仓 / 损坏 / 超限导入与满仓清理的 UI 错误分支由单测 / Host 测试覆盖，未在浏览器 E2E 中逐一走。
- 团队洞察是**本机视角**，不是团队级遥测：看不到其他开发者 / 设备上的注入与工具调用，也不能证明标准改变了回答质量；覆盖是行为代理而非培训成效；质量信号（重复 / 冲突）为规则文本启发式，存在误报 / 漏报，不调用模型、不自动修改标准；只统计 `onboard_*` 工具与系统提示词装配，无法观测模型是否真正遵循了规则、用户是否手工阅读了 GitHub、以及本插件之外注入的规范。工作区路径会出现在 UI / 导出 / 归档证据中；`insights.json` 不加密、不跨设备同步、不随卸载保留（位于 dataDir，可删除）。重置不可撤销。浏览器未穷举上限 / 坏文件 / 并发 / 跨午夜 / 自动刷新 tick，见 `ACCEPTANCE.md`。
- 场景配方是**本机手动选择的自动注入范围**，不是组织级强制策略：配方与报告都不同步到其他开发者；同一仓库的每个人仍需各自选择/激活。标签到标准的预设映射是启发式，可能漏选/误选；配方只影响自动注入，模型仍可通过工具读取全库，因此不能把“未选标准”理解为“模型绝对看不到”。`ready` 只基于本机已知状态，且真实体检路径未在浏览器重跑 `pass` 场景；报告不替代人工发布评审。报告 Markdown 已对插入的短标签/链接做统一转义，但不声明为完整 HTML 消毒器，外部分享仍需复核；`recipes.json` 与报告预览不加密；卸载/删除 dataDir 会丢失本机配方（标准仍在 GitHub）。视图/探针未覆盖真实读屏器、跨浏览器、跨平台或真实断电/磁盘故障（写失败与串行仅受控故障注入 / 慢写测试），见 `ACCEPTANCE.md`。
