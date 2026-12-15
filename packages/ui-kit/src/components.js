import {
  COPACABANA_TOKENS,
  MIDMOD_VOICES,
  PALETTES,
  renderCopacabanaCssVariables,
  renderCssVariables,
  SPACING,
  TYPOGRAPHY,
} from "./tokens.js";

export const COPACABANA_GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&family=Bricolage+Grotesque:wght@600;700;800&family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400&family=IBM+Plex+Mono:wght@400;500;600&display=swap";

export const CABANA_RIBBON_HTML =
  '<div class="cabana-ribbon" aria-hidden="true"></div>';

export const MIDMOD_FOUNDATION_CSS = `
.cabana-ribbon {
  height: 7px;
  background: var(--ribbon-grad, ${COPACABANA_TOKENS.ribbonGrad});
}
.midmod-horizon {
  position: relative;
  overflow: hidden;
  border-radius: 16px;
  border: 1px solid var(--border-strong, ${COPACABANA_TOKENS.borderStrong});
  background: var(--horizon-grad, ${COPACABANA_TOKENS.horizonGrad});
  padding: clamp(22px, 3vw, 34px);
}
.midmod-horizon::after {
  content: "";
  position: absolute;
  inset: auto 0 0 0;
  height: 2px;
  background: linear-gradient(90deg, ${COPACABANA_TOKENS.coral}, ${COPACABANA_TOKENS.ochre}, ${COPACABANA_TOKENS.emerald});
  pointer-events: none;
}
.btn-press {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  background: var(--coral, ${COPACABANA_TOKENS.coral});
  color: var(--ivory, ${COPACABANA_TOKENS.ivory});
  border: 1.5px solid var(--ink, ${COPACABANA_TOKENS.ink});
  border-radius: 8px;
  padding: 10px 18px;
  font-family: var(--font-body, ${MIDMOD_VOICES.fraunces.body});
  font-weight: 700;
  font-size: 14px;
  text-decoration: none;
  cursor: pointer;
  box-shadow: 0 3px 0 var(--ink, ${COPACABANA_TOKENS.ink});
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}
.btn-press:hover { transform: translateY(-1px); box-shadow: 0 4px 0 var(--ink, ${COPACABANA_TOKENS.ink}); text-decoration: none; }
.btn-press:active { transform: translateY(2px); box-shadow: 0 1px 0 var(--ink, ${COPACABANA_TOKENS.ink}); }
.btn-press.emerald { background: var(--emerald, ${COPACABANA_TOKENS.emerald}); }
.btn-outline {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: var(--ivory, ${COPACABANA_TOKENS.ivory});
  color: var(--ink, ${COPACABANA_TOKENS.ink});
  border: 1.5px solid var(--border-strong, ${COPACABANA_TOKENS.borderStrong});
  border-radius: 8px;
  padding: 9px 16px;
  font-family: var(--font-body, ${MIDMOD_VOICES.fraunces.body});
  font-weight: 600;
  font-size: 13.5px;
  text-decoration: none;
  cursor: pointer;
  transition: border-color 0.14s ease, background 0.14s ease;
}
.btn-outline:hover { border-color: var(--ink, ${COPACABANA_TOKENS.ink}); background: #FFFFFF; text-decoration: none; }
.stamp {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  font-family: var(--font-mono, ${MIDMOD_VOICES.fraunces.mono});
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  background: var(--ivory, ${COPACABANA_TOKENS.ivory});
  color: var(--ink, ${COPACABANA_TOKENS.ink});
  border: 1px solid var(--border-strong, ${COPACABANA_TOKENS.borderStrong});
}
.stamp.pink { background: var(--blush, ${COPACABANA_TOKENS.blush}); color: var(--coral-ink, ${COPACABANA_TOKENS.coralInk}); border-color: rgba(196, 50, 84, 0.34); }
.stamp.green { background: var(--mint, ${COPACABANA_TOKENS.mint}); color: var(--emerald, ${COPACABANA_TOKENS.emerald}); border-color: rgba(23, 94, 69, 0.34); }
.stamp.brass { background: #F7E7C4; color: ${COPACABANA_TOKENS.ochreInk}; border-color: rgba(125, 83, 12, 0.34); }
.kpi-ledger {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-top: 1px solid var(--border-strong, ${COPACABANA_TOKENS.borderStrong});
  border-bottom: 1px solid var(--border-strong, ${COPACABANA_TOKENS.borderStrong});
  background: rgba(252, 249, 242, 0.78);
  border-radius: 10px;
}
.kpi-cell {
  padding: 12px 14px;
  border-right: 1px solid var(--border, ${COPACABANA_TOKENS.border});
  min-width: 0;
}
.kpi-cell:last-child { border-right: 0; }
.kpi-num {
  font-family: var(--font-display, ${MIDMOD_VOICES.fraunces.display});
  font-weight: 700;
  font-size: clamp(20px, 2.2vw, 28px);
  line-height: 1.05;
  color: var(--ink, ${COPACABANA_TOKENS.ink});
  font-variant-numeric: tabular-nums;
}
.kpi-lbl {
  margin-top: 4px;
  font-family: var(--font-mono, ${MIDMOD_VOICES.fraunces.mono});
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--ink-soft, ${COPACABANA_TOKENS.inkSoft});
}
.console-plate {
  background: var(--ivory, ${COPACABANA_TOKENS.ivory});
  border: 1px solid var(--border-strong, ${COPACABANA_TOKENS.borderStrong});
  border-top: 3px solid var(--coral, ${COPACABANA_TOKENS.coral});
  border-radius: 14px;
  box-shadow: 0 10px 26px rgba(18, 53, 40, 0.08);
}
`.trim();

