# 开源发布与插件市场

2026-12-22，项目从私有仓库切换为公开仓库，并向 [Awesome DSH Plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 提交收录。功能代码、构建产物与冻结构建 **没有变化**：`lib/client.rev = c1ba50df1a16`，五轮独立复审 PASS 与全部验收数据保持有效。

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

- 当前附件：`dsh-onboard-sync-10.0.0.tgz`（501,623 B）与 `SHA256SUMS.txt`（95 B，只列安装包；本地完整清单 `release/SHA256SUMS.txt` 还含 v2 介绍视频的 7 个关键文件，未整份上传）。视频成片、封面与工程包只在本机 `release/video/`，说明与哈希见 [docs/VIDEO.md](VIDEO.md)。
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

> §1–§4 保留 2026-12-22 的 v10.0.0 公开化与首次投稿记录；§5 为 v11.0.0 发布时的记录；当前版本与市场状态以 §6 为准。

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

> 当前版本与市场状态以本节为准。v11.0.0 是 v11 首次发布（两级导航 + 中英文界面随 DSH 语言切换）；v11.1.0 是发布后按用户反馈做的减负复盘与英文打磨。

| 项 | 状态 |
| --- | --- |
| 当前版本 | `dsh-onboard-sync@11.1.0`（v11.0.0 的后续修补版；DeepSeek Flow 仍为 `deepseek-flow@0.12.0`，独立仓库发布） |
| GitHub Release | [onboard v11.1.0](https://github.com/kanghelyu/dsh-onboard-sync/releases/tag/v11.1.0)：`dsh-onboard-sync-11.1.0.tgz` **617,873 B** / sha256 `b48b8746cf1ae2db4d15fd0f726213b4e9986cc10f388fa0f9647152146b48a0` / `shasum` `bdf0a278b15ca664f7baf6bea43b99fe2b6f9b6d`；`SHA256SUMS.txt` 只列安装包。解包 24 个文件 / 2,488,171 B；已解包核对包内 README / CHANGELOG 与发布提交一致 |
| 版本验收 | `lib/client.rev = 91924742cd2f`；269/269 单测 PASS、客户端 smoke PASS（1,367 字面 `ob-*` class + 15 动态前缀）；真实 DSH `onboard-v11` profile 下中英文桌面 13 项 × 2 + 英文 390px 移动走查、文本审计与两轮复审（自审，非独立第三方）；详见 [iterations/v11.1.0.md](iterations/v11.1.0.md) 与 [ACCEPTANCE.md](ACCEPTANCE.md) |
| 插件市场更新 PR | onboard v11.1.0 更新 PR：[PR #26045](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/26045)（分支 `update-onboard-sync-v1110`，提交 `84e1eb5b`；基于最新 `origin/main` `0d4cdaa5`；tarball 固定到 `v11.1.0`，描述更新更安静的两级界面、每页一个清晰主操作与随 DSH 语言切换的中英文界面；本地重新生成 README.md / README.zh.md 各仅改动本条目 1 行（17,144 条目），`--check` 通过，`scripts/check-submission.mjs --base origin/main` 通过（1 entry / all pass））。截至回填时 PR OPEN / MERGEABLE；CI `check`（PR check，run [51509211907](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/actions/runs/51509211907)）已通过（2m29s），`Submission gate`（run [159188379393](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/runs/159188379393)）已通过；尚无维护者审阅或标签，PR 评论与最终合并以 PR 页面为准。v11.0.0 的 [PR #25984](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/25984) 已由 #26045 取代并关闭（已留言指向新 PR）；DeepSeek Flow v0.12.0 的 [PR #25983](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/25983) 仍 OPEN，`check` 与 `Submission gate` 均已通过，待维护者审阅 |
| npm | **已发布（2026-12-24，发布后补记）**：用户完成账号 2FA 确认后，[`dsh-onboard-sync@11.1.0`](https://www.npmjs.com/package/dsh-onboard-sync/v/11.1.0) 与 [`deepseek-flow@0.12.0`](https://www.npmjs.com/package/deepseek-flow/v/0.12.0) 均发布成功，npm latest 即这两个版本。onboard 包 617,873 B / 24 文件 / shasum `bdf0a278b15ca664f7baf6bea43b99fe2b6f9b6d` / integrity `sha512-bOfUO1SQjmuHgdxfLOxUCvfRuM7V1cH7III/EI6oyIpy3A0sK8F0/PcSQdN13O4u0K1paWTr9UTDVEW2OG6r5A==`；全新目录 `npm install` 41 包、安装后的 `lib/client.js` / `lib/index.js` SHA-256 与冻结构建一致；隔离 `DSH_HOME` 下 `dsh plugin --profile web add dsh-onboard-sync@11.1.0` 与 `dsh plugin --profile web add deepseek-flow@0.12.0` 均 exit 0 且版本正确。发布包内 README 是打包时快照（npm 状态仍写未发布），仓库文档已补记；2FA 临时状态已清理 |
| 截图物料 | `screenshots.json` 为 8 张 v11.1 实拍（英文 7 张 + 中文总览 1 张）；完整 15 张（11 英文桌面 + 1 中文总览 + 3 张 390px 移动）在 [docs/screenshots/v11.1/](screenshots/v11.1/)，索引见 [docs/screenshots/README.md](screenshots/README.md) |
| 条目文件 | `data/plugins/kanghelyu__dsh-onboard-sync.yml`（onboard）、`data/plugins/kanghelyu__dsh-deepseek-flow.yml`（DeepSeek Flow，本仓库仅留档，改动在 DSF 仓库/其 PR） |
