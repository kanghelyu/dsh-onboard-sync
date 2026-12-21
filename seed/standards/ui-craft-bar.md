---
id: ui-craft-bar
title: 界面质感基准
summary: 先层级与可读，再谈炫酷；每个装饰服务信息，每个状态都有反馈。
category: 前端体验
priority: recommended
activation: manual
owner: design-engineering
tags: [UI, 设计, 动效]
prompt: "Prioritize hierarchy and readability; every decoration serves information, every state gives feedback; respect reduced motion."
rule: 界面先解决层级与可读，再谈炫酷：每个装饰服务信息，每个状态都有反馈，动效尊重减少动态偏好。
checks:
  - 有清晰视觉层级与单一主行动，首屏能回答“现在怎么样”
  - 装饰不遮挡信息，动效克制并提供 reduced-motion 降级
  - 文本对比、间距节奏、圆角与断点一致，无溢出与截断事故
version: 1
updated: 2026-12-20
---

# 界面质感基准

## 三条原则

1. **先信息，后氛围。** 首屏回答：同步是否健康、下一次何时到、现在注入了什么。氛围光、轨道线、渐变只做背景层，不能抢文字对比。
2. **每个状态都要有回声。** 成功、无变化、失败、暂停、离线种子都要有独立文案与视觉状态；按钮点击要有即时反馈，不用“看起来变了”代替真实结果。
3. **克制的炫酷。** 动效用于解释状态（同步旋转、倒计时环、元素入场），持续动画少而慢；`prefers-reduced-motion` 下关闭位移与旋转。

## 交付前检查

- 主标题、正文、元信息至少三级字号；数字用等宽或 `tabular-nums`。
- 深色与浅色主题分别检查对比度，不仅靠颜色区分状态（配文字/图标）。
- 卡片之间留白一致，详情抽屉/弹层有清晰关闭方式与焦点管理。
- 在窄窗口下先保证主要操作可达，再考虑多列布局。
