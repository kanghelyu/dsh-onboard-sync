# 界面截图（v7.0.0）

`v7/` 下 14 张截图来自**真实 DSH Web GUI**（`onboard-verify` profile，真实私有标准仓库 `kanghelyu/dsh-onboard-sync-standards`，11 条标准；同时装载真实 `deepseek-flow 0.11.0`）中的 Playwright 运行，不是设计稿、不是 mock。证据采集自最终冻结构建 `lib/client.rev = 7f2a0e71c7fe`（`lib/client.js` 924,600 字节，sha256 `35830520aa733c2d0e41abf9e6c95c2f5db5aa8182d8b4c7f26479d7ba89c147`；`lib/index.js` 239,039 字节，sha256 `4d4591fff0e5fca7473ba0eb842d2d07a21dedf51c94c39a466df8e2d3ce26a1`），验证实例 PID 42796；采集时 DSH 宿主为浅色主题（`data-theme="light"`）。真实 GitHub 写操作只在独立验证 profile 上执行；桌面 profile 未参与真实合并 / 关闭。`v6/`、`v5/`、`v4/` 保留上一版截图作为对照。

## v7.0.0 · 审阅室 Review Room

真实 PR 夹具（最终轮）：PR #7（可合并，修改 `review-before-merge` 正文）、PR #8（README 越界，四道门禁阻断）。最终一轮由 `e2e-review.mjs` 经真实审阅室 UI 合并 #7、关闭 #8；最终队列 8 个 PR：**5 merged / 3 closed / 0 open**，远程仅剩 `main`（`bb852c20ad3eea5465ac1db7680272f5a6f4f95e`），`onboard/*` 受管分支全部清理。更早的 #3/#5 合并与 #4/#6 关闭是同一套真实路径的前序验证。

证据生成命令：

```powershell
$env:ONBOARD_E2E_URL = "http://127.0.0.1:56873/?token=..."
$env:PLAYWRIGHT_PATH = "D:/agent working/dsh-deepseek-flow/node_modules/playwright"
$env:ONBOARD_E2E_SHOTS = ".tmp/v7-e2e"
$env:ONBOARD_E2E_REVIEW_PRS = ".tmp/v7-prs.json"   # 归档副本：docs/iterations/evidence/v7/fixture-pr7-pr8.json
$env:ONBOARD_E2E_REVIEW_WRITE = "1"     # 显式 opt-in；允许真实合并一个、关闭一个一次性 PR
node scripts/e2e-review.mjs             # 50 项：队列 / 门禁 / diff / 模态 / 真实合并 / 真实关闭 / 归档 / 响应式
```

> `e2e-review.mjs` **默认拒绝运行**；它合并一个、关闭一个真实 PR，只能对一次性夹具仓库使用。01–09 来自最终冻结构建上的 `e2e-review.mjs` 运行（`.tmp/v7-e2e-run4.log` → 截图 `.tmp/v7-e2e-fix2/`）；`all-archive-1440/1080.png` 为 0 open 终态下、等待 8 张归档卡与详情加载完成后补采（`.tmp/v7-shots-final2/`）。夹具 PR #7/#8 已终态，不能原样重跑。

### 桌面：1440 × 1000（审阅室关键状态）

| 开放队列 · 阻塞 PR（README 越界，合并禁用） | 开放队列 · 可合并 PR（四道门禁通过） |
| --- | --- |
| ![阻塞 PR 详情](v7/01-open-blocked-1440.png) | ![可合并 PR 详情](v7/02-open-ready-1440.png) |
| **合并前确认 · Portal `alertdialog`（初始焦点在取消）** | **真实 squash 合并后的归档状态** |
| ![合并确认模态](v7/03-merge-confirm-1440.png) | ![合并后归档](v7/04-merged-1440.png) |
| **关闭前确认 · 明确不可合并 / 不改变默认分支** | **真实关闭后的归档状态（终态，动作禁用）** |
| ![关闭确认模态](v7/05-close-confirm-1440.png) | ![关闭后归档](v7/06-closed-1440.png) |
| **全部归档（0 open：5 merged / 3 closed，8 张卡）** | **全部归档 · 1080px（无横向溢出）** |
| ![1440 全部归档](v7/all-archive-1440.png) | ![1080 全部归档](v7/all-archive-1080.png) |

### 平板与手机：1180 / 900 / 768 / 390

