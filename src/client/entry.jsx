// dsh-onboard-sync — client entry.
// Registers the 同频 visual workspace in DSH's conversation.view slot, borrows the
// host RPC connection, follows the active DSH theme and mirrors the host locale.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { App } from "./app.jsx";
import { styles } from "./styles.js";
import { languageFromLocale, setLanguage, t } from "./i18n.js";
const inject = ["slots", "connection", "locale"];
function OnboardSyncView({
  connection,
  sessionId,
  locale
}) {
  const rootRef = useRef(null);
  const [lang, setLang] = useState(() => setLanguage(languageFromLocale(locale?.getSnapshot?.().active)));

  // Keep the module-level language in sync with the host locale. Switching
  // remounts App (key={lang}) so every derived label, memoized row and open
  // drawer is rebuilt in the new language.
  setLanguage(lang);
  useEffect(() => {
    if (typeof locale?.subscribe !== "function") return undefined;
    return locale.subscribe(() => {
      setLang(setLanguage(languageFromLocale(locale.getSnapshot?.().active)));
    });
  }, [locale]);

  // Match the native full-page behavior of the other workspace views: give the
  // view the whole conversation area and hide the chat composer while active.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const scrollBody = root?.closest?.("[data-conversation-scroll]");
    if (!scrollBody) return undefined;
    // DSH's conversation view area is a flex child that sizes to its content
    // (`flex: 1 0 auto`). A full-height workspace would therefore grow past the
    // clipped scroll body. Pin the nearest non-`display:contents` ancestor (the
    // view area) to the available height while this tab is active so the
    // sidebar and main pane can own their scrolling.
    let viewArea = null;
    let ancestor = root.parentElement;
    while (ancestor && ancestor !== scrollBody) {
      if (window.getComputedStyle(ancestor).display !== "contents") viewArea = ancestor;
      ancestor = ancestor.parentElement;
    }
    const previousViewArea = viewArea ? {
      flex: viewArea.style.flex,
      height: viewArea.style.height,
      minHeight: viewArea.style.minHeight
    } : null;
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
      if (previousImmersive === null) scrollBody.removeAttribute("data-onboard-sync-immersive");else scrollBody.setAttribute("data-onboard-sync-immersive", previousImmersive);
      if (composerSeat) {
        if (previousAriaHidden === null) composerSeat.removeAttribute("aria-hidden");else composerSeat.setAttribute("aria-hidden", previousAriaHidden);
        composerSeat.inert = previousInert;
      }
    };
  }, []);
  return React.createElement("div", {
    className: "ob-view-host",
    ref: rootRef,
    "data-ob-immersive-view": "true"
  }, React.createElement(App, {
    key: lang,
    connection,
    sessionId
  }));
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
  // Keep the module-level language aligned with the Host even before the view
  // mounts (the conversation tab label is rendered while only the chat is
  // visible), and make the label read the live locale so it flips immediately
  // when the user switches DSH language.
  ctx.effect(() => {
    const sync = () => setLanguage(languageFromLocale(ctx.locale?.getSnapshot?.()?.active));
    sync();
    const off = ctx.locale?.subscribe?.(sync);
    return () => {
      if (typeof off === "function") off();
    };
  }, "dsh-onboard-sync: locale");
  if (!ctx.slots?.inject || !ctx.slots?.register) return;
  ctx.slots.inject("conversation.view", () => ctx.slots.register({
    name: "conversation.view",
    id: "onboard-sync",
    order: 24,
    label: () => {
      setLanguage(languageFromLocale(ctx.locale?.getSnapshot?.()?.active));
      return t("同频 Onboard");
    },
    inject: sessionId => ({
      connection: ctx.connection,
      sessionId: String(sessionId),
      locale: ctx.locale
    })
  }, OnboardSyncView));
}
export { apply, inject, OnboardSyncView };
