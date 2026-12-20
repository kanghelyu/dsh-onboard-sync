# Changelog

本项目按大版本迭代。每个大版本都有独立评审、修复与可复现的验收证据；完整评审记录与截图见 [docs/iterations/](docs/iterations/)。

## v4.0.0 — 2026-12-21 — Accessible & Responsive Shell

主题：把「装得上」变成「在真实 DSH 宿主里对每个人都好用」。围绕容器级响应式、键盘与读屏、模态叠层、浅色主题和真实浏览器验收做一次外壳级重构。

### 响应式与布局
- `.ob-root` 成为 inline-size 容器，布局断点全部改用 `@container ob (...)`；顶栏/侧栏/主区跟随宿主面板的真实宽度，不再依赖视口 media query。
- 新增 1180 / 1080 / 900 / 640px 断点；900px 以下侧栏变为真正的模态导航抽屉（`role=dialog`、背景 `inert`、焦点陷阱、遮罩点击、Esc 与菜单按钮 `aria-expanded` 同步）。
- 修复侧栏 `SYNC PULSE` 在 1180–1366px 与 390px 导航内被 flex 压缩裁切：`.ob-pulse/.ob-sideblock` `flex:none`，内容区可滚动；统计四列阈值提高到容器 1060px，1080 以下折叠 2×2，脚注换行、窄卡隐藏英文小标、图标收缩。
- 低高度/窄容器下 `.ob-root` 与滚动区完整贴合宿主高度，滚动不再被裁切。

### 可访问性与模态
- `modalStack` 管理可叠加的抽屉、命令面板与移动导航；只有栈顶响应 Esc / Tab，背景 `inert` 使用 React 19 布尔语义。
- 新增 `isUsableFocusTarget` / `lastOpener` / `restoreFallbackFocus`：跨模态交接（面板 Enter → 抽屉、导航 → 面板）关闭后焦点回到真实触发点或可见的搜索/菜单按钮，不再落到 `body`。
- 命令面板选项 `role=option` + `aria-activedescendant`，但全部 `tabIndex=-1`、滚动列表 `tabIndex=-1`；焦点陷阱只把 `tabIndex >= 0` 的真实 Tab 停靠点纳入循环，Tab / Shift+Tab 始终停在搜索框，既不落到选项，也不会跳到宿主按钮。
- 移动端 Tab 循环不逃逸；同步动态筛选 Tab 支持左右方向键并同步 `aria-selected` / 面板标签。
- 详情抽屉的复制按钮在剪贴板 API 缺失或被拒绝时明确提示失败，不再误报「已复制」。
- 暗色为设计基线，浅色跟随 DSH 主题 token；`prefers-reduced-motion` 下动效一帧完成、滚动即时。

### 验收与独立评审
- 独立 `v4-reviewer` 在真实 DSH 实例中以真实键鼠复测；首轮 **PASS WITH FIXES**（0 P0 / 1 P1 / 3 P2 / 1 P3），全部修复；复核发现命令面板焦点陷阱回归（新 P1），再次修复并复验。逐项证据见 [`docs/iterations/reviews/v4.0.0.md`](docs/iterations/reviews/v4.0.0.md)。
- 新增 `scripts/e2e.mjs`：对真实 DSH 实例执行响应式矩阵（6 视图 × 6 视口）、模态叠层、焦点归还、命令面板 Tab 循环、移动导航、复制失败、滚动复位、筛选键盘操作与 console 断言；**69/69 通过**。
- `client-smoke` 新增 v4 源码契约（容器查询、布尔 inert、`hasData` 观察器、模态栈、焦点回退、panel/option `tabIndex`、统计断点/脉冲规则）；`tests` 52/52。
- 新增 [`docs/ACCEPTANCE.md`](docs/ACCEPTANCE.md) 可复跑验收门禁与真实宿主证据；新增 v4 真机截图（`docs/screenshots/v4/`）及 README 界面预览。

## v3.0.0 — 2026-12-20 — Reliability & Resilience

主题：把「能用」变成「敢长期挂着」。集中修复独立宿主评审发现的竞态、限流、默认分支与输入边界问题，并首次为宿主/网络层补齐自动化集成测试。

