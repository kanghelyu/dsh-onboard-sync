---
id: dsh-ui-acceptance
title: DSH 界面真实验收
summary: 在运行中的 DSH 里用真实数据验收，覆盖状态与主题，不用 mock 截图替代。
category: 前端体验
priority: recommended
activation: matching
owner: design-engineering
tags: [UI, 验收, 主题]
match:
  workspaces: ["dsh-*", "*agent working*"]
prompt: "Test UI changes in the real DSH app with real data across empty, error, long-text, light/dark, and narrow views."
rule: 插件界面必须在运行中的 DSH 里用真实数据验收，覆盖加载、空态、错误、长文本、明暗主题和窄窗口，不以 mock 截图替代。
checks:
  - 在 DSH 主界面打开面板，实际点击搜索、筛选、详情、设置与刷新
  - 检查文本对比、溢出、滚动、键盘可达和操作反馈
  - 留存明暗主题与异常态的截图或记录
version: 1
updated: 2026-12-20
---

# DSH 界面真实验收

## 必须走一遍的路径

1. 首次进入：加载态 → 数据出现，无布局跳动。
2. 搜索与筛选：有结果、无结果、清空恢复。
3. 打开标准详情：切换条目、长正文滚动、关闭。
4. 调整设置并保存：刷新间隔、预算、开关；刷新后仍生效。
5. 手动刷新：成功、无变化、失败时都有明确反馈。
6. 明暗主题各看一遍；窗口变窄到侧栏附近不溢出、不遮挡主操作。

## 验收记录

- 截图要来自真实 DSH 窗口，不用静态 mock 代替。
- 发现问题时记录：入口、步骤、期望、实际、严重级别。
- 修复后复跑同一路径，再关闭问题。
