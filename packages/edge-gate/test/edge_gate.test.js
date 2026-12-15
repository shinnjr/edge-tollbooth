import assert from "node:assert/strict";
import test from "node:test";
import {
  classifyCrawler,
  getTierConfig,
  mcpConfigForToken,
  mintPassToken,
  mintX402Receipt,
  validatePassToken,
  withEdge402Tollbooth,
} from "../src/index.js";

const SECRET = "test-signing-secret-32-bytes-minimum";

test("classifyCrawler distinguishes AI scrapers, SEO indexers, and browsers", () => {
  const ai = classifyCrawler(
    new Request("https://example.test/api/v1/catalog", {
      headers: { "user-agent": "GPTBot/1.2" },
    }),
  );
  assert.equal(ai.category, "commercial_ai_scraper");

  const seo = classifyCrawler(
    new Request("https://example.test/", {
      headers: { "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1)" },
    }),
  );
  assert.equal(seo.category, "seo_indexer");

  const browser = classifyCrawler(
    new Request("https://example.test/", {
      headers: { "user-agent": "Mozilla/5.0 Safari/605.1.15" },
    }),
  );
  assert.equal(browser.category, "human_or_client");
});

test("mintPassToken and validatePassToken verify HMAC and reject tampering or missing secret", async () => {
  assert.equal(getTierConfig("builder")?.id, "builder_49");
  assert.equal(getTierConfig("commercial")?.id, "commercial_199");

  const minted = await mintPassToken({
    tierId: "commercial_199",
    userId: "buyer-1",
    secret: SECRET,
  });
  const ok = await validatePassToken(minted.token, { secret: SECRET });
  assert.equal(ok.valid, true);
  assert.equal(ok.commercial_ai_crawler_license, true);

  const tampered = await validatePassToken(`${minted.token}x`, {
    secret: SECRET,
  });
  assert.equal(tampered.valid, false);

  const noSecret = await validatePassToken(minted.token, { secret: "" });
  assert.equal(noSecret.valid, false);

  const cfg = mcpConfigForToken(minted.token, "data.example.test");
  assert.equal(
    cfg.mcpServers["edge-data"].url,
    "https://data.example.test/mcp",
  );
});

test("withEdge402Tollbooth blocks unpaid AI bots, rejects builder tier, allows commercial pass and single-use x402 receipt", async () => {
  const env = { TOLLBOOTH_TOKEN_SECRET: SECRET };
  const okHandler = () =>
    new Response(JSON.stringify({ ok: true }), { status: 200 });

  // 1. Unpaid GPTBot -> 402
  const r1 = await withEdge402Tollbooth(
    new Request("https://example.test/api/v1/catalog", {
      headers: { "user-agent": "GPTBot/1.0" },
    }),
    env,
    okHandler,
  );
  assert.equal(r1.status, 402);

  // 2. Spoofed unsigned x402 -> 402
  const r2 = await withEdge402Tollbooth(
    new Request("https://example.test/api/v1/catalog", {
      headers: {
        "user-agent": "ClaudeBot/1.0",
        "x-payment": "x402_tx_spoofed_0xdeadbeef",
      },
    }),
    env,
    okHandler,
  );
  assert.equal(r2.status, 402);

  // 3. Builder pass on commercial scraper -> 402
  const builder = await mintPassToken({ tierId: "builder_49", secret: SECRET });
  const r3 = await withEdge402Tollbooth(
    new Request("https://example.test/api/v1/catalog", {
      headers: {
        "user-agent": "GPTBot/1.0",
        authorization: `Bearer ${builder.token}`,
      },
    }),
    env,
    okHandler,
  );
  assert.equal(r3.status, 402);

  // 4. Commercial pass -> 200
  const comm = await mintPassToken({
    tierId: "commercial_199",
    secret: SECRET,
  });
  const r4 = await withEdge402Tollbooth(
    new Request("https://example.test/api/v1/catalog", {
      headers: {
        "user-agent": "GPTBot/1.0",
        authorization: `Bearer ${comm.token}`,
      },
    }),
    env,
    okHandler,
  );
  assert.equal(r4.status, 200);

  // 5. Signed x402 receipt works once, replay blocked on 2nd attempt
  const receipt = await mintX402Receipt({
    resource: "/api/v1/catalog",
    secret: SECRET,
  });
  const r5a = await withEdge402Tollbooth(
    new Request("https://example.test/api/v1/catalog", {
      headers: { "user-agent": "PerplexityBot/1.0", "x-payment": receipt },
    }),
    env,
    okHandler,
  );
  assert.equal(r5a.status, 200);

  const r5b = await withEdge402Tollbooth(
    new Request("https://example.test/api/v1/catalog", {
      headers: { "user-agent": "PerplexityBot/1.0", "x-payment": receipt },
    }),
    env,
    okHandler,
  );
  assert.equal(r5b.status, 402);
});
