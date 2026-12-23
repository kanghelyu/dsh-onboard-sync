// English localization for host-generated Delivery Health, Doctor, and Time
// Machine strings. The host payloads are Chinese; client helpers translate the
// visible prose at render time while preserving user data (recipe names,
// standard titles, snapshot labels, error text, paths, numbers, timestamps).
import test, { afterEach, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  localizeDeliveryReport,
  localizeDeliveryResponse,
  localizeDoctorResponse,
  localizeHistoryCompareResponse,
  localizeHistoryEntries,
  localizeText
} from "../src/client/host-delivery-i18n.js";
import { setLanguage } from "../src/client/i18n.js";
import { buildReleaseReport, renderReleaseReportMarkdown } from "../src/host/delivery.js";
import { diffDoctorReports, runDoctor } from "../src/host/doctor.js";
import { analyzeInsights, createEmptyInsights } from "../src/host/insights.js";

const CJK = /[\u3400-\u9fff\uf900-\ufaff]/;

function cjkStrings(value, path = "", out = []) {
  if (typeof value === "string") {
    if (CJK.test(value)) out.push(`${path}: ${value}`);
  } else if (Array.isArray(value)) {
    value.forEach((item, index) => cjkStrings(item, `${path}[${index}]`, out));
  } else if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) cjkStrings(item, path ? `${path}.${key}` : key, out);
  }
  return out;
}

const FIXTURE_NOW = "2026-12-21T09:10:00.000Z";

const STATUS = {
  version: "11.0.0",
  repository: {
    owner: "acme",
    repo: "standards",
    ref: "main",
    key: "acme/standards@main",
    url: "https://github.com/acme/standards"
  },
  settings: {
    repository: { owner: "acme", repo: "standards", ref: "main" },
    refreshIntervalSeconds: 1800,
    paused: false,
    injection: { enabled: true, maxChars: 1600, contextualMaxChars: 800 }
  },
  status: {
    source: "github",
    revision: "abcdef1234567890abcdef1234567890abcdef12",
    paused: false,
    error: null,
    lastSuccessAt: "2026-12-21T08:50:00.000Z"
  },
  counts: { total: 11, enabled: 9, always: 4, matching: 3, manual: 2 },
  injection: {
    enabled: true,
    bound: true,
    promptError: null,
    resident: { chars: 1100, maxChars: 1600 },
    activeSessions: [{ cwd: "D:/work/app", chars: 1100 }]
  },
  doctor: { lastCheckedAt: "2026-12-21T09:00:00.000Z", overall: "pass" },
  history: [
    { label: "旧快照", kind: "manual", capturedAt: "2026-12-20T08:50:00.000Z" },
    { label: "本机基线", kind: "baseline", capturedAt: "2026-12-21T08:50:00.000Z" }
  ],
  historyLimit: 24,
  cache: { restoredFrom: null },
  activity: [
    { at: "2026-12-21T08:55:00.000Z", kind: "sync", message: "synced" },
    { at: "2026-12-21T09:05:00.000Z", kind: "inject", message: "injected" }
  ],
  recipe: {
    total: 2,
    activeRecipeId: "recipe-release",
    activeName: "发版检查",
    applied: true,
    selectedCount: 4,
    validCount: 4,
    missingCount: 0,
    alwaysCount: 4,
    matchingCount: 0,
    maxChars: 2400,
    contextualMaxChars: 300,
    warning: null
  }
};

const PROBE = {
  ok: true,
  checkedAt: "2026-12-21T06:00:00.000Z",
  repository: { owner: "acme", repo: "standards", ref: "auto" },
  resolvedRef: "main",
  defaultBranch: "main",
  private: true,
  archived: false,
  disabled: false,
  permissions: { admin: true, maintain: true, push: true, triage: true, pull: true },
  treeSha: "d".repeat(40),
  truncated: false,
  entryCount: 20,
  manifestPresent: true,
  manifestValid: true,
  manifestError: "",
  manifestEntries: 11,
  manifestVersion: "1.0.0",
  standardFiles: [],
  standardFileCount: 11,
  rateLimit: { remaining: 4980, limit: 5000, resetAt: "2026-12-21T07:00:00.000Z", resource: "core" }
};

