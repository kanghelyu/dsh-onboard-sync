# 同频 Onboard Sync

> 把团队开发流程与踩坑守则写进同一个 GitHub 仓库，让它们自动变成 DSH 里「正在生效」的上下文。  
> **常驻只留一句，细节按需展开。**

同频是一个 DeepSeek Harness（DSH）插件：Host 侧定时从私有 GitHub 仓库同步团队标准，动态注入一个 `system prompt` section，并注册四个 `onboard_*` 工具；Client 侧提供一块原生、可交互的可视化工作台：开发者可以在里面把实践经验写成规范、校验后提 PR 回团队仓库，在**审阅室**里逐字段、逐行看清变更并带门禁地合并或关闭，也可以把选中的标准与检查项**编译成合法的 DeepSeek Flow 工作流**，导入当前会话并在 Flow Studio 里运行。它不把整座「规范仓库」塞进提示词，而是让每条标准只走它该走的那条路：

| 生效方式 | 进入哪里 | 适合什么 |
| --- | --- | --- |
| `always` 常驻 | 所有会话的 system prompt「团队规范」段，每条压成一句可执行规则 | 全局底线、质量门禁、协作流程 |
| `matching` 项目触发 | 仅当会话工作目录命中 `match.workspaces` 时进入该会话 | 仓库、技术栈、客户项目专属约定 |
| `manual` 按需 | 不自动注入；由 Agent 通过 `onboard_search` / `onboard_get` 读取 | 长篇指南、检查清单、参考手册 |

当规则修订合并后，DSH 的下一轮上下文组装会直接使用新快照，不需要重启、也不需要向对话里追加一条「规范更新了」的噪声消息。

- 团队标准仓库（私有）：<https://github.com/kanghelyu/dsh-onboard-sync-standards>
- 插件源码（私有）：<https://github.com/kanghelyu/dsh-onboard-sync>
- 当前版本：见 `package.json`、`CHANGELOG.md` 与项目内「同步动态」页脚。

---

## 一眼看懂

打开 DSH 的任意会话，在标签栏选择 **同频 Onboard**：

| 页面 | 你在这里做什么 |
| --- | --- |
| **总览** | 看团队规范是否已进入上下文、当前修订、下一次同步倒计时、预算水位与最近变化 |
| **规范库** | 搜索、筛选、阅读团队标准（当前 11 条）；查看适用工作区与检查项；按条启停、调整生效方式或打开规范修订（本机覆盖与草稿不影响别人） |
| **注入实验室** | 像调音台一样调常驻 / 场景预算，实时预览 Host 真正会送往 system prompt 的文本，看清每一条为什么被纳入或被省略 |
| **标准流** | 按 `always → matching → manual` 浏览规则，检查每条标准如何被渲染、预算占用与工具入口 |
| **同步动态** | 每次启动、手动、自动刷新以及新增 / 更新 / 移除的记录；失败时保留上一版缓存并明确标注 |
| **创作工坊** | 从模板写新标准或修订现有标准：实时 Markdown 预览、字段级校验、本地草稿持久化、复核后创建分支与 Pull Request、追踪开放 / 合并 / 关闭状态 |
| **流程桥** | 选 1–6 条标准与检查项，预览 DeepSeek Flow 的拓扑 / 步骤提示词 / WORKFLOW.md 与预算；复制或下载合法 flow JSON；在 DeepSeek Flow 在场时导入当前会话、激活并提示到顶部 DeepSeek Flow 标签查看画布（v6） |
| **审阅室** | 把团队仓库的 PR 拉到同一张审阅台：逐字段对照、逐行 diff、四道门禁；确认后带必填 `headSha` 前置条件地 squash 合并或关闭受管 PR；合并后刷新团队上下文，清理 / 刷新失败如实提示（v7） |
| **设置** | 切换数据源仓库与分支、调整刷新间隔（15 秒–24 小时 / 手输秒数）、暂停轮询、修改注入预算、查看 Agent 工具带、隐私与数据目录 |

全局还提供：`Ctrl / ⌘ + K` 命令面板（含「写一条新标准」「打开流程桥」「打开审阅室」）、跟随 DSH 的明暗主题、规范详情抽屉、Toast 反馈；**容器查询**响应式布局（1440 → 390 全部实测）、键盘焦点与 `inert` 管理、减弱动效适配。九个视图共用同一套 Host 状态，写作、审阅、同步与注入看到的永远是同一份真相。

---

## 界面预览

![总览：团队共识，无声抵达](docs/screenshots/v6/1440-overview.png)

![流程桥：把团队标准编译成可执行的 DeepSeek Flow 工作流](docs/screenshots/v6/bridge-1440-top.png)

