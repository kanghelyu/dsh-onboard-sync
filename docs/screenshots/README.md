# 界面截图（v5.0.0）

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

## 自动断言覆盖的尺寸矩阵

| 视口 | 1440×900 | 1180×860 | 1080×860 | 900×800 | 768×900 | 390×844 |
| --- | --- | --- | --- | --- | --- | --- |
| 7 个视图横向溢出 / 顶栏裁切 / 越界元素 | 全查 | 全查 | 全查 | 全查 | 全查 | 全查 |
| 保留截图 | ✓ | — | ✓ | — | ✓ | ✓ |

量测的是 `.ob-root` 容器自身的宽度（侧栏存在时小于视口）。所有布局断点都基于容器查询，不依赖视口宽度。
