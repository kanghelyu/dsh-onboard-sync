# 界面截图（v11.2.0）

## v11.2.0 · Forest Studio 视觉重塑与双语一致性（已发布版本；不含 v11.3 文档库）

`v11.2/` 下 **15 张**截图来自**真实 DSH Web GUI**（独立验证 profile `onboard-v11`，数据目录 `.tmp/v11-home`，端口 56881，真实私有标准仓库 `kanghelyu/dsh-onboard-sync-standards`，11 条标准，rev `051c500`；验证实例日志 `.tmp/server-v30.utf8.log`，走查 `.tmp/walk-en-r12.mjs` / `.tmp/walk-zh-r12.mjs` / `.tmp/walk-mobile-en-r11.mjs` / `.tmp/walk-mobile-zh-r11.mjs`）的最终构建实拍，不是设计稿、不是 mock。8 张英文桌面、4 张中文桌面、3 张英文 390px 手机视口；**截图采集构建** `lib/client.rev = 97296b0d81c2`（`lib/client.js` 1,797,887 B，sha256 `08c666670de7f66e3e503abe92857f7625ea0bddd9f2c280922f8461e6b089d9`；`lib/index.js` 432,882 B，sha256 `c25013c055385bf22126b87d8d130683568683fc8a3cd613c60c354626250233`），1440×900 / 390×844。截图是真实运行记录，不是像素级回归基线；v11.1、v11.0、v10 及更早的目录保留为历史存档。

> **交付终版**为 `lib/client.rev = 088a120a1aec`（`lib/client.js` 1,798,028 B，sha256 `e8f5bab87779726a24abd31fb289fd409be73a7b1bbf1c05531649ebc5d1519a`；`lib/index.js` 432,882 B，sha256 `c25013c055385bf22126b87d8d130683568683fc8a3cd613c60c354626250233`）。它在截图构建之上仅增加一处中文数字索引前缀修复（`docs/iterations/v11.2.0.md` §3.3），只影响中文洞察页的编号显示，不在本目录 15 张截图的取景范围内；终版中文洞察页实拍见 `.tmp/walk-zh-r13-10-insights.png`，终版哈希与验收记录见 `docs/iterations/v11.2.0.md` 与 `CHANGELOG.md`。

| 文件 | 视图 | 说明 |
| --- | --- | --- |
| `01-overview-en-1440.png` | 总览（英文） | Forest Studio 首屏：深林 hero（"Make the right standards the ones in the room."）、同步条、四张统计卡与预算卡标题 / 数值同屏；暖瓷画布 + 常青墨色 + 薄荷 / 青柠点缀 |
| `02-standards-en-1440.png` | 规范库（英文） | 保留页头说明与筛选 chips；三列卡片（≥1320px）、状态徽章、规则摘要与计数；规范数据原文不翻译 |
| `03-recipes-en-1440.png` | 场景配方（英文） | 深林 hero（"Switch context, not standards."）+ 84px 环 + 激活配方与预设；页头重复文案已收起 |
| `04-insights-en-1440.png` | 团队洞察（英文） | 页头 + 深林 hero（"Know what your team's standards actually do."）+ 统计卡首屏可见；45% 覆盖环、六态图例、带文字的 Reset data 按钮；不再有难懂的图标按钮 |
| `05-delivery-en-1440.png` | 交付健康（英文） | 页头 + 深林 hero（"Deliver with confidence."）+ 本机报告与印章；结论、四步引导与检查清单在首屏内延续 |
| `06-doctor-en-1440.png` | 体检与时光机（英文） | 页头 + 深林 hero（"Check the pulse before you move."）+ 22 项只读检查；移动端折叠为紧凑结论 + 四张统计卡 |
| `07-activity-en-1440.png` | 同步动态（英文） | 页头与时间线；活动卡不再溢出，修订 / 仓库 / 状态标签清晰；Host 文案经 `activity-i18n.js` 英文化 |
| `08-settings-en-1440.png` | 设置（英文） | 数据源、刷新、预算与隐私卡片；保留暖瓷纸面与胶囊控件 |
| `09-overview-zh-1440.png` | 总览（中文宿主） | 中文宿主下完整简体中文：hero 主副标题、"四张卡 / 上下文预算 / 最近动态"、统计标签与按钮全中文，无残留英文标签 |
| `10-recipes-zh-1440.png` | 场景配方（中文宿主） | 中文 hero（"切换场景，不改标准。"）与页头只保留一套标题；"此刻注入"卡片与配方操作中文 |
| `11-delivery-zh-1440.png` | 交付健康（中文宿主） | 中文 hero（"带着把握交付。"）、体检入口、四步引导与检查清单全中文；技术状态码仅作标识保留 |
| `12-settings-zh-1440.png` | 设置（中文宿主） | 中文数据源、刷新、预算与隐私设置；"始终 / 按需匹配"等模式名与英文结构对齐 |
| `13-mobile-overview-en-390.png` | 总览 390px | 单列移动布局：压缩 hero、2×2 统计卡、同步条与预算卡；无横向溢出 |
| `14-mobile-recipes-en-390.png` | 场景配方 390px | 移动端 hero 紧凑、环隐藏、卡片与操作全宽；无横向溢出 |
| `15-mobile-doctor-en-390.png` | 体检与时光机 390px | 移动端紧凑结论、四张统计卡、报告 tabs 与操作；高度由 1446 降至 1228px，无横向溢出 |

