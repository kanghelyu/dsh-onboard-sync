# 验收手册

这份文档回答三个问题：**凭什么说它能用、凭什么说它好看、以及每次迭代怎样重新证明这两件事。**

原则只有一句：**在真实 DSH 里跑，而不是在单元测试的想象里跑。**

---

## 1. 自动化闸门

| 闸门 | 命令 | 证明什么 |
| --- | --- | --- |
| 核心与集成契约 | `node --test test/*.test.mjs` | 解析 / 校验 / 预算 / 提示词渲染 / 同步状态机 / GitHub 协议 / 本地覆盖 / 工具返回结构 |
| 客户端真实渲染 | `node scripts/client-smoke.mjs` | 构建产物能在 DSH 的 React 运行时里加载、注册 slot、渲染出 13 个视图、CSS 类全覆盖；v4 响应式/无障碍、v5 创作工坊/预算/模态/竞态、v6 流程桥的源码契约；v7 只增加 class 覆盖（988 字面类 + 13 动态前缀），未新增审阅室源码契约；v8 1109 字面类 + 15 动态前缀；v9 1227 字面类 + 15 动态前缀，未新增 v9 源码契约（洞察逻辑走纯函数 / Host 测试）；v10 1413 字面类 + 16 动态前缀，未新增 v10 源码契约（配方 / 交付逻辑走纯函数、Host 测试与真实浏览器 E2E） |
| 构建 | `node scripts/build.mjs` | Host / Client 可构建，seed 与标准仓库 schema 有效 |
| 真实宿主端到端 | `node scripts/e2e.mjs` | 在运行中的 DSH Web GUI 里驱动插件：十三视图 × 六视口布局、键盘焦点、inert、命令面板、剪贴板失败降级、紧凑导航与 a11y（111 项） |
| 创作工坊浏览器验收 | `node scripts/e2e-authoring.mjs` | 在真实 DSH Web GUI 里走模板 → 非法校验 → 合法填写（含真实常驻预算模拟）→ 保存 → 重载持久化 → 双窗口乐观锁冲突 → 预览 → 390px → PR/删除真模态键盘语义 → 活跃 Toast 不遮挡 → 自清理（34 项） |
| 流程桥浏览器验收 | `node scripts/e2e-bridge.mjs` | 在同时装载真实 `deepseek-flow` 的 DSH Web GUI 里，把标准编译成流程 → 校验结构与预算 → 导出 JSON → 导入当前会话并激活 → 在 Flow Studio 确认画布 → 从真实 DSF 会话存储读回流程并用 `flow_evaluate` 同一求值器验证条件门 true/false → 再次导入更新 revision → 拦截 `dflow/allFlows` 模拟 DSF 不可用（导入禁用、导出仍可用、恢复）→ 线性模式 / 超限 / 空选择与 390px 步骤视图（64 项 / 9 组） |
| 审阅室浏览器验收 | `node scripts/e2e-review.mjs` | 在真实 DSH Web GUI 里读取 **2 个预先创建的真实 PR**：初始队列与计数 → 越界阻断 PR（README 改动、四道门禁阻断、合并禁用、关闭可用）→ 可合并 PR（4/4 通过、字段 / 正文行级 diff 与 hunk 行号）→ 合并确认模态（Portal、inert、初始焦点取消、Escape、焦点归还）→ 真实 squash 合并、清理分支、乐观归档与同步刷新 → 关闭确认模态（保留 / 确认、焦点归还）→ 真实关闭、清理分支 → 归档 / 1180 / 900 / 768 / 390 布局与 0 console error（50 项） |
| 体检与时光机浏览器验收 | `node scripts/e2e-doctor.mjs` | 在真实 DSH Web GUI 里：自动只读体检（5 组 22 项）→ 创建快照 / 刷新后仍在 → 导出 / 真实文件导入 → 恢复导入快照（before-restore）→ 同视图仅点体检 tab 自动重检并退步 → 恢复基线并真实重新同步 → 医生恢复全绿 → 清理 / 浅色 / 390 / 0 console error（56 项） |
| 团队洞察浏览器验收 | `node scripts/e2e-insights.mjs` | 在真实 DSH Web GUI 里：真正重置本机洞察（模态 / 焦点 / 本地不变量）→ 空态 → 在真实验收会话中触发 5 次真实 `onboard_*` 工具调用 → 逐项对账注入 / 读取 / 检索与覆盖状态 → 隐私检查 → 导出与剪贴板 → 覆盖抽屉 / 焦点 → 体检跳转 → 双主题 + 390 → 终态一致性（112 项 / 10 组：3 + 28 + 14 + 43 + 3 + 9 + 3 + 2 + 3 + 4；最终 R12 后 6 renders / 7776 chars / 平均 1296 / active 8 + read 1 + silent 2） |
| 团队洞察并发探针（R09/R10） | `node scripts/e2e-insights-race.mjs` | 要求本机台账已有播种数据：在真实浏览器里拦截下一次刷新并挂起其旧响应（11,795 B）→ 打开重置模态并确认（302 ms）→ 释放旧响应（挂起 863 ms，重置后 528 ms）→ 断言界面仍为重置后的空态（0% / 0-11 / 尚未用到），之后 1.4s 与磁盘台账仍为空（12 项 / 0 console error）。探针结束会留下空台账，须复跑 `e2e-insights` 恢复播种终态 |
| 场景配方 / 交付健康浏览器验收 | `node scripts/e2e-recipes-delivery.mjs` | 在真实 DSH Web GUI 里走 13 视图与未体检 `attention` 基线 → 编辑配方校验 / 实时预览 / 保存 / 重名 → **草稿修订后陈旧校验与保存错误清除** → 激活并核对顶栏、总览、注入实验室与洞察的有效计数 → 停用 / 预设 / 复制 / 删除确认模态 → 交付健康结论、四步引导、六项清单、原始 Markdown、复制与真实下载 → 390 / 浅色 → 局部写不变式与终态一致性；R12 后另断言预览 / 注入 / 报告仅含英文短 `prompt`、无中文规则正文（**182 项 / 11 组**） |

`node scripts/verify-standards.mjs` 另外验证内置 seed 与团队仓库是否符合 schema（不通过则拒绝写入）。`e2e-review.mjs` 是唯一会真实写 GitHub 的自动脚本（合并 / 关闭预先用 `gh pr create` 创建的两个一次性受管 PR），**不能对日常仓库运行**；需要 `ONBOARD_E2E_REVIEW_PRS` 指向含 `mergeable: { number, title, titlePart?, bodySnippet? }`、`blocked: { number, title, titlePart? }` 与 `baseline: { total, open: 2, merged, closed }` 的夹具，并显式设置 `ONBOARD_E2E_REVIEW_WRITE=1`，否则脚本拒绝执行（防误触发）。`e2e-insights.mjs` 会重置本机洞察台账、在真实验收会话里发送一条会调用 `onboard_*` 工具的测试消息，并在结束时保留播种后的观测数据与 reset / seed 活动；它只应用在独立验证 profile，且期望按**全局设置**计算：运行前须确保当前无激活配方（在场景配方页停用，或 `recipeActivate` 传 `{ id: null }`；脚本本身不改配方）。`e2e-insights-race.mjs` 同样只用于独立验证 profile：它以已播种台账为前置，结束时清空台账，因此归档顺序是先 `e2e-insights` 播种 → `e2e-insights-race` 做 R09 并发验证 → 再 `e2e-insights` 复跑恢复播种终态。

**v10 新增前置与影响面**：`e2e-recipes-delivery.mjs` 只应运行在独立验证 profile；它会创建、激活、复制并删除配方，**结束时保留最终激活配方**（实测终态 3 个配方、`发版检查 · 2` 激活），不提交 PR、不调用真实 GitHub 写接口、不改草稿 / 全局设置 / 快照历史；交付报告的下载文件写入本次 `ONBOARD_E2E_SHOTS` 目录。随后须从 UI 停用该配方（如 `.tmp/deactivate-recipe.mjs`），再跑洞察与主 E2E。`e2e-insights.mjs` 只重置洞察台账并播种，不碰配方。**体检报告只保存在 Host 内存**：进入**体检视图**会自动运行一次真实只读体检，通过后交付健康可按事实变 `ready`；交付健康视图本身不触发体检。`e2e-recipes-delivery` 先读实际体检基线决定断言（无报告时 `attention`，已有报告时按真实结论）；归档的 `attention` 基线取自新重启实例（未进体检、无报告），而不是伪造“未体检”。`e2e-insights` 的期望按当前有效设置计算：复跑前须先停用激活配方（或 `recipeActivate { id: null }`）。

### 真实宿主端到端怎么跑

`scripts/e2e.mjs` **只读**，不会改你的团队设置或规范，只做浏览、焦点移动和一次被强制拒绝的剪贴板写入。`scripts/e2e-authoring.mjs` 只创建 **一篇一次性本地草稿**（第二个浏览器页面用于制造真实保存冲突，不创建额外草稿），并在结束时经真实确认界面删除；它不提交 PR、不访问 GitHub、不碰已有草稿/标准/设置。`scripts/e2e-bridge.mjs` 只在当前测试会话里写入 / 激活 **一次性测试流程**（id 为确定性 `onboard-…`，再次运行会原地更新同一个流程，不产生重复流程；脚本不删除它），不写团队仓库、不改标准 / 草稿 / 设置；它要求验证 profile 同时装载真实 `deepseek-flow`。`scripts/e2e-doctor.mjs` 会在验证 profile 的 `history.json` 中临时创建 / 导入 / 恢复快照，结束时删除所有本次产生的条目（保留采纳的基线）；它只对 GitHub 做**只读**探测，不改团队仓库、草稿或设置（恢复默认不恢复历史设置）。`scripts/e2e-review.mjs` 会在显式授权后**真实合并一个、关闭一个**预先创建的一次性受管 PR 并清理其分支——它需要专用夹具与 `ONBOARD_E2E_REVIEW_WRITE=1`，默认拒绝运行，不用于日常回归。`scripts/e2e-insights-race.mjs` 只对验证 profile 的本机洞察台账做并发重置探针（需要已有播种数据；会清空台账，归档时后接一次 `e2e-insights` 重新播种）。它们都请使用独立验证 profile，不要拿日常 profile 当试验场。真实 PR 流程（创建 / 提交 / 合并 / 关闭）的证据单独留痕。

```powershell
# 1. 构建并存档证据目录
node scripts/build.mjs

# 2. 起一个带 Web GUI 的独立 profile（端口不要和日常 DSH 冲突）
& "D:\dsh\DeepSeek Harness.exe" --expose-internals `
  "D:\dsh\resources\app.asar\dsh\node_modules\@deepseek-ai\dsh-desktop-host\lib\cli.js" `
  --profile onboard-verify --no-open --port 56873

# 3. 复制终端打印的 URL（带 token），然后：
$env:ONBOARD_E2E_URL = "http://127.0.0.1:56873/?token=..."
$env:ONBOARD_E2E_SHOTS = ".tmp/e2e-shots"
$env:ONBOARD_E2E_SESSION = "同频 Onboard Sync 插件验收测试"  # 可选；脚本默认用此标题，并通过会话搜索打开
$env:PLAYWRIGHT_PATH = "D:/agent working/dsh-deepseek-flow/node_modules/playwright"  # 或 npm i -D playwright
node scripts/e2e.mjs
node scripts/e2e-authoring.mjs
node scripts/e2e-bridge.mjs
node scripts/e2e-doctor.mjs
node scripts/e2e-recipes-delivery.mjs   # 仅验证 profile：会写本机配方/下载报告（不改全局设置/标准）
# 运行洞察回归前先在「场景配方」页停用配方（或 recipeActivate { id: null }）
node scripts/e2e-insights.mjs   # 仅独立验证 profile：会重置并播种本机洞察，见下
node scripts/e2e-insights-race.mjs  # R09 并发探针：需要已有播种台账；结束会清空台账
node scripts/e2e-insights.mjs   # R09 之后复跑，恢复播种终态
# 仅在一次性审阅夹具仓库上、且明确要真实合并/关闭时：
# $env:ONBOARD_E2E_REVIEW_WRITE = "1"
# $env:ONBOARD_E2E_REVIEW_PRS = ".tmp/v7-prs.json"
# node scripts/e2e-review.mjs "http://127.0.0.1:56873/?token=..."
```

脚本会依次覆盖：

1. **13 个视图 × 6 个视口**（1440×900、1180×860、1080×860、900×800、768×900、390×844）：
   - 页面与主滚动区无横向溢出；
   - 顶栏按钮 / 星标 / 状态徽标无裁切；
   - 任何可见元素不越过根容器右边界（装饰性轨道、遮罩和 Toast 除外）；
   - 切换视图后主滚动区回到顶部；
   - 1440 / 1080 / 768 / 390 四种宽度留截图。
2. **规范详情抽屉**：焦点进入关闭按钮、背景 `inert`、22 次 Tab 不逃逸、Esc 关闭并把焦点还给触发按钮。
3. **命令面板叠在抽屉之上**：焦点进入搜索框、只有最上层处理按键、Esc 只关面板、抽屉与背景 inert 保持正确、焦点归还面板打开前的元素。
4. **剪贴板失败降级**：拒绝 `clipboard.writeText` 后出现「复制失败」Toast，按钮不伪装成「已复制」。
5. **键盘与可访问性细节**：命令面板中文搜索、选项/滚动列表不进入 Tab 顺序、Tab / Shift+Tab 连续 6 次始终停在搜索框；活动类型标签左右方向键、`aria-selected` / `aria-labelledby` 对应关系。
6. **紧凑导航（390px）**：菜单按钮 `aria-expanded`、打开后焦点进入「关闭导航」、Tab 循环困在抽屉内、背景 inert、Esc 恢复、点击导航项自动关闭并清除 inert。
7. 全流程 **0 条 console error**。

`e2e-authoring.mjs` 的 34 项检查：

1. 创作工坊展示草稿箱与创作台入口；四个模板起点（空白 / SOP / 避坑 / 快速上手）齐全；套用「避坑清单」后标题与清单预填并立即生成草稿；
2. 非法 id 被校验器拦截，显示「还需要修正」摘要，输入框标记 `is-invalid` / `aria-invalid`；「提交 PR」按钮仍可点，由 Host 先保存并重校验（服务端再拦截，不依赖客户端按钮禁用）；
3. 补齐必填字段后校验通过、错误摘要消失；发布体检展示**真实常驻预算模拟**：`注入前 N 字符 → 加入后 N / 1600 字符`、已纳入条数与「可纳入常驻注入」结论；
4. 点「保存」出现「草稿已保存」Toast（v5 为显式保存，没有自动保存）；刷新 DSH 页面后草稿标题、规则与正文仍在，草稿箱只保留本次测试草稿，证明 `state.json` 持久化与重载恢复；
5. **双窗口乐观锁**：第二个浏览器页面打开同一草稿，在主窗口保存后，从第二窗口用过期 `baseUpdatedAt` 保存 → 被 `draft-conflict` 拒绝并显示「已在其他窗口被更新」冲突横幅；点「载入最新版本」采用主窗口内容并清除冲突；第二窗口 0 console error；
6. 切换到预览模式后渲染标题、规则与完整标准；390px 容器下创作台仍可编辑、主区无横向溢出；
7. **PR 对话框真模态**：Portal 到 `.ob-root`、`role=dialog` + `aria-modal` + `aria-labelledby`/`aria-describedby`、背景 `.ob-shell` 为 `inert`、初始焦点在标题输入框；Tab ×14 + Shift+Tab ×6 不逃逸；Esc 关闭、解除 inert 并把焦点还给「提交 PR」按钮；390px 下完整落在视口内无横向溢出；「再检查一下」关闭且不发起 PR；**保存后立即提交**时仍有存活的「草稿已保存」Toast，但模态打开期间 `.ob-toasts` 为 `hidden` 且 `display:none`、可见 Toast 数为 0，两个 CTA 中心的 `elementFromPoint` 命中对话框按钮且不与 Toast 重叠；390px 截图在 320ms 入场动画 settle 后采集，为静止帧（`.tmp/v5-final-fix3/authoring/`）；
8. **删除确认真模态**：Portal、`role=alertdialog` + `aria-modal` + 标签关联、背景 inert、初始焦点在弹窗内；Tab ×8 循环不逃逸；Esc 关闭、解除 inert、焦点回到「删除当前草稿」；确认删除后草稿从草稿架消失，测试数据自清理；
9. 全程 0 console error / pageerror；不提交 PR、不修改任何已有数据。

`e2e-bridge.mjs` 的 64 项检查（按脚本实际输出分 9 组）：

