// Runtime language selection and lookup for the client i18n layer.
//
// The UI follows the DeepSeek Harness locale: zh* → Chinese, everything else
// → English. These tests lock the mapping, interpolation and the English
// catalogue fallback behaviour (never render a raw key when a translation
// exists; never throw on non-string input).
import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { EN } from "../src/client/i18n-en.js";
import {
  countUnit,
  getLanguage,
  languageFromLocale,
  notifyLanguageChange,
  onLanguageChange,
  setLanguage,
  t
} from "../src/client/i18n.js";

afterEach(() => setLanguage("zh"));

test("languageFromLocale: Chinese locales select zh; every other locale selects en", () => {
  for (const active of ["zh", "zh-CN", "zh-Hans", "zh-TW", "zh_HK", " ZH-cn "]) {
    assert.equal(languageFromLocale(active), "zh", `expected zh for ${JSON.stringify(active)}`);
  }
  for (const active of ["en", "en-US", "en-GB", "ja-JP", "fr", "de-DE", "ko-KR", ""]) {
    assert.equal(languageFromLocale(active), "en", `expected en for ${JSON.stringify(active)}`);
  }
  assert.equal(languageFromLocale(null), "en");
  assert.equal(languageFromLocale(undefined), "en");
});

test("setLanguage/getLanguage: only 'en' switches to English, everything else falls back to zh", () => {
  assert.equal(getLanguage(), "zh");
  assert.equal(setLanguage("en"), "en");
  assert.equal(getLanguage(), "en");
  assert.equal(setLanguage("zh"), "zh");
  assert.equal(setLanguage("en-US"), "zh");
  assert.equal(getLanguage(), "zh");
});

test("t: translates known keys, keeps unknown keys readable and interpolates placeholders", () => {
  setLanguage("en");
  assert.equal(t("设置"), "Settings");
  assert.equal(t("总览"), "Overview");
  assert.equal(t("打开导航"), "Open navigation");
  assert.equal(t("{{v0}}/{{v1}} 项通过", { v0: 3, v1: 4 }), "3/4 checks passed");
  assert.equal(t("{{v0}}/{{v1}} 项通过", { v0: 3 }), "3/{{v1}} checks passed");
  assert.equal(t("{{v0}} 天前", { v0: 2 }), "2d ago");
  assert.equal(t("未知键 · unknown-key"), "未知键 · unknown-key");

  setLanguage("zh");
  assert.equal(t("设置"), "设置");
  assert.equal(t("{{v0}}/{{v1}} 项通过", { v0: 3, v1: 4 }), "3/4 项通过");
  assert.equal(t("01 / 渲染"), "01 / 渲染");
  assert.equal(t("REPORT / 只读体检报告"), "只读体检报告");
  assert.equal(t("RELEASE CHECK / 发布体检"), "发布体检");
});

test("countUnit: English units agree with singular and plural counts; Chinese units stay untouched", () => {
  setLanguage("en");
  assert.equal(countUnit(1, " 条", "standard", "standards"), " standard");
  assert.equal(countUnit(0, " 条", "standard", "standards"), " standards");
  assert.equal(countUnit(2, " 条", "standard", "standards"), " standards");
  assert.equal(countUnit("1", " 次", "prompt injection", "prompt injections"), " prompt injection");
  assert.equal(countUnit("2", " 次", "prompt injection", "prompt injections"), " prompt injections");
  setLanguage("zh");
  assert.equal(countUnit(1, " 条", "standard", "standards"), " 条");
  assert.equal(countUnit(5, " 个本机快照", "local snapshot", "local snapshots"), " 个本机快照");
});

test("English catalogue: core navigation and page copy are present and no value is blank", () => {
  const required = [
    "同频 Onboard",
    "总览",
    "规范库",
    "常用",
    "进阶工具",
    "团队洞察",
    "交付健康",
    "体检与时光机",
    "设置",
    "打开导航"
  ];
  for (const key of required) {
    assert.equal(typeof EN[key], "string", `missing English entry for ${key}`);
    assert.ok(EN[key].trim().length > 0, `blank English entry for ${key}`);
  }
  for (const [key, value] of Object.entries(EN)) {
    assert.equal(typeof value, "string", `non-string English value for ${key}`);
    assert.ok(value.length > 0, `blank English value for ${key}`);
  }
});

test("language listeners are notified after a switch and a throwing listener cannot break the switch", () => {
  const seen = [];
  const offA = onLanguageChange((lang) => seen.push(`a:${lang}`));
  const offB = onLanguageChange(() => {
    throw new Error("listener boom");
  });
  const offC = onLanguageChange((lang) => seen.push(`c:${lang}`));
  setLanguage("en");
  notifyLanguageChange();
  assert.deepEqual(seen, ["a:en", "c:en"]);
  offA();
  offB();
  offC();
  notifyLanguageChange();
  assert.deepEqual(seen, ["a:en", "c:en"]);
});
