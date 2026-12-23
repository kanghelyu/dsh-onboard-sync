import React from "react";

// A small, dependency-free stroke icon set. Everything inherits currentColor
// so icons pick up the DSH light/dark theme automatically.
import { t } from "./i18n.js";
const STROKE_PATHS = {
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
export function Icon({
  name,
  size = 18,
  strokeWidth = 1.8,
  className = "",
  style
}) {
  if (name === "github") {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={`ob-icon ${className}`} style={style} aria-hidden="true">
        <path d="M12 .8C5.7.8.6 5.9.6 12.2c0 5 3.3 9.3 7.8 10.8.6.1.8-.2.8-.5v-2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.5-.3-5.2-1.3-5.2-5.7 0-1.3.4-2.3 1.2-3.2-.1-.3-.5-1.5.1-3 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.5.2 2.7.1 3 .8.9 1.2 1.9 1.2 3.2 0 4.4-2.7 5.4-5.2 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.5a11.4 11.4 0 0 0 7.8-10.8C23.4 5.9 18.3.8 12 .8z" />
      </svg>;
  }
  const paths = STROKE_PATHS[name] || STROKE_PATHS.info;
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={`ob-icon ${className}`} style={style} aria-hidden="true">
      {paths.map((d, index) => <path key={index} d={d} />)}
    </svg>;
}

// Brand mark: two linked orbits around a bright pulse, nodding to "sync".
export function BrandMark({
  size = 34
}) {
  return <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" className="ob-brandmark">
      <defs>
        <linearGradient id="ob-brand-a" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#c9ff7a" />
          <stop offset="1" stopColor="#59d8ff" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="38" height="38" rx="12" fill="#0d1512" stroke="rgba(255,255,255,.14)" />
      <ellipse cx="20" cy="20" rx="14" ry="7" transform="rotate(-28 20 20)" stroke="url(#ob-brand-a)" strokeWidth="1.7" />
      <ellipse cx="20" cy="20" rx="14" ry="7" transform="rotate(32 20 20)" stroke="url(#ob-brand-a)" strokeWidth="1.7" opacity=".55" />
      <circle cx="20" cy="20" r="4.4" fill="url(#ob-brand-a)" />
      <circle cx="20" cy="20" r="7.6" stroke="rgba(201,255,122,.28)" strokeWidth="1" />
      <circle cx="31.4" cy="12.4" r="2" fill="#c9ff7a" />
    </svg>;
}

// Hero orbital illustration. Pure CSS animation keeps this cheap and crisp.
export function OrbitArt({
  total,
  resident,
  matching,
  manual,
  syncing,
  paused
}) {
  return <div className={`ob-orbit${syncing ? " is-syncing" : ""}${paused ? " is-paused" : ""}`} aria-hidden="true">
      <div className="ob-orbit__halo" />
      <div className="ob-orbit__ring ob-orbit__ring--a">
        <i className="ob-orbit__sat ob-orbit__sat--mint" />
        <i className="ob-orbit__sat ob-orbit__sat--cyan" />
      </div>
      <div className="ob-orbit__ring ob-orbit__ring--b">
        <i className="ob-orbit__sat ob-orbit__sat--amber" />
      </div>
      <div className="ob-orbit__ring ob-orbit__ring--c">
        <i className="ob-orbit__sat ob-orbit__sat--violet" />
      </div>
      <div className="ob-orbit__core">
        <span className="ob-orbit__core-kicker">IN SYNC</span>
        <strong>{String(total).padStart(2, "0")}</strong>
        <span className="ob-orbit__core-label">{t("条团队标准")}</span>
        <span className="ob-orbit__core-pulse" />
      </div>
      <div className="ob-orbit__float ob-orbit__float--a">
        <span className="ob-dot ob-dot--mint" />{t("常驻注入 ")}<b>{resident}</b>
      </div>
      <div className="ob-orbit__float ob-orbit__float--b">
        <span className="ob-dot ob-dot--cyan" />{t("场景命中 ")}<b>{matching}</b>
      </div>
      <div className="ob-orbit__float ob-orbit__float--c">
        <span className="ob-dot ob-dot--amber" />{t("按需检索 ")}<b>{manual}</b>
      </div>
      <div className="ob-orbit__grid" />
    </div>;
}