1. **默认闭环编译（12 项）**：默认选中 3 条常驻/核心标准、计数显示 3/6；loop 拓扑为 **6 节点 / 6 条边 / 6 个步骤说明**；流程 id 稳定为 `onboard-…`、名称由标准推导；事实栏、当前会话 DSF 可用；步骤提示词包含短规则与检查点、整包 ≤4200 字符、不泄露原始正文或本机路径；WORKFLOW.md 含文档标题/正文并说明 `flow_evaluate` 与 `onboard_get` 的分工；
2. **线性模式与反馈轮次（14 项）**：linear 为 3 节点 / 2 边 / 3 步骤；模式与轮次变化产生不同流程 id，直通模式显示「直通无环」且不被误判为已导入；切回 loop 或原轮次复用同一 id；轮次 1–5 边界、步进、事实栏与 SVG 无障碍描述同步；
3. **选择上限与空状态（7 项）**：最多选 6 条、到上限后其余禁用、强制点击也不能越界；清空后展示占位与引导、隐藏导入/导出操作；「使用推荐选择」恢复 3 条常驻与原流程；
4. **便携 JSON 导出（8 项）**：下载文件名 `<flow-id>.json`，id/name 与界面一致，含 6 节点 / 6 边、真实 `ifElse` 门、`feedback.maxIterations`、可移植 WORKFLOW.md；JSON 不含本机路径 / token，且不含 `docRoot` / `revision`；
5. **真实 DSF 导入（6 项）**：点击「导入并激活」后真实 `dflow/put` + `dflow/activate` 成功并显示回执；状态刷新为「已在当前会话激活」；随后主按钮变为「更新并重新激活流程」；连续第二次导入同一配置仍成功（乐观 revision 更新）；
6. **真实求值器验证条件门（5 项）**：从真实 DSF 会话存储读回已激活流程，断言 `activeFlowId` 指向该流程、存储内为 6 节点 / 6 边；调用 `flow_evaluate` 的同一求值器 `evaluateFlowLogic`：`{ verify: true } → activeTargets ["output"]`、`{ verify: false } → ["fix"]`；快照见 `.tmp/v6-final-fix/bridge/dsf-evaluate.json`。**脚本没有经模型工具通道直接调用 `flow_evaluate` 工具本身**；
7. **Flow Studio 真实呈现（2 项）**：切到 DeepSeek Flow 标签页，顶部/画布出现编译出的 `DSF-同频门禁` 流程，画布或文档含「独立复核」/「修正未通过项」步骤；
8. **DSF 不可用守卫（7 项）**：用 Playwright 拦截 `/api/dflow/allFlows` 返回 RPC 失败，刷新探测后状态显示「DeepSeek Flow 不可用」、导入按钮 `disabled`、提示写明「导入已禁用」、说明仍可复制 / 导出 JSON 且这两个按钮仍可用；取消拦截并刷新后状态恢复、导入按钮重新可用；截图 `bridge-1440-dsf-unavailable.png`；
9. **窄屏与错误（3 项）**：390px 流程桥无横向溢出，隐藏 SVG 并呈现 6 步纵向步骤，全程 0 console error / pageerror。

> 覆盖边界：预算超限、未知标准、轮次边界、大小写重复 id、表格转义与同优先级选择顺序稳定性由 `test/flow-bridge.test.mjs`（15 项）覆盖；**DSF 不可用**由 E2E 第 8 组拦截 `dflow/allFlows` 模拟（不卸载真实 DSF 插件）；**无 `sessionId`** 与 **`put` 成功但 `activate` 失败**两条分支由 `bridge.jsx` 状态机与 `client-smoke.mjs` 源码契约守护，`e2e-bridge.mjs` 未模拟。再次导入 revision 递增、导出便携 JSON 与 390px 无溢出由 E2E 断言。脚本本身不修改团队仓库、标准、草稿或设置。脚本同样不直接测量 DSF 画布节点重叠度——节点位置由单测断言，真实画布可读性由人工视觉走查与截图留痕。模式切换的键盘行为（roving tabindex、方向键切换）与 ≤560 预览头空白由 `.tmp/v6-final-fix/probe-fixes.mjs` 定向探针验证（5 项 PASS、0 console error）。

`e2e-review.mjs` 的 **50 项检查（真实 GitHub PR，显式 opt-in）**：

1. **开放队列与计数**：默认「开放」筛选只显示 2 个开放 PR，头部显示仓库与「N 个 PR · 2 开放」，首个开放 PR 详情自动加载（无需点击）；筛选标签计数与夹具基线一致；「全部」显示历史归档；
2. **阻塞 PR（README 越界）**：详情首屏自动加载；四道门禁中范围门禁失败；blocker 点名 `README.md` 不在受管范围；禁止宣称全部受管；合并按钮 `disabled`、关闭按钮可用；不伪装通过；
3. **可合并 PR（已登记标准修改）**：显示「门禁通过，可以合并」、`4/4 通过`、指标为「更新 1」；正文 LCS 行级 diff（含 hunk 行号与新增段落）渲染；合并 / 关闭按钮可用；健康页面无错误 Toast；
4. **合并确认模态**：`role=alertdialog` + `aria-modal` + 标签 / 描述、Portal 到 `.ob-root` 且 `.ob-shell` 为 `inert`、初始焦点落在安全取消（「再检查一下」）；复述 PR 编号、`4/4 项通过` 与 squash 语义；Escape 取消、焦点归还合并触发按钮；
5. **真实 UI 合并**：点击合并 → 模态确认 → `onsync/reviewMerge`（`request: { number, headSha }`）→ 真实 GitHub squash 合并成功 → 乐观归档 + 服务端刷新 → 列表 / 详情进入 merged 终态、筛选切到「已合并」、计数更新、Toast 显示「已合并并同步」与「受管分支已清理」；随后用 `gh pr view` 等外部命令核对 PR 为 merged、远程受管分支已删除、`main` 已前进；
6. **关闭确认与真实关闭**：另一个 PR 走关闭确认模态（`alertdialog`、安全取消「保留 PR」、取消后焦点归还）→ `onsync/reviewClose` → 真实 GitHub 关闭 → 归档终态、分支清理、计数更新为 `open=0`、Toast 显示「PR 已关闭，未合并」与「受管分支已清理」；
7. **归档与响应式**：全部 PR 归档页列出所有 PR，在 1440 / 1180 / 900 / 768 / 390 无横向溢出；390 下详情列堆叠在队列下方且宽度 ≥320px；保存 390 归档与详情截图；全流程 0 console error / pageerror。

> 审阅室 E2E 在 `onboard-verify` profile 和真实私有仓库上运行，使用**专用一次性夹具**（`.tmp/v7-prs.json`；最终轮为 PR #7 / #8），会真实合并与关闭；因此脚本要求 `ONBOARD_E2E_REVIEW_WRITE=1` 才会运行，默认拒绝。最终轮证据：`.tmp/v7-e2e-run4.log` 与 `.tmp/v7-e2e-fix2/`（50/50）。最终轮之前同一脚本逻辑在旧构建上还真实操作过 PR #3–#6。首轮运行暴露了 RPC `{ request }` 参数形态与合并后旧状态闪现两个真实缺陷；复审又暴露了空 `headSha` 可绕过、刷新失败文案过度承诺、`mergeable: undefined` 误报可合并（见 v7 iteration §4.1 与复审记录）。Host 门禁 / 系统边界由 `test/review.test.mjs`、`test/github-review.test.mjs`、`test/review-host.test.mjs`（33 项）覆盖。

> **未由该 E2E 覆盖、由单测 / 探针 / 代码审阅覆盖的审阅室行为**：审阅室不提供 PR 搜索；合并成功但刷新失败、分支清理失败、`mergeable` 未知的 UI 分支未被自动化 E2E 走过（真实运行只走过成功路径）——Host 返回值、`reviewOutcome` 重建、门禁与 `headSha` 校验由 `test/review-host.test.mjs` 覆盖，UI 失败态由 `v7-reviewer` 的浏览器层 RPC 拦截探针（probe9，合成数据、零真实写入）与代码审阅核对，smoke 未新增 v7 源码契约；并发合并：Host 串行写队列（代码审阅）+ `headSha` 前置条件（单测），未做浏览器双页 E2E；GitHub 限流 / 5xx 的队列重试细节由既有同步 / GitHub 客户端测试覆盖；390 宽度下的审阅室模态未在最终脚本中单独量测（模态在 1440 下验证，移动端布局与归档在 390 下验证）。

`e2e-doctor.mjs` 的 **56 项检查（按脚本实际输出分 8 组）**：

1. **打开体检 / 键切换 / 只读探测 / 导出**：进入「体检与时光机」，ArrowRight / ArrowLeft 在「体检」「时光机」标签间切换并保持 tab 语义；先做一次真实同步清掉上一轮 `restoredFrom` 标记，再显式重新体检 → hero「一切正常」、无错误态、**5 个检查组 / 22 项检查全通过**、与上次一致的 diff bar；复制 Markdown 经剪贴板读回含「体检报告」标题；导出 JSON 实写并解析 `{ report, diff, previousAt }`，`summary.fail=0` / `warn=0`、含 `reportMarkdown`、不含凭据；保存 `doctor-top`、报告分组与底部截图；
2. **基线 / 创建快照模态**：时间线初始只有基线；创建对话框是 `role=alertdialog`，打开时初始焦点在标签输入框、连续 Tab 不逃逸，Escape 关闭；真实填标签创建后 toast 含标签、卡片以 `data-snapshot-id` 定位、计数 +1；校验删除 / 恢复 / 导入等后续动作；
3. **刷新持久化**：真实 `page.reload` 后重新进入插件，创建的快照仍在、id 不变、总数保持；
4. **导出 / 跨仓拦截 / 真实导入**：下载快照 JSON 并核对 `format: onboard-sync-snapshot`、`formatVersion: 1`、含标准、无 token；用真实文件输入导入一份**改过仓库**的 JSON → 明确「导入失败（仓库不一致）」且不新增；再导入一份修改了 `verify-before-delivery` 规则的合法 JSON →「快照已导入」并标记「导入」；
5. **对比 / 恢复**：导入快照自动作为对比基准，与当前对比显示「更新规范 1」、含新规则正文、不是「完全一致」；选基线为基准后显示「完全一致」；打开恢复确认模态 → 初始焦点在「先不恢复」取消按钮 → 确认恢复 → toast 说明「下一次同步会重新校验」、当前工作副本变为导入内容、新增一条 `before-restore` 存档；
6. **体检发现退步（同视图自动重检）**：恢复后**不离开当前视图**，只点「体检」tab → 旧报告立即失效（hero 先显示「尚未体检 / 体检中…」，不闪现「一切正常」或与上次一致的 diff）→ 不人工点重新体检、不导航，自动重跑只读探测并出结果；hero 不再全绿、diff bar 含「回退」、至少一项检查不再 pass（20 pass / 2 warn）；仍显示「当前副本来自快照」；
7. **恢复基线 + 远端重校验 + 恢复全绿**：恢复基线 → 当前副本为基线；手动同步 → 真实重新校验/更新；再进体检 → 全绿、diff bar 显示「改善」；
8. **清理 / 浅色 / 390**：逐条经真实确认删除本次创建 / 导入 / 存档快照，最终只剩采纳的本机基线；浅色 1440 重拍体检与时光机；390×844 下体检与时光机（含对比区）无横向溢出、无装饰元素误报、保留 3 张移动端截图；全程 0 console error / pageerror。

> **未由该 E2E 覆盖、由单测 / Host 测试覆盖的体检与时光机行为**：坏 JSON / 错 schema / 超 3 MiB（按 UTF-8 字节计，含中文多字节文件）/ 重复 id / 受保护快照满仓清理等边界由 `test/time-machine.test.mjs`（16 项）与 `test/history-host.test.mjs`（6 项）覆盖；体检不写任何 GitHub / 文件、probe 失败降级由 `test/doctor.test.mjs`（14 项）与 `test/github-probe.test.mjs`（6 项）覆盖；E2E 中的跨仓拦截是真实 UI 路径，其余非法导入不逐一走浏览器；恢复时「同时恢复设置」的可选分支与恢复前等待在飞同步结束由 `applyHistoryRestore` 实现并纳入代码审阅，**未单独写自动化测试**（E2E 使用默认不恢复设置）；真实卸载 / 重装后历史保留未作为 E2E 项（重启后读回由第 3 组真实刷新 + Host 重启测试覆盖）。`e2e-doctor.mjs` 会临时改动验证 profile 的 `history.json` 与工作副本，结束时清理并恢复基线；它只读探测私有仓库，不改标准仓库、草稿或设置。

`e2e-insights.mjs` 的 **112 项检查（按脚本实际输出分 10 组：3 + 28 + 14 + 43 + 3 + 9 + 3 + 2 + 3 + 4）**；R09/R10 另由 `e2e-insights-race.mjs` 的 12 项并发探针覆盖：

1. **打开与隐私前置**：导航暴露包括「团队洞察」在内的 13 个视图并在真实 DSH shell 打开；观测前隐私承诺已可见；
2. **重置模态与本地不变量**：`role=alertdialog` + `aria-modal`、初始焦点在安全取消、Tab 陷阱、Escape / 取消不重置且焦点归还；确认真实重置后出现「仅清空本机观测计数」Toast、`state.json` 新增活动标记且**不触发 GitHub 同步往返**；`insights.json` 计数清零、`history.json` 字节不变、设置 / 同步缓存 / 草稿不变；空态 11 条全部「尚未用到」、0% 环、无最近观测；
3. **真实验收会话播种**：向固定验收会话发送一条测试消息，触发真实系统提示词组装与 5 次 `onboard_*` 真实工具调用（1 次 list、2 次 get、2 次 search）→ 实测（R12 后最终轮）`promptRenders=6`、`promptChars=7776`、`avgPromptChars=1296`、`toolCalls=5`、`searchMisses=0`、`omitted=0`、`truncatedRenders=0`；覆盖 **active 8 / read 1 / silent 2**（`verify-before-delivery` 主状态 active 同时累计读取；`ui-craft-bar`、`versioned-iterations` 在预算外且未触达）；所有观测继承真实会话工作区 `D:/agent working`；不修改设置 / 草稿 / 同步内容，`history.json` 字节不变；
4. **重载后逐项对账（43 项）**：手动刷新只重取 insights；四张统计卡、6 态图例、覆盖摘要与逐行状态 / 计数、趋势图 14 个日桶与逐日无障碍、质量信号、建议、工作区热度（播种的 1 个工作区不截断；24 工作区全量由独立大型夹具另测）、最近时间线全部（11 条全部渲染）与 `analyzeInsights` 一致（含 R01 / R02 / R04 / R05 / R07 / R08 整改）；`仅读取` 行显示 on-demand 层，不再出现旧的误导标签；无「未归属工作区」；隐私页脚可见；
5. **隐私**：`insights.json`、页面与导出均无 prompt / 模型回复 / 检索词 / token；ledger 不含 `query`、`prompt`、`transcript` 字段；
6. **导出与剪贴板**：下载事件与文件名 `onboard-insights-<owner>-<repo>-<UTC日期>.md`；报告含 Team Insights 标题、真实覆盖摘要、仅读取标准 id 与真实工作区路径；不含 prompt / query / token；复制成功 Toast；剪贴板与下载报告一致（忽略生成时间戳）；
7. **标准抽屉**：点「仅读取」行打开该规范详情抽屉；Escape 关闭并把焦点还给该行触发按钮；
8. **通往体检**：建议链接跳到体检与时光机；返回后洞察仍显示真实台账；
9. **截图 / 移动端**：390px 无横向溢出；保存暗色 1440 × 5、浅色 1440 × 1、暗色 390 × 3（另有重置模态与空态共 11 张）；
10. **终态不变量**：整轮操作后设置 / 草稿 / 同步内容不变、`history.json` 字节不变；浏览器导航 / 刷新 / 截图不改变观测总数；0 console error / pageerror；终态 `recent 11`。