const ESCAPE_MAP = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ESCAPE_MAP[ch]);
}

export function renderStatusBadge(status, label = status) {
  const normalized = String(status || "").toLowerCase();
  let cls = "badge-warn";
  if (
    normalized === "ok" ||
    normalized === "healthy" ||
    normalized === "live" ||
    normalized === "pass"
  ) {
    cls = "badge-ok";
  } else if (
    normalized === "error" ||
    normalized === "fail" ||
    normalized === "down"
  ) {
    cls = "badge-err";
  }
  return `<span class="ui-badge ${cls}">${escapeHtml(label)}</span>`;
}

export function renderMetricCard({ label, value, detail = "", status = "" }) {
  const badgeHtml = status ? ` ${renderStatusBadge(status)}` : "";
  const detailHtml = detail
    ? `<p class="ui-metric-detail">${escapeHtml(detail)}</p>`
    : "";
  return [
    `<article class="ui-card">`,
    `  <div class="ui-metric-label">${escapeHtml(label)}${badgeHtml}</div>`,
    `  <div class="ui-metric-value">${escapeHtml(value)}</div>`,
    detailHtml ? `  ${detailHtml}` : "",
    `</article>`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function renderActionBanner({ title, message, status = "warn" }) {
  return [
    `<section class="ui-banner ui-banner-${escapeHtml(status)}" role="status">`,
    `  <strong>${escapeHtml(title)}</strong>`,
    `  <span>${escapeHtml(message)}</span>`,
    `</section>`,
  ].join("\n");
}

export function renderDataTable({ caption, columns, rows }) {
  const headCells = columns
    .map((c) => `<th scope="col">${escapeHtml(c.label)}</th>`)
    .join("");
  const bodyRows = rows
    .map((row) => {
      const cells = columns
        .map((c) => {
          const val = row[c.key];
          return `<td>${c.rawHtml ? String(val ?? "") : escapeHtml(val)}</td>`;
        })
        .join("");
      return `<tr>${cells}</tr>`;
    })
    .join("\n");

  return [
    `<div class="ui-table-wrap">`,
    `  <table class="ui-table">`,
    caption ? `    <caption>${escapeHtml(caption)}</caption>` : "",
    `    <thead><tr>${headCells}</tr></thead>`,
    `    <tbody>${bodyRows}</tbody>`,
    `  </table>`,
    `</div>`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function renderPageShell({
  title,
  subtitle = "",
  bodyHtml,
  theme = "lightHighContrast",
  fontPx = TYPOGRAPHY.minBodyPx,
  includeFonts = false,
}) {
  const safeFontPx = Math.max(
    TYPOGRAPHY.minBodyPx,
    Number(fontPx) || TYPOGRAPHY.minBodyPx,
  );
  const palette = PALETTES[theme] || PALETTES.lightHighContrast;
  const isCopacabana = palette.name === "copacabana";
  const cssVars = isCopacabana
    ? renderCopacabanaCssVariables()
    : renderCssVariables(palette);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
${includeFonts ? `  <link rel="stylesheet" href="${COPACABANA_GOOGLE_FONTS_URL}" />\n` : ""}  <style>
${cssVars}
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: ${isCopacabana ? "0" : "24px 16px"};
      background: var(--ui-bg-page);
      color: var(--ui-text-primary);
      font-family: ${isCopacabana ? MIDMOD_VOICES.fraunces.body : TYPOGRAPHY.fontFamilySans};
      font-size: ${safeFontPx}px;
      line-height: var(--ui-line-height);
    }
    ${isCopacabana ? MIDMOD_FOUNDATION_CSS : ""}
    main {
      max-width: ${isCopacabana ? SPACING.maxShellWidthPx : SPACING.maxContentWidthPx}px;
      margin: 0 auto;
      ${isCopacabana ? "padding: 24px 16px;" : ""}
      display: grid;
      gap: ${SPACING.gapPx}px;
    }
    header h1 {
      margin: 0 0 6px 0;
      font-size: 1.55em;
      line-height: 1.2;
      ${isCopacabana ? `font-family: ${MIDMOD_VOICES.fraunces.display}; letter-spacing: -0.02em;` : ""}
    }
    header p { margin: 0; color: var(--ui-text-secondary); }
    .ui-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: ${SPACING.gapPx}px; }
    .ui-card {
      background: var(--ui-bg-surface);
      border: 2px solid var(--ui-border);
      border-radius: var(--ui-radius);
      padding: ${SPACING.cardPadPx}px;
    }
    .ui-metric-label { font-weight: 600; color: var(--ui-text-secondary); margin-bottom: 6px; }
    .ui-metric-value { font-size: 1.5em; font-weight: 700; word-break: break-word; }
    .ui-metric-detail { margin: 8px 0 0 0; color: var(--ui-text-secondary); }
    .ui-badge {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 999px;
      font-size: 0.85em;
      font-weight: 700;
      vertical-align: middle;
    }
    .badge-ok { background: ${palette.statusOkBg}; color: ${palette.statusOkText}; }
    .badge-warn { background: ${palette.statusWarnBg}; color: ${palette.statusWarnText}; }
    .badge-err { background: ${palette.statusErrorBg}; color: ${palette.statusErrorText}; }
    .ui-banner {
      padding: 14px 18px;
      border-radius: var(--ui-radius);
      border: 2px solid var(--ui-border);
      background: var(--ui-bg-muted);
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .ui-table-wrap { overflow-x: auto; background: var(--ui-bg-surface); border: 2px solid var(--ui-border); border-radius: var(--ui-radius); }
    .ui-table { width: 100%; border-collapse: collapse; text-align: left; }
    .ui-table caption { padding: 12px 16px; font-weight: 700; text-align: left; }
    .ui-table th, .ui-table td { padding: 12px 16px; border-top: 1px solid var(--ui-border); }
  </style>
</head>
<body>
  ${isCopacabana ? CABANA_RIBBON_HTML : ""}
  <main>
    <header>
      <h1>${escapeHtml(title)}</h1>
      ${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ""}
    </header>
    ${bodyHtml}
  </main>
</body>
</html>`;
}
