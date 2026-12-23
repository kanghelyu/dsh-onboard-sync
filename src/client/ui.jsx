import React, { useEffect, useRef, useState } from "react";
import { Icon } from "./icons.jsx";
import { t } from "./i18n.js";
export function cx(...values) {
  return values.filter(Boolean).join(" ");
}
export const LANES = {
  get always() {
    return {
      key: "always",
      label: t("常驻"),
      long: t("常驻注入"),
      hint: t("每次会话自动生效"),
      icon: "bolt",
      tone: "mint",
      english: "ALWAYS"
    };
  },
  get matching() {
    return {
      key: "matching",
      label: t("场景"),
      long: t("场景追加"),
      hint: t("命中工作区后追加"),
      icon: "target",
      tone: "cyan",
      english: "MATCHING"
    };
  },
  get manual() {
    return {
      key: "manual",
      label: t("按需"),
      long: t("按需检索"),
      hint: t("通过工具按需展开"),
      icon: "search",
      tone: "amber",
      english: "ON DEMAND"
    };
  }
};
export const PRIORITIES = {
  get core() {
    return {
      label: t("核心"),
      tone: "rose"
    };
  },
  get recommended() {
    return {
      label: t("推荐"),
      tone: "cyan"
    };
  },
  get optional() {
    return {
      label: t("可选"),
      tone: "neutral"
    };
  }
};
export const ACTIVITY_KINDS = {
  get success() {
    return {
      label: t("同步成功"),
      icon: "check",
      tone: "mint"
    };
  },
  get error() {
    return {
      label: t("同步异常"),
      icon: "alert",
      tone: "rose"
    };
  },
  get info() {
    return {
      label: t("状态变化"),
      icon: "info",
      tone: "cyan"
    };
  },
  get seed() {
    return {
      label: t("种子载入"),
      icon: "sparkle",
      tone: "violet"
    };
  },
  get setting() {
    return {
      label: t("设置变更"),
      icon: "settings",
      tone: "amber"
    };
  },
  get override() {
    return {
      label: t("本地覆盖"),
      icon: "reset",
      tone: "violet"
    };
  }
};
export function laneOf(standard) {
  return LANES[standard.effectiveActivation] || LANES.always;
}
export function syncInfo(data) {
  const status = data?.status || {};
  const settings = data?.settings || {};
  if (status.syncing) return {
    tone: "cyan",
    label: t("正在同步"),
    short: t("同步中"),
    icon: "refresh",
    pulsing: true
  };
  if (settings.paused || status.paused) return {
    tone: "amber",
    label: t("自动刷新已暂停"),
    short: t("已暂停"),
    icon: "pause"
  };
  if (status.state === "error") return {
    tone: "rose",
    label: t("同步异常"),
    short: t("异常"),
    icon: "alert"
  };
  if (status.source === "seed") return {
    tone: "violet",
    label: t("离线种子模式"),
    short: t("种子"),
    icon: "layers"
  };
  if (status.state === "ok") return {
    tone: "mint",
    label: t("已同步"),
    short: t("已同步"),
    icon: "check"
  };
  if (status.state === "idle") return {
    tone: "cyan",
    label: t("等待首次同步"),
    short: t("等待同步"),
    icon: "clock"
  };
  return {
    tone: "neutral",
    label: t("未知状态"),
    short: t("未知"),
    icon: "info"
  };
}
export function errorHint(error) {
  if (!error) return "";
  if (error.hint) return error.hint;
  const code = String(error.code || "");
  if (/AUTH|TOKEN|401|403|PRIVATE/i.test(code)) return t("请确认本机已登录 gh CLI，或设置 ONBOARD_SYNC_GITHUB_TOKEN。");
  if (/RATE/i.test(code)) return t("GitHub 限流中，稍后会自动重试。");
  if (/NETWORK|TIMEOUT|FETCH/i.test(code)) return t("检查网络或代理后重试，现有缓存仍可继续使用。");
  return t("旧缓存仍然可用；请检查仓库地址、分支与网络后重试。");
}
export function laneLabel(activation, effective) {
  return (LANES[effective || activation] || LANES.always).long;
}
export function formatClockTime(iso, withSeconds = false) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    ...(withSeconds ? {
      second: "2-digit"
    } : {})
  });
}
export function formatDateTime(iso) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
}
export function formatFullDate(iso) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });
}
export function dayKey(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "unknown";
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}
export function dayLabel(iso, now = Date.now()) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return t("更早");
  const today = new Date(now);
  const startOf = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOf(today) - startOf(date)) / 86400000);
  if (diffDays === 0) return t("今天");
  if (diffDays === 1) return t("昨天");
  if (diffDays > 1 && diffDays < 7) return t("{{v0}} 天前", {
    v0: diffDays
  });
  return date.toLocaleDateString("zh-CN", {
    month: "long",
    day: "numeric"
  });
}
export function formatRelative(iso, now = Date.now()) {
  if (!iso) return t("尚未同步");
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return "—";
  const diff = Math.max(0, now - time);
  if (diff < 8000) return t("刚刚");
  if (diff < 60000) return t("{{v0}} 秒前", {
    v0: Math.floor(diff / 1000)
  });
  if (diff < 3600000) return t("{{v0}} 分钟前", {
    v0: Math.floor(diff / 60000)
  });
  if (diff < 86400000) return t("{{v0}} 小时前", {
    v0: Math.floor(diff / 3600000)
  });
  return t("{{v0}} 天前", {
    v0: Math.floor(diff / 86400000)
  });
}
export function formatCountdown(ms) {
  if (ms == null || !Number.isFinite(ms)) return "--:--";
  const total = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total % 3600 / 60);
  const seconds = total % 60;
  const pad = n => String(n).padStart(2, "0");
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
}
export function formatSeconds(seconds) {
  const n = Number(seconds) || 0;
  if (n < 60) return t("{{v0}} 秒", {
    v0: n
  });
  if (n % 3600 === 0) return t("{{v0}} 小时", {
    v0: n / 3600
  });
  if (n < 3600) return n % 60 === 0 ? t("{{v0}} 分钟", {
    v0: n / 60
  }) : t("{{v0}} 分 {{v1}} 秒", {
    v0: Math.floor(n / 60),
    v1: n % 60
  });
  return n % 3600 === 60 ? t("{{v0}} 小时 1 分钟", {
    v0: Math.floor(n / 3600)
  }) : t("{{v0}} 小时 {{v1}} 分钟", {
    v0: Math.floor(n / 3600),
    v1: Math.floor(n % 3600 / 60)
  });
}
export function formatChars(value) {
  const n = Number(value) || 0;
  return n.toLocaleString("en-US");
}
export function shortSha(value, length = 7) {
  if (!value) return "—";
  return String(value).slice(0, length);
}
export function pct(value, total) {
  if (!total || total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round(value / total * 100)));
}