> **未由该 E2E 覆盖、由单测 / Host 测试、并发探针、独立大型夹具或代码审阅覆盖的团队洞察行为**：`test/insights.test.mjs`（18 项）覆盖空 / 损坏 / 旧 schema 台账清洗、各上限（40 事件 / 24 工作区 / 14 天 / 12 标准-工作区）、六态优先级与合并计数（已停用 > 已注入 > 仅读取 > 预算外 > 仅检索 > 尚未用到）、预算省略与截断、重复 get 只取首个 id、search 多 / 空 id、检索未命中、`ruleTokens` 与质量信号分类、十四天 UTC 补零、工作区标签归一化、Markdown 安全转义（HTML / 危险链接 / 代码跨度 / 表格）与导出；`test/insights-host.test.mjs`（8 项）覆盖真实 Host 接线、**仅真实 system prompt 组装才计数**（预览 / 模拟不计数）、文件原子写 / 损坏备份 / 重启读回、reset 落盘且不清标准 / 历史、reset 两阶段写失败回滚（内存 / 磁盘 / 活动一致）、**R10 并发 reset 与防抖 flush 的串行化（成功不复活旧账本、失败保留并发观测并对账）**、`insightsExport` 无 token。`e2e-insights-race.mjs`（12 项）在真实浏览器里覆盖 R09/R10 的静默重载 / 重置竞态（旧响应晚到不得覆盖空态）。**独立大型夹具**（归档于 `docs/iterations/evidence/v9/large/` 的 `large-setup.mjs` / `large-check.mjs` 与 `e2e-insights-large.log`，**15/15**）覆盖 40 条 recent 全量 DOM、24 个工作区、历史注入但当前停用的累计口径、disabled 态与 390 布局；它们不计入 `e2e-insights.mjs` 的 112 项，且需停验证服务、备份 profile 后运行。E2E 的播种依赖真实模型恰好调用指定工具（一次运行实测 5 次）；未在浏览器中穷举所有上限 / 损坏文件 / 多工作区，也未真实测试浏览器关闭后的自动刷新 tick（自动刷新 loop 由源码审阅与 Host 常数 300s 说明）；**没有做像素级截图回归**，视觉结论以 `v9-reviewer` 的独立走查为准。脚本不修改团队仓库或标准仓库；但会在验证 profile 留下播种后的本机观测台账（`recent` 11 条、含 `D:/agent working` 路径）与 reset / seed 活动，下一次运行先重置。

> 端到端脚本在本机通过 `PLAYWRIGHT_PATH` 复用另一个检出的 Playwright；仓库本身不把浏览器二进制塞进依赖。

---

## 2. 独立复审

每个大版本合入 `main` / 打 tag 之前，至少有一位不参与实现的 reviewer 只读审查，产出写入 `docs/iterations/reviews/vX.Y.Z.md`。

reviewer 的权限与边界：

- 可以读源码、真实数据、构建产物，可以启动只读探针与浏览器量测；
- 不修改实现代码、不提交、不推送；
- 只在 `.tmp/` 下写临时证据；
- 发现按 P0 / P1 / P2 分级，P0/P1 必须关闭并回填处置（修了什么、加没加测试、对应位置）。

各版本复审记录与关闭情况见：

- [v3.0.0 复审](iterations/reviews/v3.0.0.md)
- [v4.0.0 复审](iterations/reviews/v4.0.0.md)（首轮 PASS WITH FIXES；修复后复核发现命令面板焦点陷阱新 P1，二次修复后复验 PASS）
- [v5.0.0 复审](iterations/reviews/v5.0.0.md)（创作工坊与 v5 回归；结论与逐项处置见复审记录）
- [v6.0.0 复审](iterations/reviews/v6.0.0.md)（流程桥与 v6 回归；结论与逐项处置见复审记录）
- [v7.0.0 复审](iterations/reviews/v7.0.0.md)（审阅室与 v7 回归；结论与逐项处置见复审记录）
- [v8.0.0 复审](iterations/reviews/v8.0.0.md)（体检与时光机 + v8 回归；结论与逐项处置见复审记录）
- [v9.0.0 复审](iterations/reviews/v9.0.0.md)（团队洞察 + v9 回归；结论与逐项处置见复审记录）
- [v10.0.0 复审](iterations/reviews/v10.0.0.md)（场景配方与交付健康 + 易用性整改 + v10 回归；结论、发现与处置以该报告为准）

---

## 3. 当前验收记录

| 版本 | 核心测试 | 客户端烟雾 | 真实宿主 E2E | 独立复审 |
| --- | --- | --- | --- | --- |
| v1.0.0 | 21 通过 | 通过 | 无（v4 起加入真实宿主 E2E） | 有（宿主 / Prompt / QA 多路评审，见 v1–v3 记录） |
| v2.0.0 | 30 通过 | 通过 | 无 | 有（Prompt / Host / UI 评审；Host 可靠性项转 v3 关闭） |
| v3.0.0 | 52 通过 | 通过 | 无 | 有（宿主初评 + v3-reviewer 复审，1 P1 + 2 P2 已修） |
| v4.0.0 | 52 通过 | 通过（524 类） | 69 项检查通过 | 有（v4-reviewer 两轮实测，见 v4 复审记录） |
| v5.0.0 | 81 通过 | 通过（731 字面类 + 12 动态前缀） | 75 项七视图 + 34 项创作工坊 | 有（v5-reviewer 独立复审：首轮 0 P0 / 2 P1 / 5 P2 / 3 P3，复审又发现预算排序 P1 与文档漂移并修复；终审 **PASS — 0 P0 / 0 P1 / 0 P2 / 2 P3**（P3-4 证据帧与文档同步已于打 tag 前修复并复核关闭）；详见 v5 复审记录） |
| v6.0.0 | 96 通过 | 通过（842 字面类 + 12 动态前缀 + v6 源码契约） | 81 项八视图 + 34 项创作工坊 + 64 项流程桥（含真实 DSF 导入 / 激活 / 会话存储读回 + 同一求值器验证条件门 + 拦截 RPC 模拟 DSF 不可用）+ 5 项定向修复探针 | 有（v6-reviewer 独立复审：首轮 0 P0 / 0 P1、1 P2 视觉 + 1 组文档不实 + 4 P3，全部关闭；终审 **PASS — 0 P0 / 0 P1 / 0 P2 / 0 P3**（复验中另发现 4 处 P3 文档口径，已于打 tag 前修正并复核）；详见 [v6 复审记录](iterations/reviews/v6.0.0.md)） |
| v7.0.0 | 129 通过 | 通过（988 字面类 + 13 动态前缀；未新增 v7 审阅源码契约） | 81 项九视图 + 34 项创作工坊 + 64 项流程桥 + 50 项审阅室（真实 GitHub 合并 PR #7 / 关闭 PR #8；此前还验证过 PR #3–#6） | 有（v7-reviewer 独立复审：首轮 **PASS WITH FIXES** — 0 P0 / 1 P1 / 4 P2 / 4 P3；最终复核运行态 0 P0 / 0 P1，P1-1 与 P2-1…P2-4 已关闭（P2-4 为文档口径修正）；最终结论见 [v7 复审记录](iterations/reviews/v7.0.0.md)） |
| v8.0.0 | 171 通过 | 通过（1109 字面类 + 15 动态前缀；未新增 v8 源码契约） | 93 项十视图 + 34 项创作工坊 + 64 项流程桥 + 56 项体检与时光机（真实只读探测 + 真实快照创建 / 刷新持久化 / 导出 / 导入 / 恢复 / 同视图恢复后自动重检退步 / 恢复基线并重校验 / 清理）；v7 的 50 项审阅室证据沿用其冻结轮（v8 未重跑真实写路径） | 有（v8-reviewer 独立复审：首轮 PASS WITH FIXES — 0 P0 / 1 P1 / 2 P2 / 4 P3；复审追加 1 项 P2 残留（自动复检失败时错误态卡死）；全部整改后最终复核 **PASS — 0 P0 / 0 P1 / 0 P2 / 0 P3 未关闭** — 正常探针 27/27、HTTP 500 故障注入 16/16，最终构建 / 证据 / 截图哈希独立核对通过；详见 [v8 复审记录](iterations/reviews/v8.0.0.md)） |
| v9.0.0 | 197 通过 | 通过（1227 字面类 + 15 动态前缀；未新增 v9 源码契约；含最终整改后重建的 Host bundle） | 99 项十一视图 + 34 项创作工坊 + 64 项流程桥 + 56 项体检与时光机 + 112 项团队洞察（10 组：真实重置 / 空态 / 5 次工具调用播种 / 逐项对账 / 隐私 / 导出与剪贴板 / 抽屉 / 体检跳转 / 390 可读性与触控 / 终态；6 renders / 6252 chars / active 8 + read 1 + silent 2）+ 12 项 R09/R10 并发探针（挂起真实旧响应 863 ms 后释放仍为空态）+ 15 项独立大型夹具（40 recent / 24 工作区 / 390 单列；不计入 112） + 8 项 Host 并发与原子性测试；v7 的 50 项审阅室证据沿用其冻结轮（v9 未重跑真实写路径） | 有（v9-reviewer 独立复审：首轮 PASS WITH FIXES — 0 P0 / 1 P1 / 5 P2 / 3 P3；终审新增 R10 P2 / R11 P2 / R12 P3；全部整改后最终复核 **PASS — 0 P0 / 0 P1 / 0 P2 / 0 P3 未关闭**；独立重跑 197/197、112/112、12/12、smoke 与并发/重置/恶意载荷探针；详见 [v9 复审记录](iterations/reviews/v9.0.0.md)） |
| v10.0.0 | **232 通过**（v9 基线 197 已含 `prompt.test` 9；v10 旧文件 `prompt.test` 新增 1（共 10）+ 新文件 配方 12 / 配方 Host 7 / 交付 15 = 232；新增共 35 项，其中 R16 新增 3 项） | 通过（1413 字面类 + 16 动态前缀；未新增 v10 源码契约） | **111 项**十三视图 E2E + **182 项**场景配方 / 交付健康（11 组，含 R12 英文短提示词断言）+ **112 项**团队洞察回归（停用配方后，6 renders / 7776 chars / 平均 1296 / active 8 + read 1 + silent 2）+ 四组布局探针（配方 / 交付 × 1440 / 390，可见 `<11px` 为 0、无横向溢出）；**未重跑**创作工坊 / 流程桥 / 体检 / 审阅室真实写路径 / `e2e-insights-race`（R12 改了流程桥 / 创作工坊提示词，相关回归以 232 单测、smoke 与受影响断言为限；不把旧构建的浏览器通过冒充本轮） | **五轮复审最终结论 PASS — 未关闭 P0 / P1 / P2 / P3 = 0 / 0 / 0 / 0，17/17 项 finding 全部关闭**（R01–R11、R13–R18；R12 为用户新增需求不计 finding）。首轮 `v10-reviewer` PASS WITH FIXES（11 项）→ 全部整改；R16（P2 缺 `prompt` 仍计有效注入）修复后由复审者独立复核关闭；R13/R17/R18 文档口径经第四、五轮复核关闭；终稿 601 行 / 141,429 B / sha256 `6a6b81c00f8414c3a4d5490e871ccbeb2377ee70b9fab0206608121fabcb3cfe`，最终结论、残余风险与未验证边界以 [v10 复审记录](iterations/reviews/v10.0.0.md) 为准 |

v5 的实测环境：Windows / DSH `0.3.0-rc.2` / 独立 `onboard-verify` profile / 真实私有仓库 `kanghelyu/dsh-onboard-sync-standards`（11 条标准；经创作工坊真实提交并合并 2 个 PR）。最终冻结构建 `lib/client.rev = d7ad2cc9ebf4`（`lib/client.js` 683,015 字节；`lib/index.js` 157,328 字节，sha256 `c6c00a80a6a5eaee28b77ddd3a2627d8d09d4c7c5068a372bae3f2eb523f871a`），验证实例 PID 45144；最终创作工坊 E2E 证据见 `.tmp/v5-final-fix3/authoring-e2e.log`（34/34，含动画静止后 390px PR 对话框帧）。截图存于 [`docs/screenshots/v5/`](screenshots/)（46 张）；v4 截图保留在 `docs/screenshots/v4/`。

v6 的实测环境：同上验证 profile，另装载真实 `deepseek-flow 0.11.0`；冻结构建 `lib/client.rev = 425f9ff67233`（`lib/client.js` 788,994 字节，sha256 `fcf2f595bf0536f83793070358ea7f4a72f28dd93c4c1d8ca3cd92deeb727aa7`；`lib/index.js` 188,070 字节，sha256 `eae878f8b5c8dc8002d3c5c2e56967dd248034462dca00dc7f2f2a82f4c8a60b`），验证实例 PID 4740；单测 96/96，`e2e.mjs` 81/81，`e2e-authoring.mjs` 34/34，`e2e-bridge.mjs` 64/64（9 组），定向修复探针 5/5，`client-smoke` 842 字面类 + 12 动态前缀。证据日志：`.tmp/v6-final-fix-main.log`、`.tmp/v6-final-fix-authoring.log`、`.tmp/v6-final-fix-bridge.log`；求值快照 `.tmp/v6-final-fix/bridge/dsf-evaluate.json`；导出快照 `.tmp/v6-final-fix/bridge/bridge-export.json`；截图存于 [`docs/screenshots/v6/`](screenshots/v6/)（47 张）。

v7 的实测环境：同上验证 profile（`dsh-onboard-sync@7.0.0` + `deepseek-flow@0.11.0`），真实私有仓库 `kanghelyu/dsh-onboard-sync-standards`；冻结构建 `lib/client.rev = 7f2a0e71c7fe`（`lib/client.js` 924,600 字节，sha256 `35830520aa733c2d0e41abf9e6c95c2f5db5aa8182d8b4c7f26479d7ba89c147`；`lib/index.js` 239,039 字节，sha256 `4d4591fff0e5fca7473ba0eb842d2d07a21dedf51c94c39a466df8e2d3ce26a1`），验证实例 PID 42796；单测 129/129，`e2e.mjs` 81/81，`e2e-authoring.mjs` 34/34，`e2e-bridge.mjs` 64/64，`e2e-review.mjs` 50/50（最终构建真实合并 PR #7、关闭 PR #8；此前还验证过 PR #3–#6）。四套 E2E 均在同一冻结构建上重跑；证据日志：`.tmp/v7-e2e-final/{e2e,e2e-authoring,e2e-bridge}.log`、`.tmp/v7-e2e-run4.log`（关键摘要与哈希另归档于 [`docs/iterations/evidence/v7/`](iterations/evidence/v7/)）；审阅室截图存于 [`docs/screenshots/v7/`](screenshots/v7/)（14 张，最终构建重拍）。

v8 的实测环境：同上验证 profile（`dsh-onboard-sync@8.0.0` + `deepseek-flow@0.11.0`），真实私有仓库 `kanghelyu/dsh-onboard-sync-standards`（HEAD `bb852c20ad3eea5465ac1db7680272f5a6f4f95e`，v8 未写入）；冻结构建 `lib/client.rev = 493828c46959`（`lib/client.js` 1,083,198 字节，sha256 `a6d36f2687164f336e4e7bf09c2573994c3f53c5e309ae5f4a39fb85337318d0`；`lib/index.js` 323,674 字节，sha256 `8956efab8fdff69bbe37d6a4029a0222f220417342bfe0b35c1765cbccc5ccb5`），验证实例 PID 44512；单测 171/171，`e2e.mjs` 93/93（10 视图），`e2e-authoring.mjs` 34/34，`e2e-bridge.mjs` 64/64，`e2e-doctor.mjs` 56/56。四套与 v8 相关的 E2E 在同一冻结构建上重跑；证据日志归档于 [`docs/iterations/evidence/v8/`](iterations/evidence/v8/)（含 10 项冻结物与校验值）；体检 / 时光机截图存于 [`docs/screenshots/v8/`](screenshots/v8/)（18 张：暗色 1440 13 张、浅色 1440 2 张、暗色 390 3 张）。

v9 的实测环境：同上验证 profile（`dsh-onboard-sync@9.0.0` + `deepseek-flow@0.11.0`），真实私有仓库 `kanghelyu/dsh-onboard-sync-standards`（HEAD `bb852c20ad3eea5465ac1db7680272f5a6f4f95e`，v9 只读）；冻结构建 `lib/client.rev = f8541a803f10`（`lib/client.js` 1,182,356 字节，sha256 `3cc5bd181f94dae2debeaf94d84ee4113868ab069e0ab18427815a45fea897ee`；`lib/index.js` 374,528 字节，sha256 `3da9b5f60709e7e72ec61f4bf0b00c7fba21ac9dc8bf02e3d5b34354f079bd37`）。R10–R12 终审整改后的最终归档运行：14:36 单测 **197/197** 与 smoke PASS；14:37 重启验证实例 **PID 40216**（`.tmp/server-v9m.log`）；14:38 `e2e-insights.mjs` **112/112**（10 组）；14:39 `e2e-insights-race.mjs` **12/12**（挂起旧响应 863 ms、确认重置 302 ms、重置后 528 ms 释放；清空台账）；14:40 复跑 `e2e-insights.mjs` **112/112** 恢复播种终态（归档 ledger / report / summary 取此轮）；14:41–14:43 `e2e.mjs` **99/99**（11 视图）；14:43–14:44 `e2e-authoring.mjs` **34/34**；连续跑批中 `e2e-bridge.mjs` 63/64、`e2e-doctor.mjs` 56 项中 1 项各出现一次 `ERR_CONNECTION_CLOSED` 瞬时 console error，**14:48–14:49 单独重跑流程桥 64/64、14:50 单独重跑体检 56/56** 均通过且无 `requestfailed`；14:51–14:52 在最终构建上跑独立大型夹具 **15/15**（临时 PID 22556，`.tmp/server-v9-large.log`）；恢复 profile 的 `state.json` / `insights.json` 后启动最终实例 **PID 40296**（`.tmp/server-v9n.log`）。0 console / page error（瞬时失败与单独重跑均如实披露）。证据日志归档于 [`docs/iterations/evidence/v9/`](iterations/evidence/v9/)（14 个证据文件 + README、`large/` 7 个文件：4 张截图、summary 与 2 个脚本）；团队洞察截图存于 [`docs/screenshots/v9/`](screenshots/v9/)（11 张：暗色 1440 5 张、浅色 1440 1 张、暗色 390 3 张、重置模态 1440、空态 1440；采自 12:43–12:44 同一 client 构建，R10 仅改 Host、画面与统计一致）。v7 的真实写路径（`e2e-review.mjs` 50 项）沿用其冻结轮；v9 没有 GitHub 写接口，只改了 E2E 入口 helper。e2e-doctor 的 56 项在 v9 构建上回归通过，并作为 `e2e-doctor.log` 一并归档。

