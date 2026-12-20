/* onboard-sync client-rev:7f2a0e71c7fe */
window.__ModuleLoader__.load({ id: "dsh-onboard-sync", factory: (require) => {
var module = { exports: {} }; var exports = module.exports;
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/entry.jsx
var entry_exports = {};
__export(entry_exports, {
  OnboardSyncView: () => OnboardSyncView,
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(entry_exports);
var import_react14 = __toESM(require("react"), 1);

// src/client/app.jsx
var import_react13 = __toESM(require("react"), 1);

// src/client/icons.jsx
var import_react = __toESM(require("react"), 1);
var import_jsx_runtime = require("react/jsx-runtime");
var STROKE_PATHS = {
  overview: ["M4 4h6v6H4z", "M14 4h6v6h-6z", "M4 14h6v6H4z", "M14 14h6v6h-6z"],
  library: ["M5 4.5h10a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z", "M5 17a3 3 0 0 1 3-3h10", "M9 8h5"],
  injection: ["M4 7h7", "M15 7h5", "M4 17h3", "M11 17h9", "M13 4v6", "M9 14v6", "M15 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0", "M7 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0"],
  flow: ["M6 3v6", "M6 15v6", "M18 9v3a3 3 0 0 1-3 3H9a3 3 0 0 0-3 3", "M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6", "M18 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6", "M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6"],
  bridge: ["M3.5 7.5h5v4h-5z", "M15.5 12.5h5v4h-5z", "M8.5 9.5h3.5a3 3 0 0 1 3 3", "m13 10.5 2 2 2-2", "M5.5 13.5v2a3 3 0 0 0 3 3h3.5", "m10 16.5 2 2-2 2"],
  download: ["M12 3v12", "m7.5 10.5 4.5 4.5 4.5-4.5", "M4 20h16"],
  code: ["m8 7-5 5 5 5", "m16 7 5 5-5 5", "m14 4-4 16"],
  activity: ["M3 12h4l2.5-7 5 14 2.5-7h4"],
  settings: ["M4 6h10", "M18 6h2", "M4 12h2", "M10 12h10", "M4 18h8", "M16 18h4", "M14 4v4", "M6 10v4", "M12 16v4"],
  github: [],
  external: ["M14 4h6v6", "M20 4 10 14", "M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"],
  refresh: ["M20 11a8 8 0 0 0-14.9-3", "M4 5v4h4", "M4 13a8 8 0 0 0 14.9 3", "M20 19v-4h-4"],
  search: ["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z", "m21 21-4.3-4.3"],
  close: ["m6 6 12 12", "m18 6-12 12"],
  check: ["m4.5 12.5 5 5 10-11"],
  alert: ["M12 3 2.5 20h19z", "M12 9v5", "M12 17.5h.01"],
  info: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 11v6", "M12 7.5h.01"],
  sparkle: ["M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z", "M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"],
  copy: ["M9 9h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z", "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"],
  chevronRight: ["m9 5 7 7-7 7"],
  chevronDown: ["m5 9 7 7 7-7"],
  arrowRight: ["M4 12h16", "m14 6 6 6-6 6"],
  arrowUpRight: ["M7 17 17 7", "M8 7h9v9"],
  pause: ["M8 5v14", "M16 5v14"],
  play: ["M7 4.5v15l12-7.5z"],
  clock: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 7v5l3.5 2"],
  repo: ["M5 4.5h10a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z", "M5 17a3 3 0 0 1 3-3h10"],
  shield: ["M12 3 4.5 6v5.5c0 4.3 3 7.7 7.5 9.5 4.5-1.8 7.5-5.2 7.5-9.5V6z", "m9 12 2.2 2.2L15.2 10"],
  lock: ["M6 11h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z", "M8 11V8a4 4 0 0 1 8 0v3"],
  bolt: ["M13 2 4 14h7l-1 8 9-12h-7z"],
  terminal: ["m4 7 5 5-5 5", "M12 17h8"],
  file: ["M6 3h8l4 4v14H6z", "M14 3v4h4", "M9 12h6", "M9 16h6"],
  list: ["M8 6h12", "M8 12h12", "M8 18h12", "M4 6h.01", "M4 12h.01", "M4 18h.01"],
  eye: ["M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z", "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"],
  reset: ["M4 5v5h5", "M4.6 10A8 8 0 1 1 5 15.2"],
  trash: ["M4 7h16", "M9 7V4h6v3", "M6 7l1 14h10l1-14", "M10 11v6", "M14 11v6"],
  command: ["M9 6V5a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v14a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z"],
  orbit: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 3c4 0 6 4 6 9s-2 9-6 9", "M3.5 9h17", "M3.5 15h17"],
  link: ["M10 13a5 5 0 0 0 7.1.1l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1", "M14 11a5 5 0 0 0-7.1-.1l-2 2A5 5 0 0 0 12 20l1.1-1.1"],
  tag: ["M20 13 13 20l-9-9V4h7z", "M8.5 8.5h.01"],
  user: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M4.5 21a7.5 7.5 0 0 1 15 0"],
  hash: ["M5 9h14", "M5 15h14", "M10 4 8 20", "M16 4l-2 16"],
  target: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"],
  layers: ["m12 3 9 5-9 5-9-5z", "m3 12 9 5 9-5", "m3 16 9 5 9-5"],
  globe: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M3 12h18", "M12 3c2.5 2.5 4 5.6 4 9s-1.5 6.5-4 9c-2.5-2.5-4-5.6-4-9s1.5-6.5 4-9z"],
  wrist: ["M8 4h8l1 4H7z", "M7 20h10l-1-4H8z", "M8 8h8v8H8z"],
  plus: ["M12 5v14", "M5 12h14"],
  minus: ["M5 12h14"],
  menu: ["M4 7h16", "M4 12h16", "M4 17h16"],
  pen: ["M4 20l4.2-1 10.6-10.6a2.1 2.1 0 0 0-3-3L5.2 16z", "m13.6 6.4 4 4", "M4 20h5"],
  gitPull: ["M6 3v12", "M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M6 6a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M18 9v6", "M18 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6z", "M6 15a9 9 0 0 0 9 3", "M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"],
  send: ["M21 3 3 10.5l7 3 3 7z", "m10 13.5 4.5-5"],
  history: ["M4 5v5h5", "M4.6 10A8 8 0 1 1 5 15.2", "M12 8v4l2.5 1.8"],
  save: ["M5 3h11l3 3v15H5z", "M8 3v6h8V3", "M8 21v-7h8v7"]
};
function Icon({ name, size = 18, strokeWidth = 1.8, className = "", style }) {
  if (name === "github") {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "currentColor", className: `ob-icon ${className}`, style, "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 .8C5.7.8.6 5.9.6 12.2c0 5 3.3 9.3 7.8 10.8.6.1.8-.2.8-.5v-2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.5-.3-5.2-1.3-5.2-5.7 0-1.3.4-2.3 1.2-3.2-.1-.3-.5-1.5.1-3 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.5.2 2.7.1 3 .8.9 1.2 1.9 1.2 3.2 0 4.4-2.7 5.4-5.2 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.5a11.4 11.4 0 0 0 7.8-10.8C23.4 5.9 18.3.8 12 .8z" }) });
  }
  const paths = STROKE_PATHS[name] || STROKE_PATHS.info;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth, strokeLinecap: "round", strokeLinejoin: "round", className: `ob-icon ${className}`, style, "aria-hidden": "true", children: paths.map((d, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d }, index)) });
}
function BrandMark({ size = 34 }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: size, height: size, viewBox: "0 0 40 40", fill: "none", "aria-hidden": "true", className: "ob-brandmark", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: "ob-brand-a", x1: "4", y1: "4", x2: "36", y2: "36", gradientUnits: "userSpaceOnUse", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { stopColor: "#c9ff7a" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: "#59d8ff" })
    ] }) }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "1", y: "1", width: "38", height: "38", rx: "12", fill: "#0d1512", stroke: "rgba(255,255,255,.14)" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", { cx: "20", cy: "20", rx: "14", ry: "7", transform: "rotate(-28 20 20)", stroke: "url(#ob-brand-a)", strokeWidth: "1.7" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", { cx: "20", cy: "20", rx: "14", ry: "7", transform: "rotate(32 20 20)", stroke: "url(#ob-brand-a)", strokeWidth: "1.7", opacity: ".55" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "20", cy: "20", r: "4.4", fill: "url(#ob-brand-a)" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "20", cy: "20", r: "7.6", stroke: "rgba(201,255,122,.28)", strokeWidth: "1" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "31.4", cy: "12.4", r: "2", fill: "#c9ff7a" })
  ] });
}
function OrbitArt({ total, resident, matching, manual, syncing, paused }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: `ob-orbit${syncing ? " is-syncing" : ""}${paused ? " is-paused" : ""}`, "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "ob-orbit__halo" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "ob-orbit__ring ob-orbit__ring--a", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "ob-orbit__sat ob-orbit__sat--mint" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "ob-orbit__sat ob-orbit__sat--cyan" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "ob-orbit__ring ob-orbit__ring--b", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "ob-orbit__sat ob-orbit__sat--amber" }) }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "ob-orbit__ring ob-orbit__ring--c", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "ob-orbit__sat ob-orbit__sat--violet" }) }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "ob-orbit__core", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "ob-orbit__core-kicker", children: "IN SYNC" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: String(total).padStart(2, "0") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "ob-orbit__core-label", children: "\u6761\u56E2\u961F\u6807\u51C6" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "ob-orbit__core-pulse" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "ob-orbit__float ob-orbit__float--a", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "ob-dot ob-dot--mint" }),
      "\u5E38\u9A7B\u6CE8\u5165 ",
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: resident })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "ob-orbit__float ob-orbit__float--b", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "ob-dot ob-dot--cyan" }),
      "\u573A\u666F\u547D\u4E2D ",
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: matching })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "ob-orbit__float ob-orbit__float--c", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "ob-dot ob-dot--amber" }),
      "\u6309\u9700\u68C0\u7D22 ",
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: manual })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "ob-orbit__grid" })
  ] });
}

// src/client/ui.jsx
var import_react2 = __toESM(require("react"), 1);
var import_jsx_runtime2 = require("react/jsx-runtime");
function cx(...values) {
  return values.filter(Boolean).join(" ");
}
var LANES = {
  always: { key: "always", label: "\u5E38\u9A7B", long: "\u5E38\u9A7B\u6CE8\u5165", hint: "\u6BCF\u6B21\u4F1A\u8BDD\u81EA\u52A8\u751F\u6548", icon: "bolt", tone: "mint", english: "ALWAYS" },
  matching: { key: "matching", label: "\u573A\u666F", long: "\u573A\u666F\u8FFD\u52A0", hint: "\u547D\u4E2D\u5DE5\u4F5C\u533A\u540E\u8FFD\u52A0", icon: "target", tone: "cyan", english: "MATCHING" },
  manual: { key: "manual", label: "\u6309\u9700", long: "\u6309\u9700\u68C0\u7D22", hint: "\u901A\u8FC7\u5DE5\u5177\u6309\u9700\u5C55\u5F00", icon: "search", tone: "amber", english: "ON DEMAND" }
};
var PRIORITIES = {
  core: { label: "\u6838\u5FC3", tone: "rose" },
  recommended: { label: "\u63A8\u8350", tone: "cyan" },
  optional: { label: "\u53EF\u9009", tone: "neutral" }
};
var ACTIVITY_KINDS = {
  success: { label: "\u540C\u6B65\u6210\u529F", icon: "check", tone: "mint" },
  error: { label: "\u540C\u6B65\u5F02\u5E38", icon: "alert", tone: "rose" },
  info: { label: "\u72B6\u6001\u53D8\u5316", icon: "info", tone: "cyan" },
  seed: { label: "\u79CD\u5B50\u8F7D\u5165", icon: "sparkle", tone: "violet" },
  setting: { label: "\u8BBE\u7F6E\u53D8\u66F4", icon: "settings", tone: "amber" },
  override: { label: "\u672C\u5730\u8986\u76D6", icon: "reset", tone: "violet" }
};
function laneOf(standard) {
  return LANES[standard.effectiveActivation] || LANES.always;
}
function syncInfo(data) {
  const status = data?.status || {};
  const settings2 = data?.settings || {};
  if (status.syncing) return { tone: "cyan", label: "\u6B63\u5728\u540C\u6B65", short: "\u540C\u6B65\u4E2D", icon: "refresh", pulsing: true };
  if (settings2.paused || status.paused) return { tone: "amber", label: "\u81EA\u52A8\u5237\u65B0\u5DF2\u6682\u505C", short: "\u5DF2\u6682\u505C", icon: "pause" };
  if (status.state === "error") return { tone: "rose", label: "\u540C\u6B65\u5F02\u5E38", short: "\u5F02\u5E38", icon: "alert" };
  if (status.source === "seed") return { tone: "violet", label: "\u79BB\u7EBF\u79CD\u5B50\u6A21\u5F0F", short: "\u79CD\u5B50", icon: "layers" };
  if (status.state === "ok") return { tone: "mint", label: "\u5DF2\u540C\u6B65", short: "\u5DF2\u540C\u6B65", icon: "check" };
  if (status.state === "idle") return { tone: "cyan", label: "\u7B49\u5F85\u9996\u6B21\u540C\u6B65", short: "\u7B49\u5F85\u540C\u6B65", icon: "clock" };
  return { tone: "neutral", label: "\u672A\u77E5\u72B6\u6001", short: "\u672A\u77E5", icon: "info" };
}
function errorHint(error) {
  if (!error) return "";
  if (error.hint) return error.hint;
  const code = String(error.code || "");
  if (/AUTH|TOKEN|401|403|PRIVATE/i.test(code)) return "\u8BF7\u786E\u8BA4\u672C\u673A\u5DF2\u767B\u5F55 gh CLI\uFF0C\u6216\u8BBE\u7F6E ONBOARD_SYNC_GITHUB_TOKEN\u3002";
  if (/RATE/i.test(code)) return "GitHub \u9650\u6D41\u4E2D\uFF0C\u7A0D\u540E\u4F1A\u81EA\u52A8\u91CD\u8BD5\u3002";
  if (/NETWORK|TIMEOUT|FETCH/i.test(code)) return "\u68C0\u67E5\u7F51\u7EDC\u6216\u4EE3\u7406\u540E\u91CD\u8BD5\uFF0C\u73B0\u6709\u7F13\u5B58\u4ECD\u53EF\u7EE7\u7EED\u4F7F\u7528\u3002";
  return "\u65E7\u7F13\u5B58\u4ECD\u7136\u53EF\u7528\uFF1B\u8BF7\u68C0\u67E5\u4ED3\u5E93\u5730\u5740\u3001\u5206\u652F\u4E0E\u7F51\u7EDC\u540E\u91CD\u8BD5\u3002";
}
function formatClockTime(iso, withSeconds = false) {
  if (!iso) return "\u2014";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "\u2014";
  return date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false, ...withSeconds ? { second: "2-digit" } : {} });
}
function formatDateTime(iso) {
  if (!iso) return "\u2014";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "\u2014";
  return date.toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
}
function formatFullDate(iso) {
  if (!iso) return "\u2014";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "\u2014";
  return date.toLocaleString("zh-CN", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
}
function dayKey(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "unknown";
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}
function dayLabel(iso, now = Date.now()) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "\u66F4\u65E9";
  const today = new Date(now);
  const startOf = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOf(today) - startOf(date)) / 864e5);
  if (diffDays === 0) return "\u4ECA\u5929";
  if (diffDays === 1) return "\u6628\u5929";
  if (diffDays > 1 && diffDays < 7) return `${diffDays} \u5929\u524D`;
  return date.toLocaleDateString("zh-CN", { month: "long", day: "numeric" });
}
function formatRelative(iso, now = Date.now()) {
  if (!iso) return "\u5C1A\u672A\u540C\u6B65";
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return "\u2014";
  const diff = Math.max(0, now - time);
  if (diff < 8e3) return "\u521A\u521A";
  if (diff < 6e4) return `${Math.floor(diff / 1e3)} \u79D2\u524D`;
  if (diff < 36e5) return `${Math.floor(diff / 6e4)} \u5206\u949F\u524D`;
  if (diff < 864e5) return `${Math.floor(diff / 36e5)} \u5C0F\u65F6\u524D`;
  return `${Math.floor(diff / 864e5)} \u5929\u524D`;
}
function formatCountdown(ms) {
  if (ms == null || !Number.isFinite(ms)) return "--:--";
  const total = Math.max(0, Math.ceil(ms / 1e3));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total % 3600 / 60);
  const seconds = total % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
}
function formatSeconds(seconds) {
  const n = Number(seconds) || 0;
  if (n < 60) return `${n} \u79D2`;
  if (n % 3600 === 0) return `${n / 3600} \u5C0F\u65F6`;
  if (n < 3600) return n % 60 === 0 ? `${n / 60} \u5206\u949F` : `${Math.floor(n / 60)} \u5206 ${n % 60} \u79D2`;
  return n % 3600 === 60 ? `${Math.floor(n / 3600)} \u5C0F\u65F6 1 \u5206\u949F` : `${Math.floor(n / 3600)} \u5C0F\u65F6 ${Math.floor(n % 3600 / 60)} \u5206\u949F`;
}
function formatChars(value) {
  const n = Number(value) || 0;
  return n.toLocaleString("en-US");
}
function shortSha(value, length = 7) {
  if (!value) return "\u2014";
  return String(value).slice(0, length);
}
function pct(value, total) {
  if (!total || total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round(value / total * 100)));
}
function refLabel(repository) {
  const ref = repository?.ref || "auto";
  if (ref !== "auto") return ref;
  return repository?.resolvedRef ? `auto \u2192 ${repository.resolvedRef}` : "auto \xB7 \u9ED8\u8BA4\u5206\u652F";
}
async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
    }
  }
  return fallbackCopy(text);
}
function fallbackCopy(text) {
  let area = null;
  try {
    area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    area.style.pointerEvents = "none";
    document.body.append(area);
    area.select();
    const accepted = typeof document.execCommand === "function" && document.execCommand("copy");
    return Boolean(accepted);
  } catch {
    return false;
  } finally {
    area?.remove();
  }
}
function CopyButton({ text, label = "\u590D\u5236", onToast, className = "", iconOnly = false, stopPropagation = false }) {
  const [copied, setCopied] = (0, import_react2.useState)(false);
  const timer = (0, import_react2.useRef)(null);
  (0, import_react2.useEffect)(() => () => clearTimeout(timer.current), []);
  async function handleClick(event) {
    if (stopPropagation) event.stopPropagation();
    const accepted = await copyText(text || "");
    if (!accepted) {
      if (onToast) onToast({
        kind: "error",
        title: "\u590D\u5236\u5931\u8D25",
        message: "\u6D4F\u89C8\u5668\u6CA1\u6709\u6388\u4E88\u526A\u8D34\u677F\u6743\u9650\uFF0C\u8BF7\u624B\u52A8\u9009\u62E9\u6587\u672C\u590D\u5236\u3002"
      });
      return;
    }
    setCopied(true);
    if (onToast) onToast({ kind: "success", title: label === "\u590D\u5236" ? "\u5DF2\u590D\u5236\u5230\u526A\u8D34\u677F" : label });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  }
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: cx("ob-copy", iconOnly && "is-icon", copied && "is-copied", className), onClick: handleClick, title: label, "aria-label": label, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Icon, { name: copied ? "check" : "copy", size: 14 }),
    !iconOnly && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: copied ? "\u5DF2\u590D\u5236" : label })
  ] });
}
function Toggle({ checked, onChange, disabled = false, label, size = "md", busy = false, tone = "mint" }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "button",
    {
      type: "button",
      role: "switch",
      "aria-checked": checked,
      "aria-label": label,
      disabled: disabled || busy,
      className: cx("ob-toggle", `ob-toggle--${size}`, `ob-toggle--${tone}`, checked && "is-on", busy && "is-busy"),
      onClick: (event) => {
        event.stopPropagation();
        onChange(!checked);
      },
      children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ob-toggle__thumb" })
    }
  );
}
function ActivationBadge({ activation, effective, compact = false }) {
  const lane = LANES[effective || activation] || LANES.always;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: cx("ob-badge", `ob-badge--${lane.tone}`, "ob-badge--lane", compact && "is-compact"), children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Icon, { name: lane.icon, size: 12 }),
    compact ? lane.label : lane.long
  ] });
}
function PriorityBadge({ priority, compact = false }) {
  const meta = PRIORITIES[priority] || PRIORITIES.optional;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: cx("ob-badge", `ob-badge--${meta.tone}`, "ob-badge--priority", compact && "is-compact"), children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: cx("ob-dot", `ob-dot--${meta.tone}`) }),
    meta.label
  ] });
}
function Tag({ children, tone = "neutral" }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: cx("ob-tag", `ob-tag--${tone}`), children });
}
function Kbd({ children }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("kbd", { className: "ob-kbd", children });
}
function Skeleton({ className = "" }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: cx("ob-skeleton", className), "aria-hidden": "true" });
}
function EmptyState({ icon = "search", title, description, action, tone = "neutral" }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: cx("ob-empty", `ob-empty--${tone}`), children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ob-empty__icon", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Icon, { name: icon, size: 22 }) }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: title }),
    description && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { children: description }),
    action
  ] });
}
function PromptMeter({ label, value, max, tone = "mint", caption, badge }) {
  const percent = pct(value, max);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ob-meter", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ob-meter__head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ob-meter__label", children: [
        label,
        badge
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ob-meter__value", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: formatChars(value) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
          " / ",
          formatChars(max),
          " \u5B57"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: cx("ob-meter__track", `ob-meter__track--${tone}`, percent >= 100 && "is-full"), role: "progressbar", "aria-valuemin": 0, "aria-valuemax": max, "aria-valuenow": Math.min(value, max), "aria-label": label, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ob-meter__fill", style: { width: `${percent}%` } }) }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ob-meter__foot", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: caption || (percent >= 100 ? "\u9884\u7B97\u5DF2\u7528\u6EE1\uFF0C\u8D85\u51FA\u90E8\u5206\u81EA\u52A8\u7701\u7565" : `\u5DF2\u4F7F\u7528 ${percent}%`) }),
      percent >= 100 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ob-meter__full", children: "FULL" })
    ] })
  ] });
}
function CountdownRing({ remainingMs, totalMs, paused, syncing, hasSchedule, size = 148, stroke = 8, children }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  let progress = 0;
  if (hasSchedule && !paused && !syncing && totalMs > 0) {
    progress = Math.max(0, Math.min(1, 1 - remainingMs / totalMs));
  }
  const offset = circumference * (1 - progress);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ob-ring", style: { width: size, height: size }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { width: size, height: size, viewBox: `0 0 ${size} ${size}`, "aria-hidden": "true", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("linearGradient", { id: "ob-ring-grad", x1: "0", y1: "0", x2: "1", y2: "1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("stop", { offset: "0%", stopColor: "var(--ob-mint)" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("stop", { offset: "100%", stopColor: "var(--ob-cyan)" })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: size / 2, cy: size / 2, r: radius, fill: "none", stroke: "var(--ob-line)", strokeWidth: stroke }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "circle",
        {
          cx: size / 2,
          cy: size / 2,
          r: radius,
          fill: "none",
          stroke: "url(#ob-ring-grad)",
          strokeWidth: stroke,
          strokeLinecap: "round",
          strokeDasharray: circumference,
          strokeDashoffset: offset,
          transform: `rotate(-90 ${size / 2} ${size / 2})`,
          className: "ob-ring__progress"
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ob-ring__center", children })
  ] });
}
function escapeHtml(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function inlineMarkdown(raw) {
  const code = [];
  let text = String(raw).replace(/`([^`]+)`/g, (_, chunk) => {
    code.push(`<code>${escapeHtml(chunk)}</code>`);
    return `\0${code.length - 1}\0`;
  });
  text = escapeHtml(text);
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer noopener">$1</a>');
  text = text.replace(/\u0000(\d+)\u0000/g, (_, index) => code[Number(index)] || "");
  return text;
}
function markdownToHtml(markdown) {
  let source = String(markdown || "").replace(/\r\n?/g, "\n");
  source = source.replace(/^---\n[\s\S]*?\n---\n/, "");
  source = source.replace(/^\s*#\s+[^\n]+\n+/, "");
  const lines = source.split("\n");
  const html = [];
  let i = 0;
  const isBlockStart = (line) => /^(#{1,4}\s|```|>\s?|\s*[-*]\s+|\s*\d+\.\s+|---+\s*$)/.test(line);
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }
    if (/^```/.test(line)) {
      const lang = line.slice(3).trim();
      const buf2 = [];
      i += 1;
      while (i < lines.length && !/^```/.test(lines[i])) {
        buf2.push(lines[i]);
        i += 1;
      }
      i += 1;
      html.push(`<pre class="ob-md__pre"${lang ? ` data-lang="${escapeHtml(lang)}"` : ""}><code>${escapeHtml(buf2.join("\n"))}</code></pre>`);
      continue;
    }
    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      html.push(`<h${level} class="ob-md__h ob-md__h--${level}">${inlineMarkdown(heading[2])}</h${level}>`);
      i += 1;
      continue;
    }
    if (/^---+\s*$/.test(line)) {
      html.push('<hr class="ob-md__hr" />');
      i += 1;
      continue;
    }
    if (/^>\s?/.test(line)) {
      const buf2 = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        buf2.push(lines[i].replace(/^>\s?/, ""));
        i += 1;
      }
      html.push(`<blockquote class="ob-md__quote">${buf2.map((l) => inlineMarkdown(l)).join("<br />")}</blockquote>`);
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const buf2 = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        buf2.push(lines[i].replace(/^\s*[-*]\s+/, ""));
        i += 1;
      }
      html.push(`<ul class="ob-md__list">${buf2.map((item) => `<li>${inlineMarkdown(item)}</li>`).join("")}</ul>`);
      continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      const buf2 = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        buf2.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
        i += 1;
      }
      html.push(`<ol class="ob-md__list ob-md__list--ordered">${buf2.map((item) => `<li>${inlineMarkdown(item)}</li>`).join("")}</ol>`);
      continue;
    }
    const buf = [];
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) {
      buf.push(lines[i]);
      i += 1;
    }
    if (!buf.length) {
      buf.push(line);
      i += 1;
    }
    html.push(`<p class="ob-md__p">${inlineMarkdown(buf.join(" "))}</p>`);
  }
  return html.join("");
}
function Markdown({ source }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ob-md", dangerouslySetInnerHTML: { __html: markdownToHtml(source) } });
}
function LaneLegend({ counts, compact = false }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: cx("ob-lanelegend", compact && "is-compact"), children: Object.values(LANES).map((lane) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ob-lanelegend__item", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { className: cx("ob-dot", `ob-dot--${lane.tone}`) }),
    lane.label,
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: counts?.[lane.key] ?? 0 })
  ] }, lane.key)) });
}

// src/client/views/overview.jsx
var import_react3 = __toESM(require("react"), 1);
var import_jsx_runtime3 = require("react/jsx-runtime");
function basename(path) {
  const parts = String(path || "").split(/[\\/]/).filter(Boolean);
  return parts[parts.length - 1] || "\u5DE5\u4F5C\u533A";
}
function activityDetailText(event) {
  const detail = event?.detail;
  if (!detail) return "";
  if (typeof detail === "string") return detail;
  if (typeof detail !== "object") return "";
  if (Array.isArray(detail.added) || Array.isArray(detail.updated) || Array.isArray(detail.removed)) {
    const parts = [];
    if (detail.added?.length) parts.push(`\u65B0\u589E ${detail.added.length} \u6761`);
    if (detail.updated?.length) parts.push(`\u66F4\u65B0 ${detail.updated.length} \u6761`);
    if (detail.removed?.length) parts.push(`\u79FB\u9664 ${detail.removed.length} \u6761`);
    return parts.join(" \xB7 ") || (detail.baseline ? "\u5DF2\u5EFA\u7ACB\u521D\u59CB\u57FA\u7EBF\uFF0C\u540E\u7EED\u5C06\u53EA\u5C55\u793A\u589E\u91CF" : "\u8FDC\u7AEF\u5185\u5BB9\u4E0E\u672C\u5730\u4E00\u81F4");
  }
  if (typeof detail.hint === "string") return detail.hint;
  if (typeof detail.message === "string") return detail.message;
  if ("override" in detail) return detail.override ? "\u5DF2\u5199\u5165\u672C\u5730\u8986\u76D6" : "\u5DF2\u6062\u590D\u4ED3\u5E93\u9ED8\u8BA4";
  return "";
}
function OverviewView({ data, now, navigate, openStandard, refresh, refreshing, setStandard, pushToast }) {
  const { settings: settings2, status, repository, injection, counts, standards: standards2, activity, manifest } = data;
  const info = syncInfo(data);
  const paused = Boolean(settings2.paused);
  const intervalMs = settings2.refreshIntervalSeconds * 1e3;
  const nextAt = status.nextSyncAt ? new Date(status.nextSyncAt).getTime() : null;
  const remaining = nextAt ? nextAt - now : null;
  const hasSchedule = Boolean(nextAt) && !paused && !status.syncing;
  const enabled = (0, import_react3.useMemo)(() => standards2.filter((s) => s.enabled).sort((a, b) => a.order - b.order), [standards2]);
  const quick = (0, import_react3.useMemo)(() => {
    const rank = { core: 0, recommended: 1, optional: 2 };
    return [...standards2].sort((a, b) => Number(b.enabled) - Number(a.enabled) || rank[a.priority] - rank[b.priority] || a.order - b.order).slice(0, 4);
  }, [standards2]);
  const recent = (0, import_react3.useMemo)(() => [...activity || []].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 4), [activity]);
  const residentChars = injection?.resident?.chars ?? 0;
  const residentMax = settings2.injection.maxChars;
  const primarySession = injection?.activeSessions?.[0] || null;
  const contextualChars = primarySession?.contextual?.chars ?? 0;
  const contextualMax = settings2.injection.contextualMaxChars;
  const showWarn = data.warnings?.length > 0;
  const showError = status.state === "error" && status.error;
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-page ob-overview", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "ob-hero", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "ob-hero__texture", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-hero__copy", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-eyebrow ob-eyebrow--light", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-eyebrow__dot" }),
          "TEAM STANDARDS ",
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-eyebrow__slash", children: "/" }),
          " IN SYNC"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("h1", { children: [
          "\u56E2\u961F\u5171\u8BC6\uFF0C",
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("br", {}),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-hero__grad", children: "\u65E0\u58F0\u62B5\u8FBE" }),
          "\u3002"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "ob-hero__lead", children: "\u628A GitHub \u4E0A\u7684\u5DE5\u7A0B\u89C4\u8303\uFF0C\u53D8\u6210 DSH \u91CC\u81EA\u7136\u751F\u6548\u7684\u4E0A\u4E0B\u6587\u3002\u5E38\u9A7B\u62A4\u680F\u4E0D\u591A\u4E0D\u5C11\uFF0C\u573A\u666F\u89C4\u5219\u547D\u4E2D\u5373\u6765\uFF0C\u5176\u4F59\u4EA4\u7ED9\u5DE5\u5177\u6309\u9700\u5C55\u5F00\u2014\u2014\u5F00\u53D1\u8005\u53EA\u9700\u4E13\u6CE8\u521B\u9020\u3002" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-hero__actions", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "ob-btn ob-btn--mint ob-btn--lg", onClick: () => navigate("injection"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "injection", size: 17 }),
            "\u8FDB\u5165\u6CE8\u5165\u5B9E\u9A8C\u5BA4",
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "arrowRight", size: 16 })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "ob-btn ob-btn--ghostlight ob-btn--lg", onClick: () => navigate("standards"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "library", size: 16 }),
            "\u6D4F\u89C8 ",
            counts.total,
            " \u6761\u89C4\u8303"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-hero__meta", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("a", { className: "ob-hero__repo", href: repository.url, target: "_blank", rel: "noreferrer noopener", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "github", size: 15 }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
              repository.owner,
              "/",
              repository.repo
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-hero__branch", children: refLabel(repository) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-hero__meta-sep" }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "ob-hero__rev", children: [
            "rev ",
            status.revision ? shortSha(status.revision, 10) : "seed \xB7 local"
          ] }),
          manifest?.version && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-hero__meta-sep" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
              "\u89C4\u8303\u96C6 v",
              manifest.version
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-hero__art", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          OrbitArt,
          {
            total: counts.total,
            resident: counts.always,
            matching: counts.matching,
            manual: counts.manual,
            syncing: status.syncing,
            paused
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-hero__art-foot", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: cx("ob-status-dot", `is-${info.tone}`) }),
          status.syncing ? "\u6B63\u5728\u4ECE GitHub \u62C9\u53D6\u6700\u65B0\u89C4\u8303\u2026" : paused ? "\u81EA\u52A8\u8F6E\u8BE2\u5DF2\u6682\u505C\uFF0C\u53EF\u968F\u65F6\u624B\u52A8\u540C\u6B65" : `\u4E0A\u6B21\u540C\u6B65 ${formatRelative(status.lastSuccessAt, now)} \xB7 \u4E0B\u6B21 ${hasSchedule ? formatCountdown(remaining) : "\u5F85\u5B9A"}`
        ] })
      ] })
    ] }),
    showError && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-alert ob-alert--rose", role: "alert", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-alert__icon", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "alert", size: 18 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-alert__body", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: "\u540C\u6B65\u9047\u5230\u95EE\u9898\uFF0C\u6B63\u5728\u4F7F\u7528\u6700\u8FD1\u4E00\u6B21\u53EF\u7528\u7F13\u5B58" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("p", { children: [
          status.error.message,
          " ",
          errorHint(status.error)
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "ob-btn ob-btn--sm ob-btn--outline", onClick: refresh, disabled: refreshing, children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "refresh", size: 14, className: refreshing ? "ob-spin" : "" }),
        "\u7ACB\u5373\u91CD\u8BD5"
      ] })
    ] }),
    showWarn && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-alert ob-alert--amber", role: "status", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-alert__icon", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "info", size: 18 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-alert__body", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("strong", { children: [
          "\u4ED3\u5E93\u4E2D\u6709 ",
          data.warnings.length,
          " \u6761\u5185\u5BB9\u88AB\u8DF3\u8FC7"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("p", { children: [
          data.warnings.slice(0, 2).join("\uFF1B"),
          data.warnings.length > 2 ? "\uFF1B\u2026" : ""
        ] })
      ] })
    ] }),
    injection.promptError && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-alert ob-alert--amber", role: "alert", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-alert__icon", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "alert", size: 18 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-alert__body", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: "\u52A8\u6001\u63D0\u793A\u8BCD section \u7ED1\u5B9A\u9047\u5230\u95EE\u9898" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { children: injection.promptError })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "ob-stats", "aria-label": "\u6838\u5FC3\u6307\u6807", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("article", { className: "ob-stat", "data-tone": "neutral", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-stat__head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "ob-stat__label", children: [
            "\u6807\u51C6\u603B\u6570 ",
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("em", { children: "TOTAL" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-stat__icon", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "library", size: 17 }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-stat__value", children: [
          String(counts.total).padStart(2, "0"),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("small", { children: "\u6761" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-stat__foot", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
            counts.enabled,
            " \u6761\u542F\u7528"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("i", {}),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
            counts.disabled,
            " \u6761\u505C\u7528"
          ] }),
          counts.overridden > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("i", {}),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "ob-stat__accent", children: [
              counts.overridden,
              " \u9879\u672C\u5730\u8986\u76D6"
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("article", { className: "ob-stat", "data-tone": "mint", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-stat__head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "ob-stat__label", children: [
            "\u5E38\u9A7B\u6CE8\u5165 ",
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("em", { children: "ALWAYS" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-stat__icon", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "bolt", size: 17 }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-stat__value", children: [
          String(counts.always).padStart(2, "0"),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("small", { children: "\u6761" }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "ob-stat__side", children: [
            "\u2248 ",
            formatChars(residentChars),
            " \u5B57"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-stat__foot", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u6BCF\u6B21\u4F1A\u8BDD\u81EA\u52A8\u751F\u6548" }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("i", {}),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
            "\u5360\u9884\u7B97 ",
            pct(residentChars, residentMax),
            "%"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("article", { className: "ob-stat", "data-tone": "cyan", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-stat__head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "ob-stat__label", children: [
            "\u573A\u666F\u8FFD\u52A0 ",
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("em", { children: "MATCHING" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-stat__icon", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "target", size: 17 }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-stat__value", children: [
          String(counts.matching).padStart(2, "0"),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("small", { children: "\u6761" }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-stat__side", children: primarySession ? `\u547D\u4E2D ${primarySession.matched?.length ?? 0} \u6761` : "\u7B49\u5F85\u5DE5\u4F5C\u533A" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "ob-stat__foot", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u4EC5\u5F53 glob \u547D\u4E2D\u5DE5\u4F5C\u533A\u65F6\u8FFD\u52A0" }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("article", { className: "ob-stat", "data-tone": "amber", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-stat__head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "ob-stat__label", children: [
            "\u6309\u9700\u68C0\u7D22 ",
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("em", { children: "ON DEMAND" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-stat__icon", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "search", size: 17 }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-stat__value", children: [
          String(counts.manual).padStart(2, "0"),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("small", { children: "\u6761" }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-stat__side", children: "0 \u5B57\u4E0A\u4E0B\u6587\u5360\u7528" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "ob-stat__foot", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "onboard_search / onboard_get \u5C55\u5F00" }) })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-ov-grid", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "ob-card ob-budget", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-card__head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "ob-card__kicker", children: "CONTEXT BUDGET" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h2", { className: "ob-card__title", children: "\u4E0A\u4E0B\u6587\u9884\u7B97" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "ob-linkbtn", onClick: () => navigate("injection"), children: [
            "\u6CE8\u5165\u5B9E\u9A8C\u5BA4 ",
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "arrowRight", size: 14 })
          ] })
        ] }),
        !injection.enabled && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-inline-note ob-inline-note--amber", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "pause", size: 13 }),
          " \u4E0A\u4E0B\u6587\u6CE8\u5165\u5DF2\u5173\u95ED\uFF0C\u4EE5\u4E0B\u9884\u7B97\u6682\u4E0D\u751F\u6548\u3002",
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "ob-textbtn", onClick: () => navigate("injection"), children: "\u53BB\u5F00\u542F" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-budget__meters", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            PromptMeter,
            {
              label: "\u5E38\u9A7B\u6CE8\u5165",
              tone: "mint",
              value: residentChars,
              max: residentMax,
              badge: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "ob-meter__badge", children: [
                injection.resident?.included?.length ?? counts.always,
                " \u6761"
              ] }),
              caption: `\u6BCF\u6B21\u4F1A\u8BDD\u90FD\u4F1A\u5E26\u4E0A \xB7 \u5360\u9884\u7B97 ${pct(residentChars, residentMax)}%`
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            PromptMeter,
            {
              label: "\u573A\u666F\u8FFD\u52A0",
              tone: "cyan",
              value: contextualChars,
              max: contextualMax,
              badge: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-meter__badge", children: primarySession ? basename(primarySession.cwd) : "\u672A\u547D\u4E2D" }),
              caption: primarySession ? `\u5F53\u524D\u5DE5\u4F5C\u533A\u547D\u4E2D ${primarySession.matched?.length ?? 0} \u6761\u573A\u666F\u89C4\u5219` : "\u6CA1\u6709\u6D3B\u8DC3\u4F1A\u8BDD\uFF1B\u547D\u4E2D\u5DE5\u4F5C\u533A\u65F6\u624D\u4F1A\u5360\u7528"
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-budget__dist", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-budget__dist-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u5206\u5C42\u5206\u5E03" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(LaneLegend, { counts, compact: true })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-distbar", "aria-hidden": "true", children: [
            counts.always > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-distbar__seg ob-distbar__seg--mint", style: { flex: counts.always } }),
            counts.matching > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-distbar__seg ob-distbar__seg--cyan", style: { flex: counts.matching } }),
            counts.manual > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-distbar__seg ob-distbar__seg--amber", style: { flex: counts.manual } }),
            counts.enabled === 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-distbar__empty", children: "\u6682\u65E0\u542F\u7528\u7684\u89C4\u8303" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-budget__hint", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "info", size: 13 }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u9884\u7B97\u672A\u6EE1\u65F6\u6309\u58F0\u660E\u987A\u5E8F\u7EB3\u5165\uFF1B\u8D85\u51FA\u90E8\u5206\u81EA\u52A8\u7701\u7565\u5E76\u5728\u7ED3\u679C\u4E2D\u63D0\u793A\uFF0C\u5B8C\u6574\u6B63\u6587\u59CB\u7EC8\u53EF\u901A\u8FC7\u5DE5\u5177\u53D6\u56DE\u3002" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "ob-card ob-pulse", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-card__head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "ob-card__kicker", children: "SYNC PULSE" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h2", { className: "ob-card__title", children: "\u540C\u6B65\u8109\u640F" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: cx("ob-statuspill", `is-${info.tone}`), children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: cx("ob-status-dot", `is-${info.tone}`, info.pulsing && "is-pulsing") }),
            info.label
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-pulse__body", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
            CountdownRing,
            {
              remainingMs: remaining ?? 0,
              totalMs: intervalMs,
              paused,
              syncing: status.syncing,
              hasSchedule,
              size: 154,
              stroke: 8,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { className: "ob-ring__time", children: status.syncing ? "SYNC" : hasSchedule ? formatCountdown(remaining) : paused ? "PAUSED" : "--:--" }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-ring__caption", children: status.syncing ? "\u6B63\u5728\u62C9\u53D6" : hasSchedule ? "\u8DDD\u79BB\u4E0B\u6B21\u540C\u6B65" : paused ? "\u81EA\u52A8\u5237\u65B0\u5DF2\u6682\u505C" : "\u7B49\u5F85\u8C03\u5EA6" })
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("dl", { className: "ob-pulse__facts", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("dt", { children: "\u8F6E\u8BE2\u95F4\u9694" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("dd", { children: [
                "\u6BCF ",
                formatSeconds(settings2.refreshIntervalSeconds)
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("dt", { children: "\u4E0A\u6B21\u6210\u529F" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("dd", { children: formatRelative(status.lastSuccessAt, now) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("dt", { children: "\u6570\u636E\u6765\u6E90" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("dd", { children: status.source === "github" ? "GitHub \u5B9E\u65F6\u4ED3\u5E93" : status.source === "seed" ? "\u5185\u7F6E\u79BB\u7EBF\u79CD\u5B50" : "\u5C1A\u65E0\u6570\u636E" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("dt", { children: "\u5F53\u524D\u4FEE\u8BA2" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("dd", { className: "ob-mono", children: status.revision ? shortSha(status.revision, 10) : "\u2014" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-pulse__foot", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "ob-btn ob-btn--outline ob-btn--sm", onClick: () => navigate("settings"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "settings", size: 14 }),
            "\u8C03\u6574\u8282\u594F"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: cx("ob-btn ob-btn--dark ob-btn--sm", refreshing && "is-loading"), onClick: refresh, disabled: refreshing || status.syncing, children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "refresh", size: 14, className: refreshing || status.syncing ? "ob-spin" : "" }),
            refreshing || status.syncing ? "\u540C\u6B65\u4E2D\u2026" : "\u7ACB\u5373\u540C\u6B65"
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-ov-grid ob-ov-grid--lower", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "ob-card ob-quick", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-card__head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "ob-card__kicker", children: "STANDARDS AT A GLANCE" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h2", { className: "ob-card__title", children: "\u6B64\u523B\u751F\u6548\u7684\u89C4\u8303" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "ob-linkbtn", onClick: () => navigate("standards"), children: [
            "\u5168\u90E8 ",
            counts.total,
            " \u6761 ",
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "arrowRight", size: 14 })
          ] })
        ] }),
        quick.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(EmptyState, { icon: "library", title: "\u8FD8\u6CA1\u6709\u53EF\u5C55\u793A\u7684\u89C4\u8303", description: "\u540C\u6B65\u5B8C\u6210\u540E\uFF0C\u56E2\u961F\u89C4\u8303\u4F1A\u51FA\u73B0\u5728\u8FD9\u91CC\u3002" }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "ob-quick__list", children: quick.map((standard, index) => {
          const lane = laneOf(standard);
          return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
            "div",
            {
              className: cx("ob-quick-row", !standard.enabled && "is-disabled"),
              role: "button",
              tabIndex: 0,
              onClick: () => openStandard(standard.id),
              onKeyDown: (event) => {
                if (event.target !== event.currentTarget) return;
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  openStandard(standard.id);
                }
              },
              "aria-label": `\u67E5\u770B\u89C4\u8303\uFF1A${standard.title}`,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-quick-row__index", children: String(index + 1).padStart(2, "0") }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "ob-quick-row__body", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "ob-quick-row__meta", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(PriorityBadge, { priority: standard.priority, compact: true }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-quick-row__cat", children: standard.category }),
                    standard.overridden && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-minitag ob-minitag--violet", children: "\u672C\u5730\u8986\u76D6" }),
                    !standard.enabled && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-minitag", children: "\u5DF2\u505C\u7528" })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { className: "ob-quick-row__title", children: standard.title }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-quick-row__rule", children: standard.rule })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "ob-quick-row__side", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ActivationBadge, { activation: standard.activation, effective: standard.effectiveActivation, compact: true }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    Toggle,
                    {
                      checked: standard.enabled,
                      onChange: (next) => setStandard(standard.id, { enabled: next ? null : false }),
                      label: `${standard.enabled ? "\u505C\u7528" : "\u542F\u7528"} ${standard.title}`,
                      size: "sm",
                      tone: lane.tone
                    }
                  )
                ] })
              ]
            },
            standard.id
          );
        }) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-quick__foot", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "info", size: 13 }),
          "\u70B9\u51FB\u4EFB\u4E00\u89C4\u8303\u67E5\u770B\u5B8C\u6574\u6B63\u6587\uFF1B\u5F00\u5173\u7ACB\u5373\u751F\u6548\uFF0C\u5E76\u8BB0\u5F55\u4E3A\u672C\u5730\u8986\u76D6\uFF0C\u4E0D\u6C61\u67D3\u5171\u4EAB\u4ED3\u5E93\u3002"
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "ob-card ob-recent", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-card__head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "ob-card__kicker", children: "LIVE ACTIVITY" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h2", { className: "ob-card__title", children: "\u540C\u6B65\u52A8\u6001" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "ob-linkbtn", onClick: () => navigate("activity"), children: [
            "\u5168\u90E8\u52A8\u6001 ",
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "arrowRight", size: 14 })
          ] })
        ] }),
        recent.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(EmptyState, { icon: "activity", title: "\u6682\u65F6\u6CA1\u6709\u52A8\u6001", description: "\u540C\u6B65\u3001\u8BBE\u7F6E\u8C03\u6574\u4E0E\u672C\u5730\u8986\u76D6\u90FD\u4F1A\u8BB0\u5F55\u5728\u8FD9\u91CC\u3002" }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("ol", { className: "ob-recent__list", children: recent.map((event) => {
          const meta = { success: ["check", "mint"], error: ["alert", "rose"], info: ["info", "cyan"], seed: ["sparkle", "violet"], setting: ["settings", "amber"], override: ["reset", "violet"] }[event.kind] || ["info", "cyan"];
          return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("li", { className: cx("ob-recent__item", `is-${meta[1]}`), children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: cx("ob-recent__icon", `is-${meta[1]}`), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: meta[0], size: 14 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-recent__body", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: event.message }),
              activityDetailText(event) && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { children: activityDetailText(event) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("time", { title: formatDateTime(event.at), children: formatRelative(event.at, now) })
          ] }, event.id);
        }) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ob-recent__foot", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: cx("ob-live-dot", status.state === "error" && "is-error") }),
          status.state === "error" ? "\u540C\u6B65\u5F02\u5E38 \xB7 \u7F13\u5B58\u4ECD\u53EF\u4F7F\u7528" : "\u81EA\u52A8\u8DDF\u8E2A\u4E2D \xB7 \u53D8\u66F4\u65E0\u9700\u91CD\u542F",
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ob-recent__sep" }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "ob-textbtn", onClick: () => navigate("flow"), children: [
            "\u67E5\u770B\u6807\u51C6\u6D41 ",
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "arrowRight", size: 12 })
          ] })
        ] })
      ] })
    ] })
  ] });
}

// src/client/views/standards.jsx
var import_react4 = __toESM(require("react"), 1);
var import_jsx_runtime4 = require("react/jsx-runtime");
var LANE_FILTERS = [
  { key: "all", label: "\u5168\u90E8" },
  { key: "always", label: "\u5E38\u9A7B", tone: "mint" },
  { key: "matching", label: "\u573A\u666F", tone: "cyan" },
  { key: "manual", label: "\u6309\u9700", tone: "amber" },
  { key: "disabled", label: "\u5DF2\u505C\u7528", tone: "neutral" },
  { key: "overridden", label: "\u672C\u5730\u8986\u76D6", tone: "violet" }
];
var SORTS = [
  { key: "order", label: "\u58F0\u660E\u987A\u5E8F" },
  { key: "priority", label: "\u4F18\u5148\u7EA7\u4F18\u5148" },
  { key: "updated", label: "\u6700\u8FD1\u66F4\u65B0" },
  { key: "title", label: "\u6807\u9898 A\u2013Z" }
];
function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function Highlight({ text, query }) {
  const q = query.trim();
  if (!q) return text;
  const parts = String(text).split(new RegExp(`(${escapeRegExp(q)})`, "ig"));
  return parts.map(
    (part, index) => index % 2 === 1 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("mark", { className: "ob-mark", children: part }, index) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_react4.default.Fragment, { children: part }, index)
  );
}
function matches(standard, query) {
  if (!query.trim()) return true;
  const q = query.trim().toLowerCase();
  const haystack = [standard.title, standard.summary, standard.rule, standard.category, standard.owner, standard.id, ...standard.tags || []].join(" ").toLowerCase();
  return q.split(/\s+/).every((token) => haystack.includes(token));
}
function StandardsView({ data, now, filter, setFilter, openStandard, setStandard, pushToast }) {
  const { standards: standards2, counts, repository } = data;
  const [sort, setSort] = (0, import_react4.useState)("order");
  const [pendingId, setPendingId] = (0, import_react4.useState)(null);
  const searchRef = (0, import_react4.useRef)(null);
  const categories = (0, import_react4.useMemo)(() => {
    const seen = /* @__PURE__ */ new Map();
    for (const standard of standards2) seen.set(standard.category, (seen.get(standard.category) || 0) + 1);
    return [...seen.entries()];
  }, [standards2]);
  const laneCounts = (0, import_react4.useMemo)(() => ({
    all: standards2.length,
    always: counts.always,
    matching: counts.matching,
    manual: counts.manual,
    disabled: counts.disabled,
    overridden: counts.overridden
  }), [standards2, counts]);
  const visible = (0, import_react4.useMemo)(() => {
    const rank = { core: 0, recommended: 1, optional: 2 };
    let list = standards2.filter((standard) => {
      if (filter.lane === "disabled" && standard.enabled) return false;
      if (["always", "matching", "manual"].includes(filter.lane) && (!standard.enabled || standard.effectiveActivation !== filter.lane)) return false;
      if (filter.lane === "overridden" && !standard.overridden) return false;
      if (filter.category !== "all" && standard.category !== filter.category) return false;
      return matches(standard, filter.query);
    });
    if (sort === "priority") list = [...list].sort((a, b) => rank[a.priority] - rank[b.priority] || a.order - b.order);
    else if (sort === "updated") list = [...list].sort((a, b) => String(b.updated).localeCompare(String(a.updated)) || a.order - b.order);
    else if (sort === "title") list = [...list].sort((a, b) => a.title.localeCompare(b.title, "zh-CN"));
    else list = [...list].sort((a, b) => a.order - b.order);
    return list;
  }, [standards2, filter, sort]);
  const isFiltered = Boolean(filter.query.trim()) || filter.lane !== "all" || filter.category !== "all";
  (0, import_react4.useEffect)(() => {
    function onKeyDown(event) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || target?.isContentEditable) return;
      event.preventDefault();
      searchRef.current?.focus();
      searchRef.current?.select();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  function clearFilters() {
    setFilter({ query: "", lane: "all", category: "all" });
  }
  async function toggleStandard(standard, next) {
    setPendingId(standard.id);
    try {
      await setStandard(standard.id, { enabled: next ? null : false });
    } finally {
      setPendingId(null);
    }
  }
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ob-page ob-standards", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("header", { className: "ob-pagehead", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ob-eyebrow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ob-eyebrow__dot" }),
          "LIBRARY ",
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ob-eyebrow__slash", children: "/" }),
          " \u89C4\u8303\u5E93"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h1", { className: "ob-pagehead__title", children: "\u56E2\u961F\u5171\u8BC6\uFF0C\u4E00\u76EE\u4E86\u7136\u3002" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "ob-pagehead__desc", children: "\u6BCF\u4E00\u6761\u89C4\u8303\u90FD\u662F\u540C\u4E00 GitHub \u4ED3\u5E93\u91CC\u7684\u4E00\u4E2A Markdown \u6587\u4EF6\u3002\u6309\u4F18\u5148\u7EA7\u4E0E\u751F\u6548\u65B9\u5F0F\u7B5B\u9009\uFF0C\u70B9\u51FB\u5361\u7247\u9605\u8BFB\u5B8C\u6574\u6B63\u6587\uFF1B\u4F60\u7684\u542F\u505C\u4E0E\u5206\u5C42\u8C03\u6574\u53EA\u4FDD\u5B58\u5728\u672C\u673A\u3002" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ob-pagehead__side", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ob-pagehead__count", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: counts.enabled }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u6761\u6B63\u5728\u751F\u6548" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ob-pagehead__count-sub", children: [
          counts.total,
          " \u6761\u603B\u89C4\u8303 \xB7 \u6765\u81EA ",
          repository.owner,
          "/",
          repository.repo
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("section", { className: "ob-toolbar", "aria-label": "\u89C4\u8303\u7B5B\u9009", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ob-search", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ob-search__icon", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "search", size: 17 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
          "input",
          {
            ref: searchRef,
            id: "ob-std-search",
            type: "search",
            value: filter.query,
            onChange: (event) => setFilter({ ...filter, query: event.target.value }),
            onKeyDown: (event) => {
              if (event.key === "Escape") {
                if (filter.query) setFilter({ ...filter, query: "" });
                else event.currentTarget.blur();
              }
            },
            placeholder: "\u641C\u7D22\u6807\u9898\u3001\u89C4\u5219\u3001\u6807\u7B7E\u6216\u8D1F\u8D23\u4EBA\u2026",
            "aria-label": "\u641C\u7D22\u89C4\u8303",
            autoComplete: "off",
            spellCheck: "false"
          }
        ),
        filter.query ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", className: "ob-search__clear", onClick: () => setFilter({ ...filter, query: "" }), "aria-label": "\u6E05\u7A7A\u641C\u7D22", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "close", size: 14 }) }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("kbd", { className: "ob-kbd ob-search__kbd", children: "/" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ob-selectwrap", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "layers", size: 15 }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("select", { value: filter.category, onChange: (event) => setFilter({ ...filter, category: event.target.value }), "aria-label": "\u6309\u5206\u7C7B\u7B5B\u9009", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "all", children: "\u5168\u90E8\u5206\u7C7B" }),
          categories.map(([name, count]) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("option", { value: name, children: [
            name,
            "\uFF08",
            count,
            "\uFF09"
          ] }, name))
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "chevronDown", size: 14, className: "ob-selectwrap__chevron" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ob-selectwrap", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "activity", size: 15 }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("select", { value: sort, onChange: (event) => setSort(event.target.value), "aria-label": "\u6392\u5E8F\u65B9\u5F0F", children: SORTS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: item.key, children: item.label }, item.key)) }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "chevronDown", size: 14, className: "ob-selectwrap__chevron" })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ob-filterbar", role: "group", "aria-label": "\u6309\u751F\u6548\u65B9\u5F0F\u7B5B\u9009", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "ob-filterbar__chips", children: LANE_FILTERS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
        "button",
        {
          type: "button",
          className: cx("ob-chip", filter.lane === item.key && "is-active", item.tone && `is-${item.tone}`),
          onClick: () => setFilter({ ...filter, lane: item.key }),
          "aria-pressed": filter.lane === item.key,
          children: [
            item.tone && item.key !== "all" && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: cx("ob-dot", `ob-dot--${item.tone}`) }),
            item.label,
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ob-chip__count", children: laneCounts[item.key] ?? 0 })
          ]
        },
        item.key
      )) }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ob-filterbar__meta", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { children: [
          "\u663E\u793A ",
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { children: visible.length }),
          " / ",
          standards2.length,
          " \u6761"
        ] }),
        isFiltered && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { type: "button", className: "ob-textbtn", onClick: clearFilters, children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "close", size: 12 }),
          " \u6E05\u9664\u7B5B\u9009"
        ] })
      ] })
    ] }),
    visible.length === 0 ? standards2.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
      EmptyState,
      {
        icon: "library",
        title: "\u4ED3\u5E93\u91CC\u8FD8\u6CA1\u6709\u89C4\u8303",
        description: "\u5728 GitHub \u4ED3\u5E93\u7684 standards/ \u76EE\u5F55\u6DFB\u52A0 Markdown \u89C4\u8303\uFF0C\u6216\u5148\u624B\u52A8\u540C\u6B65\u4E00\u6B21\u3002",
        action: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", className: "ob-btn ob-btn--outline ob-btn--sm", onClick: clearFilters, children: "\u5237\u65B0\u7B5B\u9009" })
      }
    ) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
      EmptyState,
      {
        icon: "search",
        title: "\u6CA1\u6709\u627E\u5230\u5339\u914D\u7684\u89C4\u8303",
        description: "\u6362\u4E00\u4E2A\u5173\u952E\u8BCD\uFF0C\u6216\u653E\u5BBD\u751F\u6548\u65B9\u5F0F\u4E0E\u5206\u7C7B\u7B5B\u9009\u3002",
        action: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", className: "ob-btn ob-btn--outline ob-btn--sm", onClick: clearFilters, children: "\u6E05\u9664\u5168\u90E8\u7B5B\u9009" })
      }
    ) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "ob-stdgrid", children: visible.map((standard, index) => {
      const lane = laneOf(standard);
      const priority = PRIORITIES[standard.priority] || PRIORITIES.optional;
      return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
        "article",
        {
          className: cx("ob-stdcard", `is-${lane.tone}`, !standard.enabled && "is-disabled"),
          role: "button",
          tabIndex: 0,
          style: { "--i": Math.min(index, 8) },
          onClick: () => openStandard(standard.id),
          onKeyDown: (event) => {
            if (event.target !== event.currentTarget) return;
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              openStandard(standard.id);
            }
          },
          "aria-label": `\u9605\u8BFB\u89C4\u8303\uFF1A${standard.title}`,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ob-stdcard__top", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ob-stdcard__meta", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "ob-stdcard__no", children: [
                  "STD \xB7 ",
                  String(standard.order + 1).padStart(2, "0")
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(PriorityBadge, { priority: standard.priority, compact: true }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ob-stdcard__cat", children: standard.category })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ob-stdcard__controls", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(ActivationBadge, { activation: standard.activation, effective: standard.effectiveActivation, compact: true }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                  Toggle,
                  {
                    checked: standard.enabled,
                    busy: pendingId === standard.id,
                    onChange: (next) => toggleStandard(standard, next),
                    label: `${standard.enabled ? "\u505C\u7528" : "\u542F\u7528"} ${standard.title}`,
                    size: "sm",
                    tone: lane.tone
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h3", { className: "ob-stdcard__title", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Highlight, { text: standard.title, query: filter.query }) }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "ob-stdcard__summary", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Highlight, { text: standard.summary, query: filter.query }) }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ob-stdcard__rule", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ob-stdcard__rule-tag", children: "RULE" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Highlight, { text: standard.rule, query: filter.query }) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "ob-stdcard__bottom", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ob-stdcard__tags", children: [
              (standard.tags || []).slice(0, 3).map((tag) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "ob-tag", children: [
                "#",
                tag
              ] }, tag)),
              standard.overridden && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ob-minitag ob-minitag--violet", children: "\u672C\u5730\u8986\u76D6" }),
              !standard.enabled && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ob-minitag", children: "\u5DF2\u505C\u7528" })
            ] }) }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("footer", { className: "ob-stdcard__foot", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "ob-owner", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ob-avatar", children: (standard.owner || "?").slice(0, 1).toUpperCase() }),
                standard.owner
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ob-stdcard__dot", children: "\xB7" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { children: [
                "v",
                standard.version
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ob-stdcard__dot", children: "\xB7" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { children: [
                formatRelative(standard.updated, now),
                "\u66F4\u65B0"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "ob-stdcard__open", children: [
                "\u9605\u8BFB\u6B63\u6587 ",
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "arrowRight", size: 13 })
              ] })
            ] })
          ]
        },
        standard.id
      );
    }) }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ob-listfoot", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "lock", size: 13 }),
      "\u4ED3\u5E93\u4E3A\u56E2\u961F\u5171\u4EAB\u7684\u5355\u4E00\u4E8B\u5B9E\u6E90\uFF1B\u672C\u9875\u7684\u5F00\u5173\u4E0E\u5206\u5C42\u53EA\u4F5C\u4E3A\u672C\u5730\u8986\u76D6\u4FDD\u5B58\u5728 DSH \u6570\u636E\u76EE\u5F55\uFF0C\u4E0D\u5F71\u54CD\u5176\u4ED6\u5F00\u53D1\u8005\u3002\u91CD\u7F6E\u5165\u53E3\u5728\u300C\u4ED3\u5E93\u4E0E\u540C\u6B65\u300D\u3002"
    ] })
  ] });
}

// src/client/views/authoring.jsx
var import_react6 = __toESM(require("react"), 1);
var import_react_dom = require("react-dom");

// src/client/modal.js
var import_react5 = require("react");
var modalStack = [];
var lastOpener = null;
var listeners = /* @__PURE__ */ new Set();
function notifyStack() {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch {
    }
  });
}
function useModalStackActive() {
  const [active, setActive] = (0, import_react5.useState)(() => modalStack.length > 0);
  (0, import_react5.useEffect)(() => {
    const update = () => setActive(modalStack.length > 0);
    listeners.add(update);
    update();
    return () => {
      listeners.delete(update);
    };
  }, []);
  return active;
}
function isUsableFocusTarget(node) {
  return Boolean(
    node && node !== document.body && node !== document.documentElement && node.isConnected && typeof node.focus === "function" && !node.closest("[inert]") && node.getClientRects().length > 0
  );
}
function restoreFallbackFocus() {
  const candidates = [
    lastOpener,
    ...document.querySelectorAll('[data-ob-focus-fallback="search"], [data-ob-focus-fallback="menu"]')
  ];
  for (const node of candidates) {
    if (!isUsableFocusTarget(node)) continue;
    try {
      node.focus({ preventScroll: true });
      if (document.activeElement === node) return true;
    } catch {
    }
  }
  return false;
}
function restoreWhenReady(previous, closingContainer) {
  let attempts = 0;
  const attempt = () => {
    if (modalStack.length) return;
    const active = document.activeElement;
    const stillOurs = active && (active === document.body || active === document.documentElement || active === previous || closingContainer && closingContainer.contains(active) || typeof active.closest === "function" && active.closest("[inert]"));
    const untouched = !active || stillOurs;
    if (!untouched) return;
    if (isUsableFocusTarget(previous)) {
      try {
        previous.focus({ preventScroll: true });
      } catch {
      }
      if (document.activeElement === previous) return;
    }
    if (restoreFallbackFocus()) return;
    attempts += 1;
    if (attempts < 12) {
      if (typeof requestAnimationFrame === "function") requestAnimationFrame(attempt);
      else setTimeout(attempt, 16);
    }
  };
  attempt();
}
function useModalFocus({ containerRef, initialFocusRef, returnFocusRef, onClose, active = true, id }) {
  const onCloseRef = (0, import_react5.useRef)(onClose);
  onCloseRef.current = onClose;
  (0, import_react5.useEffect)(() => {
    if (!active) return void 0;
    const entry = { id, containerRef, initialFocusRef };
    const previous = returnFocusRef?.current || (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    if (previous && !modalStack.some((item) => item.containerRef?.current?.contains(previous)) && isUsableFocusTarget(previous)) {
      lastOpener = previous;
    }
    modalStack.push(entry);
    notifyStack();
    const container = containerRef.current;
    const focusable = () => Array.from(
      container?.querySelectorAll("a[href], button, input, select, textarea, [tabindex]") || []
    ).filter((node) => node.tabIndex >= 0 && !node.hasAttribute("disabled") && node.getAttribute("aria-hidden") !== "true" && node.getClientRects().length > 0);
    const firstTarget = () => initialFocusRef?.current || focusable()[0] || container;
    firstTarget()?.focus?.({ preventScroll: true });
    function onKeyDown(event) {
      if (modalStack[modalStack.length - 1] !== entry) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current?.();
        return;
      }
      if (event.key !== "Tab" || !container) return;
      const nodes = focusable();
      if (!nodes.length) {
        event.preventDefault();
        container.focus?.({ preventScroll: true });
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const current = document.activeElement;
      if (!nodes.includes(current)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && current === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      const index = modalStack.indexOf(entry);
      if (index !== -1) modalStack.splice(index, 1);
      notifyStack();
      if (modalStack.length) {
        const top = modalStack[modalStack.length - 1];
        if (isUsableFocusTarget(previous)) {
          try {
            previous.focus({ preventScroll: true });
          } catch {
          }
          if (document.activeElement === previous) return;
        }
        (top.initialFocusRef?.current || top.containerRef?.current)?.focus?.({ preventScroll: true });
        return;
      }
      restoreWhenReady(previous, container);
    };
  }, [active, containerRef, initialFocusRef, returnFocusRef, id]);
}

// src/client/views/authoring.jsx
var import_jsx_runtime5 = require("react/jsx-runtime");
var MAX_DRAFTS = 20;
var FIELD_LABELS = {
  id: "\u89C4\u8303 ID",
  title: "\u6807\u9898",
  summary: "\u6458\u8981",
  category: "\u5206\u7C7B",
  priority: "\u4F18\u5148\u7EA7",
  activation: "\u6FC0\u6D3B\u65B9\u5F0F",
  owner: "\u7EF4\u62A4\u8005",
  version: "\u7248\u672C",
  tags: "\u6807\u7B7E",
  workspaces: "\u5DE5\u4F5C\u76EE\u5F55\u5339\u914D",
  checks: "\u9A8C\u6536\u6E05\u5355",
  rule: "\u5E38\u9A7B\u89C4\u5219",
  budget: "\u5E38\u9A7B\u9884\u7B97",
  body: "\u6B63\u6587",
  sourcePath: "\u6E90\u89C4\u8303",
  general: "\u6574\u4F53"
};
var ACTION_COPY = {
  create: "\u5C06\u65B0\u589E\u6587\u4EF6",
  update: "\u5C06\u66F4\u65B0\u73B0\u6709\u6587\u4EF6",
  rename: "\u5C06\u91CD\u547D\u540D\u5E76\u66F4\u65B0"
};
var FILTERS = [
  { key: "all", label: "\u5168\u90E8" },
  { key: "local", label: "\u5F85\u63D0\u4EA4" },
  { key: "open", label: "\u5BA1\u6838\u4E2D" },
  { key: "merged", label: "\u5DF2\u5408\u5E76" },
  { key: "closed", label: "\u5DF2\u5173\u95ED" }
];
var ACTIVATION_COPY = {
  always: "\u6BCF\u6B21\u4F1A\u8BDD\u81EA\u52A8\u6CE8\u5165\uFF0C\u8BA1\u5165\u5E38\u9A7B\u9884\u7B97",
  matching: "\u5DE5\u4F5C\u76EE\u5F55\u547D\u4E2D glob \u65F6\u8FFD\u52A0\u6CE8\u5165",
  manual: "\u4E0D\u81EA\u52A8\u6CE8\u5165\uFF0C\u7531 Agent \u6309\u9700\u68C0\u7D22"
};
var TEMPLATES = [
  {
    key: "blank",
    name: "\u7A7A\u767D\u8D77\u70B9",
    english: "FREE FORM",
    badge: "\u81EA\u7531\u4E66\u5199",
    icon: "pen",
    tone: "mint",
    desc: "\u53EA\u7ED9\u4E00\u526F\u5E72\u51C0\u9AA8\u67B6\uFF1Aid\u3001\u4E00\u53E5\u89C4\u5219\u3001\u6B63\u6587\uFF0C\u5B8C\u5168\u6309\u4F60\u7684\u65B9\u5F0F\u5199\u3002",
    draft: {
      id: "",
      title: "\u672A\u547D\u540D\u89C4\u8303",
      summary: "",
      category: "",
      priority: "recommended",
      activation: "manual",
      owner: "",
      tags: [],
      workspaces: [],
      checks: [],
      rule: "",
      version: "1.0.0",
      body: "# \u672A\u547D\u540D\u89C4\u8303\n\n## \u80CC\u666F\n\n\u5199\u4E0B\u8FD9\u6761\u89C4\u8303\u8981\u89E3\u51B3\u7684\u95EE\u9898\u3002\n\n## \u505A\u6CD5\n\n1. \n2. \n\n## \u53CD\u4F8B\n\n- \n"
    }
  },
  {
    key: "sop",
    name: "\u6D41\u7A0B SOP",
    english: "STEP BY STEP",
    badge: "\u5206\u6B65\u6267\u884C",
    icon: "list",
    tone: "cyan",
    desc: "\u628A\u4E00\u9879\u91CD\u590D\u5DE5\u4F5C\u7684\u51C6\u5907\u3001\u6267\u884C\u3001\u9A8C\u8BC1\u4E0E\u56DE\u6EDA\u5199\u6210\u53EF\u6267\u884C\u6D41\u7A0B\u3002",
    draft: {
      id: "",
      title: "\u53D1\u5E03\u6D41\u7A0B SOP",
      summary: "\u628A\u4E00\u6B21\u53EF\u56DE\u6EDA\u7684\u53D1\u5E03\u62C6\u6210\u51C6\u5907\u3001\u6267\u884C\u4E0E\u9A8C\u8BC1\u4E09\u4E2A\u6B65\u9AA4\uFF0C\u6BCF\u4E00\u6B65\u90FD\u7559\u4E0B\u53EF\u68C0\u67E5\u7684\u4EA7\u7269\u3002",
      category: "process",
      priority: "recommended",
      activation: "matching",
      owner: "",
      tags: ["\u53D1\u5E03", "SOP"],
      workspaces: ["packages/**"],
      checks: ["\u53D1\u5E03\u524D\u786E\u8BA4\u7248\u672C\u53F7\u4E0E\u53D8\u66F4\u8BB0\u5F55\u5DF2\u66F4\u65B0", "\u6BCF\u4E00\u6B65\u4EA7\u7269\u53EF\u56DE\u6EDA\uFF0C\u5931\u8D25\u65F6\u80FD\u56DE\u5230\u4E0A\u4E00\u4E2A\u7A33\u5B9A\u7248\u672C", "\u53D1\u5E03\u540E\u5B8C\u6210\u5192\u70DF\u9A8C\u8BC1\u5E76\u8BB0\u5F55\u7ED3\u679C"],
      rule: "\u6539\u52A8\u524D\u5148\u786E\u8BA4\u7248\u672C\u3001\u4F9D\u8D56\u4E0E\u56DE\u6EDA\u8DEF\u5F84\uFF1B\u6309\u6B65\u9AA4\u6267\u884C\u5E76\u8BB0\u5F55\u6BCF\u4E00\u6B65\u7684\u4EA7\u7269\u3002",
      version: "1.0.0",
      body: "# \u53D1\u5E03\u6D41\u7A0B SOP\n\n## \u9002\u7528\u573A\u666F\n\n\u5F53\u9700\u8981\u628A\u4E00\u6279\u6539\u52A8\u4EA4\u4ED8\u5230\u5171\u4EAB\u73AF\u5883\u65F6\uFF0C\u6309\u672C\u6D41\u7A0B\u6267\u884C\u3002\n\n## \u6B65\u9AA4\n\n1. **\u51C6\u5907**\uFF1A\u786E\u8BA4\u7248\u672C\u53F7\u3001\u53D8\u66F4\u8BB0\u5F55\u4E0E\u56DE\u6EDA\u65B9\u6848\u3002\n2. **\u6267\u884C**\uFF1A\u6309\u5C0F\u6279\u6B21\u63A8\u8FDB\uFF0C\u6BCF\u4E00\u6B65\u8BB0\u5F55\u4EA7\u7269\u4E0E\u7ED3\u679C\u3002\n3. **\u9A8C\u8BC1**\uFF1A\u6267\u884C\u5192\u70DF\u68C0\u67E5\uFF1B\u5931\u8D25\u7ACB\u5373\u56DE\u6EDA\u3002\n\n## \u53CD\u4F8B\n\n- \u8DF3\u8FC7\u9A8C\u8BC1\u76F4\u63A5\u5168\u91CF\u53D1\u5E03\u3002\n- \u6CA1\u6709\u8BB0\u5F55\u56DE\u6EDA\u8DEF\u5F84\u5C31\u8986\u76D6\u65E7\u7248\u672C\u3002\n"
    }
  },
  {
    key: "pitfalls",
    name: "\u907F\u5751\u6E05\u5355",
    english: "PITFALL CHECKLIST",
    badge: "\u5E38\u9A7B\u63D0\u9192",
    icon: "alert",
    tone: "amber",
    desc: "\u628A\u8E29\u8FC7\u7684\u5751\u6D53\u7F29\u6210\u4E00\u53E5\u5E38\u9A7B\u89C4\u5219\uFF0C\u518D\u52A0\u4E00\u4EFD\u53EF\u52FE\u9009\u7684\u68C0\u67E5\u6E05\u5355\u3002",
    draft: {
      id: "",
      title: "\u5E38\u89C1\u8E29\u5751\u6E05\u5355",
      summary: "\u8BB0\u5F55\u8FD9\u4E2A\u9879\u76EE\u91CC\u6700\u5E38\u590D\u53D1\u7684\u4E09\u7C7B\u5751\uFF0C\u4EE5\u53CA\u6BCF\u6B21\u52A8\u624B\u524D\u5E94\u5148\u786E\u8BA4\u7684\u68C0\u67E5\u9879\u3002",
      category: "quality",
      priority: "core",
      activation: "always",
      owner: "",
      tags: ["\u907F\u5751", "\u68C0\u67E5\u6E05\u5355"],
      workspaces: [],
      checks: ["\u52A8\u624B\u524D\u5148\u590D\u73B0\u95EE\u9898\u5E76\u786E\u8BA4\u5F71\u54CD\u8303\u56F4", "\u5F02\u5E38\u6CA1\u6709\u88AB\u9759\u9ED8\u541E\u6389\uFF0C\u5931\u8D25\u8DEF\u5F84\u6709\u65E5\u5FD7\u6216\u660E\u786E\u62A5\u9519", "\u4FEE\u590D\u540E\u8865\u4E00\u6761\u56DE\u5F52\u9A8C\u8BC1\u5E76\u8BB0\u5F55\u7ED3\u679C"],
      rule: "\u9047\u5230\u6784\u5EFA\u3001\u4F9D\u8D56\u6216\u53D1\u5E03\u5F02\u5E38\uFF0C\u5148\u67E5\u672C\u6E05\u5355\u518D\u91CD\u8BD5\uFF0C\u4E0D\u8981\u9759\u9ED8\u7ED5\u8FC7\u3002",
      version: "1.0.0",
      body: "# \u5E38\u89C1\u8E29\u5751\u6E05\u5355\n\n## \u8FD9\u4E2A\u9879\u76EE\u6700\u5BB9\u6613\u8E29\u7684\u5751\n\n1. **\u53EA\u770B\u73B0\u8C61\u5C31\u52A8\u624B**\uFF1A\u5148\u590D\u73B0\u5E76\u786E\u8BA4\u5F71\u54CD\u8303\u56F4\u3002\n2. **\u628A\u5F02\u5E38\u541E\u6389**\uFF1A\u5931\u8D25\u8DEF\u5F84\u5FC5\u987B\u6709\u65E5\u5FD7\u6216\u660E\u786E\u62A5\u9519\u3002\n3. **\u4FEE\u5B8C\u4E0D\u590D\u76D8**\uFF1A\u8865\u4E00\u6761\u56DE\u5F52\u9A8C\u8BC1\uFF0C\u907F\u514D\u540C\u6837\u7684\u5751\u518D\u8E29\u4E00\u6B21\u3002\n\n## \u6BCF\u6B21\u52A8\u624B\u524D\n\n- \u67E5\u4E00\u904D\u6700\u8FD1\u53D8\u66F4\u4E0E\u5DF2\u77E5\u95EE\u9898\u3002\n- \u4FEE\u6539\u540E\u8FD0\u884C\u6700\u5C0F\u76F8\u5173\u9A8C\u8BC1\u3002\n"
    }
  },
  {
    key: "onboarding",
    name: "\u5FEB\u901F\u4E0A\u624B",
    english: "GET STARTED",
    badge: "\u65B0\u4EBA\u843D\u5730",
    icon: "sparkle",
    tone: "violet",
    desc: "\u7ED9\u7B2C\u4E00\u6B21\u63A5\u89E6\u9879\u76EE\u7684\u540C\u4F34\uFF1A\u6700\u5C0F\u80CC\u666F\u3001\u7B2C\u4E00\u6761\u547D\u4EE4\u548C\u6C42\u52A9\u65B9\u5F0F\u3002",
    draft: {
      id: "",
      title: "\u9879\u76EE\u5FEB\u901F\u4E0A\u624B",
      summary: "\u65B0\u540C\u4F34\u7B2C\u4E00\u6B21\u63A5\u89E6\u9879\u76EE\u65F6\uFF0C\u5148\u770B\u4EC0\u4E48\u3001\u5148\u8DD1\u4EC0\u4E48\u3001\u5361\u4F4F\u65F6\u627E\u8C01\u3002",
      category: "onboarding",
      priority: "recommended",
      activation: "matching",
      owner: "",
      tags: ["\u4E0A\u624B", "Onboarding"],
      workspaces: ["**"],
      checks: ["\u80FD\u8BF4\u51FA\u9879\u76EE\u89E3\u51B3\u7684\u6838\u5FC3\u95EE\u9898\u4E0E\u4E3B\u8981\u76EE\u5F55\u804C\u8D23", "\u80FD\u5728\u672C\u5730\u8DD1\u8D77\u6700\u5C0F\u9A8C\u8BC1\u5E76\u770B\u61C2\u8F93\u51FA", "\u77E5\u9053\u5361\u4F4F\u65F6\u5728\u54EA\u91CC\u8BB0\u5F55\u95EE\u9898\u3001\u627E\u8C01\u786E\u8BA4"],
      rule: "\u63A5\u5230\u65B0\u4EFB\u52A1\u5148\u8BFB README \u4E0E\u6700\u8FD1\u4E00\u6B21\u53D8\u66F4\u8BB0\u5F55\uFF0C\u518D\u52A8\u624B\uFF1B\u4E0D\u786E\u5B9A\u5C31\u8BB0\u5F55\u95EE\u9898\u5E76\u63D0\u95EE\u3002",
      version: "1.0.0",
      body: "# \u9879\u76EE\u5FEB\u901F\u4E0A\u624B\n\n## \u7B2C\u4E00\u6B21\u6253\u5F00\u9879\u76EE\n\n1. \u8BFB README \u7684\u300C\u8FD9\u662F\u4EC0\u4E48\u300D\u4E0E\u300C\u5982\u4F55\u8FD0\u884C\u300D\u3002\n2. \u627E\u5230\u4F60\u63A5\u4E0B\u6765\u8981\u6539\u7684\u76EE\u5F55\uFF0C\u5148\u8BFB\u9644\u8FD1\u7684\u4E00\u7BC7\u73B0\u6709\u89C4\u8303\u3002\n3. \u8DD1\u4E00\u6B21\u6700\u5C0F\u9A8C\u8BC1\uFF0C\u786E\u8BA4\u73AF\u5883\u53EF\u7528\u3002\n\n## \u9047\u5230\u95EE\u9898\n\n- \u5148\u5728\u56E2\u961F\u89C4\u8303\u91CC\u641C\u7D22\u5173\u952E\u8BCD\u3002\n- \u4ECD\u7136\u5361\u4F4F\uFF0C\u5C31\u628A\u590D\u73B0\u6B65\u9AA4\u4E0E\u5DF2\u5C1D\u8BD5\u7684\u65B9\u6CD5\u5199\u8FDB\u63D0\u95EE\u3002\n\n## \u63A8\u8350\u7684\u7B2C\u4E00\u6761\u547D\u4EE4\n\n- \u8BF7\u66FF\u6362\u6210\u9879\u76EE\u771F\u5B9E\u7684\u5B89\u88C5\u4E0E\u9A8C\u8BC1\u547D\u4EE4\u3002\n"
    }
  }
];
function splitTags(value) {
  return String(value || "").split(/[,，\n]/).map((item) => item.trim()).filter(Boolean);
}
function formFromDraft(draft) {
  const source = draft || {};
  return {
    id: source.id || "",
    title: source.title || "",
    summary: source.summary || "",
    category: source.category || "",
    priority: PRIORITIES[source.priority] ? source.priority : "recommended",
    activation: LANES[source.activation] ? source.activation : "manual",
    owner: source.owner || "",
    tags: Array.isArray(source.tags) ? source.tags.join(", ") : "",
    workspaces: Array.isArray(source.workspaces) ? [...source.workspaces] : [],
    checks: Array.isArray(source.checks) ? [...source.checks] : [],
    rule: source.rule || "",
    version: source.version || "1.0.0",
    body: source.body || ""
  };
}
function formKeyOf(form) {
  return JSON.stringify(form);
}
function payloadFromForm(form, sourcePath) {
  return {
    id: form.id,
    title: form.title,
    summary: form.summary,
    category: form.category,
    priority: form.priority,
    activation: form.activation,
    owner: form.owner,
    tags: splitTags(form.tags),
    workspaces: form.workspaces.map((item) => item.trim()).filter(Boolean),
    checks: form.checks.map((item) => item.trim()).filter(Boolean),
    rule: form.rule,
    version: form.version,
    body: form.body,
    ...sourcePath ? { sourcePath } : {}
  };
}
function statusOf(draft) {
  if (!draft?.proposal) {
    return { key: "local", filter: "local", label: "\u672C\u5730\u8349\u7A3F", tone: "cyan", step: 1 };
  }
  const number = Number(draft.proposal.number) || 0;
  const state = draft.proposal.state || "open";
  if (state === "merged") return { key: "merged", filter: "merged", label: `PR #${number} \u5DF2\u5408\u5E76`, tone: "mint", step: 4 };
  if (state === "closed") return { key: "closed", filter: "closed", label: `PR #${number} \u5DF2\u5173\u95ED`, tone: "rose", step: 1 };
  return { key: "open", filter: "open", label: `PR #${number} \u5BA1\u6838\u4E2D`, tone: "amber", step: 3 };
}
function defaultProposalTitle(draft, action) {
  const verb = action === "create" ? "\u65B0\u589E" : action === "rename" ? "\u91CD\u547D\u540D" : "\u66F4\u65B0";
  return `docs(onboard): ${verb}\u300C${draft?.title || "\u672A\u547D\u540D\u89C4\u8303"}\u300D(${draft?.id || "id"})`;
}
function FieldMessages({ field, errors, warnings }) {
  const errs = (errors || []).filter((entry) => entry.field === field);
  const warns = (warnings || []).filter((entry) => entry.field === field);
  if (!errs.length && !warns.length) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-fieldmessages", children: [
    errs.map((entry, index) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "ob-fieldmessage is-error", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "alert", size: 13 }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: entry.message })
    ] }, `error-${index}`)),
    warns.map((entry, index) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "ob-fieldmessage is-warn", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "info", size: 13 }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: entry.message })
    ] }, `warn-${index}`))
  ] });
}
function ListEditor({ label, items, onChange, placeholder, addLabel, emptyHint, maxItems = 24, maxLength = 180 }) {
  const list = Array.isArray(items) ? items : [];
  const update = (index, value) => onChange(list.map((item, position) => position === index ? value : item));
  const remove = (index) => onChange(list.filter((_, position) => position !== index));
  const add = () => {
    if (list.length < maxItems) onChange([...list, ""]);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-listeditor", children: [
    list.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "ob-listeditor__empty", children: emptyHint }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ob-listeditor__rows", children: list.map((value, index) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-listeditor__row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-listeditor__num", "aria-hidden": "true", children: String(index + 1).padStart(2, "0") }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        "input",
        {
          type: "text",
          className: "ob-input ob-listeditor__input",
          value,
          maxLength,
          placeholder,
          "aria-label": `${label}\u7B2C ${index + 1} \u9879`,
          onChange: (event) => update(index, event.target.value)
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        "button",
        {
          type: "button",
          className: "ob-iconbtn ob-listeditor__remove",
          "aria-label": `\u5220\u9664${label}\u7B2C ${index + 1} \u9879`,
          title: "\u5220\u9664\u8FD9\u4E00\u9879",
          onClick: () => remove(index),
          children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "close", size: 15 })
        }
      )
    ] }, index)) }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-listeditor__foot", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "ob-btn ob-btn--ghost ob-btn--sm ob-listeditor__add", onClick: add, disabled: list.length >= maxItems, children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "plus", size: 14 }),
        addLabel
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-listeditor__count", children: [
        list.length,
        " / ",
        maxItems
      ] })
    ] })
  ] });
}
function AuthoringView({ data, now, call, mutate, pushToast, openStandard, registerLeaveGuard, portalRootRef }) {
  const drafts = (0, import_react6.useMemo)(() => Array.isArray(data?.drafts) ? data.drafts : [], [data?.drafts]);
  const standards2 = (0, import_react6.useMemo)(() => Array.isArray(data?.standards) ? data.standards : [], [data?.standards]);
  const repository = data?.repository || {};
  const [filter, setFilter] = (0, import_react6.useState)("all");
  const [selectedLocalId, setSelectedLocalId] = (0, import_react6.useState)(null);
  const [startOpen, setStartOpen] = (0, import_react6.useState)(false);
  const [startTab, setStartTab] = (0, import_react6.useState)("templates");
  const [reviseQuery, setReviseQuery] = (0, import_react6.useState)("");
  const [form, setForm] = (0, import_react6.useState)(null);
  const [baselineKey, setBaselineKey] = (0, import_react6.useState)("");
  const [mode, setMode] = (0, import_react6.useState)("edit");
  const [busy, setBusy] = (0, import_react6.useState)(null);
  const [check, setCheck] = (0, import_react6.useState)(null);
  const [submitOpen, setSubmitOpen] = (0, import_react6.useState)(false);
  const [submitTitle, setSubmitTitle] = (0, import_react6.useState)("");
  const [submitDescription, setSubmitDescription] = (0, import_react6.useState)("");
  const [deleteArm, setDeleteArm] = (0, import_react6.useState)(false);
  const [conflict, setConflict] = (0, import_react6.useState)(null);
  const [remoteChanged, setRemoteChanged] = (0, import_react6.useState)(false);
  const formRef = (0, import_react6.useRef)(null);
  const baselineRef = (0, import_react6.useRef)("");
  const syncedRef = (0, import_react6.useRef)({ localId: null, updatedAt: "" });
  const errorSummaryRef = (0, import_react6.useRef)(null);
  const submitRef = (0, import_react6.useRef)(null);
  const submitTriggerRef = (0, import_react6.useRef)(null);
  const prTitleRef = (0, import_react6.useRef)(null);
  const deleteDialogRef = (0, import_react6.useRef)(null);
  const deleteKeepRef = (0, import_react6.useRef)(null);
  const inspectorRef = (0, import_react6.useRef)(null);
  const proposalRef = (0, import_react6.useRef)(null);
  const counts = (0, import_react6.useMemo)(() => {
    const result = { all: drafts.length, local: 0, open: 0, merged: 0, closed: 0 };
    drafts.forEach((draft) => {
      const key = statusOf(draft).key;
      result[key] = (result[key] || 0) + 1;
    });
    return result;
  }, [drafts]);
  const filteredDrafts = (0, import_react6.useMemo)(
    () => filter === "all" ? drafts : drafts.filter((draft) => statusOf(draft).filter === filter),
    [drafts, filter]
  );
  const activeDraft = filteredDrafts.find((draft) => draft.localId === selectedLocalId) || filteredDrafts[0] || null;
  const activeStatus = activeDraft ? statusOf(activeDraft) : null;
  const pr = activeDraft?.proposal || null;
  const formKey = form ? formKeyOf(form) : "";
  const editorDirty = Boolean(form && activeDraft && formKey !== baselineKey);
  const atMax = drafts.length >= MAX_DRAFTS;
  const showComposer = startOpen || drafts.length === 0;
  const showEditor = !showComposer && Boolean(activeDraft);
  const checkFresh = Boolean(check && activeDraft && check.localId === activeDraft.localId && check.key === formKey);
  const staleCheck = Boolean(check && !checkFresh);
  const errors = checkFresh ? check.errors || [] : [];
  const warnings = checkFresh ? check.warnings || [] : [];
  const submitDialogOpen = Boolean(submitOpen && activeDraft);
  const deleteDialogOpen = Boolean(deleteArm && activeDraft);
  useModalFocus({
    containerRef: submitRef,
    initialFocusRef: prTitleRef,
    returnFocusRef: submitTriggerRef,
    onClose: closeSubmitDialog,
    active: submitDialogOpen,
    id: "authoring-submit"
  });
  useModalFocus({
    containerRef: deleteDialogRef,
    initialFocusRef: deleteKeepRef,
    onClose: closeDeleteDialog,
    active: deleteDialogOpen,
    id: "authoring-delete"
  });
  (0, import_react6.useEffect)(() => {
    if (typeof registerLeaveGuard !== "function") return void 0;
    registerLeaveGuard(() => !editorDirty);
    return () => registerLeaveGuard(null);
  }, [editorDirty, registerLeaveGuard]);
  (0, import_react6.useEffect)(() => {
    if (!editorDirty) return void 0;
    const onBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [editorDirty]);
  formRef.current = form;
  baselineRef.current = baselineKey;
  const reviseStandards = (0, import_react6.useMemo)(() => {
    const raw = reviseQuery.trim().toLowerCase();
    if (!raw) return standards2;
    const tokens = raw.split(/\s+/).filter(Boolean);
    return standards2.filter((standard) => {
      const haystack = [standard.title, standard.id, standard.category, standard.owner, standard.sourcePath, ...standard.tags || []].join(" ").toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
  }, [standards2, reviseQuery]);
  function adoptDraft(draft, { resetUi = false } = {}) {
    const next = formFromDraft(draft);
    syncedRef.current = { localId: draft.localId, updatedAt: draft.updatedAt || "" };
    setForm(next);
    setBaselineKey(formKeyOf(next));
    setConflict(null);
    setRemoteChanged(false);
    if (resetUi) {
      setMode("edit");
      setCheck(null);
      setSubmitOpen(false);
      setDeleteArm(false);
    }
  }
  (0, import_react6.useEffect)(() => {
    if (!activeDraft) {
      if (syncedRef.current.localId !== null) {
        syncedRef.current = { localId: null, updatedAt: "" };
        setForm(null);
        setBaselineKey("");
        setCheck(null);
        setSubmitOpen(false);
        setDeleteArm(false);
        setMode("edit");
        setConflict(null);
        setRemoteChanged(false);
      }
      return;
    }
    const previous = syncedRef.current;
    if (previous.localId !== activeDraft.localId) {
      adoptDraft(activeDraft, { resetUi: true });
      return;
    }
    if ((activeDraft.updatedAt || "") !== (previous.updatedAt || "")) {
      const currentForm = formRef.current;
      const dirtyNow = Boolean(currentForm && formKeyOf(currentForm) !== baselineRef.current);
      if (!dirtyNow) {
        adoptDraft(activeDraft);
        setRemoteChanged(false);
        setConflict(null);
        setCheck((previousCheck) => {
          const next = formFromDraft(activeDraft);
          return previousCheck && previousCheck.key === formKeyOf(next) ? previousCheck : null;
        });
      } else {
        setRemoteChanged(true);
      }
    }
  }, [activeDraft?.localId, activeDraft?.updatedAt]);
  function baseUpdatedAtFor(localId) {
    const synced = syncedRef.current;
    if (synced.localId === localId) return synced.updatedAt || "";
    return activeDraft?.localId === localId ? activeDraft.updatedAt || "" : "";
  }
  function isConflict(error) {
    return error?.code === "draft-conflict";
  }
  function closeSubmitDialog() {
    if (busy === "submit") return;
    setSubmitOpen(false);
  }
  function closeDeleteDialog() {
    if (busy === "delete") return;
    setDeleteArm(false);
  }
  function scrollToElement(ref) {
    window.setTimeout(() => {
      try {
        ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } catch {
      }
    }, 80);
  }
  function guardDirty(actionLabel) {
    if (!editorDirty) return true;
    pushToast({
      kind: "info",
      title: "\u5148\u4FDD\u5B58\u6216\u64A4\u9500\u5F53\u524D\u4FEE\u6539",
      message: `\u5F53\u524D\u8349\u7A3F\u6709\u672A\u4FDD\u5B58\u7684\u4FEE\u6539\uFF1B${actionLabel}\u524D\u8BF7\u5148\u4FDD\u5B58\uFF0C\u6216\u70B9\u300C\u64A4\u9500\u300D\u56DE\u5230\u4E0A\u6B21\u4FDD\u5B58\u7684\u7248\u672C\u3002`
    });
    return false;
  }
  function updateForm(patch) {
    setForm((previous) => previous ? { ...previous, ...patch } : previous);
    if (submitOpen) setSubmitOpen(false);
    if (deleteArm) setDeleteArm(false);
  }
  function openComposer(tab) {
    if (busy) return;
    if (!guardDirty("\u65B0\u5EFA\u6216\u4FEE\u8BA2\u8349\u7A3F")) return;
    if (atMax) {
      pushToast({ kind: "info", title: "\u8349\u7A3F\u7BB1\u5DF2\u6EE1", message: `\u6700\u591A\u4FDD\u7559 ${MAX_DRAFTS} \u7BC7\u8349\u7A3F\uFF0C\u8BF7\u5148\u5220\u9664\u4E0D\u7528\u7684\u8349\u7A3F\u3002` });
      return;
    }
    setStartOpen(true);
    setStartTab(tab === "revise" ? "revise" : "templates");
    setReviseQuery("");
    setSubmitOpen(false);
    setDeleteArm(false);
  }
  function closeComposer() {
    if (busy) return;
    setStartOpen(false);
    setReviseQuery("");
  }
  function selectDraft(localId) {
    if (busy) return;
    if (activeDraft?.localId === localId) {
      if (startOpen) setStartOpen(false);
      return;
    }
    if (!guardDirty("\u5207\u6362\u8349\u7A3F")) return;
    setStartOpen(false);
    setSubmitOpen(false);
    setDeleteArm(false);
    setSelectedLocalId(localId);
  }
  function setFilterSafe(key) {
    if (busy || key === filter) return;
    if (editorDirty && activeDraft) {
      const nextList = key === "all" ? drafts : drafts.filter((draft) => statusOf(draft).filter === key);
      if (!nextList.some((draft) => draft.localId === activeDraft.localId)) {
        pushToast({
          kind: "info",
          title: "\u5148\u4FDD\u5B58\u6216\u64A4\u9500\u5F53\u524D\u4FEE\u6539",
          message: "\u5207\u6362\u5230\u8FD9\u4E2A\u7B5B\u9009\u4F1A\u79BB\u5F00\u5F53\u524D\u8349\u7A3F\uFF1B\u8BF7\u5148\u4FDD\u5B58\u6216\u64A4\u9500\u672A\u4FDD\u5B58\u7684\u4FEE\u6539\u3002"
        });
        return;
      }
    }
    setFilter(key);
  }
  async function createDraft(payload, busyKey, successTitle, successMessage) {
    const previousIds = new Set(drafts.map((draft) => draft.localId));
    const snapshot = await mutate(() => call("saveDraft", { request: { draft: payload } }));
    const list = Array.isArray(snapshot?.drafts) ? snapshot.drafts : [];
    const saved = list.find((draft) => !previousIds.has(draft.localId)) || list[0] || null;
    if (!saved) throw new Error("\u8349\u7A3F\u5DF2\u4FDD\u5B58\uFF0C\u4F46\u672A\u80FD\u4ECE\u5BBF\u4E3B\u72B6\u6001\u4E2D\u5B9A\u4F4D\u5B83\u3002\u8BF7\u7A0D\u540E\u5237\u65B0\u3002");
    setFilter("all");
    setStartOpen(false);
    setSubmitOpen(false);
    setDeleteArm(false);
    setSelectedLocalId(saved.localId);
    adoptDraft(saved, { resetUi: true });
    pushToast({ kind: "success", title: successTitle, message: successMessage });
  }
  async function createFromTemplate(template) {
    if (busy) return;
    if (atMax) {
      pushToast({ kind: "info", title: "\u8349\u7A3F\u7BB1\u5DF2\u6EE1", message: `\u6700\u591A\u4FDD\u7559 ${MAX_DRAFTS} \u7BC7\u8349\u7A3F\uFF0C\u8BF7\u5148\u5220\u9664\u4E0D\u7528\u7684\u8349\u7A3F\u3002` });
      return;
    }
    if (!guardDirty("\u521B\u5EFA\u8349\u7A3F")) return;
    const payload = {
      ...template.draft,
      tags: [...template.draft.tags],
      workspaces: [...template.draft.workspaces],
      checks: [...template.draft.checks]
    };
    setBusy(`create:${template.key}`);
    try {
      await createDraft(
        payload,
        `create:${template.key}`,
        "\u8349\u7A3F\u5DF2\u521B\u5EFA",
        "\u73B0\u5728\u5F00\u59CB\u7F16\u8F91\u3002\u5B83\u4E0D\u4F1A\u5F71\u54CD\u7EBF\u4E0A\uFF0C\u76F4\u5230\u4F60\u63D0\u4EA4 PR \u5E76\u88AB\u5408\u5E76\u3002"
      );
    } catch (error) {
      pushToast({ kind: "error", title: "\u521B\u5EFA\u8349\u7A3F\u5931\u8D25", message: error?.message || "\u8BF7\u7A0D\u540E\u91CD\u8BD5" });
    } finally {
      setBusy(null);
    }
  }
  async function reviseStandard(standard) {
    if (busy) return;
    if (!guardDirty("\u6253\u5F00\u4FEE\u8BA2\u8349\u7A3F")) return;
    const existing = drafts.find((draft) => draft.sourcePath && draft.sourcePath === standard.sourcePath);
    if (existing) {
      setFilter("all");
      setStartOpen(false);
      setSubmitOpen(false);
      setDeleteArm(false);
      setSelectedLocalId(existing.localId);
      pushToast({ kind: "info", title: "\u5DF2\u6253\u5F00\u73B0\u6709\u8349\u7A3F", message: `\u300C${standard.title}\u300D\u5DF2\u7ECF\u6709\u4E00\u7BC7\u672C\u5730\u8349\u7A3F\uFF0C\u7EE7\u7EED\u7F16\u8F91\u5373\u53EF\u3002` });
      return;
    }
    if (atMax) {
      pushToast({ kind: "info", title: "\u8349\u7A3F\u7BB1\u5DF2\u6EE1", message: `\u6700\u591A\u4FDD\u7559 ${MAX_DRAFTS} \u7BC7\u8349\u7A3F\uFF0C\u8BF7\u5148\u5220\u9664\u4E0D\u7528\u7684\u8349\u7A3F\u3002` });
      return;
    }
    const payload = {
      id: standard.id,
      title: standard.title,
      summary: standard.summary || "",
      category: standard.category || "",
      priority: standard.priority || "recommended",
      activation: standard.activation || "manual",
      owner: standard.owner || "",
      tags: [...standard.tags || []],
      workspaces: [...standard.workspaces || standard.match?.workspaces || []],
      checks: [...standard.checks || []],
      rule: standard.rule || "",
      version: standard.version || "1.0.0",
      body: standard.body || "",
      sourcePath: standard.sourcePath
    };
    setBusy(`revise:${standard.id}`);
    try {
      await createDraft(
        payload,
        `revise:${standard.id}`,
        "\u5DF2\u590D\u5236\u4E3A\u4FEE\u8BA2\u8349\u7A3F",
        `\u5DF2\u5173\u8054\u6E90\u6587\u4EF6 ${standard.sourcePath || standard.id}\uFF1B\u6539\u52A8\u4F1A\u4EE5\u66F4\u65B0 PR \u7684\u5F62\u5F0F\u63D0\u4EA4\u3002`
      );
    } catch (error) {
      pushToast({ kind: "error", title: "\u65E0\u6CD5\u521B\u5EFA\u4FEE\u8BA2\u8349\u7A3F", message: error?.message || "\u8BF7\u7A0D\u540E\u91CD\u8BD5" });
    } finally {
      setBusy(null);
    }
  }
  async function persistForm() {
    const baseUpdatedAt = baseUpdatedAtFor(activeDraft.localId);
    const snapshot = await mutate(() => call("saveDraft", {
      request: {
        localId: activeDraft.localId,
        baseUpdatedAt,
        draft: payloadFromForm(form, activeDraft.sourcePath)
      }
    }));
    const saved = (Array.isArray(snapshot?.drafts) ? snapshot.drafts : []).find((draft) => draft.localId === activeDraft.localId);
    if (!saved) throw new Error("\u8349\u7A3F\u5DF2\u63D0\u4EA4\uFF0C\u4F46\u672A\u80FD\u4ECE\u5BBF\u4E3B\u72B6\u6001\u4E2D\u786E\u8BA4\u4FDD\u5B58\u7ED3\u679C\u3002");
    adoptDraft(saved);
    return saved;
  }
  async function handleSave() {
    if (busy || !activeDraft || !form) return;
    if (!editorDirty) {
      pushToast({ kind: "info", title: "\u6CA1\u6709\u9700\u8981\u4FDD\u5B58\u7684\u4FEE\u6539", message: "\u5F53\u524D\u8349\u7A3F\u4E0E\u4E0A\u6B21\u4FDD\u5B58\u7684\u7248\u672C\u4E00\u81F4\u3002" });
      return;
    }
    setBusy("save");
    try {
      const saved = await persistForm();
      const savedKey = formKeyOf(formFromDraft(saved));
      setCheck((previous) => previous && previous.key === savedKey ? previous : null);
      setSubmitOpen(false);
      setDeleteArm(false);
      pushToast({ kind: "success", title: "\u8349\u7A3F\u5DF2\u4FDD\u5B58", message: "\u53EA\u4FDD\u5B58\u5728\u672C\u673A\uFF0C\u5C1A\u672A\u5199\u5165 GitHub\u3002" });
    } catch (error) {
      if (isConflict(error)) {
        setConflict(error.message || "\u8FD9\u7BC7\u8349\u7A3F\u5DF2\u5728\u53E6\u4E00\u4E2A\u7A97\u53E3\u88AB\u66F4\u65B0\uFF0C\u4FDD\u5B58\u5DF2\u53D6\u6D88\u3002");
        pushToast({ kind: "error", title: "\u8349\u7A3F\u5DF2\u5728\u5176\u4ED6\u7A97\u53E3\u66F4\u65B0", message: error.message || "\u4FDD\u5B58\u5DF2\u53D6\u6D88\uFF0C\u4EE5\u514D\u8986\u76D6\u5BF9\u65B9\u7684\u4FEE\u6539\u3002" });
      } else {
        pushToast({ kind: "error", title: "\u4FDD\u5B58\u5931\u8D25", message: error?.message || "\u8BF7\u7A0D\u540E\u91CD\u8BD5" });
      }
    } finally {
      setBusy(null);
    }
  }
  async function handleValidate() {
    if (busy || !activeDraft || !form) return;
    const key = formKey;
    setBusy("validate");
    try {
      const result = await call("validateDraft", {
        request: { localId: activeDraft.localId, draft: payloadFromForm(form, activeDraft.sourcePath) }
      });
      setCheck({ ...result, localId: activeDraft.localId, key });
      if (!result.ok) {
        setMode("edit");
        setSubmitOpen(false);
        scrollToElement(errorSummaryRef);
      }
    } catch (error) {
      setCheck({
        ok: false,
        errors: [{ field: "general", message: error?.message || "\u6821\u9A8C\u8BF7\u6C42\u5931\u8D25" }],
        warnings: [],
        targetPath: null,
        action: null,
        localId: activeDraft.localId,
        key
      });
      setMode("edit");
      setSubmitOpen(false);
      scrollToElement(errorSummaryRef);
      pushToast({ kind: "error", title: "\u6821\u9A8C\u5931\u8D25", message: error?.message || "\u8BF7\u7A0D\u540E\u91CD\u8BD5" });
    } finally {
      setBusy(null);
    }
  }
  async function prepareSubmit() {
    if (busy || !activeDraft || !form) return;
    if (pr?.state === "open") {
      pushToast({ kind: "info", title: "\u5F53\u524D PR \u8FD8\u5728\u8BC4\u5BA1\u4E2D", message: `PR #${pr.number} \u5408\u5E76\u6216\u5173\u95ED\u540E\u518D\u63D0\u4EA4\u65B0\u7684\u6539\u52A8\uFF1B\u4E5F\u53EF\u4EE5\u5148\u5237\u65B0 PR \u72B6\u6001\u3002` });
      return;
    }
    setBusy("prepare");
    let savedDraft = activeDraft;
    let nextForm = form;
    let nextKey = formKey;
    try {
      if (editorDirty) {
        const saved = await persistForm();
        savedDraft = saved;
        nextForm = formFromDraft(saved);
        nextKey = formKeyOf(nextForm);
      }
      const payload = payloadFromForm(nextForm, savedDraft.sourcePath);
      const result = await call("validateDraft", {
        request: { localId: savedDraft.localId, draft: payload }
      });
      setCheck({ ...result, localId: savedDraft.localId, key: nextKey });
      if (!result.ok) {
        setSubmitOpen(false);
        setMode("edit");
        scrollToElement(errorSummaryRef);
        return;
      }
      setSubmitTitle(defaultProposalTitle(savedDraft, result.action));
      setSubmitDescription("");
      setSubmitOpen(true);
      setMode("edit");
      scrollToElement(submitRef);
    } catch (error) {
      setSubmitOpen(false);
      setMode("edit");
      if (isConflict(error)) {
        setConflict(error.message || "\u8FD9\u7BC7\u8349\u7A3F\u5DF2\u5728\u53E6\u4E00\u4E2A\u7A97\u53E3\u88AB\u66F4\u65B0\uFF0C\u63D0\u4EA4\u5DF2\u53D6\u6D88\u3002");
        setCheck(null);
        pushToast({ kind: "error", title: "\u8349\u7A3F\u5DF2\u5728\u5176\u4ED6\u7A97\u53E3\u66F4\u65B0", message: error.message || "\u63D0\u4EA4\u5DF2\u53D6\u6D88\uFF0C\u4EE5\u514D\u8986\u76D6\u5BF9\u65B9\u7684\u4FEE\u6539\u3002" });
      } else {
        setCheck({
          ok: false,
          errors: [{ field: "general", message: error?.message || "\u63D0\u4EA4\u524D\u6821\u9A8C\u5931\u8D25" }],
          warnings: [],
          targetPath: null,
          action: null,
          localId: savedDraft.localId,
          key: nextKey
        });
        scrollToElement(errorSummaryRef);
        pushToast({ kind: "error", title: "\u63D0\u4EA4\u524D\u6821\u9A8C\u672A\u901A\u8FC7", message: error?.message || "\u8BF7\u7A0D\u540E\u91CD\u8BD5" });
      }
    } finally {
      setBusy(null);
    }
  }
  async function confirmSubmit() {
    if (busy || !activeDraft) return;
    const localId = activeDraft.localId;
    setBusy("submit");
    try {
      const snapshot = await mutate(() => call("submitDraft", {
        request: { localId, baseUpdatedAt: baseUpdatedAtFor(localId), title: submitTitle, description: submitDescription }
      }));
      const updated = (Array.isArray(snapshot?.drafts) ? snapshot.drafts : []).find((draft) => draft.localId === localId) || null;
      if (updated) adoptDraft(updated);
      setSubmitOpen(false);
      scrollToElement(proposalRef);
      setCheck((previous) => updated && previous && previous.key === formKeyOf(formFromDraft(updated)) ? previous : previous);
      const number = updated?.proposal?.number;
      pushToast({
        kind: "success",
        title: "Pull Request \u5DF2\u521B\u5EFA",
        message: number ? `PR #${number} \u6B63\u5728\u7B49\u5F85\u8BC4\u5BA1\uFF1B\u5408\u5E76\u540E\uFF0C\u4E0B\u4E00\u8F6E\u540C\u6B65\u4F1A\u628A\u5B83\u5E26\u5230\u6BCF\u4E2A\u4EBA\u7684\u4E0A\u4E0B\u6587\u3002` : "PR \u5DF2\u521B\u5EFA\uFF0C\u6B63\u5728\u7B49\u5F85\u8BC4\u5BA1\u3002"
      });
    } catch (error) {
      if (isConflict(error)) {
        setConflict(error.message || "\u8FD9\u7BC7\u8349\u7A3F\u5DF2\u5728\u53E6\u4E00\u4E2A\u7A97\u53E3\u88AB\u66F4\u65B0\uFF0C\u63D0\u4EA4\u5DF2\u53D6\u6D88\u3002");
        setSubmitOpen(false);
        setCheck(null);
        pushToast({ kind: "error", title: "\u8349\u7A3F\u5DF2\u5728\u5176\u4ED6\u7A97\u53E3\u66F4\u65B0", message: error.message || "\u63D0\u4EA4\u5DF2\u53D6\u6D88\uFF0C\u4EE5\u514D\u8986\u76D6\u5BF9\u65B9\u7684\u4FEE\u6539\u3002" });
      } else {
        pushToast({ kind: "error", title: "\u521B\u5EFA PR \u5931\u8D25", message: error?.message || "\u8BF7\u7A0D\u540E\u91CD\u8BD5" });
      }
      try {
        const snapshot = await mutate(() => call("status"));
        const updated = (Array.isArray(snapshot?.drafts) ? snapshot.drafts : []).find((draft) => draft.localId === localId) || null;
        if (updated?.proposal?.state === "open") {
          adoptDraft(updated);
          setSubmitOpen(false);
        }
      } catch {
      }
    } finally {
      setBusy(null);
    }
  }
  async function refreshProposal() {
    if (busy || !activeDraft?.proposal) return;
    const localId = activeDraft.localId;
    setBusy("refresh");
    try {
      const snapshot = await mutate(() => call("refreshProposal", { request: { localId } }));
      const updated = (Array.isArray(snapshot?.drafts) ? snapshot.drafts : []).find((draft) => draft.localId === localId) || null;
      if (updated && !editorDirty) adoptDraft(updated);
      const state = updated?.proposal?.state;
      const number = updated?.proposal?.number;
      if (state === "merged") {
        pushToast({ kind: "success", title: `PR #${number} \u5DF2\u5408\u5E76`, message: "\u5B83\u4F1A\u5728\u4E0B\u4E00\u8F6E\u540C\u6B65\u540E\u8FDB\u5165\u56E2\u961F\u89C4\u8303\u5E93\u4E0E\u4E0A\u4E0B\u6587\u3002" });
      } else if (state === "closed") {
        pushToast({ kind: "info", title: `PR #${number} \u5DF2\u5173\u95ED`, message: "\u8349\u7A3F\u4ECD\u5728\u672C\u5730\uFF1B\u8C03\u6574\u540E\u53EF\u4EE5\u518D\u6B21\u63D0\u4EA4 PR\u3002" });
      } else {
        pushToast({ kind: "info", title: "PR \u4ECD\u5728\u8BC4\u5BA1\u4E2D", message: "\u8BC4\u5BA1\u610F\u89C1\u53EF\u4EE5\u76F4\u63A5\u5728 GitHub \u4E0A\u67E5\u770B\u4E0E\u8BA8\u8BBA\u3002" });
      }
    } catch (error) {
      pushToast({ kind: "error", title: "PR \u72B6\u6001\u5237\u65B0\u5931\u8D25", message: error?.message || "\u8BF7\u7A0D\u540E\u91CD\u8BD5" });
    } finally {
      setBusy(null);
    }
  }
  async function confirmDelete() {
    if (busy || !activeDraft) return;
    const localId = activeDraft.localId;
    const openNumber = activeDraft.proposal?.state === "open" ? activeDraft.proposal.number : null;
    setBusy("delete");
    try {
      const snapshot = await mutate(() => call("deleteDraft", { request: { localId, baseUpdatedAt: baseUpdatedAtFor(localId) } }));
      const remaining = (Array.isArray(snapshot?.drafts) ? snapshot.drafts : []).filter((draft) => draft.localId !== localId);
      setDeleteArm(false);
      setStartOpen(false);
      setSubmitOpen(false);
      const next = remaining[0] || null;
      if (next) {
        setSelectedLocalId(next.localId);
        adoptDraft(next, { resetUi: true });
      } else {
        setSelectedLocalId(null);
        syncedRef.current = { localId: null, updatedAt: "" };
        setForm(null);
        setBaselineKey("");
        setCheck(null);
        setMode("edit");
      }
      pushToast({
        kind: "success",
        title: "\u8349\u7A3F\u5DF2\u5220\u9664",
        message: openNumber ? `PR #${openNumber} \u4ECD\u4FDD\u7559\u5728 GitHub \u4E0A\uFF0C\u4E0D\u53D7\u5F71\u54CD\u3002` : "\u8FD9\u7BC7\u8349\u7A3F\u5DF2\u4ECE\u672C\u5730\u8349\u7A3F\u7BB1\u79FB\u9664\u3002"
      });
    } catch (error) {
      if (isConflict(error)) {
        setDeleteArm(false);
        setConflict(error.message || "\u8FD9\u7BC7\u8349\u7A3F\u5DF2\u5728\u53E6\u4E00\u4E2A\u7A97\u53E3\u88AB\u66F4\u65B0\uFF0C\u5220\u9664\u5DF2\u53D6\u6D88\u3002");
        pushToast({ kind: "error", title: "\u8349\u7A3F\u5DF2\u5728\u5176\u4ED6\u7A97\u53E3\u66F4\u65B0", message: error.message || "\u5220\u9664\u5DF2\u53D6\u6D88\uFF0C\u4EE5\u514D\u8BEF\u5220\u65B0\u4FEE\u6539\u3002" });
      } else {
        pushToast({ kind: "error", title: "\u5220\u9664\u5931\u8D25", message: error?.message || "\u8BF7\u7A0D\u540E\u91CD\u8BD5" });
      }
    } finally {
      setBusy(null);
    }
  }
  function handleRevert() {
    if (!activeDraft || busy) return;
    adoptDraft(activeDraft);
    setCheck(null);
    setSubmitOpen(false);
    setDeleteArm(false);
    pushToast({ kind: "info", title: "\u5DF2\u64A4\u9500\u672A\u4FDD\u5B58\u7684\u4FEE\u6539", message: "\u5DF2\u56DE\u5230\u4E0A\u6B21\u4FDD\u5B58\u7684\u7248\u672C\u3002" });
  }
  async function reloadLatestDraft() {
    if (busy || !activeDraft) return;
    const localId = activeDraft.localId;
    setBusy("reload");
    try {
      const snapshot = await mutate(() => call("status"));
      const list = Array.isArray(snapshot?.drafts) ? snapshot.drafts : [];
      const latest = list.find((draft) => draft.localId === localId) || null;
      if (!latest) {
        const remaining = list.filter((draft) => draft.localId !== localId);
        setConflict(null);
        setRemoteChanged(false);
        if (remaining[0]) {
          setSelectedLocalId(remaining[0].localId);
          adoptDraft(remaining[0], { resetUi: true });
        } else {
          setSelectedLocalId(null);
          syncedRef.current = { localId: null, updatedAt: "" };
          setForm(null);
          setBaselineKey("");
          setCheck(null);
          setMode("edit");
        }
        pushToast({ kind: "info", title: "\u8349\u7A3F\u5DF2\u5728\u5176\u4ED6\u7A97\u53E3\u88AB\u5220\u9664", message: "\u5DF2\u8F7D\u5165\u8349\u7A3F\u7BB1\u7684\u6700\u65B0\u72B6\u6001\u3002" });
        return;
      }
      adoptDraft(latest, { resetUi: true });
      pushToast({ kind: "info", title: "\u5DF2\u8F7D\u5165\u6700\u65B0\u7248\u672C", message: "\u53E6\u4E00\u7A97\u53E3\u7684\u4FEE\u6539\u5DF2\u540C\u6B65\uFF1B\u4F60\u672A\u4FDD\u5B58\u7684\u672C\u5730\u6539\u52A8\u5DF2\u653E\u5F03\u3002" });
    } catch (error) {
      pushToast({ kind: "error", title: "\u8F7D\u5165\u6700\u65B0\u7248\u672C\u5931\u8D25", message: error?.message || "\u8BF7\u7A0D\u540E\u91CD\u8BD5" });
    } finally {
      setBusy(null);
    }
  }
  function togglePreview() {
    if (busy) return;
    setMode((previous) => previous === "preview" ? "edit" : "preview");
  }
  let stage = 1;
  if (activeDraft) {
    if (activeStatus.key === "open") stage = 3;
    else if (activeStatus.key === "merged") stage = 4;
    else if (checkFresh && check?.ok && !editorDirty) stage = 2;
  }
  const steps = [
    { n: 1, title: "\u8349\u7A3F", english: "DRAFT", icon: "pen", desc: `${drafts.length} \u7BC7\u5728\u624B \xB7 \u53EA\u4FDD\u5B58\u5728\u672C\u673A` },
    { n: 2, title: "\u6821\u9A8C", english: "VALIDATE", icon: "shield", desc: checkFresh && check?.ok ? "\u672C\u6B21\u6821\u9A8C\u5DF2\u901A\u8FC7" : "\u7ED3\u6784\u3001\u9884\u7B97\u4E0E\u51B2\u7A81\uFF0C\u4E00\u6B21\u67E5\u6E05" },
    { n: 3, title: "\u8BC4\u5BA1", english: "REVIEW", icon: "gitPull", desc: counts.open ? `${counts.open} \u4E2A PR \u7B49\u5F85\u540C\u4F34\u8BC4\u5BA1` : "PR \u91CC\u8BA8\u8BBA\u4E0E\u6253\u78E8" },
    { n: 4, title: "\u5408\u5E76", english: "MERGE", icon: "check", desc: counts.merged ? `${counts.merged} \u6761\u5DF2\u8FDB\u5165\u6807\u51C6\u6D41` : "\u5408\u5165\u4E3B\u5206\u652F\uFF0C\u4E0B\u4E00\u6B21\u540C\u6B65\u751F\u6548" }
  ];
  const targetPreview = checkFresh && check?.targetPath ? check.targetPath : form?.id ? `standards/${form.id}.md` : "standards/your-id.md";
  const actionPreview = checkFresh && check?.action ? ACTION_COPY[check.action] || "\u5C06\u4F1A\u63D0\u4EA4" : activeDraft?.sourcePath ? "\u4FEE\u8BA2\u73B0\u6709\u89C4\u8303" : "\u65B0\u589E\u89C4\u8303";
  const portalRoot = portalRootRef?.current || null;
  const portalTarget = portalRoot || (typeof document !== "undefined" ? document.body : null);
  let prTitle = "";
  let prNote = "";
  if (pr) {
    if (pr.state === "merged") {
      prTitle = `PR #${pr.number} \u5DF2\u5408\u5E76`;
      prNote = activeDraft?.dirty ? "\u5DF2\u5408\u5165\u4E3B\u5206\u652F\u3002\u4F60\u8FD8\u6709\u672A\u63D0\u4EA4\u7684\u65B0\u6539\u52A8\uFF0C\u53EF\u518D\u6B21\u63D0\u4EA4 PR \u7EE7\u7EED\u4FEE\u8BA2\u3002" : "\u5DF2\u5408\u5165\u4E3B\u5206\u652F\u3002\u4E0B\u4E00\u8F6E\u540C\u6B65\u540E\uFF0C\u8FD9\u6761\u89C4\u8303\u4F1A\u51FA\u73B0\u5728\u56E2\u961F\u4E0A\u4E0B\u6587\u4E0E\u89C4\u8303\u5E93\u4E2D\u3002";
    } else if (pr.state === "closed") {
      prTitle = `PR #${pr.number} \u5DF2\u5173\u95ED\uFF08\u672A\u5408\u5E76\uFF09`;
      prNote = activeDraft?.dirty ? "PR \u5DF2\u5173\u95ED\uFF0C\u672A\u5408\u5E76\uFF1B\u4F60\u7684\u8349\u7A3F\u4E0E\u65B0\u6539\u52A8\u90FD\u8FD8\u5728\u672C\u5730\u3002\u8C03\u6574\u540E\u53EF\u4EE5\u518D\u6B21\u63D0\u4EA4 PR\u3002" : "PR \u5DF2\u5173\u95ED\uFF0C\u672A\u5408\u5E76\uFF1B\u8349\u7A3F\u5B8C\u6574\u4FDD\u7559\u5728\u672C\u5730\uFF0C\u8C03\u6574\u540E\u53EF\u4EE5\u518D\u6B21\u63D0\u4EA4 PR\u3002";
    } else {
      prTitle = `PR #${pr.number} \u6B63\u5728\u8BC4\u5BA1`;
      prNote = activeDraft?.dirty ? "\u63D0\u4EA4 PR \u540E\u4F60\u53C8\u4FEE\u6539\u4E86\u8349\u7A3F\uFF1B\u8FD9\u4E9B\u65B0\u6539\u52A8\u4E0D\u4F1A\u81EA\u52A8\u8FDB\u5165\u5F53\u524D PR\u3002\u7B49\u5B83\u5408\u5E76\u6216\u5173\u95ED\u540E\uFF0C\u518D\u63D0\u4EA4\u65B0\u7684 PR\u3002" : "PR \u6B63\u5728\u7B49\u5F85\u540C\u4F34\u8BC4\u5BA1\u3002\u8BC4\u5BA1\u610F\u89C1\u4F1A\u7559\u5728 GitHub\uFF1B\u5408\u5E76\u540E\uFF0C\u4E0B\u4E00\u8F6E\u540C\u6B65\u5C06\u628A\u8FD9\u6761\u89C4\u8303\u5E26\u5230\u6BCF\u4E2A\u4EBA\u7684\u4E0A\u4E0B\u6587\u3002";
    }
  }
  const checkClass = checkFresh ? check?.ok ? "is-pass" : "is-fail" : "";
  const checkTitle = checkFresh ? check?.ok ? "\u53EF\u4EE5\u63D0\u4EA4\u8BC4\u5BA1" : "\u8FD8\u5DEE\u4E00\u70B9\u624D\u80FD\u63D0\u4EA4" : staleCheck ? "\u4E0A\u4E00\u6B21\u6821\u9A8C\u5DF2\u8FC7\u671F" : "\u628A\u89C4\u5219\u4EA4\u7ED9\u6821\u9A8C\u5668";
  const checkDesc = checkFresh ? check?.ok ? check.warnings.length ? "\u6CA1\u6709\u963B\u585E\u9519\u8BEF\uFF1B\u4F18\u5316\u63D0\u9192\u4E0D\u963B\u6B62\u63D0\u4EA4\uFF0C\u4F46\u503C\u5F97\u987A\u624B\u5904\u7406\u3002" : check.budget ? "\u7ED3\u6784\u3001\u5E38\u9A7B\u9884\u7B97\u3001\u51B2\u7A81\u4E0E\u683C\u5F0F\u5168\u90E8\u901A\u8FC7\u3002\u73B0\u5728\u53EF\u4EE5\u63D0\u4EA4 PR\uFF0C\u7B49\u5F85\u540C\u4F34\u8BC4\u5BA1\u3002" : "\u7ED3\u6784\u3001\u683C\u5F0F\u4E0E\u76EE\u6807\u8DEF\u5F84\u5168\u90E8\u901A\u8FC7\uFF1B\u8FD9\u79CD\u6FC0\u6D3B\u65B9\u5F0F\u4E0D\u5360\u5E38\u9A7B\u9884\u7B97\u3002\u73B0\u5728\u53EF\u4EE5\u63D0\u4EA4 PR\uFF0C\u7B49\u5F85\u540C\u4F34\u8BC4\u5BA1\u3002" : "\u4FEE\u6B63\u4E0B\u9762\u7684\u963B\u585E\u9519\u8BEF\u540E\u91CD\u65B0\u6821\u9A8C\uFF1B\u4FEE\u590D\u540E\u65E0\u9700\u624B\u52A8\u5237\u65B0\uFF0C\u7F16\u8F91\u5668\u4F1A\u7ACB\u523B\u540C\u6B65\u72B6\u6001\u3002" : staleCheck ? "\u8349\u7A3F\u5728\u4E0A\u6B21\u6821\u9A8C\u540E\u53C8\u6709\u6539\u52A8\u3002\u91CD\u65B0\u8FD0\u884C\u6821\u9A8C\uFF0C\u786E\u8BA4\u6700\u65B0\u7248\u672C\u3002" : "\u68C0\u67E5\u5FC5\u586B\u9879\u3001ID \u51B2\u7A81\u3001\u5E38\u9A7B\u89C4\u5219\u9884\u7B97\u4E0E\u6B63\u6587\u683C\u5F0F\uFF1B\u4E5F\u53EF\u4EE5\u76F4\u63A5\u70B9\u300C\u63D0\u4EA4 PR\u300D\uFF0C\u5BBF\u4E3B\u4F1A\u5148\u4FDD\u5B58\u5E76\u6821\u9A8C\u3002";
  const repoLabel2 = repository.owner && repository.repo ? `${repository.owner}/${repository.repo}` : "\u672A\u914D\u7F6E\u4ED3\u5E93";
  const baselineLabel = data?.status?.source === "seed" ? "\u79BB\u7EBF\u79CD\u5B50 \xB7 \u5C1A\u672A\u8FDE\u63A5\u4ED3\u5E93" : `rev ${shortSha(data?.status?.revision || data?.status?.contentRevision, 9)}`;
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-page ob-authoring", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("header", { className: "ob-pagehead ob-authoring__head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-authoring__headcopy", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-eyebrow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-eyebrow__dot" }),
          "AUTHORING STUDIO",
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-eyebrow__slash", children: "/" }),
          "\u521B\u4F5C\u5DE5\u574A"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h1", { className: "ob-pagehead__title", children: "\u628A\u8E29\u8FC7\u7684\u5751\uFF0C\u5199\u6210\u56E2\u961F\u7684\u4E0B\u4E00\u6B21\u9ED8\u8BA4\u3002" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "ob-pagehead__desc", children: "\u5728\u672C\u5730\u8D77\u8349\u3001\u6309\u7ED3\u6784\u6821\u9A8C\uFF0C\u518D\u7528\u4E00\u4E2A Pull Request \u628A\u7ECF\u9A8C\u4EA4\u7ED9\u540C\u4F34\u8BC4\u5BA1\u3002\u5408\u5165\u4E3B\u5206\u652F\u540E\uFF0C\u4E0B\u4E00\u8F6E\u540C\u6B65\u5C31\u4F1A\u5E26\u7740\u5B83\u62B5\u8FBE\u6BCF\u4E2A\u4EBA\u7684\u4E0A\u4E0B\u6587\u3002" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-pagehead__side ob-authoring__stats", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-pagehead__count", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: String(drafts.length).padStart(2, "0") }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u7BC7\u8349\u7A3F\u5728\u624B" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-pagehead__count-sub", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("b", { children: [
            counts.open,
            " \u4E2A PR \u5F85\u8BC4\u5BA1"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u5408\u5E76\u540E\u81EA\u52A8\u8FDB\u5165\u4E0B\u4E00\u6B21\u540C\u6B65" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "ob-authoring__pipeline", "aria-label": "\u4ECE\u8349\u7A3F\u5230\u4E0A\u4E0B\u6587\u7684\u56DB\u4E2A\u9636\u6BB5", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ob-authoring__flow", children: steps.map((step) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
        "div",
        {
          className: cx(
            "ob-step",
            step.n < stage && "is-done",
            step.n === stage && "is-current",
            step.n > stage && "is-upcoming"
          ),
          "aria-current": step.n === stage ? "step" : void 0,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-step__num", children: String(step.n).padStart(2, "0") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-step__icon", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: step.icon, size: 18 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-step__copy", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-step__eyebrow", children: step.english }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { className: "ob-step__title", children: step.title }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-step__desc", children: step.desc })
            ] }),
            step.n === stage && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-step__now", children: "\u5F53\u524D\u4F4D\u7F6E" })
          ]
        },
        step.n
      )) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-authoring__flowfoot", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "shield", size: 14 }),
          "\u5408\u5165\u524D\u53EA\u5199\u672C\u5730\u8349\u7A3F\uFF0C\u4E0D\u6539\u7EBF\u4E0A\u6CE8\u5165"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "repo", size: 14 }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("code", { children: repoLabel2 }),
          " \xB7 ",
          baselineLabel
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "ob-draftshelf ob-card", "aria-label": "\u6211\u7684\u8349\u7A3F", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-draftshelf__head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ob-card__kicker", children: "DRAFTS / \u8349\u7A3F\u7BB1" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { className: "ob-draftshelf__title", children: "\u6211\u7684\u8349\u7A3F" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "ob-draftshelf__desc", children: "\u8349\u7A3F\u53EA\u4FDD\u5B58\u5728\u8FD9\u53F0\u673A\u5668\u4E0A\uFF1B\u6821\u9A8C\u3001\u63D0\u4EA4\u548C PR \u72B6\u6001\u90FD\u96C6\u4E2D\u5728\u8FD9\u91CC\u3002" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-draftshelf__actions", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
            "button",
            {
              type: "button",
              className: "ob-btn ob-btn--mint ob-btn--sm",
              onClick: () => openComposer("templates"),
              disabled: Boolean(busy) || atMax,
              title: atMax ? `\u8349\u7A3F\u7BB1\u5DF2\u6EE1\uFF08${MAX_DRAFTS} \u7BC7\uFF09\uFF0C\u8BF7\u5148\u5220\u9664\u4E0D\u7528\u7684\u8349\u7A3F` : "\u4ECE\u6A21\u677F\u5F00\u59CB\u4E00\u7BC7\u65B0\u89C4\u8303",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "plus", size: 15 }),
                "\u65B0\u5EFA\u8349\u7A3F"
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
            "button",
            {
              type: "button",
              className: "ob-btn ob-btn--outline ob-btn--sm",
              onClick: () => openComposer("revise"),
              disabled: Boolean(busy) || atMax || standards2.length === 0,
              title: standards2.length === 0 ? "\u540C\u6B65\u5230\u56E2\u961F\u89C4\u8303\u540E\u624D\u80FD\u4ECE\u89C4\u8303\u5E93\u4FEE\u8BA2" : atMax ? `\u8349\u7A3F\u7BB1\u5DF2\u6EE1\uFF08${MAX_DRAFTS} \u7BC7\uFF09\uFF0C\u8BF7\u5148\u5220\u9664\u4E0D\u7528\u7684\u8349\u7A3F` : "\u590D\u5236\u4E00\u6761\u73B0\u6709\u89C4\u8303\u4E3A\u4FEE\u8BA2\u8349\u7A3F",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "library", size: 15 }),
                "\u4ECE\u89C4\u8303\u5E93\u4FEE\u8BA2"
              ]
            }
          )
        ] })
      ] }),
      drafts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-draftshelf__filters", role: "group", "aria-label": "\u6309\u72B6\u6001\u7B5B\u9009\u8349\u7A3F", children: [
          FILTERS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
            "button",
            {
              type: "button",
              className: cx("ob-chip ob-chip--draft", filter === item.key && "is-active"),
              "aria-pressed": filter === item.key,
              disabled: Boolean(busy),
              onClick: () => setFilterSafe(item.key),
              children: [
                item.label,
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-chip__count", children: counts[item.key] || 0 })
              ]
            },
            item.key
          )),
          atMax && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-draftshelf__limit", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "info", size: 13 }),
            "\u8349\u7A3F\u7BB1\u5DF2\u6EE1\uFF08",
            MAX_DRAFTS,
            " \u7BC7\uFF09"
          ] })
        ] }),
        filteredDrafts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ob-draftshelf__rail", role: "list", "aria-label": "\u8349\u7A3F\u5217\u8868", children: filteredDrafts.map((draft) => {
          const status = statusOf(draft);
          const isActive = activeDraft?.localId === draft.localId;
          const editingThis = isActive && editorDirty && !startOpen;
          const dirtyAfterSubmit = Boolean(draft.proposal && draft.dirty);
          const footText = editingThis ? "\u6709\u672A\u4FDD\u5B58\u7684\u4FEE\u6539" : draft.proposal ? dirtyAfterSubmit ? `PR #${draft.proposal.number} \xB7 \u6709\u65B0\u6539\u52A8` : `PR #${draft.proposal.number}` : "\u5C1A\u672A\u63D0\u4EA4 PR";
          return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
            "button",
            {
              type: "button",
              role: "listitem",
              className: cx("ob-draftcard", `is-${status.key}`, isActive && "is-active", (editingThis || dirtyAfterSubmit) && "has-dirty"),
              "aria-pressed": isActive,
              disabled: Boolean(busy),
              onClick: () => selectDraft(draft.localId),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-draftcard__top", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: cx("ob-draftstate", `is-${status.tone}`), children: [
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", { className: "ob-draftstate__dot" }),
                    status.label
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-draftcard__time", children: formatRelative(draft.updatedAt, now) })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { className: "ob-draftcard__title", children: draft.title || "\u672A\u547D\u540D\u89C4\u8303" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-draftcard__meta", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("code", { children: draft.id || "id \u5F85\u586B\u5199" }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\xB7" }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: draft.sourcePath ? "\u4FEE\u8BA2\u5DF2\u6709\u89C4\u8303" : "\u65B0\u589E\u89C4\u8303" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-draftcard__foot", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-draftcard__signal", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", { className: cx("ob-draftcard__sigdot", `is-${status.tone}`) }),
                    footText
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-draftcard__arrow", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: isActive ? "arrowRight" : "chevronRight", size: 15 }) })
                ] })
              ]
            },
            draft.localId
          );
        }) }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-draftshelf__filterempty", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u8FD9\u4E2A\u72B6\u6001\u4E0B\u8FD8\u6CA1\u6709\u8349\u7A3F\u3002" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "ob-linkbtn", onClick: () => {
            setFilter("all");
          }, children: [
            "\u67E5\u770B\u5168\u90E8 ",
            drafts.length,
            " \u7BC7"
          ] })
        ] })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-draftshelf__empty", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-draftshelf__emptyicon", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "pen", size: 20 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: "\u8349\u7A3F\u7BB1\u8FD8\u662F\u7A7A\u7684" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: "\u4ECE\u4E0B\u9762\u7684\u6A21\u677F\u5F00\u59CB\uFF0C\u6216\u76F4\u63A5\u628A\u4F60\u4EEC\u56E2\u961F\u53E3\u53E3\u76F8\u4F20\u7684\u7ECF\u9A8C\u5199\u4E0B\u6765\u3002\u5B83\u4E0D\u4F1A\u5F71\u54CD\u7EBF\u4E0A\uFF0C\u76F4\u5230\u4F60\u63D0\u4EA4 PR \u5E76\u88AB\u5408\u5E76\u3002" })
        ] })
      ] }),
      data?.draftsArchived > 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "ob-draftshelf__note", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "info", size: 13 }),
        "\u53E6\u6709 ",
        data.draftsArchived,
        " \u7BC7\u8349\u7A3F\u5C5E\u4E8E\u5176\u4ED6\u6570\u636E\u6E90\uFF0C\u5DF2\u4E3A\u4F60\u6536\u8D77\u3002"
      ] })
    ] }),
    showComposer && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "ob-card ob-composer", "aria-label": "\u65B0\u5EFA\u6216\u4FEE\u8BA2\u8349\u7A3F", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-composer__head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ob-card__kicker", children: "START A NEW STANDARD / \u65B0\u8D77\u8349" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { className: "ob-composer__title", children: drafts.length === 0 ? "\u5148\u4ECE\u54EA\u513F\u5F00\u59CB\uFF1F" : "\u518D\u5199\u4E00\u7BC7\uFF1F" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "ob-composer__desc", children: "\u6A21\u677F\u53EA\u662F\u8D77\u70B9\uFF0C\u4E0D\u662F\u683C\u5F0F\u67B7\u9501\u3002\u5199\u5B8C\u540E\u5148\u5728\u672C\u5730\u6821\u9A8C\uFF0C\u518D\u51B3\u5B9A\u8981\u4E0D\u8981\u4EA4\u7ED9\u540C\u4F34\u8BC4\u5BA1\u3002" })
        ] }),
        activeDraft && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "ob-btn ob-btn--ghost ob-btn--sm", onClick: closeComposer, disabled: Boolean(busy), children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "close", size: 14 }),
          "\u8FD4\u56DE\u7F16\u8F91"
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-composer__tabs", role: "tablist", "aria-label": "\u9009\u62E9\u8349\u7A3F\u8D77\u70B9", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
          "button",
          {
            type: "button",
            role: "tab",
            id: "ob-tab-templates",
            "aria-selected": startTab === "templates",
            "aria-controls": "ob-panel-templates",
            className: cx("ob-composer__tab", startTab === "templates" && "is-active"),
            onClick: () => setStartTab("templates"),
            disabled: Boolean(busy),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "sparkle", size: 15 }),
              "\u4ECE\u6A21\u677F\u51FA\u53D1",
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
                TEMPLATES.length,
                " \u4E2A\u8D77\u70B9"
              ] })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
          "button",
          {
            type: "button",
            role: "tab",
            id: "ob-tab-revise",
            "aria-selected": startTab === "revise",
            "aria-controls": "ob-panel-revise",
            className: cx("ob-composer__tab", startTab === "revise" && "is-active"),
            onClick: () => setStartTab("revise"),
            disabled: Boolean(busy),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "library", size: 15 }),
              "\u4ECE\u89C4\u8303\u5E93\u4FEE\u8BA2",
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
                standards2.length,
                " \u6761\u73B0\u6709\u89C4\u8303"
              ] })
            ]
          }
        )
      ] }),
      startTab === "templates" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { id: "ob-panel-templates", role: "tabpanel", "aria-labelledby": "ob-tab-templates", className: "ob-templates", children: TEMPLATES.map((template) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
        "button",
        {
          type: "button",
          className: cx("ob-template", `is-${template.tone}`),
          onClick: () => createFromTemplate(template),
          disabled: Boolean(busy) || atMax,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-template__icon", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: template.icon, size: 20 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-template__copy", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-template__kicker", children: template.english }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: template.name }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-template__desc", children: template.desc })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-template__foot", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-template__badge", children: template.badge }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-template__go", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "arrowRight", size: 16 }) })
            ] })
          ]
        },
        template.key
      )) }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { id: "ob-panel-revise", role: "tabpanel", "aria-labelledby": "ob-tab-revise", className: "ob-revise", children: standards2.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-revise__none", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-revise__noneicon", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "library", size: 20 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: "\u89C4\u8303\u5E93\u8FD8\u6CA1\u6709\u540C\u6B65\u5230\u5185\u5BB9" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: "\u5148\u5B8C\u6210\u4E00\u6B21\u540C\u6B65\u6216\u5207\u6362\u5230\u5DF2\u8FDE\u63A5 GitHub \u7684\u6570\u636E\u6E90\uFF0C\u518D\u56DE\u6765\u4FEE\u8BA2\u73B0\u6709\u89C4\u8303\u3002" })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-revise__searchrow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-search ob-revise__searchbox", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "search", size: 15 }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              "input",
              {
                type: "search",
                value: reviseQuery,
                onChange: (event) => setReviseQuery(event.target.value),
                placeholder: "\u6309\u6807\u9898\u3001id\u3001\u5206\u7C7B\u3001\u7EF4\u62A4\u8005\u641C\u7D22\u73B0\u6709\u89C4\u8303\u2026",
                "aria-label": "\u641C\u7D22\u8981\u4FEE\u8BA2\u7684\u89C4\u8303"
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-revise__hint", children: "\u590D\u5236\u4E3A\u672C\u5730\u8349\u7A3F\uFF0C\u5E76\u4FDD\u7559\u6E90\u6587\u4EF6\u5173\u8054" })
        ] }),
        reviseStandards.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ob-revise__list", children: reviseStandards.map((standard) => {
          const lane = LANES[standard.effectiveActivation || standard.activation] || LANES.manual;
          const hasDraft = drafts.some((draft) => draft.sourcePath && draft.sourcePath === standard.sourcePath);
          return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-revise__row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: cx("ob-revise__glyph", `is-${lane.tone}`), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: lane.icon, size: 16 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-revise__info", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: standard.title }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("code", { children: standard.id }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\xB7" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: standard.category || "\u672A\u5206\u7C7B" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\xB7" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: standard.sourcePath || "\u2014" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-revise__actions", children: [
              typeof openStandard === "function" && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "ob-iconbtn", "aria-label": `\u5728\u89C4\u8303\u5E93\u67E5\u770B ${standard.title}`, title: "\u5728\u89C4\u8303\u5E93\u67E5\u770B", onClick: () => openStandard(standard.id), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "eye", size: 16 }) }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "ob-btn ob-btn--outline ob-btn--sm", onClick: () => reviseStandard(standard), disabled: Boolean(busy), children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: hasDraft ? "pen" : "plus", size: 14 }),
                hasDraft ? "\u6253\u5F00\u8349\u7A3F" : "\u4FEE\u8BA2"
              ] })
            ] })
          ] }, standard.id);
        }) }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-revise__none", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "search", size: 20 }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: "\u6CA1\u6709\u5339\u914D\u7684\u89C4\u8303" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: "\u6362\u4E2A\u5173\u952E\u8BCD\u8BD5\u8BD5\uFF1B\u6216\u8005\u4ECE\u300C\u4ECE\u6A21\u677F\u51FA\u53D1\u300D\u5199\u4E00\u6761\u5168\u65B0\u7684\u89C4\u8303\u3002" })
        ] })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-composer__note", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "shield", size: 14 }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u8349\u7A3F\u53EA\u4FDD\u5B58\u5728\u672C\u673A\u3002\u53EA\u6709\u5F53\u4F60\u70B9\u51FB\u300C\u63D0\u4EA4 PR\u300D\u5E76\u7531\u8BC4\u5BA1\u8005\u5408\u5E76\u540E\uFF0C\u65B0\u6807\u51C6\u624D\u4F1A\u8FDB\u5165\u4E0B\u4E00\u8F6E\u540C\u6B65\u3002" })
      ] })
    ] }),
    showEditor && activeDraft && !form && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("section", { className: "ob-card ob-studio ob-studio--loading", "aria-busy": "true", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-studio__loading", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-btn__spinner" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u6B63\u5728\u8F7D\u5165\u8349\u7A3F\u2026" })
    ] }) }),
    showEditor && activeDraft && form && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: cx("ob-card ob-studio", editorDirty && "is-dirty"), "aria-label": "\u521B\u4F5C\u53F0", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("header", { className: "ob-studio__bar", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-studio__lead", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: cx("ob-draftstate", `is-${activeStatus.tone}`), children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", { className: "ob-draftstate__dot" }),
            activeStatus.label
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-studio__saved", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: editorDirty ? "pen" : "check", size: 13 }),
            editorDirty ? "\u6709\u672A\u4FDD\u5B58\u7684\u4FEE\u6539" : `\u5DF2\u4FDD\u5B58 ${formatRelative(activeDraft.updatedAt, now)}`
          ] }),
          editorDirty && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-studiodirty", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", { className: "ob-studiodirty__dot" }),
            "\u7F16\u8F91\u4E2D"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-studio__modes", role: "group", "aria-label": "\u7F16\u8F91\u6216\u9884\u89C8\u5F53\u524D\u8349\u7A3F", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
            "button",
            {
              type: "button",
              className: cx("ob-studio__mode", mode === "edit" && "is-active"),
              "aria-pressed": mode === "edit",
              onClick: () => setMode("edit"),
              disabled: Boolean(busy),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "pen", size: 14 }),
                "\u7F16\u5199"
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
            "button",
            {
              type: "button",
              className: cx("ob-studio__mode", mode === "preview" && "is-active"),
              "aria-pressed": mode === "preview",
              onClick: togglePreview,
              disabled: Boolean(busy),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "eye", size: 14 }),
                "\u9884\u89C8"
              ]
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-studio__actions", children: [
          editorDirty && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "ob-btn ob-btn--ghost ob-btn--sm", onClick: handleRevert, disabled: Boolean(busy), title: "\u653E\u5F03\u672A\u4FDD\u5B58\u7684\u4FEE\u6539\uFF0C\u56DE\u5230\u4E0A\u6B21\u4FDD\u5B58\u7684\u7248\u672C", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "reset", size: 14 }),
            "\u64A4\u9500"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "ob-btn ob-btn--outline ob-btn--sm", onClick: handleSave, disabled: Boolean(busy) || !editorDirty, title: editorDirty ? "\u4FDD\u5B58\u5230\u672C\u5730\u8349\u7A3F\u7BB1" : "\u5F53\u524D\u6CA1\u6709\u672A\u4FDD\u5B58\u7684\u4FEE\u6539", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "save", size: 14 }),
            busy === "save" ? "\u4FDD\u5B58\u4E2D\u2026" : "\u4FDD\u5B58"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "ob-btn ob-btn--outline ob-btn--sm", onClick: handleValidate, disabled: Boolean(busy), title: "\u8FD0\u884C\u7ED3\u6784\u3001\u9884\u7B97\u4E0E\u51B2\u7A81\u6821\u9A8C", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "shield", size: 14 }),
            busy === "validate" ? "\u6821\u9A8C\u4E2D\u2026" : "\u6821\u9A8C"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
            "button",
            {
              type: "button",
              className: "ob-btn ob-btn--mint ob-btn--sm",
              ref: submitTriggerRef,
              onClick: prepareSubmit,
              disabled: Boolean(busy) || pr?.state === "open",
              "aria-haspopup": "dialog",
              title: pr?.state === "open" ? "\u5F53\u524D PR \u8FD8\u5728\u5BA1\u6838\u4E2D\uFF1B\u5408\u5E76\u6216\u5173\u95ED\u540E\u518D\u63D0\u4EA4\u65B0\u7684\u6539\u52A8" : "\u4FDD\u5B58\u5E76\u6821\u9A8C\u540E\uFF0C\u586B\u5199 PR \u4FE1\u606F",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "gitPull", size: 14 }),
                busy === "prepare" ? "\u51C6\u5907\u4E2D\u2026" : pr ? "\u518D\u63D0\u4E00\u4E2A PR" : "\u63D0\u4EA4 PR"
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
            "button",
            {
              type: "button",
              className: "ob-iconbtn ob-studio__delete",
              "aria-label": "\u5220\u9664\u5F53\u524D\u8349\u7A3F",
              "aria-haspopup": "dialog",
              title: "\u5220\u9664\u5F53\u524D\u8349\u7A3F",
              onClick: () => setDeleteArm(true),
              disabled: Boolean(busy),
              children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "trash", size: 16 })
            }
          )
        ] })
      ] }),
      (remoteChanged || conflict) && activeDraft && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: cx("ob-conflict", conflict && "is-error"), role: conflict ? "alert" : "status", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-conflict__glyph", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: conflict ? "alert" : "info", size: 17 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-conflict__copy", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: conflict ? "\u8FD9\u7BC7\u8349\u7A3F\u5DF2\u5728\u5176\u4ED6\u7A97\u53E3\u88AB\u66F4\u65B0" : "\u5176\u4ED6\u7A97\u53E3\u66F4\u65B0\u4E86\u8FD9\u7BC7\u8349\u7A3F" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: conflict || "\u4F60\u6B63\u5728\u7F16\u8F91\u8F83\u65E9\u7684\u7248\u672C\u3002\u4FDD\u5B58\u3001\u63D0\u4EA4\u6216\u5220\u9664\u524D\u4F1A\u5148\u6838\u5BF9\u7248\u672C\uFF0C\u4E0D\u4F1A\u6084\u6084\u8986\u76D6\u53E6\u4E00\u7A97\u53E3\u7684\u4FEE\u6539\u3002" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-conflict__actions", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "ob-btn ob-btn--outline ob-btn--sm", onClick: reloadLatestDraft, disabled: Boolean(busy), children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "refresh", size: 14 }),
            busy === "reload" ? "\u8F7D\u5165\u4E2D\u2026" : "\u8F7D\u5165\u6700\u65B0\u7248\u672C"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "ob-btn ob-btn--ghost ob-btn--sm", onClick: handleRevert, disabled: Boolean(busy), children: "\u653E\u5F03\u672C\u5730\u6539\u52A8" })
        ] })
      ] }),
      pr && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { ref: proposalRef, className: cx("ob-proposalbar", `is-${pr.state || "open"}`), children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-proposalbar__glyph", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: pr.state === "merged" ? "check" : pr.state === "closed" ? "info" : "clock", size: 19 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-proposalbar__copy", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-proposalbar__title", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: prTitle }),
            pr.state === "open" && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-live-dot", "aria-hidden": "true" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: prNote }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-proposalbar__meta", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "gitPull", size: 13 }),
            "\u5206\u652F ",
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("code", { children: pr.branch || "\u2014" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u2192" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("code", { children: pr.base || "main" }),
            pr.submittedAt && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\xB7" }),
              "\u63D0\u4EA4\u4E8E ",
              formatRelative(pr.submittedAt, now)
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-proposalbar__actions", children: [
          pr.url && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("a", { className: "ob-btn ob-btn--outline ob-btn--sm", href: pr.url, target: "_blank", rel: "noreferrer", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "github", size: 14 }),
            "\u67E5\u770B PR #",
            pr.number,
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "external", size: 13 })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "ob-btn ob-btn--ghost ob-btn--sm", onClick: refreshProposal, disabled: Boolean(busy), children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "refresh", size: 14, className: busy === "refresh" ? "ob-spin" : "" }),
            busy === "refresh" ? "\u67E5\u8BE2\u4E2D\u2026" : "\u5237\u65B0 PR \u72B6\u6001"
          ] })
        ] })
      ] }),
      checkFresh && !check?.ok && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { ref: errorSummaryRef, className: "ob-studio__errors", role: "alert", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-studio__errorsglyph", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "alert", size: 18 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-studio__errorscopy", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("strong", { children: [
            "\u8FD8\u9700\u8981\u4FEE\u6B63 ",
            errors.length,
            " \u9879\uFF0C\u6682\u65F6\u4E0D\u80FD\u63D0\u4EA4 PR"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { children: errors.map((entry, index) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("li", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: FIELD_LABELS[entry.field] || "\u6574\u4F53" }),
            entry.message
          ] }, index)) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "ob-btn ob-btn--outline ob-btn--sm", onClick: () => scrollToElement(inspectorRef), children: "\u67E5\u770B\u4F53\u68C0" })
      ] }),
      mode === "edit" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("fieldset", { className: "ob-formfieldset", disabled: Boolean(busy), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-studio__canvas", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-formgrid", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "ob-formcard ob-formcard--identity", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("header", { className: "ob-formcard__head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-formcard__icon", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "user", size: 17 }) }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { children: "\u8EAB\u4EFD\u4E0E\u5B9A\u4F4D" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: "\u8BA9\u56E2\u961F\u4E00\u773C\u77E5\u9053\u5B83\u662F\u4EC0\u4E48\u3001\u5F52\u8C01\u7EF4\u62A4\u3002" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-formcard__tag", children: "\u5FC5\u586B *" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-field", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "ob-field__label", htmlFor: "ob-draft-id", children: [
                "\u89C4\u8303 ID ",
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u5199\u5165\u6587\u4EF6\u540D\u4E0E\u8C03\u7528\u6807\u8BC6" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: cx("ob-inputwrap ob-inputwrap--id", errors.some((entry) => entry.field === "id") && "is-invalid"), children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-inputwrap__prefix", children: "/standards/" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                  "input",
                  {
                    id: "ob-draft-id",
                    type: "text",
                    className: "ob-inputwrap__input",
                    value: form.id,
                    maxLength: 63,
                    spellCheck: false,
                    autoCapitalize: "off",
                    autoCorrect: "off",
                    placeholder: "team-release-checklist",
                    "aria-invalid": errors.some((entry) => entry.field === "id") || void 0,
                    "aria-describedby": "ob-draft-id-help",
                    onChange: (event) => updateForm({ id: event.target.value.toLowerCase() })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-inputwrap__suffix", children: ".md" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(FieldMessages, { field: "id", errors, warnings }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { id: "ob-draft-id-help", className: "ob-field__help", children: "2\u201363 \u4F4D\u5C0F\u5199\u5B57\u6BCD\u3001\u6570\u5B57\u6216\u8FDE\u5B57\u7B26\uFF1B\u4EE5\u5B57\u6BCD\u6216\u6570\u5B57\u5F00\u5934\u548C\u7ED3\u5C3E\u3002\u5DF2\u6709\u540C\u540D ID \u4F1A\u5728\u6821\u9A8C\u65F6\u63D0\u793A\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-field", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "ob-field__label", htmlFor: "ob-draft-title", children: [
                "\u6807\u9898 ",
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u4E00\u53E5\u8BDD\u8BF4\u6E05\u8FD9\u6761\u89C4\u8303" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                "input",
                {
                  id: "ob-draft-title",
                  type: "text",
                  className: "ob-input",
                  value: form.title,
                  maxLength: 120,
                  placeholder: "\u4F8B\u5982\uFF1A\u53D1\u5E03\u524D\u5FC5\u987B\u5B8C\u6210\u7684\u4E94\u9879\u68C0\u67E5",
                  "aria-invalid": errors.some((entry) => entry.field === "title") || void 0,
                  onChange: (event) => updateForm({ title: event.target.value })
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(FieldMessages, { field: "title", errors, warnings })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-field", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "ob-field__label", htmlFor: "ob-draft-summary", children: [
                "\u6458\u8981 ",
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u5C55\u793A\u5728\u89C4\u8303\u5E93\u5361\u7247\u4E0A" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                "textarea",
                {
                  id: "ob-draft-summary",
                  className: "ob-input ob-textarea",
                  rows: 2,
                  value: form.summary,
                  maxLength: 400,
                  placeholder: "\u8FD9\u6761\u89C4\u8303\u89E3\u51B3\u4EC0\u4E48\u95EE\u9898\uFF1F\u8BFB\u5B8C\u80FD\u5E26\u8D70\u4EC0\u4E48\uFF1F",
                  onChange: (event) => updateForm({ summary: event.target.value })
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-field__meta", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u4E00\u53E5\u8BDD\u8BA9\u4EBA\u51B3\u5B9A\u8981\u4E0D\u8981\u8BFB\u4E0B\u53BB" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
                  formatChars(form.summary.length),
                  " / 400"
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(FieldMessages, { field: "summary", errors, warnings })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-fieldrow", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-field", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("label", { className: "ob-field__label", htmlFor: "ob-draft-category", children: "\u5206\u7C7B" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                  "input",
                  {
                    id: "ob-draft-category",
                    type: "text",
                    className: "ob-input",
                    list: "ob-category-options",
                    value: form.category,
                    maxLength: 60,
                    placeholder: "process",
                    onChange: (event) => updateForm({ category: event.target.value })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("datalist", { id: "ob-category-options", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "process", children: "\u6D41\u7A0B\u4E0E\u534F\u4F5C" }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "quality", children: "\u8D28\u91CF\u4E0E\u6D4B\u8BD5" }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "security", children: "\u5B89\u5168\u4E0E\u5408\u89C4" }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "onboarding", children: "\u4E0A\u624B\u6307\u5357" }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "release", children: "\u53D1\u5E03\u4E0E\u8FD0\u7EF4" }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "frontend", children: "\u524D\u7AEF\u7EA6\u5B9A" }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "backend", children: "\u540E\u7AEF\u7EA6\u5B9A" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(FieldMessages, { field: "category", errors, warnings })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-field", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("label", { className: "ob-field__label", htmlFor: "ob-draft-owner", children: "\u7EF4\u62A4\u8005" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                  "input",
                  {
                    id: "ob-draft-owner",
                    type: "text",
                    className: "ob-input",
                    value: form.owner,
                    maxLength: 80,
                    placeholder: "@team \u6216 owner",
                    onChange: (event) => updateForm({ owner: event.target.value })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(FieldMessages, { field: "owner", errors, warnings })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-field", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("label", { className: "ob-field__label", htmlFor: "ob-draft-version", children: "\u7248\u672C" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                  "input",
                  {
                    id: "ob-draft-version",
                    type: "text",
                    className: "ob-input",
                    value: form.version,
                    maxLength: 24,
                    placeholder: "1.0.0",
                    onChange: (event) => updateForm({ version: event.target.value })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(FieldMessages, { field: "version", errors, warnings })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-field", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "ob-field__label", htmlFor: "ob-draft-tags", children: [
                "\u6807\u7B7E ",
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u9017\u53F7\u5206\u9694\uFF0C\u4FBF\u4E8E\u68C0\u7D22" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                "input",
                {
                  id: "ob-draft-tags",
                  type: "text",
                  className: "ob-input",
                  value: form.tags,
                  maxLength: 360,
                  placeholder: "\u53D1\u5E03, \u68C0\u67E5\u6E05\u5355, \u56DE\u6EDA",
                  onChange: (event) => updateForm({ tags: event.target.value })
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-tagpreview", children: [
                splitTags(form.tags).slice(0, 12).map((tag, index) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Tag, { tone: "cyan", children: tag }, `${tag}-${index}`)),
                splitTags(form.tags).length === 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-field__help", children: "\u5C1A\u672A\u6DFB\u52A0\u6807\u7B7E\uFF1B\u6807\u7B7E\u4F1A\u51FA\u73B0\u5728\u89C4\u8303\u5361\u7247\u4E0E\u641C\u7D22\u91CC\u3002" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(FieldMessages, { field: "tags", errors, warnings })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "ob-formcard ob-formcard--activation", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("header", { className: "ob-formcard__head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-formcard__icon", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "injection", size: 17 }) }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { children: "\u6CE8\u5165\u65B9\u5F0F\u4E0E\u89C4\u5219" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: "\u51B3\u5B9A\u5B83\u4EC0\u4E48\u65F6\u5019\u51FA\u73B0\u5728\u4E0A\u4E0B\u6587\u91CC\uFF0C\u4EE5\u53CA\u5360\u591A\u5C11\u6CE8\u610F\u529B\u3002" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-field", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-field__label", id: "ob-activation-label", children: [
                "\u6FC0\u6D3B\u65B9\u5F0F ",
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u4E09\u79CD\u6CE8\u5165\u5BC6\u5EA6\uFF0C\u6309\u9700\u9009\u62E9" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ob-actopts", role: "radiogroup", "aria-labelledby": "ob-activation-label", children: ["always", "matching", "manual"].map((key) => {
                const lane = LANES[key];
                const selected = form.activation === key;
                return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
                  "button",
                  {
                    type: "button",
                    role: "radio",
                    "aria-checked": selected,
                    className: cx("ob-actopt", `is-${lane.tone}`, selected && "is-active"),
                    onClick: () => updateForm({ activation: key }),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-actopt__radio", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", {}) }),
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-actopt__icon", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: lane.icon, size: 17 }) }),
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-actopt__copy", children: [
                        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: lane.long }),
                        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: ACTIVATION_COPY[key] })
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-actopt__en", children: lane.english })
                    ]
                  },
                  key
                );
              }) }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(FieldMessages, { field: "activation", errors, warnings })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-field", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-field__label", id: "ob-priority-label", children: [
                "\u4F18\u5148\u7EA7 ",
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u5F71\u54CD\u6392\u5E8F\u4E0E\u9ED8\u8BA4\u9884\u7B97" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ob-priorityopts", role: "radiogroup", "aria-labelledby": "ob-priority-label", children: Object.keys(PRIORITIES).map((key) => {
                const meta = PRIORITIES[key];
                const selected = form.priority === key;
                return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
                  "button",
                  {
                    type: "button",
                    role: "radio",
                    "aria-checked": selected,
                    className: cx("ob-priorityopt", `is-${meta.tone}`, selected && "is-active"),
                    onClick: () => updateForm({ priority: key }),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: cx("ob-dot", `ob-dot--${meta.tone}`) }),
                      meta.label
                    ]
                  },
                  key
                );
              }) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-field", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "ob-field__label", htmlFor: "ob-draft-rule", children: [
                "\u5E38\u9A7B\u89C4\u5219 rule ",
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u4F1A\u51FA\u73B0\u5728\u6BCF\u4E00\u8F6E\u4E0A\u4E0B\u6587\u4E2D" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                "textarea",
                {
                  id: "ob-draft-rule",
                  className: cx("ob-input ob-textarea ob-ruleinput", form.rule.length > 120 && "has-warn"),
                  rows: 3,
                  value: form.rule,
                  maxLength: 240,
                  placeholder: "\u7528\u4E00\u53E5\u53EF\u6267\u884C\u7684\u8BDD\u5199\u4E0B\u6700\u91CD\u8981\u7684\u7EA6\u675F\uFF0C\u4F8B\u5982\uFF1A\u63D0\u4EA4\u524D\u5FC5\u987B\u8FD0\u884C\u6D4B\u8BD5\u5E76\u9644\u4E0A\u7ED3\u679C\u3002",
                  "aria-invalid": errors.some((entry) => entry.field === "rule") || void 0,
                  onChange: (event) => updateForm({ rule: event.target.value })
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-rulemeta", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-rulemeter", "aria-hidden": "true", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: cx("ob-rulemeter__fill", form.rule.length > 120 && "is-warn"), style: { width: `${Math.min(100, form.rule.length / 240 * 100)}%` } }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", { className: "ob-rulemeter__mark", style: { left: "50%" } })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: cx("ob-rulemeta__count", form.rule.length > 120 && "is-warn"), children: [
                  form.rule.length,
                  " / 240 \u5B57\u7B26",
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("em", { children: "\u5EFA\u8BAE \u2264 120" })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "ob-field__help", children: "\u628A\u6B65\u9AA4\u4E0E\u89E3\u91CA\u653E\u8FDB\u6B63\u6587\uFF0C\u8BA9\u5E38\u9A7B\u89C4\u5219\u53EA\u4FDD\u7559\u4E00\u53E5\u771F\u6B63\u9700\u8981\u6BCF\u8F6E\u8BB0\u4F4F\u7684\u8BDD\u3002" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(FieldMessages, { field: "rule", errors, warnings })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: cx("ob-field", form.activation !== "matching" && "is-soft"), children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "ob-field__label", htmlFor: "ob-draft-workspaces", children: [
                "\u5DE5\u4F5C\u76EE\u5F55\u5339\u914D workspaces ",
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u4EC5\u300C\u573A\u666F\u8FFD\u52A0\u300D\u65F6\u751F\u6548" })
              ] }),
              form.activation === "matching" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "ob-field__help", children: [
                  "\u6BCF\u884C\u4E00\u4E2A glob\uFF0C\u4F8B\u5982 ",
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("code", { children: "packages/api/**" }),
                  " \u6216 ",
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("code", { children: "**/*.sql" }),
                  "\u3002\u5DE5\u4F5C\u76EE\u5F55\u547D\u4E2D\u624D\u4F1A\u8FFD\u52A0\u6CE8\u5165\u3002"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                  ListEditor,
                  {
                    label: "\u5DE5\u4F5C\u76EE\u5F55\u5339\u914D",
                    items: form.workspaces,
                    onChange: (items) => updateForm({ workspaces: items }),
                    placeholder: "packages/api/**",
                    addLabel: "\u6DFB\u52A0\u5339\u914D\u89C4\u5219",
                    emptyHint: "\u5C1A\u672A\u6DFB\u52A0\u5339\u914D\u89C4\u5219\uFF1B\u300C\u573A\u666F\u8FFD\u52A0\u300D\u81F3\u5C11\u9700\u8981\u4E00\u6761\u3002",
                    maxItems: 24,
                    maxLength: 160
                  }
                )
              ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "ob-inline-note ob-inline-note--soft", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "info", size: 14 }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
                  "\u5F53\u524D\u662F\u300C",
                  LANES[form.activation]?.long || "\u6309\u9700\u68C0\u7D22",
                  "\u300D\uFF0C\u4E0D\u4F9D\u8D56\u5DE5\u4F5C\u76EE\u5F55\u5339\u914D\u3002\u5207\u5230\u300C\u573A\u666F\u8FFD\u52A0\u300D\u65F6\u4F1A\u542F\u7528\u4E0B\u5217 glob\u3002"
                ] })
              ] }),
              form.activation !== "matching" && form.workspaces.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ob-softlist", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "layers", size: 13 }),
                "\u5DF2\u4FDD\u7559 ",
                form.workspaces.length,
                " \u6761\u5339\u914D\u89C4\u5219\uFF0C\u5207\u56DE\u573A\u666F\u8FFD\u52A0\u5373\u53EF\u7EE7\u7EED\u4F7F\u7528\u3002"
              ] }) }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(FieldMessages, { field: "workspaces", errors, warnings })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "ob-formcard ob-formcard--body", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("header", { className: "ob-formcard__head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-formcard__icon", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "file", size: 17 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { children: "\u6B63\u6587\u4E0E\u5B9E\u65F6\u9884\u89C8" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: "\u628A\u9002\u7528\u573A\u666F\u3001\u6B65\u9AA4\u548C\u53CD\u4F8B\u5199\u6E05\u695A\uFF1B\u9700\u8981\u7EC6\u8282\u7684\u4EBA\u4F1A\u901A\u8FC7 onboard_get \u5C55\u5F00\u5B83\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-bodycount", children: [
              formatChars(form.body.length),
              " / 20,000"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-bodysplit", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-bodyedit", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-bodyedit__bar", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "file", size: 14 }),
                  "Markdown \u6B63\u6587"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-bodyedit__hint", children: "\u6807\u9898 \xB7 \u5217\u8868 \xB7 \u8868\u683C \xB7 \u4EE3\u7801\u5757 \xB7 \u5F15\u7528" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                "textarea",
                {
                  id: "ob-draft-body",
                  className: "ob-input ob-textarea ob-bodyedit__area",
                  rows: 18,
                  value: form.body,
                  maxLength: 2e4,
                  spellCheck: false,
                  placeholder: "# \u89C4\u8303\u6807\u9898\n\n## \u9002\u7528\u573A\u666F\n\n## \u6B65\u9AA4\n\n1. \n\n## \u53CD\u4F8B\n",
                  "aria-label": "\u89C4\u8303\u6B63\u6587 Markdown",
                  onChange: (event) => updateForm({ body: event.target.value })
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(FieldMessages, { field: "body", errors, warnings })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-bodypreview", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-bodypreview__bar", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "eye", size: 14 }),
                  "\u5B9E\u65F6\u9884\u89C8"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-bodypreview__badge", children: "MARKDOWN" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ob-bodypreview__scroll", children: form.body.trim() ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Markdown, { source: form.body }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-bodypreview__empty", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "file", size: 20 }) }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: "\u6B63\u6587\u9884\u89C8" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: "\u5728\u5DE6\u4FA7\u5199\u4E0B\u6B65\u9AA4\u3001\u793A\u4F8B\u6216\u53CD\u4F8B\uFF0C\u8FD9\u91CC\u4F1A\u5B9E\u65F6\u6E32\u67D3\u3002" })
              ] }) })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "ob-formcard ob-formcard--checks", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("header", { className: "ob-formcard__head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-formcard__icon", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "check", size: 17 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { children: "\u9A8C\u6536\u6E05\u5355 checks" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: "\u6BCF\u6761\u4E00\u884C\u3001\u53EF\u52FE\u9009\uFF1BAgent \u5C55\u5F00\u89C4\u8303\u65F6\u4F1A\u770B\u5230\u5B83\u4EEC\uFF0C\u4E5F\u662F\u5224\u65AD\u300C\u505A\u5B8C\u6CA1\u6709\u300D\u7684\u6807\u51C6\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-bodycount", children: [
              form.checks.length,
              " / 24"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
            ListEditor,
            {
              label: "\u9A8C\u6536\u6E05\u5355",
              items: form.checks,
              onChange: (items) => updateForm({ checks: items }),
              placeholder: "\u4F8B\u5982\uFF1A\u53D1\u5E03\u540E\u5B8C\u6210\u5192\u70DF\u9A8C\u8BC1\u5E76\u8BB0\u5F55\u7ED3\u679C",
              addLabel: "\u6DFB\u52A0\u4E00\u6761\u9A8C\u6536\u6807\u51C6",
              emptyHint: "\u8FD8\u6CA1\u6709\u9A8C\u6536\u6E05\u5355\uFF1B\u6CA1\u6709\u5B83\uFF0Conboard_get \u4E0D\u4F1A\u8FD4\u56DE\u53EF\u52FE\u9009\u7684\u5B8C\u6210\u6807\u51C6\u3002",
              maxItems: 24,
              maxLength: 180
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(FieldMessages, { field: "checks", errors, warnings })
        ] })
      ] }) }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-docpreview", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-docpreview__top", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-docpreview__intro", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ob-card__kicker", children: "STANDARD PREVIEW / \u89C4\u8303\u9884\u89C8" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { className: "ob-docpreview__title", children: form.title || "\u672A\u547D\u540D\u89C4\u8303" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "ob-docpreview__summary", children: form.summary || "\u8FD8\u6CA1\u6709\u6458\u8981\u3002\u6458\u8981\u4F1A\u51FA\u73B0\u5728\u89C4\u8303\u5361\u7247\u548C\u68C0\u7D22\u7ED3\u679C\u4E2D\u3002" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-docpreview__badges", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(ActivationBadge, { activation: form.activation }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(PriorityBadge, { priority: form.priority }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Tag, { tone: "neutral", children: form.category || "\u672A\u5206\u7C7B" }),
              form.version && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(Tag, { tone: "violet", children: [
                "v",
                form.version.replace(/^v/i, "")
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-docpreview__metarow", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "user", size: 13 }),
                form.owner || "\u672A\u6307\u5B9A\u7EF4\u62A4\u8005"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "hash", size: 13 }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("code", { children: form.id || "id \u5F85\u586B\u5199" })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-docpreview__file", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u76EE\u6807\u6587\u4EF6" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("code", { children: targetPreview }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("em", { children: actionPreview })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-docpreview__rule", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-docpreview__rulehead", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "bolt", size: 15 }),
              "\u6BCF\u8F6E\u6CE8\u5165\u7684\u5E38\u9A7B\u89C4\u5219"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("em", { children: [
              form.rule.length,
              " \u5B57\u7B26"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("blockquote", { children: form.rule || "\u8FD8\u6CA1\u6709\u5199 rule\u3002\u5B83\u662F\u6CE8\u5165\u4E0A\u4E0B\u6587\u65F6\u552F\u4E00\u7684\u5E38\u9A7B\u6307\u4EE4\uFF0C\u8BF7\u53EA\u4FDD\u7559\u4E00\u53E5\u53EF\u6267\u884C\u7684\u8BDD\u3002" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-docpreview__grid", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-docpreview__checks", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("h4", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "check", size: 15 }),
              "\u9A8C\u6536\u6E05\u5355 ",
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: form.checks.filter((item) => item.trim()).length })
            ] }),
            form.checks.filter((item) => item.trim()).length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ol", { children: form.checks.filter((item) => item.trim()).map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("li", { children: item }, index)) }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "ob-docpreview__muted", children: "\u5C1A\u672A\u6DFB\u52A0\u9A8C\u6536\u6807\u51C6\u3002" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-docpreview__meta", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("h4", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "layers", size: 15 }),
              "\u751F\u6548\u4FE1\u606F"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("dl", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dt", { children: "\u6FC0\u6D3B\u65B9\u5F0F" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dd", { children: LANES[form.activation]?.long || "\u6309\u9700\u68C0\u7D22" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dt", { children: "\u5339\u914D\u8303\u56F4" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dd", { children: form.activation === "matching" ? form.workspaces.filter((item) => item.trim()).join(" \xB7 ") || "\u672A\u586B\u5199" : "\u65E0\u9700\u5339\u914D" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dt", { children: "\u6807\u7B7E" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dd", { children: splitTags(form.tags).length ? splitTags(form.tags).join(" / ") : "\u2014" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dt", { children: "\u76EE\u6807\u8DEF\u5F84" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dd", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("code", { children: targetPreview }) })
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-docpreview__body", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-docpreview__bodyhead", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "file", size: 14 }),
              "\u89C4\u8303\u6B63\u6587"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("em", { children: "Markdown \u6E32\u67D3\u9884\u89C8" })
          ] }),
          form.body.trim() ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Markdown, { source: form.body }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-bodypreview__empty", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "file", size: 20 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: "\u6B63\u6587\u8FD8\u662F\u7A7A\u7684" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: "\u63A8\u8350\u5199\u6E05\u9002\u7528\u573A\u666F\u3001\u6B65\u9AA4\u4E0E\u53CD\u4F8B\u3002" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { ref: inspectorRef, className: cx("ob-inspector", checkClass), "aria-live": "polite", "aria-label": "\u53D1\u5E03\u4F53\u68C0", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("header", { className: "ob-inspector__head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-inspector__lead", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-inspector__glyph", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: checkFresh ? check?.ok ? "check" : "alert" : "shield", size: 19 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ob-card__kicker", children: "RELEASE CHECK / \u53D1\u5E03\u4F53\u68C0" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { className: "ob-inspector__title", children: checkTitle }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "ob-inspector__desc", children: checkDesc })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "ob-btn ob-btn--outline ob-btn--sm", onClick: handleValidate, disabled: Boolean(busy), children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "shield", size: 14 }),
            busy === "validate" ? "\u6821\u9A8C\u4E2D\u2026" : checkFresh ? "\u91CD\u65B0\u6821\u9A8C" : "\u8FD0\u884C\u6821\u9A8C"
          ] })
        ] }),
        checkFresh && check ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-inspector__summary", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: cx("ob-inspector__stat", check.ok ? "is-ok" : "is-bad"), children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: check.ok ? "0" : errors.length }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u9519\u8BEF" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: cx("ob-inspector__stat", warnings.length ? "is-warn" : "is-ok"), children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: warnings.length }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u63D0\u9192" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-inspector__target", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u76EE\u6807" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("code", { children: check.targetPath || targetPreview }),
              check.action && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("em", { children: ACTION_COPY[check.action] || check.action })
            ] })
          ] }),
          check.ok && warnings.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-inspector__clear", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "sparkle", size: 17 }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: check.budget ? "\u7ED3\u6784\u3001\u5E38\u9A7B\u9884\u7B97\u4E0E\u683C\u5F0F\u5168\u90E8\u901A\u8FC7" : "\u7ED3\u6784\u3001\u683C\u5F0F\u4E0E\u76EE\u6807\u8DEF\u5F84\u5168\u90E8\u901A\u8FC7" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: check.budget ? "\u6CA1\u6709\u4EFB\u4F55\u9700\u8981\u5904\u7406\u7684\u95EE\u9898\u3002\u73B0\u5728\u53EF\u4EE5\u63D0\u4EA4 PR\uFF0C\u7B49\u5F85\u540C\u4F34\u8BC4\u5BA1\u3002" : form.activation === "matching" ? "\u9879\u76EE\u89E6\u53D1\u65B9\u5F0F\u4E0D\u5360\u5E38\u9A7B\u9884\u7B97\uFF1B\u76EE\u5F55\u547D\u4E2D\u65F6\u624D\u4F1A\u8FFD\u52A0\u6CE8\u5165\u3002\u73B0\u5728\u53EF\u4EE5\u63D0\u4EA4 PR\uFF0C\u7B49\u5F85\u540C\u4F34\u8BC4\u5BA1\u3002" : "\u624B\u52A8\u6309\u9700\u65B9\u5F0F\u4E0D\u5360\u5E38\u9A7B\u9884\u7B97\uFF1BAgent \u9700\u8981\u65F6\u901A\u8FC7 onboard_get \u52A0\u8F7D\u3002\u73B0\u5728\u53EF\u4EE5\u63D0\u4EA4 PR\uFF0C\u7B49\u5F85\u540C\u4F34\u8BC4\u5BA1\u3002" })
            ] })
          ] }),
          check.budget && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: cx("ob-inspector__budget", check.budget.selfIncluded && check.budget.evicted.length === 0 ? "is-ok" : "is-bad"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-inspector__budgethead", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "shield", size: 13 }),
                "\u5E38\u9A7B\u9884\u7B97\u6A21\u62DF"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("em", { children: !check.budget.selfIncluded ? "\u672C\u89C4\u5219\u653E\u4E0D\u8FDB\u5E38\u9A7B\u9884\u7B97" : check.budget.evicted.length ? "\u4F1A\u6324\u51FA\u5DF2\u6709\u89C4\u5219" : "\u53EF\u7EB3\u5165\u5E38\u9A7B\u6CE8\u5165" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-inspector__budgetnums", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-inspector__budgetnum", children: [
                "\u6CE8\u5165\u524D ",
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: check.budget.baselineChars }),
                " \u5B57\u7B26"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-inspector__budgetarrow", "aria-hidden": "true", children: "\u2192" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-inspector__budgetnum", children: [
                "\u52A0\u5165\u540E ",
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: check.budget.chars }),
                " ",
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-inspector__budgetcap", children: [
                  "/ ",
                  check.budget.maxChars,
                  " \u5B57\u7B26"
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ob-inspector__budgetpill", children: [
                "\u5DF2\u7EB3\u5165 ",
                check.budget.included.length,
                " \u6761"
              ] })
            ] }),
            check.budget.evicted.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { children: [
              "\u4F1A\u88AB\u6324\u51FA\u7684\u5DF2\u6709\u89C4\u5219\uFF1A",
              check.budget.evicted.map((id) => `\u300C${id}\u300D`).join("\u3001")
            ] })
          ] }),
          errors.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-inspector__block is-error", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("h4", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "alert", size: 14 }),
              "\u963B\u585E\u9519\u8BEF ",
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: errors.length })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { children: errors.map((entry, index) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("li", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-inspector__fieldtag", children: FIELD_LABELS[entry.field] || entry.field || "\u6574\u4F53" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: entry.message })
            ] }, index)) })
          ] }),
          warnings.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-inspector__block is-warn", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("h4", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "info", size: 14 }),
              "\u4F18\u5316\u63D0\u9192 ",
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: warnings.length })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { children: warnings.map((entry, index) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("li", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-inspector__fieldtag", children: FIELD_LABELS[entry.field] || entry.field || "\u6574\u4F53" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: entry.message })
            ] }, index)) })
          ] })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-inspector__idle", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: staleCheck ? "\u4E0A\u6B21\u6821\u9A8C\u7ED3\u679C\u5DF2\u4E0D\u9002\u7528\u4E8E\u5F53\u524D\u8349\u7A3F" : "\u8FD8\u6CA1\u6709\u6821\u9A8C\u7ED3\u679C" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: staleCheck ? "\u5185\u5BB9\u5728\u6700\u8FD1\u4E00\u6B21\u6821\u9A8C\u540E\u53D1\u751F\u4E86\u53D8\u5316\u3002\u70B9\u300C\u91CD\u65B0\u6821\u9A8C\u300D\u786E\u8BA4\u6700\u65B0\u7248\u672C\uFF1B\u6216\u76F4\u63A5\u70B9\u53F3\u4E0A\u89D2\u300C\u63D0\u4EA4 PR\u300D\uFF0C\u5BBF\u4E3B\u4F1A\u5148\u4FDD\u5B58\u5E76\u6821\u9A8C\u3002" : "\u70B9\u300C\u8FD0\u884C\u6821\u9A8C\u300D\u68C0\u67E5\u5FC5\u586B\u9879\u3001ID \u51B2\u7A81\u3001\u9884\u7B97\u4E0E\u6B63\u6587\u683C\u5F0F\uFF1B\u4E5F\u53EF\u4EE5\u76F4\u63A5\u70B9\u53F3\u4E0A\u89D2\u300C\u63D0\u4EA4 PR\u300D\uFF0C\u5BBF\u4E3B\u4F1A\u5148\u4FDD\u5B58\u5E76\u6821\u9A8C\uFF0C\u518D\u8BA9\u4F60\u586B\u5199 PR \u8BF4\u660E\u3002" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-inspector__idlefacts", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "check", size: 13 }),
              "\u5FC5\u586B\u9879\u4E0E\u683C\u5F0F"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "shield", size: 13 }),
              "\u5E38\u9A7B\u89C4\u5219\u9884\u7B97"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "gitPull", size: 13 }),
              "ID \u51B2\u7A81\u4E0E\u91CD\u547D\u540D"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "file", size: 13 }),
              "\u6B63\u6587 H1 \u4E0E\u957F\u5EA6"
            ] })
          ] })
        ] })
      ] })
    ] }),
    deleteDialogOpen && portalTarget && (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-amodal", "data-ob-layer": "authoring-delete", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ob-amodal__scrim", "aria-hidden": "true", onClick: closeDeleteDialog }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
        "div",
        {
          ref: deleteDialogRef,
          className: "ob-amodal__dialog ob-amodal__dialog--confirm",
          role: "alertdialog",
          "aria-modal": "true",
          "aria-labelledby": "authoring-delete-title",
          "aria-describedby": "authoring-delete-desc",
          tabIndex: -1,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("header", { className: "ob-amodal__head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-amodal__glyph is-danger", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "alert", size: 20 }) }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-amodal__title", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ob-card__kicker", children: "DELETE DRAFT / \u79FB\u9664\u8349\u7A3F" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { id: "authoring-delete-title", children: "\u5220\u9664\u8FD9\u7BC7\u8349\u7A3F\uFF1F" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "ob-iconbtn", "aria-label": "\u5173\u95ED\u5220\u9664\u786E\u8BA4", onClick: closeDeleteDialog, disabled: Boolean(busy), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "close", size: 16 }) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { id: "authoring-delete-desc", className: "ob-amodal__desc", children: [
              "\u672C\u5730\u8349\u7A3F\u4F1A\u4ECE\u8349\u7A3F\u7BB1\u79FB\u9664\uFF0C\u65E0\u6CD5\u6062\u590D\u3002",
              pr?.state === "open" ? `GitHub \u4E0A\u5DF2\u521B\u5EFA\u7684 PR #${pr.number} \u4E0D\u4F1A\u88AB\u5173\u95ED\u6216\u5220\u9664\u3002` : pr?.state === "merged" ? "\u5DF2\u5408\u5E76\u7684\u89C4\u8303\u4E0D\u53D7\u5F71\u54CD\u3002" : ""
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-amodal__actions", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { ref: deleteKeepRef, type: "button", className: "ob-btn ob-btn--outline", onClick: closeDeleteDialog, disabled: Boolean(busy), children: "\u4FDD\u7559\u8349\u7A3F" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "ob-btn ob-btn--danger", onClick: confirmDelete, disabled: Boolean(busy), children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "trash", size: 15 }),
                busy === "delete" ? "\u5220\u9664\u4E2D\u2026" : "\u786E\u8BA4\u5220\u9664"
              ] })
            ] })
          ]
        }
      )
    ] }), portalTarget),
    submitDialogOpen && portalTarget && (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-amodal", "data-ob-layer": "authoring-submit", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ob-amodal__scrim", "aria-hidden": "true", onClick: closeSubmitDialog }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
        "div",
        {
          ref: submitRef,
          className: "ob-amodal__dialog ob-submitbox",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "authoring-pr-dialog-title",
          "aria-describedby": "authoring-pr-dialog-desc",
          tabIndex: -1,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-submitbox__head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ob-submitbox__glyph", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "gitPull", size: 20 }) }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-submitbox__copy", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ob-card__kicker", children: "OPEN A PULL REQUEST / \u53D1\u8D77\u8BC4\u5BA1" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { id: "authoring-pr-dialog-title", children: "\u628A\u8FD9\u7BC7\u89C4\u8303\u4EA4\u7ED9\u540C\u4F34\u8BC4\u5BA1" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { id: "authoring-pr-dialog-desc", children: [
                  "\u63D0\u4EA4\u540E\u4F1A\u5728 ",
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("code", { children: repoLabel2 }),
                  " \u4E0A\u521B\u5EFA\u5206\u652F\u5E76\u6253\u5F00 PR\uFF1B\u4E0D\u4F1A\u76F4\u63A5\u5199\u5165 ",
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("code", { children: "main" }),
                  "\u3002"
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "ob-iconbtn", "aria-label": "\u5173\u95ED PR \u8868\u5355", onClick: closeSubmitDialog, disabled: Boolean(busy), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "close", size: 16 }) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-submitbox__grid", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-field", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "ob-field__label", htmlFor: "ob-pr-title", children: [
                  "PR \u6807\u9898 ",
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u7ED9\u8BC4\u5BA1\u8005\u7684\u7B2C\u4E00\u5370\u8C61" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                  "input",
                  {
                    ref: prTitleRef,
                    id: "ob-pr-title",
                    type: "text",
                    className: "ob-input",
                    maxLength: 160,
                    value: submitTitle,
                    disabled: Boolean(busy),
                    onChange: (event) => setSubmitTitle(event.target.value),
                    placeholder: defaultProposalTitle(activeDraft, checkFresh ? check?.action : null)
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-field", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "ob-field__label", htmlFor: "ob-pr-desc", children: [
                  "\u7ED9\u8BC4\u5BA1\u8005\u7684\u8BDD ",
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u4E3A\u4EC0\u4E48\u9700\u8981\u5B83\uFF1F\u671F\u5F85\u600E\u6837\u7684\u53CD\u9988\uFF1F" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                  "textarea",
                  {
                    id: "ob-pr-desc",
                    className: "ob-input ob-textarea",
                    rows: 3,
                    maxLength: 3e3,
                    value: submitDescription,
                    disabled: Boolean(busy),
                    onChange: (event) => setSubmitDescription(event.target.value),
                    placeholder: "\u4F8B\u5982\uFF1A\u8FD9\u6B21\u7EBF\u4E0A\u4E8B\u6545\u66B4\u9732\u4E86\u53D1\u5E03\u524D\u68C0\u67E5\u7684\u7F3A\u53E3\uFF1B\u8BF7\u91CD\u70B9\u8BC4\u5BA1\u300C\u9A8C\u6536\u6E05\u5355\u300D\u662F\u5426\u8DB3\u591F\u5177\u4F53\u3002"
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-submitbox__receipt", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "file", size: 14 }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u76EE\u6807\u6587\u4EF6" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("code", { children: checkFresh && check?.targetPath ? check.targetPath : targetPreview }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("em", { children: actionPreview })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "shield", size: 14 }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u53D1\u5E03\u8DEF\u5F84" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u4FDD\u5B58 \u2192 \u6821\u9A8C \u2192 \u65B0\u5206\u652F \u2192 Pull Request \u2192 \u540C\u4F34\u8BC4\u5BA1 \u2192 \u5408\u5E76 \u2192 \u4E0B\u4E00\u8F6E\u540C\u6B65\u751F\u6548" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ob-submitbox__actions", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "ob-btn ob-btn--ghost", onClick: closeSubmitDialog, disabled: Boolean(busy), children: "\u518D\u68C0\u67E5\u4E00\u4E0B" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "ob-btn ob-btn--mint", onClick: confirmSubmit, disabled: Boolean(busy), children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "send", size: 15 }),
                busy === "submit" ? "\u6B63\u5728\u521B\u5EFA PR\u2026" : "\u786E\u8BA4\u521B\u5EFA Pull Request"
              ] })
            ] })
          ]
        }
      )
    ] }), portalTarget)
  ] });
}

// src/client/views/review.jsx
var import_react7 = __toESM(require("react"), 1);
var import_react_dom2 = require("react-dom");
var import_jsx_runtime6 = require("react/jsx-runtime");
var AUTOREFRESH_MS = 3e4;
var STATE_META = {
  open: { label: "\u5F00\u653E", tone: "open" },
  merged: { label: "\u5DF2\u5408\u5E76", tone: "merged" },
  closed: { label: "\u5DF2\u5173\u95ED", tone: "closed" }
};
var FILTERS2 = [
  { key: "all", label: "\u5168\u90E8" },
  { key: "open", label: "\u5F00\u653E" },
  { key: "merged", label: "\u5DF2\u5408\u5E76" },
  { key: "closed", label: "\u5DF2\u5173\u95ED" }
];
var KIND_META = {
  added: { label: "\u65B0\u589E", icon: "plus", tone: "mint" },
  updated: { label: "\u66F4\u65B0", icon: "pen", tone: "cyan" },
  removed: { label: "\u5220\u9664", icon: "trash", tone: "rose" },
  unchanged: { label: "\u672A\u53D8", icon: "minus", tone: "muted" }
};
var MANIFEST_MODE = {
  explicit: "\u663E\u5F0F\u6E05\u5355",
  auto: "\u81EA\u52A8\u53D1\u73B0",
  unknown: "\u65E0\u6CD5\u786E\u8BA4",
  none: "\u65E0\u6E05\u5355"
};
var FIELD_STATUS_LABEL = { added: "\u65B0\u589E", removed: "\u79FB\u9664", changed: "\u4FEE\u6539" };
function describeError(error, fallback = "\u64CD\u4F5C\u672A\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002") {
  if (!error) return fallback;
  if (typeof error === "string") return error;
  return error.message || fallback;
}
function repoLabel(repository) {
  const owner = repository?.owner || repository?.fullName?.split("/")?.[0] || "";
  const name = repository?.repo || repository?.fullName?.split("/")?.[1] || "";
  return owner && name ? `${owner}/${name}` : "\u5C1A\u672A\u7ED1\u5B9A\u4ED3\u5E93";
}
function stateOf(item) {
  if (item?.state === "merged") return STATE_META.merged;
  if (item?.state === "closed") return STATE_META.closed;
  return STATE_META.open;
}
function signalOf(item) {
  if (item.state === "merged") return { tone: "muted", icon: "check", label: "\u5DF2\u5F52\u6863 \xB7 \u5408\u5E76" };
  if (item.state === "closed") return { tone: "muted", icon: "minus", label: "\u5DF2\u5F52\u6863 \xB7 \u5173\u95ED" };
  if (item.summarySkipped) return { tone: "checking", icon: "clock", label: "\u6458\u8981\u672A\u8BC4\u4F30" };
  if (item.summaryError) return { tone: "blocked", icon: "alert", label: "\u6458\u8981\u8BC4\u4F30\u5931\u8D25" };
  if (!item.sameRepo) return { tone: "muted", icon: "info", label: "\u975E\u672C\u4ED3\u5E93 PR" };
  if (!item.managedBranch) return { tone: "blocked", icon: "alert", label: "\u975E\u53D7\u7BA1\u5206\u652F" };
  if (!item.summary) return { tone: "checking", icon: "clock", label: "\u6B63\u5728\u8BC4\u4F30" };
  if (item.summary.mergeReady) {
    return item.summary.warningsCount ? { tone: "warn", icon: "alert", label: `\u53EF\u5408\u5E76 \xB7 ${item.summary.warningsCount} \u6761\u63D0\u9192` } : { tone: "ok", icon: "shield", label: "\u95E8\u7981\u901A\u8FC7 \xB7 \u53EF\u5408\u5E76" };
  }
  return { tone: "blocked", icon: "alert", label: `${item.summary.blockersCount} \u9879\u963B\u585E` };
}
function formatValue(value, empty = "\uFF08\u672A\u8BBE\u7F6E\uFF09") {
  if (value === void 0 || value === null || value === "") return empty;
  if (Array.isArray(value)) {
    if (value.length === 0) return empty;
    return value.map((item) => formatValue(item, "\uFF08\u7A7A\uFF09")).join("\u3001");
  }
  if (typeof value === "boolean") return value ? "\u662F" : "\u5426";
  if (typeof value === "object") {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}
function formatMetaValue(value) {
  if (value === void 0 || value === null || value === "") return "\uFF08\u7A7A\uFF09";
  if (typeof value === "object") {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}
function reviewTone(detail) {
  if (detail.state === "merged") return "merged";
  if (detail.state === "closed") return "closed";
  return detail.verdict?.mergeReady ? "ready" : "blocked";
}
function reviewCopy(detail, now, status) {
  const verdict = detail.verdict || {};
  const warnings = Array.isArray(verdict.warnings) ? verdict.warnings : [];
  const blockers = Array.isArray(verdict.blockers) ? verdict.blockers : [];
  const checks = Array.isArray(detail.checks) ? detail.checks : [];
  const gateText = checks.length ? `${checks.length} \u9879\u95E8\u7981` : "\u95E8\u7981";
  const outcome = detail.reviewOutcome || null;
  const cleanupFailed = Boolean(outcome?.branchCleanup && outcome.branchCleanup.ok === false);
  const cleanupNote = cleanupFailed ? " \u53D7\u7BA1\u5206\u652F\u672A\u80FD\u81EA\u52A8\u6E05\u7406\uFF0C\u53EF\u5728 GitHub \u624B\u52A8\u5220\u9664\u3002" : "";
  if (detail.state === "merged") {
    const when = detail.mergedAt ? `${formatRelative(detail.mergedAt, now)}\u5B8C\u6210\u5408\u5E76` : "\u5DF2\u5408\u5E76";
    const syncedAt = status?.lastSuccessAt ? Date.parse(status.lastSuccessAt) : NaN;
    const outcomeAt = outcome?.at ? Date.parse(outcome.at) : NaN;
    const syncedLater = Number.isFinite(syncedAt) && Number.isFinite(outcomeAt) && syncedAt > outcomeAt;
    const refreshed = outcome?.refreshOk === true || syncedLater;
    const failed = outcome?.refreshOk === false && !syncedLater;
    if (failed) {
      return {
        kicker: "MERGED / \u89C4\u8303\u5F85\u5237\u65B0",
        title: "\u5DF2\u5408\u5E76\uFF0C\u4F46\u89C4\u8303\u5C1A\u672A\u5237\u65B0\u5230\u672C\u5730",
        desc: `${when}\uFF0C\u5408\u5E76\u672C\u8EAB\u5DF2\u6210\u529F\u5E76\u5F52\u6863\uFF1B\u968F\u540E\u7684\u540C\u6B65\u5237\u65B0\u5931\u8D25\uFF0C\u5BA2\u6237\u7AEF\u4F1A\u6309\u540C\u6B65\u95F4\u9694\u81EA\u52A8\u91CD\u8BD5\uFF0C\u4E5F\u53EF\u4EE5\u5230\u6982\u89C8\u624B\u52A8\u540C\u6B65\u3002${cleanupNote}`
      };
    }
    if (refreshed) {
      return {
        kicker: "MERGED / \u5DF2\u5F52\u6863",
        title: "\u5DF2\u5408\u5E76\uFF0C\u89C4\u8303\u56DE\u5230\u540C\u6B65\u94FE\u8DEF",
        desc: `${when}\uFF0C\u5F53\u524D\u5BA1\u9605\u5FEB\u7167\u4EC5\u4F5C\u7559\u5B58\uFF1B\u89C4\u8303\u5185\u5BB9\u5DF2\u968F\u5408\u5E76\u540E\u7684\u5237\u65B0\u8FDB\u5165\u56E2\u961F\u4E0A\u4E0B\u6587\u3002${cleanupNote}`
      };
    }
    return {
      kicker: "MERGED / \u5DF2\u5F52\u6863",
      title: "\u5DF2\u5408\u5E76\uFF0C\u89C4\u8303\u5DF2\u5F52\u6863",
      desc: `${when}\uFF0C\u5F53\u524D\u5BA1\u9605\u5FEB\u7167\u4EC5\u4F5C\u7559\u5B58\uFF1B\u5408\u5E76\u540E\u7684\u540C\u6B65\u7ED3\u679C\u8BF7\u4EE5\u540C\u6B65\u72B6\u6001\u4E0E\u6D3B\u52A8\u8BB0\u5F55\u4E3A\u51C6\u3002${cleanupNote}`
    };
  }
  if (detail.state === "closed") {
    return {
      kicker: "CLOSED / \u5DF2\u5F52\u6863",
      title: "\u5DF2\u5173\u95ED\uFF0C\u672A\u5408\u5165\u4EFB\u4F55\u53D8\u66F4",
      desc: `\u8FD9\u4E2A PR \u5DF2\u5173\u95ED\uFF0C\u6CA1\u6709\u4FEE\u6539 ${detail.base || "\u9ED8\u8BA4\u5206\u652F"}\u3002${cleanupNote || "\u9700\u8981\u8C03\u6574\u65F6\u53EF\u4EE5\u91CD\u65B0\u4ECE\u521B\u4F5C\u5DE5\u574A\u53D1\u8D77\u63D0\u6848\u3002"}`
    };
  }
  if (verdict.mergeReady) {
    return {
      kicker: "READY TO MERGE / \u95E8\u7981\u901A\u8FC7",
      title: "\u95E8\u7981\u901A\u8FC7\uFF0C\u53EF\u4EE5\u5408\u5E76",
      desc: warnings.length ? `${gateText}\u5168\u90E8\u901A\u8FC7\uFF0C\u53E6\u6709 ${warnings.length} \u6761\u63D0\u9192\u4F9B\u4F60\u5224\u65AD\u3002\u5408\u5E76\u65F6\u4F1A\u518D\u6B21\u6821\u9A8C headSha\uFF0C\u5E76\u4EE5 squash \u65B9\u5F0F\u5408\u5165\u3001\u5237\u65B0\u89C4\u8303\u3002` : `${gateText}\u5168\u90E8\u901A\u8FC7\u3002\u5408\u5E76\u65F6\u4F1A\u518D\u6B21\u6821\u9A8C headSha\uFF0C\u5E76\u4EE5 squash \u65B9\u5F0F\u5408\u5165\u9ED8\u8BA4\u5206\u652F\u3001\u5237\u65B0\u56E2\u961F\u89C4\u8303\u3002`
    };
  }
  return {
    kicker: "BLOCKED / \u6682\u4E0D\u80FD\u5408\u5E76",
    title: "\u95E8\u7981\u672A\u901A\u8FC7\uFF0C\u6682\u4E0D\u80FD\u5408\u5E76",
    desc: blockers.length ? `\u8FD8\u6709 ${blockers.length} \u9879\u963B\u585E\u9700\u8981\u5148\u5904\u7406\u3002\u4FEE\u590D\u540E\u628A\u65B0\u63D0\u4EA4\u63A8\u5230\u540C\u4E00\u5206\u652F\uFF0C\u518D\u70B9\u300C\u5237\u65B0\u5FEB\u7167\u300D\u6838\u9A8C\u3002` : "\u5F53\u524D\u72B6\u6001\u4E0D\u6EE1\u8DB3\u5408\u5E76\u6761\u4EF6\uFF0C\u8BF7\u67E5\u770B\u4E0B\u65B9\u95E8\u7981\u4E0E\u963B\u65AD\u539F\u56E0\u3002"
  };
}
function VerdictGlyph({ tone }) {
  const icon = tone === "ready" ? "shield" : tone === "merged" ? "check" : tone === "closed" ? "minus" : "alert";
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: cx("ob-review-verdict__glyph", `is-${tone}`), "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: icon, size: 22 }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-verdict__ring" })
  ] });
}
function DiffHunks({ change }) {
  const body = change.body || {};
  const hunks = Array.isArray(body.hunks) ? body.hunks : [];
  if (!hunks.length) {
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("p", { className: "ob-review-nodiff", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "info", size: 13 }),
      "\u6CA1\u6709\u53EF\u5C55\u793A\u7684\u9010\u884C\u6B63\u6587\u5DEE\u5F02\u3002"
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-diff", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-diff__bar", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-diff__name", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "code", size: 12 }),
        "BODY DIFF"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-diff__meta", children: [
        body.fallback ? "\u4FDD\u5B88\u6574\u5757\u5DEE\u5F02" : `${hunks.length} \u4E2A\u7247\u6BB5`,
        body.truncated ? " \xB7 \u5DF2\u622A\u65AD" : ""
      ] })
    ] }),
    hunks.map((hunk, hunkIndex) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-hunk", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-hunk__head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-hunk__path", children: change.path }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("code", { children: hunk.header })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "ob-review-hunk__body", role: "group", "aria-label": `${change.path} \u7B2C ${hunkIndex + 1} \u4E2A\u5DEE\u5F02\u7247\u6BB5`, children: (hunk.lines || []).map((line, lineIndex) => {
        const kind = line.t === "+" ? "add" : line.t === "-" ? "del" : "ctx";
        return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: cx("ob-review-line", `is-${kind}`), children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-line__no", "aria-hidden": "true", children: line.oldLine ?? "" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-line__no", "aria-hidden": "true", children: line.newLine ?? "" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-line__sign", "aria-hidden": "true", children: line.t === " " ? "" : line.t }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("code", { className: "ob-review-line__code", children: [
            kind === "add" && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-sr", children: "\u65B0\u589E\uFF1A" }),
            kind === "del" && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-sr", children: "\u5220\u9664\uFF1A" }),
            line.s === "" ? " " : line.s
          ] })
        ] }, lineIndex);
      }) })
    ] }, hunkIndex)),
    body.truncated && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("p", { className: "ob-review-truncate", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "info", size: 12 }),
      "\u5DEE\u5F02\u8F83\u957F\uFF0C\u53EA\u5C55\u793A\u4E86\u524D\u9762\u7684\u90E8\u5206\uFF1B\u5B8C\u6574\u6B63\u6587\u8BF7\u5728 GitHub \u67E5\u770B\u6587\u4EF6\u3002"
    ] }),
    body.fallback && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("p", { className: "ob-review-truncate", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "info", size: 12 }),
      "\u6B63\u6587\u884C\u6570\u6216\u77E9\u9635\u8FC7\u5927\uFF0C\u5DF2\u5207\u6362\u4E3A\u4FDD\u5B88\u7684\u6574\u5757\u5DEE\u5F02\u5E76\u9650\u5236\u5C55\u793A\u884C\u6570\u3002"
    ] })
  ] });
}
function ReviewSkeletonCard() {
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-skelcard", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Skeleton, { className: "ob-review-skel ob-review-skel--line1" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Skeleton, { className: "ob-review-skel ob-review-skel--line2" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-skelrow", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Skeleton, { className: "ob-review-skel ob-review-skel--pill" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Skeleton, { className: "ob-review-skel ob-review-skel--pill" })
    ] })
  ] });
}
function ReviewDetailSkeleton() {
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-card ob-review-detail-skel", role: "status", "aria-label": "\u6B63\u5728\u8BFB\u53D6\u5BA1\u9605\u8BE6\u60C5", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-detail-skel__head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Skeleton, { className: "ob-review-skel ob-review-skel--kicker" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Skeleton, { className: "ob-review-skel ob-review-skel--title" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Skeleton, { className: "ob-review-skel ob-review-skel--meta" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Skeleton, { className: "ob-review-skel ob-review-skel--hero" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "ob-review-detail-skel__metrics", children: [0, 1, 2, 3].map((item) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Skeleton, { className: "ob-review-skel ob-review-skel--metric" }, item)) }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Skeleton, { className: "ob-review-skel ob-review-skel--block" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Skeleton, { className: "ob-review-skel ob-review-skel--block ob-review-skel--tall" })
  ] });
}
function PendingLabel({ hasItems, filter, hasRepository, onShowAll, onAuthor, onSettings }) {
  if (!hasRepository) {
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-card ob-review-void", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-void__glyph", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "repo", size: 24 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "ob-card__kicker", children: "CONNECT A REPOSITORY" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("h2", { children: "\u8FD8\u6CA1\u6709\u7ED1\u5B9A\u89C4\u8303\u4ED3\u5E93" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { children: "\u5BA1\u9605\u5BA4\u4ECE\u56E2\u961F GitHub \u4ED3\u5E93\u8BFB\u53D6 Pull Request\u3002\u5148\u5230\u8BBE\u7F6E\u91CC\u8FDE\u63A5 owner/repo \u5E76\u5B8C\u6210\u9996\u6B21\u540C\u6B65\uFF0C\u518D\u56DE\u6765\u5BA1\u9605\u53D8\u66F4\u3002" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { type: "button", className: "ob-btn ob-btn--mint", onClick: onSettings, children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "settings", size: 15 }),
        "\u53BB\u8BBE\u7F6E\u91CC\u8FDE\u63A5\u4ED3\u5E93"
      ] })
    ] });
  }
  if (!hasItems) {
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-card ob-review-void", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-void__glyph", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "gitPull", size: 24 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "ob-card__kicker", children: "NOTHING TO REVIEW YET" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("h2", { children: "\u8FD8\u6CA1\u6709\u53EF\u5BA1\u9605\u7684 Pull Request" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { children: "\u5728\u521B\u4F5C\u5DE5\u574A\u5199\u4E00\u6761\u89C4\u8303\u5E76\u53D1\u8D77 PR\uFF0C\u5B83\u5C31\u4F1A\u51FA\u73B0\u5728\u8FD9\u91CC\u3002\u4F60\u4E5F\u53EF\u4EE5\u76F4\u63A5\u5728\u56E2\u961F\u4ED3\u5E93\u91CC\u624B\u5DE5\u5F00 PR\u2014\u2014\u6765\u81EA\u53D7\u7BA1\u5206\u652F\u7684\u6539\u52A8\u4F1A\u88AB\u8BC6\u522B\u4E3A\u5BA1\u9605\u5BF9\u8C61\u3002" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { type: "button", className: "ob-btn ob-btn--mint", onClick: onAuthor, children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "pen", size: 15 }),
        "\u53BB\u521B\u4F5C\u5DE5\u574A\u5199\u6807\u51C6"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-void__points", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "shield", size: 13 }),
          "\u56DB\u9053\u95E8\u7981\u81EA\u52A8\u68C0\u67E5"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "code", size: 13 }),
          "\u9010\u5B57\u6BB5\u3001\u9010\u884C\u5BF9\u7167"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "check", size: 13 }),
          "\u5408\u5E76\u540E\u540C\u6B65\u56DE\u5199"
        ] })
      ] })
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-card ob-review-void", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-void__glyph", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "search", size: 24 }) }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "ob-card__kicker", children: "EMPTY QUEUE" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("h2", { children: filter === "open" ? "\u5F53\u524D\u6CA1\u6709\u5F00\u653E\u7684 PR" : "\u8FD9\u4E2A\u7B5B\u9009\u4E0B\u6CA1\u6709 PR" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { children: "\u6362\u4E00\u4E2A\u72B6\u6001\u7B5B\u9009\uFF0C\u6216\u67E5\u770B\u5168\u90E8\u5BA1\u9605\u8BB0\u5F55\uFF1B\u5DF2\u5408\u5E76\u4E0E\u5DF2\u5173\u95ED\u7684 PR \u4E5F\u4F1A\u4FDD\u7559\u5728\u8FD9\u91CC\uFF0C\u65B9\u4FBF\u56DE\u6EAF\u3002" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { type: "button", className: "ob-btn ob-btn--mint", onClick: onShowAll, children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "list", size: 15 }),
      "\u67E5\u770B\u5168\u90E8 PR"
    ] })
  ] });
}
function ReviewView({ data, now, call, mutate, pushToast, navigate, portalRootRef }) {
  const repository = data?.repository || {};
  const hasRepository = Boolean(repository.owner && repository.repo);
  const repoText = repoLabel(repository);
  const storeKey = `${repository.fullName || `${repository.owner || ""}/${repository.repo || ""}`}|${repository.ref || ""}`;
  const [list, setList] = (0, import_react7.useState)(null);
  const [listLoading, setListLoading] = (0, import_react7.useState)(true);
  const [listRefreshing, setListRefreshing] = (0, import_react7.useState)(false);
  const [listError, setListError] = (0, import_react7.useState)("");
  const [filter, setFilter] = (0, import_react7.useState)("open");
  const [selectedNumber, setSelectedNumber] = (0, import_react7.useState)(null);
  const [detail, setDetail] = (0, import_react7.useState)(null);
  const [detailLoading, setDetailLoading] = (0, import_react7.useState)(false);
  const [detailError, setDetailError] = (0, import_react7.useState)("");
  const [expanded, setExpanded] = (0, import_react7.useState)(() => /* @__PURE__ */ new Set());
  const [manualRefreshing, setManualRefreshing] = (0, import_react7.useState)(false);
  const [confirmKind, setConfirmKind] = (0, import_react7.useState)(null);
  const [actionBusy, setActionBusy] = (0, import_react7.useState)(false);
  const [actionError, setActionError] = (0, import_react7.useState)("");
  const mountedRef = (0, import_react7.useRef)(true);
  const listReqRef = (0, import_react7.useRef)(0);
  const detailReqRef = (0, import_react7.useRef)(0);
  const filterRef = (0, import_react7.useRef)("open");
  const expandedForRef = (0, import_react7.useRef)(null);
  const confirmRef = (0, import_react7.useRef)(null);
  const confirmCancelRef = (0, import_react7.useRef)(null);
  const confirmTriggerRef = (0, import_react7.useRef)(null);
  const portalTarget = portalRootRef?.current || null;
  const loadList = (0, import_react7.useCallback)(async ({ silent = false } = {}) => {
    if (!hasRepository) {
      setList({ items: [], total: 0, generatedAt: "" });
      setListError("");
      setListLoading(false);
      setListRefreshing(false);
      return null;
    }
    const req = ++listReqRef.current;
    if (silent) setListRefreshing(true);
    else setListLoading(true);
    try {
      const result = await call("reviewList", { request: { state: "all" } });
      if (req !== listReqRef.current || !mountedRef.current) return null;
      const items2 = Array.isArray(result?.items) ? result.items : [];
      const active = filterRef.current;
      const visible = active === "all" ? items2 : items2.filter((item) => item.state === active);
      setList({ ...result || {}, items: items2 });
      setListError("");
      setSelectedNumber((previous) => {
        if (previous != null && visible.some((item) => item.number === previous)) return previous;
        return visible[0]?.number ?? null;
      });
      return result;
    } catch (error) {
      if (req !== listReqRef.current || !mountedRef.current) return null;
      setListError(describeError(error, "\u65E0\u6CD5\u8BFB\u53D6\u5BA1\u9605\u961F\u5217\uFF0C\u8BF7\u68C0\u67E5\u4ED3\u5E93\u6743\u9650\u4E0E\u7F51\u7EDC\u540E\u91CD\u8BD5\u3002"));
      return null;
    } finally {
      if (req === listReqRef.current && mountedRef.current) {
        setListLoading(false);
        setListRefreshing(false);
      }
    }
  }, [call, hasRepository]);
  const loadDetail = (0, import_react7.useCallback)(async (number, { silent = false } = {}) => {
    if (number == null || !hasRepository) return null;
    const req = ++detailReqRef.current;
    if (!silent) {
      setDetail((previous) => previous?.number === number ? previous : null);
      setDetailLoading(true);
    }
    setDetailError("");
    try {
      const result = await call("reviewDetail", { request: { number } });
      if (req !== detailReqRef.current || !mountedRef.current) return null;
      if (result?.number !== number) throw new Error("\u5BA1\u9605\u8BE6\u60C5\u4E0E\u6240\u9009 PR \u4E0D\u4E00\u81F4\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002");
      const changes2 = Array.isArray(result.changes) ? result.changes : [];
      setDetail(result);
      if (expandedForRef.current !== number) {
        expandedForRef.current = number;
        const first = changes2.find((change) => change.kind !== "unchanged") || changes2[0];
        setExpanded(new Set(first ? [first.path] : []));
      } else {
        setExpanded((previous) => {
          const valid = new Set(changes2.map((change) => change.path));
          const next = new Set([...previous].filter((path) => valid.has(path)));
          return next.size === previous.size && [...next].every((path) => previous.has(path)) ? previous : next;
        });
      }
      return result;
    } catch (error) {
      if (req !== detailReqRef.current || !mountedRef.current) return null;
      setDetailError(describeError(error, "\u65E0\u6CD5\u8BFB\u53D6\u5BA1\u9605\u8BE6\u60C5\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"));
      if (!silent) setDetail(null);
      return null;
    } finally {
      if (req === detailReqRef.current && mountedRef.current) setDetailLoading(false);
    }
  }, [call, hasRepository]);
  (0, import_react7.useEffect)(() => {
    mountedRef.current = true;
    loadList();
    return () => {
      mountedRef.current = false;
      listReqRef.current += 1;
      detailReqRef.current += 1;
    };
  }, [loadList, storeKey]);
  (0, import_react7.useEffect)(() => {
    setConfirmKind(null);
    setActionError("");
    setList(null);
    setListError("");
    setActionBusy(false);
    setManualRefreshing(false);
    setDetail(null);
    setDetailError("");
    setDetailLoading(false);
    setSelectedNumber(null);
    setExpanded(/* @__PURE__ */ new Set());
    expandedForRef.current = null;
    filterRef.current = "open";
    setFilter("open");
  }, [storeKey]);
  (0, import_react7.useEffect)(() => {
    if (selectedNumber == null) {
      detailReqRef.current += 1;
      setDetail(null);
      setDetailLoading(false);
      setDetailError("");
      setExpanded(/* @__PURE__ */ new Set());
      expandedForRef.current = null;
      return void 0;
    }
    loadDetail(selectedNumber);
    return void 0;
  }, [selectedNumber, loadDetail]);
  (0, import_react7.useEffect)(() => {
    const tick = () => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      if (actionBusy || confirmKind) return;
      loadList({ silent: true });
    };
    const timer = window.setInterval(tick, AUTOREFRESH_MS);
    window.addEventListener("focus", tick);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", tick);
    };
  }, [loadList, actionBusy, confirmKind]);
  const items = list?.items || [];
  const counts = (0, import_react7.useMemo)(() => {
    const total = items.length;
    const open = items.filter((item) => item.state === "open").length;
    const merged = items.filter((item) => item.state === "merged").length;
    const closed = items.filter((item) => item.state === "closed").length;
    return { all: total, open, merged, closed };
  }, [items]);
  const visibleItems = (0, import_react7.useMemo)(() => {
    if (filter === "all") return items;
    return items.filter((item) => item.state === filter);
  }, [items, filter]);
  const selectedItem = selectedNumber == null ? null : items.find((item) => item.number === selectedNumber) || null;
  const changeFilter = (next) => {
    if (next === filter) return;
    filterRef.current = next;
    setFilter(next);
    setActionError("");
    const nextVisible = next === "all" ? items : items.filter((item) => item.state === next);
    setSelectedNumber((previous) => nextVisible.some((item) => item.number === previous) ? previous : nextVisible[0]?.number ?? null);
  };
  const selectNumber = (number) => {
    if (number === selectedNumber) return;
    setActionError("");
    setDetailError("");
    setSelectedNumber(number);
  };
  const refreshSnapshot = async () => {
    if (manualRefreshing || actionBusy || !hasRepository) return;
    setManualRefreshing(true);
    try {
      await Promise.all([
        loadList({ silent: Boolean(list) }),
        detail ? loadDetail(detail.number, { silent: true }) : Promise.resolve()
      ]);
    } finally {
      if (mountedRef.current) setManualRefreshing(false);
    }
  };
  const toggleChange = (path) => {
    setExpanded((previous) => {
      const next = new Set(previous);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };
  const openConfirm = (kind, event) => {
    if (actionBusy) return;
    confirmTriggerRef.current = event?.currentTarget || null;
    setActionError("");
    setConfirmKind(kind);
  };
  const closeConfirm = (0, import_react7.useCallback)(() => {
    if (actionBusy) return;
    setConfirmKind(null);
    setActionError("");
  }, [actionBusy]);
  const confirmationOpen = Boolean(confirmKind && detail);
  useModalFocus({
    containerRef: confirmRef,
    initialFocusRef: confirmCancelRef,
    returnFocusRef: confirmTriggerRef,
    onClose: closeConfirm,
    active: confirmationOpen,
    id: "review-confirm"
  });
  const confirmAction = async () => {
    if (!detail || actionBusy) return;
    const kind = confirmKind;
    const number = detail.number;
    const headSha = detail.headSha;
    const base = detail.base || "\u9ED8\u8BA4\u5206\u652F";
    setActionBusy(true);
    setActionError("");
    let result = null;
    try {
      await mutate(async () => {
        const answer = await call(kind === "merge" ? "reviewMerge" : "reviewClose", { request: { number, headSha } });
        result = answer;
        return answer?.status;
      });
      if (!mountedRef.current) return;
      const archivedState = kind === "merge" ? "merged" : "closed";
      const archivedAt = (/* @__PURE__ */ new Date()).toISOString();
      setDetail((previous) => {
        if (!previous || previous.number !== number) return previous;
        const verdict2 = previous.verdict || {};
        const refresh = result?.refresh || {};
        const branchCleanup2 = result?.branchCleanup ?? null;
        return {
          ...previous,
          state: archivedState,
          ...kind === "merge" ? {
            mergedAt: previous.mergedAt || archivedAt,
            reviewOutcome: { action: "merged", refreshOk: refresh.ok !== false, branchCleanup: branchCleanup2, at: archivedAt }
          } : {
            closedAt: previous.closedAt || archivedAt,
            reviewOutcome: { action: "closed", branchCleanup: branchCleanup2, at: archivedAt }
          },
          verdict: { ...verdict2, mergeReady: false, closeReady: false, tone: archivedState, blockers: [] },
          allowedActions: { ...previous.allowedActions || {}, merge: false, close: false }
        };
      });
      setList((previous) => previous ? { ...previous, items: (previous.items || []).map((item) => item.number === number ? { ...item, state: archivedState } : item) } : previous);
      setConfirmKind(null);
      filterRef.current = archivedState;
      setFilter(archivedState);
      const branchCleanup = result?.branchCleanup ?? null;
      if (kind === "merge") {
        const refresh = result?.refresh || {};
        const cleanupFailure = branchCleanup && branchCleanup.ok === false ? " \u53D7\u7BA1\u5206\u652F\u672A\u80FD\u81EA\u52A8\u6E05\u7406\uFF0C\u53EF\u5728 GitHub \u624B\u52A8\u5220\u9664\u3002" : "";
        if (refresh.ok === false) {
          pushToast({
            kind: "error",
            title: "\u5DF2\u5408\u5E76\uFF0C\u4F46\u540C\u6B65\u5237\u65B0\u5931\u8D25",
            message: `#${number} \u5DF2\u4EE5 squash \u65B9\u5F0F\u5408\u5E76\u5230 ${base}\uFF1B\u5408\u5E76\u540E\u7684\u540C\u6B65\u5237\u65B0\u5931\u8D25\uFF08${refresh.error || "\u539F\u56E0\u672A\u77E5"}\uFF09\uFF0C\u5BA2\u6237\u7AEF\u4F1A\u6309\u95F4\u9694\u81EA\u52A8\u91CD\u8BD5\uFF0C\u4E5F\u53EF\u5230\u6982\u89C8\u624B\u52A8\u540C\u6B65\u3002${cleanupFailure}`
          });
        } else {
          const cleaned = branchCleanup?.ok ? "\uFF0C\u53D7\u7BA1\u5206\u652F\u5DF2\u6E05\u7406" : "";
          pushToast({
            kind: "success",
            title: "\u5DF2\u5408\u5E76\u5E76\u540C\u6B65",
            message: `#${number} \u5DF2\u4EE5 squash \u65B9\u5F0F\u5408\u5E76\u5230 ${base}\uFF0C\u89C4\u8303\u5DF2\u5237\u65B0\u5230\u56E2\u961F\u4E0A\u4E0B\u6587${cleaned}\u3002${cleanupFailure}`
          });
        }
      } else if (branchCleanup && branchCleanup.ok === false) {
        pushToast({
          kind: "error",
          title: "PR \u5DF2\u5173\u95ED\uFF0C\u4F46\u53D7\u7BA1\u5206\u652F\u672A\u6E05\u7406",
          message: `#${number} \u5DF2\u5173\u95ED\uFF0C\u6CA1\u6709\u4FEE\u6539 ${base}\uFF1B\u53D7\u7BA1\u5206\u652F\u81EA\u52A8\u6E05\u7406\u5931\u8D25${branchCleanup.message ? `\uFF08${branchCleanup.message}\uFF09` : ""}\uFF0C\u53EF\u5728 GitHub \u624B\u52A8\u5220\u9664\u3002`
        });
      } else {
        pushToast({
          kind: "success",
          title: "PR \u5DF2\u5173\u95ED\uFF0C\u672A\u5408\u5E76",
          message: `#${number} \u5DF2\u5173\u95ED\uFF0C\u6CA1\u6709\u4FEE\u6539 ${base}${branchCleanup?.ok ? "\uFF1B\u53D7\u7BA1\u5206\u652F\u5DF2\u6E05\u7406\u3002" : "\u3002"}`
        });
      }
      await Promise.all([loadList({ silent: false }), loadDetail(number, { silent: false })]);
    } catch (error) {
      if (!mountedRef.current) return;
      const message = describeError(error, "\u64CD\u4F5C\u672A\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
      setActionError(message);
      if (/新提交|head|刷新/i.test(message)) {
        loadList({ silent: true });
        loadDetail(number, { silent: true });
      }
    } finally {
      if (mountedRef.current) setActionBusy(false);
    }
  };
  const checks = Array.isArray(detail?.checks) ? detail.checks : [];
  const checksOk = checks.filter((check) => check.ok).length;
  const verdict = detail?.verdict || {};
  const blockers = Array.isArray(verdict.blockers) ? verdict.blockers : [];
  const warnings = Array.isArray(verdict.warnings) ? verdict.warnings : [];
  const stats = detail?.stats || {};
  const changes = Array.isArray(detail?.changes) ? detail.changes : [];
  const manifest = detail?.manifest || null;
  const allowedMerge = Boolean(detail && (detail.allowedActions?.merge ?? verdict.mergeReady));
  const allowedClose = Boolean(detail && (detail.allowedActions?.close ?? verdict.closeReady));
  const tone = detail ? reviewTone(detail) : "blocked";
  const copy = detail ? reviewCopy(detail, now, data?.status) : null;
  const stateMeta = detail ? stateOf(detail) : null;
  const allExpanded = changes.length > 0 && changes.every((change) => expanded.has(change.path));
  const detailStale = Boolean(detail && detailError);
  const showManifest = Boolean(manifest && (manifest.changed || manifest.error || manifest.metadata?.length || manifest.beforeCount > 0 || manifest.afterCount > 0 || manifest.mode === "explicit" || manifest.mode === "unknown"));
  const modeText = (mode) => MANIFEST_MODE[mode] || mode || "\u672A\u77E5";
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-page ob-review", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("header", { className: "ob-pagehead", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-eyebrow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-eyebrow__dot" }),
          "REVIEW ROOM",
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-eyebrow__slash", children: "/" }),
          "\u5728\u5408\u5E76\u4E4B\u524D\uFF0C\u628A\u53D8\u66F4\u770B\u6E05\u695A"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("h1", { className: "ob-pagehead__title", children: "\u5BA1\u9605\u5BA4" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "ob-pagehead__desc", children: "\u628A\u521B\u4F5C\u5DE5\u574A\u63D0\u4EA4\u7684\u89C4\u8303 PR \u62C9\u5230\u540C\u4E00\u5F20\u5BA1\u9605\u53F0\uFF1A\u9010\u5B57\u6BB5\u5BF9\u7167\u3001\u9010\u884C\u770B diff\u3001\u9010\u9879\u6838\u95E8\u7981\uFF1B\u786E\u8BA4\u65E0\u8BEF\u540E\u5408\u5E76\uFF0C\u8BA9\u65B0\u6807\u51C6\u81EA\u52A8\u56DE\u5230\u540C\u6B65\u94FE\u8DEF\u3002\u5408\u5E76\u4E0E\u5173\u95ED\u90FD\u53EA\u4F1A\u64CD\u4F5C\u53D7\u7BA1\u5206\u652F\u4E0A\u7684 PR\u3002" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-pagehead__side ob-review__headside", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-bridge-source", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "repo", size: 13 }),
          repoText
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-bridge-source ob-bridge-source--rev", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "gitPull", size: 12 }),
          list ? `${list.total ?? items.length} \u4E2A PR \xB7 ${counts.open} \u5F00\u653E` : "\u8BFB\u53D6\u961F\u5217\u4E2D"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-grid", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("section", { className: "ob-card ob-review-queue", "aria-labelledby": "ob-review-queue-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-queue__head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-eyebrow ob-eyebrow--muted", children: "QUEUE / \u5F85\u5BA1\u53D8\u66F4" }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("h2", { id: "ob-review-queue-title", children: "\u5BA1\u9605\u961F\u5217" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "ob-iconbtn",
              "aria-label": "\u5237\u65B0\u5BA1\u9605\u961F\u5217",
              title: "\u5237\u65B0\u5BA1\u9605\u961F\u5217",
              onClick: () => loadList({ silent: Boolean(list) }),
              disabled: listLoading || listRefreshing || !hasRepository,
              children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "refresh", size: 15, className: listRefreshing ? "ob-spin" : "" })
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "ob-review-filters", role: "group", "aria-label": "\u6309 PR \u72B6\u6001\u7B5B\u9009", children: FILTERS2.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
          "button",
          {
            type: "button",
            className: cx("ob-review-filter", filter === entry.key && "is-active"),
            "aria-pressed": filter === entry.key,
            onClick: () => changeFilter(entry.key),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: entry.label }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("i", { children: counts[entry.key] ?? 0 })
            ]
          },
          entry.key
        )) }),
        listError && list && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-stale", role: "status", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "alert", size: 13 }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
            "\u5237\u65B0\u5931\u8D25\uFF0C\u663E\u793A\u4E0A\u6B21\u7ED3\u679C\uFF1A",
            listError
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "ob-review-link", onClick: () => loadList({ silent: true }), children: "\u91CD\u8BD5" })
        ] }),
        listLoading && !list ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-skelwrap", role: "status", "aria-label": "\u6B63\u5728\u8BFB\u53D6\u5BA1\u9605\u961F\u5217", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(ReviewSkeletonCard, {}),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(ReviewSkeletonCard, {}),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(ReviewSkeletonCard, {})
        ] }) : listError && !list ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          EmptyState,
          {
            icon: "alert",
            title: "\u65E0\u6CD5\u8BFB\u53D6\u5BA1\u9605\u961F\u5217",
            description: listError,
            action: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { type: "button", className: "ob-btn ob-btn--outline ob-btn--sm", onClick: () => loadList(), children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "refresh", size: 13 }),
              "\u91CD\u8BD5"
            ] })
          }
        ) : visibleItems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "ob-review-queue__empty", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          EmptyState,
          {
            icon: !hasRepository ? "repo" : filter === "open" ? "check" : "search",
            title: !hasRepository ? "\u5C1A\u672A\u7ED1\u5B9A\u4ED3\u5E93" : filter === "open" ? "\u6CA1\u6709\u5F00\u653E\u7684 PR" : "\u8FD9\u4E2A\u7B5B\u9009\u4E0B\u6CA1\u6709 PR",
            description: !hasRepository ? "\u5148\u5728\u8BBE\u7F6E\u91CC\u8FDE\u63A5\u56E2\u961F GitHub \u4ED3\u5E93\u3002" : filter === "open" ? "\u65B0\u63D0\u6848\u4F1A\u51FA\u73B0\u5728\u8FD9\u91CC\uFF1B\u4E5F\u53EF\u4EE5\u5207\u6362\u5230\u300C\u5168\u90E8\u300D\u56DE\u770B\u5386\u53F2\u3002" : "\u6362\u4E00\u4E2A\u7B5B\u9009\uFF0C\u6216\u67E5\u770B\u5168\u90E8\u5BA1\u9605\u8BB0\u5F55\u3002",
            action: filter !== "all" && hasRepository ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "ob-btn ob-btn--outline ob-btn--sm", onClick: () => changeFilter("all"), children: "\u67E5\u770B\u5168\u90E8" }) : null
          }
        ) }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "ob-review-list", "aria-label": "Pull Request \u5217\u8868", children: visibleItems.map((item) => {
          const state = stateOf(item);
          const signal = signalOf(item);
          const isSelected = selectedNumber === item.number;
          const itemStats = item.summary?.stats;
          const itemChecks = Array.isArray(item.summary?.checks) ? item.summary.checks : [];
          return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
            "button",
            {
              type: "button",
              className: cx("ob-review-card", isSelected && "is-selected"),
              "aria-current": isSelected ? "true" : void 0,
              "aria-label": `PR #${item.number} ${item.title || "\u65E0\u6807\u9898"}\uFF0C${item.draft && item.state === "open" ? "\u8349\u7A3F PR" : state.label}`,
              onClick: () => selectNumber(item.number),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-card__top", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-card__num", children: [
                    "#",
                    item.number
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: cx("ob-review-state", `is-${state.tone}`), children: item.state === "open" && item.draft ? "\u8349\u7A3F PR" : state.label }),
                  item.state === "open" && item.sameRepo === false && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-flag", children: "fork" }),
                  item.state === "open" && item.sameRepo !== false && item.managedBranch === false && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-flag is-warn", children: "\u975E\u53D7\u7BA1\u5206\u652F" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("strong", { className: "ob-review-card__title", children: item.title || "\uFF08\u65E0\u6807\u9898 PR\uFF09" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-card__meta", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "user", size: 11 }),
                    item.author || "unknown"
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-dotsep", "aria-hidden": "true", children: "\xB7" }),
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
                    formatRelative(item.updatedAt || item.createdAt, now),
                    "\u66F4\u65B0"
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-card__bottom", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: cx("ob-review-signal", `is-${signal.tone}`), children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: signal.icon, size: 12 }),
                    signal.label
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-card__stats", children: [
                    itemChecks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-checkdots", "aria-hidden": "true", children: itemChecks.map((check) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("i", { className: check.ok ? "is-ok" : "is-bad" }, check.key)) }),
                    itemStats && itemStats.standards > 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
                      itemStats.standards,
                      " \u6761\u89C4\u8303"
                    ] }),
                    itemStats && (itemStats.additions > 0 || itemStats.deletions > 0) && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-card__changes", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "is-add", children: [
                        "+",
                        itemStats.additions
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "is-del", children: [
                        "\u2212",
                        itemStats.deletions
                      ] })
                    ] })
                  ] })
                ] })
              ]
            },
            item.number
          );
        }) }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-queue__foot", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "refresh", size: 11 }),
            "\u6BCF 30 \u79D2\u9759\u9ED8\u5237\u65B0\u961F\u5217"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: list?.generatedAt ? `${formatRelative(list.generatedAt, now)}\u66F4\u65B0` : "\u7B49\u5F85\u9996\u6B21\u8BFB\u53D6" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-detailcol", children: [
        !detail && detailLoading && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(ReviewDetailSkeleton, {}),
        !detail && !detailLoading && !detailError && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          PendingLabel,
          {
            hasItems: items.length > 0,
            filter,
            hasRepository,
            onShowAll: () => changeFilter("all"),
            onAuthor: () => navigate?.("authoring"),
            onSettings: () => navigate?.("settings")
          }
        ),
        !detail && !detailLoading && detailError && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-card ob-review-void ob-review-void--error", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-void__glyph is-danger", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "alert", size: 24 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "ob-card__kicker", children: "REVIEW UNAVAILABLE" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("h2", { children: "\u5BA1\u9605\u8BE6\u60C5\u6CA1\u6709\u52A0\u8F7D\u51FA\u6765" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { children: detailError }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-void__actions", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { type: "button", className: "ob-btn ob-btn--mint", onClick: () => selectedNumber != null && loadDetail(selectedNumber), children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "refresh", size: 14 }),
              "\u91CD\u8BD5"
            ] }),
            selectedItem?.url && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("a", { className: "ob-btn ob-btn--outline", href: selectedItem.url, target: "_blank", rel: "noreferrer noopener", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "github", size: 14 }),
              "\u5728 GitHub \u6253\u5F00 PR",
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "external", size: 11 })
            ] })
          ] })
        ] }),
        detail && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-detail", "aria-busy": detailLoading || void 0, children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("header", { className: cx("ob-review-hero", `is-${tone}`), children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-hero__glow", "aria-hidden": "true" }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-hero__top", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-hero__ident", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-hero__kicker", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "gitPull", size: 13 }),
                  "REVIEW SNAPSHOT",
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "\xB7" }),
                  "PR #",
                  detail.number
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("h2", { className: "ob-review-hero__title", children: detail.title || "\uFF08\u65E0\u6807\u9898 PR\uFF09" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-hero__meta", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "user", size: 12 }),
                    detail.author || "unknown"
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-hero__branch", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("code", { children: detail.branch || "\u2014" }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "arrowRight", size: 11 }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("code", { children: detail.base || "\u2014" })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "hash", size: 11 }),
                    detail.headSha ? shortSha(detail.headSha, 10) : "\u65E0 headSha"
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "clock", size: 12 }),
                    formatRelative(detail.updatedAt, now),
                    "\u66F4\u65B0"
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-hero__tools", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: cx("ob-review-state", `is-${stateMeta.tone}`), children: detail.state === "open" && detail.draft ? "\u8349\u7A3F PR" : stateMeta.label }),
                detail.url && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("a", { className: "ob-btn ob-btn--sm ob-btn--outline", href: detail.url, target: "_blank", rel: "noreferrer noopener", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "github", size: 14 }),
                  "GitHub",
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "external", size: 11 })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: cx("ob-review-verdict", `is-${tone}`), role: "status", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(VerdictGlyph, { tone }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-verdict__copy", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-verdict__kicker", children: copy.kicker }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("strong", { children: copy.title }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { children: copy.desc })
              ] })
            ] }),
            blockers.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-issues is-blockers", role: "note", "aria-label": "\u963B\u585E\u9879", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-issues__head", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "alert", size: 14 }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("strong", { children: "\u963B\u585E\u9879" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: blockers.length })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("ul", { children: blockers.map((entry, index) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("li", { children: entry }, index)) })
            ] }),
            warnings.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: cx("ob-review-issues", blockers.length > 0 ? "is-warnings" : "is-ready-notes"), role: "note", "aria-label": "\u63D0\u9192", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-issues__head", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "info", size: 14 }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("strong", { children: "\u63D0\u9192" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: warnings.length })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("ul", { children: warnings.map((entry, index) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("li", { children: entry }, index)) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-hero__actions", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
                "button",
                {
                  type: "button",
                  className: "ob-btn ob-btn--sm ob-btn--ghost",
                  onClick: refreshSnapshot,
                  disabled: manualRefreshing || actionBusy || detailLoading,
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "refresh", size: 14, className: manualRefreshing ? "ob-spin" : "" }),
                    manualRefreshing ? "\u5237\u65B0\u4E2D\u2026" : "\u5237\u65B0\u5FEB\u7167"
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-hero__spacer" }),
              detail.state === "open" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: "ob-btn ob-btn--sm ob-btn--outline ob-review-closebtn",
                    onClick: (event) => openConfirm("close", event),
                    disabled: !allowedClose || actionBusy || detailLoading,
                    title: !allowedClose ? "\u5F53\u524D PR \u72B6\u6001\u4E0D\u5141\u8BB8\u4ECE\u8FD9\u91CC\u5173\u95ED" : void 0,
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "close", size: 14 }),
                      "\u5173\u95ED PR"
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: "ob-btn ob-btn--sm ob-btn--mint",
                    onClick: (event) => openConfirm("merge", event),
                    disabled: !allowedMerge || actionBusy || detailLoading,
                    title: !allowedMerge ? "\u5148\u5904\u7406\u963B\u585E\u9879\u518D\u5408\u5E76" : void 0,
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "shield", size: 14 }),
                      "\u5408\u5E76 PR"
                    ]
                  }
                )
              ] }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-hero__archived", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: detail.state === "merged" ? "check" : "minus", size: 13 }),
                detail.state === "merged" ? "\u5DF2\u5408\u5E76\uFF0C\u4EC5\u4FDD\u7559\u8BB0\u5F55" : "\u5DF2\u5173\u95ED\uFF0C\u4EC5\u4FDD\u7559\u8BB0\u5F55"
              ] })
            ] })
          ] }),
          detailStale && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-stale is-detail", role: "status", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "alert", size: 13 }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
              "\u5FEB\u7167\u5237\u65B0\u5931\u8D25\uFF0C\u663E\u793A\u7684\u662F\u4E0A\u4E00\u6B21\u7ED3\u679C\uFF1A",
              detailError
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "ob-review-link", onClick: () => loadDetail(detail.number, { silent: true }), children: "\u91CD\u8BD5" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-metrics", "aria-label": "\u53D8\u66F4\u7EDF\u8BA1", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-metric", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-metric__label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "library", size: 13 }),
                "\u89C4\u8303\u53D8\u66F4"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("strong", { className: "ob-review-metric__num", children: [
                stats.standards ?? changes.length,
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("small", { children: "\u6761" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-metric__sub", children: [
                "\u65B0\u589E ",
                stats.added ?? 0,
                " \xB7 \u66F4\u65B0 ",
                stats.updated ?? 0,
                " \xB7 \u5220\u9664 ",
                stats.removed ?? 0
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-metric", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-metric__label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "file", size: 13 }),
                "\u6587\u4EF6\u8303\u56F4"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("strong", { className: "ob-review-metric__num", children: [
                stats.allowed ?? 0,
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("small", { children: [
                  "/ ",
                  stats.files ?? 0,
                  " \u4E2A\u53D7\u7BA1"
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-metric__sub", children: stats.allowed === stats.files ? "\u6539\u52A8\u5168\u90E8\u4F4D\u4E8E\u53D7\u7BA1\u8303\u56F4" : "\u6709\u6539\u52A8\u843D\u5728\u53D7\u7BA1\u8303\u56F4\u4E4B\u5916" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-metric", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-metric__label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "code", size: 13 }),
                "\u884C\u53D8\u66F4"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("strong", { className: "ob-review-metric__num ob-review-metric__num--lines", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "is-add", children: [
                  "+",
                  stats.additions ?? 0
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "is-del", children: [
                  "\u2212",
                  stats.deletions ?? 0
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-metric__sub", children: "\u6309 GitHub PR \u6587\u4EF6\u7EDF\u8BA1" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-metric", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-metric__label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "list", size: 13 }),
                "\u6E05\u5355\u72B6\u6001"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("strong", { className: "ob-review-metric__num ob-review-metric__num--mode", children: showManifest ? manifest?.changed ? "\u6709\u53D8\u66F4" : modeText(manifest?.mode) : "\u672A\u6D89\u53CA" }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-metric__sub", children: manifest && manifest.changed ? `\u767B\u8BB0\u6761\u76EE ${manifest.beforeCount ?? 0} \u2192 ${manifest.afterCount ?? 0}` : manifest ? `${manifest.afterCount ?? 0} \u6761\u767B\u8BB0 \xB7 ${modeText(manifest.mode)}` : "\u672A\u6539\u52A8\u53D7\u7BA1\u6E05\u5355" })
            ] })
          ] }),
          checks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("section", { className: "ob-card ob-review-section", "aria-labelledby": "ob-review-gates-title", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-sechead", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-eyebrow ob-eyebrow--muted", children: "GATES / \u56DB\u5219\u95E8\u7981" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("h3", { id: "ob-review-gates-title", children: "\u5408\u5E76\u524D\u68C0\u67E5" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: cx("ob-review-gatecount", checksOk === checks.length ? "is-ok" : "is-bad"), children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: checksOk === checks.length ? "shield" : "alert", size: 13 }),
                checksOk,
                "/",
                checks.length,
                " \u901A\u8FC7"
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("ol", { className: "ob-review-gates", children: checks.map((check, index) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("li", { className: cx("ob-review-gate", check.ok ? "is-ok" : "is-bad"), children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-gate__num", children: String(index + 1).padStart(2, "0") }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-gate__icon", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: check.ok ? "check" : "close", size: 14 }) }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-gate__copy", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("strong", { children: [
                  check.label,
                  !check.ok && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-gate__badge", children: "\u672A\u901A\u8FC7" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { children: check.detail })
              ] })
            ] }, check.key || index)) })
          ] }),
          showManifest && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("section", { className: "ob-card ob-review-section ob-review-manifest", "aria-labelledby": "ob-review-manifest-title", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-sechead", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-eyebrow ob-eyebrow--muted", children: "MANIFEST / \u540C\u6B65\u6E05\u5355" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("h3", { id: "ob-review-manifest-title", children: "\u6E05\u5355\u4E0E\u767B\u8BB0" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: cx("ob-review-mtag", `is-${manifest?.mode || "unknown"}`), children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "list", size: 12 }),
                modeText(manifest?.mode)
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-manifest__row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-manifest__note", children: manifest?.changed ? `\u6E05\u5355\u53D1\u751F\u53D8\u66F4\uFF1A${modeText(manifest.beforeMode)} \u2192 ${modeText(manifest.mode)}\uFF0C\u767B\u8BB0 ${manifest.beforeCount ?? 0} \u2192 ${manifest.afterCount ?? 0} \u6761\u3002` : `\u6E05\u5355\u672A\u6539\u52A8\uFF0C\u5F53\u524D\u4E3A${modeText(manifest?.mode)}\uFF0C\u5171\u767B\u8BB0 ${manifest?.afterCount ?? 0} \u6761\u3002` }),
              (manifest?.added?.length > 0 || manifest?.removed?.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-manifest__chips", children: [
                (manifest.added || []).map((path) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-mchip is-added", children: [
                  "+ ",
                  path
                ] }, `a-${path}`)),
                (manifest.removed || []).map((path) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-mchip is-removed", children: [
                  "\u2212 ",
                  path
                ] }, `r-${path}`))
              ] })
            ] }),
            manifest?.metadata?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "ob-review-metarows", children: manifest.metadata.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-metarow", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-metarow__label", children: entry.label || entry.key }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-metarow__values", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-metarow__before", children: formatMetaValue(entry.before) }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "arrowRight", size: 11 }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-metarow__after", children: formatMetaValue(entry.after) })
              ] })
            ] }, entry.key)) }),
            manifest?.error && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-manifest__error", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "alert", size: 13 }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: manifest.error })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("section", { className: "ob-card ob-review-section ob-review-changes", "aria-labelledby": "ob-review-changes-title", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-sechead", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-eyebrow ob-eyebrow--muted", children: "DIFF / \u53D8\u66F4\u5185\u5BB9" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("h3", { id: "ob-review-changes-title", children: "\u89C4\u8303\u4E0E\u6B63\u6587\u5BF9\u7167" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-changes__tools", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-changes__count", children: [
                  changes.length,
                  " \u4E2A\u53D7\u7BA1\u6587\u4EF6"
                ] }),
                changes.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "ob-review-link",
                    onClick: () => setExpanded(allExpanded ? /* @__PURE__ */ new Set() : new Set(changes.map((change) => change.path))),
                    children: allExpanded ? "\u5168\u90E8\u6536\u8D77" : "\u5168\u90E8\u5C55\u5F00"
                  }
                )
              ] })
            ] }),
            changes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              EmptyState,
              {
                icon: "file",
                title: "\u8FD9\u4E2A PR \u6CA1\u6709\u6539\u52A8\u53D7\u7BA1\u89C4\u8303\u6587\u4EF6",
                description: "\u53D7\u7BA1\u8303\u56F4\u662F standards/*.md\u3001.onboard-sync.json \u4E0E\u89C4\u8303 meta \u76EE\u5F55\uFF1B\u5176\u5B83\u6587\u4EF6\u53EA\u8BA1\u5165\u8303\u56F4\u68C0\u67E5\u3002"
              }
            ) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "ob-review-changes__list", children: changes.map((change, index) => {
              const kind = KIND_META[change.kind] || KIND_META.updated;
              const isOpen = expanded.has(change.path);
              const fields = Array.isArray(change.fields) ? change.fields : [];
              const body = change.body || {};
              const bodyAdded = body.added ?? 0;
              const bodyRemoved = body.removed ?? 0;
              const hasBodyDiff = Array.isArray(body.hunks) && body.hunks.length > 0;
              const regionId = `ob-review-change-${index}`;
              return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("article", { className: cx("ob-review-change", isOpen && "is-open", `is-${change.kind}`), children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: "ob-review-change__head",
                    "aria-expanded": isOpen,
                    "aria-controls": regionId,
                    onClick: () => toggleChange(change.path),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-change__chev", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "chevronRight", size: 14 }) }),
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: cx("ob-review-change__kind", `is-${kind.tone}`), children: [
                        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: kind.icon, size: 11 }),
                        kind.label
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-change__id", children: [
                        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("strong", { children: change.title || change.id || change.path }),
                        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("code", { children: change.path })
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-change__stat", "aria-label": `\u6B63\u6587\u65B0\u589E ${bodyAdded} \u884C\uFF0C\u5220\u9664 ${bodyRemoved} \u884C`, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "is-add", children: [
                          "+",
                          bodyAdded
                        ] }),
                        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "is-del", children: [
                          "\u2212",
                          bodyRemoved
                        ] })
                      ] })
                    ]
                  }
                ),
                isOpen && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-change__body", id: regionId, children: [
                  change.afterError && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-issue is-bad", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "alert", size: 14 }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("strong", { children: "\u5408\u5E76\u540E\u7248\u672C\u6821\u9A8C\u5931\u8D25" }),
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { children: change.afterError })
                    ] })
                  ] }),
                  change.beforeError && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-issue is-warn", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "info", size: 14 }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("strong", { children: "\u5408\u5E76\u524D\u7248\u672C\u63D0\u793A" }),
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { children: change.beforeError })
                    ] })
                  ] }),
                  !change.afterError && !change.beforeError && change.kind === "added" && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("p", { className: "ob-review-change__hint", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "sparkle", size: 13 }),
                    "\u5168\u65B0\u89C4\u8303\uFF0C\u5408\u5E76\u540E\u5C06\u88AB\u540C\u6B65\u8F7D\u5165\u3002"
                  ] }),
                  !change.afterError && change.kind === "removed" && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("p", { className: "ob-review-change__hint is-warn", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "alert", size: 13 }),
                    "\u5408\u5E76\u540E\u8FD9\u6761\u89C4\u8303\u5C06\u4ECE\u540C\u6B65\u4E2D\u79FB\u9664\uFF1B\u8BF7\u786E\u8BA4\u6CA1\u6709\u56E2\u961F\u4ECD\u5728\u4F9D\u8D56\u5B83\u3002"
                  ] }),
                  fields.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "ob-review-fields", "aria-label": "\u5B57\u6BB5\u5DEE\u5F02", children: fields.map((field) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: cx("ob-review-field", `is-${field.status}`, field.important && "is-important"), children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-field__label", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: field.label || field.key }),
                      field.important && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-field__imp", children: "\u5173\u952E" }),
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-field__status", children: FIELD_STATUS_LABEL[field.status] || field.status })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-field__values", children: [
                      field.status !== "added" && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-field__col is-before", children: [
                        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-field__tag", children: "\u5408\u5E76\u524D" }),
                        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "ob-review-field__val", children: formatValue(field.before) })
                      ] }),
                      field.status === "changed" && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-field__arrow", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "arrowRight", size: 13 }) }),
                      field.status !== "removed" && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-field__col is-after", children: [
                        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ob-review-field__tag", children: "\u5408\u5E76\u540E" }),
                        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "ob-review-field__val", children: formatValue(field.after) })
                      ] })
                    ] })
                  ] }, field.key)) }),
                  hasBodyDiff ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(DiffHunks, { change }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("p", { className: "ob-review-nodiff", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "info", size: 13 }),
                    change.contentChanged === false && fields.length === 0 ? "\u89C4\u8303\u5316\u5B57\u6BB5\u4E0E\u6B63\u6587\u5747\u672A\u53D8\u5316\uFF08\u53EF\u80FD\u53EA\u6709\u683C\u5F0F\u6216\u6CE8\u91CA\u8C03\u6574\uFF09\u3002" : "\u6B63\u6587\u6CA1\u6709\u53D8\u5316\uFF0C\u6216\u6CA1\u6709\u53EF\u5C55\u793A\u7684\u9010\u884C\u5DEE\u5F02\u3002"
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("footer", { className: "ob-review-change__foot", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "ob-review-change__filemeta", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "file", size: 12 }),
                      change.path,
                      change.id && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
                        "\xB7 id ",
                        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("code", { children: change.id })
                      ] })
                    ] }),
                    detail.url && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("a", { className: "ob-review-link", href: `${detail.url}/files`, target: "_blank", rel: "noreferrer noopener", children: [
                      "\u5728 GitHub \u67E5\u770B\u5B8C\u6574 diff",
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "external", size: 11 })
                    ] })
                  ] })
                ] })
              ] }, `${change.path}-${index}`);
            }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("footer", { className: "ob-review-footnote", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "lock", size: 13 }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "\u4EE5\u4E0A\u7ED3\u8BBA\u57FA\u4E8E\u8BFB\u53D6\u65F6\u7684 headSha \u4E0E\u4ED3\u5E93\u72B6\u6001\u3002\u5408\u5E76\u6216\u5173\u95ED\u65F6\u4E3B\u673A\u4F1A\u91CD\u65B0\u8BFB\u53D6 PR\u3001\u518D\u6B21\u6821\u9A8C\u95E8\u7981\u4E0E headSha\uFF1B\u82E5\u671F\u95F4\u6709\u65B0\u63D0\u4EA4\u6216\u5206\u652F\u4FDD\u62A4\u62E6\u622A\uFF0C\u64CD\u4F5C\u4F1A\u88AB\u62D2\u7EDD\uFF0C\u4E0D\u4F1A\u6539\u5199\u9ED8\u8BA4\u5206\u652F\u3002" })
          ] })
        ] })
      ] })
    ] }),
    confirmationOpen && (() => {
      const modal = /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-amodal ob-review-modal", "data-ob-layer": `review-${confirmKind}`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "ob-amodal__scrim", "aria-hidden": "true", onClick: closeConfirm }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
          "div",
          {
            ref: confirmRef,
            className: cx("ob-amodal__dialog ob-review-confirm", confirmKind === "close" && "is-close"),
            role: "alertdialog",
            "aria-modal": "true",
            "aria-labelledby": "ob-review-confirm-title",
            "aria-describedby": "ob-review-confirm-desc",
            tabIndex: -1,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("header", { className: "ob-amodal__head", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: cx("ob-amodal__glyph", confirmKind === "close" && "is-danger"), children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: confirmKind === "merge" ? "shield" : "close", size: 20 }) }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-amodal__title", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "ob-card__kicker", children: confirmKind === "merge" ? "MERGE & SYNC / \u5408\u5E76\u5E76\u56DE\u5199" : "CLOSE PULL REQUEST / \u5173\u95ED\u672A\u5408\u5E76 PR" }),
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("h3", { id: "ob-review-confirm-title", children: confirmKind === "merge" ? `\u5408\u5E76 PR #${detail.number} \u5230 ${detail.base || "\u9ED8\u8BA4\u5206\u652F"}\uFF1F` : `\u5173\u95ED PR #${detail.number}\uFF0C\u4E0D\u5408\u5E76\uFF1F` })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "ob-iconbtn", "aria-label": "\u5173\u95ED\u786E\u8BA4\u5BF9\u8BDD\u6846", onClick: closeConfirm, disabled: actionBusy, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "close", size: 16 }) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { id: "ob-review-confirm-desc", className: "ob-amodal__desc", children: confirmKind === "merge" ? "\u8FD9\u4F1A\u4EE5 squash \u65B9\u5F0F\u628A\u5F53\u524D head \u5408\u5165\u9ED8\u8BA4\u5206\u652F\uFF0C\u5408\u5E76\u6210\u529F\u540E\u81EA\u52A8\u5237\u65B0\u540C\u6B65\uFF0C\u8BA9\u65B0\u89C4\u8303\u56DE\u5230\u56E2\u961F\u7684\u4E0A\u4E0B\u6587\u91CC\u3002\u63D0\u4EA4\u540E GitHub \u4ECD\u53EF\u80FD\u62D2\u7EDD\uFF08\u4F8B\u5982\u5206\u652F\u4FDD\u62A4\u6216\u65B0\u63D0\u4EA4\uFF09\uFF1B\u5931\u8D25\u65F6\u4E0D\u4F1A\u6539\u5199\u9ED8\u8BA4\u5206\u652F\u3002" : "PR \u4F1A\u88AB\u5173\u95ED\u4E14\u4E0D\u5408\u5165\uFF0C\u5DF2\u5199\u5165\u7684\u89C4\u8303\u6587\u4EF6\u4E0D\u4F1A\u5220\u9664\uFF0C\u53D7\u7BA1\u5206\u652F\u4F1A\u5C1D\u8BD5\u6E05\u7406\u3002\u4E4B\u540E\u4ECD\u53EF\u4ECE\u521B\u4F5C\u5DE5\u574A\u91CD\u65B0\u53D1\u8D77\u63D0\u6848\u3002" }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-confirm__summary", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-confirm__pr", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("strong", { children: detail.title || "\uFF08\u65E0\u6807\u9898 PR\uFF09" }),
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("code", { children: detail.branch || "\u2014" }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "arrowRight", size: 11 }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("code", { children: detail.base || "\u2014" })
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("dl", { className: "ob-review-confirm__grid", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("dt", { children: "Head SHA" }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("dd", { children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("code", { children: detail.headSha ? shortSha(detail.headSha, 10) : "\u2014" }) })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("dt", { children: confirmKind === "merge" ? "\u95E8\u7981" : "PR \u72B6\u6001" }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("dd", { children: confirmKind === "merge" ? `${checksOk}/${checks.length} \u9879\u901A\u8FC7` : detail.draft ? "\u8349\u7A3F PR" : "\u5F00\u653E" })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("dt", { children: "\u89C4\u8303" }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("dd", { children: [
                      stats.standards ?? changes.length,
                      " \u6761 \xB7 +",
                      stats.additions ?? 0,
                      " \u2212",
                      stats.deletions ?? 0
                    ] })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("dt", { children: "\u63D0\u9192" }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("dd", { children: [
                      warnings.length,
                      " \u6761"
                    ] })
                  ] })
                ] })
              ] }),
              confirmKind === "merge" && warnings.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("ul", { className: "ob-review-confirm__warns", children: warnings.map((entry, index) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("li", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "info", size: 12 }),
                entry
              ] }, index)) }),
              actionError && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-review-modalerror", role: "alert", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "alert", size: 15 }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("strong", { children: "\u64CD\u4F5C\u672A\u5B8C\u6210" }),
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { children: actionError })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ob-amodal__actions", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { ref: confirmCancelRef, type: "button", className: "ob-btn ob-btn--outline", onClick: closeConfirm, disabled: actionBusy, children: confirmKind === "merge" ? "\u518D\u68C0\u67E5\u4E00\u4E0B" : "\u4FDD\u7559 PR" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: cx("ob-btn", confirmKind === "merge" ? "ob-btn--mint" : "ob-btn--danger"),
                    onClick: confirmAction,
                    disabled: actionBusy || !detail.headSha,
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: confirmKind === "merge" ? "shield" : "close", size: 15 }),
                      actionBusy ? confirmKind === "merge" ? "\u5408\u5E76\u4E2D\u2026" : "\u5173\u95ED\u4E2D\u2026" : confirmKind === "merge" ? "\u786E\u8BA4\u5408\u5E76\u5E76\u540C\u6B65" : "\u786E\u8BA4\u5173\u95ED PR"
                    ]
                  }
                )
              ] })
            ]
          }
        )
      ] });
      return portalTarget ? (0, import_react_dom2.createPortal)(modal, portalTarget) : modal;
    })()
  ] });
}

// src/client/views/bridge.jsx
var import_react8 = __toESM(require("react"), 1);

// src/shared/bridge-contract.js
var BRIDGE_MODES = Object.freeze({
  loop: Object.freeze({
    id: "loop",
    label: "\u95E8\u7981\u95ED\u73AF",
    short: "\u590D\u6838 \u2192 \u6761\u4EF6\u95E8 \u2192 \u4FEE\u6B63 \u2192 \u56DE\u5230\u590D\u6838",
    description: "\u6267\u884C\u540E\u7531\u72EC\u7ACB\u590D\u6838\u8005\u9010\u6761\u5BF9\u7167\u6807\u51C6\uFF1B\u901A\u8FC7\u624D\u8F93\u51FA\uFF0C\u4E0D\u901A\u8FC7\u8FDB\u5165\u4FEE\u6B63\u8282\u70B9\u5E76\u6CBF\u53CD\u9988\u8FB9\u56DE\u5230\u590D\u6838\u3002"
  }),
  linear: Object.freeze({
    id: "linear",
    label: "\u76F4\u901A\u6267\u884C",
    short: "\u6267\u884C \u2192 \u4EA4\u4ED8\uFF0C\u6B65\u9AA4\u6700\u5C11",
    description: "\u53EA\u751F\u6210\u8F93\u5165\u3001\u6267\u884C\u4E0E\u8F93\u51FA\u4E09\u6B65\uFF0C\u9002\u5408\u4F4E\u98CE\u9669\u4EFB\u52A1\uFF1B\u4E0D\u5305\u542B\u72EC\u7ACB\u590D\u6838\u4E0E\u95E8\u7981\u53CD\u9988\u73AF\u3002"
  })
});
var BRIDGE_LIMITS = Object.freeze({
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

// src/client/views/bridge.jsx
var import_jsx_runtime7 = require("react/jsx-runtime");
var PRIORITY_RANK = { core: 0, recommended: 1, optional: 2 };
var MODE_ORDER = ["loop", "linear"];
var NODE_W = 88;
var NODE_H = 58;
var NODE_TONE = {
  input: "cyan",
  execute: "mint",
  verify: "amber",
  gate: "violet",
  fix: "rose",
  output: "mint"
};
function defaultSelection(standards2) {
  const list = (Array.isArray(standards2) ? standards2 : []).filter((standard) => standard && standard.id);
  const ordered = list.map((standard, index) => ({ standard, index })).sort((a, b) => {
    const priority = (PRIORITY_RANK[a.standard.priority] ?? 3) - (PRIORITY_RANK[b.standard.priority] ?? 3);
    return priority !== 0 ? priority : a.index - b.index;
  }).map((entry) => entry.standard);
  const resident = ordered.filter((standard) => standard.enabled !== false && (standard.effectiveActivation ?? standard.activation) === "always");
  return (resident.length ? resident : ordered).slice(0, Math.min(3, BRIDGE_LIMITS.maxStandards)).map((standard) => standard.id);
}
function describeError2(error, fallback = "\u65E0\u6CD5\u5B8C\u6210\u6B64\u64CD\u4F5C") {
  if (!error) return fallback;
  if (typeof error === "string") return error;
  return error.message || fallback;
}
function stepDescription(id, mode, maxIterations) {
  if (id === "input") return "\u63A5\u6536\u4EFB\u52A1\u3001\u8303\u56F4\u4E0E\u9A8C\u6536\u6761\u4EF6\uFF1B\u4FE1\u606F\u4E0D\u8DB3\u65F6\u5148\u6F84\u6E05\u3002";
  if (id === "execute") return mode === "loop" ? "\u6309\u9009\u5165\u6807\u51C6\u6267\u884C\u5E76\u9010\u6761\u81EA\u67E5\uFF0C\u628A\u4EA7\u7269\u4E0E\u8BC1\u636E\u4EA4\u7ED9\u590D\u6838\u3002" : "\u6309\u9009\u5165\u6807\u51C6\u6267\u884C\u5E76\u81EA\u67E5\uFF0C\u7136\u540E\u76F4\u63A5\u4EA4\u4ED8\u3002";
  if (id === "verify") return "\u72EC\u7ACB\u9010\u6761\u590D\u6838\uFF0C\u5199\u5165 verify-report.md\uFF0C\u6700\u7EC8\u53EA\u8F93\u51FA true / false\u3002";
  if (id === "gate") return `true \u2192 \u4EA4\u4ED8\uFF1Bfalse \u2192 \u4FEE\u6B63\uFF0C\u6700\u591A ${maxIterations} \u8F6E\u53CD\u9988\u3002`;
  if (id === "fix") return "\u53EA\u4FEE\u6B63\u672A\u901A\u8FC7\u9879\u4E0E\u7F3A\u5931\u8BC1\u636E\uFF0C\u6CBF\u53CD\u9988\u8FB9\u56DE\u5230\u590D\u6838\u3002";
  return "\u6C47\u603B\u4EA4\u4ED8\u7269\u3001\u9010\u6761\u8BC1\u636E\u4E0E\u672A\u89E3\u51B3\u7684\u98CE\u9669\uFF0C\u5982\u5B9E\u62A5\u544A\u3002";
}
function BridgeGraph({ mode, flow: flow2, maxIterations }) {
  const labels = {};
  for (const node2 of Array.isArray(flow2?.nodes) ? flow2.nodes : []) labels[node2.id] = node2.data?.label || node2.id;
  const isLoop = mode === "loop";
  const layout = isLoop ? {
    width: 532,
    height: 222,
    nodes: [
      { id: "input", x: 28, y: 18, index: "01", kind: "INPUT", title: "\u8F93\u5165\u4EFB\u52A1" },
      { id: "execute", x: 156, y: 18, index: "02", kind: "AGENT", title: "\u6267\u884C\u5E76\u81EA\u67E5" },
      { id: "verify", x: 284, y: 18, index: "03", kind: "AGENT", title: "\u72EC\u7ACB\u590D\u6838" },
      { id: "gate", x: 412, y: 18, index: "04", kind: "IF/ELSE", title: "\u590D\u6838\u901A\u8FC7\uFF1F" },
      { id: "output", x: 412, y: 144, index: "05", kind: "OUTPUT", title: "\u4EA4\u4ED8\u7ED3\u679C" },
      { id: "fix", x: 284, y: 144, index: "06", kind: "AGENT", title: "\u4FEE\u6B63\u672A\u901A\u8FC7\u9879" }
    ]
  } : {
    width: 532,
    height: 132,
    nodes: [
      { id: "input", x: 28, y: 36, index: "01", kind: "INPUT", title: "\u8F93\u5165\u4EFB\u52A1" },
      { id: "execute", x: 222, y: 36, index: "02", kind: "AGENT", title: "\u6267\u884C\u5E76\u81EA\u68C0" },
      { id: "output", x: 416, y: 36, index: "03", kind: "OUTPUT", title: "\u4EA4\u4ED8\u7ED3\u679C" }
    ]
  };
  const byId = Object.fromEntries(layout.nodes.map((node2) => [node2.id, node2]));
  const cy = (node2) => node2.y + NODE_H / 2;
  const down = (node2) => node2.y + NODE_H;
  const straight = (from, to) => `M ${from.x + NODE_W + 1} ${cy(from)} L ${to.x - 5} ${cy(to)}`;
  const arrow = (key, d, extra = "") => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("path", { d, className: cx("ob-bridge-edge", extra), markerEnd: "url(#ob-bridge-arrow)" }, key);
  const node = (entry) => {
    const tone = NODE_TONE[entry.id] || "cyan";
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("g", { className: cx("ob-bridge-node", `is-${tone}`), children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: entry.x, y: entry.y, width: NODE_W, height: NODE_H, rx: "13", className: "ob-bridge-node__box" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("circle", { cx: entry.x + 14, cy: entry.y + 17, r: "2.6", className: "ob-bridge-node__dot" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("text", { x: entry.x + 22, y: entry.y + 20.5, className: "ob-bridge-node__code", children: [
        entry.index,
        " \xB7 ",
        entry.kind
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("text", { x: entry.x + 12, y: entry.y + 42, className: "ob-bridge-node__title", children: labels[entry.id] || entry.title })
    ] }, entry.id);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-graph", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-graph__head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-graph__pulse", "aria-hidden": "true" }),
        "FLOW TOPOLOGY"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: isLoop ? "IF / ELSE + FEEDBACK LOOP" : "LINEAR \xB7 NO GATE" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
      "svg",
      {
        className: "ob-bridge-graph__svg",
        viewBox: `0 0 ${layout.width} ${layout.height}`,
        role: "img",
        "aria-label": isLoop ? `\u95E8\u7981\u95ED\u73AF\u6D41\u7A0B\u56FE\uFF1A\u8F93\u5165\u3001\u6267\u884C\u3001\u72EC\u7ACB\u590D\u6838\u3001\u6761\u4EF6\u95E8\uFF1B\u901A\u8FC7\u540E\u4EA4\u4ED8\uFF0C\u672A\u901A\u8FC7\u8FDB\u5165\u4FEE\u6B63\u5E76\u6CBF\u53CD\u9988\u8FB9\u56DE\u5230\u590D\u6838\uFF0C\u6700\u591A ${maxIterations} \u8F6E\u3002` : "\u76F4\u901A\u6267\u884C\u6D41\u7A0B\u56FE\uFF1A\u8F93\u5165\u3001\u6267\u884C\u5E76\u81EA\u67E5\u3001\u4EA4\u4ED8\u7ED3\u679C\u3002",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("marker", { id: "ob-bridge-arrow", viewBox: "0 0 10 10", refX: "9", refY: "5", markerWidth: "6.5", markerHeight: "6.5", orient: "auto-start-reverse", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("path", { d: "M0 0 10 5 0 10z", className: "ob-bridge-arrowhead" }) }) }),
          isLoop ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
            arrow("in-exec", straight(byId.input, byId.execute)),
            arrow("exec-verify", straight(byId.execute, byId.verify)),
            arrow("verify-gate", straight(byId.verify, byId.gate)),
            arrow("gate-out", `M 456 ${down(byId.gate) + 4} L 456 ${byId.output.y - 6}`, "is-true"),
            arrow("gate-fix", `M 428 ${down(byId.gate) + 4} L 428 ${cy(byId.fix)} L ${byId.fix.x + NODE_W + 6} ${cy(byId.fix)}`, "is-false"),
            arrow("fix-verify", `M 328 ${byId.fix.y - 4} L 328 ${down(byId.verify) + 6}`, "is-feedback"),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("text", { x: "466", y: "114", textAnchor: "start", className: "ob-bridge-edge-label is-true", children: "\u901A\u8FC7" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("text", { x: "400", y: "166", textAnchor: "middle", className: "ob-bridge-edge-label is-false", children: "\u672A\u901A\u8FC7" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("text", { x: "318", y: "114", textAnchor: "end", className: "ob-bridge-edge-label is-feedback", children: [
              "\u53CD\u9988\u8FB9 \xB7 \u6700\u591A ",
              flow2?.edges?.find((edge) => edge.feedback)?.feedback?.maxIterations ?? maxIterations,
              " \u8F6E"
            ] })
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
            arrow("in-exec", straight(byId.input, byId.execute)),
            arrow("exec-out", straight(byId.execute, byId.output)),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("text", { x: "266", y: "124", textAnchor: "middle", className: "ob-bridge-edge-label", children: "\u76F4\u901A\u4EA4\u4ED8 \xB7 \u4E0D\u542B\u72EC\u7ACB\u590D\u6838\u4E0E\u53CD\u9988\u73AF" })
          ] }),
          layout.nodes.map(node)
        ]
      }
    )
  ] });
}
function BridgeSteps({ mode, flow: flow2, maxIterations }) {
  const order = mode === "loop" ? ["input", "execute", "verify", "gate", "fix", "output"] : ["input", "execute", "output"];
  const nodes = new Map((Array.isArray(flow2?.nodes) ? flow2.nodes : []).map((node) => [node.id, node]));
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("ol", { className: "ob-bridge-steps", "aria-label": "\u6D41\u7A0B\u6B65\u9AA4", children: order.map((id, index) => {
    const node = nodes.get(id);
    const label = node?.data?.label || id;
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("li", { className: cx("ob-bridge-step", `is-${NODE_TONE[id] || "cyan"}`), children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-step__num", children: String(index + 1).padStart(2, "0") }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-step__body", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: label }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: stepDescription(id, mode, maxIterations) })
      ] })
    ] }, id);
  }) });
}
function BridgeView({ data, now, connection, sessionId, navigate, pushToast }) {
  const standards2 = (0, import_react8.useMemo)(() => Array.isArray(data?.standards) ? data.standards.filter((standard) => standard && standard.id) : [], [data]);
  const repository = data?.repository || {};
  const revision = data?.status?.revision || "";
  const repoText = repository.owner && repository.repo ? `${repository.owner}/${repository.repo}` : "\u672C\u5730\u79CD\u5B50 \xB7 \u5C1A\u672A\u7ED1\u5B9A\u4ED3\u5E93";
  const standardsKey = standards2.map((standard) => standard.id).join("|");
  const sortedStandards = (0, import_react8.useMemo)(
    () => standards2.map((standard, index) => ({ standard, index })).sort((a, b) => {
      const priority = (PRIORITY_RANK[a.standard.priority] ?? 3) - (PRIORITY_RANK[b.standard.priority] ?? 3);
      return priority !== 0 ? priority : a.index - b.index;
    }).map((entry) => entry.standard),
    [standards2]
  );
  const [selectedIds, setSelectedIds] = (0, import_react8.useState)([]);
  const [mode, setMode] = (0, import_react8.useState)("loop");
  const [iterations, setIterations] = (0, import_react8.useState)(BRIDGE_LIMITS.defaultIterations);
  const [preview, setPreview] = (0, import_react8.useState)(null);
  const [previewLoading, setPreviewLoading] = (0, import_react8.useState)(false);
  const [previewError, setPreviewError] = (0, import_react8.useState)("");
  const [previewNonce, setPreviewNonce] = (0, import_react8.useState)(0);
  const [promptNodeId, setPromptNodeId] = (0, import_react8.useState)("execute");
  const [detailTab, setDetailTab] = (0, import_react8.useState)("prompt");
  const [importing, setImporting] = (0, import_react8.useState)(false);
  const [importStage, setImportStage] = (0, import_react8.useState)("idle");
  const [importResult, setImportResult] = (0, import_react8.useState)(null);
  const [importError, setImportError] = (0, import_react8.useState)("");
  const [activating, setActivating] = (0, import_react8.useState)(false);
  const [dsf, setDsf] = (0, import_react8.useState)({ status: "checking", flows: [], error: "" });
  const requestRef = (0, import_react8.useRef)(0);
  (0, import_react8.useEffect)(() => {
    setSelectedIds((previous) => {
      const available = new Set(standards2.map((standard) => standard.id));
      const kept = previous.filter((id) => available.has(id));
      return kept.length ? kept : defaultSelection(standards2);
    });
  }, [standardsKey]);
  const selectedSet = (0, import_react8.useMemo)(() => new Set(selectedIds), [selectedIds]);
  const selectionKey = selectedIds.join(",");
  const activeRequestKey = `${selectionKey}|${mode}|${mode === "loop" ? iterations : 0}`;
  const call = (0, import_react8.useCallback)(async (method, args = {}) => {
    if (!connection?.rpc?.call) throw new Error("DSH \u8FDE\u63A5\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
    const result = await connection.rpc.call("/api", `onsync/${method}`, { args });
    if (!result?.ok) {
      const remote = result?.error;
      throw new Error(typeof remote === "string" ? remote : remote?.message || "\u5BBF\u4E3B\u8C03\u7528\u5931\u8D25");
    }
    return result.value;
  }, [connection]);
  const callDflow = (0, import_react8.useCallback)(async (endpoint, args = {}) => {
    if (!connection?.rpc?.call) throw new Error("DSH \u8FDE\u63A5\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
    const result = await connection.rpc.call("/api", endpoint, { args });
    if (!result?.ok) {
      const remote = result?.error;
      throw new Error(typeof remote === "string" ? remote : remote?.message || "DeepSeek Flow \u8C03\u7528\u5931\u8D25");
    }
    return result.value;
  }, [connection]);
  const refreshDflow = (0, import_react8.useCallback)(async () => {
    if (!sessionId) {
      setDsf({ status: "unavailable", flows: [], error: "\u672A\u53D6\u5F97\u5F53\u524D\u4F1A\u8BDD ID" });
      return;
    }
    setDsf((previous) => ({ ...previous, status: previous.status === "ready" ? "refreshing" : "checking", error: "" }));
    try {
      const list = await callDflow("dflow/allFlows", { sessionId });
      setDsf({ status: "ready", flows: Array.isArray(list) ? list : [], error: "" });
    } catch (error) {
      setDsf({ status: "unavailable", flows: [], error: describeError2(error, "\u65E0\u6CD5\u8FDE\u63A5 DeepSeek Flow") });
    }
  }, [callDflow, sessionId]);
  (0, import_react8.useEffect)(() => {
    refreshDflow();
  }, [refreshDflow]);
  (0, import_react8.useEffect)(() => {
    const requestId = ++requestRef.current;
    if (!selectedIds.length) {
      setPreview(null);
      setPreviewError("");
      setPreviewLoading(false);
      return void 0;
    }
    setPreviewLoading(true);
    setPreviewError("");
    setImportError("");
    const timer = setTimeout(async () => {
      try {
        const result = await call("bridgePreview", {
          request: {
            standardIds: selectedIds,
            mode,
            maxIterations: iterations
          }
        });
        if (requestId !== requestRef.current) return;
        setPreview(result);
      } catch (error) {
        if (requestId !== requestRef.current) return;
        setPreview(null);
        setPreviewError(describeError2(error, "\u65E0\u6CD5\u7F16\u8BD1\u6D41\u7A0B\u9884\u89C8"));
      } finally {
        if (requestId === requestRef.current) setPreviewLoading(false);
      }
    }, 140);
    return () => {
      clearTimeout(timer);
      if (requestId === requestRef.current) requestRef.current += 1;
    };
  }, [activeRequestKey, previewNonce, call]);
  const bridgeError = preview && preview.ok === false ? preview.error : null;
  const previewReady = Boolean(preview?.ok && preview.flow);
  const existingFlow = previewReady ? dsf.flows.find((entry) => entry && entry.id === preview.summary.flowId && entry.current === true) : null;
  const existingActive = Boolean(existingFlow?.active);
  const dsfUnavailable = dsf.status === "unavailable";
  const dsfChecking = dsf.status === "checking" || dsf.status === "refreshing";
  const promptNodes = (0, import_react8.useMemo)(
    () => previewReady ? preview.flow.nodes.filter((node) => typeof node.data?.prompt === "string") : [],
    [previewReady, preview]
  );
  const activePromptNode = promptNodes.find((node) => node.id === promptNodeId) || promptNodes[0] || null;
  (0, import_react8.useEffect)(() => {
    if (promptNodes.length && !promptNodes.some((node) => node.id === promptNodeId)) setPromptNodeId(promptNodes[0].id);
  }, [promptNodes, promptNodeId]);
  const toggleStandard = (id) => {
    setSelectedIds((previous) => {
      if (previous.includes(id)) return previous.filter((item) => item !== id);
      if (previous.length >= BRIDGE_LIMITS.maxStandards) return previous;
      return [...previous, id];
    });
  };
  const applyDefaultSelection = () => {
    setSelectedIds(defaultSelection(standards2));
  };
  const copyValue = (0, import_react8.useCallback)(async (text, title) => {
    const ok = await copyText(text);
    if (ok) pushToast({ kind: "success", title });
    else pushToast({ kind: "error", title: "\u590D\u5236\u5931\u8D25", message: "\u5F53\u524D\u73AF\u5883\u4E0D\u5141\u8BB8\u8BBF\u95EE\u526A\u8D34\u677F\uFF0C\u8BF7\u624B\u52A8\u9009\u62E9\u6587\u672C\u590D\u5236\u3002" });
  }, [pushToast]);
  const downloadJson = () => {
    if (!previewReady) return;
    const filename = `${preview.summary.flowId}.json`;
    try {
      const blob = new Blob([preview.flowJson], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      pushToast({ kind: "success", title: "\u5DF2\u5BFC\u51FA\u6D41\u7A0B JSON", message: `${filename} \xB7 \u53EF\u968F\u65F6\u901A\u8FC7 DeepSeek Flow \u5BFC\u5165` });
    } catch (error) {
      pushToast({ kind: "error", title: "\u5BFC\u51FA\u5931\u8D25", message: describeError2(error, "\u8BF7\u7A0D\u540E\u91CD\u8BD5") });
    }
  };
  const activateFlow = async (flowId) => {
    setActivating(true);
    try {
      await callDflow("dflow/activate", { request: { sessionId, flowId } });
      setImportResult((previous) => previous ? { ...previous, activated: true } : { flowId, name: "", activated: true, at: Date.now() });
      setImportError("");
      pushToast({ kind: "success", title: "\u5DF2\u6FC0\u6D3B DeepSeek Flow", message: "\u70B9\u4F1A\u8BDD\u9876\u90E8\u7684\u300CDeepSeek Flow\u300D\u6807\u7B7E\u67E5\u770B\u753B\u5E03\u5E76\u8FD0\u884C\u3002" });
      await refreshDflow();
    } catch (error) {
      const message = describeError2(error, "\u6FC0\u6D3B\u5931\u8D25");
      setImportError(`\u6D41\u7A0B\u5DF2\u4FDD\u5B58\u5230\u5F53\u524D\u4F1A\u8BDD\uFF0C\u4F46\u6FC0\u6D3B\u5931\u8D25\uFF1A${message}\u3002\u53EF\u70B9\u4E0B\u65B9\u300C\u91CD\u65B0\u6FC0\u6D3B\u300D\u3002`);
      pushToast({ kind: "error", title: "\u6D41\u7A0B\u5DF2\u4FDD\u5B58\uFF0C\u6FC0\u6D3B\u5931\u8D25", message });
    } finally {
      setActivating(false);
    }
  };
  const importBridgeFlow = async () => {
    if (!previewReady || previewLoading || importing || !sessionId) return;
    const flow2 = preview.flow;
    const requestedId = preview.summary.flowId;
    const name = preview.summary.flowName;
    setImporting(true);
    setImportStage("putting");
    setImportError("");
    setImportResult(null);
    try {
      let latestFlows = null;
      try {
        latestFlows = await callDflow("dflow/allFlows", { sessionId });
      } catch {
        latestFlows = null;
      }
      const latest = Array.isArray(latestFlows) ? latestFlows.find((entry) => entry && entry.id === requestedId && entry.current === true) : null;
      const flowToWrite = latest && Number.isInteger(latest.revision) ? { ...flow2, revision: latest.revision } : flow2;
      const saved = await callDflow("dflow/put", { flow: flowToWrite, sessionId });
      const savedId = saved?.id || requestedId;
      setImportResult({ flowId: savedId, name, activated: false, at: Date.now() });
      setImportStage("activating");
      try {
        await callDflow("dflow/activate", { request: { sessionId, flowId: savedId } });
        setImportResult({ flowId: savedId, name, activated: true, at: Date.now() });
        pushToast({ kind: "success", title: "\u5DF2\u5BFC\u5165\u5E76\u6FC0\u6D3B DeepSeek Flow", message: "\u70B9\u4F1A\u8BDD\u9876\u90E8\u7684\u300CDeepSeek Flow\u300D\u6807\u7B7E\u67E5\u770B\u753B\u5E03\u5E76\u8FD0\u884C\u3002" });
      } catch (activationError) {
        const message = describeError2(activationError, "\u6FC0\u6D3B\u5931\u8D25");
        setImportError(`\u6D41\u7A0B\u5DF2\u4FDD\u5B58\u5230\u5F53\u524D\u4F1A\u8BDD\uFF0C\u4F46\u6FC0\u6D3B\u5931\u8D25\uFF1A${message}\u3002\u53EF\u70B9\u4E0B\u65B9\u300C\u91CD\u65B0\u6FC0\u6D3B\u300D\u3002`);
        pushToast({ kind: "error", title: "\u6D41\u7A0B\u5DF2\u4FDD\u5B58\uFF0C\u4F46\u672A\u6FC0\u6D3B", message });
      }
      await refreshDflow();
    } catch (error) {
      const message = describeError2(error, "\u5BFC\u5165\u5931\u8D25");
      setImportError(message);
      pushToast({ kind: "error", title: "\u5BFC\u5165 DeepSeek Flow \u5931\u8D25", message });
    } finally {
      setImporting(false);
      setImportStage("idle");
    }
  };
  const showImportResult = Boolean(importResult && previewReady && importResult.flowId === preview.summary.flowId);
  const dsfReady = dsf.status === "ready";
  const canImport = previewReady && !previewLoading && !importing && Boolean(sessionId) && dsfReady;
  const importLabel = importing ? importStage === "activating" ? "\u6B63\u5728\u6FC0\u6D3B\u6D41\u7A0B\u2026" : "\u6B63\u5728\u5199\u5165 DeepSeek Flow\u2026" : existingFlow ? existingActive ? "\u66F4\u65B0\u5E76\u91CD\u65B0\u6FC0\u6D3B\u6D41\u7A0B" : "\u66F4\u65B0\u5E76\u6FC0\u6D3B\u6D41\u7A0B" : "\u5BFC\u5165\u5E76\u6FC0\u6D3B DeepSeek Flow";
  const onModeKeyDown = (event, currentId) => {
    const key = event.key;
    if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"].includes(key)) return;
    event.preventDefault();
    let index = MODE_ORDER.indexOf(currentId);
    if (key === "ArrowRight" || key === "ArrowDown") index = (index + 1) % MODE_ORDER.length;
    else if (key === "ArrowLeft" || key === "ArrowUp") index = (index - 1 + MODE_ORDER.length) % MODE_ORDER.length;
    else if (key === "Home") index = 0;
    else index = MODE_ORDER.length - 1;
    const next = MODE_ORDER[index];
    setMode(next);
    const group = event.currentTarget.parentElement;
    const target = group?.querySelector?.(`[data-mode="${next}"]`);
    target?.focus?.();
  };
  const modeMeta = BRIDGE_MODES[mode] || BRIDGE_MODES.loop;
  const selectedCount = selectedIds.length;
  const atLimit = selectedCount >= BRIDGE_LIMITS.maxStandards;
  const hasStandards = standards2.length > 0;
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-page ob-bridge", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("header", { className: "ob-pagehead", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-eyebrow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-eyebrow__dot" }),
          "DEEPSEEK FLOW BRIDGE",
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-eyebrow__slash", children: "/" }),
          "\u4ECE\u56E2\u961F\u5171\u8BC6\u5230\u53EF\u6267\u884C\u95E8\u7981"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h1", { className: "ob-pagehead__title", children: "\u6D41\u7A0B\u6865" }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "ob-pagehead__desc", children: "\u628A\u9009\u4E2D\u7684\u56E2\u961F\u89C4\u8303\u7F16\u8BD1\u6210\u771F\u6B63\u7684 DeepSeek Flow \u5DE5\u4F5C\u6D41\u3002\u77ED\u89C4\u5219\u4E0E\u5173\u952E\u68C0\u67E5\u70B9\u8FDB\u5165\u6B65\u9AA4\u63D0\u793A\u8BCD\uFF0C\u957F\u6B63\u6587\u7EE7\u7EED\u7559\u7ED9\u6309\u9700\u5DE5\u5177\uFF1B\u5BFC\u5165\u540E\u5728\u5F53\u524D\u4F1A\u8BDD\u76F4\u63A5\u6FC0\u6D3B\uFF0C\u540C\u6E90\u66F4\u65B0\u4E0D\u4F1A\u4EA7\u751F\u91CD\u590D\u6D41\u7A0B\u3002" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-pagehead__side ob-bridge__headside", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-source", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "repo", size: 13 }),
          repoText
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-source ob-bridge-source--rev", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "hash", size: 12 }),
          revision ? shortSha(revision, 9) : "seed \xB7 local"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-grid", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "ob-card ob-bridge-config", "aria-labelledby": "ob-bridge-config-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-sechead", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-eyebrow ob-eyebrow--muted", children: "01 \xB7 COMPILE SETTINGS" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h2", { id: "ob-bridge-config-title", children: "\u7F16\u8BD1\u53C2\u6570" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: cx("ob-bridge-count", atLimit && "is-full"), "aria-live": "polite", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: selectedCount }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("i", { children: "/" }),
            BRIDGE_LIMITS.maxStandards,
            " \u6761"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-field__head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "library", size: 13 }),
              "\u9009\u5165\u89C4\u8303"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-field__tools", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "ob-bridge-link", onClick: applyDefaultSelection, disabled: !hasStandards, children: "\u5E38\u9A7B\u4F18\u5148" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { "aria-hidden": "true", children: "\xB7" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "ob-bridge-link", onClick: () => setSelectedIds([]), disabled: !selectedCount, children: "\u6E05\u7A7A" })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("p", { className: "ob-bridge-help-text", children: [
            "\u4E00\u6B21\u6700\u591A ",
            BRIDGE_LIMITS.maxStandards,
            " \u6761\uFF1B\u4F18\u5148\u9009\u5E38\u9A7B\u6216\u6838\u5FC3\u89C4\u8303\uFF0C\u63D0\u793A\u8BCD\u53EA\u5E26\u77ED\u89C4\u5219\u548C\u6700\u591A ",
            BRIDGE_LIMITS.checksPerStandard,
            " \u9879\u68C0\u67E5\u70B9\u3002"
          ] }),
          hasStandards ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ob-bridge-picks", role: "group", "aria-label": "\u9009\u62E9\u8981\u7F16\u8BD1\u7684\u56E2\u961F\u6807\u51C6", children: sortedStandards.map((standard) => {
            const checked = selectedSet.has(standard.id);
            const disabled = !checked && atLimit;
            const checks = Array.isArray(standard.checks) ? standard.checks : [];
            return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: cx("ob-bridge-pick", checked && "is-picked", disabled && "is-locked", standard.enabled === false && "is-disabled-standard"), children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "input",
                {
                  type: "checkbox",
                  checked,
                  disabled,
                  onChange: () => toggleStandard(standard.id),
                  "aria-label": `\u9009\u62E9\u6807\u51C6\uFF1A${standard.title || standard.id}`
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-pick__box", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "check", size: 13, strokeWidth: 2.4 }) }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-pick__body", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-pick__top", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-pick__title", children: standard.title || standard.id }),
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(PriorityBadge, { priority: standard.priority, compact: true })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-pick__rule", children: standard.rule }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-pick__meta", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("code", { children: standard.id }),
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(ActivationBadge, { activation: standard.activation, effective: standard.effectiveActivation, compact: true }),
                  checks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-pick__checks", children: [
                    checks.length,
                    " \u9879\u68C0\u67E5\u70B9"
                  ] }),
                  standard.enabled === false && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-pick__off", children: "\u672C\u673A\u5DF2\u505C\u7528" })
                ] })
              ] })
            ] }, standard.id);
          }) }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-empty", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "library", size: 22 }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: "\u89C4\u8303\u5E93\u8FD8\u6CA1\u6709\u53EF\u7F16\u8BD1\u7684\u6807\u51C6" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "\u5148\u540C\u6B65\u56E2\u961F\u4ED3\u5E93\uFF0C\u6216\u5728\u521B\u4F5C\u5DE5\u574A\u5199\u4E0B\u7B2C\u4E00\u6761\u56E2\u961F\u5171\u8BC6\u3002" })
          ] }),
          atLimit && hasStandards && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("p", { className: "ob-bridge-limitnote", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "info", size: 12 }),
            "\u5DF2\u8FBE ",
            BRIDGE_LIMITS.maxStandards,
            " \u6761\u4E0A\u9650\uFF1B\u53D6\u6D88\u4E00\u6761\u540E\u53EF\u4EE5\u7EE7\u7EED\u6DFB\u52A0\u3002\u4FDD\u6301\u9009\u62E9\u7CBE\u7B80\uFF0C\u95E8\u7981\u624D\u6E05\u6670\u3002"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-field__head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "layers", size: 13 }),
              "\u7F16\u6392\u6A21\u5F0F"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-field__tools ob-bridge-field__tools--muted", children: "IF/ELSE \u6761\u4EF6\u95E8\u7531 DeepSeek Flow \u6C42\u503C" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ob-bridge-modes", role: "radiogroup", "aria-label": "\u6D41\u7A0B\u7F16\u6392\u6A21\u5F0F", children: MODE_ORDER.map((id) => {
            const meta = BRIDGE_MODES[id];
            const active = mode === id;
            return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
              "button",
              {
                type: "button",
                role: "radio",
                "aria-checked": active,
                tabIndex: active ? 0 : -1,
                "data-mode": id,
                className: cx("ob-bridge-mode", active && "is-active", `is-${id}`),
                onClick: () => setMode(id),
                onKeyDown: (event) => onModeKeyDown(event, id),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-mode__icon", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: id === "loop" ? "orbit" : "bolt", size: 18 }) }),
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-mode__body", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-mode__title", children: [
                      meta.label,
                      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-mode__radio", "aria-hidden": "true" })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-mode__short", children: meta.short }),
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-mode__desc", children: meta.description })
                  ] })
                ]
              },
              id
            );
          }) }),
          mode === "loop" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-iters", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-iters__text", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "history", size: 13 }),
                "\u53CD\u9988\u8F6E\u6B21\u4E0A\u9650"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-iters__hint", children: "\u4FEE\u6B63\u540E\u56DE\u5230\u590D\u6838\uFF1B\u8FBE\u5230\u4E0A\u9650\u4ECD\u672A\u901A\u8FC7\u65F6\uFF0C\u5982\u5B9E\u62A5\u544A\u672A\u901A\u8FC7\u9879\u4E0E\u5DF2\u6709\u8BC1\u636E\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-stepper", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "button",
                {
                  type: "button",
                  className: "ob-bridge-stepper__btn",
                  "aria-label": "\u51CF\u5C11\u53CD\u9988\u8F6E\u6B21",
                  disabled: iterations <= BRIDGE_LIMITS.minIterations,
                  onClick: () => setIterations((value) => Math.max(BRIDGE_LIMITS.minIterations, value - 1)),
                  children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "minus", size: 14 })
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-stepper__value", "aria-live": "polite", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: iterations }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("i", { children: "\u8F6E" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "button",
                {
                  type: "button",
                  className: "ob-bridge-stepper__btn",
                  "aria-label": "\u589E\u52A0\u53CD\u9988\u8F6E\u6B21",
                  disabled: iterations >= BRIDGE_LIMITS.maxIterations,
                  onClick: () => setIterations((value) => Math.min(BRIDGE_LIMITS.maxIterations, value + 1)),
                  children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "plus", size: 14 })
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-iterdots", "aria-hidden": "true", children: Array.from({ length: BRIDGE_LIMITS.maxIterations }, (_, index) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("i", { className: index < iterations ? "is-on" : "" }, index)) })
            ] })
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("p", { className: "ob-bridge-limitnote", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "info", size: 12 }),
            "\u76F4\u901A\u6A21\u5F0F\u53EA\u6709\u8F93\u5165 \u2192 \u6267\u884C \u2192 \u8F93\u51FA\uFF0C\u6CA1\u6709\u72EC\u7ACB\u590D\u6838\u4E0E\u6761\u4EF6\u95E8\uFF1B\u9002\u5408\u4F4E\u98CE\u9669\u3001\u6B65\u9AA4\u660E\u786E\u7684\u4EFB\u52A1\u3002"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-runbook", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-runbook__title", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "sparkle", size: 13 }),
            "\u56DB\u6B65\u8FD0\u884C"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("ol", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("li", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "01" }),
              "\u9009\u62E9\u89C4\u8303\u4E0E\u7F16\u6392\u6A21\u5F0F"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("li", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "02" }),
              "\u5728\u53F3\u4FA7\u786E\u8BA4\u62D3\u6251\u3001\u9884\u7B97\u4E0E\u63D0\u793A\u8BCD"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("li", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "03" }),
              "\u5BFC\u5165\u5E76\u6FC0\u6D3B\u5230\u5F53\u524D\u4F1A\u8BDD\u7684 DeepSeek Flow"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("li", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "04" }),
              "\u5230\u9876\u90E8\u300CDeepSeek Flow\u300D\u6807\u7B7E\u67E5\u770B\u753B\u5E03\u5E76\u8FD0\u884C"
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "ob-card ob-bridge-preview", "aria-labelledby": "ob-bridge-preview-title", "aria-busy": previewLoading || void 0, children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-previewhead", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-eyebrow ob-eyebrow--muted", children: "02 \xB7 COMPILE & PREVIEW" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h2", { id: "ob-bridge-preview-title", children: "\u7F16\u8BD1\u9884\u89C8" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-previewhead__status", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-dsfstate", "aria-live": "polite", children: [
              dsfChecking && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-state is-checking", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("i", {}),
                "\u68C0\u67E5 DeepSeek Flow\u2026"
              ] }),
              dsfUnavailable && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-state is-warn", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "alert", size: 12 }),
                "DeepSeek Flow \u4E0D\u53EF\u7528"
              ] }),
              dsf.status === "ready" && previewReady && existingFlow && existingActive && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-state is-on", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("i", {}),
                "\u5DF2\u5728\u5F53\u524D\u4F1A\u8BDD\u6FC0\u6D3B"
              ] }),
              dsf.status === "ready" && previewReady && existingFlow && !existingActive && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-state is-ready", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("i", {}),
                "\u5DF2\u5728\u5F53\u524D\u4F1A\u8BDD \xB7 \u672A\u6FC0\u6D3B"
              ] }),
              dsf.status === "ready" && previewReady && !existingFlow && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-state is-off", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("i", {}),
                "\u5C1A\u672A\u5BFC\u5165\u5F53\u524D\u4F1A\u8BDD"
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "button",
              {
                type: "button",
                className: "ob-bridge-iconbtn",
                "aria-label": "\u5237\u65B0 DeepSeek Flow \u72B6\u6001",
                title: "\u5237\u65B0 DeepSeek Flow \u72B6\u6001",
                onClick: refreshDflow,
                disabled: dsfChecking,
                children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "refresh", size: 14, className: dsfChecking ? "ob-spin" : "" })
              }
            )
          ] })
        ] }),
        !hasStandards ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-placeholder", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-placeholder__icon", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "bridge", size: 28 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: "\u8FD8\u6CA1\u6709\u53EF\u4EE5\u7F16\u8BD1\u7684\u56E2\u961F\u6807\u51C6" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: "\u5148\u8BA9\u540C\u6B65\u62FF\u5230\u89C4\u8303\u5E93\u5185\u5BB9\uFF0C\u6216\u53BB\u521B\u4F5C\u5DE5\u574A\u5199\u4E0B\u7B2C\u4E00\u6761\u89C4\u8303\u3002\u6D41\u7A0B\u6865\u53EA\u4F7F\u7528\u4ED3\u5E93\u91CC\u7684\u771F\u5B9E\u6807\u51C6\uFF0C\u4E0D\u5185\u7F6E\u6A21\u677F\u7B54\u6848\u3002" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "ob-btn ob-btn--sm ob-btn--outline", onClick: () => navigate("authoring"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "pen", size: 14 }),
            "\u53BB\u521B\u4F5C\u5DE5\u574A"
          ] })
        ] }) : !selectedCount ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-placeholder", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-placeholder__icon", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "bridge", size: 28 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: "\u9009\u62E9\u81F3\u5C11\u4E00\u6761\u6807\u51C6\uFF0C\u5F00\u59CB\u7F16\u8BD1" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: "\u5DE6\u4FA7\u52FE\u9009\u56E2\u961F\u89C4\u8303\u540E\uFF0C\u8FD9\u91CC\u4F1A\u51FA\u73B0\u771F\u5B9E\u7684 DeepSeek Flow \u62D3\u6251\u3001\u9884\u7B97\u548C\u6B65\u9AA4\u63D0\u793A\u8BCD\u3002\u5EFA\u8BAE\u4ECE\u5E38\u9A7B\u6216\u6838\u5FC3\u6807\u51C6\u5F00\u59CB\u3002" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "ob-btn ob-btn--sm ob-btn--outline", onClick: applyDefaultSelection, children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "sparkle", size: 14 }),
            "\u4F7F\u7528\u63A8\u8350\u9009\u62E9"
          ] })
        ] }) : previewError ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-callout is-error", role: "alert", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-callout__icon", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "alert", size: 18 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: "\u65E0\u6CD5\u7F16\u8BD1\u9884\u89C8" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: previewError }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "ob-btn ob-btn--sm ob-btn--outline", onClick: () => setPreviewNonce((value) => value + 1), children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "refresh", size: 13 }),
              "\u91CD\u8BD5\u7F16\u8BD1"
            ] })
          ] })
        ] }) : bridgeError ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-callout is-error", role: "alert", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-callout__icon", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "alert", size: 18 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: "\u8FD9\u4EFD\u9009\u62E9\u6682\u65F6\u4E0D\u80FD\u7F16\u8BD1" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: bridgeError.message }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("code", { className: "ob-bridge-errcode", children: bridgeError.code || "bridge-error" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-callout__actions", children: [
              String(bridgeError.code || "").startsWith("bridge-budget") && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "ob-btn ob-btn--sm ob-btn--outline", onClick: () => navigate("authoring"), children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "pen", size: 13 }),
                "\u53BB\u521B\u4F5C\u5DE5\u574A\u7CBE\u7B80\u68C0\u67E5\u70B9"
              ] }),
              String(bridgeError.code || "") === "bridge-unknown-standard" && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "ob-btn ob-btn--sm ob-btn--outline", onClick: () => setPreviewNonce((value) => value + 1), children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "refresh", size: 13 }),
                "\u6309\u6700\u65B0\u89C4\u8303\u91CD\u8BD5"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "ob-btn ob-btn--sm ob-btn--ghost", onClick: () => setSelectedIds(defaultSelection(standards2)), children: "\u6062\u590D\u5E38\u9A7B\u4F18\u5148" })
            ] })
          ] })
        ] }) : !previewReady ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-skeleton", "aria-label": "\u6B63\u5728\u7F16\u8BD1\u6D41\u7A0B\u9884\u89C8", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ob-bridge-skel ob-bridge-skel--title" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ob-bridge-skel ob-bridge-skel--graph" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ob-bridge-skel ob-bridge-skel--row" })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: cx("ob-bridge-result", previewLoading && "is-refreshing"), "aria-busy": previewLoading || void 0, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-flowhead", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-flowhead__text", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-flowhead__kicker", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "bridge", size: 14 }),
                "COMPILED WORKFLOW"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h3", { children: preview.summary.flowName }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: modeMeta.description })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-flowid", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "\u6D41\u7A0B ID" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "ob-bridge-id", onClick: () => copyValue(preview.summary.flowId, "\u6D41\u7A0B ID \u5DF2\u590D\u5236"), title: "\u590D\u5236\u6D41\u7A0B ID", "aria-label": `\u590D\u5236\u6D41\u7A0B ID ${preview.summary.flowId}`, children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("code", { children: preview.summary.flowId }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "copy", size: 13 })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("dl", { className: "ob-bridge-facts", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("dt", { children: "\u9009\u5165\u6807\u51C6" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("dd", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: preview.summary.standardCount }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "\u6761" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("dt", { children: "\u6D41\u7A0B\u8282\u70B9" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("dd", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: preview.summary.nodeCount }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
                  "\u4E2A \xB7 ",
                  preview.summary.edgeCount,
                  " \u6761\u8FB9"
                ] })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("dt", { children: "\u53CD\u9988\u4E0A\u9650" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("dd", { children: mode === "loop" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: preview.summary.maxIterations }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "\u8F6E" })
              ] }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: "\u2014" }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "\u76F4\u901A\u65E0\u73AF" })
              ] }) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("dt", { children: "\u6B65\u9AA4\u63D0\u793A\u8BCD" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("dd", { className: "ob-bridge-facts__budget", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: preview.summary.promptChars }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
                  "/ ",
                  preview.summary.budgets.promptChars,
                  " \u5B57"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("i", { className: "ob-bridge-minibar", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("b", { style: { width: `${Math.min(100, Math.round(preview.summary.promptChars / preview.summary.budgets.promptChars * 100))}%` } }) })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(BridgeGraph, { mode, flow: preview.flow, maxIterations: maxIterationsFromSummary(preview.summary, mode, iterations) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(BridgeSteps, { mode, flow: preview.flow, maxIterations: maxIterationsFromSummary(preview.summary, mode, iterations) }),
          Array.isArray(preview.warnings) && preview.warnings.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("ul", { className: "ob-bridge-warnings", "aria-label": "\u7F16\u8BD1\u63D0\u793A", children: preview.warnings.map((warning, index) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("li", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "alert", size: 13 }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: warning })
          ] }, index)) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("details", { className: "ob-bridge-inspect", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("summary", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "eye", size: 14 }),
                "\u67E5\u770B\u751F\u6210\u5185\u5BB9"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-inspect__meta", children: "\u6B65\u9AA4\u63D0\u793A\u8BCD + WORKFLOW.md \xB7 \u7EAF\u6570\u636E\uFF0C\u65E0\u5BC6\u94A5" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "chevronDown", size: 15, className: "ob-bridge-inspect__chev" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-inspect__body", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-inspect__tabs", role: "group", "aria-label": "\u67E5\u770B\u751F\u6210\u5185\u5BB9\u7C7B\u578B", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: cx("ob-bridge-tab", detailTab === "prompt" && "is-active"), "aria-pressed": detailTab === "prompt", onClick: () => setDetailTab("prompt"), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "terminal", size: 13 }),
                  "\u6B65\u9AA4\u63D0\u793A\u8BCD"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: cx("ob-bridge-tab", detailTab === "workflow" && "is-active"), "aria-pressed": detailTab === "workflow", onClick: () => setDetailTab("workflow"), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "file", size: 13 }),
                  "WORKFLOW.md"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-inspect__spacer" }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ob-bridge-insight", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "shield", size: 12 }),
                  "\u957F\u6B63\u6587\u4E0D\u8FDB\u63D0\u793A\u8BCD\uFF0CAgent \u6309\u9700\u8C03 onboard_get"
                ] })
              ] }),
              detailTab === "prompt" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-inspect__sub", children: [
                  promptNodes.map((node) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
                    "button",
                    {
                      type: "button",
                      className: cx("ob-bridge-nodechip", activePromptNode?.id === node.id && "is-active"),
                      "aria-pressed": activePromptNode?.id === node.id,
                      onClick: () => setPromptNodeId(node.id),
                      children: [
                        node.data?.label || node.id,
                        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("code", { children: node.id })
                      ]
                    },
                    node.id
                  )),
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-inspect__count", children: activePromptNode ? `${activePromptNode.data.prompt.length} \u5B57` : "\u2014" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("pre", { className: "ob-bridge-pre", tabIndex: 0, "aria-label": `${activePromptNode?.data?.label || "\u6B65\u9AA4"}\u6B65\u9AA4\u63D0\u793A\u8BCD`, children: activePromptNode?.data?.prompt || "\u5F53\u524D\u6A21\u5F0F\u6CA1\u6709\u6B65\u9AA4\u63D0\u793A\u8BCD\u3002" })
              ] }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("pre", { className: "ob-bridge-pre ob-bridge-pre--doc", tabIndex: 0, "aria-label": "\u751F\u6210\u7684 WORKFLOW.md", children: preview.flow.workflowContent || "" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-inspect__foot", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "info", size: 12 }),
                  "\u89C4\u5219\u5757 ",
                  preview.summary.ruleChars,
                  " / ",
                  preview.summary.budgets.ruleBlockChars,
                  " \u5B57 \xB7 WORKFLOW.md ",
                  preview.summary.workflowChars,
                  " \u5B57"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "ob-bridge-link", onClick: () => copyValue(preview.flowJson, "\u6D41\u7A0B JSON \u5DF2\u590D\u5236"), children: "\u590D\u5236 JSON" })
              ] })
            ] })
          ] }),
          dsfUnavailable && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-note is-warn", role: "status", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "alert", size: 14 }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              "\u5F53\u524D\u4F1A\u8BDD\u6CA1\u6709\u53EF\u7528\u7684 DeepSeek Flow\uFF1A",
              dsf.error || "\u8BF7\u786E\u8BA4\u5DF2\u542F\u7528 deepseek-flow \u63D2\u4EF6\u5E76\u91CD\u542F DSH",
              "\u3002\u4ECD\u53EF\u590D\u5236\u6216\u5BFC\u51FA JSON\uFF0C\u5728\u542F\u7528\u540E\u624B\u52A8\u5BFC\u5165\u3002"
            ] })
          ] }),
          showImportResult && importResult.activated && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-importnote is-success", role: "status", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-importnote__icon", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "check", size: 15 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: "\u5DF2\u5BFC\u5165\u5E76\u6FC0\u6D3B\u5230\u5F53\u524D\u4F1A\u8BDD" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("p", { children: [
                "\u70B9\u4F1A\u8BDD\u9876\u90E8\u7684\u300CDeepSeek Flow\u300D\u6807\u7B7E\u67E5\u770B\u753B\u5E03\u5E76\u8FD0\u884C\uFF1B\u4E5F\u53EF\u4EE5\u56DE\u5230\u5BF9\u8BDD\u8C03\u7528 ",
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("code", { children: "flow_use" }),
                " \u6FC0\u6D3B\u8FD9\u4E2A\u6D41\u7A0B\u3002",
                existingFlow?.updatedAt ? ` \u6700\u8FD1\u66F4\u65B0\uFF1A${formatRelative(existingFlow.updatedAt, now)}\u3002` : ""
              ] })
            ] })
          ] }),
          showImportResult && !importResult.activated && !importError && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-importnote is-info", role: "status", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-importnote__icon", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "save", size: 15 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: "\u6D41\u7A0B\u5DF2\u4FDD\u5B58\u5230\u5F53\u524D\u4F1A\u8BDD" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: "\u5C1A\u672A\u6FC0\u6D3B\uFF1B\u53EF\u7A0D\u540E\u91CD\u65B0\u6FC0\u6D3B\uFF0C\u6216\u5230\u300CDeepSeek Flow\u300D\u6807\u7B7E\u624B\u52A8\u9009\u62E9\u3002" })
            ] })
          ] }),
          importError && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-callout is-error ob-bridge-callout--compact", role: "alert", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-bridge-callout__icon", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "alert", size: 17 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: "\u5BFC\u5165 / \u6FC0\u6D3B\u672A\u5B8C\u6210" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: importError })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-actions", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "ob-btn ob-btn--primary ob-btn--lg ob-bridge-actions__primary", onClick: importBridgeFlow, disabled: !canImport, children: [
              importing ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-btn__spinner", "aria-hidden": "true" }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "bridge", size: 17 }),
              importLabel
            ] }),
            showImportResult && !importResult.activated && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "ob-btn ob-btn--lg ob-btn--outline", onClick: () => activateFlow(importResult.flowId), disabled: activating || !dsfReady, children: [
              activating ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ob-btn__spinner", "aria-hidden": "true" }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "bolt", size: 15 }),
              "\u91CD\u65B0\u6FC0\u6D3B"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "ob-btn ob-btn--lg ob-btn--outline", onClick: downloadJson, disabled: !previewReady, children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "download", size: 16 }),
              "\u5BFC\u51FA JSON"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "ob-btn ob-btn--lg ob-btn--ghost", onClick: () => copyValue(preview.flowJson, "\u6D41\u7A0B JSON \u5DF2\u590D\u5236"), disabled: !previewReady, children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "copy", size: 15 }),
              "\u590D\u5236 JSON"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("p", { className: "ob-bridge-actionhint", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "shield", size: 12 }),
            !sessionId ? "\u672A\u53D6\u5F97\u5F53\u524D\u4F1A\u8BDD ID\uFF0C\u65E0\u6CD5\u76F4\u63A5\u5BFC\u5165\uFF1B\u53EF\u4EE5\u5BFC\u51FA JSON \u540E\u5728 DeepSeek Flow \u4E2D\u5BFC\u5165\u3002" : dsfUnavailable ? "\u5F53\u524D\u4F1A\u8BDD\u68C0\u6D4B\u4E0D\u5230 DeepSeek Flow\uFF0C\u5BFC\u5165\u5DF2\u7981\u7528\uFF1B\u53EF\u5237\u65B0\u72B6\u6001\u91CD\u8BD5\uFF0C\u6216\u5148\u5BFC\u51FA JSON \u540E\u5728 Flow Studio \u4E2D\u5BFC\u5165\u3002" : !dsfReady ? "\u6B63\u5728\u68C0\u67E5\u5F53\u524D\u4F1A\u8BDD\u7684 DeepSeek Flow\uFF1B\u786E\u8BA4\u53EF\u7528\u540E\u624D\u4F1A\u542F\u7528\u5BFC\u5165\u3002" : existingFlow ? existingActive ? "\u5F53\u524D\u6D41\u7A0B\u5DF2\u5728\u4F1A\u8BDD\u4E2D\u6FC0\u6D3B\uFF1B\u91CD\u65B0\u5BFC\u5165\u4F1A\u539F\u5730\u66F4\u65B0\u540C\u4E00\u6D41\u7A0B\u5E76\u4FDD\u6301\u6FC0\u6D3B\uFF0C\u4E0D\u4F1A\u521B\u5EFA\u91CD\u590D\u9879\u3002" : "\u540C id \u6D41\u7A0B\u5DF2\u5728\u5F53\u524D\u4F1A\u8BDD\u4F46\u672A\u6FC0\u6D3B\uFF1B\u5BFC\u5165\u4F1A\u66F4\u65B0\u5E76\u6FC0\u6D3B\u5B83\u3002" : "\u5BFC\u5165\u53EA\u5199\u5165\u5F53\u524D\u4F1A\u8BDD\u7684 DeepSeek Flow\uFF0C\u4E0D\u6539\u52A8\u56E2\u961F\u4ED3\u5E93\uFF1B\u540C\u6E90\u540C\u914D\u7F6E\u4F1A\u590D\u7528\u540C\u4E00\u6D41\u7A0B ID\u3002"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("details", { className: "ob-bridge-how", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("summary", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "info", size: 13 }),
              "\u5BFC\u5165\u540E\u600E\u4E48\u8FD0\u884C\uFF1F"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ob-bridge-how__body", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: "DeepSeek Flow \u8D1F\u8D23\u7F16\u6392\u3001\u6B65\u9AA4\u6587\u6863\u4E0E\u6761\u4EF6\u95E8\u6C42\u503C\uFF1B\u6BCF\u4E2A Agent \u6B65\u9AA4\u7531\u5F53\u524D\u4F1A\u8BDD\u7684 Agent \u6309\u5BF9\u5E94 STEP.md \u6267\u884C\u3002\u6D41\u7A0B\u672C\u8EAB\u4E0D\u4F1A\u5728\u540E\u53F0\u81EA\u52A8\u8DD1\u4EFB\u52A1\u3002" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("ol", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("li", { children: "\u70B9\u4F1A\u8BDD\u9876\u90E8\u7684\u300CDeepSeek Flow\u300D\uFF0C\u786E\u8BA4\u6D41\u7A0B\u4E0E\u8282\u70B9\u5DF2\u51FA\u73B0\uFF08\u753B\u5E03\u4F1A\u4FDD\u7559\u751F\u6210\u7684\u4F4D\u7F6E\u4E0E\u6761\u4EF6\u5206\u652F\uFF09\u3002" }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("li", { children: [
                  "\u56DE\u5230\u5BF9\u8BDD\uFF0C\u8C03\u7528 ",
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("code", { children: "flow_use" }),
                  " \u6FC0\u6D3B\u672C\u6D41\u7A0B\uFF0C\u6216\u76F4\u63A5\u8BF4\u201C\u6309\u8FD9\u4E2A\u6D41\u7A0B\u6267\u884C\u2026\u201D\u3002Agent \u4F1A\u8BFB\u53D6 WORKFLOW.md \u4E0E STEP.md\uFF1B\u5B8C\u6574\u6807\u51C6\u6B63\u6587\u6309\u9700\u8C03\u7528 ",
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("code", { children: "onboard_get" }),
                  "\u3002"
                ] }),
                mode === "loop" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("li", { children: [
                  "\u590D\u6838\u8282\u70B9\u6700\u7EC8\u53EA\u8F93\u51FA ",
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("code", { children: "true" }),
                  " / ",
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("code", { children: "false" }),
                  "\uFF1B\u7F16\u6392\u65F6\u7528 ",
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("code", { children: "flow_evaluate" }),
                  " \u4F20\u5165 ",
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("code", { children: '{"verify": <\u7ED3\u679C>}' }),
                  " \u6C42\u503C\u3002false \u8FDB\u5165\u4FEE\u6B63\u5E76\u6CBF\u53CD\u9988\u8FB9\u56DE\u5230\u590D\u6838\uFF0C\u6700\u591A ",
                  preview.summary.maxIterations,
                  " \u8F6E\uFF1B\u5230\u4E0A\u9650\u4ECD\u672A\u901A\u8FC7\u65F6\uFF0C\u5982\u5B9E\u62A5\u544A\u672A\u901A\u8FC7\u9879\u3002"
                ] }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("li", { children: "\u76F4\u901A\u6A21\u5F0F\u6CA1\u6709\u6761\u4EF6\u95E8\uFF1B\u6267\u884C\u8282\u70B9\u6309 STEP.md \u5B8C\u6210\u5E76\u81EA\u67E5\u540E\u76F4\u63A5\u4EA4\u4ED8\u3002\u82E5\u4EFB\u52A1\u98CE\u9669\u8F83\u9AD8\uFF0C\u5207\u6362\u5230\u300C\u95E8\u7981\u95ED\u73AF\u300D\u91CD\u65B0\u5BFC\u5165\u3002" })
              ] })
            ] })
          ] })
        ] })
      ] })
    ] })
  ] });
}
function maxIterationsFromSummary(summary, mode, fallback) {
  if (mode !== "loop") return 0;
  return Number.isInteger(summary?.maxIterations) ? summary.maxIterations : fallback;
}

// src/shared/remote-errors.js
var DRAFT_CONFLICT_REMOTE_CODE = "onsync/draft-conflict";
var DRAFT_CONFLICT_CODE = "draft-conflict";
function clientErrorCodeFor(remoteCode) {
  return remoteCode === DRAFT_CONFLICT_REMOTE_CODE ? DRAFT_CONFLICT_CODE : remoteCode;
}

// src/client/views/injection.jsx
var import_react9 = __toESM(require("react"), 1);
var import_jsx_runtime8 = require("react/jsx-runtime");
var BUDGET_LIMITS = {
  maxChars: { min: 160, max: 8e3, step: 20, fallback: 1600 },
  contextualMaxChars: { min: 80, max: 6e3, step: 20, fallback: 800 }
};
var RESIDENT_PRESETS = [
  { label: "\u6781\u7B80", value: 800 },
  { label: "\u63A8\u8350", value: 1600 },
  { label: "\u5BBD\u88D5", value: 3e3 }
];
var CONTEXTUAL_PRESETS = [
  { label: "\u7CBE\u7B80", value: 400 },
  { label: "\u63A8\u8350", value: 800 },
  { label: "\u5BBD\u88D5", value: 1600 }
];
function clampValue(value, limits) {
  const n = Number(value);
  if (!Number.isFinite(n)) return limits.fallback;
  return Math.max(limits.min, Math.min(limits.max, Math.round(n / limits.step) * limits.step));
}
function basename2(path) {
  const parts = String(path || "").split(/[\\/]/).filter(Boolean);
  return parts[parts.length - 1] || String(path || "");
}
function PromptText({ text, emptyTitle, emptyHint, tone = "mint", disabled = false }) {
  if (!text) {
    return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: cx("ob-prompt__empty", disabled && "is-disabled"), children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-prompt__empty-icon", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: disabled ? "pause" : "layers", size: 20 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("strong", { children: emptyTitle || "\u8FD9\u4E00\u5C42\u6682\u65F6\u6CA1\u6709\u5185\u5BB9" }),
      emptyHint && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { children: emptyHint })
    ] });
  }
  const lines = String(text).split("\n");
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("pre", { className: cx("ob-prompt__code", `is-${tone}`), tabIndex: 0, "aria-label": "\u63D0\u793A\u8BCD\u9884\u89C8", children: lines.map((line, index) => {
    if (line.startsWith("## ")) {
      return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-prompt__line ob-prompt__line--h", children: line }, index);
    }
    if (line.startsWith("### ")) {
      return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-prompt__line ob-prompt__line--h3", children: line }, index);
    }
    const rule = line.match(/^- \[(core|recommended|optional)\]\s*(.*)$/);
    if (rule) {
      const priority = PRIORITIES[rule[1]] || PRIORITIES.optional;
      return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "ob-prompt__line ob-prompt__line--rule", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-prompt__bullet", children: "\u25B8" }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: cx("ob-prompt__prio", `is-${priority.tone}`), children: [
          "[",
          rule[1],
          "]"
        ] }),
        " ",
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-prompt__ruletext", children: rule[2] })
      ] }, index);
    }
    if (/^\s+-\s/.test(line)) {
      return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-prompt__line ob-prompt__line--sub", children: line }, index);
    }
    if (line.startsWith("Details:") || line.startsWith("Team standards:")) {
      return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-prompt__line ob-prompt__line--meta", children: line }, index);
    }
    return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-prompt__line", children: line || "\xA0" }, index);
  }) });
}
function InjectionView({ data, now, saveSettings, preview, pushToast }) {
  const { settings: settings2, injection, status, counts, standards: standards2, repository } = data;
  const injectionSettings = settings2.injection;
  const defaults = { maxChars: 1600, contextualMaxChars: 800 };
  const [draft, setDraft] = (0, import_react9.useState)({
    maxChars: injectionSettings.maxChars,
    contextualMaxChars: injectionSettings.contextualMaxChars
  });
  const [dirty, setDirty] = (0, import_react9.useState)(false);
  const [savingBudget, setSavingBudget] = (0, import_react9.useState)(false);
  const [enabledBusy, setEnabledBusy] = (0, import_react9.useState)(false);
  const [budgetError, setBudgetError] = (0, import_react9.useState)(null);
  const [cwdInput, setCwdInput] = (0, import_react9.useState)(() => injection.activeSessions?.[0]?.cwd || "");
  const [previewNonce, setPreviewNonce] = (0, import_react9.useState)(0);
  const [previewState, setPreviewState] = (0, import_react9.useState)({ loading: true, data: null, error: null });
  const draftRef = (0, import_react9.useRef)(draft);
  const dirtyRef = (0, import_react9.useRef)(dirty);
  const savingRef = (0, import_react9.useRef)(false);
  const saveTimerRef = (0, import_react9.useRef)(null);
  const previewSeq = (0, import_react9.useRef)(0);
  const previewTimerRef = (0, import_react9.useRef)(null);
  const mountedRef = (0, import_react9.useRef)(true);
  draftRef.current = draft;
  dirtyRef.current = dirty;
  const activeSessions = injection.activeSessions || [];
  const effectiveBudget = {
    maxChars: dirty ? draft.maxChars : injectionSettings.maxChars,
    contextualMaxChars: dirty ? draft.contextualMaxChars : injectionSettings.contextualMaxChars
  };
  const residentMax = effectiveBudget.maxChars;
  const contextualMax = effectiveBudget.contextualMaxChars;
  (0, import_react9.useEffect)(() => {
    if (!dirtyRef.current) {
      setDraft({ maxChars: injectionSettings.maxChars, contextualMaxChars: injectionSettings.contextualMaxChars });
    }
  }, [injectionSettings.maxChars, injectionSettings.contextualMaxChars]);
  (0, import_react9.useEffect)(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimeout(saveTimerRef.current);
      clearTimeout(previewTimerRef.current);
    };
  }, []);
  const applyBudget = (0, import_react9.useCallback)(async (next) => {
    if (savingRef.current) return;
    savingRef.current = true;
    setSavingBudget(true);
    setBudgetError(null);
    try {
      const snapshot = await saveSettings(
        { injection: { maxChars: next.maxChars, contextualMaxChars: next.contextualMaxChars } },
        { silent: true }
      );
      if (!mountedRef.current) return;
      const latest = draftRef.current;
      if (latest.maxChars === next.maxChars && latest.contextualMaxChars === next.contextualMaxChars) {
        setDirty(false);
        dirtyRef.current = false;
      }
      if (snapshot) {
      }
    } catch (error) {
      if (mountedRef.current) {
        setBudgetError(error?.message || "\u9884\u7B97\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002");
        pushToast({ kind: "error", title: "\u9884\u7B97\u672A\u4FDD\u5B58", message: error?.message || "\u8BF7\u7A0D\u540E\u91CD\u8BD5" });
      }
    } finally {
      savingRef.current = false;
      if (mountedRef.current) {
        setSavingBudget(false);
        if (dirtyRef.current) {
          const latest = draftRef.current;
          clearTimeout(saveTimerRef.current);
          saveTimerRef.current = setTimeout(() => {
            void applyBudgetRef.current?.(latest);
          }, 500);
        }
      }
    }
  }, [saveSettings, pushToast]);
  const applyBudgetRef = (0, import_react9.useRef)(applyBudget);
  applyBudgetRef.current = applyBudget;
  function updateBudget(patch) {
    const next = {
      maxChars: patch.maxChars !== void 0 ? clampValue(patch.maxChars, BUDGET_LIMITS.maxChars) : draftRef.current.maxChars,
      contextualMaxChars: patch.contextualMaxChars !== void 0 ? clampValue(patch.contextualMaxChars, BUDGET_LIMITS.contextualMaxChars) : draftRef.current.contextualMaxChars
    };
    setBudgetError(null);
    setDraft(next);
    draftRef.current = next;
    const changed = next.maxChars !== injectionSettings.maxChars || next.contextualMaxChars !== injectionSettings.contextualMaxChars;
    setDirty(changed);
    dirtyRef.current = changed;
    clearTimeout(saveTimerRef.current);
    if (changed) {
      saveTimerRef.current = setTimeout(() => {
        void applyBudget(next);
      }, 550);
    }
  }
  async function toggleEnabled(next) {
    setEnabledBusy(true);
    try {
      await saveSettings({ injection: { enabled: next } });
    } catch (error) {
      pushToast({ kind: "error", title: "\u6CE8\u5165\u5F00\u5173\u672A\u4FDD\u5B58", message: error?.message || "\u8BF7\u7A0D\u540E\u91CD\u8BD5" });
    } finally {
      setEnabledBusy(false);
    }
  }
  (0, import_react9.useEffect)(() => {
    let cancelled = false;
    previewSeq.current += 1;
    const seq = previewSeq.current;
    setPreviewState((previous) => ({ ...previous, loading: true, error: null }));
    clearTimeout(previewTimerRef.current);
    previewTimerRef.current = setTimeout(async () => {
      try {
        const result = await preview(cwdInput.trim());
        if (cancelled || seq !== previewSeq.current || !mountedRef.current) return;
        setPreviewState({ loading: false, data: result, error: null });
      } catch (error) {
        if (cancelled || seq !== previewSeq.current || !mountedRef.current) return;
        setPreviewState((previous) => ({ ...previous, loading: false, error: error?.message || "\u9884\u89C8\u751F\u6210\u5931\u8D25" }));
      }
    }, 220);
    return () => {
      cancelled = true;
      clearTimeout(previewTimerRef.current);
    };
  }, [cwdInput, data.generatedAt, preview, previewNonce]);
  const pv = previewState.data;
  const previewResident = pv?.resident || { text: "", chars: 0, included: [], omitted: [], total: 0, truncated: false };
  const previewContextual = pv?.contextual || { text: "", chars: 0, included: [], omitted: [], total: 0, truncated: false };
  const contextualRules = injection.contextualRules || [];
  const onDemand = (0, import_react9.useMemo)(() => {
    const embedded = /* @__PURE__ */ new Set([...previewResident.included || [], ...previewContextual.included || []]);
    return standards2.filter((s) => s.enabled && !embedded.has(s.id));
  }, [standards2, previewResident.included, previewContextual.included]);
  const titleById = (0, import_react9.useMemo)(() => new Map(standards2.map((s) => [s.id, s.title])), [standards2]);
  const enabledCount = counts.enabled;
  const hasData = Boolean(pv);
  const budgetDirty = dirty;
  const statusText = savingBudget ? "\u6B63\u5728\u5E94\u7528\u9884\u7B97\u2026" : budgetDirty ? "\u5373\u5C06\u81EA\u52A8\u5E94\u7528\u2026" : "\u9884\u7B97\u5DF2\u5E94\u7528 \xB7 \u4E0B\u6B21\u7EC4\u88C5\u751F\u6548";
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-page ob-injection", children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("header", { className: "ob-pagehead", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-eyebrow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-eyebrow__dot" }),
          "INJECTION LAB ",
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-eyebrow__slash", children: "/" }),
          " \u6CE8\u5165\u5B9E\u9A8C\u5BA4"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("h1", { className: "ob-pagehead__title", children: "\u521A\u521A\u597D\uFF0C\u624D\u8FDB\u5165\u4E0A\u4E0B\u6587\u3002" }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "ob-pagehead__desc", children: "\u4E0D\u662F\u628A\u6574\u5EA7\u4ED3\u5E93\u585E\u8FDB\u63D0\u793A\u8BCD\uFF0C\u800C\u662F\u8BA9\u6BCF\u6761\u6807\u51C6\u8D70\u5B83\u8BE5\u8D70\u7684\u8DEF\uFF1A\u5173\u952E\u62A4\u680F\u5E38\u9A7B\u3001\u573A\u666F\u89C4\u5219\u547D\u4E2D\u624D\u6765\u3001\u5176\u4F59\u7559\u5728\u5DE5\u5177\u5C42\u3002\u4E0B\u9762\u7684\u9884\u89C8\u7531 Host \u6309\u771F\u5B9E\u89C4\u5219\u5B9E\u65F6\u6E32\u67D3\uFF0C\u4E0E DSH \u7EC4\u88C5\u4F7F\u7528\u540C\u4E00\u4EFD\u5B9E\u73B0\u3002" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-pagehead__side", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-pagehead__count", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("strong", { children: formatChars(pv?.chars ?? previewResident.chars + previewContextual.chars) }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: "\u5B57\u672C\u6B21\u6CE8\u5165" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "ob-pagehead__count-sub", children: "\u5E38\u9A7B + \u573A\u666F \xB7 \u4E0D\u542B\u5DE5\u5177\u5C42" })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-inj-grid", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("aside", { className: "ob-inj-controls", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("section", { className: "ob-card ob-inj-control", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-card__head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "ob-card__kicker", children: "CONTEXT INJECTION" }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("h2", { className: "ob-card__title", children: "\u6CE8\u5165\u5F00\u5173\u4E0E\u9884\u7B97" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
              Toggle,
              {
                checked: injectionSettings.enabled,
                busy: enabledBusy,
                onChange: toggleEnabled,
                label: "\u542F\u7528\u4E0A\u4E0B\u6587\u6CE8\u5165",
                tone: "mint"
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: cx("ob-inj-switchrow", injectionSettings.enabled ? "is-on" : "is-off"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: cx("ob-status-dot", injectionSettings.enabled ? "is-mint" : "is-amber") }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("strong", { children: injectionSettings.enabled ? "\u4E0A\u4E0B\u6587\u6CE8\u5165\u5DF2\u5F00\u542F" : "\u4E0A\u4E0B\u6587\u6CE8\u5165\u5DF2\u5173\u95ED" }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { children: injectionSettings.enabled ? injection.bound ? "\u5DF2\u7ED1\u5B9A DSH \u52A8\u6001 system prompt section" : "\u7B49\u5F85 system prompt \u5C31\u7EEA\uFF0C\u7ED1\u5B9A\u540E\u81EA\u52A8\u751F\u6548" : "\u89C4\u8303\u5E93\u4E0E\u5DE5\u5177\u4ECD\u53EF\u7528\uFF0C\u4F46\u4E0D\u4F1A\u5411\u4F1A\u8BDD\u6CE8\u5165\u4EFB\u4F55\u63D0\u793A\u8BCD" })
            ] }),
            injection.enabled && injection.bound && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-minitag ob-minitag--mint", children: "LIVE" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-sliders", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-slider", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-slider__head", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { htmlFor: "ob-budget-resident", children: [
                  "\u5E38\u9A7B\u6CE8\u5165\u9884\u7B97 ",
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("em", { children: "ALWAYS" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("output", { htmlFor: "ob-budget-resident", children: [
                  formatChars(draft.maxChars),
                  " ",
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("small", { children: "\u5B57" })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                "input",
                {
                  id: "ob-budget-resident",
                  className: "ob-range ob-range--mint",
                  type: "range",
                  min: BUDGET_LIMITS.maxChars.min,
                  max: BUDGET_LIMITS.maxChars.max,
                  step: BUDGET_LIMITS.maxChars.step,
                  value: draft.maxChars,
                  style: { "--fill": `${pct(draft.maxChars - BUDGET_LIMITS.maxChars.min, BUDGET_LIMITS.maxChars.max - BUDGET_LIMITS.maxChars.min)}%` },
                  onChange: (event) => updateBudget({ maxChars: Number(event.target.value) }),
                  "aria-label": "\u5E38\u9A7B\u6CE8\u5165\u9884\u7B97"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-slider__foot", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: BUDGET_LIMITS.maxChars.min }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "ob-slider__presets", children: RESIDENT_PRESETS.map((preset) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("button", { type: "button", className: cx("ob-preset", draft.maxChars === preset.value && "is-active"), onClick: () => updateBudget({ maxChars: preset.value }), children: [
                  preset.label,
                  " ",
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: formatChars(preset.value) })
                ] }, preset.value)) }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: formatChars(BUDGET_LIMITS.maxChars.max) })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-slider", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-slider__head", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { htmlFor: "ob-budget-contextual", children: [
                  "\u573A\u666F\u8FFD\u52A0\u9884\u7B97 ",
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("em", { children: "MATCHING" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("output", { htmlFor: "ob-budget-contextual", children: [
                  formatChars(draft.contextualMaxChars),
                  " ",
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("small", { children: "\u5B57" })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                "input",
                {
                  id: "ob-budget-contextual",
                  className: "ob-range ob-range--cyan",
                  type: "range",
                  min: BUDGET_LIMITS.contextualMaxChars.min,
                  max: BUDGET_LIMITS.contextualMaxChars.max,
                  step: BUDGET_LIMITS.contextualMaxChars.step,
                  value: draft.contextualMaxChars,
                  style: { "--fill": `${pct(draft.contextualMaxChars - BUDGET_LIMITS.contextualMaxChars.min, BUDGET_LIMITS.contextualMaxChars.max - BUDGET_LIMITS.contextualMaxChars.min)}%` },
                  onChange: (event) => updateBudget({ contextualMaxChars: Number(event.target.value) }),
                  "aria-label": "\u573A\u666F\u8FFD\u52A0\u9884\u7B97"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-slider__foot", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: BUDGET_LIMITS.contextualMaxChars.min }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "ob-slider__presets", children: CONTEXTUAL_PRESETS.map((preset) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("button", { type: "button", className: cx("ob-preset", draft.contextualMaxChars === preset.value && "is-active"), onClick: () => updateBudget({ contextualMaxChars: preset.value }), children: [
                  preset.label,
                  " ",
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: formatChars(preset.value) })
                ] }, preset.value)) }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: formatChars(BUDGET_LIMITS.contextualMaxChars.max) })
              ] })
            ] })
          ] }),
          budgetError && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-inline-note ob-inline-note--rose", role: "alert", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "alert", size: 13 }),
            " ",
            budgetError
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-inj-budgetfoot", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: cx("ob-savestate", savingBudget && "is-saving", budgetDirty && !savingBudget && "is-dirty"), children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: savingBudget ? "refresh" : budgetDirty ? "clock" : "check", size: 13, className: savingBudget ? "ob-spin" : "" }),
              statusText
            ] }),
            (draft.maxChars !== defaults.maxChars || draft.contextualMaxChars !== defaults.contextualMaxChars) && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("button", { type: "button", className: "ob-textbtn", onClick: () => updateBudget(defaults), children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "reset", size: 12 }),
              " \u6062\u590D\u63A8\u8350\u503C"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-inj-lanes", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-inj-lanes__row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("i", { className: "ob-dot ob-dot--mint" }),
                " \u5E38\u9A7B"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("b", { children: counts.always }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("small", { children: "\u6761 \xB7 \u81EA\u52A8\u6CE8\u5165" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-inj-lanes__row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("i", { className: "ob-dot ob-dot--cyan" }),
                " \u573A\u666F"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("b", { children: counts.matching }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("small", { children: "\u6761 \xB7 \u547D\u4E2D\u8FFD\u52A0" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-inj-lanes__row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("i", { className: "ob-dot ob-dot--amber" }),
                " \u6309\u9700"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("b", { children: counts.manual }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("small", { children: "\u6761 \xB7 \u5DE5\u5177\u5C55\u5F00" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("section", { className: "ob-card ob-inj-workspace", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-card__head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "ob-card__kicker", children: "WORKSPACE CONTEXT" }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("h2", { className: "ob-card__title", children: "\u9884\u89C8\u5DE5\u4F5C\u533A" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "ob-card__mini", children: [
              contextualRules.length,
              " \u6761\u573A\u666F\u89C4\u5219"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "ob-inj-workspace__desc", children: "\u5339\u914D\u89C4\u5219\u4F7F\u7528 glob \u8868\u8FBE\u5F0F\uFF1B\u6362\u4E00\u4E2A\u5DE5\u4F5C\u533A\u8DEF\u5F84\uFF0C\u5C31\u80FD\u770B\u5230\u573A\u666F\u5C42\u5982\u4F55\u589E\u51CF\u3002" }),
          activeSessions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-ws-active", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-ws-active__label", children: "\u6D3B\u8DC3\u4F1A\u8BDD" }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "ob-ws-active__chips", children: activeSessions.slice(0, 4).map((session) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
              "button",
              {
                type: "button",
                className: cx("ob-ws-chip", cwdInput === session.cwd && "is-active"),
                onClick: () => setCwdInput(session.cwd),
                title: session.cwd,
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "terminal", size: 12 }),
                  basename2(session.cwd),
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { children: [
                    session.matched?.length ?? 0,
                    " \u547D\u4E2D"
                  ] })
                ]
              },
              session.cwd
            )) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-ws-input", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-ws-input__icon", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "terminal", size: 15 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
              "input",
              {
                type: "text",
                value: cwdInput,
                onChange: (event) => setCwdInput(event.target.value),
                onKeyDown: (event) => {
                  if (event.key === "Enter") {
                    clearTimeout(previewTimerRef.current);
                    setPreviewState((previous) => ({ ...previous, loading: true, error: null }));
                    previewSeq.current += 1;
                    const seq = previewSeq.current;
                    preview(cwdInput.trim()).then((result) => {
                      if (seq === previewSeq.current) setPreviewState({ loading: false, data: result, error: null });
                    }).catch((error) => {
                      if (seq === previewSeq.current) setPreviewState((previous) => ({ ...previous, loading: false, error: error?.message || "\u9884\u89C8\u751F\u6210\u5931\u8D25" }));
                    });
                  }
                },
                placeholder: "\u7559\u7A7A\u4F7F\u7528 Host \u9ED8\u8BA4\u5DE5\u4F5C\u533A\uFF1B\u6216\u7C98\u8D34\u7EDD\u5BF9\u8DEF\u5F84",
                "aria-label": "\u9884\u89C8\u5DE5\u4F5C\u533A\u8DEF\u5F84",
                spellCheck: "false",
                autoComplete: "off"
              }
            ),
            cwdInput && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "ob-ws-input__clear", onClick: () => setCwdInput(""), "aria-label": "\u6E05\u7A7A\u5DE5\u4F5C\u533A\u8DEF\u5F84", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "close", size: 13 }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-inj-workspace__hint", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "info", size: 13 }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { children: [
              "\u8F93\u5165\u7EDD\u5BF9\u8DEF\u5F84\u5E76\u56DE\u8F66\uFF0C\u53EF\u7ACB\u5373\u9A8C\u8BC1 ",
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("code", { children: "match.workspaces" }),
              " \u7684\u547D\u4E2D\u60C5\u51B5\u3002\u7559\u7A7A\u65F6 Host \u4F1A\u89E3\u6790\u9ED8\u8BA4\u5DE5\u4F5C\u533A\u3002"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-ws-result", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-ws-result__row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: "\u5B9E\u9645\u5DE5\u4F5C\u533A" }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("code", { title: pv?.workspace || "", children: pv?.workspace || previewState.loading ? pv?.workspace || "\u89E3\u6790\u4E2D\u2026" : "\u672A\u63D0\u4F9B" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-ws-result__row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: "\u547D\u4E2D\u7684\u573A\u666F\u89C4\u5219" }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: cx("ob-ws-result__hits", (pv?.contextual?.included?.length || 0) > 0 && "is-hit"), children: (pv?.contextual?.included || []).length > 0 ? pv.contextual.included.map((id) => titleById.get(id) || id).join("\u3001") : "\u65E0 \xB7 \u4EC5\u6CE8\u5165\u5E38\u9A7B\u5C42" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-inj-tip", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-inj-tip__icon", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "sparkle", size: 16 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("strong", { children: "\u4E3A\u4EC0\u4E48\u4E0D\u662F\u4E00\u5927\u6BB5\u63D0\u793A\u8BCD\uFF1F" }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("p", { children: [
              "\u5E38\u9A7B\u5C42\u53EA\u653E\u6BCF\u6761\u89C4\u8303\u6700\u7CBE\u70BC\u7684\u4E00\u53E5\u89C4\u5219\uFF1B\u5B8C\u6574\u6B63\u6587\u7559\u5728\u4ED3\u5E93\u4E0E ",
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("code", { children: "onboard_get" }),
              " \u4E2D\u3002\u89C4\u8303\u66F4\u65B0\u65F6\uFF0C\u52A8\u6001 section \u66FF\u6362\u5F53\u524D\u6E32\u67D3\uFF0C\u800C\u4E0D\u662F\u8FFD\u52A0\u5386\u53F2\u6BB5\u843D\u3002"
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-inj-preview", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("section", { className: "ob-card ob-previewbar", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-previewbar__left", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "ob-previewbar__live", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: cx("ob-live-dot", previewState.loading && "is-pulsing") }),
              previewState.loading ? "\u6E32\u67D3\u4E2D\u2026" : "\u5B9E\u65F6\u9884\u89C8"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-previewbar__meta", children: pv ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
              "\u4FEE\u8BA2 ",
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("code", { children: shortSha(pv.revision, 8) }),
              " \xB7 ",
              previewState.loading ? "\u6B63\u5728\u66F4\u65B0\u2026" : `\u751F\u6210\u4E8E ${formatClockTime(pv.generatedAt, true)}`
            ] }) : "\u7B49\u5F85\u9996\u6B21\u6E32\u67D3" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "ob-previewbar__right", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
            CopyButton,
            {
              text: pv?.combined || "",
              label: "\u590D\u5236\u5B8C\u6574\u63D0\u793A\u8BCD",
              onToast: pushToast,
              className: "ob-btn ob-btn--outline ob-btn--sm"
            }
          ) })
        ] }),
        previewState.error && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-alert ob-alert--rose", role: "alert", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-alert__icon", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "alert", size: 18 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-alert__body", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("strong", { children: "\u9884\u89C8\u751F\u6210\u5931\u8D25" }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { children: previewState.error })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "ob-btn ob-btn--sm ob-btn--outline", onClick: () => setPreviewNonce((value) => value + 1), children: "\u91CD\u8BD5" })
        ] }),
        !injectionSettings.enabled && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-alert ob-alert--amber", role: "status", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-alert__icon", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "pause", size: 18 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-alert__body", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("strong", { children: "\u6CE8\u5165\u5DF2\u5173\u95ED\uFF0C\u4EE5\u4E0B\u4E3A\u5173\u95ED\u72B6\u6001\u4E0B\u7684\u771F\u5B9E\u9884\u89C8" }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { children: "\u89C4\u8303\u4ECD\u4FDD\u5B58\u5728\u672C\u5730\uFF0C\u5DE5\u5177\u4E5F\u53EF\u7528\uFF1B\u91CD\u65B0\u5F00\u542F\u5F00\u5173\u5373\u53EF\u6062\u590D\u6CE8\u5165\u3002" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("section", { className: cx("ob-card ob-layer ob-layer--mint", !injectionSettings.enabled && "is-off"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("header", { className: "ob-layer__head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-layer__titlewrap", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-layer__no", children: "01" }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-layer__kicker", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-dot ob-dot--mint" }),
                  " RESIDENT LAYER"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("h2", { className: "ob-layer__title", children: "\u5E38\u9A7B\u6CE8\u5165\u5C42" }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "ob-layer__sub", children: "\u6BCF\u6B21\u4F1A\u8BDD\u7EC4\u88C5\u65F6\u81EA\u52A8\u8FDB\u5165\u52A8\u6001 system prompt section\uFF0C\u65E0\u9700\u4EFB\u4F55\u89E6\u53D1\u6761\u4EF6\u3002" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-layer__counter", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("strong", { children: formatChars(previewResident.chars) }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { children: [
                "/ ",
                formatChars(residentMax),
                " \u5B57"
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
            PromptMeter,
            {
              label: "\u9884\u7B97\u4F7F\u7528",
              tone: "mint",
              value: previewResident.chars,
              max: residentMax,
              badge: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "ob-meter__badge", children: [
                previewResident.included?.length ?? 0,
                " / ",
                previewResident.total ?? counts.always,
                " \u6761\u7EB3\u5165"
              ] }),
              caption: previewResident.truncated ? `\u9884\u7B97\u5DF2\u7528\u6EE1\uFF0C${previewResident.omitted?.length || 0} \u6761\u672A\u80FD\u8FDB\u5165\u5E38\u9A7B\u5C42\uFF1B\u4ECD\u53EF\u901A\u8FC7\u5DE5\u5177\u68C0\u7D22\u3002` : "\u5168\u90E8\u5E38\u9A7B\u89C4\u5219\u5747\u5DF2\u7EB3\u5165\uFF0C\u672A\u53D1\u751F\u622A\u65AD\u3002"
            }
          ),
          budgetDirty && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-layer__draftnote", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "clock", size: 13 }),
            " \u9884\u7B97\u8349\u7A3F\u4E3A ",
            formatChars(draft.maxChars),
            " \u5B57\uFF0C\u5E94\u7528\u540E\u5C06\u91CD\u65B0\u6E32\u67D3\u672C\u9884\u89C8\u3002"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
            PromptText,
            {
              text: previewResident.text,
              disabled: !injectionSettings.enabled,
              tone: "mint",
              emptyTitle: !injectionSettings.enabled ? "\u4E0A\u4E0B\u6587\u6CE8\u5165\u5DF2\u5173\u95ED" : "\u6682\u65E0\u542F\u7528\u7684\u5E38\u9A7B\u89C4\u8303",
              emptyHint: !injectionSettings.enabled ? "\u5F00\u542F\u6CE8\u5165\u5F00\u5173\u540E\uFF0C\u6B64\u5904\u4F1A\u663E\u793A\u771F\u5B9E\u6E32\u67D3\u7ED3\u679C\u3002" : "\u53EF\u5728\u89C4\u8303\u5E93\u4E2D\u628A\u67D0\u6761\u89C4\u8303\u8BBE\u4E3A\u300C\u5E38\u9A7B\u300D\u5E76\u542F\u7528\uFF0C\u6216\u5728\u6CE8\u5165\u9762\u677F\u6062\u590D\u63A8\u8350\u914D\u7F6E\u3002"
            }
          ),
          previewResident.omitted?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-layer__omitted", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "alert", size: 13 }),
              " \u56E0\u9884\u7B97\u7701\u7565\uFF1A"
            ] }),
            previewResident.omitted.map((id) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-minitag ob-minitag--amber", children: titleById.get(id) || id }, id))
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-layer__foot", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "info", size: 13 }),
              " \u53EA\u5305\u542B\u89C4\u5219\u4E00\u53E5\u8BDD\u4E0E\u68C0\u7D22\u63D0\u793A\uFF1B\u6807\u9898\u3001\u6458\u8981\u3001\u6B63\u6587\u4E0E\u68C0\u67E5\u9879\u4E0D\u4F1A\u8FDB\u5165\u5E38\u9A7B\u5C42\u3002"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-layer__foot-ids", children: (previewResident.included || []).map((id) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("code", { children: id }, id)) })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("section", { className: cx("ob-card ob-layer ob-layer--cyan", !injectionSettings.enabled && "is-off"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("header", { className: "ob-layer__head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-layer__titlewrap", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-layer__no", children: "02" }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-layer__kicker", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-dot ob-dot--cyan" }),
                  " CONTEXTUAL LAYER"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("h2", { className: "ob-layer__title", children: "\u573A\u666F\u8FFD\u52A0\u5C42" }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("p", { className: "ob-layer__sub", children: [
                  "\u4EC5\u5F53\u4F1A\u8BDD\u5DE5\u4F5C\u533A\u547D\u4E2D\u89C4\u8303\u7684 ",
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("code", { children: "match.workspaces" }),
                  " glob \u65F6\uFF0C\u968F\u672C\u6B21\u4F1A\u8BDD\u8FFD\u52A0\u3002"
                ] })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-layer__counter", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("strong", { children: formatChars(previewContextual.chars) }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { children: [
                "/ ",
                formatChars(contextualMax),
                " \u5B57"
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
            PromptMeter,
            {
              label: "\u9884\u7B97\u4F7F\u7528",
              tone: "cyan",
              value: previewContextual.chars,
              max: contextualMax,
              badge: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "ob-meter__badge", children: [
                previewContextual.included?.length ?? 0,
                " / ",
                previewContextual.total ?? counts.matching,
                " \u6761\u547D\u4E2D"
              ] }),
              caption: (previewContextual.total ?? counts.matching) === 0 ? "\u6CA1\u6709\u5904\u4E8E\u300C\u573A\u666F\u300D\u5C42\u7684\u542F\u7528\u89C4\u8303\u3002" : previewContextual.truncated ? `\u9884\u7B97\u5DF2\u7528\u6EE1\uFF0C${previewContextual.omitted?.length || 0} \u6761\u672A\u8FFD\u52A0\u3002` : "\u547D\u4E2D\u89C4\u5219\u5168\u90E8\u7EB3\u5165\uFF1B\u672A\u547D\u4E2D\u65F6\u672C\u5C42\u4E0D\u4EA7\u751F\u4EFB\u4F55\u5B57\u7B26\u3002"
            }
          ),
          budgetDirty && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-layer__draftnote", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "clock", size: 13 }),
            " \u9884\u7B97\u8349\u7A3F\u4E3A ",
            formatChars(draft.contextualMaxChars),
            " \u5B57\uFF0C\u5E94\u7528\u540E\u5C06\u91CD\u65B0\u8BA1\u7B97\u547D\u4E2D\u3002"
          ] }),
          contextualRules.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "ob-layer__matchlist", children: contextualRules.map((rule) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: cx("ob-matchrow", (previewContextual.included || []).includes(rule.id) && "is-hit"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-matchrow__state", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: (previewContextual.included || []).includes(rule.id) ? "check" : "minus", size: 12 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("strong", { children: rule.title }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-matchrow__glob", children: (rule.workspaces || []).map((pattern) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("code", { children: pattern }, pattern)) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-matchrow__result", children: (previewContextual.included || []).includes(rule.id) ? "\u5DF2\u547D\u4E2D" : "\u672A\u547D\u4E2D" })
          ] }, rule.id)) }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
            PromptText,
            {
              text: previewContextual.text,
              disabled: !injectionSettings.enabled,
              tone: "cyan",
              emptyTitle: !injectionSettings.enabled ? "\u4E0A\u4E0B\u6587\u6CE8\u5165\u5DF2\u5173\u95ED" : contextualRules.length === 0 ? "\u6CA1\u6709\u573A\u666F\u5C42\u7684\u542F\u7528\u89C4\u8303" : hasData ? "\u5F53\u524D\u5DE5\u4F5C\u533A\u672A\u547D\u4E2D\u4EFB\u4F55\u573A\u666F\u89C4\u5219" : "\u6B63\u5728\u89E3\u6790\u5DE5\u4F5C\u533A\u2026",
              emptyHint: contextualRules.length === 0 ? "\u5728\u89C4\u8303\u5E93\u628A\u89C4\u8303\u7684\u751F\u6548\u65B9\u5F0F\u8BBE\u4E3A\u300C\u573A\u666F\u300D\u540E\uFF0C\u8FD9\u91CC\u4F1A\u663E\u793A glob \u547D\u4E2D\u903B\u8F91\u3002" : "\u672A\u547D\u4E2D\u7684\u573A\u666F\u89C4\u8303\u4E0D\u4F1A\u5360\u7528\u4E0A\u4E0B\u6587\uFF1B\u53EF\u4FEE\u6539\u4E0A\u65B9\u5DE5\u4F5C\u533A\u8DEF\u5F84\u9A8C\u8BC1 glob\uFF0C\u6216\u5728\u89C4\u8303\u5E93\u628A\u89C4\u5219\u8BBE\u4E3A\u300C\u5E38\u9A7B\u300D\u3002"
            }
          ),
          previewContextual.omitted?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-layer__omitted", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "alert", size: 13 }),
              " \u56E0\u9884\u7B97\u7701\u7565\uFF1A"
            ] }),
            previewContextual.omitted.map((id) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-minitag ob-minitag--amber", children: titleById.get(id) || id }, id))
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "ob-layer__foot", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "info", size: 13 }),
            " \u573A\u666F\u5C42\u53EA\u5728\u8BE5\u5DE5\u4F5C\u533A\u7684\u4F1A\u8BDD\u4E2D\u51FA\u73B0\uFF1B\u540C\u4E00\u4E2A\u4ED3\u5E93\u4EA4\u7ED9\u4E0D\u540C\u9879\u76EE\u65F6\u4E92\u4E0D\u5E72\u6270\u3002"
          ] }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("section", { className: cx("ob-card ob-layer ob-layer--amber"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("header", { className: "ob-layer__head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-layer__titlewrap", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-layer__no", children: "03" }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-layer__kicker", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-dot ob-dot--amber" }),
                  " ON-DEMAND LAYER"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("h2", { className: "ob-layer__title", children: "\u5DE5\u5177\u6309\u9700\u5C42" }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "ob-layer__sub", children: "\u5B8C\u6574\u6B63\u6587\u6C38\u8FDC\u4E0D\u6324\u5360\u7CFB\u7EDF\u63D0\u793A\u8BCD\u3002\u4EFB\u4F55\u542F\u7528\u7684\u89C4\u8303\u90FD\u80FD\u901A\u8FC7 DSH \u539F\u751F\u5DE5\u5177\u68C0\u7D22\u4E0E\u5C55\u5F00\u3002" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-layer__counter", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("strong", { children: onDemand.length }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: "\u6761\u672A\u8FDB\u5165\u4E0A\u4E0B\u6587" })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-toolbelt", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-toolbelt__tool", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-toolbelt__icon", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "list", size: 15 }) }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("code", { children: "onboard_list" }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: "\u5217\u51FA\u89C4\u8303 / \u8FC7\u6EE4\u751F\u6548\u65B9\u5F0F" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-toolbelt__tool", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-toolbelt__icon", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "search", size: 15 }) }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("code", { children: "onboard_search" }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: "\u5168\u6587\u641C\u7D22\u89C4\u8303\u4E0E\u6B63\u6587" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-toolbelt__tool", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-toolbelt__icon", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "file", size: 15 }) }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("code", { children: "onboard_get" }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: "\u6309 id \u8BFB\u53D6\u5B8C\u6574 Markdown \u6B63\u6587" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-toolbelt__tool", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-toolbelt__icon", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "refresh", size: 15 }) }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("code", { children: "onboard_sync" }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: "\u7ACB\u5373\u62C9\u53D6\u6700\u65B0\u4ED3\u5E93\u4FEE\u8BA2" })
              ] })
            ] })
          ] }),
          onDemand.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(EmptyState, { icon: "check", title: enabledCount === 0 ? "\u6CA1\u6709\u542F\u7528\u7684\u89C4\u8303" : "\u6240\u6709\u542F\u7528\u7684\u89C4\u8303\u90FD\u5DF2\u8FDB\u5165\u4E0A\u4E0B\u6587", description: "\u672A\u8FDB\u5165\u4E0A\u4E0B\u6587\u7684\u6309\u9700\u89C4\u8303\u4F1A\u5217\u5728\u8FD9\u91CC\uFF0C\u4F9B Agent \u901A\u8FC7\u5DE5\u5177\u5C55\u5F00\u5B8C\u6574\u6B63\u6587\u3002" }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "ob-demandlist", children: onDemand.map((standard) => {
            const priority = PRIORITIES[standard.priority] || PRIORITIES.optional;
            return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-demandrow", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: cx("ob-demandrow__dot", `is-${priority.tone}`) }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-demandrow__main", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("strong", { children: standard.title }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: standard.summary })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-demandrow__meta", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ob-minitag", children: standard.effectiveActivation === "manual" ? "\u6309\u9700" : "\u7531\u5DE5\u5177\u515C\u5E95" }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("code", { children: [
                  "onboard_get(",
                  standard.id,
                  ")"
                ] })
              ] })
            ] }, standard.id);
          }) }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-layer__foot", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "info", size: 13 }),
              " \u5DE5\u5177\u8FD4\u56DE\u7684\u5185\u5BB9\u53EA\u8FDB\u5165\u5F53\u524D\u5DE5\u5177\u7ED3\u679C\uFF0C\u4E0D\u7B49\u540C\u4E8E\u5E38\u9A7B\u7CFB\u7EDF\u63D0\u793A\u8BCD\uFF1BAgent \u4F1A\u5728\u9700\u8981\u65F6\u4E3B\u52A8\u53D6\u56DE\u5B8C\u6574\u6B63\u6587\u3002"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "ob-layer__foot-ids", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("code", { children: [
                "enabled: ",
                enabledCount
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("code", { children: [
                "embedded: ",
                (previewResident.included?.length || 0) + (previewContextual.included?.length || 0)
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "ob-inj-footnote", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Icon, { name: "shield", size: 14 }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { children: [
            "\u9884\u89C8\u4E0E\u6CE8\u5165\u5171\u7528 Host \u7684\u540C\u4E00\u5957\u6E32\u67D3\u51FD\u6570\uFF1B\u672C\u9875\u4E0D\u4F1A\u989D\u5916\u5199\u5165\u6216\u7F13\u5B58\u63D0\u793A\u8BCD\uFF0C\u6BCF\u6B21\u6E32\u67D3\u90FD\u662F\u5B9E\u65F6\u7684\u3002\u4E0A\u6B21\u540C\u6B65\u6821\u9A8C ",
            formatRelative(status.lastCheckedAt, now),
            "\u3002"
          ] })
        ] })
      ] })
    ] })
  ] });
}

// src/client/views/flow.jsx
var import_react10 = __toESM(require("react"), 1);
var import_jsx_runtime9 = require("react/jsx-runtime");
var FLOW_EDGES = [
  { from: "source", to: "engine", tone: "neutral", kind: "context" },
  { from: "engine", to: "always", tone: "mint", kind: "context" },
  { from: "engine", to: "matching", tone: "cyan", kind: "context" },
  { from: "engine", to: "manual", tone: "amber", kind: "tool" },
  { from: "always", to: "context", tone: "mint", kind: "context" },
  { from: "matching", to: "context", tone: "cyan", kind: "context" },
  { from: "always", to: "tools", tone: "amber", kind: "tool" },
  { from: "matching", to: "tools", tone: "amber", kind: "tool" },
  { from: "manual", to: "tools", tone: "amber", kind: "tool" }
];
function FlowArrow({ tone }) {
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: cx("ob-flow-arrow", `is-${tone}`), "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", {}),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "chevronRight", size: 15 })
  ] });
}
function FlowView({ data, now, navigate, openStandard, setFilter, refresh, refreshing }) {
  const { settings: settings2, status, repository, manifest, counts, standards: standards2, injection } = data;
  const info = syncInfo(data);
  const paused = Boolean(settings2.paused);
  const intervalMs = settings2.refreshIntervalSeconds * 1e3;
  const nextAt = status.nextSyncAt ? new Date(status.nextSyncAt).getTime() : null;
  const remaining = nextAt ? nextAt - now : null;
  const hasSchedule = Boolean(nextAt) && !paused && !status.syncing;
  const wrapRef = (0, import_react10.useRef)(null);
  const nodeRefs = (0, import_react10.useRef)({});
  const [canvas, setCanvas] = (0, import_react10.useState)({ width: 0, height: 0 });
  const [edges, setEdges] = (0, import_react10.useState)([]);
  const [mobile, setMobile] = (0, import_react10.useState)(false);
  const lanes = (0, import_react10.useMemo)(() => {
    const result = { always: [], matching: [], manual: [] };
    for (const standard of standards2) {
      if (standard.enabled && result[standard.effectiveActivation]) result[standard.effectiveActivation].push(standard);
    }
    for (const key of Object.keys(result)) result[key].sort((a, b) => a.order - b.order);
    return result;
  }, [standards2]);
  const measure = (0, import_react10.useCallback)(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const width = wrap.clientWidth;
    const height = wrap.clientHeight;
    setCanvas({ width, height });
    if (width < 900) {
      setMobile(true);
      setEdges([]);
      return;
    }
    setMobile(false);
    const wrapRect = wrap.getBoundingClientRect();
    const port = (key, side) => {
      const el = nodeRefs.current[key];
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      return {
        x: rect.left - wrapRect.left + (side === "right" ? rect.width : 0),
        y: rect.top - wrapRect.top + rect.height / 2
      };
    };
    const nextEdges = [];
    for (const edge of FLOW_EDGES) {
      const start = port(edge.from, "right");
      const end = port(edge.to, "left");
      if (!start || !end || end.x <= start.x) continue;
      const bend = Math.max(34, Math.min(110, (end.x - start.x) * 0.48));
      const d = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${(start.x + bend).toFixed(1)} ${start.y.toFixed(1)}, ${(end.x - bend).toFixed(1)} ${end.y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
      nextEdges.push({ ...edge, d, key: `${edge.from}-${edge.to}-${edge.kind}` });
    }
    setEdges(nextEdges);
  }, []);
  (0, import_react10.useEffect)(() => {
    const wrap = wrapRef.current;
    if (!wrap) return void 0;
    let raf = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    schedule();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    observer?.observe(wrap);
    window.addEventListener("resize", schedule);
    const timer = setTimeout(schedule, 260);
    if (document.fonts?.ready) document.fonts.ready.then(schedule).catch(() => {
    });
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      observer?.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [measure, data.generatedAt, data.counts.always, data.counts.matching, data.counts.manual, data.status.state]);
  const registerNode = (key) => (el) => {
    if (el) nodeRefs.current[key] = el;
    else delete nodeRefs.current[key];
  };
  const resident = injection?.resident || { chars: 0, included: [] };
  const primarySession = injection?.activeSessions?.[0] || null;
  const contextualChars = primarySession?.contextual?.chars ?? 0;
  function jumpToLane(laneKey) {
    setFilter({ query: "", lane: laneKey, category: "all" });
    navigate("standards");
  }
  const laneCopy = {
    always: { desc: "\u6BCF\u6B21\u90FD\u81EA\u52A8\u8FDB\u5165 system prompt\uFF0C\u53EA\u4FDD\u7559\u4E00\u53E5\u8BDD\u89C4\u5219\u3002", target: "context" },
    matching: { desc: "glob \u547D\u4E2D\u5DE5\u4F5C\u533A\u65F6\u8FFD\u52A0\uFF1B\u672A\u547D\u4E2D\u65F6\u4E0D\u5360\u4EFB\u4F55\u9884\u7B97\u3002", target: "context" },
    manual: { desc: "\u4E0D\u8FDB\u5165\u4E0A\u4E0B\u6587\uFF1BAgent \u901A\u8FC7 onboard_get \u5C55\u5F00\u5B8C\u6574\u6B63\u6587\u3002", target: "tools" }
  };
  const laneOrder = ["always", "matching", "manual"];
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-page ob-flow", children: [
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("header", { className: "ob-pagehead", children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-eyebrow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "ob-eyebrow__dot" }),
          "FLOW CANVAS ",
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "ob-eyebrow__slash", children: "/" }),
          " \u6807\u51C6\u6D41"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("h1", { className: "ob-pagehead__title", children: "\u4E00\u6761\u4ECE\u4ED3\u5E93\u5230\u4E0A\u4E0B\u6587\u7684\u9690\u5F62\u6D41\u6C34\u7EBF\u3002" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { className: "ob-pagehead__desc", children: "\u53D7 DeepSeek Flow \u753B\u5E03\u601D\u8DEF\u542F\u53D1\uFF0C\u628A\u300C\u540C\u9891\u300D\u7684\u540C\u6B65\u4E0E\u5206\u5C42\u6CE8\u5165\u753B\u6210\u4E00\u5F20\u5B9E\u65F6\u5730\u56FE\uFF1A\u5DE6\u8FB9\u662F\u56E2\u961F\u4E8B\u5B9E\u6E90\uFF0C\u53F3\u8FB9\u662F DSH \u4F1A\u8BDD\u62B5\u8FBE\u70B9\u3002\u6BCF\u6761\u8FDE\u7EBF\u90FD\u5BF9\u5E94\u4E00\u4EFD\u771F\u5B9E\u751F\u6548\u7684\u89C4\u8303\u3002" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-pagehead__side", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-pagehead__count", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { children: counts.enabled }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: "\u6761\u6B63\u5728\u6D41\u52A8" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "ob-pagehead__count-sub", children: "\u5168\u90E8\u8FDE\u7EBF\u7531\u5F53\u524D\u72B6\u6001\u5B9E\u65F6\u8BA1\u7B97" })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("section", { className: "ob-flow-card", children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-flow-card__bar", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-flow-card__bar-left", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "ob-flow-card__live", children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: cx("ob-live-dot", status.syncing && "is-pulsing") }),
            " LIVE FLOW"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "ob-flow-card__rev", children: [
            "rev ",
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("code", { children: status.revision ? shortSha(status.revision, 9) : "seed" })
          ] }),
          manifest?.version && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "ob-flow-card__rev", children: [
            "v",
            manifest.version
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-flow-card__bar-right", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: cx("ob-statuspill", `is-${info.tone}`), children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: cx("ob-status-dot", `is-${info.tone}`, info.pulsing && "is-pulsing") }),
            info.label
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("button", { type: "button", className: "ob-btn ob-btn--outline ob-btn--sm", onClick: refresh, disabled: refreshing || status.syncing, children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "refresh", size: 14, className: refreshing || status.syncing ? "ob-spin" : "" }),
            refreshing || status.syncing ? "\u540C\u6B65\u4E2D\u2026" : "\u7ACB\u5373\u540C\u6B65"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
        "div",
        {
          ref: wrapRef,
          className: cx("ob-flow-canvas", mobile && "is-mobile", paused && "is-paused"),
          style: { "--flow-dots": "var(--ob-grid)" },
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "ob-flow-canvas__glow", "aria-hidden": "true" }),
            !mobile && edges.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("svg", { className: "ob-flow-edges", width: canvas.width, height: canvas.height, viewBox: `0 0 ${canvas.width} ${canvas.height}`, "aria-hidden": "true", children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("defs", { children: [
                ["neutral", "mint", "cyan", "amber"].map((tone) => /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("marker", { id: `ob-arrow-${tone}`, viewBox: "0 0 10 10", refX: "8.5", refY: "5", markerWidth: "7", markerHeight: "7", orient: "auto-start-reverse", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("path", { d: "M 1 1.5 L 8.5 5 L 1 8.5", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round", className: `ob-arrowhead is-${tone}` }) }, tone)),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("linearGradient", { id: "ob-edge-mint", x1: "0", y1: "0", x2: "1", y2: "0", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("stop", { offset: "0%", stopColor: "var(--ob-mint)", stopOpacity: ".2" }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("stop", { offset: "100%", stopColor: "var(--ob-mint)", stopOpacity: ".9" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("linearGradient", { id: "ob-edge-cyan", x1: "0", y1: "0", x2: "1", y2: "0", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("stop", { offset: "0%", stopColor: "var(--ob-cyan)", stopOpacity: ".2" }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("stop", { offset: "100%", stopColor: "var(--ob-cyan)", stopOpacity: ".9" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("linearGradient", { id: "ob-edge-amber", x1: "0", y1: "0", x2: "1", y2: "0", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("stop", { offset: "0%", stopColor: "var(--ob-amber)", stopOpacity: ".25" }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("stop", { offset: "100%", stopColor: "var(--ob-amber)", stopOpacity: ".9" })
                ] })
              ] }),
              edges.map((edge) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("g", { className: cx("ob-edge", `is-${edge.tone}`, `is-${edge.kind}`), children: [
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("path", { className: "ob-edge__base", d: edge.d, markerEnd: `url(#ob-arrow-${edge.tone})` }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("path", { className: "ob-edge__flow", d: edge.d })
              ] }, edge.key))
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-flow-col ob-flow-col--source", children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-flow-colhead", children: [
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: "01" }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { children: "\u6E90\u5934" }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("small", { children: "SOURCE" })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { ref: registerNode("source"), className: "ob-flow-node ob-flow-node--source", children: [
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-node__top", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "ob-node__icon is-ink", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "github", size: 19 }) }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "ob-node__kind", children: "TEAM REPOSITORY" }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "ob-node__badge", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "lock", size: 10 }),
                    " PRIVATE"
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { className: "ob-node__title", children: "\u56E2\u961F\u6807\u51C6\u4ED3\u5E93" }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("code", { className: "ob-node__repo", children: [
                  repository.owner,
                  "/",
                  repository.repo
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { className: "ob-node__desc", children: "\u89C4\u8303\u3001\u7248\u672C\u4E0E\u4FEE\u8BA2\u8BB0\u5F55\u7684\u552F\u4E00\u4E8B\u5B9E\u6E90\u3002\u56E2\u961F\u6210\u5458\u5728\u8FD9\u91CC\u63D0\u4EA4\u3001\u8BC4\u5BA1\u4E0E\u6F14\u8FDB\u6807\u51C6\u3002" }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-node__facts", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "flow", size: 13 }),
                    " ",
                    refLabel(repository)
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "hash", size: 13 }),
                    " ",
                    status.revision ? shortSha(status.revision, 8) : "seed"
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "library", size: 13 }),
                    " ",
                    counts.total,
                    " \u6761\u89C4\u8303"
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("a", { className: "ob-node__link", href: repository.url, target: "_blank", rel: "noreferrer noopener", onClick: (event) => event.stopPropagation(), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "github", size: 14 }),
                  " \u5728 GitHub \u6253\u5F00 ",
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "arrowUpRight", size: 13 })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "ob-flow-colnote", children: "\u56E2\u961F\u5171\u4EAB \xB7 \u5355\u4E00\u4E8B\u5B9E\u6E90" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(FlowArrow, { tone: "neutral" }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-flow-col ob-flow-col--engine", children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-flow-colhead", children: [
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: "02" }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { children: "\u540C\u6B65\u5F15\u64CE" }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("small", { children: "SYNC ENGINE" })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { ref: registerNode("engine"), className: "ob-flow-node ob-flow-node--engine", children: [
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-node__top", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "ob-node__icon is-ink", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "orbit", size: 19 }) }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "ob-node__kind", children: "ONBOARD SYNC" }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: cx("ob-node__pulse", `is-${info.tone}`, info.pulsing && "is-pulsing") })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { className: "ob-node__title", children: "\u540C\u9891\u540C\u6B65\u5F15\u64CE" }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { className: "ob-node__desc", children: "\u6309\u53EF\u8C03\u8282\u594F\u8F6E\u8BE2 GitHub\uFF1B\u4EC5\u5F53\u4FEE\u8BA2\u53D8\u5316\u65F6\u66FF\u6362\u7F13\u5B58\uFF0C\u5931\u8D25\u65F6\u4FDD\u7559\u65E7\u7248\u5E76\u9000\u907F\u91CD\u8BD5\u3002" }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-node__timer", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { children: status.syncing ? "SYNC" : hasSchedule ? formatCountdown(remaining) : paused ? "PAUSED" : "--:--" }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: status.syncing ? "\u6B63\u5728\u62C9\u53D6\u6700\u65B0\u4FEE\u8BA2" : hasSchedule ? "\u8DDD\u79BB\u4E0B\u6B21\u6821\u9A8C" : paused ? "\u81EA\u52A8\u8F6E\u8BE2\u5DF2\u6682\u505C" : "\u7B49\u5F85\u8C03\u5EA6" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-node__facts", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "clock", size: 13 }),
                    " \u6BCF ",
                    formatSeconds(settings2.refreshIntervalSeconds)
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "check", size: 13 }),
                    " \u4E0A\u6B21 ",
                    formatRelative(status.lastSuccessAt, now)
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("button", { type: "button", className: "ob-node__link is-button", onClick: refresh, disabled: refreshing || status.syncing, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "refresh", size: 14, className: refreshing || status.syncing ? "ob-spin" : "" }),
                  refreshing || status.syncing ? "\u540C\u6B65\u4E2D\u2026" : "\u7ACB\u5373\u540C\u6B65",
                  " ",
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "arrowRight", size: 13 })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "ob-flow-colnote", children: "\u4EC5\u4FEE\u8BA2\u53D8\u5316\u65F6\u66FF\u6362\u7F13\u5B58" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(FlowArrow, { tone: "cyan" }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-flow-col ob-flow-col--lanes", children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-flow-colhead", children: [
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: "03" }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { children: "\u5206\u5C42\u8DEF\u7531" }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("small", { children: "TRIAGE" })
                ] })
              ] }),
              laneOrder.map((key) => {
                const lane = LANES[key];
                const items = lanes[key];
                return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { ref: registerNode(key), className: cx("ob-flow-node ob-flow-node--lane", `is-${lane.tone}`), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-node__top", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: cx("ob-node__icon", `is-${lane.tone}`), children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: lane.icon, size: 17 }) }),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "ob-node__kind", children: [
                      lane.english,
                      " \xB7 ",
                      lane.label
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: cx("ob-node__count", `is-${lane.tone}`), children: items.length })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { className: "ob-node__title", children: lane.long }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { className: "ob-node__desc", children: laneCopy[key].desc }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "ob-flow-pills", children: items.length > 0 ? items.map((standard) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("button", { type: "button", className: "ob-flow-pill", onClick: () => openStandard(standard.id), title: standard.rule, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: cx("ob-dot", `ob-dot--${lane.tone}`) }),
                    standard.title
                  ] }, standard.id)) : /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "ob-node__none", children: "\u6682\u65E0\u542F\u7528\u7684\u89C4\u8303" }) }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-node__lane-foot", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: key === "always" || key === "matching" ? "\u81EA\u52A8\u8FDB\u5165\u4E0A\u4E0B\u6587" : "\u4EC5\u5DE5\u5177\u5C42\u53EF\u89C1" }),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("button", { type: "button", className: "ob-node__link is-inline", onClick: () => jumpToLane(key), children: [
                      "\u67E5\u770B\u5168\u90E8 ",
                      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "arrowRight", size: 12 })
                    ] })
                  ] })
                ] }, key);
              })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(FlowArrow, { tone: "mint" }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-flow-col ob-flow-col--dest", children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-flow-colhead", children: [
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: "04" }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { children: "\u62B5\u8FBE" }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("small", { children: "ARRIVAL" })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { ref: registerNode("context"), className: "ob-flow-node ob-flow-node--context", children: [
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-node__top", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "ob-node__icon is-mint", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "sparkle", size: 18 }) }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "ob-node__kind", children: "DSH SYSTEM PROMPT" }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "ob-node__badge is-mint", children: "LIVE SECTION" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { className: "ob-node__title", children: "\u4F1A\u8BDD\u4E0A\u4E0B\u6587" }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { className: "ob-node__desc", children: "Host \u5728\u6BCF\u6B21\u7EC4\u88C5\u65F6\u52A8\u6001\u6E32\u67D3\uFF1A\u89C4\u8303\u4E00\u66F4\u65B0\uFF0C\u4E0B\u4E00\u6B21\u7EC4\u88C5\u81EA\u7136\u91C7\u7528\u65B0\u5185\u5BB9\uFF0C\u4E0D\u8FFD\u52A0\u5386\u53F2\u6BB5\u843D\u3002" }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-contextstats", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { children: [
                      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("i", { className: "ob-dot ob-dot--mint" }),
                      " \u5E38\u9A7B"
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("b", { children: [
                      formatChars(resident.chars),
                      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("small", { children: " \u5B57" })
                    ] })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { children: [
                      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("i", { className: "ob-dot ob-dot--cyan" }),
                      " \u573A\u666F"
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("b", { children: [
                      formatChars(contextualChars),
                      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("small", { children: " \u5B57" })
                    ] })
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-node__facts", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "bolt", size: 13 }),
                    " ",
                    resident.included?.length ?? 0,
                    " \u6761\u5E38\u9A7B\u89C4\u5219"
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "target", size: 13 }),
                    " ",
                    contextualChars > 0 ? `${primarySession?.matched?.length ?? 0} \u6761\u573A\u666F\u547D\u4E2D` : "\u5F53\u524D\u65E0\u573A\u666F\u547D\u4E2D"
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("button", { type: "button", className: "ob-node__link is-button", onClick: () => navigate("injection"), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "eye", size: 14 }),
                  " \u5728\u6CE8\u5165\u5B9E\u9A8C\u5BA4\u67E5\u770B\u771F\u5B9E\u9884\u89C8 ",
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "arrowRight", size: 13 })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "ob-flow-connector-label", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: "\u6309\u9700\u5C55\u5F00" }) }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { ref: registerNode("tools"), className: "ob-flow-node ob-flow-node--tools", children: [
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-node__top", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "ob-node__icon is-amber", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "terminal", size: 18 }) }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "ob-node__kind", children: "NATIVE TOOL LAYER" }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "ob-node__badge is-amber", children: "0 PROMPT CHARS" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { className: "ob-node__title", children: "DSH \u539F\u751F\u5DE5\u5177" }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { className: "ob-node__desc", children: "\u5B8C\u6574\u6B63\u6587\u6309\u9700\u53D6\u56DE\uFF0C\u4E0D\u5360\u7CFB\u7EDF\u63D0\u793A\u8BCD\u3002" }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "ob-node__tools", children: ["onboard_list", "onboard_search", "onboard_get", "onboard_sync"].map((tool) => /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("code", { children: tool }, tool)) }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-node__facts", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "search", size: 13 }),
                    " ",
                    counts.manual,
                    " \u6761\u6309\u9700\u89C4\u8303"
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "layers", size: 13 }),
                    " \u5168\u90E8 ",
                    counts.enabled,
                    " \u6761\u53EF\u68C0\u7D22"
                  ] })
                ] })
              ] })
            ] })
          ]
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-flow-card__legend", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-flow-legend", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("i", { className: "ob-legend-line is-solid" }),
            " \u5199\u5165\u4F1A\u8BDD\u4E0A\u4E0B\u6587"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("i", { className: "ob-legend-line is-dashed" }),
            " \u5DE5\u5177\u6309\u9700\u68C0\u7D22"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("i", { className: "ob-legend-line is-dot" }),
            " \u5F53\u524D\u72B6\u6001\u5B9E\u65F6\u8BA1\u7B97"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "ob-flow-card__hint", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Icon, { name: "info", size: 13 }),
          " \u70B9\u51FB\u8282\u70B9\u91CC\u7684\u89C4\u8303\u5373\u53EF\u9605\u8BFB\u6B63\u6587\uFF1B\u70B9\u51FB\u300C\u67E5\u770B\u5168\u90E8\u300D\u8DF3\u5230\u89C4\u8303\u5E93\u5BF9\u5E94\u5206\u5C42\u3002"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-flow-summary", children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-flow-summary__item", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "ob-flow-summary__no", children: "A" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { children: "\u65E0\u9700\u590D\u5236\u7C98\u8D34" }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("p", { children: [
            "\u89C4\u8303\u7ECF Host \u6CE8\u5165\uFF0C\u5F00\u53D1\u8005\u96F6\u64CD\u4F5C\uFF1B\u6BCF ",
            formatSeconds(settings2.refreshIntervalSeconds),
            " \u81EA\u52A8\u6821\u9A8C\u4E00\u6B21\u4FEE\u8BA2\u3002"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-flow-summary__item", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "ob-flow-summary__no", children: "B" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { children: "\u9884\u7B97\u663E\u5F0F\u53EF\u63A7" }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { children: "\u5E38\u9A7B + \u573A\u666F\u4E24\u5C42\u5171\u4EAB\u53EF\u89C1\u9884\u7B97\uFF1B\u8D85\u51FA\u7ACB\u5373\u63D0\u793A\uFF0C\u4E0D\u9759\u9ED8\u4E22\u5F03\u3002" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "ob-flow-summary__item", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "ob-flow-summary__no", children: "C" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { children: "\u56E2\u961F\u5404\u53D6\u6240\u9700" }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { children: "\u4F18\u5148\u7EA7\u3001\u751F\u6548\u65B9\u5F0F\u3001\u542F\u505C\u3001\u9884\u7B97\u4E0E\u4ED3\u5E93\u8282\u594F\u5747\u53EF\u8C03\uFF0C\u8986\u76D6\u53EA\u5728\u672C\u673A\u751F\u6548\u3002" })
        ] })
      ] })
    ] })
  ] });
}

// src/client/views/activity.jsx
var import_react11 = __toESM(require("react"), 1);
var import_jsx_runtime10 = require("react/jsx-runtime");
var FILTERS3 = [
  { key: "all", label: "\u5168\u90E8" },
  { key: "sync", label: "\u540C\u6B65" },
  { key: "local", label: "\u672C\u5730\u53D8\u66F4" },
  { key: "error", label: "\u5F02\u5E38" }
];
function filterActivity(items, filter) {
  if (filter === "all") return items;
  return items.filter((item) => {
    if (filter === "sync") return ["success", "info", "seed"].includes(item.kind);
    if (filter === "local") return ["override", "setting"].includes(item.kind);
    if (filter === "error") return item.kind === "error" || item.kind === "warning";
    return true;
  });
}
function detailChips(item) {
  const detail = item.detail;
  if (!detail || typeof detail !== "object") return null;
  const chips = [];
  if (Array.isArray(detail.added) && detail.added.length) chips.push({ tone: "mint", label: `\u65B0\u589E ${detail.added.length}` });
  if (Array.isArray(detail.updated) && detail.updated.length) chips.push({ tone: "cyan", label: `\u66F4\u65B0 ${detail.updated.length}` });
  if (Array.isArray(detail.removed) && detail.removed.length) chips.push({ tone: "red", label: `\u79FB\u9664 ${detail.removed.length}` });
  if (detail.keptCache) chips.push({ tone: "amber", label: "\u5DF2\u4FDD\u7559\u65E7\u7F13\u5B58" });
  if (detail.code) chips.push({ tone: "amber", label: detail.code });
  if (detail.refreshOk === false) chips.push({ tone: "amber", label: "\u540C\u6B65\u5237\u65B0\u5931\u8D25 \xB7 \u5F85\u91CD\u8BD5" });
  if (detail.branchCleanup && typeof detail.branchCleanup === "object" && detail.branchCleanup.ok === false) {
    chips.push({ tone: "amber", label: "\u53D7\u7BA1\u5206\u652F\u672A\u6E05\u7406" });
  }
  return chips.length ? chips : null;
}
function detailList(item) {
  const detail = item.detail;
  if (!detail || typeof detail !== "object") return null;
  const rows = [];
  if (Array.isArray(detail.added)) rows.push(["\u65B0\u589E", detail.added]);
  if (Array.isArray(detail.updated)) rows.push(["\u66F4\u65B0", detail.updated]);
  if (Array.isArray(detail.removed)) rows.push(["\u79FB\u9664", detail.removed]);
  return rows.some((row) => row[1].length) ? rows : null;
}
function ActivityView({ data, now, refresh, refreshing, pushToast }) {
  const { activity, status, repository, settings: settings2 } = data;
  const [filter, setFilter] = (0, import_react11.useState)("all");
  const [expanded, setExpanded] = (0, import_react11.useState)({});
  const tabRefs = (0, import_react11.useRef)([]);
  const info = syncInfo(data);
  const filtered = (0, import_react11.useMemo)(() => filterActivity(activity || [], filter), [activity, filter]);
  const groups = (0, import_react11.useMemo)(() => {
    const map = /* @__PURE__ */ new Map();
    for (const item of filtered) {
      const key = dayKey(item.at);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
    }
    return [...map.entries()].map(([key, items]) => ({
      key,
      label: dayLabel(items[0].at, now),
      items
    }));
  }, [filtered, now]);
  const stats = (0, import_react11.useMemo)(() => {
    const all = activity || [];
    return {
      total: all.length,
      success: all.filter((item) => item.kind === "success" || item.kind === "seed").length,
      errors: all.filter((item) => item.kind === "error" || item.kind === "warning").length,
      local: all.filter((item) => item.kind === "override" || item.kind === "setting").length
    };
  }, [activity]);
  const toggle = (id) => setExpanded((previous) => ({ ...previous, [id]: !previous[id] }));
  function onTabKeyDown(event, index) {
    let next = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % FILTERS3.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + FILTERS3.length) % FILTERS3.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = FILTERS3.length - 1;
    if (next === null) return;
    event.preventDefault();
    setFilter(FILTERS3[next].key);
    tabRefs.current[next]?.focus();
  }
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-page ob-activity", children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("header", { className: "ob-pagehead", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-eyebrow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "ob-eyebrow__dot" }),
          "ACTIVITY LOG ",
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "ob-eyebrow__slash", children: "/" }),
          " \u52A8\u6001"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("h1", { className: "ob-pagehead__title", children: "\u6BCF\u4E00\u6B21\u540C\u6B65\u4E0E\u8986\u76D6\uFF0C\u90FD\u6709\u8FF9\u53EF\u5FAA\u3002" }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("p", { className: "ob-pagehead__desc", children: [
          "\u540C\u6B65\u6210\u529F\u3001\u8FDC\u7AEF\u53D8\u66F4\u3001\u5931\u8D25\u9000\u907F\u4E0E\u672C\u5730\u8986\u76D6\u90FD\u4F1A\u5199\u5165\u8FD9\u91CC\uFF0C\u6700\u8FD1\u4FDD\u7559 ",
          activity?.length ?? 0,
          " \u6761\u3002\u6392\u67E5\u95EE\u9898\u6216\u56DE\u987E\u56E2\u961F\u89C4\u8303\u6F14\u8FDB\u65F6\uFF0C\u4E0D\u5FC5\u518D\u731C\u53D1\u751F\u4E86\u4EC0\u4E48\u3002"
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-pagehead__side", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-pagehead__count", children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("strong", { children: stats.total }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { children: "\u6761\u8BB0\u5F55" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-pagehead__count-sub", children: [
          "\u6700\u8FD1\u4E00\u6B21\uFF1A",
          formatRelative(status.lastAttemptAt, now)
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-activity-stats", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-activity-stat", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "ob-activity-stat__icon is-mint", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Icon, { name: "check", size: 16 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("strong", { children: stats.success }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { children: "\u540C\u6B65\u6210\u529F" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-activity-stat", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "ob-activity-stat__icon is-red", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Icon, { name: "alert", size: 16 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("strong", { children: stats.errors }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { children: "\u5F02\u5E38\u8BB0\u5F55" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-activity-stat", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "ob-activity-stat__icon is-cyan", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Icon, { name: "sliders", size: 16 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("strong", { children: stats.local }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { children: "\u672C\u5730\u53D8\u66F4" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-activity-stat ob-activity-stat--grow", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: cx("ob-activity-stat__icon", `is-${info.tone}`), children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Icon, { name: "repo", size: 16 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-activity-stat__repo", children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("strong", { children: [
            repository.owner,
            "/",
            repository.repo
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { children: [
            settings2.paused ? "\u81EA\u52A8\u8F6E\u8BE2\u5DF2\u6682\u505C" : "\u6BCF " + formatSeconds(settings2.refreshIntervalSeconds) + "\u81EA\u52A8\u6821\u9A8C",
            " \xB7 rev ",
            shortSha(status.revision, 8) || "seed"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("button", { type: "button", className: "ob-btn ob-btn--outline ob-btn--sm", onClick: refresh, disabled: refreshing || status.syncing, children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Icon, { name: "refresh", size: 14, className: refreshing || status.syncing ? "ob-spin" : "" }),
          refreshing || status.syncing ? "\u540C\u6B65\u4E2D\u2026" : "\u7ACB\u5373\u540C\u6B65"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("section", { className: "ob-activity-card", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-activity-card__bar", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "ob-activity-filters", role: "tablist", "aria-label": "\u7B5B\u9009\u6D3B\u52A8", children: FILTERS3.map((entry, index) => /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
          "button",
          {
            ref: (node) => {
              tabRefs.current[index] = node;
            },
            id: `ob-activity-tab-${entry.key}`,
            type: "button",
            role: "tab",
            "aria-selected": filter === entry.key,
            "aria-controls": "ob-activity-panel",
            tabIndex: filter === entry.key ? 0 : -1,
            className: cx("ob-activity-filter", filter === entry.key && "is-active"),
            onClick: () => setFilter(entry.key),
            onKeyDown: (event) => onTabKeyDown(event, index),
            children: entry.label
          },
          entry.key
        )) }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "ob-activity-card__hint", children: "\u65F6\u95F4\u4E3A\u672C\u5730\u65F6\u533A \xB7 \u6309\u5929\u5206\u7EC4" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { id: "ob-activity-panel", role: "tabpanel", "aria-labelledby": `ob-activity-tab-${filter}`, tabIndex: 0, children: groups.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-activity-empty", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "ob-activity-empty__icon", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Icon, { name: "activity", size: 26 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("strong", { children: filter === "all" ? "\u8FD8\u6CA1\u6709\u6D3B\u52A8\u8BB0\u5F55" : "\u8FD9\u4E2A\u7B5B\u9009\u6761\u4EF6\u4E0B\u6CA1\u6709\u8BB0\u5F55" }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { children: filter === "all" ? "\u9996\u6B21\u540C\u6B65\u6216\u8C03\u6574\u4EFB\u610F\u8BBE\u7F6E\u540E\uFF0C\u8FD9\u91CC\u4F1A\u5F00\u59CB\u8BB0\u5F55\u3002" : "\u6362\u4E00\u4E2A\u7B5B\u9009\u6761\u4EF6\uFF0C\u6216\u70B9\u51FB\u300C\u7ACB\u5373\u540C\u6B65\u300D\u751F\u6210\u4E00\u6761\u65B0\u8BB0\u5F55\u3002" }),
        filter !== "all" && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "ob-btn ob-btn--outline ob-btn--sm", onClick: () => setFilter("all"), children: "\u67E5\u770B\u5168\u90E8" })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "ob-timeline", children: groups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-timeline-day", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-timeline-day__head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "ob-timeline-day__label", children: group.label }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "ob-timeline-day__line" }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "ob-timeline-day__count", children: [
            group.items.length,
            " \u6761"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "ob-timeline-day__items", children: group.items.map((item) => {
          const kind = ACTIVITY_KINDS[item.kind] || ACTIVITY_KINDS.info;
          const chips = detailChips(item);
          const rows = detailList(item);
          const hasMore = Boolean(rows) || item.detail && (item.detail.hint || item.detail.message);
          const isOpen = Boolean(expanded[item.id]);
          return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("article", { className: cx("ob-timeline-row", `is-${kind.tone}`, isOpen && "is-open"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: cx("ob-timeline-row__marker", `is-${kind.tone}`), children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Icon, { name: kind.icon, size: 15 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-timeline-row__body", children: [
              /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-timeline-row__top", children: [
                /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: cx("ob-timeline-row__kind", `is-${kind.tone}`), children: kind.label }),
                /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("time", { dateTime: item.at, title: new Date(item.at).toLocaleString("zh-CN"), children: formatClockTime(item.at) }),
                /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "ob-timeline-row__rel", children: formatRelative(item.at, now) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: "ob-timeline-row__message", children: item.message }),
              (chips || hasMore) && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-timeline-row__meta", children: [
                chips?.map((chip) => /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: cx("ob-mini-chip", `is-${chip.tone}`), children: chip.label }, chip.label)),
                hasMore && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("button", { type: "button", className: "ob-timeline-row__more", onClick: () => toggle(item.id), "aria-expanded": isOpen, children: [
                  isOpen ? "\u6536\u8D77" : "\u8BE6\u60C5",
                  " ",
                  /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Icon, { name: "chevronDown", size: 13, className: cx("ob-chevron", isOpen && "is-open") })
                ] })
              ] }),
              isOpen && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-timeline-row__detail", children: [
                item.detail?.hint && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-timeline-row__hint", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Icon, { name: "info", size: 14 }),
                  " ",
                  item.detail.hint
                ] }),
                rows?.map(([label, ids]) => ids.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-timeline-row__ids", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { children: label }),
                  /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { children: ids.map((id) => /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("code", { children: id }, id)) })
                ] }, label)),
                item.detail?.message && !item.message.includes(item.detail.message) && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "ob-timeline-row__hint", children: item.detail.message })
              ] })
            ] })
          ] }, item.id);
        }) })
      ] }, group.key)) }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "ob-activity-foot", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Icon, { name: "shield", size: 14 }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { children: "\u65E5\u5FD7\u4EC5\u4FDD\u5B58\u5728\u672C\u673A\u6570\u636E\u76EE\u5F55\uFF0C\u4E0D\u4F1A\u4E0A\u4F20\u5230\u4EFB\u4F55\u670D\u52A1\u5668\u3002\u6700\u591A\u4FDD\u7559\u6700\u8FD1 60 \u6761\uFF0C\u53EF\u5728\u8BBE\u7F6E\u4E2D\u67E5\u770B\u6570\u636E\u4F4D\u7F6E\u6216\u67E5\u770B\u63A5\u5165\u8BF4\u660E\u3002" })
    ] })
  ] });
}

// src/client/views/settings.jsx
var import_react12 = __toESM(require("react"), 1);
var import_jsx_runtime11 = require("react/jsx-runtime");
var INTERVAL_PRESETS = [
  { seconds: 30, label: "30 \u79D2", hint: "\u9AD8\u9891" },
  { seconds: 60, label: "1 \u5206\u949F", hint: "\u5B9E\u65F6" },
  { seconds: 300, label: "5 \u5206\u949F", hint: "\u63A8\u8350" },
  { seconds: 900, label: "15 \u5206\u949F", hint: "\u4ECE\u5BB9" },
  { seconds: 1800, label: "30 \u5206\u949F", hint: "\u4F4E\u9891" },
  { seconds: 3600, label: "1 \u5C0F\u65F6", hint: "\u7701\u6D41" }
];
var MIN_INTERVAL = 15;
var MAX_INTERVAL = 86400;
var SLIDER_MAX = 3600;
var TOOL_DOCS = [
  { name: "onboard_list", icon: "list", desc: "\u8FD4\u56DE\u7D27\u51D1\u89C4\u8303\u7D22\u5F15\uFF08id\u3001\u6807\u9898\u3001rule\u3001\u4F18\u5148\u7EA7\u3001\u6FC0\u6D3B\u65B9\u5F0F\u3001\u6807\u7B7E\u3001\u8D1F\u8D23\u4EBA\uFF09\uFF0C\u652F\u6301\u5173\u952E\u8BCD\u3001\u6FC0\u6D3B\u65B9\u5F0F\u3001\u5DE5\u4F5C\u533A\u8FC7\u6EE4\u4E0E\u5305\u542B\u5DF2\u505C\u7528\u9879\u3002" },
  { name: "onboard_search", icon: "search", desc: "\u4E2D\u82F1\u6587\u4E3B\u9898\u68C0\u7D22\uFF1A\u4E2D\u6587\u6309\u4E8C\u5143\u7EC4\u8986\u76D6\u7387\u3001\u82F1\u6587\u652F\u6301\u8BCD\u5F62\u53D8\u5316\uFF0C\u6309\u5B57\u6BB5\u6743\u91CD\u6392\u5E8F\u8FD4\u56DE\u6700\u76F8\u5173\u7684\u89C4\u5219\u3002" },
  { name: "onboard_get", icon: "file", desc: "\u6309 id \u53D6\u56DE\u5B8C\u6574\u6807\u51C6\u6B63\u6587\u3001\u68C0\u67E5\u6E05\u5355\u4E0E\u573A\u666F\u8BF4\u660E\uFF0C\u9002\u5408\u52A8\u624B\u524D\u6838\u5BF9\u7EC6\u8282\u3002" },
  { name: "onboard_sync", icon: "refresh", desc: "\u8BA9 Agent \u4E3B\u52A8\u68C0\u67E5\u8FDC\u7AEF\u4FEE\u8BA2\u5E76\u8FD4\u56DE\u5DEE\u5F02\uFF1B\u5931\u8D25\u65F6\u4FDD\u7559\u65E7\u7F13\u5B58\u5E76\u7ED9\u51FA\u539F\u56E0\u3002" }
];
var DEFAULT_RHYTHM = { refreshIntervalSeconds: 300, paused: false, maxChars: 1600, contextualMaxChars: 800 };
function SettingsView({ data, now, saveSettings, resetOverrides, pushToast, navigate, refresh, refreshing }) {
  const { settings: settings2, status, repository, injection, counts, standards: standards2, storage, version: pluginVersion } = data;
  const info = syncInfo(data);
  const [intervalInput, setIntervalInput] = (0, import_react12.useState)(String(settings2.refreshIntervalSeconds));
  const [intervalBusy, setIntervalBusy] = (0, import_react12.useState)(false);
  const [intervalError, setIntervalError] = (0, import_react12.useState)(null);
  const [pausedBusy, setPausedBusy] = (0, import_react12.useState)(false);
  const [injectBusy, setInjectBusy] = (0, import_react12.useState)(false);
  const [repoOpen, setRepoOpen] = (0, import_react12.useState)(false);
  const [repoOwner, setRepoOwner] = (0, import_react12.useState)(repository.owner);
  const [repoName, setRepoName] = (0, import_react12.useState)(repository.repo);
  const [repoRef, setRepoRef] = (0, import_react12.useState)(repository.ref);
  const [repoBusy, setRepoBusy] = (0, import_react12.useState)(false);
  const [repoError, setRepoError] = (0, import_react12.useState)(null);
  const [confirm, setConfirm] = (0, import_react12.useState)(null);
  const [dangerBusy, setDangerBusy] = (0, import_react12.useState)(false);
  const [dangerError, setDangerError] = (0, import_react12.useState)(null);
  const confirmTimer = (0, import_react12.useRef)(null);
  (0, import_react12.useEffect)(() => {
    setIntervalInput(String(settings2.refreshIntervalSeconds));
    setIntervalError(null);
  }, [settings2.refreshIntervalSeconds]);
  (0, import_react12.useEffect)(() => {
    setRepoOwner(repository.owner);
    setRepoName(repository.repo);
    setRepoRef(repository.ref);
    setRepoError(null);
  }, [repository.owner, repository.repo, repository.ref]);
  (0, import_react12.useEffect)(() => () => clearTimeout(confirmTimer.current), []);
  const intervalNumber = Number(intervalInput);
  const intervalInt = Number.isFinite(intervalNumber) ? Math.round(intervalNumber) : NaN;
  const intervalValid = Number.isFinite(intervalNumber) && intervalInt >= MIN_INTERVAL && intervalInt <= MAX_INTERVAL && /^\s*\d+\s*$/.test(intervalInput);
  const intervalDirty = intervalValid && intervalInt !== settings2.refreshIntervalSeconds;
  const intervalPreview = intervalValid ? intervalInt : settings2.refreshIntervalSeconds;
  const overridden = (0, import_react12.useMemo)(() => (standards2 || []).filter((standard) => standard.overridden), [standards2]);
  const nextAt = status.nextSyncAt ? new Date(status.nextSyncAt).getTime() : null;
  const remaining = nextAt ? Math.max(0, nextAt - now) : null;
  const repoDirty = repoOwner.trim() !== repository.owner || repoName.trim() !== repository.repo || repoRef.trim() !== repository.ref;
  const repoValid = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(repoOwner.trim()) && /^[A-Za-z0-9._-]{1,100}$/.test(repoName.trim()) && /^(auto|[A-Za-z0-9._/-]{1,200})$/.test(repoRef.trim());
  async function applyInterval() {
    if (!intervalValid) {
      setIntervalError(`\u8BF7\u8F93\u5165 ${MIN_INTERVAL}\u2013${MAX_INTERVAL} \u4E4B\u95F4\u7684\u6574\u6570\u79D2\u6570\u3002`);
      return;
    }
    setIntervalBusy(true);
    setIntervalError(null);
    try {
      await saveSettings({ refreshIntervalSeconds: intervalInt });
      pushToast({ kind: "success", title: "\u540C\u6B65\u8282\u594F\u5DF2\u66F4\u65B0", message: `\u6BCF ${formatSeconds(intervalInt)} \u6821\u9A8C\u4E00\u6B21\u8FDC\u7AEF\u4FEE\u8BA2\u3002` });
    } catch (error) {
      setIntervalError(error?.message || "\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
    } finally {
      setIntervalBusy(false);
    }
  }
  function stepInterval(delta) {
    const base = intervalValid ? intervalInt : settings2.refreshIntervalSeconds;
    const next = Math.min(MAX_INTERVAL, Math.max(MIN_INTERVAL, base + delta));
    setIntervalInput(String(next));
    setIntervalError(null);
  }
  async function togglePaused(next) {
    setPausedBusy(true);
    try {
      await saveSettings({ paused: next });
      pushToast({ kind: next ? "info" : "success", title: next ? "\u5DF2\u6682\u505C\u81EA\u52A8\u5237\u65B0" : "\u5DF2\u6062\u590D\u81EA\u52A8\u5237\u65B0", message: next ? "\u5DF2\u6709\u89C4\u8303\u7EE7\u7EED\u751F\u6548\uFF1B\u53EF\u968F\u65F6\u624B\u52A8\u540C\u6B65\u6216\u6062\u590D\u3002" : `\u5C06\u6BCF ${formatSeconds(settings2.refreshIntervalSeconds)} \u81EA\u52A8\u6821\u9A8C\u4E00\u6B21\u3002` });
    } catch (error) {
      pushToast({ kind: "error", title: "\u64CD\u4F5C\u5931\u8D25", message: error?.message || "\u8BF7\u7A0D\u540E\u91CD\u8BD5" });
    } finally {
      setPausedBusy(false);
    }
  }
  async function toggleInjection(next) {
    setInjectBusy(true);
    try {
      await saveSettings({ injection: { enabled: next } });
      pushToast({ kind: next ? "success" : "info", title: next ? "\u5DF2\u5F00\u542F\u4E0A\u4E0B\u6587\u6CE8\u5165" : "\u5DF2\u5173\u95ED\u4E0A\u4E0B\u6587\u6CE8\u5165", message: next ? "\u4E0B\u4E00\u6B21\u4F1A\u8BDD\u7EC4\u88C5\u65F6\u81EA\u52A8\u751F\u6548\u3002" : "\u5DE5\u5177\u68C0\u7D22\u4ECD\u53EF\u7528\uFF1B\u7CFB\u7EDF\u63D0\u793A\u8BCD\u4E0D\u518D\u5305\u542B\u56E2\u961F\u6807\u51C6\u3002" });
    } catch (error) {
      pushToast({ kind: "error", title: "\u64CD\u4F5C\u5931\u8D25", message: error?.message || "\u8BF7\u7A0D\u540E\u91CD\u8BD5" });
    } finally {
      setInjectBusy(false);
    }
  }
  async function applyRepo() {
    if (!repoValid) {
      setRepoError("\u4ED3\u5E93\u683C\u5F0F\u4E0D\u6B63\u786E\uFF1Aowner \u4EC5\u5B57\u6BCD\u6570\u5B57\u548C\u8FDE\u5B57\u7B26\uFF0Crepo \u53EF\u542B . _ -\uFF0Cref \u53EF\u542B /\uFF0C\u6216\u586B auto \u81EA\u52A8\u8BC6\u522B\u9ED8\u8BA4\u5206\u652F\u3002");
      return;
    }
    setRepoBusy(true);
    setRepoError(null);
    try {
      const nextRef = repoRef.trim();
      await saveSettings({ repository: { owner: repoOwner.trim(), repo: repoName.trim(), ref: nextRef } });
      pushToast({ kind: "success", title: "\u6570\u636E\u6E90\u5DF2\u5207\u6362", message: `${repoOwner.trim()}/${repoName.trim()}@${nextRef === "auto" ? "\u9ED8\u8BA4\u5206\u652F" : nextRef} \u5DF2\u5F00\u59CB\u540C\u6B65\u3002` });
      setRepoOpen(false);
    } catch (error) {
      setRepoError(error?.message || "\u5207\u6362\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u4ED3\u5E93\u5730\u5740\u3001\u5206\u652F\u4E0E\u8BBF\u95EE\u6743\u9650\u3002");
    } finally {
      setRepoBusy(false);
    }
  }
  function armConfirm(kind) {
    clearTimeout(confirmTimer.current);
    setDangerError(null);
    setConfirm((current) => current === kind ? null : kind);
    confirmTimer.current = setTimeout(() => setConfirm(null), 6e3);
  }
  async function doResetOverrides() {
    setDangerBusy(true);
    setDangerError(null);
    try {
      await resetOverrides();
      setConfirm(null);
      pushToast({ kind: "success", title: "\u5DF2\u6E05\u7A7A\u672C\u5730\u8986\u76D6", message: "\u6240\u6709\u89C4\u8303\u6062\u590D\u4ED3\u5E93\u9ED8\u8BA4\u7684\u542F\u505C\u4E0E\u751F\u6548\u65B9\u5F0F\u3002" });
    } catch (error) {
      setDangerError(error?.message || "\u6E05\u7A7A\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
    } finally {
      setDangerBusy(false);
    }
  }
  async function doResetRhythm() {
    setDangerBusy(true);
    setDangerError(null);
    try {
      await saveSettings({ refreshIntervalSeconds: DEFAULT_RHYTHM.refreshIntervalSeconds, paused: false, injection: { enabled: true, maxChars: DEFAULT_RHYTHM.maxChars, contextualMaxChars: DEFAULT_RHYTHM.contextualMaxChars } });
      setConfirm(null);
      pushToast({ kind: "success", title: "\u5DF2\u6062\u590D\u9ED8\u8BA4\u8282\u594F\u4E0E\u9884\u7B97", message: "\u5237\u65B0\u95F4\u9694 5 \u5206\u949F\uFF0C\u5E38\u9A7B 1600 \u5B57 / \u573A\u666F 800 \u5B57\uFF0C\u6CE8\u5165\u5DF2\u5F00\u542F\u3002" });
    } catch (error) {
      setDangerError(error?.message || "\u6062\u590D\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
    } finally {
      setDangerBusy(false);
    }
  }
  const repoUrl = `https://github.com/${repository.owner}/${repository.repo}`;
  return /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-page ob-settings", children: [
    /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("header", { className: "ob-pagehead", children: [
      /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-eyebrow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "ob-eyebrow__dot" }),
          "PREFERENCES ",
          /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "ob-eyebrow__slash", children: "/" }),
          " \u8BBE\u7F6E"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("h1", { className: "ob-pagehead__title", children: "\u8282\u594F\u3001\u9884\u7B97\u4E0E\u6570\u636E\u6E90\uFF0C\u90FD\u4EA4\u7ED9\u4F60\u3002" }),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { className: "ob-pagehead__desc", children: "\u6240\u6709\u9009\u9879\u4EC5\u5F71\u54CD\u672C\u673A\uFF0C\u4E0D\u9700\u8981\u5411\u4ED3\u5E93\u63D0\u4EA4\u4EFB\u4F55\u914D\u7F6E\u3002\u56E2\u961F\u9ED8\u8BA4\u7531\u4ED3\u5E93\u7EF4\u62A4\uFF1B\u8FD9\u91CC\u7684\u9009\u62E9\u662F\u4F60\u4E2A\u4EBA\u7684\u5DE5\u4F5C\u65B9\u5F0F\u3002" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-pagehead__side", children: [
        /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: cx("ob-statuspill is-" + info.tone), children: [
          /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: cx("ob-status-dot", `is-${info.tone}`, info.pulsing && "is-pulsing") }),
          info.label
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-pagehead__count-sub", children: [
          "\u63D2\u4EF6 v",
          pluginVersion || "2.0.0",
          " \xB7 \u914D\u7F6E\u53EA\u5B58\u672C\u673A"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-settings-grid", children: [
      /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-settings-main", children: [
        /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("section", { className: "ob-card ob-setcard", children: [
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-setcard__head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "ob-setcard__icon is-cyan", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "clock", size: 19 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("h2", { children: "\u540C\u6B65\u8282\u594F" }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { children: "\u63A7\u5236\u591A\u4E45\u68C0\u67E5\u4E00\u6B21 GitHub \u4FEE\u8BA2\uFF0C\u4EE5\u53CA\u662F\u5426\u6682\u505C\u81EA\u52A8\u8F6E\u8BE2\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-setcard__head-side", children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "ob-setcard__label", children: "\u81EA\u52A8\u5237\u65B0" }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Toggle, { checked: !settings2.paused, onChange: (next) => togglePaused(!next), disabled: pausedBusy, label: "\u81EA\u52A8\u5237\u65B0", tone: "cyan", busy: pausedBusy })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-setrow", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-setrow__label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("strong", { children: "\u5237\u65B0\u95F4\u9694" }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("span", { children: [
                "\u4E0B\u4E00\u6B21\u6821\u9A8C\uFF1A",
                settings2.paused ? "\u5DF2\u6682\u505C" : status.syncing ? "\u6B63\u5728\u540C\u6B65" : remaining != null ? `\u7EA6 ${formatCountdown(remaining)} \u540E` : "\u7B49\u5F85\u8C03\u5EA6"
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-interval", children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("div", { className: "ob-interval__presets", children: INTERVAL_PRESETS.map((preset) => /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)(
                "button",
                {
                  type: "button",
                  className: cx("ob-interval__preset", intervalPreview === preset.seconds && "is-active"),
                  onClick: () => {
                    setIntervalInput(String(preset.seconds));
                    setIntervalError(null);
                  },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("strong", { children: preset.label }),
                    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: preset.hint })
                  ]
                },
                preset.seconds
              )) }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-interval__custom", children: [
                /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-interval__slider-wrap", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
                    "input",
                    {
                      type: "range",
                      className: "ob-range",
                      min: MIN_INTERVAL,
                      max: SLIDER_MAX,
                      step: 5,
                      value: Math.min(SLIDER_MAX, Math.max(MIN_INTERVAL, intervalPreview)),
                      onChange: (event) => {
                        setIntervalInput(event.target.value);
                        setIntervalError(null);
                      },
                      "aria-label": "\u5237\u65B0\u95F4\u9694\u6ED1\u5757"
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-interval__ticks", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: "15 \u79D2" }),
                    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: "1 \u5206\u949F" }),
                    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: "15 \u5206\u949F" }),
                    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: "1 \u5C0F\u65F6" })
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-interval__number", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("button", { type: "button", className: "ob-stepbtn", onClick: () => stepInterval(-30), "aria-label": "\u51CF\u5C11 30 \u79D2", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "minus", size: 14 }) }),
                  /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-interval__field", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
                      "input",
                      {
                        type: "number",
                        min: MIN_INTERVAL,
                        max: MAX_INTERVAL,
                        step: 1,
                        value: intervalInput,
                        onChange: (event) => {
                          setIntervalInput(event.target.value);
                          setIntervalError(null);
                        },
                        onKeyDown: (event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            void applyInterval();
                          }
                        },
                        "aria-label": "\u81EA\u5B9A\u4E49\u5237\u65B0\u95F4\u9694\uFF08\u79D2\uFF09"
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: "\u79D2 / \u6B21" })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("button", { type: "button", className: "ob-stepbtn", onClick: () => stepInterval(30), "aria-label": "\u589E\u52A0 30 \u79D2", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "plus", size: 14 }) }),
                  /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("button", { type: "button", className: "ob-btn ob-btn--primary ob-btn--sm ob-interval__apply", onClick: applyInterval, disabled: !intervalDirty || intervalBusy || !intervalValid, children: [
                    intervalBusy ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "ob-btn__spinner" }) : /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "check", size: 14 }),
                    intervalBusy ? "\u5E94\u7528\u4E2D\u2026" : "\u5E94\u7528\u95F4\u9694"
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-interval__foot", children: [
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: cx("ob-interval__preview", intervalDirty && "is-dirty"), children: intervalDirty ? /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)(import_jsx_runtime11.Fragment, { children: [
                  "\u5F85\u5E94\u7528\uFF1A\u6BCF ",
                  /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("strong", { children: formatSeconds(intervalPreview) }),
                  "\uFF08",
                  intervalPreview,
                  " \u79D2\uFF09"
                ] }) : /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)(import_jsx_runtime11.Fragment, { children: [
                  "\u5F53\u524D\u751F\u6548\uFF1A\u6BCF ",
                  /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("strong", { children: formatSeconds(settings2.refreshIntervalSeconds) }),
                  "\uFF08",
                  settings2.refreshIntervalSeconds,
                  " \u79D2\uFF09"
                ] }) }),
                /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("span", { children: [
                  "\u53EF\u8C03\u8303\u56F4 ",
                  MIN_INTERVAL,
                  " \u79D2 \u2013 24 \u5C0F\u65F6\uFF1B\u6ED1\u5757\u4E0A\u9650 1 \u5C0F\u65F6\uFF0C\u66F4\u957F\u95F4\u9694\u53EF\u76F4\u63A5\u8F93\u5165\u79D2\u6570\u3002"
                ] })
              ] }),
              intervalError && /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-inline-error", children: [
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "alert", size: 14 }),
                " ",
                intervalError
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-setrow ob-setrow--split", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-setrow__label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("strong", { children: "\u6B64\u523B\u72B6\u6001" }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("span", { children: [
                "\u4E0A\u6B21\u6210\u529F\uFF1A",
                formatRelative(status.lastSuccessAt, now),
                " \xB7 \u6765\u6E90\uFF1A",
                status.source === "github" ? "GitHub \u5B9E\u65F6" : status.source === "seed" ? "\u5185\u7F6E\u79CD\u5B50" : "\u65E0"
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("div", { className: "ob-setrow__actions", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("button", { type: "button", className: "ob-btn ob-btn--outline ob-btn--sm", onClick: refresh, disabled: refreshing || status.syncing, children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "refresh", size: 14, className: refreshing || status.syncing ? "ob-spin" : "" }),
              refreshing || status.syncing ? "\u540C\u6B65\u4E2D\u2026" : "\u7ACB\u5373\u6821\u9A8C\u4E00\u6B21"
            ] }) })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("section", { className: "ob-card ob-setcard", children: [
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-setcard__head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "ob-setcard__icon is-mint", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "sparkle", size: 19 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("h2", { children: "\u4E0A\u4E0B\u6587\u6CE8\u5165" }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { children: "\u603B\u5F00\u5173\u4E0E\u9884\u7B97\u51B3\u5B9A\u56E2\u961F\u6807\u51C6\u5982\u4F55\u8FDB\u5165 system prompt\uFF1B\u9010\u6761\u542F\u505C\u4E0E\u4F18\u5148\u7EA7\u5728\u89C4\u8303\u5E93\u548C\u6CE8\u5165\u5B9E\u9A8C\u5BA4\u8C03\u6574\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-setcard__head-side", children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "ob-setcard__label", children: "\u81EA\u52A8\u6CE8\u5165" }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Toggle, { checked: settings2.injection.enabled, onChange: toggleInjection, disabled: injectBusy, label: "\u81EA\u52A8\u6CE8\u5165", tone: "mint", busy: injectBusy })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-injectcfg", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-injectcfg__item", children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "ob-injectcfg__tag is-mint", children: "\u5E38\u9A7B\u9884\u7B97" }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("strong", { children: [
                injection.resident.chars,
                " ",
                /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("small", { children: [
                  "/ ",
                  settings2.injection.maxChars,
                  " \u5B57"
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("p", { children: [
                "\u6BCF\u6B21\u4F1A\u8BDD\u90FD\u6CE8\u5165\u7684 always \u89C4\u5219\uFF0C\u5F53\u524D ",
                injection.resident.included?.length ?? 0,
                " \u6761\u3002"
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-injectcfg__item", children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "ob-injectcfg__tag is-cyan", children: "\u573A\u666F\u9884\u7B97" }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("strong", { children: [
                settings2.injection.contextualMaxChars,
                " ",
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("small", { children: "\u5B57\u4E0A\u9650" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { children: "\u5DE5\u4F5C\u533A\u547D\u4E2D matching \u89C4\u5219\u65F6\u8FFD\u52A0\uFF0C\u672A\u547D\u4E2D\u4E0D\u5360\u9884\u7B97\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-injectcfg__item", children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "ob-injectcfg__tag is-amber", children: "\u6309\u9700\u5DE5\u5177" }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("strong", { children: [
                counts.manual,
                " ",
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("small", { children: "\u6761\u6309\u9700" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { children: "\u4E0D\u8FDB\u5165\u63D0\u793A\u8BCD\uFF0CAgent \u901A\u8FC7 onboard_get \u53D6\u56DE\u5B8C\u6574\u6B63\u6587\u3002" })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-setrow ob-setrow--split", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-setrow__label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("strong", { children: "\u60F3\u7CBE\u7EC6\u8C03\u8282\u9884\u7B97\uFF1F" }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: "\u9010\u6761\u67E5\u770B\u300C\u5E38\u9A7B / \u573A\u666F / \u547D\u4E2D / \u6EA2\u51FA\u300D\uFF0C\u5E76\u5B9E\u65F6\u9884\u89C8\u771F\u5B9E system prompt\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("div", { className: "ob-setrow__actions", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("button", { type: "button", className: "ob-btn ob-btn--outline ob-btn--sm", onClick: () => navigate("injection"), children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "eye", size: 14 }),
              " \u6253\u5F00\u6CE8\u5165\u5B9E\u9A8C\u5BA4 ",
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "arrowRight", size: 13 })
            ] }) })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("section", { className: "ob-card ob-setcard", children: [
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-setcard__head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "ob-setcard__icon is-amber", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "sliders", size: 19 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("h2", { children: "\u6570\u636E\u6E90\u4E0E\u672C\u5730\u8986\u76D6" }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { children: "\u9ED8\u8BA4\u6307\u5411\u56E2\u961F\u5171\u4EAB\u4ED3\u5E93\uFF1B\u5207\u6362\u4ED3\u5E93\u5730\u5740\u6216\u5206\u652F\u4F1A\u91CD\u7F6E\u7F13\u5B58\u5E76\u7ACB\u5373\u62C9\u53D6\u65B0\u6E90\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("div", { className: "ob-setcard__head-side", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("a", { className: "ob-btn ob-btn--outline ob-btn--sm", href: repoUrl, target: "_blank", rel: "noreferrer noopener", children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "github", size: 14 }),
              " \u6253\u5F00\u4ED3\u5E93 ",
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "arrowUpRight", size: 12 })
            ] }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-repo-view", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-repo-view__main", children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "ob-repo-view__icon", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "repo", size: 19 }) }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("strong", { children: [
                  repository.owner,
                  "/",
                  repository.repo
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-repo-view__meta", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("span", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "flow", size: 12 }),
                    " ",
                    refLabel(repository)
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("span", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "hash", size: 12 }),
                    " ",
                    status.revision ? shortSha(status.revision, 10) : "seed"
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("span", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "lock", size: 12 }),
                    " \u79C1\u6709\u4ED3\u5E93 \xB7 \u53EA\u8BFB\u4EE4\u724C"
                  ] })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("button", { type: "button", className: "ob-btn ob-btn--ghost ob-btn--sm", onClick: () => setRepoOpen((value) => !value), "aria-expanded": repoOpen, children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "settings", size: 14 }),
              " ",
              repoOpen ? "\u6536\u8D77" : "\u5207\u6362\u6570\u636E\u6E90",
              " ",
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "chevronDown", size: 13, className: cx("ob-chevron", repoOpen && "is-open") })
            ] })
          ] }),
          repoOpen && /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-repo-edit", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-repo-edit__fields", children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("label", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: "Owner" }),
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("input", { type: "text", value: repoOwner, onChange: (event) => {
                  setRepoOwner(event.target.value);
                  setRepoError(null);
                }, placeholder: "kanghelyu", spellCheck: false })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "ob-repo-edit__slash", children: "/" }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("label", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: "Repository" }),
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("input", { type: "text", value: repoName, onChange: (event) => {
                  setRepoName(event.target.value);
                  setRepoError(null);
                }, placeholder: "dsh-onboard-sync-standards", spellCheck: false })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "ob-repo-edit__slash", children: "@" }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("label", { className: "is-ref", children: [
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: "Branch / Tag" }),
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("input", { type: "text", value: repoRef, onChange: (event) => {
                  setRepoRef(event.target.value);
                  setRepoError(null);
                }, placeholder: "auto \u6216 main", spellCheck: false, title: "\u586B auto \u81EA\u52A8\u8BC6\u522B\u9ED8\u8BA4\u5206\u652F\uFF1B\u4E5F\u53EF\u586B main\u3001release/2026.12 \u6216\u4EFB\u610F tag/\u5206\u652F\u540D" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-repo-edit__foot", children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("span", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "info", size: 13 }),
                " \u5207\u6362\u540E\u65E7\u7F13\u5B58\u4F1A\u88AB\u6E05\u7A7A\u5E76\u7ACB\u5373\u540C\u6B65\uFF1B\u5206\u652F\u586B auto \u4F1A\u81EA\u52A8\u8BC6\u522B\u9ED8\u8BA4\u5206\u652F\uFF1B\u4EE4\u724C\u4ECE\u73AF\u5883\u53D8\u91CF\u6216 gh CLI \u8BFB\u53D6\uFF0C\u4E0D\u5199\u5165\u914D\u7F6E\u3002"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("button", { type: "button", className: "ob-btn ob-btn--primary ob-btn--sm", onClick: applyRepo, disabled: !repoDirty || repoBusy || !repoValid, children: [
                repoBusy ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "ob-btn__spinner" }) : /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "check", size: 14 }),
                repoBusy ? "\u5207\u6362\u5E76\u540C\u6B65\u4E2D\u2026" : "\u4FDD\u5B58\u5E76\u5207\u6362"
              ] })
            ] }),
            repoError && /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-inline-error", children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "alert", size: 14 }),
              " ",
              repoError
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-setrow ob-setrow--split ob-setrow--bordered", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-setrow__label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("strong", { children: [
                "\u672C\u5730\u8986\u76D6 ",
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "ob-count-pill", children: counts.overridden })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: overridden.length === 0 ? "\u5F53\u524D\u6CA1\u6709\u672C\u5730\u8986\u76D6\uFF0C\u6240\u6709\u89C4\u8303\u6CBF\u7528\u4ED3\u5E93\u9ED8\u8BA4\u3002" : overridden.map((standard) => standard.title).join("\u3001") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("div", { className: "ob-setrow__actions", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("button", { type: "button", className: cx("ob-btn ob-btn--sm", confirm === "overrides" ? "ob-btn--danger" : "ob-btn--outline"), onClick: () => armConfirm("overrides"), disabled: counts.overridden === 0 || dangerBusy, children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "reset", size: 14 }),
              confirm === "overrides" ? "\u518D\u6B21\u70B9\u51FB\u786E\u8BA4\u6E05\u7A7A" : "\u6E05\u7A7A\u672C\u5730\u8986\u76D6"
            ] }) })
          ] }),
          confirm === "overrides" && /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-confirm", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "alert", size: 15 }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("span", { children: [
              "\u5C06\u79FB\u9664 ",
              counts.overridden,
              " \u6761\u672C\u5730\u505C\u7528 / \u751F\u6548\u65B9\u5F0F\u8986\u76D6\uFF0C\u6062\u590D\u4ED3\u5E93\u9ED8\u8BA4\u3002\u6B64\u64CD\u4F5C\u4E0D\u53EF\u64A4\u9500\uFF0C\u4F46\u4E0D\u4F1A\u4FEE\u6539\u4ED3\u5E93\u6587\u4EF6\u3002"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("button", { type: "button", className: "ob-btn ob-btn--danger ob-btn--sm", onClick: doResetOverrides, disabled: dangerBusy, children: dangerBusy ? "\u6E05\u7A7A\u4E2D\u2026" : "\u786E\u8BA4\u6E05\u7A7A" }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("button", { type: "button", className: "ob-btn ob-btn--ghost ob-btn--sm", onClick: () => setConfirm(null), disabled: dangerBusy, children: "\u53D6\u6D88" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-setrow ob-setrow--split ob-setrow--bordered", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-setrow__label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("strong", { children: "\u6062\u590D\u9ED8\u8BA4\u8282\u594F\u4E0E\u9884\u7B97" }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: "\u5237\u65B0\u95F4\u9694 5 \u5206\u949F \xB7 \u6CE8\u5165\u5F00\u542F \xB7 \u5E38\u9A7B 1600 \u5B57 / \u573A\u666F 800 \u5B57\u3002\u4E0D\u4F1A\u4FEE\u6539\u4ED3\u5E93\u5730\u5740\u4E0E\u672C\u5730\u8986\u76D6\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("div", { className: "ob-setrow__actions", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("button", { type: "button", className: cx("ob-btn ob-btn--sm", confirm === "rhythm" ? "ob-btn--danger" : "ob-btn--outline"), onClick: () => armConfirm("rhythm"), disabled: dangerBusy, children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "reset", size: 14 }),
              confirm === "rhythm" ? "\u518D\u6B21\u70B9\u51FB\u786E\u8BA4\u6062\u590D" : "\u6062\u590D\u9ED8\u8BA4\u503C"
            ] }) })
          ] }),
          confirm === "rhythm" && /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-confirm", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "alert", size: 15 }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: "\u5C06\u628A\u5237\u65B0\u95F4\u9694\u3001\u6682\u505C\u72B6\u6001\u3001\u6CE8\u5165\u5F00\u5173\u4E0E\u4E24\u5C42\u9884\u7B97\u6062\u590D\u4E3A\u9ED8\u8BA4\uFF1B\u672C\u5730\u8986\u76D6\u4E0E\u6570\u636E\u6E90\u4FDD\u6301\u4E0D\u53D8\u3002" }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("button", { type: "button", className: "ob-btn ob-btn--danger ob-btn--sm", onClick: doResetRhythm, disabled: dangerBusy, children: dangerBusy ? "\u6062\u590D\u4E2D\u2026" : "\u786E\u8BA4\u6062\u590D" }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("button", { type: "button", className: "ob-btn ob-btn--ghost ob-btn--sm", onClick: () => setConfirm(null), disabled: dangerBusy, children: "\u53D6\u6D88" })
          ] }),
          dangerError && /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-inline-error", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "alert", size: 14 }),
            " ",
            dangerError
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("aside", { className: "ob-settings-side", children: [
        /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("section", { className: "ob-card ob-setcard ob-setcard--compact", children: [
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-setcard__head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "ob-setcard__icon is-violet", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "terminal", size: 19 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("h2", { children: "Agent \u5DE5\u5177\u5E26" }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { children: "\u56DB\u4E2A\u539F\u751F DSH \u5DE5\u5177\u968F\u63D2\u4EF6\u6CE8\u518C\uFF0C\u4E0D\u5360\u63D0\u793A\u8BCD\u9884\u7B97\u3002" })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("div", { className: "ob-tool-docs", children: TOOL_DOCS.map((tool) => /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-tool-doc", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "ob-tool-doc__icon", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: tool.icon, size: 15 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("code", { children: tool.name }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { children: tool.desc })
            ] })
          ] }, tool.name)) }),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-tool-docs__foot", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "info", size: 13 }),
            " \u5DE5\u5177\u53EA\u8BFB\u53D6\u672C\u5730\u540C\u6B65\u7F13\u5B58\uFF0C\u4E0D\u4F1A\u4FEE\u6539\u4ED3\u5E93\uFF1B\u505C\u7528\u67D0\u6761\u89C4\u8303\u540E\u4ECD\u53EF\u901A\u8FC7 onboard_get \u53D6\u56DE\u6B63\u6587\u3002"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("section", { className: "ob-card ob-setcard ob-setcard--compact", children: [
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-setcard__head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "ob-setcard__icon is-amber", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "lock", size: 19 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("h2", { children: "\u8BA4\u8BC1\u4E0E\u9690\u79C1" }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { children: "\u79C1\u6709\u4ED3\u5E93\u901A\u8FC7\u53EA\u8BFB\u4EE4\u724C\u8BBF\u95EE\uFF1B\u51ED\u8BC1\u53EA\u9A7B\u7559\u8FDB\u7A0B\u5185\u5B58\u3002" })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("ul", { className: "ob-privacy", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("li", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "check", size: 14 }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("span", { children: [
                "\u4EE4\u724C\u6765\u6E90\uFF1A\u73AF\u5883\u53D8\u91CF ",
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("code", { children: "ONBOARD_SYNC_GITHUB_TOKEN" }),
                "\u3001",
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("code", { children: "ONBOARD_SYNC_TOKEN" }),
                "\u3001",
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("code", { children: "GITHUB_TOKEN" }),
                "\u3001",
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("code", { children: "GH_TOKEN" }),
                "\uFF0C\u6216\u672C\u673A ",
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("code", { children: "gh auth token" }),
                "\u3002"
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("li", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "check", size: 14 }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: "\u6807\u51C6\u6B63\u6587\u3001\u8986\u76D6\u4E0E\u8BBE\u7F6E\u53EA\u4FDD\u5B58\u5728\u672C\u673A\u6570\u636E\u76EE\u5F55\uFF1B\u4E0D\u53D1\u9001\u5230\u7B2C\u4E09\u65B9\u670D\u52A1\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("li", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "check", size: 14 }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: "\u4EC5\u8BFB\u53D6\u914D\u7F6E\u4ED3\u5E93\u4E2D\u7684\u89C4\u8303\u6587\u4EF6\uFF1B\u63D2\u4EF6\u4E0D\u4F1A\u5411 GitHub \u5199\u5165\u5185\u5BB9\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("li", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "check", size: 14 }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: "\u53EA\u8BFB\u4EE4\u724C\u7F3A\u5931\u6216\u8FC7\u671F\u65F6\uFF0C\u65E7\u7F13\u5B58\u7EE7\u7EED\u751F\u6548\u5E76\u5728\u754C\u9762\u63D0\u793A\u539F\u56E0\u3002" })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-data-path", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: "\u6570\u636E\u76EE\u5F55" }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("code", { title: storage?.dataDir, children: storage?.dataDir || "\u2014" }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: "\u72B6\u6001\u6587\u4EF6" }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("code", { title: storage?.statePath, children: storage?.statePath || "\u2014" }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: "\u4E0A\u6B21\u540C\u6B65\u5C1D\u8BD5" }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("code", { children: status?.lastAttemptAt ? formatFullDate(status.lastAttemptAt) : "\u2014" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("section", { className: "ob-card ob-setcard ob-setcard--compact ob-aboutcard", children: [
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-aboutcard__brand", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "ob-aboutcard__mark", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "orbit", size: 22 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("strong", { children: "\u540C\u9891 Onboard Sync" }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("span", { children: [
                "v",
                pluginVersion || "2.0.0",
                " \xB7 DeepSeek Harness \u63D2\u4EF6"
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { children: "\u628A\u56E2\u961F\u5F00\u53D1\u6D41\u7A0B\u4E0E\u6CE8\u610F\u4E8B\u9879\uFF0C\u53D8\u6210\u4F1A\u81EA\u5DF1\u62B5\u8FBE\u4F1A\u8BDD\u7684\u6D3B\u89C4\u8303\u3002" }),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "ob-aboutcard__links", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("a", { href: repoUrl, target: "_blank", rel: "noreferrer noopener", children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "github", size: 14 }),
              " \u6807\u51C6\u4ED3\u5E93 ",
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "arrowUpRight", size: 12 })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("button", { type: "button", onClick: () => navigate("flow"), children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "flow", size: 14 }),
              " \u67E5\u770B\u6807\u51C6\u6D41 ",
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "arrowRight", size: 12 })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("button", { type: "button", onClick: () => navigate("injection"), children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "eye", size: 14 }),
              " \u6CE8\u5165\u5B9E\u9A8C\u5BA4 ",
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { name: "arrowRight", size: 12 })
            ] })
          ] })
        ] })
      ] })
    ] })
  ] });
}

// src/client/app.jsx
var import_jsx_runtime12 = require("react/jsx-runtime");
var VIEW_STORAGE_KEY = "onboard-sync:view";
var EMPTY_FILTER = { query: "", lane: "all", category: "all" };
var NAV_ITEMS = [
  { id: "overview", label: "\u603B\u89C8", icon: "overview", hint: "Overview \xB7 \u5171\u8BC6\u5982\u4F55\u62B5\u8FBE" },
  { id: "standards", label: "\u89C4\u8303\u5E93", icon: "library", hint: "Standards \xB7 \u6BCF\u4E00\u6761\u56E2\u961F\u5171\u8BC6" },
  { id: "authoring", label: "\u521B\u4F5C\u5DE5\u574A", icon: "pen", hint: "Authoring Studio \xB7 \u628A\u7ECF\u9A8C\u5199\u6210\u56E2\u961F\u7684\u4E0B\u4E00\u6B21\u9ED8\u8BA4" },
  { id: "review", label: "\u5BA1\u9605\u5BA4", icon: "gitPull", hint: "Review Room \xB7 \u5728\u5408\u5E76\u4E4B\u524D\u628A\u53D8\u66F4\u770B\u6E05\u695A" },
  { id: "bridge", label: "\u6D41\u7A0B\u6865", icon: "bridge", hint: "DeepSeek Flow Bridge \xB7 \u628A\u89C4\u8303\u7F16\u8BD1\u6210\u53EF\u6267\u884C\u95E8\u7981" },
  { id: "injection", label: "\u6CE8\u5165\u5B9E\u9A8C\u5BA4", icon: "injection", hint: "Injection Lab \xB7 \u9884\u89C8\u4E0A\u4E0B\u6587\u6CE8\u5165" },
  { id: "flow", label: "\u6807\u51C6\u6D41", icon: "flow", hint: "Standard Flow \xB7 \u4ECE\u4ED3\u5E93\u5230\u4E0A\u4E0B\u6587" },
  { id: "activity", label: "\u540C\u6B65\u52A8\u6001", icon: "activity", hint: "Activity \xB7 \u6BCF\u4E00\u6B21\u540C\u6B65\u4E0E\u8986\u76D6" },
  { id: "settings", label: "\u8BBE\u7F6E", icon: "settings", hint: "Settings \xB7 \u8282\u594F\u4E0E\u6570\u636E\u6E90" }
];
var NAV_MAIN = NAV_ITEMS.filter((item) => item.id !== "settings");
var NAV_SETTINGS = NAV_ITEMS.find((item) => item.id === "settings");
var TOOLBELT = [
  { name: "onboard_list", hint: "\u5217\u51FA\u5DF2\u540C\u6B65\u7684\u56E2\u961F\u89C4\u8303" },
  { name: "onboard_search", hint: "\u6309\u5173\u952E\u8BCD\u68C0\u7D22\u89C4\u8303" },
  { name: "onboard_get", hint: "\u8BFB\u53D6\u5355\u6761\u89C4\u8303\u5168\u6587" },
  { name: "onboard_sync", hint: "\u7ACB\u5373\u62C9\u53D6\u8FDC\u7AEF\u6700\u65B0\u4FEE\u8BA2" }
];
var LANE_OPTIONS = [
  { key: "always", label: "\u5E38\u9A7B" },
  { key: "matching", label: "\u573A\u666F" },
  { key: "manual", label: "\u6309\u9700" }
];
var LANE_DESC = {
  always: "\u6BCF\u6B21\u4F1A\u8BDD\u5F00\u59CB\u65F6\u81EA\u52A8\u6CE8\u5165\uFF0C\u8BA1\u5165\u5E38\u9A7B\u9884\u7B97\u3002",
  matching: "\u5DE5\u4F5C\u533A\u547D\u4E2D\u5339\u914D\u89C4\u5219\u65F6\u8FFD\u52A0\uFF0C\u8BA1\u5165\u573A\u666F\u9884\u7B97\u3002",
  manual: "\u4E0D\u81EA\u52A8\u6CE8\u5165\uFF0C\u7531 Agent \u901A\u8FC7 onboard_search / onboard_get \u6309\u9700\u5C55\u5F00\u3002"
};
var TOAST_ICON = { success: "check", error: "alert", info: "info" };
function normalizeView(value) {
  return NAV_ITEMS.some((item) => item.id === value) ? value : "overview";
}
function readStoredView() {
  try {
    return normalizeView(window.localStorage.getItem(VIEW_STORAGE_KEY));
  } catch {
    return "overview";
  }
}
function diffSummary(change) {
  if (!change) return "";
  const added = change.added?.length || 0;
  const updated = change.updated?.length || 0;
  const removed = change.removed?.length || 0;
  const parts = [];
  if (added) parts.push(`\u65B0\u589E ${added}`);
  if (updated) parts.push(`\u66F4\u65B0 ${updated}`);
  if (removed) parts.push(`\u79FB\u9664 ${removed}`);
  if (!parts.length) return "";
  return `${parts.join(" \xB7 ")} \u6761\u89C4\u8303`;
}
function detectTheme() {
  try {
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);";
    document.body.appendChild(probe);
    const raw = getComputedStyle(probe).backgroundColor || "";
    probe.remove();
    const match = raw.match(/-?\d+(\.\d+)?/g);
    if (match && match.length >= 3) {
      const [r, g, b] = match.slice(0, 3).map(Number);
      const alpha = match.length >= 4 ? Number(match[3]) : 1;
      if (alpha > 0.05) {
        const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        return luminance > 0.52 ? "light" : "dark";
      }
    }
  } catch {
  }
  return window.matchMedia?.("(prefers-color-scheme: light)")?.matches ? "light" : "dark";
}
function ToastViewport({ toasts, onDismiss, hidden = false }) {
  return /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "ob-toasts", "aria-live": "polite", "aria-atomic": "false", hidden: hidden || void 0, children: toasts.map((toast) => /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: cx("ob-toast", `ob-toast--${toast.kind}`), role: toast.kind === "error" ? "alert" : "status", children: [
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "ob-toast__icon", children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: TOAST_ICON[toast.kind] || "info", size: 16 }) }),
    /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-toast__body", children: [
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("strong", { children: toast.title }),
      toast.message && /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("p", { children: toast.message })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("button", { type: "button", className: "ob-toast__close", "aria-label": "\u5173\u95ED\u63D0\u793A", onClick: () => onDismiss(toast.id), children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "close", size: 13 }) })
  ] }, toast.id)) });
}
function DetailDrawer({ standard, now, onClose, setStandard, pushToast, hidden = false }) {
  const [busy, setBusy] = (0, import_react13.useState)(false);
  const closeRef = (0, import_react13.useRef)(null);
  const drawerRef = (0, import_react13.useRef)(null);
  const lane = laneOf(standard);
  const workspaces = standard.match?.workspaces || [];
  const titleId = `ob-drawer-title-${standard.id}`;
  useModalFocus({ containerRef: drawerRef, initialFocusRef: closeRef, onClose, active: true, id: "detail" });
  async function update(patch) {
    if (busy) return;
    setBusy(true);
    try {
      await setStandard(standard.id, patch);
    } finally {
      setBusy(false);
    }
  }
  return /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "ob-drawer-layer", onMouseDown: (event) => {
    if (event.target === event.currentTarget) onClose();
  }, inert: hidden || void 0, "aria-hidden": hidden ? "true" : void 0, children: /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("aside", { ref: drawerRef, className: "ob-drawer", role: "dialog", "aria-modal": "true", "aria-labelledby": titleId, tabIndex: -1, children: [
    /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("header", { className: "ob-drawer__hero", children: [
      /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-drawer__topline", children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-drawer__badges", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(ActivationBadge, { activation: standard.activation, effective: standard.effectiveActivation }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(PriorityBadge, { priority: standard.priority }),
          standard.overridden && /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "ob-badge ob-badge--violet", children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "reset", size: 12 }),
            "\u672C\u5730\u8986\u76D6"
          ] }),
          !standard.enabled && /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "ob-badge ob-badge--neutral", children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "pause", size: 12 }),
            "\u5DF2\u505C\u7528"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("button", { ref: closeRef, type: "button", className: "ob-iconbtn ob-drawer__close", onClick: onClose, "aria-label": "\u5173\u95ED\u89C4\u8303\u8BE6\u60C5", children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "close", size: 18 }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("h2", { className: "ob-drawer__title", id: titleId, children: standard.title }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("p", { className: "ob-drawer__summary", children: standard.summary }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-drawer__rule", children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "ob-drawer__rulelabel", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "shield", size: 13 }),
          "\u6838\u5FC3\u89C4\u5219"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("p", { children: standard.rule })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("dl", { className: "ob-drawer__meta", children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("dt", { children: "\u5206\u7C7B" }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("dd", { children: standard.category })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("dt", { children: "\u7EF4\u62A4\u8005" }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("dd", { children: standard.owner })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("dt", { children: "\u7248\u672C" }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("dd", { children: [
            "v",
            standard.version
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("dt", { children: "\u4ED3\u5E93\u66F4\u65B0" }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("dd", { children: standard.updated || "\u2014" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("dt", { children: "\u751F\u6548\u65B9\u5F0F" }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("dd", { children: [
            standard.effectiveActivationLabel,
            standard.overridden ? "\uFF08\u672C\u5730\u8986\u76D6\uFF09" : ""
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("dt", { children: "\u6700\u8FD1\u540C\u6B65" }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("dd", { children: formatRelative(standard.updatedAt || now, now) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-drawer__body", children: [
      /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("section", { className: "ob-drawer__controls", "aria-label": "\u672C\u5730\u751F\u6548\u8BBE\u7F6E", children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-drawer__ctrlrow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-drawer__ctrlcopy", children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("strong", { children: "\u5728\u672C\u673A\u542F\u7528\u8FD9\u6761\u89C4\u8303" }),
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: "\u505C\u7528\u540E\u4E0D\u4F1A\u6CE8\u5165\u4E0A\u4E0B\u6587\uFF0C\u4E5F\u4E0D\u4F1A\u51FA\u73B0\u5728 Agent \u7684\u9ED8\u8BA4\u5DE5\u5177\u5217\u8868\u4E2D\uFF1B\u4ED3\u5E93\u539F\u6587\u4E0D\u53D7\u5F71\u54CD\u3002" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Toggle, { checked: standard.enabled, disabled: busy, label: "\u542F\u7528\u6216\u505C\u7528\u8BE5\u89C4\u8303", onChange: (next) => update({ enabled: next ? null : false }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-drawer__ctrlrow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-drawer__ctrlcopy", children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("strong", { children: "\u751F\u6548\u65B9\u5F0F" }),
            /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { children: [
              LANE_DESC[standard.effectiveActivation] || LANE_DESC.always,
              " \u4ED3\u5E93\u9ED8\u8BA4\uFF1A",
              lane.hint,
              "\u3002"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "ob-seg ob-seg--sm", role: "group", "aria-label": "\u751F\u6548\u65B9\u5F0F", children: LANE_OPTIONS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
            "button",
            {
              type: "button",
              className: cx("ob-seg__btn", standard.effectiveActivation === option.key && "is-active"),
              "aria-pressed": standard.effectiveActivation === option.key,
              disabled: busy,
              onClick: () => update({ activation: option.key === standard.activation ? null : option.key }),
              children: option.label
            },
            option.key
          )) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-drawer__ctrlfoot", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "ob-drawer__ctrlnote", children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "info", size: 13 }),
            standard.overridden ? "\u5F53\u524D\u5305\u542B\u672C\u5730\u8986\u76D6\uFF0C\u4EC5\u672C\u673A\u751F\u6548\uFF0C\u4E0D\u4F1A\u5199\u56DE\u4ED3\u5E93\u3002" : "\u5F53\u524D\u5B8C\u5168\u9075\u5FAA\u4ED3\u5E93\u9ED8\u8BA4\u8BBE\u7F6E\u3002"
          ] }),
          standard.overridden && /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("button", { type: "button", className: "ob-btn ob-btn--sm ob-btn--ghost", disabled: busy, onClick: () => update({ enabled: null, activation: null }), children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "reset", size: 13 }),
            "\u91CD\u7F6E\u672C\u6761\u8986\u76D6"
          ] })
        ] })
      ] }),
      workspaces.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("section", { className: "ob-drawer__section", children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("h4", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "target", size: 14 }),
          "\u5339\u914D\u5DE5\u4F5C\u533A"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "ob-drawer__tags", children: workspaces.map((pattern) => /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("code", { className: "ob-wscode", children: pattern }, pattern)) })
      ] }),
      standard.checks?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("section", { className: "ob-drawer__section", children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("h4", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "check", size: 14 }),
          "\u9A8C\u6536\u6E05\u5355"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("ul", { className: "ob-drawer__checks", children: standard.checks.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: index + 1 }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("p", { children: item })
        ] }, index)) })
      ] }),
      standard.tags?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "ob-drawer__tags ob-drawer__tags--row", children: standard.tags.map((tag) => /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "ob-tag", children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "tag", size: 11 }),
        tag
      ] }, tag)) }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("section", { className: "ob-drawer__section", children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("h4", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "file", size: 14 }),
          "\u5B8C\u6574\u89C4\u8303"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "ob-drawer__md", children: standard.body ? /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Markdown, { source: standard.body }) : /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("p", { className: "ob-drawer__empty", children: "\u8FD9\u6761\u89C4\u8303\u6682\u65F6\u6CA1\u6709\u6B63\u6587\uFF0C\u4EC5\u5305\u542B\u4E0A\u65B9\u6838\u5FC3\u89C4\u5219\u3002" }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-drawer__source", children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-drawer__sourceinfo", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "ob-drawer__sourcelabel", children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "file", size: 13 }),
            "\u6765\u6E90\u6587\u4EF6"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("code", { children: standard.sourcePath }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "ob-drawer__fingerprint", title: standard.fingerprint || standard.contentHash || "", children: [
            "fp ",
            shortSha(standard.fingerprint || standard.contentHash, 10)
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-drawer__sourceactions", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(CopyButton, { text: `# ${standard.title}

${standard.rule}

${standard.body || ""}`, label: "\u590D\u5236\u89C4\u8303", onToast: pushToast }),
          standard.url && /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("a", { className: "ob-btn ob-btn--sm ob-btn--outline", href: standard.url, target: "_blank", rel: "noreferrer noopener", children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "github", size: 14 }),
            "\u5728 GitHub \u67E5\u770B",
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "external", size: 12 })
          ] })
        ] })
      ] })
    ] })
  ] }) });
}
function CommandPalette({ data, onClose, onNavigate, onOpenStandard, onRefresh, onTogglePaused }) {
  const [query, setQuery] = (0, import_react13.useState)("");
  const [active, setActive] = (0, import_react13.useState)(0);
  const inputRef = (0, import_react13.useRef)(null);
  const listRef = (0, import_react13.useRef)(null);
  const containerRef = (0, import_react13.useRef)(null);
  const standards2 = data.standards || [];
  const settings2 = data.settings || {};
  const flat = (0, import_react13.useMemo)(() => {
    const raw = query.trim().toLowerCase();
    const tokens = raw.split(/\s+/).filter(Boolean);
    const has = (haystack) => tokens.every((token) => String(haystack || "").toLowerCase().includes(token));
    const result = [];
    const pageMatches = NAV_ITEMS.filter((item) => has(`${item.label} ${item.hint} ${item.id}`));
    pageMatches.forEach((item) => result.push({
      key: `page:${item.id}`,
      group: "\u9875\u9762",
      icon: item.icon,
      title: item.label,
      desc: item.hint,
      run: () => {
        onNavigate(item.id);
        onClose();
      }
    }));
    const actions = [
      { key: "act:refresh", group: "\u64CD\u4F5C", icon: "refresh", title: "\u7ACB\u5373\u540C\u6B65", desc: "\u4ECE GitHub \u62C9\u53D6\u6700\u65B0\u56E2\u961F\u89C4\u8303\u5E76\u5237\u65B0\u4E0A\u4E0B\u6587", keywords: "sync refresh github \u62C9\u53D6 \u5237\u65B0 \u540C\u6B65", run: () => {
        onRefresh();
        onClose();
      } },
      {
        key: "act:pause",
        group: "\u64CD\u4F5C",
        icon: settings2.paused ? "play" : "pause",
        title: settings2.paused ? "\u6062\u590D\u81EA\u52A8\u5237\u65B0" : "\u6682\u505C\u81EA\u52A8\u5237\u65B0",
        desc: settings2.paused ? "\u6309\u5F53\u524D\u8BBE\u7F6E\u7684\u95F4\u9694\u7EE7\u7EED\u81EA\u52A8\u6821\u9A8C" : "\u5DF2\u6709\u89C4\u8303\u7EE7\u7EED\u751F\u6548\uFF0C\u53EF\u968F\u65F6\u624B\u52A8\u540C\u6B65\u6216\u6062\u590D",
        keywords: "pause resume \u6682\u505C \u6062\u590D \u81EA\u52A8 \u5237\u65B0 \u8F6E\u8BE2",
        run: () => {
          onTogglePaused();
          onClose();
        }
      },
      { key: "act:inject", group: "\u64CD\u4F5C", icon: "injection", title: "\u6253\u5F00\u6CE8\u5165\u5B9E\u9A8C\u5BA4", desc: "\u9884\u89C8\u5E38\u9A7B\u4E0E\u573A\u666F\u63D0\u793A\u8BCD\uFF0C\u8C03\u6574\u4E0A\u4E0B\u6587\u9884\u7B97", keywords: "injection prompt \u6CE8\u5165 \u9884\u89C8 \u4E0A\u4E0B\u6587 \u9884\u7B97", run: () => {
        onNavigate("injection");
        onClose();
      } },
      { key: "act:flow", group: "\u64CD\u4F5C", icon: "flow", title: "\u67E5\u770B\u6807\u51C6\u6D41", desc: "\u4ECE GitHub \u5230\u4E0A\u4E0B\u6587\u7684\u5B8C\u6574\u94FE\u8DEF", keywords: "flow \u6D41\u7A0B \u94FE\u8DEF \u6807\u51C6\u6D41", run: () => {
        onNavigate("flow");
        onClose();
      } },
      { key: "act:authoring", group: "\u64CD\u4F5C", icon: "pen", title: "\u6253\u5F00\u521B\u4F5C\u5DE5\u574A", desc: "\u8D77\u8349\u4E0E\u4FEE\u8BA2\u56E2\u961F\u89C4\u8303\uFF0C\u63D0\u4EA4\u53EF\u8BC4\u5BA1\u7684 Pull Request", keywords: "authoring studio draft pr \u521B\u4F5C \u5DE5\u574A \u8349\u7A3F \u63D0\u4EA4 \u4FEE\u8BA2 \u89C4\u8303", run: () => {
        onNavigate("authoring");
        onClose();
      } },
      { key: "act:review", group: "\u64CD\u4F5C", icon: "gitPull", title: "\u6253\u5F00\u5BA1\u9605\u5BA4", desc: "\u9010\u5B57\u6BB5\u3001\u9010\u884C\u5BA1\u9605\u89C4\u8303 PR\uFF0C\u6838\u9A8C\u95E8\u7981\u540E\u5408\u5E76\u6216\u5173\u95ED", keywords: "review room pr \u5BA1\u9605 \u8BC4\u5BA1 \u5408\u5E76 merge close \u5173\u95ED \u95E8\u7981 diff", run: () => {
        onNavigate("review");
        onClose();
      } },
      { key: "act:bridge", group: "\u64CD\u4F5C", icon: "bridge", title: "\u6253\u5F00\u6D41\u7A0B\u6865", desc: "\u628A\u9009\u4E2D\u7684\u56E2\u961F\u89C4\u8303\u7F16\u8BD1\u6210 DeepSeek Flow \u5DE5\u4F5C\u6D41\u5E76\u5BFC\u5165\u5F53\u524D\u4F1A\u8BDD", keywords: "bridge flow deepseek flow \u6D41\u7A0B \u6865 \u95E8\u7981 \u5DE5\u4F5C\u6D41 \u7F16\u8BD1 \u5BFC\u5165 \u6FC0\u6D3B", run: () => {
        onNavigate("bridge");
        onClose();
      } },
      { key: "act:settings", group: "\u64CD\u4F5C", icon: "settings", title: "\u8C03\u6574\u540C\u6B65\u8282\u594F\u4E0E\u6570\u636E\u6E90", desc: "\u5237\u65B0\u95F4\u9694\u3001\u6682\u505C\u3001\u4ED3\u5E93\u4E0E\u672C\u5730\u8986\u76D6", keywords: "settings \u8BBE\u7F6E \u95F4\u9694 \u4ED3\u5E93 \u8986\u76D6", run: () => {
        onNavigate("settings");
        onClose();
      } }
    ].filter((item) => has(`${item.title} ${item.desc} ${item.keywords}`));
    actions.forEach((item) => result.push(item));
    if (tokens.length > 0) {
      const scored = [];
      for (const standard of standards2) {
        const haystack = [standard.id, standard.title, standard.summary, standard.rule, standard.category, standard.owner, ...standard.tags || []].join(" ");
        if (!has(haystack)) continue;
        let score = 0;
        if (standard.title.toLowerCase().startsWith(raw)) score += 20;
        if (standard.id.toLowerCase().includes(raw)) score += 8;
        if (standard.enabled) score += 2;
        scored.push({ standard, score });
      }
      scored.sort((a, b) => b.score - a.score || (a.standard.order ?? 0) - (b.standard.order ?? 0));
      scored.slice(0, 8).forEach(({ standard }) => {
        const lane = laneOf(standard);
        result.push({
          key: `std:${standard.id}`,
          group: "\u56E2\u961F\u89C4\u8303",
          icon: lane.icon,
          tone: lane.tone,
          title: standard.title,
          desc: standard.rule,
          meta: `${lane.label} \xB7 ${standard.category}${standard.enabled ? "" : " \xB7 \u5DF2\u505C\u7528"}`,
          run: () => {
            onOpenStandard(standard.id);
            onClose();
          }
        });
      });
    }
    return result;
  }, [query, standards2, settings2.paused, onClose, onNavigate, onOpenStandard, onRefresh, onTogglePaused]);
  const safeActive = flat.length ? Math.min(active, flat.length - 1) : -1;
  useModalFocus({ containerRef, initialFocusRef: inputRef, onClose, active: true, id: "palette" });
  (0, import_react13.useEffect)(() => {
    setActive(0);
  }, [query]);
  (0, import_react13.useEffect)(() => {
    const node = listRef.current?.querySelector('[data-active="true"]');
    node?.scrollIntoView?.({ block: "nearest" });
  }, [safeActive]);
  function handleKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (flat.length) setActive((value) => (Math.min(value, flat.length - 1) + 1) % flat.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (flat.length) setActive((value) => (Math.min(value, flat.length - 1) - 1 + flat.length) % flat.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      flat[safeActive]?.run?.();
    }
  }
  return /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "ob-cmd-layer", onMouseDown: (event) => {
    if (event.target === event.currentTarget) onClose();
  }, children: /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { ref: containerRef, className: "ob-cmd", role: "dialog", "aria-modal": "true", "aria-label": "\u547D\u4EE4\u9762\u677F", tabIndex: -1, children: [
    /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-cmd__search", children: [
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "ob-cmd__searchicon", children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "search", size: 18 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
        "input",
        {
          ref: inputRef,
          className: "ob-cmd__input",
          value: query,
          onChange: (event) => setQuery(event.target.value),
          onKeyDown: handleKeyDown,
          placeholder: "\u641C\u7D22\u89C4\u8303\u3001\u9875\u9762\u6216\u64CD\u4F5C\u2026 \u4F8B\u5982\u300C\u4EA4\u4ED8\u300D\u300C\u6CE8\u5165\u300D\u300C\u95F4\u9694\u300D",
          "aria-label": "\u641C\u7D22\u89C4\u8303\u3001\u9875\u9762\u6216\u64CD\u4F5C",
          role: "combobox",
          "aria-expanded": "true",
          "aria-haspopup": "listbox",
          "aria-autocomplete": "list",
          "aria-controls": "ob-cmd-listbox",
          "aria-activedescendant": safeActive >= 0 ? `ob-cmd-option-${safeActive}` : void 0,
          autoComplete: "off",
          spellCheck: false
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Kbd, { children: "ESC" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "ob-cmd__list", id: "ob-cmd-listbox", role: "listbox", "aria-label": "\u547D\u4EE4\u4E0E\u89C4\u8303", ref: listRef, tabIndex: -1, children: flat.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-cmd__empty", children: [
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "search", size: 22 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("strong", { children: "\u6CA1\u6709\u627E\u5230\u5339\u914D\u9879" }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("p", { children: "\u6362\u4E2A\u5173\u952E\u8BCD\u8BD5\u8BD5\uFF0C\u4F8B\u5982\u300C\u9A8C\u8BC1\u300D\u300CGitHub\u300D\u300C\u53D1\u5E03\u300D\uFF1B\u6216\u76F4\u63A5\u6D4F\u89C8\u89C4\u8303\u5E93\u3002" })
    ] }) : flat.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)(import_react13.default.Fragment, { children: [
      (index === 0 || flat[index - 1].group !== item.group) && /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-cmd__group", role: "presentation", children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: item.group }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("i", {})
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)(
        "button",
        {
          id: `ob-cmd-option-${index}`,
          type: "button",
          role: "option",
          tabIndex: -1,
          "aria-selected": index === safeActive,
          "data-active": index === safeActive ? "true" : "false",
          className: cx("ob-cmd__item", index === safeActive && "is-active", item.tone && `is-${item.tone}`),
          onMouseEnter: () => setActive(index),
          onClick: () => item.run?.(),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: cx("ob-cmd__itemicon", item.tone && `ob-cmd__itemicon--${item.tone}`), children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: item.icon, size: 16 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "ob-cmd__itemcopy", children: [
              /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("strong", { children: item.title }),
              item.desc && /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: item.desc })
            ] }),
            item.meta && /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "ob-cmd__itemmeta", children: item.meta }),
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "ob-cmd__enter", children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "chevronRight", size: 14 }) })
          ]
        }
      )
    ] }, item.key)) }),
    /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("footer", { className: "ob-cmd__foot", children: [
      /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Kbd, { children: "\u2191" }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Kbd, { children: "\u2193" }),
        " \u9009\u62E9"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Kbd, { children: "\u21B5" }),
        " \u6253\u5F00"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Kbd, { children: "Esc" }),
        " \u5173\u95ED"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "ob-cmd__footbrand", children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "orbit", size: 13 }),
        "\u540C\u9891 \xB7 ",
        standards2.length,
        " \u6761\u89C4\u8303\u5DF2\u7D22\u5F15"
      ] })
    ] })
  ] }) });
}
function App({ connection, sessionId }) {
  const [theme, setTheme] = (0, import_react13.useState)(detectTheme);
  const [now, setNow] = (0, import_react13.useState)(() => Date.now());
  const [view, setView] = (0, import_react13.useState)(readStoredView);
  const [sidebarOpen, setSidebarOpen] = (0, import_react13.useState)(false);
  const [filter, setFilter] = (0, import_react13.useState)(EMPTY_FILTER);
  const [selectedId, setSelectedId] = (0, import_react13.useState)(null);
  const [paletteOpen, setPaletteOpen] = (0, import_react13.useState)(false);
  const [toasts, setToasts] = (0, import_react13.useState)([]);
  const [compactNav, setCompactNav] = (0, import_react13.useState)(false);
  const anyModalOpen = useModalStackActive();
  const [data, setData] = (0, import_react13.useState)(null);
  const [loading, setLoading] = (0, import_react13.useState)(true);
  const [loadError, setLoadError] = (0, import_react13.useState)("");
  const [staleError, setStaleError] = (0, import_react13.useState)("");
  const [refreshing, setRefreshing] = (0, import_react13.useState)(false);
  const mountedRef = (0, import_react13.useRef)(true);
  const epochRef = (0, import_react13.useRef)(0);
  const refreshingRef = (0, import_react13.useRef)(false);
  const toastTimers = (0, import_react13.useRef)(/* @__PURE__ */ new Map());
  const callRef = (0, import_react13.useRef)(null);
  const rootRef = (0, import_react13.useRef)(null);
  const menuButtonRef = (0, import_react13.useRef)(null);
  const sidebarRef = (0, import_react13.useRef)(null);
  const sidebarCloseRef = (0, import_react13.useRef)(null);
  const mainScrollRef = (0, import_react13.useRef)(null);
  const authoringLeaveGuardRef = (0, import_react13.useRef)(null);
  const hasData = Boolean(data);
  (0, import_react13.useEffect)(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      for (const timer of toastTimers.current.values()) clearTimeout(timer);
      toastTimers.current.clear();
    };
  }, []);
  (0, import_react13.useEffect)(() => {
    const node = rootRef.current;
    if (!node) return void 0;
    function measure() {
      if (!node.isConnected) return;
      const compact = node.getBoundingClientRect().width <= 900;
      setCompactNav(compact);
      if (!compact) setSidebarOpen(false);
    }
    measure();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(measure);
      observer.observe(node);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [hasData]);
  (0, import_react13.useEffect)(() => {
    const timer = setInterval(() => setNow(Date.now()), 1e3);
    return () => clearInterval(timer);
  }, []);
  (0, import_react13.useEffect)(() => {
    function check() {
      const next = detectTheme();
      setTheme((previous) => previous === next ? previous : next);
    }
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    if (document.body) observer.observe(document.body, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    media?.addEventListener?.("change", check);
    const timer = setInterval(check, 1800);
    return () => {
      observer.disconnect();
      media?.removeEventListener?.("change", check);
      clearInterval(timer);
    };
  }, []);
  (0, import_react13.useEffect)(() => {
    function onKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && String(event.key).toLowerCase() === "k") {
        event.preventDefault();
        setSidebarOpen(false);
        setPaletteOpen((value) => !value);
      } else if (event.key === "Escape") {
        setSidebarOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  const pushToast = (0, import_react13.useCallback)((toast) => {
    if (!toast) return;
    const kind = toast.kind === "success" || toast.kind === "error" ? toast.kind : "info";
    const id = `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    const item = {
      id,
      kind,
      title: toast.title || "",
      message: toast.message || "",
      duration: toast.duration ?? (kind === "error" ? 5200 : 3200)
    };
    setToasts((previous) => [...previous.slice(-2), item]);
    const timer = setTimeout(() => {
      toastTimers.current.delete(id);
      setToasts((previous) => previous.filter((entry) => entry.id !== id));
    }, item.duration);
    toastTimers.current.set(id, timer);
  }, []);
  const dismissToast = (0, import_react13.useCallback)((id) => {
    const timer = toastTimers.current.get(id);
    if (timer) clearTimeout(timer);
    toastTimers.current.delete(id);
    setToasts((previous) => previous.filter((entry) => entry.id !== id));
  }, []);
  const call = (0, import_react13.useCallback)(async (method, args = {}) => {
    if (!connection?.rpc?.call) throw new Error("DSH \u8FDE\u63A5\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
    const result = await connection.rpc.call("/api", `onsync/${method}`, { args });
    if (!result?.ok) {
      const remote = result?.error;
      const rawMessage = typeof remote === "string" ? remote : remote?.message || "\u5BBF\u4E3B\u8C03\u7528\u5931\u8D25";
      const error = new Error(rawMessage);
      error.code = clientErrorCodeFor(remote?.code);
      throw error;
    }
    return result.value;
  }, [connection]);
  callRef.current = call;
  const applySnapshot = (0, import_react13.useCallback)((snapshot) => {
    if (mountedRef.current && snapshot && typeof snapshot === "object") setData(snapshot);
  }, []);
  const loadStatus = (0, import_react13.useCallback)(async (mode = "poll") => {
    const epoch = epochRef.current;
    try {
      const snapshot = await call("status");
      if (!mountedRef.current || epoch !== epochRef.current) return;
      applySnapshot(snapshot);
      setLoadError("");
      setStaleError("");
    } catch (error) {
      if (!mountedRef.current) return;
      if (mode === "initial") setLoadError(error?.message || "\u65E0\u6CD5\u52A0\u8F7D\u56E2\u961F\u6807\u51C6");
      else setStaleError(error?.message || "\u4E0E\u5BBF\u4E3B\u7684\u8FDE\u63A5\u4E2D\u65AD");
    } finally {
      if (mode === "initial" && mountedRef.current) setLoading(false);
    }
  }, [call, applySnapshot]);
  (0, import_react13.useEffect)(() => {
    loadStatus("initial");
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") loadStatus("poll");
    }, 3e3);
    function onFocus() {
      if (document.visibilityState === "visible") loadStatus("poll");
    }
    function onVisibility() {
      if (document.visibilityState === "visible") loadStatus("poll");
    }
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [loadStatus]);
  const mutate = (0, import_react13.useCallback)(async (operation) => {
    epochRef.current += 1;
    try {
      const snapshot = await operation();
      epochRef.current += 1;
      if (mountedRef.current && snapshot && typeof snapshot === "object") {
        setData(snapshot);
        setLoadError("");
        setStaleError("");
      }
      return snapshot;
    } catch (error) {
      epochRef.current += 1;
      throw error;
    }
  }, []);
  const refresh = (0, import_react13.useCallback)(async () => {
    if (refreshingRef.current) return null;
    refreshingRef.current = true;
    setRefreshing(true);
    try {
      const snapshot = await mutate(() => callRef.current("refresh", {}));
      if (snapshot && mountedRef.current) {
        const status2 = snapshot.status || {};
        if (status2.state === "error" && status2.error) {
          pushToast({
            kind: "error",
            title: "\u540C\u6B65\u672A\u5B8C\u6210",
            message: `${status2.error.message || "\u65E0\u6CD5\u8FDE\u63A5\u8FDC\u7AEF"}${status2.error.hint ? ` \xB7 ${status2.error.hint}` : ""}`
          });
        } else if (status2.changed) {
          const summary = diffSummary(status2.lastChange);
          pushToast({
            kind: "success",
            title: "\u89C4\u8303\u5DF2\u66F4\u65B0",
            message: summary ? `${summary} \xB7 \u5DF2\u751F\u6548\u5230\u4E0B\u4E00\u6B21\u4F1A\u8BDD` : `\u5DF2\u540C\u6B65\u5230 rev ${shortSha(status2.revision, 9)}`
          });
        } else {
          pushToast({
            kind: "info",
            title: "\u5DF2\u662F\u6700\u65B0",
            message: `rev ${shortSha(status2.revision, 9)} \xB7 ${formatRelative(status2.lastSuccessAt, Date.now())}\u6821\u9A8C`
          });
        }
      }
      return snapshot;
    } catch (error) {
      if (mountedRef.current) pushToast({ kind: "error", title: "\u540C\u6B65\u8BF7\u6C42\u5931\u8D25", message: error?.message || "\u8BF7\u7A0D\u540E\u91CD\u8BD5" });
      return null;
    } finally {
      refreshingRef.current = false;
      if (mountedRef.current) setRefreshing(false);
    }
  }, [mutate, pushToast]);
  const saveSettings = (0, import_react13.useCallback)(async (patch, options = {}) => {
    void options;
    return mutate(() => callRef.current("saveSettings", { request: patch }));
  }, [mutate]);
  const setStandard = (0, import_react13.useCallback)(async (id, patch) => {
    try {
      return await mutate(() => callRef.current("setStandard", { request: { id, ...patch } }));
    } catch (error) {
      if (mountedRef.current) pushToast({ kind: "error", title: "\u89C4\u8303\u8BBE\u7F6E\u672A\u4FDD\u5B58", message: error?.message || "\u8BF7\u7A0D\u540E\u91CD\u8BD5" });
      return null;
    }
  }, [mutate, pushToast]);
  const resetOverrides = (0, import_react13.useCallback)(async () => mutate(() => callRef.current("resetOverrides", {})), [mutate]);
  const preview = (0, import_react13.useCallback)(async (cwd = "") => callRef.current("preview", { request: { cwd: cwd || "" } }), []);
  const togglePaused = (0, import_react13.useCallback)(async () => {
    if (!data) return;
    const paused2 = Boolean(data.settings?.paused);
    const next = !paused2;
    try {
      await saveSettings({ paused: next });
      pushToast({
        kind: next ? "info" : "success",
        title: next ? "\u5DF2\u6682\u505C\u81EA\u52A8\u5237\u65B0" : "\u5DF2\u6062\u590D\u81EA\u52A8\u5237\u65B0",
        message: next ? "\u5DF2\u6709\u89C4\u8303\u7EE7\u7EED\u751F\u6548\uFF1B\u53EF\u968F\u65F6\u624B\u52A8\u540C\u6B65\u6216\u6062\u590D\u3002" : `\u5C06\u6BCF ${formatSeconds(data.settings?.refreshIntervalSeconds)} \u81EA\u52A8\u6821\u9A8C\u4E00\u6B21\u3002`
      });
    } catch (error) {
      pushToast({ kind: "error", title: "\u64CD\u4F5C\u5931\u8D25", message: error?.message || "\u8BF7\u7A0D\u540E\u91CD\u8BD5" });
    }
  }, [data, saveSettings, pushToast]);
  const registerAuthoringLeaveGuard = (0, import_react13.useCallback)((guard) => {
    authoringLeaveGuardRef.current = guard;
  }, []);
  const navigate = (0, import_react13.useCallback)((next) => {
    const target = normalizeView(next);
    if (target !== view && typeof authoringLeaveGuardRef.current === "function" && authoringLeaveGuardRef.current(target) === false) {
      pushToast({ kind: "info", title: "\u521B\u4F5C\u53F0\u6709\u672A\u4FDD\u5B58\u7684\u4FEE\u6539", message: "\u5148\u4FDD\u5B58\u6216\u64A4\u9500\u4FEE\u6539\uFF0C\u518D\u79BB\u5F00\u521B\u4F5C\u5DE5\u574A\uFF1B\u5F53\u524D\u8349\u7A3F\u4ECD\u5728\u521B\u4F5C\u53F0\u7B49\u4F60\u3002" });
      return;
    }
    setView(target);
    setSidebarOpen(false);
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, target);
    } catch {
    }
  }, [view, pushToast]);
  const openStandard = (0, import_react13.useCallback)((id) => {
    setSelectedId(id);
    setSidebarOpen(false);
  }, []);
  const closeDrawer = (0, import_react13.useCallback)(() => setSelectedId(null), []);
  const closePalette = (0, import_react13.useCallback)(() => setPaletteOpen(false), []);
  const standards2 = Array.isArray(data?.standards) ? data.standards : [];
  const selectedStandard = selectedId ? standards2.find((standard) => standard.id === selectedId) : null;
  (0, import_react13.useEffect)(() => {
    if (selectedId && data && !standards2.some((standard) => standard.id === selectedId)) setSelectedId(null);
  }, [data, selectedId, standards2]);
  const dialogOpen = Boolean(selectedStandard || paletteOpen);
  const mobileNavOpen = compactNav && sidebarOpen && !dialogOpen;
  const backgroundInert = dialogOpen || mobileNavOpen || anyModalOpen;
  useModalFocus({
    containerRef: sidebarRef,
    initialFocusRef: sidebarCloseRef,
    returnFocusRef: menuButtonRef,
    onClose: () => setSidebarOpen(false),
    active: mobileNavOpen,
    id: "mobile-nav"
  });
  (0, import_react13.useEffect)(() => {
    const node = mainScrollRef.current;
    if (!node) return;
    if (typeof node.scrollTo === "function") node.scrollTo({ top: 0, left: 0, behavior: "auto" });
    else node.scrollTop = 0;
  }, [view]);
  const retryInitial = (0, import_react13.useCallback)(() => {
    setLoading(true);
    setLoadError("");
    loadStatus("initial");
  }, [loadStatus]);
  if (!data) {
    if (loading) {
      return /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: `ob-root ob-boot ob-theme-${theme}`, "data-theme": theme, children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "ob-boot__grid", "aria-hidden": "true" }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-boot__card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "ob-boot__mark", children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(BrandMark, { size: 54 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-boot__title", children: [
            "\u540C\u9891 ",
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: "Onboard Sync" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "ob-boot__sub", children: "\u6B63\u5728\u8FDE\u63A5\u56E2\u961F\u6807\u51C6\u4E2D\u67A2\u2026" }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "ob-boot__bar", children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", {}) }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-boot__ticks", children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("i", {}),
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("i", {}),
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("i", {}),
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("i", {}),
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("i", {})
          ] })
        ] })
      ] });
    }
    return /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: `ob-root ob-boot ob-theme-${theme}`, "data-theme": theme, children: [
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "ob-boot__grid", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-fatal", role: "alert", children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "ob-fatal__icon", children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "alert", size: 24 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-eyebrow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "ob-eyebrow__dot" }),
          "CONNECTION LOST"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("h1", { children: "\u8FD8\u6CA1\u8FDE\u4E0A\u56E2\u961F\u6807\u51C6\u4E2D\u67A2" }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("p", { children: [
          "\u540C\u9891\u7684\u53EF\u89C6\u5316\u754C\u9762\u4F9D\u8D56 DSH \u5BBF\u4E3B\u63D2\u4EF6\u3002\u8BF7\u786E\u8BA4 ",
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("code", { children: "dsh-onboard-sync" }),
          " \u5DF2\u5728\u5F53\u524D Profile \u542F\u7528\uFF0C\u7136\u540E\u91CD\u8BD5\u3002"
        ] }),
        loadError && /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-fatal__detail", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "terminal", size: 14 }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: loadError })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-fatal__actions", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("button", { type: "button", className: "ob-btn ob-btn--mint ob-btn--lg", onClick: retryInitial, children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "refresh", size: 16 }),
            "\u91CD\u65B0\u8FDE\u63A5"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: "\u82E5\u6301\u7EED\u5931\u8D25\uFF0C\u8BF7\u5728\u300C\u8BBE\u7F6E \u2192 \u63D2\u4EF6\u300D\u4E2D\u68C0\u67E5\u63D2\u4EF6\u72B6\u6001\u4E0E\u5BBF\u4E3B\u65E5\u5FD7\u3002" })
        ] })
      ] })
    ] });
  }
  const settings2 = data.settings || {};
  const status = data.status || {};
  const repository = data.repository || {};
  const injection = data.injection || {};
  const counts = data.counts || {};
  const info = syncInfo(data);
  const paused = Boolean(settings2.paused);
  const intervalMs = (Number(settings2.refreshIntervalSeconds) || 300) * 1e3;
  const nextAt = status.nextSyncAt ? new Date(status.nextSyncAt).getTime() : null;
  const remaining = nextAt != null ? Math.max(0, nextAt - now) : null;
  const hasSchedule = nextAt != null && !paused && !status.syncing;
  const syncing = Boolean(status.syncing) || refreshing;
  const ringProps = { remainingMs: remaining ?? 0, totalMs: intervalMs, paused, syncing, hasSchedule };
  const initial = (repository.owner || "?").slice(0, 1).toUpperCase();
  const currentNav = NAV_ITEMS.find((item) => item.id === view) || NAV_ITEMS[0];
  let viewNode = null;
  if (view === "standards") {
    viewNode = /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(StandardsView, { data, now, filter, setFilter, openStandard, setStandard, pushToast });
  } else if (view === "injection") {
    viewNode = /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(InjectionView, { data, now, saveSettings, preview, pushToast });
  } else if (view === "authoring") {
    viewNode = /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(AuthoringView, { data, now, call, mutate, pushToast, openStandard, registerLeaveGuard: registerAuthoringLeaveGuard, portalRootRef: rootRef });
  } else if (view === "bridge") {
    viewNode = /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(BridgeView, { data, now, connection, sessionId, navigate, pushToast });
  } else if (view === "review") {
    viewNode = /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(ReviewView, { data, now, call, mutate, pushToast, navigate, portalRootRef: rootRef });
  } else if (view === "flow") {
    viewNode = /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(FlowView, { data, now, navigate, openStandard, setFilter, refresh, refreshing });
  } else if (view === "activity") {
    viewNode = /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(ActivityView, { data, now, refresh, refreshing, pushToast });
  } else if (view === "settings") {
    viewNode = /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(SettingsView, { data, now, saveSettings, resetOverrides, pushToast, navigate, refresh, refreshing });
  } else {
    viewNode = /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(OverviewView, { data, now, navigate, openStandard, refresh, refreshing, setStandard, pushToast });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { ref: rootRef, className: `ob-root ob-theme-${theme}`, "data-theme": theme, children: [
    /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-aurora", "aria-hidden": "true", children: [
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("i", {}),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("i", {}),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("i", {})
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("header", { className: "ob-topbar", inert: backgroundInert || void 0, children: [
      /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-topbar__brand", children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(BrandMark, { size: 36 }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-topbar__brandtext", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-topbar__name", children: [
            "\u540C\u9891 ",
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: "Onboard Sync" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "ob-topbar__tagline", children: "TEAM STANDARD FLOW" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
        "button",
        {
          ref: menuButtonRef,
          type: "button",
          className: "ob-iconbtn ob-topbar__menu",
          onClick: () => setSidebarOpen(true),
          "aria-label": "\u6253\u5F00\u5BFC\u822A",
          "aria-expanded": mobileNavOpen,
          "aria-controls": "ob-sidebar",
          "data-ob-focus-fallback": "menu",
          children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "menu", size: 19 })
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "ob-topbar__context", children: /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("button", { type: "button", className: "ob-repochip", onClick: () => setPaletteOpen(true), title: "\u641C\u7D22\u89C4\u8303\u4E0E\u64CD\u4F5C\uFF08Ctrl+K\uFF09", children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "ob-repochip__avatar", children: initial }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "ob-repochip__copy", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("strong", { children: [
            repository.owner || "\u2014",
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("i", { children: "/" }),
            repository.repo || "\u2014"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("small", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "lock", size: 10 }),
            "\u79C1\u6709\u4ED3\u5E93 \xB7 ",
            refLabel(repository)
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: cx("ob-statuspill", `is-${info.tone}`), children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("i", { className: cx("ob-status-dot", `is-${info.tone}`, info.pulsing && "is-pulsing") }),
          info.label
        ] })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-topbar__right", children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-topbar__countdown", title: paused ? "\u81EA\u52A8\u5237\u65B0\u5DF2\u6682\u505C" : hasSchedule ? `${formatCountdown(remaining)} \u540E\u81EA\u52A8\u6821\u9A8C\u8FDC\u7AEF` : "\u7B49\u5F85\u8C03\u5EA6", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(CountdownRing, { ...ringProps, size: 40, stroke: 4, children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: cx("ob-topbar__ringicon", syncing && "ob-spin"), children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: paused ? "pause" : syncing ? "refresh" : "clock", size: 14 }) }) }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-topbar__countcopy", children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: paused ? "\u81EA\u52A8\u5237\u65B0\u5DF2\u6682\u505C" : syncing ? "\u6B63\u5728\u540C\u6B65" : "\u4E0B\u6B21\u81EA\u52A8\u540C\u6B65" }),
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("strong", { children: paused ? "\u624B\u52A8\u540C\u6B65\u53EF\u7528" : syncing ? "\u6821\u9A8C\u8FDC\u7AEF\u4FEE\u8BA2\u4E2D" : hasSchedule ? formatCountdown(remaining) : "\u7B49\u5F85\u8C03\u5EA6" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("button", { type: "button", className: cx("ob-btn ob-btn--sm ob-btn--mint", "ob-topbar__syncbtn"), onClick: refresh, disabled: refreshing || Boolean(status.syncing), title: "\u7ACB\u5373\u4ECE GitHub \u540C\u6B65\uFF08\u65E7\u7F13\u5B58\u59CB\u7EC8\u53EF\u7528\uFF09", "aria-label": syncing ? "\u6B63\u5728\u540C\u6B65" : "\u7ACB\u5373\u540C\u6B65", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "refresh", size: 15, className: syncing ? "ob-spin" : "" }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: syncing ? "\u540C\u6B65\u4E2D" : "\u7ACB\u5373\u540C\u6B65" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("button", { type: "button", className: "ob-topbar__search", onClick: () => setPaletteOpen(true), "aria-label": "\u641C\u7D22\u89C4\u8303\u4E0E\u64CD\u4F5C", "data-ob-focus-fallback": "search", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "search", size: 15 }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: "\u641C\u7D22\u89C4\u8303" }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Kbd, { children: "Ctrl K" })
        ] })
      ] })
    ] }),
    staleError && /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-offlinebar", role: "status", inert: backgroundInert || void 0, children: [
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "alert", size: 13 }),
      "\u4E0E\u5BBF\u4E3B\u7684\u8FDE\u63A5\u6682\u65F6\u4E2D\u65AD\uFF0C\u6B63\u5728\u91CD\u8BD5\u5E76\u4FDD\u7559\u5F53\u524D\u89C6\u56FE\u2026",
      staleError
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-shell", inert: dialogOpen || anyModalOpen && !mobileNavOpen || void 0, children: [
      sidebarOpen && /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "ob-scrim", onClick: () => setSidebarOpen(false), "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)(
        "aside",
        {
          ref: sidebarRef,
          id: "ob-sidebar",
          className: cx("ob-sidebar", sidebarOpen && "is-open"),
          "aria-label": "\u540C\u9891\u5BFC\u822A",
          role: compactNav ? "dialog" : void 0,
          "aria-modal": mobileNavOpen ? "true" : void 0,
          "aria-hidden": compactNav && !sidebarOpen ? "true" : void 0,
          inert: compactNav && !sidebarOpen || void 0,
          tabIndex: -1,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-sidebar__scroll", children: [
              /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-sidebar__mobilehead", children: [
                /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-topbar__name", children: [
                  "\u540C\u9891 ",
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: "Onboard Sync" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("button", { ref: sidebarCloseRef, type: "button", className: "ob-iconbtn", onClick: () => setSidebarOpen(false), "aria-label": "\u5173\u95ED\u5BFC\u822A", children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "close", size: 17 }) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("nav", { className: "ob-nav", "aria-label": "\u5DE5\u4F5C\u53F0", children: [
                /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-nav__label", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: "\u5DE5\u4F5C\u53F0" }),
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("i", { children: "WORKSPACE" })
                ] }),
                NAV_MAIN.map((item) => {
                  const active = view === item.id;
                  return /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)(
                    "button",
                    {
                      type: "button",
                      className: cx("ob-nav__item", active && "is-active"),
                      "aria-current": active ? "page" : void 0,
                      title: item.hint,
                      onClick: () => {
                        if (item.id === "standards") setFilter(EMPTY_FILTER);
                        navigate(item.id);
                      },
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "ob-nav__icon", children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: item.icon, size: 17 }) }),
                        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "ob-nav__copy", children: [
                          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("strong", { children: item.label }),
                          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("small", { children: item.hint.split(" \xB7 ")[1] || item.hint })
                        ] }),
                        item.id === "standards" && /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "ob-nav__badge", children: counts.total ?? standards2.length }),
                        item.id === "injection" && /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: cx("ob-nav__live", !injection.enabled && "is-off"), children: injection.enabled ? "LIVE" : "OFF" }),
                        item.id === "activity" && (status.state === "error" ? /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "ob-nav__warn", title: "\u6700\u8FD1\u4E00\u6B21\u540C\u6B65\u5F02\u5E38" }) : null)
                      ]
                    },
                    item.id
                  );
                }),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-nav__label ob-nav__label--second", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: "\u8C03\u6821" }),
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("i", { children: "TUNING" })
                ] }),
                [NAV_SETTINGS].map((item) => {
                  const active = view === item.id;
                  return /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)(
                    "button",
                    {
                      type: "button",
                      className: cx("ob-nav__item", active && "is-active"),
                      "aria-current": active ? "page" : void 0,
                      title: item.hint,
                      onClick: () => navigate(item.id),
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "ob-nav__icon", children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: item.icon, size: 17 }) }),
                        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "ob-nav__copy", children: [
                          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("strong", { children: item.label }),
                          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("small", { children: item.hint.split(" \xB7 ")[1] || item.hint })
                        ] })
                      ]
                    },
                    item.id
                  );
                })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-pulse", children: [
                /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-pulse__head", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "ob-pulse__label", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("i", { className: cx("ob-status-dot", `is-${info.tone}`, info.pulsing && "is-pulsing") }),
                    "SYNC PULSE"
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "ob-pulse__rev", children: [
                    "rev ",
                    shortSha(status.revision, 7)
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-pulse__body", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(CountdownRing, { ...ringProps, size: 64, stroke: 5, children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: cx("ob-pulse__ringicon", syncing && "ob-spin"), children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: paused ? "pause" : syncing ? "refresh" : hasSchedule ? "clock" : "orbit", size: 18 }) }) }),
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-pulse__copy", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("strong", { children: paused ? "\u81EA\u52A8\u540C\u6B65\u5DF2\u6682\u505C" : syncing ? "\u6B63\u5728\u6821\u9A8C\u8FDC\u7AEF\u2026" : hasSchedule ? `${formatCountdown(remaining)} \u540E\u5237\u65B0` : "\u7B49\u5F85\u8C03\u5EA6" }),
                    /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { children: [
                      "\u6BCF ",
                      formatSeconds(settings2.refreshIntervalSeconds),
                      " \u6821\u9A8C\u4E00\u6B21"
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { children: [
                      "\u4E0A\u6B21\u6210\u529F ",
                      formatRelative(status.lastSuccessAt, now)
                    ] })
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "ob-pulse__track", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { style: { width: `${paused ? 0 : hasSchedule && intervalMs > 0 ? Math.min(100, Math.max(2, 100 - pct(remaining ?? 0, intervalMs))) : syncing ? 100 : 0}%` } }) }),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-pulse__foot", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "shield", size: 12 }),
                    "\u65E7\u7F13\u5B58\u59CB\u7EC8\u53EF\u7528"
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("button", { type: "button", className: "ob-pulse__link", onClick: refresh, disabled: refreshing || Boolean(status.syncing), children: [
                    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "refresh", size: 12, className: syncing ? "ob-spin" : "" }),
                    "\u7ACB\u5373\u540C\u6B65"
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-sideblock", children: [
                /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-sideblock__title", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: "AGENT TOOLBELT" }),
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("i", { children: "DSH NATIVE" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "ob-toolbelt", children: TOOLBELT.map((tool) => /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "ob-toolbelt__item", title: tool.hint, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "terminal", size: 12 }),
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("code", { children: tool.name })
                ] }, tool.name)) }),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("p", { className: "ob-sideblock__note", children: [
                  "\u5DF2\u6CE8\u5165 DSH \u5DE5\u5177\u9762\uFF0CAgent \u53EF\u6309\u9700\u68C0\u7D22 ",
                  counts.enabled ?? counts.total ?? 0,
                  " \u6761\u53EF\u7528\u89C4\u8303\u3002"
                ] })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-sidefoot", children: [
              /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("a", { className: "ob-sidefoot__repo", href: repository.url || "#", target: "_blank", rel: "noreferrer noopener", title: "\u6253\u5F00 GitHub \u4ED3\u5E93", children: [
                /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "ob-sidefoot__repoicon", children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "github", size: 14 }) }),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "ob-sidefoot__repocopy", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("strong", { children: [
                    repository.owner || "\u2014",
                    "/",
                    repository.repo || "\u2014"
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("small", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "lock", size: 10 }),
                    "\u79C1\u6709 \xB7 ",
                    refLabel(repository)
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "external", size: 12 })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-sidefoot__meta", children: [
                /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { children: [
                  "v",
                  data.version || "1.0.0",
                  " \xB7 Onboard Sync"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: formatDateTimeSafe(status.lastSuccessAt, now) })
              ] })
            ] })
          ]
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("main", { className: "ob-main", id: "ob-main", inert: backgroundInert || void 0, children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-main__bar", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-main__crumb", children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "ob-main__crumbroot", children: [
              /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "orbit", size: 13 }),
              "\u540C\u9891"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "chevronRight", size: 12 }),
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("strong", { children: currentNav.label }),
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "ob-main__crumbhint", children: currentNav.hint.split(" \xB7 ")[1] || "" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "ob-main__barmeta", children: [
            staleError && /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "ob-main__stale", children: [
              /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Icon, { name: "alert", size: 12 }),
              "\u8FDE\u63A5\u91CD\u8BD5\u4E2D"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "ob-main__datapill", children: [
              /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("i", { className: "ob-status-dot is-mint" }),
              "\u4E0A\u4E0B\u6587\u6CE8\u5165 ",
              injection.enabled ? "\u5DF2\u5F00\u542F" : "\u5DF2\u5173\u95ED"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "ob-main__datapill ob-main__datapill--muted", children: [
              "\u5DF2\u542F\u7528 ",
              counts.enabled ?? "\u2014",
              " / ",
              counts.total ?? "\u2014"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "ob-main__scroll", ref: mainScrollRef, children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "ob-main__inner", children: viewNode }) })
      ] })
    ] }),
    selectedStandard && /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(DetailDrawer, { standard: selectedStandard, now, onClose: closeDrawer, setStandard, pushToast, hidden: paletteOpen }),
    paletteOpen && /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
      CommandPalette,
      {
        data,
        onClose: closePalette,
        onNavigate: navigate,
        onOpenStandard: openStandard,
        onRefresh: refresh,
        onTogglePaused: togglePaused
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(ToastViewport, { toasts, onDismiss: dismissToast, hidden: anyModalOpen })
  ] });
}
function formatDateTimeSafe(iso, now) {
  if (!iso) return "\u5C1A\u672A\u540C\u6B65";
  const time = new Date(iso).getTime();
  if (!Number.isFinite(time)) return "\u5C1A\u672A\u540C\u6B65";
  return formatRelative(iso, now);
}

// src/client/styles-core.js
var core = String.raw`
/* ---------- immersive mount ---------- */
[data-conversation-scroll][data-onboard-sync-immersive="true"]{--dsh-composer-height:0px!important;overflow:hidden!important}
[data-conversation-scroll][data-onboard-sync-immersive="true"]>[data-composer-seat]{display:none!important}
[data-conversation-scroll][data-onboard-sync-immersive="true"]>:not([data-composer-seat]){flex:1 1 0;min-height:0;height:100%}
.ob-view-host{width:100%;height:100%;min-height:0;display:flex;overflow:hidden}

/* ---------- tokens ---------- */
.ob-root{
  --ob-bg:#060b12;
  --ob-bg-2:#0a1220;
  --ob-panel:rgba(14,23,38,.76);
  --ob-panel-solid:#0e1828;
  --ob-panel-2:rgba(21,33,52,.72);
  --ob-panel-3:rgba(30,47,72,.62);
  --ob-sidebar:rgba(8,14,24,.9);
  --ob-glass:rgba(8,14,25,.78);
  --ob-input:rgba(7,12,21,.7);
  --ob-border:rgba(158,182,214,.12);
  --ob-border-2:rgba(158,182,214,.2);
  --ob-border-strong:rgba(190,216,244,.36);
  --ob-ink:#eef5ff;
  --ob-ink-2:#a4b6cc;
  --ob-ink-3:#90a4bb;
  --ob-ink-4:#8498b0;
  --ob-mint:#6ff2d2;
  --ob-mint-2:#2dd4bf;
  --ob-mint-soft:rgba(75,231,199,.12);
  --ob-cyan:#77ddff;
  --ob-cyan-2:#38bdf8;
  --ob-cyan-soft:rgba(88,214,255,.12);
  --ob-amber:#ffd166;
  --ob-amber-2:#f5b942;
  --ob-amber-soft:rgba(255,205,100,.12);
  --ob-rose:#ff8a9d;
  --ob-rose-2:#fb7185;
  --ob-rose-soft:rgba(255,125,148,.12);
  --ob-violet:#c0adff;
  --ob-violet-2:#9d84ff;
  --ob-violet-soft:rgba(180,160,255,.12);
  --ob-on-mint:#04241d;
  --ob-on-dark:#061019;
  --ob-track:rgba(158,182,214,.13);
  --ob-hover:rgba(158,182,214,.08);
  --ob-sheen:rgba(255,255,255,.055);
  --ob-card-shadow:0 24px 54px -34px rgba(0,0,0,.86);
  --ob-float-shadow:0 34px 90px -24px rgba(0,0,0,.72);
  --ob-aurora-o:.9;
  --ob-grid-line:rgba(160,200,240,.045);
  --ob-radius:20px;
  --ob-radius-sm:14px;
  --ob-font:"Inter","Segoe UI Variable Display","Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;
  --ob-mono:"JetBrains Mono","Cascadia Code","SFMono-Regular",Consolas,"Liberation Mono",monospace;
  --ob-hero-ink:#f4faff;
  --ob-hero-ink-2:rgba(230,244,255,.86);
  --ob-hero-ink-3:rgba(214,234,252,.76);
  position:relative;width:100%;height:100%;min-height:0;display:flex;flex-direction:column;overflow:hidden;
  container-type:inline-size;container-name:ob;
  background:
    radial-gradient(1100px 600px at 78% -10%,rgba(48,196,180,.09),transparent 62%),
    radial-gradient(900px 600px at 5% 108%,rgba(72,128,255,.1),transparent 64%),
    var(--ob-bg);
  color:var(--ob-ink);font-family:var(--ob-font);font-size:13px;line-height:1.55;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;
  isolation:isolate;
}
.ob-root[data-theme="light"]{
  --ob-bg:#f2f6fa;
  --ob-bg-2:#e8eff5;
  --ob-panel:rgba(255,255,255,.8);
  --ob-panel-solid:#ffffff;
  --ob-panel-2:rgba(241,246,250,.92);
  --ob-panel-3:rgba(231,240,247,.92);
  --ob-sidebar:rgba(255,255,255,.82);
  --ob-glass:rgba(255,255,255,.82);
  --ob-input:rgba(255,255,255,.9);
  --ob-border:rgba(15,40,64,.09);
  --ob-border-2:rgba(15,40,64,.14);
  --ob-border-strong:rgba(15,40,64,.26);
  --ob-ink:#102436;
  --ob-ink-2:#40546a;
  --ob-ink-3:#4e6277;
  --ob-ink-4:#5a6e82;
  --ob-mint:#087a6c;
  --ob-mint-2:#076b5f;
  --ob-mint-soft:rgba(13,157,137,.1);
  --ob-cyan:#0a6f9c;
  --ob-cyan-2:#085c82;
  --ob-cyan-soft:rgba(12,136,187,.09);
  --ob-amber:#8a5a00;
  --ob-amber-2:#734a00;
  --ob-amber-soft:rgba(180,122,11,.1);
  --ob-rose:#b62f49;
  --ob-rose-2:#9a243b;
  --ob-rose-soft:rgba(212,67,92,.09);
  --ob-violet:#5c44c7;
  --ob-violet-2:#4933ad;
  --ob-violet-soft:rgba(106,80,216,.09);
  --ob-on-mint:#f2fffb;
  --ob-on-dark:#f4faff;
  --ob-track:rgba(15,40,64,.09);
  --ob-hover:rgba(15,40,64,.045);
  --ob-sheen:rgba(255,255,255,.8);
  --ob-card-shadow:0 22px 48px -34px rgba(23,52,80,.34);
  --ob-float-shadow:0 34px 80px -28px rgba(23,52,80,.36);
  --ob-aurora-o:.55;
  --ob-grid-line:rgba(20,60,90,.05);
  background:
    radial-gradient(1100px 600px at 80% -12%,rgba(19,166,148,.1),transparent 62%),
    radial-gradient(900px 600px at 0% 108%,rgba(56,132,220,.1),transparent 64%),
    var(--ob-bg);
}
.ob-root *,.ob-root *::before,.ob-root *::after{box-sizing:border-box}
.ob-root button,.ob-root input,.ob-root select,.ob-root textarea{font:inherit;color:inherit}
.ob-root button{cursor:pointer}
.ob-root button:disabled{cursor:not-allowed}
.ob-root a{color:inherit;text-decoration:none}
.ob-root h1,.ob-root h2,.ob-root h3,.ob-root h4,.ob-root p,.ob-root dl,.ob-root dd,.ob-root dt,.ob-root ul,.ob-root ol{margin:0}
.ob-root ul,.ob-root ol{padding:0;list-style:none}
.ob-root code,.ob-root pre{font-family:var(--ob-mono)}
.ob-root ::selection{background:color-mix(in srgb,var(--ob-mint) 32%,transparent);color:var(--ob-ink)}
.ob-root :focus-visible{outline:2px solid color-mix(in srgb,var(--ob-mint) 78%,transparent);outline-offset:2px;border-radius:8px}
.ob-root ::-webkit-scrollbar{width:9px;height:9px}
.ob-root ::-webkit-scrollbar-track{background:transparent}
.ob-root ::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--ob-ink-3) 42%,transparent);border-radius:99px;border:2px solid transparent;background-clip:padding-box}
.ob-root ::-webkit-scrollbar-thumb:hover{background:color-mix(in srgb,var(--ob-ink-2) 60%,transparent);border:2px solid transparent;background-clip:padding-box}
.ob-mono{font-family:var(--ob-mono);font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.ob-icon{flex:none;display:block}
.ob-spin{animation:ob-spin 1.05s linear infinite}
.ob-dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--ob-ink-3);flex:none}
.ob-dot--mint{background:var(--ob-mint);box-shadow:0 0 8px color-mix(in srgb,var(--ob-mint) 65%,transparent)}
.ob-dot--cyan{background:var(--ob-cyan);box-shadow:0 0 8px color-mix(in srgb,var(--ob-cyan) 65%,transparent)}
.ob-dot--amber{background:var(--ob-amber);box-shadow:0 0 8px color-mix(in srgb,var(--ob-amber) 65%,transparent)}
.ob-dot--rose,.ob-dot--red{background:var(--ob-rose);box-shadow:0 0 8px color-mix(in srgb,var(--ob-rose) 65%,transparent)}
.ob-dot--violet{background:var(--ob-violet);box-shadow:0 0 8px color-mix(in srgb,var(--ob-violet) 65%,transparent)}
.ob-dot--neutral{background:var(--ob-ink-3)}

/* ---------- animations ---------- */
@keyframes ob-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@keyframes ob-spin{to{transform:rotate(360deg)}}
@keyframes ob-pulse{0%,100%{opacity:1;box-shadow:0 0 0 0 color-mix(in srgb,currentColor 55%,transparent)}50%{opacity:.65;box-shadow:0 0 0 4px transparent}}
@keyframes ob-shimmer{0%{background-position:-420px 0}100%{background-position:420px 0}}
@keyframes ob-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes ob-drift-a{0%{transform:translate3d(0,0,0) scale(1)}100%{transform:translate3d(-70px,50px,0) scale(1.12)}}
@keyframes ob-drift-b{0%{transform:translate3d(0,0,0) scale(1.05)}100%{transform:translate3d(60px,-40px,0) scale(.95)}}
@keyframes ob-drift-c{0%{transform:translate3d(0,0,0)}100%{transform:translate3d(30px,60px,0)}}
@keyframes ob-orbit{to{transform:rotate(360deg)}}
@keyframes ob-orbit-rev{to{transform:rotate(-360deg)}}
@keyframes ob-glow{0%,100%{opacity:.55}50%{opacity:1}}
@keyframes ob-scan{0%{transform:translateX(-120%)}100%{transform:translateX(260%)}}
@keyframes ob-toast-in{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes ob-pop{from{opacity:0;transform:translateY(14px) scale(.975)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes ob-drawer-in{from{opacity:0;transform:translateX(42px)}to{opacity:1;transform:translateX(0)}}
@keyframes ob-fade{from{opacity:0}to{opacity:1}}
@keyframes ob-bootbar{0%{transform:translateX(-100%)}55%{transform:translateX(30%)}100%{transform:translateX(115%)}}

/* ---------- aurora backdrop ---------- */
.ob-aurora{position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none;opacity:var(--ob-aurora-o)}
.ob-aurora i{position:absolute;display:block;border-radius:50%;filter:blur(90px);will-change:transform}
.ob-aurora i:nth-child(1){width:520px;height:380px;left:-140px;top:-150px;background:radial-gradient(closest-side,rgba(48,220,190,.3),transparent);animation:ob-drift-a 22s ease-in-out infinite alternate}
.ob-aurora i:nth-child(2){width:560px;height:420px;right:-160px;top:4%;background:radial-gradient(closest-side,rgba(64,168,255,.24),transparent);animation:ob-drift-b 26s ease-in-out infinite alternate}
.ob-aurora i:nth-child(3){width:460px;height:360px;left:36%;bottom:-220px;background:radial-gradient(closest-side,rgba(150,110,255,.18),transparent);animation:ob-drift-c 30s ease-in-out infinite alternate}
.ob-root[data-theme="light"] .ob-aurora i{filter:blur(110px)}

/* ---------- boot & fatal ---------- */
.ob-root.ob-boot{align-items:center;justify-content:center;padding:28px}
.ob-boot__grid{position:absolute;inset:0;background-image:linear-gradient(var(--ob-grid-line) 1px,transparent 1px),linear-gradient(90deg,var(--ob-grid-line) 1px,transparent 1px);background-size:44px 44px;mask-image:radial-gradient(circle at 50% 46%,#000 0,transparent 72%);pointer-events:none}
.ob-boot__card{position:relative;z-index:2;width:min(390px,100%);padding:34px 34px 28px;border-radius:26px;border:1px solid var(--ob-border-2);background:var(--ob-glass);backdrop-filter:blur(26px) saturate(1.3);box-shadow:var(--ob-float-shadow),inset 0 1px 0 rgba(255,255,255,.08);text-align:center;animation:ob-pop .5s cubic-bezier(.2,.8,.2,1) both}
.ob-boot__mark{display:inline-flex;margin-bottom:16px;filter:drop-shadow(0 14px 30px rgba(80,220,200,.3));animation:ob-float 4.2s ease-in-out infinite}
.ob-boot__title{font-size:24px;font-weight:760;letter-spacing:-.02em}
.ob-boot__title span{font-size:13px;font-weight:550;color:var(--ob-ink-3);letter-spacing:.08em;margin-left:6px}
.ob-boot__sub{margin-top:7px;color:var(--ob-ink-3);font-size:12px}
.ob-boot__bar{height:3px;border-radius:99px;background:var(--ob-track);overflow:hidden;margin:24px 6px 14px;position:relative}
.ob-boot__bar span{position:absolute;inset:0;width:42%;border-radius:99px;background:linear-gradient(90deg,transparent,var(--ob-mint),var(--ob-cyan),transparent);animation:ob-bootbar 1.6s cubic-bezier(.45,.05,.55,.95) infinite}
.ob-boot__ticks{display:flex;justify-content:center;gap:6px}
.ob-boot__ticks i{width:16px;height:3px;border-radius:99px;background:var(--ob-track)}
.ob-boot__ticks i:nth-child(1),.ob-boot__ticks i:nth-child(3){background:color-mix(in srgb,var(--ob-mint) 45%,transparent)}
.ob-fatal{position:relative;z-index:2;width:min(560px,100%);padding:30px;border-radius:24px;border:1px solid color-mix(in srgb,var(--ob-rose) 26%,var(--ob-border));background:var(--ob-glass);backdrop-filter:blur(24px);box-shadow:var(--ob-float-shadow);text-align:center}
.ob-fatal__icon{display:inline-grid;place-items:center;width:52px;height:52px;border-radius:16px;background:var(--ob-rose-soft);color:var(--ob-rose);border:1px solid color-mix(in srgb,var(--ob-rose) 28%,transparent);margin-bottom:14px}
.ob-fatal h2{font-size:20px;letter-spacing:-.02em}
.ob-fatal p{color:var(--ob-ink-2);margin-top:8px;font-size:12.5px;line-height:1.7}
.ob-fatal__detail{margin-top:16px;display:flex;gap:8px;align-items:flex-start;text-align:left;padding:10px 12px;border-radius:10px;background:var(--ob-input);border:1px solid var(--ob-border);font:11px/1.65 var(--ob-mono);color:var(--ob-ink-2);word-break:break-word}
.ob-fatal__detail .ob-icon{margin-top:3px;color:var(--ob-ink-3)}
.ob-fatal__actions{margin-top:20px;display:flex;justify-content:center;gap:9px;flex-wrap:wrap}

/* ---------- buttons ---------- */
.ob-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:36px;padding:0 14px;border-radius:11px;border:1px solid var(--ob-border-2);background:var(--ob-panel-2);color:var(--ob-ink);font-size:12.5px;font-weight:600;line-height:1;white-space:nowrap;letter-spacing:.005em;transition:transform .16s ease,background .16s ease,border-color .16s ease,box-shadow .16s ease,color .16s ease;user-select:none}
.ob-btn:hover{border-color:var(--ob-border-strong);background:var(--ob-panel-3);transform:translateY(-1px)}
.ob-btn:active{transform:translateY(0) scale(.985)}
.ob-btn:disabled{opacity:.46;transform:none;box-shadow:none}
.ob-btn--sm{height:31px;padding:0 11px;border-radius:9px;font-size:11.5px;gap:5px}
.ob-btn--lg{height:46px;padding:0 20px;border-radius:14px;font-size:13px;gap:8px}
.ob-btn--primary,.ob-btn--mint{border-color:transparent;background:linear-gradient(135deg,#a7f7c8 0%,#6ff2d2 42%,#55d9ff 100%);color:#04231d;box-shadow:0 10px 26px -12px rgba(86,225,205,.7),inset 0 1px 0 rgba(255,255,255,.5);font-weight:700}
.ob-btn--primary:hover,.ob-btn--mint:hover{border-color:transparent;background:linear-gradient(135deg,#bcffd8 0%,#86f8dc 42%,#70e3ff 100%);box-shadow:0 14px 30px -12px rgba(86,225,205,.82),inset 0 1px 0 rgba(255,255,255,.55);transform:translateY(-1px)}
.ob-btn--dark{border-color:transparent;background:var(--ob-ink);color:var(--ob-bg);font-weight:700;box-shadow:0 10px 24px -14px rgba(0,0,0,.5)}
.ob-btn--dark:hover{background:var(--ob-ink);border-color:transparent;filter:brightness(1.06)}
.ob-root[data-theme="light"] .ob-btn--dark{background:#132b40;color:#f4faff}
.ob-btn--outline{background:transparent;border-color:var(--ob-border-2);color:var(--ob-ink)}
.ob-btn--outline:hover{background:var(--ob-panel-3);border-color:var(--ob-border-strong)}
.ob-btn--ghost{background:transparent;border-color:transparent;color:var(--ob-ink-2)}
.ob-btn--ghost:hover{background:var(--ob-hover);border-color:transparent;color:var(--ob-ink)}
.ob-btn--ghostlight{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.16);color:#eaf6ff}
.ob-btn--ghostlight:hover{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.28);color:#fff}
.ob-btn--danger{background:var(--ob-rose-soft);border-color:color-mix(in srgb,var(--ob-rose) 38%,transparent);color:var(--ob-rose-2)}
.ob-root[data-theme="light"] .ob-btn--danger{color:var(--ob-rose-2)}
.ob-btn--danger:hover{background:color-mix(in srgb,var(--ob-rose) 22%,transparent);border-color:color-mix(in srgb,var(--ob-rose) 55%,transparent);color:var(--ob-rose-2)}
.ob-btn.is-loading{cursor:progress}
.ob-btn__spinner{width:13px;height:13px;border-radius:50%;border:2px solid currentColor;border-top-color:transparent;animation:ob-spin .8s linear infinite}
.ob-iconbtn{display:inline-grid;place-items:center;width:34px;height:34px;flex:none;border-radius:10px;border:1px solid transparent;background:transparent;color:var(--ob-ink-2);transition:background .15s ease,color .15s ease,border-color .15s ease}
.ob-iconbtn:hover{background:var(--ob-panel-3);color:var(--ob-ink);border-color:var(--ob-border)}
.ob-linkbtn{display:inline-flex;align-items:center;gap:5px;padding:5px 8px;margin:-5px -8px -5px 0;border:0;border-radius:8px;background:transparent;color:var(--ob-mint);font-size:11.5px;font-weight:650;transition:background .15s ease,color .15s ease,gap .15s ease}
.ob-linkbtn:hover{background:var(--ob-mint-soft);gap:8px}
.ob-textbtn{border:0;background:transparent;padding:3px 4px;border-radius:6px;color:var(--ob-mint);font-size:11.5px;font-weight:600;transition:background .15s ease,color .15s ease}
.ob-textbtn:hover{background:var(--ob-mint-soft)}
.ob-textbtn:disabled{opacity:.45}
.ob-copy{display:inline-flex;align-items:center;gap:5px;flex:none;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2);height:28px;padding:0 9px;border-radius:8px;font-size:11px;font-weight:600;transition:all .15s ease}
.ob-copy:hover{color:var(--ob-ink);border-color:var(--ob-border-strong);background:var(--ob-panel-3)}
.ob-copy.is-icon{width:28px;padding:0;justify-content:center}
.ob-copy.is-copied{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 42%,transparent);background:var(--ob-mint-soft)}

/* ---------- topbar ---------- */
.ob-topbar{position:relative;z-index:40;flex:none;height:66px;display:flex;align-items:center;gap:16px;padding:0 22px;border-bottom:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-bg) 72%,transparent);backdrop-filter:blur(24px) saturate(1.35);-webkit-backdrop-filter:blur(24px) saturate(1.35)}
.ob-topbar__brand{display:flex;align-items:center;gap:11px;flex:none;width:232px;min-width:0}
.ob-brandmark{flex:none;border-radius:12px;filter:drop-shadow(0 8px 18px rgba(64,204,190,.24))}
.ob-topbar__brandtext{min-width:0}
.ob-topbar__name{font-size:16px;font-weight:760;letter-spacing:-.02em;line-height:1.15;white-space:nowrap}
.ob-topbar__name span{font-size:10.5px;font-weight:600;letter-spacing:.07em;color:var(--ob-ink-3);margin-left:4px;text-transform:uppercase}
.ob-topbar__tagline{margin-top:3px;font-size:10px;font-weight:700;letter-spacing:.26em;color:var(--ob-ink-3);opacity:.82}
.ob-topbar__menu{display:none}
.ob-topbar__context{min-width:0;flex:1 1 auto;display:flex;justify-content:flex-start}
.ob-repochip{display:inline-flex;align-items:center;gap:9px;min-width:0;max-width:100%;padding:5px 8px 5px 6px;border:1px solid var(--ob-border);border-radius:14px;background:var(--ob-panel);transition:border-color .16s ease,background .16s ease;text-align:left}
.ob-repochip:hover{border-color:var(--ob-border-2);background:var(--ob-panel-2)}
.ob-repochip__avatar{display:inline-grid;place-items:center;width:29px;height:29px;flex:none;border-radius:9px;background:linear-gradient(140deg,#a7f7c8,#55d9ff 58%,#9d84ff);color:#06231f;font-size:12px;font-weight:800;text-transform:uppercase;box-shadow:inset 0 1px 0 rgba(255,255,255,.45)}
.ob-repochip__copy{display:flex;flex-direction:column;min-width:0;line-height:1.25}
.ob-repochip__copy strong{font-size:12px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:260px}
.ob-repochip__copy strong i{color:var(--ob-ink-3);font-style:normal;margin:0 1px;font-weight:500}
.ob-repochip__copy small{display:inline-flex;align-items:center;gap:3px;font-size:10px;color:var(--ob-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-repochip .ob-statuspill{margin-left:2px;flex:none}
.ob-topbar__right{margin-left:auto;display:flex;align-items:center;gap:9px;flex:none}
.ob-topbar__countdown{display:flex;align-items:center;gap:8px;padding:0 4px;min-width:0}
.ob-topbar__ringicon{display:inline-flex;align-items:center;justify-content:center;color:var(--ob-mint);width:24px;height:24px}
.ob-topbar__countcopy{display:flex;flex-direction:column;line-height:1.25;white-space:nowrap}
.ob-topbar__countcopy span{font-size:10px;letter-spacing:.06em;color:var(--ob-ink-3);font-weight:600;text-transform:uppercase}
.ob-topbar__countcopy strong{font-size:12px;font-weight:650;font-variant-numeric:tabular-nums;letter-spacing:.01em}
.ob-topbar__syncbtn{height:34px;padding:0 12px;border-radius:10px}
.ob-topbar__search{display:inline-flex;align-items:center;gap:7px;height:34px;width:170px;padding:0 8px 0 10px;border:1px solid var(--ob-border);border-radius:10px;background:var(--ob-panel);color:var(--ob-ink-3);font-size:11.5px;transition:border-color .16s ease,background .16s ease,color .16s ease}
.ob-topbar__search:hover{border-color:var(--ob-border-strong);background:var(--ob-panel-2);color:var(--ob-ink-2)}
.ob-topbar__search .ob-kbd{margin-left:auto}
.ob-offlinebar{flex:none;position:relative;z-index:35;display:flex;align-items:center;justify-content:center;gap:7px;padding:6px 16px;background:color-mix(in srgb,var(--ob-rose) 13%,var(--ob-bg));border-bottom:1px solid color-mix(in srgb,var(--ob-rose) 24%,transparent);color:var(--ob-rose);font-size:11px;font-weight:550}

/* ---------- shell & sidebar ---------- */
.ob-shell{position:relative;z-index:10;flex:1;min-height:0;display:flex;overflow:hidden}
.ob-sidebar{flex:none;width:246px;min-height:0;display:flex;flex-direction:column;padding:14px 11px 10px;background:linear-gradient(180deg,color-mix(in srgb,var(--ob-sidebar) 94%,transparent),var(--ob-sidebar));border-right:1px solid var(--ob-border);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);z-index:25}
.ob-sidebar__scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding:2px 4px 10px;display:flex;flex-direction:column;gap:13px;scrollbar-width:thin}
.ob-sidebar__mobilehead{display:none;align-items:center;justify-content:space-between;padding:2px 4px 6px}
.ob-nav{display:flex;flex-direction:column;gap:3px}
.ob-nav__label{display:flex;align-items:baseline;gap:7px;padding:6px 9px 5px;font-size:10px;font-weight:700;letter-spacing:.16em;color:var(--ob-ink-3);text-transform:uppercase}
.ob-nav__label i{font-style:normal;font-size:10px;letter-spacing:.19em;color:var(--ob-ink-4);font-weight:650}
.ob-nav__label--second{margin-top:7px}
.ob-nav__item{position:relative;display:flex;align-items:center;gap:10px;width:100%;padding:8px 9px;border-radius:12px;border:1px solid transparent;background:transparent;color:var(--ob-ink-2);text-align:left;transition:background .16s ease,color .16s ease,border-color .16s ease,transform .16s ease;min-height:48px}
.ob-nav__item:hover{background:var(--ob-hover);color:var(--ob-ink)}
.ob-nav__item.is-active{background:linear-gradient(100deg,color-mix(in srgb,var(--ob-mint) 15%,transparent),color-mix(in srgb,var(--ob-cyan) 6%,transparent) 68%,transparent);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent);color:var(--ob-ink);box-shadow:inset 0 1px 0 rgba(255,255,255,.045)}
.ob-nav__item.is-active::before{content:"";position:absolute;left:-1px;top:11px;bottom:11px;width:3px;border-radius:0 4px 4px 0;background:linear-gradient(180deg,var(--ob-mint),var(--ob-cyan));box-shadow:0 0 12px color-mix(in srgb,var(--ob-mint) 65%,transparent)}
.ob-nav__icon{display:inline-grid;place-items:center;width:31px;height:31px;flex:none;border-radius:9px;background:var(--ob-panel-2);color:var(--ob-ink-2);border:1px solid var(--ob-border);transition:all .16s ease}
.ob-nav__item.is-active .ob-nav__icon{background:linear-gradient(140deg,color-mix(in srgb,var(--ob-mint) 24%,transparent),color-mix(in srgb,var(--ob-cyan) 14%,transparent));color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 28%,transparent)}
.ob-nav__copy{display:flex;flex-direction:column;min-width:0;flex:1;line-height:1.3}
.ob-nav__copy strong{font-size:12.5px;font-weight:650;letter-spacing:.005em}
.ob-nav__copy small{font-size:10px;color:var(--ob-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}
.ob-nav__item.is-active .ob-nav__copy small{color:var(--ob-ink-2)}
.ob-nav__badge{display:inline-grid;place-items:center;min-width:22px;height:20px;padding:0 6px;border-radius:7px;background:var(--ob-panel-3);border:1px solid var(--ob-border);font-size:10px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ob-ink-2)}
.ob-nav__live{font-size:10px;font-weight:800;letter-spacing:.12em;color:var(--ob-mint);border:1px solid color-mix(in srgb,var(--ob-mint) 34%,transparent);background:var(--ob-mint-soft);padding:2px 5px;border-radius:6px}
.ob-nav__live.is-off{color:var(--ob-ink-3);border-color:var(--ob-border);background:var(--ob-panel-2)}
.ob-nav__warn{width:7px;height:7px;border-radius:50%;background:var(--ob-rose);box-shadow:0 0 0 3px var(--ob-rose-soft);flex:none}
.ob-pulse{position:relative;flex:none;border:1px solid var(--ob-border);border-radius:16px;padding:11px 12px 10px;background:linear-gradient(160deg,color-mix(in srgb,var(--ob-panel-3) 75%,transparent),var(--ob-panel) 70%);overflow:hidden;box-shadow:inset 0 1px 0 rgba(255,255,255,.045)}
.ob-pulse::after{content:"";position:absolute;right:-34px;top:-38px;width:100px;height:100px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--ob-mint) 20%,transparent),transparent);pointer-events:none}
.ob-pulse__head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px;position:relative;z-index:1}
.ob-pulse__label{display:inline-flex;align-items:center;gap:5px;font-size:10px;font-weight:750;letter-spacing:.15em;color:var(--ob-ink-3)}
.ob-pulse__rev{font:10px/1 var(--ob-mono);color:var(--ob-ink-3);background:var(--ob-panel-2);border:1px solid var(--ob-border);padding:3px 5px;border-radius:6px}
.ob-pulse__body{display:flex;align-items:center;gap:10px;position:relative;z-index:1}
.ob-pulse__ringicon{display:inline-flex;align-items:center;justify-content:center;color:var(--ob-mint);width:28px;height:28px}
.ob-pulse__copy{display:flex;flex-direction:column;min-width:0;line-height:1.45}
.ob-pulse__copy strong{font-size:11.5px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-pulse__copy span{font-size:10px;color:var(--ob-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-pulse__track{height:3px;border-radius:99px;background:var(--ob-track);overflow:hidden;margin:10px 1px 9px;position:relative;z-index:1}
.ob-pulse__track span{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--ob-cyan),var(--ob-mint));transition:width .8s linear;box-shadow:0 0 8px color-mix(in srgb,var(--ob-mint) 55%,transparent)}
.ob-pulse__foot{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:10px;color:var(--ob-ink-3);position:relative;z-index:1}
.ob-pulse__foot>span{display:inline-flex;align-items:center;gap:4px;min-width:0}
.ob-pulse__link{display:inline-flex;align-items:center;gap:4px;border:0;background:transparent;color:var(--ob-mint);font-size:10px;font-weight:650;padding:2px 3px;border-radius:5px;white-space:nowrap}
.ob-pulse__link:hover{background:var(--ob-mint-soft)}
.ob-pulse__link:disabled{opacity:.5}
.ob-sideblock{flex:none;padding:2px 5px 0}
.ob-sideblock__title{display:flex;align-items:baseline;justify-content:space-between;font-size:10px;font-weight:750;letter-spacing:.14em;color:var(--ob-ink-3);margin-bottom:7px}
.ob-sideblock__title i{font-style:normal;font-size:10px;letter-spacing:.16em;color:var(--ob-ink-4)}
.ob-toolbelt{display:flex;flex-wrap:wrap;gap:4px}
.ob-toolbelt__item{display:inline-flex;align-items:center;gap:4px;padding:3px 5px;border-radius:6px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2);font-size:10px}
.ob-toolbelt__item .ob-icon{color:var(--ob-mint);opacity:.88}
.ob-toolbelt__item code{font-size:10px;letter-spacing:-.02em}
.ob-sideblock__note{margin-top:7px;font-size:10px;line-height:1.55;color:var(--ob-ink-3)}
.ob-sidefoot{flex:none;border-top:1px solid var(--ob-border);padding:10px 5px 2px;margin-top:4px}
.ob-sidefoot__repo{display:flex;align-items:center;gap:8px;padding:7px 7px;border-radius:11px;border:1px solid transparent;transition:all .16s ease}
.ob-sidefoot__repo:hover{background:var(--ob-hover);border-color:var(--ob-border)}
.ob-sidefoot__repoicon{display:inline-grid;place-items:center;width:28px;height:28px;flex:none;border-radius:9px;background:var(--ob-panel-3);border:1px solid var(--ob-border);color:var(--ob-ink-2)}
.ob-sidefoot__repocopy{display:flex;flex-direction:column;min-width:0;flex:1;line-height:1.35}
.ob-sidefoot__repocopy strong{font-size:11px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-sidefoot__repocopy small{display:inline-flex;align-items:center;gap:3px;font-size:10px;color:var(--ob-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-sidefoot__repo>.ob-icon:last-child{color:var(--ob-ink-4);flex:none}
.ob-sidefoot__meta{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 7px 0;font-size:10px;color:var(--ob-ink-4);white-space:nowrap;overflow:hidden}
.ob-sidefoot__meta span{overflow:hidden;text-overflow:ellipsis}

/* ---------- main ---------- */
.ob-main{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;position:relative;z-index:5}
.ob-main__bar{flex:none;height:42px;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 26px;border-bottom:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-bg) 56%,transparent);backdrop-filter:blur(12px);position:relative;z-index:8}
.ob-main__crumb{display:flex;align-items:center;gap:7px;min-width:0;font-size:11px;white-space:nowrap;overflow:hidden}
.ob-main__crumbroot{display:inline-flex;align-items:center;gap:4px;color:var(--ob-ink-3)}
.ob-main__crumb>.ob-icon{color:var(--ob-ink-4)}
.ob-main__crumb strong{font-weight:650;color:var(--ob-ink)}
.ob-main__crumbhint{color:var(--ob-ink-3);font-size:10.5px;overflow:hidden;text-overflow:ellipsis}
.ob-main__crumbhint::before{content:"/";margin-right:7px;color:var(--ob-ink-4)}
.ob-main__barmeta{display:flex;align-items:center;gap:6px;flex:none}
.ob-main__datapill{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 8px;border-radius:8px;border:1px solid color-mix(in srgb,var(--ob-mint) 20%,var(--ob-border));background:var(--ob-mint-soft);color:var(--ob-ink-2);font-size:10px;font-weight:550;white-space:nowrap}
.ob-main__datapill--muted{background:var(--ob-panel-2);border-color:var(--ob-border)}
.ob-main__stale{display:inline-flex;align-items:center;gap:4px;color:var(--ob-rose);font-size:10px}
.ob-main__scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;scroll-behavior:smooth;overscroll-behavior:contain;position:relative}
.ob-main__inner{width:100%;max-width:1380px;margin:0 auto;padding:24px 26px 56px}
.ob-scrim{display:none}

/* ---------- page & common ---------- */
.ob-page{display:flex;flex-direction:column;gap:18px;animation:ob-rise .4s cubic-bezier(.2,.8,.2,1) both;min-width:0}
.ob-pagehead{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;flex-wrap:wrap}
.ob-pagehead>div:first-child{min-width:0;flex:1 1 380px}
.ob-eyebrow{display:inline-flex;align-items:center;gap:7px;font-size:10px;font-weight:750;letter-spacing:.19em;color:var(--ob-mint);text-transform:uppercase;line-height:1.4}
.ob-eyebrow__dot{width:5px;height:5px;border-radius:50%;background:var(--ob-mint);box-shadow:0 0 0 4px color-mix(in srgb,var(--ob-mint) 14%,transparent)}
.ob-eyebrow__slash{color:var(--ob-ink-4);margin:0 1px}
.ob-eyebrow--light{color:#8ff8df}
.ob-eyebrow--light .ob-eyebrow__slash{color:rgba(220,240,255,.35)}
.ob-pagehead h1,.ob-pagehead__title{margin:6px 0 7px;font-size:clamp(25px,2.5vw,32px);line-height:1.12;font-weight:760;letter-spacing:-.032em;color:var(--ob-ink);text-wrap:balance}
.ob-pagehead p,.ob-pagehead__desc{color:var(--ob-ink-2);font-size:12.5px;line-height:1.7;max-width:680px}
.ob-pagehead__side{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding-bottom:3px}
.ob-pagehead__count{display:flex;align-items:baseline;gap:6px;line-height:1}
.ob-pagehead__count strong{font-size:40px;font-weight:760;letter-spacing:-.05em;background:linear-gradient(150deg,var(--ob-ink) 25%,var(--ob-mint) 120%);-webkit-background-clip:text;background-clip:text;color:transparent;font-variant-numeric:tabular-nums}
.ob-pagehead__count span{font-size:11px;color:var(--ob-ink-3)}
.ob-pagehead__count-sub{display:flex;flex-direction:column;line-height:1.35;font-size:10px;color:var(--ob-ink-3);padding-left:12px;border-left:1px solid var(--ob-border)}
.ob-pagehead__count-sub b{color:var(--ob-ink-2);font-weight:650;font-size:11px}
.ob-card{position:relative;min-width:0;border:1px solid var(--ob-border);border-radius:var(--ob-radius);padding:20px;background:linear-gradient(170deg,color-mix(in srgb,var(--ob-panel-solid) 88%,transparent),color-mix(in srgb,var(--ob-panel) 72%,transparent));backdrop-filter:blur(18px);box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen)}
.ob-card__head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:16px}
.ob-card__kicker{font-size:10px;font-weight:750;letter-spacing:.18em;color:var(--ob-ink-3);margin-bottom:3px}
.ob-card__title{font-size:15.5px;font-weight:700;letter-spacing:-.015em;line-height:1.3}
.ob-card__mini{display:inline-flex;align-items:center;gap:5px;font-size:10px;font-weight:600;color:var(--ob-ink-3);letter-spacing:.02em}
.ob-alert{display:flex;align-items:center;gap:11px;padding:11px 13px;border-radius:14px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font-size:11.5px;line-height:1.55}
.ob-alert--rose{border-color:color-mix(in srgb,var(--ob-rose) 26%,transparent);background:color-mix(in srgb,var(--ob-rose) 8%,var(--ob-panel))}
.ob-alert--amber{border-color:color-mix(in srgb,var(--ob-amber) 26%,transparent);background:color-mix(in srgb,var(--ob-amber) 8%,var(--ob-panel))}
.ob-alert__icon{display:inline-grid;place-items:center;width:32px;height:32px;flex:none;border-radius:10px;background:var(--ob-panel-3)}
.ob-alert--rose .ob-alert__icon{color:var(--ob-rose);background:var(--ob-rose-soft)}
.ob-alert--amber .ob-alert__icon{color:var(--ob-amber);background:var(--ob-amber-soft)}
.ob-alert__body{flex:1;min-width:0}
.ob-alert__body strong{display:block;font-weight:650;font-size:11.5px}
.ob-alert__body p{color:var(--ob-ink-2);font-size:10.5px;margin-top:1px;overflow-wrap:anywhere}
.ob-alert .ob-btn{flex:none}
.ob-inline-note{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:7px 10px;border-radius:9px;font-size:10px;line-height:1.5;margin-bottom:12px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2)}
.ob-inline-note--amber{background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 22%,transparent);color:color-mix(in srgb,var(--ob-amber) 84%,var(--ob-ink))}
.ob-inline-note--rose{background:var(--ob-rose-soft);border-color:color-mix(in srgb,var(--ob-rose) 22%,transparent);color:var(--ob-rose)}
.ob-inline-error{margin-top:8px;display:flex;gap:5px;align-items:flex-start;color:var(--ob-rose);font-size:10.5px;line-height:1.5}
.ob-inline-note .ob-textbtn{margin-left:auto;font-size:10px}
.ob-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:44px 20px;gap:5px}
.ob-empty__icon{display:inline-grid;place-items:center;width:54px;height:54px;border-radius:17px;border:1px dashed var(--ob-border-2);background:var(--ob-panel-2);color:var(--ob-ink-3);margin-bottom:8px}
.ob-empty strong{font-size:13px;font-weight:650}
.ob-empty p{font-size:11px;color:var(--ob-ink-3);max-width:340px;line-height:1.6}
.ob-empty--compact{padding:26px 16px}
.ob-skeleton{display:block;border-radius:8px;background:linear-gradient(90deg,var(--ob-panel-2) 0,var(--ob-panel-3) 40%,var(--ob-panel-2) 80%);background-size:420px 100%;animation:ob-shimmer 1.5s linear infinite}
.ob-listfoot{margin-top:14px;padding-top:11px;border-top:1px dashed var(--ob-border);display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:10px;color:var(--ob-ink-3)}

/* ---------- badges / tags / kbd / toggles / meter / ring ---------- */
.ob-badge{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 7px;border-radius:999px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2);font-size:10px;font-weight:650;letter-spacing:.015em;white-space:nowrap;line-height:1}
.ob-badge.is-compact{height:19px;padding:0 6px;font-size:10px}
.ob-badge--mint{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 28%,transparent);background:var(--ob-mint-soft)}
.ob-badge--cyan{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 28%,transparent);background:var(--ob-cyan-soft)}
.ob-badge--amber{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 28%,transparent);background:var(--ob-amber-soft)}
.ob-badge--rose,.ob-badge--red{color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 28%,transparent);background:var(--ob-rose-soft)}
.ob-badge--violet{color:var(--ob-violet);border-color:color-mix(in srgb,var(--ob-violet) 28%,transparent);background:var(--ob-violet-soft)}
.ob-badge--neutral{color:var(--ob-ink-2);border-color:var(--ob-border);background:var(--ob-panel-2)}
.ob-badge--priority{background:transparent;border-color:transparent;padding:0 3px;color:var(--ob-ink-2);font-weight:600}
.ob-badge--lane{letter-spacing:.01em}
.ob-tag{display:inline-flex;align-items:center;gap:4px;height:23px;padding:0 7px;border-radius:7px;background:var(--ob-panel-2);border:1px solid var(--ob-border);color:var(--ob-ink-3);font-size:10px;font-weight:550;white-space:nowrap}
.ob-tag--mint{color:var(--ob-mint);background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent)}
.ob-tag--cyan{color:var(--ob-cyan);background:var(--ob-cyan-soft);border-color:color-mix(in srgb,var(--ob-cyan) 22%,transparent)}
.ob-tag--amber{color:var(--ob-amber);background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 22%,transparent)}
.ob-tag--rose,.ob-tag--red{color:var(--ob-rose);background:var(--ob-rose-soft);border-color:color-mix(in srgb,var(--ob-rose) 22%,transparent)}
.ob-tag--violet{color:var(--ob-violet);background:var(--ob-violet-soft);border-color:color-mix(in srgb,var(--ob-violet) 22%,transparent)}
.ob-kbd{display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:19px;padding:0 4px;border-radius:5px;border:1px solid var(--ob-border-2);background:var(--ob-panel-2);box-shadow:0 1px 0 var(--ob-border-2);font-family:var(--ob-mono);font-size:10px;font-weight:600;color:var(--ob-ink-3);line-height:1;white-space:nowrap}
.ob-toggle{position:relative;display:inline-flex;align-items:center;flex:none;width:40px;height:23px;padding:3px;border-radius:999px;border:1px solid var(--ob-border-2);background:var(--ob-panel-3);transition:background .2s ease,border-color .2s ease,box-shadow .2s ease}
.ob-toggle--sm{width:33px;height:19px;padding:2px}
.ob-toggle--md{width:40px;height:23px;padding:3px}
.ob-toggle__thumb{width:15px;height:15px;border-radius:50%;background:var(--ob-ink-3);transition:transform .22s cubic-bezier(.3,1.3,.5,1),background .2s ease,box-shadow .2s ease;box-shadow:0 2px 5px rgba(0,0,0,.28)}
.ob-toggle--sm .ob-toggle__thumb{width:13px;height:13px}
.ob-toggle.is-on{background:linear-gradient(135deg,var(--ob-mint),var(--ob-cyan));border-color:transparent;box-shadow:0 4px 14px -5px color-mix(in srgb,var(--ob-mint) 65%,transparent)}
.ob-toggle.is-on .ob-toggle__thumb{transform:translateX(17px);background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.25)}
.ob-toggle--sm.is-on .ob-toggle__thumb{transform:translateX(14px)}
.ob-toggle--cyan.is-on{background:linear-gradient(135deg,var(--ob-cyan),#7aa8ff);box-shadow:0 4px 14px -5px color-mix(in srgb,var(--ob-cyan) 65%,transparent)}
.ob-toggle--amber.is-on{background:linear-gradient(135deg,var(--ob-amber),#ffb26b);box-shadow:0 4px 14px -5px color-mix(in srgb,var(--ob-amber) 55%,transparent)}
.ob-toggle--rose.is-on{background:linear-gradient(135deg,var(--ob-rose),#ff9d8a);box-shadow:0 4px 14px -5px color-mix(in srgb,var(--ob-rose) 55%,transparent)}
.ob-toggle:disabled{opacity:.45}
.ob-toggle.is-busy{opacity:.75}
.ob-toggle:not(.is-on):hover{border-color:var(--ob-border-strong)}
.ob-toggle:not(.is-on):hover .ob-toggle__thumb{background:var(--ob-ink-2)}

.ob-meter{display:flex;flex-direction:column;gap:7px;min-width:0}
.ob-meter__head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px}
.ob-meter__label{display:inline-flex;align-items:center;gap:6px;font-weight:650;color:var(--ob-ink)}
.ob-meter__label::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--ob-ink-3);flex:none}
.ob-meter__head:has(.ob-meter__track--mint) .ob-meter__label::before{background:var(--ob-mint);box-shadow:0 0 8px color-mix(in srgb,var(--ob-mint) 65%,transparent)}
.ob-meter__head:has(.ob-meter__track--cyan) .ob-meter__label::before{background:var(--ob-cyan);box-shadow:0 0 8px color-mix(in srgb,var(--ob-cyan) 65%,transparent)}
.ob-meter__head:has(.ob-meter__track--amber) .ob-meter__label::before{background:var(--ob-amber)}
.ob-meter__value{font-family:var(--ob-mono);font-size:10px;color:var(--ob-ink-3);white-space:nowrap}
.ob-meter__value b{color:var(--ob-ink);font-weight:650}
.ob-meter__track{height:8px;border-radius:99px;background:var(--ob-track);overflow:hidden;position:relative;box-shadow:inset 0 1px 2px rgba(0,0,0,.18)}
.ob-meter__fill{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#7bf5d8,#49cfff);transition:width .55s cubic-bezier(.2,.8,.2,1);box-shadow:0 0 12px color-mix(in srgb,var(--ob-mint) 38%,transparent)}
.ob-meter__track--cyan .ob-meter__fill{background:linear-gradient(90deg,#5fd8ff,#7ea7ff);box-shadow:0 0 12px color-mix(in srgb,var(--ob-cyan) 38%,transparent)}
.ob-meter__track--amber .ob-meter__fill{background:linear-gradient(90deg,#ffd166,#ffb26b)}
.ob-meter__track--rose .ob-meter__fill{background:linear-gradient(90deg,#ff8a9d,#fb7185)}
.ob-meter__track--mint{background:linear-gradient(90deg,color-mix(in srgb,var(--ob-mint) 9%,var(--ob-track)),var(--ob-track))}
.ob-meter__track--cyan{background:linear-gradient(90deg,color-mix(in srgb,var(--ob-cyan) 9%,var(--ob-track)),var(--ob-track))}
.ob-meter__track.is-full{box-shadow:0 0 0 1px color-mix(in srgb,var(--ob-amber) 45%,transparent),inset 0 1px 2px rgba(0,0,0,.18)}
.ob-meter__foot{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:10px;color:var(--ob-ink-3);line-height:1.5}
.ob-meter__full{display:inline-flex;align-items:center;gap:3px;color:var(--ob-amber);font-weight:600;flex:none}
.ob-meter__badge{display:inline-flex;align-items:center;height:19px;padding:0 6px;border-radius:6px;background:var(--ob-panel-2);border:1px solid var(--ob-border);font-size:10px;font-weight:600;color:var(--ob-ink-2);white-space:nowrap}

.ob-ring{position:relative;display:inline-grid;place-items:center;flex:none}
.ob-ring svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg);overflow:visible}
.ob-ring__center{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:1px}
.ob-ring__progress{transition:stroke-dashoffset .9s linear}
.ob-gradient-stop-a{stop-color:var(--ob-mint)}
.ob-gradient-stop-b{stop-color:var(--ob-cyan)}

/* ---------- markdown ---------- */
.ob-md{color:var(--ob-ink-2);font-size:12.5px;line-height:1.75;min-width:0}
.ob-md>*+*{margin-top:9px}
.ob-root .ob-md__h{color:var(--ob-ink);font-weight:700;letter-spacing:-.015em;line-height:1.4;margin-top:18px}
.ob-root .ob-md__h:first-child{margin-top:0}
.ob-md__h--1{font-size:17px}
.ob-md__h--2{font-size:15.5px}
.ob-md__h--3{font-size:13.5px}
.ob-md__h--4{font-size:12.5px}
.ob-md__p{margin:0}
.ob-md__p code,.ob-drawer__md p code,.ob-md__list code{font-size:11px;padding:1.5px 5px;border-radius:5px;background:var(--ob-panel-3);border:1px solid var(--ob-border);color:var(--ob-mint)}
.ob-md__hr{border:0;border-top:1px dashed var(--ob-border-2);margin:14px 0}
.ob-md__quote{margin:10px 0;padding:8px 11px;border-left:2px solid var(--ob-mint);border-radius:0 9px 9px 0;background:var(--ob-mint-soft);color:var(--ob-ink-2);font-size:11.5px}
.ob-root .ob-md__list{display:flex;flex-direction:column;gap:5px;padding-left:17px;margin:7px 0}
.ob-root .ob-md__list li{position:relative;list-style:none;padding-left:2px}
.ob-md__list li::before{content:"";position:absolute;left:-11px;top:.68em;width:4px;height:4px;border-radius:50%;background:var(--ob-mint)}
.ob-md__list--ordered{counter-reset:obmd}
.ob-md__list--ordered li{counter-increment:obmd}
.ob-md__list--ordered li::before{content:counter(obmd);width:auto;height:auto;background:none;top:0;left:-17px;font:600 10px/1.9 var(--ob-mono);color:var(--ob-mint)}
.ob-md__pre{margin:10px 0;padding:11px 12px;border-radius:10px;background:var(--ob-input);border:1px solid var(--ob-border);font-size:11px;line-height:1.65;color:var(--ob-ink-2);overflow-x:auto;white-space:pre-wrap;word-break:break-word}
.ob-md__pre code{padding:0;background:none;border:0;color:inherit;font-size:inherit}

/* ---------- misc ---------- */
.ob-statuspill{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 8px;border-radius:999px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font-size:10px;font-weight:650;color:var(--ob-ink-2);white-space:nowrap;line-height:1}
.ob-statuspill.is-mint{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 24%,transparent);background:var(--ob-mint-soft)}
.ob-statuspill.is-cyan{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 24%,transparent);background:var(--ob-cyan-soft)}
.ob-statuspill.is-amber{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 24%,transparent);background:var(--ob-amber-soft)}
.ob-statuspill.is-rose,.ob-statuspill.is-red{color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 24%,transparent);background:var(--ob-rose-soft)}
.ob-statuspill.is-violet{color:var(--ob-violet);border-color:color-mix(in srgb,var(--ob-violet) 24%,transparent);background:var(--ob-violet-soft)}
.ob-statuspill.is-neutral{color:var(--ob-ink-2)}
.ob-status-dot{display:inline-block;width:6px;height:6px;border-radius:50%;flex:none;background:var(--ob-ink-3);color:var(--ob-ink-3)}
.ob-status-dot.is-mint{background:var(--ob-mint);color:var(--ob-mint);box-shadow:0 0 8px color-mix(in srgb,var(--ob-mint) 60%,transparent)}
.ob-status-dot.is-cyan{background:var(--ob-cyan);color:var(--ob-cyan);box-shadow:0 0 8px color-mix(in srgb,var(--ob-cyan) 60%,transparent)}
.ob-status-dot.is-amber{background:var(--ob-amber);color:var(--ob-amber);box-shadow:0 0 8px color-mix(in srgb,var(--ob-amber) 55%,transparent)}
.ob-status-dot.is-rose,.ob-status-dot.is-red{background:var(--ob-rose);color:var(--ob-rose);box-shadow:0 0 8px color-mix(in srgb,var(--ob-rose) 60%,transparent)}
.ob-status-dot.is-violet{background:var(--ob-violet);color:var(--ob-violet);box-shadow:0 0 8px color-mix(in srgb,var(--ob-violet) 60%,transparent)}
.ob-status-dot.is-pulsing{animation:ob-pulse 1.6s ease-in-out infinite}
.ob-live-dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--ob-mint);box-shadow:0 0 0 3px var(--ob-mint-soft);animation:ob-glow 2s ease-in-out infinite;flex:none}
.ob-minitag{display:inline-flex;align-items:center;height:19px;padding:0 6px;border-radius:6px;background:var(--ob-panel-2);border:1px solid var(--ob-border);font-size:10px;font-weight:600;color:var(--ob-ink-3);white-space:nowrap}
.ob-minitag--mint{color:var(--ob-mint);background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent)}
.ob-minitag--amber{color:var(--ob-amber);background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 22%,transparent)}
.ob-minitag--violet{color:var(--ob-violet);background:var(--ob-violet-soft);border-color:color-mix(in srgb,var(--ob-violet) 22%,transparent)}
.ob-chevron{transition:transform .2s ease;flex:none}
.ob-chevron.is-open{transform:rotate(90deg)}

/* ---------- root aliases & lane legend ---------- */
.ob-activity,.ob-flow,.ob-injection,.ob-settings,.ob-standards{min-width:0}
.ob-lanelegend{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:10px;color:var(--ob-ink-3)}
.ob-lanelegend__item{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.ob-lanelegend__item b{font:650 10px var(--ob-mono);color:var(--ob-ink-2)}
.ob-lanelegend.is-compact{gap:7px;font-size:10px}
`;

// src/client/styles-overview.js
var overview = String.raw`
/* ---------- hero ---------- */
.ob-hero{position:relative;isolation:isolate;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.08fr) minmax(280px,.82fr);align-items:center;gap:12px;min-height:326px;padding:32px 34px 30px;border-radius:26px;border:1px solid rgba(140,214,224,.18);color:var(--ob-hero-ink);background:radial-gradient(680px 340px at 82% 46%,rgba(62,222,196,.18),transparent 62%),radial-gradient(420px 300px at 6% 110%,rgba(85,150,255,.16),transparent 65%),linear-gradient(118deg,#061019 0%,#091827 44%,#0b2230 100%);box-shadow:0 32px 80px -42px rgba(0,0,0,.9),inset 0 1px 0 rgba(255,255,255,.08)}
.ob-hero::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(360px 220px at 12% 0%,rgba(146,255,222,.12),transparent 65%);pointer-events:none}
.ob-hero::after{content:"";position:absolute;right:-90px;top:-120px;width:360px;height:360px;border-radius:50%;border:1px solid rgba(138,236,232,.1);box-shadow:0 0 0 52px rgba(138,236,232,.025),0 0 0 112px rgba(138,236,232,.018);pointer-events:none;z-index:-1}
.ob-hero__texture{position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:radial-gradient(circle at 1px 1px,rgba(210,240,255,.12) 1px,transparent 1.3px);background-size:22px 22px;mask-image:linear-gradient(100deg,#000 0%,rgba(0,0,0,.55) 40%,transparent 74%);-webkit-mask-image:linear-gradient(100deg,#000 0%,rgba(0,0,0,.55) 40%,transparent 74%);opacity:.55}
.ob-hero__copy{position:relative;z-index:2;min-width:0}
.ob-hero h1{margin:11px 0 12px;font-size:clamp(33px,3.45vw,46px);line-height:1.12;font-weight:760;letter-spacing:-.042em;color:var(--ob-hero-ink);text-wrap:balance;text-shadow:0 10px 40px rgba(0,0,0,.35)}
.ob-hero__grad{background:linear-gradient(98deg,#b6ffd4 0%,#6ff2d2 42%,#6fdfff 100%);-webkit-background-clip:text;background-clip:text;color:transparent;position:relative}
.ob-hero__lead{max-width:490px;font-size:12.5px;line-height:1.86;color:var(--ob-hero-ink-2);letter-spacing:.005em}
.ob-hero__actions{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-top:20px}
.ob-hero__meta{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:20px;font-size:10px;color:var(--ob-hero-ink-3)}
.ob-hero__repo{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 8px;border-radius:8px;border:1px solid rgba(180,225,245,.14);background:rgba(6,18,28,.5);color:var(--ob-hero-ink-2);font-size:10px;font-weight:550;transition:border-color .15s ease,background .15s ease,color .15s ease}
.ob-hero__repo:hover{border-color:rgba(150,240,225,.36);color:var(--ob-hero-ink);background:rgba(10,30,40,.7)}
.ob-hero__repo .ob-icon{color:#8ff8df}
.ob-hero__branch{font:10px/1 var(--ob-mono);padding:3px 5px;border-radius:5px;background:rgba(111,242,210,.12);color:#9ff8e5;letter-spacing:.01em}
.ob-hero__rev{font-family:var(--ob-mono);letter-spacing:.01em;color:var(--ob-hero-ink-3)}
.ob-hero__meta-sep{width:3px;height:3px;border-radius:50%;background:rgba(200,230,250,.28)}
.ob-hero__art{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0}
.ob-hero__art-foot{margin-top:-6px;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-size:10px;line-height:1.5;color:var(--ob-hero-ink-3);text-align:center;max-width:300px}
.ob-hero__art-foot .ob-status-dot.is-mint{background:#7ff7da;box-shadow:0 0 9px rgba(111,242,210,.85)}
.ob-hero__art-foot .ob-status-dot.is-amber{background:#ffd166;box-shadow:0 0 9px rgba(255,209,102,.8)}

/* ---------- orbital art ---------- */
.ob-orbit{position:relative;width:330px;height:286px;max-width:100%;display:grid;place-items:center;flex:none}
.ob-orbit__grid{position:absolute;inset:12px 6px;z-index:0;border-radius:40%;background-image:linear-gradient(rgba(130,220,230,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(130,220,230,.055) 1px,transparent 1px);background-size:28px 28px;mask-image:radial-gradient(ellipse at center,#000 0,transparent 72%);-webkit-mask-image:radial-gradient(ellipse at center,#000 0,transparent 72%);transform:perspective(420px) rotateX(56deg) scale(1.15);pointer-events:none}
.ob-orbit__halo{position:absolute;left:50%;top:50%;width:260px;height:260px;translate:-50% -50%;border-radius:50%;background:radial-gradient(closest-side,rgba(74,230,202,.24),rgba(64,174,255,.1) 54%,transparent 76%);filter:blur(6px);pointer-events:none;animation:ob-glow 5s ease-in-out infinite}
.ob-orbit__ring{position:absolute;left:50%;top:50%;translate:-50% -50%;border-radius:50%;pointer-events:none;will-change:transform}
.ob-orbit__ring--a{width:204px;height:204px;border:1px dashed rgba(119,242,216,.4);animation:ob-orbit 22s linear infinite}
.ob-orbit__ring--b{width:274px;height:274px;border:1px solid rgba(120,214,255,.19);animation:ob-orbit-rev 38s linear infinite}
.ob-orbit__ring--b::before{content:"";position:absolute;inset:14px;border-radius:50%;border:1px dashed rgba(120,214,255,.11)}
.ob-orbit__ring--c{width:138px;height:138px;border:1px dashed rgba(255,209,102,.33);animation:ob-orbit 15s linear infinite}
.ob-orbit__sat{position:absolute;display:block;width:7px;height:7px;border-radius:50%;background:var(--ob-mint);box-shadow:0 0 12px currentColor,0 0 0 3px color-mix(in srgb,currentColor 16%,transparent)}
.ob-orbit__ring--a .ob-orbit__sat:nth-child(1){top:-3.5px;left:50%;margin-left:-3.5px;color:#8ff8df;background:#8ff8df}
.ob-orbit__ring--a .ob-orbit__sat:nth-child(2){bottom:-3px;left:16%;color:#7fe3ff;background:#7fe3ff}
.ob-orbit__ring--b .ob-orbit__sat{width:6px;height:6px;top:50%;right:-3px;margin-top:-3px;color:#ffd166;background:#ffd166}
.ob-orbit__ring--c .ob-orbit__sat{width:5px;height:5px;bottom:-2.5px;left:50%;margin-left:-2.5px;color:#c4b2ff;background:#c4b2ff}
.ob-orbit.is-syncing .ob-orbit__halo{animation-duration:1.8s}
.ob-orbit.is-syncing .ob-orbit__ring--a{animation-duration:5s}
.ob-orbit.is-syncing .ob-orbit__ring--b{animation-duration:9s}
.ob-orbit.is-paused .ob-orbit__ring,.ob-orbit.is-paused .ob-orbit__sat{animation-play-state:paused}
.ob-orbit.is-paused .ob-orbit__halo{animation:none;opacity:.42}
.ob-orbit__core{position:relative;z-index:3;width:126px;height:126px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 34% 26%,rgba(142,255,225,.24),rgba(8,24,36,.94) 64%);border:1px solid rgba(156,240,225,.36);box-shadow:0 0 0 9px rgba(111,242,210,.045),0 0 66px rgba(67,220,198,.3),inset 0 1px 0 rgba(255,255,255,.18),inset 0 0 24px rgba(60,200,190,.12);backdrop-filter:blur(10px)}
.ob-orbit__core-kicker{font-size:10px;font-weight:750;letter-spacing:.24em;color:#8ff8df;text-indent:.24em}
.ob-orbit__core strong{font-size:40px;font-weight:760;letter-spacing:-.055em;line-height:1.08;color:#f6fffd;font-variant-numeric:tabular-nums;text-shadow:0 0 26px rgba(111,242,210,.45)}
.ob-orbit__core-label{font-size:10px;color:var(--ob-hero-ink-3);letter-spacing:.08em}
.ob-orbit__core-pulse{position:absolute;inset:-15px;border-radius:50%;border:1px solid rgba(132,245,223,.28);animation:ob-glow 3s ease-in-out infinite;pointer-events:none}
.ob-orbit.is-paused .ob-orbit__core-pulse{animation:none;opacity:.3}
.ob-orbit__float{position:absolute;z-index:4;display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 9px;border-radius:10px;border:1px solid rgba(170,225,240,.18);background:rgba(7,20,32,.82);backdrop-filter:blur(12px);color:var(--ob-hero-ink-2);font-size:10px;font-weight:550;white-space:nowrap;box-shadow:0 14px 28px -14px rgba(0,0,0,.75),inset 0 1px 0 rgba(255,255,255,.06);animation:ob-float 5.4s ease-in-out infinite}
.ob-orbit__float b{font-size:11px;font-weight:700;color:#f2fffb;font-variant-numeric:tabular-nums;margin-left:1px}
.ob-orbit__float--a{top:30px;right:4px;animation-delay:-1.2s}
.ob-orbit__float--b{left:-2px;bottom:52px;animation-delay:-2.8s}
.ob-orbit__float--c{right:10px;bottom:22px;animation-delay:-3.9s}
.ob-orbit__float .ob-dot--mint{background:#8ff8df}
.ob-orbit__float .ob-dot--cyan{background:#7fe3ff}
.ob-orbit__float .ob-dot--amber{background:#ffd166}

/* ---------- stats strip ---------- */
.ob-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.ob-stat{--tone:var(--ob-ink-2);--tone-soft:var(--ob-panel-2);position:relative;overflow:hidden;min-width:0;padding:14px 15px 12px;border-radius:17px;border:1px solid var(--ob-border);background:linear-gradient(165deg,color-mix(in srgb,var(--ob-panel-solid) 86%,transparent),color-mix(in srgb,var(--ob-panel) 66%,transparent));box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen);backdrop-filter:blur(14px);transition:transform .18s ease,border-color .18s ease}
.ob-stat:hover{transform:translateY(-2px);border-color:var(--ob-border-2)}
.ob-stat[data-tone="mint"]{--tone:var(--ob-mint);--tone-soft:var(--ob-mint-soft)}
.ob-stat[data-tone="cyan"]{--tone:var(--ob-cyan);--tone-soft:var(--ob-cyan-soft)}
.ob-stat[data-tone="amber"]{--tone:var(--ob-amber);--tone-soft:var(--ob-amber-soft)}
.ob-stat::after{content:"";position:absolute;right:-30px;top:-42px;width:120px;height:120px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--tone) 16%,transparent),transparent);pointer-events:none}
.ob-stat__head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}
.ob-stat__label{display:inline-flex;align-items:baseline;gap:6px;min-width:0;font-size:10.5px;font-weight:600;color:var(--ob-ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-stat__label em{font-style:normal;font-size:10px;font-weight:700;letter-spacing:.14em;color:var(--ob-ink-4)}
.ob-stat__icon{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:9px;background:var(--tone-soft);color:var(--tone);border:1px solid color-mix(in srgb,var(--tone) 16%,transparent);flex:none}
.ob-stat__value{display:flex;align-items:baseline;gap:4px;font-size:31px;font-weight:760;letter-spacing:-.045em;line-height:1.1;color:var(--ob-ink);font-variant-numeric:tabular-nums}
.ob-stat__value small{font-size:10px;font-weight:550;color:var(--ob-ink-3);letter-spacing:0;margin-left:1px}
.ob-stat__side{margin-left:auto;font-size:10px;font-weight:550;letter-spacing:0;color:var(--ob-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.ob-stat__foot{display:flex;align-items:center;gap:4px 6px;flex-wrap:wrap;margin-top:7px;font-size:10px;line-height:1.5;color:var(--ob-ink-3);white-space:normal;overflow:visible}
.ob-stat__foot>span{min-width:0;overflow-wrap:anywhere}
.ob-stat__foot i{width:2.5px;height:2.5px;border-radius:50%;background:var(--ob-ink-4);flex:none}
.ob-stat__accent{color:var(--ob-violet)}

/* ---------- overview grid ---------- */
.ob-ov-grid{display:grid;grid-template-columns:minmax(0,1.16fr) minmax(0,.84fr);gap:14px;align-items:stretch}
.ob-ov-grid--lower{grid-template-columns:minmax(0,1.12fr) minmax(0,.88fr)}
.ob-ov-grid>.ob-card{animation:ob-rise .45s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0) * 45ms + 60ms)}

/* ---------- context budget ---------- */
.ob-budget{padding:20px 22px 18px}
.ob-budget__meters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
.ob-budget__dist{margin-top:16px;padding-top:14px;border-top:1px dashed var(--ob-border)}
.ob-budget__dist-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:9px;font-size:10px;color:var(--ob-ink-3);font-weight:600;letter-spacing:.02em}
.ob-distbar{display:flex;gap:3px;height:10px;border-radius:99px;overflow:hidden;background:var(--ob-track);box-shadow:inset 0 1px 2px rgba(0,0,0,.16)}
.ob-distbar__seg{display:block;height:100%;min-width:6px;border-radius:99px;transition:flex .4s ease}
.ob-distbar__seg--mint{background:linear-gradient(90deg,#7bf5d8,#45d6c0);box-shadow:0 0 12px rgba(92,235,210,.36)}
.ob-distbar__seg--cyan{background:linear-gradient(90deg,#5fd8ff,#7ea7ff)}
.ob-distbar__seg--amber{background:linear-gradient(90deg,#ffd166,#ffb26b)}
.ob-distbar__empty{flex:1;display:grid;place-items:center;font-size:10px;color:var(--ob-ink-4)}
.ob-budget__hint{display:flex;align-items:flex-start;gap:6px;margin-top:11px;font-size:10px;line-height:1.6;color:var(--ob-ink-3)}
.ob-budget__hint .ob-icon{margin-top:2px;color:var(--ob-ink-4);flex:none}

/* ---------- overview sync pulse (scoped overrides of the shared sidebar card) ---------- */
.ob-card.ob-pulse{display:flex;flex-direction:column;padding:20px 22px 18px;background:radial-gradient(360px 220px at 100% 0%,color-mix(in srgb,var(--ob-mint) 10%,transparent),transparent 70%),linear-gradient(168deg,color-mix(in srgb,var(--ob-panel-solid) 90%,transparent),color-mix(in srgb,var(--ob-panel) 68%,transparent))}
.ob-card.ob-pulse::after{display:none}
.ob-overview .ob-card.ob-pulse .ob-pulse__body{display:flex;align-items:center;gap:24px;flex:1;margin:2px 0 14px;min-width:0}
.ob-overview .ob-card.ob-pulse .ob-pulse__facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px 18px;flex:1;min-width:0}
.ob-overview .ob-card.ob-pulse .ob-pulse__facts>div{min-width:0}
.ob-overview .ob-card.ob-pulse .ob-pulse__facts dt{font-size:10px;font-weight:650;letter-spacing:.08em;color:var(--ob-ink-3);text-transform:uppercase;margin-bottom:3px}
.ob-overview .ob-card.ob-pulse .ob-pulse__facts dd{font-size:11.5px;font-weight:600;color:var(--ob-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-overview .ob-card.ob-pulse .ob-pulse__foot{display:flex;gap:8px;margin-top:auto;padding-top:14px;border-top:1px dashed var(--ob-border);font-size:inherit}
.ob-overview .ob-card.ob-pulse .ob-pulse__foot .ob-btn{flex:1}
.ob-ring__time{font-size:25px;font-weight:760;letter-spacing:-.035em;line-height:1.1;color:var(--ob-ink);font-variant-numeric:tabular-nums}
.ob-ring__caption{font-size:10px;color:var(--ob-ink-3);letter-spacing:.03em}
.ob-overview .ob-card.ob-pulse .ob-ring{--ring-gap:0}

/* ---------- quick standards ---------- */
.ob-quick{padding:20px 18px 14px 20px}
.ob-quick .ob-card__head{padding-right:4px}
.ob-quick__list{display:flex;flex-direction:column;gap:1px;margin:0 -6px}
.ob-quick-row{display:grid;grid-template-columns:24px minmax(0,1fr) auto;align-items:center;gap:11px;padding:9px 8px;border-radius:12px;cursor:pointer;transition:background .15s ease,transform .15s ease;position:relative}
.ob-quick-row:hover{background:var(--ob-hover);transform:translateX(2px)}
.ob-quick-row.is-disabled{opacity:.55}
.ob-quick-row__index{font:10px/1 var(--ob-mono);color:var(--ob-ink-4);letter-spacing:.03em;text-align:center;padding-top:1px}
.ob-quick-row__body{display:flex;flex-direction:column;min-width:0;gap:2px}
.ob-quick-row__meta{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:1px}
.ob-quick-row__cat{font-size:10px;color:var(--ob-ink-3);letter-spacing:.02em}
.ob-quick-row__title{font-size:12.5px;font-weight:650;color:var(--ob-ink);letter-spacing:-.005em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-quick-row__rule{font-size:10.5px;color:var(--ob-ink-2);line-height:1.55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-quick-row__side{display:flex;align-items:center;gap:7px;flex:none;padding-left:4px}
.ob-quick__foot{display:flex;align-items:flex-start;gap:6px;margin-top:10px;padding:11px 6px 0;border-top:1px dashed var(--ob-border);font-size:10px;line-height:1.55;color:var(--ob-ink-3)}
.ob-quick__foot .ob-icon{margin-top:2px;flex:none;color:var(--ob-ink-4)}

/* ---------- recent activity ---------- */
.ob-recent{padding:20px 20px 14px}
.ob-recent__list{display:flex;flex-direction:column;gap:1px;margin:0 -4px}
.ob-recent__item{display:flex;align-items:flex-start;gap:9px;padding:8px 5px;border-radius:11px;transition:background .15s ease}
.ob-recent__item:hover{background:var(--ob-hover)}
.ob-recent__item+.ob-recent__item{border-top:1px dashed var(--ob-border)}
.ob-recent__icon{display:inline-grid;place-items:center;width:28px;height:28px;flex:none;border-radius:9px;background:var(--ob-panel-2);border:1px solid var(--ob-border);color:var(--ob-ink-2);margin-top:1px}
.ob-recent__icon.is-mint{background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent);color:var(--ob-mint)}
.ob-recent__icon.is-cyan{background:var(--ob-cyan-soft);border-color:color-mix(in srgb,var(--ob-cyan) 22%,transparent);color:var(--ob-cyan)}
.ob-recent__icon.is-amber{background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 22%,transparent);color:var(--ob-amber)}
.ob-recent__icon.is-rose,.ob-recent__icon.is-red{background:var(--ob-rose-soft);border-color:color-mix(in srgb,var(--ob-rose) 22%,transparent);color:var(--ob-rose)}
.ob-recent__icon.is-violet{background:var(--ob-violet-soft);border-color:color-mix(in srgb,var(--ob-violet) 22%,transparent);color:var(--ob-violet)}
.ob-recent__body{min-width:0;flex:1;display:flex;flex-direction:column;gap:1px}
.ob-recent__body strong{font-size:11.5px;font-weight:600;line-height:1.55;color:var(--ob-ink);overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ob-recent__body p{font-size:10px;color:var(--ob-ink-3);line-height:1.5;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-recent__item time{flex:none;font-size:10px;color:var(--ob-ink-4);white-space:nowrap;padding-top:3px;font-variant-numeric:tabular-nums}
.ob-recent__foot{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:10px;padding:11px 4px 0;border-top:1px dashed var(--ob-border);font-size:10px;color:var(--ob-ink-3)}
.ob-live-dot.is-error{background:var(--ob-rose);box-shadow:0 0 0 3px var(--ob-rose-soft)}
.ob-recent__sep{width:1px;height:10px;background:var(--ob-border-2);margin:0 2px}
.ob-recent__foot .ob-textbtn{display:inline-flex;align-items:center;gap:3px;font-size:10px;padding:1px 3px;margin-left:auto}
@container ob (max-width:1080px){
  .ob-ov-grid,.ob-ov-grid--lower{grid-template-columns:1fr}
  .ob-hero{grid-template-columns:1fr;padding:26px 24px 24px;min-height:0}
  .ob-hero__art{order:-1;margin-bottom:-10px}
}
/* Four columns only when a card really has room for its label and footer. At
   1080px the sidebar switches to 214px, so the 4-col floor is 1060px root. */
@container ob (max-width:1060px){
  .ob-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@container ob (max-width:480px){
  .ob-stat{padding:12px 12px 11px}
  .ob-stat__label em{display:none}
  .ob-stat__icon{width:27px;height:27px;border-radius:8px}
}
@container ob (max-width:640px){
  .ob-budget__meters{grid-template-columns:1fr;gap:15px}
}
`;

// src/client/styles-standards.js
var standards = String.raw`
/* ============================================================
   STANDARDS LIBRARY
   ============================================================ */
.ob-toolbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.ob-search{position:relative;display:flex;align-items:center;gap:8px;flex:1 1 260px;min-width:200px;height:40px;padding:0 10px 0 13px;border-radius:12px;border:1px solid var(--ob-border);background:var(--ob-input);box-shadow:inset 0 1px 0 var(--ob-sheen);transition:border-color .16s ease,box-shadow .16s ease}
.ob-search:focus-within{border-color:color-mix(in srgb,var(--ob-mint) 55%,transparent);box-shadow:0 0 0 3px var(--ob-mint-soft)}
.ob-search>.ob-icon{color:var(--ob-ink-3);flex:none}
.ob-search__icon{display:inline-flex;align-items:center;justify-content:center;color:var(--ob-ink-3);flex:none}
.ob-search input{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;color:var(--ob-ink);font:500 12.5px var(--ob-font)}
.ob-search input::placeholder{color:var(--ob-ink-4)}
.ob-search__clear{display:inline-grid;place-items:center;width:22px;height:22px;border:0;border-radius:7px;background:transparent;color:var(--ob-ink-3);cursor:pointer}
.ob-search__clear:hover{background:var(--ob-hover);color:var(--ob-ink)}
.ob-search__kbd{flex:none}
.ob-selectwrap{position:relative;display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 28px 0 11px;border-radius:12px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink-2);transition:border-color .16s ease}
.ob-selectwrap:hover{border-color:var(--ob-border-2)}
.ob-selectwrap>.ob-icon{color:var(--ob-ink-3);flex:none;pointer-events:none}
.ob-selectwrap select{appearance:none;-webkit-appearance:none;border:0;outline:0;background:transparent;color:var(--ob-ink);font:550 11.5px var(--ob-font);padding:0 2px 0 0;cursor:pointer;max-width:150px}
.ob-selectwrap select option{background:var(--ob-panel-solid);color:var(--ob-ink)}
.ob-selectwrap__chevron{position:absolute;right:9px;top:50%;translate:0 -50%;color:var(--ob-ink-3);pointer-events:none;display:inline-flex}

.ob-filterbar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.ob-filterbar__chips{display:flex;gap:6px;flex-wrap:wrap}
.ob-chip{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 10px;border-radius:9px;border:1px solid var(--ob-border);background:transparent;color:var(--ob-ink-2);font:550 10.5px var(--ob-font);cursor:pointer;transition:all .15s ease;white-space:nowrap}
.ob-chip:hover{background:var(--ob-hover);color:var(--ob-ink);border-color:var(--ob-border-2)}
.ob-chip.is-active{background:var(--ob-panel-3);color:var(--ob-ink);border-color:var(--ob-border-strong);box-shadow:0 6px 18px -12px rgba(0,0,0,.5),inset 0 1px 0 var(--ob-sheen)}
.ob-chip.is-active.is-mint{background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 38%,transparent);color:var(--ob-mint)}
.ob-chip.is-active.is-cyan{background:var(--ob-cyan-soft);border-color:color-mix(in srgb,var(--ob-cyan) 38%,transparent);color:var(--ob-cyan)}
.ob-chip.is-active.is-amber{background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 38%,transparent);color:var(--ob-amber)}
.ob-chip__count{display:inline-grid;place-items:center;min-width:17px;height:17px;padding:0 4px;border-radius:6px;background:var(--ob-hover);font:650 10px var(--ob-mono);color:var(--ob-ink-2);font-variant-numeric:tabular-nums}
.ob-chip.is-active .ob-chip__count{background:color-mix(in srgb,currentColor 15%,transparent);color:inherit}
.ob-filterbar__meta{font-size:10px;color:var(--ob-ink-3);display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}
.ob-filterbar__meta b{color:var(--ob-ink-2);font-weight:650;font-variant-numeric:tabular-nums}

.ob-stdgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(272px,1fr));gap:13px;align-items:stretch}
.ob-stdcard{--lane:var(--ob-ink-2);--lane-soft:var(--ob-panel-2);position:relative;isolation:isolate;display:flex;flex-direction:column;min-width:0;padding:16px 16px 13px;border-radius:18px;border:1px solid var(--ob-border);background:linear-gradient(168deg,color-mix(in srgb,var(--ob-panel-solid) 84%,transparent),color-mix(in srgb,var(--ob-panel) 62%,transparent));box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen);backdrop-filter:blur(14px);overflow:hidden;transition:transform .2s cubic-bezier(.2,.8,.2,1),border-color .2s ease,box-shadow .2s ease;animation:ob-rise .42s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0) * 32ms)}
.ob-stdcard::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:linear-gradient(180deg,var(--lane),transparent 85%);opacity:.85;z-index:2}
.ob-stdcard::after{content:"";position:absolute;right:-52px;top:-64px;width:170px;height:170px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--lane) 16%,transparent),transparent 72%);pointer-events:none;z-index:-1;transition:opacity .2s ease}
.ob-stdcard.is-mint{--lane:var(--ob-mint);--lane-soft:var(--ob-mint-soft)}
.ob-stdcard.is-cyan{--lane:var(--ob-cyan);--lane-soft:var(--ob-cyan-soft)}
.ob-stdcard.is-amber{--lane:var(--ob-amber);--lane-soft:var(--ob-amber-soft)}
.ob-stdcard:hover{transform:translateY(-3px);border-color:color-mix(in srgb,var(--lane) 34%,var(--ob-border-2));box-shadow:0 30px 56px -34px rgba(0,0,0,.8),inset 0 1px 0 var(--ob-sheen)}
.ob-stdcard.is-disabled{opacity:.6}
.ob-stdcard.is-disabled:hover{opacity:.82}
.ob-stdcard__top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px}
.ob-stdcard__meta{display:inline-flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap}
.ob-stdcard__no{font:650 10px var(--ob-mono);letter-spacing:.11em;color:var(--lane);white-space:nowrap}
.ob-stdcard__cat{display:inline-flex;align-items:center;height:19px;padding:0 6px;border-radius:5px;background:var(--lane-soft);color:var(--lane);font:600 10px var(--ob-font);white-space:nowrap;max-width:120px;overflow:hidden;text-overflow:ellipsis}
.ob-stdcard__controls{display:inline-flex;align-items:center;gap:6px;flex:none}
.ob-stdcard__title{margin:0 0 5px;font-size:15px;font-weight:690;letter-spacing:-.02em;line-height:1.35;color:var(--ob-ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ob-stdcard__summary{margin:0 0 10px;font-size:11px;line-height:1.7;color:var(--ob-ink-2);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;min-height:0}
.ob-stdcard__rule{position:relative;margin:auto 0 10px;padding:9px 10px 9px 12px;border-radius:10px;background:color-mix(in srgb,var(--lane-soft) 70%,var(--ob-input));border:1px solid color-mix(in srgb,var(--lane) 15%,transparent);display:flex;gap:8px;align-items:flex-start}
.ob-stdcard__rule-tag{flex:none;margin-top:1px;font:700 10px var(--ob-mono);letter-spacing:.12em;color:var(--lane);border:1px solid color-mix(in srgb,var(--lane) 34%,transparent);border-radius:4px;padding:2px 4px;line-height:1.2}
.ob-stdcard__rule p{margin:0;font-size:10.5px;line-height:1.68;color:var(--ob-ink);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.ob-stdcard__rule p::before{content:"“";color:var(--lane);font-weight:700;margin-right:1px}
.ob-stdcard__rule p::after{content:"”";color:var(--lane);font-weight:700;margin-left:1px}
.ob-stdcard__bottom{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:9px}
.ob-stdcard__dot{color:var(--ob-ink-4);font-weight:700}
.ob-stdcard__tags{display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap;min-width:0}
.ob-stdcard__foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:10px;border-top:1px dashed var(--ob-border);margin-top:0}
.ob-stdcard__foot>*{min-width:0}
.ob-owner{display:inline-flex;align-items:center;gap:6px;min-width:0}
.ob-avatar{display:inline-grid;place-items:center;width:21px;height:21px;border-radius:7px;background:linear-gradient(140deg,var(--ob-panel-3),var(--ob-panel-2));border:1px solid var(--ob-border-2);font:700 10px var(--ob-font);color:var(--ob-ink-2);text-transform:uppercase;flex:none}
.ob-owner>div{display:inline-flex;align-items:center;gap:5px;min-width:0;font-size:10px;color:var(--ob-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-owner__name{color:var(--ob-ink-2);font-weight:600;overflow:hidden;text-overflow:ellipsis}
.ob-owner__dot{width:2px;height:2px;border-radius:50%;background:var(--ob-ink-4);flex:none}
.ob-owner__time{overflow:hidden;text-overflow:ellipsis}
.ob-stdcard__open{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 8px;border-radius:8px;border:1px solid transparent;background:transparent;color:var(--ob-ink-2);font:600 10px var(--ob-font);cursor:pointer;white-space:nowrap;transition:all .15s ease;flex:none}
.ob-stdcard__open:hover{background:var(--lane-soft);color:var(--lane);border-color:color-mix(in srgb,var(--lane) 26%,transparent)}
.ob-stdcard__open .ob-chevron{transition:transform .15s ease}
.ob-stdcard__open:hover .ob-chevron{transform:translateX(2px)}
.ob-stdcard__foot .ob-chevron{display:none}
.ob-mark{padding:1px 2px;border-radius:3px;background:var(--ob-mint-soft);color:var(--ob-mint);box-shadow:inset 0 -1px 0 color-mix(in srgb,var(--ob-mint) 35%,transparent)}
.ob-listfoot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:2px 2px 0;font-size:10px;color:var(--ob-ink-3)}
.ob-listfoot b{color:var(--ob-ink-2);font-weight:650}
.ob-listfoot button{background:transparent;border:0;color:var(--ob-ink-3);font:550 10px var(--ob-font);cursor:pointer;display:inline-flex;align-items:center;gap:5px;padding:4px 6px;border-radius:7px}
.ob-listfoot button:hover{color:var(--ob-ink);background:var(--ob-hover)}
.ob-stdcard__controls .ob-toggle{transform:scale(.92);transform-origin:right center}
.ob-stdcard__controls .ob-tag{height:20px;font-size:10px;padding:0 6px}

/* ============================================================
   ACTIVITY TIMELINE
   ============================================================ */
.ob-activity-stats{display:flex;gap:10px;flex-wrap:wrap}
.ob-activity-stat{flex:0 0 auto;display:flex;flex-direction:column;gap:4px;padding:12px 14px 11px;min-width:118px;border-radius:15px;border:1px solid var(--ob-border);background:linear-gradient(165deg,color-mix(in srgb,var(--ob-panel-solid) 82%,transparent),color-mix(in srgb,var(--ob-panel) 60%,transparent));box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen);backdrop-filter:blur(12px)}
.ob-activity-stat>span{font-size:10px;color:var(--ob-ink-3);letter-spacing:.02em}
.ob-activity-stat>strong{font-size:23px;font-weight:750;letter-spacing:-.04em;line-height:1.12;color:var(--ob-ink);font-variant-numeric:tabular-nums}
.ob-activity-stat>strong small{font-size:10px;font-weight:550;color:var(--ob-ink-3);letter-spacing:0;margin-left:3px}
.ob-activity-stat>small{font-size:10px;color:var(--ob-ink-4);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:190px}
.ob-activity-stat--grow{flex:1 1 280px;min-width:240px}
.ob-activity-stat__repo{display:flex;align-items:center;gap:8px;min-width:0;margin-top:2px}
.ob-activity-stat__repo strong{font-size:13px;font-weight:680;letter-spacing:-.01em;color:var(--ob-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-activity-stat__repo span{font:500 10px var(--ob-mono);color:var(--ob-ink-3);display:inline-flex;align-items:center;gap:4px;white-space:nowrap;flex:none}
.ob-activity-stat__icon{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:9px;flex:none;border:1px solid transparent}
.ob-activity-stat__icon.is-mint{background:var(--ob-mint-soft);color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 20%,transparent)}
.ob-activity-stat__icon.is-cyan{background:var(--ob-cyan-soft);color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 20%,transparent)}
.ob-activity-stat__icon.is-amber{background:var(--ob-amber-soft);color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 20%,transparent)}
.ob-activity-stat__icon.is-rose{background:var(--ob-rose-soft);color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 20%,transparent)}
.ob-activity-stat__icon.is-violet{background:var(--ob-violet-soft);color:var(--ob-violet);border-color:color-mix(in srgb,var(--ob-violet) 20%,transparent)}
.ob-activity-card{padding:16px 18px 14px;border-radius:20px;border:1px solid var(--ob-border);background:linear-gradient(170deg,color-mix(in srgb,var(--ob-panel-solid) 80%,transparent),color-mix(in srgb,var(--ob-panel) 56%,transparent));box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen);backdrop-filter:blur(14px);animation:ob-rise .42s cubic-bezier(.2,.8,.2,1) both}
.ob-activity-card__bar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-bottom:13px;border-bottom:1px solid var(--ob-border)}
.ob-activity-filters{display:flex;align-items:center;gap:4px;flex-wrap:wrap}
.ob-activity-filter{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 9px;border-radius:8px;border:1px solid transparent;background:transparent;color:var(--ob-ink-2);font:550 10px var(--ob-font);cursor:pointer;transition:all .15s ease}
.ob-activity-filter:hover{background:var(--ob-hover);color:var(--ob-ink)}
.ob-activity-filter.is-active{background:var(--ob-panel-3);border-color:var(--ob-border-2);color:var(--ob-ink);box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-activity-filter i{width:5px;height:5px;border-radius:50%;flex:none}
.ob-activity-filter i.is-mint{background:var(--ob-mint)}
.ob-activity-filter i.is-cyan{background:var(--ob-cyan)}
.ob-activity-filter i.is-amber{background:var(--ob-amber)}
.ob-activity-filter i.is-rose{background:var(--ob-rose)}
.ob-activity-filter i.is-violet{background:var(--ob-violet)}
.ob-activity-filter i.is-neutral{background:var(--ob-ink-3)}
.ob-activity-filter span{font:650 10px var(--ob-mono);color:var(--ob-ink-3)}
.ob-activity-filter em{font-style:normal;font-size:10px;color:var(--ob-ink-3)}
.ob-activity-card__bar .ob-activity-card__hint{font-size:10px;color:var(--ob-ink-3);display:inline-flex;align-items:center;gap:5px}
.ob-activity-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:52px 20px;text-align:center}
.ob-activity-empty__icon{display:grid;place-items:center;width:44px;height:44px;border-radius:14px;background:var(--ob-panel-2);color:var(--ob-ink-3);margin-bottom:4px;border:1px solid var(--ob-border)}
.ob-activity-empty strong{font-size:13px;font-weight:650;color:var(--ob-ink)}
.ob-activity-empty p{margin:0;font-size:10.5px;color:var(--ob-ink-3);max-width:320px;line-height:1.7}
.ob-timeline{display:flex;flex-direction:column;gap:15px;padding-top:16px}
.ob-timeline-day{display:flex;flex-direction:column;gap:7px}
.ob-timeline-day__head{display:flex;align-items:center;gap:8px;padding:0 2px}
.ob-timeline-day__label{font:650 10px var(--ob-mono);letter-spacing:.08em;color:var(--ob-ink-3);white-space:nowrap}
.ob-timeline-day__line{flex:1;height:1px;background:linear-gradient(90deg,var(--ob-border),transparent)}
.ob-timeline-day__count{font:600 10px var(--ob-mono);color:var(--ob-ink-4);white-space:nowrap}
.ob-timeline-day__items{display:flex;flex-direction:column;gap:2px;position:relative}
.ob-timeline-row{position:relative;display:flex;gap:11px;padding:8px 8px 8px 4px;border-radius:11px;transition:background .15s ease}
.ob-timeline-row:hover{background:var(--ob-hover)}
.ob-timeline-row__marker{position:relative;flex:none;width:22px;height:22px;margin-top:2px;border-radius:8px;display:grid;place-items:center;background:var(--ob-panel-2);border:1px solid var(--ob-border);color:var(--ob-ink-3)}
.ob-timeline-row__marker::before{content:"";position:absolute;left:50%;top:-11px;bottom:-13px;width:1px;background:var(--ob-border);translate:-50% 0;z-index:-1}
.ob-timeline-row:first-child .ob-timeline-row__marker::before{top:50%}
.ob-timeline-row:last-child .ob-timeline-row__marker::before{bottom:50%}
.ob-timeline-row__marker.is-mint{background:var(--ob-mint-soft);color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 28%,transparent)}
.ob-timeline-row__marker.is-cyan{background:var(--ob-cyan-soft);color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 28%,transparent)}
.ob-timeline-row__marker.is-amber{background:var(--ob-amber-soft);color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 28%,transparent)}
.ob-timeline-row__marker.is-rose{background:var(--ob-rose-soft);color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 28%,transparent)}
.ob-timeline-row__marker.is-violet{background:var(--ob-violet-soft);color:var(--ob-violet);border-color:color-mix(in srgb,var(--ob-violet) 28%,transparent)}
.ob-timeline-row.is-rose .ob-timeline-row__marker{background:var(--ob-rose-soft);color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 34%,transparent)}
.ob-timeline-row__body{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.ob-timeline-row__top{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.ob-timeline-row__kind{display:inline-flex;align-items:center;gap:5px;font-size:10px;font-weight:650;color:var(--ob-ink-2)}
.ob-timeline-row__kind.is-mint{color:var(--ob-mint)}
.ob-timeline-row__kind.is-cyan{color:var(--ob-cyan)}
.ob-timeline-row__kind.is-amber{color:var(--ob-amber)}
.ob-timeline-row__kind.is-rose{color:var(--ob-rose)}
.ob-timeline-row__kind.is-violet{color:var(--ob-violet)}
.ob-timeline-row__kind.is-neutral{color:var(--ob-ink-3)}
.ob-timeline-row__top time{font:500 10px var(--ob-mono);color:var(--ob-ink-3);margin-left:auto;white-space:nowrap}
.ob-timeline-row__rel{font-size:10px;color:var(--ob-ink-4);white-space:nowrap;min-width:52px;text-align:right}
.ob-timeline-row__message{margin:0;font-size:11.5px;line-height:1.6;color:var(--ob-ink);word-break:break-word}
.ob-timeline-row__meta{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-top:3px}
.ob-mini-chip{display:inline-flex;align-items:center;height:19px;padding:0 6px;border-radius:5px;font:600 10px var(--ob-font);border:1px solid var(--ob-border);color:var(--ob-ink-2);background:var(--ob-panel-2);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-mini-chip.is-mint{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent);background:var(--ob-mint-soft)}
.ob-mini-chip.is-cyan{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 22%,transparent);background:var(--ob-cyan-soft)}
.ob-mini-chip.is-amber{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 22%,transparent);background:var(--ob-amber-soft)}
.ob-mini-chip.is-rose{color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 22%,transparent);background:var(--ob-rose-soft)}
.ob-mini-chip.is-violet{color:var(--ob-violet);border-color:color-mix(in srgb,var(--ob-violet) 22%,transparent);background:var(--ob-violet-soft)}
.ob-timeline-row__more{display:inline-flex;align-items:center;gap:3px;height:21px;padding:0 5px;border:0;border-radius:6px;background:transparent;color:var(--ob-ink-3);font:550 10px var(--ob-font);cursor:pointer;margin-left:auto}
.ob-timeline-row__more:hover{background:var(--ob-hover);color:var(--ob-ink)}
.ob-timeline-row__more .ob-chevron{transition:transform .18s ease}
.ob-timeline-row.is-open .ob-timeline-row__more .ob-chevron{transform:rotate(90deg)}
.ob-timeline-row__detail{display:flex;flex-direction:column;gap:6px;margin-top:7px;padding:9px 10px;border-radius:10px;border:1px dashed var(--ob-border);background:color-mix(in srgb,var(--ob-input) 72%,transparent);animation:ob-fade .22s ease both;overflow-wrap:anywhere}
.ob-timeline-row__detail .ob-timeline-row__hint{font-size:10px;line-height:1.65;color:var(--ob-ink-3)}
.ob-timeline-row__ids{display:flex; align-items:center;gap:5px;flex-wrap:wrap}
.ob-timeline-row__ids>span{font-size:10px;color:var(--ob-ink-4);letter-spacing:.03em;margin-right:1px}
.ob-timeline-row__ids code{font:550 10px/1.5 var(--ob-mono);padding:2px 5px;border-radius:5px;background:var(--ob-panel-2);color:var(--ob-ink-2);border:1px solid var(--ob-border);word-break:break-all}
.ob-activity-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:13px;padding-top:11px;border-top:1px dashed var(--ob-border);font-size:10px;color:var(--ob-ink-3)}
.ob-activity-foot code{font:500 10px var(--ob-mono);color:var(--ob-ink-2);background:var(--ob-panel-2);padding:2px 5px;border-radius:5px;border:1px solid var(--ob-border)}
@container ob (max-width:640px){
  .ob-activity-stat{flex:1 1 calc(50% - 5px)}
  .ob-activity-stat--grow{flex-basis:100%}
  .ob-stdgrid{grid-template-columns:1fr}
  .ob-timeline-row__rel{display:none}
}
`;

// src/client/styles-authoring.js
var authoring = String.raw`
/* ---------- page head ---------- */
.ob-authoring{min-width:0}
.ob-authoring__head{align-items:flex-end}
.ob-authoring__headcopy{min-width:0}
.ob-authoring__stats{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding-bottom:3px}
.ob-authoring__pipeline{position:relative;overflow:hidden;border:1px solid var(--ob-border);border-radius:var(--ob-radius);padding:14px 15px 11px;background:linear-gradient(135deg,color-mix(in srgb,var(--ob-mint) 7%,var(--ob-panel-solid)),color-mix(in srgb,var(--ob-cyan) 5%,var(--ob-panel)) 58%,var(--ob-panel-solid));box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen)}
.ob-authoring__pipeline::before{content:"";position:absolute;inset:0;background-image:linear-gradient(var(--ob-grid-line) 1px,transparent 1px),linear-gradient(90deg,var(--ob-grid-line) 1px,transparent 1px);background-size:34px 34px;mask-image:linear-gradient(90deg,transparent,#000 18%,#000 82%,transparent);pointer-events:none}
.ob-authoring__flow{position:relative;z-index:1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
.ob-step{position:relative;display:flex;align-items:flex-start;gap:9px;min-width:0;padding:10px 10px 9px;border-radius:14px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 82%,transparent);transition:border-color .2s ease,background .2s ease,transform .2s ease,box-shadow .2s ease}
.ob-step:not(:last-child)::after{content:"";position:absolute;right:-8px;top:50%;width:6px;height:6px;border-top:1.5px solid var(--ob-border-strong);border-right:1.5px solid var(--ob-border-strong);transform:translateY(-50%) rotate(45deg);z-index:2;pointer-events:none}
.ob-step__num{position:absolute;top:8px;right:9px;font:700 9px/1 var(--ob-mono);color:var(--ob-ink-4);letter-spacing:.08em}
.ob-step__icon{display:inline-grid;place-items:center;width:34px;height:34px;flex:none;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-3);transition:all .2s ease}
.ob-step__copy{display:flex;flex-direction:column;min-width:0;gap:1px;padding-right:10px}
.ob-step__eyebrow{font-size:8px;font-weight:750;letter-spacing:.16em;color:var(--ob-ink-4);line-height:1.4}
.ob-step__title{font-size:12px;font-weight:700;letter-spacing:-.005em;line-height:1.35;color:var(--ob-ink-2)}
.ob-step__desc{font-size:10px;line-height:1.45;color:var(--ob-ink-3);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ob-step__now{position:absolute;top:7px;right:7px;display:inline-flex;align-items:center;height:17px;padding:0 6px;border-radius:6px;background:var(--ob-mint-soft);border:1px solid color-mix(in srgb,var(--ob-mint) 28%,transparent);color:var(--ob-mint);font-size:8.5px;font-weight:700;letter-spacing:.04em;white-space:nowrap}
.ob-step.is-done{border-color:color-mix(in srgb,var(--ob-mint) 18%,var(--ob-border));background:color-mix(in srgb,var(--ob-mint) 5%,var(--ob-panel-2))}
.ob-step.is-done .ob-step__icon{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 28%,transparent);background:var(--ob-mint-soft)}
.ob-step.is-done .ob-step__title{color:var(--ob-ink)}
.ob-step.is-current{border-color:color-mix(in srgb,var(--ob-mint) 42%,transparent);background:linear-gradient(145deg,color-mix(in srgb,var(--ob-mint) 14%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-cyan) 7%,var(--ob-panel-2)));box-shadow:0 14px 34px -22px color-mix(in srgb,var(--ob-mint) 70%,transparent),inset 0 1px 0 var(--ob-sheen);transform:translateY(-1px)}
.ob-step.is-current .ob-step__icon{color:#04231d;border-color:transparent;background:linear-gradient(140deg,#a7f7c8,#6ff2d2 52%,#55d9ff);box-shadow:0 8px 18px -10px color-mix(in srgb,var(--ob-mint) 75%,transparent)}
.ob-step.is-current .ob-step__title{color:var(--ob-ink)}
.ob-step.is-current .ob-step__eyebrow{color:var(--ob-mint)}
.ob-step.is-upcoming{opacity:.74}
.ob-authoring__flowfoot{position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 3px 1px;font-size:10px;color:var(--ob-ink-3)}
.ob-authoring__flowfoot>span{display:inline-flex;align-items:center;gap:5px;min-width:0}
.ob-authoring__flowfoot .ob-icon{color:var(--ob-mint);opacity:.85}
.ob-authoring__flowfoot code{font-size:10px;color:var(--ob-ink-2);letter-spacing:-.01em}

/* ---------- draft shelf ---------- */
.ob-draftshelf{padding:17px 18px 14px;background:linear-gradient(165deg,color-mix(in srgb,var(--ob-panel-solid) 92%,transparent),color-mix(in srgb,var(--ob-panel) 76%,transparent))}
.ob-draftshelf__head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:11px}
.ob-draftshelf__head>div:first-child{min-width:0;flex:1 1 320px}
.ob-draftshelf__title{font-size:16px;font-weight:720;letter-spacing:-.018em;line-height:1.3}
.ob-draftshelf__desc{font-size:11px;line-height:1.6;color:var(--ob-ink-3);margin-top:3px;max-width:560px}
.ob-draftshelf__actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.ob-draftshelf__filters{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:11px}
.ob-chip--draft{height:29px;padding:0 9px;font-size:10.5px}
.ob-draftshelf__limit{display:inline-flex;align-items:center;gap:4px;margin-left:4px;font-size:10px;color:var(--ob-amber)}
.ob-draftshelf__rail{display:flex;align-items:stretch;gap:9px;overflow-x:auto;overflow-y:hidden;padding:3px 2px 8px;scroll-snap-type:x proximity;scrollbar-width:thin}
.ob-draftcard{position:relative;flex:1 0 248px;max-width:340px;min-width:0;display:flex;flex-direction:column;text-align:left;gap:4px;padding:11px 12px 9px;border-radius:14px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 74%,transparent);color:var(--ob-ink);scroll-snap-align:start;transition:transform .18s ease,border-color .18s ease,background .18s ease,box-shadow .18s ease;overflow:hidden}
.ob-draftcard::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:transparent;transition:background .18s ease}
.ob-draftcard:hover:not(:disabled){border-color:var(--ob-border-strong);background:var(--ob-panel-3);transform:translateY(-1px)}
.ob-draftcard.is-active{border-color:color-mix(in srgb,var(--ob-mint) 38%,transparent);background:linear-gradient(150deg,color-mix(in srgb,var(--ob-mint) 11%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-cyan) 6%,var(--ob-panel-2)));box-shadow:0 16px 32px -24px color-mix(in srgb,var(--ob-mint) 70%,transparent),inset 0 1px 0 var(--ob-sheen)}
.ob-draftcard.is-active::before{background:linear-gradient(180deg,var(--ob-mint),var(--ob-cyan))}
.ob-draftcard:disabled{opacity:.62}
.ob-draftcard__top{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}
.ob-draftcard__time{font-size:9.5px;color:var(--ob-ink-4);white-space:nowrap}
.ob-draftstate{display:inline-flex;align-items:center;gap:5px;height:21px;padding:0 7px;border-radius:6px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font-size:9.5px;font-weight:650;letter-spacing:.01em;color:var(--ob-ink-2);white-space:nowrap;line-height:1}
.ob-draftstate__dot{width:5px;height:5px;border-radius:50%;background:currentColor;flex:none;box-shadow:0 0 6px color-mix(in srgb,currentColor 55%,transparent)}
.ob-draftstate.is-cyan{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 24%,transparent);background:var(--ob-cyan-soft)}
.ob-draftstate.is-amber{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 24%,transparent);background:var(--ob-amber-soft)}
.ob-draftstate.is-mint{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 24%,transparent);background:var(--ob-mint-soft)}
.ob-draftstate.is-rose{color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 24%,transparent);background:var(--ob-rose-soft)}
.ob-draftcard__title{font-size:13px;font-weight:650;line-height:1.4;letter-spacing:-.008em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
.ob-draftcard__meta{display:flex;align-items:center;gap:5px;min-width:0;font-size:10px;color:var(--ob-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-draftcard__meta code{font-size:10px;color:var(--ob-ink-2);background:var(--ob-input);border:1px solid var(--ob-border);padding:1px 4px;border-radius:5px;overflow:hidden;text-overflow:ellipsis;max-width:60%}
.ob-draftcard__foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px;padding-top:7px;border-top:1px dashed var(--ob-border);min-width:0}
.ob-draftcard__signal{display:inline-flex;align-items:center;gap:5px;min-width:0;font-size:9.5px;color:var(--ob-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-draftcard__sigdot{width:5px;height:5px;border-radius:50%;flex:none;background:var(--ob-ink-3)}
.ob-draftcard__sigdot.is-cyan{background:var(--ob-cyan);box-shadow:0 0 6px color-mix(in srgb,var(--ob-cyan) 60%,transparent)}
.ob-draftcard__sigdot.is-amber{background:var(--ob-amber);box-shadow:0 0 6px color-mix(in srgb,var(--ob-amber) 55%,transparent)}
.ob-draftcard__sigdot.is-mint{background:var(--ob-mint);box-shadow:0 0 6px color-mix(in srgb,var(--ob-mint) 60%,transparent)}
.ob-draftcard__sigdot.is-rose{background:var(--ob-rose);box-shadow:0 0 6px color-mix(in srgb,var(--ob-rose) 55%,transparent)}
.ob-draftcard.has-dirty .ob-draftcard__signal{color:var(--ob-amber)}
.ob-draftcard__arrow{display:inline-grid;place-items:center;width:22px;height:22px;flex:none;border-radius:7px;color:var(--ob-ink-3);transition:all .16s ease}
.ob-draftcard:hover .ob-draftcard__arrow{background:var(--ob-panel-2);color:var(--ob-ink)}
.ob-draftcard.is-active .ob-draftcard__arrow{background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-draftshelf__empty{display:flex;align-items:center;gap:12px;padding:14px;border:1px dashed var(--ob-border-2);border-radius:14px;background:color-mix(in srgb,var(--ob-panel-2) 50%,transparent)}
.ob-draftshelf__emptyicon{display:inline-grid;place-items:center;width:40px;height:40px;flex:none;border-radius:12px;background:var(--ob-mint-soft);border:1px solid color-mix(in srgb,var(--ob-mint) 20%,transparent);color:var(--ob-mint)}
.ob-draftshelf__empty strong{display:block;font-size:12px;font-weight:650;margin-bottom:2px}
.ob-draftshelf__empty p{font-size:10.5px;line-height:1.6;color:var(--ob-ink-3);max-width:640px}
.ob-draftshelf__filterempty{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:12px 13px;border:1px dashed var(--ob-border);border-radius:12px;font-size:11px;color:var(--ob-ink-3)}
.ob-draftshelf__note{display:flex;align-items:center;gap:5px;margin-top:8px;font-size:10px;color:var(--ob-ink-3)}

/* ---------- composer ---------- */
.ob-composer{padding:19px 20px 14px;overflow:hidden;background:linear-gradient(160deg,color-mix(in srgb,var(--ob-violet) 6%,var(--ob-panel-solid)),color-mix(in srgb,var(--ob-cyan) 5%,var(--ob-panel)) 60%,var(--ob-panel-solid))}
.ob-composer::before{content:"";position:absolute;right:-80px;top:-110px;width:260px;height:260px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--ob-cyan) 16%,transparent),transparent);pointer-events:none}
.ob-composer__head{position:relative;z-index:1;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:11px}
.ob-composer__head>div:first-child{min-width:0;flex:1 1 340px}
.ob-composer__title{font-size:18px;font-weight:730;letter-spacing:-.02em;line-height:1.3}
.ob-composer__desc{font-size:11.5px;line-height:1.65;color:var(--ob-ink-2);margin-top:4px;max-width:650px}
.ob-composer__tabs{position:relative;z-index:1;display:inline-flex;align-items:center;gap:3px;flex-wrap:wrap;padding:3px;border:1px solid var(--ob-border);border-radius:11px;background:var(--ob-input);margin-bottom:12px}
.ob-composer__tab{display:inline-flex;align-items:center;gap:6px;height:31px;padding:0 10px;border:0;border-radius:8px;background:transparent;color:var(--ob-ink-2);font-size:11px;font-weight:600;transition:all .16s ease;white-space:nowrap}
.ob-composer__tab:hover:not(:disabled){color:var(--ob-ink);background:var(--ob-hover)}
.ob-composer__tab.is-active{background:var(--ob-panel-3);color:var(--ob-ink);box-shadow:0 4px 12px -8px rgba(0,0,0,.5),inset 0 1px 0 var(--ob-sheen)}
.ob-composer__tab.is-active .ob-icon{color:var(--ob-mint)}
.ob-composer__tab>span{font-size:9.5px;font-weight:500;color:var(--ob-ink-4);margin-left:1px}
.ob-composer__tab:disabled{opacity:.55}
.ob-templates{position:relative;z-index:1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
.ob-template{position:relative;display:flex;flex-direction:column;align-items:stretch;text-align:left;gap:9px;min-width:0;min-height:178px;padding:13px 13px 11px;border-radius:16px;border:1px solid var(--ob-border);background:linear-gradient(160deg,color-mix(in srgb,var(--tone) 8%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-panel-2) 86%,transparent));color:var(--ob-ink);overflow:hidden;transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}
.ob-template.is-mint{--tone:var(--ob-mint);--tone-soft:var(--ob-mint-soft)}
.ob-template.is-cyan{--tone:var(--ob-cyan);--tone-soft:var(--ob-cyan-soft)}
.ob-template.is-amber{--tone:var(--ob-amber);--tone-soft:var(--ob-amber-soft)}
.ob-template.is-violet{--tone:var(--ob-violet);--tone-soft:var(--ob-violet-soft)}
.ob-template::after{content:"";position:absolute;right:-36px;bottom:-44px;width:120px;height:120px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--tone) 17%,transparent),transparent);pointer-events:none;transition:transform .25s ease}
.ob-template:hover:not(:disabled){transform:translateY(-2px);border-color:color-mix(in srgb,var(--tone) 42%,transparent);box-shadow:0 18px 34px -24px color-mix(in srgb,var(--tone) 65%,transparent)}
.ob-template:hover:not(:disabled)::after{transform:scale(1.22)}
.ob-template:disabled{opacity:.55}
.ob-template__icon{display:inline-grid;place-items:center;width:36px;height:36px;flex:none;border-radius:11px;border:1px solid color-mix(in srgb,var(--tone) 25%,transparent);background:var(--tone-soft);color:var(--tone)}
.ob-template__copy{display:flex;flex-direction:column;gap:2px;min-width:0}
.ob-template__kicker{font-size:8px;font-weight:750;letter-spacing:.15em;color:var(--tone);opacity:.9;line-height:1.4}
.ob-template__copy strong{font-size:13.5px;font-weight:680;letter-spacing:-.01em;line-height:1.35}
.ob-template__desc{font-size:10.5px;line-height:1.55;color:var(--ob-ink-3);margin-top:2px}
.ob-template__foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto;padding-top:8px;border-top:1px dashed var(--ob-border)}
.ob-template__badge{display:inline-flex;align-items:center;height:20px;padding:0 6px;border-radius:6px;border:1px solid color-mix(in srgb,var(--tone) 22%,transparent);background:var(--tone-soft);color:var(--tone);font-size:9px;font-weight:650;letter-spacing:.02em}
.ob-template__go{display:inline-grid;place-items:center;width:25px;height:25px;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2);transition:all .18s ease}
.ob-template:hover:not(:disabled) .ob-template__go{background:var(--tone);border-color:transparent;color:var(--ob-on-mint,var(--ob-bg));transform:translateX(2px)}
.ob-composer__note{position:relative;z-index:1;display:flex;align-items:flex-start;gap:6px;margin-top:11px;padding-top:10px;border-top:1px dashed var(--ob-border);font-size:10px;line-height:1.55;color:var(--ob-ink-3)}
.ob-composer__note .ob-icon{color:var(--ob-mint);margin-top:2px;flex:none}

/* ---------- revise existing ---------- */
.ob-revise{position:relative;z-index:1;display:flex;flex-direction:column;gap:9px}
.ob-revise__searchrow{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
.ob-revise__searchbox{flex:1 1 280px;height:37px}
.ob-revise__hint{font-size:10px;color:var(--ob-ink-3);white-space:nowrap}
.ob-revise__list{display:flex;flex-direction:column;gap:6px;max-height:300px;overflow-y:auto;padding-right:2px}
.ob-revise__row{display:flex;align-items:center;gap:9px;padding:8px 9px;border-radius:12px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 72%,transparent);transition:border-color .16s ease,background .16s ease}
.ob-revise__row:hover{border-color:var(--ob-border-2);background:var(--ob-panel-2)}
.ob-revise__glyph{display:inline-grid;place-items:center;width:32px;height:32px;flex:none;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-input)}
.ob-revise__glyph.is-mint{color:var(--ob-mint);background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent)}
.ob-revise__glyph.is-cyan{color:var(--ob-cyan);background:var(--ob-cyan-soft);border-color:color-mix(in srgb,var(--ob-cyan) 22%,transparent)}
.ob-revise__glyph.is-amber{color:var(--ob-amber);background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 22%,transparent)}
.ob-revise__info{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.ob-revise__info strong{font-size:12px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-revise__info>span{display:flex;align-items:center;gap:4px;flex-wrap:wrap;font-size:9.5px;color:var(--ob-ink-3);min-width:0}
.ob-revise__info code{font-size:9.5px;color:var(--ob-ink-2);background:var(--ob-input);border:1px solid var(--ob-border);padding:0 4px;border-radius:4px}
.ob-revise__actions{display:flex;align-items:center;gap:5px;flex:none}
.ob-revise__none{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;text-align:center;padding:26px 14px;border:1px dashed var(--ob-border-2);border-radius:14px;color:var(--ob-ink-3);background:color-mix(in srgb,var(--ob-panel-2) 45%,transparent)}
.ob-revise__noneicon{display:inline-grid;place-items:center;width:42px;height:42px;border-radius:13px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-3);margin-bottom:4px}
.ob-revise__none strong{font-size:12px;font-weight:650;color:var(--ob-ink-2)}
.ob-revise__none p{font-size:10.5px;line-height:1.6;max-width:400px}

/* ---------- studio shell ---------- */
.ob-studio{padding:0;border-color:var(--ob-border-2);background:linear-gradient(170deg,color-mix(in srgb,var(--ob-panel-solid) 94%,transparent),color-mix(in srgb,var(--ob-panel) 82%,transparent));box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen)}
.ob-studio__bar{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:9px;flex-wrap:wrap;padding:10px 15px;border-bottom:1px solid var(--ob-border);border-radius:var(--ob-radius) var(--ob-radius) 0 0;background:color-mix(in srgb,var(--ob-panel-solid) 92%,transparent);backdrop-filter:blur(22px) saturate(1.25);-webkit-backdrop-filter:blur(22px) saturate(1.25);box-shadow:0 12px 28px -26px rgba(0,0,0,.8)}
.ob-studio__lead{display:flex;align-items:center;gap:7px;flex-wrap:wrap;min-width:0}
.ob-studio__saved{display:inline-flex;align-items:center;gap:4px;font-size:10px;color:var(--ob-ink-3);white-space:nowrap}
.ob-studio__saved .ob-icon{color:var(--ob-mint);opacity:.85}
.ob-studiodirty{display:inline-flex;align-items:center;gap:4px;height:21px;padding:0 6px;border-radius:6px;background:var(--ob-amber-soft);border:1px solid color-mix(in srgb,var(--ob-amber) 24%,transparent);color:var(--ob-amber);font-size:9.5px;font-weight:650;white-space:nowrap}
.ob-studiodirty__dot{width:5px;height:5px;border-radius:50%;background:var(--ob-amber);animation:ob-glow 1.8s ease-in-out infinite}
.ob-studio__modes{display:inline-flex;align-items:center;gap:2px;padding:2px;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-input)}
.ob-studio__mode{display:inline-flex;align-items:center;gap:5px;height:27px;padding:0 9px;border:0;border-radius:7px;background:transparent;color:var(--ob-ink-3);font-size:10.5px;font-weight:600;transition:all .16s ease}
.ob-studio__mode:hover:not(:disabled){color:var(--ob-ink);background:var(--ob-hover)}
.ob-studio__mode.is-active{background:var(--ob-panel-3);color:var(--ob-ink);box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-studio__mode.is-active .ob-icon{color:var(--ob-mint)}
.ob-studio__actions{margin-left:auto;display:flex;align-items:center;justify-content:flex-end;gap:5px;flex-wrap:wrap}
.ob-studio__delete{width:31px;height:31px;border-radius:9px}
.ob-studio__delete:hover:not(:disabled){background:var(--ob-rose-soft);color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 22%,transparent)}
.ob-studio__loading{display:flex;align-items:center;justify-content:center;gap:9px;padding:48px 20px;color:var(--ob-ink-3);font-size:12px}
.ob-studio__loading .ob-btn__spinner{color:var(--ob-mint)}
.ob-studio--loading{min-height:280px}
.ob-studio__confirm{display:flex;align-items:flex-start;gap:9px;flex-wrap:wrap;margin:11px 15px 0;padding:10px 11px;border-radius:12px;border:1px solid color-mix(in srgb,var(--ob-rose) 30%,transparent);background:color-mix(in srgb,var(--ob-rose) 8%,var(--ob-panel-2))}
.ob-studio__confirmicon{display:inline-grid;place-items:center;width:29px;height:29px;flex:none;border-radius:9px;background:var(--ob-rose-soft);color:var(--ob-rose)}
.ob-studio__confirmcopy{flex:1 1 220px;min-width:0}
.ob-studio__confirmcopy strong{font-size:11.5px;font-weight:650}
.ob-studio__confirmcopy p{font-size:10.5px;color:var(--ob-ink-2);line-height:1.55;margin-top:2px}
.ob-studio__confirmactions{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-left:auto}
.ob-studio__errors{display:flex;align-items:flex-start;gap:9px;flex-wrap:wrap;margin:11px 15px 0;padding:10px 12px;border-radius:12px;border:1px solid color-mix(in srgb,var(--ob-rose) 32%,transparent);background:color-mix(in srgb,var(--ob-rose) 8%,var(--ob-panel-2))}
.ob-studio__errorsglyph{display:inline-grid;place-items:center;width:30px;height:30px;flex:none;border-radius:9px;background:var(--ob-rose-soft);color:var(--ob-rose)}
.ob-studio__errorscopy{flex:1 1 260px;min-width:0}
.ob-studio__errorscopy strong{display:block;font-size:11.5px;font-weight:650;color:var(--ob-rose);margin-bottom:3px}
.ob-studio__errorscopy ul{display:flex;flex-direction:column;gap:3px}
.ob-studio__errorscopy li{font-size:10.5px;line-height:1.55;color:var(--ob-ink-2);display:flex;align-items:baseline;gap:5px;flex-wrap:wrap}
.ob-studio__errorscopy li>span{flex:none;font-size:9px;font-weight:650;color:var(--ob-rose);background:var(--ob-rose-soft);border:1px solid color-mix(in srgb,var(--ob-rose) 22%,transparent);border-radius:5px;padding:0 4px}
.ob-studio__errors .ob-btn{flex:none}

/* ---------- proposal state banner ---------- */
.ob-proposalbar{display:flex;align-items:flex-start;gap:10px;flex-wrap:wrap;margin:11px 15px 0;padding:11px 12px;border-radius:14px;border:1px solid var(--ob-border);background:var(--ob-panel-2)}
.ob-proposalbar__glyph{display:inline-grid;place-items:center;width:34px;height:34px;flex:none;border-radius:10px;background:var(--ob-panel-3);color:var(--ob-ink-2)}
.ob-proposalbar.is-open{border-color:color-mix(in srgb,var(--ob-amber) 28%,transparent);background:color-mix(in srgb,var(--ob-amber) 6%,var(--ob-panel-2))}
.ob-proposalbar.is-open .ob-proposalbar__glyph{background:var(--ob-amber-soft);color:var(--ob-amber)}
.ob-proposalbar.is-merged{border-color:color-mix(in srgb,var(--ob-mint) 28%,transparent);background:color-mix(in srgb,var(--ob-mint) 6%,var(--ob-panel-2))}
.ob-proposalbar.is-merged .ob-proposalbar__glyph{background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-proposalbar.is-closed{border-color:color-mix(in srgb,var(--ob-rose) 24%,transparent);background:color-mix(in srgb,var(--ob-rose) 5%,var(--ob-panel-2))}
.ob-proposalbar.is-closed .ob-proposalbar__glyph{background:var(--ob-rose-soft);color:var(--ob-rose)}
.ob-proposalbar__copy{flex:1 1 300px;min-width:0}
.ob-proposalbar__title{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.ob-proposalbar__title strong{font-size:12.5px;font-weight:680;letter-spacing:-.005em}
.ob-proposalbar__copy p{font-size:11px;line-height:1.6;color:var(--ob-ink-2);margin-top:3px}
.ob-proposalbar__meta{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-top:5px;font-size:9.5px;color:var(--ob-ink-3)}
.ob-proposalbar__meta code{font-size:9.5px;color:var(--ob-ink-2);background:var(--ob-input);border:1px solid var(--ob-border);border-radius:4px;padding:0 4px}
.ob-proposalbar__meta .ob-icon{color:var(--ob-ink-3)}
.ob-proposalbar__actions{display:flex;align-items:center;gap:5px;flex-wrap:wrap;flex:none}
.ob-proposalbar__actions .ob-btn{height:29px;font-size:10.5px}
.ob-proposalbar.is-open .ob-live-dot{background:var(--ob-amber);box-shadow:0 0 0 3px var(--ob-amber-soft)}

/* ---------- form primitives ---------- */
.ob-formfieldset{border:0;margin:0;padding:0;min-width:0}
.ob-formfieldset:disabled{opacity:.72}
.ob-studio__canvas{display:flex;flex-direction:column;gap:11px;padding:14px 15px}
.ob-formgrid{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,.88fr);gap:11px;align-items:start}
.ob-formcard{position:relative;display:flex;flex-direction:column;gap:12px;min-width:0;padding:15px 15px 14px;border-radius:16px;border:1px solid var(--ob-border);background:linear-gradient(170deg,color-mix(in srgb,var(--ob-panel-solid) 80%,transparent),color-mix(in srgb,var(--ob-panel) 66%,transparent));box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-formcard--identity{border-left:2px solid color-mix(in srgb,var(--ob-mint) 46%,transparent)}
.ob-formcard--activation{border-left:2px solid color-mix(in srgb,var(--ob-cyan) 46%,transparent)}
.ob-formcard--body{border-left:2px solid color-mix(in srgb,var(--ob-violet) 42%,transparent)}
.ob-formcard--checks{border-left:2px solid color-mix(in srgb,var(--ob-amber) 42%,transparent)}
.ob-formcard__head{display:flex;align-items:flex-start;gap:9px;min-width:0}
.ob-formcard__icon{display:inline-grid;place-items:center;width:32px;height:32px;flex:none;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-mint)}
.ob-formcard--activation .ob-formcard__icon{color:var(--ob-cyan)}
.ob-formcard--body .ob-formcard__icon{color:var(--ob-violet)}
.ob-formcard--checks .ob-formcard__icon{color:var(--ob-amber)}
.ob-formcard__head>div{min-width:0;flex:1}
.ob-formcard__head h3{font-size:13px;font-weight:680;letter-spacing:-.012em;line-height:1.35}
.ob-formcard__head p{font-size:10px;line-height:1.55;color:var(--ob-ink-3);margin-top:2px}
.ob-formcard__tag{flex:none;margin-left:auto;font-size:9px;font-weight:650;letter-spacing:.03em;color:var(--ob-mint);background:var(--ob-mint-soft);border:1px solid color-mix(in srgb,var(--ob-mint) 22%,transparent);padding:2px 5px;border-radius:5px;white-space:nowrap}
.ob-bodycount{flex:none;margin-left:auto;font:600 9.5px/1.4 var(--ob-mono);color:var(--ob-ink-3);white-space:nowrap;padding-top:3px}
.ob-field{display:flex;flex-direction:column;gap:5px;min-width:0}
.ob-field__label{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;font-size:11px;font-weight:650;line-height:1.4;color:var(--ob-ink);letter-spacing:.002em}
.ob-field__label>span{font-size:9.5px;font-weight:500;color:var(--ob-ink-3);letter-spacing:0}
.ob-field__help{font-size:9.5px;line-height:1.55;color:var(--ob-ink-3)}
.ob-field__help code{font-size:9.5px;padding:1px 4px;border-radius:4px;background:var(--ob-panel-2);border:1px solid var(--ob-border);color:var(--ob-mint)}
.ob-field__meta{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:9.5px;color:var(--ob-ink-4);margin-top:-1px}
.ob-fieldrow{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
.ob-authoring .ob-input{width:100%;height:37px;padding:0 10px;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink);font:500 12px/1.5 var(--ob-font);box-shadow:inset 0 1px 0 var(--ob-sheen);outline:none;transition:border-color .16s ease,box-shadow .16s ease,background .16s ease}
.ob-authoring .ob-input::placeholder{color:var(--ob-ink-4);opacity:.9}
.ob-authoring .ob-input:hover:not(:disabled){border-color:var(--ob-border-2)}
.ob-authoring .ob-input:focus{border-color:color-mix(in srgb,var(--ob-mint) 58%,transparent);box-shadow:0 0 0 3px var(--ob-mint-soft),inset 0 1px 0 var(--ob-sheen);background:var(--ob-input)}
.ob-authoring .ob-input[aria-invalid="true"],.ob-authoring .ob-input.is-invalid{border-color:color-mix(in srgb,var(--ob-rose) 62%,transparent);box-shadow:0 0 0 3px var(--ob-rose-soft)}
.ob-authoring .ob-input:disabled{opacity:.7;cursor:not-allowed}
.ob-authoring .ob-textarea{height:auto;min-height:68px;padding:8px 10px;line-height:1.65;resize:vertical}
.ob-authoring .ob-inputwrap{display:flex;align-items:center;min-width:0;height:37px;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-input);box-shadow:inset 0 1px 0 var(--ob-sheen);overflow:hidden;transition:border-color .16s ease,box-shadow .16s ease}
.ob-authoring .ob-inputwrap:hover{border-color:var(--ob-border-2)}
.ob-authoring .ob-inputwrap:focus-within{border-color:color-mix(in srgb,var(--ob-mint) 58%,transparent);box-shadow:0 0 0 3px var(--ob-mint-soft)}
.ob-authoring .ob-inputwrap.is-invalid{border-color:color-mix(in srgb,var(--ob-rose) 62%,transparent);box-shadow:0 0 0 3px var(--ob-rose-soft)}
.ob-inputwrap__prefix,.ob-inputwrap__suffix{flex:none;font:600 10.5px/1 var(--ob-mono);color:var(--ob-ink-3);padding:0 9px;white-space:nowrap}
.ob-inputwrap__prefix{padding-right:0}
.ob-inputwrap__suffix{padding-left:0;color:var(--ob-ink-4)}
.ob-inputwrap__input{flex:1;min-width:0;height:100%;padding:0 3px;border:0;outline:0;background:transparent;color:var(--ob-ink);font:600 12px/1.5 var(--ob-mono);letter-spacing:-.01em}
.ob-inputwrap__input::placeholder{color:var(--ob-ink-4);font-weight:500}
.ob-inputwrap--id .ob-inputwrap__input{font-size:11.5px;letter-spacing:-.005em}
.ob-tagpreview{display:flex;align-items:center;gap:5px;flex-wrap:wrap;min-height:23px}
.ob-fieldmessages{display:flex;flex-direction:column;gap:3px}
.ob-fieldmessage{display:flex;align-items:flex-start;gap:5px;font-size:10px;line-height:1.5;color:var(--ob-ink-2);margin:0}
.ob-fieldmessage .ob-icon{flex:none;margin-top:2px}
.ob-fieldmessage.is-error{color:var(--ob-rose)}
.ob-fieldmessage.is-warn{color:var(--ob-amber)}
.ob-field.is-soft .ob-field__label{color:var(--ob-ink-2)}
.ob-inline-note--soft{margin-bottom:0;background:var(--ob-input);border-color:var(--ob-border)}
.ob-softlist{display:flex;align-items:center;gap:5px;font-size:9.5px;color:var(--ob-ink-3);padding:6px 8px;border-radius:8px;background:var(--ob-input);border:1px dashed var(--ob-border)}
.ob-softlist span{display:inline-flex;align-items:center;gap:5px}

/* list editor */
.ob-listeditor{display:flex;flex-direction:column;gap:6px;min-width:0}
.ob-listeditor__empty{margin:0;padding:8px 10px;border:1px dashed var(--ob-border-2);border-radius:10px;font-size:10px;line-height:1.55;color:var(--ob-ink-3);background:color-mix(in srgb,var(--ob-input) 65%,transparent)}
.ob-listeditor__rows{display:flex;flex-direction:column;gap:5px}
.ob-listeditor__row{display:flex;align-items:center;gap:5px;min-width:0}
.ob-listeditor__num{flex:none;width:18px;text-align:right;font:600 9.5px/1 var(--ob-mono);color:var(--ob-ink-4)}
.ob-listeditor__input{flex:1;height:34px !important;font-size:11.5px !important}
.ob-listeditor__remove{width:29px;height:29px;border-radius:8px;color:var(--ob-ink-3);flex:none}
.ob-listeditor__remove:hover{background:var(--ob-rose-soft) !important;color:var(--ob-rose) !important;border-color:color-mix(in srgb,var(--ob-rose) 24%,transparent) !important}
.ob-listeditor__foot{display:flex;align-items:center;justify-content:space-between;gap:8px}
.ob-listeditor__add{color:var(--ob-mint) !important}
.ob-listeditor__add:hover:not(:disabled){background:var(--ob-mint-soft) !important}
.ob-listeditor__count{font:600 9.5px/1 var(--ob-mono);color:var(--ob-ink-4);white-space:nowrap}

/* activation + priority pickers */
.ob-actopts{display:flex;flex-direction:column;gap:5px}
.ob-actopt{position:relative;display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:8px 9px;border-radius:11px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 68%,transparent);color:var(--ob-ink);transition:border-color .16s ease,background .16s ease,box-shadow .16s ease}
.ob-actopt.is-mint{--tone:var(--ob-mint)}
.ob-actopt.is-cyan{--tone:var(--ob-cyan)}
.ob-actopt.is-amber{--tone:var(--ob-amber)}
.ob-actopt:hover{border-color:var(--ob-border-strong);background:var(--ob-panel-2)}
.ob-actopt.is-active{border-color:color-mix(in srgb,var(--tone) 44%,transparent);background:color-mix(in srgb,var(--tone) 9%,var(--ob-panel-2));box-shadow:inset 0 1px 0 var(--ob-sheen),0 10px 22px -20px color-mix(in srgb,var(--tone) 70%,transparent)}
.ob-actopt__radio{display:inline-grid;place-items:center;width:15px;height:15px;flex:none;border-radius:50%;border:1.5px solid var(--ob-border-strong);background:var(--ob-input);transition:all .16s ease}
.ob-actopt__radio i{display:block;width:7px;height:7px;border-radius:50%;background:var(--tone);opacity:0;transform:scale(.4);transition:all .16s ease}
.ob-actopt.is-active .ob-actopt__radio{border-color:var(--tone)}
.ob-actopt.is-active .ob-actopt__radio i{opacity:1;transform:scale(1)}
.ob-actopt__icon{display:inline-grid;place-items:center;width:28px;height:28px;flex:none;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-3);transition:all .16s ease}
.ob-actopt.is-active .ob-actopt__icon{color:var(--tone);background:color-mix(in srgb,var(--tone) 13%,transparent);border-color:color-mix(in srgb,var(--tone) 26%,transparent)}
.ob-actopt__copy{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1}
.ob-actopt__copy strong{font-size:11.5px;font-weight:650;line-height:1.35}
.ob-actopt__copy span{font-size:9.5px;line-height:1.45;color:var(--ob-ink-3)}
.ob-actopt.is-active .ob-actopt__copy strong{color:var(--tone)}
.ob-actopt__en{flex:none;font:650 8px/1 var(--ob-mono);letter-spacing:.12em;color:var(--ob-ink-4);white-space:nowrap}
.ob-priorityopts{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-priorityopt{display:inline-flex;align-items:center;gap:5px;height:29px;padding:0 9px;border-radius:9px;border:1px solid var(--ob-border);background:transparent;color:var(--ob-ink-2);font-size:10.5px;font-weight:600;transition:all .15s ease;white-space:nowrap}
.ob-priorityopt:hover{border-color:var(--ob-border-strong);background:var(--ob-hover);color:var(--ob-ink)}
.ob-priorityopt.is-active{background:var(--ob-panel-3);color:var(--ob-ink);border-color:var(--ob-border-strong);box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-priorityopt.is-rose.is-active{border-color:color-mix(in srgb,var(--ob-rose) 38%,transparent);background:var(--ob-rose-soft)}
.ob-priorityopt.is-cyan.is-active{border-color:color-mix(in srgb,var(--ob-cyan) 38%,transparent);background:var(--ob-cyan-soft)}
.ob-ruleinput.has-warn{border-color:color-mix(in srgb,var(--ob-amber) 48%,transparent);box-shadow:0 0 0 3px color-mix(in srgb,var(--ob-amber) 10%,transparent)}
.ob-rulemeta{display:flex;align-items:center;gap:8px;margin-top:1px}
.ob-rulemeter{position:relative;flex:1;height:4px;border-radius:99px;background:var(--ob-track)}
.ob-rulemeter__fill{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--ob-mint),var(--ob-cyan));transition:width .25s ease,background .2s ease}
.ob-rulemeter__fill.is-warn{background:linear-gradient(90deg,var(--ob-amber),#ff9d7a)}
.ob-rulemeter__mark{position:absolute;top:-3px;bottom:-3px;width:1px;background:var(--ob-border-strong);border-radius:1px;pointer-events:none}
.ob-rulemeta__count{flex:none;font:600 9px/1.2 var(--ob-mono);color:var(--ob-ink-3);white-space:nowrap}
.ob-rulemeta__count em{font-style:normal;font-weight:500;color:var(--ob-ink-4);margin-left:5px}
.ob-rulemeta__count.is-warn{color:var(--ob-amber)}
.ob-rulemeta__count.is-warn em{color:var(--ob-amber);opacity:.8}

/* markdown editor split */
.ob-bodysplit{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:9px;align-items:stretch}
.ob-bodyedit,.ob-bodypreview{display:flex;flex-direction:column;min-width:0;border:1px solid var(--ob-border);border-radius:12px;overflow:hidden;background:var(--ob-input)}
.ob-bodyedit__bar,.ob-bodypreview__bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;border-bottom:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 84%,transparent);font-size:10px;font-weight:600;color:var(--ob-ink-2);white-space:nowrap}
.ob-bodyedit__bar>span:first-child,.ob-bodypreview__bar>span:first-child{display:inline-flex;align-items:center;gap:5px}
.ob-bodyedit__bar .ob-icon,.ob-bodypreview__bar .ob-icon{color:var(--ob-mint)}
.ob-bodyedit__hint{font-size:9px;font-weight:500;color:var(--ob-ink-4);overflow:hidden;text-overflow:ellipsis}
.ob-bodypreview__badge{font:650 8px/1 var(--ob-mono);letter-spacing:.12em;color:var(--ob-ink-4);border:1px solid var(--ob-border);border-radius:4px;padding:2px 4px}
.ob-authoring .ob-bodyedit__area{flex:1;min-height:330px;border:0;border-radius:0;background:transparent;box-shadow:none;padding:11px 12px;font:500 11.5px/1.75 var(--ob-mono);color:var(--ob-ink);resize:vertical}
.ob-authoring .ob-bodyedit__area:focus{box-shadow:none;border:0;background:transparent}
.ob-bodypreview__scroll{flex:1;min-height:200px;height:360px;overflow-y:auto;padding:11px 12px;overscroll-behavior:contain}
.ob-bodypreview__scroll .ob-md{font-size:11.5px;line-height:1.72}
.ob-bodypreview__scroll .ob-md__h--1{font-size:16px}
.ob-bodypreview__empty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:4px;height:100%;min-height:220px;color:var(--ob-ink-3);padding:20px}
.ob-bodypreview__empty>span{display:inline-grid;place-items:center;width:38px;height:38px;border-radius:12px;border:1px dashed var(--ob-border-2);background:var(--ob-panel-2);margin-bottom:4px}
.ob-bodypreview__empty strong{font-size:11px;font-weight:650;color:var(--ob-ink-2)}
.ob-bodypreview__empty p{font-size:10px;line-height:1.55;max-width:220px}

/* ---------- document preview mode ---------- */
.ob-docpreview{display:flex;flex-direction:column;gap:12px;margin:14px 15px 0;padding:18px;border-radius:18px;border:1px solid var(--ob-border);background:linear-gradient(170deg,color-mix(in srgb,var(--ob-panel-solid) 86%,transparent),color-mix(in srgb,var(--ob-panel) 68%,transparent));box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-docpreview__top{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex-wrap:wrap}
.ob-docpreview__intro{flex:1 1 360px;min-width:0}
.ob-docpreview__title{font-size:25px;font-weight:760;letter-spacing:-.032em;line-height:1.18;margin:5px 0 6px;text-wrap:balance}
.ob-docpreview__summary{font-size:12px;line-height:1.7;color:var(--ob-ink-2);max-width:640px}
.ob-docpreview__badges{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:9px}
.ob-docpreview__metarow{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:9px;font-size:10px;color:var(--ob-ink-3)}
.ob-docpreview__metarow>span{display:inline-flex;align-items:center;gap:4px}
.ob-docpreview__metarow code{font-size:10px;color:var(--ob-ink-2);background:var(--ob-input);border:1px solid var(--ob-border);padding:1px 5px;border-radius:5px}
.ob-docpreview__file{display:flex;flex-direction:column;gap:3px;flex:0 1 240px;min-width:0;padding:10px 11px;border-radius:12px;border:1px solid var(--ob-border);background:var(--ob-input)}
.ob-docpreview__file span{font-size:8.5px;font-weight:700;letter-spacing:.14em;color:var(--ob-ink-4)}
.ob-docpreview__file code{font-size:10px;color:var(--ob-mint);overflow-wrap:anywhere;line-height:1.5}
.ob-docpreview__file em{font-style:normal;font-size:9.5px;color:var(--ob-ink-3)}
.ob-docpreview__rule{padding:11px 12px;border-radius:13px;border:1px solid color-mix(in srgb,var(--ob-mint) 22%,transparent);background:color-mix(in srgb,var(--ob-mint) 7%,var(--ob-panel-2))}
.ob-docpreview__rulehead{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:10px;font-weight:650;color:var(--ob-ink-2)}
.ob-docpreview__rulehead span{display:inline-flex;align-items:center;gap:5px}
.ob-docpreview__rulehead .ob-icon{color:var(--ob-mint)}
.ob-docpreview__rulehead em{font:600 9px/1 var(--ob-mono);font-style:normal;color:var(--ob-ink-3)}
.ob-docpreview__rule blockquote{margin:6px 0 0;padding-left:9px;border-left:2px solid var(--ob-mint);font-size:12px;line-height:1.65;color:var(--ob-ink)}
.ob-docpreview__grid{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);gap:10px}
.ob-docpreview__checks,.ob-docpreview__meta{padding:11px 12px;border-radius:13px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 64%,transparent);min-width:0}
.ob-docpreview__checks h4,.ob-docpreview__meta h4{display:flex;align-items:center;gap:5px;font-size:10.5px;font-weight:680;color:var(--ob-ink);margin-bottom:6px}
.ob-docpreview__checks h4 .ob-icon{color:var(--ob-mint)}
.ob-docpreview__meta h4 .ob-icon{color:var(--ob-cyan)}
.ob-docpreview__checks h4 span{display:inline-grid;place-items:center;min-width:17px;height:17px;padding:0 4px;border-radius:5px;background:var(--ob-mint-soft);color:var(--ob-mint);font:650 9px var(--ob-mono)}
.ob-docpreview__checks ol{counter-reset:obook;display:flex;flex-direction:column;gap:5px;padding-left:0;margin:0}
.ob-docpreview__checks li{position:relative;padding-left:23px;font-size:11px;line-height:1.6;color:var(--ob-ink-2);counter-increment:obook}
.ob-docpreview__checks li::before{content:counter(obook);position:absolute;left:0;top:1px;display:inline-grid;place-items:center;width:17px;height:17px;border-radius:5px;background:var(--ob-input);border:1px solid var(--ob-border);font:600 8.5px/1 var(--ob-mono);color:var(--ob-mint)}
.ob-docpreview__muted{font-size:10.5px;color:var(--ob-ink-3);line-height:1.55}
.ob-docpreview__meta dl{display:flex;flex-direction:column;gap:5px}
.ob-docpreview__meta dl>div{display:flex;align-items:baseline;justify-content:space-between;gap:10px;font-size:10.5px;line-height:1.5}
.ob-docpreview__meta dt{color:var(--ob-ink-4);flex:none}
.ob-docpreview__meta dd{color:var(--ob-ink-2);text-align:right;min-width:0;overflow-wrap:anywhere}
.ob-docpreview__meta dd code{font-size:10px;color:var(--ob-mint)}
.ob-docpreview__body{padding:12px 13px;border-radius:13px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-input) 78%,transparent)}
.ob-docpreview__bodyhead{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:7px;margin-bottom:9px;border-bottom:1px dashed var(--ob-border);font-size:10px;font-weight:600;color:var(--ob-ink-2)}
.ob-docpreview__bodyhead span{display:inline-flex;align-items:center;gap:5px}
.ob-docpreview__bodyhead .ob-icon{color:var(--ob-violet)}
.ob-docpreview__bodyhead em{font-style:normal;font-size:9px;color:var(--ob-ink-4)}
.ob-docpreview__body .ob-md{max-width:780px}

/* ---------- release inspector ---------- */
.ob-inspector{display:flex;flex-direction:column;gap:10px;margin:13px 15px 14px;padding:13px 14px;border-radius:16px;border:1px solid var(--ob-border);background:linear-gradient(165deg,color-mix(in srgb,var(--ob-panel-2) 82%,transparent),color-mix(in srgb,var(--ob-panel) 68%,transparent));box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-inspector.is-pass{border-color:color-mix(in srgb,var(--ob-mint) 34%,transparent);background:linear-gradient(165deg,color-mix(in srgb,var(--ob-mint) 7%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-panel) 72%,transparent))}
.ob-inspector.is-fail{border-color:color-mix(in srgb,var(--ob-rose) 32%,transparent);background:linear-gradient(165deg,color-mix(in srgb,var(--ob-rose) 6%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-panel) 72%,transparent))}
.ob-inspector__head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ob-inspector__lead{display:flex;align-items:flex-start;gap:9px;min-width:0;flex:1 1 320px}
.ob-inspector__glyph{display:inline-grid;place-items:center;width:36px;height:36px;flex:none;border-radius:11px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2)}
.ob-inspector.is-pass .ob-inspector__glyph{color:var(--ob-mint);background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 28%,transparent)}
.ob-inspector.is-fail .ob-inspector__glyph{color:var(--ob-rose);background:var(--ob-rose-soft);border-color:color-mix(in srgb,var(--ob-rose) 28%,transparent)}
.ob-inspector__lead>div{min-width:0}
.ob-inspector__title{font-size:13.5px;font-weight:700;letter-spacing:-.01em;line-height:1.35}
.ob-inspector__desc{font-size:10.5px;line-height:1.6;color:var(--ob-ink-2);margin-top:2px;max-width:650px}
.ob-inspector__summary{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding-top:1px}
.ob-inspector__stat{display:inline-flex;align-items:baseline;gap:4px;height:28px;padding:0 9px;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-input);white-space:nowrap}
.ob-inspector__stat strong{font:700 14px/1 var(--ob-mono);letter-spacing:-.02em}
.ob-inspector__stat span{font-size:9.5px;color:var(--ob-ink-3)}
.ob-inspector__stat.is-ok strong{color:var(--ob-mint)}
.ob-inspector__stat.is-bad{border-color:color-mix(in srgb,var(--ob-rose) 28%,transparent);background:var(--ob-rose-soft)}
.ob-inspector__stat.is-bad strong{color:var(--ob-rose)}
.ob-inspector__stat.is-warn{border-color:color-mix(in srgb,var(--ob-amber) 28%,transparent);background:var(--ob-amber-soft)}
.ob-inspector__stat.is-warn strong{color:var(--ob-amber)}
.ob-inspector__target{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;margin-left:auto;font-size:10px;color:var(--ob-ink-3);min-width:0}
.ob-inspector__target code{font-size:10px;color:var(--ob-ink-2);background:var(--ob-input);border:1px solid var(--ob-border);border-radius:5px;padding:2px 5px;overflow-wrap:anywhere}
.ob-inspector__target em{font-style:normal;font-size:9.5px;color:var(--ob-cyan);white-space:nowrap}
.ob-inspector__clear{display:flex;align-items:center;gap:8px;padding:9px 10px;border-radius:11px;border:1px solid color-mix(in srgb,var(--ob-mint) 24%,transparent);background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-inspector__clear strong{display:block;font-size:11px;font-weight:650;color:var(--ob-ink)}
.ob-inspector__clear p{font-size:10px;line-height:1.5;color:var(--ob-ink-2);margin-top:1px}
.ob-inspector__budget{display:flex;flex-direction:column;gap:7px;padding:9px 10px;border-radius:11px;border:1px solid var(--ob-border);background:var(--ob-input)}
.ob-inspector__budget.is-ok{border-color:color-mix(in srgb,var(--ob-mint) 24%,transparent);background:color-mix(in srgb,var(--ob-mint) 4%,var(--ob-input))}
.ob-inspector__budget.is-bad{border-color:color-mix(in srgb,var(--ob-rose) 30%,transparent);background:color-mix(in srgb,var(--ob-rose) 5%,var(--ob-input))}
.ob-inspector__budgethead{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:10px;color:var(--ob-ink-2)}
.ob-inspector__budgethead>span{display:inline-flex;align-items:center;gap:5px;font-weight:650}
.ob-inspector__budget.is-ok .ob-inspector__budgethead>span .ob-icon{color:var(--ob-mint)}
.ob-inspector__budget.is-bad .ob-inspector__budgethead>span .ob-icon{color:var(--ob-rose)}
.ob-inspector__budgethead em{font-style:normal;font-size:9.5px;font-weight:600;color:var(--ob-mint);white-space:nowrap}
.ob-inspector__budget.is-bad .ob-inspector__budgethead em{color:var(--ob-rose)}
.ob-inspector__budgetnums{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:10px;line-height:1.5;color:var(--ob-ink-2)}
.ob-inspector__budgetnum{display:inline-flex;align-items:baseline;gap:4px;white-space:nowrap}
.ob-inspector__budgetnum strong{font:700 12.5px/1 var(--ob-mono);letter-spacing:-.02em;color:var(--ob-ink)}
.ob-inspector__budgetcap{color:var(--ob-ink-3);font-family:var(--ob-mono);font-size:9.5px}
.ob-inspector__budgetarrow{color:var(--ob-ink-3);font-family:var(--ob-mono);font-size:11px}
.ob-inspector__budgetpill{margin-left:auto;padding:2px 7px;border-radius:999px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font-size:9.5px;color:var(--ob-ink-3);white-space:nowrap}
.ob-inspector__budget p{font-size:10px;line-height:1.55;color:var(--ob-rose);overflow-wrap:anywhere}
.ob-inspector__block{padding:9px 10px;border-radius:11px;border:1px solid var(--ob-border);background:var(--ob-input)}
.ob-inspector__block.is-error{border-color:color-mix(in srgb,var(--ob-rose) 28%,transparent);background:color-mix(in srgb,var(--ob-rose) 5%,var(--ob-input))}
.ob-inspector__block.is-warn{border-color:color-mix(in srgb,var(--ob-amber) 26%,transparent);background:color-mix(in srgb,var(--ob-amber) 5%,var(--ob-input))}
.ob-inspector__block h4{display:flex;align-items:center;gap:5px;font-size:10px;font-weight:650;color:var(--ob-ink-2);margin-bottom:5px}
.ob-inspector__block.is-error h4{color:var(--ob-rose)}
.ob-inspector__block.is-warn h4{color:var(--ob-amber)}
.ob-inspector__block h4 span{display:inline-grid;place-items:center;min-width:16px;height:16px;padding:0 4px;border-radius:5px;background:var(--ob-panel-3);font:650 8.5px var(--ob-mono);color:inherit}
.ob-inspector__block ul{display:flex;flex-direction:column;gap:4px}
.ob-inspector__block li{display:flex;align-items:baseline;gap:6px;font-size:10.5px;line-height:1.55;color:var(--ob-ink-2);flex-wrap:wrap}
.ob-inspector__fieldtag{flex:none;font-size:8.5px;font-weight:650;letter-spacing:.02em;color:var(--ob-ink-3);background:var(--ob-panel-2);border:1px solid var(--ob-border);border-radius:4px;padding:1px 4px;white-space:nowrap}
.ob-inspector__idle{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap}
.ob-inspector__idle>div:first-child{min-width:0;flex:1 1 320px}
.ob-inspector__idle strong{display:block;font-size:11px;font-weight:650;color:var(--ob-ink-2);margin-bottom:2px}
.ob-inspector__idle p{font-size:10px;line-height:1.6;color:var(--ob-ink-3);max-width:640px}
.ob-inspector__idlefacts{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-inspector__idlefacts span{display:inline-flex;align-items:center;gap:4px;font-size:9.5px;color:var(--ob-ink-3);padding:3px 6px;border:1px solid var(--ob-border);border-radius:6px;background:var(--ob-input);white-space:nowrap}
.ob-inspector__idlefacts .ob-icon{color:var(--ob-mint);opacity:.85}

/* ---------- submit PR composer ---------- */
.ob-submitbox{margin:0 15px 15px;padding:14px 15px 13px;border-radius:16px;border:1px solid color-mix(in srgb,var(--ob-mint) 32%,transparent);background:linear-gradient(155deg,color-mix(in srgb,var(--ob-mint) 8%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-cyan) 5%,var(--ob-panel-2)) 60%,var(--ob-panel-2));box-shadow:0 20px 44px -30px color-mix(in srgb,var(--ob-mint) 50%,transparent),inset 0 1px 0 var(--ob-sheen);animation:ob-pop .28s cubic-bezier(.2,.8,.2,1) both}
.ob-submitbox__head{display:flex;align-items:flex-start;gap:9px;margin-bottom:11px}
.ob-submitbox__glyph{display:inline-grid;place-items:center;width:36px;height:36px;flex:none;border-radius:11px;border:1px solid color-mix(in srgb,var(--ob-mint) 32%,transparent);background:linear-gradient(140deg,#a7f7c8,#6ff2d2 52%,#55d9ff);color:#04231d;box-shadow:0 10px 22px -14px color-mix(in srgb,var(--ob-mint) 70%,transparent)}
.ob-submitbox__copy{flex:1;min-width:0}
.ob-submitbox__copy h3{font-size:14px;font-weight:700;letter-spacing:-.012em;line-height:1.35}
.ob-submitbox__copy p{font-size:10.5px;line-height:1.6;color:var(--ob-ink-2);margin-top:2px}
.ob-submitbox__copy code{font-size:10px;color:var(--ob-mint);background:var(--ob-input);border:1px solid var(--ob-border);padding:1px 4px;border-radius:4px}
.ob-submitbox__head>.ob-iconbtn{width:29px;height:29px;flex:none;margin-top:-2px}
.ob-submitbox__grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:9px;margin-bottom:9px}
.ob-submitbox__receipt{display:flex;flex-direction:column;gap:5px;padding:9px 10px;border-radius:11px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-input) 78%,transparent);margin-bottom:11px}
.ob-submitbox__receipt>div{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:9.5px;line-height:1.5;color:var(--ob-ink-3);min-width:0}
.ob-submitbox__receipt .ob-icon{color:var(--ob-mint);flex:none}
.ob-submitbox__receipt code{font-size:9.5px;color:var(--ob-ink-2);background:var(--ob-panel-2);border:1px solid var(--ob-border);border-radius:4px;padding:1px 4px;overflow-wrap:anywhere}
.ob-submitbox__receipt em{font-style:normal;font-size:9px;color:var(--ob-cyan);margin-left:2px}
.ob-submitbox__actions{display:flex;align-items:center;justify-content:flex-end;gap:6px;flex-wrap:wrap}

/* ---------- focus / motion / responsive ---------- */
.ob-authoring .ob-draftcard:focus-visible,.ob-authoring .ob-template:focus-visible,.ob-authoring .ob-actopt:focus-visible,.ob-authoring .ob-priorityopt:focus-visible{outline-offset:2px}
.ob-authoring .ob-btn:focus-visible,.ob-authoring .ob-chip:focus-visible{outline-offset:2px}
.ob-authoring .ob-input:focus-visible{outline:2px solid color-mix(in srgb,var(--ob-mint) 78%,transparent);outline-offset:2px}

@container ob (max-width:1180px){
  .ob-templates{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-template{min-height:152px}
}
@container ob (max-width:1080px){
  .ob-authoring__flow{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-step:not(:last-child)::after{display:none}
  .ob-formgrid{grid-template-columns:minmax(0,1fr)}
  .ob-formcard{padding:14px}
}
@container ob (max-width:900px){
  .ob-bodypreview__scroll{height:300px}
  .ob-docpreview__grid{grid-template-columns:minmax(0,1fr)}
  .ob-inspector__target{margin-left:0}
}
@container ob (max-width:760px){
  .ob-authoring__stats{width:100%;justify-content:flex-start;padding-top:2px}
  .ob-draftshelf__rail{scroll-snap-type:x mandatory}
  .ob-draftcard{flex:0 0 252px;max-width:280px}
  .ob-docpreview__title{font-size:22px}
  .ob-docpreview__file{flex:1 1 100%}
  .ob-submitbox__grid{grid-template-columns:minmax(0,1fr)}
  .ob-studio__confirmcopy{flex:1 1 200px}
  .ob-bodysplit{grid-template-columns:minmax(0,1fr)}
  .ob-bodypreview__scroll{height:260px}
  .ob-authoring .ob-bodyedit__area{min-height:240px}
}
@container ob (max-width:640px){
  .ob-authoring{gap:14px}
  .ob-authoring__head{gap:8px}
  .ob-authoring__pipeline{padding:10px 10px 8px;border-radius:17px}
  .ob-authoring__flow{gap:6px}
  .ob-step{padding:8px 8px 7px;gap:7px;border-radius:12px}
  .ob-step__icon{width:28px;height:28px;border-radius:8px}
  .ob-step__icon .ob-icon{width:15px;height:15px}
  .ob-step__num{top:7px;right:6px;font-size:8px}
  .ob-step__eyebrow{font-size:7.5px;letter-spacing:.11em}
  .ob-step__title{font-size:11.5px}
  .ob-step__desc{display:none}
  .ob-step__now{top:6px;right:5px;height:15px;padding:0 4px;font-size:8px;letter-spacing:0}
  .ob-authoring__flowfoot{padding-top:8px;gap:5px;font-size:9.5px}
  .ob-authoring__flowfoot code{font-size:9.5px}
  .ob-draftshelf{padding:13px 12px 11px;border-radius:17px}
  .ob-draftshelf__title{font-size:15px}
  .ob-draftshelf__actions{width:100%}
  .ob-draftshelf__actions .ob-btn{flex:1 1 auto}
  .ob-draftshelf__filters{gap:5px;flex-wrap:wrap;overflow:visible;padding-bottom:0}
  .ob-chip--draft{height:28px;flex:none}
  .ob-draftcard{flex:0 0 230px;max-width:250px;padding:10px 10px 8px}
  .ob-draftshelf__empty{padding:12px 11px;align-items:flex-start}
  .ob-composer{padding:14px 12px 12px;border-radius:17px}
  .ob-composer__title{font-size:16px}
  .ob-composer__tabs{width:100%;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}
  .ob-composer__tab{flex:1 0 auto;justify-content:center;padding:0 8px;font-size:10.5px}
  .ob-composer__tab>span{display:none}
  .ob-templates{grid-template-columns:minmax(0,1fr);gap:7px}
  .ob-template{min-height:0;padding:11px 11px 9px;gap:7px;border-radius:14px}
  .ob-template__icon{width:32px;height:32px;border-radius:9px}
  .ob-template__desc{font-size:10px}
  .ob-revise__searchrow{gap:6px}
  .ob-revise__hint{display:none}
  .ob-revise__row{flex-wrap:wrap;padding:8px}
  .ob-revise__info{flex:1 1 160px}
  .ob-revise__actions{margin-left:auto}
  .ob-studio{border-radius:17px}
  .ob-studio__bar{position:static;padding:9px 10px;gap:7px;border-radius:17px 17px 0 0}
  .ob-studio__lead{width:100%;gap:6px}
  .ob-studio__modes{order:3}
  .ob-studio__actions{order:4;margin-left:0;width:100%;justify-content:flex-start;gap:5px}
  .ob-studio__actions .ob-btn--sm{height:30px;padding:0 9px;font-size:10.5px}
  .ob-studio__delete{margin-left:auto}
  .ob-studio__confirm,.ob-studio__errors,.ob-proposalbar,.ob-inspector,.ob-submitbox{margin-left:9px;margin-right:9px}
  .ob-studio__confirm{padding:9px;gap:7px}
  .ob-studio__confirmactions{width:100%;margin-left:34px}
  .ob-studio__errors{padding:9px;gap:7px}
  .ob-studio__errors .ob-btn{margin-left:38px}
  .ob-proposalbar{padding:9px;gap:7px;border-radius:12px}
  .ob-proposalbar__glyph{width:29px;height:29px;border-radius:9px}
  .ob-proposalbar__actions{width:100%;margin-left:36px}
  .ob-proposalbar__actions .ob-btn{flex:1 1 auto;justify-content:center}
  .ob-studio__canvas{padding:10px 9px;gap:9px}
  .ob-formcard{padding:12px 11px;border-radius:14px;gap:10px}
  .ob-formcard__icon{width:28px;height:28px;border-radius:8px}
  .ob-formcard__head h3{font-size:12.5px}
  .ob-formcard__tag{display:none}
  .ob-fieldrow{grid-template-columns:minmax(0,1fr);gap:8px}
  .ob-bodysplit{gap:7px}
  .ob-bodyedit__hint{display:none}
  .ob-docpreview{margin:10px 9px 0;padding:12px 11px;border-radius:15px;gap:10px}
  .ob-docpreview__title{font-size:20px}
  .ob-docpreview__file{padding:8px 9px}
  .ob-docpreview__rule{padding:9px 10px}
  .ob-docpreview__checks,.ob-docpreview__meta{padding:9px 10px}
  .ob-docpreview__body{padding:10px}
  .ob-inspector{margin-top:9px;padding:10px;gap:8px;border-radius:14px}
  .ob-inspector__glyph{width:30px;height:30px;border-radius:9px}
  .ob-inspector__head>.ob-btn{width:100%;justify-content:center}
  .ob-inspector__idle{gap:8px}
  .ob-inspector__idlefacts{gap:4px}
  .ob-inspector__target{width:100%}
  .ob-inspector__budget{padding:8px 9px;gap:6px}
  .ob-inspector__budgethead em{white-space:normal}
  .ob-inspector__budgetpill{margin-left:0}
  .ob-submitbox{margin-top:0;margin-bottom:10px;padding:11px 10px;border-radius:14px}
  .ob-submitbox__head{gap:7px}
  .ob-submitbox__glyph{width:31px;height:31px;border-radius:9px}
  .ob-submitbox__actions{gap:5px}
  .ob-submitbox__actions .ob-btn{flex:1 1 auto;justify-content:center}
  .ob-submitbox__actions .ob-btn--mint{flex-basis:100%;height:37px}
  .ob-composer__note{margin-top:9px;padding-top:8px}
}
@container ob (max-width:400px){
  .ob-step{padding:7px 7px 6px;gap:6px}
  .ob-step__icon{width:25px;height:25px;border-radius:7px}
  .ob-step__title{font-size:11px}
  .ob-draftcard{flex:0 0 215px}
  .ob-proposalbar__actions{margin-left:0}
  .ob-studio__errors .ob-btn{margin-left:0}
  .ob-studio__confirmactions{margin-left:0}
  .ob-inspector__head>.ob-btn{width:auto;margin-left:39px}
  .ob-docpreview__bodyhead em{display:none}
  .ob-actopt__en{display:none}
}
@media (prefers-reduced-motion:reduce){
  .ob-authoring *,.ob-authoring *::before,.ob-authoring *::after{animation-duration:.001ms !important;animation-iteration-count:1 !important;transition-duration:.001ms !important;scroll-behavior:auto !important}
}

/* ---------- v5 review: local conflict banner ---------- */
.ob-authoring .ob-conflict{display:flex;align-items:flex-start;gap:9px;flex-wrap:wrap;margin:11px 15px 0;padding:10px 11px;border-radius:12px;border:1px solid color-mix(in srgb,var(--ob-amber) 34%,transparent);background:color-mix(in srgb,var(--ob-amber) 9%,var(--ob-panel-2));animation:ob-fade .2s ease both}
.ob-authoring .ob-conflict.is-error{border-color:color-mix(in srgb,var(--ob-rose) 40%,transparent);background:color-mix(in srgb,var(--ob-rose) 9%,var(--ob-panel-2))}
.ob-conflict__glyph{display:inline-grid;place-items:center;width:29px;height:29px;flex:none;border-radius:9px;background:var(--ob-amber-soft);color:var(--ob-amber)}
.ob-conflict.is-error .ob-conflict__glyph{background:var(--ob-rose-soft);color:var(--ob-rose)}
.ob-conflict__copy{flex:1 1 240px;min-width:0}
.ob-conflict__copy strong{display:block;font-size:11.5px;font-weight:650;color:var(--ob-ink)}
.ob-conflict__copy p{font-size:10.5px;line-height:1.55;color:var(--ob-ink-2);margin-top:2px;overflow-wrap:anywhere}
.ob-conflict__actions{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-left:auto}

/* ---------- v5 review: true modal dialogs (portaled to .ob-root) ---------- */
.ob-amodal{position:fixed;inset:0;z-index:150;display:flex;align-items:center;justify-content:center;padding:24px;isolation:isolate}
.ob-amodal__scrim{position:absolute;inset:0;background:rgba(3,8,18,.7);backdrop-filter:blur(6px) saturate(.9);-webkit-backdrop-filter:blur(6px) saturate(.9);animation:ob-fade .18s ease both}
.ob-amodal__dialog{position:relative;z-index:1;width:min(560px,100%);max-height:calc(100vh - 48px);overflow:auto;overscroll-behavior:contain;padding:20px;border-radius:20px;border:1px solid color-mix(in srgb,var(--ob-mint) 26%,var(--ob-border));background:var(--ob-panel-solid);color:var(--ob-ink);box-shadow:0 36px 90px -24px rgba(0,0,0,.78),0 0 0 1px rgba(0,0,0,.18),inset 0 1px 0 var(--ob-sheen);animation:ob-pop .26s cubic-bezier(.2,.8,.2,1) both}
.ob-amodal__dialog:focus{outline:none}
.ob-amodal__dialog.ob-submitbox{width:min(760px,100%);margin:0;padding:18px 20px 17px;border-radius:20px;border-color:color-mix(in srgb,var(--ob-mint) 34%,transparent);background:linear-gradient(155deg,color-mix(in srgb,var(--ob-mint) 8%,var(--ob-panel-solid)),color-mix(in srgb,var(--ob-cyan) 5%,var(--ob-panel-solid)) 60%,var(--ob-panel-solid));box-shadow:0 36px 90px -24px rgba(0,0,0,.78),0 0 0 1px rgba(0,0,0,.18),inset 0 1px 0 var(--ob-sheen);animation:ob-pop .26s cubic-bezier(.2,.8,.2,1) both}
.ob-amodal__head{display:flex;align-items:flex-start;gap:11px;margin-bottom:12px}
.ob-amodal__glyph{display:inline-grid;place-items:center;width:40px;height:40px;flex:none;border-radius:12px;background:var(--ob-mint-soft);color:var(--ob-mint);border:1px solid color-mix(in srgb,var(--ob-mint) 28%,transparent)}
.ob-amodal__glyph.is-danger{background:var(--ob-rose-soft);color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 34%,transparent)}
.ob-amodal__title{flex:1;min-width:0}
.ob-amodal__title h3{font-size:17px;font-weight:720;letter-spacing:-.015em;line-height:1.3;margin-top:3px}
.ob-amodal__head>.ob-iconbtn{width:31px;height:31px;flex:none;margin-left:auto}
.ob-amodal__desc{font-size:12px;line-height:1.7;color:var(--ob-ink-2);margin:0 0 16px;overflow-wrap:anywhere}
.ob-amodal__actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap}
.ob-amodal__actions .ob-btn{min-height:36px}
.ob-amodal__dialog--confirm{width:min(500px,100%)}
.ob-amodal .ob-iconbtn:focus-visible,.ob-amodal .ob-btn:focus-visible{outline:2px solid color-mix(in srgb,var(--ob-mint) 80%,transparent);outline-offset:2px}

@container ob (max-width:700px){
  .ob-amodal{padding:12px;align-items:flex-end}
  .ob-amodal__dialog,.ob-amodal__dialog.ob-submitbox{width:100%;max-height:calc(100dvh - 24px);border-radius:18px;padding:14px}
  .ob-amodal__head{gap:9px}
  .ob-amodal__glyph{width:34px;height:34px;border-radius:10px}
  .ob-amodal__title h3{font-size:15px}
  .ob-amodal__actions{gap:6px}
  .ob-amodal__actions .ob-btn{flex:1 1 auto;justify-content:center}
  .ob-authoring .ob-conflict{margin-left:9px;margin-right:9px;padding:9px}
  .ob-conflict__actions{width:100%;margin-left:38px}
}
@media (prefers-reduced-motion:reduce){
  .ob-amodal *,.ob-amodal *::before,.ob-amodal *::after{animation-duration:.001ms !important;animation-iteration-count:1 !important;transition-duration:.001ms !important}
}
`;

// src/client/styles-bridge.js
var bridge = String.raw`
/* ============================================================
   Flow Bridge — from team standards to an executable workflow
   ============================================================ */
.ob-bridge{gap:16px;min-width:0}
.ob-bridge__headside{gap:8px;flex-wrap:wrap;justify-content:flex-end;max-width:100%}
.ob-bridge-source{display:inline-flex;align-items:center;gap:6px;min-width:0;max-width:100%;padding:6px 10px;border:1px solid var(--ob-border);border-radius:999px;background:var(--ob-panel-2);color:var(--ob-ink-3);font:600 10px/1.3 var(--ob-mono);letter-spacing:.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-bridge-source svg{flex:none}
.ob-bridge-source--rev{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 28%,var(--ob-border));background:var(--ob-mint-soft)}
.ob-bridge .ob-eyebrow--muted{color:var(--ob-ink-3)}

.ob-bridge-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-items:start;min-width:0}
@container ob (min-width:1090px){
  .ob-bridge-grid{grid-template-columns:minmax(282px,.74fr) minmax(0,1.52fr)}
}

/* ---------- left: config ---------- */
.ob-bridge-config{display:flex;flex-direction:column;gap:16px;padding:19px 18px;min-width:0}
.ob-bridge-sechead{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.ob-bridge-sechead h2,.ob-bridge-previewhead h2{margin-top:4px;font-size:16.5px;font-weight:720;letter-spacing:-.02em;line-height:1.25;color:var(--ob-ink)}
.ob-bridge-count{display:inline-flex;align-items:baseline;gap:3px;flex:none;padding:5px 9px;border:1px solid var(--ob-border);border-radius:999px;background:var(--ob-panel-2);color:var(--ob-ink-3);font:600 10px/1 var(--ob-mono);font-variant-numeric:tabular-nums}
.ob-bridge-count strong{font-size:14px;font-weight:720;color:var(--ob-ink)}
.ob-bridge-count i{font-style:normal;opacity:.55}
.ob-bridge-count.is-full{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 36%,var(--ob-border));background:var(--ob-amber-soft)}
.ob-bridge-count.is-full strong{color:var(--ob-amber)}

.ob-bridge-field{display:flex;flex-direction:column;gap:9px;min-width:0}
.ob-bridge-field + .ob-bridge-field{padding-top:15px;border-top:1px solid var(--ob-border)}
.ob-bridge-field__head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.ob-bridge-label{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:700;letter-spacing:.01em;color:var(--ob-ink)}
.ob-bridge-label svg{color:var(--ob-mint);flex:none}
.ob-bridge-field__tools{display:inline-flex;align-items:center;gap:6px;font-size:10px;color:var(--ob-ink-3)}
.ob-bridge-field__tools--muted{font-size:9.5px;letter-spacing:.02em}
.ob-bridge-link{display:inline-flex;align-items:center;gap:4px;padding:2px 3px;border:0;border-radius:5px;background:transparent;color:var(--ob-mint);font-size:10px;font-weight:650;line-height:1.4;transition:color .16s ease,background .16s ease}
.ob-bridge-link:hover{color:var(--ob-ink);background:var(--ob-hover)}
.ob-bridge-link:disabled{opacity:.4;cursor:not-allowed}
.ob-bridge-help-text{font-size:10.8px;line-height:1.62;color:var(--ob-ink-3)}

.ob-bridge-picks{display:flex;flex-direction:column;gap:7px;max-height:372px;overflow-y:auto;overscroll-behavior:contain;padding:2px 4px 2px 0;scrollbar-width:thin;scrollbar-color:var(--ob-border-strong) transparent}
.ob-bridge-picks::-webkit-scrollbar{width:6px}
.ob-bridge-picks::-webkit-scrollbar-thumb{background:var(--ob-border-2);border-radius:99px}
.ob-bridge-pick{position:relative;display:flex;align-items:flex-start;gap:9px;padding:10px 11px;border:1px solid var(--ob-border);border-radius:13px;background:var(--ob-panel-2);cursor:pointer;transition:border-color .16s ease,background .16s ease,box-shadow .16s ease,transform .16s ease;min-width:0}
.ob-bridge-pick:hover{border-color:var(--ob-border-strong);background:var(--ob-panel-3)}
.ob-bridge-pick input{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
.ob-bridge-pick__box{display:inline-flex;align-items:center;justify-content:center;flex:none;width:17px;height:17px;margin-top:1px;border:1.5px solid var(--ob-border-strong);border-radius:6px;background:var(--ob-input);color:var(--ob-on-mint);transition:background .16s ease,border-color .16s ease,box-shadow .16s ease}
.ob-bridge-pick__box svg{opacity:0;transform:scale(.6);transition:opacity .16s ease,transform .16s ease}
.ob-bridge-pick.is-picked{border-color:color-mix(in srgb,var(--ob-mint) 40%,var(--ob-border));background:linear-gradient(150deg,color-mix(in srgb,var(--ob-mint) 9%,var(--ob-panel-2)),var(--ob-panel-2));box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-bridge-pick.is-picked .ob-bridge-pick__box{border-color:transparent;background:linear-gradient(135deg,var(--ob-mint),var(--ob-cyan));box-shadow:0 4px 10px -4px color-mix(in srgb,var(--ob-mint) 60%,transparent)}
.ob-bridge-pick.is-picked .ob-bridge-pick__box svg{opacity:1;transform:scale(1)}
.ob-bridge-pick.is-picked:hover{border-color:color-mix(in srgb,var(--ob-mint) 58%,var(--ob-border))}
.ob-bridge-pick:focus-within{outline:2px solid color-mix(in srgb,var(--ob-mint) 78%,transparent);outline-offset:2px}
.ob-bridge-pick.is-locked{opacity:.48;cursor:not-allowed}
.ob-bridge-pick.is-locked:hover{border-color:var(--ob-border);background:var(--ob-panel-2)}
.ob-bridge-pick.is-disabled-standard:not(.is-picked) .ob-bridge-pick__title{color:var(--ob-ink-2)}
.ob-bridge-pick__body{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}
.ob-bridge-pick__top{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
.ob-bridge-pick__title{font-size:12px;font-weight:660;line-height:1.4;color:var(--ob-ink);min-width:0;overflow-wrap:anywhere}
.ob-bridge-pick__rule{font-size:10.5px;line-height:1.6;color:var(--ob-ink-2);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.ob-bridge-pick__meta{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:9.5px;color:var(--ob-ink-3);line-height:1.5}
.ob-bridge-pick__meta code{font:600 9px/1.4 var(--ob-mono);color:var(--ob-ink-3);background:var(--ob-panel-3);padding:1px 5px;border-radius:5px;max-width:100%;overflow-wrap:anywhere}
.ob-bridge-pick__checks{color:var(--ob-ink-3)}
.ob-bridge-pick__off{color:var(--ob-amber);font-weight:600}
.ob-bridge-empty{display:flex;flex-direction:column;align-items:center;gap:6px;padding:26px 16px;border:1px dashed var(--ob-border-2);border-radius:14px;text-align:center;color:var(--ob-ink-3)}
.ob-bridge-empty svg{color:var(--ob-mint);opacity:.8;margin-bottom:2px}
.ob-bridge-empty strong{font-size:12px;font-weight:650;color:var(--ob-ink)}
.ob-bridge-empty span{font-size:10.5px;line-height:1.6}
.ob-bridge-limitnote{display:flex;align-items:flex-start;gap:6px;font-size:10px;line-height:1.6;color:var(--ob-ink-3)}
.ob-bridge-limitnote svg{flex:none;margin-top:2px;color:var(--ob-amber)}

.ob-bridge-modes{display:flex;flex-direction:column;gap:7px}
.ob-bridge-mode{display:flex;align-items:flex-start;gap:10px;width:100%;padding:10px 11px;border:1px solid var(--ob-border);border-radius:13px;background:var(--ob-panel-2);color:var(--ob-ink);text-align:left;transition:border-color .18s ease,background .18s ease,box-shadow .18s ease,transform .18s ease;min-width:0}
.ob-bridge-mode:hover{border-color:var(--ob-border-strong);background:var(--ob-panel-3);transform:translateY(-1px)}
.ob-bridge-mode__icon{display:inline-flex;align-items:center;justify-content:center;flex:none;width:32px;height:32px;border-radius:10px;background:var(--ob-cyan-soft);color:var(--ob-cyan);border:1px solid color-mix(in srgb,var(--ob-cyan) 22%,transparent)}
.ob-bridge-mode.is-loop .ob-bridge-mode__icon{background:var(--ob-mint-soft);color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 24%,transparent)}
.ob-bridge-mode.is-active{border-color:color-mix(in srgb,var(--ob-cyan) 44%,var(--ob-border));background:linear-gradient(150deg,color-mix(in srgb,var(--ob-cyan) 8%,var(--ob-panel-2)),var(--ob-panel-2));box-shadow:inset 0 1px 0 var(--ob-sheen),0 12px 26px -22px var(--ob-cyan)}
.ob-bridge-mode.is-loop.is-active{border-color:color-mix(in srgb,var(--ob-mint) 48%,var(--ob-border));background:linear-gradient(150deg,color-mix(in srgb,var(--ob-mint) 9%,var(--ob-panel-2)),var(--ob-panel-2));box-shadow:inset 0 1px 0 var(--ob-sheen),0 12px 26px -22px var(--ob-mint)}
.ob-bridge-mode__body{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}
.ob-bridge-mode__title{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;font-weight:680;line-height:1.4}
.ob-bridge-mode__radio{position:relative;flex:none;width:14px;height:14px;border-radius:50%;border:1.5px solid var(--ob-border-strong);background:var(--ob-input);transition:border-color .16s ease,background .16s ease}
.ob-bridge-mode.is-active .ob-bridge-mode__radio{border-color:var(--ob-mint);background:color-mix(in srgb,var(--ob-mint) 14%,var(--ob-input))}
.ob-bridge-mode.is-active.is-linear .ob-bridge-mode__radio{border-color:var(--ob-cyan);background:color-mix(in srgb,var(--ob-cyan) 14%,var(--ob-input))}
.ob-bridge-mode.is-active .ob-bridge-mode__radio::after{content:"";position:absolute;inset:3px;border-radius:50%;background:var(--ob-mint)}
.ob-bridge-mode.is-active.is-linear .ob-bridge-mode__radio::after{background:var(--ob-cyan)}
.ob-bridge-mode__short{font-size:10.5px;font-weight:600;color:var(--ob-ink-2);line-height:1.5}
.ob-bridge-mode__desc{font-size:10px;line-height:1.6;color:var(--ob-ink-3)}

.ob-bridge-iters{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:9px;padding:10px 11px;border:1px dashed var(--ob-border-2);border-radius:12px;background:color-mix(in srgb,var(--ob-panel-2) 70%,transparent)}
.ob-bridge-iters__text{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1 1 160px}
.ob-bridge-iters__hint{font-size:9.8px;line-height:1.6;color:var(--ob-ink-3)}
.ob-bridge-stepper{display:flex;align-items:center;gap:4px;flex:none}
.ob-bridge-stepper__btn{display:inline-flex;align-items:center;justify-content:center;width:27px;height:27px;padding:0;border:1px solid var(--ob-border-2);border-radius:8px;background:var(--ob-panel-2);color:var(--ob-ink-2);transition:border-color .16s ease,background .16s ease,color .16s ease}
.ob-bridge-stepper__btn:hover:not(:disabled){border-color:var(--ob-mint);color:var(--ob-mint);background:var(--ob-mint-soft)}
.ob-bridge-stepper__btn:disabled{opacity:.35}
.ob-bridge-stepper__value{display:inline-flex;align-items:baseline;gap:2px;min-width:42px;justify-content:center;font-family:var(--ob-mono);font-variant-numeric:tabular-nums}
.ob-bridge-stepper__value strong{font-size:15px;font-weight:720;color:var(--ob-ink);line-height:1}
.ob-bridge-stepper__value i{font-style:normal;font-size:9px;color:var(--ob-ink-3)}
.ob-bridge-iterdots{display:inline-flex;align-items:center;gap:3px;margin-left:4px}
.ob-bridge-iterdots i{width:5px;height:5px;border-radius:50%;background:var(--ob-track);transition:background .18s ease,box-shadow .18s ease}
.ob-bridge-iterdots i.is-on{background:var(--ob-mint);box-shadow:0 0 0 2px color-mix(in srgb,var(--ob-mint) 16%,transparent)}

.ob-bridge-runbook{display:flex;flex-direction:column;gap:9px;padding:13px 13px 12px;border:1px solid var(--ob-border);border-radius:14px;background:linear-gradient(160deg,color-mix(in srgb,var(--ob-sidebar) 78%,transparent),color-mix(in srgb,var(--ob-panel-2) 80%,transparent));box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-bridge-runbook__title{display:inline-flex;align-items:center;gap:6px;font-size:10px;font-weight:750;letter-spacing:.14em;text-transform:uppercase;color:var(--ob-mint)}
.ob-bridge-runbook ol{display:flex;flex-direction:column;gap:6px;margin:0;padding:0;list-style:none}
.ob-bridge-runbook li{display:flex;align-items:flex-start;gap:8px;font-size:10.5px;line-height:1.55;color:var(--ob-ink-2)}
.ob-bridge-runbook li > span{flex:none;font:650 8.5px/1.7 var(--ob-mono);color:var(--ob-mint);letter-spacing:.04em}
.ob-bridge-runbook li:nth-child(4) > span{color:var(--ob-cyan)}

/* ---------- right: preview ---------- */
.ob-bridge-preview{display:flex;flex-direction:column;gap:13px;padding:19px 19px 18px;min-width:0;min-height:520px}
.ob-bridge-previewhead{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ob-bridge-previewhead__status{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.ob-bridge-dsfstate{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-bridge-state{display:inline-flex;align-items:center;gap:5px;padding:4px 8px;border:1px solid var(--ob-border);border-radius:999px;background:var(--ob-panel-2);color:var(--ob-ink-3);font-size:9.5px;font-weight:600;line-height:1.4;white-space:nowrap}
.ob-bridge-state > i{width:5px;height:5px;border-radius:50%;background:currentColor;flex:none}
.ob-bridge-state.is-on{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 32%,var(--ob-border));background:var(--ob-mint-soft)}
.ob-bridge-state.is-on > i{box-shadow:0 0 0 3px color-mix(in srgb,var(--ob-mint) 18%,transparent);animation:ob-bridge-pulse 2.2s ease-in-out infinite}
.ob-bridge-state.is-ready{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 30%,var(--ob-border));background:var(--ob-cyan-soft)}
.ob-bridge-state.is-warn{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 34%,var(--ob-border));background:var(--ob-amber-soft)}
.ob-bridge-state.is-checking > i{background:var(--ob-mint);animation:ob-bridge-pulse 1.2s ease-in-out infinite}
.ob-bridge-iconbtn{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:1px solid var(--ob-border);border-radius:9px;background:var(--ob-panel-2);color:var(--ob-ink-3);transition:border-color .16s ease,color .16s ease,background .16s ease}
.ob-bridge-iconbtn:hover:not(:disabled){border-color:var(--ob-border-strong);color:var(--ob-ink);background:var(--ob-panel-3)}
.ob-bridge-iconbtn:disabled{opacity:.5}

.ob-bridge-placeholder{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;flex:1;min-height:340px;padding:36px 18px;text-align:center;border:1px dashed var(--ob-border-2);border-radius:16px;background:color-mix(in srgb,var(--ob-panel-2) 45%,transparent)}
.ob-bridge-placeholder__icon{display:inline-flex;align-items:center;justify-content:center;width:58px;height:58px;margin-bottom:4px;border-radius:18px;border:1px solid color-mix(in srgb,var(--ob-mint) 28%,var(--ob-border));background:linear-gradient(150deg,var(--ob-mint-soft),var(--ob-cyan-soft));color:var(--ob-mint);box-shadow:0 14px 30px -22px var(--ob-mint)}
.ob-bridge-placeholder strong{font-size:13.5px;font-weight:680;color:var(--ob-ink);letter-spacing:-.01em}
.ob-bridge-placeholder p{max-width:400px;font-size:11px;line-height:1.7;color:var(--ob-ink-3)}
.ob-bridge-placeholder .ob-btn{margin-top:6px}

.ob-bridge-callout{display:flex;align-items:flex-start;gap:10px;padding:13px 13px;border:1px solid var(--ob-border);border-radius:14px;background:var(--ob-panel-2);min-width:0}
.ob-bridge-callout.is-error{border-color:color-mix(in srgb,var(--ob-rose) 32%,var(--ob-border));background:color-mix(in srgb,var(--ob-rose-soft) 72%,var(--ob-panel-2))}
.ob-bridge-callout--compact{padding:11px 12px}
.ob-bridge-callout__icon{display:inline-flex;align-items:center;justify-content:center;flex:none;width:30px;height:30px;border-radius:10px;background:var(--ob-rose-soft);color:var(--ob-rose);border:1px solid color-mix(in srgb,var(--ob-rose) 24%,transparent)}
.ob-bridge-callout > div{display:flex;flex-direction:column;gap:5px;min-width:0;flex:1}
.ob-bridge-callout strong{font-size:12px;font-weight:680;color:var(--ob-ink);line-height:1.4}
.ob-bridge-callout p{font-size:11px;line-height:1.65;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-bridge-callout__actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:5px}
.ob-bridge-errcode{display:inline-flex;align-self:flex-start;padding:2px 6px;border-radius:6px;background:var(--ob-panel-3);color:var(--ob-ink-3);font:600 9px/1.5 var(--ob-mono);overflow-wrap:anywhere}

.ob-bridge-skeleton{display:flex;flex-direction:column;gap:11px;flex:1;min-height:340px}
.ob-bridge-skel{border-radius:12px;background:linear-gradient(100deg,var(--ob-panel-2) 20%,var(--ob-panel-3) 40%,var(--ob-panel-2) 60%);background-size:220% 100%;animation:ob-bridge-shimmer 1.5s ease-in-out infinite}
.ob-bridge-skel--title{height:52px;width:64%}
.ob-bridge-skel--graph{flex:1;min-height:210px}
.ob-bridge-skel--row{height:58px;width:100%}

.ob-bridge-result{display:flex;flex-direction:column;gap:13px;min-width:0;transition:opacity .2s ease}
.ob-bridge-result.is-refreshing{opacity:.55}
.ob-bridge-flowhead{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;min-width:0}
.ob-bridge-flowhead__text{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1 1 260px}
.ob-bridge-flowhead__kicker{display:inline-flex;align-items:center;gap:6px;font:700 8.8px/1.4 var(--ob-mono);letter-spacing:.13em;color:var(--ob-cyan);text-transform:uppercase}
.ob-bridge-flowhead h3{font-size:16.5px;font-weight:720;letter-spacing:-.022em;line-height:1.3;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-bridge-flowhead p{font-size:10.8px;line-height:1.65;color:var(--ob-ink-3);max-width:560px}
.ob-bridge-flowid{display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex:none;max-width:100%}
.ob-bridge-flowid > span{font-size:8.5px;font-weight:650;letter-spacing:.14em;text-transform:uppercase;color:var(--ob-ink-4)}
.ob-bridge-id{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:5px 8px;border:1px solid var(--ob-border);border-radius:9px;background:var(--ob-panel-2);color:var(--ob-ink-2);transition:border-color .16s ease,background .16s ease,color .16s ease}
.ob-bridge-id:hover{border-color:color-mix(in srgb,var(--ob-mint) 40%,var(--ob-border));background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-bridge-id code{font:600 9.5px/1.4 var(--ob-mono);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.ob-bridge-id svg{flex:none}

.ob-bridge-facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:0}
@container ob (min-width:1320px){
  .ob-bridge-facts{grid-template-columns:repeat(4,minmax(0,1fr))}
}
.ob-bridge-facts > div{display:flex;flex-direction:column;gap:3px;min-width:0;padding:9px 10px;border:1px solid var(--ob-border);border-radius:11px;background:var(--ob-panel-2)}
.ob-bridge-facts dt{font-size:8.6px;font-weight:650;letter-spacing:.1em;text-transform:uppercase;color:var(--ob-ink-4);line-height:1.4}
.ob-bridge-facts dd{display:flex;align-items:baseline;gap:4px;flex-wrap:wrap;margin:0;line-height:1.2;color:var(--ob-ink)}
.ob-bridge-facts dd strong{font:720 15px/1.2 var(--ob-mono);letter-spacing:-.03em;font-variant-numeric:tabular-nums;color:var(--ob-ink)}
.ob-bridge-facts dd > span{font-size:9.5px;color:var(--ob-ink-3);line-height:1.4}
.ob-bridge-facts dd.ob-bridge-facts__budget{flex-wrap:wrap;row-gap:5px}
.ob-bridge-facts__budget > span{margin-right:auto}
.ob-bridge-minibar{display:block;flex:0 0 100%;height:4px;border-radius:99px;background:var(--ob-track);overflow:hidden}
.ob-bridge-minibar b{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--ob-mint),var(--ob-cyan));transition:width .35s cubic-bezier(.2,.8,.2,1)}

/* graph */
.ob-bridge-graph{position:relative;overflow:hidden;padding:10px 10px 6px;border:1px solid var(--ob-border);border-radius:16px;background:
  radial-gradient(420px 180px at 18% 0%,color-mix(in srgb,var(--ob-mint) 8%,transparent),transparent 70%),
  radial-gradient(380px 160px at 88% 100%,color-mix(in srgb,var(--ob-cyan) 7%,transparent),transparent 72%),
  linear-gradient(var(--ob-grid-line) 1px,transparent 1px),
  linear-gradient(90deg,var(--ob-grid-line) 1px,transparent 1px),
  color-mix(in srgb,var(--ob-sidebar) 70%,var(--ob-panel-2));
  background-size:auto,auto,22px 22px,22px 22px,auto;box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-bridge-graph__head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:1px 4px 5px;font:650 8.4px/1.4 var(--ob-mono);letter-spacing:.12em;color:var(--ob-ink-4)}
.ob-bridge-graph__head > span:first-child{display:inline-flex;align-items:center;gap:5px;color:var(--ob-ink-3)}
.ob-bridge-graph__pulse{width:5px;height:5px;border-radius:50%;background:var(--ob-mint);box-shadow:0 0 0 3px color-mix(in srgb,var(--ob-mint) 16%,transparent);animation:ob-bridge-pulse 2.2s ease-in-out infinite}
.ob-bridge-graph__svg{display:block;width:100%;height:auto;overflow:visible}
.ob-bridge-edge{fill:none;stroke:color-mix(in srgb,var(--ob-cyan) 58%,var(--ob-border-strong));stroke-width:1.5;stroke-linecap:round;vector-effect:non-scaling-stroke}
.ob-bridge-edge.is-true{stroke:var(--ob-mint-2)}
.ob-bridge-edge.is-false{stroke:var(--ob-amber-2)}
.ob-bridge-edge.is-feedback{stroke:var(--ob-violet-2);stroke-dasharray:5 4;stroke-width:1.5}
.ob-bridge-arrowhead{fill:var(--ob-ink-3)}
.ob-bridge-edge-label{font-family:var(--ob-mono);font-size:8.6px;font-weight:650;letter-spacing:.02em;fill:var(--ob-ink-3)}
.ob-bridge-edge-label.is-true{fill:var(--ob-mint)}
.ob-bridge-edge-label.is-false{fill:var(--ob-amber)}
.ob-bridge-edge-label.is-feedback{fill:var(--ob-violet)}
.ob-bridge-node{--tone:var(--ob-cyan)}
.ob-bridge-node.is-cyan{--tone:var(--ob-cyan)}
.ob-bridge-node.is-mint{--tone:var(--ob-mint)}
.ob-bridge-node.is-amber{--tone:var(--ob-amber)}
.ob-bridge-node.is-violet{--tone:var(--ob-violet)}
.ob-bridge-node.is-rose{--tone:var(--ob-rose)}
.ob-bridge-node__box{fill:var(--ob-panel-solid);stroke:color-mix(in srgb,var(--tone) 42%,var(--ob-border));stroke-width:1;filter:drop-shadow(0 8px 10px rgba(4,12,22,.18))}
.ob-bridge-node.is-gate .ob-bridge-node__box{fill:color-mix(in srgb,var(--ob-violet) 8%,var(--ob-panel-solid))}
.ob-bridge-node.is-verify .ob-bridge-node__box{fill:color-mix(in srgb,var(--ob-amber) 6%,var(--ob-panel-solid))}
.ob-bridge-node.is-fix .ob-bridge-node__box{fill:color-mix(in srgb,var(--ob-rose) 6%,var(--ob-panel-solid))}
.ob-bridge-node__dot{fill:var(--tone)}
.ob-bridge-node__code{fill:var(--tone);font:650 7.4px var(--ob-mono);letter-spacing:.055em}
.ob-bridge-node__title{fill:var(--ob-ink);font:650 10.3px var(--ob-font);letter-spacing:-.01em}
.ob-bridge-steps{display:none;flex-direction:column;gap:7px;margin:0;padding:0;list-style:none}
.ob-bridge-step{--tone:var(--ob-cyan);display:flex;align-items:flex-start;gap:9px;padding:9px 11px;border:1px solid var(--ob-border);border-left:2px solid var(--tone);border-radius:11px;background:var(--ob-panel-2)}
.ob-bridge-step.is-mint{--tone:var(--ob-mint)}
.ob-bridge-step.is-amber{--tone:var(--ob-amber)}
.ob-bridge-step.is-violet{--tone:var(--ob-violet)}
.ob-bridge-step.is-rose{--tone:var(--ob-rose)}
.ob-bridge-step__num{flex:none;font:700 9px/1.7 var(--ob-mono);letter-spacing:.04em;color:var(--tone)}
.ob-bridge-step__body{display:flex;flex-direction:column;gap:2px;min-width:0}
.ob-bridge-step__body strong{font-size:11.5px;font-weight:660;color:var(--ob-ink);line-height:1.4}
.ob-bridge-step__body span{font-size:10.3px;line-height:1.6;color:var(--ob-ink-3)}

.ob-bridge-warnings{display:flex;flex-direction:column;gap:5px;margin:0;padding:0;list-style:none}
.ob-bridge-warnings li{display:flex;align-items:flex-start;gap:6px;padding:7px 9px;border:1px solid color-mix(in srgb,var(--ob-amber) 26%,var(--ob-border));border-radius:10px;background:var(--ob-amber-soft);font-size:10.2px;line-height:1.6;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-bridge-warnings svg{flex:none;margin-top:2px;color:var(--ob-amber)}

/* generated content disclosure */
.ob-bridge-inspect{border:1px solid var(--ob-border);border-radius:14px;background:color-mix(in srgb,var(--ob-panel-2) 64%,transparent);overflow:hidden}
.ob-bridge-inspect > summary{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 12px;cursor:pointer;list-style:none;user-select:none;color:var(--ob-ink-2);font-size:11px;font-weight:650}
.ob-bridge-inspect > summary::-webkit-details-marker{display:none}
.ob-bridge-inspect > summary > span:first-child{display:inline-flex;align-items:center;gap:6px;color:var(--ob-ink)}
.ob-bridge-inspect > summary > span:first-child svg{color:var(--ob-cyan)}
.ob-bridge-inspect:hover{border-color:var(--ob-border-strong)}
.ob-bridge-inspect__meta{flex:1 1 180px;font-size:9.5px;font-weight:500;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-bridge-inspect__chev{flex:none;margin-left:auto;color:var(--ob-ink-3);transition:transform .2s ease}
.ob-bridge-inspect[open] .ob-bridge-inspect__chev{transform:rotate(180deg)}
.ob-bridge-inspect__body{display:flex;flex-direction:column;gap:8px;padding:0 12px 12px;border-top:1px solid var(--ob-border);padding-top:10px}
.ob-bridge-inspect__tabs{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-bridge-tab{display:inline-flex;align-items:center;gap:5px;padding:5px 9px;border:1px solid var(--ob-border);border-radius:8px;background:transparent;color:var(--ob-ink-3);font-size:10px;font-weight:600;line-height:1.4;transition:border-color .16s ease,background .16s ease,color .16s ease}
.ob-bridge-tab:hover{color:var(--ob-ink);border-color:var(--ob-border-strong)}
.ob-bridge-tab.is-active{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 36%,var(--ob-border));background:var(--ob-mint-soft)}
.ob-bridge-inspect__spacer{flex:1}
.ob-bridge-insight{display:inline-flex;align-items:center;gap:4px;font-size:9px;line-height:1.5;color:var(--ob-ink-3)}
.ob-bridge-insight svg{color:var(--ob-mint);flex:none}
.ob-bridge-inspect__sub{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-bridge-nodechip{display:inline-flex;align-items:center;gap:5px;padding:4px 8px;border:1px solid var(--ob-border);border-radius:8px;background:transparent;color:var(--ob-ink-2);font-size:10px;font-weight:600;line-height:1.4;transition:border-color .16s ease,background .16s ease,color .16s ease}
.ob-bridge-nodechip code{font:500 8.5px/1.4 var(--ob-mono);color:var(--ob-ink-4)}
.ob-bridge-nodechip:hover{border-color:var(--ob-border-strong);color:var(--ob-ink)}
.ob-bridge-nodechip.is-active{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 38%,var(--ob-border));background:var(--ob-cyan-soft)}
.ob-bridge-nodechip.is-active code{color:var(--ob-cyan)}
.ob-bridge-inspect__count{margin-left:auto;font:600 9px/1.4 var(--ob-mono);color:var(--ob-ink-3)}
.ob-bridge-pre{max-height:258px;margin:0;padding:11px 12px;overflow:auto;border:1px solid var(--ob-border);border-radius:10px;background:var(--ob-input);color:var(--ob-ink-2);font:500 10.3px/1.68 var(--ob-mono);white-space:pre-wrap;overflow-wrap:anywhere;scrollbar-width:thin;scrollbar-color:var(--ob-border-strong) transparent;tab-size:2}
.ob-bridge-pre--doc{max-height:238px}
.ob-bridge-inspect__foot{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
.ob-bridge-inspect__foot > span{display:inline-flex;align-items:center;gap:5px;font-size:9px;line-height:1.5;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-bridge-inspect__foot svg{flex:none}

/* status notes + action bar */
.ob-bridge-note{display:flex;align-items:flex-start;gap:8px;padding:9px 11px;border:1px solid var(--ob-border);border-radius:12px;font-size:10.3px;line-height:1.65;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-bridge-note svg{flex:none;margin-top:2px}
.ob-bridge-note.is-warn{border-color:color-mix(in srgb,var(--ob-amber) 28%,var(--ob-border));background:var(--ob-amber-soft)}
.ob-bridge-note.is-warn svg{color:var(--ob-amber)}
.ob-bridge-importnote{display:flex;align-items:flex-start;gap:9px;padding:10px 11px;border:1px solid var(--ob-border);border-radius:13px;background:var(--ob-panel-2)}
.ob-bridge-importnote.is-success{border-color:color-mix(in srgb,var(--ob-mint) 32%,var(--ob-border));background:linear-gradient(150deg,var(--ob-mint-soft),color-mix(in srgb,var(--ob-panel-2) 78%,transparent))}
.ob-bridge-importnote.is-info{border-color:color-mix(in srgb,var(--ob-cyan) 28%,var(--ob-border));background:linear-gradient(150deg,var(--ob-cyan-soft),color-mix(in srgb,var(--ob-panel-2) 78%,transparent))}
.ob-bridge-importnote__icon{display:inline-flex;align-items:center;justify-content:center;flex:none;width:26px;height:26px;border-radius:9px;background:var(--ob-panel-2);color:var(--ob-mint);border:1px solid color-mix(in srgb,var(--ob-mint) 28%,var(--ob-border))}
.ob-bridge-importnote.is-info .ob-bridge-importnote__icon{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 28%,var(--ob-border))}
.ob-bridge-importnote > div{display:flex;flex-direction:column;gap:3px;min-width:0}
.ob-bridge-importnote strong{font-size:11.5px;font-weight:680;color:var(--ob-ink);line-height:1.45}
.ob-bridge-importnote p{font-size:10.5px;line-height:1.65;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-bridge-importnote code{font:600 9.5px/1.5 var(--ob-mono);color:var(--ob-mint);background:var(--ob-panel-2);padding:1px 4px;border-radius:5px}

.ob-bridge-actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:1px}
.ob-bridge-actions .ob-btn{flex:0 0 auto}
.ob-bridge-actions__primary{flex:1 1 218px!important;min-height:46px;justify-content:center;padding-inline:16px!important}
.ob-bridge-actions__primary .ob-btn__spinner{border-color:rgba(4,35,29,.35);border-top-color:#04231d}
.ob-bridge-actionhint{display:flex;align-items:flex-start;gap:5px;font-size:9.8px;line-height:1.65;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-bridge-actionhint svg{flex:none;margin-top:2px;color:var(--ob-mint)}

.ob-bridge-how{padding-top:10px;border-top:1px dashed var(--ob-border)}
.ob-bridge-how > summary{display:inline-flex;align-items:center;gap:6px;cursor:pointer;list-style:none;user-select:none;font-size:10.8px;font-weight:650;color:var(--ob-ink-2);transition:color .16s ease}
.ob-bridge-how > summary::-webkit-details-marker{display:none}
.ob-bridge-how > summary:hover{color:var(--ob-mint)}
.ob-bridge-how > summary svg{color:var(--ob-mint);flex:none}
.ob-bridge-how__body{display:flex;flex-direction:column;gap:6px;padding-top:8px}
.ob-bridge-how__body p{font-size:10.3px;line-height:1.65;color:var(--ob-ink-3)}
.ob-bridge-how__body ol{display:flex;flex-direction:column;gap:5px;margin:0;padding-left:17px}
.ob-bridge-how__body li{font-size:10.3px;line-height:1.65;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-bridge-how__body code{font:600 9.5px/1.5 var(--ob-mono);color:var(--ob-mint);background:var(--ob-panel-2);padding:1px 4px;border-radius:5px}

.ob-bridge .ob-btn:focus-visible,.ob-bridge .ob-bridge-iconbtn:focus-visible,.ob-bridge .ob-bridge-link:focus-visible,.ob-bridge .ob-bridge-mode:focus-visible,.ob-bridge .ob-bridge-stepper__btn:focus-visible,.ob-bridge .ob-bridge-tab:focus-visible,.ob-bridge .ob-bridge-nodechip:focus-visible,.ob-bridge .ob-bridge-id:focus-visible,.ob-bridge .ob-bridge-inspect > summary:focus-visible,.ob-bridge .ob-bridge-how > summary:focus-visible,.ob-bridge .ob-bridge-pre:focus-visible{outline:2px solid color-mix(in srgb,var(--ob-mint) 80%,transparent);outline-offset:2px}

/* ---------- narrow containers ---------- */
@container ob (max-width:760px){
  .ob-bridge__headside{justify-content:flex-start}
  .ob-bridge-preview{min-height:0}
  .ob-bridge-picks{max-height:320px}
}
@container ob (max-width:560px){
  .ob-bridge-graph__svg{display:none}
  .ob-bridge-steps{display:flex}
  .ob-bridge-graph{padding-bottom:10px}
  .ob-bridge-config,.ob-bridge-preview{padding:15px 14px;border-radius:17px}
  .ob-bridge-actions{flex-direction:column;align-items:stretch}
  .ob-bridge-actions .ob-btn{width:100%;flex:0 0 auto!important}
  .ob-bridge-actions__primary{flex:0 0 auto!important;width:100%}
  .ob-bridge-flowhead{flex-direction:column;gap:8px}
  .ob-bridge-flowhead__text{flex:1 1 auto}
  .ob-bridge-flowid{align-items:flex-start}
  .ob-bridge-iters{align-items:flex-start;flex-direction:column}
  .ob-bridge-stepper{align-self:flex-start}
  .ob-bridge-facts{gap:6px}
  .ob-bridge-facts > div{padding:8px 9px}
  .ob-bridge-previewhead__status{justify-content:flex-start}
}
@container ob (max-width:400px){
  .ob-bridge-facts{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-bridge-facts dd strong{font-size:14px}
  .ob-bridge-flowhead h3{font-size:15px}
  .ob-bridge-inspect__meta{display:none}
  .ob-bridge-inspect__spacer{display:none}
  .ob-bridge-insight{flex:0 0 100%;order:3}
  .ob-bridge-pick{padding:9px 9px}
  .ob-bridge-mode{padding:9px 9px}
}

@keyframes ob-bridge-pulse{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes ob-bridge-shimmer{0%{background-position:130% 0}100%{background-position:-90% 0}}

@media (prefers-reduced-motion:reduce){
  .ob-bridge *,.ob-bridge *::before,.ob-bridge *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}
}
`;

// src/client/styles-flow.js
var flow = String.raw`
/* ============================================================
   SYNC FLOW GALLERY
   ============================================================ */
.ob-flow-card{position:relative;overflow:hidden;padding:0;border-radius:22px;border:1px solid var(--ob-border);background:linear-gradient(165deg,color-mix(in srgb,var(--ob-panel-solid) 86%,transparent),color-mix(in srgb,var(--ob-panel) 58%,transparent));box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen);backdrop-filter:blur(14px)}
.ob-flow-card__bar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:12px 16px;border-bottom:1px solid var(--ob-border);background:linear-gradient(180deg,var(--ob-hover),transparent)}
.ob-flow-card__bar-left,.ob-flow-card__bar-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}
.ob-flow-card__live{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 8px;border-radius:7px;background:var(--ob-mint-soft);border:1px solid color-mix(in srgb,var(--ob-mint) 24%,transparent);color:var(--ob-mint);font:650 10px var(--ob-font);letter-spacing:.02em}
.ob-flow-card__rev{font-size:10px;color:var(--ob-ink-3);display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-flow-card__rev code{font:550 10px var(--ob-mono);padding:2px 5px;border-radius:5px;background:var(--ob-panel-2);color:var(--ob-ink-2);border:1px solid var(--ob-border)}
.ob-flow-card__bar .ob-flow-card__hint{font-size:10px;color:var(--ob-ink-3);display:inline-flex;align-items:center;gap:5px}
.ob-flow-canvas{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 22px minmax(0,.96fr) 22px minmax(0,1.2fr) 22px minmax(0,.92fr);align-items:start;gap:0;padding:20px 16px 18px;overflow:hidden;isolation:isolate}
.ob-flow-canvas__glow{position:absolute;left:12%;top:-80px;width:360px;height:240px;border-radius:50%;background:radial-gradient(closest-side,rgba(111,242,210,.12),transparent);filter:blur(20px);pointer-events:none;z-index:-1}
.ob-flow-canvas::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:radial-gradient(circle at 1px 1px,var(--ob-grid-line) 1px,transparent 1.2px);background-size:19px 19px;mask-image:linear-gradient(180deg,#000,transparent 86%);-webkit-mask-image:linear-gradient(180deg,#000,transparent 86%)}
.ob-flow-edges{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;overflow:visible}
.ob-edge__base{fill:none;stroke-width:1.3;stroke-linecap:round;opacity:.42}
.ob-edge__flow{fill:none;stroke-width:1.7;stroke-linecap:round;stroke-dasharray:3 10;animation:ob-dash 1.35s linear infinite;filter:drop-shadow(0 0 4px currentColor)}
.ob-edge.is-mint .ob-edge__base{stroke:var(--ob-mint)}
.ob-edge.is-mint .ob-edge__flow{stroke:var(--ob-mint)}
.ob-edge.is-cyan .ob-edge__base{stroke:var(--ob-cyan)}
.ob-edge.is-cyan .ob-edge__flow{stroke:var(--ob-cyan)}
.ob-edge.is-amber .ob-edge__base{stroke:var(--ob-amber)}
.ob-edge.is-amber .ob-edge__flow{stroke:var(--ob-amber)}
.ob-edge.is-neutral .ob-edge__base{stroke:var(--ob-ink-3)}
.ob-edge.is-neutral .ob-edge__flow{stroke:var(--ob-ink-2)}
.ob-edge.is-dashed .ob-edge__base{stroke-dasharray:3 5;opacity:.36}
.ob-edge.is-paused .ob-edge__flow{animation:none;opacity:.42}
.ob-arrowhead.is-mint{color:var(--ob-mint)}
.ob-arrowhead.is-cyan{color:var(--ob-cyan)}
.ob-arrowhead.is-amber{color:var(--ob-amber)}
.ob-arrowhead.is-neutral{color:var(--ob-ink-3)}
.ob-flow-col{position:relative;z-index:4;display:flex;flex-direction:column;gap:8px;min-width:0}
.ob-flow-colhead{display:flex;align-items:flex-start;gap:7px;padding:0 2px 5px;min-height:42px}
.ob-flow-colhead>span{display:inline-grid;place-items:center;width:19px;height:19px;border-radius:6px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font:650 10px var(--ob-mono);color:var(--ob-ink-3);flex:none;margin-top:1px}
.ob-flow-colhead div{display:flex;flex-direction:column;gap:1px;min-width:0}
.ob-flow-colhead strong{font-size:11px;font-weight:680;letter-spacing:.01em;color:var(--ob-ink);line-height:1.35}
.ob-flow-colhead small{font-size:10px;line-height:1.45;color:var(--ob-ink-4);letter-spacing:.02em}
.ob-flow-node{position:relative;display:flex;flex-direction:column;gap:4px;min-width:0;padding:11px 11px 10px;border-radius:14px;border:1px solid var(--ob-border);background:linear-gradient(162deg,color-mix(in srgb,var(--ob-panel-solid) 92%,transparent),color-mix(in srgb,var(--ob-panel-2) 74%,transparent));box-shadow:0 16px 30px -24px rgba(0,0,0,.7),inset 0 1px 0 var(--ob-sheen);transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}
.ob-flow-node:hover{transform:translateY(-2px);border-color:var(--ob-border-2);box-shadow:0 22px 36px -24px rgba(0,0,0,.75),inset 0 1px 0 var(--ob-sheen)}
.ob-flow-node--source{border-color:color-mix(in srgb,var(--ob-ink-3) 28%,var(--ob-border));background:linear-gradient(162deg,color-mix(in srgb,var(--ob-panel-solid) 96%,transparent),color-mix(in srgb,var(--ob-panel-3) 55%,transparent))}
.ob-flow-node--engine{border-color:color-mix(in srgb,var(--ob-cyan) 32%,var(--ob-border));background:linear-gradient(162deg,color-mix(in srgb,var(--ob-panel-solid) 92%,transparent),color-mix(in srgb,var(--ob-cyan-soft) 42%,var(--ob-panel-2)));box-shadow:0 20px 38px -26px rgba(0,0,0,.75),0 0 0 1px color-mix(in srgb,var(--ob-cyan) 8%,transparent),inset 0 1px 0 var(--ob-sheen)}
.ob-flow-node--lane.is-mint{border-color:color-mix(in srgb,var(--ob-mint) 24%,var(--ob-border))}
.ob-flow-node--lane.is-cyan{border-color:color-mix(in srgb,var(--ob-cyan) 24%,var(--ob-border))}
.ob-flow-node--lane.is-amber{border-color:color-mix(in srgb,var(--ob-amber) 24%,var(--ob-border))}
.ob-flow-node--lane.is-mint::before,.ob-flow-node--lane.is-cyan::before,.ob-flow-node--lane.is-amber::before{content:"";position:absolute;left:0;top:12px;bottom:12px;width:2px;border-radius:2px;background:currentColor;opacity:.8}
.ob-flow-node--lane.is-mint::before{color:var(--ob-mint)}
.ob-flow-node--lane.is-cyan::before{color:var(--ob-cyan)}
.ob-flow-node--lane.is-amber::before{color:var(--ob-amber)}
.ob-flow-node--context{border-color:color-mix(in srgb,var(--ob-violet) 30%,var(--ob-border));background:linear-gradient(162deg,color-mix(in srgb,var(--ob-panel-solid) 92%,transparent),color-mix(in srgb,var(--ob-violet-soft) 40%,var(--ob-panel-2)))}
.ob-flow-node--tools{border-color:color-mix(in srgb,var(--ob-border-strong) 70%,transparent)}
.ob-flow-node__top,.ob-node__top{display:flex;align-items:center;gap:5px;min-width:0}
.ob-node__icon{display:inline-grid;place-items:center;width:23px;height:23px;border-radius:7px;flex:none;background:var(--ob-panel-3);color:var(--ob-ink-2);border:1px solid var(--ob-border)}
.ob-node__icon.is-ink{background:var(--ob-panel-3);color:var(--ob-ink)}
.ob-node__icon.is-mint{background:var(--ob-mint-soft);color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 24%,transparent)}
.ob-node__icon.is-cyan{background:var(--ob-cyan-soft);color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 24%,transparent)}
.ob-node__icon.is-amber{background:var(--ob-amber-soft);color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 24%,transparent)}
.ob-node__icon.is-violet{background:var(--ob-violet-soft);color:var(--ob-violet);border-color:color-mix(in srgb,var(--ob-violet) 24%,transparent)}
.ob-node__kind{font:650 10px var(--ob-mono);letter-spacing:.1em;color:var(--ob-ink-4);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-node__badge{margin-left:auto;display:inline-flex;align-items:center;height:18px;padding:0 6px;border-radius:5px;background:var(--ob-panel-3);border:1px solid var(--ob-border);color:var(--ob-ink-2);font:600 10px var(--ob-font);white-space:nowrap;flex:none}
.ob-node__badge.is-mint{background:var(--ob-mint-soft);color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 24%,transparent)}
.ob-node__badge.is-amber{background:var(--ob-amber-soft);color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 24%,transparent)}
.ob-node__pulse{width:6px;height:6px;border-radius:50%;flex:none;margin-left:auto;background:var(--ob-ink-3)}
.ob-node__pulse.is-mint{background:var(--ob-mint);box-shadow:0 0 0 3px var(--ob-mint-soft)}
.ob-node__pulse.is-cyan{background:var(--ob-cyan);box-shadow:0 0 0 3px var(--ob-cyan-soft)}
.ob-node__pulse.is-amber{background:var(--ob-amber);box-shadow:0 0 0 3px var(--ob-amber-soft)}
.ob-node__pulse.is-pulsing{animation:ob-pulse 1.3s ease-in-out infinite}
.ob-node__title{font-size:12px;font-weight:680;letter-spacing:-.01em;line-height:1.4;color:var(--ob-ink);margin-top:2px;overflow-wrap:anywhere}
.ob-flow-node--source .ob-node__title{font-size:12.5px}
.ob-node__repo{font:500 10px var(--ob-mono);color:var(--ob-cyan);text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block;line-height:1.5}
.ob-node__repo:hover{text-decoration:underline;text-underline-offset:2px}
.ob-node__desc{margin:1px 0 0;font-size:10px;line-height:1.62;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-node__facts{display:flex;flex-direction:column;gap:3px;margin-top:2px}
.ob-node__facts span{display:inline-flex;align-items:center;gap:4px;font-size:10px;line-height:1.5;color:var(--ob-ink-3);min-width:0}
.ob-node__facts .ob-icon{flex:none;color:var(--ob-ink-4)}
.ob-node__timer{display:flex;align-items:baseline;gap:6px;margin-top:4px;padding-top:6px;border-top:1px dashed var(--ob-border)}
.ob-node__timer strong{font:650 17px var(--ob-mono);letter-spacing:-.03em;color:var(--ob-ink);font-variant-numeric:tabular-nums;line-height:1.2}
.ob-node__timer span{font-size:10px;color:var(--ob-ink-3);line-height:1.45}
.ob-flow-node--engine .ob-node__timer strong{color:var(--ob-cyan)}
.ob-node__link{display:inline-flex;align-items:center;gap:3px;align-self:flex-start;margin-top:3px;padding:0;border:0;background:transparent;color:var(--ob-ink-2);font:550 10px var(--ob-font);line-height:1.5;cursor:pointer;text-align:left}
.ob-node__link:hover{color:var(--ob-mint)}
.ob-node__link.is-inline{color:var(--ob-ink-3);font-weight:500;cursor:default}
.ob-node__link.is-inline:hover{color:var(--ob-ink-3)}
.ob-node__count{font:650 20px/1.2 var(--ob-mono);letter-spacing:-.03em;color:var(--ob-ink);font-variant-numeric:tabular-nums;margin-top:2px}
.ob-node__count small{font:550 10px var(--ob-font);color:var(--ob-ink-3);letter-spacing:0;margin-left:3px}
.ob-node__count.is-mint{color:var(--ob-mint)}
.ob-node__count.is-cyan{color:var(--ob-cyan)}
.ob-node__count.is-amber{color:var(--ob-amber)}
.ob-node__pills,.ob-flow-pills{display:flex;flex-direction:column;gap:3px;margin-top:3px}
.ob-flow-pill{display:flex;align-items:center;gap:5px;width:100%;padding:4px 6px;border-radius:7px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink-2);font:550 10px var(--ob-font);cursor:pointer;text-align:left;transition:all .15s ease;min-width:0}
.ob-flow-pill:hover{border-color:var(--ob-border-2);background:var(--ob-hover);color:var(--ob-ink)}
.ob-flow-pill span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-flow-pill i{width:4px;height:4px;border-radius:50%;flex:none}
.ob-flow-pill i.is-mint{background:var(--ob-mint)}
.ob-flow-pill i.is-cyan{background:var(--ob-cyan)}
.ob-flow-pill i.is-amber{background:var(--ob-amber)}
.ob-flow-pill i.is-violet{background:var(--ob-violet)}
.ob-flow-pill i.is-neutral{background:var(--ob-ink-3)}
.ob-node__none{font-size:10px;line-height:1.6;color:var(--ob-ink-4);padding:3px 0}
.ob-node__lane-foot{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-top:5px;padding-top:6px;border-top:1px dashed var(--ob-border);font-size:10px;color:var(--ob-ink-3);line-height:1.6}
.ob-node__lane-foot code{font:550 10px var(--ob-mono);color:var(--ob-ink-2);background:var(--ob-panel-2);padding:1px 4px;border-radius:4px}
.ob-flow-node__top .ob-node__pulse+ .ob-node__badge{margin-left:0}
.ob-contextstats{display:flex;flex-direction:column;gap:5px;margin-top:3px}
.ob-contextstats>div{display:flex;align-items:center;gap:5px;font-size:10px;color:var(--ob-ink-2)}
.ob-contextstats>div>span{display:inline-flex;align-items:center;gap:4px;flex:1;white-space:nowrap}
.ob-contextstats b{font:650 11px var(--ob-mono);color:var(--ob-ink);font-variant-numeric:tabular-nums}
.ob-contextstats small{font-size:10px;color:var(--ob-ink-3);min-width:44px;text-align:right}
.ob-contextstats .ob-dot--mint{background:var(--ob-mint)}
.ob-contextstats .ob-dot--cyan{background:var(--ob-cyan)}
.ob-contextstats .ob-dot--amber{background:var(--ob-amber)}
.ob-flow-node__tools,.ob-node__tools{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;margin-top:4px}
.ob-flow-node__tools code,.ob-node__tools code{font:550 10px var(--ob-mono);padding:4px 5px;border-radius:6px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
.ob-flow-node__tools code strong,.ob-node__tools code strong{color:var(--ob-mint);font-weight:650}
.ob-flow-arrow{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;align-self:stretch;min-height:80px;padding-top:10px;z-index:5;color:var(--ob-ink-4)}
.ob-flow-arrow>span{font:650 10px var(--ob-mono);letter-spacing:.06em;writing-mode:vertical-rl;text-orientation:mixed;opacity:.72;white-space:nowrap}
.ob-flow-arrow.is-neutral{color:var(--ob-ink-3)}
.ob-flow-arrow.is-mint{color:var(--ob-mint)}
.ob-flow-arrow.is-cyan{color:var(--ob-cyan)}
.ob-flow-arrow .ob-icon{opacity:.8}
.ob-flow-colnote{font-size:10px;line-height:1.65;color:var(--ob-ink-3);padding:8px 9px;border-radius:10px;border:1px dashed var(--ob-border);background:color-mix(in srgb,var(--ob-input) 65%,transparent);display:flex;gap:5px;align-items:flex-start}
.ob-flow-colnote .ob-icon{flex:none;margin-top:1px;color:var(--ob-ink-4)}
.ob-flow-colnote code{font:500 10px var(--ob-mono);color:var(--ob-ink-2)}
.ob-flow-col--dest>.ob-flow-node{align-self:stretch}
.ob-flow-col--dest .ob-flow-node--context{flex:1}
.ob-flow-connector-label{position:absolute;left:50%;top:4px;translate:-50% 0;font:600 10px var(--ob-mono);letter-spacing:.06em;color:var(--ob-ink-4);white-space:nowrap;z-index:6;pointer-events:none}
.ob-flow-legend{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:14px;padding-top:11px;border-top:1px dashed var(--ob-border);font-size:10px;color:var(--ob-ink-3)}
.ob-flow-card__legend{display:flex;flex-direction:column;min-width:0}
.ob-flow-col--source,.ob-flow-col--engine,.ob-flow-col--lanes{min-width:0}
.ob-flow-legend>span{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.ob-legend-line{display:inline-block;width:18px;height:0;border-top:1.5px solid var(--ob-ink-3)}
.ob-legend-line.is-solid{border-color:var(--ob-ink-3)}
.ob-legend-line.is-dashed{border-top-style:dashed;border-color:var(--ob-cyan)}
.ob-legend-line.is-dot{width:4px;height:4px;border:0;border-radius:50%;background:var(--ob-mint)}
.ob-flow-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:14px}
.ob-flow-summary__item{position:relative;display:flex;gap:8px;padding:11px 12px;border-radius:13px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 62%,transparent)}
.ob-flow-summary__no{font:700 10px var(--ob-mono);color:var(--ob-cyan);letter-spacing:.08em;margin-top:3px;flex:none}
.ob-flow-summary__item strong{display:block;font-size:10.5px;font-weight:650;color:var(--ob-ink);line-height:1.5;margin-bottom:2px}
.ob-flow-summary__item p{margin:0;font-size:10px;line-height:1.7;color:var(--ob-ink-2)}
.ob-flow-canvas.is-mobile{display:flex;flex-direction:column;gap:7px;padding:14px}
.ob-flow-canvas.is-mobile .ob-flow-edges,.ob-flow-canvas.is-mobile .ob-flow-arrow{display:none}
.ob-flow-canvas.is-mobile .ob-flow-col{width:100%}
.ob-flow-canvas.is-mobile .ob-flow-colhead{min-height:0;padding:6px 2px 2px}
.ob-flow-canvas.is-mobile .ob-flow-col--dest{margin-top:5px}
.ob-flow-canvas.is-mobile .ob-flow-summary{grid-template-columns:1fr}

/* ============================================================
   INJECTION LAB
   ============================================================ */
.ob-inj-grid{display:grid;grid-template-columns:minmax(0,352px) minmax(0,1fr);gap:14px;align-items:start}
.ob-inj-controls{display:flex;flex-direction:column;gap:11px;min-width:0;position:sticky;top:0}
.ob-inj-control{padding:16px 16px 14px}
.ob-inj-control .ob-card__head{align-items:flex-start;margin-bottom:11px}
.ob-inj-control .ob-card__title{font-size:14px}
.ob-inj-switchrow{display:flex;align-items:center;gap:8px;padding:9px 10px;border-radius:11px;border:1px solid var(--ob-border);background:var(--ob-input);margin-bottom:13px}
.ob-inj-switchrow.is-on{border-color:color-mix(in srgb,var(--ob-mint) 24%,transparent);background:color-mix(in srgb,var(--ob-mint-soft) 55%,var(--ob-input))}
.ob-inj-switchrow.is-off{border-color:color-mix(in srgb,var(--ob-amber) 24%,transparent);background:color-mix(in srgb,var(--ob-amber-soft) 45%,var(--ob-input))}
.ob-inj-switchrow>div{flex:1;min-width:0}
.ob-inj-switchrow strong{display:block;font-size:10.5px;font-weight:650;color:var(--ob-ink);line-height:1.5}
.ob-inj-switchrow p{margin:1px 0 0;font-size:10px;line-height:1.55;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-inj-switchrow .ob-minitag{flex:none}
.ob-sliders{display:flex;flex-direction:column;gap:14px}
.ob-slider{display:flex;flex-direction:column;gap:7px}
.ob-slider__head{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.ob-slider__head label{font-size:10px;font-weight:600;color:var(--ob-ink-2);display:inline-flex;align-items:baseline;gap:6px}
.ob-slider__head label em{font-style:normal;font:650 10px var(--ob-mono);letter-spacing:.12em;color:var(--ob-ink-4)}
.ob-slider__head output{font:650 14px var(--ob-mono);color:var(--ob-ink);letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.ob-slider__head output small{font:500 10px var(--ob-font);color:var(--ob-ink-3);margin-left:2px}
.ob-slider__foot{display:flex;align-items:center;gap:7px;flex-wrap:wrap;justify-content:space-between;font:500 10px var(--ob-mono);color:var(--ob-ink-4)}
.ob-slider__presets{display:flex;gap:4px;flex-wrap:wrap;justify-content:center;flex:1}
.ob-preset{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 6px;border-radius:6px;border:1px solid var(--ob-border);background:transparent;color:var(--ob-ink-3);font:550 10px var(--ob-font);cursor:pointer;transition:all .14s ease;white-space:nowrap}
.ob-preset:hover{border-color:var(--ob-border-2);color:var(--ob-ink)}
.ob-preset.is-active{background:var(--ob-panel-3);color:var(--ob-ink);border-color:var(--ob-border-strong)}
.ob-preset span{font:500 10px var(--ob-mono);color:var(--ob-ink-4)}
.ob-preset.is-active span{color:var(--ob-ink-2)}
.ob-inj-budgetfoot{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:11px;padding-top:10px;border-top:1px dashed var(--ob-border)}
.ob-savestate{display:inline-flex;align-items:center;gap:5px;font-size:10px;color:var(--ob-ink-3);line-height:1.5}
.ob-savestate.is-saving{color:var(--ob-cyan)}
.ob-savestate.is-dirty{color:var(--ob-amber)}
.ob-inj-lanes{display:flex;flex-direction:column;gap:4px;margin-top:11px;padding:9px 10px;border-radius:11px;background:var(--ob-input);border:1px solid var(--ob-border)}
.ob-inj-lanes__row{display:flex;align-items:center;gap:6px;font-size:10px;color:var(--ob-ink-2);line-height:1.9}
.ob-inj-lanes__row>span{display:inline-flex;align-items:center;gap:5px;flex:1;white-space:nowrap}
.ob-inj-lanes__row b{font:650 10.5px var(--ob-mono);color:var(--ob-ink);font-variant-numeric:tabular-nums;min-width:14px;text-align:right}
.ob-inj-lanes__row small{font-size:10px;color:var(--ob-ink-3);min-width:84px;text-align:right;white-space:nowrap}
.ob-dot{display:inline-block;width:5px;height:5px;border-radius:50%;flex:none}
.ob-dot--mint{background:var(--ob-mint)}
.ob-dot--cyan{background:var(--ob-cyan)}
.ob-dot--amber{background:var(--ob-amber)}
.ob-dot--rose{background:var(--ob-rose)}
.ob-dot--violet{background:var(--ob-violet)}
.ob-inj-workspace{padding:15px 16px 13px}
.ob-inj-workspace__desc{margin:0 0 9px;font-size:10px;line-height:1.65;color:var(--ob-ink-2)}
.ob-ws-active{margin-bottom:8px}
.ob-ws-active__label{display:block;font:650 10px var(--ob-mono);letter-spacing:.1em;color:var(--ob-ink-4);margin-bottom:4px}
.ob-ws-active__chips{display:flex;gap:4px;flex-wrap:wrap}
.ob-ws-chip{display:inline-flex;align-items:center;gap:4px;height:25px;padding:0 7px;border-radius:7px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink-2);font:550 10px var(--ob-font);cursor:pointer;max-width:100%;transition:all .14s ease}
.ob-ws-chip:hover{border-color:var(--ob-border-2);color:var(--ob-ink)}
.ob-ws-chip.is-active{border-color:color-mix(in srgb,var(--ob-cyan) 40%,transparent);background:var(--ob-cyan-soft);color:var(--ob-cyan)}
.ob-ws-chip>span{font:500 10px var(--ob-mono);color:var(--ob-ink-3)}
.ob-ws-input{position:relative;display:flex;align-items:center;gap:6px;height:34px;padding:0 7px 0 9px;border-radius:9px;border:1px solid var(--ob-border);background:var(--ob-input);transition:border-color .15s ease,box-shadow .15s ease}
.ob-ws-input:focus-within{border-color:color-mix(in srgb,var(--ob-cyan) 52%,transparent);box-shadow:0 0 0 3px var(--ob-cyan-soft)}
.ob-ws-input__icon{display:inline-flex;color:var(--ob-ink-3);flex:none}
.ob-ws-input input{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;color:var(--ob-ink);font:500 10px var(--ob-mono)}
.ob-ws-input input::placeholder{font-family:var(--ob-font);color:var(--ob-ink-4)}
.ob-ws-input__clear{display:inline-grid;place-items:center;width:21px;height:21px;border:0;border-radius:6px;background:transparent;color:var(--ob-ink-3);cursor:pointer;flex:none}
.ob-ws-input__clear:hover{background:var(--ob-hover);color:var(--ob-ink)}
.ob-inj-workspace__hint{display:flex;gap:5px;align-items:flex-start;margin:6px 0 9px;font-size:10px;line-height:1.65;color:var(--ob-ink-3)}
.ob-inj-workspace__hint .ob-icon{flex:none;margin-top:1px;color:var(--ob-ink-4)}
.ob-inj-workspace__hint code{font:500 10px var(--ob-mono);color:var(--ob-ink-2);background:var(--ob-panel-2);padding:1px 3px;border-radius:4px}
.ob-ws-result{display:flex;flex-direction:column;gap:0;border-radius:9px;border:1px solid var(--ob-border);background:var(--ob-input);overflow:hidden}
.ob-ws-result__row{display:flex;align-items:flex-start;gap:7px;padding:5px 8px;font-size:10px;line-height:1.55;border-bottom:1px dashed var(--ob-border);min-width:0}
.ob-ws-result__row:last-child{border-bottom:0}
.ob-ws-result__row>span:first-child{flex:none;color:var(--ob-ink-3);min-width:79px}
.ob-ws-result__row code{font:500 10px var(--ob-mono);color:var(--ob-ink-2);word-break:break-all;min-width:0}
.ob-ws-result__row .ob-ws-result__hits{color:var(--ob-ink-2);min-width:0;overflow-wrap:anywhere}
.ob-ws-result__hits.is-hit{color:var(--ob-cyan);font-weight:550}
.ob-inj-tip{display:flex;gap:9px;align-items:flex-start;padding:11px 12px;border-radius:13px;border:1px solid color-mix(in srgb,var(--ob-mint) 18%,var(--ob-border));background:linear-gradient(150deg,color-mix(in srgb,var(--ob-mint-soft) 60%,transparent),transparent)}
.ob-inj-tip__icon{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:9px;background:var(--ob-mint-soft);color:var(--ob-mint);border:1px solid color-mix(in srgb,var(--ob-mint) 24%,transparent);flex:none}
.ob-inj-tip strong{display:block;font-size:10px;font-weight:650;color:var(--ob-ink);line-height:1.5;margin-bottom:2px}
.ob-inj-tip p{margin:0;font-size:10px;line-height:1.7;color:var(--ob-ink-2)}
.ob-inj-tip code{font:500 10px var(--ob-mono);color:var(--ob-mint);background:var(--ob-mint-soft);padding:1px 3px;border-radius:4px}

.ob-inj-preview{display:flex;flex-direction:column;gap:11px;min-width:0}
.ob-previewbar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:9px 12px;border-radius:13px}
.ob-previewbar__left{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}
.ob-previewbar__live{display:inline-flex;align-items:center;gap:5px;font-size:10px;font-weight:650;color:var(--ob-ink);white-space:nowrap}
.ob-live-dot{width:6px;height:6px;border-radius:50%;background:var(--ob-mint);box-shadow:0 0 0 3px var(--ob-mint-soft)}
.ob-live-dot.is-pulsing{animation:ob-pulse 1s ease-in-out infinite}
.ob-previewbar__meta{font-size:10px;color:var(--ob-ink-3);display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap}
.ob-previewbar__meta code{font:550 10px var(--ob-mono);color:var(--ob-ink-2);background:var(--ob-panel-2);padding:2px 4px;border-radius:4px;border:1px solid var(--ob-border)}
.ob-previewbar__right{display:flex;align-items:center;gap:6px}
.ob-layer{padding:15px 16px 13px;position:relative;overflow:hidden}
.ob-layer::before{content:"";position:absolute;left:0;top:0;right:0;height:2px;background:linear-gradient(90deg,var(--layer),transparent 72%);opacity:.8}
.ob-layer--mint{--layer:var(--ob-mint);--layer-soft:var(--ob-mint-soft)}
.ob-layer--cyan{--layer:var(--ob-cyan);--layer-soft:var(--ob-cyan-soft)}
.ob-layer--amber{--layer:var(--ob-amber);--layer-soft:var(--ob-amber-soft)}
.ob-layer.is-off{opacity:.74}
.ob-layer__head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:11px}
.ob-layer__titlewrap{display:flex;align-items:flex-start;gap:10px;min-width:0;flex:1 1 260px}
.ob-layer__no{font:700 25px/1 var(--ob-mono);letter-spacing:-.07em;color:var(--layer);opacity:.9;flex:none;margin-top:1px}
.ob-layer__kicker{display:inline-flex;align-items:center;gap:5px;font:650 10px var(--ob-mono);letter-spacing:.12em;color:var(--layer);margin-bottom:3px}
.ob-layer__title{margin:0 0 2px;font-size:14.5px;font-weight:700;letter-spacing:-.02em;color:var(--ob-ink);line-height:1.35}
.ob-layer__sub{margin:0;font-size:10px;line-height:1.65;color:var(--ob-ink-2);max-width:520px}
.ob-layer__sub code{font:500 10px var(--ob-mono);color:var(--ob-ink);background:var(--ob-panel-2);padding:1px 4px;border-radius:4px}
.ob-layer__counter{display:flex;align-items:baseline;gap:4px;flex:none;padding:5px 8px;border-radius:8px;background:var(--ob-input);border:1px solid var(--ob-border);font-family:var(--ob-mono)}
.ob-layer__counter strong{font-size:13px;font-weight:650;color:var(--layer);letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.ob-layer__counter span{font-size:10px;color:var(--ob-ink-3)}
.ob-layer__draftnote{display:flex;align-items:center;gap:5px;margin-bottom:7px;font-size:10px;color:var(--ob-amber);line-height:1.5}
.ob-layer__omitted{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-top:7px;padding:6px 8px;border-radius:8px;background:var(--ob-amber-soft);border:1px solid color-mix(in srgb,var(--ob-amber) 18%,transparent);font-size:10px;color:var(--ob-amber)}
.ob-layer__omitted>span{display:inline-flex;align-items:center;gap:4px;font-weight:600}
.ob-layer__omitted .ob-minitag{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 25%,transparent);background:transparent}
.ob-layer__matchlist{display:flex;flex-direction:column;gap:4px;margin-bottom:9px}
.ob-matchrow{display:flex;align-items:center;gap:7px;padding:6px 8px;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-input);font-size:10px;min-width:0}
.ob-matchrow.is-hit{border-color:color-mix(in srgb,var(--ob-cyan) 34%,transparent);background:color-mix(in srgb,var(--ob-cyan-soft) 42%,var(--ob-input))}
.ob-matchrow__state{display:inline-grid;place-items:center;width:17px;height:17px;border-radius:5px;background:var(--ob-panel-2);color:var(--ob-ink-4);flex:none}
.ob-matchrow.is-hit .ob-matchrow__state{background:var(--ob-cyan-soft);color:var(--ob-cyan)}
.ob-matchrow>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.ob-matchrow strong{font-size:10px;font-weight:600;color:var(--ob-ink);line-height:1.45;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-matchrow__glob{display:flex;gap:3px;flex-wrap:wrap}
.ob-matchrow__glob code{font:500 10px var(--ob-mono);color:var(--ob-ink-2);background:var(--ob-panel-2);padding:1px 4px;border-radius:4px;border:1px solid var(--ob-border);overflow-wrap:anywhere}
.ob-matchrow__result{font-size:10px;font-weight:600;color:var(--ob-ink-3);flex:none;white-space:nowrap}
.ob-matchrow.is-hit .ob-matchrow__result{color:var(--ob-cyan)}
.ob-layer__foot{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:9px;padding-top:8px;border-top:1px dashed var(--ob-border);font-size:10px;line-height:1.6;color:var(--ob-ink-3)}
.ob-layer__foot>span:first-child{display:inline-flex;gap:4px;align-items:flex-start;flex:1 1 240px;min-width:0}
.ob-layer__foot .ob-icon{flex:none;margin-top:1px;color:var(--ob-ink-4)}
.ob-layer__foot-ids{display:inline-flex;gap:3px;flex-wrap:wrap;align-items:center}
.ob-layer__foot-ids code{font:500 10px var(--ob-mono);color:var(--ob-ink-3);background:var(--ob-panel-2);padding:2px 4px;border-radius:4px;border:1px solid var(--ob-border);max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-flow .ob-toolbelt{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-bottom:10px}
.ob-toolbelt__tool{display:flex;align-items:center;gap:6px;padding:7px 7px;border-radius:9px;border:1px solid color-mix(in srgb,var(--ob-amber) 17%,var(--ob-border));background:color-mix(in srgb,var(--ob-amber-soft) 28%,var(--ob-input));min-width:0}
.ob-toolbelt__icon{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:7px;background:var(--ob-amber-soft);color:var(--ob-amber);flex:none}
.ob-toolbelt__tool>div{display:flex;flex-direction:column;gap:1px;min-width:0}
.ob-toolbelt__tool code{font:600 10px var(--ob-mono);color:var(--ob-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-toolbelt__tool span{font-size:10px;color:var(--ob-ink-3);line-height:1.4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-demandlist{display:flex;flex-direction:column;gap:5px}
.ob-demandrow{display:flex;align-items:center;gap:7px;padding:7px 8px;border-radius:9px;border:1px solid var(--ob-border);background:var(--ob-input);min-width:0}
.ob-demandrow__dot{width:5px;height:5px;border-radius:50%;flex:none}
.ob-demandrow__dot.is-rose{background:var(--ob-rose)}
.ob-demandrow__dot.is-cyan{background:var(--ob-cyan)}
.ob-demandrow__dot.is-neutral{background:var(--ob-ink-3)}
.ob-demandrow__main{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.ob-demandrow__main strong{font-size:10px;font-weight:600;color:var(--ob-ink);line-height:1.45;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-demandrow__main span{font-size:10px;line-height:1.5;color:var(--ob-ink-3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-demandrow__meta{display:flex;align-items:center;gap:5px;flex:none}
.ob-demandrow__meta code{font:500 10px var(--ob-mono);color:var(--ob-ink-2);background:var(--ob-panel-2);padding:2px 4px;border-radius:4px;border:1px solid var(--ob-border);white-space:nowrap;max-width:150px;overflow:hidden;text-overflow:ellipsis}
.ob-inj-footnote{display:flex;align-items:flex-start;gap:5px;font-size:10px;line-height:1.65;color:var(--ob-ink-3);padding:0 3px 4px}
.ob-inj-footnote .ob-icon{flex:none;margin-top:1px;color:var(--ob-ink-4)}

/* Prompt output */
.ob-prompt__code{position:relative;margin:0;padding:11px 12px;border-radius:11px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-input) 92%,#000 8%);overflow:auto;max-height:320px;font:500 10px/1.78 var(--ob-mono);color:var(--ob-ink-2);white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;tab-size:2;box-shadow:inset 0 1px 0 rgba(255,255,255,.025)}
.ob-root[data-theme="light"] .ob-prompt__code{background:color-mix(in srgb,var(--ob-panel-2) 72%,#fff)}
.ob-prompt__code pre{margin:0;padding:0;font:inherit;color:inherit;white-space:pre-wrap;word-break:break-word;tab-size:2}
.ob-prompt__line{display:block;padding:0 3px;border-radius:3px;overflow-wrap:anywhere}
.ob-prompt__line--h{color:var(--ob-ink);font-weight:700;margin-bottom:3px}
.ob-prompt__line--h3{color:var(--ob-cyan);font-weight:650;margin-top:7px;font-size:10px}
.ob-prompt__code.is-mint .ob-prompt__line--h3{color:var(--ob-mint)}
.ob-prompt__line--rule{display:flex;gap:5px;align-items:flex-start;background:color-mix(in srgb,var(--ob-mint-soft) 36%,transparent);padding:3px 5px;margin:1px 0}
.ob-prompt__line--sub{color:var(--ob-ink-2)}
.ob-prompt__line--meta{color:var(--ob-ink-3);font-size:10px}
.ob-prompt__line--bullet{padding-left:4px}
.ob-prompt__prio{font:650 10px var(--ob-mono);padding:0 3px;border-radius:3px;flex:none;margin-top:1px;line-height:1.5}
.ob-prompt__prio.is-rose{color:var(--ob-rose);background:var(--ob-rose-soft)}
.ob-prompt__prio.is-cyan{color:var(--ob-cyan);background:var(--ob-cyan-soft)}
.ob-prompt__prio.is-neutral{color:var(--ob-ink-3);background:var(--ob-panel-3)}
.ob-prompt__bullet{color:var(--ob-mint);flex:none;line-height:1.78}
.ob-prompt__ruletext{min-width:0;color:var(--ob-ink)}
.ob-prompt__empty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px 16px;border-radius:11px;border:1px dashed var(--ob-border);background:color-mix(in srgb,var(--ob-input) 60%,transparent);min-height:104px}
.ob-prompt__empty>.ob-icon{color:var(--ob-ink-4);margin-bottom:5px}
.ob-prompt__empty-icon{display:inline-grid;place-items:center;width:38px;height:38px;border-radius:11px;color:var(--ob-ink-3);background:var(--ob-panel-2);border:1px solid var(--ob-border);margin-bottom:6px}
.ob-prompt__empty strong{font-size:10px;font-weight:600;color:var(--ob-ink-2);margin-bottom:2px}
.ob-prompt__empty p{margin:0;font-size:10px;line-height:1.65;color:var(--ob-ink-3);max-width:330px}
.ob-prompt__empty.is-disabled{opacity:.7}

@container ob (max-width:1180px){
  .ob-inj-grid{grid-template-columns:minmax(0,320px) minmax(0,1fr)}
  .ob-flow .ob-toolbelt{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@container ob (max-width:960px){
  .ob-inj-grid{grid-template-columns:1fr}
  .ob-inj-controls{position:static}
  .ob-flow-summary{grid-template-columns:1fr}
  .ob-flow-canvas:not(.is-mobile){grid-template-columns:minmax(0,1fr) 16px minmax(0,.95fr) 16px minmax(0,1.15fr) 16px minmax(0,.9fr);padding:16px 10px}
}
@container ob (max-width:640px){
  .ob-flow-card__bar{padding:10px 12px}
  .ob-flow-summary{grid-template-columns:1fr}
  .ob-layer{padding:13px 12px 11px}
  .ob-layer__no{font-size:21px}
  .ob-demandrow__meta .ob-minitag{display:none}
}
`;

// src/client/styles-review.js
var review = String.raw`
.ob-review{gap:16px;min-width:0}
.ob-review__headside{gap:8px;flex-wrap:wrap;justify-content:flex-end;max-width:100%}
.ob-review .ob-bridge-source{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-review .ob-eyebrow--muted{color:var(--ob-ink-3)}

/* ---------- two-pane shell ---------- */
.ob-review-grid{display:grid;grid-template-columns:minmax(280px,326px) minmax(0,1fr);gap:16px;align-items:start;min-width:0}
.ob-review-queue{display:flex;flex-direction:column;gap:11px;min-width:0;padding:16px 13px 9px;overflow:visible;background:linear-gradient(172deg,color-mix(in srgb,var(--ob-panel-solid) 96%,transparent),color-mix(in srgb,var(--ob-cyan) 3.5%,var(--ob-panel)) 62%,var(--ob-panel))}
.ob-review-queue__head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:0 3px}
.ob-review-queue__head h2{margin:4px 0 0;font-size:16px;font-weight:720;letter-spacing:-.018em;line-height:1.25;color:var(--ob-ink)}
.ob-review-queue__head .ob-iconbtn{width:30px;height:30px;margin-top:-2px;border:1px solid var(--ob-border);background:var(--ob-panel-2)}
.ob-review-queue__head .ob-iconbtn:hover{border-color:color-mix(in srgb,var(--ob-mint) 36%,var(--ob-border));color:var(--ob-mint)}
.ob-review-queue__head .ob-iconbtn:disabled{opacity:.45;cursor:not-allowed}
.ob-review-queue__foot{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 4px 2px;border-top:1px dashed var(--ob-border);font:500 9.5px/1.45 var(--ob-mono);letter-spacing:.01em;color:var(--ob-ink-3)}
.ob-review-queue__foot>span{display:inline-flex;align-items:center;gap:4px;min-width:0}
.ob-review-queue__foot svg{flex:none;color:var(--ob-mint);opacity:.85}
.ob-review-queue__empty{min-height:220px;display:flex;align-items:center;justify-content:center}
.ob-review-queue__empty .ob-empty{padding:26px 12px}

/* ---------- filters ---------- */
.ob-review-filters{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px;padding:3px;border:1px solid var(--ob-border);border-radius:11px;background:var(--ob-input)}
.ob-review-filter{display:inline-flex;align-items:center;justify-content:center;gap:4px;height:29px;min-width:0;padding:0 3px;border:0;border-radius:8px;background:transparent;color:var(--ob-ink-3);font:600 10.5px/1 var(--ob-font);white-space:nowrap;cursor:pointer;transition:background .15s ease,color .15s ease,box-shadow .15s ease}
.ob-review-filter i{font:600 8.5px/1 var(--ob-mono);font-style:normal;padding:2px 4px;border-radius:5px;background:color-mix(in srgb,var(--ob-ink) 8%,transparent);color:var(--ob-ink-3);font-variant-numeric:tabular-nums}
.ob-review-filter:hover{color:var(--ob-ink);background:var(--ob-hover)}
.ob-review-filter.is-active{background:var(--ob-panel-solid);color:var(--ob-ink);box-shadow:0 5px 12px -8px rgba(0,0,0,.45),inset 0 0 0 1px var(--ob-border)}
.ob-review-filter.is-active i{background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-review-filter:focus-visible{outline:2px solid var(--ob-mint);outline-offset:2px}

/* ---------- queue list ---------- */
.ob-review-list{display:flex;flex-direction:column;gap:7px;max-height:640px;overflow-y:auto;overscroll-behavior:contain;padding:2px 4px 4px 1px;scrollbar-width:thin;scrollbar-color:var(--ob-border-strong) transparent}
.ob-review-list::-webkit-scrollbar{width:6px}
.ob-review-list::-webkit-scrollbar-thumb{background:var(--ob-border-2);border-radius:99px}
.ob-review-card{position:relative;display:flex;flex-direction:column;gap:5px;width:100%;min-width:0;flex:none;padding:11px 11px 10px 14px;border:1px solid var(--ob-border);border-radius:13px;background:var(--ob-panel-2);color:var(--ob-ink);font:inherit;text-align:left;cursor:pointer;transition:border-color .16s ease,background .16s ease,box-shadow .16s ease,transform .16s ease}
.ob-review-card::before{content:"";position:absolute;left:-1px;top:13px;bottom:13px;width:2px;border-radius:99px;background:transparent;transition:background .16s ease}
.ob-review-card:hover{border-color:var(--ob-border-strong);background:var(--ob-panel-3);transform:translateY(-1px)}
.ob-review-card.is-selected{border-color:color-mix(in srgb,var(--ob-mint) 44%,var(--ob-border));background:linear-gradient(140deg,color-mix(in srgb,var(--ob-mint) 9%,var(--ob-panel-solid)),var(--ob-panel-solid) 72%);box-shadow:0 14px 30px -24px color-mix(in srgb,var(--ob-mint) 60%,transparent),inset 0 1px 0 var(--ob-sheen)}
.ob-review-card.is-selected::before{background:linear-gradient(180deg,var(--ob-mint),var(--ob-cyan))}
.ob-review-card:focus-visible{outline:2px solid var(--ob-mint);outline-offset:2px}
.ob-review-card__top{display:flex;align-items:center;gap:5px;flex-wrap:wrap;min-width:0}
.ob-review-card__num{font:700 10.5px/1 var(--ob-mono);letter-spacing:.02em;color:var(--ob-mint)}
.ob-review-card__title{font-size:12px;font-weight:650;line-height:1.45;letter-spacing:-.005em;color:var(--ob-ink);overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
.ob-review-card__meta{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:10px;line-height:1.4;color:var(--ob-ink-3)}
.ob-review-card__meta>span{display:inline-flex;align-items:center;gap:3px;min-width:0}
.ob-review-card__bottom{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-top:1px}
.ob-review-card__stats{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;margin-left:auto;font:500 9px/1.3 var(--ob-mono);color:var(--ob-ink-3);font-variant-numeric:tabular-nums}
.ob-review-card__changes{display:inline-flex;gap:4px}
.ob-review-dotsep{color:var(--ob-ink-4);flex:none}
.ob-review-checkdots{display:inline-flex;gap:2.5px;align-items:center}
.ob-review-checkdots i{width:5px;height:5px;border-radius:50%;background:var(--ob-track)}
.ob-review-checkdots i.is-ok{background:var(--ob-mint)}
.ob-review-checkdots i.is-bad{background:var(--ob-rose)}

/* ---------- pills / tones ---------- */
.ob-review-state{display:inline-flex;align-items:center;gap:4px;flex:none;padding:3px 7px;border-radius:999px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-3);font:700 8.5px/1.2 var(--ob-mono);letter-spacing:.04em;text-transform:uppercase;white-space:nowrap}
.ob-review-state.is-open{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 34%,var(--ob-border));background:var(--ob-cyan-soft)}
.ob-review-state.is-merged{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 34%,var(--ob-border));background:var(--ob-mint-soft)}
.ob-review-state.is-closed{color:var(--ob-ink-3);border-color:var(--ob-border);background:var(--ob-panel-2)}
.ob-review-flag{display:inline-flex;align-items:center;padding:3px 6px;border-radius:999px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-3);font:700 8px/1.2 var(--ob-mono);letter-spacing:.03em}
.ob-review-flag.is-warn{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 34%,var(--ob-border));background:var(--ob-amber-soft)}
.ob-review-signal{display:inline-flex;align-items:center;gap:4px;min-width:0;font-size:9.5px;font-weight:650;line-height:1.35;letter-spacing:.005em;color:var(--ob-ink-3)}
.ob-review-signal svg{flex:none}
.ob-review-signal.is-ok{color:var(--ob-mint)}
.ob-review-signal.is-warn{color:var(--ob-amber)}
.ob-review-signal.is-blocked{color:var(--ob-rose)}
.ob-review-signal.is-checking{color:var(--ob-cyan)}
.ob-review-signal.is-muted{color:var(--ob-ink-3)}
.ob-review .is-add{color:var(--ob-mint)}
.ob-review .is-del{color:var(--ob-rose)}

/* ---------- stale / links ---------- */
.ob-review-stale{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:8px 10px;border:1px solid color-mix(in srgb,var(--ob-amber) 38%,transparent);border-radius:11px;background:var(--ob-amber-soft);color:var(--ob-ink-2);font-size:10.5px;line-height:1.55}
.ob-review-stale>svg{flex:none;color:var(--ob-amber)}
.ob-review-stale.is-detail{margin-top:0}
.ob-review-link{display:inline-flex;align-items:center;gap:3px;padding:2px 3px;border:0;border-radius:5px;background:transparent;color:var(--ob-mint);font:650 10px/1.5 var(--ob-font);cursor:pointer;text-decoration:none;white-space:nowrap;transition:color .15s ease,background .15s ease}
.ob-review-link:hover{color:var(--ob-ink);background:var(--ob-hover)}
.ob-review-link:focus-visible{outline:2px solid var(--ob-mint);outline-offset:2px}

/* ---------- skeletons ---------- */
.ob-review-skelwrap{display:flex;flex-direction:column;gap:7px;min-height:220px}
.ob-review-skelcard{display:flex;flex-direction:column;gap:8px;padding:13px 12px;border:1px solid var(--ob-border);border-radius:13px;background:var(--ob-panel-2)}
.ob-review-skel{height:12px;border-radius:6px}
.ob-review-skel--line1{width:62%}
.ob-review-skel--line2{width:88%}
.ob-review-skelrow{display:flex;gap:6px;margin-top:3px}
.ob-review-skel--pill{width:64px;height:18px;border-radius:99px}
.ob-review-detail-skel{display:flex;flex-direction:column;gap:12px;min-height:430px;padding:18px}
.ob-review-detail-skel__head{display:flex;flex-direction:column;gap:8px}
.ob-review-skel--kicker{width:120px;height:10px}
.ob-review-skel--title{width:58%;height:24px}
.ob-review-skel--meta{width:40%;height:11px}
.ob-review-skel--hero{width:100%;height:148px;border-radius:16px}
.ob-review-detail-skel__metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.ob-review-skel--metric{height:74px;border-radius:13px}
.ob-review-skel--block{width:100%;height:108px;border-radius:14px}
.ob-review-skel--tall{height:210px}

/* ---------- detail column ---------- */
.ob-review-detailcol{min-width:0;display:flex;flex-direction:column;gap:12px}
.ob-review-detail{display:flex;flex-direction:column;gap:12px;min-width:0}
.ob-review-detail[aria-busy="true"]{opacity:.72;transition:opacity .15s ease}

/* ---------- hero ---------- */
.ob-review-hero{--rev-accent:var(--ob-amber);--rev-soft:var(--ob-amber-soft);position:relative;overflow:hidden;isolation:isolate;border:1px solid color-mix(in srgb,var(--rev-accent) 30%,var(--ob-border));border-radius:22px;padding:20px 20px 15px;background:linear-gradient(148deg,color-mix(in srgb,var(--rev-accent) 10%,var(--ob-panel-solid)),var(--ob-panel-solid) 46%,color-mix(in srgb,var(--ob-cyan) 5%,var(--ob-panel-solid)));box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen)}
.ob-review-hero.is-ready,.ob-review-verdict.is-ready{--rev-accent:var(--ob-mint);--rev-soft:var(--ob-mint-soft)}
.ob-review-hero.is-blocked,.ob-review-verdict.is-blocked{--rev-accent:var(--ob-rose);--rev-soft:var(--ob-rose-soft)}
.ob-review-hero.is-merged,.ob-review-verdict.is-merged{--rev-accent:var(--ob-cyan);--rev-soft:var(--ob-cyan-soft)}
.ob-review-hero.is-closed,.ob-review-verdict.is-closed{--rev-accent:var(--ob-ink-3);--rev-soft:var(--ob-panel-2)}
.ob-review-hero::before{content:"";position:absolute;inset:0;z-index:-1;background-image:linear-gradient(var(--ob-grid-line) 1px,transparent 1px),linear-gradient(90deg,var(--ob-grid-line) 1px,transparent 1px);background-size:34px 34px;mask-image:linear-gradient(120deg,#000,transparent 68%);pointer-events:none}
.ob-review-hero__glow{position:absolute;z-index:-1;right:-90px;top:-150px;width:360px;height:360px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--rev-accent) 26%,transparent),transparent 66%);filter:blur(8px);opacity:.9;pointer-events:none}
.ob-review-hero__top{position:relative;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}
.ob-review-hero__ident{flex:1 1 300px;min-width:0}
.ob-review-hero__kicker{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;font:700 9px/1.4 var(--ob-mono);letter-spacing:.15em;color:var(--rev-accent);text-transform:uppercase}
.ob-review-hero__kicker>span{color:var(--ob-ink-4);margin:0 1px}
.ob-review-hero__title{margin:7px 0 8px;font-size:clamp(20px,2vw,25px);font-weight:760;line-height:1.24;letter-spacing:-.028em;color:var(--ob-ink);overflow-wrap:anywhere;text-wrap:balance}
.ob-review-hero__meta{display:flex;align-items:center;gap:6px 12px;flex-wrap:wrap;font-size:10.5px;line-height:1.5;color:var(--ob-ink-2)}
.ob-review-hero__meta>span{display:inline-flex;align-items:center;gap:4px;min-width:0;flex-wrap:wrap}
.ob-review-hero__meta svg{flex:none;color:var(--ob-ink-3)}
.ob-review-hero__meta code{font:500 9.5px/1.4 var(--ob-mono);padding:2px 5px;border-radius:5px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2);overflow-wrap:anywhere;max-width:100%}
.ob-review-hero__branch{gap:4px!important}
.ob-review-hero__tools{display:flex;align-items:center;gap:6px;flex-wrap:wrap;flex:none}
.ob-review-hero__tools .ob-btn--outline{background:var(--ob-panel-2)}
.ob-review-hero__actions{position:relative;display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:12px}
.ob-review-hero__spacer{flex:1 1 8px}
.ob-review-hero__archived{display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border:1px dashed var(--ob-border-2);border-radius:9px;color:var(--ob-ink-3);font-size:10.5px;font-weight:600}
.ob-review-hero__actions .ob-btn:disabled{cursor:not-allowed}
.ob-review-closebtn:hover{border-color:color-mix(in srgb,var(--ob-rose) 48%,transparent);background:var(--ob-rose-soft);color:var(--ob-rose)}
.ob-review-hero__actions .ob-btn:focus-visible,.ob-review-queue__head .ob-iconbtn:focus-visible{outline:2px solid var(--ob-mint);outline-offset:2px}

/* ---------- verdict card ---------- */
.ob-review-verdict{position:relative;display:flex;align-items:center;gap:13px;margin-top:15px;padding:12px 13px;border:1px solid color-mix(in srgb,var(--rev-accent) 24%,var(--ob-border));border-radius:15px;background:color-mix(in srgb,var(--rev-accent) 6%,var(--ob-panel-solid));box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-review-verdict__glyph{position:relative;display:grid;place-items:center;flex:none;width:46px;height:46px;border-radius:14px;color:var(--rev-accent);background:var(--rev-soft);border:1px solid color-mix(in srgb,var(--rev-accent) 30%,transparent)}
.ob-review-verdict__ring{position:absolute;inset:-1px;border-radius:inherit;border:1px solid var(--rev-accent);opacity:.4;animation:ob-review-ping 2.8s cubic-bezier(.2,.8,.2,1) infinite;pointer-events:none}
@keyframes ob-review-ping{0%{transform:scale(.9);opacity:.5}65%{transform:scale(1.22);opacity:0}100%{transform:scale(1.22);opacity:0}}
.ob-review-verdict__copy{min-width:0;display:flex;flex-direction:column;gap:2px}
.ob-review-verdict__kicker{font:700 8.5px/1.4 var(--ob-mono);letter-spacing:.14em;color:var(--rev-accent);text-transform:uppercase}
.ob-review-verdict__copy strong{font-size:14.5px;font-weight:730;letter-spacing:-.015em;line-height:1.35;color:var(--ob-ink)}
.ob-review-verdict__copy p{margin:0;font-size:11px;line-height:1.65;color:var(--ob-ink-2)}

/* ---------- blockers / warnings ---------- */
.ob-review-issues{position:relative;margin-top:9px;padding:9px 11px;border-radius:12px;border:1px solid var(--ob-border);background:var(--ob-panel-2)}
.ob-review-issues.is-blockers{border-color:color-mix(in srgb,var(--ob-rose) 36%,transparent);background:color-mix(in srgb,var(--ob-rose) 7%,var(--ob-panel-solid))}
.ob-review-issues.is-warnings{border-color:color-mix(in srgb,var(--ob-amber) 36%,transparent);background:color-mix(in srgb,var(--ob-amber) 7%,var(--ob-panel-solid))}
.ob-review-issues.is-ready-notes{border-color:color-mix(in srgb,var(--ob-mint) 26%,var(--ob-border));background:color-mix(in srgb,var(--ob-mint) 5%,var(--ob-panel-solid))}
.ob-review-issues__head{display:flex;align-items:center;gap:5px;font-size:11px;line-height:1.4;color:var(--ob-ink)}
.ob-review-issues__head svg{flex:none}
.ob-review-issues.is-blockers .ob-review-issues__head{color:var(--ob-rose)}
.ob-review-issues.is-warnings .ob-review-issues__head{color:var(--ob-amber)}
.ob-review-issues.is-ready-notes .ob-review-issues__head{color:var(--ob-mint)}
.ob-review-issues__head span{margin-left:auto;padding:2px 6px;border-radius:99px;background:color-mix(in srgb,currentColor 12%,transparent);font:700 9px/1.25 var(--ob-mono)}
.ob-review-issues ul{display:flex;flex-direction:column;gap:3px;margin:6px 0 0;padding-left:17px;font-size:10.8px;line-height:1.65;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-review-issues li::marker{color:currentColor}

/* ---------- metrics ---------- */
.ob-review-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
.ob-review-metric{display:flex;flex-direction:column;gap:4px;min-width:0;padding:11px 12px;border:1px solid var(--ob-border);border-radius:15px;background:linear-gradient(164deg,var(--ob-panel-2),var(--ob-panel-solid) 78%);box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-review-metric__label{display:inline-flex;align-items:center;gap:5px;font:600 9px/1.35 var(--ob-mono);letter-spacing:.08em;text-transform:uppercase;color:var(--ob-ink-3)}
.ob-review-metric__label svg{flex:none;color:var(--ob-mint)}
.ob-review-metric__num{font-size:22px;font-weight:750;line-height:1.1;letter-spacing:-.03em;color:var(--ob-ink);font-variant-numeric:tabular-nums}
.ob-review-metric__num small{margin-left:3px;font-size:10px;font-weight:600;letter-spacing:0;color:var(--ob-ink-3)}
.ob-review-metric__num--lines{display:inline-flex;align-items:baseline;gap:7px;font-size:18px}
.ob-review-metric__num--mode{font-size:17px;line-height:1.35}
.ob-review-metric__sub{font-size:10px;line-height:1.5;color:var(--ob-ink-3);overflow-wrap:anywhere}

/* ---------- sections ---------- */
.ob-review-section{display:flex;flex-direction:column;gap:11px;padding:15px 16px;border-radius:18px}
.ob-review-sechead{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ob-review-sechead>div:first-child{min-width:0}
.ob-review-sechead h3{margin:4px 0 0;font-size:15px;font-weight:720;letter-spacing:-.018em;line-height:1.3;color:var(--ob-ink)}
.ob-review-gatecount{display:inline-flex;align-items:center;gap:4px;flex:none;padding:5px 8px;border-radius:999px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font:700 9.5px/1.2 var(--ob-mono);font-variant-numeric:tabular-nums;white-space:nowrap}
.ob-review-gatecount.is-ok{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 30%,var(--ob-border));background:var(--ob-mint-soft)}
.ob-review-gatecount.is-bad{color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 32%,var(--ob-border));background:var(--ob-rose-soft)}

/* ---------- gates ---------- */
.ob-review-gates{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0;padding:0;list-style:none}
.ob-review-gate{display:flex;align-items:flex-start;gap:7px;min-width:0;padding:9px 10px;border:1px solid var(--ob-border);border-radius:12px;background:var(--ob-panel-2)}
.ob-review-gate.is-ok{border-color:color-mix(in srgb,var(--ob-mint) 20%,var(--ob-border));background:linear-gradient(135deg,color-mix(in srgb,var(--ob-mint) 5%,var(--ob-panel-2)),var(--ob-panel-2))}
.ob-review-gate.is-bad{border-color:color-mix(in srgb,var(--ob-rose) 34%,var(--ob-border));background:color-mix(in srgb,var(--ob-rose) 6%,var(--ob-panel-2))}
.ob-review-gate__num{flex:none;padding-top:2px;font:600 8.5px/1.3 var(--ob-mono);letter-spacing:.03em;color:var(--ob-ink-4)}
.ob-review-gate__icon{display:inline-grid;place-items:center;flex:none;width:24px;height:24px;border-radius:8px;background:var(--ob-panel-solid);border:1px solid var(--ob-border)}
.ob-review-gate.is-ok .ob-review-gate__icon{color:var(--ob-mint);background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 26%,transparent)}
.ob-review-gate.is-bad .ob-review-gate__icon{color:var(--ob-rose);background:var(--ob-rose-soft);border-color:color-mix(in srgb,var(--ob-rose) 30%,transparent)}
.ob-review-gate__copy{min-width:0;flex:1}
.ob-review-gate__copy strong{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:11.5px;font-weight:660;line-height:1.4;color:var(--ob-ink)}
.ob-review-gate__badge{display:inline-flex;align-items:center;padding:2px 5px;border-radius:5px;background:var(--ob-rose-soft);color:var(--ob-rose);font:700 8px/1.2 var(--ob-mono);letter-spacing:.03em}
.ob-review-gate__copy p{margin:2px 0 0;font-size:10.3px;line-height:1.6;color:var(--ob-ink-3);overflow-wrap:anywhere}

/* ---------- manifest ---------- */
.ob-review-manifest,.ob-review-changes{scroll-margin-top:12px}
.ob-review-mtag{display:inline-flex;align-items:center;gap:4px;flex:none;padding:5px 8px;border-radius:999px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2);font:600 9px/1.2 var(--ob-mono);letter-spacing:.02em;white-space:nowrap}
.ob-review-mtag.is-explicit{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 28%,var(--ob-border));background:var(--ob-mint-soft)}
.ob-review-mtag.is-auto{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 28%,var(--ob-border));background:var(--ob-cyan-soft)}
.ob-review-mtag.is-unknown{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 30%,var(--ob-border));background:var(--ob-amber-soft)}
.ob-review-manifest__row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ob-review-manifest__note{font-size:10.8px;line-height:1.6;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-review-manifest__chips{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-review-mchip{padding:2px 6px;border-radius:6px;border:1px solid var(--ob-border);background:var(--ob-input);font:500 9px/1.45 var(--ob-mono);color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-review-mchip.is-added{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 28%,transparent);background:var(--ob-mint-soft)}
.ob-review-mchip.is-removed{color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 28%,transparent);background:var(--ob-rose-soft)}
.ob-review-metarows{display:flex;flex-direction:column;border-top:1px dashed var(--ob-border);padding-top:3px}
.ob-review-metarow{display:flex;align-items:flex-start;gap:9px;padding:6px 0;border-bottom:1px dashed var(--ob-border);min-width:0}
.ob-review-metarow:last-child{border-bottom:0}
.ob-review-metarow__label{flex:none;width:92px;font:600 9.5px/1.6 var(--ob-mono);letter-spacing:.02em;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-review-metarow__values{display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0;flex:1;font:500 10px/1.55 var(--ob-mono);color:var(--ob-ink-2)}
.ob-review-metarow__values svg{flex:none;color:var(--ob-ink-4)}
.ob-review-metarow__before{padding:1px 5px;border-radius:5px;background:var(--ob-rose-soft);color:var(--ob-ink-2);overflow-wrap:anywhere;max-width:100%}
.ob-review-metarow__after{padding:1px 5px;border-radius:5px;background:var(--ob-mint-soft);color:var(--ob-ink);overflow-wrap:anywhere;max-width:100%}
.ob-review-manifest__error{display:flex;align-items:flex-start;gap:6px;padding:7px 9px;border-radius:9px;border:1px solid color-mix(in srgb,var(--ob-rose) 28%,transparent);background:var(--ob-rose-soft);font-size:10.5px;line-height:1.55;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-review-manifest__error svg{flex:none;margin-top:2px;color:var(--ob-rose)}

/* ---------- changes ---------- */
.ob-review-changes__tools{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ob-review-changes__count{font:600 9.5px/1.4 var(--ob-mono);color:var(--ob-ink-3);letter-spacing:.02em}
.ob-review-changes__list{display:flex;flex-direction:column;gap:8px;min-width:0}
.ob-review-change{min-width:0;border:1px solid var(--ob-border);border-radius:14px;background:var(--ob-panel-2);overflow:hidden;transition:border-color .16s ease,background .16s ease}
.ob-review-change.is-open{border-color:color-mix(in srgb,var(--ob-mint) 28%,var(--ob-border));background:var(--ob-panel-solid)}
.ob-review-change__head{display:flex;align-items:center;gap:8px;width:100%;min-width:0;padding:10px 11px;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;transition:background .15s ease}
.ob-review-change__head:hover{background:var(--ob-hover)}
.ob-review-change__head:focus-visible{outline:2px solid var(--ob-mint);outline-offset:-2px}
.ob-review-change__chev{display:inline-flex;flex:none;color:var(--ob-ink-3);transition:transform .18s ease}
.ob-review-change.is-open .ob-review-change__chev{transform:rotate(90deg);color:var(--ob-mint)}
.ob-review-change__kind{display:inline-flex;align-items:center;gap:3px;flex:none;padding:3px 6px;border-radius:6px;border:1px solid var(--ob-border);font:700 8.5px/1.25 var(--ob-mono);letter-spacing:.03em}
.ob-review-change__kind.is-mint{color:var(--ob-mint);background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 28%,transparent)}
.ob-review-change__kind.is-cyan{color:var(--ob-cyan);background:var(--ob-cyan-soft);border-color:color-mix(in srgb,var(--ob-cyan) 28%,transparent)}
.ob-review-change__kind.is-rose{color:var(--ob-rose);background:var(--ob-rose-soft);border-color:color-mix(in srgb,var(--ob-rose) 30%,transparent)}
.ob-review-change__kind.is-muted{color:var(--ob-ink-3);background:var(--ob-panel-2)}
.ob-review-change__id{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1}
.ob-review-change__id strong{font-size:11.5px;font-weight:650;line-height:1.4;color:var(--ob-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-review-change__id code{font:500 9px/1.45 var(--ob-mono);color:var(--ob-ink-3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-review-change__stat{display:inline-flex;align-items:baseline;gap:5px;flex:none;margin-left:auto;padding:3px 6px;border-radius:6px;border:1px solid var(--ob-border);background:var(--ob-input);font:600 9px/1.3 var(--ob-mono);font-variant-numeric:tabular-nums}
.ob-review-change__body{display:flex;flex-direction:column;gap:9px;min-width:0;padding:10px 11px 11px;border-top:1px dashed var(--ob-border);animation:ob-fade .2s ease both}
.ob-review-change__hint{display:flex;align-items:flex-start;gap:6px;margin:0;font-size:10.5px;line-height:1.6;color:var(--ob-ink-2)}
.ob-review-change__hint svg{flex:none;margin-top:2px;color:var(--ob-mint)}
.ob-review-change__hint.is-warn svg{color:var(--ob-amber)}
.ob-review-change__foot{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:7px;border-top:1px dashed var(--ob-border)}
.ob-review-change__filemeta{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;min-width:0;font:500 9px/1.5 var(--ob-mono);color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-review-change__filemeta code{font:500 9px/1.4 var(--ob-mono);color:var(--ob-ink-2)}
.ob-review-issue{display:flex;align-items:flex-start;gap:7px;padding:8px 9px;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font-size:10.5px;line-height:1.55;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-review-issue>svg{flex:none;margin-top:2px}
.ob-review-issue.is-bad{border-color:color-mix(in srgb,var(--ob-rose) 30%,transparent);background:var(--ob-rose-soft)}
.ob-review-issue.is-bad>svg{color:var(--ob-rose)}
.ob-review-issue.is-warn{border-color:color-mix(in srgb,var(--ob-amber) 30%,transparent);background:var(--ob-amber-soft)}
.ob-review-issue.is-warn>svg{color:var(--ob-amber)}
.ob-review-issue strong{display:block;font-size:10.5px;color:var(--ob-ink)}
.ob-review-issue p{margin:1px 0 0;font-size:10px;color:var(--ob-ink-2)}

/* ---------- field diff ---------- */
.ob-review-fields{display:flex;flex-direction:column;gap:6px}
.ob-review-field{padding:8px 9px 9px;border:1px solid var(--ob-border);border-radius:11px;background:var(--ob-panel-2);min-width:0}
.ob-review-field.is-changed{border-color:color-mix(in srgb,var(--ob-cyan) 24%,var(--ob-border))}
.ob-review-field.is-important{border-color:color-mix(in srgb,var(--ob-amber) 34%,var(--ob-border));background:linear-gradient(140deg,color-mix(in srgb,var(--ob-amber) 5%,var(--ob-panel-2)),var(--ob-panel-2))}
.ob-review-field__label{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:10.5px;font-weight:650;color:var(--ob-ink)}
.ob-review-field__imp{padding:2px 5px;border-radius:5px;background:var(--ob-amber-soft);color:var(--ob-amber);font:700 8px/1.2 var(--ob-mono);letter-spacing:.03em}
.ob-review-field__status{margin-left:auto;font:600 8.5px/1.2 var(--ob-mono);color:var(--ob-ink-3)}
.ob-review-field.is-added .ob-review-field__status{color:var(--ob-mint)}
.ob-review-field.is-removed .ob-review-field__status{color:var(--ob-rose)}
.ob-review-field.is-changed .ob-review-field__status{color:var(--ob-cyan)}
.ob-review-field__values{display:grid;grid-template-columns:minmax(0,1fr);gap:5px;margin-top:6px;align-items:start}
.ob-review-field.is-changed .ob-review-field__values{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)}
.ob-review-field__col{min-width:0;display:flex;flex-direction:column;gap:3px}
.ob-review-field__tag{font:600 8px/1.3 var(--ob-mono);letter-spacing:.07em;color:var(--ob-ink-3);text-transform:uppercase}
.ob-review-field__val{padding:6px 8px;border:1px solid var(--ob-border);border-radius:8px;background:var(--ob-input);font-size:10.8px;line-height:1.62;color:var(--ob-ink-2);overflow-wrap:anywhere;white-space:pre-wrap}
.ob-review-field__col.is-after .ob-review-field__val{color:var(--ob-ink);border-color:color-mix(in srgb,var(--ob-mint) 20%,var(--ob-border));background:color-mix(in srgb,var(--ob-mint) 4%,var(--ob-input))}
.ob-review-field__col.is-before .ob-review-field__val{border-color:color-mix(in srgb,var(--ob-rose) 18%,var(--ob-border))}
.ob-review-field__arrow{display:inline-flex;align-items:center;justify-content:center;color:var(--ob-ink-4);padding-top:20px}

/* ---------- line diff ---------- */
.ob-review-diff{display:flex;flex-direction:column;min-width:0;border:1px solid var(--ob-border);border-radius:12px;overflow:hidden;background:var(--ob-input)}
.ob-review-diff__bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:7px 10px;border-bottom:1px solid var(--ob-border);background:var(--ob-panel-2);font:600 8.5px/1.35 var(--ob-mono);letter-spacing:.07em;color:var(--ob-ink-3)}
.ob-review-diff__name{display:inline-flex;align-items:center;gap:4px;color:var(--ob-ink-2)}
.ob-review-diff__meta{letter-spacing:.02em}
.ob-review-hunk{min-width:0}
.ob-review-hunk+.ob-review-hunk{border-top:1px solid var(--ob-border)}
.ob-review-hunk__head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:5px 10px;background:color-mix(in srgb,var(--ob-cyan) 5%,var(--ob-panel-2));font:500 9px/1.45 var(--ob-mono);color:var(--ob-ink-3)}
.ob-review-hunk__path{color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-review-hunk__head code{font:500 9px/1.45 var(--ob-mono);color:var(--ob-ink-3);white-space:nowrap}
.ob-review-hunk__body{overflow-x:auto;overscroll-behavior-x:contain;padding:4px 0;scrollbar-width:thin;scrollbar-color:var(--ob-border-strong) transparent}
.ob-review-hunk__body::-webkit-scrollbar{height:7px}
.ob-review-hunk__body::-webkit-scrollbar-thumb{background:var(--ob-border-2);border-radius:99px}
.ob-review-line{display:flex;align-items:flex-start;width:max-content;min-width:100%;padding:0 12px 0 4px;font:500 10.5px/1.7 var(--ob-mono);color:var(--ob-ink-2)}
.ob-review-line__no{flex:none;width:30px;padding-right:7px;text-align:right;color:var(--ob-ink-4);font-variant-numeric:tabular-nums;user-select:none}
.ob-review-line__sign{flex:none;width:16px;text-align:center;color:var(--ob-ink-3);user-select:none}
.ob-review-line__code{white-space:pre;color:inherit}
.ob-review-line.is-add{background:color-mix(in srgb,var(--ob-mint) 10%,transparent)}
.ob-review-line.is-add .ob-review-line__sign,.ob-review-line.is-add .ob-review-line__code{color:var(--ob-mint)}
.ob-review-line.is-add .ob-review-line__code{color:var(--ob-ink)}
.ob-review-line.is-del{background:color-mix(in srgb,var(--ob-rose) 9%,transparent)}
.ob-review-line.is-del .ob-review-line__sign{color:var(--ob-rose)}
.ob-review-line.is-del .ob-review-line__sign{font-weight:700}
.ob-review-line.is-del .ob-review-line__code{color:var(--ob-ink-2)}
.ob-review-nodiff,.ob-review-truncate{display:flex;align-items:flex-start;gap:5px;margin:0;font-size:10px;line-height:1.6;color:var(--ob-ink-3)}
.ob-review-nodiff svg,.ob-review-truncate svg{flex:none;margin-top:2px}
.ob-review-truncate{padding:7px 10px;border-top:1px dashed var(--ob-border);background:var(--ob-panel-2)}
.ob-review-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}

/* ---------- footnote ---------- */
.ob-review-footnote{display:flex;align-items:flex-start;gap:7px;padding:1px 4px 3px;font-size:10.3px;line-height:1.65;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-review-footnote svg{flex:none;margin-top:2px;color:var(--ob-mint);opacity:.85}

/* ---------- void / empty states ---------- */
.ob-review-void{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-width:0;min-height:360px;padding:36px 24px;text-align:center;border-style:dashed;background:linear-gradient(160deg,var(--ob-panel-2),var(--ob-panel-solid));animation:ob-rise .3s cubic-bezier(.2,.8,.2,1) both}
.ob-review-void--error{border-color:color-mix(in srgb,var(--ob-rose) 30%,var(--ob-border));background:linear-gradient(160deg,color-mix(in srgb,var(--ob-rose) 5%,var(--ob-panel-2)),var(--ob-panel-solid))}
.ob-review-void__glyph{display:inline-grid;place-items:center;width:54px;height:54px;flex:none;margin-bottom:5px;border-radius:17px;border:1px dashed color-mix(in srgb,var(--ob-mint) 36%,var(--ob-border-2));background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-review-void__glyph.is-danger{border-color:color-mix(in srgb,var(--ob-rose) 36%,var(--ob-border-2));background:var(--ob-rose-soft);color:var(--ob-rose)}
.ob-review-void h2{margin:0;font-size:18px;font-weight:730;letter-spacing:-.02em;line-height:1.3;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-review-void p{max-width:480px;margin:0 0 6px;font-size:11.5px;line-height:1.72;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-review-void>.ob-btn{margin-top:4px}
.ob-review-void__actions{display:flex;align-items:center;justify-content:center;gap:7px;flex-wrap:wrap;margin-top:3px}
.ob-review-void__points{display:flex;align-items:center;justify-content:center;gap:6px 13px;flex-wrap:wrap;margin-top:8px;padding-top:11px;border-top:1px dashed var(--ob-border);width:min(480px,100%);font-size:9.5px;color:var(--ob-ink-3)}
.ob-review-void__points span{display:inline-flex;align-items:center;gap:4px}
.ob-review-void__points svg{color:var(--ob-mint)}

/* ---------- confirm modal ---------- */
.ob-review-modal{z-index:160}
.ob-review-confirm{width:min(600px,100%);padding:20px;border-color:color-mix(in srgb,var(--ob-mint) 32%,transparent);background:linear-gradient(158deg,color-mix(in srgb,var(--ob-mint) 7%,var(--ob-panel-solid)),color-mix(in srgb,var(--ob-cyan) 4%,var(--ob-panel-solid)) 58%,var(--ob-panel-solid))}
.ob-review-confirm.is-close{border-color:color-mix(in srgb,var(--ob-rose) 34%,transparent);background:linear-gradient(158deg,color-mix(in srgb,var(--ob-rose) 7%,var(--ob-panel-solid)),var(--ob-panel-solid) 62%)}
.ob-review-confirm .ob-amodal__title h3{font-size:16.5px;overflow-wrap:anywhere}
.ob-review-confirm .ob-amodal__title h3#ob-review-confirm-title{display:block}
.ob-review-confirm__summary{display:flex;flex-direction:column;gap:9px;padding:11px 12px;border:1px solid var(--ob-border);border-radius:13px;background:var(--ob-panel-2);margin-bottom:10px}
.ob-review-confirm__pr{display:flex;flex-direction:column;gap:4px;min-width:0}
.ob-review-confirm__pr strong{font-size:12px;font-weight:660;line-height:1.45;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-review-confirm__pr>span{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;min-width:0;color:var(--ob-ink-3)}
.ob-review-confirm__pr code{font:500 9.5px/1.4 var(--ob-mono);padding:2px 5px;border-radius:5px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink-2);overflow-wrap:anywhere;max-width:100%}
.ob-review-confirm__grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:0}
.ob-review-confirm__grid>div{min-width:0;padding:7px 9px;border:1px solid var(--ob-border);border-radius:9px;background:var(--ob-input)}
.ob-review-confirm__grid dt{font:600 8px/1.35 var(--ob-mono);letter-spacing:.08em;text-transform:uppercase;color:var(--ob-ink-3);margin-bottom:2px}
.ob-review-confirm__grid dd{margin:0;font-size:10.5px;line-height:1.55;font-weight:600;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-review-confirm__grid dd code{font:600 9.5px/1.4 var(--ob-mono)}
.ob-review-confirm__warns{display:flex;flex-direction:column;gap:4px;margin:0 0 11px;padding:8px 10px 8px 26px;border:1px solid color-mix(in srgb,var(--ob-amber) 30%,transparent);border-radius:10px;background:var(--ob-amber-soft);font-size:10px;line-height:1.55;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-review-confirm__warns li::marker{color:var(--ob-amber)}
.ob-review-modalerror{display:flex;align-items:flex-start;gap:7px;margin:0 0 11px;padding:9px 10px;border:1px solid color-mix(in srgb,var(--ob-rose) 36%,transparent);border-radius:11px;background:var(--ob-rose-soft);color:var(--ob-ink-2);font-size:10.5px;line-height:1.6;overflow-wrap:anywhere}
.ob-review-modalerror>svg{flex:none;margin-top:2px;color:var(--ob-rose)}
.ob-review-modalerror strong{display:block;font-size:11px;color:var(--ob-ink)}
.ob-review-modalerror p{margin:1px 0 0;font-size:10.5px;color:var(--ob-ink-2)}
.ob-review-confirm .ob-amodal__actions{margin-top:2px}
.ob-review-confirm .ob-amodal__actions .ob-btn{min-height:36px}
.ob-review-modal .ob-amodal__glyph.is-danger{color:var(--ob-rose)}

/* ---------- container responsive ---------- */
@container ob (max-width:1180px){
  .ob-review-grid{grid-template-columns:minmax(256px,288px) minmax(0,1fr);gap:13px}
  .ob-review-hero{padding:17px 17px 13px}
  .ob-review-metrics{gap:7px}
  .ob-review-metric{padding:10px 11px}
  .ob-review-section{padding:14px 14px}
}
@container ob (max-width:1080px){
  .ob-review-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-review-gates{grid-template-columns:minmax(0,1fr)}
  .ob-review-detail-skel__metrics{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-review-queue{padding:14px 11px 8px}
  .ob-review-list{max-height:560px}
}
@container ob (max-width:900px){
  .ob-review-grid{grid-template-columns:minmax(0,1fr)}
  .ob-review-queue{padding:14px 12px 8px}
  .ob-review-list{max-height:330px}
  .ob-review-queue__empty{min-height:170px}
  .ob-review-void{min-height:280px}
  .ob-review-detailcol{min-width:0}
}
@container ob (max-width:760px){
  .ob-review-hero{padding:16px 14px 13px;border-radius:19px}
  .ob-review-hero__title{font-size:21px}
  .ob-review-verdict{padding:11px 11px;gap:10px}
  .ob-review-verdict__glyph{width:42px;height:42px;border-radius:13px}
  .ob-review-verdict__copy strong{font-size:13.5px}
  .ob-review-section{border-radius:16px;padding:13px 12px}
  .ob-review-metrics{gap:7px}
  .ob-review-metric{padding:10px 10px}
  .ob-review-metric__num{font-size:20px}
  .ob-review-metric__num--mode{font-size:15.5px}
}
@container ob (max-width:640px){
  .ob-review{gap:13px}
  .ob-review__headside{justify-content:flex-start;gap:6px}
  .ob-review-grid{gap:11px}
  .ob-review-queue{padding:12px 10px 7px;border-radius:17px}
  .ob-review-queue__head h2{font-size:15px}
  .ob-review-list{max-height:305px}
  .ob-review-card{padding:10px 9px 9px 12px}
  .ob-review-filters{gap:2px;padding:2px}
  .ob-review-filter{height:28px;font-size:9.5px;gap:2px}
  .ob-review-filter i{padding:2px 3px;font-size:8px}
  .ob-review-hero{border-radius:18px;padding:14px 12px 12px}
  .ob-review-hero__title{font-size:19px;margin:6px 0 7px}
  .ob-review-hero__meta{gap:5px 9px;font-size:10px}
  .ob-review-hero__tools{width:100%;justify-content:flex-start}
  .ob-review-hero__actions{gap:6px}
  .ob-review-hero__spacer{display:none}
  .ob-review-hero__actions .ob-btn--ghost{margin-right:auto}
  .ob-review-hero__actions .ob-btn--mint,.ob-review-hero__actions .ob-review-closebtn{flex:1 1 auto;min-height:34px}
  .ob-review-verdict{align-items:flex-start;padding:10px 10px;border-radius:13px;gap:9px}
  .ob-review-verdict__glyph{width:38px;height:38px;border-radius:11px}
  .ob-review-verdict__glyph svg{width:18px;height:18px}
  .ob-review-verdict__copy strong{font-size:12.8px}
  .ob-review-verdict__copy p{font-size:10.5px;line-height:1.6}
  .ob-review-issues{padding:8px 9px;border-radius:10px}
  .ob-review-issues ul{font-size:10.3px;padding-left:15px}
  .ob-review-metrics{gap:6px}
  .ob-review-metric{padding:9px;border-radius:12px;gap:3px}
  .ob-review-metric__label{font-size:8px;letter-spacing:.05em;gap:3px}
  .ob-review-metric__num{font-size:19px}
  .ob-review-metric__num--lines{font-size:15px;gap:5px}
  .ob-review-metric__num--mode{font-size:14px}
  .ob-review-metric__sub{font-size:9.3px;line-height:1.45}
  .ob-review-section{padding:12px 10px;border-radius:15px;gap:9px}
  .ob-review-sechead h3{font-size:14px}
  .ob-review-gate{padding:8px 9px;gap:6px}
  .ob-review-gate__copy p{font-size:9.8px}
  .ob-review-change__head{padding:9px 9px;gap:6px;flex-wrap:wrap}
  .ob-review-change__id{flex:1 1 150px}
  .ob-review-change__stat{margin-left:20px}
  .ob-review-change__body{padding:9px 9px 10px}
  .ob-review-field{padding:8px}
  .ob-review-field__values{gap:4px}
  .ob-review-field__val{font-size:10.3px;padding:5px 7px}
  .ob-review-diff__bar{padding:6px 8px}
  .ob-review-hunk__head{padding:5px 8px}
  .ob-review-line{font-size:10px;line-height:1.65;padding-right:10px}
  .ob-review-line__no{width:24px;padding-right:5px}
  .ob-review-line__sign{width:13px}
  .ob-review-metarow{flex-direction:column;gap:3px}
  .ob-review-metarow__label{width:auto}
  .ob-review-void{padding:26px 14px;min-height:250px;gap:5px}
  .ob-review-void h2{font-size:16px}
  .ob-review-void p{font-size:10.8px}
  .ob-review-void__glyph{width:46px;height:46px;border-radius:14px}
  .ob-review-void__actions .ob-btn{min-height:34px}
  .ob-review-footnote{font-size:9.8px;padding:0 2px 2px}
  .ob-review-confirm{padding:15px 13px;max-height:calc(100dvh - 24px);border-radius:17px}
  .ob-review-confirm .ob-amodal__head{gap:9px;margin-bottom:10px}
  .ob-review-confirm .ob-amodal__glyph{width:36px;height:36px}
  .ob-review-confirm .ob-amodal__title h3{font-size:15px}
  .ob-review-confirm .ob-amodal__desc{font-size:11px;margin-bottom:12px}
  .ob-review-confirm__summary{padding:9px;gap:7px}
  .ob-review-confirm__grid{gap:5px}
  .ob-review-confirm__grid>div{padding:6px 7px}
  .ob-review-confirm__grid dd{font-size:10px}
  .ob-review-confirm .ob-amodal__actions{gap:6px}
  .ob-review-confirm .ob-amodal__actions .ob-btn{flex:1 1 auto;min-height:36px}
  .ob-review-skel--hero{height:130px}
  .ob-review-detail-skel{padding:13px;min-height:380px}
}
@container ob (max-width:480px){
  .ob-review-field.is-changed .ob-review-field__values{grid-template-columns:minmax(0,1fr)}
  .ob-review-field__arrow{transform:rotate(90deg);justify-self:start;padding-top:0}
  .ob-review-card__bottom{align-items:flex-start}
  .ob-review-card__stats{margin-left:0}
  .ob-review-confirm__grid{grid-template-columns:minmax(0,1fr)}
  .ob-review-void__points{gap:5px 9px}
}
@media (prefers-reduced-motion: reduce){
  .ob-review-verdict__ring{animation:none;opacity:0}
  .ob-review-card,.ob-review-change,.ob-review-change__chev,.ob-review-filter,.ob-review-link{transition:none}
  .ob-review-void,.ob-review-change__body{animation:none}
}
`;

// src/client/styles-settings.js
var settings = String.raw`
/* ============================================================
   SETTINGS
   ============================================================ */
.ob-settings-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,340px);gap:14px;align-items:start}
.ob-settings-main,.ob-settings-side{display:flex;flex-direction:column;gap:12px;min-width:0}
.ob-setcard{padding:17px 18px 15px;overflow:hidden}
.ob-setcard--compact{padding:15px 16px 14px}
.ob-setcard__head{display:flex;align-items:flex-start;gap:10px;margin-bottom:13px;flex-wrap:wrap}
.ob-setcard--compact .ob-setcard__head{margin-bottom:10px}
.ob-setcard__icon{display:inline-grid;place-items:center;width:36px;height:36px;border-radius:11px;flex:none;border:1px solid transparent}
.ob-setcard__icon.is-cyan{background:var(--ob-cyan-soft);color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 22%,transparent)}
.ob-setcard__icon.is-mint{background:var(--ob-mint-soft);color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent)}
.ob-setcard__icon.is-amber{background:var(--ob-amber-soft);color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 22%,transparent)}
.ob-setcard__icon.is-violet{background:var(--ob-violet-soft);color:var(--ob-violet);border-color:color-mix(in srgb,var(--ob-violet) 22%,transparent)}
.ob-setcard__head>div:not(.ob-setcard__head-side){flex:1;min-width:160px}
.ob-setcard__head h2{margin:0 0 2px;font-size:14px;font-weight:690;letter-spacing:-.015em;color:var(--ob-ink);line-height:1.4}
.ob-setcard__head p{margin:0;font-size:10px;line-height:1.65;color:var(--ob-ink-2)}
.ob-setcard__head-side{display:inline-flex;align-items:center;gap:7px;flex:none;margin-left:auto}
.ob-setcard__label{font-size:10px;color:var(--ob-ink-3);white-space:nowrap}
.ob-setrow{display:flex;flex-direction:column;gap:11px}
.ob-setrow+.ob-setrow{margin-top:13px;padding-top:13px;border-top:1px dashed var(--ob-border)}
.ob-setrow--split{flex-direction:row;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.ob-setrow--split.ob-setrow--bordered{margin-top:12px;padding-top:12px;border-top:1px dashed var(--ob-border)}
.ob-setrow__label{display:flex;flex-direction:column;gap:2px;min-width:0;flex:0 0 auto}
.ob-setrow--split .ob-setrow__label{flex:1 1 220px}
.ob-setrow__label>strong{font-size:10.5px;font-weight:650;color:var(--ob-ink);line-height:1.5;display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-setrow__label>span{font-size:10px;line-height:1.6;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-setrow__actions{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;flex:none}
.ob-count-pill{display:inline-grid;place-items:center;min-width:18px;height:17px;padding:0 5px;border-radius:6px;background:var(--ob-panel-3);border:1px solid var(--ob-border);font:650 10px var(--ob-mono);color:var(--ob-ink-2);font-variant-numeric:tabular-nums}

/* interval editor */
.ob-interval{display:flex;flex-direction:column;gap:9px}
.ob-interval__presets{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.ob-interval__preset{display:flex;flex-direction:column;align-items:flex-start;gap:1px;padding:8px 9px;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink-2);cursor:pointer;text-align:left;transition:all .15s ease;min-width:0}
.ob-interval__preset:hover{border-color:var(--ob-border-2);background:var(--ob-hover);color:var(--ob-ink)}
.ob-interval__preset strong{font-size:11px;font-weight:650;line-height:1.4;color:var(--ob-ink);white-space:nowrap}
.ob-interval__preset span{font-size:10px;line-height:1.45;color:var(--ob-ink-3);white-space:nowrap}
.ob-interval__preset.is-active{border-color:color-mix(in srgb,var(--ob-cyan) 46%,transparent);background:var(--ob-cyan-soft);box-shadow:0 0 0 1px color-mix(in srgb,var(--ob-cyan) 12%,transparent),inset 0 1px 0 var(--ob-sheen)}
.ob-interval__preset.is-active strong{color:var(--ob-cyan)}
.ob-interval__preset.is-active span{color:var(--ob-ink-2)}
.ob-interval__custom{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap;padding:10px 11px;border-radius:11px;border:1px solid var(--ob-border);background:var(--ob-input)}
.ob-interval__slider-wrap{flex:1 1 220px;min-width:160px;display:flex;flex-direction:column;gap:3px;padding-top:7px}
.ob-range{appearance:none;-webkit-appearance:none;width:100%;height:6px;border-radius:4px;border:0;outline:0;cursor:pointer;background:linear-gradient(90deg,var(--range-color,var(--ob-mint)) 0%,var(--range-color,var(--ob-mint)) var(--fill,40%),var(--ob-track) var(--fill,40%),var(--ob-track) 100%)}
.ob-range::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:var(--ob-panel-solid);border:2px solid var(--range-color,var(--ob-mint));box-shadow:0 2px 8px rgba(0,0,0,.4),0 0 0 3px color-mix(in srgb,var(--range-color,var(--ob-mint)) 14%,transparent);cursor:grab;transition:transform .12s ease}
.ob-range::-webkit-slider-thumb:hover{transform:scale(1.12)}
.ob-range::-moz-range-thumb{width:13px;height:13px;border-radius:50%;background:var(--ob-panel-solid);border:2px solid var(--range-color,var(--ob-mint));box-shadow:0 2px 8px rgba(0,0,0,.4);cursor:grab}
.ob-range::-moz-range-track{background:var(--ob-track);border-radius:4px;height:6px}
.ob-range:focus-visible::-webkit-slider-thumb{box-shadow:0 0 0 4px color-mix(in srgb,var(--range-color,var(--ob-mint)) 28%,transparent)}
.ob-range.is-mint{--range-color:var(--ob-mint)}
.ob-range.is-cyan{--range-color:var(--ob-cyan)}
.ob-range--mint{--range-color:var(--ob-mint)}
.ob-range--cyan{--range-color:var(--ob-cyan)}
.ob-range.is-amber{--range-color:var(--ob-amber)}
.ob-interval .ob-range{--range-color:var(--ob-cyan)}
.ob-interval__ticks{display:flex;justify-content:space-between;gap:4px;font:500 10px var(--ob-mono);color:var(--ob-ink-4);padding:0 1px}
.ob-interval__number{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-stepbtn{display:inline-grid;place-items:center;width:28px;height:32px;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink-2);cursor:pointer;transition:all .14s ease;flex:none}
.ob-stepbtn:hover{border-color:var(--ob-border-2);background:var(--ob-hover);color:var(--ob-ink)}
.ob-stepbtn:active{transform:scale(.96)}
.ob-interval__field{display:inline-flex;align-items:center;gap:4px;height:32px;padding:0 8px;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-input);transition:border-color .14s ease}
.ob-interval__field:focus-within{border-color:color-mix(in srgb,var(--ob-cyan) 48%,transparent);box-shadow:0 0 0 3px var(--ob-cyan-soft)}
.ob-interval__field input{width:55px;border:0;outline:0;background:transparent;color:var(--ob-ink);font:650 12px var(--ob-mono);text-align:right;appearance:textfield;-moz-appearance:textfield;padding:0}
.ob-interval__field input::-webkit-outer-spin-button,.ob-interval__field input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
.ob-interval__field span{font-size:10px;color:var(--ob-ink-3);white-space:nowrap}
.ob-interval__apply{height:32px;white-space:nowrap}
.ob-interval__foot{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:10px;line-height:1.6;color:var(--ob-ink-3);padding:0 1px}
.ob-interval__preview{font-size:10px;color:var(--ob-ink-2);display:inline-flex;align-items:center;gap:3px;flex-wrap:wrap}
.ob-interval__preview strong{color:var(--ob-cyan);font-weight:650}
.ob-interval__preview.is-dirty strong{color:var(--ob-amber)}

/* injection summary */
.ob-injectcfg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:13px}
.ob-injectcfg__item{padding:10px 10px 9px;border-radius:11px;border:1px solid var(--ob-border);background:var(--ob-input);min-width:0}
.ob-injectcfg__tag{display:inline-flex;align-items:center;height:18px;padding:0 5px;border-radius:5px;font:600 10px var(--ob-font);margin-bottom:5px}
.ob-injectcfg__tag.is-mint{background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-injectcfg__tag.is-cyan{background:var(--ob-cyan-soft);color:var(--ob-cyan)}
.ob-injectcfg__tag.is-amber{background:var(--ob-amber-soft);color:var(--ob-amber)}
.ob-injectcfg__item strong{display:block;font:650 14px var(--ob-mono);letter-spacing:-.02em;color:var(--ob-ink);line-height:1.35;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-injectcfg__item strong small{font:500 10px var(--ob-font);color:var(--ob-ink-3);letter-spacing:0}
.ob-injectcfg__item p{margin:3px 0 0;font-size:10px;line-height:1.6;color:var(--ob-ink-3)}

/* repo source */
.ob-repo-view{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 11px;border-radius:12px;border:1px solid var(--ob-border);background:var(--ob-input)}
.ob-repo-view__main{display:flex;align-items:center;gap:9px;min-width:0}
.ob-repo-view__icon{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:10px;background:var(--ob-cyan-soft);color:var(--ob-cyan);border:1px solid color-mix(in srgb,var(--ob-cyan) 20%,transparent);flex:none}
.ob-repo-view__main>div{min-width:0}
.ob-repo-view__main strong{display:block;font:650 11px var(--ob-mono);color:var(--ob-ink);letter-spacing:-.01em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-repo-view__meta{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-top:3px;font-size:10px;color:var(--ob-ink-3)}
.ob-repo-view__meta span{display:inline-flex;align-items:center;gap:3px;white-space:nowrap}
.ob-repo-view__meta .ob-icon{color:var(--ob-ink-4)}
.ob-repo-edit{margin-top:8px;padding:11px;border-radius:12px;border:1px dashed var(--ob-border-2);background:color-mix(in srgb,var(--ob-input) 72%,transparent);animation:ob-fade .2s ease both}
.ob-repo-edit__fields{display:flex;align-items:flex-end;gap:6px;flex-wrap:wrap}
.ob-repo-edit__fields label{display:flex;flex-direction:column;gap:3px;flex:1 1 110px;min-width:92px}
.ob-repo-edit__fields label.is-ref{flex:0 1 130px}
.ob-repo-edit__fields label span{font:650 10px var(--ob-mono);letter-spacing:.08em;text-transform:uppercase;color:var(--ob-ink-3);padding-left:1px}
.ob-repo-edit__fields input{height:32px;width:100%;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-input);padding:0 8px;color:var(--ob-ink);font:500 10px var(--ob-mono);outline:0;transition:border-color .14s ease,box-shadow .14s ease}
.ob-repo-edit__fields input:focus{border-color:color-mix(in srgb,var(--ob-cyan) 48%,transparent);box-shadow:0 0 0 3px var(--ob-cyan-soft)}
.ob-repo-edit__slash{display:inline-grid;place-items:center;height:32px;width:10px;color:var(--ob-ink-4);font:600 11px var(--ob-mono);flex:none}
.ob-repo-edit__foot{display:flex;align-items:center;justify-content:space-between;gap:9px;flex-wrap:wrap;margin-top:9px}
.ob-repo-edit__foot>span{display:inline-flex;align-items:flex-start;gap:5px;flex:1 1 240px;font-size:10px;line-height:1.6;color:var(--ob-ink-3)}
.ob-repo-edit__foot .ob-icon{flex:none;margin-top:1px;color:var(--ob-ink-4)}
.ob-confirm{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:9px;padding:9px 10px;border-radius:10px;border:1px solid color-mix(in srgb,var(--ob-rose) 28%,transparent);background:var(--ob-rose-soft);color:var(--ob-ink);font-size:10px;line-height:1.6;animation:ob-fade .18s ease both}
.ob-confirm>span{flex:1 1 240px;min-width:0}
.ob-confirm>.ob-icon{flex:none;color:var(--ob-rose)}

/* tool docs */
.ob-tool-docs{display:flex;flex-direction:column;gap:4px}
.ob-tool-doc{display:flex;align-items:flex-start;gap:7px;padding:7px 8px;border-radius:9px;border:1px solid var(--ob-border);background:var(--ob-input);min-width:0}
.ob-tool-doc__icon{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:7px;background:var(--ob-violet-soft);color:var(--ob-violet);flex:none}
.ob-tool-doc>div{min-width:0;display:flex;flex-direction:column;gap:1px}
.ob-tool-doc code{font:600 10px var(--ob-mono);color:var(--ob-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-tool-doc p{margin:0;font-size:10px;line-height:1.55;color:var(--ob-ink-3)}
.ob-tool-docs__foot{display:flex;align-items:flex-start;gap:5px;margin-top:9px;padding-top:8px;border-top:1px dashed var(--ob-border);font-size:10px;line-height:1.65;color:var(--ob-ink-3)}
.ob-tool-docs__foot .ob-icon{flex:none;margin-top:1px;color:var(--ob-ink-4)}

/* privacy */
.ob-privacy{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.ob-privacy li{display:flex;align-items:flex-start;gap:6px;font-size:10px;line-height:1.68;color:var(--ob-ink-2)}
.ob-privacy li>.ob-icon{flex:none;margin-top:1px;color:var(--ob-mint)}
.ob-privacy code{font:500 10px var(--ob-mono);color:var(--ob-ink);background:var(--ob-panel-2);padding:1px 3px;border-radius:3px;border:1px solid var(--ob-border);word-break:break-all}
.ob-data-path{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 8px;margin-top:10px;padding:8px 9px;border-radius:9px;border:1px dashed var(--ob-border);background:var(--ob-input);font-size:10px}
.ob-data-path span{color:var(--ob-ink-3);white-space:nowrap}
.ob-data-path code{font:500 10px var(--ob-mono);color:var(--ob-ink-2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}

/* about */
.ob-aboutcard{background:linear-gradient(158deg,color-mix(in srgb,var(--ob-panel-solid) 88%,transparent),color-mix(in srgb,var(--ob-mint-soft) 32%,var(--ob-panel)))}
.ob-aboutcard__brand{display:flex;align-items:center;gap:9px;margin-bottom:9px}
.ob-aboutcard__mark{display:inline-grid;place-items:center;width:36px;height:36px;border-radius:11px;background:linear-gradient(140deg,var(--ob-mint-soft),var(--ob-cyan-soft));color:var(--ob-mint);border:1px solid color-mix(in srgb,var(--ob-mint) 26%,transparent);flex:none}
.ob-aboutcard__brand>div{display:flex;flex-direction:column;gap:1px;min-width:0}
.ob-aboutcard__brand strong{font-size:12px;font-weight:700;letter-spacing:-.015em;color:var(--ob-ink);line-height:1.4}
.ob-aboutcard__brand span{font-size:10px;color:var(--ob-ink-3)}
.ob-aboutcard>p{margin:0 0 10px;font-size:10px;line-height:1.7;color:var(--ob-ink-2)}
.ob-aboutcard__links{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-aboutcard__links a,.ob-aboutcard__links button{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 7px;border-radius:7px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink-2);font:550 10px var(--ob-font);cursor:pointer;text-decoration:none;transition:all .14s ease;white-space:nowrap}
.ob-aboutcard__links a:hover,.ob-aboutcard__links button:hover{border-color:var(--ob-border-2);color:var(--ob-ink);background:var(--ob-hover)}

/* segmented control (shared with drawer) */
.ob-seg{display:inline-flex;align-items:center;gap:2px;padding:2px;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-input)}
.ob-seg__btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;height:23px;padding:0 7px;border:0;border-radius:6px;background:transparent;color:var(--ob-ink-3);font:550 10px var(--ob-font);cursor:pointer;white-space:nowrap;transition:all .14s ease}
.ob-seg__btn:hover{color:var(--ob-ink)}
.ob-seg__btn.is-active{background:var(--ob-panel-3);color:var(--ob-ink);box-shadow:0 3px 8px -5px rgba(0,0,0,.5),inset 0 1px 0 var(--ob-sheen)}
.ob-seg__btn:disabled{opacity:.5;cursor:not-allowed}
.ob-seg--sm{padding:1px}
.ob-seg--sm .ob-seg__btn{height:21px;font-size:10px;padding:0 6px}

@container ob (max-width:1080px){
  .ob-settings-grid{grid-template-columns:1fr}
  .ob-settings-side{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}
  .ob-settings-side .ob-aboutcard{grid-column:1/-1}
}
@container ob (max-width:760px){
  .ob-injectcfg{grid-template-columns:1fr}
  .ob-interval__presets{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-settings-side{grid-template-columns:1fr}
  .ob-setcard{padding:14px 13px 12px}
}
`;

// src/client/styles-overlays.js
var overlays = String.raw`
/* ============================================================
   DETAIL DRAWER
   ============================================================ */
.ob-drawer-layer{position:absolute;inset:0;z-index:120;display:flex;justify-content:flex-end;background:rgba(2,7,14,.58);backdrop-filter:blur(6px);animation:ob-fade .18s ease both}
.ob-root[data-theme="light"] .ob-drawer-layer{background:rgba(18,36,54,.34)}
.ob-drawer{position:relative;width:min(560px,100%);height:100%;display:flex;flex-direction:column;background:linear-gradient(180deg,var(--ob-panel-solid),color-mix(in srgb,var(--ob-panel-solid) 94%,var(--ob-bg-2)));border-left:1px solid var(--ob-border-2);box-shadow:-36px 0 90px -30px rgba(0,0,0,.8);animation:ob-slide-in .3s cubic-bezier(.2,.8,.2,1) both;overflow:hidden}
.ob-drawer__hero{position:relative;flex:none;padding:18px 20px 15px;border-bottom:1px solid var(--ob-border);background:radial-gradient(440px 200px at 88% -20%,var(--ob-cyan-soft),transparent 70%),radial-gradient(320px 180px at 0% 110%,var(--ob-mint-soft),transparent 75%);overflow:hidden}
.ob-drawer__hero::after{content:"";position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(circle at 1px 1px,var(--ob-grid-line) 1px,transparent 1.2px);background-size:18px 18px;mask-image:linear-gradient(120deg,#000,transparent 72%);-webkit-mask-image:linear-gradient(120deg,#000,transparent 72%);z-index:0}
.ob-drawer__hero>*{position:relative;z-index:1}
.ob-drawer__topline{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:9px}
.ob-drawer__badges{display:flex;align-items:center;gap:5px;flex-wrap:wrap;min-width:0}
.ob-drawer__close{flex:none;background:var(--ob-input);border:1px solid var(--ob-border)}
.ob-drawer__title{margin:0 0 5px;font-size:21px;font-weight:760;letter-spacing:-.03em;line-height:1.3;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-drawer__summary{margin:0 0 11px;font-size:11px;line-height:1.75;color:var(--ob-ink-2);max-width:480px}
.ob-drawer__rule{position:relative;padding:10px 12px 10px 13px;border-radius:11px;border:1px solid color-mix(in srgb,var(--ob-mint) 20%,transparent);background:linear-gradient(140deg,color-mix(in srgb,var(--ob-mint-soft) 70%,transparent),color-mix(in srgb,var(--ob-input) 72%,transparent));margin-bottom:11px}
.ob-drawer__rulelabel{display:inline-flex;align-items:center;gap:4px;font:650 10px var(--ob-mono);letter-spacing:.1em;color:var(--ob-mint);margin-bottom:4px;text-transform:uppercase}
.ob-drawer__rule p{margin:0;font-size:12px;line-height:1.75;font-weight:550;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-drawer__meta{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 12px;margin:0}
.ob-drawer__meta>div{min-width:0;display:flex;flex-direction:column;gap:1px}
.ob-drawer__meta dt{font-size:10px;letter-spacing:.04em;color:var(--ob-ink-4);text-transform:uppercase;font-weight:600}
.ob-drawer__meta dd{margin:0;font-size:10px;line-height:1.5;color:var(--ob-ink-2);font-weight:550;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-drawer__body{flex:1;min-height:0;overflow-y:auto;padding:15px 20px 22px;display:flex;flex-direction:column;gap:14px;scrollbar-width:thin}
.ob-drawer__controls{padding:12px 13px 11px;border-radius:13px;border:1px solid var(--ob-border);background:var(--ob-input);display:flex;flex-direction:column;gap:10px}
.ob-drawer__ctrlrow{display:flex;align-items:center;justify-content:space-between;gap:12px}
.ob-drawer__ctrlcopy{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 auto}
.ob-drawer__ctrlcopy strong{font-size:10.5px;font-weight:650;color:var(--ob-ink);line-height:1.5;display:flex;align-items:center;gap:4px}
.ob-drawer__ctrlcopy span{font-size:10px;line-height:1.65;color:var(--ob-ink-3);max-width:350px}
.ob-drawer__ctrlrow .ob-toggle,.ob-drawer__ctrlrow .ob-seg{flex:none}
.ob-drawer__ctrlfoot{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:9px;border-top:1px dashed var(--ob-border)}
.ob-drawer__ctrlnote{display:inline-flex;align-items:flex-start;gap:5px;font-size:10px;line-height:1.6;color:var(--ob-ink-3);flex:1 1 220px}
.ob-drawer__ctrlnote .ob-icon{flex:none;margin-top:1px;color:var(--ob-ink-4)}
.ob-drawer__section{display:flex;flex-direction:column;gap:8px;min-width:0}
.ob-drawer__section>h4{display:flex;align-items:center;gap:5px;margin:0;font-size:10px;font-weight:650;letter-spacing:.01em;color:var(--ob-ink);line-height:1.5}
.ob-drawer__section>h4 .ob-icon{color:var(--ob-ink-3)}
.ob-drawer__tags{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-drawer__tags--row{padding-top:2px}
.ob-wscode{font:500 10px/1.55 var(--ob-mono);color:var(--ob-cyan);background:var(--ob-cyan-soft);border:1px solid color-mix(in srgb,var(--ob-cyan) 22%,transparent);border-radius:6px;padding:3px 6px;overflow-wrap:anywhere}
.ob-drawer__checks{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px}
.ob-drawer__checks li{display:flex;align-items:flex-start;gap:7px;padding:7px 9px;border-radius:9px;border:1px solid var(--ob-border);background:var(--ob-input)}
.ob-drawer__checks li>span{display:inline-grid;place-items:center;width:17px;height:17px;border-radius:5px;background:var(--ob-mint-soft);color:var(--ob-mint);font:650 10px var(--ob-mono);flex:none;margin-top:1px}
.ob-drawer__checks li>p{margin:0;font-size:10px;line-height:1.72;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-drawer__md{padding:13px 14px;border-radius:13px;border:1px solid var(--ob-border);background:var(--ob-input);min-width:0}
.ob-drawer__md .ob-md__p,.ob-drawer__md .ob-md__list,.ob-drawer__md .ob-md__quote{font-size:11px;line-height:1.85;color:var(--ob-ink-2)}
.ob-drawer__md .ob-md__h{color:var(--ob-ink)}
.ob-drawer__md .ob-md__pre{background:var(--ob-panel-2);border:1px solid var(--ob-border)}
.ob-drawer__empty{margin:0;font-size:10px;line-height:1.7;color:var(--ob-ink-3)}
.ob-drawer__source{display:flex;flex-direction:column;gap:9px;padding-top:12px;border-top:1px dashed var(--ob-border)}
.ob-drawer__sourceinfo{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:10px;color:var(--ob-ink-3)}
.ob-drawer__sourcelabel{display:inline-flex;align-items:center;gap:4px;white-space:nowrap;color:var(--ob-ink-3)}
.ob-drawer__sourceinfo code{font:500 10px var(--ob-mono);color:var(--ob-ink-2);background:var(--ob-panel-2);border:1px solid var(--ob-border);padding:2px 5px;border-radius:5px;overflow-wrap:anywhere}
.ob-drawer__fingerprint{font:500 10px var(--ob-mono);color:var(--ob-ink-4);margin-left:auto;white-space:nowrap}
.ob-drawer__sourceactions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}

/* ============================================================
   COMMAND PALETTE
   ============================================================ */
.ob-cmd-layer{position:absolute;inset:0;z-index:140;display:flex;align-items:flex-start;justify-content:center;padding:9vh 16px 24px;background:rgba(2,7,14,.62);backdrop-filter:blur(8px);animation:ob-fade .15s ease both}
.ob-root[data-theme="light"] .ob-cmd-layer{background:rgba(18,36,54,.32)}
.ob-cmd{width:min(620px,100%);max-height:min(560px,78vh);display:flex;flex-direction:column;border-radius:18px;border:1px solid var(--ob-border-2);background:var(--ob-panel-solid);box-shadow:0 40px 100px -26px rgba(0,0,0,.9),0 0 0 1px rgba(0,0,0,.2),inset 0 1px 0 var(--ob-sheen);overflow:hidden;animation:ob-pop-in .22s cubic-bezier(.2,.85,.3,1) both}
.ob-cmd__search{display:flex;align-items:center;gap:9px;padding:11px 13px;border-bottom:1px solid var(--ob-border);background:linear-gradient(180deg,var(--ob-hover),transparent);flex:none}
.ob-cmd__searchicon{display:inline-flex;color:var(--ob-mint);flex:none}
.ob-cmd__input{flex:1;min-width:0;height:34px;border:0;outline:0;background:transparent;color:var(--ob-ink);font:550 14px var(--ob-font);letter-spacing:-.01em}
.ob-cmd__input::placeholder{color:var(--ob-ink-4);font-weight:450;font-size:12.5px}
.ob-cmd__list{flex:1;min-height:0;overflow-y:auto;padding:7px 7px 5px;scrollbar-width:thin}
.ob-cmd__group{display:flex;align-items:center;gap:7px;padding:8px 8px 5px;font:650 10px var(--ob-mono);letter-spacing:.11em;color:var(--ob-ink-4);text-transform:uppercase}
.ob-cmd__group i{flex:1;height:1px;background:linear-gradient(90deg,var(--ob-border),transparent)}
.ob-cmd__item{position:relative;display:flex;align-items:center;gap:9px;width:100%;padding:7px 8px;border:1px solid transparent;border-radius:10px;background:transparent;color:var(--ob-ink);text-align:left;cursor:pointer;min-width:0;transition:background .1s ease,border-color .1s ease}
.ob-cmd__item.is-active{background:var(--ob-panel-3);border-color:var(--ob-border-2);box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-cmd__item.is-mint.is-active{background:color-mix(in srgb,var(--ob-mint-soft) 62%,var(--ob-panel-2))}
.ob-cmd__item.is-cyan.is-active{background:color-mix(in srgb,var(--ob-cyan-soft) 62%,var(--ob-panel-2))}
.ob-cmd__item.is-amber.is-active{background:color-mix(in srgb,var(--ob-amber-soft) 62%,var(--ob-panel-2))}
.ob-cmd__itemicon{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:9px;background:var(--ob-panel-2);border:1px solid var(--ob-border);color:var(--ob-ink-2);flex:none}
.ob-cmd__itemicon--mint{background:var(--ob-mint-soft);color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent)}
.ob-cmd__itemicon--cyan{background:var(--ob-cyan-soft);color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 22%,transparent)}
.ob-cmd__itemicon--amber{background:var(--ob-amber-soft);color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 22%,transparent)}
.ob-cmd__itemcopy{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.ob-cmd__itemcopy strong{font-size:11.5px;font-weight:650;color:var(--ob-ink);line-height:1.45;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-cmd__itemcopy>span{font-size:10px;line-height:1.55;color:var(--ob-ink-3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-cmd__itemmeta{font-size:10px;color:var(--ob-ink-3);flex:none;white-space:nowrap;border:1px solid var(--ob-border);background:var(--ob-input);padding:2px 5px;border-radius:5px;max-width:150px;overflow:hidden;text-overflow:ellipsis}
.ob-cmd__enter{display:inline-flex;color:var(--ob-ink-4);flex:none;opacity:0;transition:opacity .1s ease}
.ob-cmd__item.is-active .ob-cmd__enter{opacity:1;color:var(--ob-ink-2)}
.ob-cmd__empty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:38px 18px;gap:4px}
.ob-cmd__empty>span{display:inline-grid;place-items:center;width:46px;height:46px;border-radius:14px;background:var(--ob-panel-2);border:1px solid var(--ob-border);color:var(--ob-ink-3);margin-bottom:4px}
.ob-cmd__empty strong{font-size:12px;font-weight:650;color:var(--ob-ink)}
.ob-cmd__empty p{margin:0;font-size:10px;line-height:1.65;color:var(--ob-ink-3);max-width:320px}
.ob-cmd__foot{display:flex;align-items:center;gap:11px;flex-wrap:wrap;padding:9px 13px;border-top:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-input) 55%,transparent);font-size:10px;color:var(--ob-ink-3);flex:none}
.ob-cmd__foot>span{display:inline-flex;align-items:center;gap:3px;white-space:nowrap}
.ob-cmd__footbrand{margin-left:auto;color:var(--ob-ink-3)}
.ob-cmd__footbrand .ob-icon{color:var(--ob-mint)}

/* ============================================================
   TOASTS
   ============================================================ */
.ob-toasts{position:absolute;right:16px;bottom:16px;z-index:160;display:flex;flex-direction:column;gap:7px;align-items:flex-end;pointer-events:none;max-width:min(380px,calc(100% - 24px))}
.ob-toasts[hidden]{display:none}
.ob-toast{pointer-events:auto;display:flex;align-items:flex-start;gap:8px;width:100%;padding:10px 10px 10px 11px;border-radius:12px;border:1px solid var(--ob-border-2);background:var(--ob-panel-solid);box-shadow:0 22px 50px -18px rgba(0,0,0,.82),inset 0 1px 0 var(--ob-sheen);animation:ob-toast-in .28s cubic-bezier(.2,.85,.3,1) both}
.ob-toast--success{border-color:color-mix(in srgb,var(--ob-mint) 34%,var(--ob-border-2))}
.ob-toast--error{border-color:color-mix(in srgb,var(--ob-rose) 40%,var(--ob-border-2))}
.ob-toast--info{border-color:color-mix(in srgb,var(--ob-cyan) 32%,var(--ob-border-2))}
.ob-toast__icon{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:8px;flex:none;background:var(--ob-panel-2);color:var(--ob-ink-2)}
.ob-toast--success .ob-toast__icon{background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-toast--error .ob-toast__icon{background:var(--ob-rose-soft);color:var(--ob-rose)}
.ob-toast--info .ob-toast__icon{background:var(--ob-cyan-soft);color:var(--ob-cyan)}
.ob-toast__body{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;padding-top:1px}
.ob-toast__body strong{font-size:10.5px;font-weight:650;color:var(--ob-ink);line-height:1.45;overflow-wrap:anywhere}
.ob-toast__body p{margin:0;font-size:10px;line-height:1.6;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-toast__close{display:inline-grid;place-items:center;width:22px;height:22px;border:0;border-radius:6px;background:transparent;color:var(--ob-ink-3);cursor:pointer;flex:none}
.ob-toast__close:hover{background:var(--ob-hover);color:var(--ob-ink)}

/* ============================================================
   RESPONSIVE SHELL
   ============================================================ */
@container ob (max-width:1180px){
  .ob-topbar__search{width:34px;padding:0;justify-content:center;gap:0}
  .ob-topbar__search>span,.ob-topbar__search .ob-kbd{display:none}
  .ob-repochip__copy strong{max-width:200px}
}
@container ob (max-width:1080px){
  .ob-sidebar{width:214px}
  .ob-topbar{gap:10px;padding:0 16px}
  .ob-topbar__brand{width:190px}
  .ob-repochip .ob-statuspill{display:none}
  .ob-repochip__copy strong{max-width:180px}
  .ob-main__bar{padding:0 18px}
  .ob-main__inner{padding:18px 18px 30px;gap:13px}
}
@container ob (max-width:900px){
  .ob-topbar{height:58px;padding:0 12px;gap:8px}
  .ob-topbar__menu{display:inline-grid}
  .ob-topbar__brand{width:auto;flex:1;gap:8px}
  .ob-topbar__brandtext{display:none}
  .ob-topbar__context{display:none}
  .ob-topbar__search{display:none}
  .ob-topbar__syncbtn{padding:0 9px}
  .ob-topbar__countdown{padding:0}
  .ob-topbar__countcopy span{display:none}
  .ob-topbar__countcopy strong{font-size:10.5px}
  .ob-sidebar{position:absolute;left:0;top:0;bottom:0;z-index:100;width:246px;transform:translateX(-102%);transition:transform .26s cubic-bezier(.2,.8,.2,1);box-shadow:30px 0 70px -30px rgba(0,0,0,.85);background:var(--ob-panel-solid)}
  .ob-sidebar.is-open{transform:translateX(0)}
  .ob-sidebar__mobilehead{display:flex}
  .ob-scrim{display:block;position:absolute;inset:0;z-index:90;background:rgba(2,7,14,.56);backdrop-filter:blur(4px);animation:ob-fade .18s ease both}
  .ob-root[data-theme="light"] .ob-scrim{background:rgba(18,36,54,.3)}
  .ob-main__bar{padding:0 13px;height:42px}
  .ob-main__crumbing{min-width:0}
  .ob-main__inner{padding:14px 12px 26px;gap:12px}
  .ob-hero{grid-template-columns:1fr;padding:22px 18px 20px;min-height:0;border-radius:20px;gap:4px}
  .ob-hero__art{order:-1;margin-bottom:-8px}
  .ob-orbit{transform:scale(.82);transform-origin:center;margin:-18px 0}
  .ob-hero h1{font-size:clamp(28px,7vw,38px)}
  .ob-ov-grid,.ob-ov-grid--lower{grid-template-columns:1fr}
  .ob-flow-summary{grid-template-columns:1fr}
  .ob-drawer{width:min(520px,100%)}
  .ob-drawer__meta{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-toasts{right:10px;bottom:10px;left:10px;max-width:none;align-items:stretch}
}
@container ob (max-width:640px){
  .ob-topbar{gap:6px;padding:0 9px}
  .ob-topbar__right{gap:5px}
  .ob-topbar__countdown{display:none}
  .ob-topbar__syncbtn{padding:0 8px;height:32px}
  .ob-topbar__syncbtn span{display:none}
  .ob-toolbar{gap:7px}
  .ob-search{flex-basis:100%}
  .ob-pagehead{margin-bottom:2px}
  .ob-pagehead h1{font-size:23px}
  .ob-pagehead__count strong{font-size:32px}
  .ob-cmd-layer{padding:6vh 8px 16px}
  .ob-cmd{max-height:84vh;border-radius:16px}
  .ob-cmd__itemmeta{display:none}
  .ob-cmd__footbrand{display:none}
  .ob-drawer__body{padding:12px 14px 20px}
  .ob-drawer__hero{padding:15px 14px 13px}
  .ob-drawer__title{font-size:18px}
  .ob-drawer__meta{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-layer__head{gap:7px}
  .ob-layer__counter{padding:4px 7px}
  .ob-flow .ob-toolbelt{grid-template-columns:1fr 1fr}
  .ob-demandrow__meta code{display:none}
  .ob-activity-card{padding:12px 11px}
}
@media (prefers-reduced-motion:reduce){
  .ob-root *,.ob-root *::before,.ob-root *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}
}
`;

// src/client/styles.js
var styles = [core, overview, standards, authoring, bridge, flow, review, settings, overlays].join("\n");

// src/client/entry.jsx
var inject = ["slots", "connection"];
function OnboardSyncView({ connection, sessionId }) {
  const rootRef = (0, import_react14.useRef)(null);
  (0, import_react14.useLayoutEffect)(() => {
    const root = rootRef.current;
    const scrollBody = root?.closest?.("[data-conversation-scroll]");
    if (!scrollBody) return void 0;
    let viewArea = null;
    let ancestor = root.parentElement;
    while (ancestor && ancestor !== scrollBody) {
      if (window.getComputedStyle(ancestor).display !== "contents") viewArea = ancestor;
      ancestor = ancestor.parentElement;
    }
    const previousViewArea = viewArea ? { flex: viewArea.style.flex, height: viewArea.style.height, minHeight: viewArea.style.minHeight } : null;
    if (viewArea) {
      viewArea.style.flex = "1 1 0";
      viewArea.style.height = "100%";
      viewArea.style.minHeight = "0";
    }
    const previousImmersive = scrollBody.getAttribute("data-onboard-sync-immersive");
    const composerSeat = scrollBody.querySelector(":scope > [data-composer-seat]");
    const previousAriaHidden = composerSeat?.getAttribute("aria-hidden") ?? null;
    const previousInert = composerSeat?.inert ?? false;
    scrollBody.setAttribute("data-onboard-sync-immersive", "true");
    if (composerSeat) {
      composerSeat.setAttribute("aria-hidden", "true");
      composerSeat.inert = true;
    }
    return () => {
      if (viewArea && previousViewArea) {
        viewArea.style.flex = previousViewArea.flex;
        viewArea.style.height = previousViewArea.height;
        viewArea.style.minHeight = previousViewArea.minHeight;
      }
      if (previousImmersive === null) scrollBody.removeAttribute("data-onboard-sync-immersive");
      else scrollBody.setAttribute("data-onboard-sync-immersive", previousImmersive);
      if (composerSeat) {
        if (previousAriaHidden === null) composerSeat.removeAttribute("aria-hidden");
        else composerSeat.setAttribute("aria-hidden", previousAriaHidden);
        composerSeat.inert = previousInert;
      }
    };
  }, []);
  return import_react14.default.createElement(
    "div",
    { className: "ob-view-host", ref: rootRef, "data-ob-immersive-view": "true" },
    import_react14.default.createElement(App, { connection, sessionId })
  );
}
function apply(ctx) {
  ctx.effect(() => {
    const tag = document.createElement("style");
    tag.dataset.plugin = "dsh-onboard-sync";
    tag.textContent = styles;
    document.head.append(tag);
    return () => {
      tag.remove();
    };
  }, "dsh-onboard-sync: styles");
  if (!ctx.slots?.inject || !ctx.slots?.register) return;
  ctx.slots.inject(
    "conversation.view",
    () => ctx.slots.register(
      {
        name: "conversation.view",
        id: "onboard-sync",
        order: 24,
        label: () => "\u540C\u9891 Onboard",
        inject: (sessionId) => ({
          connection: ctx.connection,
          sessionId: String(sessionId)
        })
      },
      OnboardSyncView
    )
  );
}

return module.exports; } });