验收口径（v11.2.0）：`node --test test/*.test.mjs` **269 / 269 PASS**；`node scripts/build.mjs` 产出终版 `lib/client.rev = 088a120a1aec`；`node scripts/client-smoke.mjs` PASS（1,393 字面 `ob-*` 类 + 15 动态前缀）。真实 DSH 中英文宿主各 13 个导航项走查：桌面 overflow 0 / 超宽 0；中英文 390px 各 13 视图缺失 0 / 溢出 0 / 超宽 0，移动走查 `ERRS []`。桌面走查的两条 `Failed to load resource: 404` 已定位为验证实例未安装 DSF 时 `POST /api/dflow/allFlows` 的单次 HTTP 响应（流程桥正常降级；不是插件错误），详见 `docs/iterations/v11.2.0.md` §3.2。英文宿主可见 CJK 仅来自规范标题 / 规则正文 / 草稿等工作区数据（英文创作页的 6 个 CJK 来自中文宿主下创建的测试草稿），界面文案不翻译数据；中文宿主 13 视图的英文残留扫描仅剩技术标识符、数据与生成产物。两篇独立评审：ux-reviewer 收尾 **PASS — no remaining P1**；release-auditor **PASS — clear to ship**（0 P0 / 0 P1 / 0 P2；2 条 P3 已处理 / 记录）。完整改动、两篇评审、边界见 [`docs/iterations/v11.2.0.md`](../iterations/v11.2.0.md)。

---


## v11.1.0 · 减负与英文打磨（历史存档）

`v11.1/` 下 **15 张**截图来自**真实 DSH Web GUI**（独立验证 profile `onboard-v11`，数据目录 `.tmp/v11-home`，端口 56881，真实私有标准仓库 `kanghelyu/dsh-onboard-sync-standards`，11 条标准，rev `051c500`；最终验证实例 `.tmp/server-v28.log`，Playwright 走查 `.tmp/walk-en.mjs en-US en11` / `zh-CN zh11` 与 `.tmp/walk-mobile.mjs`）的最终构建实拍，不是设计稿、不是 mock。12 张来自英文宿主（`en-US`），1 张来自中文宿主（`zh-CN`），3 张来自英文宿主 390px 手机视口；**冻结构建** `lib/client.rev = 91924742cd2f`（`lib/client.js` 1,757,885 B，sha256 `7770dcfe6591e2fd26d5a7151d05258bc2edc914b44d67e79095fb9696dce39b`；`lib/index.js` 432,882 B，sha256 `89dd99f7505834ac9b47ad013e048605aa873c27eaafc2d6f7bbc656ce231f63`），1440×900 / 390×844。截图是真实运行记录，不是像素级回归基线；v11.0、v10 及更早的目录保留为历史存档。

| 文件 | 视图 | 说明 |
| --- | --- | --- |
| `01-overview-en-1440.png` | 总览（英文） | v11.1 首屏：安静的名词标题 + 一条紧凑同步条（状态、仓库/分支/修订、立即同步）+ 主操作 + 四张统计卡、预算与最近动态；不再有深色口号海报 |
| `02-recipes-en-1440.png` | 场景配方（英文） | 状态条 + 预设与配方列表；场景配方条只保留状态、84px 拨盘与主操作，不再重复统计与第二段说明 |
| `03-activity-en-1440.png` | 同步动态（英文） | Host 生成的动态经 `activity-i18n.js` 英文化；页头记录数使用单复数一致的 `countUnit`（如 `1 record` / `3 records`） |
| `04-review-en-1440.png` | 审阅室（英文） | 审阅队列与门禁全部英文 |
| `05-bridge-en-1440.png` | 流程桥（英文） | 编译设置、拓扑与英文短 `prompt` |
| `06-insights-en-1440.png` | 团队洞察（英文） | 覆盖条取代海报：100px 覆盖环、六态图例完整可见、主操作与当前状态；工作区数量按 `workspace(s)` 正确显示 |
| `07-delivery-en-1440.png` | 交付健康（英文） | 三态结论与 compact 印章在一屏内，四步引导与检查清单英文；`prompt injection(s)`、`active session(s)`、`snapshot(s)` 单复数正确 |
| `08-doctor-en-1440.png` | 体检与时光机（英文） | 紧凑结论条、82px 环形计数、统计与 22 项只读检查英文 |
| `09-overview-zh-1440.png` | 总览（中文宿主） | 中文宿主下同一布局保持完整简体中文，验证自动语言切换不是只做英文 |
| `10-injection-en-1440.png` | 注入实验室（英文） | 高级工具折叠组自动展开；注入预览英文 |
| `11-standards-en-1440.png` | 规范库（英文） | 规范数据原文（中文标题 / 规则正文）保留，界面英文 |
| `12-settings-en-1440.png` | 设置（英文） | 数据源、刷新、预算与隐私卡片英文 |
| `13-mobile-insights-en-390.png` | 团队洞察 390px | 单列覆盖条、完整两列图例、44px 触控按钮；无横向溢出 |
| `14-mobile-delivery-en-390.png` | 交付健康 390px | 单列结论、隐藏圆章装饰、引导与报告可读 |
| `15-mobile-recipes-en-390.png` | 场景配方 390px | 单列状态与预设、完整图例、列表无截断 |

验收口径（v11.1.0）：`node --test test/*.test.mjs` **269 / 269 PASS**；`node scripts/build.mjs` 产出上述冻结构建；`node scripts/client-smoke.mjs` PASS（1,367 字面 `ob-*` 类 + 15 动态前缀）；真实 DSH 13 个导航项在英文与中文宿主各走查一遍，13 个视图 overflow 0 / 超宽 0；390px 下 13 个视图缺失 0 / 溢出 0。英文宿主下可见 CJK 仅来自标准标题、规则正文 / 标准数据；Overview / Activity / Authoring / Review / Doctor / Settings 的 CJK 为 0。界面文案与单复数残留自动扫描为 0（`1 items` / `1 records` / `1 renders` / `1 prompt injections` / `1 active sessions` 等全部消除）。完整改动、两次 review 记录、导出复验与边界见 [`docs/iterations/v11.1.0.md`](../iterations/v11.1.0.md)。

---

## v11.0.0 · 更简单的导航 + 全英文界面 + 跟随 DSH 语言（历史存档）

