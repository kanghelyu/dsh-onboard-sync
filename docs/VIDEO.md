# 介绍视频 · v11.6.0《团队规范写好了，AI 还是不知道。》（03:51 术语修订版）

当前介绍片是 **v11.6.0 中文产品导览 · 术语修订版**：3 分 51 秒。它用「为什么需要 → 这一步解决什么 → 用起来是什么样」串起七个工作区：以「这周要发版」贯穿总览、规范库与场景配方，用「仓库变了，提示词怎么跟上」讲清 v11.6 的提示词自动更新，最后落到「把新经验写回团队」的创作工坊。**第 05 章由 Computer Use 在隔离的 DeepSeek Harness 桌面窗口实际点击完成**，以真实 CUA 窗口截图重排；其余六个工作区由 Playwright 驱动隔离 Web 界面连续分帧实拍；开场、章节卡、收束与片尾为原创动态图形。

本版是 2026-12-30 的 **术语修订**：把「常驻 / 场景追加 / 按需查阅」等内部说法，统一改成观众听得懂的 **「每次对话自动注入 / 命中场景才追加 / 需要时再查阅」**；旁白更口语、更连贯，整片从 03:58 压到 03:51。32 条旁白全部按新时间线重排：**24 条按修订文案重新合成，8 条文案未改、沿用已有录音**（c01、c07、c09、c12、c20、c21、c29、c32）。开场、章节卡、总览、创作工坊等处的文案与图形也同步改为新术语；总览重录了真实的「同步完成：更新 1（共 11 条，rev 13203a5）」画面。配乐仍是原创曲目《同频 · 轻声》——在 254.2 秒原版上做 17 段保音高变速重剪，**不是另作一首新曲**；音效按新时间线重新合成并重新混音。第 05 章的 CUA 操作、截图和状态事实未变。

> **界面用词说明：** 真实插件界面里原有的「常驻注入 / 常驻标准」等标签没有改，仍是实拍的一部分；旁白与字幕用更直白的「每次对话自动注入 / 命中场景才追加 / 需要时再查阅」来解释同一组能力。二者不是两套功能。

03:58 目的优先版与完整旧发布包归档于制作工程 `build/archive/before-terminology/`；04:14 CUA 补拍版归档于 `build/archive/before-purpose/`；旧 v2 90 秒版在 `archive/v2-release-video-20261230/`；v11.2 长片留在 `onboard-video-v3/`。这些旧版不再作为当前介绍片。