v10 的实测环境：Windows 11 / DSH 桌面 Web GUI；验证 profile `onboard-v10`（目录链接指向主工作树，独立数据目录 `D:\agent working\dsh-onboard-sync\.tmp\v10-data`，端口 56874，独立于 `onboard-verify` / 日常 profile）；真实只读仓库 `kanghelyu/dsh-onboard-sync-standards`（@ `051c500`，manifest `2.5.0`，11 条标准全部含 ≤160 字符英文 `prompt`；v10 无新增 GitHub 写调用）。**最终（R01–R16 整改后）冻结客户端构建 `lib/client.rev = c1ba50df1a16`**：`lib/client.js` 1,408,378 B / sha256 `f6990709d98581f30c4f90b5ace18f189a2b8bcaff138bf0df0ac3db2061fe90`；`lib/index.js` 432,882 B / sha256 `5815ed7a46900c0a8159b911f109b3f2d299d46f56078efb97fe49c3a5d78b7d`；`lib/client.rev` sha256 `49dab5bf990a34322a035725082684f49a28cbd74980c3b113ee58f9c8be9576`；`package.json` 1,850 B / sha256 `21b2ab18a04a4e82fd3f9283faa5f04f53cb456f15f8151400235947cd16f5a3`；`package-lock.json` 28,979 B / `4111d9edc597ed5bca9ffdaa964d8cdcc468e3af1f4d57197884828effa85350`。最终归档套件：单测 **232/232**（R16 新增 3 项后 22:29 复跑；`prompt.test` 10 项）；`client-smoke` PASS（rev `c1ba50df1a16`，1413 字面 + 16 动态前缀）；配方/交付与洞察在 22:14 启动的验证实例（`.tmp/server-v10w.log`）完成：`e2e-recipes-delivery.mjs` **182/182**（`.tmp/v10z-recipes.log`，终态 3 配方、`发版检查 · 2` 激活，基线 `attention`）；从 UI 停用配方（`.tmp/v10z-deactivate.log`）；`e2e-insights.mjs` **112/112**（`.tmp/v10z-insights2.log`，停用配方后；首跑出现 1 项重置活动等待超时，改用按活动 id 判断后复跑通过，归档取复跑）；22:26 重启验证实例 **PID 23548**（`.tmp/server-v10x.log`）跑主 E2E **111/111**（`.tmp/v10z-main.log`）；布局探针 `.tmp/ux-probe-v10t.mjs` 四组可见 `<11px` 为 0、`scrollW === mainW`（20:46，R12/R16 不改布局）；最终浏览器运行 0 console / page error（主 E2E 首跑因系统代理令外部默认头像请求失败，探针定位后以 `--no-proxy-server` 仅改测试启动参数重跑通过，不涉产品代码/构建）。归档物与哈希：[`docs/iterations/evidence/v10/`](iterations/evidence/v10/README.md)（README + 15 个证据文件）、[`docs/screenshots/v10/`](screenshots/v10/)（37 张）与 [`docs/screenshots/README.md`](screenshots/README.md)。

### 人工视觉走查

自动化只能证明「没溢出、没裁切、焦点没丢」，不能证明「好看」。v4 / v5 / v6 / v7 / v8 另做了逐屏人工走查，记录在 [docs/iterations/v5.0.0.md](iterations/v5.0.0.md)、[docs/iterations/v6.0.0.md](iterations/v6.0.0.md)、[docs/iterations/v7.0.0.md](iterations/v7.0.0.md) 与 [docs/iterations/v8.0.0.md](iterations/v8.0.0.md) 的「视觉走查」一节：1440 下的桌面视图、创作工坊校验 / 预览 / PR 表单 / 开放 / 合并状态、流程桥拓扑 / 步骤 / WORKFLOW.md / 真实 DSF Flow Studio，以及原有模态叠层退化场景。v7 由 `v7-reviewer` 独立检查了 1440 的队列 / 门禁 / diff / 合并确认 / 归档与 390 归档阅读，**未逐屏走查 1180、空态与关闭确认模态**；其余由作者截图（含 390 / 768 / 900 / 1180 归档矩阵）与 E2E 的无溢出 / 焦点 / 可读断言覆盖，不宣称 reviewer 逐屏走过。v8 作者逐屏检查了最终 18 张截图（1440 暗 / 浅、390 体检 / 时光机 / 对比、创建 / 恢复模态、退步 / 恢复 / 清理状态），确认健康度环与证据条、分组折叠、时间线卡片、diff 对比、模态表单、移动端堆叠没有遮挡或破版；v8-reviewer 的独立检查范围以 [v8 复审记录](iterations/reviews/v8.0.0.md) 为准，不把作者走查写成 reviewer 走查。走查范围与残余项（含 390 模态 / Toast 未实测、v7 深色仅令牌验证）逐条写在对应迭代记录的「视觉走查」与边界中。**v9** 的 11 张截图由 `e2e-insights.mjs` 在同一 client 构建上真实采集（暗色 1440 五张、浅色 1440 一张、暗色 390 三张、重置模态与空态各一张），E2E 的 `role=alertdialog` / focus / inert / 溢出 / 字号 / 热区断言覆盖其交互与布局；作者以 E2E 断言与截图集核对状态，不把 DOM 断言冒充审美结论。`v9-reviewer` 逐张查看了 11 张归档图 + 4 张大型夹具图：1440 暗色整体层级 / 排版 / 主题完成度较高，空态和重置模态清晰、无裁切破版；390 无横向溢出但原 7.5–11px 小字与 27–33px 热区问题成立，R06 整改后复测达标。其独立视觉走查的未覆盖范围（浅色播种态完整交互、1180/1080/900/768 人工走查、像素基线等）见 [v9 复审记录](iterations/reviews/v9.0.0.md) 与 v9 迭代记录 §5。

**v10** 的 37 张截图由真实 E2E 在最终构建 `c1ba50df1a16`（R12/R16 之后，22:16–22:30）上重采集：场景配方 / 交付健康 14 张（1440 / 390 / 浅色 / 编辑器校验 / 删除确认模态 / 交付 `attention` 等，实际归档清单见 [`docs/screenshots/README.md`](screenshots/README.md)）、洞察回归 11 张、主 E2E / a11y 12 张。作者按 E2E 断言、布局探针与截图核对首屏层级、对比度 / 字号、390 换行和模态；不把 DOM 断言或探针写成审美结论。`v10-reviewer` 的独立走查范围、观感意见与发现以 [v10 复审记录](iterations/reviews/v10.0.0.md) 为准。

### v10 重点修过的真实宿主问题

| 问题 | 根因 | 处理 |
| --- | --- | --- |
| 配方激活后顶栏仍显示「已启用 11 / 11」，而配方只选 3 条且实际注入 / 覆盖为 3 条口径 | 顶栏沿用全局 `status.counts`；`insightsAnalysis` 仍按全局设置计算，覆盖地图与有效注入可能矛盾 | 顶栏在 `status.recipe.applied` 时改读 `effectiveCounts` 并标注「配方生效」；`insightsAnalysis` 使用 `effectivePromptSettings()`；`status.recipe.effectiveCounts` 进入交付报告；Host 断言 + 4 项顶栏 E2E + 洞察有效口径回归 |
| 交付健康 E2E 基线假设「未体检 = attention」在已有内存体检报告时失败 | 体检视图进入会自动 `doctorRun`，报告保留在 Host 内存；先跑主 E2E 后新实例状态不再是未体检 | 明确产品语义为“有通过报告就是 ready”；E2E 读取真实体检基线分支断言（无报告时 attention，已有报告时维持真实 verdict，并额外用独立单测覆盖 `ready`）；重启新实例后归档运行取得 attention 基线，不通过清报告作弊 |
| 交付健康 390px 工具条按钮实测 31px 高，低于品牌触控下限 | 按钮样式只在大屏断点设最小高度，未覆盖交付健康操作条；旧断言仅量了 `34px` 门槛且漏掉真实高度 | 390 容器查询提高操作按钮最小高度（样式下限 36px；场景配方 25 个可见按钮实测 36–40px）；E2E 量测场景配方可见按钮真实 rect 并断言无 `<32px`，未逐项量测交付健康按钮；触控按下限修正，但不声称满足 WCAG 44px AAA |
| 1440×900 场景配方首屏先看到统计，要先滚动才知道配方当前是否接管 | NOW 摘要放在统计与说明之后 | 将 NOW 提前到 hero 后，首屏直接显示「当前接管 / 生效 3 条 / 与全局不同」；E2E 覆盖顺序与文本 |
| 390 移动端仍有 10.5px 的「另有 1 条…」可见文本 | 规则面板的次级说明漏了字号地板 | 将该说明提升到 11.5px，重新构建并通过四组布局探针（可见 `<11px` 为 0）；未声称全站所有文本均为 12px+ |
| 探针首次导入路径错误、随后点击 390 下隐藏导航失败 | 脚本以 `.tmp` 相对导入 `playwright` 路径不对；窄屏导航在抽屉中，直接点隐藏项超时 | 改为正确模块路径；探针在 390 先点移动导航再点目标项，记录 `nav 13` 与四组尺寸后全过 |
| README 曾写「激活中删除须先停用」，与实现/UI 不符；早期配方测试把「编辑后立即生效」与「新保存不自动激活」混写 | 文档先于实现口径；测试只覆盖新建保存 | 统一为「新建/编辑保存不自动激活；编辑已激活配方立即生效；激活中可删除并回退全局，UI 二次确认」；单测 + E2E 断言终态一致，README / SECURITY / ARCHITECTURE 同步 |
| 配方成功后有效计数、交付口径与洞察覆盖不一致的残余风险 | 多处直接读取全局 `settings` 或 `counts`，没有唯一有效设置入口 | 新增 `effectivePromptSettings()` / `effectiveStandards()` 统一自动注入、预览、计数、洞察分析与报告；测试锁定 `settings` / `cache` / 草稿 / 工具有效范围不被配方改写 |
| **V10-R01（P1，首轮复审）** 自动注入报错时仍报“可以交付”且导出口径 4/4 完成 | `buildVerdict` 只检查绑定与体检，未把 `status.promptError` 纳入阻断；`guideInjection` 与清单只看 `bound` | 注入错误且绑定存在判 `blocked`；`guideInjection`、清单与比例均按报错判未完成；新增 2 项单测与 1 项 E2E 注入错误路径 |
| **V10-R02（P2）** 对象型同步错误输出 `[object Object]`，栏与清单仍判通过 | `status.error` 可能是 GitHub/网络对象，模板直接字符串插值 | 新增 `formatSyncError` 归一 message/status/字符串；来源 `none`（无任何快照）或非 `seed` 且无可用连接（`!connected && source !== "seed"`）时 `blocked`、同步步骤未完成、清单 `error`；**`source === "seed"` 永不 `blocked`**：无错时判 `attention`、连接步骤 `todo`、来源项 `warn`，带同步错误时仍 `attention`、连接步骤 `attention`、来源项 `error`；GitHub 已有可用快照但上次同步失败（`connected` 且有 `revision`）时判 `attention`、连接步骤未完成、清单 `error`；单测 / 探针覆盖对象/嵌套/空对象两类场景 |
| **V10-R03（P2）** 缺标准的配方仍显示引导 4/4 与 `- [x] 4.` | `guideRecipe` 把“已激活”当完成，未把 `missingCount` 计为未完成；脚注却称配方可选 | 第 4 步最终由 `recipeHealthyForAuto()` 判定：`applied && validCount > 0 && injectableCount > 0 && missingCount === 0 && !warning && alwaysCount + matchingCount > 0`（`effectiveCounts.enabled` 不参与）；缺标准/告警/零可注入标准保持未完成并在提示中说明；Markdown 反推按实际 `done/total` 输出，不固定 `- [x] 4.`；单测 + E2E 调整 |
| **V10-R04（P2）** 导出报告的有效计数为 0/0，未继承默认层 | `deliverySummary` 只读取 `recipe.layerStats` 的显式覆盖层，忽略最终生效的默认常驻/匹配计数 | `reportSummary` 改读 `effectiveCounts` 与最终有效统计（含全局/默认层继承），并在 Host 测试与报告断言中用非零数字锁定 |
| **V10-R05（P2）** 配方写失败后内存已改变、活动先记成功；删除失败重启后配方复活 / 停用失败旧配方重新接管 | Host handler 在 `persistRecipes` 抛错前先改内存或先写活动；写失败未捕获即拒绝 | 统一 `mutateRecipes` 串行写链：先 `persistRecipes(next)` 成功后再提交内存并记 success；失败保留旧文件与全部内存状态、只记一条 `recipe error` 活动且不记 success；`enqueueMutation` 串行并让 `stop()` 等待；Host 5 项测试（含写失败、写链、stop）守护，E2E 不变式保持 |
| **V10-R06（P2）** 交付报告 Markdown 短标签 / 洞察 gap / suggestion 未转义，可带活动 HTML 或 `javascript:` 链接 | v10 新报告只对表格单元格转义 `\|` / 换行，未复用 v9 洞察导出的统一转义；配方名、仓库 slug 等直接插值 | 复用并扩展 `escapeInsightMd` 为 `escapeMd`（补充 `(` `)`），所有来源插值统一转义，表格另加单元格处理，代码跨度用 `markdownCode`；`delivery.test.mjs` 15 项单测（含 1 项多载荷恶意输入测试：`<img>/<script>/javascript:` 等）与 `insights-host` hostile 16/16 守护；文档明确非完整消毒器 |
| **V10-R07（P2）** 修正标准后旧校验错误仍残留（归档 03 截图可见“至少选择一条标准”与健康预览并存） | 编辑器只在保存/提交时校验，草稿修订未清除旧错误 | 每次草稿修订递增修订键并清除 `formError` / 校验错误；恢复合法或改成唯一名称后重新校验无残留；2 项 E2E 断言，重拍全部截图 |
| **V10-R08（P2）** 文档声称存在写失败 / 串行 / `stop()` 测试，实际只有 3 项 Host 测试 | 复审轮前文档写了规划但未落地测试 | 新增 `test/recipes-host.test.mjs` 写失败回滚语义、慢写串行与 `stop()` 等待；R16 追加 2 项后可注入计数测试，共 7 项；文档统一为“故障注入 + 慢写 / 拦截 `enqueueMutation` 的 Host 测试”，并如实声明不是真实断电 |
| **V10-R09（P3）** 证据 / 验收文档输出计数与类型写错 | 文件类型统计手抄出错 | 以实际目录重算并校验哈希：配方 14 PNG + 3 JSON + 1 MD，洞察 11 PNG + 2 JSON + 1 MD，主 E2E 56 PNG；日志在目录外；证据 README / ACCEPTANCE / 截图 README 统一 |
| **V10-R10（P3）** `delivery.jsx` 存在恒真兜底分支，客户端文件名与 Host 契约不一致 | 早期组件兜底未清理；Host 文件名后来升级 | 删除死分支；客户端兜底文件名改为与 Host 同前缀 `onboard-release-report.md`；由组件真实复制 / 下载路径复用 Host 返回值 |
| **V10-R11（P3）** 缺标准时同一原因在提醒区重复，出现 `。；` 粘连 | 配方 warning 与引导提醒各自追加同一缺失清单，拼接未处理标点 | `cleanReason` 归并重复提醒并规范句末标点；同一根因只出现一次；单测锁定 |
| **R12（用户新增要求）** 给 Agent 的提示词过长 / 混中文，自动注入直接带中文标题与规则正文 | 旧 `renderCombinedPrompt` 把 `title` + `rule` 写入 system prompt；工具说明、流程桥、创作工坊指令也含较长中文 | 标准增加可选英文 `prompt`（仅单行清洗；非空须 ≤160 字符、ASCII 且含至少 2 个连续字母，超限 / 非 ASCII 校验直接拒绝，不截断）；注入 / 预览 / 洞察执行记录 / 报告只渲染 `prompt` 与固定英文页脚；工具说明、结果框架、流程桥 / 创作工坊指令与错误改简洁英文；旧标准缺 `prompt` 保留并告警、**不进入自动注入或流程桥且不回退 `rule`**、仍可检索；seed 与私有仓库 `051c500` 补齐 11 条；写作 UI 新增字段并测往返；新增单测锁定缺 `prompt` 行为 |
| **V10-R16（P2，第二轮复审）** 缺英文 `prompt` 的标准仍被算作有效注入：配方 `effectiveCounts` 计入全部选中标准，交付 `recipeHealthy` / 配方步骤只看选中数，顶栏与注入实验室同口径 | `effectivePromptSettings()` 只决定选中与预算 overlay，没有区分“可自动注入的标准”；`renderCombinedPrompt` 虽然跳过缺 `prompt` 的标准，报告、计数与引导仍按选中数行事，可能导致 0 条真正注入却显示 `ready` / 4/4 | `countsFor()` 把 `injectable` / `missingPrompt` 写入 `status.counts`、`effectiveCounts` 与 `status.globalCounts`（`getInjectionInfo()` 本体返回结构不变）；配方概览 `selectedCount` 为被选数、`validCount === injectableCount === 可注入数`、`uninjectableCount = overlay.selectedIds.length − injectableIds.length`（只计当前清单中存在但缺有效 prompt 的被选标准；等价于 `selectedCount − missingCount − injectableCount`，缺失项只计 `missingCount`）；`effectiveCounts.enabled` 仍是原始启用数，只有 `injectable` / `missingPrompt` 与生效分层 `always/matching/manual` 排除缺 `prompt`；交付 `recipeHealthyForAuto` / 配方步骤 / `ready` 要求可注入数 > 0（且常驻+匹配 > 0、无 warning / 缺失）；配方态**顶栏**取 `recipe.injectableCount`；概览的常驻 / 匹配 / 按需数值与分层分布、注入实验室的预览 / 按需列表按可注入标准展示；但 `overview.jsx:187` 标准总数卡的 `counts.enabled` 与 `injection.jsx:687` 的 `enabled:` footer 在全局态和配方态始终为原始启用数（配方态取 `effectiveCounts.enabled`，tooltip 已说明“当前在设置中启用的标准”），不表示实际注入条数；新增 3 项单测（`recipes-host` 2、`delivery` 1）锁定缺 `prompt` 不计可注入、不完成配方步骤、0 条可注入不报 `ready` / 4/4，232 全过 |
| **R12/R16 回归范围（如实）** | 改了 Host 提示词组装、可注入计数、工具描述、流程桥与创作工坊界面 / Host，但本迭代预算优先投入最终复验，没有重跑旧版专属浏览器 E2E | 232 单测（拆分：v9 基线 197 已含 `prompt.test` 9；旧文件 `prompt.test` 新增 1 共 10；新文件 `recipes.test` 12、`recipes-host.test` 7、`delivery.test` 15 = 232；新增共 35 项）、smoke、182 配方/交付 E2E、112 洞察回归、111 主 E2E 全过；`e2e-authoring` / `e2e-bridge` / `e2e-doctor` / `e2e-review` / `e2e-insights-race` 未在最终构建重跑，列为残余风险，不宣称旧通过适用于新构建 |