![审阅室：门禁通过、逐字段逐行看清变更后再合并](docs/screenshots/v7/02-open-ready-1440.png)

<table>
<tr>
<td><img src="docs/screenshots/v6/bridge-1440-preview.png" width="420" alt="流程桥：步骤提示词、条件门与预算"></td>
<td><img src="docs/screenshots/v6/bridge-1440-dsf-studio.png" width="420" alt="真实 DeepSeek Flow Studio：已导入的 6 节点工作流"></td>
<td><img src="docs/screenshots/v6/bridge-390-steps.png" width="230" alt="390px 流程桥步骤"></td>
</tr>
<tr><td align="center">流程桥 · 步骤提示词 / 条件门 / 预算</td><td align="center">真实 DSF Studio · 导入并激活</td><td align="center">390px 流程桥</td></tr>
</table>

<table>
<tr>
<td><img src="docs/screenshots/v7/01-open-blocked-1440.png" width="420" alt="审阅室：README 越界改动被门禁拦截"></td>
<td><img src="docs/screenshots/v7/03-merge-confirm-1440.png" width="420" alt="审阅室：带 headSha 复核语义的合并确认对话框"></td>
<td><img src="docs/screenshots/v7/04-merged-1440.png" width="230" alt="审阅室：合并后归档状态"></td>
</tr>
<tr><td align="center">阻塞：改动越出受管范围</td><td align="center">合并确认：门禁、squash 与 headSha</td><td align="center">已合并 · 归档</td></tr>
</table>

更多 9 个视图 × 桌面 / 平板 / 手机截图、真实 DSF 导入、真实 PR 审阅 / 合并 / 关闭与交互状态见 [docs/screenshots/README.md](docs/screenshots/README.md)。

---

## 它是怎么工作的

```text
  私有 GitHub 仓库（团队标准）
    standards/*.md + .onboard-sync.json + README
              │
              │  GitHub Trees + Blobs API（ETag 条件请求；写操作仅用于提 PR）
              ▼
  ┌────────────────────────── DSH Host 插件 ──────────────────────────┐
   │  GitHubClient  →  OnboardHost  →  OnboardStore（缓存 / 设置 / 草稿 / 活动） │
  │                     │                                              │
   │       ┌─────────────┼─────────────────┬──────────────────┐         │
   │       ▼               ▼                 ▼                  ▼         │
    │  systemPrompt      onboard_* 工具    onsync RPC       定时调度器     │
     │  section 610       list/get/         → 客户端 UI      15s–24h       │
     │  always + matching search/sync        创作工坊 ⇄ PR    可暂停 / 手动 │
     │                                        流程桥（纯编译）              │
     │                                        审阅室 ⇄ 门禁 / 合并 / 关闭  │
   └───────────────────────────────────────────────────────────────────┘
              │
              │ 合并 / 关闭：先重读 PR 与 headSha → 复核四道门禁 → squash / close → refresh
              ▼
  客户端「同频 Onboard」原生工作台（React，运行于 DSH 宿主；9 个视图）
              │ 用户显式点击「导入并激活」
              ▼
  DeepSeek Flow 插件自己的 dflow RPC → 当前会话的 Flow Studio
```

一个关键设计：**客户端 UI、四个工具、system prompt 段、创作工坊、审阅室与流程桥读取同一个 `OnboardHost` 状态**。你在注入实验室看到的文本，就是 Host 即将送进上下文的文本；你在规范库切换的启停，下一次组装立即生效。创作工坊与审阅室的写路径故意只走 **分支 → 提交 → Pull Request → 门禁复核 → squash 合并**：默认分支永远不由插件直接写入，合并后 `refresh("manual")` 把新标准带回上下文。审阅室的「能否合并」由 Host 纯函数根据实时 GitHub 数据判定；UI 上即使显示通过，真正合并/关闭前仍会重读 PR、校验 `headSha` 与四道门禁，并串行执行。流程桥把选中标准的**短规则与有限检查点**编译成 DeepSeek Flow 的合法工作流；预览不产生副作用，写 DSF 会话只发生在你点击「导入并激活」之后，且由 DeepSeek Flow 插件按自己的权限模型执行。

更细的模块边界与不变量见 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)。

---

## 安装

要求：DSH `>= 0.3.0-rc.2`（本插件使用 DSH Tools 与 Typert Remote 等 0.3 系列能力）、Node.js 20+。**流程桥导入**另要求同一 profile 已安装并启用 `deepseek-flow` `0.11.x`（DSF 的 `dflow/allFlows` / `dflow/put` / `dflow/activate` 契约）；未安装时其它 8 个视图、流程预览 / 复制 / 导出仍正常，流程桥会明确提示 DSF 不可用并禁用导入。

