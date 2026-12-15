export const COPACABANA_TOKENS = Object.freeze({
  name: "copacabana",
  label: "Copacabana Club",
  sub: "1954 Flamingo Pink & Palm Green - Archival Editorial Linen",
  linen: "#F6F0E4",
  linenDeep: "#ECE3D2",
  ivory: "#FCF9F2",
  blush: "#F6DCE1",
  mint: "#DCECE2",
  ink: "#123528",
  inkSoft: "#3B584B",
  coral: "#C43254",
  coralInk: "#8F1D3A",
  coralBright: "#EA6B87",
  emerald: "#175E45",
  sage: "#72B896",
  ochre: "#9E6B15",
  ochreBright: "#DFAA46",
  ochreInk: "#7D530C",
  border: "rgba(18, 53, 40, 0.14)",
  borderStrong: "rgba(18, 53, 40, 0.28)",
  horizonGrad:
    "linear-gradient(128deg, #F4A3B6 0%, #F7C7D1 24%, #E5DFC8 52%, #B4D9C5 80%, #F6F0E4 100%)",
  ribbonGrad:
    "repeating-linear-gradient(90deg, #175E45 0 26px, #EA6B87 26px 52px, #F6F0E4 52px 60px, #C43254 60px 86px, #DFAA46 86px 104px, #123528 104px 130px)",
});