`v11/` 下 **12 张**截图来自**真实 DSH Web GUI**（独立验证 profile `onboard-v11`，数据目录 `.tmp/v11-home`，端口 56881，真实私有标准仓库 `kanghelyu/dsh-onboard-sync-standards`，11 条标准，rev `051c500`；最终验证实例 `.tmp/server-v18.log`）的 Playwright 走查（`.tmp/walk-en5.json` 与 zh 轮），不是设计稿、不是 mock。11 张来自英文宿主（`en-US`），1 张来自中文宿主（`zh-CN`）；冻结构建 `lib/client.rev = 257744a46946`（`lib/client.js` 1,744,224 B，sha256 `5cb3417405d53bf127e3b86fd0d19a939966b36bee6d8256c84d75490203a385`；`lib/index.js` 432,882 B，sha256 `84f8378c6b4a6e991acdf8d4bee45a03ba46c4e7cd8c399dcdc430e183fa3c6b`），1440×900。截图是真实运行记录，不是像素级回归基线；v10 及更早的目录保留为历史存档。

| 文件 | 视图 | 说明 |
| --- | --- | --- |
| `01-overview-en-1440.png` | 总览（英文） | 英文宿主首屏：一句主张、两个主操作、四张统计卡、预算与最近动态；侧栏常用 4 项 + 折叠的进阶工具 |
| `02-recipes-en-1440.png` | 场景配方（英文） | 预设 / 编辑器 / 实时预览；标题间距与英文断行 |
| `03-activity-en-1440.png` | 同步动态（英文） | Host 生成的同步动态经 `activity-i18n.js` 英文化，保留修订与仓库数据 |
| `04-review-en-1440.png` | 审阅室（英文） | 审阅队列与门禁全部英文 |
| `05-bridge-en-1440.png` | 流程桥（英文） | 编译设置、拓扑与英文短 `prompt` |
| `06-insights-en-1440.png` | 团队洞察（英文） | 覆盖环、六态图例与英文数据说明（Host 文案经 `host-insights-i18n.js`） |
| `07-delivery-en-1440.png` | 交付健康（英文） | 三态结论、四步引导与英文清单（Host 报告经 `host-delivery-i18n.js`） |
| `08-doctor-en-1440.png` | 体检与时光机（英文） | 22 项只读检查的标题 / 详情 / 建议英文 |
| `09-overview-zh-1440.png` | 总览（中文宿主） | 中文宿主下同一布局保持完整简体中文，验证自动语言切换不是只做英文 |
| `10-injection-en-1440.png` | 注入实验室（英文） | 高级工具折叠组自动展开；注入预览英文 |
| `11-standards-en-1440.png` | 规范库（英文） | 规范数据原文（中文标题 / 规则正文）保留，界面英文 |
| `12-settings-en-1440.png` | 设置（英文） | 数据源、刷新、预算与隐私卡片英文 |

验收口径：13 个导航项（12 个工作区视图 + 设置）在英文宿主下全部英文，CJK 仅来自规范标题 / 规则正文等工作区数据；中文宿主 13 个导航项保持中文；13 个视图 overflow 0 / 超宽 0。完整说明、语言覆盖统计、真实导出验证与未重跑旧 E2E 的边界见 [`docs/iterations/v11.0.0.md`](../iterations/v11.0.0.md)。

---

## v10.0.0 · 场景配方与交付健康（历史存档）

`v10/` 下 **37 张**截图来自**真实 DSH Web GUI**（独立验证 profile `onboard-v10`，真实私有标准仓库 `kanghelyu/dsh-onboard-sync-standards`，11 条标准，rev `051c500`；数据目录 `.tmp/v10-data`；最终验证实例 PID 23548，`.tmp/server-v10x.log`）中的 Playwright 运行，不是设计稿、不是 mock。证据采集自最终冻结构建 **`lib/client.rev = c1ba50df1a16`**（`lib/client.js` 1,408,378 字节，sha256 `f6990709d98581f30c4f90b5ace18f189a2b8bcaff138bf0df0ac3db2061fe90`；`lib/index.js` 432,882 字节，sha256 `5815ed7a46900c0a8159b911f109b3f2d299d46f56078efb97fe49c3a5d78b7d`）。采集时间 2026-12-21 22:15–22:34（Asia/Shanghai）：22:15–22:16 场景配方 / 交付健康 E2E（`.tmp/v10z-recipes`，14 张）、22:21–22:22 停用配方后洞察回归（`.tmp/v10z-insights2`，11 张）、22:31–22:34 主 E2E 中 v10 视图与无障碍状态（`.tmp/v10z-main`，56 张原片中挑出 12 张归档）；共 14 + 11 + 12 = 37 张。暗色为宿主默认；浅色通过 `page.emulateMedia({ colorScheme: "light" })` 让宿主与插件同时切换。本目录是 **R12（英文短提示词）+ R16（缺 prompt 的有效计数）整改后**的重拍版本，界面中自动注入 / 预览显示的是英文 `prompt` 而非中文规则正文；截图是真实运行记录，不是像素级回归基线；更早的 `v9/`、`v8/`、… 保留为存档，归档说明见下文。

## v10.0.0 · 场景配方 Context Recipes 与交付健康 Delivery Health

`e2e-recipes-delivery.mjs`（11 组、**182 项全 PASS**）在真实插件上跑通：空态 → 未体检基线「先看提醒」→ 编辑器的焦点 / 字段校验 / 标准勾选与分层 / 实时英文提示词预览（选好标准并等预览恢复后旧校验错误必须消失，重拍 `03`）→ 重名拒绝 → 保存不激活 → 启用接管 → Overview / Injection 有效计数与预算 → 编辑生效配方 → 停用恢复全局 → 预设套用（唯一命名）→ 删除守卫 / 激活中删除回退 → 交付报告四步引导、六项清单、原始 Markdown、复制与下载 → 浅色 / 390。R12 额外验证：预览、注入实验室与报告中只出现选中的英文短 `prompt`，不出现中文 `title` / `rule` 正文；页脚为 `Details: onboard_get(id). Index: onboard_list.`；未选标准的 prompt 不出现。随后经 UI 停用配方（`deactivate.log`），在全局口径下复跑 `e2e-insights.mjs` 112/112（6 次渲染 / **7776 字符** / 平均 1296 / 5 次工具调用）；主 `e2e.mjs` 111/111 覆盖十三视图 × 六视口与无障碍状态。全程 0 console error / pageerror。最终布局探针 `ux-probe.json` 在 recipes 1440、recipes 390、delivery 1440、delivery 390 四组中 `small = []`（阈值 11px）、无横向溢出（主内容 scrollW/mainW 907/907 与 383/383），13 个导航项均 40px。详情见 [`docs/iterations/v10.0.0.md`](../iterations/v10.0.0.md) 与 [`evidence/v10`](../iterations/evidence/v10/README.md)。

