// Shared modal focus & escape stack for the whole 同频 workspace.
//
// Every open dialog (detail drawer, command palette, authoring delete / PR
// dialogs) registers here. Only the topmost dialog reacts to Escape / Tab, so
// a command palette opened over a drawer or authoring dialog closes alone, and
// focus can never tab into an inert background. `useModalStackActive` lets the
// shell mark its background inert even when the dialog is owned by a view
// rather than by App itself.
import { useEffect, useRef, useState } from "react";
import { t } from "./i18n.js";
export const modalStack = [];
// The last real trigger (outside every open dialog) is remembered across a
// modal-to-modal hand-off: palette Enter → drawer, or mobile nav → palette.
// If the immediately previous focus target is unusable when the last dialog
// closes, this trigger (then a visible topbar control) gets focus back.
let lastOpener = null;
const listeners = new Set();
function notifyStack() {
  listeners.forEach(listener => {
    try {
      listener();
    } catch {/* a detached listener must not break cleanup */}
  });
}
export function useModalStackActive() {
  const [active, setActive] = useState(() => modalStack.length > 0);
  useEffect(() => {
    const update = () => setActive(modalStack.length > 0);
    listeners.add(update);
    update();
    return () => {
      listeners.delete(update);
    };
  }, []);
  return active;
}
export function isUsableFocusTarget(node) {
  return Boolean(node && node !== document.body && node !== document.documentElement && node.isConnected && typeof node.focus === "function" && !node.closest("[inert]") && node.getClientRects().length > 0);
}
export function restoreFallbackFocus() {
  const candidates = [lastOpener, ...document.querySelectorAll('[data-ob-focus-fallback="search"], [data-ob-focus-fallback="menu"]')];
  for (const node of candidates) {
    if (!isUsableFocusTarget(node)) continue;
    try {
      node.focus({
        preventScroll: true
      });
      if (document.activeElement === node) return true;
    } catch {/* try the next candidate */}
  }
  return false;
}

// When the last dialog closes, its opener often lives inside the shell that
// was marked `inert` while the dialog was open. That attribute is released by
// the shell's next React commit, slightly after this cleanup runs. Try now,
// then retry for a few frames until the backdrop is really usable again (or
// the user has moved focus somewhere else deliberately).
function restoreWhenReady(previous, closingContainer) {
  let attempts = 0;
  const attempt = () => {
    if (modalStack.length) return;
    const active = document.activeElement;
    // While the closing dialog is being hidden, focus may still sit on its
    // last control (e.g. the mobile nav close button) or on a control that is
    // about to become inert. That is ours to restore, not a deliberate user
    // move. React releases the background `inert` on the next commit, so keep
    // retrying until the opener is usable again.
    const stillOurs = active && (active === document.body || active === document.documentElement || active === previous || closingContainer && closingContainer.contains(active) || typeof active.closest === "function" && active.closest("[inert]"));
    const untouched = !active || stillOurs;
    if (!untouched) return;
    if (isUsableFocusTarget(previous)) {
      try {
        previous.focus({
          preventScroll: true
        });
      } catch {/* noop */}
      if (document.activeElement === previous) return;
    }
    if (restoreFallbackFocus()) return;
    attempts += 1;
    if (attempts < 12) {
      if (typeof requestAnimationFrame === "function") requestAnimationFrame(attempt);else setTimeout(attempt, 16);
    }
  };
  attempt();
}
export function useModalFocus({
  containerRef,
  initialFocusRef,
  returnFocusRef,
  onClose,
  active = true,
  id
}) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    if (!active) return undefined;
    const entry = {
      id,
      containerRef,
      initialFocusRef
    };
    // A trigger can already be inside an inert subtree by the time this effect
    // runs (e.g. the mobile menu button). Prefer the caller's explicit opener
    // ref, then the currently focused element.
    const previous = returnFocusRef?.current || (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    // Remember only triggers outside all currently open dialogs; focus inside
    // a dialog belongs to that dialog and must not replace the real opener.
    if (previous && !modalStack.some(item => item.containerRef?.current?.contains(previous)) && isUsableFocusTarget(previous)) {
      lastOpener = previous;
    }
    modalStack.push(entry);
    notifyStack();
    const container = containerRef.current;
    const focusable = () => Array.from(container?.querySelectorAll('a[href], button, input, select, textarea, [tabindex]') || []).filter(node => node.tabIndex >= 0 && !node.hasAttribute("disabled") && node.getAttribute("aria-hidden") !== "true" && node.getClientRects().length > 0);
    const firstTarget = () => initialFocusRef?.current || focusable()[0] || container;
    firstTarget()?.focus?.({
      preventScroll: true
    });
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
        container.focus?.({
          preventScroll: true
        });
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const current = document.activeElement;
      // Only elements that are genuinely in the native tab order count as
      // tab stops. Scrollable regions, tabindex=-1 options and the container
      // itself are skipped; focus landing on any of them is redirected back
      // into the tracked ring instead of being allowed to escape the dialog.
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
      // Restore focus to the opener unless it now lives inside an inert
      // background or was unmounted by a modal hand-off.
      if (modalStack.length) {
        const top = modalStack[modalStack.length - 1];
        if (isUsableFocusTarget(previous)) {
          try {
            previous.focus({
              preventScroll: true
            });
          } catch {/* noop */}
          if (document.activeElement === previous) return;
        }
        (top.initialFocusRef?.current || top.containerRef?.current)?.focus?.({
          preventScroll: true
        });
        return;
      }
      restoreWhenReady(previous, container);
    };
  }, [active, containerRef, initialFocusRef, returnFocusRef, id]);
}
