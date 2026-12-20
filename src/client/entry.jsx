// dsh-onboard-sync — client entry.
// Registers the 同频 visual workspace in DSH's conversation.view slot, borrows the
// host RPC connection, and follows the active DSH theme.
import React, { useLayoutEffect, useRef } from "react";
import { App } from "./app.jsx";
import { styles } from "./styles.js";

const inject = ["slots", "connection"];

function OnboardSyncView({ connection, sessionId }) {
  const rootRef = useRef(null);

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
    const previousViewArea = viewArea
      ? { flex: viewArea.style.flex, height: viewArea.style.height, minHeight: viewArea.style.minHeight }
      : null;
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

  return React.createElement(
    "div",
    { className: "ob-view-host", ref: rootRef, "data-ob-immersive-view": "true" },
    React.createElement(App, { connection, sessionId })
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
  ctx.slots.inject("conversation.view", () =>
    ctx.slots.register(
      {
        name: "conversation.view",
        id: "onboard-sync",
        order: 24,
        label: () => "同频 Onboard",
        inject: (sessionId) => ({
          connection: ctx.connection,
          sessionId: String(sessionId)
        })
      },
      OnboardSyncView
    )
  );
}

export { apply, inject, OnboardSyncView };
