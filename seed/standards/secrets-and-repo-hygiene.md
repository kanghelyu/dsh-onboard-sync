---
id: secrets-and-repo-hygiene
title: 凭据与仓库卫生
summary: 令牌不进代码、日志和截图；私有仓库保持私有。
category: 安全底线
priority: core
activation: always
owner: security-champions
tags: [安全, Git, 凭据]
prompt: "Never put tokens, keys, cookies, or private data in code, commits, logs, or screenshots; use env or vaults."
rule: 不把令牌、密钥、Cookie 或私有数据写进代码、提交、日志和截图；外部凭据只从环境变量或系统凭据读取。
checks:
  - 提交前检查 git status 与完整 diff，确认没有敏感信息
  - 日志与错误信息只保留可诊断的上下文，不打印凭据
  - 推送后确认私有仓库可见性，不误设为公开
version: 1
updated: 2026-12-20
---

# 凭据与仓库卫生

## 红线

- 不把 GitHub token、云密钥、Cookie、带凭据的 URL 写进源码、配置文件、提交信息或截图。
- 不在日志里打印请求头、环境变量全量内容或令牌片段。
- 团队标准仓库与插件仓库默认 **private**；需要公开时由仓库所有者显式变更。

## 推荐做法

1. 本机认证用 `gh auth login` 或环境变量；插件只读取进程内令牌，不落盘。
2. 需要临时输出调试信息时，只输出字段名或长度，不输出值。
3. 在 `.gitignore` 里提前屏蔽 `.env`、本地缓存与构建产物；推送前仍然人工复核 `git status`。
4. 发现泄漏先轮换凭据，再清理历史；仅删除文件不算完成处置。

## 反模式

- 把 token 写进 README 的“本地测试用”示例。
- 把 `.env` 加入提交后只做一次 `git rm --cached` 而不轮换密钥。