### 场景配方 · 桌面 1440 × 900（暗色）

| 空态：还没有配方 | 激活后：NOW 实时接管与预算 | 预设套用并启用 |
| --- | --- | --- |
| ![场景配方空态](v10/01-recipes-empty-1440.png) | ![场景配方激活接管](v10/04-recipes-active-1440.png) | ![预设套用并启用](v10/07-recipes-preset-active-1440.png) |
| **编辑器：勾选标准、分层与实时预览真正进入提示词的英文 prompt** | | |
| ![场景配方编辑器与实时预览](v10/03-editor-live-preview-1440.png) | | |

### 场景配方 · 与注入实验室 / 概览对齐

| 概览：有效计数与配方提示 | 注入实验室：有效预算与预览 | 三个配方保存后的终态 |
| --- | --- | --- |
| ![概览显示配方生效](v10/05-overview-recipe-1440.png) | ![注入实验室显示配方生效](v10/06-injection-recipe-1440.png) | ![场景配方终态](v10/09-recipes-final-1440.png) |
| **浅色主题 · 场景配方终态** | | |
| ![浅色场景配方](v10/10-recipes-final-light-1440.png) | | |

### 交付健康 · 交付报告与结论

| 未体检基线：先看提醒（2 / 4 步） | 激活配方后的交付健康（不是虚假 4 / 4） |
| --- | --- |
| ![交付健康基线](v10/02-delivery-baseline-1440.png) | ![配方生效时的交付健康](v10/08-delivery-recipe-active-1440.png) |

### 手机 · 390 × 844（暗色）

| 390px · 场景配方顶部 | 390px · 场景配方卡片 | 390px · 交付健康结论 |
| --- | --- | --- |
| ![390 场景配方顶部](v10/11-recipes-390-top.png) | ![390 场景配方卡片](v10/12-recipes-390-cards.png) | ![390 交付健康顶部](v10/13-delivery-390-top.png) |
| **390px · 交付健康清单** | | |
| ![390 交付健康清单](v10/14-delivery-390-checklist.png) | | |

### 回归 · 团队洞察（停用配方后的全局口径，112 / 112）

| 重置确认模态（焦点在「先不重置」） | 重置后空态 | 洞察总览 |
| --- | --- | --- |
| ![重置模态](v10/ins-01-insights-reset-dialog-1440.png) | ![洞察空态](v10/ins-02-insights-empty-1440.png) | ![洞察总览](v10/ins-03-insights-top-1440.png) |
| **14 天趋势** | **标准覆盖地图** | **质量信号** |
| ![洞察趋势](v10/ins-04-insights-trend-1440.png) | ![覆盖地图](v10/ins-05-insights-coverage-1440.png) | ![质量信号](v10/ins-06-insights-quality-1440.png) |
| **最近观测（11 条全量）** | **浅色主题** | **390px · 洞察顶部** |
| ![最近观测](v10/ins-07-insights-recent-1440.png) | ![浅色洞察](v10/ins-08-insights-light-1440.png) | ![390 洞察顶部](v10/ins-09-insights-390-top.png) |
| **390px · 覆盖地图** | **390px · 观察趋势** | |
| ![390 覆盖地图](v10/ins-10-insights-390-coverage.png) | ![390 趋势](v10/ins-11-insights-390-trend.png) | |

### 回归 · 主 E2E 中的十三视图与无障碍（111 / 111）

| 1440 · 概览 | 1440 · 场景配方 | 1440 · 注入实验室 |
| --- | --- | --- |
| ![主 E2E 概览](v10/main-1440-overview.png) | ![主 E2E 场景配方](v10/main-1440-recipes.png) | ![主 E2E 注入实验室](v10/main-1440-injection.png) |
| **1440 · 交付健康** | **1440 · 团队洞察** | **768 · 场景配方** |
| ![主 E2E 交付健康](v10/main-1440-delivery.png) | ![主 E2E 团队洞察](v10/main-1440-insights.png) | ![768 场景配方](v10/main-768-recipes.png) |
| **390 · 概览** | **390 · 场景配方** | **390 · 交付健康** |
| ![390 主 E2E 概览](v10/main-390-overview.png) | ![390 主 E2E 场景配方](v10/main-390-recipes.png) | ![390 主 E2E 交付健康](v10/main-390-delivery.png) |
| **390 · 导航抽屉** | **无障碍 · 规范详情抽屉** | **无障碍 · 命令面板叠在抽屉之上** |
| ![390 导航抽屉](v10/main-390-nav-open.png) | ![无障碍抽屉](v10/main-a11y-drawer.png) | ![命令面板叠在抽屉上](v10/main-a11y-palette-over-drawer.png) |

### 自动断言与已核对的边界（v10）

