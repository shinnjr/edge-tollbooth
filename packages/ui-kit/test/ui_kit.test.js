import assert from "node:assert/strict";
import test from "node:test";
import {
  COPACABANA_TOKENS,
  contrastRatio,
  escapeHtml,
  MIDMOD_FOUNDATION_CSS,
  MIDMOD_VOICES,
  PALETTES,
  renderCopacabanaCssVariables,
  renderCssVariables,
  renderDataTable,
  renderMetricCard,
  renderPageShell,
  TYPOGRAPHY,
} from "../src/index.js";

test("ui-kit enforces >=18px accessible typography and high-contrast palettes", () => {
  assert.ok(TYPOGRAPHY.minBodyPx >= 18);
  assert.ok(TYPOGRAPHY.comfortableBodyPx >= 20);
  const vars = renderCssVariables(PALETTES.lightHighContrast);
  assert.match(vars, /--ui-font-body: 18px/);
});

test("ui-kit exports Copacabana Mid-Mod tokens with WCAG AA >= 4.5:1 contrast", () => {
  assert.equal(COPACABANA_TOKENS.linen, "#F6F0E4");
  assert.equal(COPACABANA_TOKENS.ink, "#123528");
  assert.equal(COPACABANA_TOKENS.coral, "#C43254");
  assert.equal(COPACABANA_TOKENS.emerald, "#175E45");
  assert.ok(MIDMOD_VOICES.fraunces.display.includes("Fraunces"));

  // Check core text pairs meet WCAG AA >= 4.5:1
  assert.ok(
    contrastRatio(COPACABANA_TOKENS.ink, COPACABANA_TOKENS.linen) >= 4.5,
  );
  assert.ok(
    contrastRatio(COPACABANA_TOKENS.ink, COPACABANA_TOKENS.ivory) >= 4.5,
  );
  assert.ok(
    contrastRatio(COPACABANA_TOKENS.inkSoft, COPACABANA_TOKENS.linen) >= 4.5,
  );
  assert.ok(
    contrastRatio(COPACABANA_TOKENS.coral, COPACABANA_TOKENS.ivory) >= 4.5,
  );
  assert.ok(
    contrastRatio(COPACABANA_TOKENS.coralInk, COPACABANA_TOKENS.blush) >= 4.5,
  );
  assert.ok(
    contrastRatio(COPACABANA_TOKENS.emerald, COPACABANA_TOKENS.mint) >= 4.5,
  );
  assert.ok(contrastRatio(COPACABANA_TOKENS.ochreInk, "#F7E7C4") >= 4.5);

  const copaVars = renderCopacabanaCssVariables();
  assert.match(copaVars, /--linen: #F6F0E4/);
  assert.match(copaVars, /--coral: #C43254/);
  assert.match(MIDMOD_FOUNDATION_CSS, /\.cabana-ribbon/);
  assert.match(MIDMOD_FOUNDATION_CSS, /\.midmod-horizon/);

  const copaHtml = renderPageShell({
    title: "Copacabana Shell",
    subtitle: "Light mode editorial surface",
    bodyHtml: "<p>Live telemetry</p>",
    theme: "copacabana",
  });
  assert.match(copaHtml, /class="cabana-ribbon"/);
  assert.match(copaHtml, /#F6F0E4/);
});

test("escapeHtml prevents XSS injection in page shell and tables", () => {
  const xss = `<script>alert("xss")</script>`;
  assert.equal(
    escapeHtml(xss),
    "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;",
  );

  const card = renderMetricCard({ label: xss, value: 42, status: "ok" });
  assert.equal(card.includes("<script>"), false);

  const table = renderDataTable({
    caption: "Fleet",
    columns: [{ key: "name", label: "Service" }],
    rows: [{ name: xss }],
  });
  assert.equal(table.includes("<script>"), false);

  const html = renderPageShell({
    title: "Dashboard <Admin>",
    subtitle: "High contrast view",
    bodyHtml: card + table,
    fontPx: 12,
  });
  assert.equal(html.includes("<main>"), true);
  assert.equal(html.includes("font-size: 18px"), true);
  assert.equal(html.includes("<Admin>"), false);
});
