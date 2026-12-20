# 架构

## 一句话

**一个 Host 状态机，三种出口（system prompt / tools / RPC），一个只读的 GitHub 真相源，一块原生可视化工作台。**

## 模块图

```text
GitHub (private repo)
   │  GitHubClient.fetchSnapshot({ repository, etag })
   │  GET /git/trees/{ref}?recursive=1 + blobs + manifest
   ▼
core.js ── 解析 frontmatter、manifest、优先级、预算、检索、匹配、diff
   │
   ▼
OnboardHost (onboard.js) ── 唯一状态所有者
   ├─ store.js    state.json 原子写入 / seed 回退 / 损坏备份
   ├─ 定时器       15s–24h、暂停、退避、去重、ETag
   ├─ systemPrompt.section({ name: "onboard-sync:standards", order: 610, ... })
   ├─ 工具          onboard_list / onboard_get / onboard_search / onboard_sync
   └─ RPC           onsync.status / refresh / saveSettings / setStandard / resetOverrides / preview
   │
   ▼
client (React 18) ── 6 个视图 + 命令面板 + 详情抽屉 + Toast
```

## 文件职责

| 文件 | 职责 | 不做什么 |
| --- | --- | --- |
| `src/host/core.js` | 纯函数：frontmatter、manifest、校验、生效方式、glob 匹配、提示渲染、检索、diff、默认设置与限制 | 不做 I/O，不访问网络 |
| `src/host/github.js` | 令牌解析（环境变量 → `gh auth token`）、GitHub Trees/Blobs 拉取、ETag/304、错误归一化、大小上限 | 不写缓存，不决定重试节奏 |
| `src/host/store.js` | `state.json` 原子写、读取容错与损坏备份、`seed/` 载入 | 不理解业务字段 |
| `src/host/onboard.js` | 状态机、调度、设置/覆盖、提示绑定、工具处理、活动时间线 | 不直接渲染 UI |
| `src/host/index.js` | DSH 入口：装配、注册工具、Typert RPC、响应式绑定 `systemPrompt` | 不含业务算法 |
| `src/client/*` | React 工作台；所有写操作都经 RPC 回到 Host | 不直接访问文件系统或 GitHub |
| `scripts/build.mjs` | 构建 `lib/index.js` 与 `lib/client.js`；存在同级标准仓库时同步 `seed/` | 不产生网络请求 |

## 单一事实来源

1. **远端**：`kanghelyu/dsh-onboard-sync-standards` 是团队规范真相源。
2. **本地快照**：`OnboardHost.cache` 是运行期快照；`getStatus()`、`preview()`、四个工具、system prompt 都只读它。
3. **本地个性化**：`settings.overrides` 覆盖单条标准的 `enabled` / `activation`；远端更新不会清掉本地覆盖。
4. **UI 预览**：`preview(cwd)` 调用与 system prompt 相同的 `renderResidentPrompt` / `renderContextualPrompt`；注入实验室的文本与真实注入共用同一段代码，不是第二套文案。

## 同步状态机

```text
idle ──startup/manual/auto──▶ syncing ──ok──▶ ok
                                  │
                                  ├─notModified──▶ ok（保留缓存，刷新 lastCheckedAt）
                                  └─error────────▶ error（保留旧缓存 / seed，指数退避）
```

- `refresh(reason)` 在同步进行中直接复用同一个 Promise（`this.syncing`），避免并发重复请求。
- `performRefresh` 区分 `manual / startup / auto / settings`；只有 `manual` 会重置失败计数。
- 有缓存且未暂停时，调度器每秒检查 `nextSyncAt`；修改间隔 / 从暂停恢复 / 切换仓库都会重算。
- 失败退避：`min(10min, interval × 2^(failures-1))`，且不低于当前间隔；带 `Retry-After` 时按服务端要求延长。
- 304 不重下文件；200 时比较 `id + content hash` 产生 `added/updated/removed`；首次从 seed 切到真实仓库记为 baseline。

## 注入分层与预算

`renderResidentPrompt(cache, settings)`：

- 仅取 `enabled && effectiveActivation === "always"` 的标准；
- 按 `priority`（core → recommended → optional）与原始顺序稳定排序；
- 每条压成「标题 + 一句 rule + 标签 + 来源 id」，不包含正文、检查项、摘要；
- 超出 `injection.maxChars` 时从 optional 开始丢弃，再 recommended，最后 core；输出保持预算内并给出省略提示与 `onboard_get` / `onboard_search` 入口。

`renderContextualPrompt(cache, settings, cwd)`：

- 仅取 `matching` 且工作目录命中 `match.workspaces` 的标准；
- 预算 `injection.contextualMaxChars`，同样按优先级取舍；
- 无命中或空工作目录时不产生任何文本（不占 token）。

`injection.enabled === false` 时两个渲染器都返回空文本；工具仍可读缓存。system prompt section 使用动态 `text(context)` 回调读取 `context.session.header.cwd`，因此同一进程内不同会话、不同工作区各自获得自己的场景层，无需复制 section。

### 为什么不会成为「屎山提示词」

