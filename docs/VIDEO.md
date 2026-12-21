# 介绍视频 · v2「说人话」90 秒版

当前交付的视频是 **v2 精简版**：90 秒讲清「团队守则为什么会失效、同频怎么把它送进每一次 AI 对话」。成片、封面、字幕与可复现工程都在本机 `release/video/`，**不入 Git、未上传 GitHub Release**（Release 只放安装包与 `SHA256SUMS.txt`）。两张封面按用户要求为 **1600×1200（4:3）原生排版**（2026-12-22 从 v2 首版 16:9 重做；非裁切/加边）。

## 1. 成片与附件

| 文件（`release/video/`） | 大小 | SHA-256 |
| --- | ---: | --- |
| `onboard-sync-intro-v10.mp4` | 157,130,444 B（149.9 MiB） | `41698b825b47ce6cdd891f370189f50bdcbdc5fb0a509cfd333aa343916aeded` |
| `onboard-sync-intro-v10.srt` | 1,722 B（14 条） | `d867e46dc315f3a66ce2d5cb8c1b872d79fbfea93a415ff021a6ddb84bac9eb1` |
| `cover.png`（主封面，1600×1200，4:3） | 1,743,184 B | `f712d33454ea9dd958bfad67a5b99fbb0b68cf5ea9e501a7f945b46192e9297b` |
| `cover-story.png`（故事钩子备选，1600×1200，4:3） | 1,667,178 B | `c2cb7e8f55464bf18a6db9c376f2b424ecc5115fc7c23765c056fa8d85ce19bd` |
| `audio-qc.txt` / `.json` | — | `eae49f5cd9c059797d9aae7e2d7be16622e5f6c2ed4e0af78ba95af3ab0c7d31` / `4e2b808b4f44e8f723c0a844ae7957ac2024e95ce9c4d27f262e087ef037bdf4` |
| `audio-qc-asr.json` | — | `f0230fb46494aa216106e574f950c5f5e03b942907ea53e1f0ef6805ae2806de` |

成片规格：**89.856576 s / 2696 帧 / 1920×1080 / 30 fps / H.264 High@L4.2 / AAC-LC 48 kHz stereo / bt709 / faststart**；音频、旁白与字幕均为最终混音后的同一条时间线。交付包共 **164 个文件 / 602,262,510 B**（含工程、音频原始 take、QC 证据、stills、字体与许可），`python project\tools\verify_release.py` 在完整包上 **117/117 PASS**（含两张封面 1600×1200 尺寸检查）；根目录 `release/SHA256SUMS.txt` 的 8 行（tgz + 7 个视频关键文件）已逐条复核一致。

## 2. 叙事与反馈闭环

v1（148.56 s / 36 镜 / 31 段旁白）功能点铺陈过多，用户反馈**太长、听不懂**；主封面不够吸睛；配乐中的翻页声突兀。v2 只讲一条线、13 镜、14 段旁白：

1. 三人游戏小队：老周（发版）、阿哲（美术）、小满（程序兼新人）；群公告写着 Blender 4.2、合并前跑测试、发版清单，AI 却写了 3.6 的脚本。
2. 同频 Onboard Sync 只做一件事：**把团队守则送进每次 AI 对话**。
3. 三步：写进私有 GitHub 仓（有版本、可追溯）→ 在 DSH 连一次自动同步 → 按任务注入（写 Blender 脚本带版本与命名规范，发版换发版清单）。
4. 用白话解释「不塞整本手册，只给用得上的」：常驻层 / 场景层 / 其余标准按需读取。
5. 改规矩走 **PR + 审阅室**，合并后下一次同步全员同一版。
6. 明确边界：**它管规矩，不管进度和代码**；进度与代码照旧走 Git。
7. 回到小满：新人不用翻群公告，老成员不怕 AI 按老版本乱写；口号 + GitHub 搜索 CTA。

封面（v2 首版 16:9 → 按用户“封面要 4:3”重做为原生 1600×1200）：主封面 `cover.png` = 3 行大字「把团队守则，送进每一次 AI 对话。」+ 真实产品界面 + 三张米色守则卡（Blender 4.2 LTS / 先跑测试，再合并 / 对照清单再发版）+ 「90 秒看懂」；备选 `cover-story.png` =「三个人的小队，规矩不少。」+ 三人名单与三张守则卡。旧 16:9 封面已作废，仅在工作区留档。翻页声从源头移除：配乐与音效整轨重做，只保留轻柔原创 impact / chime / whoosh / tick。

