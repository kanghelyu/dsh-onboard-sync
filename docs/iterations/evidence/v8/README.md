# v8.0.0 验收证据归档（Doctor & Time Machine）

本目录是 v8.0.0 最终冻结构建上的关键日志与导出物脱敏副本，便于脱离原始 `.tmp/` 回查。18 张截图在 [`docs/screenshots/v8/`](../../../screenshots/v8/)。

- 采集时间：2026-12-21 09:38–09:43（Asia/Shanghai；**首轮复审整改 + 追加复审 P2 残留修复后重新冻结并全套重跑**。08:44–08:49 与 09:25–09:34 两轮证据已被本轮替换）
- 环境：`onboard-verify` profile，DSH Web GUI，PID 44512，端口 56873（server 日志 `.tmp/server-v8f.log`）；真实私有标准仓库 `kanghelyu/dsh-onboard-sync-standards`（11 条标准，rev `bb852c2`，无写入）；同时装载真实 `deepseek-flow@0.11.0`（未被 v8 修改）。
- 冻结构建：`lib/client.rev = 493828c46959`
  - `lib/client.js` 1,083,198 字节，sha256 `a6d36f2687164f336e4e7bf09c2573994c3f53c5e309ae5f4a39fb85337318d0`
  - `lib/index.js` 323,674 字节，sha256 `8956efab8fdff69bbe37d6a4029a0222f220417342bfe0b35c1765cbccc5ccb5`
- 独立复审（`v8-reviewer`）首轮提出 1 项 P1、2 项 P2、4 项 P3；复审追加发现 1 项 P2 残留（恢复后自动复检失败时错误态卡在「体检中…」且重试永久禁用）。修复与复核经过见 [`docs/iterations/v8.0.0.md`](../../v8.0.0.md) 与 [`docs/iterations/reviews/v8.0.0.md`](../../reviews/v8.0.0.md)。本目录只收录最终构建的实测证据。

## 文件与校验和

| 文件 | 字节 | SHA-256 | 说明 |
| --- | ---: | --- | --- |
| `unit-tests.log` | 29,788 | `6a75af6819c0623abbe095473e138e77f115350cdcf54ccc9ffba96f59001d49` | `node --test test/*.test.mjs`：171/171 pass（含 v8 新增 42 项，其中 6 项 history/onboard host 测试） |
| `client-smoke.log` | 402 | `763fe85ed6a565db6ab0244ec4472bc0a4d8908a8aaea28600651009e33bc71c` | `node scripts/client-smoke.mjs`：PASS，rev `493828c46959`，1109 字面类 + 15 动态前缀 |
| `e2e-main.log` | 5,744 | `0f9b777e5002b8b787ff680e444916c38499d7b77b1ad0f760f6a365b4185645` | 十视图矩阵 93/93 |
| `e2e-authoring.log` | 2,962 | `ee910797bbde0c4adf20ba120ebfe5683d2e469e342f453a847c0057c8be55ee` | 创作工坊回归 34/34 |
| `e2e-bridge.log` | 4,252 | `bbd862ca760d666373b81a1be87c0f5710157e3df0cff13eb2599f31024fc4dc` | 流程桥回归 64/64（真实 DSF） |
| `e2e-doctor.log` | 6,402 | `07050a2c78640025d09eb7b6c41be0db6fdbc182c5296c8685a7a905260197a9` | 体检与时光机 56/56（8 组，新增初始焦点与同视图恢复后自动重检断言） |
| `doctor-report.json` | 10,285 | `1680a41f779e68f36b5143129c9d256db3c659b67f218f00bc9301d01606e695` | 最终运行中真实体检响应（`{ report, diff, previousAt }`）；已扫描无 token / 本机路径 |
| `snapshot-export.json` | 26,974 | `f1b533714ac2c7fd9d6aa143b95a05901f6bbfe5b04b211eed68ee9b6342b209` | 手动快照导出物（`onboard-sync-snapshot@1`），同仓 portable JSON；含快照的规范正文，不含 token / ETag / 本机路径 |
| `snapshot-import.json` | 27,018 | `ddc99c83b05132ce603119bf222d5adb6a61381c251e7707984090330f346ea4` | E2E 真实上传的变体（改了一条规则正文与标签）；用于导入 / 对比 / 恢复链 |
| `snapshot-wrong-repo.json` | 26,932 | `9d99a5b819cd40bb52665f0c38e6f144a621ae34340857c95f326992ed5f9465` | E2E 真实上传的跨仓库文件；仓库被改为 `someone-else/unrelated-repo`，验证 UI 拒绝 |