- 常驻层只放一句 rules，不放 Markdown 正文；
- 预算硬上限与优先级降级由代码保证，不靠文案自觉；
- 场景层只在 CWD 精确匹配时出现；
- 详情通过工具按需取，工具返回带 revision/source URL，模型可核对来源；
- 不向会话追加「规范更新了」的消息，更新由下一轮上下文组装自然拾取；
- 面板实时披露每条纳入/省略原因与字符计数，避免不可见膨胀。

## 本地状态

`dataDir`（默认 `~/.dsh/onboard-sync`）：

```text
state.json       settings + cache + activity + meta（原子写；损坏时备份为 state.corrupt-*.json）
```

`seed` 来自安装包自带 `seed/`；首次离线/远端不可用时可立即展示 9 条种子标准，并在状态中标记 `source: "seed"`。

## 客户端

- 入口 `src/client/entry.jsx` 通过 DSH slots 注册会话级标签页；在 viewArea 之上做一次最小高度适配（`flex:1 1 0; height:100%; min-height:0`），卸载时恢复，避免 DSH 外层布局变化导致滚动裁切。布局以 `.ob-root` 为 **inline-size 容器**，所有响应式规则使用 `@container ob (...)`，不依赖浏览器视口宽度，因此嵌入 DSH 侧栏旁时仍按实际可用宽度排版。
- `src/client/app.jsx` 负责取数（`connection.rpc.call("/api", "onsync/<method>", { args: { request } })`）、状态轮询（页面可见时每 3s 读一次 `status` 对齐倒计时；GitHub 轮询完全由 Host 调度器负责，客户端只负责显示与手动触发）、命令面板、规范抽屉、Toast 与主题探测。应用通过 `ResizeObserver` 观察根节点宽度：`<=900px` 进入紧凑导航，`hasData` 变化时重新观察。
- 导航抽屉、规范抽屉、命令面板可以叠层，统一登记在 **modal 栈**：只有最上层响应 Esc / Tab，Tab 在层内循环；打开期间背景 `inert`（布尔值 / `undefined` —— React 19 不再把空字符串当作 `inert` 真值），关闭后焦点归还到仍然可见的触发按钮。
- 复制按钮调用异步剪贴板并检查 Promise；失败时保留原文、Toast 提示「复制失败」，不会把按钮改成「已复制」。亮色/暗色跟随 DSH 的 `data-theme` / `prefers-color-scheme`，通过 `--ob-*` 令牌与 DSH `--dsw-*` 变量对齐。
- 视图均为无状态展示组件；所有写操作（暂停、预算、覆盖、切换仓库）经 RPC 落到 Host 后重新读取 `status`。Host 返回新对象后，状态较旧的子视图通过 `key={u}` 重挂，避免尺寸/局部状态残留。
- 样式分 7 个模块（`styles-core` 令牌与布局、`styles-overview`、`styles-standards`、`styles-flow`、`styles-settings`、`styles-overlays` 与聚合入口 `styles.js`），全部以 `ob-` 前缀隔离，避免污染 DSH 宿主；支持容器查询（约 1180 / 960 / 900 / 720 等宽度带）、明暗主题与 `prefers-reduced-motion`。

## 扩展点

- **新增标准**：只改团队仓库 `standards/` + manifest，无需发版。
- **切换团队/分支**：设置页切换 owner/repo/ref；缓存重置后立即拉取新源，失败时回退到该源 seed（如有）。
- **自定义呈现**：`core.js` 的渲染函数是纯函数，可单测与替换；UI 只消费 `status` 结构。
- **后续路线**：贡献工作台（在线校验/草稿/PR）、弃用生命周期、`onboard_*` 多仓订阅、导入导出与统计，见 `CHANGELOG.md` 与 `docs/iterations/`。

## 不变量（测试守护）

1. 任何一次 system prompt 渲染的字符数不超过对应预算（或明确只保留最小核心提示并标注超出原因）。
2. `injection.enabled === false` 时提示为空，工具仍返回已启用的标准。
3. 远端失败时 `cache` 引用不被替换；`status.source` 与 `status.error` 同时可见。
4. 并发 `refresh()` 只触发一次 `client.fetchSnapshot`。
5. 本地覆盖在远端刷新后继续生效；清空覆盖后恢复仓库默认。
6. ETag/304 路径不重下 blob，仍更新检查时间且不产生误报 diff。
7. 所有入口（prompt / 工具 / UI RPC）对同一条标准给出一致的 `activation` 与 `enabled`。
8. 客户端不得再用视口 `@media (max-width)` 决定布局；响应式只服从 `.ob-root` 容器宽度，`app.jsx` 的 900px 断点与 CSS 的 `@container ob (max-width: 900px)` 必须一致（`client-smoke` 守护）。
9. 任一时刻只有 modal 栈顶拥有 Esc / Tab；背景 `inert` 使用布尔/undefined 表达（React 19 契约），关闭后焦点必须回到可见的打开者（端到端脚本守护）。
10. 复制失败不得改变按钮为成功态；命令面板与抽屉叠层时 Esc 只关闭最上层（端到端脚本守护）。
