---
id: versioned-iterations
title: 大版本迭代纪律
summary: 每个大版本只解决一组清晰问题，评审、修复、记录、打标一条龙。
category: 发布与迭代
priority: recommended
activation: manual
owner: release-captains
tags: [版本, 发布, 评审]
prompt: "Each major version solves one clear problem: set acceptance, implement, review, fix, record; align version, CHANGELOG, and tag."
rule: 每个大版本只解决一组清晰问题：先定验收项，再实现、评审、修复与记录；版本号、CHANGELOG 与 git tag 保持一致。
checks:
  - 版本主题与验收项写在实现前面
  - 评审意见有处置结论并关联到具体版本
  - 发版更新 CHANGELOG、打 tag，并验证构建与测试通过
version: 1
updated: 2026-12-20
---

# 大版本迭代纪律

## 一次大版本的最小闭环

1. **立项**：写一句本版主题，列 2–4 条可验证的验收项。
2. **实现**：只做服务主题的改动；顺手发现的大问题记入下一版，而不是无限膨胀范围。
3. **评审**：至少一名独立评审者；从行为、边界、安全、体验四个角度给结论。
4. **修复**：逐条处置评审意见，把“必须修复”清零，可选建议说明取舍。
5. **留痕**：更新 `CHANGELOG.md`，`package.json` 版本号与 git tag 一致；记录验收证据。

## 版本号约定

- 大版本 `X.0.0`：新增一组用户可感知的能力，或完成一次成体系的体验升级。
- 小版本 `X.Y.0`：在现有能力内做增强与修复。
- 补丁 `X.Y.Z`：只修缺陷、文案与安全补丁。

## 反模式

- 版本号跳了但 CHANGELOG 只有一句“优化体验”。
- 评审发现问题后直接静默修掉，不记录问题与结论。
- 同一个大版本里塞入互不相关的重写。
