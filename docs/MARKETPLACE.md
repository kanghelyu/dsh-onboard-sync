# 开源发布与插件市场

> **2027-01-01 状态更新（当前版本 v11.6.0）**：当前公开版本为 **`dsh-onboard-sync@11.6.0`**，已发布 [GitHub Release v11.6.0](https://github.com/kanghelyu/dsh-onboard-sync/releases/tag/v11.6.0)（tag `v11.6.0`）。资产：`dsh-onboard-sync-11.6.0.tgz`（**746,326 B** / SHA-256 `64b4e7b0826f96a801f96839dd8859c7d8556ca3416b49e4b17737273f50e84c`）、同字节固定名 `dsh-onboard-sync.tgz`（供 `releases/latest/download/` 使用）与 `SHA256SUMS.txt`。v11.6.0 汇合 v11.4–v11.6 全部改动，**360/360 单测通过**、`client-smoke` PASS、客户端构建 `082a24ee104a`。npm latest 仍为 `11.1.0`（本机未登录，`ENEEDAUTH`；按用户要求不发布 npm）。插件市场：v11.3.0 + DeepSeek Flow v0.12.1 的条目更新 [PR #26743](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/26743) 已合入（2026-12-26）；v11.6.0 / DSF v0.12.2 的条目更新 [PR #28354](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/28354) 已于 2026-12-30T19:54:38Z 由维护者合并（merge commit `ea0b8457ce3fce2daa799948742d12f8e80ca923`），条目固定 tarball 已为最新。公共站点仍以条目 `npm` 映射解析版本号与一键安装目标，npm 未更新期间页面可能仍显示 `11.1.0` / `0.12.0`、一键安装可能取 npm 旧版；最新版可直接使用 GitHub Release tarball 安装。状态见 §9。**以下 §1–§7 为 v10.0.0–v11.2.0 的历史记录；当前状态以本段与 §8–§9 为准。** 新验收归档 `docs/iterations/evidence/v11.4/`–`v11.6.0/` 含私有 fixture 名与本机路径，保留制作机本地，未随公开仓库分发。视频交付仍在本地 `release/video/`，未上传 Release。

2026-12-22，项目从私有仓库切换为公开仓库，并向 [Awesome DSH Plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 提交收录。以下 §1–§7 保留 v10.0.0–v11.2.0 历史记录；当前 v11.6.0 状态见文首与 §8–§9。功能代码、构建产物与冻结构建 **没有变化**：`lib/client.rev = c1ba50df1a16`，五轮独立复审 PASS 与全部验收数据保持有效。

## 1. 仓库公开状态

| 项 | 值 |
| --- | --- |
| 仓库 | <https://github.com/kanghelyu/dsh-onboard-sync>（PUBLIC） |
| 默认分支 | `main` |
| 许可证 | [MITNC-1.0](../LICENSE)（MIT + NO CLAUDE，source-available） |
| topics | `dsh-plugin`, `dsh`, `deepseek-harness`, `team-standards`, `workflow`, `context-engineering`, `delivery-health`, `onboarding` |
| GitHub Release | [v10.0.0](https://github.com/kanghelyu/dsh-onboard-sync/releases/tag/v10.0.0)（2026-12-22 00:16 +08 发布；tag 仍指向 release commit `9a839eb`） |
| 公开化准备 commit | `c673df5` `chore: prepare public open-source release and marketplace assets` |

**保持私有的内容**：团队标准源仓库 `kanghelyu/dsh-onboard-sync-standards` 不随插件公开，也不在 Release 包内；安装包、仓库、文档与测试证据均不含 GitHub token、会话内容或私有仓管理凭据。公开前的凭据扫描覆盖全部 tracked 文件、历史提交与证据目录，令牌模式 0 命中。

## 2. 公开版安装包（重打包）

Release 附件从冻结 v10 代码上重新打包，除构建产物外只多了公开版 `README.md`、`assets/`、`screenshots.json` 与 package 元数据（`author`、`bugs`、`keywords`、`files`）。

| | 首次 v10 发布包 | 公开重打包（当前） |
| --- | --- | --- |
| 文件 | `dsh-onboard-sync-10.0.0.tgz` | `dsh-onboard-sync-10.0.0.tgz` |
| 大小 | 406,478 B | **501,623 B** |
| SHA-256 | `2e7c10ef9b9909472201515463c7ce44d9908a0f6a4ca03acb47fd7219bb17d9` | **`783f873f27e9b9482cf9135c703b774dcb9756cb0273d9f4f2c0efd0a5088d57`** |

- 当前附件（v11.6.0）：`dsh-onboard-sync-11.6.0.tgz`（**746,326 B** / SHA-256 `64b4e7b0826f96a801f96839dd8859c7d8556ca3416b49e4b17737273f50e84c`）与 `SHA256SUMS.txt`。本地完整清单 `release/SHA256SUMS.txt` 另外记录当前 v11.6.0 **03:51 术语修订版**介绍视频、封面、字幕、故事板、QC、CUA 证据等全部发布文件的校验值，未整份上传。视频成片、封面与工程包只在本机 `release/video/`，说明与哈希见 [docs/VIDEO.md](docs/VIDEO.md)；旧 v2、03:58 目的优先版与 04:14 CUA 补拍版已归档，不再属于当前交付。历史 v10.0.0 附件为 501,623 B / `783f873f…`（见上表）。
- 实测从 Release URL GET 下载成功、sha256 与上表一致；GitHub 自动生成的 HEAD 重定向对 `Invoke-WebRequest -Method Head` 返回 404，GET 正常。
- 旧哈希仅作为历史保留在迭代记录中；当前安装命令、README、`SHA256SUMS.txt` 与 Release 附件以 `783f…` 为准。
- Release notes 用 `.tmp/release-notes-v10.md` 生成；本地记录稿不入库。

### 公开包安装实测（2026-12-22）

用全新 profile 从 Release 公网 URL 安装并实际启动，而不是只检查 tarball 内容：

1. `dsh plugin --profile onboard-release-check add https://github.com/kanghelyu/dsh-onboard-sync/releases/download/v10.0.0/dsh-onboard-sync-10.0.0.tgz` → 退出码 0；profile 首次使用自动初始化，pnpm 下载 tarball 并装入 `dsh-onboard-sync 10.0.0`（`package.json` license 为 `SEE LICENSE IN LICENSE`），12.9 秒完成。
2. 新 profile 默认模板只含 `@deepseek-ai/dsh-base`，不提供 Web 宿主；补上 `@deepseek-ai/dsh-web-app` bundle 后以 `--port 56879` 启动，真实 DSH 输出 `dsh web:` 地址并监听端口。
3. Playwright + Edge 真实打开新 profile → 进入已有验收会话 → 点击「同频 Onboard」标签，插件根 `.ob-root` 可见，13 个导航项齐全（总览、规范库、场景配方、注入实验室、交付健康、创作工坊、审阅室、流程桥、标准流、同步动态、团队洞察、体检与时光机、设置），顶部显示私有源 `kanghelyu/dsh-onboard-sync-standards` 与同步状态；0 console error / 0 pageerror。

这次实测只验证**公开安装包能被真实 DSH 5 步装载并渲染**；业务验收仍以冻结构建 `c1ba50df1a16` 的五轮复审与全套 E2E 为准。安装日志与探针结果在 `.tmp/release-install-check.log`、`.tmp/release-install-probe.utf8.json`（不随仓库发布）。

> 对照：等价的 `dsh plugin add github:kanghelyu/dsh-onboard-sync` 简写会走 pnpm 的 Git 拉取，本机公网测试超过 7 分钟仍未返回（网络连接停在建立状态），已终止并清理临时 profile。因此 README 只把 Release tarball 作为已实测路径，`github:` 简写与面板直接填 GitHub URL 均明确标为未验收。

## 3. 插件市场条目

- 市场仓库：`awesome-dsh-plugin/awesome-dsh-plugin`，条目文件 **`data/plugins/kanghelyu__dsh-onboard-sync.yml`**（单文件投稿，未改 README；README 由上游合并后生成）。
- 提交 fork：`kanghelyu/awesome-dsh-plugin` 分支 `add-dsh-onboard-sync`，初始提交 `5d49a796` `Add kanghelyu/dsh-onboard-sync`（基于上游 `0f2b36b8`），修复提交 `66bdedda` `Fix YAML BOM in kanghelyu/dsh-onboard-sync entry`。
- **PR：[#25356](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/25356)** — `Add kanghelyu/dsh-onboard-sync`。
- **BOM 修复记录（2026-12-22）**：初始提交的条目 YAML 以 UTF-8 BOM（`EF BB BF`）开头，仓库使用的 `js-yaml 5.3.0` 在 `(2:1)` 报 `end of the stream or a document separator is expected`，导致 PR 的 `check` 与 `Submission gate` 失败。`66bdedda` 仅移除这 3 个字节（内容、中文说明、版本号均未变），已推送到同一 fork 分支。修复后本地 `js-yaml` 解析通过，`generate-readme` 与 `check-submission` 均通过；CI 结果以 PR 页面为准。
- 分类：`workflow`。条目说明只描述可核对的功能：私有 GitHub 规范仓同步、创作与审阅、配方级上下文注入、DeepSeek Flow 流程桥、交付前检查；没有最高级或营销词。
- **关于分类（2026-12-22 复核）**：上游 `contributing.md` 的 `category` 是**单值**，只能从 23 个分类（`agi`、`ui`、`usage`、`theme`、`model`、`identity`、`session`、`memory`、`tools`、`wsl`、`browser`、`vision`、`voice`、`docs`、`skill`、`workflow`、`git`、`notify`、`dev`、`security`、`remote`、`market`、`fun`）中选一个，`scripts/lib/entries.mjs:209` 会拒绝未知值或非单值；没有 `team` 分类，也不能在一个条目上挂多个分类。上游评审说明明确写着分类体系会持续拆分/改名/合并（`security`、`browser`、`git`、`docs`、`remote`、`voice` 等都从大分类拆出），**不会因为分类打回投稿**，维护者认为更贴切时会直接重排，投稿者只需选最接近的一个。因此保留 `workflow`（工作流与自动化）：本插件把团队开发流程和守则共享、按场景装配并注入上下文，再串起创作、审阅、流程桥与交付检查；不在条目里另造 `team` 等新分类，也不拆成多个条目刷榜。若上游未来真正拆出团队/规范类，可由维护者重排，或随新版本更新条目。
- `tarball` 固定到 `v10.0.0` 的带版本文件名，不使用 `latest/download/`（避免后续 release 轮换时链接失效）；`icon` 为 GitHub raw 托管的 `assets/icon-180.png`。
- 商店截图由插件仓库根目录 [`screenshots.json`](../screenshots.json) 声明 8 张 v10 实测截图（概览、配方、交付、洞察、注入、编辑器、浅色、390 移动端），全部为仓库内真实文件；详细清单见 [docs/screenshots/README.md](screenshots/README.md)。

### 条目内容

```yaml
url: https://github.com/kanghelyu/dsh-onboard-sync
name: kanghelyu/dsh-onboard-sync
category: workflow
description:
  en: 'Syncs team engineering standards from a private GitHub repository into DeepSeek Harness, with a shared authoring and review surface, previewable recipe-scoped context injection, DeepSeek Flow workflow bridges, and delivery readiness checks.'
  zh: '把团队开发流程与踩坑守则放在同一个 GitHub 仓库共享，自动同步为 DeepSeek Harness 中可预览、可按场景注入的上下文，并提供规范创作、PR 审阅、DeepSeek Flow 流程桥、体检、时光机、团队洞察和交付前检查。'
icon: https://raw.githubusercontent.com/kanghelyu/dsh-onboard-sync/main/assets/icon-180.png
tarball: https://github.com/kanghelyu/dsh-onboard-sync/releases/download/v10.0.0/dsh-onboard-sync-10.0.0.tgz
```

### 本地预检（BOM 修复后）

| 检查 | 结果 |
| --- | --- |
| 条目 YAML 编码与解析 | 无 BOM（首字节 `75 72 6C`，长度 846）；`js-yaml 5.3.0` 解析通过，中英文说明长度 240 / 119 字符 |
| `node scripts/generate-readme.mjs` | 通过，16,706 条目重新生成；条目出现在 README 第 12903 行；生成文件已还原、未提交 |
| `node scripts/check-submission.mjs --base 0f2b36b8 --json .submission-check.json` | `{"ok":true,"checked":1,"failures":[],"incomplete":[]}`；`0f2b36b8` 是本 PR 的基线提交（上游 `origin/main` 已前进 512 个提交，用它当 base 会把别人的 986 个条目算进来，故不用于本 PR）；仓库声明 `dsh.bundle`、创建满 1 天、未归档 |
| 资源 URL | 图标、8 张截图、Release tarball 全部 HTTP 200；tarball 下载 sha256 与条目一致 |
| 仓库年龄 | 创建于 `2026-12-20T15:16:06Z`，提交时已超过 1 天 |
| PR 模板 | 一个文件、`dsh.bundle`（`dsh.bundle.patch: ./cordis.patch.yml`）、`dsh-plugin` topic、分类与描述均已核对 |

> 市场收录以维护者审阅与合并为准；CI 通过只是前置条件。

## 4. 维护与后续发版

1. 在 `dsh-onboard-sync` 更新代码 → 全套验收 → 更新 `package.json` / `CHANGELOG.md` / `docs/` → 构建并提交。
2. `npm pack` 出包；截图更新写回仓库 `docs/screenshots/` 与 `screenshots.json`；图标由 `scripts/make-market-icon.py`（Python + Pillow）重生成。
3. 打新 tag、创建 GitHub Release 并上传 `.tgz` 与校验值；同步更新市场条目中的 `tarball`（带新版本文件名/标签）、`icon` 若路径变更，以及本仓库 README 的安装命令与哈希。
4. 市场条目只改自己的 `data/plugins/kanghelyu__dsh-onboard-sync.yml`；新 PR 不要手工编辑上游 README，也不要提交凭据。
5. `release/` 产物（安装包、验收视频）不入版本库；公开交付的哈希与路径记录在本文件、迭代记录和交付报告。

---

## 5. v11.0.0 发布记录（2026-12-24）

> §1–§4 保留 2026-12-22 的 v10.0.0 公开化与首次投稿记录；§5 为 v11.0.0 发布时的记录；§6 为 v11.1.0 发布时的记录；§7 为 v11.2.0 发布时的记录；§8 为 v11.3.0 发布时的记录；**当前 v11.6.0 记录见 §9**。

| 项 | 状态 |
| --- | --- |
| 当前版本 | `dsh-onboard-sync@11.0.0`；DeepSeek Flow `deepseek-flow@0.12.0`（DSF 仓库独立发布） |
| GitHub Release | [onboard v11.0.0](https://github.com/kanghelyu/dsh-onboard-sync/releases/tag/v11.0.0)（tag `bc61986`）：`dsh-onboard-sync-11.0.0.tgz` 610,973 B / sha256 `ca95d260d8caa853070cb66e37e1df6a9557cad272ecbac1d0ddcaf32bf77864`；`SHA256SUMS.txt` 只列安装包。已重新下载核对哈希一致 |
| 插件市场更新 PR | onboard：[PR #25984](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/25984) — tarball 固定到 `v11.0.0`，描述更新两级导航与随 DSH 语言切换的中英文界面；DeepSeek Flow：[PR #25983](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/25983) — tarball 固定到 `v0.12.0`，描述补充下载量、热度/最新/相关度排序与模糊搜索。两条 PR 均基于最新 `origin/main` 重建、运行 `node scripts/generate-readme.mjs` 同步 `README.md` / `README.zh.md`；CI 与维护者审阅进行中，最终收录以合并为准 |
| npm | **未发布 v11.0.0**：发布需要账号 2FA 网页确认；两次生成的确认链接均未完成批准（第一次过期；第二次在用户明确选择「先不要发布 npm」后中止）。npm 上最新仍为 `dsh-onboard-sync@10.0.0`、`deepseek-flow@0.11.4`；当前请使用 GitHub Release tarball 安装 |
| 截图物料 | `screenshots.json` 已切换为 8 张 v11 实拍（英文 7 张 + 中文总览 1 张），见 [docs/screenshots/README.md](screenshots/README.md) 与 [v11 迭代记录](iterations/v11.0.0.md) |
| 条目文件 | `data/plugins/kanghelyu__dsh-onboard-sync.yml`、`data/plugins/kanghelyu__dsh-deepseek-flow.yml` |

---

## 6. v11.1.0 发布记录（2026-12-24）

> v11.1.0 发布时记录（历史）。v11.0.0 是 v11 首次发布（两级导航 + 中英文界面随 DSH 语言切换）；v11.1.0 是发布后按用户反馈做的减负复盘与英文打磨。

| 项 | 状态 |
| --- | --- |
| 当前版本 | `dsh-onboard-sync@11.1.0`（v11.0.0 的后续修补版；DeepSeek Flow 仍为 `deepseek-flow@0.12.0`，独立仓库发布） |
| GitHub Release | [onboard v11.1.0](https://github.com/kanghelyu/dsh-onboard-sync/releases/tag/v11.1.0)：`dsh-onboard-sync-11.1.0.tgz` **617,873 B** / sha256 `b48b8746cf1ae2db4d15fd0f726213b4e9986cc10f388fa0f9647152146b48a0` / `shasum` `bdf0a278b15ca664f7baf6bea43b99fe2b6f9b6d`；`SHA256SUMS.txt` 只列安装包。解包 24 个文件 / 2,488,171 B；已解包核对包内 README / CHANGELOG 与发布提交一致 |
| 版本验收 | `lib/client.rev = 91924742cd2f`；269/269 单测 PASS、客户端 smoke PASS（1,367 字面 `ob-*` class + 15 动态前缀）；真实 DSH `onboard-v11` profile 下中英文桌面 13 项 × 2 + 英文 390px 移动走查、文本审计与两轮复审（自审，非独立第三方）；详见 [iterations/v11.1.0.md](iterations/v11.1.0.md) 与 [ACCEPTANCE.md](ACCEPTANCE.md) |
| 插件市场更新 PR | onboard v11.1.0 更新 PR：[PR #26045](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/26045)（分支 `update-onboard-sync-v1110`，提交 `84e1eb5b`；基于最新 `origin/main` `0d4cdaa5`；tarball 固定到 `v11.1.0`，描述更新更安静的两级界面、每页一个清晰主操作与随 DSH 语言切换的中英文界面；本地重新生成 README.md / README.zh.md 各仅改动本条目 1 行（17,144 条目），`--check` 通过，`scripts/check-submission.mjs --base origin/main` 通过（1 entry / all pass））。截至回填时 PR OPEN / MERGEABLE；CI `check`（PR check，run [51509211907](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/actions/runs/51509211907)）已通过（2m29s），`Submission gate`（run [159188379393](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/runs/159188379393)）已通过；尚无维护者审阅或标签，PR 评论与最终合并以 PR 页面为准。v11.0.0 的 [PR #25984](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/25984) 已由 #26045 取代并关闭（已留言指向新 PR）；DeepSeek Flow v0.12.0 的 [PR #25983](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/25983) 仍 OPEN，`check` 与 `Submission gate` 均已通过，待维护者审阅 |
| npm | **已发布（2026-12-24，发布后补记）**：用户完成账号 2FA 确认后，[`dsh-onboard-sync@11.1.0`](https://www.npmjs.com/package/dsh-onboard-sync/v/11.1.0) 与 [`deepseek-flow@0.12.0`](https://www.npmjs.com/package/deepseek-flow/v/0.12.0) 均发布成功，npm latest 即这两个版本。onboard 包 617,873 B / 24 文件 / shasum `bdf0a278b15ca664f7baf6bea43b99fe2b6f9b6d` / integrity `sha512-bOfUO1SQjmuHgdxfLOxUCvfRuM7V1cH7III/EI6oyIpy3A0sK8F0/PcSQdN13O4u0K1paWTr9UTDVEW2OG6r5A==`；全新目录 `npm install` 41 包、安装后的 `lib/client.js` / `lib/index.js` SHA-256 与冻结构建一致；隔离 `DSH_HOME` 下 `dsh plugin --profile web add dsh-onboard-sync@11.1.0` 与 `dsh plugin --profile web add deepseek-flow@0.12.0` 均 exit 0 且版本正确。发布包内 README 是打包时快照（npm 状态仍写未发布），仓库文档已补记；2FA 临时状态已清理 |
| 截图物料 | `screenshots.json` 为 8 张 v11.1 实拍（英文 7 张 + 中文总览 1 张）；完整 15 张（11 英文桌面 + 1 中文总览 + 3 张 390px 移动）在 [docs/screenshots/v11.1/](screenshots/v11.1/)，索引见 [docs/screenshots/README.md](screenshots/README.md) |
| 条目文件 | `data/plugins/kanghelyu__dsh-onboard-sync.yml`（onboard）、`data/plugins/kanghelyu__dsh-deepseek-flow.yml`（DeepSeek Flow，本仓库仅留档，改动在 DSF 仓库/其 PR） |

---

## 7. v11.2.0 发布记录（2026-12-24）

> 本节为 v11.2.0 发布时记录（历史）。v11.2.0（Forest Studio）是按用户复核反馈完成的简洁高效 + 视觉重塑 + 中英文一致性版本，经过两轮独立评审：UX 收尾 PASS（无剩余 P1）、发布审计在最终构建 `088a120a1aec` 上 PASS（无 P0 / P1 / P2）。

| 项 | 状态 |
| --- | --- |
| 当前版本 | `dsh-onboard-sync@11.2.0`（DeepSeek Flow 仍为 `deepseek-flow@0.12.0`，独立仓库发布） |
| GitHub Release | [onboard v11.2.0 — Forest Studio · 视觉重塑与双语一致性](https://github.com/kanghelyu/dsh-onboard-sync/releases/tag/v11.2.0)（2026-12-24 10:03:40 UTC 发布，非草稿）：tag / 发布提交 `1ac93cd`；`dsh-onboard-sync-11.2.0.tgz` **631,129 B** / sha256 `90ddbfe1a0f843845a116669609398430b4b05a615820f97747a1522c405687c` / `shasum` `b6bc4252283543f08e4a81aea726e7cc54c2af2d`；`SHA256SUMS.txt` 102 B（sha256 `cea3a7ba38fa0e41249f872cedc0bd705fab771c7898e44ec8f87ee853f168a1`，只列安装包）。解包 24 文件 / 2,541,050 B；公网重新下载哈希与本地一致，包内 README / CHANGELOG 与发布提交一致 |
| 版本验收 | `lib/client.rev = 088a120a1aec`；`lib/client.js` 1,798,028 B sha256 `e8f5bab87779726a24abd31fb289fd409be73a7b1bbf1c05531649ebc5d1519a`，`lib/index.js` 432,882 B sha256 `c25013c055385bf22126b87d8d130683568683fc8a3cd613c60c354626250233`；269/269 单测 PASS、客户端 smoke PASS（1,393 字面 `ob-*` class + 15 动态前缀）；真实 DSH 下 EN / ZH 桌面 13 视图 × 2、EN / ZH 390px 各 13 视图，全部 `overflow 0 / wide 0`；中文界面遗留英文扫描与字号探针通过；详见 [iterations/v11.2.0.md](iterations/v11.2.0.md) 与 [ACCEPTANCE.md](ACCEPTANCE.md) |
| 独立评审 | UX 收尾：**PASS — no remaining P1 visual/UX blocker. Ship it.**（复核终版 EN / ZH 桌面与移动截图、最终源码与指标；残留为已知触控目标 / 装饰小字 / 移动洞察 hero 高度 / 容器查询 / 日志差异等非阻断项）；发布审计：**PASS — clear to ship**（最终构建 `088a120a1aec`，无 P0 / P1 / P2；确认 i18n 修复、269 项测试、版本一致、Host 改动仅版本常量且无新增安全面；保留 P3 边界记录）。记录见 [reviews/v11.2.0-ux.md](iterations/reviews/v11.2.0-ux.md)、[reviews/v11.2.0-release.md](iterations/reviews/v11.2.0-release.md) |
| 插件市场更新 PR | **[PR #26167](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/26167)**（分支 `update-onboard-sync-v1120`，提交 `c6492c1a7f6d78900d9e8af415e86dbc55343fd3`；基于 `origin/main` `0d4cdaa5`；tarball 固定到 `v11.2.0`，描述同步两级导航、浅色 Forest Studio 主题、中英文界面随 DSH 语言切换与双语一致性）。本地 `node scripts/generate-readme.mjs` 仅改 README.md / README.zh.md 本条目各 1 行（17,144 条目），`scripts/check-submission.mjs --base origin/main` 通过。回填时 **OPEN / CLEAN / MERGEABLE**；CI `check`（run [51562595156](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/actions/runs/51562595156/job/159361259573)，2m44s，完成于 10:12:23 UTC）与 `Submission gate`（run [159363644630](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/runs/159363644630)，完成于 10:13:58 UTC）均 SUCCESS；等待维护者审阅，最终收录以合并为准。旧 [PR #26045](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/26045)（v11.1.0）已留言指向本 PR 并在 10:09:56 UTC 关闭 |
| npm | **未发布 v11.2.0**：发布后 `npm.cmd whoami` 仍为 `ENEEDAUTH`，`npm view dsh-onboard-sync version` 为 `11.1.0`；发布需要维护者账号登录与 2FA。当前请使用 GitHub Release tarball；待维护者在已登录环境执行 `npm publish` 后以本节更新为准。npm 11.1.0 的既有发布状态见 §6 |
| 公开安装验证 | 在真实 DSH home 中新建临时 web profile `onboard-release-v1120`，先用 `--from-default-profile web` 从官方 web 模板初始化（仅 `dsh plugin --profile <new> add` 自动生成的 profile 只含 base，不含 web-app，不能直接启动 Web 宿主），再从公网 Release URL 执行 `dsh plugin add` → 退出码 0，装入 `dsh-onboard-sync 11.2.0`，安装后的 `lib/client.js` / `lib/index.js` 哈希与发布构建一致。使用隔离 `dataDir` overlay 启动（避免写入用户真实插件数据）并真实打开 DSH：进入已有会话 → 点击 Onboard Sync 标签 → `.ob-root` 可见（1153×824），顶栏显示 `v11.2.0`、11 条规范、私有源 `kanghelyu/dsh-onboard-sync-standards` 与 `Sync complete`，Overview 标题 “The right standards, right on time.”；无 pageerror，1 条 console 404 来自未安装 DSF 的 `POST /api/dflow/allFlows`（已知边界，流程桥降级正常）。验证完成后已停止服务并删除临时 profile，未改动用户原有 profile 与插件数据。探针与日志在 `.tmp/release-install-*`（不入库） |
| 截图物料 | `screenshots.json` 为 8 张 v11.2 实拍（总览 / 规范 / 配方 / 洞察 / 交付 / 体检 / 设置 / 移动总览），完整 15 张（8 英文桌面 + 4 中文桌面 + 3 张 390px 英文移动）在 [docs/screenshots/v11.2/](screenshots/v11.2/)，索引见 [docs/screenshots/README.md](screenshots/README.md)。截图采集于构建 `97296b0d81c2`；最终构建 `088a120a1aec` 仅多中文洞察数值索引前缀修复，不影响归档画面 |
| 条目文件 | `data/plugins/kanghelyu__dsh-onboard-sync.yml`（onboard；tarball 指向 `v11.2.0`） |

### 已知边界（v11.2.0）

- **npm**：v11.2.0 未发布（`ENEEDAUTH`）；GitHub Release 与市场 PR 均已完成。此为唯一未完成的发布渠道。
- **市场 PR**：CI 通过且 CLEAN/MERGEABLE，但尚未合入；收录以维护者审阅为准。
- **中文界面残留英文**：品牌式英文副标（如顶栏 `TEAM STANDARD FLOW`、部分眉题）、`BODY DIFF`、高级设置字段标签、启动错误页 `CONNECTION LOST`、技术标识 / 用户数据（草稿正文、DSF 工作流节点标题等）保留；详细清单见 [iterations/v11.2.0.md](iterations/v11.2.0.md) §4。
- **其他**：触控目标部分 28–30px / 徽章 34px；装饰性小字 8.5–9.5px；移动洞察 hero 约 520px；390 与 1440 已实测，中间宽度（1280 等）未验证；深色主题最终未全量重走 / 未归档；未重跑旧 E2E；以上均不阻断发布，详见 [iterations/v11.2.0.md](iterations/v11.2.0.md) §4。

---

## 8. v11.3.0 发布记录（2026-12-26，历史）

> v11.3.0 新增私有项目文档库。v11.4–v11.5.1 为其后的本地迭代，已于 2026-12-30 随 v11.6.0 合并发布。

| 项 | 状态 |
| --- | --- |
| 版本 | `dsh-onboard-sync@11.3.0`；DeepSeek Flow v0.12.1 独立发布 |
| GitHub Release | [v11.3.0](https://github.com/kanghelyu/dsh-onboard-sync/releases/tag/v11.3.0)（2026-12-26 04:57:43 UTC 发布）；tag `v11.3.0` 指向 `3b26f8c`；`dsh-onboard-sync-11.3.0.tgz` **659,070 B** / sha256 `457032bfbd30d938a3fa258145397f3cfc994b7f899477037552a654c45e77a5`；`SHA256SUMS.txt` 95 B / sha256 `fdc589d9c9e0e5d02bf218f2e3c9f336a7f59361fdc2ef3cc44193d52c3625cf` |
| 插件市场 | [PR #26743](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/26743)「Update kanghelyu Flow to 0.12.1 and Onboard Sync to 11.3.0」，2026-12-26 16:27:10 UTC 由维护者合并（merge commit `729595a6591150cd1223e56799963ec18d6b8631`）。维护者说明后续仅更新 `data/plugins/*.yml`，避免修改自动生成的 README 造成冲突 |
| npm | 未发布到 npm（截至 v11.6.0 发布前 npm latest 仍为 `11.1.0`）；请使用 GitHub Release tarball |

## 9. v11.6.0 发布记录（2026-12-30，当前）

> 当前版本与市场状态以本节为准。v11.6.0 合并 v11.4（多仓库工作区与 GitHub 仓库接入）、v11.5（生成前明确确认与安全加固）、v11.5.1（滑块轨道与滑块同步）、v11.6（可自选模型的上下文提示词自动更新）。

| 项 | 状态 |
| --- | --- |
| 当前版本 | `dsh-onboard-sync@11.6.0`；DeepSeek Flow v0.12.2 独立发布 |
| GitHub Release | [v11.6.0](https://github.com/kanghelyu/dsh-onboard-sync/releases/tag/v11.6.0)（2026-12-30）；tag `v11.6.0`；`dsh-onboard-sync-11.6.0.tgz` **746,326 B** / sha256 `64b4e7b0826f96a801f96839dd8859c7d8556ca3416b49e4b17737273f50e84c`；同字节固定名 `dsh-onboard-sync.tgz`（2027-01-01 补充，用于 `releases/latest/download/`，哈希相同）；`SHA256SUMS.txt`（`SHA256 34B8666586DBA91FEAB5ACCE612A61F0497DAA7476DDA94F363816CCE39F3A0F  dsh-onboard-sync-11.6.0.tgz`，文件 SHA-256 `34B8666586DBA91FEAB5ACCE612A61F0497DAA7476DDA94F363816CCE39F3A0F`）只列版本名安装包 |
| 版本验收 | `node --test test/*.test.mjs` **360/360 通过**；`node scripts/build.mjs` 构建客户端 `rev 082a24ee104a`（`lib/index.js` 630,545 B、`lib/client.js` 2,120,490 B）；`node scripts/client-smoke.mjs` PASS。真实 live 与浏览器验收记录保存在制作机本地 `docs/iterations/evidence/`（v11.4 含真实私有 fixture 仓库、验收 PR 已清理；v11.6.0 含手动 5/5 刷新等），未随公开仓库分发 |
| npm | **未发布 v11.6.0**：`npm whoami` 为 `ENEEDAUTH`，npm latest 仍为 `11.1.0`；按用户要求本次不发布 npm。请使用 GitHub Release tarball |
| 视频 | v11.6.0 03:51 术语修订版（230.533 s / 6916 帧 / 1920×1080 / 30fps）与完整发布包在本地 `release/video/`，**未上传 GitHub Release**；见 [VIDEO.md](VIDEO.md) |
| 插件市场 | [PR #28354](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/28354)「Update kanghelyu Flow to 0.12.2 and Onboard Sync to 11.6.0」，2026-12-30 提交（head `9bc4eef415663350b5d4b5bf0755ac724f3bf9ae`，基于 `origin/main` `48602f4e`），仅更新两个 `data/plugins/*.yml`；`check` 与 `Submission gate` 通过，**已于 2026-12-30T19:54:38Z 由维护者合并**（merge commit `ea0b8457ce3fce2daa799948742d12f8e80ca923`）。两个条目固定 tarball 已更新为 v11.6.0 与 DeepSeek Flow v0.12.2。市场仍按条目 `npm` 映射显示版本并选择一键安装目标，npm 未发布期间可能仍显示 `11.1.0` / `0.12.0` 或一键安装旧版；最新版请用 GitHub Release tarball。v11.3.0 的 #26743 已合并（§8） |