### v9 重点修过的真实宿主问题

| 问题 | 根因 | 处理 |
| --- | --- | --- |
| 重置洞察后活动记录只存在内存，重启 / 持久化对账时丢失 | `insightsReset` 只写活动与内存台账，未等待 `persist()`；防抖写也未触发立即落盘 | `await this.persist()` 后再清内存并 `flushInsights()`；E2E 第 2 组断言重置后 `state.json` 立即出现活动标记、磁盘 `insights.json` 归零；单测覆盖 Host reset 落盘 |
| 重置会顺带触发一次 GitHub 同步往返，导致缓存 / etag 变化 | reset 后调用 `refresh()`，而观测数据本不依赖同步 | reset 后只清零并重新读取 insights，不调用 `refresh`；E2E 断言重置前后设置 / 缓存 / 草稿不变、无同步活动写入、`history.json` 字节一致 |
| 覆盖口径脚注与真实优先级不一致，读者可能误判六态归类 | UI 脚注写「已注入→仅读取→仅检索→预算外→尚未用到」，漏了已停用且顺序错；实际 `coverageStatus` 优先级是 已停用 > 已注入 > 仅读取 > 预算外 > 仅检索 > 尚未用到 | 改写脚注为真实优先级并逐态注解；新增单测断言六态及优先级；随后重建、重启、全套 E2E 重跑并重拍 11 张截图 |
| DSH 重启后验证脚本找不到验收会话，E2E 无法自动打开插件 | 重启落在新会话，旧脚本依赖既有页面状态 / 手工切换；旧文档里的会话标题也不是实际固定标题 | 新增 `scripts/lib/e2e-open.mjs` 共享入口：优先识别插件 / 当前会话，否则用侧栏「搜索会话」按固定标题 `同频 Onboard Sync 插件验收测试` 打开验收会话，再点导航；五个 E2E 共用并把默认标题统一 |
| 真实会话里的工具调用一开始没有归属工作区，所有事件落在「未归属」 | 宿主工具 handlers 的调用上下文未稳定带 cwd；只从 args.cwd 读取不足 | `toolCwd(args, exec)` 合并参数 / exec 会话 cwd / workingDirectory 服务并归一化；真实验收会话的 11 条最近观测全部归属 `D:/agent working`；历史回退标签仅保留给旧台账 |
| 导出 / 复制对账时剪贴板文本与下载报告不一致（仅换行差异） | 浏览器剪贴板写入 / 读取会把 `\r\n` 规范化为 `\n`（或平台差异），产品导出本身是 LF | 导出与复制共用同一 Markdown 生成器（LF）；E2E 对剪贴板 / 下载文本做换行归一化后再逐字对账；未放宽内容断言 |
| 重置前后 300 秒自动刷新令测试误报设置 / etag 变动 | 测试窗口跨过自动刷新 tick 时会正常重取远端；原先要求所有设置字段完全不变边界过宽 / 过窄不稳定 | 断言收窄为真实不变量：同步缓存内容仍存在、草稿 / 快照历史 / 标准内容不变；允许 etag / 时间戳随正常自动刷新变化，同时断言 reset 本身无同步往返 |
| 占据「读取」语义的状态标签不够精确，且旧文案容易读成已注入 | exclusive 状态 `read` 在 UI 上只写「读取」，与 `active` 的注入语义相邻；见 `docs` 质量审查 | 统一改为「仅读取」「仅检索」，并在页脚 / 帮助中解释六态互斥与 reached 口径；E2E 断言 `read` 行的专属标签与脚注；单测锁定分类 |
| R01：最近观测只渲染 8 条而账本 / 面板计数显示 11 条；旧 E2E 以 `slice(0,8)` 当期望，属于自证循环 | 组件沿用了早期“近 8 条”摘要的截断，E2E 期望照抄了同一截断；文档却宣称全量展示 | 删除截断，渲染全部 `analysis.recent`（≤40）；E2E 逐条对照全量事件、断言旧截断不成立；大型夹具 40 条全渲染 + 滚动可见；07 截图重拍 |
| R02：重置失败时内存 / 磁盘 / 活动三份状态可能分裂 | 两阶段写（state 与 insights）不原子，失败顺序不同会留下半重置状态，停止时还会把空账本写回 | `insightsReset` 推进写队列，先 `flushInsights` 再按“账本 → state”两阶段写，任一步失败回滚旧账本、内存只在两步都成功后提交；新增 Host 失败注入测试 |
| R03：Markdown 导出只转义 `\|` 与换行，HTML / 危险链接 / 反引号原样输出 | 导出把标题、工作区等当普通文本拼接，未区分表格与代码跨度上下文 | 新增 `escapeMd` / `markdownCode` / `markdownCell`，所有插值按上下文转义（HTML、链接语法、代码跨度、表格管道与换行）；单测加入恶意载荷 |
| R04：工作区热度只展示前 6 个，文档却称最多 24 个 | 组件沿用了早期摘要的 `slice(0, 6)`，未随账本上限升级 | 渲染全部 ≤24 个工作区并用 `many-grid` 自动换列；大型夹具 24 个工作区实测可见；E2E 断言不截断 |
| R05：「已注入 N 条规范 · 占标准库 X%」用了 active 而非累计 `injectedStandards` | 文案模板误用了当前活跃数；播种态二者恰好都是 8，掩盖了差异 | 改用 `injectedStandards`；大型夹具（历史注入后停用）实测显示 2/2；E2E 增加口径断言 |
| R06：390 下关键说明字号仅 7.5–11px、操作热区 27–33px | 移动端媒体查询沿用了过小的说明字号，按钮未设最小触控高度 | 390 容器查询整体提升字号（说明 ≥12px、donut 副标签与上限 11.5px、趋势轴 ≥11px）、主操作 ≥44×44px；E2E 逐项量测 14 个字号与 ≥5 个热区；11 张截图重拍 |
| R07：趋势图逐日注入 / 工具次数读屏不可见 | 逐日元素只有 `title` 与 `aria-label`，无角色，未进入无障碍树 | 每个日桶加 `role="img"` 与完整 `aria-label`；E2E 读取无障碍树断言每日计数；单测保留 14 桶结构 |
| R08：`tool_list` 观测文案写成「浏览当前注入预算内的 N 条规范」 | 误把标准索引工具当预算内列表；实际 `onboard_list` 支持过滤且不受注入预算约束 | 改为标签「浏览规范」+ 描述「列出当前可见的 N 条规范索引」；E2E 对齐真实调用与文案 |
| R09：静默重载与重置 / 手动刷新存在竞态，旧响应可能覆盖重置后的 analysis | 静默 `loadInsights` 不设 busy、`seqRef` 守卫只覆盖部分路径，旧读取可晚到落地 | `loadInsights` 返回 `{ok, seq, analysis, error}`，每次读取递增 `seqRef`，仅最新序号可写状态；手动刷新复用同一守卫，重置提交前先递增使在途读取失效并从 RPC 返回落地；`e2e-insights-race.mjs` 用真实挂起旧响应验证（12/12） |
| R10（终审）：reset 两阶段写与 2.5s 防抖落盘未共用串行链 | state 已写成功但 reset 尚未提交内存时，新观测 / 防抖写可插入，成功后旧观测在磁盘“复活”；state 写失败时并发观测又可能被回滚覆盖 | `flushInsights` 的 dirty 检查 / 清 dirty / 快照 / 写盘整体迁入 `insightsWriteChain`；`insightsReset` 在同一链内排队，阻塞后到的 flush；成功时一并清掉窗口内新观测，失败时保留新观测并 dirty=true 待对账；新增 2 项 Host 并发测试，终审独立复核关闭 |
| R11（终审）：文档把大型夹具（40 recent / 24 工作区）计入 112 项 `e2e-insights`，并引用仓库中不存在的独立脚本路径 | 测试说明把归档夹具与常规 E2E 混写，并虚构了 `scripts/` 下的入口 | `CHANGELOG` / `ARCHITECTURE` / `README` / `ACCEPTANCE` / 证据 README 全面拆分：112 项 E2E 只含常规播种；大型夹具 15/15 为 `evidence/v9/large/` 归档脚本与日志；清除虚构入口表述 |
| R12（终审）：R08 实际文案、evidence README 的 v9 净增数（22 应为 24）等残留不一致 | R08 修复后文档仍引旧文案；Host 测试计数写错 | 统一为标签「浏览规范」+「列出当前可见的 N 条规范索引」（错误示例仅保留在整改行）；证据 README 改为 `18 + 8 = 26`、`197 − 171 = 26`；全仓 grep 对齐 |

### v8 重点修过的真实宿主问题

| 问题 | 根因 | 处理 |
| --- | --- | --- |
| 第二次刷新把未变化的同步也记成「基线 / 自动快照」 | 基线判定拿新拉取的 `snapshot.repositoryKey`（fetch 结果未带该字段）与 `previousKey` 比较，恒为真 | `performRefresh` 改用本次 `key` 比较 `previousKey`；原样重复刷新不再新增快照；`sync captures a baseline, then only changed content adds an automatic snapshot` 回归测试（Host 级，两次 refresh 断言） |
| 升级到 v8 的旧 profile 有 cache 但无 `history.json`，时光机为空、医生提示从未快照 | `init` 只读 `history.json`，没有接管 v7 已有缓存 | `init` 在历史为空且已有有效缓存时采纳一条「本机基线」（标签「本机基线」、不发起网络、不伪装成远端确认）；Host 重启测试覆盖「采纳一次、再重启不重复」 |
| 24 条满仓且全为受保护快照时，显式创建 / 导入被 `normalizeHistory` 静默截断，用户既没得到新快照也没得到说明 | `addHistoryEntry` 超限时直接 `slice(0, 24)`，自动捕获与手动创建共用保护策略 | 新增 `evictProtected` 选项：自动捕获 / 恢复前存档永不挤受保护项（满仓跳过并记录）；显式创建 / 导入在需要时清理最旧一条并在回执返回 `evicted`，UI toast 明确提示；新增 2 条单测 / Host 测试 |
| 导入不可信本机文件：跨仓、坏 JSON、超大文件 | 导入入口若只 `JSON.parse` 会把错仓内容混进当前时间线，或在 schema 异常时抛未脱敏错误 | `parseImportBundle` 校验格式 / 版本 / ≤3 MiB / schema / 同仓 / 规范与清单合法 / 重复 id；导入失败不新增任何卡片；E2E 真实上传跨仓文件验证 UI 错误，Host 测试另断言错仓拒绝 |
| 390 截图只露出 hero，看起来像时光机内容缺失 | E2E 切 tab 前主滚动区停在底部，旧脚本只重置局部滚动；另装饰性大圆元素被溢出扫描误报 | 脚本 `scrollToTabs` 真正滚到标签栏后再截医生 / 时光机 / 对比帧；溢出扫描跳过纯装饰且被容器裁切的 `.ob-doc-hero__bg`；真实 390 三张截图与 0 溢出断言通过（产品未缺少内容） |
| 首轮 E2E 提取 URL 失败、复制 / 弹窗标题断言与实现不一致 | 服务器日志行带 `dsh web: ` 前缀；复制成功 toast 采用按钮标签、报告一级标题为实际输出 | 用正则提取日志中的 token URL（token 不落盘）；以真实按钮 / 标题文案断言并复跑；最终 56/56 通过，0 console error |
| 复审 P1-1：恢复快照后旧体检报告仍显示「一切正常」/旧 diff，且停留在当前视图只点体检 tab 不会自动重检 | 报告只按 `restoredAt` 在下次进入视图刷新时清空；tab 切换不触发体检 | 新增 `reportRestoreKey` 与 `restoreKey`：恢复后 `activeReport=null`，`reportStale` 触发同视图自动重跑（失败只重试一次，不循环）；E2E 第 6 组改为不导航、直接点体检 tab，断言 180ms 时 `overall=null`、无旧结论，随后自动出 warn 与「回退 2」；独立探针 27/27 |
| 复审追加 P2 残留：恢复后自动复检失败时，错误态卡在「体检中…」，hero 与重试按钮永久禁用 | `displayChecking = checking \|\| (reportStale && tab === "doctor")`；自动复检 catch 后 `checking=false` 但 `reportStale` 仍真，导致 loading 恒显而重试被 `disabled={checking}` 锁死 | `displayChecking` 增加 `&& !checkError`；失败后结束 loading、显示错误并启用 hero / 报告「重试」，点击重试清空错误并恢复可用；reviewer 以 route 拦截 `doctorRun` 返回 HTTP 500 的故障注入探针复验（失败 → 错误可见 → 重试可点 → 恢复），正常探针 27/27 同时通过；重建后四套 E2E 重跑 |
| 复审 P2-1：恢复确认 toggle 文案错（关闭时称恢复覆盖设置，实际不改 overrides；勾选时又未在标题说明） | 文案与 `applyRestoredSnapshot` 实现迭代后不一致 | 改为「关闭时只恢复规范与清单（当前覆盖、注入、刷新、暂停均不变）；勾选后同时恢复快照当时的覆盖与注入 / 刷新 / 暂停」；与 README、toast 对齐，E2E 断言新文案 |
| 复审 P2-2：3 MiB 上限按字符数计，中文多字节内容可超字节上限 | `parseImportBundle` 用 `text.length` 比较 | 改为 `Buffer.byteLength(text, "utf8")`，条目大小同样按 UTF-8 字节；新增中文多字节超限单测（1,213,456 字符 / 3,623,180 字节 → 拒绝） |
| 复审 P3-1 / P3-2 / P3-3 / P3-4：`restore` 这种不会产生的 kind、初始焦点文档不一致、README 3 MB、`force` 幽灵选项 | 文档 / 校验层与实现迭代后未对齐 | 模型收敛为 5 种 kind（恢复本身不产生条目）；模态初始焦点改为标签输入框 / 取消按钮并加 E2E 断言；README 统一 3 MiB；删除 `force` |