- `scripts/e2e-recipes-delivery.mjs`：**182 / 182**，11 组；真实输入、真实点击、真实剪贴板读取、真实浏览器下载并比对下载文件与原始 Markdown（忽略行尾差异）字节内容、真实 `recipes.json` / `state.json` 读取；最终不变式断言 settings / drafts / cache / history 未漂移且 0 console / pageerror。截图由该脚本在真实页面采集。R12 改动的预览 / 注入 / 报告英文 prompt 断言由同一脚本执行。
- `scripts/e2e-insights.mjs`：**112 / 112**，在停用配方后的全局口径重跑；`scripts/e2e.mjs`：**111 / 111**，十三视图 × 六视口与 a11y。
- 单测 / Host 集成 **232 / 232**（含写失败回滚、写链串行与 `stop()` 等待、报告转义、R01–R04/R11 结论与计数用例、R12 prompt 校验 / 缺失告警 / 不回退 `rule` / 语言校验 / 只注入 prompt、R16 缺 prompt 不计有效注入 / 不虚报 `ready` / 4/4；`prompt.test` 10 项）；客户端 smoke PASS（rev `c1ba50df1a16`，1413 字面 + 16 动态）。
- 未覆盖 / 不作为证明的事项：详见 [`evidence/v10/README.md`](../iterations/evidence/v10/README.md) 与复审记录。截图仅证明当时页面状态，不替代独立视觉审计；v10 未新增 GitHub 写路径，交付健康不主动运行体检（`ready` 的体检 pass 路径由单测与 v9 体检证据支撑）。本轮未重跑旧版专属浏览器套件（authoring / bridge / doctor / review / insights-race）；流程桥、创作工坊、R16 等的单元与集成覆盖见迭代记录 §4.3。

### 截图文件校验和（v10，37 张）

| 文件 | 字节 | SHA-256 |
| --- | ---: | --- |
| 01-recipes-empty-1440.png | 427,104 | 64bb7bae66a96c6a7dc5018dd2227f9f31958da54be39516a026b59c05e5d861 |
| 02-delivery-baseline-1440.png | 567,201 | 95bfe501cfa3ba2c2d920c2c26fc16c231b1ac9123ab8f2d686aba0d0770e670 |
| 03-editor-live-preview-1440.png | 439,368 | 14e9344804cc1bd19b7506412706c674abc1f92732fcd2c0dd8a42c47413523e |
| 04-recipes-active-1440.png | 446,606 | 11f6b49d37191806ef460fc34b67c9a69a17bc3200874983e50ef886293bb99f |
| 05-overview-recipe-1440.png | 646,520 | dfe6f631f01d447170b2314861b66ce71a2336f87344b5c1fd837f7161fe4a21 |
| 06-injection-recipe-1440.png | 490,997 | fa496f211dc7eadd445c4f3ee394659f063231acb77f8c6681342550efe61b86 |
| 07-recipes-preset-active-1440.png | 500,954 | f9d279978ba9be891a64e5724221cd5ec1c6208edc9a329e2b88f26aa26488c5 |
| 08-delivery-recipe-active-1440.png | 567,808 | a36fcba44e62ab49a54a38624759db446c717548e327dc41918fea763be53e72 |
| 09-recipes-final-1440.png | 581,235 | a8b07e31f25db2d53f91ec9dca76f5697ea29e734623f61b7ffb6cb6432a7f47 |
| 10-recipes-final-light-1440.png | 545,994 | 91007a08d48e276ddbeea2ba57b5198dc09e290b10e44c8532745469f2ce3f43 |
| 11-recipes-390-top.png | 182,725 | ff55e00ff7271b902e81e34df7d5dbdc39ee5f4e78c46250ed6ae49411d7f7f6 |
| 12-recipes-390-cards.png | 193,311 | df592e2a6bc0f4986089f1e324fb00b9314edbbd2e37be0633b14bbeec6d0936 |
| 13-delivery-390-top.png | 209,673 | 62a8230c2d5a7958e93e7a46df38ada97bf01b3e3b2195654548a84c9bf8f930 |
| 14-delivery-390-checklist.png | 157,271 | 13919e671246bba701fbb290b838648a636f8e90ac0fa5aa2392ec2bab1b8f89 |
| ins-01-insights-reset-dialog-1440.png | 305,949 | 8551fac39158a111b1c8e3b69188f6d32026df16baa56ef75793d3e02035b962 |
| ins-02-insights-empty-1440.png | 558,337 | cee53b072290511c861edbf776dc22dd12fefa67a5c11372fe1b8931014d57c7 |
| ins-03-insights-top-1440.png | 545,050 | 25464122e0476de56800b5586c7ea6f5ee3c1a0bf02e2f0661586903e11e79fd |
| ins-04-insights-trend-1440.png | 431,989 | 5f877b5ee57d544c79843012d262f07ba348022626d56fb7fe0a3ce1345e6b91 |
| ins-05-insights-coverage-1440.png | 414,795 | 4a07d236e5f7a692d94d92b6b4a3277d4c15718872f2ec544771b009de0c55b3 |
| ins-06-insights-quality-1440.png | 453,169 | 3afaad13ea70b85dcb79d6c8f5dc990c91f9bdd0827c48234afd8b289e84e263 |
| ins-07-insights-recent-1440.png | 420,793 | 3a1c5b553330e3c6b72382737712ac3b52b3050dcdf8f0fb0cc53620ab77191b |
| ins-08-insights-light-1440.png | 520,041 | 92f95d34afc16b36fad85117db6eee3e6848336f6905343d10dba8a7194721c7 |
| ins-09-insights-390-top.png | 214,423 | b847439fc74912e8614506e578ef1d1b713439333dc535a42cdf91af20d9a394 |
| ins-10-insights-390-coverage.png | 159,029 | 045bfc8e8158d97b59524c5b4ab65cc48ec029ae9e5776f28523ba4ba520c207 |
| ins-11-insights-390-trend.png | 162,515 | 773782f978e010e05503dac8dc1faeb823852ee53547dcc8669c37f51ea2854d |
| main-1440-delivery.png | 531,218 | d814c3b32e3e40c44e78656e2279759763cf4baa7573888a0ec7d6dd7ee5f9b4 |
| main-1440-injection.png | 416,239 | fc3839eb5cdb8d5713dff40d06d9c8a6a26454c7283ad31f9fd8adef1572e83b |
| main-1440-insights.png | 519,175 | 39e5830bccaa7b592b40ca7c023ad25416ad53de46332a998730fef6d86fac4d |
| main-1440-overview.png | 640,213 | 7016ddc0b299fde50a525a2b78d797fcba0ea2a6930415f649281e009b7a8af2 |
| main-1440-recipes.png | 546,515 | 15851b61f4a94168c3959720eea1bf4019b29251c2bd00eff244be3f84f886d8 |
| main-390-delivery.png | 201,277 | 78d0815a34d9457d00af54235662ad281f7140cacfc4e5127fe35c5b04a7cf27 |
| main-390-nav-open.png | 90,204 | 5c553d261328da7470b83048323a8bf937766f4e7e3f394012dd6de308bd2ab3 |
| main-390-overview.png | 255,348 | e64676538633331100b55ad906be50fc458c573f059cc7b7b946c015cdff21a1 |
| main-390-recipes.png | 193,317 | 75cdf9b047b8757c6f8a1226fc9bb418e8ce43a24a21192117459d23461e187a |
| main-768-recipes.png | 394,619 | 7f051052aec7faa7184732ba49d93d80bf1ef3ab141e630c76f15ef8b245b1fc |
| main-a11y-drawer.png | 392,346 | 3fbc3867cea4403aec19a9a06795eaad3ac6f0950b86574077f75920879d8ec9 |
| main-a11y-palette-over-drawer.png | 289,540 | ab974c9d480a8321af22f934733a063e51e59a04712d4f7b6ec0c0ed2332dd28 |

