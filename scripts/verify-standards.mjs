#!/usr/bin/env node
// Validate a standards repository with the same parser the plugin uses.
// Usage: npm run verify:standards -- --repo <path-to-standards-repo>
import { readFile, readdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { MANIFEST_PATH, buildSnapshotFromFiles, parseManifest } from "../src/host/core.js";

function arg(name, fallback = null) {
  const index = process.argv.indexOf(name);
  return index >= 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}

const defaultRepo = fileURLToPath(new URL("../../onboard-sync-standards-repo/", import.meta.url));
const repoPath = resolve(arg("--repo", process.env.ONBOARD_STANDARDS_REPO ?? defaultRepo));
const owner = arg("--owner", "kanghelyu");
const repo = arg("--repo-name", "dsh-onboard-sync-standards");
const ref = arg("--ref", "main");

async function main() {
  const files = {};
  let manifestRaw;
  try {
    manifestRaw = await readFile(join(repoPath, MANIFEST_PATH), "utf8");
  } catch (error) {
    console.error(`✗ 找不到 ${join(repoPath, MANIFEST_PATH)}：${error.message}`);
    process.exitCode = 1;
    return;
  }
  files[MANIFEST_PATH] = manifestRaw;
  const manifest = parseManifest(manifestRaw);
  let paths;
  if (manifest.entries.length) {
    paths = manifest.entries.map((entry) => entry.file);
  } else {
    paths = (await readdir(join(repoPath, "standards"))).filter((name) => name.endsWith(".md") && name.toLowerCase() !== "readme.md").map((name) => `standards/${name}`);
  }
  let missing = 0;
  for (const path of paths) {
    try {
      files[path] = await readFile(join(repoPath, path), "utf8");
    } catch {
      console.error(`✗ 清单引用的文件不存在：${path}`);
      missing += 1;
    }
  }
  if (missing) {
    process.exitCode = 1;
    return;
  }
  const snapshot = buildSnapshotFromFiles({
    files,
    repository: { owner, repo, ref },
    treeSha: "verify-local",
    fetchedAt: new Date().toISOString()
  });
  for (const warning of snapshot.warnings) console.warn(`⚠ ${warning}`);
  const counts = {
    total: snapshot.standards.length,
    always: snapshot.standards.filter((s) => s.activation === "always").length,
    matching: snapshot.standards.filter((s) => s.activation === "matching").length,
    manual: snapshot.standards.filter((s) => s.activation === "manual").length
  };
  console.log(`Onboard Sync standards check — ${snapshot.manifest.name} v${snapshot.manifest.version}`);
  console.log(`repo: ${repoPath}`);
  console.log(`counts: ${JSON.stringify(counts)}`);
  for (const standard of snapshot.standards) {
    console.log(`  ✓ ${standard.id}  [${standard.activation}/${standard.priority}]  ${standard.title} (${standard.rule.length} chars)`);
  }
  if (snapshot.warnings.length || snapshot.standards.length === 0) {
    console.error(`✗ 校验未通过：${snapshot.warnings.length} 条警告，${snapshot.standards.length} 条有效标准。`);
    process.exitCode = 1;
    return;
  }
  console.log(`✓ 校验通过：${snapshot.standards.length} 条标准，无警告。`);
}

await main();