### v7 重点修过的真实宿主问题

| 问题 | 根因 | 处理 |
| --- | --- | --- |
| 首次点「合并 PR」后停在「确认合并中…」30 秒，未发生合并 | 审阅室把 `{ number, headSha }` 直接传给 `call()`，而 Typert RPC 约定是 `{ request: { ... } }` | 合并 / 关闭均改为 `call("reviewMerge", { request: { number, headSha } })`；二次真实合并与关闭成功，并保留两次失败证据用于复盘 |
| 合并成功后 UI 短暂闪现旧「开放 / 可合并」 | 服务端列表 / 详情重读慢于 toast 与断言 | `mutate` 成功后先乐观归档详情与队列（终态、禁用动作、切换筛选），再用服务端真实结果覆盖；真实合并 + 队列 + 详情刷新 13.0 秒仍稳定 |
| E2E 把审阅室误报为横向溢出 | 新加的 `noOverflow` 只读 `root.scrollWidth`，未读 `rootLeft` | 统一改为比较 `rootLeft` / `clientLeft` 等实际矩形，再在 9 视图与审阅室各宽度复验 |
| 合并 / 关闭确认模态与 App 级 Toast 的层级、焦点、背景惰性 | 审阅室首次自建弹层，未复用既有 App Portal 模态 | 确认对话框状态提升到 `app.jsx`，复用 `useModalFocus` + Portal + `.ob-shell` inert；E2E 断言 `alertdialog`、初始焦点取消、Tab / Esc、焦点归还；390 下只验证归档与详情阅读，模态内 Toast 未量测（已写明边界） |
| 归档列表无可看证据 | 最终状态 open=0，默认筛选只显示空态 | 在 0 open 的真实归档状态下补采「全部」筛选的 1440 / 1080 截图，并保留 8 个 PR（5 merged / 3 closed）的终态计数 |
| 独立复审 P2-1：`headSha` 可选，缺省时合并 / 关闭跳过一致性校验 | `reviewMerge` / `reviewClose` 对空 `headSha` 直接使用重读值，测试还断言了不传也能成功 | Host 入口强制 `headSha` 为 7–64 位十六进制，缺失 / 非法在调用 GitHub 前拒绝；过期 sha 仍拒绝；更新 / 新增集成测试覆盖必填、非法、过期 |
| 独立复审 P2-2：合并成功但刷新失败时，toast / 归档头图 / 活动仍按成功宣称「已进入上下文」 | 客户端只判断合并成功；Host 返回的 `refresh.ok=false` 未进入归档语义 | `reviewOutcome` 持久化在 `review` 活动 record 中并由 `fetchReviewDetail` 重建；失败时 error / `role=alert` toast「已合并，但同步刷新失败」、归档头图「已合并，但规范尚未刷新到本地」且动作只保留「刷新快照」、活动 chip 显示「同步刷新失败 · 待重试」；后续同步成功（`lastSuccessAt > outcome.at`）才转为已同步。Host 返回值由 `test/review-host.test.mjs` 覆盖；UI 失败分支由 reviewer probe9 在浏览器层拦截 RPC 验证（合成数据、零真实写入） |
| 独立复审 P2-3：文档称可合并性未知会阻断，且称只对默认 base / 非 draft 提供关闭 | 文档与 `review.js` 实际门禁不一致（未知只 warning；draft / 非默认 base 可关闭、不可合并）；`mergeable: undefined` 时曾误显示「可合并（squash）」 | 文档统一改为真实契约；`review.js` 对未知给出「GitHub 尚未返回可合并性结果（可能仍在计算）；合并请求时由 GitHub 复核 headSha 与可合并状态。」说明与提醒，不阻断、不显示「可合并（squash）」；hero 仍 READY TO MERGE（含提醒计数）；单测覆盖并新增 `undefined` 用例 |
| 独立复审 P2-4：验收文档夹具键名错误、虚构「搜索」与「视觉走查」、审阅室源码契约 / smoke 契约夸大、P3 状态与 tags 范围失实 | 文档沿用了旧设计与计划口径，未随实现更新 | 按实际文案、测试数量与覆盖证据逐处修正 README / CHANGELOG / 本文件 / v7 迭代 / SECURITY / ARCHITECTURE / ROADMAP / evidence README；`v7.0.0.md` §4.1 记 review-host 10 项、合计 33 项；「视觉走查」按 reviewer 实际覆盖改写；最终复核记录回填 P2-4 |
| 独立复审 P3-1：分支清理失败无可视提示、无重试队列；关闭 toast 曾承诺「稍后清理」 | best-effort 清理后只记活动 | Host 返回 `branchCleanup`；合并 toast / 归档头图追加「受管分支未能自动清理，可在 GitHub 手动删除」，关闭清理失败为 error toast「PR 已关闭，但受管分支未清理」；活动记录 `branchCleanup`；不自动重试，作为已知边界写明 |

### v6 重点修过的真实宿主问题

| 问题 | 根因 | 处理 |
| --- | --- | --- |
| 首次真实导入报 `Unknown remote method: dflow/allFlows` | 客户端把 `dflow/allFlows` 包成 `{ request: {...} }`，而 DSF 的无参 RPC 期望 `{ sessionId }` | 按 DSF `dflow` 真实契约传参：`allFlows({ sessionId })`、`put({ flow, sessionId })`、`activate({ request: { sessionId, flowId } })`；真实浏览器复验通过 |
| 真实 DSF 中 6 节点画布相互重叠、连线看不清 | 初版节点步长 188×112 小于 DSF 实际节点盒（208×116 + 标题/端口 padding） | 重新排布：横向步长 240，输出 960；反馈节点 (480,180)；真实 Flow Studio 截图确认 6 节点互不重叠、连线可见 |
| 拓扑图边标签与目标节点互相压住 | 自绘 SVG 的标签坐标落在节点盒内 | 按 (源右缘 + 目标左缘)/2 重新定位标签；调整节点/标签间距，截图复核 |
| 390px 下流程桥选择区 / 步骤区溢出或难操作 | 固定多列与 top 操作条在窄容器叠加 | 容器查询：≤900 单列、选择器网格换行、移动端操作条改静态；E2E 在各宽度断言无横向溢出 |
| 流程桥写入可能被误当作标准写回 | 预览 RPC 与 DSF 写入职责混淆 | `bridgePreview` 纯编译无副作用；DSF `put/activate` 只由显式点击触发，且由 DSF 自己持久化；smoke / E2E 守护预览不调用 DSF |
| DSF 不可用时导入按钮仍可点击（最终复审前自查） | `canImport` 未依赖 `dsfReady` | 纳入 `dsf.status === "ready"`；E2E 拦截 `dflow/allFlows` 验证按钮禁用、解释、导出可用、恢复可导入 |
| 390px 流程桥预览头约 120px 空白（reviewer P2） | ≤560 纵向布局后 `.ob-bridge-flowhead__text` 仍保留 `flex:1 1 260px` | ≤560 改为 `flex:1 1 auto`；定向探针验证并重截 `390-bridge-preview.png` |
| 模式切换键盘不可用 / 大小写 id 重复 / 表格管道符 / 点击顺序影响展示（P3） | 按钮 `aria-pressed`、先去重后小写、表格未转义、排序带入选择顺序 | radio + roving tabindex + 方向键；先小写再去重；`tableCell()` 转义；`byPriorityThenId` 排序；均补单测 / 探针 |

### v4 重点修过的真实宿主问题

| 问题 | 根因 | 处理 |
| --- | --- | --- |
| 390px 抽屉打开后背景仍可 Tab 进入 | React 19 不再把 `inert=""` 当布尔真值 | 改为 `inert={condition \|\| undefined}`，并加源码契约断言 |
| 窄容器下紧凑导航不生效（390px 看不到菜单） | `ResizeObserver` effect 只在首次挂载运行，当时数据未到、`rootRef.current` 仍是 `null`，之后不再重跑 | effect 依赖 `hasData`，数据到达后重新观察根节点；源码契约与 390px E2E 双重守护 |
| 命令面板叠在抽屉上时 Esc 一次关两层 | 多个 modal 监听器各自响应 | 用 modal 栈，仅最上层拥有 Esc / Tab；Tab 栈内循环而非离开插件 |
| 低高度屏幕上下卡片被压扁 | 固定视口比例 | 容器查询 + `height:auto` 内滚动 + 900px 切紧凑导航 |
| 复制失败仍显示「已复制」 | 未处理 `writeText` rejection | 捕获后保留原文并 toast「复制失败」，不改变按钮状态 |
| 窄容器顶栏裁切 | 固定宽表格与 viewport 断点 | 容器查询：按钮压缩、统计栅格 4→2→1、预算双列→单列 |

### v5 重点修过的真实宿主问题

| 问题 | 根因 | 处理 |
| --- | --- | --- |
| 启用显式 `standards` 清单的仓库，新标准未登记进 manifest / 目标路径误判 | 旧缓存没有 `manifestFiles` 元数据，被当成自动扫描仓库 | 检测旧快照缺字段时强制完整刷新；`manifestFiles` 随缓存持久化；加回归测试 |
| 创作工坊实时预览的标题与列表样式错乱 | 全局 `ob-md` reset 优先级覆盖了预览局部样式 | 提高预览选择器优先级；真实浏览器截图走查复核 |
| 390px 下草稿筛选条溢出 | 筛选项固定不换行 | ≤640px 换行并允许横向收缩；E2E 断言主区无横向溢出 |
| 独立复审 P1-1：宣称「常驻预算校验」但 Host/客户端/UI 均未实现，always 草稿可挤掉已有 core 规则或永不进入提示词 | 产品只做了渲染期预算，未把作者意图纳入校验 | 在 `authoring.js` 用**真实 `renderResidentPrompt`** 预检基线/插入后两次渲染：放不进或挤出已有规则都阻断；`validateDraft` 返回结构化 `budget`；发布体检展示「注入前 → 加入后 / 上限」与纳入条数；`matching`/`manual` 明确不占常驻预算；单测、smoke、E2E 三层覆盖 |
| 独立复审 P1-2：删除确认与 PR 表单只是条件渲染，缺 `aria-modal`、背景 inert、Tab 陷阱、Esc 与焦点归还 | 两个面板写在 `.ob-shell` 内，未接入 modal 栈 | 抽出 `src/client/modal.js` 的 `useModalFocus`；两个对话框经 `createPortal` 挂到 `.ob-root` 顶层；`returnFocusRef` 记住提交按钮；关闭后等 inert 解除再归焦；模态打开时隐藏 Toast 避免遮挡 CTA；E2E 逐项断言 |
| 独立复审 P2-1：`readme` / Windows 保留设备名可作为 id；自动扫描会忽略 `standards/readme.md` | id 正则未排除保留名 | Host/UI 共用 `RESERVED_IDS`（`readme`、插件 id、Windows 设备名），校验报错并显示；`index` 保持可用；单测与 E2E 覆盖 |
| 独立复审 P2-2：文档宣称 `baseUpdatedAt` 乐观锁但代码不存在，后写静默覆盖 | 未实现版本比较 | 草稿 `updatedAt` 严格递增；保存/删除/提交强制 `baseUpdatedAt`，过期抛 `RemoteError`（`draft-conflict`）；`src/shared/remote-errors.js` 让 DSH RPC 保留业务 code；客户端显示冲突横幅并支持「载入最新版本」；双页面真实 E2E |
| 独立复审 P2-4 / P2-5：Markdown 编辑器无可见焦点环；新草稿 Toast 遮挡 390px PR 表单按钮 | 焦点样式遗漏；Toast 层级高于模态，且此前只改 `visibility` 仍会占位/拦截命中 | 编辑器补显式 `:focus-visible` 环；`ToastViewport` 接 `hidden={anyModalOpen}`，`.ob-toasts[hidden]{display:none}`（覆盖 PR/删除对话框、抽屉、命令面板、移动导航）；E2E 在活跃 Toast 存在时断言 390px CTA 可命中 |
| 独立复审第三轮 P1：常驻预算模拟把无 `order` 的新候选规则排到同优先级组最前，而真实合并（显式 manifest）会把它追加在末尾；紧预算下出现「体检全绿、实际规则被省略」的假绿 | 候选规则未携带真实合并后的 `order` | `validateDraft` 按真实合并位置赋 `order`：修订保留原槽位、显式 manifest 新规则追加末尾、自动扫描按路径排序；用 `maxChars` 紧预算回归覆盖「新规则放不下」与「修订挤出旧规则」，双窗口/E2E 验证体检阻断 |
| 独立复审 P2-3 / P3-3 及文档漂移：自动保存、rule 阈值、`verify-standards` 预算、两栏编辑、预算 UI 等描述与实现不符 | 文档先于实现/审阅变化 | 以冻结代码与实测为准逐项更正 README / CHANGELOG / ARCHITECTURE / SECURITY / ACCEPTANCE / 截图 README / iteration；删除「自动保存」，明确显式保存、rule > 120 告警 / 超 240 截断，`verify-standards` 不做预算模拟 |

### 已知边界（如实写明）