合计 37 张、14,612,868 字节。校验：

```powershell
Get-ChildItem docs/screenshots/v10/*.png | Get-FileHash -Algorithm SHA256
```

---


## v9.0.0 存档 · 团队洞察 Team Insights

`v9/` 下 11 张截图来自**真实 DSH Web GUI**（`onboard-verify` profile，真实私有标准仓库 `kanghelyu/dsh-onboard-sync-standards`，11 条标准，HEAD `bb852c20ad3eea5465ac1db7680272f5a6f4f95e`；同时装载真实 `deepseek-flow 0.11.0`）中的 Playwright 运行，不是设计稿、不是 mock。证据采集自最终冻结构建 `lib/client.rev = f8541a803f10`（`lib/client.js` 1,182,356 字节，sha256 `3cc5bd181f94dae2debeaf94d84ee4113868ab069e0ab18427815a45fea897ee`；`lib/index.js` 374,528 字节，sha256 `3da9b5f60709e7e72ec61f4bf0b00c7fba21ac9dc8bf02e3d5b34354f079bd37`），截图采集轮实例 PID 3044（`.tmp/server-v9i.log`）；R10–R12 仅改 Host，client 产物未变，最终证据轮使用 PID 40216（`.tmp/server-v9m.log`，14:37–14:52）与最终实例 PID 40296（`.tmp/server-v9n.log`，14:52 起）。采集时间 2026-12-21 12:43–12:44（Asia/Shanghai；R01–R09 全部整改并重建后的重拍，截图均在回滚大型夹具、恢复正常播种之后采集）。暗色为宿主默认，浅色通过 `page.emulateMedia({ colorScheme: "light" })` 让宿主与插件同时切换。`v8/`、`v7/` 及更早目录保留为存档；截图是真实运行记录，不是像素级回归基线。另有 4 张大型夹具截图在 [`docs/iterations/evidence/v9/large/`](../iterations/evidence/v9/large/)（14:51，40 条 recent / 24 工作区 / 390 顶部），不混入正常状态截图集。

### v9.0.0 · 团队洞察 Team Insights

`e2e-insights.mjs` 在真实插件上跑通 10 组 112 项：真实重置模态（焦点 / Esc / 取消 / 确认）→ 重置后空态与本地不变量 → 在真实验收会话「同频 Onboard Sync 插件验收测试」中触发 5 次真实 `onboard_*` 工具调用 → 逐项对照本机台账（6 次提示词渲染 / 6252 字符 / 5 次工具调用 / 11 条标准：8 已注入、1 仅读取、2 尚未用到）→ 隐私检查 → Markdown 导出与剪贴板复制 → 覆盖地图抽屉与焦点回归 → 推荐跳转体检再返回 → 390 可读性与触控（R06）→ 终态一致性。R01–R09 整改后：`07` 显示全部 11 条最近活动；`01` 重置模态初始焦点在安全按钮「先不重置」；390 三张为加大字号与热区后的重拍。数据来自实际注入钩子与工具调用，不是 mock RPC。重置与播种会改写验证 profile 的 `insights.json`，结束时台账保留播种结果；不改标准、设置、草稿与快照历史。

证据生成命令：

```powershell
$env:ONBOARD_E2E_URL = "http://127.0.0.1:56873/?token=..."   # 从 .tmp/server-v9i.log 取实际地址
$env:PLAYWRIGHT_PATH = "D:/agent working/dsh-deepseek-flow/node_modules/playwright"
$env:ONBOARD_E2E_SHOTS = ".tmp/v9i-e2e"
node scripts/e2e-insights.mjs    # 10 组 112 项：重置 / 空态 / 真实观测 / 对账 / 隐私 / 导出 / 抽屉 / 体检跳转 / 可读性 / 终态
```

### 桌面 · 暗色 1440 × 900（团队洞察关键状态）

| 重置确认 · 真模态（背景 inert；初始焦点在「先不重置」） | 重置后空态（全部尚未用到） | 洞察总览 · 统计与覆盖率 |
| --- | --- | --- |
| ![重置确认模态](v9/01-insights-reset-dialog-1440.png) | ![团队洞察空态](v9/02-insights-empty-1440.png) | ![团队洞察总览](v9/03-insights-top-1440.png) |
| **14 天观察趋势（逐日数值可被辅助技术读取）** | **标准覆盖地图（互斥主渠道）** | **质量信号与行动建议** |
| ![观察趋势](v9/04-insights-trend-1440.png) | ![覆盖地图](v9/05-insights-coverage-1440.png) | ![质量信号](v9/06-insights-quality-1440.png) |
| **最近观测（11 条真实事件全部展示）** | | |
| ![最近观测](v9/07-insights-recent-1440.png) | | |

### 桌面 · 浅色 1440 × 900

| 浅色 · 团队洞察总览（累计注入口径：8 条已注入 / 占标准库 73%） |
| --- |
| ![浅色团队洞察](v9/08-insights-light-1440.png) |

