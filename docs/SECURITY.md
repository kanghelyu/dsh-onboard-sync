# 安全与隐私

## 信任边界

```text
GitHub 私有仓库（可能有写权限的贡献者）
        │  拉取快照；内容视为不可信数据
        │  写回：只允许「新分支 → 提交 → Pull Request」，不直写默认分支
        ▼
DSH Host 插件（本机用户权限；草稿与校验在本机完成）
        │  system prompt / 工具结果 / RPC / UI
        ▼
DSH Agent 与会话；GitHub 上的评审者只看到 Pull Request
```

- 仓库内容**不会被执行**：只做 YAML frontmatter 与纯文本 Markdown 解析；不 `eval`、不载入远端 JS、不运行仓库脚本、不跟随恶意路径。
- 远端内容进入 system prompt 前会经过：纯文本化（压缩空白/换行）、单行 rule 限制、字符预算截断、固定模板包裹。它可能影响模型回答（这是产品目的），但不能单独授予工具权限或改变插件代码；敏感操作仍受 DSH 自身工具权限控制。
- 本地 UI 不直接访问 GitHub 或文件系统；所有写设置/覆盖/草稿/提交都经 Typert RPC 校验。草稿不是标准，不会进入提示词、工具或团队仓库，直到用户显式提 PR 且被合并。

## 令牌

解析顺序：

1. `ONBOARD_SYNC_GITHUB_TOKEN`
2. `ONBOARD_SYNC_TOKEN`
3. `GITHUB_TOKEN`
4. `GH_TOKEN`
5. `gh auth token`（系统 keyring 登录态）

- 令牌只用于 HTTPS 请求 `Authorization: Bearer` 头与 `gh auth token` 子进程；不写入 `state.json`、日志、UI、活动时间线或错误消息。
- UI 只展示来源类型（例如 `gh auth token`）与是否已配置，展示前不回显值。
- 最小权限：只同步标准只需 fine-grained PAT 的 `Contents: Read`；创作工坊提 PR 需要目标私有仓库的 `Contents: Read and write` + `Pull requests: Read and write`。只读 token 仍可浏览、写草稿、校验；点「创建 Pull Request」时会收到明确的权限错误，不会伪报成功。
- 写权限只在 `submitDraft` 调用的 `proposeChange` 路径使用；同步、预览、工具和状态刷新始终只读。插件不合并、不关闭、不批准 PR，也不直写默认分支。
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
- **不越权合并**：插件没有合并、关闭、批准 PR、修改分支保护的 API 调用；PR 的评审、CI 与合并全部留在 GitHub 治理流程里。同步只读默认分支的合并结果。
- **状态刷新**：`refreshProposal` 只读 PR 状态（open/merged/closed），不修改草稿内容；PR 关闭后草稿仍可继续修改并重新提交。

## 失败与降级

- 网络、认证、限流、5xx、畸形内容：保留上一版缓存（或 seed），状态变为 `error`，记录脱敏后的错误与 `keptCache`。
- 本地 `state.json` 损坏：先备份为 `state.corrupt-<ts>.json` 再以默认配置 + seed 启动，并在活动时间线说明。
- 切换仓库后拉取失败：旧仓库缓存失效，只加载新仓库可用的 seed；不会把旧仓库内容冒充新仓库内容。
- 预算不足：优先保留 core，省略项明确告知并可被工具取回；不会无界注入。
- 提交 PR 失败（权限不足、分支已存在、网络/限流、校验失败）：草稿保留，错误脱敏后回显并记录活动；不创建虚假的 `proposal`，不把失败当成已提交。
- 仓库缓存来自 v5 之前的旧版本、缺少 `manifestFiles`：先强制完整刷新再决定 manifest 为显式登记还是自动扫描，避免把显式清单误判为自动扫描。

## 隐私

- 默认采集：无遥测、无分析上报；只访问配置的 GitHub 仓库。
- 本机落盘：`dataDir/state.json` 保存设置、最新标准缓存、活动、草稿与 PR 提案元数据（编号、URL、状态、分支、标题）；不保存令牌、会话内容、工作区文件或 GitHub 响应头。
- 面板「隐私」卡片展示当前 `dataDir`、`state.json` 路径与令牌来源，便于审计与清理。
- 卸载/清理：删除 profile 依赖并删除 `dataDir` 即可；不修改 DSH 全局配置或其他插件。

## 已知边界

- 任何能改写团队仓库默认分支的人都能影响所有客户端下一次同步的提示词——这正是产品能力，因此仓库写权限、PR 评审与分支保护是团队治理的一部分。私有仓库在 GitHub Free 计划下无法强制分支保护，需通过评审文化、CODEOWNERS 与 CI 校验补足。
- 提示注入无法被完全「消毒」：团队标准本身即被信任的指令源。不要把不可信外部内容直接转贴进标准仓库。
- 创作工坊的写回以当前登录者的 GitHub 身份进行：谁持有写权限，谁就能开分支与 PR；插件不提供匿名或机器人账号，也不替代 GitHub 的权限模型。PR 未合并前不会影响任何人的标准库；合并权限完全由 GitHub 决定。
- 「提 PR」是显式用户动作（表单确认），不是自动发布；插件不会自动合并、自动关闭 PR 或自动改写默认分支。若未来加入更强的发布/审批能力，需单独威胁建模并升级评审门禁。
- 草稿与提案元数据保存在本机 `state.json` 中；共享电脑上的其他本机用户可能读到草稿与 PR 标题，但读不到令牌。需要隔离时请使用独立的 DSH profile / 系统账户。
