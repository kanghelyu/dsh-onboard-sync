// Runtime i18n for the Onboard Sync client.
//
// Chinese is the source language: every `t("…")` key is the Chinese source
// string, so a key doubles as its own zh-CN translation and the English table
// (generated into ./i18n-en.js) maps the same keys to English copy.
//
// The active language follows the DeepSeek Harness locale (ctx.locale): Chinese
// for a Chinese (`zh*`) Harness, English for English and every other language.
// The entry component applies
// it before the first render and re-applies it whenever the host locale changes.

import { EN } from "./i18n-en.js";

let language = "zh";
const listeners = new Set();
const PLACEHOLDER = /\{\{(\w+)\}\}/g;
// A handful of section labels keep an English technical prefix in their
// source key ("REPORT / 只读体检报告"). The English table keeps that prefix
// on purpose; in Chinese it is visual noise, so drop it when rendering.
const ZH_BILINGUAL_PREFIX = /^[A-Z0-9][A-Z0-9 &·/.,'\-]*? \/ /;

// Numeric indices ("01 / 渲染") are not English prefixes; keep them in zh-CN.
function stripBilingualPrefix(key) {
  return key.replace(ZH_BILINGUAL_PREFIX, (prefix) => (prefix.match(/[A-Z]/g) || []).length >= 2 ? "" : prefix);
}

// Chinese copy should read as one language. A few source keys kept English
// technical phrases (system prompt, prompt, section, rule, always/matching);
// render the Chinese equivalent in zh-CN while the English table stays unchanged.
function zhText(key) {
  return stripBilingualPrefix(key)
    .replace(/\s*system prompt section\s*/gi, "系统提示词段")
    .replace(/\s*system prompt\s*/gi, "系统提示词")
    .replace(/\s*动态提示词 section\s*/g, "动态提示词段")
    .replace(/\s*动态 section\s*/g, "动态提示词段")
    .replace(/\s*always 规则\s*/g, "常驻规则")
    .replace(/\s*matching 规则\s*/g, "场景规则")
    .replace(/\s*英文 prompt\s*/g, "英文提示词")
    .replace(/\s*补齐 prompt\s*/g, "补齐提示词")
    .replace(/\s*缺少 prompt\s*/g, "缺少提示词")
    .replace(/\s*\brule\b\s*/g, "规则");
}

export function languageFromLocale(active) {
  const value = typeof active === "string" && active.trim()
    ? active
    : (typeof document !== "undefined" && document.documentElement ? document.documentElement.lang : "") ||
      (typeof navigator !== "undefined" && navigator.language) ||
      "";
  return /^zh(?:[-_]|$)/i.test(String(value || "").trim()) ? "zh" : "en";
}

export function setLanguage(next) {
  language = next === "en" ? "en" : "zh";
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.lang = language === "en" ? "en" : "zh-CN";
  }
  return language;
}

export function getLanguage() {
  return language;
}

export function onLanguageChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function notifyLanguageChange() {
  for (const listener of [...listeners]) {
    try {
      listener(language);
    } catch {
      // A listener must never break the language switch itself.
    }
  }
}

export function t(key, params) {
  const raw = language === "en" ? EN[key] ?? key : zhText(key);
  if (!params) return raw;
  return raw.replace(PLACEHOLDER, (match, name) => params[name] === undefined || params[name] === null ? match : String(params[name]));
}

// Pick a trailing count unit that agrees with the number in English, while
// keeping the source Chinese unit untouched. The returned English string keeps
// the leading space so call sites can append it straight after the number.
export function countUnit(count, zhUnit, enSingular, enPlural) {
  if (language !== "en") return zhUnit;
  return ` ${Number(count) === 1 ? enSingular : enPlural}`;
}
