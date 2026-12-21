---
id: context-minimalism
title: 上下文极简主义
summary: 把规则放在该出现的地方：常驻一句话，细节按需读取。
category: 协作流程
priority: core
activation: always
owner: ai-platform
tags: [上下文, Prompt, 效率]
prompt: "Keep only task-essential rules in context; load details on demand; never duplicate docs or prompts."
rule: 只把当前任务必需的规范放进上下文：常驻一句可执行规则，细节按需读取，不复制整篇文档、不堆叠重复提示。
checks:
  - 先问“这一步真的需要吗”，再决定是否注入
  - 长规范只放一句规则与检索入口，正文用工具按需展开
  - 规范更新时替换当前渲染，不追加历史段落
version: 1
updated: 2026-12-20
---

# 上下文极简主义

## 为什么

提示词不是越多越安全。重复、冲突或长期无关的规范会稀释注意力、增加维护成本，最后变成没人敢删的“屎山提示词”。

## 三层结构

| 层 | 放什么 | 何时出现 |
|---|---|---|
| 常驻规则 | 每条标准一句可执行指令 | 对所有会话生效、始终启用 |
| 项目触发 | 与工作区匹配的团队标准 | 会话工作目录命中匹配规则 |
| 按需细节 | 检查清单、示例、反模式 | 模型调用 `onboard_get` / `onboard_search` |

## 写作要求

- `rule` 用一句祈使句，写清动作和完成条件；不要写口号。
- `summary` 解释这条标准解决什么问题，给人和列表看。
- 正文承载“为什么、怎么做、反模式”，不要整段复制进常驻规则。
- 当两条标准覆盖同一件事时，合并而不是新增一条。

## 反模式

- 把 README 全文塞进系统提示。
- 用“非常重要”“务必严格遵守”堆砌权重。
- 每次同步都把旧规范追加一遍。
