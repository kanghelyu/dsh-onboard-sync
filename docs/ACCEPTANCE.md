# 验收手册

这份文档回答三个问题：**凭什么说它能用、凭什么说它好看、以及每次迭代怎样重新证明这两件事。**

原则只有一句：**在真实 DSH 里跑，而不是在单元测试的想象里跑。**

---

## 1. 四道自动化闸门

| 闸门 | 命令 | 证明什么 |
| --- | --- | --- |
| 核心与集成契约 | `node --test test/*.test.mjs` | 解析 / 校验 / 预算 / 提示词渲染 / 同步状态机 / GitHub 协议 / 本地覆盖 / 工具返回结构 |
| 客户端真实渲染 | `node scripts/client-smoke.mjs` | 构建产物能在 DSH 的 React 运行时里加载、注册 slot、渲染出 8 个视图、CSS 类全覆盖；v4 响应式/无障碍、v5 创作工坊/预算/模态/竞态与 v6 流程桥源码契约（842 字面类 + 12 动态前缀） |
| 构建 | `node scripts/build.mjs` | Host / Client 可构建，seed 与标准仓库 schema 有效 |
| 真实宿主端到端 | `node scripts/e2e.mjs` | 在运行中的 DSH Web GUI 里驱动插件：八视图布局、键盘焦点、inert、命令面板、剪贴板失败降级、紧凑导航 |
| 创作工坊浏览器验收 | `node scripts/e2e-authoring.mjs` | 在真实 DSH Web GUI 里走模板 → 非法校验 → 合法填写（含真实常驻预算模拟）→ 保存 → 重载持久化 → 双窗口乐观锁冲突 → 预览 → 390px → PR/删除真模态键盘语义 → 活跃 Toast 不遮挡 → 自清理（34 项） |
| 流程桥浏览器验收 | `node scripts/e2e-bridge.mjs` | 在同时装载真实 `deepseek-flow` 的 DSH Web GUI 里，把标准编译成流程 → 校验结构与预算 → 导出 JSON → 导入当前会话并激活 → 在 Flow Studio 确认画布 → 从真实 DSF 会话存储读回流程并用 `flow_evaluate` 同一求值器验证条件门 true/false → 再次导入更新 revision → 拦截 `dflow/allFlows` 模拟 DSF 不可用（导入禁用、导出仍可用、恢复）→ 线性模式 / 超限 / 空选择与 390px 步骤视图（64 项 / 9 组） |

`node scripts/verify-standards.mjs` 另外验证内置 seed 与团队仓库是否符合 schema（不通过则拒绝写入）。

### 真实宿主端到端怎么跑