| 1180px 全部归档 | 900px 全部归档 | 768px 全部归档 |
| --- | --- | --- |
| ![1180 归档](v7/07-all-1180.png) | ![900 归档](v7/07-all-900.png) | ![768 归档](v7/07-all-768.png) |

| 390px 全部归档 · 顶部 | 390px 全部归档 · 详情 | 390px 全部归档 · 列表 |
| --- | --- | --- |
| ![390 归档顶部](v7/08-all-390-top.png) | ![390 归档详情](v7/09-all-390-detail.png) | ![390 归档列表](v7/07-all-390.png) |

### 自动断言覆盖的尺寸矩阵（v7）

| 视口 | 1440×1000 | 1180×860 | 1080×860 | 900×800 | 768×900 | 390×844 |
| --- | --- | --- | --- | --- | --- | --- |
| 9 个视图横向溢出 / 顶栏裁切 / 越界元素 | 全查 | 全查 | 全查 | 全查 | 全查 | 全查 |
| 审阅室归档 / 详情横向溢出 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 保留 v7 截图 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

量测的是 `.ob-root` 容器自身的宽度（侧栏存在时小于视口）。所有布局断点都基于容器查询，不依赖视口宽度。v7 截图为浅色 DSH 宿主（`data-theme="light"`）；深色主题仍只做令牌与构建契约级验证。

---

## v6.0.0 存档

`v6/` 下 47 张截图来自**真实 DSH Web GUI**（`onboard-verify` profile，真实私有标准仓库，11 条标准；同时装载真实 `deepseek-flow 0.11.0`）中的 Playwright 运行，不是设计稿、不是 mock。证据采集自冻结构建 `lib/client.rev = 425f9ff67233`（`lib/client.js` 788,994 字节，sha256 `FCF2F595…7AA7`；`lib/index.js` 188,070 字节，sha256 `EAE878F8…A60B`），验证实例 PID 4740；采集时 DSH 宿主为浅色主题（`data-theme="light"`）。`v5/`、`v4/` 保留上一版截图作为对照。

### v6.0.0 · 流程桥 DeepSeek Flow Bridge

证据生成命令：

```powershell
$env:ONBOARD_E2E_URL = "http://127.0.0.1:56873/?token=..."
$env:ONBOARD_E2E_SHOTS = ".tmp/v6-final-fix/main"
node scripts/e2e.mjs              # 八视图 × 六视口、模态、无障碍与剪贴板降级（81 项）
$env:ONBOARD_E2E_SHOTS = ".tmp/v6-final-fix/authoring"
node scripts/e2e-authoring.mjs    # 创作工坊回归（34 项）
$env:ONBOARD_E2E_SHOTS = ".tmp/v6-final-fix/bridge"
node scripts/e2e-bridge.mjs       # 流程桥：编译 → 真实 DSF 导入/激活 → Flow Studio → 会话存储读回 + 同一求值器核验 → 更新/导出/上限 → 模拟 DSF 不可用守卫（64 项 / 9 组）
```

> 三套 E2E 共用 `ONBOARD_E2E_SHOTS` 环境变量（不存在独立的 `ONBOARD_BRIDGE_SHOTS`）；每套脚本会清空并重写自己的输出目录，所以分别指向不同子目录。修复后的最终证据在 `.tmp/v6-final-fix/{main,authoring,bridge}/`。

### 桌面：1440 × 900（8 个视图）

| 流程桥 · 选标准 → 编译 → 拓扑与预算 | 流程桥 · 步骤提示词与 WORKFLOW.md |
| --- | --- |
| ![流程桥总览](v6/bridge-1440-top.png) | ![流程桥预览](v6/bridge-1440-preview.png) |
| **真实 DeepSeek Flow Studio · 6 节点门禁闭环已导入** | **线性模式 · 3 节点直通执行** |
| ![真实 Flow Studio](v6/bridge-1440-dsf-studio.png) | ![线性模式](v6/bridge-1440-linear.png) |
| **真实导入后回到流程桥 · 已导入 / 已激活** | **预算超限 · 诚实边界** |
| ![导入后的流程桥](v6/bridge-1440-imported.png) | ![预算上限](v6/bridge-1440-limit.png) |

| **DSF 不可用 · 导入禁用，仍可导出 / 复制** |
| --- |
| ![DSF 不可用](v6/bridge-1440-dsf-unavailable.png) |