### 同步状态机
- 重写同步调度：每次运行拥有独立 `generation` + `AbortController`；切换仓库、暂停、停止时立即中止旧运行并等待其收尾。
- **修复仓库切换串数据**：旧仓库的迟到响应即使无视 AbortSignal 返回，也会被 generation/key 守卫丢弃，绝不写入 `cache`、状态、活动日志或本地持久化；新仓库从 seed → 远端重新开始。
- 同仓库并发 `refresh` 共享同一个 Promise；手动/自动/工具同步不再互相覆盖状态。
- `saveSettings` / `setStandard` / `resetOverrides` 串行化，避免双击或 UI 连续操作造成状态写回乱序。
- `stop()` 会中止在途请求、等待取消落盘、保持缓存可用，并把状态收尾为 `ok/idle`。

### GitHub 读取
- `repository.ref` 支持 `auto`（默认）：通过 `GET /repos/{owner}/{repo}` 解析默认分支 `default_branch` 后再读取 tree；旧配置 `main` 遇到 404 时自动回退到默认分支并重试一次（`master` 等仓库不再需要手工改设置）。
- `Retry-After` 支持秒数与 HTTP-date；次级限流优先于 `x-ratelimit-reset`；退避严格按服务器窗口执行（1 秒下限），不再被更长的常规刷新间隔覆盖。
- 解码后再做累计字节复检：即使 tree 声明的 `size` 造假，超过 4 MiB 总预算仍会拒绝。
- 401 时清空 `gh auth token` 缓存，重新登录后下一次刷新立即生效。
- 外部 AbortSignal 接入每个请求与响应体读取（含默认分支查询与 blob 下载）；超时/取消对挂起的 body 同样生效，超时与主动取消可区分。
- 403 次级/滥用限流即使没有 `x-ratelimit-remaining: 0`，也优先服从 `Retry-After`，不再误判为权限问题。

### 输入边界与工具契约
- `title` ≤ 120、`rule` ≤ 240、`summary` ≤ 400 改为**硬上限**（跳过并给出警告）；去除 C0/C1、零宽与 bidi 控制字符；`summary` 派生同样净化。
- 畸形仓库 slug（`owner`、`a/b/c`、含空白）明确报错，不再静默保留旧仓库。
- `onboard_sync` 首同步失败时 `source: "none"`、`repository: null`，不再误报 settings；切仓库后缓存来源与 `url` 正确指向新仓库。
- `onboard_list` 的工具契约补齐声明式 `cwd`；`onboard_*` 数据源始终来自缓存自身。
- 规则详情链接对含 `/` 的分支名逐段编码。
- 种子/离线 `auto` 不再被当作已解析分支：显示「auto · 默认分支」，不生成 `auto → auto` 或 `/blob/auto/` 死链；Flow 页同步显示 `auto → <branch>`。

### 设置页
- Branch/Tag 输入支持 `auto`（默认分支）与 `main`、`release/2026.12` 等；已同步时显示 `auto → <resolved>`，校验/错误/提示文案同步更新。
- 仓库切换/暂停入队时立即取消正在进行的设置刷新；`saveSettings` 把刷新移出 mutation chain，新仓库无需等待旧请求收敛。

### 独立复审（v3-reviewer）
- 独立复审首次结论 **FAIL**（1 P1 + 2 P2 + 1 项低置信度缺口）；报告与逐项处置见 [`docs/iterations/reviews/v3.0.0.md`](docs/iterations/reviews/v3.0.0.md)。
- P1：挂起响应体超时/取消失效 → 已修复并加回归；P2：连续切换仓库被旧刷新阻塞 → 已修复并加回归；P2：离线 `auto` 误报已解析 → 已修复并加回归。

### 测试与验收
- 新增 `test/github.test.mjs`（12 项：默认分支解析、legacy 回退、Retry-After、外部取消、解码后字节上限、ETag 304、挂起 body 超时/取消、403 滥用限流、401 清 token 缓存）。
- 新增 `test/host.test.mjs`（9 项：切仓库竞态、同键去重、失败保留缓存、限流退避、普通退避、stop 取消、首同步失败契约、auto 显示、排队切换 abort、离线种子 auto）。
- 总计 **52/52** 通过；`client-smoke` 通过（rev `3c8913023043`）。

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
