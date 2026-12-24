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
  const raw = language === "en" ? EN[key] ?? key : key;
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