| 总览 | 规范库 | 注入实验室 | 标准流 |
| --- | --- | --- | --- |
| ![1440 总览](v6/1440-overview.png) | ![1440 规范库](v6/1440-standards.png) | ![1440 注入实验室](v6/1440-injection.png) | ![1440 标准流](v6/1440-flow.png) |

| 创作工坊 | 流程桥 | 同步动态 | 设置 |
| --- | --- | --- | --- |
| ![1440 创作工坊](v6/1440-authoring.png) | ![1440 流程桥](v6/1440-bridge.png) | ![1440 同步动态](v6/1440-activity.png) | ![1440 设置](v6/1440-settings.png) |

### 真实 DSF 验证与 v5 回归留痕

| DeepSeek Flow 画布（自动布局适配截图） | 双窗口乐观锁 · 过期保存被拒绝（v5 回归） |
| --- | --- |
| ![DSF 画布](v6/dsf-graph-crop.png) | ![双窗口冲突](v6/authoring-conflict-1440.png) |

- `bridge-1440-dsf-studio.png` / `dsf-graph-crop.png`：在真实 DeepSeek Flow 标签页看到导入的 `onboard-…` 流程与 6 个节点（input / execute / verify / gate / fix / output），活动流程为它。DSF 自动适配在 1440 窗口下约 0.345 缩放，节点标题可读、节点互不重叠；边标签在自动缩放下很小，属于 DSF 画布自身缩放行为。
- `.tmp/v6-final-fix-bridge.log` 记录 **64/64**（9 组）；`.tmp/v6-final-fix/bridge/dsf-evaluate.json` 记录从真实 DSF 会话存储读回已导入流程后用 `flow_evaluate` 同一求值器 `evaluateFlowLogic` 的返回：`verify: true → activeTargets: ["output"]`、`verify: false → activeTargets: ["fix"]`。脚本没有经过模型工具通道直接调用 `flow_evaluate` 工具本身，这一点与实现一致。当前会话活动流程与该流程的 revision 由 `e2e-bridge.mjs` 的 `[5/9]`、`[6/9]` 断言核验，不再单独保留 `dsf-all-flows-imported.json`。
- `bridge-1440-dsf-unavailable.png`：E2E 第 8 组用 Playwright 拦截 `POST /api/dflow/allFlows` 返回 RPC 失败（不卸载真实 DSF 插件），状态卡显示「DeepSeek Flow 不可用」，导入按钮 `disabled`、提示写明导入已禁用且仍可复制或导出 JSON，复制 / 导出按钮保持可用；取消拦截后恢复「已在当前会话激活」。无 `sessionId` 与「`put` 成功但 `activate` 失败」两条分支由状态机与 smoke 源码契约守护，未纳入截图。
- 流程桥自绘拓扑（`bridge-1440-top.png` / `bridge-390-steps.png`）与真实 DSF 画布位置对应，但文字为应用内正常尺寸；移动端以复选卡片 + 单列步骤展示。
- 首轮复审 P2（390px 预览头约 120px 空白）修复后，`.tmp/v6-final-fix/probe-fixes.mjs` → `probe-fixes.json` 的 5 项定向探针全 PASS（含 roving tabindex、方向键切模式、390 预览头 128px、无 console 错误），并重截 `390-bridge-preview.png`、`390-bridge.png`、`1440-bridge.png`。

### 平板与手机：1080 / 768 / 390

`v6/` 保留 8 个视图在 1080、768、390 下的全量截图（`<width>-<view>.png`）；关键画面：

| 1080px 总览 | 1080px 流程桥 | 768px 流程桥 | 390px 总览 |
| --- | --- | --- | --- |
| ![1080 总览](v6/1080-overview.png) | ![1080 流程桥](v6/1080-bridge.png) | ![768 流程桥](v6/768-bridge.png) | ![390 总览](v6/390-overview.png) |

| 390px 流程桥 | 390px 流程桥步骤与提示词 | 390px 创作工坊 | 390px 导航抽屉 |
| --- | --- | --- | --- |
| ![390 流程桥](v6/390-bridge.png) | ![390 流程桥步骤](v6/bridge-390-steps.png) | ![390 创作工坊](v6/390-authoring.png) | ![390 导航抽屉](v6/390-nav-open.png) |

| 390px 流程桥预览头（≤560 空白修复后） |
| --- |
| ![390 流程桥预览头](v6/390-bridge-preview.png) |

## 自动断言覆盖的尺寸矩阵（v6）