/** Human-readable repository ref: `auto` reveals the resolved default branch once known. */
export function refLabel(repository) {
  const ref = repository?.ref || "auto";
  if (ref !== "auto") return ref;
  return repository?.resolvedRef ? `auto → ${repository.resolvedRef}` : t("auto · 默认分支");
}

/** Copy text and resolve to whether the browser actually accepted it. */
export async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Permission denied or an embedded webview restriction: try the legacy path.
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
    // Clipboard permissions are best-effort in embedded webviews.
    return false;
  } finally {
    area?.remove();
  }
}
export function CopyButton({
  text,
  label = t("复制"),
  onToast,
  className = "",
  iconOnly = false,
  stopPropagation = false
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function handleClick(event) {
    if (stopPropagation) event.stopPropagation();
    const accepted = await copyText(text || "");
    if (!accepted) {
      if (onToast) onToast({
        kind: "error",
        title: t("复制失败"),
        message: t("浏览器没有授予剪贴板权限，请手动选择文本复制。")
      });
      return;
    }
    setCopied(true);
    if (onToast) onToast({
      kind: "success",
      title: label === t("复制") ? t("已复制到剪贴板") : label
    });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  }
  return <button type="button" className={cx("ob-copy", iconOnly && "is-icon", copied && "is-copied", className)} onClick={handleClick} title={label} aria-label={label}>
      <Icon name={copied ? "check" : "copy"} size={14} />
      {!iconOnly && <span>{copied ? t("已复制") : label}</span>}
    </button>;
}
export function Toggle({
  checked,
  onChange,
  disabled = false,
  label,
  size = "md",
  busy = false,
  tone = "mint"
}) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled || busy} className={cx("ob-toggle", `ob-toggle--${size}`, `ob-toggle--${tone}`, checked && "is-on", busy && "is-busy")} onClick={event => {
    event.stopPropagation();
    onChange(!checked);
  }}>
      <span className="ob-toggle__thumb" />
    </button>;
}
export function ActivationBadge({
  activation,
  effective,
  compact = false
}) {
  const lane = LANES[effective || activation] || LANES.always;
  return <span className={cx("ob-badge", `ob-badge--${lane.tone}`, "ob-badge--lane", compact && "is-compact")}>
      <Icon name={lane.icon} size={12} />
      {compact ? lane.label : lane.long}
    </span>;
}
export function PriorityBadge({
  priority,
  compact = false
}) {
  const meta = PRIORITIES[priority] || PRIORITIES.optional;
  return <span className={cx("ob-badge", `ob-badge--${meta.tone}`, "ob-badge--priority", compact && "is-compact")}>
      <span className={cx("ob-dot", `ob-dot--${meta.tone}`)} />
      {meta.label}
    </span>;
}
export function Tag({
  children,
  tone = "neutral"
}) {
  return <span className={cx("ob-tag", `ob-tag--${tone}`)}>{children}</span>;
}
export function Kbd({
  children
}) {
  return <kbd className="ob-kbd">{children}</kbd>;
}
export function Skeleton({
  className = ""
}) {
  return <span className={cx("ob-skeleton", className)} aria-hidden="true" />;
}
export function EmptyState({
  icon = "search",
  title,
  description,
  action,
  tone = "neutral"
}) {
  return <div className={cx("ob-empty", `ob-empty--${tone}`)}>
      <span className="ob-empty__icon"><Icon name={icon} size={22} /></span>
      <strong>{title}</strong>
      {description && <p>{description}</p>}
      {action}
    </div>;
}
export function PromptMeter({
  label,
  value,
  max,
  tone = "mint",
  caption,
  badge
}) {
  const percent = pct(value, max);
  return <div className="ob-meter">
      <div className="ob-meter__head">
        <span className="ob-meter__label">{label}{badge}</span>
        <span className="ob-meter__value"><b>{formatChars(value)}</b><span> / {formatChars(max)}{t(" 字")}</span></span>
      </div>
      <div className={cx("ob-meter__track", `ob-meter__track--${tone}`, percent >= 100 && "is-full")} role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(value, max)} aria-label={label}>
        <span className="ob-meter__fill" style={{
        width: `${percent}%`
      }} />
      </div>
      <div className="ob-meter__foot">
        <span>{caption || (percent >= 100 ? t("预算已用满，超出部分自动省略") : t("已使用 {{v0}}%", {
          v0: percent
        }))}</span>
        {percent >= 100 && <span className="ob-meter__full">FULL</span>}
      </div>
    </div>;
}
export function CountdownRing({
  remainingMs,
  totalMs,
  paused,
  syncing,
  hasSchedule,
  size = 148,
  stroke = 8,
  children
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  let progress = 0;
  if (hasSchedule && !paused && !syncing && totalMs > 0) {
    progress = Math.max(0, Math.min(1, 1 - remainingMs / totalMs));
  }
  const offset = circumference * (1 - progress);
  return <div className="ob-ring" style={{
    width: size,
    height: size
  }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <defs>
          <linearGradient id="ob-ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--ob-mint)" />
            <stop offset="100%" stopColor="var(--ob-cyan)" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--ob-line)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="url(#ob-ring-grad)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} transform={`rotate(-90 ${size / 2} ${size / 2})`} className="ob-ring__progress" />
      </svg>
      <div className="ob-ring__center">{children}</div>
    </div>;
}

// --- Markdown -----------------------------------------------------------------
// Standards are authored in trusted team repositories, but we still never inject
// raw HTML: everything is escaped first, and only a tiny markdown subset renders.
function escapeHtml(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function inlineMarkdown(raw) {
  const code = [];
  let text = String(raw).replace(/`([^`]+)`/g, (_, chunk) => {
    code.push(`<code>${escapeHtml(chunk)}</code>`);
    return `\u0000${code.length - 1}\u0000`;
  });
  text = escapeHtml(text);
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer noopener">$1</a>');
  text = text.replace(/\u0000(\d+)\u0000/g, (_, index) => code[Number(index)] || "");
  return text;
}
export function markdownToHtml(markdown) {
  let source = String(markdown || "").replace(/\r\n?/g, "\n");
  // Frontmatter belongs to the host; never show YAML noise to readers.
  source = source.replace(/^---\n[\s\S]*?\n---\n/, "");
  // The drawer already renders the title; drop a duplicated leading H1.
  source = source.replace(/^\s*#\s+[^\n]+\n+/, "");
  const lines = source.split("\n");
  const html = [];
  let i = 0;
  const isBlockStart = line => /^(#{1,4}\s|```|>\s?|\s*[-*]\s+|\s*\d+\.\s+|---+\s*$)/.test(line);
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }
    if (/^```/.test(line)) {
      const lang = line.slice(3).trim();
      const buf = [];
      i += 1;
      while (i < lines.length && !/^```/.test(lines[i])) {
        buf.push(lines[i]);
        i += 1;
      }
      i += 1;
      html.push(`<pre class="ob-md__pre"${lang ? ` data-lang="${escapeHtml(lang)}"` : ""}><code>${escapeHtml(buf.join("\n"))}</code></pre>`);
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
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        buf.push(lines[i].replace(/^>\s?/, ""));
        i += 1;
      }
      html.push(`<blockquote class="ob-md__quote">${buf.map(l => inlineMarkdown(l)).join("<br />")}</blockquote>`);
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        buf.push(lines[i].replace(/^\s*[-*]\s+/, ""));
        i += 1;
      }
      html.push(`<ul class="ob-md__list">${buf.map(item => `<li>${inlineMarkdown(item)}</li>`).join("")}</ul>`);
      continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        buf.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
        i += 1;
      }
      html.push(`<ol class="ob-md__list ob-md__list--ordered">${buf.map(item => `<li>${inlineMarkdown(item)}</li>`).join("")}</ol>`);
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
export function Markdown({
  source
}) {
  return <div className="ob-md" dangerouslySetInnerHTML={{
    __html: markdownToHtml(source)
  }} />;
}
export function LaneLegend({
  counts,
  compact = false
}) {
  return <div className={cx("ob-lanelegend", compact && "is-compact")}>
      {Object.values(LANES).map(lane => <span key={lane.key} className="ob-lanelegend__item">
          <i className={cx("ob-dot", `ob-dot--${lane.tone}`)} />
          {lane.label}
          <b>{counts?.[lane.key] ?? 0}</b>
        </span>)}
    </div>;
}