export const MIDMOD_VOICES = Object.freeze({
  fraunces: Object.freeze({
    id: "fraunces",
    name: "Fraunces · Archival Editorial",
    display: "'Fraunces', Georgia, serif",
    body: "'Archivo', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    mono: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  }),
  bricolage: Object.freeze({
    id: "bricolage",
    name: "Bricolage Grotesque · Architectural",
    display: "'Bricolage Grotesque', 'Archivo', system-ui, sans-serif",
    body: "'Archivo', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    mono: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  }),
  playfair: Object.freeze({
    id: "playfair",
    name: "Playfair · Broadsheet",
    display: "'Playfair Display', Georgia, serif",
    body: "'Archivo', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    mono: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  }),
});

export const PALETTES = {
  lightHighContrast: {
    name: "light-high-contrast",
    bgPage: "#FAF9F5",
    bgSurface: "#FFFFFF",
    bgMuted: "#EFECE3",
    textPrimary: "#111110",
    textSecondary: "#3B3A36",
    borderStrong: "#8F8773",
    accentPrimary: "#0E4DA4",
    accentText: "#FFFFFF",
    statusOkBg: "#E6F4EA",
    statusOkText: "#0D542B",
    statusWarnBg: "#FEF3C7",
    statusWarnText: "#78350F",
    statusErrorBg: "#FEE2E2",
    statusErrorText: "#7F1D1D",
  },
  warmPaper: {
    name: "warm-paper",
    bgPage: "#F7F2E7",
    bgSurface: "#FFFDF8",
    bgMuted: "#EFE9D8",
    textPrimary: "#141413",
    textSecondary: "#3D3B35",
    borderStrong: "#B5AA90",
    accentPrimary: "#141413",
    accentText: "#F7F2E7",
    statusOkBg: "#E6F4EA",
    statusOkText: "#0D542B",
    statusWarnBg: "#FEF3C7",
    statusWarnText: "#78350F",
    statusErrorBg: "#FEE2E2",
    statusErrorText: "#7F1D1D",
  },
  copacabana: {
    name: "copacabana",
    bgPage: COPACABANA_TOKENS.linen,
    bgSurface: COPACABANA_TOKENS.ivory,
    bgMuted: COPACABANA_TOKENS.linenDeep,
    textPrimary: COPACABANA_TOKENS.ink,
    textSecondary: COPACABANA_TOKENS.inkSoft,
    borderStrong: COPACABANA_TOKENS.borderStrong,
    accentPrimary: COPACABANA_TOKENS.coral,
    accentText: COPACABANA_TOKENS.ivory,
    statusOkBg: COPACABANA_TOKENS.mint,
    statusOkText: COPACABANA_TOKENS.emerald,
    statusWarnBg: "#F7E7C4",
    statusWarnText: COPACABANA_TOKENS.ochreInk,
    statusErrorBg: COPACABANA_TOKENS.blush,
    statusErrorText: "#8F1D3A",
  },
};

export const TYPOGRAPHY = {
  fontFamilySans:
    "'Archivo', Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  fontFamilySerif: "'Fraunces', Georgia, Verdana, sans-serif",
  fontFamilyDisplay: MIDMOD_VOICES.fraunces.display,
  fontFamilyBody: MIDMOD_VOICES.fraunces.body,
  fontFamilyMono: MIDMOD_VOICES.fraunces.mono,
  minBodyPx: 18,
  comfortableBodyPx: 20,
  headingScale: 1.35,
  lineHeight: 1.45,
};

export const SPACING = {
  unitPx: 8,
  cardPadPx: 20,
  gapPx: 16,
  radiusPx: 12,
  maxContentWidthPx: 1120,
  maxShellWidthPx: 1240,
};

function relativeLuminance(hex) {
  const clean = String(hex || "").replace(/^#/, "");
  if (!/^[0-9a-f]{6}$/i.test(clean)) return 0;
  const channels = [0, 2, 4].map((idx) => {
    const c = parseInt(clean.slice(idx, idx + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

export function renderCopacabanaCssVariables(
  voice = MIDMOD_VOICES.fraunces,
  tokens = COPACABANA_TOKENS,
) {
  return [
    `:root {`,
    `  --linen: ${tokens.linen};`,
    `  --linen-deep: ${tokens.linenDeep};`,
    `  --ivory: ${tokens.ivory};`,
    `  --blush: ${tokens.blush};`,
    `  --mint: ${tokens.mint};`,
    `  --ink: ${tokens.ink};`,
    `  --ink-soft: ${tokens.inkSoft};`,
    `  --coral: ${tokens.coral};`,
    `  --coral-ink: ${tokens.coralInk};`,
    `  --coral-bright: ${tokens.coralBright};`,
    `  --emerald: ${tokens.emerald};`,
    `  --sage: ${tokens.sage};`,
    `  --ochre: ${tokens.ochre};`,
    `  --ochre-bright: ${tokens.ochreBright};`,
    `  --ochre-ink: ${tokens.ochreInk};`,
    `  --border: ${tokens.border};`,
    `  --border-strong: ${tokens.borderStrong};`,
    `  --horizon-grad: ${tokens.horizonGrad};`,
    `  --ribbon-grad: ${tokens.ribbonGrad};`,
    `  --font-display: ${voice.display};`,
    `  --font-body: ${voice.body};`,
    `  --font-mono: ${voice.mono};`,
    `  --ui-bg-page: ${tokens.linen};`,
    `  --ui-bg-surface: ${tokens.ivory};`,
    `  --ui-bg-muted: ${tokens.linenDeep};`,
    `  --ui-text-primary: ${tokens.ink};`,
    `  --ui-text-secondary: ${tokens.inkSoft};`,
    `  --ui-border: ${tokens.borderStrong};`,
    `  --ui-accent: ${tokens.coral};`,
    `  --ui-accent-text: ${tokens.ivory};`,
    `  --ui-font-body: ${TYPOGRAPHY.minBodyPx}px;`,
    `  --ui-font-comfortable: ${TYPOGRAPHY.comfortableBodyPx}px;`,
    `  --ui-line-height: ${TYPOGRAPHY.lineHeight};`,
    `  --ui-radius: ${SPACING.radiusPx}px;`,
    `}`,
  ].join("\n");
}

export function renderCssVariables(palette = PALETTES.lightHighContrast) {
  if (palette?.name === "copacabana") {
    return renderCopacabanaCssVariables();
  }
  return [
    `:root {`,
    `  --ui-bg-page: ${palette.bgPage};`,
    `  --ui-bg-surface: ${palette.bgSurface};`,
    `  --ui-bg-muted: ${palette.bgMuted};`,
    `  --ui-text-primary: ${palette.textPrimary};`,
    `  --ui-text-secondary: ${palette.textSecondary};`,
    `  --ui-border: ${palette.borderStrong};`,
    `  --ui-accent: ${palette.accentPrimary};`,
    `  --ui-accent-text: ${palette.accentText};`,
    `  --ui-font-body: ${TYPOGRAPHY.minBodyPx}px;`,
    `  --ui-font-comfortable: ${TYPOGRAPHY.comfortableBodyPx}px;`,
    `  --ui-line-height: ${TYPOGRAPHY.lineHeight};`,
    `  --ui-radius: ${SPACING.radiusPx}px;`,
    `}`,
  ].join("\n");
}
