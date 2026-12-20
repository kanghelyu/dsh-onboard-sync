// Shared compile contract for the v6 Flow Bridge.
// Kept dependency-free so the host compiler and the React preview agree on
// limits, labels and defaults without importing any Node-only module.

export const BRIDGE_MODES = Object.freeze({
  loop: Object.freeze({
    id: "loop",
    label: "门禁闭环",
    short: "复核 → 条件门 → 修正 → 回到复核",
    description: "执行后由独立复核者逐条对照标准；通过才输出，不通过进入修正节点并沿反馈边回到复核。"
  }),
  linear: Object.freeze({
    id: "linear",
    label: "直通执行",
    short: "执行 → 交付，步骤最少",
    description: "只生成输入、执行与输出三步，适合低风险任务；不包含独立复核与门禁反馈环。"
  })
});

export const BRIDGE_LIMITS = Object.freeze({
  minStandards: 1,
  maxStandards: 6,
  minIterations: 1,
  maxIterations: 5,
  defaultIterations: 3,
  ruleBlockChars: 2400,
  promptChars: 4200,
  checksPerStandard: 4,
  checkChars: 90,
  titleChars: 36,
  flowNameChars: 56,
  outputLabelChars: 160,
  outputTextChars: 180
});