## 原始日志与截图位置

| 项目 | 原始路径（被 .gitignore 忽略） | 归档位置 |
| --- | --- | --- |
| 单元测试 | `.tmp/v8-fix2-unit.log` | `unit-tests.log` |
| 客户端烟雾 | `.tmp/v8-fix2-smoke.log` | `client-smoke.log` |
| 主 E2E | `.tmp/v8-fix2-e2e-main.log` | `e2e-main.log` |
| 创作工坊 E2E | `.tmp/v8-fix2-e2e-authoring.log` | `e2e-authoring.log` |
| 流程桥 E2E | `.tmp/v8-fix2-e2e-bridge.log` | `e2e-bridge.log` |
| 体检 / 时光机 E2E | `.tmp/v8-fix2-e2e-doctor.log`、`.tmp/v8-e2e-fix2/` | `e2e-doctor.log`、`doctor-report.json`、`snapshot-export.json`、`snapshot-import.json`、`snapshot-wrong-repo.json` |
| 截图（18 张） | `.tmp/v8-e2e-fix2/*.png` | `docs/screenshots/v8/` |

## 复现方式

```powershell
node scripts/build.mjs
node --test test/*.test.mjs
node scripts/client-smoke.mjs

# 启动 onboard-verify 后，从日志提取带 token 的 URL（注意日志前缀是 "dsh web: "）
$env:ONBOARD_E2E_URL = "http://127.0.0.1:56873/?token=..."
$env:PLAYWRIGHT_PATH = "D:/agent working/dsh-deepseek-flow/node_modules/playwright"

$env:ONBOARD_E2E_SHOTS = ".tmp/v8-e2e-fix2"; node scripts/e2e-doctor.mjs
$env:ONBOARD_E2E_SHOTS = ".tmp/v8-main-e2e-fix2"; node scripts/e2e.mjs
$env:ONBOARD_E2E_SHOTS = ".tmp/v8-authoring-fix2"; node scripts/e2e-authoring.mjs
$env:ONBOARD_E2E_SHOTS = ".tmp/v8-bridge-fix2"; node scripts/e2e-bridge.mjs
```

> `e2e-doctor.mjs` 会在 `onboard-verify` 的本机 `history.json` 中临时创建 / 导入 / 恢复快照，结束时删除所有本次产生的条目（保留采纳的基线）。它不改 GitHub 仓库、不提交 PR、不触碰草稿与设置（恢复时默认不恢复历史设置）。`e2e-review.mjs` 是唯一真实写 GitHub 的脚本，v8 未运行它，也未修改其行为。

## 证据边界

- 本次归档只包含**脱敏后的日志与导出物**，不包含 DSH 会话完整存储、凭据或本机 profile 路径；活动 / 历史状态仍在验证 profile 的 `C:\Users\<user>\.dsh\onboard-sync\history.json`，不随仓库分发。
- 归档时间点为 2026-12-21 09:43；之后如果重新跑 E2E，`.tmp/` 中日志与截图会被覆盖，请以重新运行结果为准。
- 未由 E2E 覆盖的边界（坏 JSON / 超 3 MiB / 重复 id 的 UI 错误路径、满仓清理的 UI 提示、恢复设置 / 在飞同步竞态、真实 GitHub 写）见 `docs/iterations/v8.0.0.md` §5 与 `docs/ACCEPTANCE.md`；其中跨仓由 E2E 真实上传覆盖，Host / 纯函数边界由 42 项新增测试与 6 项 history-host 测试守护。满仓清理逻辑由单测 / Host 覆盖，创建与导入 toast 会显示清理数量（由源码审阅与构建确认，未在 E2E 中构造 24 条满仓）。
- 独立复审证据由 `v8-reviewer` 独立保存在 `.tmp/v8-review*` 与 `docs/iterations/reviews/v8.0.0.md`，不在本目录中重复宣称。
- 复审整改后的独立复核（由 `v8-reviewer` 在最终构建 `493828c46959` / PID 44512 上执行，原始日志保存在 `.tmp/v8-review/`，不纳入本目录）：故障注入探针 **16/16**（恢复后自动复检 HTTP 500 → 错误可见、重试可用；真实点击重试恢复 `overall=warn` / 22 项 / diff 回退 2；清理后回 baseline-only、etag 恢复、设置未变）与正常路径探针 **27/27**，均 0 failures、0 未预期 console error；最终结论见复审记录 §8。