| 视口 | 1440×900 | 1180×860 | 1080×860 | 900×800 | 768×900 | 390×844 |
| --- | --- | --- | --- | --- | --- | --- |
| 8 个视图横向溢出 / 顶栏裁切 / 越界元素 | 全查 | 全查 | 全查 | 全查 | 全查 | 全查 |
| 保留截图 | ✓ | — | ✓ | — | ✓ | ✓ |

量测的是 `.ob-root` 容器自身的宽度（侧栏存在时小于视口）。所有布局断点都基于容器查询，不依赖视口宽度。

---

## v5.0.0 存档

全部 46 张截图来自**真实 DSH Web GUI**（`onboard-verify` profile，真实私有标准仓库，11 条标准）中的 Playwright 运行，不是设计稿、不是假数据 mock。最终证据采集自冻结构建 `lib/client.rev = d7ad2cc9ebf4`（含 P2-5 Toast/模态修复；Host 预算排序第三轮修复后 `lib/index.js` 未再变）。截图采集时验证实例运行在**浅色 DSH 宿主主题**下（`data-theme="light"`）；深色主题保留为令牌与契约级验证，未在本轮重新采集。`v4/` 保留上一版截图作为对照。

证据生成命令：

```powershell
$env:ONBOARD_E2E_URL = "http://127.0.0.1:56873/?token=..."
$env:ONBOARD_E2E_SHOTS = ".tmp/v5-e2e"
node scripts/e2e.mjs              # 七视图 × 六视口、模态、无障碍与剪贴板降级（75 项）
node scripts/e2e-authoring.mjs    # 创作工坊：模板 → 校验/常驻预算 → 保存 → 重载 → 双窗口冲突 → 预览 → 390 → 真模态 PR/删除 → 活跃 Toast 不遮挡（34 项）
```

另有 `.tmp/v5-ui/`、`.tmp/v5-review-fix/`、最终复验 `.tmp/v5-final-fix2/` 与收尾重截 `.tmp/v5-final-fix3/` 中真实流程的留痕截图（PR 表单、开放、已合并，以及 11 条标准的规范库）被选入 `v5/`；其中 390px PR 对话框已用**动画 settle (320ms) 后的静止帧**（`.tmp/v5-final-fix3/authoring/authoring-pr-dialog-390.png`，sha256 `E9741716…C953`）覆盖。截图宽度为 DSH 内容区宽度；实际视口宽度见文件名前缀（1440 / 1080 / 768 / 390）。页面底部版本号与实时同步状态来自该次运行；最终一轮 E2E 日志在 `.tmp/v5-final-fix2/e2e-main.log`（75/75）与 `.tmp/v5-final-fix3/authoring-e2e.log`（34/34）。

## 桌面：1440 × 900

| 总览 · 团队共识，无声抵达 | 规范库 · 11 条标准 |
| --- | --- |
| ![1440 总览](v5/1440-overview.png) | ![1440 规范库](v5/1440-standards.png) |
| **注入实验室 · 预算与真实提示词** | **标准流 · 从仓库到上下文** |
| ![1440 注入实验室](v5/1440-injection.png) | ![1440 标准流](v5/1440-flow.png) |
| **创作工坊 · 写一条可评审的团队标准** | **同步动态 · 每次刷新有迹可循** |
| ![1440 创作工坊](v5/1440-authoring.png) | ![1440 同步动态](v5/1440-activity.png) |
| **设置 · 数据源与注入调音台** | **规范库 · 真实合并两篇新标准后共 11 条** |
| ![1440 设置](v5/1440-settings.png) | ![1440 规范库 11 条](v5/authoring-library-11-1440.png) |

## 创作工坊：从草稿到 Pull Request

| 校验通过 · 表单与实时预览 | 校验通过 · 目标文件 / 动作 / 常驻预算模拟 |
| --- | --- |
| ![创作工坊校验通过](v5/authoring-valid-1440.png) | ![校验检查器](v5/authoring-valid-inspector-1440.png) |
| **提交 PR · 标题与说明可改** | **提交中 · 建分支 → 写文件 → 开 PR** |
| ![PR 表单](v5/authoring-pr-form-1440.png) | ![提交中](v5/authoring-submit-1440.png) |
| **PR 开放 · 等待评审** | **PR 已合并 · 等待下一次同步** |
| ![PR 开放](v5/authoring-pr-open-1440.png) | ![PR 已合并](v5/authoring-pr-merged-1440.png) |
| **第二个真实 PR 已合并** | **390px 创作工坊 · 预览模式** |
| ![第二个 PR 已合并](v5/authoring-second-pr-merged-1440.png) | ![390 预览](v5/authoring-preview-390.png) |

