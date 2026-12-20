# v7.0.0 验收证据归档

本目录保存 v7.0.0「审阅室」最终冻结构建的验收证据副本。它们来自 `onboard-verify` 验证 profile 上对真实 `kanghelyu/dsh-onboard-sync-standards` 私有仓库的真实运行，不是 mock、不是重放的伪造输出。原始运行目录在 `.tmp/`（不入库）；这里只保存可长期复核的日志、夹具与校验值。

## 冻结物

| 项 | 值 |
| --- | --- |
| 构建时间 | 2026-12-21 07:18（Asia/Shanghai，最终冻结） |
| `lib/client.rev` | `7f2a0e71c7fe` |
| `lib/client.js` | 924,600 字节，sha256 `35830520aa733c2d0e41abf9e6c95c2f5db5aa8182d8b4c7f26479d7ba89c147` |
| `lib/index.js` | 239,039 字节，sha256 `4d4591fff0e5fca7473ba0eb842d2d07a21dedf51c94c39a466df8e2d3ce26a1` |
| 验证实例 | PID 42796，`--profile onboard-verify --no-open --port 56873`；含真实 `deepseek-flow@0.11.0` |
| 标准仓库终态 | 8 个 PR：5 merged（#1/#2/#3/#5/#7）、3 closed（#4/#6/#8）、0 open；远程仅 `main`，HEAD `bb852c20ad3eea5465ac1db7680272f5a6f4f95e`（PR #7 的 squash 合并提交） |

## 文件与校验值

| 文件 | 来源 | 结果 | 字节数 | sha256 |
| --- | --- | --- | ---: | --- |
| `unit-tests.log` | `node --test test/*.test.mjs`（v7-only 树，12 个 v7 文件 + 既有文件） | **129 / 129 pass**，0 fail，约 181 ms | 22,560 | `7627b8e06a03a75e926de2225e2f41a40250c2cf8d3c10b8fc2a712b985cb714` |
| `client-smoke.log` | `node scripts/client-smoke.mjs` | **PASS**：rev `7f2a0e71c7fe`，988 literal `ob-*` + 13 dynamic prefixes | 400 | `de4f728e1e3556f8d88abc36da7da22242b6f43af52e9df25bb123c1644d9687` |
| `e2e-main.log` | `node scripts/e2e.mjs` | **81 / 81**：9 视图 × 6 视口、模态、无障碍、剪贴板降级 | 4,976 | `ebbd0025dc3e35950779fc3fa0d1141744f34d93446041cd1eb3990e7f455a53` |
| `e2e-authoring.log` | `node scripts/e2e-authoring.mjs` | **34 / 34**：模板、校验、双窗口乐观锁、预览、表单等 | 2,962 | `ee910797bbde0c4adf20ba120ebfe5683d2e469e342f453a847c0057c8be55ee` |
| `e2e-bridge.log` | `node scripts/e2e-bridge.mjs` | **64 / 64**：编译、真实 DSF 导入/激活与 `flow_evaluate` 双分支、导出、降级 | 4,252 | `bbd862ca760d666373b81a1be87c0f5710157e3df0cff13eb2599f31024fc4dc` |
| `e2e-review.log` | `node scripts/e2e-review.mjs`（显式 `ONBOARD_E2E_REVIEW_WRITE=1`） | **50 / 50**：真实合并 PR #7、关闭 PR #8；队列/门禁/diff/模态/焦点/乐观归档/六视口/0 console error | 6,034 | `23558b7abeffc9f6e5adea652b1d025bcd0d5ad352154b30483ff0615f813b65` |
| `fixture-pr7-pr8.json` | `.tmp/v7-prs.json` 的归档副本 | 夹具 PR 编号 #7 / #8，baseline：total 8 / open 2 / merged 4 / closed 2，baseSha `f5615aa…` | 867 | `224e404822b39babcc428fcc3adbe3684a6932765fd148dbc5856d672415f7c9` |

截图不在本目录，归档在 [`docs/screenshots/v7/`](../../../screenshots/v7/)（14 张：真实合并/关闭流程 01–06、全部归档 1440/1080、`e2e-review` 响应式 07–09）。

## 复现方式

> 注意：夹具 PR #7 / #8 在本次验收中已被真实合并/关闭，**同一个夹具不可原样重跑**；复现真实写入请准备新的废弃 PR 对并更新 `ONBOARD_E2E_REVIEW_PRS`。

```powershell
# URL 的 token 只从本机验证服务器日志读取，不写入仓库或命令历史
$env:ONBOARD_E2E_URL = "http://127.0.0.1:56873/?token=<验证实例 token>"
$env:PLAYWRIGHT_PATH = "D:/agent working/dsh-deepseek-flow/node_modules/playwright"

node --test test/*.test.mjs
node scripts/client-smoke.mjs
node scripts/e2e.mjs
node scripts/e2e-authoring.mjs
node scripts/e2e-bridge.mjs

$env:ONBOARD_E2E_SHOTS = ".tmp/v7-e2e"
$env:ONBOARD_E2E_REVIEW_PRS = ".tmp/v7-prs.json"
$env:ONBOARD_E2E_REVIEW_WRITE = "1"   # 显式 opt-in；无此守卫 e2e-review.mjs 拒绝运行
node scripts/e2e-review.mjs
```

日志保留运行结束时的汇总与关键行；完整逐项断言可在 `e2e-review.log` 中查看。

## 隐私与边界

- 归档的日志与夹具已检查，不包含 GitHub token、DSH 访问 token 或本机密钥。验证服务器日志含一次性访问 token，**有意不归档**；夹具只含 PR 编号、标题、文件路径、计数与 `baseSha`，不含凭据。
- 真实 GitHub 写操作仅发生在 `onboard-verify` 验证 profile 与一次性 PR 上；桌面 profile 未参与本次真实合并/关闭。审阅室 E2E 默认拒绝写入，必须显式设置 `ONBOARD_E2E_REVIEW_WRITE=1`。
- 合并固定 squash 并尝试清理 `onboard/*` 受管分支；关闭只终止 PR、不触及默认分支，清理受管分支失败时如实提示。本次两个夹具 PR 的分支均已由 Host 清理成功。
- 独立复审首轮为 **PASS WITH FIXES**（0 P0 / 1 P1 / 4 P2 / 4 P3）；最终复核运行态 0 P0 / 0 P1，P1-1 与 P2-1…P2-3 已关闭，P2-4 为文档口径修正（按复审逐处改正 README / CHANGELOG / ACCEPTANCE / v7 迭代 / SECURITY / ARCHITECTURE / ROADMAP 与本节），P3-1/P3-2 已处理，P3-3（长 diff 横向滚动 / 首张详情冷加载）保留为已知边界，P3-4 的证据已归档于本目录。最终复核结论见 [`docs/iterations/reviews/v7.0.0.md`](../../reviews/v7.0.0.md) 与 [`docs/iterations/v7.0.0.md`](../../v7.0.0.md)。
- 所有时间均为 Asia/Shanghai；构建哈希针对本轮冻结的 `lib/`，修改源码后必须重新构建并重新归档。