### 方式 A：DSH 插件面板（推荐）

在 DSH 的插件管理中选择安装本地 Bundle，目标目录指向本仓库根目录（已包含构建产物 `lib/`、`cordis.patch.yml` 与 `seed/`），安装后重启 DSH。

### 方式 B：写入本地 profile

在目标 DSH profile（例如 `~/.dsh/profiles/desktop`）的 `package.json` 中：

```json
{
  "dependencies": {
    "dsh-onboard-sync": "link:D:/agent working/dsh-onboard-sync"
  },
  "dsh": {
    "profile": {
      "bundles": [
        "@deepseek-ai/dsh-base",
        "@deepseek-ai/dsh-web-app",
        "dsh-onboard-sync",
        "deepseek-flow"
      ]
    }
  }
}
```

然后重启该 profile 的 DSH 进程。`cordis.patch.yml` 会自动把插件插入，并把数据目录设为 `dshHomePath('onboard-sync')`。

> `deepseek-flow` 仅在需要使用流程桥时加入；本机验收 profile `onboard-verify` 已同时装载两者。测试验证使用独立 profile，不会污染桌面 profile 的状态；各 profile 共用同一份插件代码。

### 首次启动与 GitHub 访问

插件内置了 `seed/` 种子快照，因此**离线也能立刻使用**。连接私有团队仓库需要 GitHub 读权限，解析顺序：

1. 环境变量 `ONBOARD_SYNC_GITHUB_TOKEN`
2. `ONBOARD_SYNC_TOKEN`
3. `GITHUB_TOKEN`
4. `GH_TOKEN`
5. 本机 `gh auth token`（GH CLI 已登录时零配置可用）

令牌只保存在进程内存与子进程调用里，**不会写入磁盘、日志或仓库**。使用细粒度 PAT 时：只同步标准只需该私有仓库的 `Contents: Read`；要在创作工坊里创建分支、提交并开 PR，或在审阅室里合并 / 关闭 PR 与清理受管分支，需要 `Contents: Read and write` 与 `Pull requests: Read and write`。只读 token 仍可浏览、写草稿与校验、查看审阅队列与门禁，但在提交 PR、合并或关闭时会明确报权限错误，不会伪报成功。默认仓库 `kanghelyu/dsh-onboard-sync-standards` 为 **private**。

首次启动会立刻尝试一次同步；成功后页面状态变为「已同步」，时间线记录本次修订与变更。

---

## 配置

所有同步与注入选项都可直接在「设置」和「注入实验室」中修改，保存在 `~/.dsh/onboard-sync/state.json`（`DSH_HOME` 可覆盖根目录）。也可以在 `cordis.patch.yml` / profile 插件配置中给初始值：

| 配置键 | 默认值 | 说明 |
| --- | --- | --- |
| `dataDir` | `dshHomePath('onboard-sync')` | 本地状态、缓存与日志所在目录 |
| `config.repository` | `{ owner: "kanghelyu", repo: "dsh-onboard-sync-standards", ref: "main" }` | 标准仓库与分支；也可在 UI 切换 |
| `config.refreshIntervalSeconds` | `300` | 自动刷新间隔，范围 `15–86400` 秒 |
| `config.paused` | `false` | 暂停自动轮询（手动同步仍可用） |
| `config.injectionEnabled` | `true` | system prompt 注入总开关 |
| `config.maxChars` | `1600` | 常驻层预算（160–8000 字符）；很紧时至少保留最高优先级的一条并标注截断 |
| `config.contextualMaxChars` | `800` | 场景层预算（80–6000 字符）；与常驻层共用「单 header + 单 footer + 合计 R+C 上限」 |

规则内容与预算行为都有硬上限：单条 `rule` 在界面输入框最多 240 字符，Host 侧也会把超长字段截断到硬上限；超过 120 字符会收到「建议压成一句」的告警，超过 240 字符会被截断。单文件 ≤ 256 KB、单次同步 ≤ 120 个文件 / 4 MB；工具输出另有裁剪。

**本地覆盖**（启停、生效方式）保存在本机 `state.json`，不会提交回团队仓库。切换数据源或清空覆盖时会恢复仓库默认。

---

## 团队标准怎么写

团队仓库默认布局：

```text
.onboard-sync.json          # 可选；schemaVersion、defaults、standards 路径顺序与覆盖
standards/<id>.md           # 每条标准：YAML frontmatter + Markdown 正文
README.md                   # 给贡献者看的编写与评审说明
.github/                    # PR 模板与校验工作流
```

最小可工作示例：

