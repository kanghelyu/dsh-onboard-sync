// Shared, restart-safe entry into the Onboard Sync workbench for the live DSH E2E
// scripts. A freshly restarted DSH opens a blank conversation and collapses the
// long session list, so an older acceptance session may not be reachable through
// "展开其余 N 个会话". The workspace session search is the reliable route.
//
// The helper is deliberately UI-only: it uses the same controls a person uses
// (conversation tab or session search), never an internal DSH API.

async function onboardTab(target) {
  let tab = target.locator('[role="tab"]').filter({ hasText: /同频 Onboard/ }).first();
  if (!(await tab.count())) tab = target.getByText("同频 Onboard", { exact: true }).first();
  return tab;
}

/**
 * Make sure `target` is looking at the Onboard Sync workbench in the acceptance
 * session, reopening the session through the real DSH sidebar if needed.
 * `target` is a Playwright Page; callers keep their own logging/assertions.
 */
export async function ensureOnboardApp(target, sessionTitle, { waitMs = 1600 } = {}) {
  // 1) Already in the plugin workbench.
  if (await target.locator(".ob-root").isVisible().catch(() => false)) {
    await target.waitForTimeout(500);
    return { step: "already-open" };
  }

  // 2) Already inside the acceptance conversation: just switch its tab.
  const tab = await onboardTab(target);
  if (await tab.count()) {
    await tab.click().catch(() => {});
    if (await target.locator(".ob-root").waitFor({ state: "visible", timeout: 9000 }).then(() => true).catch(() => false)) {
      await target.waitForTimeout(waitMs);
      return { step: "clicked-tab" };
    }
  }

  // 3) Fresh process / blank conversation: find the acceptance session.
  // The DSH sidebar may be collapsed; its search control surfaces the session
  // even when the virtualized "展开其余" list does not.
  let session = target.getByText(sessionTitle, { exact: true }).first();
  if (!(await session.count().catch(() => 0))) {
    // Give the freshly opened workspace time to hydrate its session index.
    // Searching immediately after a cold restart can cache an empty result.
    await target.waitForTimeout(8000);
    session = target.getByText(sessionTitle, { exact: true }).first();
  }
  const searchDeadline = Date.now() + 18000;
  while (!(await session.count().catch(() => 0)) && Date.now() < searchDeadline) {
    const search = target.locator('button[aria-label="搜索会话"]').first();
    if (await search.count().catch(() => 0)) {
      let input = target.locator('input[placeholder="搜索会话名称"]').first();
      if (!(await input.isVisible().catch(() => false))) {
        await search.click().catch(() => {});
        await target.waitForTimeout(450);
        input = target.locator('input[placeholder="搜索会话名称"]').first();
      }
      if (await input.isVisible().catch(() => false)) {
        await input.fill("").catch(() => {});
        await input.fill(sessionTitle).catch(() => {});
        await target.waitForTimeout(1900);
        session = target.getByText(sessionTitle, { exact: true }).first();
        if (await session.count().catch(() => 0)) break;
        // Re-open the workspace search on the next loop instead of trusting a
        // cached "no matches" state produced before the index finished loading.
        await target.keyboard.press("Escape").catch(() => {});
        await target.waitForTimeout(800);
      } else {
        await target.waitForTimeout(500);
      }
    } else {
      await target.waitForTimeout(700);
    }
  }
  if (!(await session.count())) {
    const expand = target.getByText(/展开其余\s*\d+\s*个会话/).first();
    if (await expand.count()) {
      await expand.click();
      await target.waitForTimeout(900);
    }
    session = target.getByText(sessionTitle, { exact: true }).first();
  }
  if (!(await session.count())) throw new Error(`acceptance session not found: ${sessionTitle}`);
  await session.click();
  await target.waitForTimeout(2200);

  // Switching sessions keeps the conversation tab active; open the plugin tab.
  const tabAfter = await onboardTab(target);
  if (await tabAfter.count()) await tabAfter.click();
  await target.waitForSelector(".ob-root", { state: "visible", timeout: 25000 });
  await target.waitForTimeout(waitMs);
  return { step: "session-search" };
}
