# Changelog

本项目按大版本迭代。每个大版本都有独立评审、修复与可复现的验收证据；完整评审记录与截图见 [docs/iterations/](docs/iterations/)。

## v2.0.0 — 2026-12-20 — Quiet Context & Retrieval

主题：让标准「安静地到达」且「查得到」，而不是把仓库塞进提示词。

### 注入层
- 新增 `renderCombinedPrompt`：常驻层与工作区场景层共享**一个** `## Team Onboarding` 头、一段总说明和一行 footer；常驻在前，场景在后，合计长度受 `maxChars + contextualMaxChars` 硬约束。
- 每条规则改为 `- [core|rec|opt] <id> — <标题>: <rule>`，ID 可直接交给 `onboard_get`，优先级一眼可见。
- 装入严格按 core → recommended → optional；遇到第一条放不下的规则即停止，不再用低优先级小条目挤掉高优先级大条目（修复优先级反转）。
- 预算极紧时回退到最高优先级的一条并截断，明确标记 `truncated`；被省略项以 `+N more via onboard_list.` 收尾。
- 版本标签从 commit/tree sha 改为**规则内容指纹** `rules <7位哈希>`（`contentRevision`）；仅 manifest 版本号或空提交变化时，提示词保持不变，减少无意义缓存失效；seed 标注 `bundled seed`。
- 独立预览层（`renderResidentPrompt` / `renderContextualPrompt`）保留 footer 供界面展示；实际注入路径不再重复。
- 常驻预算下限由 300 放宽到 160 字符、场景预算下限由 200 放宽到 80 字符，给开发者更大的调参自由；极紧预算行为有测试覆盖。

### 工作区匹配
- 不带 `/` 的模式（`dsh-*`）只匹配末级目录名；新增 `**/agent working/**` 这种整树写法。修复祖先目录误匹配（如 `agent working backups` 命中 `*agent working*`）。
- 种子规范、团队仓库与文档全部改用新写法；标准仓库发布 v2.4.0。

### 检索与工具
- `onboard_search`：新增中文二元组覆盖率（≥50%）与按序字符匹配；英文支持复数/`-ies`/`-es` 词形变化；跨 id、标题、标签、摘要、rule、category、owner、checks、正文加权排序。
- `onboard_list`：支持与搜索相同的 matcher；`query` 大小写、中文、词形行为一致；新增声明式 `cwd` 参数，可为 `matching` 规则附加 `matched`。
- `onboard_list` / `onboard_search` 输出瘦身：只返回 id、标题、rule、优先级、生效方式、标签、owner（及 score），不再重复 summary；完整内容仅在 `onboard_get` 返回。
- `onboard_list` / `onboard_get` / `onboard_search` / `onboard_sync` 的 `source`、`repository` 改为取自**缓存自身**，首同步失败或切仓库期间不再把 settings 误报成数据来源；新增 `rulesRevision`。
- `onboard_sync` 在缓存属于旧仓库时标记 `stale: true`。
- 工具描述重写为干净、无重复的英文触发说明，避免与宿主常驻提示重复。

### 界面与工程
- 设置页版本号改用插件版本（修复误显示规范集 manifest 版本）；更新时间改为「上次同步尝试」。
- 设置页工具说明与注入实验室预算步进、下限同步更新。
- 测试：新增 `test/prompt.test.mjs`（9 项：组合预算、优先级、回退、内容指纹、中英文检索）；总计 30/30 通过；client-smoke 通过。

### 已知问题（进入 v3.0.0）
- 宿主评审报告的竞态、Retry-After、默认分支、畸形 slug、长度硬上限、解码后字节复检、同步 abort、401 token 缓存问题将在 v3.0.0 统一修复并补集成测试。

## v1.0.0 — 2026-12-20 — Foundation

首个可用版本：把团队开发流程与注意事项放进一个私有 GitHub 仓库，自动同步到 DSH，并以可视化面板、system prompt 注入与 `onboard_*` 工具交付给 Agent。

### 宿主
- 私有 GitHub 标准仓库读取：tree + blobs API、ETag/304、README/manifest/frontmatter 解析、目录穿越防护、文件数/体积上限、token 仅来自环境变量或本机 `gh auth token` 且不落盘。
- 可调自动刷新（15 秒–24 小时，预设 30s/1m/5m/15m/30m/1h）、失败退避、暂停、手动刷新、本地启停/激活方式覆盖、离线 seed 回退、状态持久化到 `~/.dsh/onboard-sync/state.json`。
- 常驻注入 + 工作区匹配注入 + 手动按需三层；预算、转义/换行折叠、优先级排序、启用开关。
- 注册 `onboard_list`、`onboard_get`、`onboard_search`、`onboard_sync` 四个原生 DSH 工具。
- Typert Remote RPC（namespace `onsync`）：`status` / `refresh` / `saveSettings` / `setStandard` / `resetOverrides` / `preview`。
- 动态挂载 system prompt section（order 610），更新后通过 replacement 通知；销毁时清理。

### 客户端
- DSH 原生插件面板：侧栏「同频」图标 + 设置页入口，含概览、标准库、同步动态、注入实验室、标准流、设置六个视图。
- 玻璃拟态 + 深色极光 + 声呐轨道视觉；响应式布局与无缝滚动。
- 标准搜索、分类/激活/启停过滤、详情抽屉、本地覆盖、仓库切换、间隔调节、预算滑杆与实时预览（防抖、请求序号防陈旧响应）、Markdown 渲染（转义 HTML，仅 linkify http/https）、Toast、错误/加载/空状态。
- 完整设计系统 `styles.js`（约 2,400 行，524 个静态 `ob-*` 类，浅/深色自适应；修复未加引号 grid 模板、滚动容器高度、窄屏溢出与文本换行）。

### 标准仓库与文档
- 私有标准仓库 `kanghelyu/dsh-onboard-sync-standards`（v2.4.0，9 条标准：4 常驻 / 2 工作区触发 / 3 手动，含 README、校验脚本、CI）。
- 中英 README、安装指南、标准编写指南、[docs/ACCEPTANCE.md](docs/ACCEPTANCE.md)、[docs/iterations/](docs/iterations/)。
- 评审机制：5 路独立评审（架构/宿主、UI/UX、提示词与检索、QA、文档/发布），逐项修复并记录。

### 验证
- `node --test` 21/21 通过；`node scripts/client-smoke.mjs` 通过；`node scripts/verify-standards.mjs` 通过。
- 真实 DSH 实例中加载客户端、完成同步并逐页截图验收；发现的 React 渲染错误与滚动裁切问题已修复并验证。