```markdown
---
id: verify-before-delivery
title: 交付前先验证
summary: 不把「听起来完成」当完成。
category: 质量门禁
priority: core
activation: always
owner: quality-guild
tags: [验证, 交付]
rule: 交付前运行与改动相关的验证并记录结果；无法验证时明确说明。
checks:
  - 运行受影响测试并记录命令与结果
version: 1
updated: 2026-12-20
---

# 交付前先验证

正文默认不进入上下文，由 `onboard_get` 按需展开。
```

字段与优先级：`frontmatter` > `.onboard-sync.json` 中同路径覆盖 > `defaults`。`id` 冲突、缺少 `rule`、`matching` 未提供 `match.workspaces` 的标准会被跳过并记录 warning，不影响其他标准入库。`manifest` 省略时自动扫描 `standards/**/*.md`（排除 README）。

**工作区匹配**：不带 `/` 的模式（如 `dsh-*`）只匹配工作目录的末级目录名，不会因为磁盘上的祖先目录同名而误触发；要覆盖一整棵目录树请写 `**/agent working/**` 这种带 `/` 的写法。Windows 与 Unix 路径会先统一为 `/` 并小写再比较。

**注入契约（安静同步）**：一个会话里只出现一个 `## Team Onboarding` 头、一段总说明和一行 footer；常驻层在前、工作区场景层在后，共用 `maxChars + contextualMaxChars` 上限。装入顺序固定为 core → recommended → optional，遇到第一条放不下就停止，避免低优先级的小条目挤掉高优先级条目；预算极紧时至少保留最高优先级的一条并明确标记截断，omitted 数量用 `+N more via onboard_list.` 提示。标题里的 `rules <7位哈希>` 是规则内容指纹，不是 commit sha：只有规则正文/元数据真的变化才会改变，manifest 版本号或空提交不会造成无意义变化；内置源标注 `bundled seed`。

提交 PR 前可运行：

```powershell
node scripts/verify-standards.mjs --repo "D:\agent working\onboard-sync-standards-repo"
```

它复用插件的解析与校验逻辑：schema、去重、必填字段、匹配模式与正文安全检查（不模拟注入预算；常驻预算请在创作工坊的「发布体检」中查看真实模拟结果）。团队仓库的 README 给出同样步骤。

### 在创作工坊里写标准

不想手写 frontmatter？打开任意会话里的 **同频 Onboard → 创作工坊**：

1. **从模板开始**：空白、SOP、避坑清单、快速上手四类起点；或在规范库打开一条标准，点「修订此规范」带原内容进入编辑。
2. **编写**：在创作台填写标题、id、生效方式、工作区模式、一句 `rule`、验收清单与 Markdown 正文；可在「编写 / 预览」间切换，预览「审阅者会看到什么」。
3. **校验**：点「校验」后，宿主给出字段级错误与不阻断的提醒（rule 过长、缺检查项、正文无标题等），并显示目标文件路径与创建 / 更新 / 重命名动作。对 `always` 草稿，「发布体检」会按合并后真实的排序（新规则追加到显式 `standards` 清单末尾、自动扫描按路径插入，修订保持原位置）调用与真实注入相同的渲染器模拟常驻预算：展示注入前 / 加入后的字符数与上限、纳入条数，并拦截「放不进预算」或「挤出已有规则」的写法；`matching` / `manual` 不占常驻预算，面板会明确说明。
4. **保存草稿**：最多 20 篇草稿保存在本机 `state.json`，按仓库隔离；刷新页面、重启 DSH 都还在，不会上传或提交。
5. **提 PR**：填写 PR 标题与说明，插件从默认分支最新 head 拉出 `onboard/<id>-<时间>` 分支，写入标准文件；如果仓库使用显式 `standards` 清单，还会幂等地登记新路径。随后创建 Pull Request 并记录状态。评审、CI 与合并在 GitHub 上完成；回到面板点「刷新状态」即可看到开放 / 已合并 / 已关闭。

安全约束：草稿的 `sourcePath` 必须属于当前快照，否则拒绝写入；新标准固定落在 `standards/<id>.md`；`id` 不合法会被客户端与 Host 双重拒绝；默认分支从不直接提交；PR 创建失败会清理临时分支；提交前服务端重新校验（重复 id、预算、格式），客户端无法绕过。详见 [`docs/SECURITY.md`](docs/SECURITY.md)。

---

## 把标准变成可执行流程（流程桥 v6）

规范不该只被「读到」。**同频 Onboard → 流程桥**把选中的 1–6 条团队标准与检查点编译成一份合法的 DeepSeek Flow 工作流，让同一份团队标准既是上下文，也是可执行的审核步骤。它不是另写一套巨型提示词：每个步骤只带**短规则 + 最多 4 个关键检查点**，完整正文仍然由 Agent 在需要时用 `onboard_get` 按需读取。