const DOCTOR_STATUS = {
  ...STATUS,
  status: {
    ...STATUS.status,
    state: "idle",
    syncing: false,
    lastAttemptAt: "2026-12-21T05:59:30.000Z",
    lastSuccessAt: "2026-12-21T05:59:30.000Z",
    lastCheckedAt: "2026-12-21T05:59:30.000Z",
    nextSyncAt: "2026-12-21T06:04:30.000Z",
    revision: "c26e832",
    error: null,
    failures: 0
  },
  manifest: { entries: new Array(11).fill({ file: "standards/x.md" }) },
  manifestSource: "manifest",
  standards: [
    { id: "release-checklist", title: "Release checklist", activation: "always", priority: "core", enabled: true },
    { id: "manual-rule", title: "Manual rule", activation: "manual", priority: "core", enabled: true }
  ],
  drafts: [],
  warnings: [],
  storage: { dataDir: "/tmp/onboard-sync", statePath: "/tmp/onboard-sync/state.json", seed: false },
  injection: {
    enabled: true,
    bound: true,
    promptError: "",
    resident: {
      text: "## Team Onboarding",
      chars: 320,
      maxChars: 1600,
      included: [{ id: "release-checklist" }],
      omitted: [],
      total: 1,
      truncated: false
    },
    contextualRules: [],
    activeSessions: [
      {
        cwd: "D:/proj",
        chars: 420,
        contextual: { included: [{ id: "ts-rule" }], omitted: [], maxChars: 800, total: 1 }
      }
    ],
    all: { text: "", chars: 0 }
  }
};

beforeEach(() => setLanguage("en"));
afterEach(() => setLanguage("zh"));

test("guide, doctor, and built-in recipe phrases are translated in English", () => {
  assert.equal(localizeText("连接团队仓库"), "Connect the team repository");
  assert.equal(localizeText("把标准注入会话"), "Inject standards into sessions");
  assert.equal(localizeText("运行一次体检"), "Run a checkup");
  assert.equal(localizeText("激活场景配方"), "Activate a context recipe");
  assert.equal(localizeText("仓库配置"), "Repository configuration");
  assert.equal(localizeText("常驻注入预算"), "Resident injection budget");
  assert.equal(localizeText("待审阅 PR"), "PRs awaiting review");
  assert.equal(localizeText("发版检查"), "Release check");
  assert.equal(localizeText("新人上手"), "New hire onboarding");
  assert.equal(localizeText("代码审查"), "Code review");
  assert.equal(localizeText("完全自定义的配方"), "完全自定义的配方");
});

test("Delivery Health report and English Markdown contain no host Chinese", () => {
  const insights = analyzeInsights({ ...createEmptyInsights(), injections: [], toolCalls: [] });
  const rawReport = buildReleaseReport({
    status: STATUS,
    insights,
    recipeSummary: STATUS.recipe,
    doctorReport: null,
    now: Date.parse(FIXTURE_NOW)
  });
  const raw = {
    ok: true,
    report: rawReport,
    markdown: renderReleaseReportMarkdown(rawReport),
    filename: "onboard-release-report.md"
  };
  const response = localizeDeliveryResponse(raw);
  assert.equal(response.report.recipes.activeName, "Release check");
  assert.equal(cjkStrings(response.report).length, 0, cjkStrings(response.report).join("\n"));
  assert.equal(cjkStrings(response.markdown).length, 0, cjkStrings(response.markdown).join("\n"));
  assert.match(response.markdown, /Connect the team repository/);
  assert.match(response.markdown, /Run a checkup/);
  assert.match(response.markdown, /Activate a context recipe/);
  assert.match(response.markdown, /Release check/);
  assert.match(response.markdown, /resident 2400 chars/);
});

test("Doctor report, diff, and English Markdown contain no host Chinese", () => {
  const rawDoctor = runDoctor({
    status: DOCTOR_STATUS,
    probe: PROBE,
    history: [],
    tools: ["onboard_list", "onboard_get", "onboard_search", "onboard_sync"],
    now: "2026-12-21T06:00:00.000Z"
  });
  const previous = runDoctor({
    status: DOCTOR_STATUS,
    probe: { ...PROBE, rateLimit: { remaining: 4000, limit: 5000, resetAt: "2026-12-21T07:00:00.000Z" } },
    history: [],
    tools: ["onboard_list"],
    now: "2026-12-21T05:00:00.000Z"
  });
  const raw = { report: rawDoctor, diff: diffDoctorReports(previous, rawDoctor), previousAt: "2026-12-21T05:00:00.000Z" };
  const localized = localizeDoctorResponse(raw);
  assert.equal(cjkStrings({ ...localized.report, reportMarkdown: undefined }).length, 0, cjkStrings(localized.report).join("\n"));
  assert.equal(cjkStrings(localized.diff).length, 0, cjkStrings(localized.diff).join("\n"));
  assert.equal(cjkStrings(localized.report.reportMarkdown).length, 0, cjkStrings(localized.report.reportMarkdown).join("\n"));
  assert.match(localized.report.reportMarkdown, /Resident injection budget/);
  assert.match(localized.report.reportMarkdown, /Repository configuration/);
  assert.match(localized.report.reportMarkdown, /The repository is private; only authorized members can read it\./);
});

