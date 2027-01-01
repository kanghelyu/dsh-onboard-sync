# 中文交付报告 · 同频 Onboard Sync v11.6.0

> **2027-01-01 状态更新（v11.6.0，当前公开版本）**：当前公开版本为 **v11.6.0**，已发布 [GitHub Release v11.6.0](https://github.com/kanghelyu/dsh-onboard-sync/releases/tag/v11.6.0)（tag `v11.6.0`）。预构建包 `dsh-onboard-sync-11.6.0.tgz` **746,326 B** / SHA-256 `64b4e7b0826f96a801f96839dd8859c7d8556ca3416b49e4b17737273f50e84c`，并上传 `SHA256SUMS.txt`；另附同字节固定名 `dsh-onboard-sync.tgz`（用于 `releases/latest/download/`，哈希相同）。这是 v11.4（多仓库工作区、GitHub 全仓接入与 Subagent 规范生成）、v11.5（生成前明确确认与安全加固）、v11.5.1（滑块轨道与滑块同步修复）、v11.6（可由用户选择模型的上下文提示词自动更新）的合并发布；最终验收 **360/360 单测通过**、`client-smoke` PASS、客户端构建 rev `082a24ee104a`、`lib/index.js` 630,545 B、`lib/client.js` 2,120,490 B。npm latest 仍为 `dsh-onboard-sync@11.1.0`（本机 `npm whoami` 为 `ENEEDAUTH`；按用户要求本次不发布 npm），请使用 GitHub Release tarball。制作机本地完整验收归档 `docs/iterations/evidence/` 含私有 fixture 名、本机路径与测试日志，未随公开仓库分发；仓库随发布提供产品源码、构建产物、测试、发布文档与本地可复现的说明。介绍视频 03:51 术语修订版（230.533 s）与完整视频交付包保留在本机 `release/video/`，未上传 GitHub Release。发布后提交的插件市场条目更新 [PR #28354](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/28354)（v11.6.0 与 DeepSeek Flow v0.12.2；`check` 与 `Submission gate` 通过）**已于 2026-12-30T19:54:38Z 由维护者合并**（merge commit `ea0b8457ce3fce2daa799948742d12f8e80ca923`），条目固定 tarball 已更新到最新版本；公共站点版本号与一键安装目标仍按 npm 映射解析，npm 未发布期间可能显示旧版或一键安装旧版，最新版也可直接使用 GitHub Release tarball。详情见 [VIDEO.md](VIDEO.md) 与 [MARKETPLACE.md](MARKETPLACE.md) §9。
>
> **2026-12-24 更新（v11.2.0，历史）**：当时版本为 **v11.2.0（Forest Studio）** — 按用户「更简洁高效又美观、中英文一致、手机端与字号」的反馈完成整站视觉重塑与双语收口，并经两轮独立评审（UX 收尾 PASS、发布审计 PASS）。验收见 [iterations/v11.2.0.md](iterations/v11.2.0.md)，独立评审见 [v11.2.0-ux.md](iterations/reviews/v11.2.0-ux.md) 与 [v11.2.0-release.md](iterations/reviews/v11.2.0-release.md)。已发布 [GitHub Release v11.2.0](https://github.com/kanghelyu/dsh-onboard-sync/releases/tag/v11.2.0)（tag / 发布提交 `1ac93cd`；`dsh-onboard-sync-11.2.0.tgz` **631,129 B** / sha256 `90ddbfe1a0f843845a116669609398430b4b05a615820f97747a1522c405687c`）；从公网 Release URL 在全新 web profile 中实测安装、启动并渲染（`v11.2.0`、11 条规范、同步成功；1 条 404 来自未安装 DSF 的已知边界）。插件市场条目更新 **[PR #26167](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/26167)**（提交 `c6492c1a`，基于 `origin/main`）为 **OPEN / CLEAN / MERGEABLE**，`check` 与 `Submission gate` 均已通过，等待维护者审阅；它取代并关闭 v11.1.0 的 [PR #26045](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/26045)。**npm 未发布 v11.2.0**：发布后 `npm whoami` 仍为 `ENEEDAUTH`，需要维护者登录 / 2FA，npm latest 仍为 11.1.0；当前请使用 GitHub Release tarball。完整状态见 [iterations/v11.2.0.md](iterations/v11.2.0.md) §5 与 [MARKETPLACE.md](MARKETPLACE.md) §7。
>
> **2026-12-24 更新（v11.1.0，历史）**：v11.1.0（按用户复核反馈完成界面减负复盘、英文单复数与残留打磨，并经两轮真实 DSH 走查），验收见 [iterations/v11.1.0.md](iterations/v11.1.0.md)；v11.0.0 的历史记录见 [iterations/v11.0.0.md](iterations/v11.0.0.md)。本页以下保留 v10.0.0 交付快照，v11 系增量状态以顶部更新与 [MARKETPLACE.md](MARKETPLACE.md) §6 / §7 为准。v11.1.0 已发布 [GitHub Release](https://github.com/kanghelyu/dsh-onboard-sync/releases/tag/v11.1.0)（`dsh-onboard-sync-11.1.0.tgz`，617,873 B / sha256 `b48b8746cf1ae2db4d15fd0f726213b4e9986cc10f388fa0f9647152146b48a0`）；v11.1.0 的条目更新 [PR #26045](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/26045) 曾通过 CI，现已由 v11.2.0 的 #26167 取代并关闭；DeepSeek Flow v0.12.0 的 #25983 仍 OPEN / CLEAN 待审。npm 曾因账号 2FA 暂缓，后于 2026-12-24 在用户确认后发布：[`dsh-onboard-sync@11.1.0`](https://www.npmjs.com/package/dsh-onboard-sync/v/11.1.0) 与 [`deepseek-flow@0.12.0`](https://www.npmjs.com/package/deepseek-flow/v/0.12.0) 均发布成功（npm latest 即这两个版本）；全新目录 `npm install` 与隔离 `DSH_HOME` 下的 `dsh plugin --profile web add` 均实测成功，详见 [iterations/v11.1.0.md](iterations/v11.1.0.md) §5 与 [MARKETPLACE.md](MARKETPLACE.md) §6。发布包内 README / CHANGELOG 为发布时快照，npm 状态以仓库文档为准。

交付日期：2026-12-22（Asia/Shanghai）。项目从空工作区完成 **10 个大版本**，公开于 <https://github.com/kanghelyu/dsh-onboard-sync>（MITNC-1.0，source-available），并已向 Awesome DSH Plugin 提交收录 PR。本页是验收入口与真实状态汇总；细节以链接的原始文档、复审记录、证据和命令输出为准。

## 1. 现在拿到什么

> 下表保留 v10.0.0 交付时的快照；当前 v11.6.0 的发布包、验收与市场状态见文首更新及 §6–§7。

| 交付物 | 位置 / 状态 |
| --- | --- |
| 公开源码仓库 | <https://github.com/kanghelyu/dsh-onboard-sync>，`main` 最新提交 `368f8b4`（视频文档），功能发布提交 `9a839eb` / tag `v10.0.0` |
| 安装包（公开重打包） | 本机 `release/dsh-onboard-sync-10.0.0.tgz`；501,623 B / SHA-256 `783f873f27e9b9482cf9135c703b774dcb9756cb0273d9f4f2c0efd0a5088d57`；[Release v10.0.0](https://github.com/kanghelyu/dsh-onboard-sync/releases/tag/v10.0.0) 附件 |
| 插件市场条目 | **PR [#25356](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/25356)**，OPEN / 非 Draft / `MERGEABLE`；CI `check` 仍 `QUEUED`，尚无维护者审阅或评论；收录与否由维护者决定，见 [MARKETPLACE.md](MARKETPLACE.md) |
| 介绍视频（v11.6.0 · 03:51 术语修订版） | 本机 `release/video/onboard-sync-v11.6.0-tour.mp4`（230.533 s，83,862,202 B，SHA-256 `452d5d9a0e0af53ad57a99ec07d78dc2f2315e03d40bfd27aba2fd88de33f15e`）；封面、SRT、故事板、QC、CUA 证据与边界见 [VIDEO.md](VIDEO.md)。历史 v2、03:58 目的优先版与 04:14 CUA 补拍版均归档在制作工程，不在当前清单中 |
| 十版实现与验证 | 源码 `src/`、构建 `lib/`、测试 `test/`、端到端 `scripts/e2e*.mjs`；发版记录见 [CHANGELOG.md](../CHANGELOG.md) 与 [ROADMAP.md](ROADMAP.md) |
| 验收与证据 | [ACCEPTANCE.md](ACCEPTANCE.md)、[v10 迭代记录](iterations/v10.0.0.md)、[v10 复审记录](iterations/reviews/v10.0.0.md)、[证据索引](iterations/evidence/v10/README.md)、[37 张截图索引](screenshots/README.md) |

**公开安装实测**：全新 profile 执行 `dsh plugin add <Release URL>`，12.9 秒装入 `dsh-onboard-sync 10.0.0`；补 Web 宿主后真实 DSH/Edge 打开插件，「同频 Onboard」13 个导航项与私有源同步状态正常，0 console/page error。`github:` pnpm 简写在本机网络下超过 7 分钟未返回，未纳入已验证路径；README 只把 Release tarball 标为已实测。

## 2. 产品是什么

一个 DeepSeek Harness 项目对接插件：团队把开发流程、踩坑守则写进**同一个 GitHub 仓库**，Host 定时自动同步为 DSH 的上下文；每条标准按层生效——常驻（`always`）、按工作区触发（`matching`）、其他只通过 `onboard_*` 工具按需读取（`manual`）——不把整本手册塞进提示词。Client 提供 13 个真实视图：总览、规范库、场景配方、注入实验室、交付健康、创作工坊、审阅室、流程桥、标准流、同步动态、团队洞察、体检与时光机、设置。

核心不变量：一条标准只有一个事实来源；失败保留上一版缓存；写路径不直写默认分支、不绕过 GitHub 分支保护；`ready` 只汇总已知事实、不虚报；所有 Agent 提示词为简洁英文，自动注入只使用每条 ≤160 字符的英文 `prompt`，不把规则正文当提示词。

## 3. 十个大版本

| 版本 | 主题 | 关键交付 |
| --- | --- | --- |
| v1.0.0 | Foundation | 同步与注入骨架、GitHub 私有仓、`onboard_*` 工具、可视化工作台与本地设置 |
| v2.0.0 | Quiet Context & Retrieval | 常驻 / 项目触发 / 按需层，工作区匹配、检索与注入预算 |
| v3.0.0 | Reliability & Resilience | 同步状态机、失败降级与缓存保留、输入边界与工具契约 |
| v4.0.0 | Accessible & Responsive Shell | 响应式、390px 移动端、模态焦点管理与可访问性 |
| v5.0.0 | Authoring Studio | 在界面里写标准、草稿校验、创建分支与 PR、Host 写回安全 |
| v6.0.0 | DeepSeek Flow Bridge | 把所选标准与检查点编译成合法 DSF 流程，在 Flow Studio 真实导入、激活与求值 |
| v7.0.0 | Review Room | 读 PR、逐字段查看、门禁保护下真实合并 / 关闭与归档 |
| v8.0.0 | Doctor & Time Machine | 只读体检、5 组 22 项检查、本机规范快照与恢复 / 回退 |
| v9.0.0 | Team Insights | 本机观测哪些规范真正注入 / 被读 / 被预算挤出；导出、重置与并发安全 |
| v10.0.0 | Context Recipes & Delivery Health | 场景配方按角色 / 任务切换有效标准组与预算；交付健康给出三态结论、四步引导、六项清单与可带走的报告；R12 英文短提示词与 R16 有效计数 |

每个版本的验收数据、修复项与边界见对应 `docs/iterations/v<版本>.md`；v3 起有独立 reviewer 记录，v10 经历 **5 轮独立复审**。

## 4. v10 最终验收（冻结构建 `lib/client.rev = c1ba50df1a16`）

| 闸门 | 结果 |
| --- | --- |
| 单元 / 集成 | **232/232 PASS**（含 v9 基线 197；R16 新增 3 项锁定缺 `prompt` 不计有效注入 / 不虚报完成 / 不出现 ready） |
| 客户端烟雾 | **PASS**，1413 字面 `ob-*` class + 16 动态前缀，loader / apply / slot / style injection / SSR 全过 |
| 主 E2E（真实 DSH + Edge） | **111/111 PASS**：13 视图 × 6 视口含 a11y，56 张原始截图 |
| 场景配方与交付健康 E2E | **182/182 PASS**：空态、校验、重名、启停、删除守卫、有效计数、复制 / 下载、390 与浅色、局部写不变式、英文 `prompt` 断言 |
| 团队洞察 E2E | **112/112 PASS**：停用配方后回归；真实重置、真实工具调用播种、隐私、导出、390、终态 |
| 布局探针 | 四组（配方 1440/390、交付 1440/390）可见 `<11px` 文本均为 0，无横向溢出 |
| 独立复审 | **PASS — 未关闭 0 P0 / 0 P1 / 0 P2 / 0 P3，17/17 项 finding 全部关闭**；终稿 sha256 `6a6b81c0…cb3cfe` |

R16 后受影响项与最终冷构建复核见 [v10 复审记录](iterations/reviews/v10.0.0.md) 与 [v10 迭代记录 §4](iterations/v10.0.0.md)。公开重打包与视频没有改变运行代码或冻结构建。

## 5. 独立复审

- v10 五轮：首轮 `PASS WITH FIXES`（0 P0 / 1 P1 / 7 P2 / 3 P3 = 11 项 R01–R11），后续加入 R13–R18 文档口径 / 验证项；**R16（P2）** 由复审者独立探针确认修复；最终 PASS，17/17 关闭。R12 是用户新增需求，不计 finding。
- 复审者未修改产品代码与构建；未独立重跑旧版专属浏览器 E2E；未做真实人工读屏或跨浏览器回归。报告本身写明这些边界。
- v9 最终 12/12 项关闭并通过；v8、v7、v6、v5、v3 复审记录均在 [iterations/reviews/](iterations/reviews/)。

## 6. 开源、市场与视频

- **开源**：仓库已转 PUBLIC，MITNC-1.0；公开前扫描全部 tracked 文件、历史与证据，令牌模式 0 命中；团队私有标准源仓保持私有、不在包内。GitHub 许可证自动识别为 `Other`（MITNC 非 OSI 许可），条款以仓库 `LICENSE` 为准。
- **市场**：条目 `data/plugins/kanghelyu__dsh-onboard-sync.yml`，分类 `workflow`，固定 `v10.0.0` tarball 与 raw 图标；8 张真实截图与 `screenshots.json`。上游生成器与 `check-submission` 本地预检通过。PR 当前 `OPEN`、`MERGEABLE`、CI `check` 排队约 45 分钟仍 `QUEUED`（首个 fork PR 的常见审批门槛），**尚未合并 / 尚未被收录**；录用以 PR 页面与维护者决定为准，见 [MARKETPLACE.md](MARKETPLACE.md)。
- **介绍视频（当前 v11.6.0 · 03:51 术语修订版，2026-12-30）**：3 分 51 秒（230.533333 s）/ 1920×1080 / 30 fps / 6916 帧，83,862,202 B，成片 EBU `−16.0 LUFS / LRA 4.7 LU / true peak −0.9 dBTP`，全片解码无错误。把旁白、字幕与图形里的内部简称统一成更直白的「每次对话自动注入 / 命中场景才追加 / 需要时再查阅」（真实插件界面既有标签不改）；沿用「为什么需要 → 这一步解决什么 → 用起来是什么样」的结构：以「这周要发版」串起总览、规范库与场景配方，以「仓库变了，提示词怎么跟上」讲清 v11.6 提示词自动更新，最后落到创作工坊。32 条旁白全部重新定时（24 条按修订文案重新合成，8 条未改文案沿用）；原创配乐《同频 · 轻声》按新章节做 17 段保音高变速重剪（0.9837–1.4545×），音效重排并重新混音；总览重录了真实页面「同步完成：更新 1（共 11 条，rev 13203a5）」；**未做人工听审**。**第 05 章由 Computer Use 在隔离 DeepSeek Harness 桌面窗口实际点击完成**（开启自动更新 → 选演示模型 → 仓库变化 → 同步 → 只更新 `clear-delivery-notes`；真实 CUA 截图重排）；其余六个工作区为隔离 Web 界面的 Playwright 连续分帧实拍，开场/章节/收束/片尾为原创动态图形。制作和验收边界见 [VIDEO.md](VIDEO.md)、`release/video/QC-REPORT.md` 与 `release/video/CUA-EVIDENCE.md`。本地 mock 仓库 + 本地演示模型，未触碰用户私有窗口；v11.6.0 已于 2026-12-30 作为 GitHub Release 发布，npm latest 仍为 11.1.0；成片与完整交付包仅在本机 `release/video/`，未上传 Release。
- **历史视频**：v2 版（89.86 s）已由 v11.6.0 取代，完整包移入制作工程 `onboard-sync-video/archive/v2-release-video-20261230/`；03:58 目的优先版及旧发布包移入 `onboard-sync-video/build/archive/before-terminology/`；较早的 04:14 CUA 补拍版及旧发布包移入 `onboard-sync-video/build/archive/before-purpose/pre-purpose-release-video/`；v11.2 长片留在 `onboard-video-v3/`。旧版本哈希只作历史记录，不再出现在当前 `release/video/SHA256SUMS.txt`。

## 7. 已知边界（不粉饰）

- 市场 PR 未合并、CI 未完成；不能称为“已上架市场”。
- 自动注入的英文 `prompt` 可能比中文原文占用更多字节 / 字符，项目不宣称具体 token 降幅；减少的是自动注入的每条规则文本量与正文暴露。
- v10 的 `ready` 路径主要发生在真实体检通过后；浏览器 E2E 未在该状态下截图，单测覆盖所有分支。v10 未重跑旧版专属 flow / authoring / review 浏览器 E2E，回归以单测、smoke 与受影响断言为限。
- `github:` 简写安装与面板直接填 GitHub URL 未完成实测；Release tarball 路径已实测。
- 当前 v11.6.0 视频的 Computer Use 只用于**第 05 章**：在隔离 DeepSeek Harness 桌面窗口实际点击，取真实窗口截图后重排（不是连续 CUA 录屏）；其余六个工作区由 Playwright 驱动隔离 Web 界面实拍，开场/章节/收束/片尾为原创图形。浏览器 Edge 的 CUA 授权超时未重试；没有读取、截图或点击用户主 DSH 或其它私密窗口。mock 仓库切换 rev 由外部测试夹具触发；自动更新演示由本地演示模型返回合法提示词；创作工坊只到保存草稿，未真实提交 PR。配乐为同一首原创曲目按新章节重剪、音效重排；32 条旁白全部重新定时（24 条按修订文案重新合成，8 条未改文案沿用）；没有人工听审；成片与工程包只在本地 `release/video/`，未上传 GitHub Release。v11.6.0 已于 2026-12-30 发布，片尾 GitHub 搜索入口现已可用。

更完整的逐条边界见 [ACCEPTANCE.md §已知边界](ACCEPTANCE.md)、[v10 复审记录](iterations/reviews/v10.0.0.md) 与 [v9 迭代记录](iterations/v9.0.0.md)。