### 两种模式

| 模式 | 拓扑 | 适合什么 |
| --- | --- | --- |
| **门禁闭环（loop，默认）** | `输入 → 执行 → 复核 → 条件门 → 通过则交付 / 不通过则修正 → 回到复核`（反馈环 1–5 轮，默认 3） | 发布前检查、代码审查、交付门禁：复核不通过就修，修完再复核，直到通过或轮次用尽 |
| **直通执行（linear）** | `输入 → 执行 → 交付`，仅 3 个节点，无门禁与反馈环 | 轻量 SOP、上手说明：不需要反复自检，一条路执行完 |

### 怎么用

1. 打开任意会话的 **同频 Onboard → 流程桥**。左侧勾选要编入流程的标准（默认优先常驻的 core 规则，最多 6 条）；每条标准取它的短 `rule` 与最多 4 个检查点（单个检查点最多 90 字符，超出会被截断并提示）。
2. 选择模式与（闭环模式下的）最多复核轮次。右侧实时显示：**拓扑图、步骤提示词、WORKFLOW.md、预算水位、字符数、提示词的整体摘要**。工具栏可一键**复制 JSON** 或**下载 JSON**（文件名 `<flow-id>.json`，如 `onboard-5ca5eea2.json`）；下载的 JSON 不含本机路径、会话 id、revision 或 token，可直接在 DeepSeek Flow 中导入。
3. 若当前 profile 同时装载了 `deepseek-flow`，点 **导入并激活**：流程桥先调用 DSF 的 `dflow/allFlows` 读取当前会话已有流程；若已有同 id 流程则带着它的最新 `revision` 调用 `dflow/put` 原地更新，否则新建；随后调用 `dflow/activate` 激活。成功后回执显示流程 id，并提示点会话顶部的 **DeepSeek Flow** 标签查看对应画布（6 节点或 3 节点）。
4. 在 DeepSeek Flow 里按你自己的方式运行它：`flow_use` 调出工作流，或直接对话执行。**流程桥本身不自动运行任何步骤**。

### 条件门是数据，不是自然语言

- `复核` 步骤被要求只输出一行 JSON：`{"verify": true}` 或 `{"verify": false}`。
- `条件门` 是 DSF 原生的 `ifElse` 节点（`predicate: "truthy"`），`verify: true` 走 `通过 → 输出`，`verify: false` 走 `不通过 → 修正 → 回到复核`。
- 编排 / 用户调用 DeepSeek Flow 的 `flow_evaluate({ id, values: { verify: true | false } })` 真正求值分支；`true` 的 `activeTargets` 为 `["output"]`，`false` 为 `["fix"]`。v6 E2E 从真实 DSF 会话存储读回已导入流程，用 `flow_evaluate` 的同一求值器 `evaluateFlowLogic` 实测了这两条分支（未经过模型工具通道直接调用 `flow_evaluate` 工具本身）。若 Agent 没有按 JSON 布尔值输出，DSF 会给出缺失输入 / 非预期值，而不是把「看起来通过」猜成 true。
- 反馈边 `修正 → 复核` 带 `maxIterations`（1–5）与退出条件说明；到上限仍不通过，`复核` 应如实交付未通过项与证据，不宣称通过。

### 预算、身份与安全

- **预算**：规则块 ≤ 2400 字符、步骤提示词合计 ≤ 4200 字符；超限时编译直接报错，提示实际总字数与上限，并要求减少标准，**不会静默丢规则**。超限时整个预览区显示错误提示（可展开查看已生成的流程内容）；预览、复制、导出 JSON 仅在编译通过后可用。提示词只含短规则与关键检查点，完整正文不进入 flow。
- **确定性 id**：`onboard-<8位哈希>` 由标准仓库 owner/repo、模式、轮次、排序后的标准 id 决定。改了标准内容再导入，会更新同一流程的 revision，不会产生重复流程；不同选择组合是不同流程。提示词与工作流名称按「优先级 → 标准 id」排序，与点击顺序无关；名称形如 `同频门禁 · <首条标准标题> 等 N 条`，最多 56 字符。
- **写边界**：预览 / 复制 / 导出只走 `onsync/bridgePreview` 纯函数，不写 `state.json`、不调用 DSF。只有用户点击「导入并激活」/「更新流程」/「重新激活」时才调用 DSF 自己的 RPC；插件不直接碰 `~/.dsh/deepseek-flow/`，也不引入 DSF 的源码依赖。DSF 的 `put` 成功但 `activate` 失败时会如实显示「已保存，尚未激活」，并允许只重试激活。
- **降级**：DSF 未安装、RPC 不可用、或当前没有 `sessionId` 时，流程桥仍可预览、复制、导出；DSF 状态卡与禁用按钮会解释原因。同步、注入、创作工坊不受影响。
- 更细的编译规则、流程图与不变量见 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)；威胁模型见 [docs/SECURITY.md](docs/SECURITY.md)。

