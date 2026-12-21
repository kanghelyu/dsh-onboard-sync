---
id: "dependency-upgrade-read-changelog"
title: "依赖升级先读变更日志"
summary: "升级依赖前先读上游变更日志与迁移说明，再决定版本与回退方案。"
category: "质量门禁"
priority: "recommended"
activation: "matching"
owner: "platform-guild"
version: "1.0.0"
updated: "2026-12-20"
tags:
  - "依赖"
  - "升级"
  - "变更日志"
match:
  workspaces:
    - "**"
checks:
  - "已阅读目标版本的 Breaking Changes 与迁移说明"
  - "已确认锁文件、运行时版本与兼容范围"
  - "已跑最小回归，并保留可行的回退路径"
prompt: "Read upstream changelogs and migration guides before upgrading; verify small, then merge."
rule: "升级依赖前先读上游变更日志与迁移说明；先小范围验证，再合并锁文件与兼容修复。"
---

# 依赖升级先读变更日志

## 为什么

依赖升级的风险常常不在安装本身，而在没有读到的行为变化里。先看上游怎么写，再决定怎么升。

## 怎么做

1. **读变更日志。** 找到目标版本的 Breaking Changes、废弃项与迁移指南，记下影响当前代码的条目。
2. **控制升级范围。** 一次只处理一个主版本或一组相互兼容的依赖；不要顺手升级无关包。
3. **锁文件与兼容修复一起提交。** 锁文件、代码适配和验证结果放在同一个 PR 中，方便评审与回滚。
4. **先小范围验证。** 跑最小回归与关键路径检查；失败时回退版本或拆成更小的升级。

## 反例

- 看到有新版本就直接改版本号，不看迁移说明。
- 只更新锁文件，不检查运行时与类型兼容。

> 变更日志不是仪式，是升级前最便宜的一次排雷。