- 同步与提示词注入需要 DSH 宿主；脱离宿主的面板不能单独作为网页使用。
- 不做 GitHub App / 组织级强制策略：本插件是「团队共识」工具，不是权限系统。
- GitHub 轮询最小 15 秒；DSH 或系统休眠期间不轮询，恢复后立即核对一次（不补跑中间多次）。
- 令牌只在本机 DSH profile 配置 / 插件存储里；没有服务端代管，也不会上传到本仓库。
- 主题跟随 DSH 宿主：插件读取 `--dsw-alias-bg-base` 的亮度并设置 `data-theme`。本机验证实例是**浅色 DSH 宿主**（实测 `--dsw-alias-bg-base: rgb(255, 255, 255)`），因此 v4 / v5 / v6 / v7 的全量截图是浅色主题；深色主题保留为默认令牌、系统偏好回退与源码/构建契约级检查，v5 / v6 / v7 未重新采集深色实机截图。v8 起在真实宿主中通过 `emulateMedia({ colorScheme })` 主动切换系统配色并重新探测主题，最终 18 张截图覆盖暗色 1440 / 390 与浅色 1440。
- 团队成员必须对标准仓库有读权限；同步使用 `Contents: Read` 即可，审阅室读取 PR 另需 `Pull requests: Read`（及仓库权限模型允许读取 PR 的权限）。创作工坊提 PR 需要 `Contents: Read and write` + `Pull requests: Read and write`；审阅室合并 / 关闭还需要写权限与清理受管分支的权限。只读 token 可浏览、写草稿、校验、查看门禁，但提交 / 合并 / 关闭会明确报权限错误。
- 插件只创建 PR、合并 / 关闭**受管分支上同仓开放 PR**，从不自动合并 / 自动关闭，不批准 PR、不修改分支保护；PR 的评审、CI 与分支保护仍由 GitHub 治理。私有仓库在 GitHub Free 计划下不能强制分支保护，治理需依赖 CODEOWNERS / CI / 评审文化。
- 真实 PR 流程（创作工坊 PR #1–#2；审阅室 PR #3–#8）在本次发布前真实走通并合并 / 关闭；终态 8 个 PR（5 merged / 3 closed / 0 open），远程仅 `main`（`bb852c20ad3eea5465ac1db7680272f5a6f4f95e`）。`e2e-authoring.mjs` 为避免污染仓库，不自动创建 PR，只验证草稿与校验链路。GitHub 写路径由集成测试、33 项审阅测试 + 真实 PR 证据共同覆盖。
- 草稿与 PR 提案元数据落本机 `state.json`，不同 DSH profile / 系统账户之间不共享草稿。
- v5 草稿采用**显式保存**（编辑后离开会提醒未保存；提交 PR 前自动落库），没有自动保存；双窗口冲突 E2E 在同一 profile 的两个真实页面间进行，跨设备并发由 GitHub PR 评审与合并冲突处理兜底。
- 发布体检的常驻预算模拟只覆盖 `activation: "always"`；`matching` 规则的场景预算与实时工作区相关，无法在编辑时静态承诺一定纳入（过紧的 `contextualMaxChars` 下仍可能按优先级被省略），`manual` 不进入提示词、不占用预算。
- v4/v5 的移动端验收宽度是 390 / 768；更窄的折叠屏或 200% 缩放未纳入自动断言，但容器查询可在任意宽度布局。
- v4–v7 截图采集自浅色 DSH 宿主主题（`data-theme="light"`）；深色主题在 v4 之前是设计基线，v4 加入浅色令牌后未再做全量深色实机截图，v6 / v7 同样只做令牌与构建契约验证。v8 的 18 张截图同时包含暗色 1440（13 张）、浅色 1440（2 张）与暗色 390（3 张）。
- 流程桥依赖 DSH 会话里的 `sessionId` 与已安装的 `deepseek-flow` 插件（`dflow/allFlows` / `dflow/put` / `dflow/activate`）。验证 profile 同时装载二者；只装 Onboard Sync 的 profile 可正常使用同步 / 注入 / 创作工坊，但流程桥只能预览、复制、导出，不能导入。
- 流程桥把流程写入**当前 DSH 会话**的 DeepSeek Flow 存储；不创建跨会话共享流程，不自动运行流程。E2E 只读回导入后的流程并调用 DSF 求值器验证分支，不执行任何流程步骤。条件门 `verify` 依赖 Agent 输出 JSON 布尔值；若模型不遵守输出格式，DSF 的求值可能得到 `missingInputs` / 非预期布尔，需在流程运行中按 DSF 的错误提示处理。
- 流程桥导入的 flow 留在 DSF 会话存储中，刷新页面后由 `allFlows` 重新识别，不写入插件 `state.json`；删除 / 清理需在 DeepSeek Flow Studio 中操作。不同 profile / 会话之间不共享导入的流程。
- `e2e-bridge.mjs` 的 DSF 状态探测先走真实 `dflow/allFlows`，第 8 组用 Playwright 路由拦截该 RPC 返回失败来模拟「DSF 不可用」（不卸载真实插件），验证按钮禁用、提示、导出 / 复制可用与恢复；真实 Flow Studio 画布在 0.345 适配缩放下边标签较小（约 4px 高），节点数与标题可读；应用内拓扑图正常尺寸可读。E2E 用 `flow_evaluate` 的同一求值器核验条件门，不经过模型工具通道直接调用 `flow_evaluate` 工具本身。
- 审阅室只管理 GitHub PR（不开 issue、不直接审 commit、不 revert / reopen、不改分支保护、不提供搜索框）。**合并**要求：同仓 + `onboard/*` 受管分支 + base 为默认分支 + 非 draft + 有 `headSha` + GitHub 未报告不可合并（`mergeable !== false`）；可合并性未知（`null` / 未返回）不阻断合并，但提醒并由 GitHub 在合并请求时复核。**关闭**要求：同仓 + 受管分支 + 开放 + 有 `headSha`；draft 或非默认 base 的受管 PR 不可合并，但可由作者显式关闭。README / CI / 脚本改动必须回 GitHub 常规流程，这是刻意的权限边界。
- 审阅室合并固定为 squash，不提供 merge commit / rebase；队列最多 40 个 PR，开放 PR 摘要最多 8 个（其余点开详情时计算），不做分页。分支清理失败提示「受管分支未能自动清理，可在 GitHub 手动删除」，不自动重试；合并后的刷新失败由调度器按同步间隔再次尝试，归档动作只保留「刷新快照」，不提供合并结果的手动重试按钮。真实 E2E 使用夹具 JSON（`ONBOARD_E2E_REVIEW_PRS`）并要求 `ONBOARD_E2E_REVIEW_WRITE=1` 才执行写入，否则拒绝运行，避免误写日常仓库。
- 审阅室的合并 / 关闭 E2E 未覆盖：双标签页同时合并、GitHub 限流 / 5xx 下队列重试细节、合并成功但刷新失败 / 分支清理失败 / `mergeable` 未知时 UI 的自动化断言（Host 返回值由 `test/review-host.test.mjs` 覆盖，UI 失败态由 `v7-reviewer` 的浏览器层 RPC 拦截探针 probe9 对合成数据验证，不是 E2E；smoke 未新增 v7 源码契约）、390 视口下模态 / Toast 的命中测试、冷加载延迟与长 diff 横向滚动的人工检查（长 diff 在 diff 容器内横向滚动）。真实写路径只在 `onboard-verify` profile 验证，桌面 profile 不做真实写入。`docs/screenshots/v7` 为浅色主题；深色只做令牌对比度与契约级验证。
- 体检只做一次只读仓库探测（metadata / tree / manifest / 权限 / rate limit），不检查 GitHub Actions、分支保护、CODEOWNERS 或 CI 状态，不验证 token 的写权限（只反映 GitHub 返回的 `permissions` 位）；不做后台定时体检、诊断修复或自动修复。最近一次报告只在 Host 进程内存（`lastDoctorReport` / `lastDoctorAt`），重启 / 刷新验证实例后 diff 归零重新开始；报告 diff 只比较同一进程内连续两次报告。
- 体检的探测失败分支（401 / 403 / 404 / 截断 / 限流）、`restoredFrom` 警告、报告 diff 由单测 / Host 测试覆盖；E2E 走的是真实全绿、真实退步、真实恢复全绿路径，没有在浏览器里模拟 GitHub 5xx。
- 本机快照不是远端备份、不加密、不跨设备同步；卸载插件 / 清理 dataDir 会丢失。导入只校验结构、大小与仓库，不验证内容真实性或与 GitHub 的一致性；导入后恢复只是本机工作副本，`etag` 置空并带 `restoredFrom`，下一次同步（手动、定时或重启后）会重新向远端校验。若在恢复后、同步前退出，下次启动会从恢复的缓存 + `restoredFrom` 标记继续并提示未远端校验；下一次成功同步后标记清除。
- 快照上限 24 条 / 仓；自动捕捉与恢复前存档在满仓时不挤占受保护快照（跳过并记录）；显式创建 / 导入在满仓时清理最旧一条并返回 `evicted`；用户可删除包括基线在内的任意快照，删空后本轮不会自动重建基线（下一次有内容变化时新增自动快照，重启或手动创建可重新建立基线）。跨仓 / 坏 JSON / 超 3 MiB / 重复 id / 满仓清理的边界由单测与 Host 测试覆盖，不在浏览器 E2E 逐一走；E2E 覆盖跨仓真实上传路径以及完整创建 / 导入 / 恢复 / 退步 / 恢复 / 清理链。
- v9 团队洞察是**本机、单 profile 的行为观测**，不是团队遥测、不做跨设备同步、不上传 GitHub。它只统计真实系统提示词组装产生的注入（`text.length`、只含本次真正进入 combined prompt 的 always / matching 标准）与 `onboard_list` / `onboard_get` / `onboard_search` 的成功调用；`onboard_sync`、RPC、页面预览 / 注入实验室 / 体检 / 流程桥 / 审阅室、模型对工具结果的后续推理、人工阅读 GitHub 都不计入。`promptRenders` 是提示词组装次数（不是会话数或独立用户数）；`avgPromptChars` 是四舍五入的平均字符数；覆盖六态是「本机最近真实使用」的行为代理，不等于团队培训结论；质量信号为启发式建议；十四天按 UTC 日切；工作区显示去协议 / 归一化标签，ledger 与导出可含真实本机 cwd 路径（不要公开分享台账 / 报告）；事件上限 40、工作区 24、日桶 14、单标准工作区 12，更早数据被截断。重置不可撤销、不触发同步、不影响标准 / 设置 / 缓存 / 草稿 / 快照。导出在浏览器端生成，含标准标题、覆盖、命中计数与工作区，不含 prompt 文本、检索词、模型输出、token 或会话内容。
- v9 的 `e2e-insights.mjs` **仅用于独立验证 profile**：它会重置本机洞察台账，并向「同频 Onboard Sync 插件验收测试」会话发送一条真实测试消息，依赖模型按提示调用 5 次 `onboard_*` 工具（实测一次通过；模型行为不是确定性的，若未触发工具则脚本失败而不是伪造数据）。脚本结束时不会删除播种后的台账（`recent` 11 条、含 `D:/agent working` 路径）与 reset / seed 两条活动；不会修改标准仓库、团队设置、规范缓存、草稿或快照历史。空 / 损坏台账、上限、六态优先级、预算省略、重复 / 空 id、检索未命中、质量启发式、Markdown 安全转义由 18 项纯函数测试覆盖；真实 Host 接线、预览不计数、重置落盘、原子写 / 损坏备份 / 重启读回、reset 两阶段写失败回滚与 R10 并发 reset / 防抖 flush 串行化由 8 项 Host 测试覆盖。未在浏览器 E2E 中穷举：24 工作区 / 14 天 / 40 事件与 24 条快照的上限、坏文件、真实跨午夜 / 跨天翻转、浏览器关闭后的自动刷新 tick、多个工作区的真实切换；这些边界由单测、Host 测试和独立大型夹具（15 项）分别覆盖一部分，未覆盖部分仍是边界。`e2e-insights-race.mjs` 单独覆盖静默重载 / 重置并发（12 项）：它在已有播种台账上挂起一次真实刷新响应，确认真实重置后释放旧响应，断言页面与磁盘保持空态；结束时台账为空，归档须再运行一次 `e2e-insights.mjs` 播种。390 是桌面浏览器模拟视口；不做像素级截图基线；视觉结论以 `v9-reviewer` 的独立走查为准，不把自动布局断言写成审美结论。
- v9 的 E2E 在真实 DSH 中覆盖 11 视图 × 6 视口（99 项）与洞察 10 组（112 项），另有 R09/R10 并发探针 12 项与独立大型夹具 15 项，但未重跑 `e2e-review.mjs` 的真实写路径（v9 未改任何 GitHub 写接口 / 审阅室逻辑；50 项证据沿用 v7 冻结轮）；`e2e-authoring`、`e2e-bridge`、`e2e-doctor` 均在 v9 最终构建上回归通过（流程桥 / 体检在连续跑批中出现过一次 `ERR_CONNECTION_CLOSED` 瞬时错误，单独重跑全绿，已如实披露）。复现 `e2e-insights` 需要干净地重启验证实例（或可识别的验收会话和模型可用）；seed 需要真实模型工具循环，与 `e2e-doctor`、`e2e-insights-race` 一样应当串行执行，不要并发运行会改台账或快照的脚本；race 之后须再跑一次 insights 恢复播种终态。
- v8 的 E2E 在默认设置下恢复快照（恢复历史设置 / 在飞同步 abort 分支由代码审阅确认，未单独自动化测试）；真实 GitHub 写路径沿用 v7 冻结轮（PR #7 / #8），v8 没有任何 GitHub 写接口或 UI 动作，因此未重跑 `e2e-review.mjs`。
- v8-reviewer 的独立检查范围（截帧、布局、RPC 行为、文档核对）以 [v8 复审记录](iterations/reviews/v8.0.0.md) 为准；E2E 未逐屏走查 1180 / 768 / 900，v8 的响应式矩阵由 1440 / 390 实际截帧 + 容器查询规则与既有 v7 矩阵回归共同覆盖。- v10 的场景配方只影响本机自动注入，不是团队级强制策略；配方与报告都不同步到其他设备或成员。预设的标签映射是启发式，可能漏选 / 误选；未选中的标准不会出现在自动注入，但模型仍可按需通过工具读取全库，因此“未选”不等于“不可见”。`recipes.json` 不加密。删除激活中配方会回退全局。写失败 / 慢写 / `stop()` 等待由 Host 测试（`test/recipes-host.test.mjs` 7 项，含 R16）与故障注入验证：先落盘成功再提交内存与活动，失败保留旧文件、旧内存与活动一致性；**不是真实断电 / 跨进程崩溃测试**。
- v10 的交付健康三态由本机已知事实派生：「可以交付」不是发布质量保证、不验证标准语义、不代表 GitHub 分支保护 / CI 状态；没有体检记录不会报 ready，`attention` 可包含多种需要人工确认的原因。真实体检 `pass` 驱动 `ready` 的整页视觉状态未在归档浏览器 E2E 中重跑（由 `test/delivery.test.mjs` 覆盖；E2E 按当前内存报告分支断言）；归档轮覆盖未体检 `attention`、筛选与报告交互。报告表格外的短标签只按纯文本处理，不声明为完整 Markdown 消毒器；报告与 Markdown 不加密，分享前需自行审查。
- v10 的 E2E 未重跑 `e2e-authoring`、`e2e-bridge`、`e2e-doctor`、`e2e-insights-race` 与真实 GitHub 写路径。**R12 改了流程桥 / 创作工坊的提示词与界面，相关专属浏览器 E2E 仍未在最终构建重跑**（单测 232 含 flow-bridge 15、authoring 13、authoring-host 9、prompt 10；smoke 通过；不把 v9 记录冒充 v10 复测），列为残余风险。洞察回归 112 项在停用全部配方后的全局口径下重跑，未覆盖“激活配方时洞察覆盖应等于配方有效计数”的浏览器路径（Host 测试与顶栏 E2E 覆盖有效计数并断言 insights 口径）；`e2e-insights` 不自带停用配方步骤，复现前须手动停用或通过 RPC。四组布局探针只检查可见文本 `<11px` 数量、容器滚动宽度与导航项数，不等同于逐元素对比度 / 读屏器 / 像素回归审计。
- v10 的 390 / 浅色截图与 `ready` 的缺失、真实跨设备共享、磁盘写失败 / 断电、多种浏览器均未做真实验收；归档的 `ready` 判定与写失败仅由单测 / Host 测试证明。v10 的“设计 tokens / 对比度”沿用既有体系，没有新增自动化对比度扫描或视觉回归基线。R12 未做真实 token 计量：减少的是每条自动注入只出现 ≤160 字符英文 `prompt`（不含中文标题 / 规则正文），不宣称具体 token 百分比；ASCII 字节数可能多于中文。

---

## 4. 每次迭代的 Definition of Done

一个版本只有同时满足以下条件才允许打 tag：

1. 核心测试、客户端烟雾测试全部通过；
2. 最新构建已安装/加载到独立验证 profile，并由真实宿主端到端脚本验证（`e2e.mjs` + 涉及作者域时 `e2e-authoring.mjs` + 涉及流程桥时 `e2e-bridge.mjs`，且真实 DSF 插件在场 + 涉及审阅室时在一次性夹具上以显式 opt-in 运行 `e2e-review.mjs` + 涉及体检 / 时光机时运行 `e2e-doctor.mjs` + 涉及场景配方 / 交付健康时运行 `e2e-recipes-delivery.mjs` + 涉及团队洞察时在无激活配方下运行 `e2e-insights.mjs`，涉及并发读取 / 重置边界时再运行 `e2e-insights-race.mjs` 并复跑 `e2e-insights.mjs` 恢复播种终态）；
3. 独立 reviewer 的 P0 / P1 清零，P2 有明确处置或剩余项说明；
4. `CHANGELOG.md`、`docs/iterations/vX.Y.Z.md`、复审记录、版本号（`package.json` 与 `PLUGIN_VERSION`）齐全；
5. 在真实 DSH 中留存至少一组最终截图或可复现脚本；
6. 提交、打 tag、推送 `main`；GitHub 仓库可见性与克隆可用性单独复核。

---

## v11.0.0 验收说明（2026-12-23）

v11 是**纯客户端界面迭代**：新增两级导航、首屏减负与运行时 i18n，不改 Host、RPC、提示词或 GitHub 写路径。因此验收口径以「单测 + smoke + 真实 DSH 13 个导航项 × 中英文走查 + 真实导出 / 剪贴板 / 下载」为主，**没有重跑** v10 及更早的 `e2e*.mjs`（它们的选择器与断言基于旧的 13 项平铺导航和旧文案），不把旧通过计入 v11。