---

## 在审阅室里合并规范（审阅室 v7）

**同频 Onboard → 审阅室** 把创作工坊（或团队仓库）里的 Pull Request 拉到 DSH 里审阅。它不是 GitHub 的完整替代品，而是一张「合并前最后一道检查台」：只读、有门禁、有边界、有复核。

### 你会看到什么

- **队列**：拉取当前仓库最近最多 40 个 PR，按「全部 / 开放 / 已合并 / 已关闭」筛选；显示编号、标题、作者、分支、更新时间、状态，以及前 8 个开放 PR 的门禁摘要。每 30 秒静默刷新，不打断正在阅读的 diff。
- **四道门禁**：
  1. **改动范围**：只接受 `standards/<id>.md` 与 `.onboard-sync.json`；README、CI、脚本、重命名、清单删除等越界改动会直接阻断。
  2. **标准校验**：新增 / 修改的标准必须能解析、通过 schema、`id` 与路径一致、`rule` 不超过硬上限；坏文件会成为阻塞项。
  3. **清单与同步**：显式清单下新标准必须已登记；清单解析失败或缺登记都会阻断，避免「PR 合了但同步看不见」。
  4. **合并条件**：必须是开放 PR、同仓库、受管 `onboard/*` 分支、base 是默认分支、非草稿、有 `headSha`，且 GitHub 没有报告不可合并（`mergeable === false`）。GitHub 尚在计算可合并性（未知）时不阻断，但会显示提醒，最终由 GitHub 在合并请求时复核；`mergeable: undefined` 不再误报可合并。
- **详情**：PR 头图（OPEN / READY TO MERGE / BLOCKED / MERGED / CLOSED）、分支与 `headSha`、元信息字段级 diff（`rule` 等关键字段高亮）、正文行级 diff（行号 + hunk header）、检查项与清单变化、阻塞与提醒。PR 自己的标题 / 说明变更也有对照。

### 合并 / 关闭的保护条件

1. **只对受管分支动手**：`onboard/<id>-<时间>-<4位hex>` 且同仓库。合并另要求 base 为默认分支、非草稿、`mergeable !== false` 且有 `headSha`；draft 或非默认 base 的受管 PR 不可合并，但可由作者显式关闭。fork / 手工分支只可查看，没有合并与关闭按钮。
2. **模态二次确认**：合并确认明确目标分支、squash 语义、`headSha` 与门禁摘要；关闭确认明确「不会合入任何变更」。两者都是 App 级 Portal `alertdialog`，背景 `inert`、初始焦点在取消、Tab 不逃逸、Escape 关闭并归还焦点。
3. **服务端复核**：点击确认后进入 Host 串行写队列，重新拉取 PR 详情、再跑一遍四道门禁；`headSha` 必填（7–64 位十六进制），若缺失 / 非法或已变（审阅后又有新提交）直接拒绝并要求刷新；合并请求显式带 `sha`，合并方式固定 `squash`，并校验 GitHub 返回 `merged === true` 与合并 sha。
4. **合并后收尾**：清理受管分支（失败时在合并 toast 或归档头图追加「受管分支未能自动清理，可在 GitHub 手动删除」，不自动重试，也不把合并说成失败）→ `refresh("manual")` 同步规范 → 回写对应草稿状态 → 写入「同步动态」。如果合并成功但刷新失败，toast 以 error / `role=alert` 显示「已合并，但同步刷新失败」，正文保留合并已成功（squash 与 base）和刷新失败原因、自动重试 / 手动同步提示；归档头图显示「已合并，但规范尚未刷新到本地」，只提供「刷新快照」动作；活动记录标为「同步刷新失败 · 待重试」，后续同步成功后归档头图才显示规范已回到同步链路。
5. **关闭**：只允许开放、同仓库、受管分支且有 `headSha` 的 PR；关闭后清理分支（失败时 error toast 显示「PR 已关闭，但受管分支未清理」，并在归档头图提示「受管分支未能自动清理，可在 GitHub 手动删除」）、回写草稿状态、记录活动；不提供「撤销关闭」或「回退合并」。

### 权限与边界

