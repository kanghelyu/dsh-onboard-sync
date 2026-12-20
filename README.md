# 同频 Onboard Sync

> 把团队开发流程与踩坑守则写进同一个 GitHub 仓库，让它们自动变成 DSH 里「正在生效」的上下文。  
> **常驻只留一句，细节按需展开。**

同频是一个 DeepSeek Harness（DSH）插件：Host 侧定时从私有 GitHub 仓库同步团队标准，动态注入一个 `system prompt` section，并注册四个 `onboard_*` 工具；Client 侧提供一块原生、可交互的可视化工作台，开发者可以在里面把实践经验写成规范，校验后直接提 PR 回团队仓库。它不把整座「规范仓库」塞进提示词，而是让每条标准只走它该走的那条路：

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
| **设置** | 切换数据源仓库与分支、调整刷新间隔（15 秒–24 小时 / 手输秒数）、暂停轮询、修改注入预算、查看 Agent 工具带、隐私与数据目录 |

全局还提供：`Ctrl / ⌘ + K` 命令面板、跟随 DSH 的明暗主题、规范详情抽屉、Toast 反馈；**容器查询**响应式布局（1440 → 390 全部实测）、键盘焦点与 `inert` 管理、减弱动效适配。七个视图共用同一套 Host 状态，写作、同步与注入看到的永远是同一份真相。

---

## 界面预览

![总览：团队共识，无声抵达](docs/screenshots/v5/1440-overview.png)

![创作工坊：把一次踩坑写成可评审的团队标准](docs/screenshots/v5/authoring-valid-1440.png)

<table>
<tr>
<td><img src="docs/screenshots/v5/authoring-valid-inspector-1440.png" width="420" alt="创作工坊：发布体检与常驻预算模拟"></td>
<td><img src="docs/screenshots/v5/authoring-preview-390.png" width="230" alt="390px 标准预览"></td>
<td><img src="docs/screenshots/v5/390-overview.png" width="230" alt="390px 总览"></td>
</tr>
<tr><td align="center">发布体检 · 常驻预算模拟 · 目标文件</td><td align="center">390px 预览</td><td align="center">390px 总览</td></tr>
</table>

更多 7 个视图 × 桌面 / 平板 / 手机截图、真实 PR 流程与交互状态见 [docs/screenshots/README.md](docs/screenshots/README.md)。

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
  └───────────────────────────────────────────────────────────────────┘
              │
              ▼
  客户端「同频 Onboard」原生工作台（React，运行于 DSH 宿主）
```

一个关键设计：**客户端 UI、四个工具和 system prompt 段读取同一个 `OnboardHost` 状态**。你在注入实验室看到的文本，就是 Host 即将送进上下文的文本；你在规范库切换的启停，下一次组装立即生效。创作工坊的写路径故意只走 **分支 → 提交 → Pull Request**：默认分支永远不由插件直接写入，合并后下一次同步自然把新标准带进上下文。

更细的模块边界与不变量见 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)。

---

## 安装

要求：DSH `>= 0.3.0-rc.2`（本插件使用 DSH Tools 与 Typert Remote 等 0.3 系列能力）、Node.js 20+。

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
        "dsh-onboard-sync"
      ]
    }
  }
}
```

然后重启该 profile 的 DSH 进程。`cordis.patch.yml` 会自动把插件插入，并把数据目录设为 `dshHomePath('onboard-sync')`。

> 测试验证使用独立 profile `onboard-verify`，不会污染桌面 profile 的状态；两个 profile 共用同一份插件代码。

### 首次启动与 GitHub 访问

插件内置了 `seed/` 种子快照，因此**离线也能立刻使用**。连接私有团队仓库需要 GitHub 读权限，解析顺序：

1. 环境变量 `ONBOARD_SYNC_GITHUB_TOKEN`
2. `ONBOARD_SYNC_TOKEN`
3. `GITHUB_TOKEN`
4. `GH_TOKEN`
5. 本机 `gh auth token`（GH CLI 已登录时零配置可用）

令牌只保存在进程内存与子进程调用里，**不会写入磁盘、日志或仓库**。使用细粒度 PAT 时：只同步标准只需该私有仓库的 `Contents: Read`；要在创作工坊里创建分支、提交并开 PR，需要 `Contents: Read and write` 与 `Pull requests: Read and write`。只读 token 仍可浏览、写草稿与校验，提交时会明确报权限错误，不会伪报成功。默认仓库 `kanghelyu/dsh-onboard-sync-standards` 为 **private**。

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
node scripts/e2e.mjs          # Playwright 七视图端到端验收（需独立验证实例）
node scripts/e2e-authoring.mjs # 创作工坊真实浏览器流程（模板 → 校验/预算 → 保存 → 双窗口冲突 → 预览 → 真模态 PR/删除）
```

`npm` 在本机 PowerShell 若被执行策略拦截，直接用 `node` 调用等价脚本。端到端脚本读取 `ONBOARD_E2E_URL`（指向一个独立验证 profile 的 DSH Web URL），可选 `ONBOARD_E2E_SHOTS` / `ONBOARD_E2E_SESSION` / `PLAYWRIGHT_PATH`；完整启动步骤见 [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md)。验收范围、真实宿主证据与各版本迭代记录见 [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md) 与 [docs/iterations/](docs/iterations/)。

v5.0.0 的最终证据（冻结构建 `lib/client.rev = d7ad2cc9ebf4`，含 P2-5 Toast/模态修复）：单元 / 集成 **81/81**、客户端烟雾 **731** 字面类 + 12 动态前缀、七视图 E2E **75/75**、创作工坊 E2E **34/34**；独立 `v5-reviewer` 多轮复审最终结论见 [v5 复审记录](docs/iterations/reviews/v5.0.0.md)。逐项证据与已知边界见 [v5 迭代记录](docs/iterations/v5.0.0.md)。

---

## 目录结构

```text
src/host/        Host：GitHub 客户端、核心规则/提示渲染、调度与存储、作者域、工具与 RPC
src/client/      Client：React 工作台、7 个视图、样式、图标
scripts/         build / client-smoke / verify-standards / e2e / e2e-authoring
seed/            内置标准快照（离线启动与首次同步失败兜底）
lib/             构建产物（Host bundle + Client bundle）
test/            核心与集成测试
docs/            架构、验收、迭代记录
cordis.patch.yml DSH Bundle 补丁
```

---

## 隐私与安全

- 标准仓库保持 **private**；GitHub 令牌仅驻进程内存，支持环境变量或 `gh auth` 零配置。只读令牌足以同步；创作工坊只在用户点击「创建 Pull Request」时使用写权限，且从不直写默认分支。
- 状态、缓存与本地覆盖只写入本机 `dataDir`，不上传任何数据；UI 的「隐私」卡片明确列出数据路径与令牌来源（只显示类型，不显示 token）。
- 来自仓库的内容是**数据**：进入 system prompt 前会做纯文本化、紧凑排版与硬预算截断，不执行任何仓库内脚本；markdown 只作为文本来展示。草稿与提交内容同样不会执行仓库脚本。
- 同步失败从不清空上一版缓存；首次离线时使用 seed，并在状态中明确标注来源与过期时间。

完整威胁模型与边界见 [docs/SECURITY.md](docs/SECURITY.md)。

---

## 版本与迭代

项目按大版本推进，每个版本都有评审记录、变更与验收证据。见 [CHANGELOG.md](CHANGELOG.md) 与 [docs/iterations/](docs/iterations/)。

## License

[MIT](LICENSE) © 2026 kanghelyu
