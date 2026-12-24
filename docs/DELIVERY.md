# 中文交付报告 · 同频 Onboard Sync v10.0.0

> **2026-12-24 更新（v11.2.0，当前版本）**：当前版本为 **v11.2.0（Forest Studio）** — 按用户「更简洁高效又美观、中英文一致、手机端与字号」的反馈完成整站视觉重塑与双语收口，并经两轮独立评审（UX 收尾 PASS、发布审计 PASS）。验收见 [iterations/v11.2.0.md](iterations/v11.2.0.md)，独立评审见 [v11.2.0-ux.md](iterations/reviews/v11.2.0-ux.md) 与 [v11.2.0-release.md](iterations/reviews/v11.2.0-release.md)。已发布 [GitHub Release v11.2.0](https://github.com/kanghelyu/dsh-onboard-sync/releases/tag/v11.2.0)（tag / 发布提交 `1ac93cd`；`dsh-onboard-sync-11.2.0.tgz` **631,129 B** / sha256 `90ddbfe1a0f843845a116669609398430b4b05a615820f97747a1522c405687c`）；从公网 Release URL 在全新 web profile 中实测安装、启动并渲染（`v11.2.0`、11 条规范、同步成功；1 条 404 来自未安装 DSF 的已知边界）。插件市场条目更新 **[PR #26167](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/26167)**（提交 `c6492c1a`，基于 `origin/main`）为 **OPEN / CLEAN / MERGEABLE**，`check` 与 `Submission gate` 均已通过，等待维护者审阅；它取代并关闭 v11.1.0 的 [PR #26045](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/26045)。**npm 未发布 v11.2.0**：发布后 `npm whoami` 仍为 `ENEEDAUTH`，需要维护者登录 / 2FA，npm latest 仍为 11.1.0；当前请使用 GitHub Release tarball。完整状态见 [iterations/v11.2.0.md](iterations/v11.2.0.md) §5 与 [MARKETPLACE.md](MARKETPLACE.md) §7。
>
> **2026-12-24 更新（v11.1.0，历史）**：v11.1.0（按用户复核反馈完成界面减负复盘、英文单复数与残留打磨，并经两轮真实 DSH 走查），验收见 [iterations/v11.1.0.md](iterations/v11.1.0.md)；v11.0.0 的历史记录见 [iterations/v11.0.0.md](iterations/v11.0.0.md)。本页以下保留 v10.0.0 交付快照，v11 系增量状态以顶部更新与 [MARKETPLACE.md](MARKETPLACE.md) §6 / §7 为准。v11.1.0 已发布 [GitHub Release](https://github.com/kanghelyu/dsh-onboard-sync/releases/tag/v11.1.0)（`dsh-onboard-sync-11.1.0.tgz`，617,873 B / sha256 `b48b8746cf1ae2db4d15fd0f726213b4e9986cc10f388fa0f9647152146b48a0`）；v11.1.0 的条目更新 [PR #26045](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/26045) 曾通过 CI，现已由 v11.2.0 的 #26167 取代并关闭；DeepSeek Flow v0.12.0 的 #25983 仍 OPEN / CLEAN 待审。npm 曾因账号 2FA 暂缓，后于 2026-12-24 在用户确认后发布：[`dsh-onboard-sync@11.1.0`](https://www.npmjs.com/package/dsh-onboard-sync/v/11.1.0) 与 [`deepseek-flow@0.12.0`](https://www.npmjs.com/package/deepseek-flow/v/0.12.0) 均发布成功（npm latest 即这两个版本）；全新目录 `npm install` 与隔离 `DSH_HOME` 下的 `dsh plugin --profile web add` 均实测成功，详见 [iterations/v11.1.0.md](iterations/v11.1.0.md) §5 与 [MARKETPLACE.md](MARKETPLACE.md) §6。发布包内 README / CHANGELOG 为发布时快照，npm 状态以仓库文档为准。

交付日期：2026-12-22（Asia/Shanghai）。项目从空工作区完成 **10 个大版本**，公开于 <https://github.com/kanghelyu/dsh-onboard-sync>（MITNC-1.0，source-available），并已向 Awesome DSH Plugin 提交收录 PR。本页是验收入口与真实状态汇总；细节以链接的原始文档、复审记录、证据和命令输出为准。

## 1. 现在拿到什么

| 交付物 | 位置 / 状态 |
| --- | --- |
| 公开源码仓库 | <https://github.com/kanghelyu/dsh-onboard-sync>，`main` 最新提交 `368f8b4`（视频文档），功能发布提交 `9a839eb` / tag `v10.0.0` |
| 安装包（公开重打包） | 本机 `release/dsh-onboard-sync-10.0.0.tgz`；501,623 B / SHA-256 `783f873f27e9b9482cf9135c703b774dcb9756cb0273d9f4f2c0efd0a5088d57`；[Release v10.0.0](https://github.com/kanghelyu/dsh-onboard-sync/releases/tag/v10.0.0) 附件 |
| 插件市场条目 | **PR [#25356](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/25356)**，OPEN / 非 Draft / `MERGEABLE`；CI `check` 仍 `QUEUED`，尚无维护者审阅或评论；收录与否由维护者决定，见 [MARKETPLACE.md](MARKETPLACE.md) |
| 介绍视频 v2 | 本机 `release/video/onboard-sync-intro-v10.mp4`（89.86 s，`41698b82…aeded`）；164 文件完整工程包，未上传 Release，见 [VIDEO.md](VIDEO.md) |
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
- **视频 v2**：用户反馈 v1 太长、听不懂、封面不吸睛、配乐有翻页声 → 重做为 89.86 s / 13 镜 / 14 段 xiaohe 旁白；音频 8/8 硬门槛（−15.0 LUFS、−1.6 dBTP、14/14 字幕同步）；全片只用 4 张真实产品截图，其余明确标注“示意/虚构”。ASR 使用 faster-whisper small 复检（CER 6.69%，数字全对，非人工听写；c04→c05 整片复读假象经切片复测排除）。**封面按用户“封面要 4:3”从首版 16:9 重做为 1600×1200 原生 4:3 两张**（`cover.png` 1,743,184 B / `f712d334…9297b`；`cover-story.png` 1,667,178 B / `c2cb7e8f…e19bd`；成片/字幕/音频未变）。完整工程 164 文件 / 602,262,510 B，包内验证器 **117/117 PASS**。v1 归档，旧哈希不再出现在当前 `release/SHA256SUMS.txt`。详见 [VIDEO.md](VIDEO.md)。

## 7. 已知边界（不粉饰）

- 市场 PR 未合并、CI 未完成；不能称为“已上架市场”。
- 自动注入的英文 `prompt` 可能比中文原文占用更多字节 / 字符，项目不宣称具体 token 降幅；减少的是自动注入的每条规则文本量与正文暴露。
- v10 的 `ready` 路径主要发生在真实体检通过后；浏览器 E2E 未在该状态下截图，单测覆盖所有分支。v10 未重跑旧版专属 flow / authoring / review 浏览器 E2E，回归以单测、smoke 与受影响断言为限。
- `github:` 简写安装与面板直接填 GitHub URL 未完成实测；Release tarball 路径已实测。
- 视频为 v2 精简主线版，不展开 v10 场景配方 / 交付健康；ASR 不是人工听写，没有真人听测或多设备外放实测；成片与完整工程包只在本地 `release/video/`，未上传 GitHub Release。

更完整的逐条边界见 [ACCEPTANCE.md §已知边界](ACCEPTANCE.md)、[v10 复审记录](iterations/reviews/v10.0.0.md) 与 [v9 迭代记录](iterations/v9.0.0.md)。