- 只读 token：可以同步、浏览审阅队列、读取 diff 与门禁结论；点合并或关闭会得到明确的 GitHub 权限错误，不会伪报成功。
- 写 token：需要 `Contents: Read and write` + `Pull requests: Read and write`；推荐已登录的 `gh` CLI 或 `ONBOARD_SYNC_GITHUB_TOKEN`。令牌不落盘、不写日志。
- 已知边界：仅管理同仓库受管分支的 PR；最多 40 个 PR、前 8 个开放 PR 计算摘要；squash-only；不提供 issue / 分支保护绕过 / revert / 重新打开；GitHub 可合并性未知不阻断合并（显示提醒，由 GitHub 复核）；分支清理失败不自动重试；超出受管范围的文件请走 GitHub 常规评审。完整说明见 [v7 迭代记录](docs/iterations/v7.0.0.md)。

---

## Agent 工具带

四个工具注册在 DSH 原生工具系统里，全部返回 JSON，token 开销可控：

| 工具 | 用途 | 何时调用 |
| --- | --- | --- |
| `onboard_list` | 返回紧凑索引（id、标题、rule、优先级、生效方式、标签、owner），可按 query / activation / cwd / includeDisabled 过滤 | 任务开始、不确定团队有哪些规范时 |
| `onboard_get` | 读取一条标准全文：rule、正文、步骤、检查项、来源路径与 URL | 看到常驻规则 / 列表 / 搜索命中后，动手前 |
| `onboard_search` | 中英文主题检索：中文支持二元组覆盖率与顺序匹配，英文支持常见词形变化；按 id / 标题 / 标签 / rule / 正文的字段权重排序 | 遇到具体关注点（发布、密钥、DSH 插件、UI 验收） |
| `onboard_sync` | 立即刷新并返回新增 / 更新 / 移除；不需要用它才能读当前标准。source / repository 取自缓存本身，失败时不会把旧仓库误报成新仓库 | 用户要最新版本、队友刚合并、缓存看起来过期 |

工具与提示词共享同一份缓存：本地覆盖会即时影响工具结果与注入内容，保证模型看到的和面板里一致。

---

## 验证与质量

```powershell
node --test test/*.test.mjs   # 核心纯函数与集成契约
node scripts/build.mjs        # 构建 Host / Client，并同步 seed（存在同级标准仓库时）
node scripts/client-smoke.mjs # 真实客户端 bundle 渲染烟雾测试
node scripts/e2e.mjs          # Playwright 九视图端到端验收（需独立验证实例）
node scripts/e2e-authoring.mjs # 创作工坊真实浏览器流程（模板 → 校验/预算 → 保存 → 双窗口冲突 → 预览 → 真模态 PR/删除）
node scripts/e2e-bridge.mjs   # 流程桥真实浏览器流程（编译 → 真实 DSF 导入/激活 → Flow Studio → 同一求值器验证条件门 → 更新/导出/上限）
node scripts/e2e-review.mjs   # 审阅室真实浏览器流程（真实 PR 夹具 → 门禁 → 模态 → 真实合并/关闭 → 归档 → 响应式；需显式 opt-in）
```

`npm` 在本机 PowerShell 若被执行策略拦截，直接用 `node` 调用等价脚本。端到端脚本读取 `ONBOARD_E2E_URL`（指向一个独立验证 profile 的 DSH Web URL），可选 `ONBOARD_E2E_SHOTS` / `ONBOARD_E2E_SESSION` / `PLAYWRIGHT_PATH`；`e2e-bridge.mjs` 要求验证 profile 同时装载 `deepseek-flow`，可选 `ONBOARD_DSF_PACKAGE` / `ONBOARD_DSF_SESSIONS` 指向 DSF 包与会话存储目录（默认从当前 DSH profile 与 `~/.dsh/deepseek-flow/sessions` 推断）。`e2e-review.mjs` 需要 `ONBOARD_E2E_REVIEW_PRS` 指向真实 PR 夹具 JSON（含一个可合并 PR、一个应被拦截的 PR）并设置 `ONBOARD_E2E_REVIEW_WRITE=1` 显式 opt-in——它会**真实合并与关闭**这些 PR，只能指向一次性测试夹具 / 分支；默认拒绝运行、不自动创建夹具。完整启动步骤见 [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md)。验收范围、真实宿主证据与各版本迭代记录见 [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md) 与 [docs/iterations/](docs/iterations/)。

