// Build a deterministic large ledger fixture for the v9 re-review:
//  - 40 prompt renders spread over 30 workspaces (trim keeps 24)
//  - 40 recent events (cap 40)
//  - one disabled standard that was injected historically => injectedStandards=9 > active=8
// Run only with the verification server stopped. A backup is written to .tmp/v9-large-backup.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { createEmptyInsights, recordInjection, recordToolCall } from "../src/host/insights.js";

const dir = join(homedir(), ".dsh", "onboard-sync");
const statePath = join(dir, "state.json");
const insightsPath = join(dir, "insights.json");
const backup = ".tmp/v9-large-backup";
mkdirSync(backup, { recursive: true });
if (!existsSync(join(backup, "state.json")) || !existsSync(join(backup, "insights.json"))) {
  copyFileSync(statePath, join(backup, "state.json"));
  copyFileSync(insightsPath, join(backup, "insights.json"));
}
const state = JSON.parse(readFileSync(statePath, "utf8"));
const activeIds = [
  "verify-before-delivery",
  "context-minimalism",
  "secrets-and-repo-hygiene",
  "review-before-merge",
  "dsh-plugin-boundaries",
  "dsh-ui-acceptance",
  "rollback-before-rollout",
  "dependency-upgrade-read-changelog"
];
const historicalId = "ui-craft-bar";
const includedIds = [...activeIds, historicalId];
const now = Date.now();
let ledger = createEmptyInsights();
for (let i = 0; i < 40; i += 1) {
  const at = new Date(now - (40 - i) * 60_000).toISOString();
  const cwd = `D:/fixture/workspace-${String((i % 30) + 1).padStart(2, "0")}`;
  ledger = recordInjection(ledger, { at, cwd, includedIds, omittedIds: [], chars: 500 + i * 10, truncated: false });
}
ledger = recordToolCall(ledger, { at: new Date(now).toISOString(), tool: "get", ids: ["clear-delivery-notes"], cwd: "D:/fixture/workspace-30", count: 1 });
state.settings = { ...state.settings, overrides: { ...(state.settings.overrides || {}), [historicalId]: { enabled: false } } };
state.savedAt = new Date(now).toISOString();
writeFileSync(insightsPath, `${JSON.stringify({ version: 1, savedAt: new Date(now).toISOString(), insights: ledger }, null, 2)}\n`, "utf8");
writeFileSync(statePath, `${JSON.stringify(state, null, 2)}\n`, "utf8");
console.log(JSON.stringify({ fixture: "large-v9", renders: 40, workspacesSeeded: 30, recentSeeded: ledger.recent.length, activeIds: activeIds.length, historicalInjectedId: historicalId, disabled: historicalId, expected: { active: 8, read: 1, searched: 0, budget: 0, disabled: 1, silent: 1, injectedStandards: 9, total: 11 } }, null, 2));