### 手机 · 390 × 844（暗色）

| 390px · 洞察顶部与统计 | 390px · 覆盖地图 | 390px · 观察趋势 |
| --- | --- | --- |
| ![390 团队洞察顶部](v9/09-insights-390-top.png) | ![390 覆盖地图](v9/10-insights-390-coverage.png) | ![390 观察趋势](v9/11-insights-390-trend.png) |

### 自动断言覆盖的矩阵（v9）

- `e2e-insights.mjs`：**112/112**，10 组（3 + 28 + 14 + 43 + 3 + 9 + 3 + 2 + 3 + 4）。1440×900 暗色关键状态（重置模态、空态、总览、趋势、覆盖、质量、最近观测）、1440×900 浅色总览、390×844 暗色顶部 / 覆盖 / 趋势；390 校验 `.ob-main__scroll` 与 `document.body` 无横向溢出、无越界元素（装饰性 `.ob-ins-hero__bg` 被容器裁切，按设计排除）、14 个字号探针达到下限、≥5 个主操作均 ≥44×44px；重置、导出、抽屉、体检跳转与终态一致性均走真实宿主；全程 0 console / page error。
- **大型夹具**（辅助证据，不动正常截图）：`large-check.mjs` 15/15；40 条 recent 全量渲染、24 个工作区不截断（1440 两列 / 390 单列）、累计注入 9 条（active 8 + disabled 1）口径、六态含已停用、390 操作热区；截图与 15 项实测摘要见 [`evidence/v9/large/`](../iterations/evidence/v9/large/)。
- `e2e.mjs`：**十一视图 × 六视口**（1440×900、1180×860、1080×860、900×800、768×900、390×844）的布局 / 导航 / 无溢出 / 焦点 / 命令面板等覆盖到团队洞察视图；`99/99`（视图矩阵截图在 `.tmp/v9i-main/`，未全部归档）。
- 其它真实验收同构建回归：`e2e-authoring` 34/34、`e2e-bridge` 64/64（含真实 DSF）、`e2e-doctor` 56/56；单测 **197/197**、客户端 smoke **1227** 字面 + 15 动态前缀。
- 证据日志：[`docs/iterations/evidence/v9/`](../iterations/evidence/v9/README.md)，其中 `e2e-insights.log`（112/112）、`e2e-insights-large.log`（15/15）、`e2e-main.log`（99/99）、`e2e-authoring.log`、`e2e-bridge.log`、`e2e-doctor.log`、`insights-ledger.json`、`insights-report.md`、`insights-summary.json` 与 `large/` 7 文件；截图原目录 `.tmp/v9i-e2e/`（UTF-16 捕获日志归档时已转存为 UTF-8）。
- 独立复审：`v9-reviewer` 首轮 `PASS WITH FIXES`（1 P1 + 5 P2 + 3 P3）→ 终审新增 R10（P2）/ R11（P2）/ R12（P3）→ 全部整改后最终复核 **PASS — 0 P0 / 0 P1 / 0 P2 / 0 P3 未关闭**（累计 12 项全部关闭）；最终结论与覆盖范围见 [`reviews/v9.0.0.md`](../iterations/reviews/v9.0.0.md)。

### 截图文件校验和（v9，11 张）

| 文件 | 字节 | SHA-256 |
| --- | ---: | --- |
| `v9/01-insights-reset-dialog-1440.png` | 300,720 | `2c8bf65a3c3904843d0a3362995f246cf16e87b170f360257fea96cb366c90cd` |
| `v9/02-insights-empty-1440.png` | 548,619 | `8ba726a21f28c63303acf47406b9d7e0f0b16e1f20314f66894815d8a6b6be3b` |
| `v9/03-insights-top-1440.png` | 536,217 | `3cebb24c31264bf3ad61307cf8f09489e6b3368aeae7db391cfe81613c0d1e18` |
| `v9/04-insights-trend-1440.png` | 421,447 | `d5f34d53850e5fc3a91426cea03436dc0fceaea185b6b448420f99d1bc5a623e` |
| `v9/05-insights-coverage-1440.png` | 404,966 | `b08d7d5ddd13faf31c1573cb552810d5e13192ec71e5c4592c7ac5412fbfe84c` |
| `v9/06-insights-quality-1440.png` | 442,877 | `f7e64b00629723575f373bc9f35b613aae11d4c75ec4b6e375865913976f0d6a` |
| `v9/07-insights-recent-1440.png` | 410,977 | `090b2138acf9e3018fe78aaaebe7bd2db8caf3a9b9847e56d82905fb1b6da42e` |
| `v9/08-insights-light-1440.png` | 513,685 | `df42d09a0a7e42ff14f90e23347b420fd799990f89e399ce482a64fb3a219046` |
| `v9/09-insights-390-top.png` | 214,930 | `26440fe9fe5ce78c0066f4c04330dd9ddc64b75e97f5c45c78055699a9ca79b1` |
| `v9/10-insights-390-coverage.png` | 159,034 | `af7d781887fe1642eade535f544c198c9107dfe3591b0d90457d69110623b155` |
| `v9/11-insights-390-trend.png` | 162,170 | `5bf4c2bbed8288bba87d001231425d09b57b29f218af9aca4bd95bbb4af0b941` |

---

## v8.0.0 存档 · 体检与时光机 Doctor & Time Machine

`v8/` 下 18 张截图来自**真实 DSH Web GUI**（`onboard-verify` profile，真实私有标准仓库 `kanghelyu/dsh-onboard-sync-standards`，11 条标准，HEAD `bb852c20ad3eea5465ac1db7680272f5a6f4f95e`；同时装载真实 `deepseek-flow 0.11.0`）中的 Playwright 运行，不是设计稿、不是 mock。证据采集自最终冻结构建 `lib/client.rev = 493828c46959`（`lib/client.js` 1,083,198 字节，sha256 `a6d36f2687164f336e4e7bf09c2573994c3f53c5e309ae5f4a39fb85337318d0`；`lib/index.js` 323,674 字节，sha256 `8956efab8fdff69bbe37d6a4029a0222f220417342bfe0b35c1765cbccc5ccb5`），验证实例 PID 44512；采集时间 2026-12-21 09:40–09:43（Asia/Shanghai；首轮复审整改与追加 P2 残留修复后的最终重拍）。暗色为宿主默认，浅色通过 `page.emulateMedia({ colorScheme: "light" })` 让宿主与插件同时切换。`v7/` 及更早目录保留为存档。