v7.0.0 的最终证据（冻结构建 `lib/client.rev = 7f2a0e71c7fe`）：单元 / 集成 **129/129**（新增 33 项审阅室与 GitHub 写路径测试，其中 `review-host` 10 项覆盖 Host 返回值）、客户端烟雾 **988** 字面类 + 13 动态前缀（只增 class 覆盖，未新增 v7 源码契约）、九视图 E2E **81/81**、创作工坊 E2E **34/34**、流程桥 E2E **64/64**、审阅室真实浏览器 E2E **50/50**（真实 PR #7 合并 / #8 关闭；仓库最终 8 个 PR：5 merged / 3 closed / 0 open，远程仅剩 main）；合并成功但刷新失败、分支清理失败、`mergeable` 未知等 UI 分支由 `v7-reviewer` 的浏览器层 RPC 拦截探针（probe9，合成数据、零真实写入）或代码审阅核对，不计作自动化 E2E 覆盖。独立 `v7-reviewer` 复审记录见 [v7 复审记录](docs/iterations/reviews/v7.0.0.md)，逐项证据与边界见 [v7 迭代记录](docs/iterations/v7.0.0.md)。

v6.0.0 的归档证据（`lib/client.rev = 425f9ff67233`）：单元 / 集成 **96/96**、客户端烟雾 **842** 字面类 + 12 动态前缀、八视图 E2E **81/81**、创作工坊 E2E **34/34**、流程桥 E2E **64/64**；独立 `v6-reviewer` 终审 **PASS — 0 P0 / 0 P1 / 0 P2 / 0 P3**，见 [v6 复审记录](docs/iterations/reviews/v6.0.0.md) 与 [v6 迭代记录](docs/iterations/v6.0.0.md)。v5.0.0 的归档证据（`lib/client.rev = d7ad2cc9ebf4`）：单元 **81/81**、烟雾 **731** 字面类、七视图 E2E **75/75**、创作工坊 E2E **34/34**，见 [v5 复审记录](docs/iterations/reviews/v5.0.0.md)。

---

## 目录结构

```text
src/host/        Host：GitHub 客户端、核心规则/提示渲染、调度与存储、作者域、流程桥编译、工具与 RPC
src/shared/      共享契约：流程桥模式/限额、RemoteError 业务码
src/client/      Client：React 工作台、9 个视图、样式、图标
scripts/         build / client-smoke / verify-standards / e2e / e2e-authoring / e2e-bridge / e2e-review
seed/            内置标准快照（离线启动与首次同步失败兜底）
lib/             构建产物（Host bundle + Client bundle）
test/            核心与集成测试
docs/            架构、验收、迭代记录
cordis.patch.yml DSH Bundle 补丁
```

---

## 隐私与安全

- 标准仓库保持 **private**；GitHub 令牌仅驻进程内存，支持环境变量或 `gh auth` 零配置。只读令牌足以同步与查看；创作工坊只在用户点击「创建 Pull Request」时使用写权限，审阅室只在用户确认合并 / 关闭时使用写权限；合并与关闭前 Host 会重读 PR，复核各自门禁并锁定 `headSha`，且从不直写默认分支、不绕过 GitHub 分支保护。
- 审阅室**合并**仅允许同仓库受管 `onboard/*` 分支、base 为仓库默认分支、非 draft、可合并性未被否定（`mergeable === false` 阻断；未知时提示并由 GitHub 在带 `headSha` 的 squash 请求时最终裁决）、且文件范围仅限标准与清单的 PR；README / CI / 脚本改动会被门禁阻断。合并方式固定为 squash，合并后尝试清理受管分支并刷新同步，清理失败会如实提示。**关闭**用于止损与清理：要求 PR 仍开放、同仓库、受管 `onboard/*` 分支且有 `headSha`，不要求默认 base、非 draft 或内容通过。fork 与外部 PR 只读展示。
- 流程桥预览不写本地状态、不调用 DSF；只有点击「导入并激活」时，才由 DeepSeek Flow 插件自己的 `dflow/put` 把流程写入当前会话存储并激活。流程保留所选标准的短规则与检查点，不含正文、本机路径或令牌；不会自动运行流程，也不会自动提交代码。
- 状态、缓存与本地覆盖只写入本机 `dataDir`，不上传任何数据；UI 的「隐私」卡片明确列出数据路径与令牌来源（只显示类型，不显示 token）。
- 来自仓库的内容是**数据**：进入 system prompt 前会做纯文本化、紧凑排版与硬预算截断，不执行任何仓库内脚本；markdown 只作为文本来展示。草稿与提交内容同样不会执行仓库脚本。
- 同步失败从不清空上一版缓存；首次离线时使用 seed，并在状态中明确标注来源与过期时间。

完整威胁模型与边界见 [docs/SECURITY.md](docs/SECURITY.md)。

---

## 版本与迭代

项目按大版本推进，每个版本都有评审记录、变更与验收证据。见 [CHANGELOG.md](CHANGELOG.md) 与 [docs/iterations/](docs/iterations/)。

## License

[MIT](LICENSE) © 2026 kanghelyu
