# 团队洞察 · Onboard Sync

> 本机统计自 2026-12-21 06:40 UTC 起，生成于 2026-12-21 06:40 UTC。只记录计数、规范 id、工作区路径与时间；不记录提示词正文、检索原文或会话内容。

## 总览

- 上下文注入：**6** 次（累计 6252 字符，平均每次 1042 字符）
- 工具调用：**5** 次（get 2 / search 2 / list 1），检索未命中 0 次
- 预算挤出：0 条次；发生截断的注入：0 次
- 覆盖（按主渠道互斥归类）：共 11 条；已注入 8、仅读取 1、仅检索 0、预算外 0、已停用 0、尚未用到 2

## 标准覆盖

| 标准 | 激活 | 状态 | 注入 | 读取 | 检索命中 | 预算挤出 | 最近注入 |
|---|---|---|---:|---:|---:|---:|---|
| 交付前先验证 (`verify-before-delivery`) | always | 已注入 | 6 | 1 | 1 | 0 | 2026-12-21 06:40 UTC |
| 上下文极简主义 (`context-minimalism`) | always | 已注入 | 6 | 0 | 0 | 0 | 2026-12-21 06:40 UTC |
| 凭据与仓库卫生 (`secrets-and-repo-hygiene`) | always | 已注入 | 6 | 0 | 0 | 0 | 2026-12-21 06:40 UTC |
| 合并前独立评审 (`review-before-merge`) | always | 已注入 | 6 | 0 | 1 | 0 | 2026-12-21 06:40 UTC |
| DSH 插件边界 (`dsh-plugin-boundaries`) | matching | 已注入 | 6 | 0 | 0 | 0 | 2026-12-21 06:40 UTC |
| DSH 界面真实验收 (`dsh-ui-acceptance`) | matching | 已注入 | 6 | 0 | 0 | 0 | 2026-12-21 06:40 UTC |
| 界面质感基准 (`ui-craft-bar`) | manual | 尚未用到 | 0 | 0 | 0 | 0 | — |
| 大版本迭代纪律 (`versioned-iterations`) | manual | 尚未用到 | 0 | 0 | 0 | 0 | — |
| 交付说明写法 (`clear-delivery-notes`) | manual | 仅读取 | 0 | 1 | 1 | 0 | — |
| 回滚路径先于发布 (`rollback-before-rollout`) | matching | 已注入 | 6 | 0 | 2 | 0 | 2026-12-21 06:40 UTC |
| 依赖升级先读变更日志 (`dependency-upgrade-read-changelog`) | matching | 已注入 | 6 | 0 | 2 | 0 | 2026-12-21 06:40 UTC |

## 工作区

| 工作区 | 注入次数 | 累计字符 | 最近注入 |
|---|---:|---:|---|
| `D:/agent working` | 6 | 6252 | 2026-12-21 06:40 UTC |

## 质量与缺口

- **2 条按需规范尚未被读取过**：如 「界面质感基准」、「大版本迭代纪律」。若长期没人查阅，考虑把规则改写成更易检索的关键词，或调整激活层。

## 建议

- **规范库目前没有明显的覆盖缺口**：继续保持：当出现新的重复、冲突或检索未命中时，这里会主动提示。

## 最近活动

- 2026-12-21 06:40 UTC · 上下文注入 · `D:/agent working` · 1042 字符
- 2026-12-21 06:40 UTC · 检索规范 · `D:/agent working` · 2 条命中
- 2026-12-21 06:40 UTC · 上下文注入 · `D:/agent working` · 1042 字符
- 2026-12-21 06:40 UTC · 读取规范 · `D:/agent working` · clear-delivery-notes
- 2026-12-21 06:40 UTC · 上下文注入 · `D:/agent working` · 1042 字符
- 2026-12-21 06:40 UTC · 读取规范 · `D:/agent working` · verify-before-delivery
- 2026-12-21 06:40 UTC · 上下文注入 · `D:/agent working` · 1042 字符
- 2026-12-21 06:40 UTC · 检索规范 · `D:/agent working` · 5 条命中
- 2026-12-21 06:40 UTC · 上下文注入 · `D:/agent working` · 1042 字符
- 2026-12-21 06:40 UTC · 浏览规范 · `D:/agent working` · 2 条
- 2026-12-21 06:40 UTC · 上下文注入 · `D:/agent working` · 1042 字符

---
由 Onboard Sync · Team Insights 在本机生成；以上为本地观测与启发式检查，不替代人工判断。
