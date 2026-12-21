---
id: "rollback-before-rollout"
title: "回滚路径先于发布"
summary: "任何上线计划都先写清怎么退回来，再谈怎么发出去。"
category: "发布与迭代"
priority: "recommended"
activation: "matching"
owner: "release-guild"
version: "1"
updated: "2026-12-20"
tags:
  - "发布"
  - "回滚"
  - "变更"
match:
  workspaces:
    - "dsh-*"
    - "*agent working*"
checks:
  - "发布说明包含可执行的回滚步骤、执行人与预计耗时"
  - "写明回滚触发信号，以及恢复后如何验证"
  - "涉及数据迁移时列出不可逆步骤与备份方案"
prompt: "Define rollback trigger, target version, owner, and restore check before release; block changes without a workable rollback."
rule: "发布前先写清回滚触发条件、目标版本、执行人与恢复验证；没有可执行回滚方案的变更不进入发布。"
---

# 回滚路径先于发布

## 为什么

上线不是终点，能安全退回来才是。没有回滚方案的发布，会把一次可控的故障放大成一次事故。

## 怎么做

1. **先写下触发条件。** 出现什么错误率、延迟或数据异常时，必须停止继续推进并回滚。
2. **写清退路。** 退回到哪个版本、哪些数据需要恢复、由谁执行、多久验证恢复。
3. **把回滚当成发布的一部分演练。** 涉及迁移或不可逆步骤时，先备份并标注无法回滚的边界。

## 反模式

- “有问题就回滚”，但没人知道具体命令和负责人。
- 先上线，再补发布说明与回滚步骤。

> 可回滚不是保守，而是让团队敢于更快地前进。