## 3. xiaohe 音色与音频验收

- **14 段旁白全部由本机 `xiaohe_max` 合成**（VoxCPM2 本地服务 + xiaohe LoRA 音色；每句 4 个 take 选最接近音色；未使用其他声音替代、未变速变调）。原始 takes、合成日志、频分与元数据均在包内 `audio/`。
- 成片 **−15.0 LUFS / −1.6 dBTP / LRA 2.5**；旁白 −17.4 LUFS；配乐全轨 −22.6 LUFS，旁白下 duck 到 −29.3（−8.64 dB）；旁白与音乐分离 **11.9 LU**；SFX −27.5 LUFS；无削波、无长静音；**14/14 字幕-旁白同步**（首音节 lead 47/63/233 ms，尾留白 178/88 ms）；AAC 偏移 +0.0 LU。**8/8 硬门槛 PASS**，原始 `ebur128` / `astats` / `loudnorm` / `silencedetect` 在 `audio/qc/`。

## 4. 真实截图与示意边界

- 真实产品画面仅 4 张：v10 最终构建 `c1ba50df1a16` 的规范库、注入实验室、创作工坊编辑器，以及 v7 审阅室；来源与哈希在 `project/SCREENSHOT_SOURCES.md`。
- 人物、群聊、私有仓库、同步动作等为原创示意，画面明确标注「示意 / 虚构」，**不伪造插件界面**，不把示意包装成真实截图。
- v2 不念版本号或验收数字，避免与后续构建口径冲突；完整功能巡礼保留在 v1 归档（148.56 s、226 个文件 / 970,668,219 B，主成片旧 SHA-256 `5d8ba504…`）。

## 5. 质量边界（如实记录）

- ASR 复检使用 **faster-whisper small（CPU int8），不是人工听写**：整片 CER **6.69%**；逐句 mean **3.41%**、max **15.38%**；数字集全部正确（0 mismatch）。残留主要是 small 模型的同音 / 专名转写（同频→同屏、DeepSeek→DeepSeq 等）；旁白与 SRT 原文经逐句核对正确。
- 整片 ASR 曾在 c04→c05 出现一次「有版本能追溯 / 第二步」复读假象；用原始 c04/c05 单条与 22–37 s 连续切片复测**无复读**，判定为 small 整片解码伪影，证据在 `audio/qc/asr_c04_c05_check.txt`，不当作旁白问题掩盖。
- v2 是主线精简版，不展开 v10 场景配方与交付健康；不替代功能与验收文档。没有进行真人听测或多设备外放实测。

## 6. 本地位置与复核

| 内容 | 路径 |
| --- | --- |
| 当前 v2 成片与完整工程 | `release/video/`（164 文件；入口 `release/video/README.md`） |
| 交付页校验 | `release/video/qc/verify_release.txt`（117/117 PASS）；独立重跑 `python project\tools\verify_release.py`（在 `release/video/` 下，父目录需有 `SHA256SUMS.video-v2*.txt`） |
| 交付包工作目录与 v1 归档 | `onboard-video-v2/release/video/`；`onboard-video-v2/archive/v1-release-video-r17/video/` |
| 哈希清单 | `release/SHA256SUMS.txt`（tgz 行 + v2 视频 7 行，含 4:3 新封面）；`release/SHA256SUMS.video-v2-full.txt`（164 文件全量）；`release/SHA256SUMS.video-v2.txt`（tgz + 7 行参考） |

复现链与分镜脚本见 `release/video/README.md`：`project/synth.py` → `timeline.py --release` → `audio.py` → `render.py --video --workers 16 ...` → `audio_qc.py` → `asr_qc.py` → `tools/v2_qc_media.py` / `make_cover.py` / `build_v2_release.py` / `verify_release.py`。不同机器的 x264 版本可能让成片字节略有差异，以本页哈希为准。

## 7. 许可

工程、原创图形、配乐与音效为 **MITNC-1.0**（随包 `LICENSE`，与仓库一致）；字体 Noto Serif SC 900 / Noto Sans SC / JetBrains Mono / Inter 为 SIL OFL 1.1，随包；无第三方采样或版权音乐。详见 `release/video/THIRD-PARTY-NOTICES.md`。