真实走通的两篇标准：`rollback-before-rollout`（PR #1，验证显式 manifest 登记）与 `dependency-upgrade-read-changelog`（PR #2，复验登记与合并状态刷新），均已合并进 `kanghelyu/dsh-onboard-sync-standards`。

### 复审修复后的真实交互证据

下面几张截图来自冻结构建上的真实交互留痕（`.tmp/v5-review-fix/`、`.tmp/v5-ui/`）与最终一轮 `e2e-authoring.mjs`（`.tmp/v5-final-fix3/authoring/`）：

| 常驻预算模拟 · 发布体检（真实渲染器预检） | 双窗口乐观锁 · 过期保存被拒绝 |
| --- | --- |
| ![常驻预算模拟](v5/authoring-valid-inspector-1440.png) | ![双窗口冲突](v5/authoring-conflict-1440.png) |
| **PR 提交对话框 · 390px 真模态（Portal + inert + 焦点陷阱 + 活跃 Toast 隐藏）** | **创作工坊 · 390px 编写态** |
| ![390 PR 对话框](v5/authoring-pr-dialog-390.png) | ![390 编写态](v5/authoring-editor-390.png) |

`authoring-valid-inspector-1440.png` 展示「常驻预算模拟 / 可纳入常驻注入 / 注入前 591 字符 → 加入后 647 / 1600 字符 / 已纳入 5 条」；`authoring-conflict-1440.png` 是第二个浏览器页面在第一个窗口保存后，用过期 `baseUpdatedAt` 保存被 Host 以 `draft-conflict` 拒绝并显示「已在其他窗口被更新」横幅。第三轮预算排序修复后，同一场景的自动断言在 `.tmp/v5-final-fix/e2e-authoring.log` 中复验通过，并在最终 P2-5 修复后的 `.tmp/v5-final-fix2/e2e-authoring.log`、以及加入入场动画 settle 后的最终 `.tmp/v5-final-fix3/authoring-e2e.log` 再次通过（34/34）。

## 平板与手机：1080 / 768 / 390

`docs/screenshots/v5/` 保留了 7 个视图在 1080、768、390 三种宽度下的全量截图（`<width>-<view>.png`）。关键画面：

| 1080px 总览（两列统计） | 768px 注入实验室 | 390px 总览 |
| --- | --- | --- |
| ![1080 总览](v5/1080-overview.png) | ![768 注入实验室](v5/768-injection.png) | ![390 总览](v5/390-overview.png) |

| 390px 规范库 | 390px 创作工坊 | 390px 设置 |
| --- | --- | --- |
| ![390 规范库](v5/390-standards.png) | ![390 创作工坊](v5/390-authoring.png) | ![390 设置](v5/390-settings.png) |

| 390px 注入实验室 | 390px 标准流 | 390px 同步动态 |
| --- | --- | --- |
| ![390 注入实验室](v5/390-injection.png) | ![390 标准流](v5/390-flow.png) | ![390 同步动态](v5/390-activity.png) |

| 390px 导航抽屉 |
| --- |
| ![390 导航抽屉](v5/390-nav-open.png) |

## 交互与无障碍状态

| 规范详情抽屉（背景遮罩 + 焦点困在抽屉内） | 命令面板叠在抽屉之上（Esc 只关最上层） |
| --- | --- |
| ![抽屉](v5/a11y-drawer.png) | ![命令面板叠在抽屉上](v5/a11y-palette-over-drawer.png) |

| 剪贴板被拒绝时的诚实降级 |
| --- |
| ![复制失败提示](v5/a11y-copy-failure.png) |

## 自动断言覆盖的尺寸矩阵（v5）

| 视口 | 1440×900 | 1180×860 | 1080×860 | 900×800 | 768×900 | 390×844 |
| --- | --- | --- | --- | --- | --- | --- |
| 7 个视图横向溢出 / 顶栏裁切 / 越界元素 | 全查 | 全查 | 全查 | 全查 | 全查 | 全查 |
| 保留截图 | ✓ | — | ✓ | — | ✓ | ✓ |

量测的是 `.ob-root` 容器自身的宽度（侧栏存在时小于视口）。所有布局断点都基于容器查询，不依赖视口宽度。
