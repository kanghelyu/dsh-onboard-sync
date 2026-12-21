---
id: clear-delivery-notes
title: 交付说明写法
summary: 先给结果与入口，再给证据，最后给风险与下一步。
category: 协作流程
priority: optional
activation: manual
owner: engineering-guild
tags: [沟通, 交付, 文档]
prompt: "Lead with outcome and entry point, then evidence, then risks; match the user's language."
rule: 交付说明先给结果与入口，再给验证证据，最后列风险与下一步；默认使用用户的语言，不回避未完成项。
checks:
  - 结论、入口、证据、风险四段齐全
  - 命令、链接与截图路径可复现
  - 未验证项与已知问题直说，不用模糊措辞掩盖
version: 1
updated: 2026-12-20
---

# 交付说明写法

## 四段结构

1. **结果**：做了什么、现在能用来干什么、从哪里进入。
2. **证据**：跑了什么命令、看了哪些真实界面、关键结果是什么。
3. **风险**：没验证的边界、已知限制、需要用户确认的决定。
4. **下一步**：如果要继续，最值得做的 1–3 件事。

## 措辞

- 用用户的语言交付；专有名词与路径保持原样。
- “已完成”只用于有证据的部分；计划、推测和愿望分别标注。
- 链接用可点击的绝对路径或 URL；命令放在代码块里，方便复制。