- **自动化**：`node --test test/*.test.mjs` **268/268 PASS**（v10 基线 232 全部保留；新增 `i18n.test.mjs` 5、`activity-i18n.test.mjs` 7、`host-delivery-i18n.test.mjs` 6、`host-insights-i18n.test.mjs` 18；`recipes-host` 的交付版本断言改为 11.0.0）。`node scripts/client-smoke.mjs` PASS（1,381 字面 `ob-*` class + 15 动态前缀；bundle rev `257744a46946`）。
- **构建**：`lib/client.js` 1,744,224 B / sha256 `5cb3417405d53bf127e3b86fd0d19a939966b36bee6d8256c84d75490203a385`；`lib/index.js` 432,882 B / sha256 `84f8378c6b4a6e991acdf8d4bee45a03ba46c4e7cd8c399dcdc430e183fa3c6b`；`package.json` 与 `PLUGIN_VERSION` = `11.0.0`；seed 11 条。
- **真实宿主走查**（独立 profile `onboard-v11`，`DSH_HOME=.tmp/v11-home`，端口 56881，真实私有标准仓库 `kanghelyu/dsh-onboard-sync-standards` @ `051c500`，1440×900，Playwright + Edge）：
  - 英文宿主（`en-US`）：13 个导航项全部英文；Overview / Activity / Authoring / Review / Doctor / Settings 的可见 CJK = 0，其余只剩标准标题、规则正文、仓库 / 工作区数据；13 个视图 overflow 0 / 超宽 0；无 pageerror。
  - 中文宿主（`zh-CN`）：13 个导航项保持简体中文，无英文界面回退。
  - 最终构建下两种语言侧栏页脚均显示 `v11.0.0 · Onboard Sync`；`entry.jsx` 订阅宿主 locale 变化并重渲染（标签 `label()` 实时取语言）。
  - 真实导出：Team Insights「Export Markdown」下载 2,666 字符英文报告（CJK 仅规范标题），「Copy Markdown」2713 字符与之一致（换行差异）；Delivery Health / Doctor 的复制与下载为英文；均由 `host-insights-i18n` / `host-delivery-i18n` 的单测与真实浏览器验证。
  - 覆盖范围限制：走查只看英文 1440 桌面；中文轮只核对 13 个导航项与中文不回退，不重复跑导出；未做 390 响应式、浅色主题、对比度扫描、读屏器或像素回归（v11 未改响应式断点与主题令牌，但新导航折叠按钮与两组间距没有 390 实拍）。公开资料仅说明这一限定，不宣称 v11 已通过 v10 的全视口矩阵。
- **数据与隐私**：英文层全部为客户端确定性映射，不调用模型、不发送内容、不新增网络请求；不读取或写入宿主设置；标准标题 / 规则正文 / 路径不翻译。Host / 存储 / token 路径未改。
- **未验证边界**：非 `zh*` 的所有语言统一英文（未逐语言验证）；DSH 宿主若不提供 locale 服务则回退英文（代码路径，未在真实宿主构造该故障）；实时切换：`i18n.js` 的 `setLanguage` / `onLanguageChange` 由单测覆盖，`entry.jsx` 对宿主 `locale.subscribe` 的订阅与 `key={lang}` 重渲染接线经代码审阅、最终构建的双语页脚核对；完整 DSH 设置页内的实时切换动作未由自动化驱动；未做人工母语审校。

---

## v11.1.0 验收说明（2026-12-24）

v11.1 是 v11.0.0 发布后按用户反馈做的**界面减负复盘与英文打磨**，仍为纯客户端迭代：最后加载 `src/client/styles-simplify.js`、新增 `countUnit()` 并接入视图 / Host 文案英文渲染、页头改为名词标题；唯一 Host 改动是 `PLUGIN_VERSION = "11.1.0"`，不改 RPC、工具、提示词或 GitHub 写路径。验收口径为「269 项单测 + 客户端 smoke + 真实 DSH 13 个导航项 × 中英文桌面 / 英文 390 走查 + 实拍文本审计」；旧版 E2E 未重跑、不计入通过数。

- **自动化**：`node --test test/*.test.mjs` **269/269 PASS**（v11.0 的 268 项全部保留；`i18n.test.mjs` 新增 `countUnit` 1 项；`recipes-host` 交付版本断言更新为 11.1.0）。`node scripts/client-smoke.mjs` PASS（1,367 字面 `ob-*` class + 15 动态前缀；bundle rev `91924742cd2f`）。
- **构建**：`lib/client.js` **1,757,885 B** / sha256 `7770dcfe6591e2fd26d5a7151d05258bc2edc914b44d67e79095fb9696dce39b`；`lib/index.js` **432,882 B** / sha256 `89dd99f7505834ac9b47ad013e048605aa873c27eaafc2d6f7bbc656ce231f63`；`package.json` 与 `PLUGIN_VERSION` = `11.1.0`；seed 11 条。日志 `.tmp/final-v11.1-{unit,build,smoke}.log`。
- **真实宿主走查**（独立 profile `onboard-v11`，`DSH_HOME=.tmp/v11-home`，端口 56881，真实私有标准仓库 @ `051c500`，最终实例 `.tmp/server-v28.log`，1440×900 + 390×844）：
  - 英文（`en-US`）13 个导航项全英文：CJK 总数与分页为 Overview 0、Standards 25、Recipes 10、Activity 0、Authoring 0、Review 0、Bridge 11、Injection 13、StandardFlow 11、Insights 12、Delivery 1、Doctor 0、Settings 0；除规范标题 / 规则正文 / 路径等工作区数据外无界面中文；13 个视图 overflow 0 / 超宽 0。
  - 中文（`zh-CN`）13 个导航项保持中文、各页 CJK 25（共 325），无英文界面回退；两种语言页脚均显示 `v11.1.0 · Onboard Sync`。
  - 390×844 英文移动视口 13 个视图 `missing:false`、overflow 0 / 超宽 0，覆盖条 / 结论条 / 配方条单列，图例完整展开；截取洞察 / 交付 / 配方 3 张移动实拍。
  - 终版 15 张实拍归档 [`docs/screenshots/v11.1/`](screenshots/v11.1/)（11 张英文桌面 + 1 张中文总览 + 3 张 390 移动），`screenshots.json` 声明 8 张商店截图。
- **英文残留与文本审计**：`.tmp/text-en11.out.txt`（316 行）；7 行含 CJK，全部为规范数据（其中 1 行非标题数据为团队洞察建议引用的中文标准标题）；`1 items / 1 renders / 1 records / 1 updates / 1 prompt injections / 1 active sessions / 1 local snapshots` 等单复数残留 0（`.tmp/audit-final.out.txt`）。`i18n-en.js` 2,007 条，其中 1 条值因键本身是含中文占位符的 JSON 示例而带 CJK，值本身已英文。
- **两轮 review（自审，非独立第三方）**：第一轮在真实 DSH 中走查中英文桌面与 390 视口、逐页核对可见英文文本并重拍截图，据观察修掉移动端图例裁切、深色对比度与可见英文残留（`i18n-en` 于 08:40 改写计数标签，如 `Standards: N`、`Matches: N`、`Changes: N`）。用户追加「最好带两次review」后，第二轮从冷构建重走全部 13 个导航项并扫描实拍文本，发现并修掉 `1 prompt injection / 1 tool call`、`1 records / 1 updates / 1 items` 等残留（`countUnit` 接入 12 个视图与 `host-delivery-i18n.js`，08:52），随后重建、重走、复跑 269 项单测 / smoke / 文本审计并重拍终版截图。
- **发布产物**：`release/dsh-onboard-sync-11.1.0.tgz` 617,873 B / sha256 `b48b8746cf1ae2db4d15fd0f726213b4e9986cc10f388fa0f9647152146b48a0`，24 文件；解包已核对包内 README / CHANGELOG 与发布提交一致。
- **已知边界**：v10 及更早 `scripts/e2e*.mjs` 未重跑、不计入 v11.1；本版未真实点击 Export / Copy Markdown 下载（v11.0 已实测，v11.1 的导出英文与单复数由 `host-insights-i18n` / `host-delivery-i18n` 单测覆盖）；390px 只拍英文、未做其它宽度 / 读屏器 / 完整 WCAG 量化 / 母语审校 / 像素回归；部分次要控件（标签 chip、文本按钮、开关等）低于 40px，仅主操作（配方激活、交付复制 / 下载）保持 40px；两轮 review 均为自审；npm 发布时曾因 2FA 暂缓，后于 2026-12-24 用户确认后发布 `dsh-onboard-sync@11.1.0` 与 `deepseek-flow@0.12.0` 并完成安装验证（发布后补记，见 [iterations/v11.1.0.md](iterations/v11.1.0.md) §5），发布包内的 README 是打包时快照。完整说明见 [iterations/v11.1.0.md](iterations/v11.1.0.md) §4。

---

## v11.2.0 验收说明（2026-12-24）

v11.2 是 v11.1.0 发布后按用户复核反馈做的**视觉重塑与双语一致性**迭代（Forest Studio）。仍为纯客户端迭代：唯一 Host 改动是 `PLUGIN_VERSION = "11.2.0"`，无新增 RPC、工具、提示词、网络请求或 GitHub 写路径。验收口径为「269 项单测 + 客户端 smoke + 真实 DSH 中英文桌面各 13 视图 + 中英文 390px 各 13 视图走查 + 界面文本扫描 + 独立 UX 评审与独立发布审计」；旧版 `scripts/e2e*.mjs` 未重跑、不计入通过数。

- **自动化**：`node --test test/*.test.mjs` **269/269 PASS**（v11.1 的 269 项全部保留；`i18n.test.mjs` 增补 `stripBilingualPrefix` / `zhText` 断言）。`node scripts/client-smoke.mjs` PASS（1,393 字面 `ob-*` class + 15 动态前缀；bundle rev `088a120a1aec`）。`test/recipes-host.test.mjs` 的交付版本断言更新为 11.2.0。日志 `.tmp/final-v11.2-{unit,smoke,build}.log`。
- **构建**：`lib/client.js` **1,798,028 B** / sha256 `e8f5bab87779726a24abd31fb289fd409be73a7b1bbf1c05531649ebc5d1519a`；`lib/index.js` **432,882 B** / sha256 `c25013c055385bf22126b87d8d130683568683fc8a3cd613c60c354626250233`；`lib/client.rev = 088a120a1aec`；`package.json`、`package-lock.json` 与 `PLUGIN_VERSION` = `11.2.0`；seed 11 条。`src/host/**` 仅 `PLUGIN_VERSION` 一行变化；`lib/index.js` 与 v11.1 同尺寸（Host 逻辑零变化）。
- **真实宿主走查**（独立 profile `onboard-v11`，`DSH_HOME=.tmp/v11-home`，端口 56881，真实私有标准仓库 `kanghelyu/dsh-onboard-sync-standards` @ `051c500`，11 条标准，验证实例 `.tmp/server-v30.log` → UTF-8 转存 `.tmp/server-v30.utf8.log`，Playwright + Edge，1440×900 + 390×844）：
  - 英文（`en-US`）桌面 13 导航项全部走查通过：13 视图 overflow 0 / 超宽 0，`rootSW/CW` 正常；界面文案英文，可见 CJK 25 / 10 / 11 / 13 / 11 / 12 / 1 等均为规范标题、规则正文、仓库 / 工作区 / 报告数据；Authoring 的 6 个 CJK 来自中文宿主下创建并保存的测试草稿（`未命名规范` / 草稿正文），属工作区数据，不是界面文案。
  - 中文（`zh-CN`）桌面 13 视图全部中文、overflow 0 / 超宽 0；每页 CJK ≥25（采样窗口内为顶栏 / 导航中文），无英文界面回退。`.tmp/zh-latin.mjs` 残留扫描只有技术标识符（`SYNC`、`Agent`、`prompt`、`repo` 等字段 / 数据）与 DeepSeek Flow 生成并写入的用户工作流数据（节点标题如 `Receive task`）；`zh-latin-3` 人工复核后无未翻译界面标签。
  - 桌面走查末尾两条 `Failed to load resource: 404` 已定位：验证实例未安装 DeepSeek Flow 时 `POST /api/dflow/allFlows` 返回一次 404（一次 HTTP 响应被控制台记成两条），流程桥正常降级为“桥不可用”；不是插件资源或界面错误，移动走查 `ERRS []`。证据 `.tmp/walk-diag.out.txt`。
  - **390×844**：英文 13 视图 `missing:false`、overflow 0 / 超宽 0、`rootSW/CW 383/383`、`ERRS []`；中文 13 视图同样 overflow 0、offenders 0、`ERRS []`。中文总览高 1517px（hero 316px，h1 27px / 321px 宽）；体检移动页由 1446px 收紧到 **1228px**；其余页面见 `.tmp/mobile-zh-r11.txt`。英文移动截图归档 3 张（总览 / 场景配方 / 体检）。
  - 走查覆盖与限制：只测 Edge 桌面 1440 + 390；未重测 1280 / 平板 / 暗色全量；未做读屏器 / 对比度量化 / 像素回归；旧 E2E 未重跑。
- **双语一致性（`src/client/i18n.js`）**：新增 `stripBilingualPrefix()` —— 仅当 ` / ` 前的英文前缀含 ≥2 个 A-Z 时在中文态剥去前缀；`01 / 渲染`、`02 / 邀请` 等数字索引保留；新增 `zhText()` 将中文源 key 中的 `system prompt` / `prompt` / `always` / `matching` / `rule` 等英文术语显示为「系统提示词 / 提示词 / 常驻 / 场景 / 规则」。英文渲染仍走 `EN[key]`，英文表从 2,007 增至 **2,052** 条（+45：新增步骤 / 门禁 / 流程 / 注入 / 交付 / 创作 / 导航等文案；`Slash` 键与中英结构对齐）。新 `stripBilingualPrefix` / `zhText` 由 `i18n.test.mjs` 守护，所有动态前缀（`N 条标准` 等）仍由 `t()` 处理。
  - 界面中英结构对齐：总览 hero / 统计 / 预算 / 最近动态；场景配方、团队洞察、交付健康、体检、规范库恢复深林 hero 与单一页头；创作工坊步骤与模板名、流程桥节点 / 门禁、注入实验室层名与状态、交付步骤全部走 `t()`；英文作者页重复的硬编码眉题与 `DRAFTS / DRAFTS` 等已消除；`data-lang="en"` 时隐藏双语前缀的 `.ob-eyebrow__zh` 仅作样式辅助，中文源不改。
  - 数据不翻译：标准标题 / 规则正文 / 草稿正文 / 仓库 slug / 生成的工作流节点 / 技术标识符保持原样；中英切换不写设置、不触发同步或 GitHub。
- **视觉与响应式**：新增最后加载的纯 CSS 覆盖层 `src/client/styles-refresh.js`（723 行 / 43,192 B），保留 v11 两级导航；浅色 token 仅作用于 `.ob-root[data-theme="light"]`，深色沿用原 token；总览 / 配方 / 洞察 / 交付 / 体检 hero，规范库三列卡片（≥1320px），胶囊筛选与纸面；`@container ob` 在 760 / 640 / 600 / 560px 压缩 hero、隐藏装饰环与重复说明、收紧间距，恢复交付页体检入口与移动端步骤编号。中文洞察数字索引由 v11.1 的英文前缀 `01 /` 恢复为 `01 / 渲染` 等（终版 `088a120a1aec` 唯一相对截图构建 `97296b0d81c2` 的差异）。
- **独立评审（非自审）**：`docs/iterations/reviews/v11.2.0-ux.md`（ux-reviewer）最终结论 **PASS — no remaining P1; ship it**；首轮 P1（移动交付页体检入口丢失、hero / 页头中英混排、过小字号、移动体检 hero 过高、首屏效率）已逐项关闭，剩余 6 条非阻断项记录在案。`docs/iterations/reviews/v11.2.0-release.md`（release-auditor）在 `97296b0d81c2` 上给出 **PASS — clear to ship（0 P0 / 0 P1 / 0 P2）** 并记录 P3（中文数字索引、残留品牌 / 技术英文、未再加载的 `styles-simplify.js`、触控目标边界、容器查询覆盖范围）；数字索引 P3 已在 `088a120a1aec` 修复，终版复核通过，其余如实列为本版边界。两篇评审不替代真实用户验收。
- **发布产物与状态**：`release/dsh-onboard-sync-11.2.0.tgz` 的字节数 / sha256、GitHub Release、插件市场 PR、npm 状态见 [iterations/v11.2.0.md](iterations/v11.2.0.md) §5、[MARKETPLACE.md](MARKETPLACE.md) §7 与 [DELIVERY.md](DELIVERY.md) 顶部更新；`docs/screenshots/v11.2/` 15 张实拍与 `screenshots.json` 8 张商店截图。
- **已知边界**：触控目标（多枚 chip 28–30px、图标按钮 34px、清除按钮 21×21px、交付页文本链 125×27px）；8.5–9.5px 装饰性小字（洞察环心 / 图例、总览 kicker）；移动洞察 hero 约 520px；`.ob-root` 的 `@container ob` 把 232px 侧栏计入容器，1280px 等中间宽度未验证；深色主题未全量重走、未归档暗色截图；未重跑旧 E2E（含真实导出 / 下载点击与 GitHub 写路径）；英文创作页的 6 个 CJK 为中文测试草稿数据；中文界面保留品牌式 `TEAM STANDARD FLOW`、`BODY DIFF`、设置高级表单字段、致命启动错误页 `CONNECTION LOST` 等少量技术 / 品牌英文。完整清单与证据见 [iterations/v11.2.0.md](iterations/v11.2.0.md) §4。
