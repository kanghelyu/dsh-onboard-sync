#!/usr/bin/env node
// Client bundle smoke test: loads the real built bundle the way DSH's web client
// does, exercises plugin registration + style injection + SSR of the view, and
// audits that every literal `ob-*` class used by the JSX has a CSS rule.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import {
  appendManifestPath,
  resolveDraftTarget,
  validateDraft
} from "../src/host/authoring.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(path.join(root, "package.json"));
const bundle = readFileSync(path.join(root, "lib", "client.js"), "utf8");
const expectedRev = readFileSync(path.join(root, "lib", "client.rev"), "utf8").trim();

assert.match(bundle, /^\/\* onboard-sync client-rev:[a-f0-9]+ \*\//, "bundle rev banner");
const bannerRev = bundle.match(/client-rev:([a-f0-9]+)/)[1];
assert.equal(bannerRev, expectedRev, "bundle banner matches lib/client.rev");

// 1) Load the UMD-style loader wrapper exactly like DSH does.
let registration = null;
let injectedStyle = null;
const sandbox = {
  console,
  window: {
    __ModuleLoader__: {
      load(entry) {
        registration = entry;
      }
    }
  },
  document: {
    createElement(tag) {
      return { tag, dataset: {}, textContent: "", remove() { this.removed = true; } };
    },
    head: {
      append(node) {
        injectedStyle = node;
      }
    }
  }
};
vm.runInNewContext(bundle, sandbox, { filename: "lib/client.js" });
assert.equal(registration?.id, "dsh-onboard-sync", "registers under plugin id");

// 2) Resolve external React imports the host provides.
const module = registration.factory((spec) => {
  if (spec === "react" || spec === "react/jsx-runtime" || spec === "react-dom") return require(spec);
  throw new Error(`unexpected external require: ${spec}`);
});
assert.deepEqual(Array.from(module.inject), ["slots", "connection", "locale"]);
assert.equal(typeof module.apply, "function");
assert.equal(typeof module.OnboardSyncView, "function");

// 3) apply(ctx) must register styles + the conversation.view slot at order 24.
const disposers = [];
let slotInjection = null;
let slotRegistration = null;
const ctx = {
  effect(fn, label) {
    const dispose = fn();
    disposers.push({ dispose, label });
  },
  slots: {
    inject(name, fn) {
      slotInjection = name;
      return fn();
    },
    register(options, component) {
      slotRegistration = { options, component };
      return () => {};
    }
  },
  connection: { __stub: "connection" },
  locale: {
    getSnapshot() { return { active: "zh-CN" }; },
    subscribe() { return () => {}; }
  }
};
module.apply(ctx);
assert.equal(slotInjection, "conversation.view", "registers inside conversation.view");
assert.equal(slotRegistration.options.id, "onboard-sync");
assert.equal(slotRegistration.options.order, 24);
assert.equal(slotRegistration.options.label(), "同频 Onboard");
const injectedProps = slotRegistration.options.inject("sess_123");
assert.equal(injectedProps.connection, ctx.connection);
assert.equal(injectedProps.sessionId, "sess_123");
assert.equal(injectedProps.locale, ctx.locale);
assert.equal(slotRegistration.component, module.OnboardSyncView);
assert.ok(injectedStyle, "style tag injected");
assert.equal(injectedStyle.tag, "style");
assert.equal(injectedStyle.dataset.plugin, "dsh-onboard-sync");
assert.ok(injectedStyle.textContent.length > 5000, "non-trivial stylesheet injected");
assert.ok(disposers.length >= 1, "style effect registered");
for (const { dispose } of disposers) if (typeof dispose === "function") dispose();
assert.equal(injectedStyle.removed, true, "style cleaned up on dispose");

// 4) Render the view to static markup with a stub connection: the loading
//    shell must render without throwing, including while RPCs are in flight.
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const connection = {
  remoteCall() {
    return new Promise(() => {});
  }
};
const originalError = console.error;
console.error = () => {};
let html;
try {
  html = renderToStaticMarkup(React.createElement(module.OnboardSyncView, { connection }));
} finally {
  console.error = originalError;
}
assert.match(html, /ob-view-host/, "view host rendered");
assert.match(html, /ob-app|ob-boot|ob-loading|ob-hero|ob-topbar/, "app shell rendered");

// 5) Stylesheet structural sanity.
const css = injectedStyle.textContent;
const openBraces = (css.match(/\{/g) || []).length;
const closeBraces = (css.match(/\}/g) || []).length;
assert.equal(openBraces, closeBraces, "CSS braces are balanced");
assert.ok(!/\/\*(?![\s\S]*?\*\/)/.test(css), "no unterminated CSS comments");
assert.match(css, /container-type:\s*inline-size/, "root is an inline-size query container");
assert.match(css, /@container\s+ob\s*\(max-width:\s*\d+px\)/, "responsive container breakpoints present");
assert.match(css, /@container\s+ob\s*\(max-width:\s*900px\)/, "compact navigation breakpoint present");
assert.ok(!/@media[^{}]*max-width/.test(css), "no viewport max-width media queries; layout follows its own container");
assert.match(css, /prefers-reduced-motion/, "reduced-motion support present");
assert.match(css, /\.ob-root\[data-theme=["']?light["']?\]/, "light theme override present");
assert.match(css, /\.ob-root\{[\s\S]*?--ob-bg:/, "dark theme is the design baseline on .ob-root");
assert.match(css, /\[data-theme=["']?light["']?\]|prefers-color-scheme:\s*light/, "theme adaptation present");

// 5b) v4 architecture contracts that previously regressed in the real host:
// - React 19 drops `inert=""`; host runs React 19, so inert must be boolean.
// - The compact-nav observer must re-run when the app shell first appears.
// - Several modals may stack; only the top entry may own Escape / Tab.
const appSource = readFileSync(path.join(root, "src", "client", "app.jsx"), "utf8");
const modalSource = readFileSync(path.join(root, "src", "client", "modal.js"), "utf8");
assert.ok(!/inert=\{[^}\n]*\?\s*""/.test(appSource), "inert flags are boolean/undefined, not empty strings");
assert.match(appSource, /inert=\{backgroundInert \|\| undefined\}/, "topbar/main inert is driven by modal state");
assert.match(appSource, /const hasData = Boolean\(data\);/, "shell readiness is tracked explicitly");
assert.match(appSource, /\}, \[hasData\]\);/, "compact-nav ResizeObserver attaches once the shell exists");
assert.match(appSource, /width <= 900/, "JS compact threshold matches the 900px container query");
assert.match(appSource, /useModalStackActive\(\)/, "shell derives inert state from the shared modal stack");
assert.match(modalSource, /modalStack\[modalStack\.length - 1\] !== entry/, "only the topmost modal handles keys");
assert.match(modalSource, /function isUsableFocusTarget/, "focus restore checks connected, visible and non-inert targets");
assert.match(modalSource, /!node\.closest\("\[inert\]"\)/, "focus restore skips openers hidden behind another modal");
assert.match(modalSource, /lastOpener = previous/, "logical opener survives modal-to-modal hand-offs");
assert.match(modalSource, /restoreFallbackFocus\(\)/, "closing the last modal falls back to a visible trigger");
assert.match(appSource, /role="option"[^>]*tabIndex=\{-1\}/, "combobox options use activedescendant, not the Tab order");
assert.match(modalSource, /node\.tabIndex >= 0/, "modal focus trap tracks only genuinely tabbable elements");
assert.match(modalSource, /!nodes\.includes\(current\)/, "modal focus trap redirects focus that lands on a non-tab-stop");
assert.match(appSource, /ob-cmd__list[^\n]*tabIndex=\{-1\}/, "palette scroll list is not a native Tab stop");
assert.match(appSource, /const \[advancedOpen, setAdvancedOpen\]/, "advanced tools are collapsed by default");
assert.match(appSource, /ADVANCED_VIEWS = \[/, "advanced views are enumerated in one place");
assert.match(css, /\.ob-nav__toggle\[aria-expanded="true"\]/, "advanced nav group exposes its expanded state");
assert.ok(!/\.ob-pulse\{|\.ob-repochip\{|\.ob-sideblock\{/.test(css), "v11 removed the topbar repo chip, sidebar pulse and toolbelt");
assert.match(css, /@container ob \(max-width:1060px\)/, "four-up stat cards collapse before their footers get clipped");

// 5c) v5 authoring contracts: the studio is a *proposal* surface. Paths are derived
// by the host, explicit manifests are registered idempotently, and a draft cannot
// smuggle a repository path or a malformed id through the client.
const authoringSource = readFileSync(path.join(root, "src", "host", "authoring.js"), "utf8");
const hostIndexSource = readFileSync(path.join(root, "src", "host", "index.js"), "utf8");
const studioSource = readFileSync(path.join(root, "src", "client", "views", "authoring.jsx"), "utf8");
for (const method of ["validateDraft", "saveDraft", "deleteDraft", "submitDraft", "refreshProposal"]) {
  assert.match(hostIndexSource, new RegExp(`\\["${method}", "${method}"\\]`), `${method} is exposed through the host RPC service`);
}
assert.match(authoringSource, /export function validateDraft\(/, "host exposes a pure validation entry point");
assert.match(authoringSource, /export function appendManifestPath\(/, "explicit manifest registration is a pure, testable helper");
const onboardSource = readFileSync(path.join(root, "src", "host", "onboard.js"), "utf8");
assert.match(onboardSource, /this\.client\.proposeChange\(/, "submission flows through the GitHub proposeChange (branch + PR) helper");
assert.match(studioSource, /ob-draftcard/, "studio renders the local draft shelf");
assert.match(studioSource, /确认删除/, "deleting a local draft requires explicit confirmation");
// v5 review contracts: authoring dialogs are true portaled modals with shared
// focus handling (no nested alertdialog inside an inert background), and every
// draft mutation is guarded by an optimistic base revision.
assert.match(studioSource, /createPortal\(/, "authoring dialogs are portaled out of the inert shell");
assert.match(studioSource, /role="dialog"[\s\S]{0,160}aria-modal="true"/, "PR form exposes a modal dialog contract");
assert.match(studioSource, /role="alertdialog"[\s\S]{0,160}aria-modal="true"/, "delete confirmation exposes a modal alertdialog contract");
assert.match(studioSource, /useModalFocus\(\{/, "authoring dialogs join the shared modal focus stack");
assert.match(studioSource, /returnFocusRef: submitTriggerRef/, "PR dialog restores focus to its trigger even when the trigger was disabled while preparing");
assert.match(studioSource, /const layer = node\.closest|createPortal\(/, "dialogs render through the shared portal layer");
assert.match(modalSource, /function restoreWhenReady\(previous, closingContainer\)/, "focus restore waits for the closing modal's inert subtree to clear");
assert.match(onboardSource, /assertDraftRevision\(existing, requestRevision\(input\), "保存"\)/, "saveDraft enforces the optimistic base revision");
assert.match(onboardSource, /assertDraftRevision\([^,]+, requestRevision\(input\), "删除"\)/, "deleteDraft enforces the optimistic base revision");
assert.match(onboardSource, /assertDraftRevision\([^,]+, requestRevision\(input\), "提交"\)/, "submitDraft enforces the optimistic base revision");
assert.match(onboardSource, /new RemoteError\(\s*DRAFT_CONFLICT_REMOTE_CODE/, "draft conflicts are thrown as DSH RemoteError so the RPC gateway preserves the code");
assert.match(authoringSource, /export function nextRevisionTime\(/, "same-millisecond saves still advance the optimistic revision");
assert.match(authoringSource, /updatedAt: changed \? nextRevisionTime\(existing\?\.updatedAt, now\)/, "changed drafts always get a strictly newer revision timestamp");
assert.match(appSource, /clientErrorCodeFor\(remote\?\.code\)/, "client maps the wire conflict code back to the local conflict path");
assert.match(studioSource, /ob-inspector__budget/, "validation inspector renders the real resident-budget simulation");
assert.match(studioSource, /check\.budget\.baselineChars/, "budget panel shows the pre-change baseline");
assert.match(studioSource, /check\.budget\.maxChars/, "budget panel shows the actual live budget cap");
assert.match(studioSource, /check\.budget\.evicted/, "budget panel names rules that would be displaced");

const traversalDraft = validateDraft({ id: "../../etc/passwd", title: "x", rule: "x", prompt: "Keep changes small and verified." });
assert.equal(traversalDraft.ok, false, "a traversal-shaped id is rejected before any path is built");
assert.ok(traversalDraft.errors.some((error) => error.field === "id"), "id error is reported on the id field");
assert.equal(traversalDraft.targetPath, null, "invalid drafts never get a target path");
for (const reserved of ["readme", "con", "nul", "com1", "lpt9", "onboard-sync"]) {
  const reservedDraft = validateDraft({ id: reserved, title: "x", rule: "x", prompt: "Keep changes small and verified." });
  assert.equal(reservedDraft.ok, false, `${reserved} is rejected as a reserved id`);
  assert.ok(reservedDraft.errors.some((error) => error.field === "id"));
}
assert.equal(validateDraft({ id: "index", title: "x", rule: "x", prompt: "Keep changes small and verified." }).ok, true, "index is not a reserved name");
assert.equal(validateDraft({ id: "missing-prompt", title: "x", rule: "x" }).ok, false, "a non-English/missing agent prompt is rejected in the studio");
assert.equal(validateDraft({ id: "chinese-prompt", title: "x", rule: "x", prompt: "保持简洁并验证改动。" }).ok, false, "Chinese prompt text is rejected");
assert.equal(validateDraft({ id: "ascii-prompt", title: "x", rule: "x", prompt: "Keep changes small and verified." }).ok, true, "a short English prompt is accepted");
assert.throws(
  () => resolveDraftTarget({ id: "safe-id", title: "x", rule: "x", sourcePath: "standards/someone-else.md" }, []),
  /源规范已不在当前快照/,
  "a sourcePath absent from the current snapshot cannot be used as an arbitrary write target"
);
assert.equal(
  resolveDraftTarget({ id: "safe-id", title: "x", rule: "x" }, []).targetPath,
  "standards/safe-id.md",
  "new standards always land under standards/<id>.md"
);
const autoManifest = '{"name":"auto"}';
assert.deepEqual(appendManifestPath(autoManifest, "standards/new-one.md"), { content: autoManifest, changed: false }, "auto-discovery manifests are not rewritten");
const explicitManifest = '{"name":"explicit","standards":["standards/a.md"]}';
const appended = appendManifestPath(explicitManifest, "standards/new-one.md");
assert.equal(appended.changed, true, "explicit manifest gets the new standard appended");
assert.deepEqual(JSON.parse(appended.content).standards, ["standards/a.md", "standards/new-one.md"]);
assert.deepEqual(appendManifestPath(appended.content, "standards/new-one.md"), { content: appended.content, changed: false }, "manifest registration is idempotent");

// 5d) v6 bridge contracts: host-owned DSF writes are only enabled after the
// current-session probe says DSF is ready; preview/export must stay independent.
const bridgeSource = readFileSync(path.join(root, "src", "client", "views", "bridge.jsx"), "utf8");
assert.match(bridgeSource, /const dsfReady = dsf\.status === "ready";/, "bridge derives a single DSF-ready flag from the session probe");
assert.match(bridgeSource, /const canImport = [^;]*&& dsfReady;/, "import is gated on the DSF-ready flag, not just a session id");
assert.match(bridgeSource, /disabled=\{activating \|\| !dsfReady\}/, "reactivation is gated on the DSF-ready flag");
assert.match(bridgeSource, /dsfUnavailable[\s\S]{0,220}导入已禁用/, "unavailable hint explains that import is disabled and offers JSON export");
assert.match(bridgeSource, /const downloadJson = \(\) =>/, "portable JSON export remains a local browser action");
assert.match(bridgeSource, /flow\.workflowContent/, "workflow preview reads the generated WORKFLOW.md content");
assert.match(bridgeSource, /dflow\/allFlows/, "bridge probes the current session through the DeepSeek Flow service");
assert.match(bridgeSource, /dflow\/put/, "bridge writes through DeepSeek Flow's own put RPC");
assert.match(bridgeSource, /dflow\/activate/, "bridge activates the imported flow through DeepSeek Flow");

// 5e) v11.5.1 slider contract: a native range thumb moves on its own, so the
// custom track fill must be painted from the same live value. Every range input
// in the plugin must go through rangeFillStyle() with its own min/max; a static
// fallback would recreate the "thumb moves, track stays put" regression.
const settingsSource = readFileSync(path.join(root, "src", "client", "views", "settings.jsx"), "utf8");
const injectionSource = readFileSync(path.join(root, "src", "client", "views", "injection.jsx"), "utf8");
const recipesSource = readFileSync(path.join(root, "src", "client", "views", "recipes.jsx"), "utf8");
for (const [name, source] of [["settings", settingsSource], ["injection", injectionSource], ["recipes", recipesSource]]) {
  const rangeInputs = (source.match(/type="range"/g) || []).length;
  const filledInputs = (source.match(/rangeFillStyle\(/g) || []).length;
  assert.ok(rangeInputs > 0, `${name}: range inputs are rendered`);
  assert.equal(filledInputs, rangeInputs, `${name}: every range input paints its track from the live value`);
}
assert.match(settingsSource, /const intervalSlider = Math\.min\(SLIDER_MAX, Math\.max\(MIN_INTERVAL, intervalPreview\)\);/, "settings clamps the displayed slider value once");
assert.match(settingsSource, /value=\{intervalSlider\} style=\{rangeFillStyle\(intervalSlider, MIN_INTERVAL, SLIDER_MAX\)\}/, "settings interval fill follows the thumb value and bounds");
assert.match(recipesSource, /id="ob-rec-budget-resident" className="ob-range ob-range--mint"/, "resident budget slider uses the shared custom range style");
assert.match(recipesSource, /id="ob-rec-budget-context" className="ob-range ob-range--cyan"/, "context budget slider uses the shared custom range style");
assert.match(recipesSource, /style=\{rangeFillStyle\(residentValue, residentLimit\.min, residentLimit\.max\)\}/, "recipe resident fill follows its clamped value");
assert.match(recipesSource, /style=\{rangeFillStyle\(contextualValue, contextualLimit\.min, contextualLimit\.max\)\}/, "recipe contextual fill follows its clamped value");
assert.ok(!/var\(--fill,40%\)/.test(css), "range CSS no longer defaults to a fake 40% fill");
assert.match(css, /var\(--fill,0%\)/, "range CSS defaults to empty when no fill is supplied");
assert.match(css, /\.ob-range::-webkit-slider-thumb/, "custom range thumb styling remains present");
assert.match(css, /\.ob-injection \.ob-range:disabled\{opacity:\.5;cursor:not-allowed\}/, "locked injection sliders retain their disabled styling");

// 5f) v11.6 prompt-refresh contract: the settings surface exposes the refresh
// controls and the client only invokes explicit, host-validated RPCs. The
// model route comes from DSH's authorized list; stale overrides must not be
// counted as active, and a reset arms an explicit confirmation.
for (const route of ["promptRefreshStart", "promptRefreshCancel", "resetPromptOverrides"]) {
  assert.match(appSource, new RegExp(`callRef\\.current\\("${route}"`), `App wires the ${route} RPC as an explicit user action`);
  assert.match(hostIndexSource, new RegExp(`\\["${route}", "${route}"\\]`), `${route} is exposed through the host RPC service`);
}
assert.match(settingsSource, /data\.promptRefresh/, "settings renders the polled prompt-refresh state");
assert.match(settingsSource, /promptModel\.customAllowed/, "the model picker only exposes authorized custom routes");
assert.match(settingsSource, /promptRefresh\.model\.customAllowed|promptModel\.customAllowed/, "the UI explains when custom Subagent model selection is unavailable");
assert.match(settingsSource, /promptModel\.canStart/, "the start button honours the host canStart gate");
assert.match(settingsSource, /promptCounts\.eligible === 0 \|\| promptLimitExceeded/, "the start button is disabled when there is nothing eligible or the batch limit is exceeded");
assert.match(settingsSource, /const promptCounts = promptRefresh\.counts/, "settings derives counts from the host snapshot");
assert.match(settingsSource, /promptCounts\.refreshed/, "the refreshed count is shown separately from stale work");
assert.match(css, /\.ob-promptrefresh__actions/, "prompt-refresh actions have dedicated styles");

// 6) Literal class audit: every ob-* class emitted by JSX/JS should exist in CSS.
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(jsx?|mjs)$/.test(name)) out.push(full);
  }
  return out;
}
const sources = walk(path.join(root, "src", "client")).filter((file) => {
  const base = path.basename(file);
  // stylesheets contain CSS tokens/keyframe names (--ob-*, @keyframes ob-*),
  // and icons only contain SVG gradient/filter ids — neither is a JSX class.
  return !base.startsWith("styles") && base !== "icons.jsx";
});
const used = new Map(); // class -> first file
const dynamicPrefixes = new Set();
const nonClassIds = new Set([
  "ob-ring-grad", "ob-edge-mint", "ob-edge-cyan", "ob-edge-amber", // SVG paint ids
  "ob-budget-resident", "ob-budget-contextual", "ob-std-search", // input ids / label targets
  "ob-cmd-listbox", "ob-activity-panel", // ARIA relationship ids
  "ob-tab-templates", "ob-panel-templates", "ob-tab-revise", "ob-panel-revise", // authoring tabs
  "ob-draft-id", "ob-draft-id-help", "ob-draft-title", "ob-draft-summary", "ob-draft-category",
  "ob-category-options", "ob-draft-owner", "ob-draft-version", "ob-draft-tags", "ob-draft-rule", "ob-draft-prompt",
  "ob-draft-workspaces", "ob-draft-body", "ob-activation-label", "ob-priority-label",
  "ob-pr-title", "ob-pr-desc", // authoring form ids / label targets
  "ob-bridge-arrow", "ob-bridge-config-title", "ob-bridge-preview-title", // bridge SVG marker id / heading ids
  "ob-review-queue-title", "ob-review-gates-title", "ob-review-manifest-title",
  "ob-review-changes-title", "ob-review-confirm-title", "ob-review-confirm-desc", // review heading / aria ids
  "ob-doc-hero-title", "ob-doc-report-title", "ob-doc-modal-title", "ob-doc-modal-desc",
  "ob-doc-snapshot-label", "ob-doc-tab-doctor", "ob-doc-tab-time", "ob-doc-timeline-title",
  "ob-doc-compare-title", "ob-doc-group-config", "ob-doc-group-added", "ob-doc-group-removed",
  "ob-doc-group-updated", "ob-doc-panel-doctor", "ob-doc-panel-time", // doctor heading / tab / aria ids
  "ob-del-hero-title", "ob-del-guide-title", "ob-del-checks-title", "ob-del-facts-title",
  "ob-del-boundaries-title", "ob-del-raw-title", // delivery heading ids
  "ob-rec-editor", "ob-rec-editor-title", "ob-rec-editor-desc", "ob-rec-name", "ob-rec-desc",
  "ob-rec-tone-label", "ob-rec-budget-resident", "ob-rec-budget-context", "ob-rec-preview-cwd",
  "ob-rec-delete", "ob-rec-delete-title", "ob-rec-delete-desc", "ob-rec-hero-title",
  "ob-rec-now-title", "ob-rec-presets-title", "ob-rec-mine-title", // recipes modal / form / heading ids
  "ob-ovhero-title", // v11.2 overview hero heading id
  "ob-repobrowser-title", "ob-repobrowser-desc", // v11.4 repository browser dialog heading / description ids
  "ob-repobrowser-ask-title", "ob-repobrowser-ask-desc", "ob-repobrowser-ask-warn", "ob-repobrowser-askbounds", "ob-repobrowser-askwarn", // v11.5 pre-generation confirmation heading / description ids
  "ob-nav-group-daily", "ob-nav-advanced" // v11 sidebar nav group ids
]);
for (const file of sources) {
  const text = readFileSync(file, "utf8");
  for (const match of text.matchAll(/(?<![-\w])ob-[a-zA-Z][a-zA-Z0-9_-]*/g)) {
    const raw = match[0];
    if (nonClassIds.has(raw)) continue;
    if (raw.endsWith("-")) continue; // dynamic prefix, e.g. ob-theme-${theme}
    if (!used.has(raw)) used.set(raw, path.relative(root, file));
  }
  for (const match of text.matchAll(/`(ob-[a-zA-Z0-9_-]*-)\$\{/g)) dynamicPrefixes.add(match[1]);
}
const missing = [];
for (const [cls, file] of used) {
  const escaped = cls.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (!new RegExp(`\\.${escaped}(?![a-zA-Z0-9_-])`).test(css)) missing.push(`${cls} (${file})`);
}
const allowMissing = new Set(
  (process.env.OB_CLASS_ALLOWLIST || "").split(",").map((s) => s.trim()).filter(Boolean)
);
const realMissing = missing.filter((entry) => !allowMissing.has(entry.split(" ")[0]));

console.log(`client-smoke: bundle rev ${bannerRev}, ${used.size} literal ob-* classes, ${dynamicPrefixes.size} dynamic prefixes`);
if (realMissing.length) {
  console.error(`Missing CSS rules for ${realMissing.length} classes:\n  - ${realMissing.join("\n  - ")}`);
  process.exitCode = 1;
} else {
  console.log("client-smoke: PASS — loader, apply(), slot registration, style injection, SSR, CSS structure and class coverage");
}