test("Time Machine history and compare payloads are localized without touching snapshot labels", () => {
  const entries = localizeHistoryEntries([
    { id: "a", label: "本机基线", kind: "baseline", kindLabel: "自动基线", settings: {} },
    { id: "b", label: "旧快照", kind: "manual", kindLabel: "手动快照", settings: {} },
    { id: "c", label: "我的快照", kind: "manual", kindLabel: "手动快照", settings: {} }
  ]);
  assert.equal(entries[0].kindLabel, "Baseline snapshot");
  assert.equal(entries[0].label, "Local baseline");
  assert.equal(entries[1].label, "旧快照");
  assert.equal(entries[1].kindLabel, "Manual snapshot");
  assert.equal(entries[2].label, "我的快照");

  const answer = localizeHistoryCompareResponse({
    before: { id: "a", label: "本机基线", kind: "baseline", kindLabel: "自动基线" },
    after: { id: "b", label: "自动同步", kind: "manual", kindLabel: "手动快照" },
    comparison: {
      added: [{ id: "x", title: "New rule", path: "standards/x.md" }],
      removed: [],
      updated: [
        {
          id: "y",
          title: "Release checklist",
          fields: [
            { key: "title", label: "标题", before: "旧标题", after: "新标题" },
            { key: "activation", label: "触发方式", before: "always", after: "manual" }
          ]
        }
      ],
      config: {
        changes: [
          { key: "refreshInterval", label: "自动刷新间隔", before: 1800, after: 3600 },
          { key: "injection.maxChars", label: "常驻注入预算", before: "1200 字符", after: "1600 字符" }
        ],
        overrides: [
          { standardId: "y", beforeLabel: "常驻", afterLabel: "按需", before: "always", after: "manual" }
        ]
      },
      summary: { added: 1, removed: 0, updated: 1, configChanges: 2 }
    }
  });
  assert.equal(answer.before.kindLabel, "Baseline snapshot");
  assert.equal(answer.before.label, "Local baseline");
  assert.equal(answer.after.label, "Auto-sync");
  assert.equal(answer.comparison.updated[0].fields[0].label, "Title");
  assert.equal(answer.comparison.updated[0].fields[1].label, "Activation");
  assert.equal(answer.comparison.config.changes[0].label, "Auto-refresh interval");
  assert.equal(answer.comparison.config.changes[1].label, "Resident injection budget");
  assert.equal(answer.comparison.config.changes[1].before, "1200 chars");
  // Only the team-authored standard title values remain Chinese.
  assert.deepEqual(
    cjkStrings({ ...answer.comparison, summary: undefined }).sort(),
    [
      "updated[0].fields[0].after: 新标题",
      "updated[0].fields[0].before: 旧标题"
    ]
  );
  // Team content is data: titles and field values are not rewritten.
  assert.equal(answer.comparison.updated[0].fields[0].before, "旧标题");
  assert.equal(answer.comparison.updated[0].title, "Release checklist");
});

test("Chinese mode and unknown error text pass through untouched", () => {
  setLanguage("zh");
  assert.equal(localizeText("连接团队仓库"), "连接团队仓库");
  const raw = {
    ok: true,
    report: { guide: { steps: [{ title: "连接团队仓库" }] } },
    markdown: "# 中文报告",
    message: "某条无法归类的错误"
  };
  const response = localizeDeliveryResponse(raw);
  assert.equal(response.report.guide.steps[0].title, "连接团队仓库");
  assert.equal(response.markdown, "# 中文报告");
  setLanguage("en");
  assert.equal(localizeText("某条无法归类的错误"), "某条无法归类的错误");
});

test("delivery response leaves non-English payloads unchanged", () => {
  setLanguage("en");
  const report = { guide: { steps: [] }, recipes: { activeName: "我的团队配方" } };
  const raw = { ok: true, report, markdown: "", filename: "x.md" };
  const response = localizeDeliveryResponse(raw);
  assert.equal(response.report.recipes.activeName, "我的团队配方");
  assert.equal(typeof response.markdown, "string");
  // Raw object is never mutated.
  assert.equal(report.recipes.activeName, "我的团队配方");
});