`scripts/e2e.mjs` **只读**，不会改你的团队设置或规范，只做浏览、焦点移动和一次被强制拒绝的剪贴板写入。`scripts/e2e-authoring.mjs` 只创建 **一篇一次性本地草稿**（第二个浏览器页面用于制造真实保存冲突，不创建额外草稿），并在结束时经真实确认界面删除；它不提交 PR、不访问 GitHub、不碰已有草稿/标准/设置。`scripts/e2e-bridge.mjs` 只在当前测试会话里写入 / 激活 **一次性测试流程**（id 为确定性 `onboard-…`，再次运行会原地更新同一个流程，不产生重复流程；脚本不删除它），不写团队仓库、不改标准 / 草稿 / 设置；它要求验证 profile 同时装载真实 `deepseek-flow`。三者都请使用独立验证 profile，不要拿日常 profile 当试验场。真实 PR 流程（创建分支 → 提交 → 开 PR → 合并 → 同步）作为人工/脚本化验收单独留痕，不塞进自动回归里反复写团队仓库。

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
$env:ONBOARD_E2E_SESSION = "可视化项目规范共享与自动同步插件"
$env:PLAYWRIGHT_PATH = "D:/agent working/dsh-deepseek-flow/node_modules/playwright"  # 或 npm i -D playwright
node scripts/e2e.mjs
node scripts/e2e-authoring.mjs
node scripts/e2e-bridge.mjs
```

脚本会依次覆盖：

1. **8 个视图 × 6 个视口**（1440×900、1180×860、1080×860、900×800、768×900、390×844）：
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

v5 的实测环境：Windows / DSH `0.3.0-rc.2` / 独立 `onboard-verify` profile / 真实私有仓库 `kanghelyu/dsh-onboard-sync-standards`（11 条标准；经创作工坊真实提交并合并 2 个 PR）。最终冻结构建 `lib/client.rev = d7ad2cc9ebf4`（`lib/client.js` 683,015 字节；`lib/index.js` 157,328 字节，sha256 `c6c00a80a6a5eaee28b77ddd3a2627d8d09d4c7c5068a372bae3f2eb523f871a`），验证实例 PID 45144；最终创作工坊 E2E 证据见 `.tmp/v5-final-fix3/authoring-e2e.log`（34/34，含动画静止后 390px PR 对话框帧）。截图存于 [`docs/screenshots/v5/`](screenshots/)（46 张）；v4 截图保留在 `docs/screenshots/v4/`。

v6 的实测环境：同上验证 profile，另装载真实 `deepseek-flow 0.11.0`；冻结构建 `lib/client.rev = 425f9ff67233`（`lib/client.js` 788,994 字节，sha256 `fcf2f595bf0536f83793070358ea7f4a72f28dd93c4c1d8ca3cd92deeb727aa7`；`lib/index.js` 188,070 字节，sha256 `eae878f8b5c8dc8002d3c5c2e56967dd248034462dca00dc7f2f2a82f4c8a60b`），验证实例 PID 4740；单测 96/96，`e2e.mjs` 81/81，`e2e-authoring.mjs` 34/34，`e2e-bridge.mjs` 64/64（9 组），定向修复探针 5/5，`client-smoke` 842 字面类 + 12 动态前缀。证据日志：`.tmp/v6-final-fix-main.log`、`.tmp/v6-final-fix-authoring.log`、`.tmp/v6-final-fix-bridge.log`；求值快照 `.tmp/v6-final-fix/bridge/dsf-evaluate.json`；导出快照 `.tmp/v6-final-fix/bridge/bridge-export.json`；截图存于 [`docs/screenshots/v6/`](screenshots/v6/)（47 张）。

### 人工视觉走查

自动化只能证明「没溢出、没裁切、焦点没丢」，不能证明「好看」。v4 / v5 / v6 另做了逐屏人工走查，记录在 [docs/iterations/v5.0.0.md](iterations/v5.0.0.md) 与 [docs/iterations/v6.0.0.md](iterations/v6.0.0.md) 的「视觉走查」一节：1440 下的桌面视图、创作工坊校验 / 预览 / PR 表单 / 开放 / 合并状态、流程桥拓扑 / 步骤 / WORKFLOW.md / 真实 DSF Flow Studio、390 下的创作工坊、流程桥与预览、以及原有模态叠层退化场景。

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
- 主题跟随 DSH 宿主：插件读取 `--dsw-alias-bg-base` 的亮度并设置 `data-theme`。本机验证实例是**浅色 DSH 宿主**（实测 `--dsw-alias-bg-base: rgb(255, 255, 255)`），因此 v4 / v5 / v6 的全量截图是浅色主题；深色主题保留为默认令牌、系统偏好回退与源码/构建契约级检查，v5 / v6 未重新采集深色实机截图。
- 团队成员必须对标准仓库有读权限；同步使用 `Contents: Read` 即可。创作工坊提 PR 需要 `Contents: Read and write` + `Pull requests: Read and write`；只读 token 可写草稿与校验，但提交会明确报权限错误。
- 插件只创建 PR，不合并、不批准、不关闭；评审与合并仍在 GitHub 上完成。私有仓库在 GitHub Free 计划下不能强制分支保护，治理需依赖 CODEOWNERS / CI / 评审文化。
- 真实 PR 流程（两次）在本次发布前人工走通并合并；`e2e-authoring.mjs` 为避免污染仓库，不自动创建 PR，只验证草稿与校验链路。GitHub 写路径由 4 项集成测试 + 真实 PR 证据共同覆盖。
- 草稿与 PR 提案元数据落本机 `state.json`，不同 DSH profile / 系统账户之间不共享草稿。
- v5 草稿采用**显式保存**（编辑后离开会提醒未保存；提交 PR 前自动落库），没有自动保存；双窗口冲突 E2E 在同一 profile 的两个真实页面间进行，跨设备并发由 GitHub PR 评审与合并冲突处理兜底。
- 发布体检的常驻预算模拟只覆盖 `activation: "always"`；`matching` 规则的场景预算与实时工作区相关，无法在编辑时静态承诺一定纳入（过紧的 `contextualMaxChars` 下仍可能按优先级被省略），`manual` 不进入提示词、不占用预算。
- v4/v5 的移动端验收宽度是 390 / 768；更窄的折叠屏或 200% 缩放未纳入自动断言，但容器查询可在任意宽度布局。
- 全部截图采集自浅色 DSH 宿主主题（`data-theme="light"`）；深色主题在 v4 之前是设计基线，v4 加入浅色令牌后未再做全量深色实机截图，v6 同样只做令牌与构建契约验证。
- 流程桥依赖 DSH 会话里的 `sessionId` 与已安装的 `deepseek-flow` 插件（`dflow/allFlows` / `dflow/put` / `dflow/activate`）。验证 profile 同时装载二者；只装 Onboard Sync 的 profile 可正常使用同步 / 注入 / 创作工坊，但流程桥只能预览、复制、导出，不能导入。
- 流程桥把流程写入**当前 DSH 会话**的 DeepSeek Flow 存储；不创建跨会话共享流程，不自动运行流程。E2E 只读回导入后的流程并调用 DSF 求值器验证分支，不执行任何流程步骤。条件门 `verify` 依赖 Agent 输出 JSON 布尔值；若模型不遵守输出格式，DSF 的求值可能得到 `missingInputs` / 非预期布尔，需在流程运行中按 DSF 的错误提示处理。
- 流程桥导入的 flow 留在 DSF 会话存储中，刷新页面后由 `allFlows` 重新识别，不写入插件 `state.json`；删除 / 清理需在 DeepSeek Flow Studio 中操作。不同 profile / 会话之间不共享导入的流程。
- `e2e-bridge.mjs` 的 DSF 状态探测先走真实 `dflow/allFlows`，第 8 组用 Playwright 路由拦截该 RPC 返回失败来模拟「DSF 不可用」（不卸载真实插件），验证按钮禁用、提示、导出 / 复制可用与恢复；真实 Flow Studio 画布在 0.345 适配缩放下边标签较小（约 4px 高），节点数与标题可读；应用内拓扑图正常尺寸可读。E2E 用 `flow_evaluate` 的同一求值器核验条件门，不经过模型工具通道直接调用 `flow_evaluate` 工具本身。

---

## 4. 每次迭代的 Definition of Done

一个版本只有同时满足以下条件才允许打 tag：

1. 核心测试、客户端烟雾测试全部通过；
2. 最新构建已安装/加载到独立验证 profile，并由真实宿主端到端脚本验证（`e2e.mjs` + 涉及作者域时 `e2e-authoring.mjs` + 涉及流程桥时 `e2e-bridge.mjs`，且真实 DSF 插件在场）；
3. 独立 reviewer 的 P0 / P1 清零，P2 有明确处置或剩余项说明；
4. `CHANGELOG.md`、`docs/iterations/vX.Y.Z.md`、复审记录、版本号（`package.json` 与 `PLUGIN_VERSION`）齐全；
5. 在真实 DSH 中留存至少一组最终截图或可复现脚本；
6. 提交、打 tag、推送 `main`；GitHub 仓库可见性与克隆可用性单独复核。
