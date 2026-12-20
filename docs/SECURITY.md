# 安全与隐私

## 信任边界

```text
GitHub 私有仓库（可能有写权限的贡献者）
        │  只读拉取；内容视为不可信数据
        ▼
DSH Host 插件（本机用户权限）
        │  system prompt / 工具结果 / UI
        ▼
DSH Agent 与会话
```

- 仓库内容**不会被执行**：只做 YAML frontmatter 与纯文本 Markdown 解析；不 `eval`、不载入远端 JS、不运行仓库脚本、不跟随恶意路径。
- 远端内容进入 system prompt 前会经过：纯文本化（压缩空白/换行）、单行 rule 限制、字符预算截断、固定模板包裹。它可能影响模型回答（这是产品目的），但不能单独授予工具权限或改变插件代码；敏感操作仍受 DSH 自身工具权限控制。
- 本地 UI 不直接访问 GitHub 或文件系统；所有写设置/覆盖都经 Typert RPC 校验。

## 令牌

解析顺序：

1. `ONBOARD_SYNC_GITHUB_TOKEN`
2. `ONBOARD_SYNC_TOKEN`
3. `GITHUB_TOKEN`
4. `GH_TOKEN`
5. `gh auth token`（系统 keyring 登录态）

- 令牌只用于 HTTPS 请求 `Authorization: Bearer` 头与 `gh auth token` 子进程；不写入 `state.json`、日志、UI、活动时间线或错误消息。
- UI 只展示来源类型（例如 `gh auth token`）与是否已配置，展示前不回显值。
- 建议使用 fine-grained PAT：仅目标私有仓库、`Contents: Read`（当前版本只读；在线写入能力需更高权限，见下）。
- 只允许 HTTPS `api.github.com` / 配置的 `apiBase`；请求超时 20 秒；不跟随未知重定向（`fetch` 默认行为）。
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
| 常驻 / 场景预算 | 300–8000 / 200–6000 字符 |
| 活动记录 | 保留最近 60 条 |
| 工具 `onboard_search.limit` | 1–10，默认 5 |

YAML 解析使用 `yaml` 包的安全解析；不允许自定义 tag。畸形 frontmatter 的单条标准被跳过并进入 `warnings`，不会拖垮整次同步；**manifest 明确列出的文件缺失**则整次拒绝，避免静默丢标准。

## 失败与降级

- 网络、认证、限流、5xx、畸形内容：保留上一版缓存（或 seed），状态变为 `error`，记录脱敏后的错误与 `keptCache`。
- 本地 `state.json` 损坏：先备份为 `state.corrupt-<ts>.json` 再以默认配置 + seed 启动，并在活动时间线说明。
- 切换仓库后拉取失败：旧仓库缓存失效，只加载新仓库可用的 seed；不会把旧仓库内容冒充新仓库内容。
- 预算不足：优先保留 core，省略项明确告知并可被工具取回；不会无界注入。

## 隐私

- 默认采集：无遥测、无分析上报；只访问配置的 GitHub 仓库。
- 本机落盘：`dataDir/state.json` 保存设置、最新标准缓存与活动；不保存令牌、会话内容或工作区文件。
- 面板「隐私」卡片展示当前 `dataDir`、`state.json` 路径与令牌来源，便于审计与清理。
- 卸载/清理：删除 profile 依赖并删除 `dataDir` 即可；不修改 DSH 全局配置或其他插件。

## 已知边界

- 任何能改写团队仓库默认分支的人都能影响所有客户端下一次同步的提示词——这正是产品能力，因此仓库写权限、PR 评审与分支保护是团队治理的一部分。私有仓库在 GitHub Free 计划下无法强制分支保护，需通过评审文化、CODEOWNERS 与 CI 校验补足。
- 提示注入无法被完全「消毒」：团队标准本身即被信任的指令源。不要把不可信外部内容直接转贴进标准仓库。
- 当前版本只读；任何在线写入/发布能力若后续加入，必须显式申请更高权限 token 并在 UI 中二次确认。