成片与完整交付包位于本机 **`release/video/`**（制作工程 `D:\agent working\onboard-sync-video\release\` 为同一份），**不入 Git、未上传 GitHub Release**（GitHub Release 放安装包与安装包的 `SHA256SUMS.txt`）。入口文档：`release/video/README.md`、`QC-REPORT.md`、`CUA-EVIDENCE.md`。

## 1. 成片与交付文件

| 文件（`release/video/`） | 大小 | SHA-256 |
| --- | ---: | --- |
| `onboard-sync-v11.6.0-tour.mp4` | 83,862,202 B | `452d5d9a0e0af53ad57a99ec07d78dc2f2315e03d40bfd27aba2fd88de33f15e` |
| `onboard-sync-v11.6.0-tour.srt`（32 条） | 3,978 B | `3dae190ace0e9fbba72c0086355bf643fc55e8186526ec18bd56a4bff955a176` |
| `cover-16x9.png`（1920×1080） | 1,781,265 B | `7370c07abab97e5a009e95ec507848e17e1e3b7c1398cb000573a9f229248f29` |
| `cover-4x3.png`（1600×1200） | 1,327,153 B | `56b287e94d5894a1c5965004d95391dce50a78001e6f448947c24af47ecb50c1` |
| `storyboard.jpg`（30 帧） | 1,009,085 B | `35b64c3d1c93ea96c19cb962cad6d585b5be48907b0bd600db87cc11dd50ea25` |
| `README.md` / `QC-REPORT.md` / `CUA-EVIDENCE.md` / `THIRD-PARTY-NOTICES.md` / `LICENSE` | — | 以 `release/video/SHA256SUMS.txt` 为准 |
| `evidence/` | — | 最终媒体探测、响度、解码、黑帧/静音、混音、字幕校验、计划时间线、`cua/`（隔离状态摘录与 15 张 CUA 截图） |

成片规格：**230.533333 s（3:50.533，封面标 03:51）/ 6916 帧 / 1920×1080 / 30 fps / H.264 High@L4.0 yuv420p / AAC-LC 48 kHz stereo · 319,211 bps / faststart**；文件大小 83,862,202 B，综合码率 2,910,197 bit/s（视频 2,582,685 bit/s）。成片 EBU R128 测量 **−16.0 LUFS、LRA 4.7 LU、true peak −0.9 dBTP**（母版 WAV 为 −1.0 dBTP；0.1 dB 差异来自 AAC 编码，不是削波）；全片解码退出码 0、stderr 0 字节。唯一黑场为片尾淡黑 230.067–230.500 s；无 ≥1 秒低于 −45 dB 的静音。详见 `release/video/QC-REPORT.md`。

## 2. 章节

| 时间 | 内容 |
| --- | --- |
| 00:00–00:14 | 开场：团队花了很多时间写规范，可每次开新对话，AI 还是不知道；同频 Onboard Sync 把写下来的团队标准，自动注入到每次对话的上下文里。 |
| 00:14–00:37 | **01 总览**：「这周要发版」开场；11 条标准分三种注入方式——四条每次对话自动注入、四条命中场景才追加、三条需要时再查阅；预算与剩余一眼看清。仓库有新提交（mock rev `ae5700a`→`13203a5`），点「立即同步」后真实页面显示「同步完成：更新 1（共 11 条，rev 13203a5）」，本地标准跟着更新。 |
| 00:37–01:03 | **02 规范库**：每条标准说明何时适用、核心规则、验收清单与原文；打开「交付前先验证」读一遍；启用或停用只影响自己的会话，要改内容得去创作工坊、提交评审。 |
| 01:03–01:30 | **03 场景配方**：标准一多，全部注入会占预算也让重点不突出；新人上手 / 代码审查 / 发版检查按任务挑重点。今晚发版就套用「发版检查」：每次自动注入的标准增加到五条、预算提到 2400 字；只改本机配方，仓库原文没动。 |
| 01:30–02:02 | **04 仓库接入**：新仓库还没有标准，也不用从零写。打开仓库浏览器，选中未配置的 `launch-kit`，系统先问要不要让子代理起草；只有确认才调用模型，选「暂不生成」就不发请求、也不改仓库。不符合要求的仓库直接说明原因；已有标准的老仓库可直接打开。 |
| 02:02–02:54 | **05 提示词自动更新（v11.6，Computer Use 实测）**：仓库里的标准会变，已注入的提示词也会过时。CUA 实际打开「提示词自动更新」并选一个模型；每条自动改写记着依据的原文版本，原文再变旧改写就自动失效。回到总览点一次同步，自动只重写「交付说明」这一条，其余十条保持原样；也可手动刷新或一键恢复仓库原文，改写只保存在本机。 |
| 02:54–03:14 | **06 注入实验室**：AI 实际收到的上下文到底是什么样？左边看标准怎样分层注入、预算用了多少；右边是实时拼好的完整上下文；它与真正交给 AI 的完全一致，确认无误再复制去用。 |
| 03:14–03:31 | **07 创作工坊**：又学到新经验，比如「回滚开关先确认」，就把它写成新标准：用模板起稿、实时预览、校验后保存草稿，提交评审；合入后下次同步就会生效。旁白说明评审流程，片中未点击提交 PR。 |
| 03:31–03:41 | 收束：团队不缺规范，缺的是让规范真正生效。同频 Onboard Sync，把写下来的共识，注入每次对话的上下文。 |
| 03:41–03:51 | 片尾：当前演示版本 v11.6.0；在 GitHub 搜索 `dsh-onboard-sync`，把你们的团队共识也接进来。 |

> 时间码取自成片章节时间线：第 01–07 章各先有 1.1 秒章节卡再进 UI 实拍。

## 3. 真实 UI、隔离环境与制作边界（如实披露）

- **真实界面，三种输入。** 第 01–04、06–07 章来自真实运行的 **DeepSeek Harness Web + Onboard Sync v11.6.0 发布构建**（客户端 `082a24ee104a`）：在隔离 `onboard-demo` profile 中用 Playwright 驱动无头 Edge 连续分帧实拍（1920×1080）。**第 05 章**来自本片单独启动的隔离 **DeepSeek Harness 桌面窗口**（独立 `DSH_HOME` 与 Electron `user-data-dir`）；CUA 真实点击完成了开关自动更新、选择模型、返回总览、点击同步等操作，并以其真实窗口截图重排（`cua-00/02/04/05/06/09-prompt-wide` 等，2000×1069）。开场、章节卡、收束、片尾为原创动态图形。片中未伪造界面状态或点击结果。
- **Computer Use 的准确范围。** 浏览器侧 `cua.getApp("MSEdge")` 访问审批超时，未重试，也未用其他工具冒充浏览器 CUA。CUA 操作的是**隔离的**桌面窗口（窗口标题 `ping — DeepSeek Harness`），不是用户主 DSH；制作过程未读取、截图或点击任何用户私密窗口。**第 05 章是真实 CUA 关键帧重排，不是 30 fps 连续桌面录屏**；其余六个工作区仍是 Playwright 连续分帧实拍，并非 CUA。完整操作时间线、截图与独立状态核对见 `release/video/CUA-EVIDENCE.md`。
- **隔离数据**：仅使用 `onboard-demo/team-standards`、`onboard-demo/launch-kit`、`onboard-demo/site-kit` 三个 mock 仓库与清洗过的 11 条公开种子标准；使用本机 mock GitHub（本地回环）与本地 OpenAI 兼容演示模型。**没有访问真实私有仓库、没有读取用户私有项目、没有使用真实 GitHub token 展示、没有向真实 GitHub 写入或提交 PR，也没有调用真实付费模型**。CUA 章节中把 mock GitHub 从 rev1 切到 rev2 是测试夹具触发的外部变化，不通过 CUA 完成。
- **自动更新与同步证据边界**：第 05 章「开自动更新 → 选模型 → 仓库变化 → 同步 → 只更新变化项 → 完成态」是真实 UI 操作与真实 Host/客户端编排。隔离 `state.json` 显示：缓存 rev `13203a5`，11 条覆盖中仅 `clear-delivery-notes` 于 `06:40:21.016Z` 自动更新（`updated: 1, skipped: 0, reason: "auto"`），其余十条仍为 `01:32:00.229Z`；模型与自动开关已保存。生成文本来自本地演示模型（返回固定合法提示词），不代表真实模型生成质量；创作工坊只到保存草稿，不声称真实提交 PR。总览的「同步完成：更新 1（共 11 条，rev 13203a5）」也是隔离环境中 mock 仓库变化后的真实页面结果，不是真实 GitHub 同步。
- **版本发布状态**：v11.6.0 已于 2026-12-30 发布为 [GitHub Release v11.6.0](https://github.com/kanghelyu/dsh-onboard-sync/releases/tag/v11.6.0)；本片制作时 v11.6.0 尚未 commit / tag / push，片尾「在 GitHub 搜索 dsh-onboard-sync」是发布后的入口指引，现已生效。npm 最新仍为 `11.1.0`（本机未登录，未发布到 npm）。成片、封面与完整交付包仅保留在本机 `release/video/`，未上传 GitHub Release。
- **声音**：原创配乐《同频 · 轻声》由 `project/score_v116.py` 用 NumPy/SciPy 从零合成（种子 116000；254.2 s 原版；无第三方采样、循环或旋律引用）；本版用 `tools/retime_music.py` 做 **17 段保音高 atempo 重剪（0.9837–1.4545×）**，**是同一首自创曲目的重剪版，不是新作曲**。音效由 `project/sfx_purpose.py` 按新时间线重新合成；旧 03:58 音轨归档于 `build/archive/before-terminology/`。旁白 32 条由本机 `xiaohe_max` 合成（**24 条按修订文案重新合成，8 条未改文案沿用**）；旁白下 duck −7 dB。**未做人工听审**，只做响度、真峰值、削波、时长、黑帧/静音、解码等客观检查；不声称听感优于前版。

## 4. 制作链与存档

- 源工程：`D:\agent working\onboard-sync-video\`（`project/`：`plan.py`、`design.py`、`cua_chapter.py`、`render.py`、`encode_ui.py`、`captions.py`、`mix_audio.py`、`score_v116.py`、`sfx_purpose.py`、`narration.json`；`tools/`：`record_overview_fix.mjs`、`retime_music.py`、`qc_final_v5.py`、`make_srt.py`、`make_cover.py`、`final_storyboard.py`、`package_release.py`；`out/`、`build/`、`archive/`、`demo-desktop-home/`）。
- 成片结构：六章 Playwright 分帧实拍 + 第 05 章 CUA 实测关键帧重排 → 按新内容重排的 32 条旁白/新时间线 → 原创图形/字幕合成 → H.264 画面母带 → 原曲重剪配乐 + 新音效 + 24 条新录/8 条沿用旁白混音 → AAC + faststart 封装。第 05 章分段 `out/assembly/segments/seg_ui_05-prompt.mp4`（1530 帧 / 51.0 s）；其余图形与版式由脚本渲染。本版复用本片 03:58 前版的原创图形与界面实拍，并重写文案、术语、旁白、字幕、音乐与音效的时间线，未引入其他旧片素材。
- 归档：03:58 目的优先版及其完整包在 `build/archive/before-terminology/`；04:14 CUA 版及其完整旧发布包在 `build/archive/before-purpose/`；v2 在 `archive/v2-release-video-20261230/`；v11.2 在 `onboard-video-v3/`。历史迭代证据 `docs/iterations/evidence/v11.4/`、`v11.5/`、`v11.5.1/`、`v11.6.0/` 保持不变（制作机本地保留；含私有 fixture 名/本机路径，未随公开仓库发布）。
- 验收与分发：制作工程 `release/SHA256SUMS.txt` 覆盖发布目录中除自身外的全部文件；插件仓库副本 `release/video/` 与制作工程发布目录逐文件一致。不把旧 03:58 / 04:14 / v2 的 hash 当当前版本。

## 5. 许可

视频、封面、原创图形、配乐与音效、旁白生成物等按 **MITNC-1.0**（© 2026 kanghelyu，随包 `LICENSE`）提供；Noto Serif SC / Noto Sans SC / JetBrains Mono / Inter 按 SIL OFL 1.1；TTS 权重与参考声线、字体文件、mock 服务与 DSH 本身不在本包内分发。详见 `release/video/THIRD-PARTY-NOTICES.md`。
