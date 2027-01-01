# Changelog

本项目按大版本迭代。每个大版本都有独立评审、修复与可复现的验收证据；完整评审记录与截图见 [docs/iterations/](docs/iterations/)。

## v11.6.0 — 2026-12-30 — 上下文提示词自动更新（正式发布）

- 仓库同步拿到内容更新后，可由用户选择的 Subagent 重新提炼注入用提示词。Settings 新增独立卡片：自动更新默认关闭、可手动立即更新、选择跟随 DSH 默认模型或已授权路由、查看可更新/已刷新/等待更新数量与最近一次结果。只更新并保存插件内的 `promptOverrides`，不修改仓库文件。
- 新增 `src/host/prompt-refresh.js` 与宿主流程：手动模式刷新全部已启用且 prompt 合法的标准，自动模式只补缺失/过期项；单次最多 32 条。模型返回严格 JSON，必须精确覆盖请求的 id；prompt 必须一行、≤160 字符、ASCII 且含至少两个字母。成功后以内容指纹绑定覆盖；来源再变时旧覆盖自动失效并保留待下次刷新。生成期间来源变化则整批拒绝，取消/切换仓库/停止/相关设置变更会中止运行。
- 复用受限的 `spawn` + `chat` 预设边界（独立、不继承父上下文）；provider 须声明 `agentPreset`；用户自选模型仅在 `subagentModelSelection.allowedRoutes()` 授权且 provider 声明 `agentOptions` 时作为 `agentOptions` 传入，默认不改全局模型。没有活跃会话时，自动触发记录跳过，手动报错。新增 `promptRefreshStart` / `promptRefreshCancel` / `resetPromptOverrides` RPC，以及 `promptRefresh` 状态、错误提示和恢复确认。界面补齐中英文文案、焦点样式与 560px 容器折行。
- 测试 **360/360 通过**；构建客户端 rev `082a24ee104a`；`client-smoke` PASS（1560 个字面 class、16 个动态前缀、新增 prompt-refresh 契约）。真实 DSH 11.6.0 live 手动刷新两次均 5/5 成功（默认模型；RPC 驱动 25.6 秒、最终全 UI 点击 34.3 秒）；最终全 UI 流程覆盖运行态、完成态与「恢复仓库提示词」二次确认，结束后覆盖回到 0/5、数据恢复；自动开关 UI 实测 false→true→false；1600/1024/390 布局无溢出。自定义模型与自动触发未做 live 实跑（分别由单测/host 集成测试覆盖），详见制作机本地验收归档 `docs/iterations/evidence/v11.6.0/README.md`（未随仓库发布）。
- 版本 `package.json` / `package-lock.json` / `PLUGIN_VERSION` 升为 `11.6.0`，2026-12-30 正式发布：GitHub Release v11.6.0 提供预构建包 `dsh-onboard-sync-11.6.0.tgz` 与校验和（见 [docs/DELIVERY.md](docs/DELIVERY.md) 的 v11.6 补记）；2027-01-01 另附同字节固定名 `dsh-onboard-sync.tgz` 供 `releases/latest/download/` 使用。npm latest 仍为 `11.1.0`（本机未登录，未发布到 npm）。
- **产品介绍视频（2026-12-30 · 03:51 术语修订版）**：3 分 51 秒中文导览 `onboard-sync-v11.6.0-tour.mp4`（1920×1080 / 30 fps，230.533 s，6916 帧，83,862,202 B，SHA-256 `452d5d9a0e0af53ad57a99ec07d78dc2f2315e03d40bfd27aba2fd88de33f15e`）替换旧视频入口。本版把旁白、字幕与图形中的内部简称统一改成更直白的「每次对话自动注入 / 命中场景才追加 / 需要时再查阅」（插件真实界面原有标签不改），重写并压缩旁白、重定时；以「这周要发版」串起总览、规范库与场景配方，以「仓库变了，提示词怎么跟上」讲清 v11.6 提示词自动更新，最后落到创作工坊。32 条旁白全部按新时间线重排（24 条按修订文案重新合成，8 条未改文案沿用）；原创配乐《同频 · 轻声》做 17 段保音高变速重剪（0.9837–1.4545×，同一首原创曲目），音效按新时间线重排并重新混音；重录了总览中「同步完成：更新 1（共 11 条，rev 13203a5）」的真实页面结果。**第 05 章由 Computer Use 在隔离的 DeepSeek Harness 桌面窗口中实际点击完成**（开启自动更新 → 选演示模型 → 仓库变化 → 同步 → 只刷新变化项），成片使用真实 CUA 截图重排；其余六个工作区为隔离 Web 界面的 Playwright 连续分帧实拍，开场/章节/收束/片尾为原创动态图形。GitHub 与模型为本地 mock，未真实提交 PR，未触碰用户私有窗口；浏览器 Edge 的 CUA 授权超时未重试；未做人工听审。03:58 目的优先版归档于制作工程 `build/archive/before-terminology/`，04:14 CUA 补拍版归档于 `build/archive/before-purpose/`。成片、封面、字幕、故事板、QC 与边界见 [docs/VIDEO.md](docs/VIDEO.md) 及制作工程 `release/video/`；成片与完整交付包仅在本机 `release/video/`，未上传 Release；v11.6.0 已作为源码与插件包发布，片尾 GitHub 入口已生效。
- **发布后记录（2026-12-30；2027-01-01 状态更新）**：已向 Awesome DSH Plugin 提交 v11.6.0 与 DeepSeek Flow v0.12.2 的条目更新 [PR #28354](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/28354)，仅修改 `data/plugins/*.yml`；两项 CI（`check`、`Submission gate`）通过，**该 PR 已于 2026-12-30T19:54:38Z 由维护者合并**（merge commit `ea0b8457ce3fce2daa799948742d12f8e80ca923`），条目固定 tarball 已更新到最新版本。按用户要求本次不发布 npm，npm latest 仍为 `11.1.0` / `0.12.0`；市场版本号与一键安装目标仍按 npm 映射解析，npm 未更新期间可能显示旧版或一键安装旧版，最新版请使用 GitHub Release tarball。未改动已发布 tag、tarball 或视频。

## v11.5.1 — 2026-12-28 — 滑块轨道与滑块同步（随 v11.6.0 发布）

- 修复设置页「Refresh interval」滑块轨道不随滑块移动的问题：该 range 没有传入 `--fill`，CSS 始终使用 40% 的回退值。现在轨道填充由当前值、最小值、最大值实时计算，点选、拖动与键盘（Home / End / 方向键）都会同步更新滑块和轨道。
- 场景配方编辑器的两个预算滑块补上同样的动态填充，并从浏览器原生 `accent-color` 外观改为共享 `.ob-range` 自定义样式；设置页与注入预算的既有滑块也统一走公共纯函数 `src/client/range-fill.js`。未传 `--fill` 时安全回退到 0%。
- 新增 4 项 `range-fill` 单元测试与 `client-smoke` 滑块契约断言（range 数量与 `rangeFillStyle` 调用数量一致、具体设置/配方表达式、移除了静态 40% 回退）。测试 **348/348 通过**；构建客户端 rev `e170cbfed590`。
- 真实 DSH 页面 live 复测：设置页 300 s（7.95%）→3020 s（83.821%）→`End` 3600 s（100%）→`Home` 15 s（0%）；未保存配方 editor resident 1600→6980（18.367%→86.99%）、context 800→4040（12.162%→66.892%）；`--fill` 与浏览器实际绘制的渐变色标一致，且 `appearance:none`。未点击 Apply / Save。运行中的宿主仍报告 v11.4.0（未重启），滑块修复为纯客户端逻辑；宿主侧仅版本常量与证据、文档变更。证据见制作机本地验收归档 `docs/iterations/evidence/v11.5.1/`（未随仓库发布）。
- 版本 `package.json` / `package-lock.json` / `PLUGIN_VERSION` 升为 `11.5.1`（本地工作树，未发布）。

## v11.5.0 — 2026-12-28 — 生成前明确确认（随 v11.6.0 发布）

- GitHub 仓库浏览器检查出「尚未生成规范」且允许生成后，**先自动弹出确认框，再让用户决定是否使用 Subagent**。此前必须点击详情里的「Generate standards with a Subagent…」才会开始（并非直接启动）；现在点击该按钮只打开确认，选择仓库并完成检查后也会自动呈现同一个确认，真正开始须再次明确确认。
- 确认框写明 Subagent 的读取范围（仓库元数据、文件路径和有限的相关文档；不克隆或执行仓库代码）、写入结果（通过验证后提交到新分支并创建 Pull Request，不直接写默认分支），以及取消的后果（不启动 Subagent，不打开或改动仓库）。
- 生成请求只在明确确认后发送：首次生成只能从确认框点击「Generate standards」启动；如果启动失败，点击「重试启动」或「重试生成」也会重新打开同一个确认框，不会直接重试（符合规范仓库的「打开」/「重试打开」不涉及生成，仍直接执行）。`Not now`、`Esc`、遮罩与右上角关闭都只关闭确认框并保留检查结果，不启动 Subagent、不创建分支或 PR。自动弹出时初始焦点位于 `Not now`，避免误按回车直接开始；`role="alertdialog"` / `aria-modal="true"` 弹窗内的 Tab 焦点被限制，打开时背景 `inert` + `aria-hidden`。从按钮打开时关闭后焦点还给该按钮；自动弹出（无触发按钮）时还给弹出前的焦点（实测为当前选中的仓库条目）。打开后 450ms 内的鼠标点击被忽略（键盘激活放行），与宿主启动占位一起防双击/并发。
- 检查结果为「符合规范」「不符合规范」时行为不变：前者直接打开标准工作区，后者只显示失败原因且不出现确认框；「尚未生成规范」但缺少写权限或不满足生成前提时也不会出现确认框。
- 真实 DSH 页面 live 验收（最终客户端 rev `469451862164`）：四种取消路径后均为 0 `repositoryOnboardStart`、无 job；点击确认后才观察到恰好一次 `repositoryOnboardStart` 请求；该请求被拦截中止而进入启动失败界面后，点击「重试启动」重新打开确认框，不发送第二个请求。为不创建真实任务/分支/PR，最后一次确认请求在浏览器内被拦截并中止，未发送到宿主；未启动真实 Subagent 模型运行。另实测 1600×1000、390×844、390×560 布局、短屏滚动、焦点归还与英文无中文残留。**验收时运行中的 DSH 进程仍是 v11.4.0 宿主（`/api/onsync/status` 实测返回值；进程未重启），新客户端已加载；宿主侧 token/并发/preset/指令过滤改动只有离线测试覆盖，需重载或重启后再做 live 复验。** 证据见制作机本地验收归档 `docs/iterations/evidence/v11.5/`（未随仓库发布）。
- 按五路独立评审（evidence / UX / host / consent / visual）整改：宿主启动占位并发保护、`chat` 预设与能力门槛、过滤代理指令文件、确认凭证绑定、UI portal/inert 与焦点归还、动态宿主文案英译、选中项焦点环、短屏滚动与底部操作区、450ms 双击防护。未关闭的 P2/P3（启动 RPC 超时丢响应、inspect 取消/超时、取消与建分支竞态等）与验证边界如实记录在证据 README 第 5 节。
- 版本 `package.json` / `package-lock.json` / `PLUGIN_VERSION` 升为 `11.5.0`（工作树本地版本，未发布）。本轮测试由 333 项增至 **344/344 通过**；构建、client-smoke 与 live 确认交互验收见制作机本地验收归档 `docs/iterations/evidence/v11.5/README.md`（未随仓库发布）。

## v11.4.0 — 2026-12-26 — 多仓库工作区与 GitHub 仓库接入（随 v11.6.0 发布）

- 顶栏新增仓库工作区切换器：列出已经接入的规范仓库与只读文档仓库，可直接选择切换；再次添加相同仓库只刷新所选 ref。菜单底部可按 `owner/repo#branch` 接入新的规范仓库或文档仓库。
- 仓库菜单新增 **GitHub 仓库浏览器**：通过当前 GitHub 登录分页读取账号可访问的仓库（owner、协作者与组织成员仓库，含私有；最多 10 页 × 100 个），按最近更新排序，显示总数、可见性与当前接入标记，并支持按 `owner/repo`、描述、语言与主题实时搜索。只读取仓库列表，不修改仓库。
- 选定仓库后先检查团队规范格式并明确分类：**符合规范**的仓库直接打开标准工作区；**尚未生成规范**且可写的普通仓库经确认后启动真实 DSH Subagent 生成；**不符合规范**（空仓库、已归档/禁用、无写权限、清单或规范校验失败、已有 `standards/*.md` 却缺少有效清单等）显示原因、不打开、不修改。检查失败与「不符合规范」分开提示。
- Subagent 只返回结构化规范数据：宿主给出仓库元数据、文件路径及有限的相关文档，不克隆或执行仓库代码；目标 5 条、接受 3–8 条，用现有 `core.js` 规则清洗与严格校验（id、rule、prompt、正文长度、activation、workspaces 等），再从拟提交内容重新构建快照，要求清单来源为 manifest、至少 3 条、0 告警。
- 生成结果由现有 GitHub 客户端提交到新分支并创建 Pull Request（`.onboard-sync.json` + `standards/NN-<id>.md`），不直接写默认分支；合并前工作区固定在该提案分支，成功后自动打开并显示 PR 链接。子任务非正常结束、返回非 JSON、校验失败、PR 或复核失败、取消时都明确失败且不打开工作区。
- 已接入为只读文档的仓库也可从浏览器选择：检查提示将升级为规范工作区；生成与 PR 成功后在同一数据目录、同一仓库身份上原位转换，清除旧文档只读行与文档源登记，再以完整标准工作区打开，避免同一仓库出现两个工作区。
- 每个仓库成为独立的 Onboard 数据工作区：独立 `state.json`、文档缓存、草稿、历史快照、观测、配方与角色锁；切换时按仓库快照整体替换，不合并旧仓库的行。主规范仓库沿用旧数据根目录，其余位于 `repositories/<owner__repo>/`。
- 规范工作区只显示总览、规范库、场景配方、同步动态、进阶工具与设置；文档工作区只有文档（只读）与专用设置页，不显示规范、草稿、历史、配方、活动或标准注入控件，`Ctrl/⌘ + K` 在文档工作区不打开命令面板。顶栏仓库菜单是文档仓库接入/切换入口，设置页可回到当前文档仓库的阅读页。
- 修复旧单仓路径迁移：原规范仓库留在根目录，已有文档来源各自升级为文档工作区；原语料和文档不串仓。注册表损坏、活动仓库缺失、重复仓库、跨角色冲突、超过 32 个仓库等情况均显式报错。
- 保留原有规范和文档写入的跨宿主角色锁与提交前复核；设置页切换数据源不再清空旧仓库，而是添加/进入该仓库工作区；总览、文档页和设置文案更新为多仓库语义，并移除标准工作区中陈旧的文档管理入口。
- 版本 `package.json` / `package-lock.json` / `PLUGIN_VERSION` 升为 `11.4.0`（当轮工作树本地版本，未发布；后续由 v11.5.0 接续）。测试增至 333 项；真实隔离 DSH 实例 + 真实 GitHub 仓库 + 真实 Subagent 验收了非合规拒绝、未生成仓库的 Subagent 生成与 PR、合规仓库直接打开、只读文档仓库升级；多仓切换另有 70 项 UI 验收。完整记录见制作机本地验收归档 `docs/iterations/evidence/v11.4/`（未随仓库发布）。

## v11.3.0 — 2026-12-26 — 私有项目文档库（正式发布）

- 保留主规范仓库，新增最多八个独立只读 Markdown 来源、双语总览与文档浏览、`onboard_docs` 以及逐源刷新状态。文档不自动注入。
- 核对私有可见性、仓库数字 ID、分支、提交、文件树及 Git blob；启动先验证权限。限流退避、并发写入保护、停用清缓存。构建不再把相邻私有仓库复制到种子目录。
- 独立评审后修复：多宿主旧快照回写、限流重试、分支大小写、后台刷新期间撤销访问、局部失败误报成功。发布前复审又修复了规范仓库与文档源在跨宿主并发切换时的互斥缺口（共享角色锁、提交前重新核对角色）、分页读取缺少 `revision` 的校验，以及 GitHub 错误响应体卡住时丢失 401/403/404 或限流语义的问题。第三轮复审继续修复：锁回收改用每个竞争者独有的 claim，避免崩溃遗留的 reclaim guard 永久阻塞；Windows 无法立即释放的旧锁用持久 release marker 移交所有权；文档提交在角色锁内同步发布 stamp 与 rows，并移除持锁等待文档队列的循环依赖；另一宿主切换规范仓库后，旧 live host 的标准注入、检索、刷新与普通设置写入一律 fail-closed，只有显式保存规范仓库（包括主动选回旧仓库）才丢弃旧缓存并重新加载。后续复审还加固了不可复用的锁代际、仅由可信实例身份判活、异常探测失败关闭、陈旧宿主的历史/文档读取、首次角色建立与已有状态删除竞态，以及陈旧宿主对同一仓库的普通设置保存不得覆盖胜者。
- 合并上游 seed 路径修复并保留本地文档库后，`pnpm check`：`node --test test/*.test.mjs` **307/307 通过**，构建与 `client-smoke` 通过。最终独立只读复审为 PASS；已用真实私有索引验证双语服务端渲染与运行中 Host 的按提交读取；尚未在已登录的桌面或移动页面做交互验收。
- 回退：如规范注入回归、文档越权或加载失败，由本地维护者先停用文档源，切回已核验的 v11.2.0 包并重载，检查原规范索引和注入。旧版不读取新缓存。

## v11.2.0 — 2026-12-24 — Forest Studio · 视觉重塑与双语一致性

主题：v11.1.0 发布后，用户指出视觉虽有改善但信息效率反而更低、中文界面仍夹杂英文、中英文结构与文案不统一、手机端观感奇怪、字号过小，并要求重做 Onboard 的 UI ——「onboard 的ui出很大问题，比原来丑太多了，做一个简洁高效又美观的出来，多做一些独立review」。v11.2.0 是纯客户端视觉与双语一致性迭代：**找回被减负削掉的视觉性格，同时保留清晰层级；让中文界面干净中文、英文界面干净英文，两边共用一套结构**。不改 Host 行为、RPC、工具、提示词、GitHub 写路径或安全边界（唯一 Host 改动为 `PLUGIN_VERSION = "11.2.0"`）。

### Forest Studio 视觉系统
- 新增最后加载的纯 CSS 覆盖层 `src/client/styles-refresh.js`（723 行 / 43,192 B），在保留 v11 两级导航与紧凑节奏的基础上：浅色主题改用浅瓷绿画布、常青墨色文字、深林色主视觉与薄荷 / 青柠点缀；圆角与胶囊控件统一；深色主题继续使用原 token。
- **总览**：`overview.jsx` 新的深林 hero（`团队标准 · 实时同步` / 「让对的规范，刚好在场。」/ 主操作「浏览规范 / 场景配方」/ 覆盖环与图例）下接同步条、四张统计卡、预算与最近动态；1440 首屏可见 hero、同步条、四张统计卡与预算标题 / 数值。
- **配方 / 洞察 / 交付 / 体检**：恢复各自有识别度的深林 hero（当前生效环、覆盖环、静音印章、体检结论环）；页头与 hero 去重，只留标题与状态 chip；移动端压缩 hero、隐藏装饰环、重排统计与结论；390px 下恢复交付页的「查看体检详情」入口。
- **其余视图**：规范库、同步动态、创作工坊、审阅室、流程桥、注入实验室、标准流、设置统一到同一套纸面、墨色文字、深林主按钮与胶囊标签；正文 / 标签字号整体上调，体检统计标签由 8px 提到 10px；窄屏隐藏创作步骤的浮动徽标，长英文标题不再撑破卡片。
- **响应式**：`@container ob` 760 / 640 / 600 / 560px 多档；390×844 下 13 个视图真实走查 overflow 0 / 超宽 0；中文移动页 13 个视图增强文本溢出 0，体检移动页高度从 v11.1 的 1446px 降到 1228px。

### 双语一致性：同一套标签，两边都干净
- **根因修复**：中文源 key 中残留英文双语前缀（`REPORT / 只读体检报告`、`DRAFTS / 草稿箱`、`RULE / 规则` 等）时，`t()` 在中文模式直接返回 key，导致中文界面出现英文前缀；英文表也有重复英文（`NOW INJECTING / Injecting now`）。`i18n.js` 新增 `stripBilingualPrefix(key)` 与 `zhText(key)`：中文模式剥离英文双语前缀，英文仍查 `EN`；45 个带前缀 key 中 41 个剥离、4 个数字索引（`01 / 渲染`）保留。新增单测守护。
- **硬编码眉题与结构**：hero / pagehead 的英文眉题全部改走 `t()` 的成对中英文；两边共用同一组件结构，只按语言取词。清理 4 个重复英文 key（`DRAFTS`、`QUALITY SIGNALS`、`RELEASE CHECK`、`STANDARD PREVIEW`）与英文创作工坊的重复眉题；窄屏步骤徽标不再遮挡标题。
- **英文表**：`i18n-en.js` 2,007 → **2,052 条**，补齐总览 hero、配方、洞察、交付、体检、流程、注入、标准流、设置、审阅等标题 / 徽标 / 步骤 / 状态；流程 UI 阶段、注入层状态、配方预览、交付步骤与流桥列头均走 `t()`。
- **数据不翻译**：标准标题 / 规则正文 / 仓库与路径 / 自定义配方 / 用户草稿 / DeepSeek Flow 生成的节点标题保持原文。英文作者页实测 CJK 6 来自验证 profile 中在中文界面创建的测试草稿数据，不是未翻译 UI。
- **已知残留（P3，不阻断）**：中文界面顶栏 `TEAM STANDARD FLOW` 品牌副标、体检 / 审阅 `BODY DIFF`、设置页 `Owner / Repository / Branch / Tag` 字段标签、致命启动错误页 `CONNECTION LOST`；`doctor.jsx:1388` 字面量 `DOCTOR & TIME MACHINE` 在隐藏的页头眉题 DOM 中。详见迭代记录 §4。

### 验证（冻结构建 `lib/client.rev = 088a120a1aec`）
- `node --test test/*.test.mjs`：**269 / 269 PASS**；`node scripts/client-smoke.mjs`：**PASS**（1,393 字面 `ob-*` class + 15 动态前缀；`ob-ovhero-title` 加入 id 白名单）。
- 构建：`lib/client.js` **1,798,028 B** / rev `088a120a1aec` / sha256 `e8f5bab87779726a24abd31fb289fd409be73a7b1bbf1c05531649ebc5d1519a`；`lib/index.js` **432,882 B** / sha256 `c25013c055385bf22126b87d8d130683568683fc8a3cd613c60c354626250233`；`package.json` 与 `PLUGIN_VERSION` 为 `11.2.0`。
- **真实 DSH Web GUI**（独立验证 profile `onboard-v11`，`.tmp/v11-home`，端口 56881，真实私有标准仓库 11 条、rev `051c500`，实例 `.tmp/server-v30.utf8.log`）：英文与中文各走遍 13 个导航项，桌面 13 视图 overflow 0 / 超宽 0；390×844 英文与中文各 13 视图，overflow 0 / 超宽 0、`ERRS []`（中文 footer 增强文本溢出 0）。
- 桌面走查各出现两条 `404` console 记录；补充诊断定位为 `POST /api/dflow/allFlows`（验证 profile 未装 DeepSeek Flow），流程桥降级正常；不计为通过项，已记录。
- 独立评审：`ux-reviewer` 首轮 6 P1 / 4 P2 / 若干 P3，修复后收尾 **PASS — no remaining P1**；`release-auditor` 审计 `088a120a1aec` 结论 **PASS — clear to ship**（无 P0 / P1 / P2，确定性重建一致，diff-check 通过）。记录见 [`docs/iterations/reviews/v11.2.0-ux.md`](docs/iterations/reviews/v11.2.0-ux.md)、[`docs/iterations/reviews/v11.2.0-release.md`](docs/iterations/reviews/v11.2.0-release.md)。
- 边界：1280 等中间宽度、深色终版全量走查、读屏器 / 完整 WCAG、旧版 E2E 未验证；触控目标与 8.5–9.5px 装饰字仍有残留。完整范围与证据见 [`docs/iterations/v11.2.0.md`](docs/iterations/v11.2.0.md)。

### 发布与物料
- 版本 `11.2.0`：`package.json`、`package-lock.json`、`PLUGIN_VERSION`、`CHANGELOG.md`、README、`screenshots.json`、交付文档统一；迭代记录见 [`docs/iterations/v11.2.0.md`](docs/iterations/v11.2.0.md)，发布哈希、Release 与市场 / npm 状态见 [`docs/MARKETPLACE.md`](docs/MARKETPLACE.md) §7 与 [`docs/DELIVERY.md`](docs/DELIVERY.md)。
- 15 张终版实拍归档 `docs/screenshots/v11.2/`（采自构建 `97296b0d81c2`；最终构建 `088a120a1aec` 仅多中文数字索引前缀修复，以中文团队洞察单点截图实测）；独立评审记录随仓库提交。
- 历史版本记录保留：v11.1.0 tag 与 npm 发布状态见下文「发布后补记」；v11.2.0 的 npm 状态以仓库文档与 npm 页面为准。

## v11.1.0 — 2026-12-24 — Less Chrome, Clearer English

主题：v11.0.0 发布后，用户复核反馈「感觉不够啊，没有完全翻译好，感觉还是复杂了一些，可能是页面字太多了，主次不分明哎」，并追加「最好带两次review」。v11.1.0 不新增能力、不改 Host 行为、不改提示词与工具接口；只做两件事：**把界面从口号海报压回工作面板**，以及**打磨残留英文与英文单复数**，并在真实 DSH 中完成两轮中英文 + 390px 走查。

### 减负：一个安静的名词标题，一条主操作
- 新增最后加载的纯 CSS 覆盖层 `src/client/styles-simplify.js`（204 行），不改 Host、RPC 与功能逻辑、不删功能：页头回到 23px 名词标题；口号式 eyebrow / kicker、描述长句、装饰 chip 与重复注释不再与数据争抢首屏（仍保留在 DOM 与无障碍语义中）；顶栏 54px、主区留白收紧。
- `views/overview.jsx`：深色海报 `.ob-hero` 换成一条紧凑 `.ob-syncbar`（状态点、生效说明、仓库 / 分支 / 修订、立即同步与下次自动），下接四张统计卡、预算条与最近动态；不再有第二段主张。
- 团队洞察：海报换成覆盖条（100px 覆盖环 + 完整六态图例 + 操作）；交付健康：结论条 + 112px 静音印章 + 四步引导；体检：82px 计数环与统计并排；场景配方：NOW 条只留状态、84px 拨盘、主操作与预设；重复说明 / 统计隐藏。
- 390px：`@container ob` 860 / 680px 两档把覆盖条、结论条、配方条改为单列；洞察与配方图例两列完整可见；主操作触控高度 40–44px；窄屏搜索收为图标，触控目标 ≥40px。

### 英文：打磨残留与单复数
- `src/client/i18n.js` 新增 `countUnit(count, zhUnit, enSingular, enPlural)`：英文按数量选单复数、中文原样保留；`activity.jsx`、`insights.jsx`、`delivery.jsx`、`doctor.jsx` 与 `host-delivery-i18n.js` 接入。
- `host-delivery-i18n.js`：`1 prompt injection` / `1 tool call` 等英文单数修正；交付健康与体检的结论、原因、引导、清单及 Markdown 报告保持英文。
- `i18n-en.js`（**2,007 条**）把 `1 items` 型不可数一致的模板改为数量中立或正确单数表述（如 `Standards: 1`、`Matches: 2`、`Changes: 3`、`Drafts on hand: 1`、`Removed: 1`、`Plus 1 more`），并补充 `另有 N 条` 等文案。
- 英文宿主下真实走查 13 个视图：可见 CJK 仅来自标准标题、规则正文与仓库数据；Overview / Activity / Authoring / Review / Doctor / Settings 为 0。中文宿主 13 个视图保持中文、无英文回退；无语言开关、无模型调用、无新增网络请求。

### 验证（冻结构建 `lib/client.rev = 91924742cd2f`）
- `node --test test/*.test.mjs`：**269 / 269 PASS**（v11.0 基线 268 项全部保留 + `i18n.test.mjs` 新增 `countUnit` 1 项；`recipes-host` 版本断言更新为 11.1.0）。
- 构建：`lib/client.js` **1,757,885 B** / rev `91924742cd2f` / sha256 `7770dcfe6591e2fd26d5a7151d05258bc2edc914b44d67e79095fb9696dce39b`；`lib/index.js` **432,882 B** / sha256 `89dd99f7505834ac9b47ad013e048605aa873c27eaafc2d6f7bbc656ce231f63`；`package.json` 与 `PLUGIN_VERSION` 为 `11.1.0`。`node scripts/client-smoke.mjs` PASS（1,367 字面 `ob-*` class + 15 动态前缀）。
- 真实 DSH Web GUI（独立验证 profile `onboard-v11`，`.tmp/v11-home`，真实私有标准仓库 11 条、rev `051c500`，最终实例 `.tmp/server-v28.log`）：`en-US` 与 `zh-CN` 各走遍 13 个导航项，13 视图 overflow 0 / 超宽 0；390×844 下 13 视图 `missing:false` / overflow 0 / 超宽 0。最终实拍 15 张归档 `docs/screenshots/v11.1/`。
- 文本残留扫描（316 行实拍文本）：`1 items / 1 renders / 1 records / 1 updates / 1 prompt injections / 1 active sessions / 1 local snapshots` 等为 0；静态 `t()` 扫描 37 个客户端源文件、2,369 处调用、1,918 个字面 key 全部有英文映射（`…` 注释示例除外，缺失 0）。
- 两轮 review：第一轮在真实 DSH 中重走中英文桌面与 390、逐页核对英文并重拍 15 张截图，修掉移动端图例裁切、深色对比度与可见英文残留（英文表 08:40 改写计数标签为 `Standards: N`、`Matches: N` 等不依赖词形的写法）；第二轮在用户追加「最好带两次review」后冷构建重走全部 13 个导航项（中英文桌面 + 390）并扫描实拍文本，修掉 `1 prompt injection / 1 tool call`、`1 records / 1 updates / 1 items` 等英文单复数残留（`countUnit` 接入视图与 `host-delivery-i18n.js`），复跑 269 项单测、smoke、文本审计与终版截图。
- 边界：v10 及更早 E2E 选择器面向旧导航与旧文案，未重跑也不计入；v11.1 未重跑真实导出下载（由 `host-insights-i18n` / `host-delivery-i18n` 单测覆盖导出文本）。Host 行为未改，旧单测全部保留。

### 发布与物料
- 版本 `11.1.0`：`package.json`、`package-lock.json`、`PLUGIN_VERSION`、`CHANGELOG.md`、README 安装链接、`screenshots.json`、截图与交付文档统一；迭代记录见 [`docs/iterations/v11.1.0.md`](docs/iterations/v11.1.0.md)，发布哈希、Release 与市场 / npm 状态见 [`docs/MARKETPLACE.md`](docs/MARKETPLACE.md) 与 [`docs/DELIVERY.md`](docs/DELIVERY.md)。
- v11.0.0 记录保留：`v11.0.0` tag `bc61986`、`dsh-onboard-sync-11.0.0.tgz` 610,973 B / sha256 `ca95d260d8caa853070cb66e37e1df6a9557cad272ecbac1d0ddcaf32bf77864`；v11.0 条目更新 PR [#25984](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/25984) 与 DSF v0.12.0 PR [#25983](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/25983) 由维护者审阅；v11.1.0 另行提交市场更新 PR。

### 发布后补记（2026-12-24）
- **npm 发布**：用户完成账号 2FA 确认后，`dsh-onboard-sync@11.1.0` 与 DeepSeek Flow `deepseek-flow@0.12.0` 已发布到 npm；全新目录 `npm install` 与隔离 `DSH_HOME` 下的 `dsh plugin --profile web add` 均实测成功，安装后的构建哈希与本地冻结构建一致。记录见 [`docs/iterations/v11.1.0.md`](docs/iterations/v11.1.0.md) §5 与 [`docs/MARKETPLACE.md`](docs/MARKETPLACE.md) §6。
- 本补记与 README 的 npm 状态更新发生在发布之后：不改 tag `v11.1.0`、不改 Release 资产，也不改变 npm 上 `11.1.0` 的包字节；发布包内的 README / CHANGELOG 仍是打包时快照。

## v11.0.0 — 2026-12-23 — Simpler Navigation · Full English · Follows DSH Language

主题：把「十三个平铺视图」收敛成**常用 4 项 + 可折叠的进阶工具 8 项**，让第一次打开的人先看到此刻生效的上下文与下一步；同时交付**完整英文界面**，语言**跟随 DSH 宿主语言自动切换**（中文宿主 → 简体中文，其它语言 → 英文），不增加语言开关或语言设置。全部 12 个视图、Host 生成的动态文案（同步动态、交付报告、体检结论、团队洞察与 Markdown 导出）都走同一套语言口径；自动注入给 Agent 的英文短 `prompt` 与 Host 行为不变。

### 界面减负
- 侧栏改为两组：**常用**（总览 / 规范库 / 场景配方 / 同步动态）与可折叠的**进阶工具**（创作工坊 / 审阅室 / 流程桥 / 注入实验室 / 标准流 / 团队洞察 / 交付健康 / 体检与时光机）；当前视图属于进阶工具时自动展开并保持展开状态，设置固定在侧栏底部。导航项、命令面板与 `localStorage` 视图记忆保留；旧的 13 视图 URL / 视图键仍可打开（`injection`、`authoring` 等）。仅在常用导航上显示必要的计数徽标；进阶工具在展开后保留完整入口。
- 顶栏去掉仓库 chip 与重复入口，保留「下次自动同步 + 立即同步 + 搜索」；侧栏去掉常驻的「同步脉搏」与「工具带」卡片，相关事实留在总览 / 注入实验室 / 设置。总览首屏只保留一句主张、两个主操作（浏览规范 / 场景配方）、仓库与同步事实，以及四张统计卡（规范、常驻注入、场景匹配、按需检索）、预算与最近动态。所有既有能力（配方、洞察、交付、体检、时光机、审阅、创作、流程桥）都在进阶工具里，不删功能。
- `src/client/app.jsx`：新增 `ADVANCED_VIEWS` 与 `NAV_GROUP_DEFS`、`advancedOpen` 状态与 `#ob-nav-advanced`、`.ob-nav__toggle` 折叠控件；顶层 `.ob-root` 写入 `data-lang` / `lang`，便于排版与无障碍。

### 全英文与自动语言切换（R13，用户新增要求）
- 新增 `src/client/i18n.js`：`languageFromLocale(active)` 只把 `zh*` 识别为中文、其它一律英文；`getLanguage()` / `setLanguage()` / `t(key, params)` 与语言变更订阅。`entry.jsx` 从 DSH 客户端 locale 服务读取当前语言（`ctx.locale.getSnapshot().active`），并以 `ctx.locale.subscribe(...)` 订阅变化，在首屏与每次语言变化时应用并重渲染。默认在未知环境回退英文；不读写本地语言开关，不调用宿主设置。
- 新增 `src/client/i18n-en.js`（生成表，**2,006 条**）；18 个客户端源文件（`app.jsx`、`entry.jsx`、`ui.jsx`、`icons.jsx` 与 13 个视图 + 设置）中的 **1,957 个 `t("…")` 字面 key 全量覆盖**（静态扫描 0 缺失；`…` 仅来自注释示例）。全部视图标题 / 副标题 / 按钮 / 空态 / 错误提示 / 表单校验 / 模态 / 无障碍 `aria-label` / `title` 均为英文；标准标题、规则正文、工作区路径、仓库名等**数据**原样保留（不做机器翻译）。
- Host 生成文案的本地化层（纯函数、可单测；`getLanguage() !== "en"` 时原样返回，不改变中文模式）：
  - `src/client/activity-i18n.js`：把同步动态的 `message`（同步完成 / 新增 / 更新 / 移除 / 失败 / 设置 / 配方等模板与遗留中文记录）译为英文，保留数字、修订号、仓库与错误原文；`views/activity.jsx` 渲染前转换。
  - `src/client/host-delivery-i18n.js`：交付健康与体检的结论、原因、下一步、四步引导、清单、体检 item 标题与详情、Markdown 报告（`renderLocalizedReleaseReport` / `renderLocalizedDoctorMarkdown`）英文渲染；嵌入的规则标题与仓库 / 修订数据保留；`views/delivery.jsx`、`views/doctor.jsx` 接入，复制与下载同一英文文本。
  - `src/client/host-insights-i18n.js`：团队洞察的行状态标签 / 描述、缺口与建议、提示与空态、页面 Markdown 导出（`renderEnglishInsightsMarkdown`）与剪贴板统一英文；`views/insights.jsx` 的 `Copy Markdown` / `Export Markdown` 使用英文稿，数据中的规范标题保留。
- 其它英文细节：预设配方名称 / 描述按当前语言显示（`recipes.jsx` 的 `PRESET_EN` 映射与本地化名称查重），`views/recipes.jsx`、`views/bridge.jsx`、`views/review.jsx` 等补齐标题、按钮、空态与提示；`overview`、`settings`、`standards`、`flow`、`injection`、`authoring` 文案全量英文化。

### 验证
- `node --test test/*.test.mjs`：**268 / 268 PASS**（v10 基线 232 + 新增 36：`i18n.test.mjs` 5、`activity-i18n.test.mjs` 7、`host-delivery-i18n.test.mjs` 6、`host-insights-i18n.test.mjs` 18；v10 测试全部保留，`recipes-host` 的交付版本断言更新为 11.0.0）。
- 构建：`lib/client.js` **1,744,224 B** / `lib/client.rev = 257744a46946` / sha256 `5cb3417405d53bf127e3b86fd0d19a939966b36bee6d8256c84d75490203a385`；`lib/index.js` **432,882 B** / sha256 `84f8378c6b4a6e991acdf8d4bee45a03ba46c4e7cd8c399dcdc430e183fa3c6b`；`PLUGIN_VERSION = 11.0.0`。`node scripts/client-smoke.mjs` PASS（1381 字面类 + 15 动态前缀）。
- 真实 DSH Web GUI 桌面/语言验收（独立 profile `onboard-v11`，`.tmp/v11-home`，1440×900，真实私有标准仓库 11 条，rev `051c500`）：
  - DSH 英文（`en-US`）下走遍全部 13 个导航项（含设置）：界面文案全部英文；CJK 文本仅来自标准标题 / 规则正文 / 工作区路径 / 仓库等数据（Overview、Activity、Authoring、Review、Doctor、Settings 为 0；其余为规范数据）以及交付报告中的规范数据；13 个视图布局溢出 0、超宽 0。截图归档 `docs/screenshots/v11/`。
  - DSH 中文（`zh-CN`）下全部 13 个视图仍为中文，无英文界面回退；语言由宿主 locale 决定，无需重启或手动设置。
  - 真实点击「Export Markdown」下载 `.md` 为英文报告（2,666 字符，CJK 仅规范标题）；「Copy Markdown」剪贴板内容与之一致（换行差异）；Delivery Health / Doctor 复制与下载同样为英文。
  - 最终构建复验：脚本读取 DSH 实际 locale 渲染后，侧栏页脚显示 `v11.0.0 · Onboard Sync`；`entry.jsx` 宿主 locale 变化会自动重新应用（语言变化监听与重渲染）。
- 未重跑 v10 的全套浏览器 E2E 脚本（其选择器基于旧的 13 项平铺导航）；v11 视图内容与 Host 行为不变，回归以 268 项单测、客户端 smoke、真实 DSH 13 视图 × 中英文走查与真实导出 / 剪贴板为准。此为 v11 的已知验证边界，不把未运行的旧 E2E 计为通过。

### 文档与市场物料
- `docs/iterations/v11.0.0.md`、`docs/screenshots/README.md`（v11 实拍说明）、`README.md`（安装命令 / v11 概览 / 英文与语言切换说明）、`ROADMAP.md`、`MARKETPLACE.md`、`screenshots.json`（8 张 v11 实拍）同步；`docs/screenshots/v11/` 新增 12 张真实运行截图（英文 11 + 中文总览 1）。
- 版本 `11.0.0`：`package.json`、`PLUGIN_VERSION`、`CHANGELOG.md`、README 安装链接统一。

## v10.0.0 — 2026-12-21 — Context Recipes & Delivery Health

> 发布：annotated tag `v10.0.0`，release commit `9a839eb`（2026-12-21 23:44:54 +08:00）。

主题：把“此刻该用哪些规范”与“现在能不能交付”从原有 11 个视图里收束出来。新增两个视图：**场景配方**与**交付健康**（13 个视图中的两个新增视图）：以命名上下文配方选择标准、注入层与预算，只影响自动注入；交付健康把同步、注入、体检、配方、历史与洞察合成可核对的结论、四步引导与六项清单；同时针对“信息太多、找不到重点”重排首屏与导航分组、提升两个新视图的标签字号与触控热区。两个新视图**不新增提示词模板、不新增 Agent 工具、不新增 GitHub 写路径、不新增服务器或遥测**；随后按用户新增要求完成 **R12：所有给 Agent 的提示词英文、简洁，自动注入只使用每条 ≤160 字符的英文 `prompt`**（复用既有工具与渲染链，无新工具 / 新写路径 / 新服务）。

### 场景配方（Context Recipes）
- 新增纯函数 `src/host/recipes.js`：最多 12 个配方；名称 ≤40、描述 ≤160、选 1–32 条标准、逐条 `inherit / always / matching` 覆盖、常驻预算 160–8000、场景层预算 80–6000；名称归一空白后查重；未知标准 id 明确拒绝；读取时标准缺失则告警并回退/继续，不静默删配方。三个预设（新人上手、发版检查、代码审查）由当前标准与标签推导，进入编辑器可改。
- `applyRecipeOverlay` / `effectivePromptSettings()` 只作用于自动注入的真实渲染、预览、有效计数与洞察口径：选中标准按层与预算生效，未选中标准强制停用；**不改全局 `settings`、缓存、工具全库或标准内容**，未选中的标准仍可按需读取与检索。无配方、配方已失效或无任何有效选中标准时回退全局。`getInjectionInfo().all` 仍保留全库口径，`effective` / `effectiveCounts` 反映配方；`insightsAnalysis()` 以有效口径统计。
- 独立文件 `dataDir/recipes.json`（`version:1, savedAt, activeRecipeId, recipes`）经 `enqueueMutation` 串行写链、原子写与损坏备份（`recipes.corrupt-<ms>.json`）；**写失败时旧文件保留、已加载的配方与注入状态不变、只记 error 活动、不记成功、不提交内存**，后续成功写不会带入失败操作或复活/换人；`stop()` 等待在途写。停用洞察不碰配方，重置洞察不清配方；配方操作不改 `settings` / `drafts` / `cache` / `history`。
- Host 新增 RPC：`recipes`、`recipeSave`、`recipeDelete`、`recipeActivate`、`recipePreview`、`deliveryReport`；`status.recipe` 给出摘要/告警。编辑已激活配方立即生效；删除激活中配方会回退全局（UI 二次确认并说明）。顶栏在配方生效时显示「配方生效 N / 总数」并链接到场景配方，其余全局计数保持原义。

### 交付健康（Delivery Health）
- 新增纯函数 `src/host/delivery.js`：`buildReleaseReport({ status, insights, recipeSummary, doctorReport, now })` 给出 `blocked / attention / ready` 三态；无标准快照、注入关闭/未挂载/**注入报错**、体检 fail 为阻断；种子快照、上次同步失败、暂停自动刷新、体检 warn 或未体检、配方告警/缺失为提醒；其余才为可交付。**没有体检记录是「尚未体检 → 先看提醒」，不会据“没有错误”虚报 ready**；只有 `pass` 才算体检通过；对象型错误格式化为可读文字，不再输出 `[object Object]`；同一根因提醒去重、清理尾部标点后再拼接。
- 报告含四步引导（连接仓库 → 注入会话 → 运行体检 → 激活配方；**注入报错令注入步骤 attention/未完成**，**配方缺失/警告/无有效标准令配方步骤不计完成并提示修正或停用**；配方是可选优化，未激活不阻断 ready，也不虚报完成）、六项可核对清单（同步失败与注入报错为 error）、体检摘要、洞察累计与覆盖、配方摘要（优先 `effectiveCounts`，含继承层合计）、快照与最近活动、边界声明；不含 token、提示词/规则正文、检索词、模型回答或会话内容，不落盘、不上传、不自动修复。`renderReleaseReportMarkdown` 输出中文报告，**全部用户/仓库来源插值经统一 `escapeMd`（HTML 实体、Markdown 强调/反引号/括号与表格分隔）**，恶意 `<img>` / `<script>` / `javascript:` 不成为活动内容；文件名 `onboard-release-<owner>-<repo>-<UTC 日期>.md`（Host 返回，客户端兜底 `onboard-release-report.md` 同一前缀）。`deliveryReport` RPC 每次现场生成 `{ report, markdown, filename, generatedAt }`；复制与下载来自同一返回。
- 「交付健康」视图：结论、原因与下一步、四步进度、六项清单、统计、原始 Markdown 折叠预览、复制/下载、刷新/错误重试；只读，不写 GitHub、不改设置或配方。本机“可以交付”只汇总已知事实，不保证标准语义或发布安全。

### 界面、可读性与导航减负
- `src/client/views/recipes.jsx` + `styles-recipes.js`：NOW 当前接管状态、有效标准/层/预算、分层环图、预设、我的配方、编辑器（必填/至少一条/既存 id、重名、预算、实时真实注入预览）与保存错误；**草稿修订会清除陈旧校验/保存错误，补选标准并恢复预览或改成唯一名称后不再残留红字（R07）**；删除确认模态（初始焦点安全选项、Tab 循环、Esc、焦点归还、背景 inert）。
- `src/client/views/delivery.jsx` + `styles-delivery.js`：先给结论与引导，再给清单/原始数据；加载、错误、空数据、390px 与浅色主题均有状态。
- 导航按「日常 / 共建 / 观察 / 调校」四组排列 13 项；首屏先呈现此刻生效与结论；场景配方与交付健康在窄容器下可见小字下限提升到 11px（场景配方桌面说明最小 11.5px），390 下场景配方 25 个可见按钮实测 36–40px、交付健康主按钮基准 37px（hero 主操作 ≥40px）、工具条与标签可换行；桌面导航项高 40px、移动抽屉 46px；场景配方桌面首屏即可看到 NOW。`styles-core.js`、`styles-overlays.js`、`styles-recipes.js`、`styles-delivery.js` 与 `views/overview.jsx`、`views/injection.jsx` 同步。

### R12 · 英文短提示词（用户新增要求）

- 用户要求：所有给 Agent 的提示词简洁、英文，自动注入的提示词尤其精简，并保持可移植与复用。标准 schema 增加可选 `prompt`（`LIMITS.maxPromptChars = 160`）：`normalizeStandard` 仅做单行空白清洗；非空时必须 ≤160 字符、纯 ASCII 可打印且含至少 2 个连续字母，超长 / 非 ASCII 校验直接拒绝，不截断。`title` 仍可母语、`rule` 保留详细正文；缺 `prompt` 的旧标准保留并告警，但**不进入自动注入或流程桥，也不回退使用 `rule`**，仍可搜索 / 读取，补齐后启用。**可注入计数同样不把缺 `prompt` 的标准算进去（R16）**：`countsFor()` 把 `injectable` / `missingPrompt` 写入 `status.counts`、`status.recipe.effectiveCounts` 与 `status.globalCounts`（`getInjectionInfo()` 本体返回结构不变）；配方概览 `selectedCount` 为被选数，`validCount === injectableCount === 可注入数`，`uninjectableCount = overlay.selectedIds.length − injectableIds.length`（只计当前清单中存在但缺有效 prompt 的被选标准；等价于 `selectedCount − missingCount − injectableCount`，缺失项只计 `missingCount`）；`effectiveCounts.enabled` 仍是原始启用数，只有 `injectable/missingPrompt` 与生效分层 `always/matching/manual` 排除缺 `prompt` 标准；交付报告与引导要求配方确有可注入标准，0 条可注入时不会出现 `ready` 或 4/4。
- 自动注入链路（`renderCombinedPrompt`、注入预览 / 实验室、场景配方预览、洞察执行记录、交付报告）只渲染英文 `prompt` 与固定页脚 `Details: onboard_get(id). Index: onboard_list.`，不携带中文标题或 `rule` 正文；未选标准不出现。工具描述 / 结果框架、流程桥与创作工坊给 Agent 的指令、Bridge 错误与状态消息改为简洁英文；人类界面保持中文。没有新建第二套提示词系统或工具，旧数据 / 草稿仍可读。
- 私有标准仓库 `kanghelyu/dsh-onboard-sync-standards` 推送 **`051c500`**（manifest `2.5.0`），11 条标准补齐 ≤160 字符英文 `prompt`；`seed/` 同步。写作 / 编辑界面新增「英文短提示词 prompt」字段、帮助与往返测试。
- 新增/更新测试：**232 项全过** —— 拆分：v9 基线 197（已含 `prompt.test` 9）+ 旧文件 `prompt.test` 新增 1（缺 `prompt` 告警 / 保留 / 排除注入 / 仍可检索专项，共 10）+ 新文件 `delivery.test` 15、`recipes.test` 12、`recipes-host.test` 7 = 232（新增共 35 项）；另有 `flow-bridge.test` 15、`authoring.test` 13、`authoring-host.test` 9、`core.test` 22 等旧文件回归。其中 R16 新增 3 项（`recipes-host` 2、`delivery` 1）锁定缺 `prompt` 不计可注入、不使配方步骤完成、0 条可注入配方不报 `ready` / 4/4。E2E 182 项新增断言预览 / 注入 / 报告只含英文短 prompt、不含中文标题与正文，不覆盖也不存在“缺 prompt 回退 rule”（缺失行为由单测锁定）；洞察 112、主 E2E 111、smoke 与布局探针在 R16 后重跑。**不宣称具体 token 降幅**：英文 ASCII 字符 / 字节数可能多于中文，减少的是自动注入每条规则的文本量与正文暴露。

### 开源发布与插件市场（2026-12-22）

- 仓库转为公开（`kanghelyu/dsh-onboard-sync`，topics 含 `dsh-plugin`），保持 MITNC-1.0；私有标准仓 `kanghelyu/dsh-onboard-sync-standards` 不随插件公开、不在安装包内。公开前凭据扫描 0 命中；团队标准正文、会话内容、令牌均未进入公开仓库或 Release。
- 新增公开物料与安装入口：`assets/icon-180.png` / `icon-256.png`（由 `scripts/make-market-icon.py` 生成）、根目录 `screenshots.json`（8 张 v10 实测截图）、`package.json` 的 `author` / `bugs` / `keywords`；README 增加 Release 徽章、公开版安装命令与「第一次打开：换成你的团队仓库」。冻结构建与全部验收不变。
- 在 GitHub 创建 Release `v10.0.0` 并上传公开重打包 `dsh-onboard-sync-10.0.0.tgz`（**501,623 B / sha256 `783f873f27e9b9482cf9135c703b774dcb9756cb0273d9f4f2c0efd0a5088d57`**，原 406,478 B 包被替换）与 `SHA256SUMS.txt`；Release 下载实测与哈希一致。
- 向 `awesome-dsh-plugin/awesome-dsh-plugin` 提交收录条目 `data/plugins/kanghelyu__dsh-onboard-sync.yml`（分类 `workflow`）→ **PR [#25356](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/25356)**。本地运行上游 `generate-readme.mjs` 与 `check-submission.mjs` 均通过（1 entry, failures []）；图标、8 张截图与 tarball 均 HTTP 200。市场收录以维护者审阅与合并为准；过程、验证命令与后续发版流程见 [docs/MARKETPLACE.md](docs/MARKETPLACE.md)。

### 介绍视频 v2（2026-12-22）
- 按用户反馈把 v1（148.56 s / 36 镜 / 31 段旁白）重做为 **v2「说人话」90 秒版**（89.856576 s / 13 镜 / 14 段旁白）：只讲一条故事线，删去功能蒙太奇与 v10 验收数字；新封面与全轨重做的原创配乐/音效，消除翻页声。
- 14 段旁白全部使用本机 **xiaohe 音色**（`xiaohe_max`，VoxCPM2 + LoRA，未用替代声线、未变速变调）；音频 **8/8 硬门槛 PASS**（−15.0 LUFS / −1.6 dBTP / 14/14 字幕-旁白同步）；4 张真实产品截图，其余明确标「示意/虚构」。faster-whisper small 整片 CER 6.69%（非人工听写；数字全对，c04→c05 复读假象经切片复测排除），ASR 与精简版边界见 [docs/VIDEO.md](docs/VIDEO.md)。
- 成片 `release/video/onboard-sync-intro-v10.mp4`（157,130,444 B / sha256 `41698b825b47ce6cdd891f370189f50bdcbdc5fb0a509cfd333aa343916aeded`）及 164 文件 / 602,262,510 B 完整工程包仅本地归档、不入库/未上传 Release；包内 `project/tools/verify_release.py` 独立复核 **117/117 PASS**（含两张封面 1600×1200 检查；`.tmp/v2-verify-independent.log`、4:3 后重跑 `.tmp/v2-cover-verify-4x3.log`），v1 归档保留在 `onboard-video-v2/archive/v1-release-video-r17/`。未改运行代码、冻结构建或 v10 验收结论。
- **封面按用户追加要求由 16:9 原生重做为 1600×1200（4:3，非裁切/加边）**：`release/video/cover.png` 1,743,184 B / sha256 `f712d33454ea9dd958bfad67a5b99fbb0b68cf5ea9e501a7f945b46192e9297b`；`release/video/cover-story.png` 1,667,178 B / sha256 `c2cb7e8f55464bf18a6db9c376f2b424ecc5115fc7c23765c056fa8d85ce19bd`。成片、字幕、音轨未变；旧 16:9 封面仅存 `onboard-video-v2/archive/cover-16x9-20261222/`，不再列入当前清单。文档提交 `fe4d862`、分类说明提交 `b98e6a7`。

### 验收与独立评审
- **独立复审**：五轮 `v10-reviewer` 独立复审（首轮 **PASS WITH FIXES**：0 P0 / 1 P1 / 7 P2 / 3 P3 = 11 项 R01–R11；后续新增 R13–R18 文档口径 / 验证项，其中 **R16（P2，缺英文 `prompt` 仍计有效注入）** 修复后由复审者独立探针复核关闭）；**最终结论 PASS — 未关闭 0 P0 / 0 P1 / 0 P2 / 0 P3，17/17 项 finding（R01–R11、R13–R18；R12 为用户新增需求，不计 finding）全部关闭**。终稿 601 行 / 141,429 B / sha256 `6a6b81c00f8414c3a4d5490e871ccbeb2377ee70b9fab0206608121fabcb3cfe`；逐项证据、残余风险与未验证边界以 [复审记录](docs/iterations/reviews/v10.0.0.md) 为准。
- R16 整改后冻结构建 `lib/client.rev = c1ba50df1a16`（22:29 最终构建）：`lib/client.js` 1,408,378 B / sha256 `f6990709d98581f30c4f90b5ace18f189a2b8bcaff138bf0df0ac3db2061fe90`；`lib/index.js` 432,882 B / sha256 `5815ed7a46900c0a8159b911f109b3f2d299d46f56078efb97fe49c3a5d78b7d`；`package.json` 1,850 B / sha256 `21b2ab18a04a4e82fd3f9283faa5f04f53cb456f15f8151400235947cd16f5a3`；`package-lock.json` 28,979 B；`lib/client.rev` sha256 `49dab5bf990a34322a035725082684f49a28cbd74980c3b113ee58f9c8be9576`；`LICENSE` 5,169 B（MITNC-1.0）。
- `node --test test/*.test.mjs`：**232/232** —— v9 基线 197（已含 `prompt.test` 9）+ 旧文件 `prompt.test` 新增 1（共 10）+ 新文件 `recipes.test` 12、`recipes-host.test` 7、`delivery.test` 15 = 232（新增共 35 项；R16 新增 3 项）。含配方校验/查重/预算/缺失回退/预设、真实渲染覆盖与不污染全局/工具全库/草稿/缓存、**写失败回滚内存/error 活动/旧文件保留、慢写串行与 `stop()` 等待**、注入报错阻断、对象错误、缺标准/无可注入标准不虚报完成或 ready、继承层有效计数、报告转义与提醒去重、缺 `prompt` 告警 / 保留 / 不注入 / 不回退 `rule` / 仍可检索。
- `scripts/client-smoke.mjs`：PASS，rev `c1ba50df1a16`，1413 字面 `ob-*` class + 16 动态前缀。
- 真实浏览器 E2E（独立 `onboard-v10` profile、独立数据目录、同一冻结构建；最终主 E2E 实例 PID 23548，配方/洞察验证在前一实例完成）：`scripts/e2e-recipes-delivery.mjs` **182/182**（11 组：13 视图空态/基线/编辑器含旧错误清除/重名/激活/全视图有效计数/预览/停用/预设/复制/删除模态/报告复制与下载/390 与浅色/局部写不变式；R12 英文 prompt 断言；22:15–22:16）；`scripts/e2e-insights.mjs` **112/112**（停用配方后回归，真实播种 6 次渲染 / 7776 字符 / 平均 1296 / 5 次工具调用；覆盖 active 8 + read 1 + silent 2、injectedStandards 8；22:21–22:22）；`scripts/e2e.mjs` **111/111**（十三视图 × 六视口含 a11y，22:29–22:30；56 张原始截图）；`.tmp/ux-probe-v10t.mjs` 四组（配方 1440/390、交付 1440/390）可见 `<11px` 文本均为 0，`scrollW === mainW`。最终浏览器运行 0 console / page error（主 E2E 首跑因系统代理导致外部默认头像请求 `ERR_PROXY_CONNECTION_FAILED`，探针定位后用 `chromium.launch({ args: ["--no-proxy-server"] })` 重跑通过，不涉产品代码/构建）。
- 开发与 E2E 中修正的真实问题：配方生效后顶栏仍显示全局“已启用 11/11”，与有效 3/11 矛盾 → 顶栏改读有效计数并新增 4 项 E2E；洞察覆盖仍按全局统计 → `insightsAnalysis` 改有效口径并补 Host 断言；交付页 390px 工具按钮 31px → 36px 与脚本 DOM 约束；桌面首屏要滚动才见 NOW → 提前 NOW 顺序；可见小字 10.5px → 11.5px 并复测；探针/脚本先撞上体检自动运行与隐藏导航 → 改用体检基线分支、390 先展开抽屉；R16 缺 `prompt` 仍被计入有效注入 → Host/配方/交付/顶栏/注入实验室统一只数可注入标准。交付 `ready` 的浏览器路径未在真实体检通过后截图，仅由单测覆盖（见边界）。
- 证据归档 [docs/iterations/evidence/v10/README.md](docs/iterations/evidence/v10/README.md)（15 个归档文件，含 `run/` 的真实报告与指标；`ux-probe.json` 为 20:46 的四组布局探针，R12/R16 不改布局）；37 张最终截图 `docs/screenshots/v10/` 与索引（14,612,868 B）；迭代说明 [docs/iterations/v10.0.0.md](docs/iterations/v10.0.0.md)。R12/R16 之后没有在本迭代重跑旧版专属 flow / authoring / review 浏览器 E2E，相关回归以单测、smoke 与受影响断言为限（见迭代记录边界）；最终复核结论以复审记录为准。

## v9.0.0 — 2026-12-21 — Team Insights

主题：把“标准写下来了”推进到“标准到底有没有真的用上”。新增第 11 个视图**团队洞察**：在**本机**记录真实系统提示词组装带来的注入与真实 `onboard_list / onboard_get / onboard_search` 工具调用，把“哪些规范已抵达模型、哪些只被读取 / 检索、哪些被预算挤出、哪些从未用到”呈现为一本可导出、可重置的观测账本；并给出 14 天趋势、工作区热度、互斥覆盖地图与启发式质量信号。v9 **没有新增提示词文本、没有新增 Agent 工具、没有修改工具 schema、没有新增 GitHub 写路径、没有云端遥测**；观测只保存在本机 `insights.json`。

### 团队洞察
- 新增纯函数模块 `src/host/insights.js`（921 行）：`INSIGHTS_VERSION = 1`，账本只含计数、规范 id、工作区标签与时间戳；上限 `recent 40 / workspaces 24 / daily 14（UTC）/ 每标准工作区 12`。`recordInjection` / `recordToolCall` 只记录真实注入与 `list / get / search` 成功调用（`onboard_sync`、RPC、页面预览 / 注入实验室 / 体检 / 流程桥 / 审阅室不计）；不保存提示词正文、检索 query、模型回答、会话内容或 token。`normalizeInsights` 清洗坏数据；`analyzeInsights` 产出 totals、六态互斥覆盖、gaps、重复 / 冲突启发式与可执行建议；`renderInsightsMarkdown` 生成人工导出。
- 覆盖主渠道固定优先级：**已停用 → 已注入 → 仅读取 → 预算外 → 仅检索 → 尚未用到**；`reached = active + read + searched`（预算外 / 已停用 / 尚未用到不计）。同一标准仍可累计注入、读取与检索命中次数，互斥的只是主渠道状态；`injectedStandards` / `readStandards` 为累计口径。
- 新增独立文件 `dataDir/insights.json`（外层 `{ version, savedAt, insights }`），2.5 秒防抖 + 串行写链，原子 rename；损坏文件备份为 `insights.corrupt-<ms>.json` 并告警后以空账本继续；Host 停止时 flush。重置走两阶段失败原子路径：先等待在途写并写空账本，再持久化带 reset 活动的 state，全部成功后才替换内存并在写入链上 flush；任一步失败回滚旧账本、保留旧活动并报错，**不触发同步、不改设置 / 缓存 / 草稿 / 历史 / 快照**。
- Host 接线：`renderPromptForContext` 只有在 `combined.text` 非空时记录一次真实注入；工具成功路径记录 `tool_get / tool_search / tool_list`，工作区按参数 cwd → 执行上下文 / 会话 cwd → `workingDirectory` 回退，全部缺失才显示「未绑定工作区」。新增 RPC `insights` / `insightsExport` / `insightsReset`；`getStatus().insights` 仅返回汇总，不暴露账本正文；仍只有 4 个 `onboard_*` 工具。

### 界面
- 新增第 11 个视图「团队洞察」（`view = insights`，`src/client/views/insights.jsx` 788 行 + `src/client/styles-insights.js` 444 行）：覆盖率环与六态图例、四张统计卡、14 天双序列 SVG 趋势（逐日值有可访问名称与 role=img）、工作区热度（全量展示最多 24 个）、规范覆盖地图（行内可开标准详情，Esc 还焦点；累计已注入口径用 `injectedStandards`）、质量信号与行动建议、最近观测全量渲染（最多 40 条，计数与列表一致）、隐私页脚；空态 / 加载骨架 / 错误重试。390px 下说明文字与交互热区达到复审后的可读性/触控下限。
- `刷新数据` 只重取洞察 RPC，不触发 GitHub 同步；`导出 Markdown` / `复制 Markdown` 在浏览器端生成，文件名 `onboard-insights-<owner>-<repo>-<UTC 日期>.md`；重置使用 Portal `alertdialog`（初始焦点取消、Tab 循环、Esc、背景 inert、焦点归还、不可撤销说明）。
- 新增设计令牌内的暗 / 浅色与 390 响应式样式；命令面板新增「打开团队洞察」；`app.jsx` 导航接入第 11 项；未引入图表 / 状态库依赖。

### 验收与独立评审
- `node --test test/*.test.mjs`：**197/197** 通过（v8 的 171 项全部保留；新增 `test/insights.test.mjs` 18 项、`test/insights-host.test.mjs` 8 项，共 +26；含互斥优先级组合、预算省略、去重、坏 schema、检索未命中、真实渲染不重复、预览不计数、重启读回、坏文件备份、cwd 回退、reset 本地性、reset 两阶段磁盘失败回滚、R10 并发 reset / 防抖 flush 串行化与 Markdown 安全转义）。
- `scripts/client-smoke.mjs`：PASS，rev `f8541a803f10`，1227 字面 `ob-*` class + 15 动态前缀（未新增 v9 源码契约）。
- 真实浏览器 E2E（同一最终冻结构建，R10–R12 整改后 14:36–14:52 重跑）：`scripts/e2e-insights.mjs` **112/112**（10 组：初始与隐私承诺、重置模态与本地不变量、真实验收会话播种 5 次工具调用、逐项对账 43 项（全量 11 条 recent、1 个工作区、累计口径、390 字号与热区、逐日 a11y）、隐私、导出 / 剪贴板、抽屉焦点与 R09 守卫、体检跳转、截图 / 390、终态一致性）；实测 **6 次提示词渲染 / 6252 字符 / 5 次工具调用（get 2、search 2、list 1）/ 0 miss / 0 省略 / 0 截断**，11 条规范覆盖 **8 已注入 + 1 仅读取 + 2 尚未用到**；全部观测归到真实会话工作区 `D:/agent working`。**独立归档大型夹具 15/15**（40 recent、24 工作区、390 单列；脚本与日志只在 `docs/iterations/evidence/v9/large/` 与 `e2e-insights-large.log`，不计入 112 项）；`scripts/e2e-insights-race.mjs` **12/12**（真实挂起旧刷新响应 863ms、确认重置 302ms、重置后 528ms 释放仍为空态；之后复跑洞察 **112/112** 重新播种）；`scripts/e2e.mjs` 扩到 **十一视图 99/99**；`scripts/e2e-authoring.mjs` **34/34**；`scripts/e2e-bridge.mjs` **64/64**（真实 DSF；连续跑批中曾出现 1 项 `ERR_CONNECTION_CLOSED`，14:48 单独重跑通过）；`scripts/e2e-doctor.mjs` **56/56**（连续跑批中曾 1 项同类瞬时错误，14:50 单独重跑通过）。0 console / page error（瞬时失败与重跑均披露）。
- 冻结构建：`lib/client.rev = f8541a803f10`；`lib/client.js` 1,182,356 B / sha256 `3cc5bd181f94dae2debeaf94d84ee4113868ab069e0ab18427815a45fea897ee`；`lib/index.js` 374,528 B / sha256 `3da9b5f60709e7e72ec61f4bf0b00c7fba21ac9dc8bf02e3d5b34354f079bd37`。最终证据采集实例 PID 40216（`.tmp/server-v9m.log`，14:37），大型夹具临时实例 PID 22556（`.tmp/server-v9-large.log`，14:51），最终实例 PID 40296（`.tmp/server-v9n.log`）；证据归档 [docs/iterations/evidence/v9/](docs/iterations/evidence/v9/README.md)（14 个日志/导出物/时间线 + README + `large/` 7 文件）；截图 `docs/screenshots/v9/` 11 张 + 索引（取同一 client 构建的 12:44 官方运行）。
- 真实联调 / 测试与独立复审发现并修复：首轮 9 项（1 P1 / 5 P2 / 3 P3）全部整改——最近观测截断 8 条而计数 11 条 → 全量渲染 ≤40 条并补大型夹具；工作区截断 6 条 → 全量 ≤24 并补双列/单列断言；累计「已注入」误用 active → 改用 `injectedStandards`；390 说明文字 7.5–11px、按钮 27–33px → 正文/轴/脚注/触控达标；趋势逐日无 a11y 名称 → role=img + 累计值；`tool_list` 文案误称预算内 → 改为「浏览规范 / 当前可见的标准索引」；重置两阶段非原子 → 空白账本→state→提交内存，失败回滚并补故障注入单测；Markdown 导出注入面 → 转义 HTML/危险链接/强调与完整代码跨度并补恶意载荷单测；静默加载/刷新与重置竞态 → `seqRef` 单调序号守卫 + 真实浏览器并发探针。**终审新增 3 项并全部关闭**：R10（P2）reset 两阶段与防抖 flush 未共用串行链 → 整体迁入 `insightsWriteChain` 并补 2 项并发测试；R11（P2）大型夹具误并入 112 项、文档虚构独立脚本入口 → 全面拆分并清除该表述；R12（P3）R08 实际文案与净增算术残留 → 按实际 UI 与 `18 + 8 = 26` 同步。更早的真实联调还修了：reset 活动不落盘、reset 误触发同步、真实会话 cwd 回退、旧标签易误读、覆盖脚注优先级与实现不一致、DSH 重启后旧 E2E 找不到验收会话（新增 `scripts/lib/e2e-open.mjs` + 会话搜索，5 个既有 E2E 接入）、剪贴板 CRLF 规范化误报、300s 自动刷新影响不变性断言。详见 [v9 迭代记录](docs/iterations/v9.0.0.md) §4.1 与 §4.3。
- 独立 `v9-reviewer` 复审记录：[docs/iterations/reviews/v9.0.0.md](docs/iterations/reviews/v9.0.0.md)（首轮 `PASS WITH FIXES`，0 P0 / 1 P1 / 5 P2 / 3 P3；终审新增 R10 P2 / R11 P2 / R12 P3；全部整改后最终复核 **PASS — 0 P0 / 0 P1 / 0 P2 / 0 P3 未关闭**）。

## v8.0.0 — 2026-12-21 — Doctor & Time Machine

主题：给同步闭环补上**可观测性与可回退性**。新增第 10 个视图**体检与时光机**：一次显式点击，Host 对 GitHub 做一次只读探测，再把连接、同步与缓存、注入、创作、历史归并为 **5 组 22 项**检查，给出可操作修复建议与两次体检的 diff；同时把当前规范 / 清单 / 本机覆盖 / 注入设置保存为**本机快照**（最多 24 条），支持创建、对比、导出、同仓导入、恢复、恢复前自动存档。v8 **没有新增 system prompt 文本、没有新增 Agent 工具、没有新增 GitHub 写路径**。

### 体检与时光机
- 新增 `src/host/github-probe.js`：`probeRepository` 仅做只读探测（仓库元数据、默认分支、递归树、manifest、token 对仓库的权限、速率限制），不拉标准正文、不写远端。
- 新增 `src/host/doctor.js`：`runDoctor` 产出 `overall` / `summary` / `sections` / `reportMarkdown`；状态为 `pass`（一切正常）/ `warn`（可以使用，但有需要留意的地方）/ `fail`（存在阻断问题）；`diffDoctorReports` 对比上次与本次检查（改善 / 退步 / 新出现 / 已消失）。报告只保存在进程内存。
- 新增 `src/host/time-machine.js`：`onboard-sync-snapshot@1`；五种快照（`auto` / `baseline` / `manual` / `import` / `before-restore`；恢复动作本身不产生名为 `restore` 的条目）；限额 24 条、标签 60 字、导入 / 条目 3 MiB（按 UTF-8 字节计，中文不会因字符数误放行）；字段级 + 正文行级 diff；`parseImportBundle` 校验格式 / schema / 字节大小 / 同仓；`applyRestoredSnapshot` 只替换本机 cache（`etag:null`、`restoredFrom` / 警告），默认不覆盖设置，勾选后仅恢复刷新间隔、暂停态、`injection` 与 `overrides`（仓库固定当前仓）。
- `src/host/store.js` 新增独立的 `history.json`（原子写；损坏备份为 `history.corrupt-*.json`），不写入 token、ETag、草稿或 PR 列表。
- `src/host/onboard.js` 集成：`init()` 采纳「本机基线」（旧 v7 profile 无历史时不访问 GitHub、不重复添加）；首次成功同步落「首次同步基线」；仅在内容变化的成功同步后加 `auto` 快照（304 / 失败不加）；自动快照与恢复前存档保护手动 / 导入 / 恢复前存档快照，满仓跳过而不是挤掉；显式 `historyCreate` / `historyImport` 在满仓时清理最旧条目并在回执返回 `evicted`（`evictProtected`，自动路径不启用）；`historyRestore` 在写队列内先取消并等待在飞的同步，再做 `before-restore` 存档、替换工作副本并重新调度。
- 新 RPC：`doctorRun` / `historyCreate` / `historyDelete` / `historyCompare` / `historyExport` / `historyImport` / `historyRestore`。`getStatus()` 增加 `history` / `historyLimit` / `cache.restoredFrom/restoredAt` / `doctor` / `storage`。`src/host/index.js` 注册 7 个新 RPC；仍只有 4 个 `onboard_*` 工具，注入预算与渲染逻辑未改。

### 界面
- 新增第 10 个视图「体检与时光机」（`view = doctor`，`src/client/views/doctor.jsx` 约 1560 行 + `styles-doctor.js` 约 445 行）：健康度环形仪表、5 个统计格、两个键盘可操作 Tabs（体检 / 时光机，←/→ 切换）、自动首次体检、分组折叠报告、上次 diff、复制 Markdown / 导出 JSON；时光机时间线、新建快照、真实文件选择器导入、单条导出 / 删除 / 恢复、基准与对比至选择、字段与正文行级 diff。
- 三个真模态（Portal + `useModalFocus`）：新建快照、恢复确认、删除；背景 `inert`、初始焦点为新建的标签输入框 / 恢复与删除的取消按钮、Tab 循环、Esc 取消并还焦点；打开时隐藏 Toast；异步按钮禁用并显示进行中，错误如实 Toast；导入由隐藏的 file input 触发，导出直接下载并 toast 回执。恢复确认默认不恢复历史设置，并明确说明不改 GitHub、下一次同步重新校验远端。**恢复后的体检联动**：恢复会使旧报告立即失效（hero 不再显示旧结论），用户停留在当前视图只点体检 tab 就会自动重跑，无需手动「重新体检」，也不会闪现「一切正常」。
- `app.jsx` 导航 / 命令面板新增「打开体检与时光机」；`src/client/icons.jsx` 增加所需图标。样式全用 `--ob-*` 令牌与 `@container ob`；暗色与浅色均实机截图，390 宽无横向溢出，长 diff 在组件内滚动。

### 验收与独立评审
- `node --test test/*.test.mjs`：**171/171** 通过（新增 `time-machine.test.mjs` 16 项、`doctor.test.mjs` 14 项、`github-probe.test.mjs` 6 项、`history-host.test.mjs` 6 项，共 42 项；含 v7 升级基线、304 不产生自动快照、满仓显式清理与自动跳过、跨仓拒绝、恢复设置可选）。
- `scripts/client-smoke.mjs`：PASS，`bundle rev 493828c46959`，1109 字面 `ob-*` class + 15 动态前缀（只增 class 覆盖，未新增 v8 源码契约）。
- 真实浏览器 E2E（冻结构建）：新增 `scripts/e2e-doctor.mjs` **56/56**（8 组：初始体检、初始时光机、创建快照与重载、导出 / 导入、恢复导入快照与 before-restore、恢复后体检退步、恢复基线并真实重新同步、清理 / 浅色 / 390 / 0 console error；**同视图恢复后自动重检**与**模态初始焦点**为复审整改追加）；`scripts/e2e.mjs` 扩到 **十视图 93/93**；`scripts/e2e-authoring.mjs` **34/34**；`scripts/e2e-bridge.mjs` **64/64**（含真实 DSF 求值）。`e2e-review.mjs`（唯一真实写 GitHub 的脚本）未在 v8 运行，v8 无 GitHub 写路径。四套 E2E 脚本新增「展开其余会话」定位兜底，修复主 E2E 在折叠会话布局下偶发找不到会话的问题。
- 冻结构建：`lib/client.rev = 493828c46959`；`lib/client.js` 1,083,198 B / sha256 `a6d36f2687164f336e4e7bf09c2573994c3f53c5e309ae5f4a39fb85337318d0`；`lib/index.js` 323,674 B / sha256 `8956efab8fdff69bbe37d6a4029a0222f220417342bfe0b35c1765cbccc5ccb5`。验证 profile PID 44512；证据归档 [docs/iterations/evidence/v8/](docs/iterations/evidence/v8/README.md)（10 项 + README）；截图 `docs/screenshots/v8/` 18 张（暗色 01–13、16–18；浅色 14–15）。
- 真实联调 / 测试发现并修复：升级后二次刷新误标基线（比较 `snapshot.repositoryKey` → 比较本轮 key）；v7 升级采纳基线；满仓受保护快照静默截断（增加 `evictProtected`，显式创建 / 导入清理并报告，自动快照仍跳过）；390 截图滚动与装饰 `<i>` 误判溢出；测试文案预期不一致；收尾自查补齐导入 toast 的满仓清理数量提示。详见 [v8 迭代记录](docs/iterations/v8.0.0.md) §4.1。
- 首轮独立复审整改（`v8-reviewer`：1 项 P1、2 项 P2、4 项 P3）：P1-1 恢复后旧体检报告残留 → `reportRestoreKey` / 同视图自动重检；P2-1 恢复确认 toggle 文案与行为不符 → 改为「关闭只恢复规范与清单，勾选才同时恢复覆盖 / 注入 / 刷新 / 暂停」；P2-2 3 MiB 上限按字符数计 → 改为 `Buffer.byteLength` 按 UTF-8 字节并补中文多字节超限单测；P3-1 移除无生产路径的 `restore` kind（收敛为 5 种）；P3-2 模态初始焦点与文档对齐（新建 = 标签输入框，恢复 / 删除 = 取消）并补 E2E；P3-3 README 统一为 3 MiB；P3-4 删除 `force` 幽灵选项。**复审追加 P2 残留**：恢复后自动复检失败时错误态卡在「体检中…」且重试永久禁用 → `displayChecking` 在 `checkError` 时让位，失败后显示错误并启用重试；已由 reviewer 路由拦截 500 的故障注入探针复验。整改后重建 `493828c46959` 并重跑单测、smoke 与四套 E2E。详见 [v8 迭代记录](docs/iterations/v8.0.0.md) 「复审整改」与 [v8 复审记录](docs/iterations/reviews/v8.0.0.md)。
- 独立 `v8-reviewer` 复审记录：[docs/iterations/reviews/v8.0.0.md](docs/iterations/reviews/v8.0.0.md)。最终复核结论见该记录 §8 与 [v8 迭代记录](docs/iterations/v8.0.0.md) 收尾。

## v7.0.0 — 2026-12-21 — Review Room

主题：把 PR 审阅从 GitHub 搬回 DSH。新增第 9 个视图**审阅室**：列出团队仓库的 Pull Request，逐字段、逐行查看受管标准变更，由 Host 纯函数核验「改动范围 / 标准校验 / 清单与同步 / 合并条件」四道门禁；带必填 `headSha` 前置条件地 squash 合并或关闭受管 PR，合并后清理分支、刷新同步并把新标准带进团队上下文。只读、有门禁、有边界、有复核。

### 审阅域与 GitHub 写路径
- 新增纯函数模块 `src/host/review.js`：`isManagedReviewBranch`（`onboard/<id>-<14位时间>-<4位hex>`）、`isAllowedReviewPath`（仅 `standards/<id>.md` 与 `.onboard-sync.json`，README / CI / 脚本越界）、`normalizePullRequest`（open / merged / closed，fork、草稿、base、headSha、合并者）、`diffStandardFields`（13 个字段，`rule` 标关键）、`lineDiff`（带旧/新行号与 hunk header 的自有 LCS 行级 diff）、`buildReviewDetail`（范围 / 标准 schema / 显式清单 / 合并条件四道门禁，`mergeReady` / `closeReady` / blockers / warnings / changes / manifest 变更）、`normalizeReviewItem` / `summarizeReview` / `buildReviewList`。限额：单 PR 最多 40 文件、diff 最多 400 行、正文 700 行 / 160k 矩阵、说明 6000 字符。
- `src/host/github.js` 新增：`listPullRequests`（state=all，≤40）、`fetchReviewDetail`（PR + files + 默认分支 + base/head 内容 + head tree；逐文件失败不误报）、`mergePullRequest`（PUT merge，必须带审阅时 `sha`、`merge_method: "squash"`、校验响应 `merged===true`）、`closePullRequest`、`deleteBranch`（仅受管分支；404 视为已清理）。
- `src/host/onboard.js` 新增 RPC：`reviewList`（前 8 个开放 PR 计算摘要，其余基础展示；失败不拖垮队列）、`reviewDetail`、`reviewMerge`、`reviewClose`。合并 / 关闭进入串行写队列，先重读 PR、复核 `headSha` 与门禁；`headSha` 必填并校验为 7–64 位十六进制；合并要求可合并性未被 GitHub 明确否定（未知时警告、由 GitHub 合并时复核），响应必须 `merged === true` 且有合并 sha。通过后执行动作、尝试清分支、合并后 `refresh("manual")`、回写关联草稿状态、写 review 活动并持久化。刷新失败时 Host 返回 `refresh.ok=false` 与归一化错误文本，合并结果仍保留 `merged:true / sha / branchCleanup`；分支清理失败返回 `branchCleanup.ok=false`，不自动重试。客户端据此以 error / `role=alert` toast 明确提示「已合并，但同步刷新失败」或「已合并并同步」（清理失败附加「受管分支未能自动清理，可在 GitHub 手动删除」），不伪报生效。`src/host/index.js` 注册 4 个 RPC；仍只有 4 个 `onboard_*` 工具。

### 审阅室界面
- 新增第 9 个视图「审阅室」与 `src/client/views/review.jsx`（约 1200 行）：全部 / 开放 / 已合并 / 已关闭筛选与计数；PR 卡编号、标题、作者、分支、更新时间、状态、受管旗标、门禁摘要；空状态与查看全部；每 30 秒静默刷新队列。命令面板新增「打开审阅室」；图标新增 gitPull。
- 详情：五种 hero 状态（OPEN / READY TO MERGE / BLOCKED / MERGED / CLOSED 归档）、分支 / `headSha` / base / 更新时间 / GitHub 外链 / 刷新快照；四道门禁通过或阻塞说明；阻塞 / 提醒列表；元信息字段级 diff（关键 `rule` 高亮、检查项逐条、新增/删除/重命名）；正文逐行 diff（行号 + hunk header，大文件回退为说明）；清单变化；PR 标题 / 说明变更。
- 真模态与保护：合并 / 关闭确认复用 App 级 Portal `alertdialog`、背景 `inert`、初始焦点取消、Tab 循环、Escape 取消并归还焦点；合并模态展示 squash、目标分支、`headSha` 与门禁；关闭模态说明不合入变更。提交后按钮禁用并显示「合并中… / 关闭中…」；成功后立即乐观归档（状态、动作、筛选、toast）再用服务端实时结果覆盖，修复真实合并后旧状态长时间闪现；刷新失败以 error / `role=alert` toast 显示「已合并，但同步刷新失败」（正文说明合并成功事实与刷新失败原因，保留自动重试 / 手动同步提示），归档头图显示「已合并，但规范尚未刷新到本地」且动作只保留「刷新快照」；活动记录显示「同步刷新失败 · 待重试」；分支清理失败时 toast / 归档头图追加「受管分支未能自动清理，可在 GitHub 手动删除」；关闭清理失败以 error toast「PR 已关闭，但受管分支未清理」提示；权限错误 / `headSha` 过期 / 门禁阻塞以明确 toast 与错误提示呈现。
- 新样式模块 `src/client/styles-review.js`：容器查询覆盖 1180 / 1080 / 900 / 760 / 640 / 400；≥1081 队列 + 详情双列，≤1080 单列堆叠；390 下队列与已打开详情均可读、不成为窄条；长标题 / 分支 / diff 行不撑破容器（超长行在 diff 内横向滚动）；`aria-pressed`、`aria-current`、`aria-live`、`role="alert"`、减弱动效适配；390 视口只验证了归档与详情阅读，未量测模态内 Toast 遮挡。

### 真实 GitHub 验收与修复
- 真实团队仓库 v7 期间共 8 个 PR（5 merged / 3 closed / 0 open）：#1 回滚路径先于发布、#2 依赖升级先读变更日志（v5 创作工坊）、#3 审阅室合并前检查补充（第一轮真实合并）、#4 README 探针（门禁拦截、关闭、分支清理）、#5 审阅室收尾检查补充（第一轮收尾真实合并）、#6 README 收尾探针（scope 阻断、真实关闭）、#7 评审闭环补充（`review-before-merge`，最终构建真实合并）、#8 README 终态探针（scope 阻断、真实关闭、分支清理）。终态远程仅剩 `main`（`bb852c20ad3eea5465ac1db7680272f5a6f4f95e`，即 #7 的 merge commit），无残留 `onboard/*` 分支；合并后同步刷新已把新规范带入本地上下文。
- 真实 E2E 发现并修复：① 合并 / 关闭 RPC 误传 `{ number, headSha }` 未包 `request`，第一次真实合并卡在「确认合并中…」30 秒；② 合并成功后列表 / 详情刷新慢导致旧状态闪现，改为乐观归档 + 服务端覆盖；③ E2E `noOverflow` 漏取 `rootLeft` 造成假失败。

### 验收与独立评审
- `node --test test/*.test.mjs`：**129/129** 通过（新增 `test/review.test.mjs`、`test/github-review.test.mjs`、`test/review-host.test.mjs` 共 33 项：门禁矩阵、diff、摘要、清单 / schema 错误、fork / 非受管、GitHub 写路径参数与响应、`headSha` 必填 / 非法 / 过期、可合并性未知不阻断、合并 / 刷新 / 分支清理失败语义、Host 写队列 / 草稿回写 / 活动）。
- `scripts/client-smoke.mjs`：PASS，**988** 字面 `ob-*` class + **13** 动态前缀；只增 class 覆盖，未新增 v7 源码契约。审阅室 RPC 形状由 `test/review-host.test.mjs` 覆盖；合并成功但刷新失败、清理失败、`mergeable` 未知等 UI 分支由 `v7-reviewer` 的浏览器层 RPC 拦截探针（probe9，合成数据、零真实写入）与代码审阅核对，不计作 smoke / E2E 自动覆盖。
- 四套真实浏览器 E2E 全部基于最终冻结构建：`scripts/e2e.mjs` 九视图矩阵 **81/81**；`scripts/e2e-authoring.mjs` **34/34**；`scripts/e2e-bridge.mjs`（含真实 DSF `flow_evaluate` 双分支）**64/64**；`scripts/e2e-review.mjs` **50/50**（真实合并 PR #7、关闭 PR #8；队列、门禁、diff、模态、焦点、乐观归档、六视口、0 console error）。审阅室 E2E 默认读取夹具 PR 编号并在写入前要求 `ONBOARD_E2E_REVIEW_WRITE=1` 守卫，防止误写真实私库；本轮 CLI 显式设置守卫后执行。最终日志 `.tmp/v7-e2e-final/{e2e,e2e-authoring,e2e-bridge}.log`、`.tmp/v7-e2e-run4.log`（关键日志归档 `docs/iterations/evidence/v7/`）；截图归档 `docs/screenshots/v7/`（14 张，最终构建重拍）。
- 冻结构建（`onboard-verify` profile，PID 42796，DSH + `deepseek-flow@0.11.0`）：`lib/client.rev = 7f2a0e71c7fe`，`lib/index.js` 239,039 B / sha256 `4d4591fff0e5fca7473ba0eb842d2d07a21dedf51c94c39a466df8e2d3ce26a1`，`lib/client.js` 924,600 B / sha256 `35830520aa733c2d0e41abf9e6c95c2f5db5aa8182d8b4c7f26479d7ba89c147`。独立 `v7-reviewer` 首轮 **PASS WITH FIXES**（0 P0 / 1 P1 / 4 P2 / 4 P3），最终复核运行态 0 P0 / 0 P1，P2-1…P2-4 已关闭（P2-4 为文档口径修正）；P3-1/P3-2 已处理，P3-3 保留为已知边界，P3-4 的 8 份脱敏证据已归档至 `docs/iterations/evidence/v7/` 并附哈希。复审记录见 [v7 复审记录](docs/iterations/reviews/v7.0.0.md)，证据与边界见 [v7 迭代记录](docs/iterations/v7.0.0.md)。

## v6.0.0 — 2026-12-21 — DeepSeek Flow Bridge

主题：从「把规范读进上下文」走到「让规范成为可执行的流程」。新增第 8 个视图**流程桥**：选择 1–6 条标准与检查点，编译成合法的 DeepSeek Flow 工作流（门禁闭环或线性直通），预览拓扑与步骤提示词，导出 JSON，并在同一 profile 装载真实 `deepseek-flow` 时**导入当前会话并激活**，提示到会话顶部的 Flow Studio 查看画布；条件门是 DSF 原生 `ifElse` 数据门，由 DSF 求值器按 JSON 布尔值分流，不是口头约定。

### 流程桥
- 新增 Host 纯函数模块 `src/host/flow-bridge.js` 与共享契约 `src/shared/bridge-contract.js`：`BRIDGE_LIMITS`（1–6 条标准、反馈 1–5 轮默认 3、规则块 ≤2400 字符、步骤提示词合计 ≤4200 字符、每标准最多 4 个检查点、单检查点 ≤90 字符）、`BRIDGE_MODES`（`loop` 门禁闭环 / `linear` 直通执行）、`bridgeFlowId`、`buildBridgeFlow`、`previewBridgeFlow`、`defaultBridgeSelection`、`BridgeError`。
- `loop` 生成 **6 个节点、6 条边**：`输入 → 执行 → 复核 → 条件门（ifElse / truthy）→ 通过到输出 / 不通过到修正 → 回到复核`；`linear` 生成 `输入 → 执行 → 输出` 三节点。节点坐标按真实 DSF 节点盒（208×116 + 端口/标题 padding）重排，横向步长 240、反馈节点 `(480, 180)`，真实 Flow Studio 中 6 节点互不重叠、连线可见。
- **条件门是结构化数据**：`gate.data` 为 `{ gateType: "ifElse", predicate: "truthy" }`，`复核` 被要求最终只输出一行 JSON 布尔值；`true` 分支到输出、`false` 分支到修正，反馈边 `fix → verify` 带 `feedback: { maxIterations, exitCondition }`。v6 E2E 从真实 DSF 会话存储读回已导入流程，用 `flow_evaluate` 的同一求值器 `evaluateFlowLogic` 验证：`values.verify = true → activeTargets ["output"]`，`false → ["fix"]`（脚本未经过模型工具通道直接调用 `flow_evaluate` 工具本身）。
- **不是第二套巨型提示词**：每个步骤只嵌入短 `rule`（≤240 字符）与最多 4 个检查点（截断并提示）；完整正文仍由 Agent 调 `onboard_get` 按需读取。固定职责模板包裹标准数据；`input` / `output` 只写任务边界与交付物；超预算、未知标准、非法模式 / 轮次、空选择直接返回结构化 `bridge-*` 错误，不产出半成品、不静默丢规则。
- 确定性流程身份 `onboard-<sha1(owner|repo|mode|rounds|sorted ids)[:8]>`：改标准内容再导入会更新同一流程的 revision，不产生重复流程；提示词与工作流名称按「优先级 → 标准 id」确定性排序，与点击顺序无关。工作流名称形如 `同频门禁 · 发布前检查 等 2 条`（最多 56 字符）。
- 新增只读 RPC `onsync/bridgePreview`：纯编译、不写 `state.json`、不访问 GitHub、不调用 DSF。`src/host/onboard.js` 只读取当前快照与仓库身份；`src/host/index.js` 注册该 RPC，仍只注册 4 个 `onboard_*` 工具。

### 流程桥界面
- 新增第 8 个视图「流程桥」与 `src/client/views/bridge.jsx`：左侧标准多选（默认常驻优先、上限 6、清空 / 常驻优先）、模式切换、轮次；右侧应用内自绘 SVG 拓扑（与 DSF 位置对应，边标签居中避让节点）、节点步骤提示词、WORKFLOW.md、预算 / 字符数 / 提示词摘要；140ms 防抖重编译 + request 令牌防竞态。
- **导出**：复制或下载 `<flow-id>.json`（Blob 下载），内容为清洁 flow（无 `sessionId` / 本地路径 / revision / token）；可在 DeepSeek Flow 的 Studio 文件菜单导入。JSON 视图可展开检查、复制。
- **真实 DSF 集成**：`src/client/entry.jsx` 将 `sessionId` 传入 App；流程桥直接调用 DSF 自己的 RPC：`dflow/allFlows({ sessionId })`、`dflow/put({ flow, sessionId })`、`dflow/activate({ request: { sessionId, flowId } })`。导入前重新读取当前会话已有流程与最新 `revision`，已有同 id 则原地更新，否则新建；`put` 成功后单独 `activate`，失败时显示「已保存到会话，尚未激活」并给出「重新激活」；成功后回执显示流程 id，并提示点会话顶部的「DeepSeek Flow」标签查看画布（不自动跳转标签页）。
- **诚实状态**：DSF 不可用 / 没有 `sessionId` 时仍可预览、复制、导出；DSF 状态卡显示「已在当前会话激活 / 已在当前会话 · 未激活 / 尚未导入当前会话」，不可用 / 探测中时导入与重新激活按钮禁用并解释原因。再次导入可原地更新。
- 响应式与可访问性：`styles-bridge.js` 新增第 8 个样式模块，容器查询覆盖 1180 / 1080 / 900 / 760 / 640 / 400px；≤900 单列、移动端操作条静态、步骤提示词与选择器不横向溢出；`aria-live` 计数、`aria-busy`、`aria-pressed`、键盘可操作的节点选择 / tabs，编排模式单选组支持方向键与 roving tabindex；命令面板新增「打开流程桥」动作；图标新增 bridge / download / code。≤560 的流程桥预览头取消 260px 文本 flex-basis，手机端不再出现约 120px 空白。

### 验收与独立评审
- `node --test test/*.test.mjs`：**96/96** 通过（新增 `test/flow-bridge.test.mjs` 15 项：确定性 id、默认选择、loop 结构 / 分支 / 反馈、linear、条件门提示词、预算超限、未知标准、轮次边界、非法模式、导出清洁、revision 稳定性、与真实 DSF 同构校验、大小写重复 id 归一、WORKFLOW.md 表格管道符转义、同优先级点击顺序稳定性）。
- `scripts/client-smoke.mjs`：**842** 个字面 `ob-*` class + 12 动态前缀通过，覆盖流程桥视图、拓扑、DSF RPC 调用、导出、降级、`dsfReady` 导入门控与 `sessionId` 透传契约。
- `scripts/e2e.mjs` 八视图矩阵：**81/81** 通过（8 视图 × 6 视口、抽屉与命令面板叠层、移动导航、剪贴板失败、焦点与 console）。
- `scripts/e2e-authoring.mjs`：**34/34** 通过（v5 创作工坊全链路回归，含双窗口冲突与真模态）。
- `scripts/e2e-bridge.mjs`：**64/64** 通过（9 组）——真实 DSH + 真实 `deepseek-flow 0.11.0`：选择标准 → 拓扑与提示词 → 真实 `dflow/put` + `dflow/activate` → Flow Studio 确认 6 节点与活动流程 → 从会话存储读回已导入流程并用 `flow_evaluate` 同一求值器验证 true/false 分支 → 再次导入更新 revision → 拦截 `dflow/allFlows` 模拟 DSF 不可用（导入按钮禁用、提示解释、导出/复制仍可用、取消拦截后恢复）→ 线性模式 → 导出 → 选择上限 / 空选择 / 390px 步骤 → 0 console error。最终证据日志 `.tmp/v6-final-fix-bridge.log`，求值快照 `.tmp/v6-final-fix/bridge/dsf-evaluate.json`，导出快照 `.tmp/v6-final-fix/bridge/bridge-export.json`，不可用态截图 `docs/screenshots/v6/bridge-1440-dsf-unavailable.png`。预算超限由单测覆盖；`put` 成功但 `activate` 失败、无 `sessionId` 两条分支由状态机与 smoke 源码契约守护，E2E 未模拟。
- 真实宿主联调修复：DSF `dflow` 方法参数形状（`allFlows` / `put` / `activate` 各自的真实契约）、DSF 节点盒导致的画布重叠（188×112 → 240 步长）、自绘边标签压节点（重新定位）、390px 流程桥选择器与操作条溢出。
- 首轮独立复审后修复（`v6-reviewer` 首轮 0 P0 / 0 P1，1 P2 视觉 + 1 组文档不实 + 4 P3）：手机端流程桥预览头在 ≤560 仍保留 260px flex-basis 造成约 120px 空白 → 改 `flex:1 1 auto`；编排模式单选组补齐方向键与 roving tabindex；`cleanList` 先把 standard id 小写再去重；WORKFLOW.md 表格的 `|` / `\` 转义；同优先级标准按 id 排序，点击顺序不再改变流程名/提示词顺序；同步修正 5 处文档口径（预算错误只显示总数与上限、预算错误时预览区被错误提示替代、成功回执无跳转按钮、移动端为复选卡片、单测数）。重建冻结为 `425f9ff67233`，重跑单测 96/96、三套 E2E 81/34/64 与定向 390/键盘探针，全部通过。
- 独立 `v6-reviewer`：**终审 PASS — 0 P0 / 0 P1 / 0 P2 / 0 P3**（首轮 0 P0 / 0 P1、2 P2 + 4 P3 全部关闭；复验中另发现 4 处 P3 文档口径，已于打 tag 前修正并复核）。逐项问题与关闭证据见 [`docs/iterations/reviews/v6.0.0.md`](docs/iterations/reviews/v6.0.0.md)；迭代记录见 [`docs/iterations/v6.0.0.md`](docs/iterations/v6.0.0.md)。

## v5.0.0 — 2026-12-21 — Authoring Studio

主题：从「只读同步」走到「写回团队仓库，但只通过可评审的 Pull Request」。把一次踩坑沉淀成团队标准，不再要求开发者手写 frontmatter、记 manifest 或切到网页端；写、校验、预览、提交与追踪在一个原生工作台里完成。

### 创作工坊
- 新增第 7 个视图「创作工坊」：上方是草稿架（搜索、全部 / 草稿 / 开放 PR / 已合并 / 已关闭筛选），下方依次是编辑 / 预览工作区与发布体检；可从空白、SOP、避坑清单、快速上手四种模板起步，也可在规范库打开一条标准后「修订此规范」带原文进入编辑。
- 草稿保存在本机 `state.json`，每个仓库最多 20 篇、互不覆盖；支持显式保存、脏状态离开确认、删除二次确认、按当前快照校验 `sourcePath`。草稿不上传、不提交、不影响其他人的同步；提交 PR 前会先自动落库。
- 字段级校验：必填与长度硬上限（超长字段在保存前截断，`rule` 输入框上限 240 字符）、id 格式（2–63 位小写字母/数字/连字符）与保留名/重复检测、`matching` 必须至少一个工作区、`rule` 超过 120 字符告警；错误阻断提交，warning 可带过。校验显示目标文件路径、动作（创建 / 更新 / 重命名）。
- **常驻预算发布体检（真实模拟）**：`activation: "always"` 的草稿通过与 system prompt 相同的 `renderResidentPrompt` 对「基线」与「插入后」做两次真实渲染，并先按合并后的真实位置给候选规则排序（新规则在显式 `standards` 清单里追加到末尾、自动扫描按路径插入，修订保留原 `order`），展示注入前字符 → 加入后字符 / 上限、已纳入条数与「可纳入常驻注入」结论；放不进预算或会挤出已有常驻规则都是阻塞错误。`matching` / `manual` 不占常驻预算，界面明确说明不做预算模拟。
- Markdown 预览（标题、列表、引用、代码块、行内格式、链接安全渲染）——所有文本先转义再按白名单拼接；编辑 / 预览 Tab 切换不丢草稿，390px 单栏可用。
- 提交流程：PR 标题与说明预填可改；从默认分支最新 head 拉出 `onboard/<id>-<时间>` 分支，写入标准文件并创建 Pull Request。PR 状态（开放 / 已合并 / 已关闭）可在面板内刷新追踪；提交失败保留草稿并明确报错；PR 合并后下一次同步自动成为团队标准。
- 若团队仓库使用显式 `standards` 清单，新标准路径会幂等登记到 `.onboard-sync.json`；自动扫描模式不改 manifest。默认分支永远不由插件直接写入，PR 创建失败时清理临时分支。

### Host 安全与正确性
- 新增作者域纯函数 `src/host/authoring.js` 与 RPC：`validateDraft` / `saveDraft` / `deleteDraft` / `submitDraft` / `refreshProposal`；所有限制与路径策略在 Host 侧重新校验，客户端无法绕过。
- 新标准固定落在 `standards/<id>.md`；`id` 白名单与保留名（`readme`、插件 id、Windows 设备名）、源路径必须属于当前快照并位于 `standards/`、内容净化（控制字符 / 超长 / 列表上限）。
- **乐观并发**：草稿 `updatedAt` 严格递增；保存 / 删除 / 提交都校验 `baseUpdatedAt`，过期写入抛带 `code: "draft-conflict"` 的 `RemoteError`（经 `src/shared/remote-errors.js` 穿过 DSH RPC），客户端显示冲突横幅并可「载入最新版本」，不会静默覆盖另一窗口的较新草稿。
- **服务端预算预检**：`submitDraft` 重跑 `validateDraft`，常驻预算检查与真实渲染同源；不再出现「校验通过却从未注入 / 挤掉 core 规则」的假通过。
- GitHub 写入走 Git Data API：读默认分支 head → 建分支 → 提交文件 → 开 PR；任一前置步骤失败都清理临时分支；返回结构化权限 / 冲突 / 网络错误，不伪报成功。
- **修复缓存兼容性问题**：旧版快照没有 `manifestFiles` 元数据时，若团队启用了显式 `standards` 清单，会被误判为自动扫描。现在检测到旧缓存缺少该字段会先强制完整刷新，并把 `manifestFiles` 随快照持久化，再计算 `manifestSource` 与作者目标路径；补回归测试。
- 活动时间线记录草稿保存 / 删除 / 提交与 PR 结果，但绝不含令牌。

### 界面与可访问性
- 顶栏、侧栏导航与命令面板新增「创作工坊」入口；规范库「修订此规范」与总览动作可直达并预填草稿。
- 作者区在 1440 / 1920 桌面宽度下仍为单列纵向堆叠（草稿架 → 编辑/预览 → 发布体检），随容器查询在 1180 / 1080 / 900 / 760 / 640 / 400px 调整间距与控件密度；390px 下筛选栏换行、编辑器与预览单栏、不产生横向滚动。
- 删除确认与 PR 提交面板是**真模态**：经 `createPortal` 挂到 `.ob-root` 顶层（不受背景 inert 影响），`role=alertdialog` / `dialog` + `aria-modal` + 标签关联；抽出的 `src/client/modal.js` `useModalFocus` 统一处理 Esc、背景 inert、Tab / Shift+Tab 陷阱与焦点归还；PR 对话框通过 `returnFocusRef` 把焦点还给提交按钮；模态打开时 Toast 容器真正 `hidden`（`anyModalOpen` 覆盖 PR/删除对话框、抽屉、命令面板与移动导航，关闭模态后仍存活的 Toast 会重新出现），避免 390px 下遮挡按钮。编辑器有显式 `:focus-visible` 环。
- 修复实时预览的 Markdown 样式优先级、390px 草稿筛选溢出；新增冲突横幅与「载入最新版本」恢复路径。

### 验收与独立评审
- `node --test test/*.test.mjs`：**81/81** 通过（作者域、Host 编排、GitHub 写路径、保留 id、真实预算预检（含显式清单追加 / 自动扫描插入 / 修订保序的回归）、乐观锁 / `RemoteError` code 传递等）。
- `scripts/client-smoke.mjs`：冻结构建 `lib/client.rev = d7ad2cc9ebf4` 下 **731** 个字面 `ob-*` class、12 个动态前缀通过，覆盖预算 UI、Portal 模态、乐观锁与焦点归还契约。
- `scripts/e2e.mjs` 七视图矩阵：**75/75** 通过（1440 / 1180 / 1080 / 900 / 768 / 390、抽屉与命令面板叠层、移动导航、剪贴板失败、焦点与 console）。
- `scripts/e2e-authoring.mjs`：**34/34** 通过——模板 → 非法校验 → 合法填写（含真实常驻预算数字）→ 保存 → 重载持久化 → **双窗口过期保存被拒 + 载入最新版本** → 预览 → 390px → PR / 删除对话框 Portal、inert、Tab 陷阱、Esc 与焦点归还 → **保存后立即提交时活跃 Toast 不遮挡 390px 对话框 CTA（容器 hidden、display:none、可见 Toast 数为 0、中心命中按钮且不重叠）** → 删除自清理；不提交 PR、不访问 GitHub。PR 对话框 390px 截图在 320ms 入场动画结束后采集（静止帧），避免证据重影。
- 在真实私有仓库上以 UI 完整走通两次真实 PR 并合并：`rollback-before-rollout`（首次验证，显式 manifest 登记）与 `dependency-upgrade-read-changelog`（复验自动登记与 PR 状态刷新）；团队仓库达到 **11 条标准**，本地保留 2 篇已合并草稿状态。
- 独立 `v5-reviewer`：首轮 **PASS WITH FIXES — 0 P0 / 2 P1 / 5 P2 / 3 P3**；主代理逐项修复后由同一 reviewer 多轮复核（P1-1 真实预算预检 + 发布体检、P1-2 Portal 真模态、P2-1 保留 id、P2-2 乐观锁、P2-4 焦点环、P2-5 Toast 遮挡、P2-3/P3-3 文档漂移）。**终审 PASS — 0 P0 / 0 P1 / 0 P2 / 2 P3**（仅 P3-1 tabs/草稿卡 ARIA 细节与 P3-2 390px 小目标等非阻塞项；P3-4 证据动画帧与文档同步已于打 tag 前修复并复核关闭）。最终结论与逐项处置见 [`docs/iterations/reviews/v5.0.0.md`](docs/iterations/reviews/v5.0.0.md)；迭代记录见 [`docs/iterations/v5.0.0.md`](docs/iterations/v5.0.0.md)。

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
