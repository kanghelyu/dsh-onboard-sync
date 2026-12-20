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
  if (spec === "react" || spec === "react/jsx-runtime") return require(spec);
  throw new Error(`unexpected external require: ${spec}`);
});
assert.deepEqual(Array.from(module.inject), ["slots", "connection"]);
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
  connection: { __stub: "connection" }
};
module.apply(ctx);
assert.equal(slotInjection, "conversation.view", "registers inside conversation.view");
assert.equal(slotRegistration.options.id, "onboard-sync");
assert.equal(slotRegistration.options.order, 24);
assert.equal(slotRegistration.options.label(), "同频 Onboard");
const injectedProps = slotRegistration.options.inject("sess_123");
assert.equal(injectedProps.connection, ctx.connection);
assert.equal(injectedProps.sessionId, "sess_123");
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
assert.ok(!/inert=\{[^}\n]*\?\s*""/.test(appSource), "inert flags are boolean/undefined, not empty strings");
assert.match(appSource, /inert=\{backgroundInert \|\| undefined\}/, "topbar/main inert is driven by modal state");
assert.match(appSource, /const hasData = Boolean\(data\);/, "shell readiness is tracked explicitly");
assert.match(appSource, /\}, \[hasData\]\);/, "compact-nav ResizeObserver attaches once the shell exists");
assert.match(appSource, /width <= 900/, "JS compact threshold matches the 900px container query");
assert.match(appSource, /modalStack\[modalStack\.length - 1\] !== entry/, "only the topmost modal handles keys");
assert.match(appSource, /function isUsableFocusTarget/, "focus restore checks connected, visible and non-inert targets");
assert.match(appSource, /!node\.closest\("\[inert\]"\)/, "focus restore skips openers hidden behind another modal");
assert.match(appSource, /lastOpener = previous/, "logical opener survives modal-to-modal hand-offs");
assert.match(appSource, /restoreFallbackFocus\(\)/, "closing the last modal falls back to a visible trigger");
assert.match(appSource, /role="option"\s*\n\s*tabIndex=\{-1\}/, "combobox options use activedescendant, not the Tab order");
assert.match(appSource, /node\.tabIndex >= 0/, "modal focus trap tracks only genuinely tabbable elements");
assert.match(appSource, /!nodes\.includes\(current\)/, "modal focus trap redirects focus that lands on a non-tab-stop");
assert.match(appSource, /ob-cmd__list[^\n]*tabIndex=\{-1\}/, "palette scroll list is not a native Tab stop");
assert.match(css, /\.ob-pulse\{[^}]*flex:none/, "sidebar sync pulse keeps its intrinsic height inside the scroll area");
assert.match(css, /@container ob \(max-width:1060px\)/, "four-up stat cards collapse before their footers get clipped");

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
  "ob-cmd-listbox", "ob-activity-panel" // ARIA relationship ids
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
