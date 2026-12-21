---
id: dsh-plugin-boundaries
title: DSH 插件边界
summary: Host 一份数据源，界面只经 RPC；动态 section，不堆系统提示。
category: DSH 工程
priority: recommended
activation: matching
owner: dsh-platform
tags: [DSH, 插件, Host, 架构]
match:
  workspaces: ["dsh-*", "*agent working*"]
prompt: "Install via standard bundles; route UI through RPC to one Host source; never edit profiles or duplicate prompts."
rule: DSH 插件走标准 bundle 安装链路，同步、缓存、注入和工具共用 Host 单一数据源；界面只经 RPC 读写，不直接改 profile，也不重复追加系统提示段。
checks:
  - Host 负责同步、缓存、注入与工具，client 不复制业务规则
  - 提示词用动态 section 渲染，变更在下一次组装自然生效
  - 通过 bundle 安装并在真实运行界面验收，不手改 profile 绕过
version: 1
updated: 2026-12-20
---

# DSH 插件边界

## 分层

```text
GitHub 私有规范仓库
        │  ETag + 条件请求
        ▼
Host：同步引擎 / 缓存 / 渲染 / 工具 / RPC
        │  动态 section          │  RPC
        ▼                       ▼
Agent 上下文             DSH 可视化面板
```

- **Host 是唯一事实源。** 标准解析、预算计算、生效规则都在 Host 完成；界面只展示，不自行推断。
- **安装走 `plugin_manager` / bundle。** 不直接修改用户 profile 或运行中的 `app.asar`；配置项在插件配置或面板内持久化。
- **上下文用动态 section。** `text` 回调每次组装读取最新快照；标准更新后下一轮自然生效，不追加历史段落，也不需要把整篇正文灌进提示。
- **工具描述是接口。** 写清何时用、返回什么、边界在哪；正文细节放在标准仓库里，而不是堆在工具描述里。

## 验收提醒

面板要开在真实 DSH 客户端里，用真实 GitHub 数据走通“拉取 → 变更 → 注入 → 工具读取 → 设置保存”的闭环。