`e2e-doctor.mjs` 在真实插件上跑通：真实 GitHub 只读体检（5 个检查组 22 项）、首次基线 / 手动快照 / 跨仓导入拒绝 / 同仓导入 / 差异对比 / 恢复前自动存档 / 恢复后体检退化 / 恢复基线 / 真实同步恢复全绿 / 逐条清理；结束时只留本机基线，测试可重复执行。截图里出现的 `onboard-sync-snapshot-*.json` 由真实「导出」按钮下载，JSON 证据已脱敏归档到 `docs/iterations/evidence/v8/`。

证据生成命令：

```powershell
$env:ONBOARD_E2E_URL = "http://127.0.0.1:56873/?token=..."   # 从 .tmp/server-v8f.log 取实际地址
$env:PLAYWRIGHT_PATH = "D:/agent working/dsh-deepseek-flow/node_modules/playwright"
$env:ONBOARD_E2E_SHOTS = ".tmp/v8-e2e-fix2"
node scripts/e2e-doctor.mjs      # 8 组 56 项：体检 / 键盘 Tabs / 快照 / 导入 / 同视图恢复后自动重检 / 回退 / 修复 / 清理 / 双主题 / 390
```

### 桌面 · 暗色 1440 × 1000（体检与时光机关键状态）

| 体检 · 顶部（结论环、计数、操作） | 体检 · 分组卡片（22 项检查） | 体检 · 底部（历史 / 存储 / 边界） |
| --- | --- | --- |
| ![体检顶部](v8/01-doctor-top-1440.png) | ![体检分组](v8/02-doctor-sections-1440.png) | ![体检底部](v8/03-doctor-bottom-1440.png) |
| **时光机 · 首次基线（1/24）** | **新建快照 · 真模态（Portal `alertdialog`）** | **手动快照创建后（2/24）** |
| ![初始时间线](v8/04-time-initial-1440.png) | ![新建快照模态](v8/05-create-dialog-1440.png) | ![创建后时间线](v8/06-time-created-1440.png) |
| **对比导入快照 · 字段 + 正文 diff（1 项更新）** | **恢复确认 · 自动存档承诺 + 恢复历史设置选项** | **恢复导入快照后 · 自动 `before-restore` 存档** |
| ![时间线差异](v8/07-time-diff-1440.png) | ![恢复确认模态](v8/08-restore-dialog-1440.png) | ![恢复导入快照后](v8/09-time-restored-import-1440.png) |
| **恢复后体检 · 诚实警告（待重新校验）** | **恢复基线 · 对比导入快照呈「回退」** | **重新同步后体检 · 恢复全绿** |
| ![恢复后体检退化](v8/10-doctor-regression-1440.png) | ![恢复基线后](v8/11-time-restored-baseline-1440.png) | ![同步后体检恢复](v8/12-doctor-recovered-1440.png) |
| **清理后时光机 · 只剩本机基线** | | |
| ![清理后时间线](v8/13-time-clean-1440.png) | | |

### 桌面 · 浅色 1440 × 1000

| 浅色 · 体检 | 浅色 · 时光机 |
| --- | --- |
| ![浅色体检](v8/14-doctor-light-1440.png) | ![浅色时光机](v8/15-time-light-1440.png) |

### 手机 · 390 × 844（暗色）

| 390px · 体检顶部 | 390px · 时光机时间线 | 390px · 时光机对比 |
| --- | --- | --- |
| ![390 体检](v8/16-doctor-390.png) | ![390 时光机](v8/17-time-390.png) | ![390 对比](v8/18-time-390-compare.png) |

### 自动断言覆盖的矩阵（v8）

- `e2e-doctor.mjs`：1440 暗色主流程、1440 浅色体检 / 时光机、390 暗色体检 / 时光机 / 对比；390 对 `.ob-root` 及 `document.body` 做横向溢出与越界元素检查（装饰性 `.ob-doc-hero__bg` 被容器裁切，按设计排除）；全程 0 console error / page error。
- `e2e.mjs`：十视图 × 六视口（1440×1000、1180×860、1080×860、900×800、768×900、390×844）的布局 / 导航 / 无溢出检查覆盖到新的体检与时光机视图；`93/93`。
- 证据日志：[`docs/iterations/evidence/v8/e2e-doctor.log`](../iterations/evidence/v8/e2e-doctor.log)（56/56）；截图原目录 `.tmp/v8-e2e-fix2/`。

---

## v7.0.0 存档 · 审阅室 Review Room

`v7/` 下 14 张截图来自**真实 DSH Web GUI**（`onboard-verify` profile，真实私有标准仓库 `kanghelyu/dsh-onboard-sync-standards`，11 条标准；同时装载真实 `deepseek-flow 0.11.0`）中的 Playwright 运行，不是设计稿、不是 mock。证据采集自最终冻结构建 `lib/client.rev = 7f2a0e71c7fe`（`lib/client.js` 924,600 字节，sha256 `35830520aa733c2d0e41abf9e6c95c2f5db5aa8182d8b4c7f26479d7ba89c147`；`lib/index.js` 239,039 字节，sha256 `4d4591fff0e5fca7473ba0eb842d2d07a21dedf51c94c39a466df8e2d3ce26a1`），验证实例 PID 42796；采集时 DSH 宿主为浅色主题（`data-theme="light"`）。真实 GitHub 写操作只在独立验证 profile 上执行；桌面 profile 未参与真实合并 / 关闭。`v6/`、`v5/`、`v4/` 保留上一版截图作为对照。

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
